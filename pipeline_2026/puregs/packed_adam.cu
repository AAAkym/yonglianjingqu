// Update one component per thread using the compact, single-camera gradient.
// Every input row appears at most once. Invisible moments stay untouched.
#include <cuda_runtime.h>
#include <cstdint>

namespace {
__global__ void scatter(const int64_t* rows,const bool* visible,const float* gradient,
                        float* weights,float* first,float* second,
                        int n,int channels,int capacity,
                        float lr,float decay,float squareDecay,float eps) {
    int index=blockDim.x*blockIdx.x+threadIdx.x;
    if(index>=n*channels)return;
    const int src=index/channels;
    if(!visible[src])return;
    const int64_t row=rows[src];
    if(row<0||row>=capacity)return;
    const int dst=static_cast<int>(row)*channels+index%channels;
    const float g=gradient[index];
    const float mean=decay*first[dst]+(1.f-decay)*g;
    const float power=squareDecay*second[dst]+(1.f-squareDecay)*g*g;
    weights[dst]+=(-lr*mean)/(sqrtf(power)+eps);
    first[dst]=mean;
    second[dst]=power;
}
}
extern "C" int packed_step(const int64_t* rows,const bool* visible,const float* grad,
                          float* weights,float* first,float* second,int n,int width,int capacity,
                          float lr,float decay,float squareDecay,float eps,cudaStream_t stream){
    if(n<=0)return 0;
    scatter<<<(n*width+255)/256,256,0,stream>>>(rows,visible,grad,weights,first,second,
                                             n,width,capacity,lr,decay,squareDecay,eps);
    return static_cast<int>(cudaGetLastError());
}

// On a small device the larger moments may live in page-locked host memory.
// Resolve the mapped address explicitly even on unified-addressing systems.
extern "C" int mapped_moments(float* first,float* second,void** outFirst,void** outSecond) {
    cudaError_t e=cudaHostGetDevicePointer(outFirst,first,0);
    if(e!=cudaSuccess)return static_cast<int>(e);
    return static_cast<int>(cudaHostGetDevicePointer(outSecond,second,0));
}
