// Projective sparse TSDF in metres. Image depth is expected camera Z, not ray length.
// Support is counted only once per image. Production requires at least three.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <deque>
#include <limits>
#include <memory>
#include <omp.h>
#include <unordered_map>
#include <vector>
#include <fcntl.h>
#include <sys/mman.h>
#include <unistd.h>
#include <new>

namespace {
constexpr int side=8, cells=side*side*side;
struct Voxel {
    float distance=0, weight=0;
    uint16_t views=0, green=0;
};
struct Block {
    int x,y,z,stamp=-1;
    Voxel v[cells];
    Block(int ix,int iy,int iz) : x(ix),y(iy),z(iz) {}
};
struct Grid {
    std::unordered_map<uint64_t,Block*> lookup;
    std::deque<Block> blocks;
    // A native 4K survey can require over 100 GB of temporary per-ray data.
    // Keep just the observed TSDF blocks, allowing the OS to evict cold pages
    // from an anonymous scratch file. Existing block addresses never change.
    static constexpr size_t segment=2048, bytes=sizeof(Block)*segment;
    int fd=-1;
    size_t used=0, resident=0;
    bool failed=false;
    std::vector<Block*> regions;
    int first_x=0, first_z=0, width=0, depth=0;
    std::vector<uint8_t> roi;
    ~Grid(){for(auto p:regions)munmap(p,bytes);}
    Block& at(size_t n) {
        if(n<blocks.size())return blocks[n];
        n-=blocks.size();
        return regions[n/segment][n%segment];
    }
    Block* allocate(int x,int y,int z) {
        if(fd<0 || used<resident){
            blocks.emplace_back(x,y,z);
            return &blocks.back();
        }
        const size_t disk=used-blocks.size();
        if(disk%segment==0){
            const off_t offset=regions.size()*bytes;
            if(posix_fallocate(fd,offset,bytes)!=0)return nullptr;
            auto raw=mmap(nullptr,bytes,PROT_READ|PROT_WRITE,MAP_SHARED,fd,offset);
            if(raw==MAP_FAILED)return nullptr;
            regions.push_back(static_cast<Block*>(raw));
        }
        return new (regions.back()+disk%segment) Block(x,y,z);
    }
    std::vector<Block*> active;
    float size,mu;
    float bounds[6];
    int stamp=0;
    int low_z=std::numeric_limits<int>::min(), high_z=std::numeric_limits<int>::max();
    explicit Grid(float s,const float *box): size(s),mu(3*s) {
        std::copy(box,box+6,bounds);
        lookup.reserve(150000);
    }
    void select(float x,float y,float z) {
        if(failed)return;
        if (!(x>=bounds[0]&&x<=bounds[3]&&y>=bounds[1]&&y<=bounds[4]&&z>=bounds[2]&&z<=bounds[5])) return;
        int bx=int(std::floor(x/(side*size))),by=int(std::floor(y/(side*size))),bz=int(std::floor(z/(side*size)));
        if (bz<low_z || bz>=high_z) return;
        if(!roi.empty()){
            const int ix=bx-first_x,iz=bz-first_z;
            if(ix<0||ix>=width||iz<0||iz>=depth||!roi[iz*width+ix])return;
        }
        uint64_t key=(uint64_t(bx+1048576)<<42) | (uint64_t(by+1048576)<<21) | uint64_t(bz+1048576);
        auto it=lookup.try_emplace(key,nullptr);
        Block*& b=it.first->second;
        if (it.second) {
            b=allocate(bx,by,bz);
            if(!b){failed=true;return;}
            ++used;
        }
        if (b->stamp!=stamp) {
            b->stamp=stamp;
            active.push_back(b);
        }
    }
};
}
extern "C" {
void set_tsdf_threads(int n) { omp_set_num_threads(std::clamp(n,1,16)); }
Grid *create(float size,const float *bounds) {return new Grid(size,bounds);}
void select_slab(Grid* g,int low_z,int high_z) {g->low_z=low_z;g->high_z=high_z;}
void release_grid(Grid* g) {delete g;}
size_t count_blocks(Grid* g) { return g->used; }
int limit_region(Grid* g,const uint8_t* mask,int nx,int nz,int x,int z) {
    if(!mask||g->used||nx<=0||nz<=0||nx>8192||nz>8192)return -1;
    g->first_x=x;g->first_z=z;g->width=nx;g->depth=nz;
    g->roi.assign(mask,mask+size_t(nx)*nz);
    return 0;
}
int map_scratch(Grid* g,int fd, size_t ram_bytes) {
    if(g->used||g->fd>=0||fd<0||Grid::bytes%sysconf(_SC_PAGESIZE))return -1;
    g->fd=fd;
    g->resident=ram_bytes/sizeof(Block);
    return 0;
}
int integrate(Grid* g,const float *ed,const float *alpha,const uint8_t *rgb,int width,int height,
              const float *view,float fx,float fy,float cx,float cy,int stride,float minAlpha) {
    g->stamp++;
    g->active.clear();
    const float C[3]={-(view[0]*view[3]+view[4]*view[7]+view[8]*view[11]),
                      -(view[1]*view[3]+view[5]*view[7]+view[9]*view[11]),
                      -(view[2]*view[3]+view[6]*view[7]+view[10]*view[11])};
    // Sparse allocation only. Final integration below samples the native depth map.
    for(int v=1+g->stamp%stride;v<height-1;v+=stride)
        for(int u=1+(g->stamp/stride)%stride;u<width-1;u+=stride) {
            int pix=v*width+u;
            float d=ed[pix];
            if (!(alpha[pix]>=minAlpha && d>.25f && d<1100)) continue;
            float x=(u+.5f-cx)/fx,y=(v+.5f-cy)/fy;
            float dx=x*view[0]+y*view[4]+view[8],dy=x*view[1]+y*view[5]+view[9],dz=x*view[2]+y*view[6]+view[10];
            for(int sign=-1;sign<=1;sign++) {
                float along=d+sign*g->mu*.78f;
                g->select(C[0]+dx*along,C[1]+dy*along,C[2]+dz*along);
            }
        }
    if(g->failed)return -1;
    const float cell=g->size,mu=g->mu;
    #pragma omp parallel for schedule(dynamic,128)
    for(int64_t item=0;item<(int64_t)g->active.size();item++) {
        Block *blk=g->active[item];
        for(int z=0;z<side;z++) for(int y=0;y<side;y++) {
            float Y=(blk->y*side+y+.5f)*cell,Z=(blk->z*side+z+.5f)*cell;
            float bx=view[1]*Y+view[2]*Z+view[3];
            float by=view[5]*Y+view[6]*Z+view[7];
            float bz=view[9]*Y+view[10]*Z+view[11];
            for(int x=0;x<side;x++) {
                float X=(blk->x*side+x+.5f)*cell;
                float zcam=view[8]*X+bz;
                if (zcam<=.25f) continue;
                int u=int(fx*(view[0]*X+bx)/zcam+cx),v=int(fy*(view[4]*X+by)/zcam+cy);
                if(u<1||v<1||u>=width-1||v>=height-1) continue;
                int pix=v*width+u;
                float d=ed[pix],confidence=alpha[pix],sdf=d-zcam;
                if(!(confidence>=minAlpha && d>.25f && std::abs(sdf)<=mu)) continue;
                float discontinuity=std::max({std::abs(d-ed[pix+1]),std::abs(d-ed[pix-1]),
                                              std::abs(d-ed[pix+width]),std::abs(d-ed[pix-width])});
                if(discontinuity>std::max(mu,.014f*d)) continue;
                float w=confidence*confidence/(1.f+d*d*.000045f+discontinuity/mu);
                Voxel& val=blk->v[x+side*(y+side*z)];
                val.distance+=w*(sdf/mu);
                val.weight+=w;
                val.views++;
                const auto* pixel=rgb+3*pix;
                // Spectral hint only. Canopy inference also requires height and continuity.
                if(int(pixel[1])*2>int(pixel[0])+int(pixel[2])+10 && pixel[1]>pixel[2]+4) val.green++;
            }
        }
    }
    return int(g->active.size());
}

int write_grid(Grid* g,const char *path,int minimum) {
    FILE* out=std::fopen(path,"wb");
    if(!out) return -1;
    int blocks=0;
    for(size_t j=0;j<g->used;j++) {
        auto& b=g->at(j);
        int count=0;
        int16_t sdf[cells]; uint8_t coverage[cells],green[cells];
        for(int i=0;i<cells;i++) {
            auto p=b.v[i];
            if(p.views<minimum || !(p.weight>0)) {sdf[i]=-32768;coverage[i]=green[i]=0; continue;}
            count++;
            sdf[i]=int16_t(std::round(std::clamp(p.distance/p.weight,-1.f,1.f)*32767.f));
            coverage[i]=uint8_t(std::min(255,int(p.views)));
            green[i]=uint8_t(255u*p.green/p.views);
        }
        if(!count) continue;
        int32_t index[3]={b.x,b.y,b.z};
        if (fwrite(index,4,3,out)!=3 || fwrite(sdf,sizeof(int16_t),cells,out)!=cells ||
            fwrite(coverage,1,cells,out)!=cells || fwrite(green,1,cells,out)!=cells) {
            std::fclose(out); return -1;
        }
        blocks++;
    }
    return std::fclose(out)==0?blocks:-1;
}
}
