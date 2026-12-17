// Metric projective TSDF, same projective samples and weights as tsdf.cpp.
// Only first-touch bookkeeping is atomic. Exactly one owner integrates a
// given voxel in a frame, and cameras issue in order on one CUDA stream.
#include <cuda_runtime.h>
#include <cstdint>
#include <cmath>
#include <cstring>

namespace tsdf_device {
struct Sample {
    float distance, weight;
    uint16_t views, green;
};
static_assert(sizeof(Sample)==12);
struct Spec {
    float s,box[6],V[12],fx,fy,cx,cy,alpha;
    int minX,minY,minZ,nx,ny,nz,lo,hi,width,height,stride,stamp;
};
constexpr int perPage=4096;

__device__ void activate(const Spec& p,float x,float y,float z,
                         const uint8_t* roi,int* stamps,int* slots,int3* coords,
                         int* act,int* counters){
    if(!(x>=p.box[0]&&x<=p.box[3]&&y>=p.box[1]&&y<=p.box[4]&&z>=p.box[2]&&z<=p.box[5]))return;
    int bx=int(floorf(x/(8*p.s))),by=int(floorf(y/(8*p.s))),bz=int(floorf(z/(8*p.s)));
    if(bz<p.lo||bz>=p.hi)return;
    int xx=bx-p.minX,yy=by-p.minY,zz=bz-p.minZ;
    if((unsigned)xx>=(unsigned)p.nx||(unsigned)yy>=(unsigned)p.ny||(unsigned)zz>=(unsigned)p.nz)return;
    int xz=zz*p.nx+xx;
    if(roi&&!roi[xz])return;
    int key=xz*p.ny+yy;
    if(atomicExch(stamps+key,p.stamp)==p.stamp)return;
    int id=slots[key];
    if(id<0){
        id=atomicAdd(counters,1);
        slots[key]=id;
        coords[id]=make_int3(bx,by,bz);
    }
    act[atomicAdd(counters+1,1)]=id;
}

__global__ void allocateBlocks(Spec p,const float *ed,const float *alpha,const uint8_t *roi,
                               int* stamp,int* slots,int3* coords,int* active,int* counters){
    int u=1+(p.stamp/p.stride)%p.stride+(threadIdx.x+blockDim.x*blockIdx.x)*p.stride;
    int v=1+p.stamp%p.stride+(threadIdx.y+blockDim.y*blockIdx.y)*p.stride;
    if(u>=p.width-1||v>=p.height-1)return;
    const int pix=v*p.width+u;
    float d=ed[pix];
    if(!(alpha[pix]>=p.alpha&&d>.25f&&d<1100))return;
    float x=(u+.5f-p.cx)/p.fx,y=(v+.5f-p.cy)/p.fy;
    const float* V=p.V;
    float cx=-(V[0]*V[3]+V[4]*V[7]+V[8]*V[11]);
    float cy=-(V[1]*V[3]+V[5]*V[7]+V[9]*V[11]);
    float cz=-(V[2]*V[3]+V[6]*V[7]+V[10]*V[11]);
    float dx=x*V[0]+y*V[4]+V[8],dy=x*V[1]+y*V[5]+V[9],dz=x*V[2]+y*V[6]+V[10];
    for(int sign=-1;sign<=1;sign++){
        float along=d+sign*(3*p.s)*.78f;
        activate(p,cx+dx*along,cy+dy*along,cz+dz*along,roi,stamp,slots,coords,active,counters);
    }
}

__device__ Sample* sample(Sample** pages,int id,int i){
    return pages[id/perPage]+512*(id%perPage)+i;
}

__global__ void integrateVoxels(Spec p,const float* depth,const float* alpha,const uint8_t* rgb,
                                const int3* coordinates,const int* active,Sample** pages){
    int id=active[blockIdx.x],i=threadIdx.x;
    int3 b=coordinates[id];
    float X=(b.x*8+(i&7)+.5f)*p.s,Y=(b.y*8+((i>>3)&7)+.5f)*p.s,Z=(b.z*8+(i>>6)+.5f)*p.s;
    const float* V=p.V;
    float z=V[8]*X+(V[9]*Y+V[10]*Z+V[11]);
    if(z<=.25f)return;
    int u=int(p.fx*(V[0]*X+(V[1]*Y+V[2]*Z+V[3]))/z+p.cx);
    int v=int(p.fy*(V[4]*X+(V[5]*Y+V[6]*Z+V[7]))/z+p.cy);
    if(u<1||v<1||u>=p.width-1||v>=p.height-1)return;
    int q=v*p.width+u;
    float d=depth[q],a=alpha[q],mu=3*p.s,sdf=d-z;
    if(!(a>=p.alpha&&d>.25f&&fabsf(sdf)<=mu))return;
    float delta=fmaxf(fmaxf(fabsf(d-depth[q-1]),fabsf(d-depth[q+1])),
                      fmaxf(fabsf(d-depth[q-p.width]),fabsf(d-depth[q+p.width])));
    if(delta>fmaxf(mu,.014f*d))return;
    float w=a*a/(1.f+d*d*.000045f+delta/mu);
    auto* out=sample(pages,id,i);
    out->distance+=w*(sdf/mu);
    out->weight+=w;
    ++out->views;
    const auto* c=rgb+3*q;
    if(int(c[1])*2>int(c[0])+int(c[2])+10&&c[1]>c[2]+4)++out->green;
}

__global__ void quantize(Sample** pages,const int3* coords,const int* ids,
                         uint8_t* dest,int minimum){
    int id=ids[blockIdx.x],i=threadIdx.x;
    dest+=size_t(blockIdx.x)*2060;
    if(i==0)*reinterpret_cast<int3*>(dest)=coords[id];
    const Sample p=*sample(pages,id,i);
    const bool good=p.views>=minimum&&p.weight>0;
    reinterpret_cast<int16_t*>(dest+12)[i]=good?
        int16_t(roundf(fminf(1.f,fmaxf(-1.f,p.distance/p.weight))*32767.f)):-32768;
    dest[1036+i]=good?uint8_t(min(255,int(p.views))):0;
    dest[1548+i]=good?uint8_t(255u*p.green/p.views):0;
}
}
using namespace tsdf_device;
static_assert(sizeof(Spec)==(24+12)*4);
extern "C" int select_blocks(const Spec* p,const float *ed,const float *alpha,const uint8_t* roi,
                              int* stamps,int* slots,int3* coords,int* active,int* counters,cudaStream_t stream){
    const int a=32*p->stride,b=8*p->stride;
    dim3 dim((p->width+a-1)/a,(p->height+b-1)/b);
    allocateBlocks<<<dim,dim3(32,8),0,stream>>>(*p,ed,alpha,roi,stamps,slots,coords,active,counters);
    return int(cudaGetLastError());
}
extern "C" int integrate_blocks(const Spec* p,const float* ed,const float* alpha,const uint8_t* rgb,
                                 const int3* coords,const int* active,Sample** pages,int n,cudaStream_t stream){
    if(n>0)integrateVoxels<<<n,512,0,stream>>>(*p,ed,alpha,rgb,coords,active,pages);
    return int(cudaGetLastError());
}
extern "C" int write_blocks(Sample** pages,const int3* coords,const int* ids,uint8_t* dest,
                             int n,int minimum,cudaStream_t stream){
    if(n>0)quantize<<<n,512,0,stream>>>(pages,coords,ids,dest,minimum);
    return int(cudaGetLastError());
}
