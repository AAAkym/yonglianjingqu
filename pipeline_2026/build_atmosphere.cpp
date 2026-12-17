// Compile with g++ -std=c++17 -O3 -fopenmp build_atmosphere.cpp -lwebp -o build_atmosphere.
// Run with the output asset directory as argv[1]. RGBE is linear, WebP is sRGB.
// Heights and optical depths are expressed in kilometres and inverse kilometres.
#include <webp/encode.h>
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <random>
#include <string>
#include <vector>

namespace {
constexpr float pi = 3.141592653589793f;
constexpr int W = 4096, H = 2048;
struct V {
    float x,y,z;
    V operator+(V b) const { return {x+b.x,y+b.y,z+b.z}; }
    V operator-(V b) const { return {x-b.x,y-b.y,z-b.z}; }
    V operator*(float b) const { return {x*b,y*b,z*b}; }
    V operator*(V b) const { return {x*b.x,y*b.y,z*b.z}; }
    float dot(V b) const { return x*b.x+y*b.y+z*b.z; }
    V unit() const { return *this*(1/std::sqrt(dot(*this))); }
};
struct Weather {
    const char* name;
    V sun, horizon, zenith, shaded, lit, aureole, ground;
    float threshold, extinction, turbidity, spread, disc;
};

const Weather presets[] = {
    {"day", {-.59f,.74f,.39f},{.55f,.64f,.74f},{.049f,.206f,.49f},
     {.26f,.338f,.45f},{1.16f,1.19f,1.2f},{1.f,.91f,.76f},{.15f,.144f,.102f},.598f,12.f,.043f,9.2f,16.f},
    {"sunset",{-.57f,.242f,-.786f},{.601f,.274f,.158f},{.054f,.104f,.282f},
     {.154f,.125f,.205f},{1.68f,.573f,.212f},{1.f,.467f,.15f},{.103f,.068f,.045f},.526f,10.8f,.052f,5.2f,29.f},
    {"rain",{.35f,.48f,-.77f},{.388f,.492f,.591f},{.088f,.17f,.268f},
     {.088f,.137f,.21f},{.52f,.629f,.767f},{.49f,.64f,.78f},{.105f,.126f,.136f},.37f,14.3f,.11f,6.5f,.04f},
    {"night",{.44f,.62f,-.66f},{.045f,.074f,.139f},{.004f,.01f,.038f},
     {.009f,.018f,.05f},{.105f,.156f,.295f},{.39f,.51f,.7f},{.013f,.014f,.024f},.557f,12.8f,.059f,7.f,2.7f}
};

float noiseData[128][128][128];
inline float mix(float a,float b,float s){ return a+(b-a)*s; }
inline V mix(V a,V b,float s){return a+(b-a)*s;}
inline float clamp(float x){return std::clamp(x,0.f,1.f);}
inline float ease(float x){return x*x*(3.f-2.f*x);}
inline float ramp(float a,float b,float x){return ease(clamp((x-a)/(b-a)));}
inline float noise(V p){
    int i=int(std::floor(p.x)), j=int(std::floor(p.y)), k=int(std::floor(p.z));
    float x=ease(p.x-i), y=ease(p.y-j), z=ease(p.z-k);
    auto layer = [&](int kk){
        const auto& d=noiseData[kk&127];
        const auto& a=d[j&127]; const auto& b=d[(j+1)&127];
        return mix(mix(a[i&127],a[(i+1)&127],x),mix(b[i&127],b[(i+1)&127],x),y);
    };
    return mix(layer(k),layer(k+1),z);
}
inline float fbm(V p,int count){
    float f=0.f,a=.525f;
    for(int i=0;i<count;++i){
        f+=noise(p)*a;
        p=V{1.625f*p.x-1.21f*p.z+17.1f,p.y*2.047f+8.8f,1.21f*p.x+1.625f*p.z+11.4f};
        a*=.50f;
    }
    return f/(1.05f*(1.f-std::ldexp(1.f,-count)));
}
inline float cloud(V pos,const Weather& w,int octaves){
    // A shallow flat base and tapered tops, with a 25% wind shear at cloud top.
    float u=(pos.y-1.08f)/.77f;
    if(u<0||u>1) return 0.f;
    V p={.88f*pos.x+.23f*u+19.7f,1.12f*pos.y+7.53f,.92f*pos.z+6.9f};
    float field=fbm(p,octaves)-w.threshold-.26f*u*u;
    return ramp(-.045f,.141f,field)*ramp(.0f,.095f,u)*ramp(1.f,.71f,u);
}
inline uint32_t hash(uint32_t v){
    v^=v>>16;v*=0x7feb352d;v^=v>>15;v*=0x846ca68b;return v^(v>>16);
}
inline float random_at(uint32_t v){ return float(hash(v)>>8)/16777216.f; }

V sky(V dir, const Weather& w, int mode, int id){
    V sun=w.sun.unit();
    float up=std::max(.0f,dir.y), mu=clamp(dir.dot(sun));
    V horizon=w.horizon;
    if(mode==1) horizon=horizon+w.aureole*(std::pow(mu,4.f)*.83f);
    V base=mix(w.zenith,horizon,std::exp(-w.spread*up));
    if(dir.y<=0.f) return mix(horizon,w.ground,ramp(.0f,.14f,-dir.y));
    const float scattered=mode==0?.155f:mode==1?.353f:mode==2?.033f:.012f;
    base=base+w.aureole*(scattered*(std::pow(mu,14.f)+2.f*std::pow(mu,170.f)));
    float extinction=1.f;
    V light={0,0,0};
    // Thin high cloud over a finite stratocumulus layer. At grazing angles
    // the outer ray fades into the atmospheric column before reaching cloud.
    const float haze=std::exp(-w.turbidity*1.27f/std::max(.012f,up));
    float air=clamp(haze*1.19f);
    if(up>.015f){
        const int steps=std::min(74,22+int(3.2f/up));
        const float step=.77f/(up*steps);
        const float shift=.18f+.64f*random_at(id);
        for(int j=0;j<steps&&extinction>.015f;++j){
            V pos=dir*(1.08f/up+step*(j+shift));
            float den=cloud(pos,w,6);
            if(den<.006f) continue;
            float tau=0,ds=.066f;
            V q=pos;
            for(int k=0;k<5;++k){
                q=q+sun*ds;
                if(q.y>=1.85f) break;
                tau+=cloud(q,w,4)*ds;
                ds*=1.64f;
            }
            float trans=std::exp(-tau*w.extinction*.73f);
            float solar=trans*(.47f+.5f*ramp(1.08f,1.78f,pos.y)+.36f*std::pow(mu,9.f));
            V incoming=mix(w.shaded,w.lit,clamp(solar+.08f));
            incoming=incoming+w.aureole*(trans*.38f*std::pow(mu,7.f)*(1.f-den)*scattered*4.f);
            float attenuation=std::exp(-step*den*w.extinction);
            light=light+incoming*(extinction*(1.f-attenuation));
            extinction*=attenuation;
        }
        V high=dir*(3.9f/up);
        float cirrus=ramp(.515f,.797f,fbm({high.x*.71f+39.2f,high.y*.7f,high.z*.29f},5));
        base=mix(base,w.lit,air*cirrus*(mode==1?.3f:.125f));
    }
    float solar=w.disc*(.88f*ramp(.999974f,.999994f,mu)+.12f*std::pow(mu,1260.f));
    base=base+w.aureole*solar;
    if(mode==3&&up>.10f){
        float star=random_at(id+74291);
        if(star>.9991f) base=base+V{.72f,.85f,1.f}*(ramp(.10f,.47f,up)*ramp(.9991f,1.f,star));
    }
    return mix(base, light+base*extinction, air);
}

std::array<unsigned char,4> rgbe(V v){
    float peak=std::max({v.x,v.y,v.z});
    if(peak<1e-30f)return {0,0,0,0};
    int power=0;
    float scale=std::frexp(peak,&power)*256.f/peak;
    return {uint8_t(v.x*scale),uint8_t(v.y*scale),uint8_t(v.z*scale),uint8_t(power+128)};
}
void saveHDR(const std::string& path,const std::vector<V>& pixels,int w,int h){
    std::ofstream out(path,std::ios::binary);
    out.exceptions(std::ios::badbit|std::ios::failbit);
    out<<"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y "<<h<<" +X "<<w<<"\n";
    std::vector<unsigned char> lane(w);
    for(int y=0;y<h;++y){
        out.put(2);out.put(2);out.put(char(w>>8));out.put(char(w&255));
        for(int c=0;c<4;++c){
            for(int x=0;x<w;++x)lane[x]=rgbe(pixels[y*w+x])[c];
            int start=0;
            auto flush=[&](int end){
                while(start<end){
                    int n=std::min(128,end-start);out.put(char(n));
                    out.write(reinterpret_cast<const char*>(&lane[start]),n);
                    start+=n;
                }
            };
            for(int x=0;x<w;){
                int run=1;
                while(x+run<w&&run<127&&lane[x+run]==lane[x])++run;
                if(run>=4){
                    flush(x);out.put(char(128+run));out.put(char(lane[x]));
                    start=x+run;
                }
                x+=run;
            }
            flush(w);
        }
    }
}
uint8_t srgb(float x){
    // The web renderer applies the final view transform to this display dome.
    float t=clamp(x);
    return uint8_t(255*(t<.0031308f?t*12.92f:1.055f*std::pow(t,1.f/2.4f)-.055f)+.5f);
}
}

