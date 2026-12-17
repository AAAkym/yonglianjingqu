// Native HWC RGB box SSIM for one target without a gradient. One block loads
// a seven-pixel window halo once. Accumulate row-major, using the same clipped
// sample count as avg_pool2d(kernel_size=7, padding=3, count_include_pad=False).
#include <cuda_runtime.h>

namespace {
constexpr int bx=64, by=8, pw=bx+18, ph=by+6, slots=pw*ph;

__global__ void moments(const float* __restrict__ x,const float* __restrict__ y,
                        float* __restrict__ values,float* __restrict__ coeff,int w,int h) {
    __shared__ float sx[slots], sy[slots];
    const int a=threadIdx.x,b=threadIdx.y,ox=blockIdx.x*bx,oy=blockIdx.y*by;
    for(int k=b*bx+a;k<slots;k+=bx*by){
        int u=ox+k%pw-9, v=oy+k/pw-3;
        bool ok=u>=0&&u<3*w&&v>=0&&v<h;
        sx[k]=ok?x[v*3*w+u]:0.f;
        sy[k]=ok?y[v*3*w+u]:0.f;
    }
    __syncthreads();
    const int u=ox+a,v=oy+b;
    if(u>=w*3||v>=h)return;
    const int off=v*w*3+u;
    // Centre second moments on the middle observation. This avoids
    // subtracting two numbers close to one on a uniform bright patch.
    const float cx=sx[(b+3)*pw+a+9],cy=sy[(b+3)*pw+a+9];
    float mx=0,my=0,xx=0,yy=0,xy=0;
    #pragma unroll
    for(int r=0;r<7;r++){
        #pragma unroll
        for(int c=0;c<7;c++){
            int k=(b+r)*pw+a+3*c;
            const bool inside=u+3*c>=9&&u+3*c<w*3+9&&v+r>=3&&v+r<h+3;
            float l=inside?sx[k]-cx:0.f,s=inside?sy[k]-cy:0.f;
            mx+=l; my+=s; xx+=l*l; yy+=s*s; xy+=l*s;
        }
    }
    int i=u/3;
    float n=(min(w-1,i+3)-max(0,i-3)+1)*(min(h-1,v+3)-max(0,v-3)+1);
    mx/=n; my/=n; xx/=n; yy/=n; xy/=n;
    const float B=2*(xy-mx*my)+.0009f,D=xx+yy-mx*mx-my*my+.0009f;
    mx+=cx;my+=cy;
    const float A=2*mx*my+.0001f,C=mx*mx+my*my+.0001f;
    const float t=(A*B)/(C*D);
    values[off]=t;
    if(!coeff)return;
    const float s=1.f/(C*D*n);
    const int plane=w*h*3;
    // Centre the contrast gradient before summing. The independent raw
    // moments can be ~1e5 times larger than their difference in a flat sky.
    coeff[off]=s*(2*my*B-2*mx*D*t);
    coeff[off+plane]=-2*C*s*t;
    coeff[off+2*plane]=2*A*s;
    coeff[off+3*plane]=mx;
    coeff[off+4*plane]=my;
}

__global__ void gradients(const float* __restrict__ x,const float* __restrict__ y,
                          const float* __restrict__ coeff,const float* __restrict__ upstream,
                          float* __restrict__ out,int w,int h) {
    __shared__ float da[slots],db[slots],dc[slots],mx[slots],my[slots];
    int a=threadIdx.x,b=threadIdx.y,ox=blockIdx.x*bx,oy=blockIdx.y*by,plane=w*h*3;
    for(int k=b*bx+a;k<slots;k+=bx*by){
        int u=ox+k%pw-9, v=oy+k/pw-3;
        bool ok=u>=0&&u<3*w&&v>=0&&v<h;
        int s=v*w*3+u;
        da[k]=ok?coeff[s]:0.f;
        db[k]=ok?coeff[s+plane]:0.f;
        dc[k]=ok?coeff[s+2*plane]:0.f;
        mx[k]=ok?coeff[s+3*plane]:0.f;
        my[k]=ok?coeff[s+4*plane]:0.f;
    }
    __syncthreads();
    const int u=ox+a,v=oy+b;
    if(u>=w*3||v>=h)return;
    const int off=v*w*3+u;
    float p=0,xx=x[off],yy=y[off];
    #pragma unroll
    for(int j=0;j<7;j++){
        #pragma unroll
        for(int c=0;c<7;c++){
            int k=(b+j)*pw+a+c*3;
            p+=da[k]+(xx-mx[k])*db[k]+(yy-my[k])*dc[k];
        }
    }
    out[off]=p*(upstream[0]/plane);
}
}
extern "C" int score7(const float* x,const float* y,float* values,float* coeff,int w,int h,cudaStream_t stream){
    moments<<<dim3((3*w+bx-1)/bx,(h+by-1)/by),dim3(bx,by),0,stream>>>(x,y,values,coeff,w,h);
    return cudaGetLastError();
}
extern "C" int grad7(const float* x,const float* y,const float* coeff,const float* upstream,float* out,int w,int h,cudaStream_t stream){
    gradients<<<dim3((3*w+bx-1)/bx,(h+by-1)/by),dim3(bx,by),0,stream>>>(x,y,coeff,upstream,out,w,h);
    return cudaGetLastError();
}
