// Worker-only 16-bit stable counting radix. Positions stay in the same address
// space for the lifetime of the stream. f64 here matches ECMAScript arithmetic.
typedef unsigned u32;
typedef unsigned short u16;
typedef struct {float x,y,z,pad;} Point;
typedef struct {u32 offset,count;} Tile;
typedef struct {double p[3],r[3],u[3],f[3],tx,ty,near;} Camera;
static u32 bucket[65536];

__attribute__((export_name("order")))
u32 order(const Camera *restrict c, const Tile *restrict tiles, u32 count,
          const Point *restrict atlas, u32 capacity, u16 *restrict keys,
          u32 *restrict values, u32 *restrict sorted) {
  __builtin_memset(bucket,0,sizeof(bucket));
  const double ox=c->p[0],oy=c->p[1],oz=c->p[2];
  const double i=c->f[0],j=c->f[1],k=c->f[2];
  const double a=c->u[0],b=c->u[1],d=c->u[2];
  const double u=c->r[0],v=c->r[1],w=c->r[2];
  const double tx=c->tx*1.075,ty=c->ty*1.075,near=c->near;
  u32 n=0;
  for(u32 t=0;t<count;t++){
    const u32 from=tiles[t].offset,end=from+tiles[t].count;
    for(u32 r=from;r<end;r++){
      const double x=atlas[r].x-ox,y=atlas[r].y-oy,z=atlas[r].z-oz;
      const double depth=i*x+j*y+k*z;
      if(depth<=near || depth>2400.)continue;
      const double pad=atlas[r].pad;
      if(__builtin_fabs(u*x+v*y+w*z)>tx*depth+pad || __builtin_fabs(a*x+b*y+d*z)>ty*depth+pad)continue;
      if(n>=capacity)return ~0u;
      u32 key=(u32)(5242800./(depth+80.));
      bucket[key]++;
      keys[n]=(u16)key;
      values[n++]=r;
    }
  }
  u32 sum=0;
  for(u32 i=0;i<65536;i++){
    u32 freq=bucket[i];
    bucket[i]=sum;
    sum+=freq;
  }
  for(u32 i=0;i<n;i++)sorted[bucket[keys[i]]++]=values[i];
  return n;
}