int main(int argc,char**argv){
    if(argc!=2) return 2;
    std::filesystem::create_directories(argv[1]);
    std::mt19937 mt(41279);
    for(auto& slab:noiseData)for(auto& row:slab)for(auto& cell:row) cell=float(mt()>>8)/16777216.f;
    for(int m=0;m<4;++m){
        const auto& w=presets[m];
        const std::string prefix=std::string(argv[1])+"/jiangnan_sky_"+w.name;
        std::vector<V> pixels(W*H),low(W*H/4);
        std::vector<uint8_t> rgb(W*H*3);
        #pragma omp parallel for schedule(dynamic,4)
        for(int y=0;y<H;++y){
            float elevation=pi*(.5f-(y+.5f)/H),cosE=std::cos(elevation);
            for(int x=0;x<W;++x){
                int i=y*W+x;
                float a=2*pi*((x+.5f)/W-.5f);
                V d={cosE*std::cos(a),std::sin(elevation),cosE*std::sin(a)};
                V c=pixels[i]=sky(d,w,m,i);
                rgb[3*i]=srgb(c.x);rgb[3*i+1]=srgb(c.y);rgb[3*i+2]=srgb(c.z);
            }
        }
        for(int y=0;y<H/2;++y)for(int x=0;x<W/2;++x){
            int o=y*2*W+x*2;
            low[y*W/2+x]=(pixels[o]+pixels[o+1]+pixels[o+W]+pixels[o+W+1])*.25f;
        }
        saveHDR(prefix+"_4k.hdr",pixels,W,H);
        saveHDR(prefix+"_2k.hdr",low,W/2,H/2);
        uint8_t* encoded=nullptr;
        size_t n=WebPEncodeRGB(rgb.data(),W,H,3*W,96,&encoded);
        if(n==0)return 1;
        std::ofstream out(prefix+"_4k.webp",std::ios::binary);
        out.write(reinterpret_cast<char*>(encoded),n);
        if(!out.good())return 1;
        WebPFree(encoded);
        std::printf("Rendered %s\n",w.name);std::fflush(stdout);
    }
}
