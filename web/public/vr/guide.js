var gp=0,th=1,xp=2;var Jo=1,_p=2,Dr=3,Dn=0,tn=1,Le=2,Os=0,Ur=1,eh=2,nh=3,ih=4,yp=5;var Bs=100,vp=101,Sp=102,Mp=103,bp=104,wp=200,Tp=201,Ap=202,Ep=203,sh=204,rh=205,Rp=206,Cp=207,Ip=208,Pp=209,Lp=210,Np=211,Dp=212,Up=213,Fp=214,cc=0,lc=1,uc=2,Sr=3,hc=4,dc=5,fc=6,pc=7,oh=0,Op=1,Bp=2,mi=0,ah=1,ch=2,lh=3,uh=4,hh=5,dh=6,fh=7,Vu="attached",kp="detached",ph=300,ks=301,Fr=302,Or=303,Pc=304,$i=1e3,bn=1001,Mr=1002,be=1003,Lc=1004;var zs=1005;var ye=1006,Br=1007;var Un=1008;var Rn=1009,mh=1010,gh=1011,kr=1012,zr=1013,Fn=1014,ln=1015,en=1016,Nc=1017,Dc=1018,Vs=1020,xh=35902,_h=35899,yh=1021,vh=1022,Zn=1023,Di=1026,zi=1027,Uc=1028,Fc=1029,rs=1030,Oc=1031;var Vr=1033,$o=33776,jo=33777,Qo=33778,ta=33779,Bc=35840,kc=35841,zc=35842,Vc=35843,Hc=36196,Gc=37492,Wc=37496,Xc=37488,qc=37489,ea=37490,Yc=37491,Kc=37808,Zc=37809,Jc=37810,$c=37811,jc=37812,Qc=37813,tl=37814,el=37815,nl=37816,il=37817,sl=37818,rl=37819,ol=37820,al=37821,cl=36492,ll=36494,ul=36495,hl=36283,dl=36284,na=36285,fl=36286;var ws=2300,Ts=2301,oc=2302,Hu=2303,Gu=2400,Wu=2401,Xu=2402,zp=2500;var Sh=0,ia=1,Hr=2,Vp=3200;var pl=0,Hp=1,ri="",he="srgb",He="srgb-linear",Ro="linear",ae="srgb";var ac=7680;var Gp=519,Wp=512,Xp=513,qp=514,Mh=515,Yp=516,Kp=517,bh=518,wh=519,Th=35044,Ah=35048;var Gr="300 es",qn=2e3,br=2001;function C0(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function I0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function wr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Zp(){let s=wr("canvas");return s.style.display="block",s}var Ef={},Tr=null;function Co(...s){let t="THREE."+s.shift();Tr?Tr("log",t,...s):console.log(t,...s)}function Jp(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function At(...s){s=Jp(s);let t="THREE."+s.shift();if(Tr)Tr("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Dt(...s){s=Jp(s);let t="THREE."+s.shift();if(Tr)Tr("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function bs(...s){let t=s.join(" ");t in Ef||(Ef[t]=!0,At(...s))}function $p(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var jp={[cc]:cc,[uc]:fc,[hc]:hc,[Sr]:dc,[lc]:lc,[fc]:uc,[pc]:pc,[dc]:Sr},hi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,t);t.target=null}}},on=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Rf=1234567,Ao=Math.PI/180,As=180/Math.PI;function gi(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(on[s&255]+on[s>>8&255]+on[s>>16&255]+on[s>>24&255]+"-"+on[t&255]+on[t>>8&255]+"-"+on[t>>16&15|64]+on[t>>24&255]+"-"+on[e&63|128]+on[e>>8&255]+"-"+on[e>>16&255]+on[e>>24&255]+on[n&255]+on[n>>8&255]+on[n>>16&255]+on[n>>24&255]).toLowerCase()}function zt(s,t,e){return Math.max(t,Math.min(e,s))}function Eh(s,t){return(s%t+t)%t}function P0(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function L0(s,t,e){return s!==t?(e-s)/(t-s):0}function Eo(s,t,e){return(1-e)*s+e*t}function N0(s,t,e,n){return Eo(s,t,1-Math.exp(-e*n))}function D0(s,t=1){return t-Math.abs(Eh(s,t*2)-t)}function U0(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function F0(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function O0(s,t){return s+Math.floor(Math.random()*(t-s+1))}function B0(s,t){return s+Math.random()*(t-s)}function k0(s){return s*(.5-Math.random())}function z0(s){s!==void 0&&(Rf=s);let t=Rf+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function V0(s){return s*Ao}function H0(s){return s*As}function G0(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function W0(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Rh(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function X0(s,t,e,n,i){let r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+n)/2),u=o((t+n)/2),h=r((t-n)/2),d=o((t-n)/2),f=r((n-t)/2),p=o((n-t)/2);switch(i){case"XYX":s.set(a*u,c*h,c*d,a*l);break;case"YZY":s.set(c*d,a*u,c*h,a*l);break;case"ZXZ":s.set(c*h,c*d,a*u,a*l);break;case"XZX":s.set(a*u,c*p,c*f,a*l);break;case"YXY":s.set(c*f,a*u,c*p,a*l);break;case"ZYZ":s.set(c*p,c*f,a*u,a*l);break;default:At("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function ml(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ch(s,t){if(t.constructor===Float32Array)return s;let e=ml(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Ih(s,t){if(t.constructor===Float32Array)return s;let e=ml(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var un={DEG2RAD:Ao,RAD2DEG:As,generateUUID:gi,clamp:zt,euclideanModulo:Eh,mapLinear:P0,inverseLerp:L0,lerp:Eo,damp:N0,pingpong:D0,smoothstep:U0,smootherstep:F0,randInt:O0,randFloat:B0,randFloatSpread:k0,seededRandom:z0,degToRad:V0,radToDeg:H0,isPowerOfTwo:G0,ceilPowerOfTwo:W0,floorPowerOfTwo:Rh,setQuaternionFromProperEuler:X0,normalize:Ih,denormalize:Ch},Ct=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*i+t.x,this.y=r*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ze=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,o,a){let c=n[i+0],l=n[i+1],u=n[i+2],h=n[i+3],d=r[o+0],f=r[o+1],p=r[o+2],x=r[o+3];if(h!==x||c!==d||l!==f||u!==p){let m=c*d+l*f+u*p+h*x;m<0&&(d=-d,f=-f,p=-p,x=-x,m=-m);let g=1-a;if(m<.9995){let y=Math.acos(m),M=Math.sin(y);g=Math.sin(g*y)/M,a=Math.sin(a*y)/M,c=c*g+d*a,l=l*g+f*a,u=u*g+p*a,h=h*g+x*a}else{c=c*g+d*a,l=l*g+f*a,u=u*g+p*a,h=h*g+x*a;let y=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=y,l*=y,u*=y,h*=y}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,i,r,o){let a=n[i],c=n[i+1],l=n[i+2],u=n[i+3],h=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+u*h+c*f-l*d,t[e+1]=c*p+u*d+l*h-a*f,t[e+2]=l*p+u*f+a*d-c*h,t[e+3]=u*p-a*h-c*d-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(i/2),h=a(r/2),d=c(n/2),f=c(i/2),p=c(r/2);switch(o){case"XYZ":this._x=d*u*h+l*f*p,this._y=l*f*h-d*u*p,this._z=l*u*p+d*f*h,this._w=l*u*h-d*f*p;break;case"YXZ":this._x=d*u*h+l*f*p,this._y=l*f*h-d*u*p,this._z=l*u*p-d*f*h,this._w=l*u*h+d*f*p;break;case"ZXY":this._x=d*u*h-l*f*p,this._y=l*f*h+d*u*p,this._z=l*u*p+d*f*h,this._w=l*u*h-d*f*p;break;case"ZYX":this._x=d*u*h-l*f*p,this._y=l*f*h+d*u*p,this._z=l*u*p-d*f*h,this._w=l*u*h+d*f*p;break;case"YZX":this._x=d*u*h+l*f*p,this._y=l*f*h+d*u*p,this._z=l*u*p-d*f*h,this._w=l*u*h-d*f*p;break;case"XZY":this._x=d*u*h-l*f*p,this._y=l*f*h-d*u*p,this._z=l*u*p+d*f*h,this._w=l*u*h+d*f*p;break;default:At("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],u=e[6],h=e[10],d=n+a+h;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-c)*f,this._y=(r-l)*f,this._z=(o-i)*f}else if(n>a&&n>h){let f=2*Math.sqrt(1+n-a-h);this._w=(u-c)/f,this._x=.25*f,this._y=(i+o)/f,this._z=(r+l)/f}else if(a>h){let f=2*Math.sqrt(1+a-n-h);this._w=(r-l)/f,this._x=(i+o)/f,this._y=.25*f,this._z=(c+u)/f}else{let f=2*Math.sqrt(1+h-n-a);this._w=(o-i)/f,this._x=(r+l)/f,this._y=(c+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(zt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,u=e._w;return this._x=n*u+o*a+i*l-r*c,this._y=i*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-i*a,this._w=o*u-n*a-i*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,i=-i,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){let l=Math.acos(a),u=Math.sin(l);c=Math.sin(c*l)/u,e=Math.sin(e*l)/u,this._x=this._x*c+n*e,this._y=this._y*c+i*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+i*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Cf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Cf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*i-a*n),u=2*(a*e-r*i),h=2*(r*n-o*e);return this.x=e+c*l+o*h-a*u,this.y=n+c*u+a*l-r*h,this.z=i+c*h+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=i*c-r*a,this.y=r*o-n*c,this.z=n*a-i*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return gu.copy(this).projectOnVector(t),this.sub(gu)}reflect(t){return this.sub(gu.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},gu=new N,Cf=new Ze,Ut=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,i,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,c,l)}set(t,e,n,i,r,o,a,c,l){let u=this.elements;return u[0]=t,u[1]=i,u[2]=a,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],h=n[7],d=n[2],f=n[5],p=n[8],x=i[0],m=i[3],g=i[6],y=i[1],M=i[4],v=i[7],b=i[2],w=i[5],_=i[8];return r[0]=o*x+a*y+c*b,r[3]=o*m+a*M+c*w,r[6]=o*g+a*v+c*_,r[1]=l*x+u*y+h*b,r[4]=l*m+u*M+h*w,r[7]=l*g+u*v+h*_,r[2]=d*x+f*y+p*b,r[5]=d*m+f*M+p*w,r[8]=d*g+f*v+p*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return e*o*u-e*a*l-n*r*u+n*a*c+i*r*l-i*o*c}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=u*o-a*l,d=a*c-u*r,f=l*r-o*c,p=e*h+n*d+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=h*x,t[1]=(i*l-u*n)*x,t[2]=(a*n-i*o)*x,t[3]=d*x,t[4]=(u*e-i*c)*x,t[5]=(i*r-a*e)*x,t[6]=f*x,t[7]=(n*c-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-i*l,i*c,-i*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return bs("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(xu.makeScale(t,e)),this}rotate(t){return bs("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(xu.makeRotation(-t)),this}translate(t,e){return bs("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(xu.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},xu=new Ut,If=new Ut().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Pf=new Ut().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function q0(){let s={enabled:!0,workingColorSpace:He,spaces:{},convert:function(i,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ae&&(i.r=Ni(i.r),i.g=Ni(i.g),i.b=Ni(i.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ae&&(i.r=vr(i.r),i.g=vr(i.g),i.b=vr(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ri?Ro:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,o){return i.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[He]:{primaries:t,whitePoint:n,transfer:Ro,toXYZ:If,fromXYZ:Pf,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:he},outputColorSpaceConfig:{drawingBufferColorSpace:he}},[he]:{primaries:t,whitePoint:n,transfer:ae,toXYZ:If,fromXYZ:Pf,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:he}}}),s}var Ht=q0();function Ni(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function vr(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var sr,mc=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{sr===void 0&&(sr=wr("canvas")),sr.width=t.width,sr.height=t.height;let i=sr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=sr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=wr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=Ni(r[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ni(e[n]/255)*255):e[n]=Ni(e[n]);return{data:e,width:t.width,height:t.height}}else return At("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Y0=0,Ar=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Y0++}),this.uuid=gi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(_u(i[o].image)):r.push(_u(i[o]))}else r=_u(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function _u(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?mc.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(At("Texture: Unable to serialize Texture."),{})}var K0=0,yu=new N,ke=class s extends hi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=bn,i=bn,r=ye,o=Un,a=Zn,c=Rn,l=s.DEFAULT_ANISOTROPY,u=ri){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:K0++}),this.uuid=gi(),this.name="",this.source=new Ar(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Ct(0,0),this.repeat=new Ct(1,1),this.center=new Ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ut,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(yu).x}get height(){return this.source.getSize(yu).y}get depth(){return this.source.getSize(yu).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){At(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){At(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ph)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case $i:t.x=t.x-Math.floor(t.x);break;case bn:t.x=t.x<0?0:1;break;case Mr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case $i:t.y=t.y-Math.floor(t.y);break;case bn:t.y=t.y<0?0:1;break;case Mr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};ke.DEFAULT_IMAGE=null;ke.DEFAULT_MAPPING=ph;ke.DEFAULT_ANISOTROPY=1;var $t=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,c=t.elements,l=c[0],u=c[4],h=c[8],d=c[1],f=c[5],p=c[9],x=c[2],m=c[6],g=c[10];if(Math.abs(u-d)<.01&&Math.abs(h-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+x)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(l+1)/2,v=(f+1)/2,b=(g+1)/2,w=(u+d)/4,_=(h+x)/4,S=(p+m)/4;return M>v&&M>b?M<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(M),i=w/n,r=_/n):v>b?v<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(v),n=w/i,r=S/i):b<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(b),n=_/r,i=S/r),this.set(n,i,r,e),this}let y=Math.sqrt((m-p)*(m-p)+(h-x)*(h-x)+(d-u)*(d-u));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(h-x)/y,this.z=(d-u)/y,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this.w=zt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this.w=zt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},gc=class extends hi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ye,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new $t(0,0,t,e),this.scissorTest=!1,this.viewport=new $t(0,0,t,e),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new ke({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:ye,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new Ar(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},xn=class extends gc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Es=class extends ke{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=be,this.minFilter=be,this.wrapR=bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var xc=class extends ke{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=be,this.minFilter=be,this.wrapR=bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var xt=class s{static{this.prototype.isMatrix4=!0}constructor(t,e,n,i,r,o,a,c,l,u,h,d,f,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,c,l,u,h,d,f,p,x,m)}set(t,e,n,i,r,o,a,c,l,u,h,d,f,p,x,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=i,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=u,g[10]=h,g[14]=d,g[3]=f,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/rr.setFromMatrixColumn(t,0).length(),r=1/rr.setFromMatrixColumn(t,1).length(),o=1/rr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let d=o*u,f=o*h,p=a*u,x=a*h;e[0]=c*u,e[4]=-c*h,e[8]=l,e[1]=f+p*l,e[5]=d-x*l,e[9]=-a*c,e[2]=x-d*l,e[6]=p+f*l,e[10]=o*c}else if(t.order==="YXZ"){let d=c*u,f=c*h,p=l*u,x=l*h;e[0]=d+x*a,e[4]=p*a-f,e[8]=o*l,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=f*a-p,e[6]=x+d*a,e[10]=o*c}else if(t.order==="ZXY"){let d=c*u,f=c*h,p=l*u,x=l*h;e[0]=d-x*a,e[4]=-o*h,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*u,e[9]=x-d*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let d=o*u,f=o*h,p=a*u,x=a*h;e[0]=c*u,e[4]=p*l-f,e[8]=d*l+x,e[1]=c*h,e[5]=x*l+d,e[9]=f*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let d=o*c,f=o*l,p=a*c,x=a*l;e[0]=c*u,e[4]=x-d*h,e[8]=p*h+f,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-l*u,e[6]=f*h+p,e[10]=d-x*h}else if(t.order==="XZY"){let d=o*c,f=o*l,p=a*c,x=a*l;e[0]=c*u,e[4]=-h,e[8]=l*u,e[1]=d*h+x,e[5]=o*u,e[9]=f*h-p,e[2]=p*h-f,e[6]=a*u,e[10]=x*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Z0,t,J0)}lookAt(t,e,n){let i=this.elements;return Cn.subVectors(t,e),Cn.lengthSq()===0&&(Cn.z=1),Cn.normalize(),Xi.crossVectors(n,Cn),Xi.lengthSq()===0&&(Math.abs(n.z)===1?Cn.x+=1e-4:Cn.z+=1e-4,Cn.normalize(),Xi.crossVectors(n,Cn)),Xi.normalize(),Da.crossVectors(Cn,Xi),i[0]=Xi.x,i[4]=Da.x,i[8]=Cn.x,i[1]=Xi.y,i[5]=Da.y,i[9]=Cn.y,i[2]=Xi.z,i[6]=Da.z,i[10]=Cn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],h=n[5],d=n[9],f=n[13],p=n[2],x=n[6],m=n[10],g=n[14],y=n[3],M=n[7],v=n[11],b=n[15],w=i[0],_=i[4],S=i[8],C=i[12],A=i[1],R=i[5],P=i[9],D=i[13],I=i[2],O=i[6],B=i[10],z=i[14],Q=i[3],H=i[7],X=i[11],tt=i[15];return r[0]=o*w+a*A+c*I+l*Q,r[4]=o*_+a*R+c*O+l*H,r[8]=o*S+a*P+c*B+l*X,r[12]=o*C+a*D+c*z+l*tt,r[1]=u*w+h*A+d*I+f*Q,r[5]=u*_+h*R+d*O+f*H,r[9]=u*S+h*P+d*B+f*X,r[13]=u*C+h*D+d*z+f*tt,r[2]=p*w+x*A+m*I+g*Q,r[6]=p*_+x*R+m*O+g*H,r[10]=p*S+x*P+m*B+g*X,r[14]=p*C+x*D+m*z+g*tt,r[3]=y*w+M*A+v*I+b*Q,r[7]=y*_+M*R+v*O+b*H,r[11]=y*S+M*P+v*B+b*X,r[15]=y*C+M*D+v*z+b*tt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],h=t[6],d=t[10],f=t[14],p=t[3],x=t[7],m=t[11],g=t[15],y=c*f-l*d,M=a*f-l*h,v=a*d-c*h,b=o*f-l*u,w=o*d-c*u,_=o*h-a*u;return e*(x*y-m*M+g*v)-n*(p*y-m*b+g*w)+i*(p*M-x*b+g*_)-r*(p*v-x*w+m*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],u=t[10];return e*(o*u-a*l)-n*(r*u-a*c)+i*(r*l-o*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=t[9],d=t[10],f=t[11],p=t[12],x=t[13],m=t[14],g=t[15],y=e*a-n*o,M=e*c-i*o,v=e*l-r*o,b=n*c-i*a,w=n*l-r*a,_=i*l-r*c,S=u*x-h*p,C=u*m-d*p,A=u*g-f*p,R=h*m-d*x,P=h*g-f*x,D=d*g-f*m,I=y*D-M*P+v*R+b*A-w*C+_*S;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/I;return t[0]=(a*D-c*P+l*R)*O,t[1]=(i*P-n*D-r*R)*O,t[2]=(x*_-m*w+g*b)*O,t[3]=(d*w-h*_-f*b)*O,t[4]=(c*A-o*D-l*C)*O,t[5]=(e*D-i*A+r*C)*O,t[6]=(m*v-p*_-g*M)*O,t[7]=(u*_-d*v+f*M)*O,t[8]=(o*P-a*A+l*S)*O,t[9]=(n*A-e*P-r*S)*O,t[10]=(p*w-x*v+g*y)*O,t[11]=(h*v-u*w-f*y)*O,t[12]=(a*C-o*R-c*S)*O,t[13]=(e*R-n*C+i*S)*O,t[14]=(x*M-p*b-m*y)*O,t[15]=(u*b-h*M+d*y)*O,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-i*c,l*c+i*a,0,l*a+i*c,u*a+n,u*c-i*o,0,l*c-i*a,u*c+i*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,o){return this.set(1,n,r,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,u=o+o,h=a+a,d=r*l,f=r*u,p=r*h,x=o*u,m=o*h,g=a*h,y=c*l,M=c*u,v=c*h,b=n.x,w=n.y,_=n.z;return i[0]=(1-(x+g))*b,i[1]=(f+v)*b,i[2]=(p-M)*b,i[3]=0,i[4]=(f-v)*w,i[5]=(1-(d+g))*w,i[6]=(m+y)*w,i[7]=0,i[8]=(p+M)*_,i[9]=(m-y)*_,i[10]=(1-(d+x))*_,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=rr.set(i[0],i[1],i[2]).length(),a=rr.set(i[4],i[5],i[6]).length(),c=rr.set(i[8],i[9],i[10]).length();r<0&&(o=-o),ei.copy(this);let l=1/o,u=1/a,h=1/c;return ei.elements[0]*=l,ei.elements[1]*=l,ei.elements[2]*=l,ei.elements[4]*=u,ei.elements[5]*=u,ei.elements[6]*=u,ei.elements[8]*=h,ei.elements[9]*=h,ei.elements[10]*=h,e.setFromRotationMatrix(ei),n.x=o,n.y=a,n.z=c,this}makePerspective(t,e,n,i,r,o,a=qn,c=!1){let l=this.elements,u=2*r/(e-t),h=2*r/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i),p,x;if(c)p=r/(o-r),x=o*r/(o-r);else if(a===qn)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===br)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,o,a=qn,c=!1){let l=this.elements,u=2/(e-t),h=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i),p,x;if(c)p=1/(o-r),x=o/(o-r);else if(a===qn)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===br)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=h,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},rr=new N,ei=new xt,Z0=new N(0,0,0),J0=new N(1,1,1),Xi=new N,Da=new N,Cn=new N,Lf=new xt,Nf=new Ze,Yn=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],o=i[4],a=i[8],c=i[1],l=i[5],u=i[9],h=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(zt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-zt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(zt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-zt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(zt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-zt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:At("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Lf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Lf,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Nf.setFromEuler(this),this.setFromQuaternion(Nf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Yn.DEFAULT_ORDER="XYZ";var Er=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},$0=0,Df=new N,or=new Ze,Ai=new xt,Ua=new N,xo=new N,j0=new N,Q0=new Ze,Uf=new N(1,0,0),Ff=new N(0,1,0),Of=new N(0,0,1),Bf={type:"added"},tx={type:"removed"},ar={type:"childadded",child:null},vu={type:"childremoved",child:null},we=class s extends hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:$0++}),this.uuid=gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new N,e=new Yn,n=new Ze,i=new N(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new xt},normalMatrix:{value:new Ut}}),this.matrix=new xt,this.matrixWorld=new xt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Er,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return or.setFromAxisAngle(t,e),this.quaternion.multiply(or),this}rotateOnWorldAxis(t,e){return or.setFromAxisAngle(t,e),this.quaternion.premultiply(or),this}rotateX(t){return this.rotateOnAxis(Uf,t)}rotateY(t){return this.rotateOnAxis(Ff,t)}rotateZ(t){return this.rotateOnAxis(Of,t)}translateOnAxis(t,e){return Df.copy(t).applyQuaternion(this.quaternion),this.position.add(Df.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Uf,t)}translateY(t){return this.translateOnAxis(Ff,t)}translateZ(t){return this.translateOnAxis(Of,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ai.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ua.copy(t):Ua.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),xo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ai.lookAt(xo,Ua,this.up):Ai.lookAt(Ua,xo,this.up),this.quaternion.setFromRotationMatrix(Ai),i&&(Ai.extractRotation(i.matrixWorld),or.setFromRotationMatrix(Ai),this.quaternion.premultiply(or.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Dt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Bf),ar.child=t,this.dispatchEvent(ar),ar.child=null):Dt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(tx),vu.child=t,this.dispatchEvent(vu),vu.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ai.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ai.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ai),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Bf),ar.child=t,this.dispatchEvent(ar),ar.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xo,t,j0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xo,Q0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));i.material=a}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];i.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),h=o(t.shapes),d=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};we.DEFAULT_UP=new N(0,1,0);we.DEFAULT_MATRIX_AUTO_UPDATE=!0;we.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var je=class extends we{constructor(){super(),this.isGroup=!0,this.type="Group"}},ex={type:"move"},Rr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new je,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new je,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new je,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,n),g=this._getHandJoint(l,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,p=.005;l.inputState.pinching&&d>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ex)))}return a!==null&&(a.visible=i!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new je;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Qp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},qi={h:0,s:0,l:0},Fa={h:0,s:0,l:0};function Su(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var Et=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=he){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ht.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=Ht.workingColorSpace){return this.r=t,this.g=e,this.b=n,Ht.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=Ht.workingColorSpace){if(t=Eh(t,1),e=zt(e,0,1),n=zt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Su(o,r,t+1/3),this.g=Su(o,r,t),this.b=Su(o,r,t-1/3)}return Ht.colorSpaceToWorking(this,i),this}setStyle(t,e=he){function n(r){r!==void 0&&parseFloat(r)<1&&At("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:At("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);At("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=he){let n=Qp[t.toLowerCase()];return n!==void 0?this.setHex(n,e):At("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ni(t.r),this.g=Ni(t.g),this.b=Ni(t.b),this}copyLinearToSRGB(t){return this.r=vr(t.r),this.g=vr(t.g),this.b=vr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=he){return Ht.workingToColorSpace(an.copy(this),t),Math.round(zt(an.r*255,0,255))*65536+Math.round(zt(an.g*255,0,255))*256+Math.round(zt(an.b*255,0,255))}getHexString(t=he){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ht.workingColorSpace){Ht.workingToColorSpace(an.copy(this),e);let n=an.r,i=an.g,r=an.b,o=Math.max(n,i,r),a=Math.min(n,i,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case n:c=(i-r)/h+(i<r?6:0);break;case i:c=(r-n)/h+2;break;case r:c=(n-i)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=Ht.workingColorSpace){return Ht.workingToColorSpace(an.copy(this),e),t.r=an.r,t.g=an.g,t.b=an.b,t}getStyle(t=he){Ht.workingToColorSpace(an.copy(this),t);let e=an.r,n=an.g,i=an.b;return t!==he?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(qi),this.setHSL(qi.h+t,qi.s+e,qi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(qi),t.getHSL(Fa);let n=Eo(qi.h,Fa.h,e),i=Eo(qi.s,Fa.s,e),r=Eo(qi.l,Fa.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},an=new Et;Et.NAMES=Qp;var Kn=class extends we{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Yn,this.environmentIntensity=1,this.environmentRotation=new Yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},ni=new N,Ei=new N,Mu=new N,Ri=new N,cr=new N,lr=new N,kf=new N,bu=new N,wu=new N,Tu=new N,Au=new $t,Eu=new $t,Ru=new $t,cn=class s{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),ni.subVectors(t,e),i.cross(ni);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){ni.subVectors(i,e),Ei.subVectors(n,e),Mu.subVectors(t,e);let o=ni.dot(ni),a=ni.dot(Ei),c=ni.dot(Mu),l=Ei.dot(Ei),u=Ei.dot(Mu),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;let d=1/h,f=(l*c-a*u)*d,p=(o*u-a*c)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Ri)===null?!1:Ri.x>=0&&Ri.y>=0&&Ri.x+Ri.y<=1}static getInterpolation(t,e,n,i,r,o,a,c){return this.getBarycoord(t,e,n,i,Ri)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ri.x),c.addScaledVector(o,Ri.y),c.addScaledVector(a,Ri.z),c)}static getInterpolatedAttribute(t,e,n,i,r,o){return Au.setScalar(0),Eu.setScalar(0),Ru.setScalar(0),Au.fromBufferAttribute(t,e),Eu.fromBufferAttribute(t,n),Ru.fromBufferAttribute(t,i),o.setScalar(0),o.addScaledVector(Au,r.x),o.addScaledVector(Eu,r.y),o.addScaledVector(Ru,r.z),o}static isFrontFacing(t,e,n,i){return ni.subVectors(n,e),Ei.subVectors(t,e),ni.cross(Ei).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ni.subVectors(this.c,this.b),Ei.subVectors(this.a,this.b),ni.cross(Ei).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,o,a;cr.subVectors(i,n),lr.subVectors(r,n),bu.subVectors(t,n);let c=cr.dot(bu),l=lr.dot(bu);if(c<=0&&l<=0)return e.copy(n);wu.subVectors(t,i);let u=cr.dot(wu),h=lr.dot(wu);if(u>=0&&h<=u)return e.copy(i);let d=c*h-u*l;if(d<=0&&c>=0&&u<=0&&c-u>0)return o=c/(c-u),e.copy(n).addScaledVector(cr,o);Tu.subVectors(t,r);let f=cr.dot(Tu),p=lr.dot(Tu);if(p>=0&&f<=p)return e.copy(r);let x=f*l-c*p;if(x<=0&&l>=0&&p<=0)return a=l/(l-p),e.copy(n).addScaledVector(lr,a);let m=u*p-f*h;if(m<=0&&h-u>=0&&f-p>=0)return kf.subVectors(r,i),a=(h-u)/(h-u+(f-p)),e.copy(i).addScaledVector(kf,a);let g=1/(m+x+d);return o=x*g,a=d*g,e.copy(n).addScaledVector(cr,o).addScaledVector(lr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ie=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ii.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ii.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ii.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,ii):ii.fromBufferAttribute(r,o),ii.applyMatrix4(t.matrixWorld),this.expandByPoint(ii);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Oa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Oa.copy(n.boundingBox)),Oa.applyMatrix4(t.matrixWorld),this.union(Oa)}let i=t.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ii),ii.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(_o),Ba.subVectors(this.max,_o),ur.subVectors(t.a,_o),hr.subVectors(t.b,_o),dr.subVectors(t.c,_o),Yi.subVectors(hr,ur),Ki.subVectors(dr,hr),ys.subVectors(ur,dr);let e=[0,-Yi.z,Yi.y,0,-Ki.z,Ki.y,0,-ys.z,ys.y,Yi.z,0,-Yi.x,Ki.z,0,-Ki.x,ys.z,0,-ys.x,-Yi.y,Yi.x,0,-Ki.y,Ki.x,0,-ys.y,ys.x,0];return!Cu(e,ur,hr,dr,Ba)||(e=[1,0,0,0,1,0,0,0,1],!Cu(e,ur,hr,dr,Ba))?!1:(ka.crossVectors(Yi,Ki),e=[ka.x,ka.y,ka.z],Cu(e,ur,hr,dr,Ba))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ii).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ii).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ci[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ci[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ci[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ci[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ci[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ci[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ci[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ci[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ci),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ci=[new N,new N,new N,new N,new N,new N,new N,new N],ii=new N,Oa=new ie,ur=new N,hr=new N,dr=new N,Yi=new N,Ki=new N,ys=new N,_o=new N,Ba=new N,ka=new N,vs=new N;function Cu(s,t,e,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){vs.fromArray(s,r);let a=i.x*Math.abs(vs.x)+i.y*Math.abs(vs.y)+i.z*Math.abs(vs.z),c=t.dot(vs),l=e.dot(vs),u=n.dot(vs);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var Li=nx();function nx(){let s=new ArrayBuffer(4),t=new Float32Array(s),e=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[c|256]=32768,i[c]=24,i[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,i[c]=-l-1,i[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,i[c]=13,i[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,i[c]=24,i[c|256]=24):(n[c]=31744,n[c|256]=64512,i[c]=13,i[c|256]=13)}let r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,u=0;for(;(l&8388608)===0;)l<<=1,u-=8388608;l&=-8388609,u+=947912704,r[c]=l|u}for(let c=1024;c<2048;++c)r[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)o[c]=c<<23;o[31]=1199570944,o[32]=2147483648;for(let c=33;c<63;++c)o[c]=2147483648+(c-32<<23);o[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(a[c]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:o,offsetTable:a}}function ix(s){Math.abs(s)>65504&&At("DataUtils.toHalfFloat(): Value out of range."),s=zt(s,-65504,65504),Li.floatView[0]=s;let t=Li.uint32View[0],e=t>>23&511;return Li.baseTable[e]+((t&8388607)>>Li.shiftTable[e])}function sx(s){let t=s>>10;return Li.uint32View[0]=Li.mantissaTable[Li.offsetTable[t]+(s&1023)]+Li.exponentTable[t],Li.floatView[0]}var ji=class{static toHalfFloat(t){return ix(t)}static fromHalfFloat(t){return sx(t)}},Be=new N,za=new Ct,rx=0,ne=class extends hi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:rx++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Th,this.updateRanges=[],this.gpuType=ln,this.version=0,this._normalizationScale=t!==void 0?ml(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)za.fromBufferAttribute(this,e),za.applyMatrix3(t),this.setXY(e,za.x,za.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix3(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix4(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyNormalMatrix(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.transformDirection(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Ch(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ih(t,this.array)}};var Io=class extends ne{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Po=class extends ne{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Re=class extends ne{constructor(t,e,n){super(new Float32Array(t),e,n)}},ox=new ie,yo=new N,Iu=new N,wn=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):ox.setFromPoints(t).getCenter(n);let i=0;for(let r=0,o=t.length;r<o;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;yo.subVectors(t,this.center);let e=yo.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(yo,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Iu.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(yo.copy(t.center).add(Iu)),this.expandByPoint(yo.copy(t.center).sub(Iu))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ax=0,Xn=new xt,Pu=new we,fr=new N,In=new ie,vo=new ie,Ke=new N,ce=class s extends hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ax++}),this.uuid=gi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(C0(t)?Po:Io)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ut().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Xn.makeRotationFromQuaternion(t),this.applyMatrix4(Xn),this}rotateX(t){return Xn.makeRotationX(t),this.applyMatrix4(Xn),this}rotateY(t){return Xn.makeRotationY(t),this.applyMatrix4(Xn),this}rotateZ(t){return Xn.makeRotationZ(t),this.applyMatrix4(Xn),this}translate(t,e,n){return Xn.makeTranslation(t,e,n),this.applyMatrix4(Xn),this}scale(t,e,n){return Xn.makeScale(t,e,n),this.applyMatrix4(Xn),this}lookAt(t){return Pu.lookAt(t),Pu.updateMatrix(),this.applyMatrix4(Pu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(fr).negate(),this.translate(fr.x,fr.y,fr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let o=t[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Re(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&At("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ie);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Dt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];In.setFromBufferAttribute(r),this.morphTargetsRelative?(Ke.addVectors(this.boundingBox.min,In.min),this.boundingBox.expandByPoint(Ke),Ke.addVectors(this.boundingBox.max,In.max),this.boundingBox.expandByPoint(Ke)):(this.boundingBox.expandByPoint(In.min),this.boundingBox.expandByPoint(In.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Dt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new wn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Dt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let n=this.boundingSphere.center;if(In.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];vo.setFromBufferAttribute(a),this.morphTargetsRelative?(Ke.addVectors(In.min,vo.min),In.expandByPoint(Ke),Ke.addVectors(In.max,vo.max),In.expandByPoint(Ke)):(In.expandByPoint(vo.min),In.expandByPoint(vo.max))}In.getCenter(n);let i=0;for(let r=0,o=t.count;r<o;r++)Ke.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ke));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)Ke.fromBufferAttribute(a,l),c&&(fr.fromBufferAttribute(t,l),Ke.add(fr)),i=Math.max(i,n.distanceToSquared(Ke))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Dt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Dt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new ne(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let C=0;C<n.count;C++)a[C]=new N,c[C]=new N;let u=new N,h=new N,d=new N,f=new Ct,p=new Ct,x=new Ct,m=new N,g=new N;function y(C,A,R){l[C]=l[A]=l[R]=1,u.fromBufferAttribute(n,C),h.fromBufferAttribute(n,A),d.fromBufferAttribute(n,R),f.fromBufferAttribute(r,C),p.fromBufferAttribute(r,A),x.fromBufferAttribute(r,R),h.sub(u),d.sub(u),p.sub(f),x.sub(f);let P=1/(p.x*x.y-x.x*p.y);isFinite(P)&&(m.copy(h).multiplyScalar(x.y).addScaledVector(d,-p.y).multiplyScalar(P),g.copy(d).multiplyScalar(p.x).addScaledVector(h,-x.x).multiplyScalar(P),a[C].add(m),a[A].add(m),a[R].add(m),c[C].add(g),c[A].add(g),c[R].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let C=0,A=M.length;C<A;++C){let R=M[C],P=R.start,D=R.count;for(let I=P,O=P+D;I<O;I+=3)y(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let v=new N,b=new N,w=new N,_=new N;function S(C){w.fromBufferAttribute(i,C),_.copy(w);let A=a[C];v.copy(A),v.sub(w.multiplyScalar(w.dot(A))).normalize(),b.crossVectors(_,A);let P=b.dot(c[C])<0?-1:1;o.setXYZW(C,v.x,v.y,v.z,P)}for(let C=0,A=n.count;C<A;++C)l[C]&&S(C);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new ne(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new N,r=new N,o=new N,a=new N,c=new N,l=new N,u=new N,h=new N;if(t)for(let d=0,f=t.count;d<f;d+=3){let p=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),u.subVectors(o,r),h.subVectors(i,r),u.cross(h),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),a.add(u),c.add(u),l.add(u),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),u.subVectors(o,r),h.subVectors(i,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ke.fromBufferAttribute(t,e),Ke.normalize(),t.setXYZ(e,Ke.x,Ke.y,Ke.z)}toNonIndexed(){function t(a,c){let l=a.array,u=a.itemSize,h=a.normalized,d=new l.constructor(c.length*u),f=0,p=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?f=c[x]*a.data.stride+a.offset:f=c[x]*u;for(let g=0;g<u;g++)d[p++]=l[f++]}return new ne(d,u,h)}if(this.index===null)return At("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let a in i){let c=i[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){let d=l[u],f=t(d,n);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let i={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,d=l.length;h<d;h++){let f=l[h];u.push(f.toJSON(t.data))}u.length>0&&(i[c]=u,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let l in i){let u=i[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],h=r[l];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Qi=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Th,this.updateRanges=[],this.version=0,this.uuid=gi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=zf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=zf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function zf(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=gi()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var mn=new N,ts=class s{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i,this._normalizationScale=t!==void 0?ml(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)mn.fromBufferAttribute(this,e),mn.applyMatrix4(t),this.setXYZ(e,mn.x,mn.y,mn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)mn.fromBufferAttribute(this,e),mn.applyNormalMatrix(t),this.setXYZ(e,mn.x,mn.y,mn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)mn.fromBufferAttribute(this,e),mn.transformDirection(t),this.setXYZ(e,mn.x,mn.y,mn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Co("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new ne(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new s(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Co("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Ch(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ih(t,this.data.array)}},Lu=new N,cx=new N,lx=new Ut,gn=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Lu.subVectors(n,e).cross(cx.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Lu),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(i,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||lx.getNormalMatrix(t),i=this.coplanarPoint(Lu).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},ux=0,Tn=class extends hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ux++}),this.uuid=gi(),this.name="",this.type="Material",this.blending=Ur,this.side=Dn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=sh,this.blendDst=rh,this.blendEquation=Bs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Et(0,0,0),this.blendAlpha=0,this.depthFunc=Sr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Gp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ac,this.stencilZFail=ac,this.stencilZPass=ac,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){At(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){At(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=i(t.textures),o=i(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Et().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new gn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ct().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ct().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ii=new N,Nu=new N,Va=new N,Ha=new N,An=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ii)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ii.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ii.copy(this.origin).addScaledVector(this.direction,e),Ii.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Nu.copy(t).add(e).multiplyScalar(.5),Va.copy(e).sub(t).normalize(),Ha.copy(this.origin).sub(Nu);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Va),a=Ha.dot(this.direction),c=-Ha.dot(Va),l=Ha.lengthSq(),u=Math.abs(1-o*o),h,d,f,p;if(u>0)if(h=o*c-a,d=o*a-c,p=r*u,h>=0)if(d>=-p)if(d<=p){let x=1/u;h*=x,d*=x,f=h*(h+o*d+2*a)+d*(o*h+d+2*c)+l}else d=r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;else d=-r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;else d<=-p?(h=Math.max(0,-(-o*r+a)),d=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+d*(d+2*c)+l):d<=p?(h=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(h=Math.max(0,-(o*r+a)),d=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+d*(d+2*c)+l);else d=o>0?-r:r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(Nu).addScaledVector(Va,d),f}intersectSphere(t,e){if(t.radius<0)return null;Ii.subVectors(t.center,this.origin);let n=Ii.dot(this.direction),i=Ii.dot(Ii)-n*n,r=t.radius*t.radius;if(i>r)return null;let o=Math.sqrt(r-i),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return l>=0?(n=(t.min.x-d.x)*l,i=(t.max.x-d.x)*l):(n=(t.max.x-d.x)*l,i=(t.min.x-d.x)*l),u>=0?(r=(t.min.y-d.y)*u,o=(t.max.y-d.y)*u):(r=(t.max.y-d.y)*u,o=(t.min.y-d.y)*u),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),h>=0?(a=(t.min.z-d.z)*h,c=(t.max.z-d.z)*h):(a=(t.max.z-d.z)*h,c=(t.min.z-d.z)*h),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ii)!==null}intersectTriangle(t,e,n,i,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,u=a.z,h=t.x-o.x,d=t.y-o.y,f=t.z-o.z,p=e.x-o.x,x=e.y-o.y,m=e.z-o.z,g=n.x-o.x,y=n.y-o.y,M=n.z-o.z,v=Math.abs(c),b=Math.abs(l),w=Math.abs(u),_,S,C,A,R,P,D,I,O,B,z,Q;if(v>=b&&v>=w?(C=c,P=h,O=p,Q=g,c>=0?(_=l,S=u,A=d,R=f,D=x,I=m,B=y,z=M):(_=u,S=l,A=f,R=d,D=m,I=x,B=M,z=y)):b>=w?(C=l,P=d,O=x,Q=y,l>=0?(_=u,S=c,A=f,R=h,D=m,I=p,B=M,z=g):(_=c,S=u,A=h,R=f,D=p,I=m,B=g,z=M)):(C=u,P=f,O=m,Q=M,u>=0?(_=c,S=l,A=h,R=d,D=p,I=x,B=g,z=y):(_=l,S=c,A=d,R=h,D=x,I=p,B=y,z=g)),C===0)return null;let H=_/C,X=S/C,tt=1/C,pt=A-H*P,wt=R-X*P,Y=D-H*O,st=I-X*O,vt=B-H*Q,It=z-X*Q,dt=vt*st-It*Y,Ft=pt*It-wt*vt,Ie=Y*wt-st*pt;if(i){if(dt<0||Ft<0||Ie<0)return null}else if((dt<0||Ft<0||Ie<0)&&(dt>0||Ft>0||Ie>0))return null;let Lt=dt+Ft+Ie;if(Lt===0)return null;let Qt=tt*(dt*P+Ft*O+Ie*Q);return(Lt>0?Qt<0:Qt>0)?null:this.at(Qt/Lt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},_n=class extends Tn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Et(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.combine=oh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Vf=new xt,Ss=new An,Ga=new wn,Hf=new N,Wa=new N,Xa=new N,qa=new N,Du=new N,Ya=new N,Gf=new N,Ka=new N,Te=class extends we{constructor(t=new ce,e=new _n){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let a=this.morphTargetInfluences;if(r&&a){Ya.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=a[c],h=r[c];u!==0&&(Du.fromBufferAttribute(h,t),o?Ya.addScaledVector(Du,u):Ya.addScaledVector(Du.sub(e),u))}e.add(Ya)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ga.copy(n.boundingSphere),Ga.applyMatrix4(r),Ss.copy(t.ray).recast(t.near),!(Ga.containsPoint(Ss.origin)===!1&&(Ss.intersectSphere(Ga,Hf)===null||Ss.origin.distanceToSquared(Hf)>(t.far-t.near)**2))&&(Vf.copy(r).invert(),Ss.copy(t.ray).applyMatrix4(Vf),!(n.boundingBox!==null&&Ss.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ss)))}_computeIntersections(t,e,n){let i,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=d.length;p<x;p++){let m=d[p],g=o[m.materialIndex],y=Math.max(m.start,f.start),M=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,b=M;v<b;v+=3){let w=a.getX(v),_=a.getX(v+1),S=a.getX(v+2);i=Za(this,g,t,n,l,u,h,w,_,S),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let p=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){let y=a.getX(m),M=a.getX(m+1),v=a.getX(m+2);i=Za(this,o,t,n,l,u,h,y,M,v),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,x=d.length;p<x;p++){let m=d[p],g=o[m.materialIndex],y=Math.max(m.start,f.start),M=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,b=M;v<b;v+=3){let w=v,_=v+1,S=v+2;i=Za(this,g,t,n,l,u,h,w,_,S),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let p=Math.max(0,f.start),x=Math.min(c.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){let y=m,M=m+1,v=m+2;i=Za(this,o,t,n,l,u,h,y,M,v),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}};function hx(s,t,e,n,i,r,o,a){let c;if(t.side===tn?c=n.intersectTriangle(o,r,i,!0,a):c=n.intersectTriangle(i,r,o,t.side===Dn,a),c===null)return null;Ka.copy(a),Ka.applyMatrix4(s.matrixWorld);let l=e.ray.origin.distanceTo(Ka);return l<e.near||l>e.far?null:{distance:l,point:Ka.clone(),object:s}}function Za(s,t,e,n,i,r,o,a,c,l){s.getVertexPosition(a,Wa),s.getVertexPosition(c,Xa),s.getVertexPosition(l,qa);let u=hx(s,t,e,n,Wa,Xa,qa,Gf);if(u){let h=new N;cn.getBarycoord(Gf,Wa,Xa,qa,h),i&&(u.uv=cn.getInterpolatedAttribute(i,a,c,l,h,new Ct)),r&&(u.uv1=cn.getInterpolatedAttribute(r,a,c,l,h,new Ct)),o&&(u.normal=cn.getInterpolatedAttribute(o,a,c,l,h,new N),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a,b:c,c:l,normal:new N,materialIndex:0};cn.getNormal(Wa,Xa,qa,d.normal),u.face=d,u.barycoord=h}return u}var So=new $t,Wf=new $t,Xf=new $t,dx=new $t,qf=new xt,Ja=new N,Uu=new wn,Yf=new xt,Fu=new An,Lo=class extends Te{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Vu,this.bindMatrix=new xt,this.bindMatrixInverse=new xt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new ie),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Ja),this.boundingBox.expandByPoint(Ja)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new wn),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Ja),this.boundingSphere.expandByPoint(Ja)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Uu.copy(this.boundingSphere),Uu.applyMatrix4(i),t.ray.intersectsSphere(Uu)!==!1&&(Yf.copy(i).invert(),Fu.copy(t.ray).applyMatrix4(Yf),!(this.boundingBox!==null&&Fu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Fu)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new $t,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Vu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===kp?this.bindMatrixInverse.copy(this.bindMatrix).invert():At("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;Wf.fromBufferAttribute(i.attributes.skinIndex,t),Xf.fromBufferAttribute(i.attributes.skinWeight,t),e.isVector4?(So.copy(e),e.set(0,0,0,0)):(So.set(e.x,e.y,e.z,1),e.set(0,0,0)),So.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=Xf.getComponent(r);if(o!==0){let a=Wf.getComponent(r);qf.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),e.addScaledVector(dx.copy(So).applyMatrix4(qf),o)}}return e.isVector4&&(e.w=So.w),e.applyMatrix4(this.bindMatrixInverse)}},Cr=class extends we{constructor(){super(),this.isBone=!0,this.type="Bone"}},es=class extends ke{constructor(t=null,e=1,n=1,i,r,o,a,c,l=be,u=be,h,d){super(null,o,a,c,l,u,i,r,h,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Kf=new xt,fx=new xt,No=class s{constructor(t=[],e=[]){this.uuid=gi(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){At("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new xt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new xt;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,o=t.length;r<o;r++){let a=t[r]?t[r].matrixWorld:fx;Kf.multiplyMatrices(a,e[r]),Kf.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new es(e,t,t,Zn,ln);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let r=t.bones[n],o=e[r];o===void 0&&(At("Skeleton: No bone found with UUID:",r),o=new Cr),this.bones.push(o),this.boneInverses.push(new xt().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){let o=e[i];t.bones.push(o.uuid);let a=n[i];t.boneInverses.push(a.toArray())}return t}},si=class extends ne{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},pr=new xt,Zf=new xt,$a=[],Jf=new ie,px=new xt,Mo=new Te,bo=new wn,Rs=class extends Te{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new si(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,px)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ie),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,pr),Jf.copy(t.boundingBox).applyMatrix4(pr),this.boundingBox.union(Jf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new wn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,pr),bo.copy(t.boundingSphere).applyMatrix4(pr),this.boundingSphere.union(bo)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Mo.geometry=this.geometry,Mo.material=this.material,Mo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),bo.copy(this.boundingSphere),bo.applyMatrix4(n),t.ray.intersectsSphere(bo)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,pr),Zf.multiplyMatrices(n,pr),Mo.matrixWorld=Zf,Mo.raycast(t,$a);for(let o=0,a=$a.length;o<a;o++){let c=$a[o];c.instanceId=r,c.object=this,e.push(c)}$a.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new si(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new es(new Float32Array(i*this.count),i,this.count,Uc,ln));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=i*t;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ms=new wn,mx=new Ct(.5,.5),ja=new N,ns=class{constructor(t=new gn,e=new gn,n=new gn,i=new gn,r=new gn,o=new gn){this.planes=[t,e,n,i,r,o]}set(t,e,n,i,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=qn,n=!1){let i=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],u=r[4],h=r[5],d=r[6],f=r[7],p=r[8],x=r[9],m=r[10],g=r[11],y=r[12],M=r[13],v=r[14],b=r[15];if(i[0].setComponents(l-o,f-u,g-p,b-y).normalize(),i[1].setComponents(l+o,f+u,g+p,b+y).normalize(),i[2].setComponents(l+a,f+h,g+x,b+M).normalize(),i[3].setComponents(l-a,f-h,g-x,b-M).normalize(),n)i[4].setComponents(c,d,m,v).normalize(),i[5].setComponents(l-c,f-d,g-m,b-v).normalize();else if(i[4].setComponents(l-c,f-d,g-m,b-v).normalize(),e===qn)i[5].setComponents(l+c,f+d,g+m,b+v).normalize();else if(e===br)i[5].setComponents(c,d,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ms.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ms.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ms)}intersectsSprite(t){Ms.center.set(0,0,0);let e=mx.distanceTo(t.center);return Ms.radius=.7071067811865476+e,Ms.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ms)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(ja.x=i.normal.x>0?t.max.x:t.min.x,ja.y=i.normal.y>0?t.max.y:t.min.y,ja.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(ja)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},$f=new xt,_c=class s{constructor(){this.coordinateSystem=qn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];$f.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new ns),n[i].setFromProjectionMatrix($f,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new ns),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};var Ir=class extends Tn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Et(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},yc=new N,vc=new N,jf=new xt,wo=new An,Qa=new wn,Ou=new N,Qf=new N,Cs=class extends we{constructor(t=new ce,e=new Ir){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)yc.fromBufferAttribute(e,i-1),vc.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=yc.distanceTo(vc);t.setAttribute("lineDistance",new Re(n,1))}else At("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Qa.copy(n.boundingSphere),Qa.applyMatrix4(i),Qa.radius+=r,t.ray.intersectsSphere(Qa)===!1)return;jf.copy(i).invert(),wo.copy(t.ray).applyMatrix4(jf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){let f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let x=f,m=p-1;x<m;x+=l){let g=u.getX(x),y=u.getX(x+1),M=tc(this,t,wo,c,g,y,x);M&&e.push(M)}if(this.isLineLoop){let x=u.getX(p-1),m=u.getX(f),g=tc(this,t,wo,c,x,m,p-1);g&&e.push(g)}}else{let f=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let x=f,m=p-1;x<m;x+=l){let g=tc(this,t,wo,c,x,x+1,x);g&&e.push(g)}if(this.isLineLoop){let x=tc(this,t,wo,c,p-1,f,p-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function tc(s,t,e,n,i,r,o){let a=s.geometry.attributes.position;if(yc.fromBufferAttribute(a,i),vc.fromBufferAttribute(a,r),e.distanceSqToSegment(yc,vc,Ou,Qf)>n)return;Ou.applyMatrix4(s.matrixWorld);let l=t.ray.origin.distanceTo(Ou);if(!(l<t.near||l>t.far))return{distance:l,point:Qf.clone().applyMatrix4(s.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:s}}var tp=new N,ep=new N,Do=class extends Cs{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)tp.fromBufferAttribute(e,i),ep.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+tp.distanceTo(ep);t.setAttribute("lineDistance",new Re(n,1))}else At("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Uo=class extends Cs{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},Pr=class extends Tn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Et(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},np=new xt,qu=new An,ec=new wn,nc=new N,Is=class extends we{constructor(t=new ce,e=new Pr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ec.copy(n.boundingSphere),ec.applyMatrix4(i),ec.radius+=r,t.ray.intersectsSphere(ec)===!1)return;np.copy(i).invert(),qu.copy(t.ray).applyMatrix4(np);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,h=n.attributes.position;if(l!==null){let d=Math.max(0,o.start),f=Math.min(l.count,o.start+o.count);for(let p=d,x=f;p<x;p++){let m=l.getX(p);nc.fromBufferAttribute(h,m),ip(nc,m,c,i,t,e,this)}}else{let d=Math.max(0,o.start),f=Math.min(h.count,o.start+o.count);for(let p=d,x=f;p<x;p++)nc.fromBufferAttribute(h,p),ip(nc,p,c,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function ip(s,t,e,n,i,r,o){let a=qu.distanceSqToPoint(s);if(a<e){let c=new N;qu.closestPointToPoint(s,c),c.applyMatrix4(n);let l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Fo=class extends ke{constructor(t=[],e=ks,n,i,r,o,a,c,l,u){super(t,e,n,i,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var Ui=class extends ke{constructor(t,e,n=Fn,i,r,o,a=be,c=be,l,u=Di,h=1){if(u!==Di&&u!==zi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:h};super(d,i,r,o,a,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ar(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Oo=class extends Ui{constructor(t,e=Fn,n=ks,i,r,o=be,a=be,c,l=Di){let u={width:t,height:t,depth:1},h=[u,u,u,u,u,u];super(t,t,e,n,i,r,o,a,c,l),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Bo=class extends ke{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},is=class s extends ce{constructor(t=1,e=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};let a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],h=[],d=0,f=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,i,o,2),p("x","z","y",1,-1,t,n,-e,i,o,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(c),this.setAttribute("position",new Re(l,3)),this.setAttribute("normal",new Re(u,3)),this.setAttribute("uv",new Re(h,2));function p(x,m,g,y,M,v,b,w,_,S,C){let A=v/_,R=b/S,P=v/2,D=b/2,I=w/2,O=_+1,B=S+1,z=0,Q=0,H=new N;for(let X=0;X<B;X++){let tt=X*R-D;for(let pt=0;pt<O;pt++){let wt=pt*A-P;H[x]=wt*y,H[m]=tt*M,H[g]=I,l.push(H.x,H.y,H.z),H[x]=0,H[m]=0,H[g]=w>0?1:-1,u.push(H.x,H.y,H.z),h.push(pt/_),h.push(1-X/S),z+=1}}for(let X=0;X<S;X++)for(let tt=0;tt<_;tt++){let pt=d+tt+O*X,wt=d+tt+O*(X+1),Y=d+(tt+1)+O*(X+1),st=d+(tt+1)+O*X;c.push(pt,wt,st),c.push(wt,Y,st),Q+=6}a.addGroup(f,Q,C),f+=Q,d+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var ko=class s extends ce{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(i),l=a+1,u=c+1,h=t/a,d=e/c,f=[],p=[],x=[],m=[];for(let g=0;g<u;g++){let y=g*d-o;for(let M=0;M<l;M++){let v=M*h-r;p.push(v,-y,0),x.push(0,0,1),m.push(M/a),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let y=0;y<a;y++){let M=y+l*g,v=y+l*(g+1),b=y+1+l*(g+1),w=y+1+l*g;f.push(M,v,w),f.push(v,b,w)}this.setIndex(f),this.setAttribute("position",new Re(p,3)),this.setAttribute("normal",new Re(x,3)),this.setAttribute("uv",new Re(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},zo=class s extends ce{constructor(t=.5,e=1,n=32,i=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:o},n=Math.max(3,n),i=Math.max(1,i);let a=[],c=[],l=[],u=[],h=t,d=(e-t)/i,f=new N,p=new Ct;for(let x=0;x<=i;x++){for(let m=0;m<=n;m++){let g=r+m/n*o;f.x=h*Math.cos(g),f.y=h*Math.sin(g),c.push(f.x,f.y,f.z),l.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,u.push(p.x,p.y)}h+=d}for(let x=0;x<i;x++){let m=x*(n+1);for(let g=0;g<n;g++){let y=g+m,M=y,v=y+n+1,b=y+n+2,w=y+1;a.push(M,v,w),a.push(v,b,w)}}this.setIndex(a),this.setAttribute("position",new Re(c,3)),this.setAttribute("normal",new Re(l,3)),this.setAttribute("uv",new Re(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};function Hs(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(sp(i))i.isRenderTargetTexture?(At("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(sp(i[0])){let r=[];for(let o=0,a=i.length;o<a;o++)r[o]=i[o].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function hn(s){let t={};for(let e=0;e<s.length;e++){let n=Hs(s[e]);for(let i in n)t[i]=n[i]}return t}function sp(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function gx(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Ph(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ht.workingColorSpace}var tm={clone:Hs,merge:hn},xx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_x=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Pn=class extends Tn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=xx,this.fragmentShader=_x,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Hs(t.uniforms),this.uniformsGroups=gx(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let o=this.uniforms[i].value;o&&o.isTexture?e.uniforms[i]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[i]={type:"m4",value:o.toArray()}:e.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new Et().setHex(i.value);break;case"v2":this.uniforms[n].value=new Ct().fromArray(i.value);break;case"v3":this.uniforms[n].value=new N().fromArray(i.value);break;case"v4":this.uniforms[n].value=new $t().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Ut().fromArray(i.value);break;case"m4":this.uniforms[n].value=new xt().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Ps=class extends Pn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},di=class extends Tn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Et(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Et(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=pl,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},yn=class extends di{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ct(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return zt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Et(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Et(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Et(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return bs('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){bs('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var Sc=class extends Tn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Vp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Mc=class extends Tn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ji(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function To(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function yx(s){function t(i,r){return s[i]-s[r]}let e=s.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function rp(s,t,e){let n=s.length,i=new s.constructor(n);for(let r=0,o=0;o!==n;++r){let a=e[r]*t;for(let c=0;c!==t;++c)i[o++]=s[a+c]}return i}function vx(s,t,e,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(t.push(r.time),e.push(...o)),r=s[i++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(t.push(r.time),o.toArray(e,e.length)),r=s[i++];while(r!==void 0);else do o=r[n],o!==void 0&&(t.push(r.time),e.push(o)),r=s[i++];while(r!==void 0)}var fi=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=e[++n],t<i)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let o=0;o!==i;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},bc=class extends fi{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Gu,endingEnd:Gu}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,o=t+1,a=i[r],c=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case Wu:r=t,a=2*e-n;break;case Xu:r=i.length-2,a=e+i[r]-i[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Wu:o=t,c=2*n-e;break;case Xu:o=1,c=n+i[1]-i[0];break;default:o=t-1,c=e}let l=(n-e)*.5,u=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-e)/(i-e),x=p*p,m=x*p,g=-d*m+2*d*x-d*p,y=(1+d)*m+(-1.5-2*d)*x+(-.5+d)*p+1,M=(-1-f)*m+(1.5+f)*x+.5*p,v=f*m-f*x;for(let b=0;b!==a;++b)r[b]=g*o[u+b]+y*o[l+b]+M*o[c+b]+v*o[h+b];return r}},wc=class extends fi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=(n-e)/(i-e),h=1-u;for(let d=0;d!==a;++d)r[d]=o[l+d]*h+o[c+d]*u;return r}},Tc=class extends fi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Ac=class extends fi{interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=this.inTangents,h=this.outTangents;if(!u||!h){let p=(n-e)/(i-e),x=1-p;for(let m=0;m!==a;++m)r[m]=o[l+m]*x+o[c+m]*p;return r}let d=a*2,f=t-1;for(let p=0;p!==a;++p){let x=o[l+p],m=o[c+p],g=f*d+p*2,y=h[g],M=h[g+1],v=t*d+p*2,b=u[v],w=u[v+1],_=Mx(n,e,y,b,i);r[p]=em(_,x,M,w,m)}return r}};function em(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function Sx(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function Mx(s,t,e,n,i){let r=(s-t)/(i-t);for(let o=0;o<8;o++){let a=em(r,t,e,n,i)-s;if(Math.abs(a)<1e-10)break;let c=Sx(r,t,e,n,i);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var En=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ji(e,this.TimeBufferType),this.values=Ji(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ji(t.times,Array),values:Ji(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),To(t.settings)&&(n.settings={inTangents:Ji(t.settings.inTangents,Array),outTangents:Ji(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Tc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new wc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new bc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Ac(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case ws:e=this.InterpolantFactoryMethodDiscrete;break;case Ts:e=this.InterpolantFactoryMethodLinear;break;case oc:e=this.InterpolantFactoryMethodSmooth;break;case Hu:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return At("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ws;case this.InterpolantFactoryMethodLinear:return Ts;case this.InterpolantFactoryMethodSmooth:return oc;case this.InterpolantFactoryMethodBezier:return Hu}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;To(this.settings)&&(op(this.settings.inTangents,t),op(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;To(this.settings)&&(ap(this.settings.inTangents,t),ap(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Dt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Dt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){Dt("KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){Dt("KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(i!==void 0&&I0(i))for(let a=0,c=i.length;a!==c;++a){let l=i[a];if(isNaN(l)){Dt("KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===oc,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],u=t[a+1];if(l!==u&&(a!==1||l!==t[0]))if(i)c=!0;else{let h=a*n,d=h-n,f=h+n;for(let p=0;p!==n;++p){let x=e[h+p];if(x!==e[d+p]||x!==e[f+p]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let h=a*n,d=o*n;for(let f=0;f!==n;++f)e[d+f]=e[h+f]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,To(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function op(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]+=t}function ap(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}En.prototype.ValueTypeName="";En.prototype.TimeBufferType=Float32Array;En.prototype.ValueBufferType=Float32Array;En.prototype.DefaultInterpolation=Ts;var Fi=class extends En{constructor(t,e,n){super(t,e,n)}};Fi.prototype.ValueTypeName="bool";Fi.prototype.ValueBufferType=Array;Fi.prototype.DefaultInterpolation=ws;Fi.prototype.InterpolantFactoryMethodLinear=void 0;Fi.prototype.InterpolantFactoryMethodSmooth=void 0;var Vo=class extends En{constructor(t,e,n,i){super(t,e,n,i)}};Vo.prototype.ValueTypeName="color";var Oi=class extends En{constructor(t,e,n,i){super(t,e,n,i)}};Oi.prototype.ValueTypeName="number";var Ec=class extends fi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(i-e),l=t*a;for(let u=l+a;l!==u;l+=4)Ze.slerpFlat(r,0,o,l-a,o,l,c);return r}},Bi=class extends En{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Ec(this.times,this.values,this.getValueSize(),t)}};Bi.prototype.ValueTypeName="quaternion";Bi.prototype.InterpolantFactoryMethodSmooth=void 0;var ki=class extends En{constructor(t,e,n){super(t,e,n)}};ki.prototype.ValueTypeName="string";ki.prototype.ValueBufferType=Array;ki.prototype.DefaultInterpolation=ws;ki.prototype.InterpolantFactoryMethodLinear=void 0;ki.prototype.InterpolantFactoryMethodSmooth=void 0;var ss=class extends En{constructor(t,e,n,i){super(t,e,n,i)}};ss.prototype.ValueTypeName="vector";var Ho=class{constructor(t="",e=-1,n=[],i=zp){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=gi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,i=1/(t.fps||1);for(let o=0,a=n.length;o!==a;++o)e.push(wx(n[o]).scale(i));let r=new this(t.name,t.duration,e,t.blendMode);return r.uuid=t.uuid,r.userData=JSON.parse(t.userData||"{}"),r}static toJSON(t){let e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let r=0,o=n.length;r!==o;++r)e.push(En.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(t,e,n,i){let r=e.length,o=[];for(let a=0;a<r;a++){let c=[],l=[];c.push((a+r-1)%r,a,(a+1)%r),l.push(0,1,0);let u=yx(c);c=rp(c,1,u),l=rp(l,1,u),!i&&c[0]===0&&(c.push(r),l.push(l[0])),o.push(new Oi(".morphTargetInfluences["+e[a].name+"]",c,l).scale(1/n))}return new this(t,-1,o)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,c=t.length;a<c;a++){let l=t[a],u=l.name.match(r);if(u&&u.length>1){let h=u[1],d=i[h];d||(i[h]=d=[]),d.push(l)}}let o=[];for(let a in i)o.push(this.CreateFromMorphTargetSequence(a,i[a],e,n));return o}resetDuration(){let t=this.tracks,e=0;for(let n=0,i=t.length;n!==i;++n){let r=this.tracks[n];e=Math.max(e,r.times[r.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function bx(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Oi;case"vector":case"vector2":case"vector3":case"vector4":return ss;case"color":return Vo;case"quaternion":return Bi;case"bool":case"boolean":return Fi;case"string":return ki}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function wx(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=bx(s.type);if(s.times===void 0){let n=[],i=[];vx(s.keys,n,i,"value"),s.times=n,s.values=i}let e;return t.parse!==void 0?e=t.parse(s):e=new t(s.name,s.times,s.values,s.interpolation),To(s.settings)&&(e.settings={inTangents:Ji(s.settings.inTangents,Float32Array),outTangents:Ji(s.settings.outTangents,Float32Array)}),e}var ui={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(cp(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!cp(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function cp(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Rc=class{constructor(t,e,n){let i=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&i.onStart!==void 0&&i.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,i.onProgress!==void 0&&i.onProgress(u,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=l.length;h<d;h+=2){let f=l[h],p=l[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},nm=new Rc,Ln=class{constructor(t){this.manager=t!==void 0?t:nm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Ln.DEFAULT_MATERIAL_NAME="__DEFAULT";var Pi={},Yu=class extends Error{constructor(t,e){super(t),this.response=e}},pi=class extends Ln{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=ui.get(`file:${t}`);if(r!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0);return}if(Pi[t]!==void 0){Pi[t].push({onLoad:e,onProgress:n,onError:i});return}Pi[t]=[],Pi[t].push({onLoad:e,onProgress:n,onError:i});let o=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&At("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let u=Pi[t],h=l.body.getReader(),d=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),f=d?parseInt(d):0,p=f!==0,x=0,m=new ReadableStream({start(g){y();function y(){h.read().then(({done:M,value:v})=>{if(M)g.close();else{x+=v.byteLength;let b=new ProgressEvent("progress",{lengthComputable:p,loaded:x,total:f});for(let w=0,_=u.length;w<_;w++){let S=u[w];S.onProgress&&S.onProgress(b)}g.enqueue(v),y()}},M=>{g.error(M)})}}});return new Response(m)}else throw new Yu(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return l.json();default:if(a==="")return l.text();{let h=/charset="?([^;"\s]*)"?/i.exec(a),d=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(d);return l.arrayBuffer().then(p=>f.decode(p))}}}).then(l=>{ui.add(`file:${t}`,l);let u=Pi[t];delete Pi[t];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onLoad&&f.onLoad(l)}}).catch(l=>{let u=Pi[t];if(u===void 0)throw this.manager.itemError(t),l;delete Pi[t];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onError&&f.onError(l)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var mr=new WeakMap,Cc=class extends Ln{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=ui.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let h=mr.get(o);h===void 0&&(h=[],mr.set(o,h)),h.push({onLoad:e,onError:i})}return o}let a=wr("img");function c(){u(),e&&e(this);let h=mr.get(this)||[];for(let d=0;d<h.length;d++){let f=h[d];f.onLoad&&f.onLoad(this)}mr.delete(this),r.manager.itemEnd(t)}function l(h){u(),i&&i(h),ui.remove(`image:${t}`);let d=mr.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(h)}mr.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),ui.add(`image:${t}`,a),r.manager.itemStart(t),a.fetchPriority=this.priority,a.src=t,a}};var Go=class extends Ln{constructor(t){super(t)}load(t,e,n,i){let r=this,o=new es,a=new pi(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setPath(this.path),a.setWithCredentials(r.withCredentials),a.load(t,function(c){let l;try{l=r.parse(c)}catch(u){i!==void 0?i(u):Dt(u);return}r._applyTexData(o,l),e&&e(o,l)},n,i),o}createDataTexture(t){let e=new es;return this._applyTexData(e,this.parse(t)),e}_applyTexData(t,e){e.image!==void 0?t.image=e.image:e.data!==void 0&&(t.image.width=e.width,t.image.height=e.height,t.image.data=e.data),t.wrapS=e.wrapS!==void 0?e.wrapS:bn,t.wrapT=e.wrapT!==void 0?e.wrapT:bn,t.magFilter=e.magFilter!==void 0?e.magFilter:ye,t.minFilter=e.minFilter!==void 0?e.minFilter:ye,t.anisotropy=e.anisotropy!==void 0?e.anisotropy:1,e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.mipmaps!==void 0&&(t.mipmaps=e.mipmaps,t.minFilter=Un),e.mipmapCount===1&&(t.minFilter=ye),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),t.needsUpdate=!0}},Ls=class extends Ln{constructor(t){super(t)}load(t,e,n,i){let r=new ke,o=new Cc(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},Ns=class extends we{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Et(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Wo=class extends Ns{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(we.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Et(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Bu=new xt,lp=new N,up=new N,Lr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ct(512,512),this.mapType=Rn,this.map=null,this.mapPass=null,this.matrix=new xt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ns,this._frameExtents=new Ct(1,1),this._viewportCount=1,this._viewports=[new $t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;lp.setFromMatrixPosition(t.matrixWorld),e.position.copy(lp),up.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(up),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){Bu.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Bu,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=i?i.z/r.x:1,a=i?i.w/r.y:1,c=i?i.x/r.x:0,l=i?i.y/r.y:0;t.coordinateSystem===br||t.reversedDepth?e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),e.multiply(Bu)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},ic=new N,sc=new Ze,li=new N,Xo=class extends we{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new xt,this.projectionMatrix=new xt,this.projectionMatrixInverse=new xt,this.coordinateSystem=qn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(ic,sc,li),li.x===1&&li.y===1&&li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ic,sc,li.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(ic,sc,li),li.x===1&&li.y===1&&li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ic,sc,li.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Zi=new N,hp=new Ct,dp=new Ct,Pe=class extends Xo{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=As*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ao*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return As*2*Math.atan(Math.tan(Ao*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Zi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Zi.x,Zi.y).multiplyScalar(-t/Zi.z),Zi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Zi.x,Zi.y).multiplyScalar(-t/Zi.z)}getViewSize(t,e){return this.getViewBounds(t,hp,dp),e.subVectors(dp,hp)}setViewOffset(t,e,n,i,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ao*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*i/c,e-=o.offsetY*n/l,i*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Ku=class extends Lr{constructor(){super(new Pe(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=As*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},qo=class extends Ns{constructor(t,e,n=0,i=Math.PI/3,r=0,o=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(we.DEFAULT_UP),this.updateMatrix(),this.target=new we,this.distance=n,this.angle=i,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Ku}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},Zu=class extends Lr{constructor(){super(new Pe(90,1,.5,500)),this.isPointLightShadow=!0}},Ds=class extends Ns{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Zu}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Us=class extends Xo{constructor(t=-1,e=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,o=n+t,a=i+e,c=i-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ju=class extends Lr{constructor(){super(new Us(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Fs=class extends Ns{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(we.DEFAULT_UP),this.updateMatrix(),this.target=new we,this.shadow=new Ju}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Nn=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}},Yo=class extends ce{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var ku=new WeakMap,Ko=class extends Ln{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&At("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&At("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=ui.get(`image-bitmap:${t}`);if(o!==void 0){if(r.manager.itemStart(t),o.then){o.then(l=>{ku.has(o)===!0?(i&&i(ku.get(o)),r.manager.itemError(t),r.manager.itemEnd(t)):(e&&e(l),r.manager.itemEnd(t))});return}setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let c=fetch(t,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(l){return ui.add(`image-bitmap:${t}`,l),e&&e(l),r.manager.itemEnd(t),l}).catch(function(l){i&&i(l),ku.set(c,l),ui.remove(`image-bitmap:${t}`),r.manager.itemError(t),r.manager.itemEnd(t)});ui.add(`image-bitmap:${t}`,c),r.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var gr=-90,xr=1,Nr=class extends we{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Pe(gr,xr,t,e);i.layers=this.layers,this.add(i);let r=new Pe(gr,xr,t,e);r.layers=this.layers,this.add(r);let o=new Pe(gr,xr,t,e);o.layers=this.layers,this.add(o);let a=new Pe(gr,xr,t,e);a.layers=this.layers,this.add(a);let c=new Pe(gr,xr,t,e);c.layers=this.layers,this.add(c);let l=new Pe(gr,xr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===qn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===br)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,u]=this.children,h=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(h,d,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ic=class extends Pe{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Lh="\\[\\]\\.:\\/",Tx=new RegExp("["+Lh+"]","g"),Nh="[^"+Lh+"]",Ax="[^"+Lh.replace("\\.","")+"]",Ex=/((?:WC+[\/:])*)/.source.replace("WC",Nh),Rx=/(WCOD+)?/.source.replace("WCOD",Ax),Cx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Nh),Ix=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Nh),Px=new RegExp("^"+Ex+Rx+Cx+Ix+"$"),Lx=["material","materials","bones","map"],$u=class{constructor(t,e,n){let i=n||me.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},me=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Tx,"")}static parseTrackName(t){let e=Px.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Lx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){At("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){Dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Dt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Dt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Dt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Dt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){Dt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[i];if(o===void 0){let l=e.nodeName;Dt("PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};me.Composite=$u;me.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};me.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};me.prototype.GetterByBindingType=[me.prototype._getValue_direct,me.prototype._getValue_array,me.prototype._getValue_arrayElement,me.prototype._getValue_toArray];me.prototype.SetterByBindingTypeAndVersioning=[[me.prototype._setValue_direct,me.prototype._setValue_direct_setNeedsUpdate,me.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[me.prototype._setValue_array,me.prototype._setValue_array_setNeedsUpdate,me.prototype._setValue_array_setMatrixWorldNeedsUpdate],[me.prototype._setValue_arrayElement,me.prototype._setValue_arrayElement_setNeedsUpdate,me.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[me.prototype._setValue_fromArray,me.prototype._setValue_fromArray_setNeedsUpdate,me.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Gb=new Float32Array(1);var fp=new xt,Zo=class{constructor(t,e,n=0,i=1/0){this.ray=new An(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new Er,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Dt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return fp.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(fp),this}intersectObject(t,e=!0,n=[]){return ju(t,this,n,e),n.sort(pp),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)ju(t[i],this,n,e);return n.sort(pp),n}};function pp(s,t){return s.distance-t.distance}function ju(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let o=0,a=r.length;o<a;o++)ju(r[o],t,e,!0)}}var Qu=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};var mp=new N,rc=new N,_r=new N,yr=new N,zu=new N,Nx=new N,Dx=new N,Qe=class{constructor(t=new N,e=new N){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){mp.subVectors(t,this.start),rc.subVectors(this.end,this.start);let n=rc.dot(rc);if(n===0)return 0;let r=rc.dot(mp)/n;return e&&(r=zt(r,0,1)),r}closestPointToPoint(t,e,n){let i=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(i).add(this.start)}distanceSqToLine3(t,e=Nx,n=Dx){let i=10000000000000001e-32,r,o,a=this.start,c=t.start,l=this.end,u=t.end;_r.subVectors(l,a),yr.subVectors(u,c),zu.subVectors(a,c);let h=_r.dot(_r),d=yr.dot(yr),f=yr.dot(zu);if(h<=i&&d<=i)return e.copy(a),n.copy(c),e.distanceToSquared(n);if(h<=i)r=0,o=f/d,o=zt(o,0,1);else{let p=_r.dot(zu);if(d<=i)o=0,r=zt(-p/h,0,1);else{let x=_r.dot(yr),m=h*d-x*x;m!==0?r=zt((x*f-p*d)/m,0,1):r=0,o=(x*r+f)/d,o<0?(o=0,r=zt(-p/h,0,1)):o>1&&(o=1,r=zt((x-p)/h,0,1))}}return e.copy(a).addScaledVector(_r,r),n.copy(c).addScaledVector(yr,o),e.distanceToSquared(n)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function Dh(s,t,e,n){let i=Ux(n);switch(e){case yh:return s*t;case Uc:return s*t/i.components*i.byteLength;case Fc:return s*t/i.components*i.byteLength;case rs:return s*t*2/i.components*i.byteLength;case Oc:return s*t*2/i.components*i.byteLength;case vh:return s*t*3/i.components*i.byteLength;case Zn:return s*t*4/i.components*i.byteLength;case Vr:return s*t*4/i.components*i.byteLength;case $o:case jo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Qo:case ta:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case kc:case Vc:return Math.max(s,16)*Math.max(t,8)/4;case Bc:case zc:return Math.max(s,8)*Math.max(t,8)/2;case Hc:case Gc:case Xc:case qc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Wc:case ea:case Yc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Kc:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Zc:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Jc:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case $c:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case jc:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Qc:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case tl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case el:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case nl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case il:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case sl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case rl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case ol:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case al:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case cl:case ll:case ul:return Math.ceil(s/4)*Math.ceil(t/4)*16;case hl:case dl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case na:case fl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Ux(s){switch(s){case Rn:case mh:return{byteLength:1,components:1};case kr:case gh:case en:return{byteLength:2,components:1};case Nc:case Dc:return{byteLength:2,components:4};case Fn:case zr:case ln:return{byteLength:4,components:1};case xh:case _h:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?At("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function wm(){let s=null,t=!1,e=null,n=null;function i(r,o){n=s.requestAnimationFrame(i),e(r,o)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Fx(s){let t=new WeakMap;function e(a,c){let l=a.array,u=a.usage,h=l.byteLength,d=s.createBuffer();s.bindBuffer(c,d),s.bufferData(c,l,u),a.onUploadCallback();let f;if(l instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=s.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=s.SHORT;else if(l instanceof Uint32Array)f=s.UNSIGNED_INT;else if(l instanceof Int32Array)f=s.INT;else if(l instanceof Int8Array)f=s.BYTE;else if(l instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,c,l){let u=c.array,h=c.updateRanges;if(s.bindBuffer(l,a),h.length===0)s.bufferSubData(l,0,u);else{h.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<h.length;f++){let p=h[d],x=h[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++d,h[d]=x)}h.length=d+1;for(let f=0,p=h.length;f<p;f++){let x=h[f];s.bufferSubData(l,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(s.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:i,remove:r,update:o}}var Ox=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bx=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,kx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,zx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Vx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Hx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Gx=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Wx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Xx=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,qx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Yx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Kx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Zx=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Jx=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,$x=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,jx=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Qx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,t_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,e_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,n_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,i_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,s_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,r_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,o_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,a_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,c_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,l_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,u_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,h_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,d_="gl_FragColor = linearToOutputTexel( gl_FragColor );",f_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,p_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,m_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,g_=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,x_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,__=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,y_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,v_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,S_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,M_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,b_=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,w_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,T_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,A_=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,E_=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,R_=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,C_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,I_=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,P_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,L_=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,N_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,D_=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,U_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,F_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,O_=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,B_=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,k_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,z_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,V_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,H_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,G_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,W_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,X_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,q_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Y_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,K_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Z_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,J_=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,$_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,j_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Q_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ty=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ey=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ny=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,iy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,ry=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,oy=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ay=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,cy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ly=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,uy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,hy=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,dy=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,fy=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,py=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,my=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,gy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,xy=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_y=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,yy=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,vy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Sy=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,My=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,by=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,wy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ty=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ay=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ey=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ry=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Cy=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Iy=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Py=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Ly=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ny=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Dy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Uy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Fy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Oy=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,By=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ky=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hy=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Gy=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Wy=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Xy=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,qy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Yy=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ky=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Zy=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jy=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,$y=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jy=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qy=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tv=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ev=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nv=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,iv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,sv=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rv=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ov=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,av=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lv=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,uv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,hv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,dv=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,pv=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,mv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Wt={alphahash_fragment:Ox,alphahash_pars_fragment:Bx,alphamap_fragment:kx,alphamap_pars_fragment:zx,alphatest_fragment:Vx,alphatest_pars_fragment:Hx,aomap_fragment:Gx,aomap_pars_fragment:Wx,batching_pars_vertex:Xx,batching_vertex:qx,begin_vertex:Yx,beginnormal_vertex:Kx,bsdfs:Zx,iridescence_fragment:Jx,bumpmap_pars_fragment:$x,clipping_planes_fragment:jx,clipping_planes_pars_fragment:Qx,clipping_planes_pars_vertex:t_,clipping_planes_vertex:e_,color_fragment:n_,color_pars_fragment:i_,color_pars_vertex:s_,color_vertex:r_,common:o_,defaultnormal_vertex:a_,displacementmap_pars_vertex:c_,displacementmap_vertex:l_,emissivemap_fragment:u_,emissivemap_pars_fragment:h_,colorspace_fragment:d_,colorspace_pars_fragment:f_,envmap_fragment:p_,envmap_common_pars_fragment:m_,envmap_pars_fragment:g_,envmap_pars_vertex:x_,envmap_physical_pars_fragment:R_,envmap_vertex:__,fog_vertex:y_,fog_pars_vertex:v_,fog_fragment:S_,fog_pars_fragment:M_,gradientmap_pars_fragment:b_,lightmap_pars_fragment:w_,lights_lambert_fragment:T_,lights_lambert_pars_fragment:A_,lights_pars_begin:E_,lights_toon_fragment:C_,lights_toon_pars_fragment:I_,lights_phong_fragment:P_,lights_phong_pars_fragment:L_,lights_physical_fragment:N_,lights_physical_pars_fragment:D_,lights_fragment_begin:U_,lights_fragment_maps:F_,lights_fragment_end:O_,lightprobes_pars_fragment:B_,logdepthbuf_fragment:k_,logdepthbuf_pars_fragment:z_,logdepthbuf_pars_vertex:V_,logdepthbuf_vertex:H_,map_fragment:G_,map_pars_fragment:W_,map_particle_fragment:X_,map_particle_pars_fragment:q_,metalnessmap_fragment:Y_,metalnessmap_pars_fragment:K_,morphinstance_vertex:Z_,morphcolor_vertex:J_,morphnormal_vertex:$_,morphtarget_pars_vertex:j_,morphtarget_vertex:Q_,normal_fragment_begin:ty,normal_fragment_maps:ey,normal_pars_fragment:ny,normal_pars_vertex:iy,normal_vertex:sy,normalmap_pars_fragment:ry,clearcoat_normal_fragment_begin:oy,clearcoat_normal_fragment_maps:ay,clearcoat_pars_fragment:cy,iridescence_pars_fragment:ly,opaque_fragment:uy,packing:hy,premultiplied_alpha_fragment:dy,project_vertex:fy,dithering_fragment:py,dithering_pars_fragment:my,roughnessmap_fragment:gy,roughnessmap_pars_fragment:xy,shadowmap_pars_fragment:_y,shadowmap_pars_vertex:yy,shadowmap_vertex:vy,shadowmask_pars_fragment:Sy,skinbase_vertex:My,skinning_pars_vertex:by,skinning_vertex:wy,skinnormal_vertex:Ty,specularmap_fragment:Ay,specularmap_pars_fragment:Ey,tonemapping_fragment:Ry,tonemapping_pars_fragment:Cy,transmission_fragment:Iy,transmission_pars_fragment:Py,uv_pars_fragment:Ly,uv_pars_vertex:Ny,uv_vertex:Dy,worldpos_vertex:Uy,background_vert:Fy,background_frag:Oy,backgroundCube_vert:By,backgroundCube_frag:ky,cube_vert:zy,cube_frag:Vy,depth_vert:Hy,depth_frag:Gy,distance_vert:Wy,distance_frag:Xy,equirect_vert:qy,equirect_frag:Yy,linedashed_vert:Ky,linedashed_frag:Zy,meshbasic_vert:Jy,meshbasic_frag:$y,meshlambert_vert:jy,meshlambert_frag:Qy,meshmatcap_vert:tv,meshmatcap_frag:ev,meshnormal_vert:nv,meshnormal_frag:iv,meshphong_vert:sv,meshphong_frag:rv,meshphysical_vert:ov,meshphysical_frag:av,meshtoon_vert:cv,meshtoon_frag:lv,points_vert:uv,points_frag:hv,shadow_vert:dv,shadow_frag:fv,sprite_vert:pv,sprite_frag:mv},gt={common:{diffuse:{value:new Et(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ut}},envmap:{envMap:{value:null},envMapRotation:{value:new Ut},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ut}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ut}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ut},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ut},normalScale:{value:new Ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ut},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ut}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ut}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ut}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Et(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Et(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0},uvTransform:{value:new Ut}},sprite:{diffuse:{value:new Et(16777215)},opacity:{value:1},center:{value:new Ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}}},_i={basic:{uniforms:hn([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.fog]),vertexShader:Wt.meshbasic_vert,fragmentShader:Wt.meshbasic_frag},lambert:{uniforms:hn([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Et(0)},envMapIntensity:{value:1}}]),vertexShader:Wt.meshlambert_vert,fragmentShader:Wt.meshlambert_frag},phong:{uniforms:hn([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Et(0)},specular:{value:new Et(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Wt.meshphong_vert,fragmentShader:Wt.meshphong_frag},standard:{uniforms:hn([gt.common,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.roughnessmap,gt.metalnessmap,gt.fog,gt.lights,{emissive:{value:new Et(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag},toon:{uniforms:hn([gt.common,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.gradientmap,gt.fog,gt.lights,{emissive:{value:new Et(0)}}]),vertexShader:Wt.meshtoon_vert,fragmentShader:Wt.meshtoon_frag},matcap:{uniforms:hn([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,{matcap:{value:null}}]),vertexShader:Wt.meshmatcap_vert,fragmentShader:Wt.meshmatcap_frag},points:{uniforms:hn([gt.points,gt.fog]),vertexShader:Wt.points_vert,fragmentShader:Wt.points_frag},dashed:{uniforms:hn([gt.common,gt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Wt.linedashed_vert,fragmentShader:Wt.linedashed_frag},depth:{uniforms:hn([gt.common,gt.displacementmap]),vertexShader:Wt.depth_vert,fragmentShader:Wt.depth_frag},normal:{uniforms:hn([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,{opacity:{value:1}}]),vertexShader:Wt.meshnormal_vert,fragmentShader:Wt.meshnormal_frag},sprite:{uniforms:hn([gt.sprite,gt.fog]),vertexShader:Wt.sprite_vert,fragmentShader:Wt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ut},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Wt.background_vert,fragmentShader:Wt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ut}},vertexShader:Wt.backgroundCube_vert,fragmentShader:Wt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Wt.cube_vert,fragmentShader:Wt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Wt.equirect_vert,fragmentShader:Wt.equirect_frag},distance:{uniforms:hn([gt.common,gt.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Wt.distance_vert,fragmentShader:Wt.distance_frag},shadow:{uniforms:hn([gt.lights,gt.fog,{color:{value:new Et(0)},opacity:{value:1}}]),vertexShader:Wt.shadow_vert,fragmentShader:Wt.shadow_frag}};_i.physical={uniforms:hn([_i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ut},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ut},clearcoatNormalScale:{value:new Ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ut},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ut},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ut},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ut},sheen:{value:0},sheenColor:{value:new Et(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ut},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ut},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ut},transmissionSamplerSize:{value:new Ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ut},attenuationDistance:{value:0},attenuationColor:{value:new Et(0)},specularColor:{value:new Et(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ut},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ut},anisotropyVector:{value:new Ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ut}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag};var gl={r:0,b:0,g:0},gv=new xt,Tm=new Ut;Tm.set(-1,0,0,0,1,0,0,0,1);function xv(s,t,e,n,i,r){let o=new Et(0),a=i===!0?0:1,c,l,u=null,h=0,d=null;function f(y){let M=y.isScene===!0?y.background:null;if(M&&M.isTexture){let v=y.backgroundBlurriness>0;M=t.get(M,v)}return M}function p(y){let M=!1,v=f(y);v===null?m(o,a):v&&v.isColor&&(m(v,1),M=!0);let b=s.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(y,M){let v=f(M);v&&v.isCubeTexture?(l===void 0&&(l=new Te(new is(1,1,1),new Pn({name:"BackgroundCubeMaterial",uniforms:Hs(_i.backgroundCube.uniforms),vertexShader:_i.backgroundCube.vertexShader,fragmentShader:_i.backgroundCube.fragmentShader,side:tn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(b,w,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(gv.makeRotationFromEuler(M.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Tm),l.material.toneMapped=Ht.getTransfer(v.colorSpace)!==ae,(u!==v||h!==v.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,u=v,h=v.version,d=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Te(new ko(2,2),new Pn({name:"BackgroundMaterial",uniforms:Hs(_i.background.uniforms),vertexShader:_i.background.vertexShader,fragmentShader:_i.background.fragmentShader,side:Dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=Ht.getTransfer(v.colorSpace)!==ae,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||h!==v.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,u=v,h=v.version,d=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function m(y,M){y.getRGB(gl,Ph(s)),e.buffers.color.setClear(gl.r,gl.g,gl.b,M,r)}function g(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,M=1){o.set(y),a=M,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,m(o,a)},render:p,addToRenderList:x,dispose:g}}function _v(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null),r=i,o=!1;function a(R,P,D,I,O){let B=!1,z=h(R,I,D,P);r!==z&&(r=z,l(r.object)),B=f(R,I,D,O),B&&p(R,I,D,O),O!==null&&t.update(O,s.ELEMENT_ARRAY_BUFFER),(B||o)&&(o=!1,v(R,P,D,I),O!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(O).buffer))}function c(){return s.createVertexArray()}function l(R){return s.bindVertexArray(R)}function u(R){return s.deleteVertexArray(R)}function h(R,P,D,I){let O=I.wireframe===!0,B=n[P.id];B===void 0&&(B={},n[P.id]=B);let z=R.isInstancedMesh===!0?R.id:0,Q=B[z];Q===void 0&&(Q={},B[z]=Q);let H=Q[D.id];H===void 0&&(H={},Q[D.id]=H);let X=H[O];return X===void 0&&(X=d(c()),H[O]=X),X}function d(R){let P=[],D=[],I=[];for(let O=0;O<e;O++)P[O]=0,D[O]=0,I[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:D,attributeDivisors:I,object:R,attributes:{},index:null}}function f(R,P,D,I){let O=r.attributes,B=P.attributes,z=0,Q=D.getAttributes();for(let H in Q)if(Q[H].location>=0){let tt=O[H],pt=B[H];if(pt===void 0&&(H==="instanceMatrix"&&R.instanceMatrix&&(pt=R.instanceMatrix),H==="instanceColor"&&R.instanceColor&&(pt=R.instanceColor)),tt===void 0||tt.attribute!==pt||pt&&tt.data!==pt.data)return!0;z++}return r.attributesNum!==z||r.index!==I}function p(R,P,D,I){let O={},B=P.attributes,z=0,Q=D.getAttributes();for(let H in Q)if(Q[H].location>=0){let tt=B[H];tt===void 0&&(H==="instanceMatrix"&&R.instanceMatrix&&(tt=R.instanceMatrix),H==="instanceColor"&&R.instanceColor&&(tt=R.instanceColor));let pt={};pt.attribute=tt,tt&&tt.data&&(pt.data=tt.data),O[H]=pt,z++}r.attributes=O,r.attributesNum=z,r.index=I}function x(){let R=r.newAttributes;for(let P=0,D=R.length;P<D;P++)R[P]=0}function m(R){g(R,0)}function g(R,P){let D=r.newAttributes,I=r.enabledAttributes,O=r.attributeDivisors;D[R]=1,I[R]===0&&(s.enableVertexAttribArray(R),I[R]=1),O[R]!==P&&(s.vertexAttribDivisor(R,P),O[R]=P)}function y(){let R=r.newAttributes,P=r.enabledAttributes;for(let D=0,I=P.length;D<I;D++)P[D]!==R[D]&&(s.disableVertexAttribArray(D),P[D]=0)}function M(R,P,D,I,O,B,z){z===!0?s.vertexAttribIPointer(R,P,D,O,B):s.vertexAttribPointer(R,P,D,I,O,B)}function v(R,P,D,I){x();let O=I.attributes,B=D.getAttributes(),z=P.defaultAttributeValues;for(let Q in B){let H=B[Q];if(H.location>=0){let X=O[Q];if(X===void 0&&(Q==="instanceMatrix"&&R.instanceMatrix&&(X=R.instanceMatrix),Q==="instanceColor"&&R.instanceColor&&(X=R.instanceColor)),X!==void 0){let tt=X.normalized,pt=X.itemSize,wt=t.get(X);if(wt===void 0)continue;let Y=wt.buffer,st=wt.type,vt=wt.bytesPerElement,It=st===s.INT||st===s.UNSIGNED_INT||X.gpuType===zr;if(X.isInterleavedBufferAttribute){let dt=X.data,Ft=dt.isInterleavedBuffer===!0?dt.stride:dt.itemSize,Ie=X.offset;if(dt.isInstancedInterleavedBuffer||dt.isInstancedBufferAttribute){for(let Lt=0;Lt<H.locationSize;Lt++)g(H.location+Lt,dt.meshPerAttribute);R.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=dt.meshPerAttribute*dt.count)}else for(let Lt=0;Lt<H.locationSize;Lt++)m(H.location+Lt);s.bindBuffer(s.ARRAY_BUFFER,Y);for(let Lt=0;Lt<H.locationSize;Lt++)M(H.location+Lt,pt/H.locationSize,st,tt,Ft*vt,(Ie+pt/H.locationSize*Lt)*vt,It)}else{if(X.isInstancedBufferAttribute){for(let dt=0;dt<H.locationSize;dt++)g(H.location+dt,X.meshPerAttribute);R.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let dt=0;dt<H.locationSize;dt++)m(H.location+dt);s.bindBuffer(s.ARRAY_BUFFER,Y);for(let dt=0;dt<H.locationSize;dt++)M(H.location+dt,pt/H.locationSize,st,tt,pt*vt,pt/H.locationSize*dt*vt,It)}}else if(z!==void 0){let tt=z[Q];if(tt!==void 0)switch(tt.length){case 2:s.vertexAttrib2fv(H.location,tt);break;case 3:s.vertexAttrib3fv(H.location,tt);break;case 4:s.vertexAttrib4fv(H.location,tt);break;default:s.vertexAttrib1fv(H.location,tt)}}}}y()}function b(){C();for(let R in n){let P=n[R];for(let D in P){let I=P[D];for(let O in I){let B=I[O];for(let z in B)u(B[z].object),delete B[z];delete I[O]}}delete n[R]}}function w(R){if(n[R.id]===void 0)return;let P=n[R.id];for(let D in P){let I=P[D];for(let O in I){let B=I[O];for(let z in B)u(B[z].object),delete B[z];delete I[O]}}delete n[R.id]}function _(R){for(let P in n){let D=n[P];for(let I in D){let O=D[I];if(O[R.id]===void 0)continue;let B=O[R.id];for(let z in B)u(B[z].object),delete B[z];delete O[R.id]}}}function S(R){for(let P in n){let D=n[P],I=R.isInstancedMesh===!0?R.id:0,O=D[I];if(O!==void 0){for(let B in O){let z=O[B];for(let Q in z)u(z[Q].object),delete z[Q];delete O[B]}delete D[I],Object.keys(D).length===0&&delete n[P]}}}function C(){A(),o=!0,r!==i&&(r=i,l(r.object))}function A(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:C,resetDefaultState:A,dispose:b,releaseStatesOfGeometry:w,releaseStatesOfObject:S,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function yv(s,t,e){let n;function i(c){n=c}function r(c,l){s.drawArrays(n,c,l),e.update(l,n,1)}function o(c,l,u){u!==0&&(s.drawArraysInstanced(n,c,l,u),e.update(l,n,u))}function a(c,l,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,u);let d=0;for(let f=0;f<u;f++)d+=l[f];e.update(d,n,1)}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function vv(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(_){return!(_!==Zn&&n.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let S=_===en&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Rn&&_!==ln&&!S&&n.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function c(_){if(_==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(At("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&h===!1;e.reversedDepthBuffer===!0&&h===!1&&At("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&h===!0&&At("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),v=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),b=s.getParameter(s.MAX_SAMPLES),w=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:v,maxSamples:b,samples:w}}function Sv(s){let t=this,e=null,n=0,i=!1,r=!1,o=new gn,a=new Ut,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let f=h.length!==0||d||n!==0||i;return i=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){e=u(h,d,0)},this.setState=function(h,d,f){let p=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,g=s.get(h);if(!i||p===null||p.length===0||r&&!m)r?u(null):l();else{let y=r?0:n,M=y*4,v=g.clippingState||null;c.value=v,v=u(p,d,M,f);for(let b=0;b!==M;++b)v[b]=e[b];g.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,d,f,p){let x=h!==null?h.length:0,m=null;if(x!==0){if(m=c.value,p!==!0||m===null){let g=f+x*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let M=0,v=f;M!==x;++M,v+=4)o.copy(h[M]).applyMatrix4(y,a),o.normal.toArray(m,v),m[v+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}var oa=class extends xn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Fo(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new is(5,5,5),r=new Pn({name:"CubemapFromEquirect",uniforms:Hs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:tn,blending:Os});r.uniforms.tEquirect.value=e;let o=new Te(i,r),a=e.minFilter;return e.minFilter===Un&&(e.minFilter=ye),new Nr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,i);t.setRenderTarget(r)}},im=256,Mv=3,bv=20,Am=256,Em=16,wv=3,Tv=new N,Av=new Et,_l=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Nr(1,10,null),this._boxMesh=new Te(new is(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:o=256,position:a=Tv}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let h=c.autoClear,d=c.autoClearColor,f=c.autoClearDepth,p=c.autoClearStencil,x=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(t.background=c.getClearColor(Av));let m=new Nr(n,i,u);return m.position.copy(a),m.update(c,t),c.autoClear=h,c.autoClearColor=d,c.autoClearDepth=f,c.autoClearStencil=p,t.background=x,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=om(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=rm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(im,Rh(t))}_fromTexture(t,e){t.mapping===ks||t.mapping===Fr?this._setSize(t.image.length===0?im:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=sm(t,!1,!1),n=Math.log2(t)-Mv;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=sm(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===ks||t.mapping===Fr?(this._cubemapMaterial===null&&(this._cubemapMaterial=om()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=rm()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Ev(),this._integrationMaterial=Rv());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Em);for(let o=0;o<=n;o++){let a=s.lodToRoughness(o,n);if(o>n-wv)r.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{let c=a>0?Math.log2(e)+.5*Math.log2(6/(Am*Math.pow(a,4)))+.5:0;i.roughness.value=a,i.lodBias.value=c,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Cv());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(t,0,n),i.envMap.value=t.texture,this._renderCube(r,0,n)}};function sm(s,t,e){return new oa(s,{minFilter:Un,generateMipmaps:t,type:en,colorSpace:He,depthBuffer:e})}function aa(s,t,e){return new Pn({name:s,uniforms:t,vertexShader:Wt.cube_vert,fragmentShader:e,side:tn,blending:Os,depthTest:!1,depthWrite:!1})}function Ev(){return aa("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Am}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Rv(){return aa("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Em}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Cv(){return aa("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${bv}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function rm(){return aa("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function om(){return aa("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Iv(s){let t=new WeakMap,e=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Or||f===Pc)if(t.has(d)){let p=t.get(d).texture;return a(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let x=new oa(p.height);return x.fromEquirectangularTexture(s,d),t.set(d,x),d.addEventListener("dispose",l),a(x.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===Or||f===Pc,x=f===ks||f===Fr;if(p||x){let m=e.get(d),g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new _l(s)),m=p?n.fromEquirectangular(d,m):n.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{let y=d.image;return p&&y&&y.height>0||x&&y&&c(y)?(n===null&&(n=new _l(s)),m=p?n.fromEquirectangular(d):n.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function a(d,f){return f===Or?d.mapping=ks:f===Pc&&(d.mapping=Fr),d}function c(d){let f=0,p=6;for(let x=0;x<p;x++)d[x]!==void 0&&f++;return f===p}function l(d){let f=d.target;f.removeEventListener("dispose",l);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(d){let f=d.target;f.removeEventListener("dispose",u);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:h}}function Pv(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&bs("WebGLRenderer: "+n+" extension not supported."),i}}}function Lv(s,t,e,n){let i={},r=new WeakMap,o=new FinalizationRegistry(p=>delete i[p]);function a(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete i[p.id],o.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,x){return i[x.id]!==void 0||(x.addEventListener("dispose",a),i[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function u(p){let x=p.attributes;for(let m in x)t.update(x[m],s.ARRAY_BUFFER)}function h(p){let x=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let y=x!==null?x.array.length:m.array.length/3-1,M=m.count>=65535?Po:Io,v=new M(Math.ceil(y/3)*6,1),b=v.array;if(x!==null){let _=x.array;g=x.version;for(let S=0,C=0;S<y;S+=3){let A=_[S+0],R=_[S+1],P=_[S+2];b[C++]=A,b[C++]=R,b[C++]=R,b[C++]=P,b[C++]=P,b[C++]=A}}else{g=m.version;for(let _=0,S=0;_<y;_+=3){let C=_+0,A=_+1,R=_+2;b[S++]=C,b[S++]=A,b[S++]=A,b[S++]=R,b[S++]=R,b[S++]=C}}v.version=g;let w=r.get(p);w&&t.remove(w),r.set(p,v)}function d(p){let x=r.get(p);if(x){let m=p.index;m!==null&&x.version<m.version&&h(p)}else h(p);return r.get(p)}function f(){for(let p in i){let x=i[p].deref();x!==void 0&&c(x)}}return{get:l,update:u,getWireframeAttribute:d,dispose:f}}function Nv(s,t,e){let n;function i(h){n=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function c(h,d){s.drawElements(n,d,r,h*o),e.update(d,n,1)}function l(h,d,f){f!==0&&(s.drawElementsInstanced(n,d,r,h*o,f),e.update(d,n,f))}function u(h,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,h,0,f);let x=0;for(let m=0;m<f;m++)x+=d[m];e.update(x,n,1)}this.setMode=i,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Dv(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:Dt("WebGLInfo: Unknown draw mode:",o);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Uv(s,t,e){let n=new WeakMap,i=new $t;function r(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(a);if(d===void 0||d.count!==h){let C=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",C)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],M=0;f===!0&&(M=1),p===!0&&(M=2),x===!0&&(M=3);let v=a.attributes.position.count*M,b=1;v>t.maxTextureSize&&(b=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let w=new Float32Array(v*b*4*h),_=new Es(w,v,b,h);_.type=ln,_.needsUpdate=!0;let S=M*4;for(let A=0;A<h;A++){let R=m[A],P=g[A],D=y[A],I=v*b*4*A;for(let O=0;O<R.count;O++){let B=O*S;f===!0&&(i.fromBufferAttribute(R,O),w[I+B+0]=i.x,w[I+B+1]=i.y,w[I+B+2]=i.z,w[I+B+3]=0),p===!0&&(i.fromBufferAttribute(P,O),w[I+B+4]=i.x,w[I+B+5]=i.y,w[I+B+6]=i.z,w[I+B+7]=0),x===!0&&(i.fromBufferAttribute(D,O),w[I+B+8]=i.x,w[I+B+9]=i.y,w[I+B+10]=i.z,w[I+B+11]=D.itemSize===4?i.w:1)}}d={count:h,texture:_,size:new Ct(v,b)},n.set(a,d),a.addEventListener("dispose",C)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let f=0;for(let x=0;x<l.length;x++)f+=l[x];let p=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(s,"morphTargetBaseInfluence",p),c.getUniforms().setValue(s,"morphTargetInfluences",l)}c.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function Fv(s,t,e,n,i){let r=new WeakMap;function o(l){let u=i.render.frame,h=l.geometry,d=t.get(l,h);if(r.get(d)!==u&&(t.update(d),r.set(d,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let f=l.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return d}function a(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:o,dispose:a}}var Ov={[ah]:"LINEAR_TONE_MAPPING",[ch]:"REINHARD_TONE_MAPPING",[lh]:"CINEON_TONE_MAPPING",[uh]:"ACES_FILMIC_TONE_MAPPING",[dh]:"AGX_TONE_MAPPING",[fh]:"NEUTRAL_TONE_MAPPING",[hh]:"CUSTOM_TONE_MAPPING"};function Bv(s,t,e,n,i,r){let o=new xn(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,u=new ce;u.setAttribute("position",new Re([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Re([0,2,0,0,2,0],2));let h=new Ps({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Te(u,h),f=new Us(-1,1,1,-1,0,1),p=null,x=null,m=!1,g,y=null,M=[],v=!1;this.setSize=function(b,w){o.setSize(b,w),a!==null&&a.setSize(b,w),c!==null&&c.setSize(b,w);for(let _=0;_<M.length;_++){let S=M[_];S.setSize&&S.setSize(b,w)}},this.setEffects=function(b){M=b,v=M.length>0&&M[0].isRenderPass===!0;let w=o.width,_=o.height;M.length>0&&a===null&&(a=new xn(w,_,{type:en,depthBuffer:!1,stencilBuffer:!1}),c=new xn(w,_,{type:en,depthBuffer:!1,stencilBuffer:!1}));let S=i===!0&&M.some(C=>C.needsDepthTexture===!0);S!==(o.depthTexture!==null)&&(S===!0&&l===null&&(l=new Ui(w,_),r===!0&&(l.format=zi,l.type=Vs)),o.dispose(),o.depthTexture=S?l:null,o.resolveDepthBuffer=S,o.storeMultisampledDepthBuffer=S);for(let C=0;C<M.length;C++){let A=M[C];A.setSize&&A.setSize(w,_),S&&A.needsDepthTexture===!0&&A.setDepthTexture&&A.setDepthTexture(l)}},this.begin=function(b,w){if(m||b.toneMapping===mi&&M.length===0)return!1;if(y=w,w!==null){let _=w.width,S=w.height;(o.width!==_||o.height!==S)&&this.setSize(_,S)}return v===!1&&b.setRenderTarget(o),g=b.toneMapping,b.toneMapping=mi,!0},this.hasRenderPass=function(){return v},this.end=function(b,w){b.toneMapping=g,m=!0;let _=o,S=a;for(let C=0;C<M.length;C++){let A=M[C];A.enabled!==!1&&(A.render(b,S,_,w),A.needsSwap!==!1&&(_=S,S=S===a?c:a))}if(p!==b.outputColorSpace||x!==b.toneMapping){p=b.outputColorSpace,x=b.toneMapping,h.defines={},Ht.getTransfer(p)===ae&&(h.defines.SRGB_TRANSFER="");let C=Ov[x];C&&(h.defines[C]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=_.texture,b.setRenderTarget(y),b.render(d,f),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),u.dispose(),h.dispose()}}var Rm=new ke,Cm=new Ui(1,1),Im=new Oo(1),Pm=new Es,Lm=new xc,Nm=new Fo,am=[],cm=[],lm=new Float32Array(16),um=new Float32Array(9),hm=new Float32Array(4);function Xr(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=am[i];if(r===void 0&&(r=new Float32Array(i),am[i]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function Ge(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function We(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Sl(s,t){let e=cm[t];e===void 0&&(e=new Int32Array(t),cm[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function kv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function zv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;s.uniform2fv(this.addr,t),We(e,t)}}function Vv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ge(e,t))return;s.uniform3fv(this.addr,t),We(e,t)}}function Hv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;s.uniform4fv(this.addr,t),We(e,t)}}function Gv(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ge(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),We(e,t)}else{if(Ge(e,n))return;hm.set(n),s.uniformMatrix2fv(this.addr,!1,hm),We(e,n)}}function Wv(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ge(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),We(e,t)}else{if(Ge(e,n))return;um.set(n),s.uniformMatrix3fv(this.addr,!1,um),We(e,n)}}function Xv(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ge(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),We(e,t)}else{if(Ge(e,n))return;lm.set(n),s.uniformMatrix4fv(this.addr,!1,lm),We(e,n)}}function qv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Yv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;s.uniform2iv(this.addr,t),We(e,t)}}function Kv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ge(e,t))return;s.uniform3iv(this.addr,t),We(e,t)}}function Zv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;s.uniform4iv(this.addr,t),We(e,t)}}function Jv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function $v(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ge(e,t))return;s.uniform2uiv(this.addr,t),We(e,t)}}function jv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ge(e,t))return;s.uniform3uiv(this.addr,t),We(e,t)}}function Qv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ge(e,t))return;s.uniform4uiv(this.addr,t),We(e,t)}}function Ml(s){return s.version===0&&(s.compareFunction=wh,s.needsUpdate=!0),s}function tS(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Ml(Cm):r=Rm,e.setTexture2D(t||r,i)}function eS(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Lm,i)}function nS(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Ml(Im):r=Nm,e.setTextureCube(t||r,i)}function iS(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Pm,i)}function sS(s){switch(s){case 5126:return kv;case 35664:return zv;case 35665:return Vv;case 35666:return Hv;case 35674:return Gv;case 35675:return Wv;case 35676:return Xv;case 5124:case 35670:return qv;case 35667:case 35671:return Yv;case 35668:case 35672:return Kv;case 35669:case 35673:return Zv;case 5125:return Jv;case 36294:return $v;case 36295:return jv;case 36296:return Qv;case 35678:case 36198:case 36298:case 36306:case 35682:return tS;case 35679:case 36299:case 36307:return eS;case 35680:case 36300:case 36308:case 36293:return nS;case 36289:case 36303:case 36311:case 36292:return iS}}function rS(s,t){s.uniform1fv(this.addr,t)}function oS(s,t){let e=Xr(t,this.size,2);s.uniform2fv(this.addr,e)}function aS(s,t){let e=Xr(t,this.size,3);s.uniform3fv(this.addr,e)}function cS(s,t){let e=Xr(t,this.size,4);s.uniform4fv(this.addr,e)}function lS(s,t){let e=Xr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function uS(s,t){let e=Xr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function hS(s,t){let e=Xr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function dS(s,t){s.uniform1iv(this.addr,t)}function fS(s,t){s.uniform2iv(this.addr,t)}function pS(s,t){s.uniform3iv(this.addr,t)}function mS(s,t){s.uniform4iv(this.addr,t)}function gS(s,t){s.uniform1uiv(this.addr,t)}function xS(s,t){s.uniform2uiv(this.addr,t)}function _S(s,t){s.uniform3uiv(this.addr,t)}function yS(s,t){s.uniform4uiv(this.addr,t)}function vS(s,t,e){let n=this.cache,i=t.length,r=Sl(e,i);Ge(n,r)||(s.uniform1iv(this.addr,r),We(n,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=Ml(Cm):o=Rm;for(let a=0;a!==i;++a)e.setTexture2D(t[a]||o,r[a])}function SS(s,t,e){let n=this.cache,i=t.length,r=Sl(e,i);Ge(n,r)||(s.uniform1iv(this.addr,r),We(n,r));for(let o=0;o!==i;++o)e.setTexture3D(t[o]||Lm,r[o])}function MS(s,t,e){let n=this.cache,i=t.length,r=Sl(e,i);Ge(n,r)||(s.uniform1iv(this.addr,r),We(n,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=Ml(Im):o=Nm;for(let a=0;a!==i;++a)e.setTextureCube(t[a]||o,r[a])}function bS(s,t,e){let n=this.cache,i=t.length,r=Sl(e,i);Ge(n,r)||(s.uniform1iv(this.addr,r),We(n,r));for(let o=0;o!==i;++o)e.setTexture2DArray(t[o]||Pm,r[o])}function wS(s){switch(s){case 5126:return rS;case 35664:return oS;case 35665:return aS;case 35666:return cS;case 35674:return lS;case 35675:return uS;case 35676:return hS;case 5124:case 35670:return dS;case 35667:case 35671:return fS;case 35668:case 35672:return pS;case 35669:case 35673:return mS;case 5125:return gS;case 36294:return xS;case 36295:return _S;case 36296:return yS;case 35678:case 36198:case 36298:case 36306:case 35682:return vS;case 35679:case 36299:case 36307:return SS;case 35680:case 36300:case 36308:case 36293:return MS;case 36289:case 36303:case 36311:case 36292:return bS}}var Oh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=sS(e.type)}},Bh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=wS(e.type)}},kh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,o=i.length;r!==o;++r){let a=i[r];a.setValue(t,e[a.id],n)}}},Uh=/(\w+)(\])?(\[|\.)?/g;function dm(s,t){s.seq.push(t),s.map[t.id]=t}function TS(s,t,e){let n=s.name,i=n.length;for(Uh.lastIndex=0;;){let r=Uh.exec(n),o=Uh.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===i){dm(e,l===void 0?new Oh(a,s,t):new Bh(a,s,t));break}else{let h=e.map[a];h===void 0&&(h=new kh(a),dm(e,h)),e=h}}}var Wr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),c=t.getUniformLocation(e,a.name);TS(a,c,this)}let i=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(o):r.push(o);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let o=t[i];o.id in e&&n.push(o)}return n}};function fm(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var AS=37297,ES=0;function RS(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=i;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var pm=new Ut;function CS(s){Ht._getMatrix(pm,Ht.workingColorSpace,s);let t=`mat3( ${pm.elements.map(e=>e.toFixed(4))} )`;switch(Ht.getTransfer(s)){case Ro:return[t,"LinearTransferOETF"];case ae:return[t,"sRGBTransferOETF"];default:return At("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function mm(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+RS(s.getShaderSource(t),a)}else return r}function IS(s,t){let e=CS(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var PS={[ah]:"Linear",[ch]:"Reinhard",[lh]:"Cineon",[uh]:"ACESFilmic",[dh]:"AgX",[fh]:"Neutral",[hh]:"Custom"};function LS(s,t){let e=PS[t];return e===void 0?(At("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var xl=new N;function NS(){Ht.getLuminanceCoefficients(xl);let s=xl.x.toFixed(4),t=xl.y.toFixed(4),e=xl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function DS(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ra).join(`
`)}function US(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function FS(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function ra(s){return s!==""}function gm(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function xm(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var OS=/^[ \t]*#include +<([\w\d./]+)>/gm;function zh(s){return s.replace(OS,BS)}function BS(s,t){let e=Wt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return zh(e)}var kS=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _m(s){return s.replace(kS,zS)}function zS(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function ym(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var VS={[Jo]:"SHADOWMAP_TYPE_PCF",[Dr]:"SHADOWMAP_TYPE_VSM"};function HS(s){return VS[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var GS={[Fr]:"ENVMAP_MODE_REFRACTION"};function WS(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":GS[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var XS={[oh]:"ENVMAP_BLENDING_MULTIPLY",[Op]:"ENVMAP_BLENDING_MIX",[Bp]:"ENVMAP_BLENDING_ADD"};function qS(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":XS[s.combine]||"ENVMAP_BLENDING_NONE"}function YS(s,t,e,n){let i=s.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=HS(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=WS(e),h=qS(e),d=DS(e),f=US(r),p=i.createProgram(),x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(ra).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(ra).join(`
`),m.length>0&&(m+=`
`)):(x=[ym(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ra).join(`
`),m=[ym(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==mi?"#define TONE_MAPPING":"",e.toneMapping!==mi?Wt.tonemapping_pars_fragment:"",e.toneMapping!==mi?LS("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Wt.colorspace_pars_fragment,IS("linearToOutputTexel",e.outputColorSpace),NS(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ra).join(`
`)),o=zh(o),o=gm(o,e),o=xm(o,e),a=zh(a),a=gm(a,e),a=xm(a,e),o=_m(o),a=_m(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Gr?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Gr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=g+x+o,M=g+m+a,v=fm(i,i.VERTEX_SHADER,y),b=fm(i,i.FRAGMENT_SHADER,M);i.attachShader(p,v),i.attachShader(p,b),e.index0AttributeName!==void 0?i.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function w(A){if(s.debug.checkShaderErrors){let R=i.getProgramInfoLog(p)||"",P=i.getShaderInfoLog(v)||"",D=i.getShaderInfoLog(b)||"",I=R.trim(),O=P.trim(),B=D.trim(),z=!0,Q=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,v,b);else{let H=mm(i,v,"vertex"),X=mm(i,b,"fragment");Dt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+I+`
`+H+`
`+X)}else I!==""?At("WebGLProgram: Program Info Log:",I):(O===""||B==="")&&(Q=!1);Q&&(A.diagnostics={runnable:z,programLog:I,vertexShader:{log:O,prefix:x},fragmentShader:{log:B,prefix:m}})}i.deleteShader(v),i.deleteShader(b),_=new Wr(i,p),S=FS(i,p)}let _;this.getUniforms=function(){return _===void 0&&w(this),_};let S;this.getAttributes=function(){return S===void 0&&w(this),S};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=i.getProgramParameter(p,AS)),C},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ES++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=b,this}var KS=0,Vh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Hh(t),e.set(t,n)),n}},Hh=class{constructor(t){this.id=KS++,this.code=t,this.usedTimes=0}};function ZS(s){return s===rs||s===ea||s===na}function JS(s,t,e,n,i,r){let o=new Er,a=new Vh,c=new Set,l=[],u=new Map,h=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return c.add(_),_===0?"uv":`uv${_}`}function p(_,S,C,A,R,P){let D=A.fog,I=R.geometry,O=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,B=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,z=t.get(_.envMap||O,B),Q=d[_.type],H=n.precision;_.precision!==null&&(H=n.getMaxPrecision(_.precision),H!==_.precision&&At("WebGLProgram.getParameters:",_.precision,"not supported, using",H,"instead."));let X=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,tt=X!==void 0?X.length:0,pt=0;I.morphAttributes.position!==void 0&&(pt=1),I.morphAttributes.normal!==void 0&&(pt=2),I.morphAttributes.color!==void 0&&(pt=3);let wt,Y,st,vt;if(Q){let mt=_i[Q];wt=mt.vertexShader,Y=mt.fragmentShader}else{wt=_.vertexShader,Y=_.fragmentShader;let mt=a.getVertexShaderStage(_),ue=a.getFragmentShaderStage(_);a.update(_,mt,ue),st=mt.id,vt=ue.id}let It=s.getRenderTarget(),dt=s.state.buffers.depth.getReversed(),Ft=R.isInstancedMesh===!0,Ie=R.isBatchedMesh===!0,Lt=!!_.map,Qt=!!_.matcap,fe=!!z,Yt=fe&&z.isPMREMTexture===!0,Je=!!_.aoMap,ze=!!_.lightMap,Mn=!!_.bumpMap&&_.wireframe===!1,Ae=!!_.normalMap,ci=!!_.displacementMap,Xe=!!_.emissiveMap,Vn=!!_.metalnessMap,Hn=!!_.roughnessMap,Gn=_.anisotropy>0,k=_.clearcoat>0,Wn=_.diffuseRoughness>0,Se=_.dispersion>0,Me=_.retroreflectivity>0,ft=_.iridescence>0,Ve=_.sheen>0,Nt=_.transmission>0,Ot=Gn&&!!_.anisotropyMap,L=k&&!!_.clearcoatMap,T=k&&!!_.clearcoatNormalMap,G=k&&!!_.clearcoatRoughnessMap,et=Wn&&!!_.diffuseRoughnessMap,j=ft&&!!_.iridescenceMap,rt=ft&&!!_.iridescenceThicknessMap,ut=Ve&&!!_.sheenColorMap,Z=Ve&&!!_.sheenRoughnessMap,J=!!_.specularMap,at=!!_.specularColorMap,U=!!_.specularIntensityMap,$=Nt&&!!_.transmissionMap,K=Nt&&!!_.thicknessMap,ct=!!_.gradientMap,it=!!_.alphaMap,ot=_.alphaTest>0,Rt=!!_.alphaHash,Gt=!!_.extensions,nt=mi;_.toneMapped&&(It===null||It.isXRRenderTarget===!0)&&(nt=s.toneMapping);let Pt=Yt?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Vt={shaderID:Q,shaderType:_.type,shaderName:_.name,vertexShader:wt,fragmentShader:Y,defines:_.defines,customVertexShaderID:st,customFragmentShaderID:vt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:H,batching:Ie,batchingColor:Ie&&R._colorsTexture!==null,instancing:Ft,instancingColor:Ft&&R.instanceColor!==null,instancingMorph:Ft&&R.morphTexture!==null,outputColorSpace:It===null?s.outputColorSpace:It.isXRRenderTarget===!0?It.texture.colorSpace:Ht.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Lt,matcap:Qt,envMap:fe,envMapMode:fe&&z.mapping,envMapPMREM:Yt,envMapMaxLod:Yt?Pt.length-1:null,envMapSize:Yt?Pt[0].width:null,aoMap:Je,lightMap:ze,bumpMap:Mn,normalMap:Ae,displacementMap:ci,emissiveMap:Xe,normalMapObjectSpace:Ae&&_.normalMapType===Hp,normalMapTangentSpace:Ae&&_.normalMapType===pl,packedNormalMap:Ae&&_.normalMapType===pl&&ZS(_.normalMap.format),metalnessMap:Vn,roughnessMap:Hn,anisotropy:Gn,anisotropyMap:Ot,clearcoat:k,clearcoatMap:L,clearcoatNormalMap:T,clearcoatRoughnessMap:G,diffuseRoughness:Wn,diffuseRoughnessMap:et,dispersion:Se,retroreflection:Me,iridescence:ft,iridescenceMap:j,iridescenceThicknessMap:rt,sheen:Ve,sheenColorMap:ut,sheenRoughnessMap:Z,specularMap:J,specularColorMap:at,specularIntensityMap:U,transmission:Nt,transmissionMap:$,thicknessMap:K,gradientMap:ct,opaque:_.transparent===!1&&_.blending===Ur&&_.alphaToCoverage===!1,alphaMap:it,alphaTest:ot,alphaHash:Rt,combine:_.combine,mapUv:Lt&&f(_.map.channel),aoMapUv:Je&&f(_.aoMap.channel),lightMapUv:ze&&f(_.lightMap.channel),bumpMapUv:Mn&&f(_.bumpMap.channel),normalMapUv:Ae&&f(_.normalMap.channel),displacementMapUv:ci&&f(_.displacementMap.channel),emissiveMapUv:Xe&&f(_.emissiveMap.channel),metalnessMapUv:Vn&&f(_.metalnessMap.channel),roughnessMapUv:Hn&&f(_.roughnessMap.channel),anisotropyMapUv:Ot&&f(_.anisotropyMap.channel),clearcoatMapUv:L&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:T&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:j&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:rt&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:Z&&f(_.sheenRoughnessMap.channel),specularMapUv:J&&f(_.specularMap.channel),specularColorMapUv:at&&f(_.specularColorMap.channel),specularIntensityMapUv:U&&f(_.specularIntensityMap.channel),transmissionMapUv:$&&f(_.transmissionMap.channel),thicknessMapUv:K&&f(_.thicknessMap.channel),alphaMapUv:it&&f(_.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(Ae||Gn),vertexNormals:!!I.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!I.attributes.uv&&(Lt||it),fog:!!D,useFog:_.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||I.attributes.normal===void 0&&Ae===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:dt,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:tt,morphTextureStride:pt,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:P.filter(mt=>mt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:nt,decodeVideoTexture:Lt&&_.map.isVideoTexture===!0&&Ht.getTransfer(_.map.colorSpace)===ae,decodeVideoTextureEmissive:Xe&&_.emissiveMap.isVideoTexture===!0&&Ht.getTransfer(_.emissiveMap.colorSpace)===ae,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Le,flipSided:_.side===tn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Gt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Gt&&_.extensions.multiDraw===!0||Ie)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Vt.vertexUv1s=c.has(1),Vt.vertexUv2s=c.has(2),Vt.vertexUv3s=c.has(3),c.clear(),Vt}function x(_){let S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(let C in _.defines)S.push(C),S.push(_.defines[C]);return _.isRawShaderMaterial===!1&&(m(S,_),g(S,_),S.push(s.outputColorSpace)),S.push(_.customProgramCacheKey),S.join()}function m(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapPMREM),_.push(S.envMapMaxLod),_.push(S.envMapSize),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.diffuseRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.numSunLights),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numSunLightShadows),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbes),_.push(S.numLightProbeGrids),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function g(_,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function y(_){let S=d[_.type],C;if(S){let A=_i[S];C=tm.clone(A.uniforms)}else C=_.uniforms;return C}function M(_,S){let C=u.get(S);return C!==void 0?++C.usedTimes:(C=new YS(s,S,_,i),l.push(C),u.set(S,C)),C}function v(_){if(--_.usedTimes===0){let S=l.indexOf(_);l[S]=l[l.length-1],l.pop(),u.delete(_.cacheKey),_.destroy()}}function b(_){a.remove(_)}function w(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:M,releaseProgram:v,releaseShaderCache:b,programs:l,dispose:w}}function $S(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function n(o){s.delete(o)}function i(o,a,c){s.get(o)[a]=c}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function jS(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function vm(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Sm(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,x,m,g){let y=s[t];return y===void 0?(y={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:g},s[t]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=p,y.materialVariant=o(d),y.groupOrder=x,y.renderOrder=d.renderOrder,y.z=m,y.group=g),t++,y}function c(d,f,p,x,m,g,y){y.reversedDepth===!0&&(m=-m);let M=a(d,f,p,x,m,g);p.transmission>0?n.push(M):p.transparent===!0?i.push(M):e.push(M)}function l(d,f,p,x,m,g){let y=a(d,f,p,x,m,g);p.transmission>0?n.unshift(y):p.transparent===!0?i.unshift(y):e.unshift(y)}function u(d,f){e.length>1&&e.sort(d||jS),n.length>1&&n.sort(f||vm),i.length>1&&i.sort(f||vm)}function h(){for(let d=t,f=s.length;d<f;d++){let p=s[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:c,unshift:l,finish:h,sort:u}}function QS(){let s=new WeakMap;function t(n,i){let r=s.get(n),o;return r===void 0?(o=new Sm,s.set(n,[o])):i>=r.length?(o=new Sm,r.push(o)):o=r[i],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function tM(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new N,color:new Et};break;case"SpotLight":e={position:new N,direction:new N,color:new Et,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Et,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Et,groundColor:new Et};break;case"RectAreaLight":e={color:new Et,position:new N,halfWidth:new N,halfHeight:new N};break}return s[t.id]=e,e}}}function eM(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var nM=0;function iM(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function sM(s){let t=new tM,e=eM(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new N);let i=new N,r=new xt,o=new xt;function a(l){let u=0,h=0,d=0;for(let P=0;P<9;P++)n.probe[P].set(0,0,0);let f=0,p=0,x=0,m=0,g=0,y=0,M=0,v=0,b=0,w=0,_=0,S=0,C=0,A=0;l.sort(iM);for(let P=0,D=l.length;P<D;P++){let I=l[P],O=I.color,B=I.intensity,z=I.distance,Q=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===rs?Q=I.shadow.map.texture:Q=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=O.r*B,h+=O.g*B,d+=O.b*B;else if(I.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(I.sh.coefficients[H],B);A++}else if(I.isSunLight){let H=t.get(I);if(H.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let X=I.shadow,tt=e.get(I);tt.shadowIntensity=X.intensity,tt.shadowBias=X.bias,tt.shadowNormalBias=X.normalBias,tt.shadowRadius=X.radius,tt.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),n.sunShadow[p]=tt,n.sunShadowMap[p]=Q;let pt=X.getViewportCount();for(let wt=0;wt<pt;wt++)n.sunShadowMatrix[x+wt]=X.getMatrix(wt),n.sunShadowCascade[x+wt]=X._cascadeData[wt];x+=pt,p++}n.sun[f]=H,f++}else if(I.isDirectionalLight){let H=t.get(I);if(H.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let X=I.shadow,tt=e.get(I);tt.shadowIntensity=X.intensity,tt.shadowBias=X.bias,tt.shadowNormalBias=X.normalBias,tt.shadowRadius=X.radius,tt.shadowMapSize=X.mapSize,n.directionalShadow[m]=tt,n.directionalShadowMap[m]=Q,n.directionalShadowMatrix[m]=I.shadow.matrix,b++}n.directional[m]=H,m++}else if(I.isSpotLight){let H=t.get(I);H.position.setFromMatrixPosition(I.matrixWorld),H.color.copy(O).multiplyScalar(B),H.distance=z,H.coneCos=Math.cos(I.angle),H.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),H.decay=I.decay,n.spot[y]=H;let X=I.shadow;if(I.map&&(n.spotLightMap[S]=I.map,S++,X.updateMatrices(I),I.castShadow&&C++),n.spotLightMatrix[y]=X.matrix,I.castShadow){let tt=e.get(I);tt.shadowIntensity=X.intensity,tt.shadowBias=X.bias,tt.shadowNormalBias=X.normalBias,tt.shadowRadius=X.radius,tt.shadowMapSize=X.mapSize,n.spotShadow[y]=tt,n.spotShadowMap[y]=Q,_++}y++}else if(I.isRectAreaLight){let H=t.get(I);H.color.copy(O).multiplyScalar(B),H.halfWidth.set(I.width*.5,0,0),H.halfHeight.set(0,I.height*.5,0),n.rectArea[M]=H,M++}else if(I.isPointLight){let H=t.get(I);if(H.color.copy(I.color).multiplyScalar(I.intensity),H.distance=I.distance,H.decay=I.decay,I.castShadow){let X=I.shadow,tt=e.get(I);tt.shadowIntensity=X.intensity,tt.shadowBias=X.bias,tt.shadowNormalBias=X.normalBias,tt.shadowRadius=X.radius,tt.shadowMapSize=X.mapSize,tt.shadowCameraNear=X.camera.near,tt.shadowCameraFar=X.camera.far,n.pointShadow[g]=tt,n.pointShadowMap[g]=Q,n.pointShadowMatrix[g]=I.shadow.matrix,w++}n.point[g]=H,g++}else if(I.isHemisphereLight){let H=t.get(I);H.skyColor.copy(I.color).multiplyScalar(B),H.groundColor.copy(I.groundColor).multiplyScalar(B),n.hemi[v]=H,v++}}M>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=gt.LTC_FLOAT_1,n.rectAreaLTC2=gt.LTC_FLOAT_2):(n.rectAreaLTC1=gt.LTC_HALF_1,n.rectAreaLTC2=gt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let R=n.hash;(R.sunLength!==f||R.directionalLength!==m||R.pointLength!==g||R.spotLength!==y||R.rectAreaLength!==M||R.hemiLength!==v||R.numSunShadows!==p||R.numDirectionalShadows!==b||R.numPointShadows!==w||R.numSpotShadows!==_||R.numSpotMaps!==S||R.numLightProbes!==A)&&(n.sun.length=f,n.directional.length=m,n.spot.length=y,n.rectArea.length=M,n.point.length=g,n.hemi.length=v,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+S-C,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=A,R.sunLength=f,R.directionalLength=m,R.pointLength=g,R.spotLength=y,R.rectAreaLength=M,R.hemiLength=v,R.numSunShadows=p,R.numDirectionalShadows=b,R.numPointShadows=w,R.numSpotShadows=_,R.numSpotMaps=S,R.numLightProbes=A,n.version=nM++)}function c(l,u){let h=0,d=0,f=0,p=0,x=0,m=0,g=u.matrixWorldInverse;for(let y=0,M=l.length;y<M;y++){let v=l[y];if(v.isSunLight){let b=n.sun[h];b.direction.setFromMatrixPosition(v.matrixWorld),b.direction.transformDirection(g),h++}else if(v.isDirectionalLight){let b=n.directional[d];b.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(g),d++}else if(v.isSpotLight){let b=n.spot[p];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(g),b.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),b.direction.sub(i),b.direction.transformDirection(g),p++}else if(v.isRectAreaLight){let b=n.rectArea[x];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),b.halfWidth.set(v.width*.5,0,0),b.halfHeight.set(0,v.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),x++}else if(v.isPointLight){let b=n.point[f];b.position.setFromMatrixPosition(v.matrixWorld),b.position.applyMatrix4(g),f++}else if(v.isHemisphereLight){let b=n.hemi[m];b.direction.setFromMatrixPosition(v.matrixWorld),b.direction.transformDirection(g),m++}}}return{setup:a,setupView:c,state:n}}function Mm(s){let t=new sM(s),e=[],n=[],i=[];function r(h){u.camera=h,e.length=0,n.length=0,i.length=0}function o(h){h.isLightProbeGrid?i.push(h):e.push(h)}function a(h){n.push(h)}function c(){t.setup(e),i.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function l(h){t.setupView(e,h)}let u={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function rM(s){let t=new WeakMap;function e(i,r=0){let o=t.get(i),a;return o===void 0?(a=new Mm(s),t.set(i,[a])):r>=o.length?(a=new Mm(s),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var oM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,aM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,cM=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],lM=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],bm=new xt,sa=new N,Fh=new N;function uM(s,t,e){let n=new ns,i=new Ct,r=new Ct,o=new $t,a=new Sc,c=new Mc,l={},u=e.maxTextureSize,h={[Dn]:tn,[tn]:Dn,[Le]:Le},d=new Pn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ct},radius:{value:4}},vertexShader:oM,fragmentShader:aM}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new ce;p.setAttribute("position",new ne(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Te(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Jo;let g=this.type;this.render=function(w,_,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;this.type===_p&&(At("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Jo);let C=s.getRenderTarget(),A=s.getActiveCubeFace(),R=s.getActiveMipmapLevel(),P=s.state;P.setBlending(Os),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let D=g!==this.type;D&&_.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(O=>O.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,O=w.length;I<O;I++){let B=w[I],z=B.shadow;if(z===void 0){At("WebGLShadowMap:",B,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;i.copy(z.mapSize);let Q=z.getFrameExtents();i.multiply(Q),r.copy(z.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(r.x=Math.floor(u/Q.x),i.x=r.x*Q.x,z.mapSize.x=r.x),i.y>u&&(r.y=Math.floor(u/Q.y),i.y=r.y*Q.y,z.mapSize.y=r.y));let H=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=H,z.map===null||D===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Dr){if(B.isPointLight){At("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new xn(i.x,i.y,{format:rs,type:en,minFilter:ye,magFilter:ye,generateMipmaps:!1}),z.map.texture.name=B.name+".shadowMap",z.map.depthTexture=new Ui(i.x,i.y,ln),z.map.depthTexture.name=B.name+".shadowMapDepth",z.map.depthTexture.format=Di,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=be,z.map.depthTexture.magFilter=be}else B.isPointLight?(z.map=new oa(i.x),z.map.depthTexture=new Oo(i.x,Fn)):(z.map=new xn(i.x,i.y),z.map.depthTexture=new Ui(i.x,i.y,Fn)),z.map.depthTexture.name=B.name+".shadowMap",z.map.depthTexture.format=Di,this.type===Jo?(z.map.depthTexture.compareFunction=H?bh:Mh,z.map.depthTexture.minFilter=ye,z.map.depthTexture.magFilter=ye):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=be,z.map.depthTexture.magFilter=be);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==i.x||z.map.height!==i.y)&&z.map.setSize(i.x,i.y);let X=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();B.isPointLight!==!0&&z.updateMatrices(B,S);let tt=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:S.layers;for(let pt=0;pt<X;pt++){let wt=z.getCamera(pt);if(B.isPointLight){let Y=z.camera,st=z.matrix,vt=B.distance||Y.far;vt!==Y.far&&(Y.far=vt,Y.updateProjectionMatrix()),sa.setFromMatrixPosition(B.matrixWorld),Y.position.copy(sa),Fh.copy(Y.position),Fh.add(cM[pt]),Y.up.copy(lM[pt]),Y.lookAt(Fh),Y.updateMatrixWorld(),st.makeTranslation(-sa.x,-sa.y,-sa.z),bm.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),z._frustum.setFromProjectionMatrix(bm,Y.coordinateSystem,Y.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,pt),s.clear();else{pt===0&&(s.setRenderTarget(z.map),s.clear());let Y=z.getViewport(pt);o.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),P.viewport(o)}n=z.getFrustum(pt),v(_,S,wt,B,tt,this.type)}z.isPointLightShadow!==!0&&this.type===Dr&&y(z,S),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(C,A,R)};function y(w,_){let S=t.update(x);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null?w.mapPass=new xn(i.x,i.y,{format:rs,type:en}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),d.uniforms.shadow_pass.value=w.map.depthTexture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(_,null,S,d,x,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(_,null,S,f,x,null)}function M(w,_,S,C){let A=null,R=S.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(R!==void 0)A=R;else if(A=S.isPointLight===!0?c:a,s.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let P=A.uuid,D=_.uuid,I=l[P];I===void 0&&(I={},l[P]=I);let O=I[D];O===void 0&&(O=A.clone(),I[D]=O,_.addEventListener("dispose",b)),A=O}if(A.visible=_.visible,A.wireframe=_.wireframe,C===Dr?A.side=_.shadowSide!==null?_.shadowSide:_.side:A.side=_.shadowSide!==null?_.shadowSide:h[_.side],A.alphaMap=_.alphaMap,A.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,A.map=_.map,A.clipShadows=_.clipShadows,A.clippingPlanes=_.clippingPlanes,A.clipIntersection=_.clipIntersection,A.displacementMap=_.displacementMap,A.displacementScale=_.displacementScale,A.displacementBias=_.displacementBias,A.wireframeLinewidth=_.wireframeLinewidth,A.linewidth=_.linewidth,S.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let P=s.properties.get(A);P.light=S}return A}function v(w,_,S,C,A,R){if(w.visible===!1)return;if(w.layers.test(A)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&R===Dr)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,w.matrixWorld);let I=t.update(w),O=w.material;if(Array.isArray(O)){let B=I.groups;for(let z=0,Q=B.length;z<Q;z++){let H=B[z],X=O[H.materialIndex];if(X&&X.visible){let tt=M(w,X,C,R);w.onBeforeShadow(s,w,_,S,I,tt,H),s.renderBufferDirect(S,null,I,tt,w,H),w.onAfterShadow(s,w,_,S,I,tt,H)}}}else if(O.visible){let B=M(w,O,C,R);w.onBeforeShadow(s,w,_,S,I,B,null),s.renderBufferDirect(S,null,I,B,w,null),w.onAfterShadow(s,w,_,S,I,B,null)}}let D=w.children;for(let I=0,O=D.length;I<O;I++)v(D[I],_,S,C,A,R)}function b(w){w.target.removeEventListener("dispose",b);for(let S in l){let C=l[S],A=w.target.uuid;A in C&&(C[A].dispose(),delete C[A])}}}function hM(s,t){function e(){let U=!1,$=new $t,K=null,ct=new $t(0,0,0,0);return{setMask:function(it){K!==it&&!U&&(s.colorMask(it,it,it,it),K=it)},setLocked:function(it){U=it},setClear:function(it,ot,Rt,Gt,nt){nt===!0&&(it*=Gt,ot*=Gt,Rt*=Gt),$.set(it,ot,Rt,Gt),ct.equals($)===!1&&(s.clearColor(it,ot,Rt,Gt),ct.copy($))},reset:function(){U=!1,K=null,ct.set(-1,0,0,0)}}}function n(){let U=!1,$=!1,K=null,ct=null,it=null;return{setReversed:function(ot){if($!==ot){let Rt=t.get("EXT_clip_control");ot?Rt.clipControlEXT(Rt.LOWER_LEFT_EXT,Rt.ZERO_TO_ONE_EXT):Rt.clipControlEXT(Rt.LOWER_LEFT_EXT,Rt.NEGATIVE_ONE_TO_ONE_EXT),$=ot;let Gt=it;it=null,this.setClear(Gt)}},getReversed:function(){return $},setTest:function(ot){ot?dt(s.DEPTH_TEST):Ft(s.DEPTH_TEST)},setMask:function(ot){K!==ot&&!U&&(s.depthMask(ot),K=ot)},setFunc:function(ot){if($&&(ot=jp[ot]),ct!==ot){switch(ot){case cc:s.depthFunc(s.NEVER);break;case lc:s.depthFunc(s.ALWAYS);break;case uc:s.depthFunc(s.LESS);break;case Sr:s.depthFunc(s.LEQUAL);break;case hc:s.depthFunc(s.EQUAL);break;case dc:s.depthFunc(s.GEQUAL);break;case fc:s.depthFunc(s.GREATER);break;case pc:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ct=ot}},setLocked:function(ot){U=ot},setClear:function(ot){it!==ot&&(it=ot,$&&(ot=1-ot),s.clearDepth(ot))},reset:function(){U=!1,K=null,ct=null,it=null,$=!1}}}function i(){let U=!1,$=null,K=null,ct=null,it=null,ot=null,Rt=null,Gt=null,nt=null;return{setTest:function(Pt){U||(Pt?dt(s.STENCIL_TEST):Ft(s.STENCIL_TEST))},setMask:function(Pt){$!==Pt&&!U&&(s.stencilMask(Pt),$=Pt)},setFunc:function(Pt,Vt,mt){(K!==Pt||ct!==Vt||it!==mt)&&(s.stencilFunc(Pt,Vt,mt),K=Pt,ct=Vt,it=mt)},setOp:function(Pt,Vt,mt){(ot!==Pt||Rt!==Vt||Gt!==mt)&&(s.stencilOp(Pt,Vt,mt),ot=Pt,Rt=Vt,Gt=mt)},setLocked:function(Pt){U=Pt},setClear:function(Pt){nt!==Pt&&(s.clearStencil(Pt),nt=Pt)},reset:function(){U=!1,$=null,K=null,ct=null,it=null,ot=null,Rt=null,Gt=null,nt=null}}}let r=new e,o=new n,a=new i,c={},l=new WeakMap,u={},h={},d={},f=new WeakMap,p=[],x=null,m=!1,g=null,y=null,M=null,v=null,b=null,w=null,_=null,S=new Et(0,0,0),C=0,A=!1,R=null,P=null,D=null,I=null,O=null,B=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,Q=0,H=s.getParameter(s.VERSION);H.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(H)[1]),z=Q>=1):H.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),z=Q>=2);let X=null,tt={},pt=s.getParameter(s.SCISSOR_BOX),wt=s.getParameter(s.VIEWPORT),Y=new $t().fromArray(pt),st=new $t().fromArray(wt);function vt(U,$,K,ct){let it=new Uint8Array(4),ot=s.createTexture();s.bindTexture(U,ot),s.texParameteri(U,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(U,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Rt=0;Rt<K;Rt++)U===s.TEXTURE_3D||U===s.TEXTURE_2D_ARRAY?s.texImage3D($,0,s.RGBA,1,1,ct,0,s.RGBA,s.UNSIGNED_BYTE,it):s.texImage2D($+Rt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,it);return ot}let It={};It[s.TEXTURE_2D]=vt(s.TEXTURE_2D,s.TEXTURE_2D,1),It[s.TEXTURE_CUBE_MAP]=vt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),It[s.TEXTURE_2D_ARRAY]=vt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),It[s.TEXTURE_3D]=vt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),dt(s.DEPTH_TEST),o.setFunc(Sr),Mn(!1),Ae(th),dt(s.CULL_FACE),Je(Os);function dt(U){u[U]!==!0&&(s.enable(U),u[U]=!0)}function Ft(U){u[U]!==!1&&(s.disable(U),u[U]=!1)}function Ie(U,$){return d[U]!==$?(s.bindFramebuffer(U,$),d[U]=$,U===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=$),U===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=$),!0):!1}function Lt(U,$){let K=p,ct=!1;if(U){K=f.get($),K===void 0&&(K=[],f.set($,K));let it=U.textures;if(K.length!==it.length||K[0]!==s.COLOR_ATTACHMENT0){for(let ot=0,Rt=it.length;ot<Rt;ot++)K[ot]=s.COLOR_ATTACHMENT0+ot;K.length=it.length,ct=!0}}else K[0]!==s.BACK&&(K[0]=s.BACK,ct=!0);ct&&s.drawBuffers(K)}function Qt(U){return x!==U?(s.useProgram(U),x=U,!0):!1}let fe={[Bs]:s.FUNC_ADD,[vp]:s.FUNC_SUBTRACT,[Sp]:s.FUNC_REVERSE_SUBTRACT};fe[Mp]=s.MIN,fe[bp]=s.MAX;let Yt={[wp]:s.ZERO,[Tp]:s.ONE,[Ap]:s.SRC_COLOR,[sh]:s.SRC_ALPHA,[Lp]:s.SRC_ALPHA_SATURATE,[Ip]:s.DST_COLOR,[Rp]:s.DST_ALPHA,[Ep]:s.ONE_MINUS_SRC_COLOR,[rh]:s.ONE_MINUS_SRC_ALPHA,[Pp]:s.ONE_MINUS_DST_COLOR,[Cp]:s.ONE_MINUS_DST_ALPHA,[Np]:s.CONSTANT_COLOR,[Dp]:s.ONE_MINUS_CONSTANT_COLOR,[Up]:s.CONSTANT_ALPHA,[Fp]:s.ONE_MINUS_CONSTANT_ALPHA};function Je(U,$,K,ct,it,ot,Rt,Gt,nt,Pt){if(U===Os){m===!0&&(Ft(s.BLEND),m=!1);return}if(m===!1&&(dt(s.BLEND),m=!0),U!==yp){if(U!==g||Pt!==A){if((y!==Bs||b!==Bs)&&(s.blendEquation(s.FUNC_ADD),y=Bs,b=Bs),Pt)switch(U){case Ur:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case eh:s.blendFunc(s.ONE,s.ONE);break;case nh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case ih:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Dt("WebGLState: Invalid blending: ",U);break}else switch(U){case Ur:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case eh:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case nh:Dt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ih:Dt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Dt("WebGLState: Invalid blending: ",U);break}M=null,v=null,w=null,_=null,S.set(0,0,0),C=0,g=U,A=Pt}return}it=it||$,ot=ot||K,Rt=Rt||ct,($!==y||it!==b)&&(s.blendEquationSeparate(fe[$],fe[it]),y=$,b=it),(K!==M||ct!==v||ot!==w||Rt!==_)&&(s.blendFuncSeparate(Yt[K],Yt[ct],Yt[ot],Yt[Rt]),M=K,v=ct,w=ot,_=Rt),(Gt.equals(S)===!1||nt!==C)&&(s.blendColor(Gt.r,Gt.g,Gt.b,nt),S.copy(Gt),C=nt),g=U,A=!1}function ze(U,$){U.side===Le?Ft(s.CULL_FACE):dt(s.CULL_FACE);let K=U.side===tn;$&&(K=!K),Mn(K),U.blending===Ur&&U.transparent===!1?Je(Os):Je(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let ct=U.stencilWrite;a.setTest(ct),ct&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Xe(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?dt(s.SAMPLE_ALPHA_TO_COVERAGE):Ft(s.SAMPLE_ALPHA_TO_COVERAGE)}function Mn(U){R!==U&&(U?s.frontFace(s.CW):s.frontFace(s.CCW),R=U)}function Ae(U){U!==gp?(dt(s.CULL_FACE),U!==P&&(U===th?s.cullFace(s.BACK):U===xp?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ft(s.CULL_FACE),P=U}function ci(U){U!==D&&(z&&s.lineWidth(U),D=U)}function Xe(U,$,K){U?(dt(s.POLYGON_OFFSET_FILL),(I!==$||O!==K)&&(I=$,O=K,o.getReversed()&&($=-$,K=-K),s.polygonOffset($,K))):Ft(s.POLYGON_OFFSET_FILL)}function Vn(U){U?dt(s.SCISSOR_TEST):Ft(s.SCISSOR_TEST)}function Hn(U){U===void 0&&(U=s.TEXTURE0+B-1),X!==U&&(s.activeTexture(U),X=U)}function Gn(U,$,K){K===void 0&&(X===null?K=s.TEXTURE0+B-1:K=X);let ct=tt[K];ct===void 0&&(ct={type:void 0,texture:void 0},tt[K]=ct),(ct.type!==U||ct.texture!==$)&&(X!==K&&(s.activeTexture(K),X=K),s.bindTexture(U,$||It[U]),ct.type=U,ct.texture=$)}function k(){let U=tt[X];U!==void 0&&U.type!==void 0&&(s.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Wn(){try{s.compressedTexImage2D(...arguments)}catch(U){Dt("WebGLState:",U)}}function Se(){try{s.compressedTexImage3D(...arguments)}catch(U){Dt("WebGLState:",U)}}function Me(){try{s.texSubImage2D(...arguments)}catch(U){Dt("WebGLState:",U)}}function ft(){try{s.texSubImage3D(...arguments)}catch(U){Dt("WebGLState:",U)}}function Ve(){try{s.compressedTexSubImage2D(...arguments)}catch(U){Dt("WebGLState:",U)}}function Nt(){try{s.compressedTexSubImage3D(...arguments)}catch(U){Dt("WebGLState:",U)}}function Ot(){try{s.texStorage2D(...arguments)}catch(U){Dt("WebGLState:",U)}}function L(){try{s.texStorage3D(...arguments)}catch(U){Dt("WebGLState:",U)}}function T(){try{s.texImage2D(...arguments)}catch(U){Dt("WebGLState:",U)}}function G(){try{s.texImage3D(...arguments)}catch(U){Dt("WebGLState:",U)}}function et(U){return h[U]!==void 0?h[U]:s.getParameter(U)}function j(U,$){h[U]!==$&&(s.pixelStorei(U,$),h[U]=$)}function rt(U){Y.equals(U)===!1&&(s.scissor(U.x,U.y,U.z,U.w),Y.copy(U))}function ut(U){st.equals(U)===!1&&(s.viewport(U.x,U.y,U.z,U.w),st.copy(U))}function Z(U,$){let K=l.get($);K===void 0&&(K=new WeakMap,l.set($,K));let ct=K.get(U);ct===void 0&&(ct=s.getUniformBlockIndex($,U.name),s.uniformBlockBinding($,ct,ct),K.set(U,ct))}function J(U,$,K){let it=l.get($).get(U);c[it]!==K&&(s.bindBufferBase(s.UNIFORM_BUFFER,it,K),c[it]=K)}function at(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),u={},h={},X=null,tt={},d={},c={},f=new WeakMap,p=[],x=null,m=!1,g=null,y=null,M=null,v=null,b=null,w=null,_=null,S=new Et(0,0,0),C=0,A=!1,R=null,P=null,D=null,I=null,O=null,Y.set(0,0,s.canvas.width,s.canvas.height),st.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:dt,disable:Ft,bindFramebuffer:Ie,drawBuffers:Lt,useProgram:Qt,setBlending:Je,setMaterial:ze,setFlipSided:Mn,setCullFace:Ae,setLineWidth:ci,setPolygonOffset:Xe,setScissorTest:Vn,activeTexture:Hn,bindTexture:Gn,unbindTexture:k,compressedTexImage2D:Wn,compressedTexImage3D:Se,texImage2D:T,texImage3D:G,pixelStorei:j,getParameter:et,updateUBOMapping:Z,uniformBlockBinding:J,texStorage2D:Ot,texStorage3D:L,texSubImage2D:Me,texSubImage3D:ft,compressedTexSubImage2D:Ve,compressedTexSubImage3D:Nt,scissor:rt,viewport:ut,reset:at}}function dM(s,t,e,n,i,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ct,u=new WeakMap,h=new Set,d,f=new WeakMap,p=new Set,x=new FinalizationRegistry(L=>p.delete(L)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,T){return m?new OffscreenCanvas(L,T):wr("canvas")}function y(L,T,G){let et=1,j=Ot(L);if((j.width>G||j.height>G)&&(et=G/Math.max(j.width,j.height)),et<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let rt=Math.floor(et*j.width),ut=Math.floor(et*j.height);d===void 0&&(d=g(rt,ut));let Z=T?g(rt,ut):d;return Z.width=rt,Z.height=ut,Z.getContext("2d").drawImage(L,0,0,rt,ut),At("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+rt+"x"+ut+")."),Z}else return"data"in L&&At("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),L;return L}function M(L){return L.generateMipmaps}function v(L){s.generateMipmap(L)}function b(L){return L.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?s.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function w(L,T,G,et,j,rt=!1){if(L!==null){if(s[L]!==void 0)return s[L];At("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let ut;et&&(ut=t.get("EXT_texture_norm16"),ut||At("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=T;if(T===s.RED&&(G===s.FLOAT&&(Z=s.R32F),G===s.HALF_FLOAT&&(Z=s.R16F),G===s.UNSIGNED_BYTE&&(Z=s.R8),G===s.UNSIGNED_SHORT&&ut&&(Z=ut.R16_EXT),G===s.SHORT&&ut&&(Z=ut.R16_SNORM_EXT)),T===s.RED_INTEGER&&(G===s.UNSIGNED_BYTE&&(Z=s.R8UI),G===s.UNSIGNED_SHORT&&(Z=s.R16UI),G===s.UNSIGNED_INT&&(Z=s.R32UI),G===s.BYTE&&(Z=s.R8I),G===s.SHORT&&(Z=s.R16I),G===s.INT&&(Z=s.R32I)),T===s.RG&&(G===s.FLOAT&&(Z=s.RG32F),G===s.HALF_FLOAT&&(Z=s.RG16F),G===s.UNSIGNED_BYTE&&(Z=s.RG8),G===s.UNSIGNED_SHORT&&ut&&(Z=ut.RG16_EXT),G===s.SHORT&&ut&&(Z=ut.RG16_SNORM_EXT)),T===s.RG_INTEGER&&(G===s.UNSIGNED_BYTE&&(Z=s.RG8UI),G===s.UNSIGNED_SHORT&&(Z=s.RG16UI),G===s.UNSIGNED_INT&&(Z=s.RG32UI),G===s.BYTE&&(Z=s.RG8I),G===s.SHORT&&(Z=s.RG16I),G===s.INT&&(Z=s.RG32I)),T===s.RGB_INTEGER&&(G===s.UNSIGNED_BYTE&&(Z=s.RGB8UI),G===s.UNSIGNED_SHORT&&(Z=s.RGB16UI),G===s.UNSIGNED_INT&&(Z=s.RGB32UI),G===s.BYTE&&(Z=s.RGB8I),G===s.SHORT&&(Z=s.RGB16I),G===s.INT&&(Z=s.RGB32I)),T===s.RGBA_INTEGER&&(G===s.UNSIGNED_BYTE&&(Z=s.RGBA8UI),G===s.UNSIGNED_SHORT&&(Z=s.RGBA16UI),G===s.UNSIGNED_INT&&(Z=s.RGBA32UI),G===s.BYTE&&(Z=s.RGBA8I),G===s.SHORT&&(Z=s.RGBA16I),G===s.INT&&(Z=s.RGBA32I)),T===s.RGB&&(G===s.UNSIGNED_SHORT&&ut&&(Z=ut.RGB16_EXT),G===s.SHORT&&ut&&(Z=ut.RGB16_SNORM_EXT),G===s.UNSIGNED_INT_5_9_9_9_REV&&(Z=s.RGB9_E5),G===s.UNSIGNED_INT_10F_11F_11F_REV&&(Z=s.R11F_G11F_B10F)),T===s.RGBA){let J=rt?Ro:Ht.getTransfer(j);G===s.FLOAT&&(Z=s.RGBA32F),G===s.HALF_FLOAT&&(Z=s.RGBA16F),G===s.UNSIGNED_BYTE&&(Z=J===ae?s.SRGB8_ALPHA8:s.RGBA8),G===s.UNSIGNED_SHORT&&ut&&(Z=ut.RGBA16_EXT),G===s.SHORT&&ut&&(Z=ut.RGBA16_SNORM_EXT),G===s.UNSIGNED_SHORT_4_4_4_4&&(Z=s.RGBA4),G===s.UNSIGNED_SHORT_5_5_5_1&&(Z=s.RGB5_A1)}return(Z===s.R16F||Z===s.R32F||Z===s.RG16F||Z===s.RG32F||Z===s.RGBA16F||Z===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function _(L,T){let G;return L?T===null||T===Fn||T===Vs?G=s.DEPTH24_STENCIL8:T===ln?G=s.DEPTH32F_STENCIL8:T===kr&&(G=s.DEPTH24_STENCIL8,At("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Fn||T===Vs?G=s.DEPTH_COMPONENT24:T===ln?G=s.DEPTH_COMPONENT32F:T===kr&&(G=s.DEPTH_COMPONENT16),G}function S(L,T){return M(L)===!0||L.isFramebufferTexture&&L.minFilter!==be&&L.minFilter!==ye?Math.log2(Math.max(T.width,T.height))+1:L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?T.mipmaps.length:1}function C(L){let T=new WeakRef(L);n.get(L).__ref=T,p.add(T),x.register(L,T,T)}function A(L){let T=n.get(L).__ref;T!==void 0&&(p.delete(T),x.unregister(T))}function R(L){D(L.target)}function P(L){I(L.target)}function D(L){L.removeEventListener("dispose",R),A(L),B(L),L.isVideoTexture&&u.delete(L),L.isHTMLTexture&&h.delete(L)}function I(L){L.removeEventListener("dispose",P),A(L),Q(L)}function O(){for(let L of p){let T=L.deref();T!==void 0&&(T.isRenderTarget===!0?I(T):D(T))}p.clear(),h.clear()}function B(L){let T=n.get(L);if(T.__webglInit===void 0)return;let G=L.source,et=f.get(G);if(et){let j=et[T.__cacheKey];j.usedTimes--,j.usedTimes===0&&z(L),Object.keys(et).length===0&&f.delete(G)}n.remove(L)}function z(L){let T=n.get(L);s.deleteTexture(T.__webglTexture);let G=L.source,et=f.get(G);delete et[T.__cacheKey],o.memory.textures--}function Q(L){let T=n.get(L);T.__depthDisposeCallback&&T.__depthDisposeCallback();let G=L.depthTexture;if(G&&G.renderTarget===L&&D(G),L.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(T.__webglFramebuffer[j]))for(let rt=0;rt<T.__webglFramebuffer[j].length;rt++)s.deleteFramebuffer(T.__webglFramebuffer[j][rt]);else s.deleteFramebuffer(T.__webglFramebuffer[j]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[j])}else{if(Array.isArray(T.__webglFramebuffer))for(let j=0;j<T.__webglFramebuffer.length;j++)s.deleteFramebuffer(T.__webglFramebuffer[j]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let j=0;j<T.__webglColorRenderbuffer.length;j++)T.__webglColorRenderbuffer[j]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[j]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let et=L.textures;for(let j=0,rt=et.length;j<rt;j++){let ut=n.get(et[j]);ut.__webglTexture&&(s.deleteTexture(ut.__webglTexture),o.memory.textures--),n.remove(et[j])}n.remove(L)}let H=0;function X(){H=0}function tt(){return H}function pt(L){H=L}function wt(){let L=H;return L>=i.maxTextures&&At("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+i.maxTextures),H+=1,L}function Y(L){let T=[];return T.push(L.wrapS),T.push(L.wrapT),T.push(L.wrapR||0),T.push(L.magFilter),T.push(L.minFilter),T.push(L.anisotropy),T.push(L.internalFormat),T.push(L.format),T.push(L.type),T.push(L.generateMipmaps),T.push(L.mipmapsAutoUpdate),T.push(L.premultiplyAlpha),T.push(L.flipY),T.push(L.unpackAlignment),T.push(L.colorSpace),T.join()}function st(L,T){let G=n.get(L);if(L.isVideoTexture&&Ve(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&G.__version!==L.version){let et=L.image;if(et===null)At("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)At("WebGLRenderer: Texture marked for update but image is incomplete");else{ze(G,L,T);return}}else L.isExternalTexture&&(G.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,G.__webglTexture,s.TEXTURE0+T)}function vt(L,T){let G=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&G.__version!==L.version){ze(G,L,T);return}else L.isExternalTexture&&(G.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,G.__webglTexture,s.TEXTURE0+T)}function It(L,T){let G=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&G.__version!==L.version){ze(G,L,T);return}e.bindTexture(s.TEXTURE_3D,G.__webglTexture,s.TEXTURE0+T)}function dt(L,T){let G=n.get(L);if(L.version>0&&G.__version!==L.version){Mn(G,L,T);return}e.bindTexture(s.TEXTURE_CUBE_MAP,G.__webglTexture,s.TEXTURE0+T)}let Ft={[$i]:s.REPEAT,[bn]:s.CLAMP_TO_EDGE,[Mr]:s.MIRRORED_REPEAT},Ie={[be]:s.NEAREST,[Lc]:s.NEAREST_MIPMAP_NEAREST,[zs]:s.NEAREST_MIPMAP_LINEAR,[ye]:s.LINEAR,[Br]:s.LINEAR_MIPMAP_NEAREST,[Un]:s.LINEAR_MIPMAP_LINEAR},Lt={[Wp]:s.NEVER,[wh]:s.ALWAYS,[Xp]:s.LESS,[Mh]:s.LEQUAL,[qp]:s.EQUAL,[bh]:s.GEQUAL,[Yp]:s.GREATER,[Kp]:s.NOTEQUAL};function Qt(L,T){if(T.type===ln&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===ye||T.magFilter===Br||T.magFilter===zs||T.magFilter===Un||T.minFilter===ye||T.minFilter===Br||T.minFilter===zs||T.minFilter===Un)&&At("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(L,s.TEXTURE_WRAP_S,Ft[T.wrapS]),s.texParameteri(L,s.TEXTURE_WRAP_T,Ft[T.wrapT]),(L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY)&&s.texParameteri(L,s.TEXTURE_WRAP_R,Ft[T.wrapR]),s.texParameteri(L,s.TEXTURE_MAG_FILTER,Ie[T.magFilter]),s.texParameteri(L,s.TEXTURE_MIN_FILTER,Ie[T.minFilter]),T.compareFunction&&(s.texParameteri(L,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(L,s.TEXTURE_COMPARE_FUNC,Lt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===be||T.minFilter!==zs&&T.minFilter!==Un||T.type===ln&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let G=t.get("EXT_texture_filter_anisotropic");s.texParameterf(L,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,i.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function fe(L,T){let G=!1;L.__webglInit===void 0&&(L.__webglInit=!0,T.addEventListener("dispose",R),C(T));let et=T.source,j=f.get(et);j===void 0&&(j={},f.set(et,j));let rt=Y(T);if(rt!==L.__cacheKey){j[rt]===void 0&&(j[rt]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,G=!0),j[rt].usedTimes++;let ut=j[L.__cacheKey];ut!==void 0&&(j[L.__cacheKey].usedTimes--,ut.usedTimes===0&&z(T)),L.__cacheKey=rt,L.__webglTexture=j[rt].texture}return G}function Yt(L,T,G){return Math.floor(Math.floor(L/G)/T)}function Je(L,T,G,et){let rt=L.updateRanges;if(rt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,T.width,T.height,G,et,T.data);else{rt.sort((U,$)=>U.start-$.start);let ut=0;for(let U=1;U<rt.length;U++){let $=rt[ut],K=rt[U],ct=$.start+$.count,it=Yt(K.start,T.width,4),ot=Yt($.start,T.width,4);K.start<=ct+1&&it===ot&&Yt(K.start+K.count-1,T.width,4)===it?$.count=Math.max($.count,K.start+K.count-$.start):(++ut,rt[ut]=K)}rt.length=ut+1;let Z=e.getParameter(s.UNPACK_ROW_LENGTH),J=e.getParameter(s.UNPACK_SKIP_PIXELS),at=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,T.width);for(let U=0,$=rt.length;U<$;U++){let K=rt[U],ct=Math.floor(K.start/4),it=Math.ceil(K.count/4),ot=ct%T.width,Rt=Math.floor(ct/T.width),Gt=it,nt=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,ot),e.pixelStorei(s.UNPACK_SKIP_ROWS,Rt),e.texSubImage2D(s.TEXTURE_2D,0,ot,Rt,Gt,nt,G,et,T.data)}L.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,Z),e.pixelStorei(s.UNPACK_SKIP_PIXELS,J),e.pixelStorei(s.UNPACK_SKIP_ROWS,at)}}function ze(L,T,G){let et=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(et=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&(et=s.TEXTURE_3D);let j=fe(L,T),rt=T.source;e.bindTexture(et,L.__webglTexture,s.TEXTURE0+G);let ut=n.get(rt);if(rt.version!==ut.__version||j===!0){if(e.activeTexture(s.TEXTURE0+G),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let nt=Ht.getPrimaries(Ht.workingColorSpace),Pt=T.colorSpace===ri?null:Ht.getPrimaries(T.colorSpace),Vt=T.colorSpace===ri||nt===Pt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Vt)}e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment);let J=y(T.image,!1,i.maxTextureSize);J=Nt(T,J);let at=r.convert(T.format,T.colorSpace),U=r.convert(T.type),$=w(T.internalFormat,at,U,T.normalized,T.colorSpace,T.isVideoTexture);Qt(et,T);let K,ct=T.mipmaps,it=T.isVideoTexture!==!0,ot=ut.__version===void 0||j===!0,Rt=rt.dataReady,Gt=S(T,J);if(T.isDepthTexture)$=_(T.format===zi,T.type),ot&&(it?e.texStorage2D(s.TEXTURE_2D,1,$,J.width,J.height):e.texImage2D(s.TEXTURE_2D,0,$,J.width,J.height,0,at,U,null));else if(T.isDataTexture)if(ct.length>0){it&&ot&&e.texStorage2D(s.TEXTURE_2D,Gt,$,ct[0].width,ct[0].height);for(let nt=0,Pt=ct.length;nt<Pt;nt++)K=ct[nt],it?Rt&&e.texSubImage2D(s.TEXTURE_2D,nt,0,0,K.width,K.height,at,U,K.data):e.texImage2D(s.TEXTURE_2D,nt,$,K.width,K.height,0,at,U,K.data);T.generateMipmaps=!1}else it?(ot&&e.texStorage2D(s.TEXTURE_2D,Gt,$,J.width,J.height),Rt&&Je(T,J,at,U)):e.texImage2D(s.TEXTURE_2D,0,$,J.width,J.height,0,at,U,J.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){it&&ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Gt,$,ct[0].width,ct[0].height,J.depth);for(let nt=0,Pt=ct.length;nt<Pt;nt++)if(K=ct[nt],T.format!==Zn)if(at!==null)if(it){if(Rt)if(T.layerUpdates.size>0){let Vt=Dh(K.width,K.height,T.format,T.type);for(let mt of T.layerUpdates){let ue=K.data.subarray(mt*Vt/K.data.BYTES_PER_ELEMENT,(mt+1)*Vt/K.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,mt,K.width,K.height,1,at,ue)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,0,K.width,K.height,J.depth,at,K.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,nt,$,K.width,K.height,J.depth,0,K.data,0,0);else At("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else it?Rt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,0,K.width,K.height,J.depth,at,U,K.data):e.texImage3D(s.TEXTURE_2D_ARRAY,nt,$,K.width,K.height,J.depth,0,at,U,K.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{it&&ot&&e.texStorage2D(s.TEXTURE_2D,Gt,$,ct[0].width,ct[0].height);for(let nt=0,Pt=ct.length;nt<Pt;nt++)K=ct[nt],T.format!==Zn?at!==null?it?Rt&&e.compressedTexSubImage2D(s.TEXTURE_2D,nt,0,0,K.width,K.height,at,K.data):e.compressedTexImage2D(s.TEXTURE_2D,nt,$,K.width,K.height,0,K.data):At("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?Rt&&e.texSubImage2D(s.TEXTURE_2D,nt,0,0,K.width,K.height,at,U,K.data):e.texImage2D(s.TEXTURE_2D,nt,$,K.width,K.height,0,at,U,K.data)}else if(T.isDataArrayTexture)if(it){if(ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Gt,$,J.width,J.height,J.depth),Rt)if(T.layerUpdates.size>0){let nt=Dh(J.width,J.height,T.format,T.type);for(let Pt of T.layerUpdates){let Vt=J.data.subarray(Pt*nt/J.data.BYTES_PER_ELEMENT,(Pt+1)*nt/J.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Pt,J.width,J.height,1,at,U,Vt)}T.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,J.width,J.height,J.depth,at,U,J.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,$,J.width,J.height,J.depth,0,at,U,J.data);else if(T.isData3DTexture)it?(ot&&e.texStorage3D(s.TEXTURE_3D,Gt,$,J.width,J.height,J.depth),Rt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,J.width,J.height,J.depth,at,U,J.data)):e.texImage3D(s.TEXTURE_3D,0,$,J.width,J.height,J.depth,0,at,U,J.data);else if(T.isFramebufferTexture){if(ot)if(it)e.texStorage2D(s.TEXTURE_2D,Gt,$,J.width,J.height);else{let nt=J.width,Pt=J.height;for(let Vt=0;Vt<Gt;Vt++)e.texImage2D(s.TEXTURE_2D,Vt,$,nt,Pt,0,at,U,null),nt>>=1,Pt>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in s){let nt=s.canvas;if(nt.hasAttribute("layoutsubtree")||nt.setAttribute("layoutsubtree","true"),J.parentNode!==nt){nt.appendChild(J),h.add(T),nt.onpaint=Pt=>{let Vt=Pt.changedElements;for(let mt of h)Vt.includes(mt.image)&&(mt.needsUpdate=!0)},nt.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,J);else{let Vt=s.RGBA,mt=s.RGBA,ue=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Vt,mt,ue,J)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ct.length>0){if(it&&ot){let nt=Ot(ct[0]);e.texStorage2D(s.TEXTURE_2D,Gt,$,nt.width,nt.height)}for(let nt=0,Pt=ct.length;nt<Pt;nt++)K=ct[nt],it?Rt&&e.texSubImage2D(s.TEXTURE_2D,nt,0,0,at,U,K):e.texImage2D(s.TEXTURE_2D,nt,$,at,U,K);T.generateMipmaps=!1}else if(it){if(ot){let nt=Ot(J);e.texStorage2D(s.TEXTURE_2D,Gt,$,nt.width,nt.height)}Rt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,at,U,J)}else e.texImage2D(s.TEXTURE_2D,0,$,at,U,J);M(T)&&T.mipmapsAutoUpdate===!0&&v(et),ut.__version=rt.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function Mn(L,T,G){if(T.image.length!==6)return;let et=fe(L,T),j=T.source;e.bindTexture(s.TEXTURE_CUBE_MAP,L.__webglTexture,s.TEXTURE0+G);let rt=n.get(j);if(j.version!==rt.__version||et===!0){e.activeTexture(s.TEXTURE0+G);let ut=Ht.getPrimaries(Ht.workingColorSpace),Z=T.colorSpace===ri?null:Ht.getPrimaries(T.colorSpace),J=T.colorSpace===ri||ut===Z?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,J);let at=T.isCompressedTexture||T.image[0].isCompressedTexture,U=T.image[0]&&T.image[0].isDataTexture,$=[];for(let mt=0;mt<6;mt++)!at&&!U?$[mt]=y(T.image[mt],!0,i.maxCubemapSize):$[mt]=U?T.image[mt].image:T.image[mt],$[mt]=Nt(T,$[mt]);let K=$[0],ct=r.convert(T.format,T.colorSpace),it=r.convert(T.type),ot=w(T.internalFormat,ct,it,T.normalized,T.colorSpace),Rt=T.isVideoTexture!==!0,Gt=rt.__version===void 0||et===!0,nt=j.dataReady,Pt=S(T,K);Qt(s.TEXTURE_CUBE_MAP,T);let Vt;if(T.isDepthTexture){if(ot=_(T.format===zi,T.type),Gt)if(Rt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,ot,K.width,K.height);else for(let mt=0;mt<6;mt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,ot,K.width,K.height,0,ct,it,null)}else if(at){Rt&&Gt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Pt,ot,K.width,K.height);for(let mt=0;mt<6;mt++){Vt=$[mt].mipmaps;for(let ue=0;ue<Vt.length;ue++){let qe=Vt[ue];T.format!==Zn?ct!==null?Rt?nt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue,0,0,qe.width,qe.height,ct,qe.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue,ot,qe.width,qe.height,0,qe.data):At("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Rt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue,0,0,qe.width,qe.height,ct,it,qe.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue,ot,qe.width,qe.height,0,ct,it,qe.data)}}}else{if(Vt=T.mipmaps,Rt&&Gt){Vt.length>0&&Pt++;let mt=Ot($[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Pt,ot,mt.width,mt.height)}for(let mt=0;mt<6;mt++)if(U){Rt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,0,0,$[mt].width,$[mt].height,ct,it,$[mt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,ot,$[mt].width,$[mt].height,0,ct,it,$[mt].data);for(let ue=0;ue<Vt.length;ue++){let Gi=Vt[ue].image[mt].image;Rt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue+1,0,0,Gi.width,Gi.height,ct,it,Gi.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue+1,ot,Gi.width,Gi.height,0,ct,it,Gi.data)}}else{Rt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,0,0,ct,it,$[mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,ot,ct,it,$[mt]);for(let ue=0;ue<Vt.length;ue++){let qe=Vt[ue];Rt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue+1,0,0,ct,it,qe.image[mt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,ue+1,ot,ct,it,qe.image[mt])}}}M(T)&&T.mipmapsAutoUpdate===!0&&v(s.TEXTURE_CUBE_MAP),rt.__version=j.version,T.onUpdate&&T.onUpdate(T)}L.__version=T.version}function Ae(L,T,G,et,j,rt){let ut=r.convert(G.format,G.colorSpace),Z=r.convert(G.type),J=w(G.internalFormat,ut,Z,G.normalized,G.colorSpace),at=n.get(T),U=n.get(G);if(U.__renderTarget=T,!at.__hasExternalTextures){let $=Math.max(1,T.width>>rt),K=Math.max(1,T.height>>rt);j===s.TEXTURE_3D||j===s.TEXTURE_2D_ARRAY?e.texImage3D(j,rt,J,$,K,T.depth,0,ut,Z,null):e.texImage2D(j,rt,J,$,K,0,ut,Z,null)}e.bindFramebuffer(s.FRAMEBUFFER,L),ft(T)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,et,j,U.__webglTexture,0,Me(T)):(j===s.TEXTURE_2D||j>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,et,j,U.__webglTexture,rt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function ci(L,T,G){if(s.bindRenderbuffer(s.RENDERBUFFER,L),T.depthBuffer){let et=T.depthTexture,j=et&&et.isDepthTexture?et.type:null,rt=_(T.stencilBuffer,j),ut=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ft(T)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Me(T),rt,T.width,T.height):G?s.renderbufferStorageMultisample(s.RENDERBUFFER,Me(T),rt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,rt,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ut,s.RENDERBUFFER,L)}else{let et=T.textures;for(let j=0;j<et.length;j++){let rt=et[j],ut=r.convert(rt.format,rt.colorSpace),Z=r.convert(rt.type),J=w(rt.internalFormat,ut,Z,rt.normalized,rt.colorSpace);ft(T)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Me(T),J,T.width,T.height):G?s.renderbufferStorageMultisample(s.RENDERBUFFER,Me(T),J,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,J,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Xe(L,T,G){let et=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,L),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let j=n.get(T.depthTexture);j.__renderTarget=T;let rt=et?T.depthTexture.image[0]:T.depthTexture.image;(!j.__webglTexture||rt.width!==T.width||rt.height!==T.height)&&(rt.width=T.width,rt.height=T.height,T.depthTexture.needsUpdate=!0),et?dt(T.depthTexture,0):st(T.depthTexture,0);let ut=j.__webglTexture,Z=Me(T),J=et?s.TEXTURE_CUBE_MAP_POSITIVE_X+G:s.TEXTURE_2D,at=T.depthTexture.format===zi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(T.depthTexture.format===Di)ft(T)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,at,J,ut,0,Z):s.framebufferTexture2D(s.FRAMEBUFFER,at,J,ut,0);else if(T.depthTexture.format===zi)ft(T)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,at,J,ut,0,Z):s.framebufferTexture2D(s.FRAMEBUFFER,at,J,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Vn(L){let T=n.get(L),G=L.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==L.depthTexture){let et=L.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),et){let j=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,et.removeEventListener("dispose",j)};et.addEventListener("dispose",j),T.__depthDisposeCallback=j}T.__boundDepthTexture=et}if(L.depthTexture&&!T.__autoAllocateDepthBuffer)if(G)for(let et=0;et<6;et++)Xe(T.__webglFramebuffer[et],L,et);else L.texture.mipmaps.length>0?Xe(T.__webglFramebuffer[0],L,0):Xe(T.__webglFramebuffer,L,0);else if(G){T.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[et]),T.__webglDepthbuffer[et]===void 0)T.__webglDepthbuffer[et]=s.createRenderbuffer(),ci(T.__webglDepthbuffer[et],L,!1);else{let j=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,rt=T.__webglDepthbuffer[et];s.bindRenderbuffer(s.RENDERBUFFER,rt),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,rt)}}else if(L.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),ci(T.__webglDepthbuffer,L,!1);else{let j=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,rt=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,rt),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,rt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Hn(L,T,G){let et=n.get(L);T!==void 0&&Ae(et.__webglFramebuffer,L,L.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),G!==void 0&&Vn(L)}function Gn(L){let T=L.texture,G=n.get(L),et=n.get(T);L.addEventListener("dispose",P),C(L);let j=L.textures,rt=L.isWebGLCubeRenderTarget===!0,ut=j.length>1;if(ut||(et.__webglTexture===void 0&&(et.__webglTexture=s.createTexture()),et.__version=T.version,o.memory.textures++),rt){G.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(T.mipmaps.length>0){G.__webglFramebuffer[Z]=[];for(let J=0;J<T.mipmaps.length;J++)G.__webglFramebuffer[Z][J]=s.createFramebuffer()}else G.__webglFramebuffer[Z]=s.createFramebuffer()}else{if(T.mipmaps.length>0){G.__webglFramebuffer=[];for(let Z=0;Z<T.mipmaps.length;Z++)G.__webglFramebuffer[Z]=s.createFramebuffer()}else G.__webglFramebuffer=s.createFramebuffer();if(ut)for(let Z=0,J=j.length;Z<J;Z++){let at=n.get(j[Z]);at.__webglTexture===void 0&&(at.__webglTexture=s.createTexture(),o.memory.textures++)}if(L.samples>0&&ft(L)===!1){G.__webglMultisampledFramebuffer=s.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Z=0;Z<j.length;Z++){let J=j[Z];G.__webglColorRenderbuffer[Z]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,G.__webglColorRenderbuffer[Z]);let at=r.convert(J.format,J.colorSpace),U=r.convert(J.type),$=w(J.internalFormat,at,U,J.normalized,J.colorSpace,L.isXRRenderTarget===!0),K=Me(L);s.renderbufferStorageMultisample(s.RENDERBUFFER,K,$,L.width,L.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Z,s.RENDERBUFFER,G.__webglColorRenderbuffer[Z])}s.bindRenderbuffer(s.RENDERBUFFER,null),L.depthBuffer&&(G.__webglDepthRenderbuffer=s.createRenderbuffer(),ci(G.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(rt){e.bindTexture(s.TEXTURE_CUBE_MAP,et.__webglTexture),Qt(s.TEXTURE_CUBE_MAP,T);for(let Z=0;Z<6;Z++)if(T.mipmaps.length>0)for(let J=0;J<T.mipmaps.length;J++)Ae(G.__webglFramebuffer[Z][J],L,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,J);else Ae(G.__webglFramebuffer[Z],L,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);M(T)?v(s.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let Z=0,J=j.length;Z<J;Z++){let at=j[Z],U=n.get(at),$=s.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&($=L.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture($,U.__webglTexture),Qt($,at),Ae(G.__webglFramebuffer,L,at,s.COLOR_ATTACHMENT0+Z,$,0),M(at)&&v($)}e.unbindTexture()}else{let Z=s.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(Z=L.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Z,et.__webglTexture),Qt(Z,T),T.mipmaps.length>0)for(let J=0;J<T.mipmaps.length;J++)Ae(G.__webglFramebuffer[J],L,T,s.COLOR_ATTACHMENT0,Z,J);else Ae(G.__webglFramebuffer,L,T,s.COLOR_ATTACHMENT0,Z,0);M(T)?v(Z):T.mipmaps.length>0&&s.texParameteri(Z,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}L.depthBuffer&&Vn(L)}function k(L){let T=L.textures;for(let G=0,et=T.length;G<et;G++){let j=T[G];if(M(j)&&j.mipmapsAutoUpdate===!0){let rt=b(L),ut=n.get(j).__webglTexture;e.bindTexture(rt,ut),v(rt),e.unbindTexture()}}}let Wn=[];function Se(L){if(L.samples>0){if(ft(L)===!1){let T=L.textures,G=L.width,et=L.height,j=s.COLOR_BUFFER_BIT,rt=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=n.get(L),Z=T.length>1;if(Z)for(let at=0;at<T.length;at++)e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+at,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+at,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),L.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let at=0;at<T.length;at++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(j|=s.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(j|=s.STENCIL_BUFFER_BIT)),Z){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ut.__webglColorRenderbuffer[at]);let U=n.get(T[at]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,U,0)}s.blitFramebuffer(0,0,G,et,0,0,G,et,j,s.NEAREST),c===!0&&(Wn.length=0,Wn.push(s.COLOR_ATTACHMENT0+at),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&Wn.push(rt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Wn))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Z)for(let at=0;at<T.length;at++){e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+at,s.RENDERBUFFER,ut.__webglColorRenderbuffer[at]);let U=n.get(T[at]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+at,s.TEXTURE_2D,U,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&c){let T=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function Me(L){return Math.min(i.maxSamples,L.samples)}function ft(L){let T=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Ve(L){let T=o.render.frame;u.get(L)!==T&&(u.set(L,T),L.update())}function Nt(L,T){let G=L.colorSpace,et=L.format,j=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||G!==He&&G!==ri&&(Ht.getTransfer(G)===ae?(et!==Zn||j!==Rn)&&At("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Dt("WebGLTextures: Unsupported texture color space:",G)),T}function Ot(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(l.width=L.naturalWidth||L.width,l.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(l.width=L.displayWidth,l.height=L.displayHeight):(l.width=L.width,l.height=L.height),l}this.allocateTextureUnit=wt,this.resetTextureUnits=X,this.getTextureUnits=tt,this.setTextureUnits=pt,this.setTexture2D=st,this.setTexture2DArray=vt,this.setTexture3D=It,this.setTextureCube=dt,this.rebindTextures=Hn,this.setupRenderTarget=Gn,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=Se,this.setupDepthRenderbuffer=Vn,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=ft,this.dispose=O}function fM(s,t){function e(n,i=ri){let r,o=Ht.getTransfer(i);if(n===Rn)return s.UNSIGNED_BYTE;if(n===Nc)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Dc)return s.UNSIGNED_SHORT_5_5_5_1;if(n===xh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===_h)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===mh)return s.BYTE;if(n===gh)return s.SHORT;if(n===kr)return s.UNSIGNED_SHORT;if(n===zr)return s.INT;if(n===Fn)return s.UNSIGNED_INT;if(n===ln)return s.FLOAT;if(n===en)return s.HALF_FLOAT;if(n===yh)return s.ALPHA;if(n===vh)return s.RGB;if(n===Zn)return s.RGBA;if(n===Di)return s.DEPTH_COMPONENT;if(n===zi)return s.DEPTH_STENCIL;if(n===Uc)return s.RED;if(n===Fc)return s.RED_INTEGER;if(n===rs)return s.RG;if(n===Oc)return s.RG_INTEGER;if(n===Vr)return s.RGBA_INTEGER;if(n===$o||n===jo||n===Qo||n===ta)if(o===ae)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===$o)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===jo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Qo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ta)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===$o)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===jo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Qo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ta)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Bc||n===kc||n===zc||n===Vc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Bc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===kc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===zc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Vc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Hc||n===Gc||n===Wc||n===Xc||n===qc||n===ea||n===Yc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Hc||n===Gc)return o===ae?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Wc)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Xc)return r.COMPRESSED_R11_EAC;if(n===qc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ea)return r.COMPRESSED_RG11_EAC;if(n===Yc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Kc||n===Zc||n===Jc||n===$c||n===jc||n===Qc||n===tl||n===el||n===nl||n===il||n===sl||n===rl||n===ol||n===al)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Kc)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Zc)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Jc)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===$c)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===jc)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Qc)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===tl)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===el)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===nl)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===il)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===sl)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===rl)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ol)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===al)return o===ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===cl||n===ll||n===ul)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===cl)return o===ae?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ll)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ul)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===hl||n===dl||n===na||n===fl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===hl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===dl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===na)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===fl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Vs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var pM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,mM=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Gh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Bo(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Pn({vertexShader:pM,fragmentShader:mM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Te(new ko(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Wh=class extends hi{constructor(t,e){super();let n=this,i=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,h=null,d=null,f=null,p=null,x=typeof XRWebGLBinding<"u",m=new Gh,g={},y=e.getContextAttributes(),M=null,v=null,b=[],w=[],_=new Ct,S=null,C=null,A=new Pe;A.viewport=new $t;let R=new Pe;R.viewport=new $t;let P=[A,R],D=new Ic,I=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let st=b[Y];return st===void 0&&(st=new Rr,b[Y]=st),st.getTargetRaySpace()},this.getControllerGrip=function(Y){let st=b[Y];return st===void 0&&(st=new Rr,b[Y]=st),st.getGripSpace()},this.getHand=function(Y){let st=b[Y];return st===void 0&&(st=new Rr,b[Y]=st),st.getHandSpace()};function B(Y){let st=w.indexOf(Y.inputSource);if(st===-1)return;let vt=b[st];vt!==void 0&&(vt.update(Y.inputSource,Y.frame,l||o),vt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function z(){i.removeEventListener("select",B),i.removeEventListener("selectstart",B),i.removeEventListener("selectend",B),i.removeEventListener("squeeze",B),i.removeEventListener("squeezestart",B),i.removeEventListener("squeezeend",B),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",Q);for(let Y=0;Y<b.length;Y++){let st=w[Y];st!==null&&(w[Y]=null,b[Y].disconnect(st))}I=null,O=null,m.reset();for(let Y in g)delete g[Y];if(t.setRenderTarget(M),f=null,d=null,h=null,i=null,v=null,wt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(_.width,_.height,!1),C!==null){let Y=C.camera;Y.fov=C.fov,Y.zoom=C.zoom,Y.updateProjectionMatrix(),C=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&At("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&At("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(i,e)),h},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(M=t.getRenderTarget(),i.addEventListener("select",B),i.addEventListener("selectstart",B),i.addEventListener("selectend",B),i.addEventListener("squeeze",B),i.addEventListener("squeezestart",B),i.addEventListener("squeezeend",B),i.addEventListener("end",z),i.addEventListener("inputsourceschange",Q),y.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let vt=null,It=null,dt=null;y.depth&&(dt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,vt=y.stencil?zi:Di,It=y.stencil?Vs:Fn);let Ft={colorFormat:e.RGBA8,depthFormat:dt,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(Ft),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),v=new xn(d.textureWidth,d.textureHeight,{format:Zn,type:Rn,depthTexture:new Ui(d.textureWidth,d.textureHeight,It,void 0,void 0,void 0,void 0,void 0,void 0,vt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let vt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,vt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),v=new xn(f.framebufferWidth,f.framebufferHeight,{format:Zn,type:Rn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await i.requestReferenceSpace(a),wt.setContext(i),wt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q(Y){for(let st=0;st<Y.removed.length;st++){let vt=Y.removed[st],It=w.indexOf(vt);It>=0&&(w[It]=null,b[It].disconnect(vt))}for(let st=0;st<Y.added.length;st++){let vt=Y.added[st],It=w.indexOf(vt);if(It===-1){for(let Ft=0;Ft<b.length;Ft++)if(Ft>=w.length){w.push(vt),It=Ft;break}else if(w[Ft]===null){w[Ft]=vt,It=Ft;break}if(It===-1)break}let dt=b[It];dt&&dt.connect(vt)}}function H(Y,st){st===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(st.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;let st=Y.near,vt=Y.far;m.texture!==null&&(m.depthNear>0&&(st=m.depthNear),m.depthFar>0&&(vt=m.depthFar)),D.near=R.near=A.near=st,D.far=R.far=A.far=vt,(I!==D.near||O!==D.far)&&(i.updateRenderState({depthNear:D.near,depthFar:D.far}),I=D.near,O=D.far),D.layers.mask=Y.layers.mask|6,A.layers.mask=D.layers.mask&-5,R.layers.mask=D.layers.mask&-3;let It=Y.parent,dt=D.cameras;H(D,It);for(let Ft=0;Ft<dt.length;Ft++)H(dt[Ft],It);D.projectionMatrix.copy(A.projectionMatrix),D.projectionMatrixInverse.copy(A.projectionMatrixInverse),C===null&&Y.isPerspectiveCamera&&(C={camera:Y,fov:Y.fov,zoom:Y.zoom}),X(Y,D,It)};function X(Y,st,vt){vt===null?Y.matrix.copy(st.matrixWorld):(Y.matrix.copy(vt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(st.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(st.projectionMatrix),Y.projectionMatrixInverse.copy(st.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=As*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(Y){c=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(D)},this.getCameraTexture=function(Y){return g[Y]};let tt=null;function pt(Y,st){if(u=st.getViewerPose(l||o),p=st,u!==null){let vt=u.views;f!==null&&(t.setRenderTargetFramebuffer(v,f.framebuffer),t.setRenderTarget(v));let It=!1;vt.length!==D.cameras.length&&(D.cameras.length=0,It=!0);for(let Lt=0;Lt<vt.length;Lt++){let Qt=vt[Lt],fe=null;if(f!==null)fe=f.getViewport(Qt);else{let Je=h.getViewSubImage(d,Qt);fe=Je.viewport,Lt===0&&(t.setRenderTargetTextures(v,Je.colorTexture,Je.depthStencilTexture),t.setRenderTarget(v))}let Yt=P[Lt];Yt===void 0&&(Yt=new Pe,Yt.layers.enable(Lt),Yt.viewport=new $t,P[Lt]=Yt),Yt.matrix.fromArray(Qt.transform.matrix),Yt.matrix.decompose(Yt.position,Yt.quaternion,Yt.scale),Yt.projectionMatrix.fromArray(Qt.projectionMatrix),Yt.projectionMatrixInverse.copy(Yt.projectionMatrix).invert(),Yt.viewport.set(fe.x,fe.y,fe.width,fe.height),Lt===0&&(D.matrix.copy(Yt.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),It===!0&&D.cameras.push(Yt)}let dt=i.enabledFeatures;if(dt&&dt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){h=n.getBinding();let Lt=h.getDepthInformation(vt[0]);Lt&&Lt.isValid&&Lt.texture&&m.init(Lt,i.renderState)}if(dt&&dt.includes("camera-access")&&x){t.state.unbindTexture(),h=n.getBinding();for(let Lt=0;Lt<vt.length;Lt++){let Qt=vt[Lt].camera;if(Qt){let fe=g[Qt];fe||(fe=new Bo,g[Qt]=fe);let Yt=h.getCameraImage(Qt);fe.sourceTexture=Yt}}}}for(let vt=0;vt<b.length;vt++){let It=w[vt],dt=b[vt];It!==null&&dt!==void 0&&dt.update(It,st,l||o)}tt&&tt(Y,st),st.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:st}),p=null}let wt=new wm;wt.setAnimationLoop(pt),this.setAnimationLoop=function(Y){tt=Y},this.dispose=function(){}}},gM=new xt,Dm=new Ut;Dm.set(-1,0,0,0,1,0,0,0,1);function xM(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Ph(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function i(m,g,y,M,v){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),h(m,g)):g.isMeshPhongMaterial?(r(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,v)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?c(m,g,y,M):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===tn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===tn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let y=t.get(g),M=y.envMap,v=y.envMapRotation;M&&(m.envMap.value=M,m.envMapRotation.value.setFromMatrix4(gM.makeRotationFromEuler(v)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Dm),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,y,M){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=M*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===tn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){let y=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function _M(s,t,e,n){let i={},r={};function o(y,M){let v=M.program;n.uniformBlockBinding(y,v,i[y.id])}function a(y,M){let v=i[y.id];v===void 0&&(p(y),v=c(y),i[y.id]=v,y.addEventListener("dispose",m));let b=M.program;n.updateUBOMapping(y,b);let w=t.render.frame;r[y.id]!==w&&(l(y),r[y.id]=w)}function c(y){let M=s.createBuffer(),v=y.__size,b=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,v,b),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function l(y){let M=i[y.id],v=y.uniforms,b=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let w=0,_=v.length;w<_;w++){let S=v[w];if(Array.isArray(S))for(let C=0,A=S.length;C<A;C++)u(S[C],w,C,b);else u(S,w,0,b)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function u(y,M,v,b){if(d(y,M,v,b)===!0){let w=y.__offset,_=y.value;if(Array.isArray(_)){let S=0;for(let C=0;C<_.length;C++){let A=_[C],R=x(A,!0);h(A,y.__data,S),S+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else h(_,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,w,y.__data)}}function h(y,M,v){typeof y=="number"||typeof y=="boolean"?M[v]=y:y.isMatrix3?(M[v]=y.elements[0],M[v+1]=y.elements[1],M[v+2]=y.elements[2],M[v+3]=0,M[v+4]=y.elements[3],M[v+5]=y.elements[4],M[v+6]=y.elements[5],M[v+7]=0,M[v+8]=y.elements[6],M[v+9]=y.elements[7],M[v+10]=y.elements[8],M[v+11]=0):ArrayBuffer.isView(y)?M.set(y.subarray(0,M.length-v),v):y.toArray(M,v)}function d(y,M,v,b){let w=y.value,_=M+"_"+v;if(Array.isArray(w)){b[_]===void 0&&(b[_]=[]);let S=b[_],C=!1;for(let A=0;A<w.length;A++)f(w[A],S,A)===!0&&(C=!0);return C}return f(w,b,_)}function f(y,M,v){if(M[v]===void 0)return typeof y=="number"||typeof y=="boolean"?M[v]=y:ArrayBuffer.isView(y)?M[v]=y.slice():M[v]=y.clone(),!0;{let b=M[v];if(typeof y=="number"||typeof y=="boolean"){if(b!==y)return M[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(b.equals(y)===!1)return b.copy(y),!0}}return!1}function p(y){let M=y.uniforms,v=0,b=16;for(let _=0,S=M.length;_<S;_++){let C=Array.isArray(M[_])?M[_]:[M[_]];for(let A=0,R=C.length;A<R;A++){let P=C[A],D=Array.isArray(P.value)?P.value:[P.value],I=Array.isArray(M[_])||Array.isArray(P.value),O=v;for(let z=0,Q=D.length;z<Q;z++){let H=D[z],X=x(H,I),tt=v%b,pt=tt%X.boundary,wt=tt+pt;v+=pt,wt!==0&&b-wt<X.storage&&(v+=b-wt),z===0&&(O=v),v+=X.storage}let B=P.type==="int"?Int32Array:P.type==="uint"?Uint32Array:Float32Array;P.__data=new B((v-O)/Float32Array.BYTES_PER_ELEMENT),P.__offset=O}}let w=v%b;return w>0&&(v+=b-w),y.__size=v,y.__cache={},this}function x(y,M){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?At("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):At("WebGLRenderer: Unsupported uniform value type.",y),M===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function m(y){let M=y.target;M.removeEventListener("dispose",m),s.deleteBuffer(i[M.id]),delete i[M.id],delete r[M.id]}function g(){for(let y in i)s.deleteBuffer(i[y]);i={},r={}}return{bind:o,update:a,dispose:g}}var yM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),xi=null;function vM(){return xi===null&&(xi=new es(yM,16,16,rs,en),xi.name="DFG_LUT",xi.minFilter=ye,xi.magFilter=ye,xi.wrapS=bn,xi.wrapT=bn,xi.generateMipmaps=!1,xi.needsUpdate=!0),xi}var yl=class{constructor(t={}){let{canvas:e=Zp(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Rn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let x=f,m=new Set([Vr,Oc,Fc]),g=new Set([Rn,Fn,kr,Vs,Nc,Dc]),y=new Uint32Array(4),M=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},b=null,w=null,_=[],S=[],C=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=mi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,R=!1,P=null,D=null,I=null,O=null;this._outputColorSpace=he;let B=0,z=0,Q=null,H=-1,X=null,tt=new $t,pt=new $t,wt=null,Y=new Et(0),st=0,vt=e.width,It=e.height,dt=1,Ft=null,Ie=null,Lt=new $t(0,0,vt,It),Qt=new $t(0,0,vt,It),fe=!1,Yt=new ns,Je=new _c,ze=!1,Mn=!1,Ae=new xt,ci=new N,Xe=new $t,Vn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Hn=!1;function Gn(){return Q===null?dt:1}let k=n;function Wn(E,F){return e.getContext(E,F)}let Se,Me,ft,Ve,Nt,Ot,L,T,G,et,j,rt,ut,Z,J,at,U,$,K,ct,it,ot,Rt;try{let E={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Pt,!1),e.addEventListener("webglcontextrestored",Vt,!1),e.addEventListener("webglcontextcreationerror",mt,!1),k===null){let F="webgl2";if(k=Wn(F,E),k===null)throw Wn(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Gt()}catch(E){throw e.removeEventListener("webglcontextlost",Pt,!1),e.removeEventListener("webglcontextrestored",Vt,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),Dt("WebGLRenderer: "+E.message),E}function Gt(){Se=new Pv(k),Se.init(),it=new fM(k,Se),Me=new vv(k,Se,t,it),ft=new hM(k,Se),Me.reversedDepthBuffer&&d&&ft.buffers.depth.setReversed(!0),D=k.createFramebuffer(),I=k.createFramebuffer(),O=k.createFramebuffer(),Ve=new Dv(k),Nt=new $S,Ot=new dM(k,Se,ft,Nt,Me,it,Ve),L=new Iv(A),T=new Fx(k),ot=new _v(k,T),G=new Lv(k,T,Ve,ot),et=new Fv(k,G,T,ot,Ve),$=new Uv(k,Me,Ot),J=new Sv(Nt),j=new JS(A,L,Se,Me,ot,J),rt=new xM(A,Nt),ut=new QS,Z=new rM(Se),U=new xv(A,L,ft,et,p,c),at=new uM(A,et,Me),Rt=new _M(k,Ve,Me,ft),K=new yv(k,Se,Ve),ct=new Nv(k,Se,Ve),Ve.programs=j.programs,A.capabilities=Me,A.extensions=Se,A.properties=Nt,A.renderLists=ut,A.shadowMap=at,A.state=ft,A.info=Ve}x!==Rn&&(C=new Bv(x,e.width,e.height,a,i,r));let nt=new Wh(A,k);this.xr=nt,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let E=Se.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=Se.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return dt},this.setPixelRatio=function(E){E!==void 0&&(dt=E,this.setSize(vt,It,!1))},this.getSize=function(E){return E.set(vt,It)},this.setSize=function(E,F,q=!0){if(nt.isPresenting){At("WebGLRenderer: Can't change size while VR device is presenting.");return}vt=E,It=F,e.width=Math.floor(E*dt),e.height=Math.floor(F*dt),q===!0&&(e.style.width=E+"px",e.style.height=F+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,F)},this.getDrawingBufferSize=function(E){return E.set(vt*dt,It*dt).floor()},this.setDrawingBufferSize=function(E,F,q){vt=E,It=F,dt=q,e.width=Math.floor(E*q),e.height=Math.floor(F*q),this.setViewport(0,0,E,F)},this.setEffects=function(E){if(x===Rn){Dt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let F=0;F<E.length;F++)if(E[F].isOutputPass===!0){At("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(tt)},this.getViewport=function(E){return E.copy(Lt)},this.setViewport=function(E,F,q,V){E.isVector4?Lt.set(E.x,E.y,E.z,E.w):Lt.set(E,F,q,V),ft.viewport(tt.copy(Lt).multiplyScalar(Gn()).round())},this.getScissor=function(E){return E.copy(Qt)},this.setScissor=function(E,F,q,V){E.isVector4?Qt.set(E.x,E.y,E.z,E.w):Qt.set(E,F,q,V),ft.scissor(pt.copy(Qt).multiplyScalar(Gn()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(E){ft.setScissorTest(fe=E)},this.setOpaqueSort=function(E){Ft=E},this.setTransparentSort=function(E){Ie=E},this.getClearColor=function(E){return E.copy(U.getClearColor())},this.setClearColor=function(){U.setClearColor(...arguments)},this.getClearAlpha=function(){return U.getClearAlpha()},this.setClearAlpha=function(){U.setClearAlpha(...arguments)},this.clear=function(E=!0,F=!0,q=!0){let V=0;if(E){let W=!1;if(Q!==null){let ht=Q.texture.format;W=m.has(ht)}if(W){let ht=Q.texture.type,St=g.has(ht),lt=U.getClearColor(),_t=U.getClearAlpha(),Tt=lt.r,kt=lt.g,Kt=lt.b;St?(y[0]=Tt,y[1]=kt,y[2]=Kt,y[3]=_t,k.clearBufferuiv(k.COLOR,0,y)):(M[0]=Tt,M[1]=kt,M[2]=Kt,M[3]=_t,k.clearBufferiv(k.COLOR,0,M))}else V|=k.COLOR_BUFFER_BIT}F&&(V|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(V|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&k.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),P=E},this.dispose=function(){e.removeEventListener("webglcontextlost",Pt,!1),e.removeEventListener("webglcontextrestored",Vt,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),U.dispose(),ut.dispose(),Z.dispose(),Ot.dispose(),Nt.dispose(),L.dispose(),et.dispose(),G.dispose(),ot.dispose(),Rt.dispose(),j.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",xf),nt.removeEventListener("sessionend",_f),gs.stop()};function Pt(E){E.preventDefault(),Co("WebGLRenderer: Context Lost."),R=!0}function Vt(){Co("WebGLRenderer: Context Restored."),R=!1;let E=Ve.autoReset,F=at.enabled,q=at.autoUpdate,V=at.needsUpdate,W=at.type;Gt(),Ve.autoReset=E,at.enabled=F,at.autoUpdate=q,at.needsUpdate=V,at.type=W}function mt(E){Dt("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function ue(E){let F=E.target;F.removeEventListener("dispose",ue),qe(F)}function qe(E){Gi(E),Nt.remove(E)}function Gi(E){let F=Nt.get(E).programs;F!==void 0&&(F.forEach(function(q){j.releaseProgram(q)}),E.isShaderMaterial&&j.releaseShaderCache(E))}this.renderBufferDirect=function(E,F,q,V,W,ht){F===null&&(F=Vn);let St=W.isMesh&&W.matrixWorld.determinantAffine()<0,lt=A0(E,F,q,V,W);ft.setMaterial(V,St);let _t=q.index,Tt=1;if(V.wireframe===!0){if(_t=G.getWireframeAttribute(q),_t===void 0)return;Tt=2}let kt=q.drawRange,Kt=q.attributes.position,Mt=kt.start*Tt,Zt=(kt.start+kt.count)*Tt;ht!==null&&(Mt=Math.max(Mt,ht.start*Tt),Zt=Math.min(Zt,(ht.start+ht.count)*Tt)),_t!==null?(Mt=Math.max(Mt,0),Zt=Math.min(Zt,_t.count)):Kt!=null&&(Mt=Math.max(Mt,0),Zt=Math.min(Zt,Kt.count));let Oe=Zt-Mt;if(Oe<0||Oe===1/0)return;ot.setup(W,V,lt,q,_t);let _e,pe=K;if(_t!==null&&(_e=T.get(_t),pe=ct,pe.setIndex(_e)),W.isMesh)V.wireframe===!0?(ft.setLineWidth(V.wireframeLinewidth*Gn()),pe.setMode(k.LINES)):pe.setMode(k.TRIANGLES);else if(W.isLine){let sn=V.linewidth;sn===void 0&&(sn=1),ft.setLineWidth(sn*Gn()),W.isLineSegments?pe.setMode(k.LINES):W.isLineLoop?pe.setMode(k.LINE_LOOP):pe.setMode(k.LINE_STRIP)}else W.isPoints?pe.setMode(k.POINTS):W.isSprite&&pe.setMode(k.TRIANGLES);if(W.isBatchedMesh)if(Se.get("WEBGL_multi_draw"))pe.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let sn=W._multiDrawStarts,bt=W._multiDrawCounts,pn=W._multiDrawCount,ee=_t?T.get(_t).bytesPerElement:1,xs=Nt.get(V).currentProgram.getUniforms();for(let rn=0;rn<pn;rn++)xs.setValue(k,"_gl_DrawID",rn),pe.render(sn[rn]/ee,bt[rn])}else if(W.isInstancedMesh)pe.renderInstances(Mt,Oe,W.count);else if(q.isInstancedBufferGeometry){let sn=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,bt=Math.min(q.instanceCount,sn);pe.renderInstances(Mt,Oe,bt)}else pe.render(Mt,Oe)};function gf(E,F,q,V){P!==null&&E.isNodeMaterial&&P.setObject(V,E),ze===!0&&J.setState(E,q,!1),E.transparent===!0&&E.side===Le&&E.forceSinglePass===!1?(E.side=tn,E.needsUpdate=!0,go(E,F,V),E.side=Dn,E.needsUpdate=!0,go(E,F,V),E.side=Le):go(E,F,V)}this.compile=function(E,F,q=null){q===null&&(q=E),P!==null&&P.renderStart(E,F,q),w=Z.get(q),w.init(F),S.push(w),q.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(w.pushLight(W),W.castShadow&&w.pushShadow(W))}),E!==q&&E.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(w.pushLight(W),W.castShadow&&w.pushShadow(W))}),w.setupLights(),P!==null&&P.updateLights(w.state.lightsArray),Mn=this.localClippingEnabled,ze=J.init(this.clippingPlanes,Mn),ze===!0&&J.setGlobalState(this.clippingPlanes,F),P!==null&&at.render(w.state.shadowsArray,q,F);let V=new Set;return E.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let ht=W.material;if(ht)if(Array.isArray(ht))for(let St=0;St<ht.length;St++){let lt=ht[St];gf(lt,q,F,W),V.add(lt)}else gf(ht,q,F,W),V.add(ht)}),w=S.pop(),P!==null&&P.renderEnd(),V},this.compileAsync=function(E,F,q=null){let V=this.compile(E,F,q);return new Promise(W=>{function ht(){if(V.forEach(function(St){let _t=Nt.get(St).currentProgram;(_t===void 0||_t.isReady())&&V.delete(St)}),V.size===0){W(E);return}setTimeout(ht,10)}Se.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let pu=null;function w0(E){pu&&pu(E)}function xf(){gs.stop()}function _f(){gs.start()}let gs=new wm;gs.setAnimationLoop(w0),typeof self<"u"&&gs.setContext(self),this.setAnimationLoop=function(E){pu=E,nt.setAnimationLoop(E),E===null?gs.stop():gs.start()},nt.addEventListener("sessionstart",xf),nt.addEventListener("sessionend",_f),this.render=function(E,F){if(F!==void 0&&F.isCamera!==!0){Dt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;P!==null&&P.renderStart(E,F);let q=nt.enabled===!0&&nt.isPresenting===!0,V=C!==null&&(Q===null||q)&&C.begin(A,Q);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(F),F=nt.getCamera()),E.isScene===!0&&E.onBeforeRender(A,E,F,Q),w=Z.get(E,S.length),w.init(F),w.state.textureUnits=Ot.getTextureUnits(),S.push(w),Ae.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?Je.setFromArrayCamera(F):Yt.setFromProjectionMatrix(Ae,qn,F.reversedDepth),Mn=this.localClippingEnabled,ze=J.init(this.clippingPlanes,Mn),b=ut.get(E,_.length),b.init(),_.push(b),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let St=A.xr.getDepthSensingMesh();St!==null&&mu(St,F,-1/0,A.sortObjects)}mu(E,F,0,A.sortObjects),b.finish(),P!==null&&P.updateLights(w.state.lightsArray),A.sortObjects===!0&&b.sort(Ft,Ie),Hn=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,Hn&&U.addToRenderList(b,E),this.info.autoReset===!0&&this.info.reset(),ze===!0&&J.beginShadows();let W=w.state.shadowsArray;if(at.render(W,E,F),ze===!0&&J.endShadows(),(V&&C.hasRenderPass())===!1){let St=b.opaque,lt=b.transmissive;if(w.setupLights(),F.isArrayCamera){let _t=F.cameras;if(lt.length>0)for(let Tt=0,kt=_t.length;Tt<kt;Tt++){let Kt=_t[Tt];vf(St,lt,E,Kt)}Hn&&U.render(E);for(let Tt=0,kt=_t.length;Tt<kt;Tt++){let Kt=_t[Tt];yf(b,E,Kt,Kt.viewport)}}else lt.length>0&&vf(St,lt,E,F),Hn&&U.render(E),yf(b,E,F)}Q!==null&&z===0&&(Ot.updateMultisampleRenderTarget(Q),Ot.updateRenderTargetMipmap(Q)),V&&C.end(A),E.isScene===!0&&E.onAfterRender(A,E,F),ot.resetDefaultState(),H=-1,X=null,S.pop(),S.length>0?(w=S[S.length-1],Ot.setTextureUnits(w.state.textureUnits),ze===!0&&J.setGlobalState(A.clippingPlanes,w.state.camera)):w=null,_.pop(),_.length>0?b=_[_.length-1]:b=null,P!==null&&P.renderEnd()};function mu(E,F,q,V){if(E.visible===!1)return;if(E.layers.test(F.layers)){if(E.isGroup)q=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(F);else if(E.isLight)w.pushLight(E),E.castShadow&&w.pushShadow(E);else if(E.isSprite){let St=F.isArrayCamera?Je:Yt;if(!E.frustumCulled||E.intersectsFrustum(St)){V&&Xe.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Ae);let lt=et.update(E),_t=E.material;_t.visible&&b.push(E,lt,_t,q,Xe.z,null,F)}}else if(E.isMesh||E.isLine||E.isPoints){let St=F.isArrayCamera?Je:Yt;if(!E.frustumCulled||E.intersectsFrustum(St)){let lt=et.update(E),_t=E.material;if(V&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Xe.copy(E.boundingSphere.center)):(lt.boundingSphere===null&&lt.computeBoundingSphere(),Xe.copy(lt.boundingSphere.center)),Xe.applyMatrix4(E.matrixWorld).applyMatrix4(Ae)),Array.isArray(_t)){let Tt=lt.groups;for(let kt=0,Kt=Tt.length;kt<Kt;kt++){let Mt=Tt[kt],Zt=_t[Mt.materialIndex];Zt&&Zt.visible&&b.push(E,lt,Zt,q,Xe.z,Mt,F)}}else _t.visible&&b.push(E,lt,_t,q,Xe.z,null,F)}}}let ht=E.children;for(let St=0,lt=ht.length;St<lt;St++)mu(ht[St],F,q,V)}function yf(E,F,q,V){let{opaque:W,transmissive:ht,transparent:St}=E;w.setupLightsView(q),ze===!0&&J.setGlobalState(A.clippingPlanes,q),V&&ft.viewport(tt.copy(V)),W.length>0&&La(W,F,q),ht.length>0&&La(ht,F,q),St.length>0&&La(St,F,q),ft.buffers.depth.setTest(!0),ft.buffers.depth.setMask(!0),ft.buffers.color.setMask(!0),ft.setPolygonOffset(!1)}function vf(E,F,q,V){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[V.id]===void 0){let Mt=Se.has("EXT_color_buffer_half_float")||Se.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[V.id]=new xn(1,1,{generateMipmaps:!0,type:Mt?en:Rn,minFilter:Un,samples:Math.max(4,Me.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ht.workingColorSpace})}let ht=w.state.transmissionRenderTarget[V.id],St=V.viewport||tt;ht.setSize(St.z*A.transmissionResolutionScale,St.w*A.transmissionResolutionScale);let lt=A.getRenderTarget(),_t=A.getActiveCubeFace(),Tt=A.getActiveMipmapLevel();A.setRenderTarget(ht),A.getClearColor(Y),st=A.getClearAlpha(),st<1&&A.setClearColor(16777215,.5),A.clear(),Hn&&U.render(q);let kt=A.toneMapping;A.toneMapping=mi;let Kt=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),w.setupLightsView(V),ze===!0&&J.setGlobalState(A.clippingPlanes,V),La(E,q,V),Ot.updateMultisampleRenderTarget(ht),Ot.updateRenderTargetMipmap(ht),Se.has("WEBGL_multisampled_render_to_texture")===!1){let Mt=!1;for(let Zt=0,Oe=F.length;Zt<Oe;Zt++){let _e=F[Zt],{object:pe,geometry:sn,material:bt,group:pn}=_e;if(bt.side===Le&&pe.layers.test(V.layers)){let ee=bt.side;bt.side=tn,bt.needsUpdate=!0,Sf(pe,q,V,sn,bt,pn),bt.side=ee,bt.needsUpdate=!0,Mt=!0}}Mt===!0&&(Ot.updateMultisampleRenderTarget(ht),Ot.updateRenderTargetMipmap(ht))}A.setRenderTarget(lt,_t,Tt),A.setClearColor(Y,st),Kt!==void 0&&(V.viewport=Kt),A.toneMapping=kt}function La(E,F,q){let V=F.isScene===!0?F.overrideMaterial:null;for(let W=0,ht=E.length;W<ht;W++){let St=E[W],{object:lt,geometry:_t,group:Tt}=St,kt=St.material;kt.allowOverride===!0&&V!==null&&(kt=V),lt.layers.test(q.layers)&&Sf(lt,F,q,_t,kt,Tt)}}function Sf(E,F,q,V,W,ht){P!==null&&W.isNodeMaterial&&P.setObject(E,W),E.onBeforeRender(A,F,q,V,W,ht),E.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),W.onBeforeRender(A,F,q,V,E,ht),W.transparent===!0&&W.side===Le&&W.forceSinglePass===!1?(W.side=tn,W.needsUpdate=!0,A.renderBufferDirect(q,F,V,W,E,ht),W.side=Dn,W.needsUpdate=!0,A.renderBufferDirect(q,F,V,W,E,ht),W.side=Le):A.renderBufferDirect(q,F,V,W,E,ht),E.onAfterRender(A,F,q,V,W,ht)}function Mf(E){let F=0;for(let q of E)q.texture!==null&&F++;return F}function go(E,F,q){F.isScene!==!0&&(F=Vn);let V=Nt.get(E),W=w.state.lights,ht=w.state.shadowsArray,St=W.state.version,lt=j.getParameters(E,W.state,ht,F,q,w.state.lightProbeGridArray),_t=j.getProgramCacheKey(lt),Tt=V.programs;V.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?F.environment:null,V.fog=F.fog;let kt=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;V.envMap=L.get(E.envMap||V.environment,kt),V.envMapRotation=V.environment!==null&&E.envMap===null?F.environmentRotation:E.envMapRotation,Tt===void 0&&(E.addEventListener("dispose",ue),Tt=new Map,V.programs=Tt,V.programVariants=new Map);let Kt=Tt.get(_t);if(Kt!==void 0){if(V.currentProgram===Kt&&V.lightsStateVersion===St)return wf(E,lt),Kt}else lt.uniforms=j.getUniforms(E),P!==null&&E.isNodeMaterial&&P.build(E,q,lt),E.onBeforeCompile(lt,A),Kt=j.acquireProgram(lt,_t),Tt.set(_t,Kt),V.uniforms=lt.uniforms;let Mt=V.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Mt.clippingPlanes=J.uniform),wf(E,lt),V.needsLights=R0(E),V.lightsStateVersion=St,V.needsLights&&(Mt.ambientLightColor.value=W.state.ambient,Mt.lightProbe.value=W.state.probe,Mt.sunLights.value=W.state.sun,Mt.sunLightShadows.value=W.state.sunShadow,Mt.directionalLights.value=W.state.directional,Mt.directionalLightShadows.value=W.state.directionalShadow,Mt.spotLights.value=W.state.spot,Mt.spotLightShadows.value=W.state.spotShadow,Mt.rectAreaLights.value=W.state.rectArea,Mt.ltc_1.value=W.state.rectAreaLTC1,Mt.ltc_2.value=W.state.rectAreaLTC2,Mt.pointLights.value=W.state.point,Mt.pointLightShadows.value=W.state.pointShadow,Mt.hemisphereLights.value=W.state.hemi,Mt.sunShadowMatrix.value=W.state.sunShadowMatrix,Mt.sunShadowCascade.value=W.state.sunShadowCascade,Mt.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Mt.spotLightMatrix.value=W.state.spotLightMatrix,Mt.spotLightMap.value=W.state.spotLightMap,Mt.pointShadowMatrix.value=W.state.pointShadowMatrix),V.numLightProbeGrids=Mf(w.state.lightProbeGridArray),V.currentProgram=Kt,V.uniformsList=null,Kt}function T0(E,F,q,V,W){let ht=Nt.get(E),St=ht.currentProgram.id+","+V+","+W,lt=ht.programVariants.get(St);return lt===void 0?(lt=go(E,F,q),ht.programVariants.set(St,lt)):(ht.currentProgram=lt,ht.uniformsList=null,ht.outputColorSpace=V,ht.toneMapping=W),lt}function bf(E){if(E.uniformsList===null){let F=E.currentProgram.getUniforms();E.uniformsList=Wr.seqWithValue(F.seq,E.uniforms)}return E.uniformsList}function wf(E,F){let q=Nt.get(E);q.outputColorSpace=F.outputColorSpace,q.batching=F.batching,q.batchingColor=F.batchingColor,q.instancing=F.instancing,q.instancingColor=F.instancingColor,q.instancingMorph=F.instancingMorph,q.skinning=F.skinning,q.morphTargets=F.morphTargets,q.morphNormals=F.morphNormals,q.morphColors=F.morphColors,q.morphTargetsCount=F.morphTargetsCount,q.numClippingPlanes=F.numClippingPlanes,q.numIntersection=F.numClipIntersection,q.vertexAlphas=F.vertexAlphas,q.vertexTangents=F.vertexTangents,q.toneMapping=F.toneMapping}function A0(E,F,q,V,W){F.isScene!==!0&&(F=Vn),Ot.resetTextureUnits();let ht=F.fog,St=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?F.environment:null,lt=Q===null?A.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:Ht.workingColorSpace,_t=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,Tt=L.get(V.envMap||St,_t),kt=V.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Kt=!!q.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Mt=!!q.morphAttributes.position,Zt=!!q.morphAttributes.normal,Oe=!!q.morphAttributes.color,_e=mi;V.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(_e=A.toneMapping);let pe=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,sn=pe!==void 0?pe.length:0,bt=Nt.get(V),pn=w.state.lights;if(ze===!0&&(Mn===!0||E!==X)){let Ee=E===X&&V.id===H;J.setState(V,E,Ee)}let ee=!1,xs=!1;V.version===bt.__version?bt.needsLights&&bt.lightsStateVersion!==pn.state.version||W.isBatchedMesh&&bt.batching===!1||!W.isBatchedMesh&&bt.batching===!0||W.isBatchedMesh&&bt.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&bt.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&bt.instancing===!1||!W.isInstancedMesh&&bt.instancing===!0||W.isSkinnedMesh&&bt.skinning===!1||!W.isSkinnedMesh&&bt.skinning===!0||W.isInstancedMesh&&bt.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&bt.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&bt.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&bt.instancingMorph===!1&&W.morphTexture!==null||bt.envMap!==Tt||V.fog===!0&&bt.fog!==ht||bt.numClippingPlanes!==void 0&&(bt.numClippingPlanes!==J.numPlanes||bt.numIntersection!==J.numIntersection)||bt.vertexAlphas!==kt||bt.vertexTangents!==Kt||bt.morphTargets!==Mt||bt.morphNormals!==Zt||bt.morphColors!==Oe||bt.morphTargetsCount!==sn||bt.numLightProbeGrids!==Mf(w.state.lightProbeGridArray)?ee=!0:(bt.outputColorSpace!==lt||bt.toneMapping!==_e)&&(xs=!0):(ee=!0,bt.__version=V.version);let rn=bt.currentProgram;(ee===!0||xs===!0)&&(rn=xs===!0?T0(V,F,W,lt,_e):go(V,F,W),P&&V.isNodeMaterial&&P.onUpdateProgram(V,rn,bt));let Na=!1,Wi=!1,_s=!1,te=rn.getUniforms(),$e=bt.uniforms;if(ft.useProgram(rn.program)&&(Na=!0,Wi=!0,_s=!0),V.id!==H&&(H=V.id,Wi=!0),Na||X!==E){ft.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),te.setValue(k,"projectionMatrix",E.projectionMatrix),te.setValue(k,"viewMatrix",E.matrixWorldInverse);let Ye=te.map.cameraPosition;Ye!==void 0&&Ye.setValue(k,ci.setFromMatrixPosition(E.matrixWorld)),Me.logarithmicDepthBuffer&&te.setValue(k,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&te.setValue(k,"isOrthographic",E.isOrthographicCamera===!0),X!==E&&(X=E,Wi=!0,_s=!0)}if(bt.needsLights&&(pn.state.sunShadowMap.length>0&&te.setValue(k,"sunShadowMap",pn.state.sunShadowMap,Ot),pn.state.directionalShadowMap.length>0&&te.setValue(k,"directionalShadowMap",pn.state.directionalShadowMap,Ot),pn.state.spotShadowMap.length>0&&te.setValue(k,"spotShadowMap",pn.state.spotShadowMap,Ot),pn.state.pointShadowMap.length>0&&te.setValue(k,"pointShadowMap",pn.state.pointShadowMap,Ot)),W.isSkinnedMesh){te.setOptional(k,W,"bindMatrix"),te.setOptional(k,W,"bindMatrixInverse");let Ee=W.skeleton;Ee&&(Ee.boneTexture===null&&Ee.computeBoneTexture(),te.setValue(k,"boneTexture",Ee.boneTexture,Ot))}W.isBatchedMesh&&(te.setOptional(k,W,"batchingTexture"),te.setValue(k,"batchingTexture",W._matricesTexture,Ot),te.setOptional(k,W,"batchingIdTexture"),te.setValue(k,"batchingIdTexture",W._indirectTexture,Ot),te.setOptional(k,W,"batchingColorTexture"),W._colorsTexture!==null&&te.setValue(k,"batchingColorTexture",W._colorsTexture,Ot));let ti=q.morphAttributes;if((ti.position!==void 0||ti.normal!==void 0||ti.color!==void 0)&&$.update(W,q,rn),(Wi||bt.receiveShadow!==W.receiveShadow)&&(bt.receiveShadow=W.receiveShadow,te.setValue(k,"receiveShadow",W.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&F.environment!==null&&($e.envMapIntensity.value=F.environmentIntensity),$e.dfgLUT!==void 0&&($e.dfgLUT.value=vM()),Wi){if(te.setValue(k,"toneMappingExposure",A.toneMappingExposure),bt.needsLights&&E0($e,_s),ht&&V.fog===!0&&rt.refreshFogUniforms($e,ht),rt.refreshMaterialUniforms($e,V,dt,It,w.state.transmissionRenderTarget[E.id]),bt.needsLights&&bt.numLightProbeGrids>0){let Ee=v,Ye=0;for(let Ti of w.state.lightProbeGridArray)Ti.texture!==null&&(Ee.textures[Ye]=Ti.texture,Ee.min[Ye]=Ti.boundingBox.min,Ee.max[Ye]=Ti.boundingBox.max,Ee.resolution[Ye]=Ti.resolution,Ye++);for(let Ti in Ee)Ee[Ti].length=Ye;$e.probesSH.value=Ee.textures,$e.probesMin.value=Ee.min,$e.probesMax.value=Ee.max,$e.probesResolution.value=Ee.resolution}Wr.upload(k,bf(bt),$e,Ot)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(Wr.upload(k,bf(bt),$e,Ot),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&te.setValue(k,"center",W.center),te.setValue(k,"modelViewMatrix",W.modelViewMatrix),te.setValue(k,"normalMatrix",W.normalMatrix),te.setValue(k,"modelMatrix",W.matrixWorld),V.uniformsGroups!==void 0){let Ee=V.uniformsGroups;for(let Ye=0,Ti=Ee.length;Ye<Ti;Ye++){let Af=Ee[Ye];Rt.update(Af,rn),Rt.bind(Af,rn)}}return rn}function E0(E,F){E.ambientLightColor.needsUpdate=F,E.lightProbe.needsUpdate=F,E.sunLights.needsUpdate=F,E.sunLightShadows.needsUpdate=F,E.directionalLights.needsUpdate=F,E.directionalLightShadows.needsUpdate=F,E.pointLights.needsUpdate=F,E.pointLightShadows.needsUpdate=F,E.spotLights.needsUpdate=F,E.spotLightShadows.needsUpdate=F,E.rectAreaLights.needsUpdate=F,E.hemisphereLights.needsUpdate=F}function R0(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(E,F,q){let V=Nt.get(E);V.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Nt.get(E.texture).__webglTexture=F,Nt.get(E.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:q,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,F){let q=Nt.get(E);q.__webglFramebuffer=F,q.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(E,F=0,q=0){Q=E,B=F,z=q;let V=null,W=!1,ht=!1;if(E){let lt=Nt.get(E);if(lt.__useDefaultFramebuffer!==void 0){ft.bindFramebuffer(k.FRAMEBUFFER,lt.__webglFramebuffer),tt.copy(E.viewport),pt.copy(E.scissor),wt=E.scissorTest,ft.viewport(tt),ft.scissor(pt),ft.setScissorTest(wt),H=-1;return}else if(lt.__webglFramebuffer===void 0)Ot.setupRenderTarget(E);else if(lt.__hasExternalTextures)Ot.rebindTextures(E,Nt.get(E.texture).__webglTexture,Nt.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let kt=E.depthTexture;if(lt.__boundDepthTexture!==kt){if(kt!==null&&Nt.has(kt)&&(E.width!==kt.image.width||E.height!==kt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ot.setupDepthRenderbuffer(E)}}let _t=E.texture;(_t.isData3DTexture||_t.isDataArrayTexture||_t.isCompressedArrayTexture)&&(ht=!0);let Tt=Nt.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Tt[F])?V=Tt[F][q]:V=Tt[F],W=!0):E.samples>0&&Ot.useMultisampledRTT(E)===!1?V=Nt.get(E).__webglMultisampledFramebuffer:Array.isArray(Tt)?V=Tt[q]:V=Tt,tt.copy(E.viewport),pt.copy(E.scissor),wt=E.scissorTest}else tt.copy(Lt).multiplyScalar(dt).floor(),pt.copy(Qt).multiplyScalar(dt).floor(),wt=fe;if(q!==0&&(V=D),ft.bindFramebuffer(k.FRAMEBUFFER,V)&&ft.drawBuffers(E,V),ft.viewport(tt),ft.scissor(pt),ft.setScissorTest(wt),W){let lt=Nt.get(E.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+F,lt.__webglTexture,q)}else if(ht){let lt=F;for(let _t=0;_t<E.textures.length;_t++){let Tt=Nt.get(E.textures[_t]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+_t,Tt.__webglTexture,q,lt)}}else if(E!==null&&q!==0){let lt=Nt.get(E.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,lt.__webglTexture,q)}H=-1};function Tf(E){let F=Nt.get(E);return(F.__readFormat!==E.format||F.__readType!==E.type)&&(F.__readFormat=E.format,F.__readType=E.type,F.__formatReadable=Me.textureFormatReadable(E.format),F.__typeReadable=Me.textureTypeReadable(E.type)),F}this.readRenderTargetPixels=function(E,F,q,V,W,ht,St,lt=0){if(!(E&&E.isWebGLRenderTarget)){Dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _t=Nt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&St!==void 0&&(_t=_t[St],Array.isArray(_t)&&(_t=_t[0])),_t){ft.bindFramebuffer(k.FRAMEBUFFER,_t);try{let Tt=E.textures[lt],kt=Tt.format,Kt=Tt.type;E.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+lt);let Mt=Tf(Tt);if(Mt.__formatReadable===!1){Dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Mt.__typeReadable===!1){Dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=E.width-V&&q>=0&&q<=E.height-W&&k.readPixels(F,q,V,W,it.convert(kt),it.convert(Kt),ht)}finally{let Tt=Q!==null?Nt.get(Q).__webglFramebuffer:null;ft.bindFramebuffer(k.FRAMEBUFFER,Tt)}}},this.readRenderTargetPixelsAsync=async function(E,F,q,V,W,ht,St,lt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _t=Nt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&St!==void 0&&(_t=_t[St],Array.isArray(_t)&&(_t=_t[0])),_t)if(F>=0&&F<=E.width-V&&q>=0&&q<=E.height-W){ft.bindFramebuffer(k.FRAMEBUFFER,_t);let Tt=E.textures[lt],kt=Tt.format,Kt=Tt.type;E.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+lt);let Mt=Tf(Tt);if(Mt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Mt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Zt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,Zt),k.bufferData(k.PIXEL_PACK_BUFFER,ht.byteLength,k.STREAM_READ),k.readPixels(F,q,V,W,it.convert(kt),it.convert(Kt),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null);let Oe=Q!==null?Nt.get(Q).__webglFramebuffer:null;ft.bindFramebuffer(k.FRAMEBUFFER,Oe);let _e=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await $p(k,_e,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,Zt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,ht),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(Zt),k.deleteSync(_e),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,F=null,q=0){let V=Math.pow(2,-q),W=Math.floor(E.image.width*V),ht=Math.floor(E.image.height*V),St=F!==null?F.x:0,lt=F!==null?F.y:0;Ot.setTexture2D(E,0),k.copyTexSubImage2D(k.TEXTURE_2D,q,0,0,St,lt,W,ht),ft.unbindTexture()},this.copyTextureToTexture=function(E,F,q=null,V=null,W=0,ht=0){let St,lt,_t,Tt,kt,Kt,Mt,Zt,Oe,_e=E.isCompressedTexture?E.mipmaps[ht]:E.image;if(q!==null)St=q.max.x-q.min.x,lt=q.max.y-q.min.y,_t=q.isBox3?q.max.z-q.min.z:1,Tt=q.min.x,kt=q.min.y,Kt=q.isBox3?q.min.z:0;else{let te=Math.pow(2,-W);St=Math.floor(_e.width*te),lt=Math.floor(_e.height*te),E.isDataArrayTexture?_t=_e.depth:E.isData3DTexture?_t=Math.floor(_e.depth*te):_t=1,Tt=0,kt=0,Kt=0}V!==null?(Mt=V.x,Zt=V.y,Oe=V.z):(Mt=0,Zt=0,Oe=0);let pe=it.convert(F.format),sn=it.convert(F.type),bt;F.isData3DTexture?(Ot.setTexture3D(F,0),bt=k.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Ot.setTexture2DArray(F,0),bt=k.TEXTURE_2D_ARRAY):(Ot.setTexture2D(F,0),bt=k.TEXTURE_2D),ft.activeTexture(k.TEXTURE0),ft.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,F.flipY),ft.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),ft.pixelStorei(k.UNPACK_ALIGNMENT,F.unpackAlignment);let pn=ft.getParameter(k.UNPACK_ROW_LENGTH),ee=ft.getParameter(k.UNPACK_IMAGE_HEIGHT),xs=ft.getParameter(k.UNPACK_SKIP_PIXELS),rn=ft.getParameter(k.UNPACK_SKIP_ROWS),Na=ft.getParameter(k.UNPACK_SKIP_IMAGES);ft.pixelStorei(k.UNPACK_ROW_LENGTH,_e.width),ft.pixelStorei(k.UNPACK_IMAGE_HEIGHT,_e.height),ft.pixelStorei(k.UNPACK_SKIP_PIXELS,Tt),ft.pixelStorei(k.UNPACK_SKIP_ROWS,kt),ft.pixelStorei(k.UNPACK_SKIP_IMAGES,Kt);let Wi=E.isDataArrayTexture||E.isData3DTexture,_s=F.isDataArrayTexture||F.isData3DTexture;if(E.isDepthTexture){let te=Nt.get(E),$e=Nt.get(F),ti=Nt.get(te.__renderTarget),Ee=Nt.get($e.__renderTarget);ft.bindFramebuffer(k.READ_FRAMEBUFFER,ti.__webglFramebuffer),ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let Ye=0;Ye<_t;Ye++)Wi&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Nt.get(E).__webglTexture,W,Kt+Ye),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Nt.get(F).__webglTexture,ht,Oe+Ye)),k.blitFramebuffer(Tt,kt,Tt+St,kt+lt,Mt,Zt,Mt+St,Zt+lt,k.DEPTH_BUFFER_BIT,k.NEAREST);ft.bindFramebuffer(k.READ_FRAMEBUFFER,null),ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(W!==0||E.isRenderTargetTexture||Nt.has(E)){let te=Nt.get(E),$e=Nt.get(F);ft.bindFramebuffer(k.READ_FRAMEBUFFER,I),ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,O);for(let ti=0;ti<_t;ti++)Wi?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,te.__webglTexture,W,Kt+ti):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,te.__webglTexture,W),_s?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,$e.__webglTexture,ht,Oe+ti):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,$e.__webglTexture,ht),W!==0?k.blitFramebuffer(Tt,kt,Tt+St,kt+lt,Mt,Zt,Mt+St,Zt+lt,k.COLOR_BUFFER_BIT,k.NEAREST):_s?k.copyTexSubImage3D(bt,ht,Mt,Zt,Oe+ti,Tt,kt,St,lt):k.copyTexSubImage2D(bt,ht,Mt,Zt,Tt,kt,St,lt);ft.bindFramebuffer(k.READ_FRAMEBUFFER,null),ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else _s?E.isDataTexture||E.isData3DTexture?k.texSubImage3D(bt,ht,Mt,Zt,Oe,St,lt,_t,pe,sn,_e.data):F.isCompressedArrayTexture?k.compressedTexSubImage3D(bt,ht,Mt,Zt,Oe,St,lt,_t,pe,_e.data):k.texSubImage3D(bt,ht,Mt,Zt,Oe,St,lt,_t,pe,sn,_e):E.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,ht,Mt,Zt,St,lt,pe,sn,_e.data):E.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,ht,Mt,Zt,_e.width,_e.height,pe,_e.data):k.texSubImage2D(k.TEXTURE_2D,ht,Mt,Zt,St,lt,pe,sn,_e);ft.pixelStorei(k.UNPACK_ROW_LENGTH,pn),ft.pixelStorei(k.UNPACK_IMAGE_HEIGHT,ee),ft.pixelStorei(k.UNPACK_SKIP_PIXELS,xs),ft.pixelStorei(k.UNPACK_SKIP_ROWS,rn),ft.pixelStorei(k.UNPACK_SKIP_IMAGES,Na),ht===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&k.generateMipmap(bt),ft.unbindTexture()},this.initRenderTarget=function(E){Nt.get(E).__webglFramebuffer===void 0&&Ot.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Ot.setTextureCube(E,0):E.isData3DTexture?Ot.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Ot.setTexture2DArray(E,0):Ot.setTexture2D(E,0),ft.unbindTexture()},this.resetState=function(){B=0,z=0,Q=null,ft.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return qn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Ht._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ht._getUnpackColorSpace()}};var SM=`precision highp float;
precision highp int;
precision highp usampler2DArray;
uniform usampler2DArray atlas;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
uniform vec2 viewport;
uniform vec3 gain;
uniform vec3 bias;
uniform float minPixel;
uniform float corridorMode;
uniform bool calibratedStreet;
in vec3 position;
in uint splatId;
flat out vec4 tint;
out vec2 local;

vec3 decodeSH(uint k) {
  return (vec3(uvec3(k,k>>8u,k>>16u)&255u)-128.)/127.;
}
mat3 rotation(vec4 q) {
  float w=q.x,x=q.y,y=q.z,z=q.w;
  return mat3(
      1.-2.*(y*y+z*z),2.*(x*y+w*z),2.*(x*z-w*y),
      2.*(x*y-w*z),1.-2.*(x*x+z*z),2.*(y*z+w*x),
      2.*(x*z+w*y),2.*(y*z-w*x),1.-2.*(x*x+y*y));
}
void main() {
  gl_Position=vec4(0.,0.,2.,1.);
  ivec3 coord=ivec3((splatId&511u)*3u,(splatId>>9u)&127u,splatId>>16u);
  uvec4 a=texelFetch(atlas,coord,0);
  vec3 center=uintBitsToFloat(a.xyz);
  vec3 p=(viewMatrix*vec4(center,1.)).xyz;
  float z=-p.z;
  if(z<=.12) return;
  uvec4 b=texelFetch(atlas,coord+ivec3(1,0,0),0);
  vec2 za=unpackHalf2x16(b.x);
  vec3 scale=vec3(unpackHalf2x16(a.w),za.x);
  vec4 q=normalize(vec4(unpackSnorm2x16(b.y),unpackSnorm2x16(b.z)));
  mat3 basis=mat3(viewMatrix)*rotation(q);
  vec2 f=.5*viewport*vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  // Project R diag(sigma)^2 transpose(R) with the pinhole Jacobian. The
  // original EWA energy is preserved when the 0.3 px^2 image filter is added.
  vec2 ray=clamp(p.xy/z,-.65*viewport/f,.65*viewport/f);
  vec3 X=(vec3(1.,0.,ray.x)*basis)*scale*(f.x/z);
  vec3 Y=(vec3(0.,1.,ray.y)*basis)*scale*(f.y/z);
  float xx=dot(X,X),yy=dot(Y,Y),xy=dot(X,Y);
  float det=max(0.,xx*yy-xy*xy);
  xx+=.3; yy+=.3;
  float det2=max(.00001,xx*yy-xy*xy);
  float opacity=za.y*sqrt(det/det2);
  if(opacity<1./255.)return;
  float middle=.5*(xx+yy);
  float d=length(vec2(.5*(xx-yy),xy));
  float major=middle+d,minor=max(.3,det2/major);
  if(major<minPixel*minPixel)return;
  // Below the flight envelope, an under-constrained ellipsoid can engulf
  // the lens. Fade only near-field outliers exceeding a large screen angle.
  // A registered ground capture has measured foreground detail close to the
  // lens. Use the training projection there, including near-field opacity.
  float floorMix=calibratedStreet?0.:1.-smoothstep(5.,15.,cameraPosition.y);
  float screenRatio=sqrt(major)/viewport.y;
  float outlier=smoothstep(mix(.046,.032,corridorMode),mix(.22,.135,corridorMode),screenRatio)*(1.-smoothstep(2.,mix(9.,11.5,corridorMode),z));
  opacity*=mix(1.,smoothstep(mix(.18,.26,corridorMode),mix(1.24,1.65,corridorMode),z)*(1.-outlier),floorMix);
  if(opacity<1./255.)return;
  vec2 u=(abs(xy)>1e-7)?normalize(vec2(xy,major-xx)):(xx>yy?vec2(1.,0.):vec2(0.,1.));
  vec2 v=vec2(-u.y,u.x);
  float radius=min(3.4,sqrt(max(0.,2.*log(255.*opacity))));
  local=position.xy*radius;
  vec2 px=local.x*u*sqrt(major)+local.y*v*sqrt(minor);
  vec4 clip=projectionMatrix*vec4(p,1.);
  gl_Position=clip+vec4(2.*px/viewport*clip.w,0.,0.);
  uvec4 c=texelFetch(atlas,coord+ivec3(2,0,0),0);
  vec2 bm=unpackHalf2x16(c.x);
  vec3 dc=vec3(unpackHalf2x16(b.w),bm.x);
  vec3 dir=normalize(center-cameraPosition);
  vec3 sh=mat3(decodeSH(c.y),decodeSH(c.z),decodeSH(c.w))*vec3(-dir.y,dir.z,-dir.x);
  vec3 rgb=max(dc+.4886025119029199*bm.y*sh,vec3(0.));
  tint=vec4(rgb*gain+bias,min(.999,opacity));
}`,MM=`precision highp float;
flat in vec4 tint;
in vec2 local;
out vec4 color;
void main() {
  float a=tint.a*exp(-.5*dot(local,local));
  if(a<1./255.)discard;
  color=vec4(tint.rgb,a);
}`;function bM(){let s=new xn(1,1,{type:en,depthBuffer:!1,minFilter:be,magFilter:be,generateMipmaps:!1}),t=new ce;t.setAttribute("position",new Re([-1,-1,0,3,-1,0,-1,3,0],3));let e=new Ps({glslVersion:Gr,depthTest:!1,depthWrite:!1,uniforms:{source:{value:s.texture}},toneMapped:!1,vertexShader:`precision highp float;
      in vec3 position;
      void main(){gl_Position=vec4(position,1.);}`,fragmentShader:`precision highp float;
      uniform highp sampler2D source;
      out vec4 pixel;
      void main(){pixel=vec4(texelFetch(source,ivec2(gl_FragCoord.xy),0).rgb,1.);}`}),n=new Te(t,e),i=new Kn;return n.frustumCulled=!1,i.add(n),{target:s,scene:i,dispose(){t.dispose(),e.dispose(),s.dispose()}}}function Um(s,t,e=t.width/t.height){let n=new xt().set(...t.w2c.flat());return n.premultiply(new xt().makeScale(1,-1,-1)).invert(),s.position.setFromMatrixPosition(n),s.quaternion.setFromRotationMatrix(n),s.aspect=e,s.fov=360/Math.PI*Math.atan(t.height/(2*t.fx)),s.near=.12,s.far=2400,s.updateProjectionMatrix(),s.updateMatrixWorld(!0),s}function wM(s,t,e){s.updateMatrixWorld(!0);let n=s.matrixWorld.elements,i=s.projectionMatrix.elements;return{pos:n.slice(12,15),right:n.slice(0,3),up:n.slice(4,7),forward:[-n[8],-n[9],-n[10]],tx:(1+Math.abs(i[8]))/i[0],ty:(1+Math.abs(i[9]))/i[5],focal:i[5]*t*.5,quality:e,near:.12}}var bl=class{constructor(t,e,n,i){if(e.version!==2||e.bytes!==48||e.source!=="gsplat")throw Error("\u4E0D\u652F\u6301\u7684\u9AD8\u65AF\u683C\u5F0F");let r=t.getContext(),o=Math.ceil(e.total/65536);if(r.getParameter(r.MAX_ARRAY_TEXTURE_LAYERS)<o)throw Error("\u8BBE\u5907\u7EB9\u7406\u5BB9\u91CF\u4E0D\u8DB3");this.spec=e,this.renderer=t,this.scene=new Kn,this.error=i;let a=new Uint32Array(o*65536*12),c=this.atlas=new Es(a,1536,128,o);c.type=Fn,c.format=Vr,c.internalFormat="RGBA32UI";let l=this.geo=new Yo;l.setAttribute("position",new Re([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3)),l.setIndex([0,1,2,2,1,3]);let u=this.order=new si(new Uint32Array(e.gaussians),1);u.setUsage(Ah),u.gpuType=zr,l.setAttribute("splatId",u),l.instanceCount=0;let h=this.uniforms={atlas:{value:c},viewport:{value:new Ct},minPixel:{value:0},corridorMode:{value:0},calibratedStreet:{value:!1},gain:{value:new N(1,1,1)},bias:{value:new N}},d=new Ps({uniforms:h,vertexShader:SM,fragmentShader:MM,glslVersion:Gr,transparent:!0,depthWrite:!1,depthTest:!1,toneMapped:!1}),f=this.mesh=new Te(l,d);f.frustumCulled=!1;let p=new $t;f.onBeforeRender=(x,m,g)=>{g.viewport?p.copy(g.viewport):x.getCurrentViewport(p),h.viewport.value.set(p.z,p.w)},this.scene.add(f),this.revision=0,this.stats={ready:!1,received:0,draw:0,levels:[0,0,0],complete:!1,ms:0,revision:0},this.clear=new Et,this.clearFloat=new Et,this.hdr=r.getExtension("EXT_color_buffer_float")?bM():null,this.expose(),this.worker=new Worker(new URL("sort-worker.js",import.meta.url),{type:"module"}),this.worker.onerror=x=>i(x.message||"\u9AD8\u65AF\u6392\u5E8F\u5931\u8D25"),this.worker.onmessage=({data:x})=>{if(x.type==="records"){a.set(x.data,x.offset*12);let m=x.offset+x.data.length/12;for(let g=x.offset>>>16;g<Math.ceil(m/65536);g++)c.addLayerUpdate(g);c.needsUpdate=!0,this.stats.received=x.received}else x.type==="sorted"?this.pending=x:x.type==="error"&&i(x.message)},this.worker.postMessage({type:"init",base:n,spec:e})}expose(t=[0,0,0,0,0,0]){let e=this.uniforms.gain.value.set(...t.slice(0,3).map(Math.exp)),n=this.uniforms.bias.value.set(...t.slice(3));this.clearFloat.setRGB(.715*e.x+n.x,.79*e.y+n.y,.85*e.z+n.z),this.clear.setRGB(.715*e.x+n.x,.79*e.y+n.y,.85*e.z+n.z,he)}setStreetCapture(t){this.uniforms.calibratedStreet.value=!!t}setCorridor(t=[],e=!1){this.uniforms.corridorMode.value=e?1:0,this.corridorCount=t.length>>>1,this.worker.postMessage({type:"corridor",points:t})}update(t,e="auto",n=!1){let i=wM(t,this.renderer.domElement.height,e),r=this.previous;return!n&&r&&r.quality===e&&r.tx===i.tx&&r.ty===i.ty&&r.focal===i.focal&&i.pos.every((o,a)=>Math.abs(o-r.pos[a])<.075)&&i.forward.every((o,a)=>Math.abs(o-r.forward[a])<.0016)&&i.up.every((o,a)=>Math.abs(o-r.up[a])<.0016)?this.revision:(this.previous=i,this.worker.postMessage({type:"pose",camera:i,revision:++this.revision}),this.revision)}draw(t){let e=this.renderer;if(this.pending){let{ids:i,levels:r,complete:o,revision:a,ms:c,backend:l}=this.pending;this.pending=null,this.order.array.set(i),this.order.clearUpdateRanges(),i.length&&this.order.addUpdateRange(0,i.length),this.order.needsUpdate=!0,this.geo.instanceCount=i.length,Object.assign(this.stats,{ready:!0,draw:i.length,ms:c,levels:r,complete:o,revision:a,backend:l})}let n=this.hdr&&!e.xr.isPresenting&&!e.getRenderTarget()?this.hdr:null;n&&(n.target.setSize(e.domElement.width,e.domElement.height),e.setRenderTarget(n.target)),this.stats.blend=n?"rgba16f":"direct",e.setClearColor(n?this.clearFloat:this.clear),e.clear(!0,!0,!0),this.geo.instanceCount&&e.render(this.scene,t),n&&(e.setRenderTarget(null),e.clearDepth(),e.render(n.scene,t))}dispose(){this.worker.terminate(),this.hdr?.dispose(),this.atlas.dispose(),this.geo.dispose(),this.mesh.material.dispose()}};var qr=Math.pow(2,-24),ca=Symbol("SKIP_GENERATION"),wl={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[ca]:!1};function ge(s,t,e){return e.min.x=t[s],e.min.y=t[s+1],e.min.z=t[s+2],e.max.x=t[s+3],e.max.y=t[s+4],e.max.z=t[s+5],e}function la(s){let t=-1,e=-1/0;for(let n=0;n<3;n++){let i=s[n+3]-s[n];i>e&&(e=i,t=n)}return t}function qh(s,t,e){for(let n=0;n<3;n++){let i=t[s+2*n],r=t[s+2*n+1],o=i-r,a=i+r;o<e[n]&&(e[n]=o),a>e[n+3]&&(e[n+3]=a)}}function Tl(s){let t=s[3]-s[0],e=s[4]-s[1],n=s[5]-s[2];return 2*(t*e+e*n+n*t)}function jt(s,t){return t[s+15]===65535}function le(s,t){return t[s+6]}function de(s,t){return t[s+14]}function se(s){return s+8}function re(s,t){let e=t[s+6];return s+e*8}function Yr(s,t){return t[s+7]}function Al(s,t,e,n,i){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,u=-1/0,h=1/0,d=1/0,f=1/0,p=-1/0,x=-1/0,m=-1/0,g=s.offset||0;for(let y=(t-g)*6,M=(t+e-g)*6;y<M;y+=6){let v=s[y+0],b=s[y+1],w=v-b,_=v+b;w<r&&(r=w),_>c&&(c=_),v<h&&(h=v),v>p&&(p=v);let S=s[y+2],C=s[y+3],A=S-C,R=S+C;A<o&&(o=A),R>l&&(l=R),S<d&&(d=S),S>x&&(x=S);let P=s[y+4],D=s[y+5],I=P-D,O=P+D;I<a&&(a=I),O>u&&(u=O),P<f&&(f=P),P>m&&(m=P)}n[0]=r,n[1]=o,n[2]=a,n[3]=c,n[4]=l,n[5]=u,i[0]=h,i[1]=d,i[2]=f,i[3]=p,i[4]=x,i[5]=m}var vi=8,Kh=8,Yh=new Int32Array(vi),yi=new Float32Array(vi*6),Kr=new Float32Array(vi*6),oi=new Float32Array(6),El=new Float32Array(6),os=new Int32Array(Kh),Om=new Float32Array(Kh*6);function EM(s,t,e,n){for(let i=0;i<3;i++){let r=t[s+2*i],o=t[s+2*i+1],a=r-o,c=r+o;a<e[n+i]&&(e[n+i]=a),c>e[n+i+3]&&(e[n+i+3]=c)}}function Bm(s,t){let e=s[t+3]-s[t],n=s[t+4]-s[t+1],i=s[t+5]-s[t+2];return 2*(e*n+n*i+i*e)}function km(s,t,e,n,i,r){let o=-1,a=0;if(r===0)o=la(t),o!==-1&&(a=(t[o]+t[o+3])/2);else if(r===1)o=la(s),o!==-1&&(a=RM(e,n,i,o));else if(r===2){let c=Tl(s),l=1.25*i,u=e.offset||0,h=(n-u)*6,d=(n+i-u)*6;for(let f=0;f<3;f++){let p=t[f],g=(t[f+3]-p)/vi;if(i<Kh){for(let y=0;y<i;y++){let M=h+y*6,v=e[M+2*f],b=y;for(;b>0&&e[os[b-1]+2*f]>v;)os[b]=os[b-1],b--;os[b]=M}for(let y=0;y<3;y++)oi[y]=1/0,oi[y+3]=-1/0,El[y]=1/0,El[y+3]=-1/0;for(let y=i-1;y>=0;y--)qh(os[y],e,El),Om.set(El,y*6);for(let y=0;y<i-1;y++){qh(os[y],e,oi);let M=e[os[y+1]+2*f];if(e[os[y]+2*f]===M)continue;let v=y+1,b=i-v,w=Tl(oi)/c,_=Bm(Om,v*6)/c,S=1+1.25*(w*v+_*b);S<l&&(o=f,l=S,a=M)}}else{for(let v=0;v<vi;v++){Yh[v]=0;for(let b=0;b<3;b++)yi[v*6+b]=1/0,yi[v*6+b+3]=-1/0}for(let v=h;v<d;v+=6){let _=~~((e[v+2*f]-p)/g);_>=vi&&(_=vi-1),Yh[_]++,EM(v,e,yi,_*6)}let y=(vi-1)*6;for(let v=0;v<6;v++)Kr[y+v]=yi[y+v];for(let v=vi-2;v>=0;v--){let b=v*6,w=b+6;for(let _=0;_<3;_++)Kr[b+_]=Math.min(yi[b+_],Kr[w+_]),Kr[b+_+3]=Math.max(yi[b+_+3],Kr[w+_+3])}let M=0;for(let v=0;v<vi-1;v++){let b=v*6,w=Yh[v];if(w!==0)for(let R=0;R<3;R++)M===0?(oi[R]=yi[b+R],oi[R+3]=yi[b+R+3]):(oi[R]=Math.min(oi[R],yi[b+R]),oi[R+3]=Math.max(oi[R+3],yi[b+R+3]));M+=w;let _=0,S=0;M!==0&&(_=Tl(oi)/c);let C=i-M;C!==0&&(S=Bm(Kr,b+6)/c);let A=1+1.25*(_*M+S*C);A<l&&(o=f,l=A,a=p+g+v*g)}}}}else typeof r=="function"?{axis:o,pos:a}=r(s,t,e,n,i,e.offset):console.warn(`BVH: Invalid build strategy value ${r} used.`);return{axis:o,pos:a}}function RM(s,t,e,n){let i=0,r=s.offset;for(let o=t,a=t+e;o<a;o++)i+=s[(o-r)*6+n*2];return i/e}function zm(s,t,e,n,i,r){let o=n,a=n+i-1,c=r.pos,l=r.axis*2,u=e.offset||0;for(;;){for(;o<=a&&e[(o-u)*6+l]<c;)o++;for(;o<=a&&e[(a-u)*6+l]>=c;)a--;if(o<a){for(let h=0;h<t;h++){let d=s[o*t+h];s[o*t+h]=s[a*t+h],s[a*t+h]=d}for(let h=0;h<6;h++){let d=o-u,f=a-u,p=e[d*6+h];e[d*6+h]=e[f*6+h],e[f*6+h]=p}o++,a--}else return o}}var CM=Math.pow(2,32),Zr=new Float32Array(6),Rl=new Float32Array(6);function IM(s,t,e,n,i,r){let{maxDepth:o,verbose:a,targetLeafSize:c,_strictLeafSize:l=1/0,strategy:u,onProgress:h,useSharedArrayBuffer:d=!1}=i,f=s.primitiveBuffer,p=s.primitiveBufferStride,x=d?SharedArrayBuffer:ArrayBuffer,m=new x(32*Math.max(1,2*Math.ceil(n)-1)),g=new Float32Array(m),y=new Uint32Array(m),M=new Uint16Array(m),v=0,b=!1;return Al(t,e,n,Zr,Rl),S(e,n,0),m.slice(0,v*32);function w(C){h&&h((C-r.offset)/r.count)}function _(C,A,R){let P=C*2;y[C+6]=A,M[P+14]=R,M[P+15]=65535,w(A+R)}function S(C,A,R){let P=v++,D=P*8;g.set(Zr,D),!b&&R>=o&&(b=!0,a&&console.warn(`BVH: Max depth of ${o} reached when generating BVH. Consider increasing maxDepth.`));let I=A>l;if(A<=c&&!I||R>=o){_(D,C,A);return}let O=km(Zr,Rl,t,C,A,u),B=O.axis===-1?-1:zm(f,p,t,C,A,O);if(O.axis===-1||B===C||B===C+A){if(!I){_(D,C,A);return}O.axis=Math.max(0,la(Zr)),B=C+Math.max(1,Math.floor(A/2))}y[D+7]=O.axis;let z=B-C;Al(t,C,z,Zr,Rl),S(C,z,R+1);let Q=v-P;if(Q>CM)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");y[D+6]=Q;let H=A-z;Al(t,B,H,Zr,Rl),S(B,H,R+1)}}function Vm(s,t){let e=s.getRootRanges(t.range),n=e[0],i=e[e.length-1],r={offset:n.offset,count:i.offset+i.count-n.offset},o=new Float32Array(6*r.count);o.offset=r.offset,s.computePrimitiveBounds(r.offset,r.count,o),s._roots=e.map(a=>IM(s,o,a.offset,a.count,t,r))}var as=class{constructor(t){this._getNewPrimitive=t,this._primitives=[]}getPrimitive(){let t=this._primitives;return t.length===0?this._getNewPrimitive():t.pop()}releasePrimitive(t){this._primitives.push(t)}};var Zh=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let t=[],e=null;this.setBuffer=n=>{e&&t.push(e),e=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{e=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,t.length!==0&&this.setBuffer(t.pop())}}},qt=new Zh;var cs,$r,Jr=[],Cl=new as(()=>new ie);function Hm(s,t,e,n,i,r){cs=Cl.getPrimitive(),$r=Cl.getPrimitive(),Jr.push(cs,$r),qt.setBuffer(s._roots[t]);let o=Jh(0,s.geometry,e,n,i,r);qt.clearBuffer(),Cl.releasePrimitive(cs),Cl.releasePrimitive($r),Jr.pop(),Jr.pop();let a=Jr.length;return a>0&&($r=Jr[a-1],cs=Jr[a-2]),o}function Jh(s,t,e,n,i=null,r=0,o=0){let{float32Array:a,uint16Array:c,uint32Array:l}=qt,u=s*2;if(jt(u,c)){let d=le(s,l),f=de(u,c);return ge(s,a,cs),n(d,f,!1,o,r+s/8,cs)}else{let A=function(P){let{uint16Array:D,uint32Array:I}=qt,O=P*2;for(;!jt(O,D);)P=se(P),O=P*2;return le(P,I)},R=function(P){let{uint16Array:D,uint32Array:I}=qt,O=P*2;for(;!jt(O,D);)P=re(P,I),O=P*2;return le(P,I)+de(O,D)},d=se(s),f=re(s,l),p=d,x=f,m,g,y,M;if(i&&(y=cs,M=$r,ge(p,a,y),ge(x,a,M),m=i(y),g=i(M),g<m)){p=f,x=d;let P=m;m=g,g=P,y=M}y||(y=cs,ge(p,a,y));let v=jt(p*2,c),b=e(y,v,m,o+1,r+p/8),w;if(b===2){let P=A(p),I=R(p)-P;w=n(P,I,!0,o+1,r+p/8,y)}else w=b&&Jh(p,t,e,n,i,r,o+1);if(w)return!0;M=$r,ge(x,a,M);let _=jt(x*2,c),S=e(M,_,g,o+1,r+x/8),C;if(S===2){let P=A(x),I=R(x)-P;C=n(P,I,!0,o+1,r+x/8,M)}else C=S&&Jh(x,t,e,n,i,r,o+1);return!!C}}var ua=new qt.constructor,Il=new qt.constructor,ls=new as(()=>new ie),jr=new ie,Qr=new ie,jh=new ie,Qh=new ie,td=!1;function Gm(s,t,e,n){if(td)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");td=!0;let i=s._roots,r=t._roots,o,a=0,c=0,l=new xt().copy(e).invert();for(let u=0,h=i.length;u<h;u++){ua.setBuffer(i[u]),c=0;let d=ls.getPrimitive();ge(0,ua.float32Array,d),d.applyMatrix4(l);for(let f=0,p=r.length;f<p&&(Il.setBuffer(r[f]),o=ai(0,0,e,l,n,a,c,0,0,d),Il.clearBuffer(),c+=r[f].byteLength/32,!o);f++);if(ls.releasePrimitive(d),ua.clearBuffer(),a+=i[u].byteLength/32,o)break}return td=!1,o}function ai(s,t,e,n,i,r=0,o=0,a=0,c=0,l=null,u=!1){let h,d;u?(h=Il,d=ua):(h=ua,d=Il);let f=h.float32Array,p=h.uint32Array,x=h.uint16Array,m=d.float32Array,g=d.uint32Array,y=d.uint16Array,M=s*2,v=t*2,b=jt(M,x),w=jt(v,y),_=!1;if(w&&b)u?_=i(le(t,g),de(t*2,y),le(s,p),de(s*2,x),c,o+t/8,a,r+s/8):_=i(le(s,p),de(s*2,x),le(t,g),de(t*2,y),a,r+s/8,c,o+t/8);else if(w){let S=ls.getPrimitive();ge(t,m,S),S.applyMatrix4(e);let C=se(s),A=re(s,p);ge(C,f,jr),ge(A,f,Qr);let R=S.intersectsBox(jr),P=S.intersectsBox(Qr);_=R&&ai(t,C,n,e,i,o,r,c,a+1,S,!u)||P&&ai(t,A,n,e,i,o,r,c,a+1,S,!u),ls.releasePrimitive(S)}else{let S=se(t),C=re(t,g);ge(S,m,jh),ge(C,m,Qh);let A=l.intersectsBox(jh),R=l.intersectsBox(Qh);if(A&&R)_=ai(s,S,e,n,i,r,o,a,c+1,l,u)||ai(s,C,e,n,i,r,o,a,c+1,l,u);else if(A)if(b)_=ai(s,S,e,n,i,r,o,a,c+1,l,u);else{let P=ls.getPrimitive();P.copy(jh).applyMatrix4(e);let D=se(s),I=re(s,p);ge(D,f,jr),ge(I,f,Qr);let O=P.intersectsBox(jr),B=P.intersectsBox(Qr);_=O&&ai(S,D,n,e,i,o,r,c,a+1,P,!u)||B&&ai(S,I,n,e,i,o,r,c,a+1,P,!u),ls.releasePrimitive(P)}else if(R)if(b)_=ai(s,C,e,n,i,r,o,a,c+1,l,u);else{let P=ls.getPrimitive();P.copy(Qh).applyMatrix4(e);let D=se(s),I=re(s,p);ge(D,f,jr),ge(I,f,Qr);let O=P.intersectsBox(jr),B=P.intersectsBox(Qr);_=O&&ai(C,D,n,e,i,o,r,c,a+1,P,!u)||B&&ai(C,I,n,e,i,o,r,c,a+1,P,!u),ls.releasePrimitive(P)}}return _}var Pl=new class{constructor(){let s=null,t=null,e=null,n=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(r,o)=>{if(n)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=o,this.buffer=s=r._roots[o],this.uint16Array=e=new Uint16Array(s),this.uint32Array=t=new Uint32Array(s)},this.reset=()=>{this.root=null,this.buffer=s=null,this.uint16Array=e=null,this.uint32Array=t=null},this.getRangeStart=r=>{let o=r*2;for(;!jt(o,e);)r=se(r),o=r*2;return le(r,t)},this.getRangeEnd=r=>{let o=r*2;for(;!jt(o,e);)r=re(r,t),o=r*2;return le(r,t)+de(o,e)};let i=(r,o,a)=>{let c=o*2,l=jt(c,e);if(!r(a,l,o)&&!l){let h=se(o),d=re(o,t);i(r,h,a+1),i(r,d,a+1)}};this.traverseBuffer=r=>{if(n)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");n=!0;try{i(r,0,0)}finally{n=!1}},this.traverse=r=>{this.traverseBuffer((o,a,c)=>{if(a){let l=c*2,u=t[c+6],h=e[l+14];return r(o,a,new Float32Array(s,c*4,6),u,h)}else{let l=Yr(c,t);return r(o,a,new Float32Array(s,c*4,6),l)}})}}};var Wm="0.10.1";var Xm=new ie,to=new Float32Array(6);typeof window<"u"&&(window.__THREE_MESH_BVH__?console.warn("three-mesh-bvh: Multiple instances of three-mesh-bvh being imported."):window.__THREE_MESH_BVH__=Wm);var Ll=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(t){t={...wl,...t},Vm(this,t)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(t,e,n,i){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,u=-1/0;for(let h=t,d=t+e;h<d;h++){this.writePrimitiveBounds(h,to,0);let[f,p,x,m,g,y]=to;f<r&&(r=f),m>c&&(c=m),p<o&&(o=p),g>l&&(l=g),x<a&&(a=x),y>u&&(u=y)}return n[i+0]=r,n[i+1]=o,n[i+2]=a,n[i+3]=c,n[i+4]=l,n[i+5]=u,n}computePrimitiveBounds(t,e,n){let i=n.offset||0;for(let r=t,o=t+e;r<o;r++){this.writePrimitiveBounds(r,to,0);let[a,c,l,u,h,d]=to,f=(a+u)/2,p=(c+h)/2,x=(l+d)/2,m=(u-a)/2,g=(h-c)/2,y=(d-l)/2,M=(r-i)*6;n[M+0]=f,n[M+1]=m+(Math.abs(f)+m)*qr,n[M+2]=p,n[M+3]=g+(Math.abs(p)+g)*qr,n[M+4]=x,n[M+5]=y+(Math.abs(x)+y)*qr}return n}shiftPrimitiveOffsets(t){let e=this._indirectBuffer;if(e){if(e.BYTES_PER_ELEMENT===2&&e.some(n=>n+t>=2**16)){let n=e.buffer.constructor;e=new Uint32Array(new n(4*e.length)),e.set(this._indirectBuffer),this._indirectBuffer=e}for(let n=0,i=e.length;n<i;n++)e[n]+=t}else{let n=this._roots;for(let i=0;i<n.length;i++){let r=n[i],o=new Uint32Array(r),a=new Uint16Array(r),c=r.byteLength/32;for(let l=0;l<c;l++){let u=8*l,h=2*u;jt(h,a)&&(o[u+6]+=t)}}}}traverse(t,e=0){Pl.setBVH(this,e),Pl.traverse(t),Pl.reset()}refit(){let t=this._roots;for(let e=0,n=t.length;e<n;e++){let i=t[e],r=new Uint32Array(i),o=new Uint16Array(i),a=new Float32Array(i),c=i.byteLength/32;for(let l=c-1;l>=0;l--){let u=l*8,h=u*2;if(jt(h,o)){let f=le(u,r),p=de(h,o);this.writePrimitiveRangeBounds(f,p,to,0),a.set(to,u)}else{let f=se(u),p=re(u,r);for(let x=0;x<3;x++){let m=a[f+x],g=a[f+x+3],y=a[p+x],M=a[p+x+3];a[u+x]=m<y?m:y,a[u+x+3]=g>M?g:M}}}}}getBoundingBox(t){return t.makeEmpty(),this._roots.forEach(n=>{ge(0,new Float32Array(n),Xm),t.union(Xm)}),t}shapecast(t){let{boundsTraverseOrder:e,intersectsBounds:n,intersectsRange:i,intersectsPrimitive:r,scratchPrimitive:o,iterate:a}=t;if(i&&r){let h=i;i=(d,f,p,x,m)=>h(d,f,p,x,m)?!0:a(d,f,this,r,p,x,o)}else i||(r?i=(h,d,f,p)=>a(h,d,this,r,f,p,o):i=(h,d,f)=>f);let c=!1,l=0,u=this._roots;for(let h=0,d=u.length;h<d;h++){let f=u[h];if(c=Hm(this,h,n,i,e,l),c)break;l+=f.byteLength/32}return c}bvhcast(t,e,n){let{intersectsRanges:i}=n;return Gm(this,t,e,i)}};function qm(){return typeof SharedArrayBuffer<"u"}function ed(s){return s.index?s.index.count:s.attributes.position.count}function us(s){return ed(s)/3}function LM(s,t=ArrayBuffer){return s>65535?new Uint32Array(new t(4*s)):new Uint16Array(new t(2*s))}function Ym(s,t){if(!s.index){let e=s.attributes.position.count,n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=LM(e,n);s.setIndex(new ne(i,1));for(let r=0;r<e;r++)i[r]=r}}function NM(s,t,e){let n=ed(s)/e,i=t||s.drawRange,r=i.start/e,o=(i.start+i.count)/e,a=Math.max(0,r),c=Math.min(n,o)-a;return{offset:Math.floor(a),count:Math.floor(c)}}function DM(s,t){return s.groups.map(e=>({offset:e.start/t,count:e.count/t}))}function nd(s,t,e){let n=NM(s,t,e),i=DM(s,e);if(!i.length)return[n];let r=[],o=n.offset,a=n.offset+n.count,c=ed(s)/e,l=[];for(let d of i){let{offset:f,count:p}=d,x=f,m=isFinite(p)?p:c-f,g=f+m;x<a&&g>o&&(l.push({pos:Math.max(o,x),isStart:!0}),l.push({pos:Math.min(a,g),isStart:!1}))}l.sort((d,f)=>d.pos!==f.pos?d.pos-f.pos:d.type==="end"?-1:1);let u=0,h=null;for(let d of l){let f=d.pos;u!==0&&f!==h&&r.push({offset:h,count:f-h}),u+=d.isStart?1:-1,h=f}return r}function UM(s,t){let e=s[s.length-1],n=e.offset+e.count>2**16,i=s.reduce((l,u)=>l+u.count,0),r=n?4:2,o=t?new SharedArrayBuffer(i*r):new ArrayBuffer(i*r),a=n?new Uint32Array(o):new Uint16Array(o),c=0;for(let l=0;l<s.length;l++){let{offset:u,count:h}=s[l];for(let d=0;d<h;d++)a[c+d]=u+d;c+=h}return a}var Nl=class extends Ll{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(t){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(t){}constructor(t,e={}){if(t.isBufferGeometry){if(t.index&&t.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(e.useSharedArrayBuffer&&!qm())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=t,this.resolvePrimitiveIndex=e.indirect?n=>this._indirectBuffer[n]:n=>n,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,e={...wl,...e},e[ca]||this.init(e)}init(t){let{geometry:e,primitiveStride:n}=this;if(t.indirect){let i=nd(e,t.range,n),r=UM(i,t.useSharedArrayBuffer);this._indirectBuffer=r}else Ym(e,t);super.init(t),!e.boundingBox&&t.setBoundingBox&&(e.boundingBox=this.getBoundingBox(new ie))}getRootRanges(t){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:nd(this.geometry,t,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}};var Bn=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(t,e){let n=1/0,i=-1/0;for(let r=0,o=t.length;r<o;r++){let c=t[r][e];n=c<n?c:n,i=c>i?c:i}this.min=n,this.max=i}setFromPoints(t,e){let n=1/0,i=-1/0;for(let r=0,o=e.length;r<o;r++){let a=e[r],c=t.dot(a);n=c<n?c:n,i=c>i?c:i}this.min=n,this.max=i}isSeparated(t){return this.min>t.max||t.min>this.max}};Bn.prototype.setFromBox=(function(){let s=new N;return function(e,n){let i=n.min,r=n.max,o=1/0,a=-1/0;for(let c=0;c<=1;c++)for(let l=0;l<=1;l++)for(let u=0;u<=1;u++){s.x=i.x*c+r.x*(1-c),s.y=i.y*l+r.y*(1-l),s.z=i.z*u+r.z*(1-u);let h=e.dot(s);o=Math.min(h,o),a=Math.max(h,a)}this.min=o,this.max=a}})();var FM=(function(){let s=new N,t=new N,e=new N;return function(i,r,o){let a=i.start,c=s,l=r.start,u=t;e.subVectors(a,l),s.subVectors(i.end,i.start),t.subVectors(r.end,r.start);let h=e.dot(u),d=u.dot(c),f=u.dot(u),p=e.dot(c),m=c.dot(c)*f-d*d,g,y;m!==0?g=(h*d-p*f)/m:g=0,y=(h+g*d)/f,o.x=g,o.y=y}})(),ha=(function(){let s=new Ct,t=new N,e=new N;return function(i,r,o,a){FM(i,r,s);let c=s.x,l=s.y;if(c>=0&&c<=1&&l>=0&&l<=1){i.at(c,o),r.at(l,a);return}else if(c>=0&&c<=1){l<0?r.at(0,a):r.at(1,a),i.closestPointToPoint(a,!0,o);return}else if(l>=0&&l<=1){c<0?i.at(0,o):i.at(1,o),r.closestPointToPoint(o,!0,a);return}else{let u;c<0?u=i.start:u=i.end;let h;l<0?h=r.start:h=r.end;let d=t,f=e;if(i.closestPointToPoint(h,!0,t),r.closestPointToPoint(u,!0,e),d.distanceToSquared(h)<=f.distanceToSquared(u)){o.copy(d),a.copy(h);return}else{o.copy(u),a.copy(f);return}}}})(),Km=(function(){let s=new N,t=new N,e=new gn,n=new Qe;return function(r,o){let{radius:a,center:c}=r,{a:l,b:u,c:h}=o;if(n.start=l,n.end=u,n.closestPointToPoint(c,!0,s).distanceTo(c)<=a||(n.start=l,n.end=h,n.closestPointToPoint(c,!0,s).distanceTo(c)<=a)||(n.start=u,n.end=h,n.closestPointToPoint(c,!0,s).distanceTo(c)<=a))return!0;let x=o.getPlane(e);if(Math.abs(x.distanceToPoint(c))<=a){let g=x.projectPoint(c,t);if(o.containsPoint(g))return!0}return!1}})();var OM=["x","y","z"],Vi=1e-15,Zm=Vi*Vi;function Jn(s){return Math.abs(s)<Vi}var nn=class extends cn{constructor(...t){super(...t),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new N),this.satBounds=new Array(4).fill().map(()=>new Bn),this.points=[this.a,this.b,this.c],this.plane=new gn,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new Qe,this.needsUpdate=!0}intersectsSphere(t){return Km(t,this)}update(){let t=this.a,e=this.b,n=this.c,i=this.points,r=this.satAxes,o=this.satBounds,a=r[0],c=o[0];this.getNormal(a),c.setFromPoints(a,i);let l=r[1],u=o[1];l.subVectors(t,e),u.setFromPoints(l,i);let h=r[2],d=o[2];h.subVectors(e,n),d.setFromPoints(h,i);let f=r[3],p=o[3];f.subVectors(n,t),p.setFromPoints(f,i);let x=l.length(),m=h.length(),g=f.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,x<Vi?m<Vi||g<Vi?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(n)):m<Vi?g<Vi?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(t)):g<Vi&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(e)),this.plane.setFromNormalAndCoplanarPoint(a,t),this.needsUpdate=!1}};nn.prototype.closestPointToSegment=(function(){let s=new N,t=new N,e=new Qe;return function(i,r=null,o=null){this.needsUpdate&&this.update();let{start:a,end:c}=i,l=this.points,u,h=1/0,d=this.plane.distanceToPoint(a),f=this.plane.distanceToPoint(c);if(d*f<0&&this.plane.intersectLine(i,s)!==null&&this.containsPoint(s))return r&&r.copy(s),o&&o.copy(s),0;for(let p=0;p<3;p++){let x=(p+1)%3;e.start.copy(l[p]),e.end.copy(l[x]),ha(e,i,s,t),u=s.distanceToSquared(t),u<h&&(h=u,r&&r.copy(s),o&&o.copy(t))}return this.closestPointToPoint(a,s),u=a.distanceToSquared(s),u<h&&(h=u,r&&r.copy(s),o&&o.copy(a)),this.closestPointToPoint(c,s),u=c.distanceToSquared(s),u<h&&(h=u,r&&r.copy(s),o&&o.copy(c)),Math.sqrt(h)}})();nn.prototype.intersectsTriangle=(function(){let s=new nn,t=new Bn,e=new Bn,n=new N,i=new N,r=new N,o=new N,a=new Qe,c=new Qe,l=new N,u=new Ct,h=new Ct;function d(M,v,b,w){let _=n;!M.isDegenerateIntoPoint&&!M.isDegenerateIntoSegment?_.copy(M.plane.normal):_.copy(v.plane.normal);let S=M.satBounds,C=M.satAxes;for(let P=1;P<4;P++){let D=S[P],I=C[P];if(t.setFromPoints(I,v.points),D.isSeparated(t)||(o.copy(_).cross(I),t.setFromPoints(o,M.points),e.setFromPoints(o,v.points),t.isSeparated(e)))return!1}let A=v.satBounds,R=v.satAxes;for(let P=1;P<4;P++){let D=A[P],I=R[P];if(t.setFromPoints(I,M.points),D.isSeparated(t)||(o.crossVectors(_,I),t.setFromPoints(o,M.points),e.setFromPoints(o,v.points),t.isSeparated(e)))return!1}return b&&(w||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),b.start.set(0,0,0),b.end.set(0,0,0)),!0}function f(M,v,b,w,_,S,C,A,R,P,D){let I=C/(C-A);P.x=w+(_-w)*I,D.start.subVectors(v,M).multiplyScalar(I).add(M),I=C/(C-R),P.y=w+(S-w)*I,D.end.subVectors(b,M).multiplyScalar(I).add(M)}function p(M,v,b,w,_,S,C,A,R,P,D){if(_>0)f(M.c,M.a,M.b,w,v,b,R,C,A,P,D);else if(S>0)f(M.b,M.a,M.c,b,v,w,A,C,R,P,D);else if(A*R>0||C!=0)f(M.a,M.b,M.c,v,b,w,C,A,R,P,D);else if(A!=0)f(M.b,M.a,M.c,b,v,w,A,C,R,P,D);else if(R!=0)f(M.c,M.a,M.b,w,v,b,R,C,A,P,D);else return!0;return!1}function x(M,v,b,w){let _=v.degenerateSegment,S=M.plane.distanceToPoint(_.start),C=M.plane.distanceToPoint(_.end);return Jn(S)?Jn(C)?d(M,v,b,w):(b&&(b.start.copy(_.start),b.end.copy(_.start)),M.containsPoint(_.start)):Jn(C)?(b&&(b.start.copy(_.end),b.end.copy(_.end)),M.containsPoint(_.end)):M.plane.intersectLine(_,n)!=null?(b&&(b.start.copy(n),b.end.copy(n)),M.containsPoint(n)):!1}function m(M,v,b){let w=v.a;return Jn(M.plane.distanceToPoint(w))&&M.containsPoint(w)?(b&&(b.start.copy(w),b.end.copy(w)),!0):!1}function g(M,v,b){let w=M.degenerateSegment,_=v.a;return w.closestPointToPoint(_,!0,n),_.distanceToSquared(n)<Zm?(b&&(b.start.copy(_),b.end.copy(_)),!0):!1}function y(M,v,b,w){if(M.isDegenerateIntoSegment)if(v.isDegenerateIntoSegment){let _=M.degenerateSegment,S=v.degenerateSegment,C=i,A=r;_.delta(C),S.delta(A);let R=n.subVectors(S.start,_.start),P=C.x*A.y-C.y*A.x;if(Jn(P))return!1;let D=(R.x*A.y-R.y*A.x)/P,I=-(C.x*R.y-C.y*R.x)/P;if(D<0||D>1||I<0||I>1)return!1;let O=_.start.z+C.z*D,B=S.start.z+A.z*I;return Jn(O-B)?(b&&(b.start.copy(_.start).addScaledVector(C,D),b.end.copy(_.start).addScaledVector(C,D)),!0):!1}else return v.isDegenerateIntoPoint?g(M,v,b):x(v,M,b,w);else{if(M.isDegenerateIntoPoint)return v.isDegenerateIntoPoint?v.a.distanceToSquared(M.a)<Zm?(b&&(b.start.copy(M.a),b.end.copy(M.a)),!0):!1:v.isDegenerateIntoSegment?g(v,M,b):m(v,M,b);if(v.isDegenerateIntoPoint)return m(M,v,b);if(v.isDegenerateIntoSegment)return x(M,v,b,w)}}return function(v,b=null,w=!1){this.needsUpdate&&this.update(),v.isExtendedTriangle?v.needsUpdate&&v.update():(s.copy(v),s.update(),v=s);let _=y(this,v,b,w);if(_!==void 0)return _;let S=this.plane,C=v.plane,A=C.distanceToPoint(this.a),R=C.distanceToPoint(this.b),P=C.distanceToPoint(this.c);Jn(A)&&(A=0),Jn(R)&&(R=0),Jn(P)&&(P=0);let D=A*R,I=A*P;if(D>0&&I>0)return!1;let O=S.distanceToPoint(v.a),B=S.distanceToPoint(v.b),z=S.distanceToPoint(v.c);Jn(O)&&(O=0),Jn(B)&&(B=0),Jn(z)&&(z=0);let Q=O*B,H=O*z;if(Q>0&&H>0)return!1;i.copy(S.normal),r.copy(C.normal);let X=i.cross(r),tt=0,pt=Math.abs(X.x),wt=Math.abs(X.y);wt>pt&&(pt=wt,tt=1),Math.abs(X.z)>pt&&(tt=2);let st=OM[tt],vt=this.a[st],It=this.b[st],dt=this.c[st],Ft=v.a[st],Ie=v.b[st],Lt=v.c[st];if(p(this,vt,It,dt,D,I,A,R,P,u,a))return d(this,v,b,w);if(p(v,Ft,Ie,Lt,Q,H,O,B,z,h,c))return d(this,v,b,w);if(u.y<u.x){let Qt=u.y;u.y=u.x,u.x=Qt,l.copy(a.start),a.start.copy(a.end),a.end.copy(l)}if(h.y<h.x){let Qt=h.y;h.y=h.x,h.x=Qt,l.copy(c.start),c.start.copy(c.end),c.end.copy(l)}return u.y<h.x||h.y<u.x?!1:(b&&(h.x>u.x?b.start.copy(c.start):b.start.copy(a.start),h.y<u.y?b.end.copy(c.end):b.end.copy(a.end)),!0)}})();nn.prototype.distanceToPoint=(function(){let s=new N;return function(e){return this.closestPointToPoint(e,s),e.distanceTo(s)}})();nn.prototype.distanceToTriangle=(function(){let s=new N,t=new N,e=["a","b","c"],n=new Qe,i=new Qe;return function(o,a=null,c=null){let l=a||c?n:null;if(this.intersectsTriangle(o,l,!0))return(a||c)&&(a&&l.getCenter(a),c&&l.getCenter(c)),0;let u=1/0;for(let h=0;h<3;h++){let d,f=e[h],p=o[f];this.closestPointToPoint(p,s),d=p.distanceToSquared(s),d<u&&(u=d,a&&a.copy(s),c&&c.copy(p));let x=this[f];o.closestPointToPoint(x,s),d=x.distanceToSquared(s),d<u&&(u=d,a&&a.copy(x),c&&c.copy(s))}for(let h=0;h<3;h++){let d=e[h],f=e[(h+1)%3];n.set(this[d],this[f]);for(let p=0;p<3;p++){let x=e[p],m=e[(p+1)%3];i.set(o[x],o[m]),ha(n,i,s,t);let g=s.distanceToSquared(t);g<u&&(u=g,a&&a.copy(s),c&&c.copy(t))}}return Math.sqrt(u)}})();var Ne=class{constructor(t,e,n){this.isOrientedBox=!0,this.min=new N,this.max=new N,this.matrix=new xt,this.invMatrix=new xt,this.points=new Array(8).fill().map(()=>new N),this.satAxes=new Array(3).fill().map(()=>new N),this.satBounds=new Array(3).fill().map(()=>new Bn),this.alignedSatBounds=new Array(3).fill().map(()=>new Bn),this.needsUpdate=!1,t&&this.min.copy(t),e&&this.max.copy(e),n&&this.matrix.copy(n)}set(t,e,n){this.min.copy(t),this.max.copy(e),this.matrix.copy(n),this.needsUpdate=!0}copy(t){this.min.copy(t.min),this.max.copy(t.max),this.matrix.copy(t.matrix),this.needsUpdate=!0}};Ne.prototype.update=(function(){return function(){let t=this.matrix,e=this.min,n=this.max,i=this.points;for(let l=0;l<=1;l++)for(let u=0;u<=1;u++)for(let h=0;h<=1;h++){let d=1*l|2*u|4*h,f=i[d];f.x=l?n.x:e.x,f.y=u?n.y:e.y,f.z=h?n.z:e.z,f.applyMatrix4(t)}let r=this.satBounds,o=this.satAxes,a=i[0];for(let l=0;l<3;l++){let u=o[l],h=r[l],d=1<<l,f=i[d];u.subVectors(a,f),h.setFromPoints(u,i)}let c=this.alignedSatBounds;c[0].setFromPointsField(i,"x"),c[1].setFromPointsField(i,"y"),c[2].setFromPointsField(i,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();Ne.prototype.intersectsBox=(function(){let s=new Bn;return function(e){this.needsUpdate&&this.update();let n=e.min,i=e.max,r=this.satBounds,o=this.satAxes,a=this.alignedSatBounds;if(s.min=n.x,s.max=i.x,a[0].isSeparated(s)||(s.min=n.y,s.max=i.y,a[1].isSeparated(s))||(s.min=n.z,s.max=i.z,a[2].isSeparated(s)))return!1;for(let c=0;c<3;c++){let l=o[c],u=r[c];if(s.setFromBox(l,e),u.isSeparated(s))return!1}return!0}})();Ne.prototype.intersectsTriangle=(function(){let s=new nn,t=new Array(3),e=new Bn,n=new Bn,i=new N;return function(o){this.needsUpdate&&this.update(),o.isExtendedTriangle?o.needsUpdate&&o.update():(s.copy(o),s.update(),o=s);let a=this.satBounds,c=this.satAxes;t[0]=o.a,t[1]=o.b,t[2]=o.c;for(let d=0;d<3;d++){let f=a[d],p=c[d];if(e.setFromPoints(p,t),f.isSeparated(e))return!1}let l=o.satBounds,u=o.satAxes,h=this.points;for(let d=0;d<3;d++){let f=l[d],p=u[d];if(e.setFromPoints(p,h),f.isSeparated(e))return!1}for(let d=0;d<3;d++){let f=c[d];for(let p=0;p<4;p++){let x=u[p];if(i.crossVectors(f,x),e.setFromPoints(i,t),n.setFromPoints(i,h),e.isSeparated(n))return!1}}return!0}})();Ne.prototype.closestPointToPoint=(function(){return function(t,e){return this.needsUpdate&&this.update(),e.copy(t).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),e}})();Ne.prototype.distanceToPoint=(function(){let s=new N;return function(e){return this.closestPointToPoint(e,s),e.distanceTo(s)}})();Ne.prototype.distanceToBox=(function(){let s=["x","y","z"],t=new Array(12).fill().map(()=>new Qe),e=new Array(12).fill().map(()=>new Qe),n=new N,i=new N;return function(o,a=0,c=null,l=null){if(this.needsUpdate&&this.update(),this.intersectsBox(o))return(c||l)&&(o.getCenter(i),this.closestPointToPoint(i,n),o.clampPoint(n,i),c&&c.copy(n),l&&l.copy(i)),0;let u=a*a,h=o.min,d=o.max,f=this.points,p=1/0;for(let m=0;m<8;m++){let g=f[m];i.copy(g).clamp(h,d);let y=g.distanceToSquared(i);if(y<p&&(p=y,c&&c.copy(g),l&&l.copy(i),y<u))return Math.sqrt(y)}let x=0;for(let m=0;m<3;m++)for(let g=0;g<=1;g++)for(let y=0;y<=1;y++){let M=(m+1)%3,v=(m+2)%3,b=g<<M|y<<v,w=1<<m|g<<M|y<<v,_=f[b],S=f[w];t[x].set(_,S);let A=s[m],R=s[M],P=s[v],D=e[x],I=D.start,O=D.end;I[A]=h[A],I[R]=g?h[R]:d[R],I[P]=y?h[P]:d[P],O[A]=d[A],O[R]=g?h[R]:d[R],O[P]=y?h[P]:d[P],x++}for(let m=0;m<=1;m++)for(let g=0;g<=1;g++)for(let y=0;y<=1;y++){i.x=m?d.x:h.x,i.y=g?d.y:h.y,i.z=y?d.z:h.z,this.closestPointToPoint(i,n);let M=i.distanceToSquared(n);if(M<p&&(p=M,c&&c.copy(n),l&&l.copy(i),M<u))return Math.sqrt(M)}for(let m=0;m<12;m++){let g=t[m];for(let y=0;y<12;y++){let M=e[y];ha(g,M,n,i);let v=n.distanceToSquared(i);if(v<p&&(p=v,c&&c.copy(n),l&&l.copy(i),v<u))return Math.sqrt(v)}}return Math.sqrt(p)}})();var id=class extends as{constructor(){super(()=>new nn)}},vn=new id;var da=new N,sd=new N;function Jm(s,t,e={},n=0,i=1/0){let r=n*n,o=i*i,a=1/0,c=null;if(s.shapecast({boundsTraverseOrder:u=>(da.copy(t).clamp(u.min,u.max),da.distanceToSquared(t)),intersectsBounds:(u,h,d)=>d<a&&d<o,intersectsTriangle:(u,h)=>{u.closestPointToPoint(t,da);let d=t.distanceToSquared(da);return d<a&&(sd.copy(da),a=d,c=h),d<r}}),a===1/0)return null;let l=Math.sqrt(a);return e.point?e.point.copy(sd):e.point=sd.clone(),e.distance=l,e.faceIndex=c,e}var Dl=parseInt("187")>=169,BM=parseInt("187")<=161,Gs=new N,Ws=new N,Xs=new N,Ul=new Ct,Fl=new Ct,Ol=new Ct,$m=new N,jm=new N,Qm=new N,fa=new N;function kM(s,t,e,n,i,r,o,a){let c;if(r===tn?c=s.intersectTriangle(n,e,t,!0,i):c=s.intersectTriangle(t,e,n,r!==Le,i),c===null)return null;let l=s.origin.distanceTo(i);return l<o||l>a?null:{distance:l,point:i.clone()}}function tg(s,t,e,n,i,r,o,a,c,l,u){Gs.fromBufferAttribute(t,r),Ws.fromBufferAttribute(t,o),Xs.fromBufferAttribute(t,a);let h=kM(s,Gs,Ws,Xs,fa,c,l,u);if(h){if(n){Ul.fromBufferAttribute(n,r),Fl.fromBufferAttribute(n,o),Ol.fromBufferAttribute(n,a),h.uv=new Ct;let f=cn.getInterpolation(fa,Gs,Ws,Xs,Ul,Fl,Ol,h.uv);Dl||(h.uv=f)}if(i){Ul.fromBufferAttribute(i,r),Fl.fromBufferAttribute(i,o),Ol.fromBufferAttribute(i,a),h.uv1=new Ct;let f=cn.getInterpolation(fa,Gs,Ws,Xs,Ul,Fl,Ol,h.uv1);Dl||(h.uv1=f),BM&&(h.uv2=h.uv1)}if(e){$m.fromBufferAttribute(e,r),jm.fromBufferAttribute(e,o),Qm.fromBufferAttribute(e,a),h.normal=new N;let f=cn.getInterpolation(fa,Gs,Ws,Xs,$m,jm,Qm,h.normal);h.normal.dot(s.direction)>0&&h.normal.multiplyScalar(-1),Dl||(h.normal=f)}let d={a:r,b:o,c:a,normal:new N,materialIndex:0};if(cn.getNormal(Gs,Ws,Xs,d.normal),h.face=d,h.faceIndex=r,Dl){let f=new N;cn.getBarycoord(fa,Gs,Ws,Xs,f),h.barycoord=f}}return h}function eg(s){return s&&s.isMaterial?s.side:s}function eo(s,t,e,n,i,r,o){let a=n*3,c=a+0,l=a+1,u=a+2,{index:h,groups:d}=s;s.index&&(c=h.getX(c),l=h.getX(l),u=h.getX(u));let{position:f,normal:p,uv:x,uv1:m}=s.attributes;if(Array.isArray(t)){let g=n*3;for(let y=0,M=d.length;y<M;y++){let{start:v,count:b,materialIndex:w}=d[y];if(g>=v&&g<v+b){let _=eg(t[w]),S=tg(e,f,p,x,m,c,l,u,_,r,o);if(S)if(S.faceIndex=n,S.face.materialIndex=w,i)i.push(S);else return S}}}else{let g=eg(t),y=tg(e,f,p,x,m,c,l,u,g,r,o);if(y)if(y.faceIndex=n,y.face.materialIndex=0,i)i.push(y);else return y}return null}function ve(s,t,e,n){let i=s.a,r=s.b,o=s.c,a=t,c=t+1,l=t+2;e&&(a=e.getX(a),c=e.getX(c),l=e.getX(l)),i.x=n.getX(a),i.y=n.getY(a),i.z=n.getZ(a),r.x=n.getX(c),r.y=n.getY(c),r.z=n.getZ(c),o.x=n.getX(l),o.y=n.getY(l),o.z=n.getZ(l)}function ng(s,t,e,n,i,r,o,a){let{geometry:c,_indirectBuffer:l}=s;for(let u=n,h=n+i;u<h;u++)eo(c,t,e,u,r,o,a)}function ig(s,t,e,n,i,r,o){let{geometry:a,_indirectBuffer:c}=s,l=1/0,u=null;for(let h=n,d=n+i;h<d;h++){let f;f=eo(a,t,e,h,null,r,o),f&&f.distance<l&&(u=f,l=f.distance)}return u}function sg(s,t,e,n,i,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let u=s,h=t+s;u<h;u++){let d;if(d=u,ve(o,d*3,c,l),o.needsUpdate=!0,n(o,d,i,r))return!0}return!1}function rg(s,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=s.geometry,n=e.index?e.index.array:null,i=e.attributes.position,r,o,a,c,l=0,u=s._roots;for(let d=0,f=u.length;d<f;d++)r=u[d],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(d,f,p=!1){let x=d*2;if(jt(x,a)){let m=le(d,o),g=de(x,a),y=1/0,M=1/0,v=1/0,b=-1/0,w=-1/0,_=-1/0;for(let S=3*m,C=3*(m+g);S<C;S++){let A=n[S],R=i.getX(A),P=i.getY(A),D=i.getZ(A);R<y&&(y=R),R>b&&(b=R),P<M&&(M=P),P>w&&(w=P),D<v&&(v=D),D>_&&(_=D)}return c[d+0]!==y||c[d+1]!==M||c[d+2]!==v||c[d+3]!==b||c[d+4]!==w||c[d+5]!==_?(c[d+0]=y,c[d+1]=M,c[d+2]=v,c[d+3]=b,c[d+4]=w,c[d+5]=_,!0):!1}else{let m=se(d),g=re(d,o),y=p,M=!1,v=!1;if(t){if(!y){let A=m/8+f/32,R=g/8+f/32;M=t.has(A),v=t.has(R),y=!M&&!v}}else M=!0,v=!0;let b=y||M,w=y||v,_=!1;b&&(_=h(m,f,y));let S=!1;w&&(S=h(g,f,y));let C=_||S;if(C)for(let A=0;A<3;A++){let R=m+A,P=g+A,D=c[R],I=c[R+3],O=c[P],B=c[P+3];c[d+A]=D<O?D:O,c[d+A+3]=I>B?I:B}return C}}}function dn(s,t,e,n,i){let r,o,a,c,l,u,h=1/e.direction.x,d=1/e.direction.y,f=1/e.direction.z,p=e.origin.x,x=e.origin.y,m=e.origin.z,g=t[s],y=t[s+3],M=t[s+1],v=t[s+3+1],b=t[s+2],w=t[s+3+2];return h>=0?(r=(g-p)*h,o=(y-p)*h):(r=(y-p)*h,o=(g-p)*h),d>=0?(a=(M-x)*d,c=(v-x)*d):(a=(v-x)*d,c=(M-x)*d),r>c||a>o||((a>r||isNaN(r))&&(r=a),(c<o||isNaN(o))&&(o=c),f>=0?(l=(b-m)*f,u=(w-m)*f):(l=(w-m)*f,u=(b-m)*f),r>u||l>o)?!1:((l>r||r!==r)&&(r=l),(u<o||o!==o)&&(o=u),r<=i&&o>=n)}function og(s,t,e,n,i,r,o,a){let{geometry:c,_indirectBuffer:l}=s;for(let u=n,h=n+i;u<h;u++){let d=l?l[u]:u;eo(c,t,e,d,r,o,a)}}function ag(s,t,e,n,i,r,o){let{geometry:a,_indirectBuffer:c}=s,l=1/0,u=null;for(let h=n,d=n+i;h<d;h++){let f;f=eo(a,t,e,c?c[h]:h,null,r,o),f&&f.distance<l&&(u=f,l=f.distance)}return u}function cg(s,t,e,n,i,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let u=s,h=t+s;u<h;u++){let d;if(d=e.resolveTriangleIndex(u),ve(o,d*3,c,l),o.needsUpdate=!0,n(o,d,i,r))return!0}return!1}function lg(s,t,e,n,i,r,o){qt.setBuffer(s._roots[t]),dn(0,qt.float32Array,n,r,o)&&rd(0,s,e,n,i,r,o),qt.clearBuffer()}function rd(s,t,e,n,i,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=qt,u=s*2;if(jt(u,c)){let d=le(s,l),f=de(u,c);ng(t,e,n,d,f,i,r,o)}else{let d=se(s);dn(d,a,n,r,o)&&rd(d,t,e,n,i,r,o);let f=re(s,l);dn(f,a,n,r,o)&&rd(f,t,e,n,i,r,o)}}var zM=["x","y","z"];function ug(s,t,e,n,i,r){qt.setBuffer(s._roots[t]);let o=null;return dn(0,qt.float32Array,n,i,r)&&(o=od(0,s,e,n,i,r)),qt.clearBuffer(),o}function od(s,t,e,n,i,r){let{float32Array:o,uint16Array:a,uint32Array:c}=qt,l=s*2;if(jt(l,a)){let h=le(s,c),d=de(l,a);return ig(t,e,n,h,d,i,r)}else{let h=Yr(s,c),d=zM[h],p=n.direction[d]>=0,x,m;p?(x=se(s),m=re(s,c)):(x=re(s,c),m=se(s));let y=dn(x,o,n,i,r)?od(x,t,e,n,i,r):null;if(y){let b=y.point[d];if(p?b<=o[m+h]:b>=o[m+h+3])return y}let v=dn(m,o,n,i,r)?od(m,t,e,n,i,r):null;return y&&v?y.distance<=v.distance?y:v:y||v||null}}var Bl=new ie,no=new nn,io=new nn,pa=new xt,hg=new Ne,kl=new Ne;function dg(s,t,e,n){qt.setBuffer(s._roots[t]);let i=ad(0,s,e,n);return qt.clearBuffer(),i}function ad(s,t,e,n,i=null){let{float32Array:r,uint16Array:o,uint32Array:a}=qt,c=s*2;if(i===null&&(e.boundingBox||e.computeBoundingBox(),hg.set(e.boundingBox.min,e.boundingBox.max,n),i=hg),jt(c,o)){let u=t.geometry,h=u.index,d=u.attributes.position,f=e.index,p=e.attributes.position,x=le(s,a),m=de(c,o);if(pa.copy(n).invert(),e.boundsTree)return ge(s,r,kl),kl.matrix.copy(pa),kl.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:y=>kl.intersectsBox(y),intersectsTriangle:y=>{y.a.applyMatrix4(n),y.b.applyMatrix4(n),y.c.applyMatrix4(n),y.needsUpdate=!0;for(let M=x*3,v=(m+x)*3;M<v;M+=3)if(ve(io,M,h,d),io.needsUpdate=!0,y.intersectsTriangle(io))return!0;return!1}});{let g=us(e);for(let y=x*3,M=(m+x)*3;y<M;y+=3){ve(no,y,h,d),no.a.applyMatrix4(pa),no.b.applyMatrix4(pa),no.c.applyMatrix4(pa),no.needsUpdate=!0;for(let v=0,b=g*3;v<b;v+=3)if(ve(io,v,f,p),io.needsUpdate=!0,no.intersectsTriangle(io))return!0}}}else{let u=se(s),h=re(s,a);return ge(u,r,Bl),!!(i.intersectsBox(Bl)&&ad(u,t,e,n,i)||(ge(h,r,Bl),i.intersectsBox(Bl)&&ad(h,t,e,n,i)))}}var zl=new xt,cd=new Ne,ma=new Ne,VM=new N,HM=new N,GM=new N,WM=new N;function fg(s,t,e,n={},i={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),cd.set(t.boundingBox.min,t.boundingBox.max,e),cd.needsUpdate=!0;let a=s.geometry,c=a.attributes.position,l=a.index,u=t.attributes.position,h=t.index,d=vn.getPrimitive(),f=vn.getPrimitive(),p=VM,x=HM,m=null,g=null;i&&(m=GM,g=WM);let y=1/0,M=null,v=null;return zl.copy(e).invert(),ma.matrix.copy(zl),s.shapecast({boundsTraverseOrder:b=>cd.distanceToBox(b),intersectsBounds:(b,w,_)=>_<y&&_<o?(w&&(ma.min.copy(b.min),ma.max.copy(b.max),ma.needsUpdate=!0),!0):!1,intersectsRange:(b,w)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:S=>ma.distanceToBox(S),intersectsBounds:(S,C,A)=>A<y&&A<o,intersectsRange:(S,C)=>{for(let A=S,R=S+C;A<R;A++){ve(f,3*A,h,u),f.a.applyMatrix4(e),f.b.applyMatrix4(e),f.c.applyMatrix4(e),f.needsUpdate=!0;for(let P=b,D=b+w;P<D;P++){ve(d,3*P,l,c),d.needsUpdate=!0;let I=d.distanceToTriangle(f,p,m);if(I<y&&(x.copy(p),g&&g.copy(m),y=I,M=P,v=A),I<r)return!0}}}});{let _=us(t);for(let S=0,C=_;S<C;S++){ve(f,3*S,h,u),f.a.applyMatrix4(e),f.b.applyMatrix4(e),f.c.applyMatrix4(e),f.needsUpdate=!0;for(let A=b,R=b+w;A<R;A++){ve(d,3*A,l,c),d.needsUpdate=!0;let P=d.distanceToTriangle(f,p,m);if(P<y&&(x.copy(p),g&&g.copy(m),y=P,M=A,v=S),P<r)return!0}}}}}),vn.releasePrimitive(d),vn.releasePrimitive(f),y===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=y,n.faceIndex=M,i&&(i.point?i.point.copy(g):i.point=g.clone(),i.point.applyMatrix4(zl),x.applyMatrix4(zl),i.distance=x.sub(i.point).length(),i.faceIndex=v),n)}function pg(s,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=s.geometry,n=e.index?e.index.array:null,i=e.attributes.position,r,o,a,c,l=0,u=s._roots;for(let d=0,f=u.length;d<f;d++)r=u[d],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(d,f,p=!1){let x=d*2;if(jt(x,a)){let m=le(d,o),g=de(x,a),y=1/0,M=1/0,v=1/0,b=-1/0,w=-1/0,_=-1/0;for(let S=m,C=m+g;S<C;S++){let A=3*s.resolveTriangleIndex(S);for(let R=0;R<3;R++){let P=A+R;P=n?n[P]:P;let D=i.getX(P),I=i.getY(P),O=i.getZ(P);D<y&&(y=D),D>b&&(b=D),I<M&&(M=I),I>w&&(w=I),O<v&&(v=O),O>_&&(_=O)}}return c[d+0]!==y||c[d+1]!==M||c[d+2]!==v||c[d+3]!==b||c[d+4]!==w||c[d+5]!==_?(c[d+0]=y,c[d+1]=M,c[d+2]=v,c[d+3]=b,c[d+4]=w,c[d+5]=_,!0):!1}else{let m=se(d),g=re(d,o),y=p,M=!1,v=!1;if(t){if(!y){let A=m/8+f/32,R=g/8+f/32;M=t.has(A),v=t.has(R),y=!M&&!v}}else M=!0,v=!0;let b=y||M,w=y||v,_=!1;b&&(_=h(m,f,y));let S=!1;w&&(S=h(g,f,y));let C=_||S;if(C)for(let A=0;A<3;A++){let R=m+A,P=g+A,D=c[R],I=c[R+3],O=c[P],B=c[P+3];c[d+A]=D<O?D:O,c[d+A+3]=I>B?I:B}return C}}}function mg(s,t,e,n,i,r,o){qt.setBuffer(s._roots[t]),dn(0,qt.float32Array,n,r,o)&&ld(0,s,e,n,i,r,o),qt.clearBuffer()}function ld(s,t,e,n,i,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=qt,u=s*2;if(jt(u,c)){let d=le(s,l),f=de(u,c);og(t,e,n,d,f,i,r,o)}else{let d=se(s);dn(d,a,n,r,o)&&ld(d,t,e,n,i,r,o);let f=re(s,l);dn(f,a,n,r,o)&&ld(f,t,e,n,i,r,o)}}var XM=["x","y","z"];function gg(s,t,e,n,i,r){qt.setBuffer(s._roots[t]);let o=null;return dn(0,qt.float32Array,n,i,r)&&(o=ud(0,s,e,n,i,r)),qt.clearBuffer(),o}function ud(s,t,e,n,i,r){let{float32Array:o,uint16Array:a,uint32Array:c}=qt,l=s*2;if(jt(l,a)){let h=le(s,c),d=de(l,a);return ag(t,e,n,h,d,i,r)}else{let h=Yr(s,c),d=XM[h],p=n.direction[d]>=0,x,m;p?(x=se(s),m=re(s,c)):(x=re(s,c),m=se(s));let y=dn(x,o,n,i,r)?ud(x,t,e,n,i,r):null;if(y){let b=y.point[d];if(p?b<=o[m+h]:b>=o[m+h+3])return y}let v=dn(m,o,n,i,r)?ud(m,t,e,n,i,r):null;return y&&v?y.distance<=v.distance?y:v:y||v||null}}var Vl=new ie,so=new nn,ro=new nn,ga=new xt,xg=new Ne,Hl=new Ne;function _g(s,t,e,n){qt.setBuffer(s._roots[t]);let i=hd(0,s,e,n);return qt.clearBuffer(),i}function hd(s,t,e,n,i=null){let{float32Array:r,uint16Array:o,uint32Array:a}=qt,c=s*2;if(i===null&&(e.boundingBox||e.computeBoundingBox(),xg.set(e.boundingBox.min,e.boundingBox.max,n),i=xg),jt(c,o)){let u=t.geometry,h=u.index,d=u.attributes.position,f=e.index,p=e.attributes.position,x=le(s,a),m=de(c,o);if(ga.copy(n).invert(),e.boundsTree)return ge(s,r,Hl),Hl.matrix.copy(ga),Hl.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:y=>Hl.intersectsBox(y),intersectsTriangle:y=>{y.a.applyMatrix4(n),y.b.applyMatrix4(n),y.c.applyMatrix4(n),y.needsUpdate=!0;for(let M=x,v=m+x;M<v;M++)if(ve(ro,3*t.resolveTriangleIndex(M),h,d),ro.needsUpdate=!0,y.intersectsTriangle(ro))return!0;return!1}});{let g=us(e);for(let y=x,M=m+x;y<M;y++){let v=t.resolveTriangleIndex(y);ve(so,3*v,h,d),so.a.applyMatrix4(ga),so.b.applyMatrix4(ga),so.c.applyMatrix4(ga),so.needsUpdate=!0;for(let b=0,w=g*3;b<w;b+=3)if(ve(ro,b,f,p),ro.needsUpdate=!0,so.intersectsTriangle(ro))return!0}}}else{let u=se(s),h=re(s,a);return ge(u,r,Vl),!!(i.intersectsBox(Vl)&&hd(u,t,e,n,i)||(ge(h,r,Vl),i.intersectsBox(Vl)&&hd(h,t,e,n,i)))}}var Gl=new xt,dd=new Ne,xa=new Ne,qM=new N,YM=new N,KM=new N,ZM=new N;function yg(s,t,e,n={},i={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),dd.set(t.boundingBox.min,t.boundingBox.max,e),dd.needsUpdate=!0;let a=s.geometry,c=a.attributes.position,l=a.index,u=t.attributes.position,h=t.index,d=vn.getPrimitive(),f=vn.getPrimitive(),p=qM,x=YM,m=null,g=null;i&&(m=KM,g=ZM);let y=1/0,M=null,v=null;return Gl.copy(e).invert(),xa.matrix.copy(Gl),s.shapecast({boundsTraverseOrder:b=>dd.distanceToBox(b),intersectsBounds:(b,w,_)=>_<y&&_<o?(w&&(xa.min.copy(b.min),xa.max.copy(b.max),xa.needsUpdate=!0),!0):!1,intersectsRange:(b,w)=>{if(t.boundsTree){let _=t.boundsTree;return _.shapecast({boundsTraverseOrder:S=>xa.distanceToBox(S),intersectsBounds:(S,C,A)=>A<y&&A<o,intersectsRange:(S,C)=>{for(let A=S,R=S+C;A<R;A++){let P=_.resolveTriangleIndex(A);ve(f,3*P,h,u),f.a.applyMatrix4(e),f.b.applyMatrix4(e),f.c.applyMatrix4(e),f.needsUpdate=!0;for(let D=b,I=b+w;D<I;D++){let O=s.resolveTriangleIndex(D);ve(d,3*O,l,c),d.needsUpdate=!0;let B=d.distanceToTriangle(f,p,m);if(B<y&&(x.copy(p),g&&g.copy(m),y=B,M=D,v=A),B<r)return!0}}}})}else{let _=us(t);for(let S=0,C=_;S<C;S++){ve(f,3*S,h,u),f.a.applyMatrix4(e),f.b.applyMatrix4(e),f.c.applyMatrix4(e),f.needsUpdate=!0;for(let A=b,R=b+w;A<R;A++){let P=s.resolveTriangleIndex(A);ve(d,3*P,l,c),d.needsUpdate=!0;let D=d.distanceToTriangle(f,p,m);if(D<y&&(x.copy(p),g&&g.copy(m),y=D,M=A,v=S),D<r)return!0}}}}}),vn.releasePrimitive(d),vn.releasePrimitive(f),y===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=y,n.faceIndex=M,i&&(i.point?i.point.copy(g):i.point=g.clone(),i.point.applyMatrix4(Gl),x.applyMatrix4(Gl),i.distance=x.sub(i.point).length(),i.faceIndex=v),n)}function fd(s,t,e){return s===null?null:(s.point.applyMatrix4(t.matrixWorld),s.distance=s.point.distanceTo(e.ray.origin),s.object=t,s)}var Wl=new Ne,Xl=new An,vg=new N,Sg=new xt,Mg=new N,pd=["getX","getY","getZ"],qs=class s extends Nl{static serialize(t,e={}){e={cloneBuffers:!0,...e};let n=t.geometry,i=t._roots,r=t._indirectBuffer,o=n.getIndex(),a={version:1,roots:null,index:null,indirectBuffer:null};return e.cloneBuffers?(a.roots=i.map(c=>c.slice()),a.index=o?o.array.slice():null,a.indirectBuffer=r?r.slice():null):(a.roots=i,a.index=o?o.array:null,a.indirectBuffer=r),a}static deserialize(t,e,n={}){n={setIndex:!0,indirect:!!t.indirectBuffer,...n};let{index:i,roots:r,indirectBuffer:o}=t;t.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),c(r));let a=new s(e,{...n,[ca]:!0});if(a._roots=r,a._indirectBuffer=o||null,n.setIndex){let l=e.getIndex();if(l===null){let u=new ne(t.index,1,!1);e.setIndex(u)}else l.array!==i&&(l.array.set(i),l.needsUpdate=!0)}return a;function c(l){for(let u=0;u<l.length;u++){let h=l[u],d=new Uint32Array(h),f=new Uint16Array(h);for(let p=0,x=h.byteLength/32;p<x;p++){let m=8*p,g=2*m;jt(g,f)||(d[m+6]=d[m+6]/8-p)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}shiftTriangleOffsets(t){return super.shiftPrimitiveOffsets(t)}writePrimitiveBounds(t,e,n){let i=this.geometry,r=this._indirectBuffer,o=i.attributes.position,a=i.index?i.index.array:null,l=(r?r[t]:t)*3,u=l+0,h=l+1,d=l+2;a&&(u=a[u],h=a[h],d=a[d]);for(let f=0;f<3;f++){let p=o[pd[f]](u),x=o[pd[f]](h),m=o[pd[f]](d),g=p;x<g&&(g=x),m<g&&(g=m);let y=p;x>y&&(y=x),m>y&&(y=m),e[n+f]=g,e[n+f+3]=y}return e}computePrimitiveBounds(t,e,n){let i=this.geometry,r=this._indirectBuffer,o=i.attributes.position,a=i.index?i.index.array:null,c=o.normalized;if(t<0||e+t-n.offset>n.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let l=o.array,u=o.offset||0,h=3;o.isInterleavedBufferAttribute&&(h=o.data.stride);let d=["getX","getY","getZ"],f=n.offset;for(let p=t,x=t+e;p<x;p++){let g=(r?r[p]:p)*3,y=(p-f)*6,M=g+0,v=g+1,b=g+2;a&&(M=a[M],v=a[v],b=a[b]),c||(M=M*h+u,v=v*h+u,b=b*h+u);for(let w=0;w<3;w++){let _,S,C;c?(_=o[d[w]](M),S=o[d[w]](v),C=o[d[w]](b)):(_=l[M+w],S=l[v+w],C=l[b+w]);let A=_;S<A&&(A=S),C<A&&(A=C);let R=_;S>R&&(R=S),C>R&&(R=C);let P=(R-A)/2,D=w*2;n[y+D+0]=A+P,n[y+D+1]=P+(Math.abs(A)+P)*qr}}return n}raycastObject3D(t,e,n=[]){let{material:i}=t;if(i===void 0)return;Sg.copy(t.matrixWorld).invert(),Xl.copy(e.ray).applyMatrix4(Sg),Mg.setFromMatrixScale(t.matrixWorld),vg.copy(Xl.direction).multiply(Mg);let r=vg.length(),o=e.near/r,a=e.far/r;if(e.firstHitOnly===!0){let c=this.raycastFirst(Xl,i,o,a);c=fd(c,t,e),c&&n.push(c)}else{let c=this.raycast(Xl,i,o,a);for(let l=0,u=c.length;l<u;l++){let h=fd(c[l],t,e);h&&n.push(h)}}return n}refit(t=null){return(this.indirect?pg:rg)(this,t)}raycast(t,e=Dn,n=0,i=1/0){let r=this._roots,o=[],a=this.indirect?mg:lg;for(let c=0,l=r.length;c<l;c++)a(this,c,e,t,o,n,i);return o}raycastFirst(t,e=Dn,n=0,i=1/0){let r=this._roots,o=null,a=this.indirect?gg:ug;for(let c=0,l=r.length;c<l;c++){let u=a(this,c,e,t,n,i);u!=null&&(o==null||u.distance<o.distance)&&(o=u)}return o}intersectsGeometry(t,e){let n=!1,i=this._roots,r=this.indirect?_g:dg;for(let o=0,a=i.length;o<a&&(n=r(this,o,t,e),!n);o++);return n}shapecast(t){let e=vn.getPrimitive(),n=super.shapecast({...t,intersectsPrimitive:t.intersectsTriangle,scratchPrimitive:e,iterate:this.indirect?cg:sg});return vn.releasePrimitive(e),n}bvhcast(t,e,n){let{intersectsRanges:i,intersectsTriangles:r}=n,o=vn.getPrimitive(),a=this.geometry.index,c=this.geometry.attributes.position,l=vn.getPrimitive(),u=t.geometry.index,h=t.geometry.attributes.position;if(r){if(!(t instanceof s))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let d=(f,p,x,m,g,y,M,v)=>{for(let b=x,w=x+m;b<w;b++){let _=t.resolveTriangleIndex(b);ve(l,_*3,u,h),l.a.applyMatrix4(e),l.b.applyMatrix4(e),l.c.applyMatrix4(e),l.needsUpdate=!0;for(let S=f,C=f+p;S<C;S++){let A=this.resolveTriangleIndex(S);if(ve(o,A*3,a,c),o.needsUpdate=!0,r(o,l,A,_,g,y,M,v))return!0}}return!1};if(i){let f=i;i=function(p,x,m,g,y,M,v,b){return f(p,x,m,g,y,M,v,b)?!0:d(p,x,m,g,y,M,v,b)}}else i=d}return super.bvhcast(t,e,{intersectsRanges:i})}intersectsBox(t,e){return Wl.set(t.min,t.max,e),Wl.needsUpdate=!0,this.shapecast({intersectsBounds:n=>Wl.intersectsBox(n),intersectsTriangle:n=>Wl.intersectsTriangle(n)})}intersectsSphere(t){return this.shapecast({intersectsBounds:e=>t.intersectsBox(e),intersectsTriangle:e=>e.intersectsSphere(t)})}closestPointToGeometry(t,e,n={},i={},r=0,o=1/0){return(this.indirect?yg:fg)(this,t,e,n,i,r,o)}closestPointToPoint(t,e={},n=0,i=1/0){return Jm(this,t,e,n,i)}};var Ys=new N,Ks=new N,Zs=new N,bg=new $t,ql=new N,md=new N,wg=new $t,Tg=new $t,Yl=new xt,Ag=new xt;function _a(s,t){if(!s&&!t)return;let e=s.count===t.count,n=s.normalized===t.normalized,i=s.array.constructor===t.array.constructor,r=s.itemSize===t.itemSize;if(!e||!n||!i||!r)throw new Error}function ya(s,t=null){let e=s.array.constructor,n=s.normalized,i=s.itemSize,r=t===null?s.count:t;return new ne(new e(i*r),i,n)}function Rg(s,t,e=0){if(s.isInterleavedBufferAttribute){let n=s.itemSize;for(let i=0,r=s.count;i<r;i++){let o=i+e;t.setX(o,s.getX(i)),n>=2&&t.setY(o,s.getY(i)),n>=3&&t.setZ(o,s.getZ(i)),n>=4&&t.setW(o,s.getW(i))}}else{let n=t.array,i=n.constructor,r=n.BYTES_PER_ELEMENT*s.itemSize*e;new i(n.buffer,r,s.array.length).set(s.array)}}function JM(s,t,e){let n=s.elements,i=t.elements;for(let r=0,o=i.length;r<o;r++)n[r]+=i[r]*e}function Eg(s,t,e){let n=s.skeleton,i=s.geometry,r=n.bones,o=n.boneInverses;wg.fromBufferAttribute(i.attributes.skinIndex,t),Tg.fromBufferAttribute(i.attributes.skinWeight,t),Yl.elements.fill(0);for(let a=0;a<4;a++){let c=Tg.getComponent(a);if(c!==0){let l=wg.getComponent(a);Ag.multiplyMatrices(r[l].matrixWorld,o[l]),JM(Yl,Ag,c)}}return Yl.multiply(s.bindMatrix).premultiply(s.bindMatrixInverse),e.transformDirection(Yl),e}function gd(s,t,e,n,i){ql.set(0,0,0);for(let r=0,o=s.length;r<o;r++){let a=t[r],c=s[r];a!==0&&(md.fromBufferAttribute(c,n),e?ql.addScaledVector(md,a):ql.addScaledVector(md.sub(i),a))}i.add(ql)}function $M(s,t={useGroups:!1,updateIndex:!1,skipAttributes:[]},e=new ce){let n=s[0].index!==null,{useGroups:i=!1,updateIndex:r=!1,skipAttributes:o=[]}=t,a=new Set(Object.keys(s[0].attributes)),c={},l=0;e.clearGroups();for(let u=0;u<s.length;++u){let h=s[u],d=0;if(n!==(h.index!==null))throw new Error("StaticGeometryGenerator: All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.");for(let f in h.attributes){if(!a.has(f))throw new Error('StaticGeometryGenerator: All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.');c[f]===void 0&&(c[f]=[]),c[f].push(h.attributes[f]),d++}if(d!==a.size)throw new Error("StaticGeometryGenerator: Make sure all geometries have the same number of attributes.");if(i){let f;if(n)f=h.index.count;else if(h.attributes.position!==void 0)f=h.attributes.position.count;else throw new Error("StaticGeometryGenerator: The geometry must have either an index or a position attribute");e.addGroup(l,f,u),l+=f}}if(n){let u=!1;if(!e.index){let h=0;for(let d=0;d<s.length;++d)h+=s[d].index.count;e.setIndex(new ne(new Uint32Array(h),1,!1)),u=!0}if(r||u){let h=e.index,d=0,f=0;for(let p=0;p<s.length;++p){let x=s[p],m=x.index;if(o[p]!==!0)for(let g=0;g<m.count;++g)h.setX(d,m.getX(g)+f),d++;f+=x.attributes.position.count}}}for(let u in c){let h=c[u];if(!(u in e.attributes)){let p=0;for(let x in h)p+=h[x].count;e.setAttribute(u,ya(c[u][0],p))}let d=e.attributes[u],f=0;for(let p=0,x=h.length;p<x;p++){let m=h[p];o[p]!==!0&&Rg(m,d,f),f+=m.count}}return e}function jM(s,t){if(s===null||t===null)return s===t;if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function QM(s){let{index:t,attributes:e}=s;if(t)for(let n=0,i=t.count;n<i;n+=3){let r=t.getX(n),o=t.getX(n+2);t.setX(n,o),t.setX(n+2,r)}else for(let n in e){let i=e[n],r=i.itemSize;for(let o=0,a=i.count;o<a;o+=3)for(let c=0;c<r;c++){let l=i.getComponent(o,c),u=i.getComponent(o+2,c);i.setComponent(o,c,u),i.setComponent(o+2,c,l)}}return s}var xd=class{constructor(t){this.matrixWorld=new xt,this.geometryHash=null,this.boneMatrices=null,this.primitiveCount=-1,this.mesh=t,this.update()}update(){let t=this.mesh,e=t.geometry,n=t.skeleton,i=(e.index?e.index.count:e.attributes.position.count)/3;if(this.matrixWorld.copy(t.matrixWorld),this.geometryHash=e.attributes.position.version,this.primitiveCount=i,n){n.boneTexture||n.computeBoneTexture(),n.update();let r=n.boneMatrices;!this.boneMatrices||this.boneMatrices.length!==r.length?this.boneMatrices=r.slice():this.boneMatrices.set(r)}else this.boneMatrices=null}didChange(){let t=this.mesh,e=t.geometry,n=(e.index?e.index.count:e.attributes.position.count)/3;return!(this.matrixWorld.equals(t.matrixWorld)&&this.geometryHash===e.attributes.position.version&&jM(t.skeleton&&t.skeleton.boneMatrices||null,this.boneMatrices)&&this.primitiveCount===n)}},Kl=class{constructor(t){Array.isArray(t)||(t=[t]);let e=[];t.forEach(n=>{n.traverseVisible(i=>{i.isMesh&&e.push(i)})}),this.meshes=e,this.useGroups=!0,this.applyWorldTransforms=!0,this.attributes=["position","normal","color","tangent","uv","uv2"],this._intermediateGeometry=new Array(e.length).fill().map(()=>new ce),this._diffMap=new WeakMap}getMaterials(){let t=[];return this.meshes.forEach(e=>{Array.isArray(e.material)?t.push(...e.material):t.push(e.material)}),t}generate(t=new ce){let e=[],{meshes:n,useGroups:i,_intermediateGeometry:r,_diffMap:o}=this;for(let a=0,c=n.length;a<c;a++){let l=n[a],u=r[a],h=o.get(l);!h||h.didChange(l)?(this._convertToStaticGeometry(l,u),e.push(!1),h?h.update():o.set(l,new xd(l))):e.push(!0)}if(r.length===0){t.setIndex(null);let a=t.attributes;for(let c in a)t.deleteAttribute(c);for(let c in this.attributes)t.setAttribute(this.attributes[c],new ne(new Float32Array(0),4,!1))}else $M(r,{useGroups:i,skipAttributes:e},t);for(let a in t.attributes)t.attributes[a].needsUpdate=!0;return t}_convertToStaticGeometry(t,e=new ce){let n=t.geometry,i=this.applyWorldTransforms,r=this.attributes.includes("normal"),o=this.attributes.includes("tangent"),a=n.attributes,c=e.attributes;!e.index&&n.index&&(e.index=n.index.clone()),c.position||e.setAttribute("position",ya(a.position)),r&&!c.normal&&a.normal&&e.setAttribute("normal",ya(a.normal)),o&&!c.tangent&&a.tangent&&e.setAttribute("tangent",ya(a.tangent)),_a(n.index,e.index),_a(a.position,c.position),r&&_a(a.normal,c.normal),o&&_a(a.tangent,c.tangent);let l=a.position,u=r?a.normal:null,h=o?a.tangent:null,d=n.morphAttributes.position,f=n.morphAttributes.normal,p=n.morphAttributes.tangent,x=n.morphTargetsRelative,m=t.morphTargetInfluences,g=new Ut;g.getNormalMatrix(t.matrixWorld),n.index&&e.index.array.set(n.index.array);for(let y=0,M=a.position.count;y<M;y++)Ys.fromBufferAttribute(l,y),u&&Ks.fromBufferAttribute(u,y),h&&(bg.fromBufferAttribute(h,y),Zs.fromBufferAttribute(h,y)),m&&(d&&gd(d,m,x,y,Ys),f&&gd(f,m,x,y,Ks),p&&gd(p,m,x,y,Zs)),t.isSkinnedMesh&&(t.applyBoneTransform(y,Ys),u&&Eg(t,y,Ks),h&&Eg(t,y,Zs)),i&&Ys.applyMatrix4(t.matrixWorld),c.position.setXYZ(y,Ys.x,Ys.y,Ys.z),u&&(i&&Ks.applyNormalMatrix(g),c.normal.setXYZ(y,Ks.x,Ks.y,Ks.z)),h&&(i&&Zs.transformDirection(t.matrixWorld),c.tangent.setXYZW(y,Zs.x,Zs.y,Zs.z,bg.w));for(let y in this.attributes){let M=this.attributes[y];M==="position"||M==="tangent"||M==="normal"||!(M in a)||(c[M]||e.setAttribute(M,ya(a[M])),_a(a[M],c[M]),Rg(a[M],c[M]))}return t.matrixWorld.determinant()<0&&QM(e),e}};function Cg({position:s,index:t}){let e=new ce;return e.setAttribute("position",new ne(s,3)),e.setIndex(new ne(t,1)),e}var Zl=class s{constructor(t,e){this.spec=t;let[n,i]=t.shape_zx;if(e.byteLength!==7*n*i)throw Error("\u9AD8\u7A0B\u5C42\u957F\u5EA6\u4E0D\u7B26");this.heights=new Int16Array(e,0,n*i*3),this.views=new Uint8Array(e,6*n*i,n*i)}at(t,e){let{shape_zx:[n,i],voxel_m:r,origin_voxel_xz:[o,a],nodata:c}=this.spec,l=Math.floor(t/r)-o,u=Math.floor(e/r)-a;if(l<0||u<0||l>=i||u>=n)return null;let h=l+u*i,d=f=>this.heights[h+i*n*f]===c?null:this.heights[h+i*n*f]/100;return{floor:d(0),top:d(1),crown:d(2),views:this.views[h]}}static async load(t,e){let n=await fetch(t+e.url);if(!n.ok)throw Error("\u65E0\u6CD5\u8BFB\u53D6\u5B9E\u666F\u9AD8\u7A0B");let i=await n.arrayBuffer(),r=await crypto.subtle.digest("SHA-256",i);if(Array.from(new Uint8Array(r),a=>a.toString(16).padStart(2,"0")).join("")!==e.sha256)throw Error("\u9AD8\u7A0B\u5C42\u4E0E\u8DEF\u5F84\u6807\u5B9A\u8BB0\u5F55\u4E0D\u5339\u914D");let o=await new Response(new Blob([i]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();return new s(e,o)}};var tb=new N(0,-1,0),Pg=.235,_d=.355,Ig=.49,oo=(s,t,e)=>new N(s,t,e);function Jl(s,t,e=Pg,n=1.72){let i=new Qe(oo(t.x,t.y+e+_d,t.z),oo(t.x,t.y+n-e,t.z)),r=new ie().setFromPoints([i.start,i.end]).expandByScalar(e),o=new N,a=new N;return s.shapecast({intersectsBounds:c=>c.intersectsBox(r),intersectsTriangle:c=>c.closestPointToSegment(i,o,a)<e-1e-4})}var $l=class s{constructor(t,e,n=[],i){this.park=e,this.grids=n,this.bvh=i?qs.deserialize(i,t,{setIndex:!1}):new qs(t),t.boundsTree=this.bvh,this.mesh=new Te(t,new _n({side:Le,colorWrite:!1,depthWrite:!1})),this.mesh.name="park_gs_collider",this.mesh.visible=!1,this.depthScene=new Kn,this.occluder=new Te(t,new _n({colorWrite:!1,side:Le,depthWrite:!0})),this.occluder.name="tsdf_depth_only",this.depthScene.add(this.occluder),this.water=e.data.coordinate_system.water_level_y_m}static async load(t,e,n=!1){let{grids:i,surface_sha256:r}=e.data.survey,o=new Promise((h,d)=>{let f=new Worker(new URL("volume-worker.js",import.meta.url),{type:"module"});f.onmessage=({data:p})=>{f.terminate(),p.error?d(Error(p.error)):h(p)},f.onerror=p=>{f.terminate(),d(Error(p.message))},f.postMessage({url:t+"park_gs_collider.glb",bvhUrl:n?t+"park_gs_collider.bvh":null,hash:r})}),[{position:a,index:c,bvh:l},u]=await Promise.all([o,Promise.all(Object.values(i).sort((h,d)=>h.voxel_m-d.voxel_m).map(h=>Zl.load(t,h)))]);return new s(Cg({position:a,index:l.index??c}),e,u,l)}at(t,e){let n;for(let i of this.grids){let r=i.at(t,e);if(r?.floor!=null)return r;r?.top!=null&&!n&&(n=r)}return n??null}pick(t,e=1700){return this.bvh.raycastFirst(t,Le,.04,e)??null}ground(t,e,n=.5,i=.9,r=1.25){let o=new An(oo(t,n+i,e),tb),a=this.bvh.raycast(o,Le,0,i+r),c=null,l=1/0;for(let u of a){let h=u.point.y;h<=this.water+.47||Math.abs(u.face.normal.y)<.55||Math.abs(h-n)<l&&(c=u.point,l=Math.abs(h-n))}return c}blocked(t,e){for(let n of this.park.spans){let i=n.projection(e.x,e.z);if(!n.onDeck(i))continue;let r=n.lateral(e.x,e.z);if(!(r>n.width_m/2+.65)){if(r>n.width_m/2-Pg)return"rail";if(this.park.closed.has(n.id)){let o=n.projection(t.x,t.z);if(!n.onDeck(o)||n.lateral(t.x,t.z)>n.width_m/2||Math.abs(i-.5)<Math.abs(o-.5))return"closed"}}}return null}step(t,e){let n=t.clone(),i=Math.max(1,Math.ceil(Math.hypot(e.x,e.z)/.13));for(let r=0;r<i;r++){let o=oo(n.x+e.x/i,n.y,n.z+e.z/i),a=this.blocked(n,o);if(a)return{point:n,blocked:a};let c=this.ground(o.x,o.z,n.y,_d,Ig);if(!c)return{point:n,blocked:"unobserved"};if(Jl(this.bvh,c))return{point:n,blocked:"obstacle"};n.copy(c)}return{point:n,blocked:null}}landing(t,e=4){let[n,i,r]=t;for(let o=0;o<=e*8;o++){let a=o/8;for(let c=0;c<(o?12:1);c++){let l=n+Math.cos(c*Math.PI/6)*a,u=r+Math.sin(c*Math.PI/6)*a,h=this.at(l,u),d=h?.floor!=null&&Math.abs(i-h.floor)<1.2?h.floor:i,f=this.ground(l,u,d);if(!(!f||this.blocked(oo(n,i,r),f)||Jl(this.bvh,f))&&[[-.32,0],[.32,0],[0,.32],[0,-.32]].every(([p,x])=>this.ground(l+p,u+x,f.y,_d,Ig)))return f}}return null}project(t){let e=[],n=this.park.nodes,i=0,r=0;for(let o of t.edges){let a=o.fromXYZ??n[o.from].three,c=n[o.to].three,l=Math.max(1,Math.ceil(Math.hypot(a[0]-c[0],a[2]-c[2])/.46)),u=o.observation?.heights_m,h=o.bridge_id&&o.from.endsWith("_B")||o.bridge_id&&o.to.endsWith("_A");for(let d=e.length?1:0;d<=l;d++){let f=d/l,p=a[0]+(c[0]-a[0])*f,x=a[2]+(c[2]-a[2])*f,g=(u?.length&&!o.retreat?u[Math.round((h?1-f:f)*(u.length-1))]:null)??a[1]+(c[1]-a[1])*f,y=this.ground(p,x,g,.74,.8),M=y??oo(p,g,x);e.length&&(i+=Math.hypot(M.x-e.at(-1).point.x,M.z-e.at(-1).point.z)),y&&r++,e.push({point:M,measured:!!y,s:i,to:o.to})}}return new yd(e,i,r)}},yd=class{constructor(t,e,n){this.path=t,this.length=e,this.observed=n,this.percent=t.length?Math.round(100*n/t.length):0}at(t){let e=this.path;if(!e.length)return null;if(t<=0)return{...e[0],point:e[0].point.clone()};if(t>=this.length)return{...e.at(-1),point:e.at(-1).point.clone()};let n=0,i=e.length-1;for(;i-n>1;){let c=n+i>>1;e[c].s<t?n=c:i=c}let r=e[n],o=e[i],a=(t-r.s)/Math.max(1e-4,o.s-r.s);return{s:t,point:r.point.clone().lerp(o.point,a),measured:r.measured&&o.measured,to:o.to}}};function vd(s,t){if(t===Sh)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(t===Hr||t===ia){let e=s.getIndex();if(e===null){let r=[],o=s.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);s.setIndex(r),e=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=e.count-2,i=[];if(t===Hr)for(let r=1;r<=n;r++)i.push(e.getX(0)),i.push(e.getX(r)),i.push(e.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(e.getX(r)),i.push(e.getX(r+1)),i.push(e.getX(r+2))):(i.push(e.getX(r+2)),i.push(e.getX(r+1)),i.push(e.getX(r)));return i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),s}function Lg(s){let t=new Map,e=new Map,n=s.clone();return Ng(s,n,function(i,r){t.set(r,i),e.set(i,r)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let r=i,o=t.get(i),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(c){return e.get(c)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Ng(s,t,e){e(s,t);for(let n=0;n<s.children.length;n++)Ng(s.children[n],t.children[n],e)}var jl=class extends Ln{constructor(t){super(t),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new Ed(e)}),this.register(function(e){return new Rd(e)}),this.register(function(e){return new Cd(e)}),this.register(function(e){return new Bd(e)}),this.register(function(e){return new kd(e)}),this.register(function(e){return new zd(e)}),this.register(function(e){return new Pd(e)}),this.register(function(e){return new Ld(e)}),this.register(function(e){return new Nd(e)}),this.register(function(e){return new Dd(e)}),this.register(function(e){return new Ad(e)}),this.register(function(e){return new Ud(e)}),this.register(function(e){return new Id(e)}),this.register(function(e){return new Od(e)}),this.register(function(e){return new Fd(e)}),this.register(function(e){return new wd(e)}),this.register(function(e){return new Ql(e,Xt.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new Ql(e,Xt.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new Vd(e)})}load(t,e,n,i){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let l=Nn.extractUrlBase(t);o=Nn.resolveURL(l,this.path)}else o=Nn.extractUrlBase(t);this.manager.itemStart(t);let a=function(l){i?i(l):console.error(l),r.manager.itemError(t),r.manager.itemEnd(t)},c=new pi(this.manager);c.setPriority(this.priority),c.setCache(this.cache),c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(t,function(l){try{r.parse(l,o,function(u){e(u),r.manager.itemEnd(t)},a)}catch(u){a(u)}},n,a)}setDRACOLoader(t){return this.dracoLoader=t,this}setKTX2Loader(t){return this.ktx2Loader=t,this}setMeshoptDecoder(t){return this.meshoptDecoder=t,this}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}parse(t,e,n,i){let r,o={},a={},c=new TextDecoder;if(typeof t=="string")r=JSON.parse(t);else if(t instanceof ArrayBuffer)if(c.decode(new Uint8Array(t,0,4))===Bg){try{o[Xt.KHR_BINARY_GLTF]=new Hd(t)}catch(h){i&&i(h);return}r=JSON.parse(o[Xt.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(t));else r=t;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new Zd(r,{path:e||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let h=this.pluginCallbacks[u](l);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[h.name]=h,o[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let h=r.extensionsUsed[u],d=r.extensionsRequired||[];switch(h){case Xt.KHR_MATERIALS_UNLIT:o[h]=new Td;break;case Xt.KHR_DRACO_MESH_COMPRESSION:o[h]=new Gd(r,this.dracoLoader);break;case Xt.KHR_TEXTURE_TRANSFORM:o[h]=new Wd;break;case Xt.KHR_MESH_QUANTIZATION:o[h]=new Xd;break;default:d.indexOf(h)>=0&&a[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}l.setExtensions(o),l.setPlugins(a),l.parse(n,i)}parseAsync(t,e){let n=this;return new Promise(function(i,r){n.parse(t,e,i,r)})}};function eb(){let s={};return{get:function(t){return s[t]},add:function(t,e){s[t]=e},remove:function(t){delete s[t]},removeAll:function(){s={}}}}function Ce(s,t,e){let n=s.json.materials[t];return n.extensions&&n.extensions[e]?n.extensions[e]:null}var Xt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},wd=class{constructor(t){this.parser=t,this.name=Xt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let t=this.parser,e=this.parser.json.nodes||[];for(let n=0,i=e.length;n<i;n++){let r=e[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&t._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(t){let e=this.parser,n="light:"+t,i=e.cache.get(n);if(i)return i;let r=e.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[t],l,u=new Et(16777215);c.color!==void 0&&u.setRGB(c.color[0],c.color[1],c.color[2],He);let h=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Fs(u),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Ds(u),l.distance=h;break;case"spot":l=new qo(u),l.distance=h,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),Si(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=e.createUniqueName(c.name||"light_"+t),i=Promise.resolve(l),e.cache.add(n,i),i}getDependency(t,e){if(t==="light")return this._loadLight(e)}createNodeAttachment(t){let e=this,n=this.parser,r=n.json.nodes[t],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(e.cache,a,c)})}},Td=class{constructor(){this.name=Xt.KHR_MATERIALS_UNLIT}getMaterialType(){return _n}extendParams(t,e,n){let i=[];t.color=new Et(1,1,1),t.opacity=1;let r=e.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;t.color.setRGB(o[0],o[1],o[2],He),t.opacity=o[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(t,"map",r.baseColorTexture,he))}return Promise.all(i)}},Ad=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);return n===null||n.emissiveStrength!==void 0&&(e.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},Ed=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_CLEARCOAT}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0&&(e.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&i.push(this.parser.assignTexture(e,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(e.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(e,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(i.push(this.parser.assignTexture(e,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;e.clearcoatNormalScale=new Ct(r,r)}return Promise.all(i)}},Rd=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return e.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(e,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(i)}},Cd=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_DISPERSION}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);return n===null||(e.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Id=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return n.iridescenceFactor!==void 0&&(e.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&i.push(this.parser.assignTexture(e,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(e.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(e.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(e.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&i.push(this.parser.assignTexture(e,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(i)}},Pd=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_SHEEN}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];if(e.sheenColor=new Et(0,0,0),e.sheenRoughness=0,e.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;e.sheenColor.setRGB(r[0],r[1],r[2],He)}return n.sheenRoughnessFactor!==void 0&&(e.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&i.push(this.parser.assignTexture(e,"sheenColorMap",n.sheenColorTexture,he)),n.sheenRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(e,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(i)}},Ld=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_TRANSMISSION}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return n.transmissionFactor!==void 0&&(e.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&i.push(this.parser.assignTexture(e,"transmissionMap",n.transmissionTexture)),Promise.all(i)}},Nd=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_VOLUME}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];e.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&i.push(this.parser.assignTexture(e,"thicknessMap",n.thicknessTexture)),e.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return e.attenuationColor=new Et().setRGB(r[0],r[1],r[2],He),Promise.all(i)}},Dd=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_IOR}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);return n===null||(e.ior=n.ior!==void 0?n.ior:1.5,e.ior===0&&(e.ior=1e3)),Promise.resolve()}},Ud=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_SPECULAR}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];e.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&i.push(this.parser.assignTexture(e,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return e.specularColor=new Et().setRGB(r[0],r[1],r[2],He),n.specularColorTexture!==void 0&&i.push(this.parser.assignTexture(e,"specularColorMap",n.specularColorTexture,he)),Promise.all(i)}},Fd=class{constructor(t){this.parser=t,this.name=Xt.EXT_MATERIALS_BUMP}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return e.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&i.push(this.parser.assignTexture(e,"bumpMap",n.bumpTexture)),Promise.all(i)}},Od=class{constructor(t){this.parser=t,this.name=Xt.KHR_MATERIALS_ANISOTROPY}getMaterialType(t){return Ce(this.parser,t,this.name)!==null?yn:null}extendMaterialParams(t,e){let n=Ce(this.parser,t,this.name);if(n===null)return Promise.resolve();let i=[];return n.anisotropyStrength!==void 0&&(e.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(e.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&i.push(this.parser.assignTexture(e,"anisotropyMap",n.anisotropyTexture)),Promise.all(i)}},Bd=class{constructor(t){this.parser=t,this.name=Xt.KHR_TEXTURE_BASISU}loadTexture(t){let e=this.parser,n=e.json,i=n.textures[t];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],o=e.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return e.loadTextureImage(t,r.source,o)}},kd=class{constructor(t){this.parser=t,this.name=Xt.EXT_TEXTURE_WEBP}loadTexture(t){let e=this.name,n=this.parser,i=n.json,r=i.textures[t];if(!r.extensions||!r.extensions[e])return null;let o=r.extensions[e],a=i.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(t,o.source,c)}},zd=class{constructor(t){this.parser=t,this.name=Xt.EXT_TEXTURE_AVIF}loadTexture(t){let e=this.name,n=this.parser,i=n.json,r=i.textures[t];if(!r.extensions||!r.extensions[e])return null;let o=r.extensions[e],a=i.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(t,o.source,c)}},Ql=class{constructor(t,e){this.name=e,this.parser=t}loadBufferView(t){let e=this.parser.json,n=e.bufferViews[t];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(e.extensionsRequired&&e.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let c=i.byteOffset||0,l=i.byteLength||0,u=i.count,h=i.byteStride,d=new Uint8Array(a,c,l);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(u,h,d,i.mode,i.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(u*h);return o.decodeGltfBuffer(new Uint8Array(f),u,h,d,i.mode,i.filter),f})})}else return null}},Vd=class{constructor(t){this.name=Xt.EXT_MESH_GPU_INSTANCING,this.parser=t}createNodeMesh(t){let e=this.parser.json,n=e.nodes[t];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=e.meshes[n.mesh];for(let l of i.primitives)if(l.mode!==$n.TRIANGLES&&l.mode!==$n.TRIANGLE_STRIP&&l.mode!==$n.TRIANGLE_FAN&&l.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],c={};for(let l in o)a.push(this.parser.getDependency("accessor",o[l]).then(u=>(c[l]=u,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(t)),Promise.all(a).then(l=>{let u=l.pop(),h=u.isGroup?u.children:[u],d=l[0].count,f=[];for(let p of h){let x=new xt,m=new N,g=new Ze,y=new N(1,1,1),M=new Rs(p.geometry,p.material,d);for(let b=0;b<d;b++)c.TRANSLATION&&m.fromBufferAttribute(c.TRANSLATION,b),c.ROTATION&&g.fromBufferAttribute(c.ROTATION,b),c.SCALE&&y.fromBufferAttribute(c.SCALE,b),M.setMatrixAt(b,x.compose(m,g,y));let v=null;for(let b in c)if(b==="_COLOR_0"){let w=c[b];M.instanceColor=new si(w.array,w.itemSize,w.normalized)}else if(b!=="TRANSLATION"&&b!=="ROTATION"&&b!=="SCALE"){if(v===null){let _=M.geometry;v=new ce,v.name=_.name;for(let S in _.attributes)v.setAttribute(S,_.attributes[S]);for(let S in _.morphAttributes)v.morphAttributes[S]=_.morphAttributes[S];_.index!==null&&v.setIndex(_.index),v.morphTargetsRelative=_.morphTargetsRelative;for(let S of _.groups)v.addGroup(S.start,S.count,S.materialIndex);_.boundingBox!==null&&(v.boundingBox=_.boundingBox.clone()),_.boundingSphere!==null&&(v.boundingSphere=_.boundingSphere.clone()),v.drawRange.start=_.drawRange.start,v.drawRange.count=_.drawRange.count,v.userData=Object.assign({},_.userData),M.geometry=v}let w=c[b];v.setAttribute(b,new si(w.array,w.itemSize,w.normalized))}we.prototype.copy.call(M,p),this.parser.assignFinalMaterial(M),f.push(M)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}},Bg="glTF",va=12,Dg={JSON:1313821514,BIN:5130562},Hd=class{constructor(t){this.name=Xt.KHR_BINARY_GLTF,this.content=null,this.body=null;let e=new DataView(t,0,va),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(t.slice(0,4))),version:e.getUint32(4,!0),length:e.getUint32(8,!0)},this.header.magic!==Bg)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-va,r=new DataView(t,va),o=0;for(;o<i;){let a=r.getUint32(o,!0);o+=4;let c=r.getUint32(o,!0);if(o+=4,c===Dg.JSON){let l=new Uint8Array(t,va+o,a);this.content=n.decode(l)}else if(c===Dg.BIN){let l=va+o;this.body=t.slice(l,l+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Gd=class{constructor(t,e){if(!e)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Xt.KHR_DRACO_MESH_COMPRESSION,this.json=t,this.dracoLoader=e,this.dracoLoader.preload()}decodePrimitive(t,e){let n=this.json,i=this.dracoLoader,r=t.extensions[this.name].bufferView,o=t.extensions[this.name].attributes,a={},c={},l={};for(let u in o){let h=Yd[u]||u.toLowerCase();a[h]=o[u]}for(let u in t.attributes){let h=Yd[u]||u.toLowerCase();if(o[u]!==void 0){let d=n.accessors[t.attributes[u]],f=ao[d.componentType];l[h]=f.name,c[h]=d.normalized===!0}}return e.getDependency("bufferView",r).then(function(u){return new Promise(function(h,d){i.decodeDracoFile(u,function(f){for(let p in f.attributes){let x=f.attributes[p],m=c[p];m!==void 0&&(x.normalized=m)}h(f)},a,l,He,d)})})}},Wd=class{constructor(){this.name=Xt.KHR_TEXTURE_TRANSFORM}extendTexture(t,e){if((e.texCoord===void 0||e.texCoord===t.channel)&&e.offset===void 0&&e.rotation===void 0&&e.scale===void 0)return t;if(t=t.clone(),e.texCoord!==void 0&&(t.channel=e.texCoord),e.offset!==void 0&&t.offset.fromArray(e.offset),e.rotation!==void 0&&(t.rotation=e.rotation),e.scale!==void 0&&t.repeat.fromArray(e.scale),e.rotation!==void 0){let n=Math.cos(t.rotation),i=Math.sin(t.rotation);t.matrix.set(t.repeat.x*n,t.repeat.y*i,t.offset.x,-t.repeat.x*i,t.repeat.y*n,t.offset.y,0,0,1),t.matrixAutoUpdate=!1}return t.needsUpdate=!0,t}},Xd=class{constructor(){this.name=Xt.KHR_MESH_QUANTIZATION}},tu=class extends fi{constructor(t,e,n,i){super(t,e,n,i)}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i*3+i;for(let o=0;o!==i;o++)e[o]=n[r+o];return e}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,u=i-e,h=(n-e)/u,d=h*h,f=d*h,p=t*l,x=p-l,m=-2*f+3*d,g=f-d,y=1-m,M=g-d+h;for(let v=0;v!==a;v++){let b=o[x+v+a],w=o[x+v+c]*u,_=o[p+v+a],S=o[p+v]*u;r[v]=y*b+M*w+m*_+g*S}return r}},nb=new Ze,qd=class extends tu{interpolate_(t,e,n,i){let r=super.interpolate_(t,e,n,i);return nb.fromArray(r).normalize().toArray(r),r}},$n={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},ao={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Ug={9728:be,9729:ye,9984:Lc,9985:Br,9986:zs,9987:Un},Fg={33071:bn,33648:Mr,10497:$i},Sd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Yd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},hs={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},ib={CUBICSPLINE:void 0,LINEAR:Ts,STEP:ws},Md={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function sb(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new di({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Dn})),s.DefaultMaterial}function Js(s,t,e){for(let n in e.extensions)s[n]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[n]=e.extensions[n])}function Si(s,t){t.extras!==void 0&&(typeof t.extras=="object"?Object.assign(s.userData,t.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras))}function rb(s,t,e){let n=!1,i=!1,r=!1;for(let l=0,u=t.length;l<u;l++){let h=t[l];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(i=!0),h.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let o=[],a=[],c=[];for(let l=0,u=t.length;l<u;l++){let h=t[l];if(n){let d=h.POSITION!==void 0?e.getDependency("accessor",h.POSITION):s.attributes.position;o.push(d)}if(i){let d=h.NORMAL!==void 0?e.getDependency("accessor",h.NORMAL):s.attributes.normal;a.push(d)}if(r){let d=h.COLOR_0!==void 0?e.getDependency("accessor",h.COLOR_0):s.attributes.color;c.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c)]).then(function(l){let u=l[0],h=l[1],d=l[2];return n&&(s.morphAttributes.position=u),i&&(s.morphAttributes.normal=h),r&&(s.morphAttributes.color=d),s.morphTargetsRelative=!0,s})}function ob(s,t){if(s.updateMorphTargets(),t.weights!==void 0)for(let e=0,n=t.weights.length;e<n;e++)s.morphTargetInfluences[e]=t.weights[e];if(t.extras&&Array.isArray(t.extras.targetNames)){let e=t.extras.targetNames;if(s.morphTargetInfluences.length===e.length){s.morphTargetDictionary={};for(let n=0,i=e.length;n<i;n++)s.morphTargetDictionary[e[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function ab(s){let t,e=s.extensions&&s.extensions[Xt.KHR_DRACO_MESH_COMPRESSION];if(e?t="draco:"+e.bufferView+":"+e.indices+":"+bd(e.attributes):t=s.indices+":"+bd(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)t+=":"+bd(s.targets[n]);return t}function bd(s){let t="",e=Object.keys(s).sort();for(let n=0,i=e.length;n<i;n++)t+=e[n]+":"+s[e[n]]+";";return t}function Kd(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function cb(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var lb=new xt,Zd=class{constructor(t={},e={}){this.json=t,this.extensions={},this.plugins={},this.options=e,this.cache=new eb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let c=a.match(/Version\/(\d+)/);i=n&&c?parseInt(c[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&o<98?(this.textureLoader=new Ls(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Ko(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new pi(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(t){this.extensions=t}setPlugins(t){this.plugins=t}parse(t,e){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][i.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:i.asset,parser:n,userData:{}};return Js(r,a,i),Si(a,i),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(let c of a.scenes)c.updateMatrixWorld();t(a)})}).catch(e)}_markDefs(){let t=this.json.nodes||[],e=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=e.length;i<r;i++){let o=e[i].joints;for(let a=0,c=o.length;a<c;a++)t[o[a]].isBone=!0}for(let i=0,r=t.length;i<r;i++){let o=t[i];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(t,e){e!==void 0&&(t.refs[e]===void 0&&(t.refs[e]=t.uses[e]=0),t.refs[e]++)}_getNodeRef(t,e,n){if(t.refs[e]<=1)return n;let i=n.clone(),r=(o,a)=>{let c=this.associations.get(o);c!=null&&this.associations.set(a,c);for(let[l,u]of o.children.entries())r(u,a.children[l])};return r(n,i),i.name+="_instance_"+t.uses[e]++,i}_invokeOne(t){let e=Object.values(this.plugins);e.push(this);for(let n=0;n<e.length;n++){let i=t(e[n]);if(i)return i}return null}_invokeAll(t){let e=Object.values(this.plugins);e.unshift(this);let n=[];for(let i=0;i<e.length;i++){let r=t(e[i]);r&&n.push(r)}return n}getDependency(t,e){let n=t+":"+e,i=this.cache.get(n);if(!i){switch(t){case"scene":i=this.loadScene(e);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(e)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(e)});break;case"accessor":i=this.loadAccessor(e);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(e)});break;case"buffer":i=this.loadBuffer(e);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(e)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(e)});break;case"skin":i=this.loadSkin(e);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(e)});break;case"camera":i=this.loadCamera(e);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(t,e)}),!i)throw new Error("Unknown type: "+t);break}this.cache.add(n,i)}return i}getDependencies(t){let e=this.cache.get(t);if(!e){let n=this,i=this.json[t+(t==="mesh"?"es":"s")]||[];e=Promise.all(i.map(function(r,o){return n.getDependency(t,o)})),this.cache.add(t,e)}return e}loadBuffer(t){let e=this.json.buffers[t],n=this.fileLoader;if(e.type&&e.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+e.type+" buffer type is not supported.");if(e.uri===void 0&&t===0)return Promise.resolve(this.extensions[Xt.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,o){n.load(Nn.resolveURL(e.uri,i.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+e.uri+'".'))})})}loadBufferView(t){let e=this.json.bufferViews[t];return this.getDependency("buffer",e.buffer).then(function(n){let i=e.byteLength||0,r=e.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(t){let e=this,n=this.json,i=this.json.accessors[t];if(i.bufferView===void 0&&i.sparse===void 0){let o=Sd[i.type],a=ao[i.componentType],c=i.normalized===!0,l=new a(i.count*o);return Promise.resolve(new ne(l,o,c))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],c=Sd[i.type],l=ao[i.componentType],u=l.BYTES_PER_ELEMENT,h=u*c,d=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,p=i.normalized===!0,x,m;if(f&&f!==h){let g=Math.floor(d/f),y="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+g+":"+i.count,M=e.cache.get(y);M||(x=new l(a,g*f,i.count*f/u),M=new Qi(x,f/u),e.cache.add(y,M)),m=new ts(M,c,d%f/u,p)}else a===null?x=new l(i.count*c):x=new l(a,d,i.count*c),m=new ne(x,c,p);if(i.sparse!==void 0){let g=Sd.SCALAR,y=ao[i.sparse.indices.componentType],M=i.sparse.indices.byteOffset||0,v=i.sparse.values.byteOffset||0,b=new y(o[1],M,i.sparse.count*g),w=new l(o[2],v,i.sparse.count*c);a!==null&&(m=new ne(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let _=0,S=b.length;_<S;_++){let C=b[_];if(m.setX(C,w[_*c]),c>=2&&m.setY(C,w[_*c+1]),c>=3&&m.setZ(C,w[_*c+2]),c>=4&&m.setW(C,w[_*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=p}return m})}loadTexture(t){let e=this.json,n=this.options,r=e.textures[t].source,o=e.images[r],a=this.textureLoader;if(o.uri){let c=n.manager.getHandler(o.uri);c!==null&&(a=c)}return this.loadTextureImage(t,r,a)}loadTextureImage(t,e,n){let i=this,r=this.json,o=r.textures[t],a=r.images[e],c=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(e,n).then(function(u){u.flipY=!1,u.name=o.name||a.name||"",u.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(u.name=a.uri);let d=(r.samplers||{})[o.sampler]||{};return u.magFilter=Ug[d.magFilter]||ye,u.minFilter=Ug[d.minFilter]||Un,u.wrapS=Fg[d.wrapS]||$i,u.wrapT=Fg[d.wrapT]||$i,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==be&&u.minFilter!==ye,i.associations.set(u,{textures:t}),u}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(t,e){let n=this,i=this.json,r=this.options;if(this.sourceCache[t]!==void 0)return this.sourceCache[t].then(d=>d.clone());let o=i.images[t],a=self.URL||self.webkitURL,c=o.uri||"",l=!1,u;if(e.isKTX2Loader===!0&&o.bufferView!==void 0)u=n.getDependency("bufferView",o.bufferView).then(function(d){return new Promise(function(f,p){e.parse(d,f,p)})});else{if(o.bufferView!==void 0)c=n.getDependency("bufferView",o.bufferView).then(function(d){l=!0;let f=new Blob([d],{type:o.mimeType});return c=a.createObjectURL(f),c});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+t+" is missing URI and bufferView");u=Promise.resolve(c).then(function(d){return new Promise(function(f,p){let x=f;e.isImageBitmapLoader===!0&&(x=function(m){let g=new ke(m);g.needsUpdate=!0,f(g)}),e.load(Nn.resolveURL(d,r.path),x,void 0,p)})})}let h=u.then(function(d){return l===!0&&a.revokeObjectURL(c),Si(d,o),d.userData.mimeType=o.mimeType||cb(o.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),d});return this.sourceCache[t]=h,h}assignTexture(t,e,n,i){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[Xt.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[Xt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let c=r.associations.get(o);o=r.extensions[Xt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,c)}}return i!==void 0&&(o.colorSpace=i),t[e]=o,o})}assignFinalMaterial(t){let e=t.geometry,n=t.material,i=e.attributes.tangent===void 0,r=e.attributes.color!==void 0,o=e.attributes.normal===void 0;if(t.isPoints){let a="PointsMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new Pr,Tn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(t.isLine){let a="LineBasicMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new Ir,Tn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(i||r||o){let a="ClonedMaterial:"+n.uuid+":";i&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),r&&(c.vertexColors=!0),o&&(c.flatShading=!0),i&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}t.material=n}getMaterialType(){return di}loadMaterial(t){let e=this,n=this.json,i=this.extensions,r=n.materials[t],o,a={},c=r.extensions||{},l=[];if(c[Xt.KHR_MATERIALS_UNLIT]){let h=i[Xt.KHR_MATERIALS_UNLIT];o=h.getMaterialType(),l.push(h.extendParams(a,r,e))}else{let h=r.pbrMetallicRoughness||{};if(a.color=new Et(1,1,1),a.opacity=1,Array.isArray(h.baseColorFactor)){let d=h.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],He),a.opacity=d[3]}h.baseColorTexture!==void 0&&l.push(e.assignTexture(a,"map",h.baseColorTexture,he)),a.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,a.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(l.push(e.assignTexture(a,"metalnessMap",h.metallicRoughnessTexture)),l.push(e.assignTexture(a,"roughnessMap",h.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(t)}),l.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(t,a)})))}r.doubleSided===!0&&(a.side=Le);let u=r.alphaMode||Md.OPAQUE;if(u===Md.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,u===Md.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==_n&&(l.push(e.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Ct(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;a.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&o!==_n&&(l.push(e.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==_n){let h=r.emissiveFactor;a.emissive=new Et().setRGB(h[0],h[1],h[2],He)}return r.emissiveTexture!==void 0&&o!==_n&&l.push(e.assignTexture(a,"emissiveMap",r.emissiveTexture,he)),Promise.all(l).then(function(){let h=new o(a);return r.name&&(h.name=r.name),Si(h,r),e.associations.set(h,{materials:t}),r.extensions&&Js(i,h,r),h})}createUniqueName(t){let e=me.sanitizeNodeName(t||"");return e in this.nodeNamesUsed?e+"_"+ ++this.nodeNamesUsed[e]:(this.nodeNamesUsed[e]=0,e)}loadGeometries(t){let e=this,n=this.extensions,i=this.primitiveCache;function r(a){return n[Xt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,e).then(function(c){return Og(c,a,e)})}let o=[];for(let a=0,c=t.length;a<c;a++){let l=t[a],u=ab(l),h=i[u];if(h)o.push(h.promise);else{let d;l.extensions&&l.extensions[Xt.KHR_DRACO_MESH_COMPRESSION]?d=r(l):d=Og(new ce,l,e),l.mode===$n.TRIANGLE_STRIP?d=d.then(f=>vd(f,ia)):l.mode===$n.TRIANGLE_FAN&&(d=d.then(f=>vd(f,Hr))),i[u]={primitive:l,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(t){let e=this,n=this.json,i=this.extensions,r=n.meshes[t],o=r.primitives,a=[];for(let c=0,l=o.length;c<l;c++){let u=o[c].material===void 0?sb(this.cache):this.getDependency("material",o[c].material);a.push(u)}return a.push(e.loadGeometries(o)),Promise.all(a).then(async function(c){let l=c.slice(0,c.length-1),u=c[c.length-1],h=[];for(let f=0,p=u.length;f<p;f++){let x=u[f],m=o[f],g,y=l[f];if(m.mode===$n.TRIANGLES||m.mode===$n.TRIANGLE_STRIP||m.mode===$n.TRIANGLE_FAN||m.mode===void 0){let M=r.isSkinnedMesh===!0,v=x.hasAttribute("skinIndex")&&x.hasAttribute("skinWeight");M&&v===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=M&&v?new Lo(x,y):new Te(x,y),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(m.mode===$n.LINES)g=new Do(x,y);else if(m.mode===$n.LINE_STRIP)g=new Cs(x,y);else if(m.mode===$n.LINE_LOOP)g=new Uo(x,y);else if(m.mode===$n.POINTS)g=new Is(x,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(g.geometry.morphAttributes).length>0&&ob(g,r),g.name=e.createUniqueName(r.name||"mesh_"+t),Si(g,r),m.extensions&&Js(i,g,m),e.assignFinalMaterial(g),h.push(g)}for(let f=0,p=h.length;f<p;f++)e.associations.set(h[f],{meshes:t,primitives:f});if(h.length===1)return r.extensions&&Js(i,h[0],r),h[0];let d=new je;r.extensions&&Js(i,d,r),e.associations.set(d,{meshes:t});for(let f=0,p=h.length;f<p;f++)d.add(h[f]);return d})}loadCamera(t){let e,n=this.json.cameras[t],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?e=new Pe(un.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(e=new Us(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(e.name=this.createUniqueName(n.name)),Si(e,n),Promise.resolve(e)}loadSkin(t){let e=this.json.skins[t],n=[];for(let i=0,r=e.joints.length;i<r;i++)n.push(this._loadNodeShallow(e.joints[i]));return e.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",e.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),o=i,a=[],c=[];for(let l=0,u=o.length;l<u;l++){let h=o[l];if(h){a.push(h);let d=new xt;r!==null&&d.fromArray(r.array,l*16),c.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',e.joints[l])}return new No(a,c)})}loadAnimation(t){let e=this.json,n=this,i=e.animations[t],r=i.name?i.name:"animation_"+t,o=[],a=[],c=[],l=[],u=[];for(let h=0,d=i.channels.length;h<d;h++){let f=i.channels[h],p=i.samplers[f.sampler],x=f.target,m=x.node,g=i.parameters!==void 0?i.parameters[p.input]:p.input,y=i.parameters!==void 0?i.parameters[p.output]:p.output;x.node!==void 0&&(o.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",g)),c.push(this.getDependency("accessor",y)),l.push(p),u.push(x))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(u)]).then(function(h){let d=h[0],f=h[1],p=h[2],x=h[3],m=h[4],g=[];for(let M=0,v=d.length;M<v;M++){let b=d[M],w=f[M],_=p[M],S=x[M],C=m[M];if(b===void 0)continue;b.updateMatrix&&b.updateMatrix();let A=n._createAnimationTracks(b,w,_,S,C);if(A)for(let R=0;R<A.length;R++)g.push(A[R])}let y=new Ho(r,void 0,g);return Si(y,i),y})}createNodeMesh(t){let e=this.json,n=this,i=e.nodes[t];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let c=0,l=i.weights.length;c<l;c++)a.morphTargetInfluences[c]=i.weights[c]}),o})}loadNode(t){let e=this.json,n=this,i=e.nodes[t],r=n._loadNodeShallow(t),o=[],a=i.children||[];for(let l=0,u=a.length;l<u;l++)o.push(n.getDependency("node",a[l]));let c=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(o),c]).then(function(l){let u=l[0],h=l[1],d=l[2];d!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(d,lb)});for(let f=0,p=h.length;f<p;f++)u.add(h[f]);if(u.userData.pivot!==void 0&&h.length>0){let f=u.userData.pivot,p=h[0];u.pivot=new N().fromArray(f),u.position.x-=f[0],u.position.y-=f[1],u.position.z-=f[2],p.position.set(0,0,0),delete u.userData.pivot}return u})}_loadNodeShallow(t){let e=this.json,n=this.extensions,i=this;if(this.nodeCache[t]!==void 0)return this.nodeCache[t];let r=e.nodes[t],o=r.name?i.createUniqueName(r.name):"",a=[],c=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(t)});return c&&a.push(c),r.camera!==void 0&&a.push(i.getDependency("camera",r.camera).then(function(l){return i._getNodeRef(i.cameraCache,r.camera,l)})),i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(t)}).forEach(function(l){a.push(l)}),this.nodeCache[t]=Promise.all(a).then(function(l){let u;if(r.isBone===!0?u=new Cr:l.length>1?u=new je:l.length===1?u=l[0]:u=new we,u!==l[0])for(let h=0,d=l.length;h<d;h++)u.add(l[h]);if(r.name&&(u.userData.name=r.name,u.name=o),Si(u,r),r.extensions&&Js(n,u,r),r.matrix!==void 0){let h=new xt;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!i.associations.has(u))i.associations.set(u,{});else if(r.mesh!==void 0&&i.meshCache.refs[r.mesh]>1){let h=i.associations.get(u);i.associations.set(u,{...h})}return i.associations.get(u).nodes=t,u}),this.nodeCache[t]}loadScene(t){let e=this.extensions,n=this.json.scenes[t],i=this,r=new je;n.name&&(r.name=i.createUniqueName(n.name)),Si(r,n),n.extensions&&Js(e,r,n);let o=n.nodes||[],a=[];for(let c=0,l=o.length;c<l;c++)a.push(i.getDependency("node",o[c]));return Promise.all(a).then(function(c){for(let u=0,h=c.length;u<h;u++){let d=c[u];d.parent!==null?r.add(Lg(d)):r.add(d)}let l=u=>{let h=new Map;for(let[d,f]of i.associations)(d instanceof Tn||d instanceof ke)&&h.set(d,f);return u.traverse(d=>{let f=i.associations.get(d);f!=null&&h.set(d,f)}),h};return i.associations=l(r),r})}_createAnimationTracks(t,e,n,i,r){let o=[],a=t.name?t.name:t.uuid,c=[];function l(f){f.morphTargetInfluences&&c.push(f.name?f.name:f.uuid)}hs[r.path]===hs.weights?(l(t),t.isGroup&&t.children.forEach(l)):c.push(a);let u;switch(hs[r.path]){case hs.weights:u=Oi;break;case hs.rotation:u=Bi;break;case hs.translation:case hs.scale:u=ss;break;default:n.itemSize===1?u=Oi:u=ss;break}let h=i.interpolation!==void 0?ib[i.interpolation]:Ts,d=this._getArrayFromAccessor(n);for(let f=0,p=c.length;f<p;f++){let x=new u(c[f]+"."+hs[r.path],e.array,d,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(x),o.push(x)}return o}_getArrayFromAccessor(t){let e=t.array;if(t.normalized){let n=Kd(e.constructor),i=new Float32Array(e.length);for(let r=0,o=e.length;r<o;r++)i[r]=e[r]*n;e=i}return e}_createCubicSplineTrackInterpolant(t){t.createInterpolant=function(n){let i=this instanceof Bi?qd:tu;return new i(this.times,this.values,this.getValueSize()/3,n)},t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function ub(s,t,e){let n=t.attributes,i=new ie;if(n.POSITION!==void 0){let a=e.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(i.set(new N(c[0],c[1],c[2]),new N(l[0],l[1],l[2])),a.normalized){let u=Kd(ao[a.componentType]);i.min.multiplyScalar(u),i.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=t.targets;if(r!==void 0){let a=new N,c=new N;for(let l=0,u=r.length;l<u;l++){let h=r[l];if(h.POSITION!==void 0){let d=e.json.accessors[h.POSITION],f=d.min,p=d.max;if(f!==void 0&&p!==void 0){if(c.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),c.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),c.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),d.normalized){let x=Kd(ao[d.componentType]);c.multiplyScalar(x)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(a)}s.boundingBox=i;let o=new wn;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=o}function Og(s,t,e){let n=t.attributes,i=[];function r(o,a){return e.getDependency("accessor",o).then(function(c){s.setAttribute(a,c)})}for(let o in n){let a=Yd[o]||o.toLowerCase();a in s.attributes||i.push(r(n[o],a))}if(t.indices!==void 0&&!s.index){let o=e.getDependency("accessor",t.indices).then(function(a){s.setIndex(a)});i.push(o)}return Ht.workingColorSpace!==He&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ht.workingColorSpace}" not supported.`),Si(s,t),ub(s,t,e),Promise.all(i).then(function(){return t.targets!==void 0?rb(s,t.targets,e):s})}var Jd=new WeakMap,hb=new URL("../libs/draco/draco_decoder.wasm",import.meta.url).toString(),db=new URL("../libs/draco/draco_wasm_wrapper.js",import.meta.url).toString(),fb=new URL("../libs/draco/draco_decoder.js",import.meta.url).toString(),sC={js:new URL("../libs/draco/gltf/draco_wasm_wrapper.js",import.meta.url).toString(),wasm:new URL("../libs/draco/gltf/draco_decoder.wasm",import.meta.url).toString()},eu=class extends Ln{constructor(t){super(t),this.decoderPaths={js:db,wasm:hb,dep_js:fb},this.decoderConfig={},this.decoderBinary=null,this.decoderPending=null,this.workerLimit=4,this.workerPool=[],this.workerNextTaskID=1,this.workerSourceURL="",this.defaultAttributeIDs={position:"POSITION",normal:"NORMAL",color:"COLOR",uv:"TEX_COORD"},this.defaultAttributeTypes={position:"Float32Array",normal:"Float32Array",color:"Float32Array",uv:"Float32Array"}}setDecoderPath(t){let{decoderPaths:e}=this;return typeof t=="object"?(e.js=t.js,e.wasm=t.wasm,e.dep_js=null):(e.js=Nn.resolveURL("draco_wasm_wrapper.js",t),e.wasm=Nn.resolveURL("draco_decoder.wasm",t),e.dep_js=Nn.resolveURL("draco_decoder.js",t)),this}setDecoderConfig(t){return console.warn("THREE.DRACOLoader: setDecoderConfig to has been deprecated and will be removed in r194."),this.decoderConfig=t,this}setWorkerLimit(t){return this.workerLimit=t,this}load(t,e,n,i){let r=new pi(this.manager);r.setPriority(this.priority),r.setCache(this.cache),r.setPath(this.path),r.setResponseType("arraybuffer"),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials),r.load(t,o=>{this.parse(o,e,i)},n,i)}parse(t,e,n=()=>{}){this.decodeDracoFile(t,e,null,null,he,n).catch(n)}decodeDracoFile(t,e,n,i,r=He,o=()=>{}){let a={attributeIDs:n||this.defaultAttributeIDs,attributeTypes:i||this.defaultAttributeTypes,useUniqueIDs:!!n,vertexColorSpace:r};return this.decodeGeometry(t,a).then(e).catch(o)}decodeGeometry(t,e){let n=JSON.stringify(e);if(Jd.has(t)){let c=Jd.get(t);if(c.key===n)return c.promise;if(t.byteLength===0)throw new Error("THREE.DRACOLoader: Unable to re-decode a buffer with different settings. Buffer has already been transferred.")}let i,r=this.workerNextTaskID++,o=t.byteLength,a=this._getWorker(r,o).then(c=>(i=c,new Promise((l,u)=>{i._callbacks[r]={resolve:l,reject:u},i.postMessage({type:"decode",id:r,taskConfig:e,buffer:t},[t])}))).then(c=>this._createGeometry(c.geometry));return a.catch(()=>!0).then(()=>{i&&r&&this._releaseTask(i,r)}),Jd.set(t,{key:n,promise:a}),a}_createGeometry(t){let e=new ce;t.index&&e.setIndex(new ne(t.index.array,1));for(let n=0;n<t.attributes.length;n++){let{name:i,array:r,itemSize:o,stride:a,vertexColorSpace:c}=t.attributes[n],l;if(o===a)l=new ne(r,o);else{let u=new Qi(r,a);l=new ts(u,o,0)}i==="color"&&(this._assignVertexColorSpace(l,c),l.normalized=!(r instanceof Float32Array)),e.setAttribute(i,l)}return e}_assignVertexColorSpace(t,e){if(e!==he)return;let n=new Et;for(let i=0,r=t.count;i<r;i++)n.fromBufferAttribute(t,i),Ht.colorSpaceToWorking(n,he),t.setXYZ(i,n.r,n.g,n.b)}_loadLibrary(t,e){let n=new pi(this.manager);return n.setPriority(this.priority),n.setCache(this.cache),n.setResponseType(e),n.setWithCredentials(this.withCredentials),new Promise((i,r)=>{n.load(t,i,void 0,r)})}preload(){return this._initDecoder(),this}_initDecoder(){if(this.decoderPending)return this.decoderPending;let t=typeof WebAssembly!="object"||this.decoderConfig.type==="js",e=[],{decoderPaths:n}=this;if(t){if(n.dep_js===null)throw new Error("THREE.DRACOLoader: WebAssembly is required when using a custom decoder paths.");e.push(this._loadLibrary(n.dep_js,"text"))}else e.push(this._loadLibrary(n.js,"text")),e.push(this._loadLibrary(n.wasm,"arraybuffer"));return this.decoderPending=Promise.all(e).then(i=>{let r=i[0];t||(this.decoderConfig.wasmBinary=i[1]);let o=pb.toString(),a=["/* draco decoder */",r,"","/* worker */",o.substring(o.indexOf("{")+1,o.lastIndexOf("}"))].join(`
`);this.workerSourceURL=URL.createObjectURL(new Blob([a]))}),this.decoderPending}_getWorker(t,e){return this._initDecoder().then(()=>{if(this.workerPool.length<this.workerLimit){let i=new Worker(this.workerSourceURL);i._callbacks={},i._taskCosts={},i._taskLoad=0,i.postMessage({type:"init",decoderConfig:this.decoderConfig}),i.onmessage=function(r){let o=r.data;switch(o.type){case"decode":i._callbacks[o.id].resolve(o);break;case"error":i._callbacks[o.id].reject(o);break;default:console.error('THREE.DRACOLoader: Unexpected message, "'+o.type+'"')}},this.workerPool.push(i)}else this.workerPool.sort(function(i,r){return i._taskLoad>r._taskLoad?-1:1});let n=this.workerPool[this.workerPool.length-1];return n._taskCosts[t]=e,n._taskLoad+=e,n})}_releaseTask(t,e){t._taskLoad-=t._taskCosts[e],delete t._callbacks[e],delete t._taskCosts[e]}debug(){console.log("Task load: ",this.workerPool.map(t=>t._taskLoad))}dispose(){for(let t=0;t<this.workerPool.length;++t)this.workerPool[t].terminate();return this.workerPool.length=0,this.workerSourceURL!==""&&URL.revokeObjectURL(this.workerSourceURL),this}};function pb(){let s,t;onmessage=function(o){let a=o.data;switch(a.type){case"init":s=a.decoderConfig,t=new Promise(function(u){s.onModuleLoaded=function(h){u({draco:h})},DracoDecoderModule(s)});break;case"decode":let c=a.buffer,l=a.taskConfig;t.then(u=>{let h=u.draco,d=new h.Decoder;try{let f=e(h,d,new Int8Array(c),l),p=f.attributes.map(x=>x.array.buffer);f.index&&p.push(f.index.array.buffer),self.postMessage({type:"decode",id:a.id,geometry:f},p)}catch(f){console.error(f),self.postMessage({type:"error",id:a.id,error:f.message})}finally{h.destroy(d)}});break}};function e(o,a,c,l){let u=l.attributeIDs,h=l.attributeTypes,d,f,p=a.GetEncodedGeometryType(c);if(p===o.TRIANGULAR_MESH)d=new o.Mesh,f=a.DecodeArrayToMesh(c,c.byteLength,d);else if(p===o.POINT_CLOUD)d=new o.PointCloud,f=a.DecodeArrayToPointCloud(c,c.byteLength,d);else throw new Error("THREE.DRACOLoader: Unexpected geometry type.");if(!f.ok()||d.ptr===0)throw new Error("THREE.DRACOLoader: Decoding failed: "+f.error_msg());let x={index:null,attributes:[]};for(let m in u){let g=self[h[m]],y,M;if(l.useUniqueIDs)M=u[m],y=a.GetAttributeByUniqueId(d,M);else{if(M=a.GetAttributeId(d,o[u[m]]),M===-1)continue;y=a.GetAttribute(d,M)}let v=i(o,a,d,m,g,y);m==="color"&&(v.vertexColorSpace=l.vertexColorSpace),x.attributes.push(v)}return p===o.TRIANGULAR_MESH&&(x.index=n(o,a,d)),o.destroy(d),x}function n(o,a,c){let u=c.num_faces()*3,h=u*4,d=o._malloc(h);a.GetTrianglesUInt32Array(c,h,d);let f=new Uint32Array(o.HEAPF32.buffer,d,u).slice();return o._free(d),{array:f,itemSize:1}}function i(o,a,c,l,u,h){let d=c.num_points(),f=h.num_components(),p=r(o,u),x=f*u.BYTES_PER_ELEMENT,m=Math.ceil(x/4)*4,g=m/u.BYTES_PER_ELEMENT,y=d*x,M=d*m,v=o._malloc(y);a.GetAttributeDataArrayForAllPoints(c,h,p,y,v);let b=new u(o.HEAPF32.buffer,v,y/u.BYTES_PER_ELEMENT),w;if(x===m)w=b.slice();else{w=new u(M/u.BYTES_PER_ELEMENT);let _=0;for(let S=0;S<d;S++){for(let C=0;C<f;C++)w[_+C]=b[S*f+C];_+=g}}return o._free(v),{name:l,count:d,itemSize:f,array:w,stride:g}}function r(o,a){switch(a){case Float32Array:return o.DT_FLOAT32;case Int8Array:return o.DT_INT8;case Int16Array:return o.DT_INT16;case Int32Array:return o.DT_INT32;case Uint8Array:return o.DT_UINT8;case Uint16Array:return o.DT_UINT16;case Uint32Array:return o.DT_UINT32}}}var nu=class extends Go{constructor(t){super(t),this.type=en}parse(t){let o=function(S,C){switch(S){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(C||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(C||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(C||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(C||""))}},h=function(S,C,A){C=C||1024;let P=S.pos,D=-1,I=0,O="",B=String.fromCharCode.apply(null,new Uint16Array(S.subarray(P,P+128)));for(;0>(D=B.indexOf(`
`))&&I<C&&P<S.byteLength;)O+=B,I+=B.length,P+=128,B=String.fromCharCode.apply(null,new Uint16Array(S.subarray(P,P+128)));return-1<D?(A!==!1&&(S.pos+=I+D+1),O+B.slice(0,D)):!1},d=function(S){let C=/^#\?(\S+)/,A=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,R=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,P=/^\s*FORMAT=(\S+)\s*$/,D=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,I={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},O,B;for((S.pos>=S.byteLength||!(O=h(S)))&&o(1,"no header found"),(B=O.match(C))||o(3,"bad initial token"),I.valid|=1,I.programtype=B[1],I.string+=O+`
`;O=h(S),O!==!1;){if(I.string+=O+`
`,O.charAt(0)==="#"){I.comments+=O+`
`;continue}if((B=O.match(A))&&(I.gamma=parseFloat(B[1])),(B=O.match(R))&&(I.exposure=parseFloat(B[1])),(B=O.match(P))&&(I.valid|=2,I.format=B[1]),(B=O.match(D))&&(I.valid|=4,I.height=parseInt(B[1],10),I.width=parseInt(B[2],10)),I.valid&2&&I.valid&4)break}return I.valid&2||o(3,"missing format specifier"),I.valid&4||o(3,"missing image size specifier"),I},f=function(S,C,A){let R=C;if(R<8||R>32767||S[0]!==2||S[1]!==2||S[2]&128)return new Uint8Array(S);R!==(S[2]<<8|S[3])&&o(3,"wrong scanline width");let P=new Uint8Array(4*C*A);P.length||o(4,"unable to allocate buffer space");let D=0,I=0,O=4*R,B=new Uint8Array(4),z=new Uint8Array(O),Q=A;for(;Q>0&&I<S.byteLength;){I+4>S.byteLength&&o(1),B[0]=S[I++],B[1]=S[I++],B[2]=S[I++],B[3]=S[I++],(B[0]!=2||B[1]!=2||(B[2]<<8|B[3])!=R)&&o(3,"bad rgbe scanline format");let H=0,X;for(;H<O&&I<S.byteLength;){X=S[I++];let pt=X>128;if(pt&&(X-=128),(X===0||H+X>O)&&o(3,"bad scanline data"),pt){let wt=S[I++];for(let Y=0;Y<X;Y++)z[H++]=wt}else z.set(S.subarray(I,I+X),H),H+=X,I+=X}let tt=R;for(let pt=0;pt<tt;pt++){let wt=0;P[D]=z[pt+wt],wt+=R,P[D+1]=z[pt+wt],wt+=R,P[D+2]=z[pt+wt],wt+=R,P[D+3]=z[pt+wt],D+=4}Q--}return P},p=function(S,C,A,R){let P=S[C+3],D=Math.pow(2,P-128)/255;A[R+0]=S[C+0]*D,A[R+1]=S[C+1]*D,A[R+2]=S[C+2]*D,A[R+3]=1},x=function(S,C,A,R){let P=S[C+3],D=Math.pow(2,P-128)/255;A[R+0]=ji.toHalfFloat(Math.min(S[C+0]*D,65504)),A[R+1]=ji.toHalfFloat(Math.min(S[C+1]*D,65504)),A[R+2]=ji.toHalfFloat(Math.min(S[C+2]*D,65504)),A[R+3]=ji.toHalfFloat(1)},m=new Uint8Array(t);m.pos=0;let g=d(m),y=g.width,M=g.height,v=f(m.subarray(m.pos),y,M),b,w,_;switch(this.type){case ln:_=v.length/4;let S=new Float32Array(_*4);for(let A=0;A<_;A++)p(v,A*4,S,A*4);b=S,w=ln;break;case en:_=v.length/4;let C=new Uint16Array(_*4);for(let A=0;A<_;A++)x(v,A*4,C,A*4);b=C,w=en;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:y,height:M,data:b,header:g.string,gamma:g.gamma,exposure:g.exposure,type:w,colorSpace:He,minFilter:ye,magFilter:ye,generateMipmaps:!1,flipY:!0}}setDataType(t){return this.type=t,this}};var mb=new N(0,1,0),gb=un.clamp,kg={S01:[["\u77F3\u78E8\u5236\u6D46",[-.14,1.49,3.52],[-1.45,.96,-.56]],["\u9752\u7816\u67F4\u7076",[1.2,1.59,-.48],[-.1,1.08,-4.18]],["\u6728\u69A8\u6210\u5F62",[1.04,1.49,-1.45],[2.86,1.1,-4.08]],["\u73B0\u78E8\u8C46\u82B1",[1.07,1.48,2.82],[3.65,.88,.98]]],S02:[["\u5C01\u6CE5\u9152\u575B",[-.55,1.58,3.92],[-4.26,1.23,-4.62]],["\u6728\u7511\u84B8\u917F",[-1.36,1.57,.96],[-2.43,1.3,-2.66]],["\u9676\u7F38\u53D1\u9175",[-2.55,1.37,2.26],[-5.1,.99,-.21]],["\u54C1\u9274\u957F\u6848",[1.32,1.58,2.72],[3.46,1.12,-2.1]]]};function xb(s,t,e){let n=new je;n.name="S01_rear_screen",n.position.set(-t/2+1.44,0,-e/2+.115);let i=new is(1,1,1),r=new di({color:14994331,roughness:.97,emissive:4731672}),o=new di({color:5583649,roughness:.68}),a=[],c=[];for(let l of[-1,1]){let u=.57*l;a.push([u,1.75,0,1.14,2.19,.032]),c.push([u,.33,.004,1.14,.66,.052],[u,.34,.033,.91,.43,.024]);for(let h of[-.54,.54])c.push([u+h,1.42,.033,.061,2.84,.075]);for(let h of[.1,.61,.74,2.61,2.79])c.push([u,h,.043,1.08,.063,.057]);for(let h=-2;h<=2;h++)c.push([u+h*.167,1.68,.039,.021,1.84,.041]);for(let h of[.96,1.06,1.68,2.3,2.4])c.push([u,h,.039,1.04,.022,.041])}for(let[l,u]of[[a,r],[c,o]]){let h=new Rs(i,u,l.length);l.forEach(([d,f,p,x,m,g],y)=>h.setMatrixAt(y,new xt().makeScale(x,m,g).setPosition(d,f,p))),n.add(h)}s.add(n)}var _b={S01:"tofu",S02:"wine"},iu=class{constructor(t,e){this.base=t+"rooms/",this.park=e,this.rooms=new Map,this.textures=new Map,this.probes=new Map,this.maps=new Ls}async library(){return this.loading||(this.loading=(async()=>{let t=Math.min(10,Math.max(4,Math.floor((globalThis.navigator?.hardwareConcurrency||8)/2))),e=new eu().setDecoderPath("/draco/").setWorkerLimit(t);e.preload();try{let[n,i]=await Promise.all([fetch(this.base+"rooms.json").then(r=>r.json()),new jl().setDRACOLoader(e).loadAsync(this.base+"workshops.glb")]);return{meta:n,scene:i.scene}}finally{e.dispose()}})().catch(t=>{throw this.loading=null,t})),this.loading}probe(t){return this.probes.has(t)||this.probes.set(t,new nu().loadAsync(this.base+"probe_"+t+"_workshop.hdr").catch(e=>{throw this.probes.delete(t),e})),this.probes.get(t)}async texture(t){if(!this.textures.has(t)){let e=typeof createImageBitmap=="function"?fetch(this.base+t).then(n=>{if(!n.ok)throw Error("Room texture "+t);return n.blob()}).then(n=>createImageBitmap(n,{colorSpaceConversion:"none"})).then(n=>{let i=new ke(n);return i.needsUpdate=!0,i}):this.maps.loadAsync(this.base+t);this.textures.set(t,e.then(n=>(n.name=t,n.channel=1,n.flipY=!1,n.anisotropy=4,n.colorSpace=t.startsWith("lm_")?he:ri,n)))}return this.textures.get(t)}get(t){if(!kg[t])throw Error("\u6B64\u4F5C\u574A\u6682\u65E0\u5BA4\u5185\u590D\u539F");return this.rooms.has(t)||this.rooms.set(t,this.load(t).catch(e=>{throw this.rooms.delete(t),e})),this.rooms.get(t)}async load(t){let e=_b[t],n=e?this.probe(e):null;if(e)for(let S of["lm_"+e+"_indoor.webp","ao_"+e+"_indoor.webp","lm_workshop_courtyards.webp","ao_workshop_courtyards.webp"])this.texture(S).catch(()=>{});let{meta:i,scene:r}=await this.library(),o=i.rooms[t],a=new Kn,c=new je,l=new je;a.add(c),c.add(l);let u=new Ze().fromArray(o.rotation);l.quaternion.copy(u).invert(),l.position.fromArray(o.center).negate().applyQuaternion(l.quaternion);for(let S of r.children)S.name.startsWith(t+"_")&&l.add(S.clone());let h=[],d=new Map,f=[],p=0;l.traverse(S=>{if(S.name.startsWith(t+"_Open_leaf_105_")&&S.userData.opening_degrees&&h.push({obj:S,side:S.name.endsWith("_L")?-1:1,open:S.quaternion.clone()}),!S.isMesh)return;let C=S.userData.lightMap??S.parent?.userData.lightMap,A=S.userData.aoMap??S.parent?.userData.aoMap,R=C&&A&&S.geometry.attributes.uv1,P=S.material,D=P.uuid+"_"+(R?C:"");if(!d.has(D)){let I=P.clone();R&&f.push(Promise.all([this.texture(C),this.texture(A)]).then(([O,B])=>{I.lightMap=O,I.aoMap=B,I.lightMapIntensity=C.includes("indoor")?1.94:.93,I.aoMapIntensity=.78,I.needsUpdate=!0})),d.set(D,I)}R&&C.includes("indoor")&&p++,S.material=d.get(D)});let x=await(n??this.probe(o.slug));if(await Promise.all(f),!p||h.length!==2)throw Error("\u5DE5\u574A\u95E8\u6247\u6216 UV2 \u56FE\u5C42\u7F3A\u5931");x.mapping=Or,a.environment=x,a.environmentIntensity=.59,a.environmentRotation.y=-2*Math.atan2(u.y,u.w),a.background=new Et(14998992),a.add(new Wo(16771007,11642255,.67));let m=new Fs(16770749,1.28);m.position.set(1,4,6),a.add(m);for(let[S,C,A,R]of[[-2.3,3.12,1.25,12],[2.7,3.11,-1.86,16],[.1,2.87,4.3,9]]){let P=new Ds(16761212,R,7,2);P.position.set(S,C,A),a.add(P)}let[g,y]=this.park.rooms[t].size_m;t==="S01"&&xb(c,g,y),a.updateMatrixWorld(!0);let M=new Kl(l);M.attributes=["position"],M.useGroups=!1;let v=M.generate(),b=new qs(v,{targetLeafSize:20});return{id:t,scene:a,root:l,probe:x,baked:p,leaves:h,door:S=>{for(let C of h)C.obj.quaternion.copy(u).multiply(new Ze().setFromAxisAngle(mb,-C.side*S*105*Math.PI/180))},walk:(S,C)=>{let A=S.clone();A.y=.055;let R=Math.ceil(Math.max(.01,C.length())/.13);for(let P=0;P<R;P++){let D=A.clone().addScaledVector(C,1/R);if(D.y=.055,D.z>=y/2-.18&&Math.abs(D.x)<1.29)return{exit:!0,point:S};if(Math.abs(D.x)>g/2-.43||Math.abs(D.z)>y/2-.38)return{point:S,blocked:!0};if(Jl(b,D,.205,1.66))return{point:S,blocked:!0};A.copy(D)}return A.y=gb(S.y,1.35,1.71),{point:A}},depth:y,stops:kg[t],bvh:b}}};function zg(s){return/stroller|access|flat|barrier|elder|推车|平坡|婴儿|长者|老人|无障碍|轮椅/.test(s)?"stroller":/shade|shelter|cool|comfort|避晒|遮阳|清凉|林荫|避雨|室内|阴凉|防晒|避暑/.test(s)?"shade":"balanced"}var Vg=s=>Math.round(s*10)/10,jd=(s,t)=>Math.hypot(s[0]-t[0],s[2]-t[2]),$d=s=>Object.fromEntries(s.map(t=>[t.id,t])),yb="\u5F53\u524D\u6B63\u4F4D\u4E8E\u77F3\u9636\u6865\u9762\uFF0C\u5DF2\u5148\u5F15\u5BFC\u5B89\u5168\u4E0B\u6865\u81F3\u9646\u5730\uFF0C\u540E\u7EED\u5168\u7A0B\u6539\u8D70\u65E0\u969C\u788D\u5E73\u5761\u6808\u6865";function vb(s,t){let e=0,n=0,i=t,r=/(\d+(?:\.\d+)?)(厘米|公分|cm|米(?:(\d{1,2})(?![\d.]|个|元|岁|分钟|小时))?|m(?!in))(以上|以下)?/gi;for(let o of s.matchAll(r)){if(!i)break;let[,a,c,l,u]=o,h=Number(a)*(/^(米|m)/i.test(c)?100:1)+Number(l?.padEnd(2,"0")??0);if(h<30||h>240)continue;let d=s.slice(0,o.index).split(/[，,、。；;]/).at(-1);if(/成人|大人|爸爸|妈妈|家长/.test(d)&&!/孩子|儿童|小孩/.test(d))continue;let f=/都|均|全[部是]/.test(d)?i:1;i-=f;let p=u==="\u4EE5\u4E0B"||/(?:不足|不到|低于|不超(?:过)?|小于)$/.test(d),x=u==="\u4EE5\u4E0A"||!p&&/(?:超过|高于|大于)$/.test(d);h<=120&&!x?e+=f:!p&&(h>120||x&&h===120)&&(n+=f)}return!e&&/(?:儿童|小孩)(?:均|都)?免票/.test(s)&&(e=Math.min(t-n,/(?:均|都)免票/.test(s)?t:1)),{freeChildren:e,paidChildren:n,unknownChildren:t-e-n}}function Qd(s){let t="\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D",e=s.normalize("NFKC").replace(/\s+/g,"").replace(/半天/g,"4\u5C0F\u65F6").replace(/([一两二三四五六七八九\d]+)个半(?:小时|钟头)/g,"$1.5\u5C0F\u65F6").replaceAll("\u4E24","\u4E8C").replace(/米([零一二三四五六七八九]{2})/g,(l,u)=>"\u7C73"+Array.from(u,h=>t.indexOf(h)).join("")).replace(/半个?(?:小时|钟头)/g,"30\u5206\u949F").replace(/([零一二三四五六七八九十百千]+)/g,(l,u,h)=>{if(u==="\u4E00"&&s[h+1]==="\u8D77")return l;let d=0,f=0;for(let p of u)t.includes(p)?f=t.indexOf(p):(d+=(f||1)*{\u5341:10,\u767E:100,\u5343:1e3}[p],f=0);return d+f}),n=(l,u)=>Number(e.match(l)?.[1]??u),i=n(/(\d+(?:\.\d+)?)\s*(?:个)?(?:小时|钟头|h)/i,0),r=n(/(\d+)\s*(?:分钟|min)/i,0),o=n(/(\d+)\s*(?:位|个|名)?(?:大人?|成人|人|长者|老人)/,1),a=n(/(\d+)\s*(?:位|个|名)?(?:小(?!时)|儿童|娃|孩子|宝宝)/,/娃|孩子|岁[的儿女]|亲子|宝宝|儿童|小孩/.test(e)?1:0),c=vb(e,a);return{adults:o,children:a,...c,free:a>0&&c.freeChildren===a,ticketed:/已(?:经)?(?:入园|购票|买票)|有年卡|不含门票|园内预算/.test(e),budget:n(/(?:预算|不超|至多|最多|控制在)[^\d]{0,5}(\d+(?:\.\d+)?)(?![\d.]|厘米|公分|米|cm|m)/i,n(/(\d+(?:\.\d+)?)\s*(?:块|元)/,1/0)),minutes:i||r?i*60+r:/(\d+)\s*(小时|分钟)/.test(e)?0:180,mode:zg(e),shade:zg(e)==="shade"||/避雨|林荫|避晒/.test(e),noRepeat:/回头|折返|少走|不走重复/.test(e),study:/研学|班级|学生/.test(e),text:s}}var su=class{constructor(t){this.data=t,this.nodes=t.nav_graph.nodes,this.pois=$d(t.pois),this.rooms=$d(t.walkin_interiors),this.bridges=$d(t.bridges),this.spans=t.bridges.map(e=>{let[n,,i]=e.p1_three,r=e.p2_three[0]-n,o=e.p2_three[2]-i,a=Math.hypot(r,o);return{...e,length:a,dir:{x:r/a,z:o/a},projection(c,l){let u=((c-n)*r+(l-i)*o)/(a*a);return Math.abs(u-.5)<1e-12?.5:u},lateral(c,l){return Math.abs((c-n)*o-(l-i)*r)/a},onDeck(c){return c*a>=.48&&(1-c)*a>=(e.id==="BR_07_WORKSHOP_INNER"?4.9:.48)}}}),this.closed=new Set,this.sun=[.7,.6,.3],this.trees=new Map,this.adj=Object.fromEntries(Object.keys(this.nodes).map(e=>[e,[]]));for(let e of t.nav_graph.edges)this.adj[e.from].push(e),e.bridge_id&&!t.nav_graph.edges.some(n=>n.from===e.to&&n.to===e.from)&&this.adj[e.to].push({...e,from:e.to,to:e.from});this.paths=Object.values(this.adj).flat().filter(e=>e.from<e.to)}name(t){return this.rooms[t]?.name||this.pois[t]?.name||this.nodes[t]?.label||t}nearest(t,e=Object.values(this.nodes)){let n,i=1/0;for(let r of e){let o=jd(r.three??r.three_pos,t);o<i&&(i=o,n=r)}return n}alternative(t){return this.nearest(t.three_pos,this.data.pois.filter(e=>e.is_public))}setClosed(t,e){return this.bridges[t]?(e?this.closed.add(t):this.closed.delete(t),this.trees.clear(),!0):!1}setSun(t){this.sun=t,this.trees.clear()}restricted(t,e){return this.closed.has(t.id)||e==="stroller"&&(t.has_steps||t.stroller_accessible===!1)}retreatAt(t,e){if(!t)return null;let{x:n,y:i,z:r}=t;for(let o of this.spans){if(!this.restricted(o,e))continue;let a=o.projection(n,r);if(!o.onDeck(a)||o.lateral(n,r)>o.width_m/2)continue;let c=o.id+"_CROWN",l=o.id+(a<=.5?"_A":"_B"),[u,h,d]=this.nodes[l].three;return{...this.adj[c].find(f=>f.to===l),retreat:!0,fromXYZ:[n,i,r],length_m:Math.hypot(n-u,i-h,r-d)}}return null}shade(t){if(t.rain_sheltered)return 1;let e=t.fromXYZ??this.nodes[t.from].three,n=this.nodes[t.to].three,[i,r,o]=this.sun,a=Math.abs((e[0]-n[0])*o-(e[2]-n[2])*i)/t.length_m;return Math.min(.99,t.shade_ratio*(.84+.16*r+.35*a))}tree(t,e){let n=t+e;if(this.trees.has(n))return this.trees.get(n);let i={},r={[t]:0},o=new Set([t]);for(;o.size;){let a;for(let c of o)(a===void 0||r[c]<r[a])&&(a=c);o.delete(a);for(let c of this.adj[a]){let l=this.bridges[c.bridge_id],u=l&&this.restricted(l,e),h=u&&a===t&&a.endsWith("_CROWN")&&c.to.endsWith("_A");if(!h&&(u||e==="stroller"&&!c.stroller_ok))continue;let d=r[a]+c.length_m*(1+(e==="shade"?4*(1-this.shade(c)):0)+(e==="stroller"?(l?.max_slope_deg??c.slope_deg)*.055:0));(r[c.to]??1/0)>d&&(r[c.to]=d,i[c.to]=h?{...c,retreat:!0}:c,o.add(c.to))}}return this.trees.set(n,i),i}leg(t,e,n){if(!this.nodes[t]||!this.nodes[e])return null;let i=this.tree(t,n),r=[];for(;e!==t;){let o=i[e];if(!o)return null;r.push(o),e=o.from}return r.reverse()}route(t,e,n="balanced",i){let r=this.retreatAt(i,n);r&&(t=r.from);let o=r?.to??t,a=r?[r]:[];for(let l of e){let u=this.pois[l];if(u&&!u.is_public)return null;let h=u?.nearest_nav_node??l,d=this.leg(o,h,n);if(!d)return null;a.push(...d),o=h}let c=a.reduce((l,u)=>l+u.length_m,0);return{start:t,stops:e,mode:n,edges:a,nodes:[t,...a.map(l=>l.to)],bridges:[...new Set(a.map(l=>l.bridge_id).filter(Boolean))],warnings:a[0]?.retreat?[n==="stroller"&&this.bridges[a[0].bridge_id].has_steps?yb:"\u5F53\u524D\u6865\u6881\u5DF2\u5C01\u95ED\uFF0C\u8BF7\u5148\u5C31\u8FD1\u5B89\u5168\u4E0B\u6865\u3002"]:[],meters:Vg(c),maxSlope:Math.max(0,...a.map(l=>this.bridges[l.bridge_id]?.max_slope_deg??l.slope_deg)),shade:Math.round(100*a.reduce((l,u)=>l+u.length_m*this.shade(u),0)/(c||1)),walkMin:Math.ceil(c/(n==="stroller"?62:78))}}plan(t,e="GATE_NORTH",n=[],i){let r=performance.now(),o=Qd(t),{adults:a,children:c,paidChildren:l,unknownChildren:u,ticketed:h,budget:d,mode:f,minutes:p}=o,x=this.data.freshness_verified_policy.main_ticket,m=h?0:a*x.adult_official_cny+l*x.discount_cny,g=h?0:(a+l+u)*x.adult_official_cny,y=m<=d&&d<g,M=a+c,v=this.data.pois.filter(z=>!z.is_public&&(t.includes(z.name)||t.includes(z.id))),b=this.data.pois.filter(z=>z.is_public&&(t.includes(z.name)||t.includes(z.id))).map(z=>z.id);for(let z of v)b.push(this.alternative(z).id);let w=[...new Set([...b,...n,"F03","A04","P15","G06","G11","F07","W04","F02","S01","S02","S08","F01","A15"])].map(z=>this.pois[z]).filter(z=>z?.is_public),_=new Map,S={stops:[],last:e,costMin:m,costMax:g,time:0,score:0,seen:new Set([e]),meters:0},C=[S],A=S;for(let z=0;z<6;z++){let Q=[];for(let H of C)for(let X of w){if(H.stops.includes(X.id))continue;let tt=!X.included_in_ticket||X.price_min>0,pt=H.costMax+(tt?X.price_max*M:0);if(pt-(y?g-m:0)>d)continue;let wt=(z===0&&i?"start:":"")+H.last+X.id;_.has(wt)||_.set(wt,this.route(H.last,[X.id],f,z===0?i:void 0));let Y=_.get(wt);if(!Y)continue;let st=H.time+Y.walkMin+X.stay_min;if(st>p)continue;let vt=Y.edges.filter(Ft=>H.seen.has(Ft.to)).length,dt={score:H.score+5+(b.includes(X.id)?80:n.includes(X.id)?6:0)+(X.tags.includes("child")&&c?3:0)+(o.study&&X.tags.includes("study_tour")?6:0)+(X.walkin_interior?7:0)+(X.id==="F03"?6:0)+(X.tags.includes("hot_zone")?3:0)+(o.shade?(X.shaded_or_indoor?6:0)+Y.shade*.035:0)-Y.meters*.009-vt*(o.noRepeat?5:.9)-Number(tt),time:st,costMax:pt,costMin:H.costMin+(tt?X.price_min*M:0),meters:H.meters+Y.meters,stops:H.stops.concat(X.id),seen:new Set([...H.seen,...Y.nodes]),last:X.nearest_nav_node};Q.push(dt),dt.score>A.score&&(A=dt)}if(!Q.length)break;C=Q.sort((H,X)=>X.score-H.score).slice(0,9)}let{stops:R,time:P,costMin:D,costMax:I}=A,O=R.length?this.route(e,R,f,i):null,B=v.map(z=>z.name+" \u5C5E\u56ED\u52A1\u5DE5\u4F5C\u533A\uFF0C\u5DF2\u5EFA\u8BAE\u9644\u8FD1\u7684 "+this.name(this.alternative(z).id)+"\u3002");O&&B.push(...O.warnings),u&&!h&&B.push(u+" \u540D\u513F\u7AE5\u8EAB\u9AD8\u672A\u77E5\uFF0C\u6309\u5168\u7968\u9884\u7559\uFF0C\u7B26\u5408\u514D\u7968\u653F\u7B56\u53EF\u51CF\u514D\u3002"),l&&!h&&B.push(l+" \u540D\u513F\u7AE5\u8D85\u8FC7 1.2 \u7C73\uFF0C\u6309\u4F18\u60E0\u7968\u81F3\u5168\u7968\u4F30\u7B97\uFF0C\u4F18\u60E0\u8D44\u683C\u9700\u73B0\u573A\u786E\u8BA4\u3002"),y?B.push("\u672C\u884C\u7A0B\u6709\u6761\u4EF6\u6EE1\u8DB3\u9884\u7B97\uFF0C\u987B\u5148\u786E\u8BA4\u513F\u7AE5\u53EF\u4EAB\u53D7\u7684\u51CF\u514D\u91D1\u989D\u3002"):d<m?B.push("\u9884\u7B97\u4F4E\u4E8E\u6700\u4F4E\u95E8\u7968\u8D39\u7528\uFF0C\u8BF7\u8C03\u6574\u9884\u7B97\u3002"):O||B.push("\u5F53\u524D\u65F6\u95F4\u3001\u8D39\u7528\u6216\u901A\u884C\u6761\u4EF6\u4E0D\u8DB3\uFF0C\u672A\u627E\u5230\u53EF\u884C\u884C\u7A0B\u3002");for(let z of b)R.includes(z)||B.push(this.name(z)+" \u672A\u7EB3\u5165\uFF0C\u68C0\u67E5\u65F6\u95F4\u3001\u6D88\u8D39\u548C\u901A\u884C\u6761\u4EF6\u3002");return{intent:o,conditional:y,stops:R,time:P,costMin:D,costMax:I,gateMin:m,gateMax:g,warnings:B,route:O,items:R.map(z=>{let Q=this.pois[z],H=!Q.included_in_ticket||Q.price_min>0;return{id:z,name:this.name(z),min:H?Q.price_min*M:0,max:H?Q.price_max*M:0,optional:H?0:Q.price_max,stay:Q.stay_min}}),solverMs:Vg(performance.now()-r)}}};async function Gg(s,t,e){if(!s.endpoint||!s.model)return[];let n=new URL(s.endpoint);if(n.protocol!=="https:"&&!(n.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(n.hostname)))throw Error("\u8FDC\u7A0B\u670D\u52A1\u9700\u8981 HTTPS");n.pathname.endsWith("/chat/completions")||(n.pathname=n.pathname.replace(/\/$/,"")+"/chat/completions");let i={"Content-Type":"application/json"};s.key&&(i.Authorization="Bearer "+s.key);let r=e.data.pois.filter(c=>c.is_public).map(c=>c.id+" "+c.name).join("\u3001"),o=await fetch(n,{method:"POST",headers:i,signal:AbortSignal.timeout(3100),redirect:"error",body:JSON.stringify({model:s.model,temperature:0,max_tokens:96,messages:[{role:"system",content:"\u4ECE\u4E0B\u5217\u666F\u70B9\u9009\u6700\u591A\u4E94\u4E2A\u7B26\u5408\u9700\u6C42\u7684 ID\uFF0C\u53EA\u8F93\u51FA JSON \u5B57\u7B26\u4E32\u6570\u7EC4\u3002"+r},{role:"user",content:t}]})});if(!o.ok)throw Error("\u6A21\u578B\u4E0D\u53EF\u7528");let a=(await o.json()).choices[0].message.content;return JSON.parse(a.slice(a.indexOf("["),a.lastIndexOf("]")+1)).filter(c=>e.pois[c]?.is_public).slice(0,5)}var Sb=1.05,Mb=50,Hg=42;function ru(s){let t=new Map;for(let[n,{route:i,delay:r}]of s.entries()){let o=r*60,a=null;for(let c of i.edges){let l=c.bridge_id;a!==l&&(a&&t.get(a).push({t:o+Hg,team:n,delta:-1}),l&&(t.has(l)||t.set(l,[]),t.get(l).push({t:o,team:n,delta:1})),a=l),o+=c.length_m/Sb}a&&t.get(a).push({t:o+Hg,team:n,delta:-1})}let e=new Map;for(let[n,i]of t){let r=new Map,o=0;for(let{team:a,delta:c}of i.sort((l,u)=>l.t-u.t||l.delta-u.delta)){let l=(r.get(a)??0)+c;l?r.set(a,l):r.delete(a),o=Math.max(o,r.size*Mb)}e.set(n,o)}return e}var kn="BR_01_WHITE_ARCH",$s="BR_02_TIMBER_SLUICE",Fe={S01:"WORKSHOP_TOFU_DOOR",S02:"WORKSHOP_WINE_DOOR"},jn="GATE_NORTH",fn="\u6F14\u793A\u6A21\u62DF\u6001",Wg="\u95E8\u7968\u6309\u56ED\u533A\u8D44\u6599\u4F30\u7B97\uFF0C\u4F53\u9A8C\u4EF7\u4F9B\u53C2\u8003\uFF0C\u4EE5\u73B0\u573A\u516C\u793A\u4E3A\u51C6";function Xg(s){if(s.ticketed)return"\u5DF2\u8D2D\u7968\uFF0C\u672C\u6B21\u53EA\u8BA1\u7B97\u56ED\u5185\u652F\u51FA";let t=[s.adults+" \u540D\u6210\u4EBA \xD7 60 \u5143"];return s.freeChildren&&t.push(s.freeChildren+" \u540D\u513F\u7AE5\u6309 1.2 \u7C73\u53CA\u4EE5\u4E0B\u514D\u5927\u95E8\u7968"),s.paidChildren&&t.push(s.paidChildren+" \u540D\u513F\u7AE5\u6309 30\u201360 \u5143\u9884\u7559\uFF0C\u534A\u4EF7\u8D44\u683C\u5F85\u6838\u5B9E"),s.unknownChildren&&t.push(s.unknownChildren+" \u540D\u513F\u7AE5\u8EAB\u9AD8\u5F85\u786E\u8BA4\uFF0C\u6309\u5168\u7968\u9884\u7559"),t.join(" \xB7 ")}var Ma=class extends su{constructor(t){let e=structuredClone(t);for(let n of e.pois)Fe[n.id]&&(n.indoorNode=n.nearest_nav_node,n.nearest_nav_node=Fe[n.id]);super(e),this.unavailable=new Set,this.source=t}facility(t,e){return this.bridges[t]?this.setClosed(t,e):this.pois[t]?.is_public?(e?this.unavailable.add(t):this.unavailable.delete(t),this.trees.clear(),!0):!1}status(t){return this.bridges[t]?this.closed.has(t)?"\u4E34\u65F6\u5C01\u95ED":"\u5F00\u653E":this.pois[t]?.is_public?this.unavailable.has(t)?"\u6682\u505C\u63A5\u5F85":"\u5F00\u653E":"\u56ED\u52A1\u533A\u57DF"}search(t=""){let e=t.trim().toLowerCase();return this.data.pois.filter(n=>[n.name,this.rooms[n.id]?.name,n.group,n.id].some(i=>i?.toLowerCase().includes(e)))}route(t,e,n="balanced",i){if(!e.length||e.some(c=>this.unavailable.has(c)))return null;let r=super.route(t,e,n,i);if(!r)return null;let o=0,a=0;for(let c of r.edges){let l=c.observation;l?.slope_deg!=null&&(o+=c.length_m*l.ground_support),l?.canopy_ratio!=null&&(a+=c.length_m*l.shade_support)}return r.slopeCoverage=Math.min(100,Math.round(100*o/(r.meters||1))),r.shadeCoverage=Math.min(100,Math.round(100*a/(r.meters||1))),r.warnings=r.warnings.map(c=>c.includes("\u5DF2\u5148\u5F15\u5BFC")?"\u5DF2\u89C4\u5212\u5C31\u8FD1\u4E0B\u6865\uFF0C\u8BF7\u73B0\u573A\u786E\u8BA4\u53EF\u901A\u884C\u65B9\u5411\u3002":c),r}itinerary(t,e,n="balanced",i){let r=[],o=[],a=t;for(let l of e){if(this.pois[l]&&!this.pois[l].is_public)return null;let u=l;if(l==="F03"&&!this.route(a,[l],n,r.length?null:i)&&(u="COW_OVERLOOK",o.push("\u725B\u5C9B\u4EC5\u786E\u8BA4\u767D\u62F1\u6865\u4E0A\u5C9B\u3002\u6539\u5230\u5BF9\u5CB8\u89C2\u666F\u70B9\uFF0C\u6728\u6808\u6865\u8FDE\u63A5\u6469\u5929\u8F6E\u4E0E\u4E34\u6C34\u957F\u5ECA\u3002")),this.unavailable.has(u))return null;r.push(u),a=this.pois[u]?.nearest_nav_node??u}let c=this.route(t,r,n,i);return c&&(c.warnings.unshift(...o),c.requested=[...e]),c}compare(t=jn,e=["F03","S01"]){return["balanced","stroller","shade"].map(n=>this.itinerary(t,e,n))}plan(t,e=jn,n=[],i){let r=performance.now(),o=t.normalize("NFKC").replace(/(?:小朋友|小童|小宝)/g,"\u5C0F\u5B69").replace(/(\d+|[一二两三四五])位家长/g,"$1\u5927\u4EBA").replace(/(\d|[一二三四五])个?娃娃/g,"$1\u5C0F\u5B69"),a=Qd(o),c=[];/豆腐.{0,8}(?:DIY|体验|手作)|(?:DIY|手作).{0,6}豆腐/i.test(o)&&c.push({id:"S01",...this.rooms.S01.menu_items[1]}),/封坛|酒坊.{0,5}DIY/i.test(o)&&c.push({id:"S02",...this.rooms.S02.menu_items[1]});let l=c.reduce((x,m)=>x+m.price_cny,0),u=c.map(x=>this.pois[x.id].name).join("\u3001"),h=l?(Number.isFinite(a.budget)?"\u9884\u7B97"+Math.max(0,a.budget-l)+"\u5143\uFF0C":"")+o+"\uFF0C"+u:o,d=super.plan(h,e,n.filter(x=>this.status(x)==="\u5F00\u653E"),i),f=c.filter(x=>d.stops.includes(x.id)),p=f.reduce((x,m)=>x+m.price_cny,0);d.intent=a,d.costMin+=p,d.costMax+=p,d.experiences=f;for(let x of d.items){let m=f.find(g=>g.id===x.id);m&&(x.min+=m.price_cny,x.max+=m.price_cny,x.optional=0,x.experience=m.name+" \xD7 1 \u4EFD")}(d.costMin>a.budget||!d.conditional&&d.costMax>a.budget)&&(d.route=null,d.stops=[],d.items=[],d.experiences=[],d.warnings.push("\u5DF2\u9009\u9879\u76EE\u8D85\u8FC7\u9884\u7B97\uFF0C\u8BF7\u51CF\u5C11\u4F53\u9A8C\u6216\u63D0\u9AD8\u9884\u7B97\u3002"));for(let x of c)d.stops.includes(x.id)||d.warnings.unshift(x.name+" \u672A\u8BA1\u5165\uFF0C\u8BF7\u5148\u786E\u8BA4\u4F59\u91CF\u6216\u9884\u7B97\u3002");return/牛岛|F03/.test(t)&&!d.stops.includes("F03")&&(this.closed.has(kn)||a.mode==="stroller"||this.unavailable.has("F03"))&&d.warnings.unshift("\u725B\u5C9B\u6682\u4E0D\u53EF\u6309\u6B64\u6761\u4EF6\u4E0A\u5C9B\uFF0C\u53EF\u5728\u5E73\u5761\u5BF9\u6BD4\u4E2D\u67E5\u770B\u5BF9\u5CB8\u89C2\u666F\u70B9\u3002"),d.solverMs=Math.round((performance.now()-r)*100)/100,d}async suggest(t,e,n,i){let r=this.plan(t,e,[],i);if(!n?.endpoint||!n?.model)return r;try{let o=await Gg(n,t,this),a=this.plan(t,e,o,i);return a.ranked=o.length>0,a}catch{return r}}referral(t,e="S01",n="balanced"){let i=[e,...Object.keys(Fe).filter(r=>r!==e)];for(let r of i){if(!Fe[r])continue;let o=this.route(t,[r],n);if(!o)continue;let a=["S09","S08","F02","W04"].map(l=>({stop:l,trip:this.route(t,[l,r],n)})).filter(l=>l.trip&&l.trip.meters-o.meters<=Math.max(24,.12*o.meters)).sort((l,u)=>l.trip.meters-u.trip.meters||l.stop.localeCompare(u.stop))[0],c=a?.trip??o;return{id:r,via:a?.stop??null,extra:Math.round(c.meters-o.meters),route:c,bridges:c.bridges.map(l=>this.bridges[l].name)}}return null}nearestStop(t,e=25){let n=this.data.pois.filter(r=>r.is_public),i=this.nearest(t,n);return!i||jd(t,i.three_pos)>e?null:i}};function bb(s,t,e,n){let i=["S01","S02","S08"].filter(l=>s.status(l)==="\u5F00\u653E"),r=i[t%i.length];if(!r)return null;let o=[["F03",r],["A04","WATERSIDE_CORRIDOR",r],["W04","S09",r],["COW_OVERLOOK",r],["F02","S08",r],["F03","S09",r]],a=e?[t%6,(t+1)%6,(t+2)%6]:[0],c=n&&e&&t!==0;for(let l of a){let u=(c?o[l].map(d=>d==="F03"?"COW_OVERLOOK":d):o[l]).filter((d,f,p)=>f===p.indexOf(d)),h=s.itinerary(jn,u,"balanced");if(h&&(!c||!h.bridges.includes(kn)))return h}return s.route(jn,[r])}function qg(s,{stagger:t=!0,congested:e=!1}={}){let i=new Ma(s.source).route(jn,["F03","S01"]),r=Array.from({length:6},(h,d)=>({team:d+1,delay:0,route:i})),o=ru(r),a=[];for(let h=0;h<6;h++){let d=bb(s,h,t,e);if(!d)continue;let f={team:h+1,route:d,delay:t?h*2:0};if(t)for(;f.delay<45&&![...ru(a.concat(f))].every(([x,m])=>m<=s.bridges[x].capacity_warn);f.delay++);a.push(f)}let c=ru(a),l=s.data.bridges.filter(h=>o.has(h.id)||c.has(h.id)||s.closed.has(h.id)).map(h=>({id:h.id,name:h.name,before:o.get(h.id)??0,after:c.get(h.id)??0,threshold:h.capacity_warn,closed:s.closed.has(h.id)})),u=a.length===6&&l.every(h=>h.after<=(h.closed?0:h.threshold));return{before:r,after:a,bridges:l,feasible:u,stagger:t,congested:e,people:300,mark:fn}}function au(s){let t=new Map;for(let e of s)for(let n of new Set(e.route.nodes))t.set(n,(t.get(n)??0)+50);return[...t].map(([e,n])=>({id:e,people:n})).sort((e,n)=>n.people-e.people)}var Sa=["exposure","detail","navigation","entry"];function wb(s,t){let e=new Map,n=s.filter(r=>r.offer===t).sort((r,o)=>r.at-o.at||Sa.indexOf(r.stage)-Sa.indexOf(o.stage));for(let r of n){let o=e.get(r.journey)||0;Sa[o]===r.stage&&e.set(r.journey,o+1)}let i=Sa.map((r,o)=>Array.from(e.values()).filter(a=>a>o).length);return{counts:i,rate:i[0]?Math.round(1e3*i[3]/i[0])/10:null}}var ou=class{constructor(t,e){this.storage=t,this.journey=e,this.prefix="yl.pure.v2.",this.key=this.prefix+"dispatch"}get state(){try{return JSON.parse(this.storage.getItem(this.key))||{revision:1,preferred:"S01",closed:[],congested:!1,stagger:!1}}catch{return{revision:1,preferred:"S01",closed:[],congested:!1,stagger:!1}}}publish(t){let e=this.state,n=e.revision+ +(t.preferred!==void 0&&t.preferred!==e.preferred),i={...e,...t,revision:n};return this.storage.setItem(this.key,JSON.stringify(i)),i}offer(t){return this.state.revision+"-"+t}record(t,e,n=Date.now()){if(!Sa.includes(e)||!Fe[t])return!1;let i=this.offer(t),r=[this.prefix+"visit",i,this.journey,e].join(".");return this.storage.getItem(r)?!1:(this.storage.setItem(r,JSON.stringify({offer:i,journey:this.journey,stage:e,at:n})),!0)}report(t){let e=[];for(let n=0;n<this.storage.length;n++){let i=this.storage.key(n);if(i?.startsWith(this.prefix+"visit."))try{let r=JSON.parse(this.storage.getItem(i));r&&e.push(r)}catch{}}return wb(e,this.offer(t))}};var Yg=["#2ae1ce","#f5bc55","#9bc5ff","#e88ecd","#bcd958","#ec7950"],js=(s,t)=>new Re(s,t),Tb=s=>new Et(s).convertLinearToSRGB();function Kg(s,t,e,n=0){let i=new ce,r=[],o=[],a=[],c=[],l=[],u=[],h=s.path,d=new N;for(let x=0;x<h.length;x++){let m=h[Math.max(0,x-1)],g=h[Math.min(h.length-1,x+1)];d.subVectors(g.point,m.point),d.lengthSq()<1e-7&&d.subVectors(g.point,h[x].point),d.y=0,d.normalize();let{point:y,s:M,measured:v}=h[x];for(let b of[-1,1])r.push(y.x,y.y+.105,y.z),l.push(-d.z,0,d.x),o.push(M),a.push(b),c.push(Number(v));if(x){let b=2*x;u.push(b-2,b-1,b,b,b-1,b+1)}}i.setAttribute("position",js(r,3)),i.setAttribute("lateral",js(l,3)),i.setAttribute("sideSign",js(a,1)),i.setAttribute("metres",js(o,1)),i.setAttribute("observed",js(c,1)),i.setIndex(u);let f=new Pn({depthWrite:!1,depthTest:!0,transparent:!0,side:Le,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2,uniforms:{clock:e,tint:{value:Tb(t)},lane:{value:n}},vertexShader:`
      attribute vec3 lateral;
      attribute float sideSign;
      attribute float metres;
      attribute float observed;
      uniform float lane;
      varying vec3 coord;
      void main() {
        float dist=distance(cameraPosition, position);
        float halfWidth=clamp(.14+dist*.0027,.14,1.34);
        vec3 p=position+lateral*(sideSign*halfWidth+lane*min(halfWidth,.29));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        coord=vec3(metres,sideSign,observed);
      }`,fragmentShader:`
      uniform float clock;
      uniform vec3 tint;
      varying vec3 coord;
      void main(){
        float s=coord.x;
        float edge=abs(coord.y);
        float a=1.-smoothstep(.66,1.,edge);
        float peak=pow(max(0.,1.-fract(s/6.-clock*.42)),5.);
        float isSolid=step(.999,coord.z);
        float pulse=smoothstep(.0,.03,fract(s/2.6))*(1.-smoothstep(.57,.63,fract(s/2.6)));
        vec3 color=mix(tint,vec3(1.),peak*.76+.15*(1.-edge));
        gl_FragColor=vec4(color,a*mix(pulse*.84,.92,isSolid));
      }`});f.forceSinglePass=!0;let p=new Te(i,f);return p.name="\u5BFC\u822A \xB7 \u6DF1\u5EA6\u906E\u6321",p.renderOrder=4,p}function Ab(s,t,e){let n=new ce,i=[],r=[];for(let{id:c,people:l}of s){let[u,h,d]=t.nodes[c].three;i.push(u,h+1.3,d),r.push(l/300)}n.setAttribute("position",js(i,3)),n.setAttribute("load",js(r,1));let o=new Pn({uniforms:{clock:e},depthWrite:!1,transparent:!0,toneMapped:!1,vertexShader:`
      attribute float load;
      varying float level;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp((11000.+15000.*load)/max(.1,-p.z),18.,300.);
        gl_Position=projectionMatrix*p;
        level=load;
      }`,fragmentShader:`
      varying float level;
      uniform float clock;
      void main(){
        float dist=length(gl_PointCoord-.5)*2.;
        float a=1.-smoothstep(.0,1.,dist);
        vec3 c=mix(vec3(.06,.87,.74),vec3(1.,.8,.22),smoothstep(.14,.5,level));
        c=mix(c,vec3(1.,.2,.09),smoothstep(.45,.95,level));
        float ring=abs(dist-fract(clock*.42));
        float alert=step(.64,level)*(1.-smoothstep(.006,.038,ring))*(1.-dist);
        gl_FragColor=vec4(c,a*a*.88+.46*alert);
      }`}),a=new Is(n,o);return a.name="\u6F14\u793A\u6A21\u62DF\u6001 \xB7 \u73ED\u7EA7\u9014\u7ECF\u4EBA\u6570",a}function tf(s){let t=new zo(.58,.89,48);t.rotateX(-Math.PI/2);let e=new _n({color:s,transparent:!0,opacity:.97,depthWrite:!1,side:Le,toneMapped:!1}),n=new Te(t,e);return n.renderOrder=5,n}var cu=class{constructor(t){this.collider=t,this.scene=new Kn,this.clock={value:0},this.routes=[],this.moving=[],this.cache=new WeakMap}clear(){for(let t of this.scene.children)t.geometry.dispose(),t.material.dispose();this.scene.clear(),this.moving=[],this.routes=[],this.pin=null,this.track=null,this.teams=null}path(t){let e=this.cache.get(t);return e||(e=this.collider.project(t),this.cache.set(t,e)),e}show(t){if(this.clear(),!t)return;let e=this.track=this.path(t);if(!e.length)return e;this.routes.push(t),this.scene.add(Kg(e,"#3defc2",this.clock)),this.pin=tf(16446942),this.scene.add(this.pin);let n=tf(16758883);return n.position.copy(e.at(e.length).point),n.position.y+=.23,n.scale.setScalar(1.5),this.scene.add(n),this.progress(0),e}progress(t){this.track?.length&&(this.pin.position.copy(this.track.at(t).point),this.pin.position.y+=.17)}simulate(t,e){this.clear(),this.teams=t,this.scene.add(Ab(au(t),e,this.clock));let n=new Map;t.forEach(({route:i,team:r,delay:o},a)=>{let c=i.nodes.join("|"),l=n.get(c)??this.path(i);if(!l.length)return;let u=Yg[(r-1)%Yg.length];n.has(c)||(this.routes.push(i),this.scene.add(Kg(l,u,this.clock,a-.5*(t.length-1))),n.set(c,l));let h=tf(u);this.scene.add(h),this.moving.push({pin:h,delay:o,track:l})}),this.begin=this.clock.value}render(t,e,n){if(this.clock.value=n,!this.scene.children.length)return;let i=(n-this.begin)*.8%40;for(let{pin:r,delay:o,track:a}of this.moving){let c=(i-o)*65;r.visible=c>=0,r.position.copy(a.at(c).point),r.position.y+=.42,r.scale.setScalar(2.65)}this.pin&&this.pin.scale.setScalar(1+.22*Math.sin(n*3)),t.clearDepth(),t.render(this.collider.depthScene,e),t.render(this.scene,e)}};var{clamp:Qs,degToRad:Eb}=un,Mi=new N(0,1,0),co=s=>s.isVector3?s.clone():new N().fromArray(s),Zg=(s,t)=>new Ze().setFromRotationMatrix(new xt().lookAt(s,t,Mi)),Rb=s=>new N(0,0,-1).applyQuaternion(s),Jg=[0,0,0,0,0,0],uu=s=>s*s*(3-2*s),$g=s=>s*s*s*(s*(s*6-15)+10),ba=1.65,Hi=(s,t,e=52,n=Jg)=>{let i=co(s);return{p:i,q:Zg(i,co(t)),fov:e,exp:n}},ef=(s,t)=>({p:s.position.clone(),q:s.quaternion.clone(),fov:s.fov,exp:[...t]}),nf=(s,t,e,n=0)=>{let i=s.p.clone().lerp(t.p,e);return i.y+=4*e*(1-e)*n,{p:i,q:s.q.clone().slerp(t.q,e),fov:s.fov+(t.fov-s.fov)*e,exp:s.exp.map((r,o)=>r+(t.exp[o]-r)*e)}};function jg(s,t){s.position.copy(t.p),s.quaternion.copy(t.q),s.fov!==t.fov&&(s.fov=t.fov,s.updateProjectionMatrix()),s.updateMatrixWorld(!0)}function Cb(s){return ef(Um(new Pe,s),s.exposure??Jg)}var lu=class{constructor(t){this.views=t,this.poses=t.map(e=>Cb(e)),this.street=new Map;for(let[e,n]of t.entries())n.kind==="street"&&this.street.set(n.name.split("/").at(-1).split(".")[0],e);if(this.frusta=this.poses.map(({p:e,q:n},i)=>({p:e,forward:Rb(n),right:new N(1,0,0).applyQuaternion(n),up:Mi.clone().applyQuaternion(n),tx:t[i].width/(2*t[i].fx),ty:t[i].height/(2*t[i].fx),id:i})).filter(e=>!["street","supplement"].includes(t[e.id].kind)),!this.frusta.length)throw Error("\u7F3A\u5C11\u822A\u62CD\u673A\u4F4D");this.min=new N(1/0,1/0,1/0),this.max=new N(-1/0,-1/0,-1/0);for(let{p:e}of this.frusta)this.min.min(e),this.max.max(e);this.min.add(new N(-22,0,-25)),this.max.add(new N(78,96,23)),this.min.y=10}streetPose(t){let e=this.poses[this.street.get(t)];return e?{p:e.p.clone(),q:e.q.clone(),fov:e.fov,exp:[...e.exp]}:null}forPoint(t,e=115){let n=co(t),i=1/0,r=0,o=new N;for(let a of this.frusta){o.subVectors(n,a.p);let c=o.dot(a.forward);if(c<8)continue;let l=(o.dot(a.right)/a.tx)**2+(o.dot(a.up)/a.ty)**2,u=Math.sqrt(l)/c,h=u*1.8+Math.abs(Math.log(c/e))*.65+Math.max(0,u-.8)*4-(this.views[a.id].benchmark||this.views[a.id].weight===4?.31:0);h<i&&(i=h,r=a.id)}return{index:r,cost:i}}focus(t,e=115){let n=co(t),{index:i}=this.forPoint(n,e),r=this.poses[i],o=Hi(r.p,n,Qs(r.fov,37,55),r.exp),a=o.p.distanceTo(n),c=Qs(e/a,.68,1);return o.fov=2*Math.atan(Math.tan(Eb(r.fov/2))*c)*180/Math.PI,o.source=i,o}guard(t){let{p:e,q:n}=t;e.clamp(this.min,this.max);let i=new N,r=1/0;for(let c=0;c<this.frusta.length;c+=c<1499?5:1){let l=this.frusta[c].p,u=(l.x-e.x)**2+(l.z-e.z)**2+.09*(l.y-e.y)**2;u<r&&(r=u,i.copy(l))}let o=Math.sqrt(r);if(o>64){let c=Math.min(.18,(o-64)*.0012);e.x+=(i.x-e.x)*c,e.z+=(i.z-e.z)*c}let a=new Yn().setFromQuaternion(n,"YXZ");return a.x=Qs(a.x,-1.54,-.036),n.setFromEuler(a),t}frameTrack(t,e){if(!t?.length||!(e>0))throw Error("\u7F3A\u5C11\u6709\u6548\u7684\u7EBF\u8DEF\u6216\u89C6\u53E3");let n=t.map(co);if(n.length===1)return this.focus(n[0]);let i=new N,r=new N,o=new N,a=new N,c=e>1.15,l=1/0,u;for(let h of this.frusta){let d=1/0,f=1/0,p=-1/0,x=-1/0,m=0,g=!1;for(let A of n){i.subVectors(A,h.p);let R=i.dot(h.forward);if(R<10){g=!0;break}let P=i.dot(h.right)/R,D=i.dot(h.up)/R;Math.max(Math.abs(P)/h.tx,Math.abs(D)/h.ty)<1.08&&m++,d=Math.min(d,P),p=Math.max(p,P),f=Math.min(f,D),x=Math.max(x,D)}if(g)continue;let y=Math.tan((Math.atan(d)+Math.atan(p))/2),M=Math.tan((Math.atan(f)+Math.atan(x))/2),v=c?.135*Math.min(h.tx,(p-d)*.7):0;a.copy(h.forward).addScaledVector(h.right,y-v).addScaledVector(h.up,M).normalize(),r.crossVectors(a,Mi).normalize(),o.crossVectors(r,a);let b=.16;for(let A of n){i.subVectors(A,h.p);let R=i.dot(a),P=i.dot(r);if(R<8){g=!0;break}let D=c&&P<0?.51:.85;b=Math.max(b,Math.abs(P)/(e*D*R),Math.abs(i.dot(o))/(.75*R))}if(g)continue;let w=Math.min(h.ty,h.tx/e),_=this.views[h.id].benchmark||this.views[h.id].weight===4,S=2.9*Math.max(0,b-.52)+1.18*Math.max(0,b-w)+1.5*a.angleTo(h.forward)+.34*(1-m/n.length)+.27*Math.max(0,w-b)+(_?0:.22);if(S>=l)continue;l=S;let C=Qs(2*Math.atan(Math.max(b,.78*w))*180/Math.PI,21,68);u=Hi(h.p,i.copy(h.p).add(a),C,this.poses[h.id].exp),u.source=h.id}return u??this.focus(n.at(-1),165)}};function wa(s,t,e=-.065){let n=s.clone().addScaledVector(Mi,ba),i=co(t).setY(0);return i.lengthSq()<1e-6&&i.set(0,0,-1),Hi(n,n.clone().add(i.normalize().setY(e)),69)}function Qg(s,t,e,n=!1){let i=new Yn().setFromQuaternion(s.q,"YXZ");return i.y-=t,i.x=Qs(i.x-e,n?-1.28:-1.53,n?1.15:-.036),i.z*=.84,s.q.setFromEuler(i),s}function t0(s,t,e,n){let i=s.p.clone().sub(t),r=i.length(),o=Math.atan2(i.x,i.z)-e,a=Qs(Math.asin(Qs(i.y/r,-1,1))+n,.1,1.475),c=new N(Math.sin(o)*Math.cos(a),Math.sin(a),Math.cos(o)*Math.cos(a));return s.p.copy(t).addScaledVector(c,r),s.q.copy(Zg(s.p,t)),s}function e0(s){let t=s.getWorldDirection(new N);return(Math.atan2(t.x,-t.z)*180/Math.PI+360)%360}var n0=/^[0-9a-f]{64}$/;function i0(s,t,e){let n=new Map,i=s.street_captures;if(!i||t.test||t.steps!==3e4||!n0.test(i.audit_sha256)||!n0.test(t.sha256)||i.sha256!==t.sha256||s.survey?.field_sha256!==t.sha256)return n;for(let[r,o]of Object.entries(i.views||{})){if(!/^p\d{2}$/.test(r)||!o||!Number.isInteger(o.index)||e.street.get(r)!==o.index||typeof o.title!="string"||!o.title||![o.webgl_db,o.cuda_db].every(c=>Number.isFinite(c)&&c>=28.5))continue;let a=e.views[o.index];a?.kind!=="street"||a.width!==4096||a.height!==2304||!(a.fx>0)||n.set(r,{id:r,title:o.title,pose:e.streetPose(r),aspect:a.width/a.height})}return n}function s0(s,t){return t==="S01"||t==="S02"?s.get("p00")??null:null}function ds(s,t,e){let{pose:n,aspect:i}=s,r=Math.tan(un.degToRad(n.fov)/2),o=r*i,a=2*un.radToDeg(Math.atan(Math.min(r,o/t))),c=un.clamp(e?.fov??.93*a,.48*a,a),l=Math.tan(un.degToRad(c)/2),u=l*t,h=n.q.clone();if(e){let d=new N,f=n.q.clone().invert(),p=x=>{h.copy(n.q).slerp(e.q,x);for(let m of[-u,u])for(let g of[-l,l])if(d.set(m,g,-1).applyQuaternion(h).applyQuaternion(f),d.z>=0||Math.abs(d.x)>-o*d.z+1e-7||Math.abs(d.y)>-r*d.z+1e-7)return!1;return!0};if(!p(1)){let x=0,m=1;for(let g=0;g<12;g++){let y=(x+m)/2;p(y)?x=y:m=y}h.copy(n.q).slerp(e.q,x)}}return{p:n.p.clone(),q:h,fov:c,exp:[...n.exp]}}var Qn=(s=0,t=0,e=0)=>new N(s,t,e),{clamp:fs,degToRad:Ib}=un,sf={KeyW:"forward",KeyS:"back",KeyA:"left",KeyD:"right",KeyQ:"down",KeyE:"up",ArrowUp:"forward",ArrowDown:"back",ArrowLeft:"left",ArrowRight:"right",ShiftLeft:"fast",ShiftRight:"fast"},Pb={rail:"\u6865\u8FB9\u62A4\u680F",closed:"\u6865\u6881\u4E34\u65F6\u5C01\u95ED",obstacle:"\u524D\u65B9\u6709\u969C\u788D\u7269",unobserved:"\u524D\u65B9\u7F3A\u5C11\u8FDE\u7EED\u53EF\u884C\u8D70\u5730\u9762"};var rf=s=>new N().fromArray(s),Ta=(s,t)=>t.clone().sub(s).setY(0).normalize(),Lb=()=>{},Nb=s=>performance.now()-s,r0=()=>new Promise(s=>requestAnimationFrame(s)),hu=class{constructor(t,e={}){this.events=e,this.canvas=t,this.base=new URL("/vr/",location.href).href;let n=this.renderer=new yl({canvas:t,antialias:!1,alpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:!1,stencil:!1});n.setPixelRatio(1),n.outputColorSpace=he,n.autoClear=!1,n.info.autoReset=!1;let i=n.getContext();this.gpu=i.getParameter(i.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL||i.RENDERER),this.camera=new Pe(48,1,.12,2400),this.camera.rotation.order="YXZ",this.resize(),this.keys=new Set,this.velocity=Qn(),this.cursor=new Ct,this.ray=new Zo,this.mode="air",this.quality="auto",this.route=null,this.nav=null,this.room=null,this.foot=null,this.home=1325,this.frameCount=0,this.drawnFrames=0,this.previousWorld=new xt,this.previousProjection=new xt,this.staticFrame=!1,this.lastFrame=0,this.frames=[],this.metrics={fps:0},this.xrGroup=new je,this.xrCam=new Pe(65,1,.12,2400),this.xrGroup.add(this.xrCam),this.live=!1,this.muted=!1,this.exp=[0,0,0,0,0,0],this.reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,this.controls()}emit(t,...e){return(this.events[t]??Lb)(...e)}async init(){this.emit("stage","\u8BFB\u53D6\u76F8\u673A\u4E0E\u5BFC\u89C8\u56FE");let t=async f=>{let p=await fetch(this.base+f+".json");if(!p.ok)throw Error("\u7F3A\u5C11\u5B9E\u666F\u6570\u636E "+f+".json");return{data:await p.json(),headers:p.headers}},e=t("stream"),n=t("cameras"),i=t("site"),r=null,o=null,a=e.then(({data:f})=>{if(!f.test&&(f.steps!==3e4||f.gaussians<4e6||f.gaussians>8e6))throw Error("\u8BAD\u7EC3\u9A8C\u6536\u672A\u5B8C\u6210");if(f.test&&new URLSearchParams(location.search).get("check")!=="1")throw Error("\u6D4B\u8BD5\u6570\u636E\u4E0D\u80FD\u7528\u4E8E\u6B63\u5F0F\u5BFC\u89C8");return r=new bl(this.renderer,f,this.base,p=>this.emit("error",p)),f}),c=i.then(({data:f,headers:p})=>{let x=new Ma(f),m=p.get("X-Collider-BVH")==="1";return o=$l.load(this.base,x,m),{site:f,park:x}}),l,u,h,d;try{let[f,p,x]=await Promise.all([a,n,c]);if(l=f,u=p.data,h=x.site,d=x.park,l.test!==h.survey.test||!l.test&&l.sha256!==h.survey.field_sha256)throw Error("\u9AD8\u65AF\u4E0E\u5730\u5F62\u6570\u636E\u7248\u672C\u4E0D\u5339\u914D\uFF0C\u8BF7\u5237\u65B0\u540E\u518D\u8BD5")}catch(f){throw r?.dispose(),o?.catch(()=>{}),f}this.park=d,this.spec=l,this.views=u,this.envelope=new lu(u),this.street=i0(h,l,this.envelope),this.field=r,this.workshops=new iu(this.base,this.park),this.place(this.envelope.poses[this.home]),this.emit("stage","\u89E3\u7801\u5B9E\u62CD\u9AD8\u65AF"),this.renderer.setAnimationLoop(f=>this.frame(f)),this.emit("data",this.park,l),this.collider=await o,this.layers=new cu(this.collider),this.live=!0,this.emit("ready",this.park)}resize(){if(this.renderer.xr.isPresenting)return;this.staticFrame=!1;let t=Math.max(1,this.canvas.clientWidth),e=Math.max(1,this.canvas.clientHeight);this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.mode==="street"&&!this.tween&&this.place(ds(this.anchor,t/e,this.snapshot()))}place(t){jg(this.camera,t),this.room||(this.exp=t.exp,this.field.expose(t.exp))}snapshot(){return ef(this.camera,this.exp)}cancelTween(){let t=this.tween;this.tween=null,t?.resolve(!1)}fly(t,e=1450,n=0,i){this.cancelTween();let r=this.snapshot();return this.velocity.setScalar(0),e?new Promise(o=>{this.tween={start:performance.now(),initial:r,goal:t,duration:this.reduced?Math.min(e,280):e,arc:n,update:i,resolve:o}}):(this.place(t),i?.(1),Promise.resolve(!0))}tickTween(t){let{start:e,initial:n,goal:i,arc:r,duration:o,resolve:a,update:c}=this.tween,l=fs((t-e)/o,0,1);this.place(nf(n,i,$g(l),r)),c?.(l),l>=1&&(this.tween=null,a(!0))}async capture(t=this.home,e=1600){if(this.room||this.busy||!this.views[t])return!1;if(this.views[t].kind==="street"){for(let n of this.street.keys())if(this.envelope.street.get(n)===t)return this.toStreet(n,e);return!1}return this.interrupt(),this.mode="air",this.originCapture=t,this.fly(this.envelope.poses[t],e,e?5:0)}async toStreet(t,e=1760){let n=this.street.get(t);if(!n||!this.live||this.room||this.busy)return!1;this.interrupt(),this.keys.clear(),this.mode="air",this.foot=null,this.savedFoot=null;let i=ds(n,this.camera.aspect);return await this.fly(i,e,e?4:0)?(this.anchor=n,this.mode="street",this.staticFrame=!1,this.place(ds(n,this.camera.aspect,i)),!0):!1}streetFoot(t){let e=t.pose.p.clone().addScaledVector(Mi,-ba),n=this.collider.landing(e.toArray(),.36);return n&&Math.abs(n.y-e.y)<.22?n:null}focus(t){if(this.room||this.busy)return;this.interrupt();let e=this.park.pois[t]?.three_pos??this.park.nodes[t]?.three;if(e)return this.mode="air",this.fly(this.envelope.focus(e,Fe[t]?88:103),1800,6)}frameRoute(t=this.route){if(!t?.nodes.length||this.room||this.busy)return;this.interrupt(),this.mode="air";let e=t.nodes.map(n=>this.park.nodes[n].three);return this.fly(this.envelope.frameTrack(e,this.camera.aspect),1340,9)}interrupt(){this.busy||(this.cancelTween(),this.inFlight=null,this.nav?.active&&(this.nav.active=!1,this.nav.paused=!0,this.emit("paused",this.nav)))}nearest(){let t=this.mode==="street"?this.anchor.pose.p:this.foot;if(!t)return jn;let e=Object.values(this.park.nodes).filter(n=>!n.indoor);return this.park.nearest(t.toArray(),e).id}findLanding(t){let e=this.park.nodes[this.park.pois[t]?.nearest_nav_node??t];return e?this.collider.landing(e.three,Fe[t]?3.6:5):null}async land(t=null,e=!1,n=1790){if(!this.live||this.room||this.busy)return!1;this.interrupt();let i=t?null:this.savedFoot,r=i?.p;!r&&t&&(r=this.findLanding(t));let o=this.centerHit();if(!r&&!t&&o&&(r=this.collider.landing(o.toArray(),2.25)),!r&&!t&&!o&&(r=this.findLanding(this.nearest())),!r)return this.emit("notice","\u8FD9\u91CC\u6CA1\u6709\u53EF\u6838\u9A8C\u7684\u843D\u811A\u9762\uFF0C\u53EF\u4ECE\u822A\u62CD\u89C6\u89D2\u7EE7\u7EED\u6D4F\u89C8"),t&&this.focus(t),!1;let a=this.camera.getWorldDirection(Qn()),c=this.park.pois[t]?.three_pos;c&&!e&&(a=Ta(r,rf(c)));let l=wa(r,a);i&&l.q.copy(i.q);let u=await this.fly(l,n,1.4);return u&&(this.foot=r.clone(),this.savedFoot=null,this.mode="walk",this.emit("landed",t)),u}lift(){if(!this.live||this.room||this.busy)return;if(this.mode==="street")return this.interrupt(),this.mode="air",this.fly(this.envelope.focus(this.anchor.pose.p,80),1630,6);if(this.mode!=="walk")return this.land();this.interrupt();let t=this.foot.clone(),e=this.camera.quaternion.clone();this.savedFoot={p:t,q:e};let n=this.camera.getWorldDirection(Qn()).setY(0).normalize(),i=t.clone().addScaledVector(n,6);return this.mode="air",this.fly(Hi(t.clone().addScaledVector(n,-43).addScaledVector(Mi,48),i,50),1800)}rayAt(t,e){return this.cursor.set(t,e),this.ray.setFromCamera(this.cursor,this.camera),this.ray.ray}groundPoint(t){let e=this.collider?.pick(t);return e?e.point:t.direction.y<-.025?t.at(Math.min(600,Math.max(1,-t.origin.y/t.direction.y)),Qn()):null}centerHit(){return this.groundPoint(this.rayAt(0,0))}pick(t){if(!this.live||this.busy||this.room)return;let e=this.collider.pick(t);if(!e)return this.emit("notice","\u8FD9\u91CC\u6CA1\u6709\u91CD\u5EFA\u8868\u9762"),null;let n=this.park.nearestStop(e.point.toArray(),25);return n?this.emit("select",n.id,e.point):this.emit("inspect",e.point,this.collider.at(e.point.x,e.point.z)),n?.id}projected(t){let e=rf(t),n=e.clone().sub(this.camera.position),i=n.length();return n.dot(this.camera.getWorldDirection(Qn()))<=0||(e.project(this.camera),Math.abs(e.x)>1.03||Math.abs(e.y)>1.03||e.z>1)?null:{x:(1+e.x)*.5*this.canvas.clientWidth,y:(1-e.y)*.5*this.canvas.clientHeight,distance:i}}setRoute(t){this.interrupt();let e=this.layers.show(t);return this.route=t,this.nav=t&&e?.length?{route:t,track:e,s:0,active:!1,paused:!1,kind:"preview",speed:1}:null,e}async lead(t=1){let e=this.nav;if(!e||this.room||this.busy)return;this.interrupt(),e.speed=t,e.active=!0,e.paused=!1;let n=e.track.at(e.s),i=e.track.at(e.s+4),r=this.collider.landing(n.point.toArray(),1.1),o=r&&n.measured&&t<=2;e.kind=o?"walk":"escort",this.mode="air";let a=o?wa(r,Ta(n.point,i.point)):this.escortFrame(e);this.emit("navigation",e),!(!await this.fly(a,1960,4)||this.nav!==e)&&o&&(this.foot=r,this.mode="walk")}escortFrame(t){let e=t.track.at(t.s).point,n=t.track.at(t.s-5).point,i=t.track.at(t.s+10).point,r=Ta(n,i);r.lengthSq()<.08&&r.copy(this.camera.getWorldDirection(Qn())).setY(0).normalize();let o=e.clone().addScaledVector(r,-17).addScaledVector(Mi,23);return Hi(o,e.clone().addScaledVector(r,7),58)}moveLead(t){let e=this.nav;if(!e?.active)return;let n=(e.kind==="walk"?1.46:4.4)*e.speed*t,i=Math.min(e.track.length,e.s+n),r=e.track.at(i);if(e.kind==="walk"){let o=r.point.clone().sub(this.foot).setY(0);o.clampLength(0,n*1.35);let a=this.collider.step(this.foot,o);if(a.blocked||!r.measured){if(a.blocked==="closed"){this.interrupt(),this.emit("reroute",e);return}e.kind="escort",this.mode="air",this.emit("notice","\u8FDE\u7EED\u5730\u9762\u4E0D\u8DB3\uFF0C\u5DF2\u5207\u6362\u4E3A\u6CBF\u7EBF\u7A7A\u4E2D\u9884\u89C8"),this.emit("navigation",e),this.fly(this.escortFrame(e),1350);return}this.foot=a.point;let c=Ta(this.foot,e.track.at(i+3.5).point),l=wa(this.foot,c);this.camera.quaternion.slerp(l.q,1-Math.exp(-4.4*t)),this.head(this.foot,t)}else this.place(nf(this.snapshot(),this.escortFrame(e),1-Math.exp(-3.4*t)));e.s=i,this.layers.progress(i),i>=e.track.length&&(e.active=!1,e.arrived=!0,this.emit("arrived",e))}head(t,e){let n=this.camera.position.y;this.camera.position.copy(t),this.camera.position.y=un.damp(n,t.y+ba,13,e)}controls(){window.addEventListener("resize",()=>this.resize()),this.canvas.addEventListener("webglcontextlost",c=>{c.preventDefault(),this.emit("error","\u663E\u5B58\u4E0D\u8DB3\u6216\u56FE\u5F62\u4E0A\u4E0B\u6587\u4E22\u5931\uFF0C\u8BF7\u5173\u95ED\u5176\u4ED6 3D \u9875\u9762\u540E\u91CD\u8F7D")}),window.addEventListener("blur",()=>{this.keys.clear(),this.velocity.setScalar(0)}),window.addEventListener("keydown",c=>{c.ctrlKey||c.altKey||c.metaKey||c.target.closest?.("input,textarea,select,[contenteditable]")||!sf[c.code]||this.busy||(c.preventDefault(),this.key(sf[c.code],!0))}),window.addEventListener("keyup",c=>this.key(sf[c.code],!1));let t=new Map,e=this.canvas,n,i,r,o=()=>{let[c,l]=t.values();return Math.hypot(c.x-l.x,c.y-l.y)};e.addEventListener("contextmenu",c=>c.preventDefault()),e.addEventListener("pointerdown",c=>{!this.field||this.busy||(e.setPointerCapture(c.pointerId),t.set(c.pointerId,{x:c.clientX,y:c.clientY}),i={x:c.clientX,y:c.clientY,moved:t.size>1,button:c.button},t.size===2&&(r=o()),n=this.centerHit())}),e.addEventListener("pointermove",c=>{if(!t.has(c.pointerId)||this.busy||!i)return;let l=t.get(c.pointerId),u=c.clientX-l.x,h=c.clientY-l.y;if(l.x=c.clientX,l.y=c.clientY,!i.moved&&Math.hypot(c.clientX-i.x,c.clientY-i.y)<3)return;if(i.moved=!0,this.interrupt(),t.size===2){let p=o();this.zoom(2*Math.log((r+1)/(p+1)),0,0),r=p;return}let d=this.snapshot(),f=2.7/Math.max(500,e.clientHeight);if(this.mode==="air"&&n){if(i.button===2||c.shiftKey){let p=Qn(1,0,0).applyQuaternion(d.q).setY(0).normalize(),x=Mi.clone().applyQuaternion(d.q).setY(0).normalize(),m=2*d.p.distanceTo(n)*Math.tan(Ib(d.fov/2))/e.clientHeight,g=p.multiplyScalar(-u*m).addScaledVector(x,h*m);d.p.add(g),n.add(g)}else t0(d,n,u*f,h*f);this.envelope.guard(d)}else Qg(d,u*f,h*f,this.mode!=="air");this.place(this.mode==="street"?ds(this.anchor,this.camera.aspect,d):d)});let a=c=>{if(t.delete(c.pointerId)){if(!i?.moved&&c.type==="pointerup"&&c.button===0&&!this.busy&&i){let l=e.getBoundingClientRect();this.pick(this.rayAt(2*(c.clientX-l.left)/l.width-1,1-2*(c.clientY-l.top)/l.height))}t.size||(i=null)}};for(let c of["pointerup","pointercancel","lostpointercapture"])e.addEventListener(c,a);e.addEventListener("wheel",c=>{if(!this.field||this.busy)return;c.preventDefault();let l=e.getBoundingClientRect();this.interrupt(),this.zoom(fs(c.deltaY*.0012,-.45,.45),2*(c.clientX-l.left)/l.width-1,1-2*(c.clientY-l.top)/l.height)},{passive:!1})}key(t,e){if(t){if(!e){this.keys.delete(t);return}!this.live||this.busy||(this.interrupt(),this.keys.add(t))}}zoom(t,e,n){let i=this.snapshot(),r=this.mode==="air"&&this.groundPoint(this.rayAt(e,n));r?(i.p.sub(r).multiplyScalar(Math.exp(fs(t,-.45,.45))).add(r),this.envelope.guard(i)):i.fov=fs(i.fov+t*25,1,80),this.mode!=="street"&&(i.fov=Math.max(28,i.fov)),this.place(this.mode==="street"?ds(this.anchor,this.camera.aspect,i):i)}step(t){if(!this.live||this.busy)return;let e=(a,c)=>Number(this.keys.has(a))-Number(this.keys.has(c)),n=(this.keys.has("fast")?2.25:1)*(this.mode==="air"?Math.max(7,this.camera.position.y*.43):1.65),i=Qn(e("right","left"),this.mode==="air"?e("up","down"):0,e("forward","back"));if(this.renderer.xr.isPresenting){for(let a of this.renderer.xr.getSession().inputSources){let c=a.gamepad?.axes;c?.length>=4&&(Math.abs(c[2])>.15&&(i.x+=c[2]),Math.abs(c[3])>.15&&(i.z-=c[3]))}i.lengthSq()>.01&&this.nav?.active&&this.interrupt()}if(this.mode==="street"){if(i.lengthSq()<.01)return;let a=this.streetFoot(this.anchor);if(!a){performance.now()-(this.streetWarning??-4e3)>3500&&(this.streetWarning=performance.now(),this.emit("notice","\u8857\u666F\u673A\u4F4D\u9644\u8FD1\u7F3A\u5C11\u8FDE\u7EED\u5730\u9762\uFF0C\u53EF\u62D6\u52A8\u67E5\u770B\u6216\u6309 V \u5347\u7A7A"));return}this.foot=a,this.mode="walk"}if(i.clampLength(0,1).multiplyScalar(n),this.velocity.lerp(i,1-Math.exp(-13*t)),this.velocity.lengthSq()<2e-4)return;let r=(this.renderer.xr.isPresenting?this.renderer.xr.getCamera():this.camera).getWorldDirection(Qn()).setY(0).normalize(),o=r.clone().multiplyScalar(this.velocity.z).addScaledVector(r.cross(Mi),this.velocity.x);if(o.y=this.velocity.y,o.multiplyScalar(t),this.room){let a=this.room.walk(this.camera.position,o);if(a.exit){this.exit();return}this.camera.position.copy(a.point)}else if(this.mode==="walk"&&this.foot){let a=this.collider.step(this.foot,o);if(a.blocked){let c=(h,d)=>this.collider.step(this.foot,Qn(h,0,d)),u=(Math.abs(o.x)>Math.abs(o.z)?[c(o.x,0),c(0,o.z)]:[c(0,o.z),c(o.x,0)]).find(h=>!h.blocked&&h.point.distanceToSquared(this.foot)>1e-6);u?a.point.copy(u.point):(!this.blockedAt||Nb(this.blockedAt)>2200)&&(this.blockedAt=performance.now(),this.emit("notice",Pb[a.blocked]))}this.foot=a.point,this.head(this.foot,t)}else{let a=this.snapshot();a.p.add(o),this.place(this.envelope.guard(a))}}async enter(t){if(this.room||this.busy||!Fe[t]||this.park.status(t)!=="\u5F00\u653E")return!1;this.interrupt(),this.keys.clear(),this.busy=!0,this.emit("busy","\u6B63\u5728\u51C6\u5907"+this.park.name(t));let e=this.snapshot(),n=this.mode,i=this.foot?.clone()??null;try{let r=s0(this.street,t),o=r&&this.mode==="street"&&this.anchor===r,a=r?null:this.findLanding(t),c=rf(this.park.pois[t].three_pos),l=r?o?e:ds(r,this.camera.aspect):a?wa(a,Ta(a,c)):this.envelope.focus(c,69),[u]=await Promise.all([this.workshops.get(t),o||this.fly(l,1810,4)]);if(this.park.status(t)!=="\u5F00\u653E")throw Error("\u5DE5\u574A\u5DF2\u6682\u505C\u63A5\u5F85");return this.returnPoint={outside:l,foot:a,anchor:r,mode:r?"street":a?"walk":"air"},this.foot=a,this.savedFoot=null,this.emit("veil",!0),await this.emit("fade"),this.room=u,this.mode="room",this.beginRoom(u),await r0(),this.emit("room",u),this.emit("busy",""),this.emit("veil",!1),await this.fly(this.roomPose(0),2380,0,h=>{u.door(uu(fs(h/.48,0,1))*(1-uu(fs((h-.72)/.28,0,1))))}),u.door(0),this.emit("entered",t),!0}catch(r){return this.cancelTween(),this.room=null,this.mode=n,this.foot=i,this.place(e),this.emit("veil",!1),this.emit("notice","\u65E0\u6CD5\u8FDB\u5165\u5DE5\u574A \xB7 "+r.message),this.emit("room",null),console.warn(r),!1}finally{this.busy=!1,this.emit("busy","")}}beginRoom(t){t.door(0),this.place(Hi([0,1.58,t.depth/2+2.69],[0,1.46,-1],59))}roomPose(t){let[,e,n]=this.room.stops[t];return Hi(e,n,61)}station(t){if(!(!this.room||this.busy||!this.room.stops[t]))return this.keys.clear(),this.fly(this.roomPose(t),1100)}async exit(){if(!this.room||this.busy)return;this.interrupt(),this.busy=!0,this.keys.clear(),this.velocity.setScalar(0);let{outside:t,foot:e,mode:n,anchor:i}=this.returnPoint,r=this.room;try{await this.fly(Hi([0,1.56,r.depth/2-1.25],[0,1.53,r.depth/2+2.7],64),930,0,o=>r.door(uu(fs((o-.6)/.4,0,1)))),this.emit("veil",!0),await this.emit("fade"),this.room=null,this.foot=e,this.mode=n,this.anchor=i,this.place(i?ds(i,this.camera.aspect,t):t),this.field.update(this.camera,this.quality,!0),this.emit("room",null),await r0(),this.emit("veil",!1),this.emit("exited",r.id,!!e,n)}finally{this.busy=!1}}async enableXR(){if(!navigator.xr||!await navigator.xr.isSessionSupported("immersive-vr"))throw Error("\u5F53\u524D\u8BBE\u5907\u6CA1\u6709\u53EF\u7528\u7684 WebXR \u5934\u663E");if(this.renderer.xr.isPresenting)return this.renderer.xr.getSession().end();let t=await navigator.xr.requestSession("immersive-vr",{optionalFeatures:["local-floor","bounded-floor"]}),e=this.renderer.xr;e.enabled=!0,e.setReferenceSpaceType(t.enabledFeatures?.includes("local-floor")?"local-floor":"local"),this.usesFloor=t.enabledFeatures?.includes("local-floor"),t.addEventListener("end",()=>{e.enabled=!1,this.resize(),this.field.previous=null,this.emit("xr",!1)}),t.addEventListener("select",n=>{if(this.room){this.exit();return}let i=n.frame.getPose(n.inputSource.targetRaySpace,e.getReferenceSpace());if(!i)return;let r=this.xrGroup.matrixWorld.clone().multiply(new xt().fromArray(i.transform.matrix)),o=new An(Qn().setFromMatrixPosition(r),Qn(0,0,-1).transformDirection(r)),a=this.pick(o);Fe[a]&&this.enter(a)}),await e.setSession(t),this.emit("xr",!0)}eyes(){let t=this.renderer.xr;if(!t.isPresenting)return this.camera;let e=this.xrGroup;return e.position.copy(this.camera.position),this.usesFloor&&(e.position.y-=ba),e.quaternion.copy(this.camera.quaternion),e.updateMatrixWorld(!0),t.updateCamera(this.xrCam),this.xrCam}frame(t){if(!this.field||this.muted)return;let e=fs((t-this.lastFrame)*.001,0,.065);this.lastFrame&&t>this.lastFrame&&this.frames.push(t-this.lastFrame),this.lastFrame=t,this.tween?this.tickTween(t):this.busy||(this.nav?.active&&this.moveLead(e),this.step(e)),this.camera.updateMatrixWorld(!0),this.renderer.info.reset();let n=this.eyes(),i=this.renderer.xr,r=!0;if(this.room)this.staticFrame=!1,this.renderer.setClearColor(14210495),this.renderer.clear(!0,!0,!0),this.renderer.render(this.room.scene,n);else{this.field.setStreetCapture(this.mode==="street"&&!i.isPresenting);let o=this.field.update(i.isPresenting?i.getCamera():n,this.quality),a=!i.isPresenting&&!this.busy&&!this.tween&&!this.nav?.active&&!this.layers?.scene.children.length&&!this.field.pending&&this.field.stats.complete&&this.field.stats.revision===o;r=!a||!this.staticFrame||!n.matrixWorld.equals(this.previousWorld)||!n.projectionMatrix.equals(this.previousProjection),r&&(this.field.draw(n),this.layers?.render(this.renderer,n,t*.001),this.previousWorld.copy(n.matrixWorld),this.previousProjection.copy(n.projectionMatrix)),this.staticFrame=a,!this.firstDraw&&this.field.stats.draw>0&&(this.firstDraw=!0,this.emit("paint"))}if(r&&this.drawnFrames++,this.frameCount++,!this.statsAt||t-this.statsAt>570){let o=this.frames.reduce((a,c)=>a+c,0);this.metrics={fps:o?1e3*this.drawnFrames/o:0,frames:this.frameCount,idle:this.staticFrame&&!r,heading:e0(this.camera),draw:this.field.stats.draw,ms:this.field.stats.ms,calls:this.renderer.info.render.calls,mode:this.mode},this.statsAt=t,this.frames.length=0,this.drawnFrames=0,this.emit("metrics",this.metrics)}(!this.overlayAt||t-this.overlayAt>45)&&(this.overlayAt=t,this.emit("labels")),this.emit("frame",t)}dispose(){this.renderer.setAnimationLoop(null),this.field?.dispose(),this.renderer.dispose()}};var Db={search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',spark:'<path d="M10 3c1.2 5.9 2.5 7.5 8 9-5.5 1.4-6.8 3-8 9-1.4-6-2.6-7.6-8-9 5.4-1.5 6.6-3.1 8-9ZM19 2v6m-3-3h6m-3 12v4m-2-2h4"/>',leaf:'<path d="M3 21c3-5 6-8.2 12-11M6 18C-1 6 14 6 20 3c1 10-1 18-11 16"/>',house:'<path d="M2 10c3-.5 7-3.7 10-7 3 3.3 7 6.5 10 7M3 12h18M6 12v8m12-8v8M3 20h18M10 20v-5h4v5"/>',aperture:'<circle cx="12" cy="12" r="9.3"/><path d="m6 5 6 10m3.8-11.2-6 10.4M21 12H10m8 7L12 9M8 20l6-10M3 12h11"/>',pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.65"/>',xr:'<path d="M7 5h10c2 0 3 1 3.4 3l1.2 7c.4 2-1.1 3.8-3 3.8H16c-1.7 0-2.7-2.7-4-2.7s-2.3 2.7-4 2.7H5.4a3 3 0 0 1-3-3.8l1.2-7C4 6 5 5 7 5Z"/><circle cx="8" cy="12" r="1.8"/><circle cx="16" cy="12" r="1.8"/>',full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M11 11h1v5h1M12 7.4v.2"/>',next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',walk:'<circle cx="14" cy="4" r="1.6"/><path d="m7 12 1-3 4-2 3 4 3 1m-6-5-1.4 7 4.4 3v4m-5-7-1 4-3 3"/>',rise:'<path d="M3 16 12 11l9 5-9 5-9-5Zm9-8V2m-3 3 3-3 3 3"/>',door:'<path d="M13 5V3H4v18h9v-2m-3-7h11m-4-4 4 4-4 4"/>',eye:'<path d="M2 12c5-9 15-9 20 0-5 9-15 9-20 0Z"/><circle cx="12" cy="12" r="3"/>',close:'<path d="M6 6l12 12M6 18 18 6"/>',arrow:'<path d="M3 12h18m-6-6 6 6-6 6"/>',play:'<path d="M6 4 20 12 6 20Z"/>',pause:'<path d="M8 5v14m8-14v14"/>',chart:'<path d="M4 20V9m5 11V4m6 16v-6m5 6V7"/>',route:'<path d="M5 6h11c6 0 6 6 1 6H7c-5 0-5 6 1 6h10"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>'},Jt=s=>'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.72" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+Db[s]+"</svg>",o0=(s=document)=>s.querySelectorAll("[data-icon]").forEach(t=>{t.innerHTML=Jt(t.dataset.icon)});var of=["\u4E24\u5927\u4E00\u5C0F\uFF0C\u5B69\u5B501\u7C731\uFF0C\u9884\u7B97150\u5143\uFF0C\u8FD8\u67093\u5C0F\u65F6\uFF0C\u4E0D\u60F3\u8D70\u56DE\u5934\u8DEF","\u5DF2\u5165\u56ED\uFF0C\u5E26\u8001\u4EBA\u548C\u63A8\u8F66\uFF0C\u60F3\u53C2\u89C2\u8C46\u8150\u574A\uFF0C\u6709\u4E24\u5C0F\u65F6","\u5DF2\u5165\u56ED\uFF0C\u4EB2\u5B50\u8C46\u8150DIY\uFF0C\u9884\u7B9780\u5143\uFF0C\u60F3\u627E\u6797\u836B\u548C\u5BA4\u5185\u907F\u96E8"],tr=[[1325,"\u725B\u5C9B\u4E0E\u767D\u62F1\u6865","\u6C34\u5CB8\u6F2B\u6E38"],[143,"\u6469\u5929\u8F6E\u4E0E\u6CB3\u6E7E","\u6E38\u4E50\u533A"],[15,"\u897F\u95E8\u5165\u6C34\u5DF7","\u4F4E\u7A7A\u822A\u7EBF"],[1500,"\u767D\u5899\u9EDB\u74E6","\u975E\u9057\u4F5C\u574A\u8857"],[1501,"\u5317\u95E8\u8FCE\u5BA2","\u6E38\u5BA2\u4E2D\u5FC3"],[1502,"\u6C34\u4E0A\u4E50\u56ED","\u4EB2\u6C34\u6E38\u4E50"],[1503,"\u5929\u9E45\u6E56\u7554","\u840C\u5BA0\u4E50\u56ED"],[1504,"\u6469\u5929\u8F6E\u4E0E\u5929\u9645\u7EBF","\u5168\u56ED\u7EB5\u89C8"],[1505,"\u6797\u68A2\u4E0E\u9A6C\u573A","\u5357\u5CB8\u98CE\u5149"],[464,"\u6C34\u6749\u957F\u5824","\u6797\u4E0B\u6F2B\u6E38"],[901,"\u9694\u6C34\u671B\u6C5F\u5357","\u4F4E\u7A7A\u822A\u7EBF"],[1463,"\u897F\u95E8\u4E0A\u7A7A","\u5165\u56ED\u5E7F\u573A"]],er={balanced:"\u5747\u8861\u63A8\u8350",stroller:"\u5A74\u513F\u8F66 / \u957F\u8005\u5E73\u5761",shade:"\u6E05\u51C9\u6797\u836B / \u5BA4\u5185"},Ub=[[jn,"\u5317\u95E8\u6E38\u5BA2\u4E2D\u5FC3"],["GATE_WEST","\u897F\u95E8"],["FERRIS_PLAZA","\u6469\u5929\u8F6E\u5E7F\u573A"],["WATERSIDE_CORRIDOR","\u4E34\u6C34\u957F\u5ECA"],["WORKSHOP_TOFU_DOOR","\u8C46\u8150\u574A\u95E8\u524D"]],Bt=s=>String(s??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),De=(s,t,e="",n="chip",i="")=>'<button type="button" data-act="'+Bt(s)+'" data-id="'+Bt(e)+'" class="'+n+'" '+i+">"+t+"</button>",xe=(s,t,e="",n=!1,i="")=>De(s,t,e,"act "+(n?"secondary":"primary"),i),Sn=(s,t,e,n)=>De(s,t,e,"chip",n===void 0?"":'aria-pressed="'+!!n+'"'),lo=(s,t=s)=>s===t?"\xA5"+s:"\xA5"+s+"\u2013"+t,wi=s=>s>=1e3?(s/1e3).toFixed(2)+" \u516C\u91CC":Math.round(s)+" \u7C73",zn=(s,t)=>Bt(s.name(t)),ps=s=>s?.length?'<div class="warn">'+[...new Set(s)].map(Bt).join("<br>")+"</div>":"",nr=s=>'<div class="metric">'+s.map(([t,e])=>"<div><b>"+e+"</b><small>"+t+"</small></div>").join("")+"</div>",c0=s=>'<span class="stage-no">'+String(s+1).padStart(2,"0")+"</span>",uo=(...s)=>'<div class="pair">'+s.join("")+"</div>",bi=s=>'<div class="group">'+s.join("")+"</div>",af=(s,t)=>'<div class="row"><span>'+s+'</span><span class="price">'+t+"</span></div>",oe=s=>'<p class="fine">'+s+"</p>",ho=s=>'<div class="note">'+s+"</div>",ir=(s,t)=>"<details><summary>"+s+"</summary>"+t+"</details>",cf=(s,t)=>{let e=t.included_in_ticket?"\u542B\u5927\u95E8\u7968":t.price_max?lo(t.price_min,t.price_max):"\u8D39\u7528\u5F85\u6838\u5B9E",n=s.status(t.id)!=="\u5F00\u653E";return De("poi","<span>"+zn(s,t.id)+"<small>"+Bt(t.group)+" \xB7 "+(n?s.status(t.id):e)+"</small></span>"+(Fe[t.id]?'<span class="status">\u53EF\u6B65\u5165</span>':"")+Jt("next"),t.id,"row")};function du(s,t,e){let n=[...Ub];return e&&!n.some(([i])=>i===e)&&n.unshift([e,"\u5F53\u524D\u4F4D\u7F6E \xB7 "+s.name(e)]),n.some(([i])=>i===t)||n.unshift([t,s.name(t)]),'<label for="origin">\u51FA\u53D1\u5730\u70B9</label><select id="origin">'+n.map(([i,r])=>'<option value="'+Bt(i)+'" '+(i===t?"selected":"")+">"+Bt(r)+"</option>").join("")+"</select>"}var l0=(s,t)=>{if(!t)return ps(["\u6682\u65F6\u6CA1\u6709\u6EE1\u8DB3\u6761\u4EF6\u7684\u901A\u8DEF\u3002"]);let e=t.bridges.map(n=>Bt(s.bridges[n].name));return nr([["\u8DEF\u7A0B\u4F30\u8BA1",wi(t.meters)],["\u6B65\u884C\u7EA6",t.walkMin+" \u5206\u949F"],["\u6797\u836B\u4F30\u8BA1",t.shade+"%"]])+(e.length?oe("\u7ECF\u8FC7 "+e.join("\u3001")):"")+ps(t.warnings)},Aa=s=>oe("\u5B9E\u7EBF\u8D34\u5408\u91CD\u5EFA\u8DEF\u9762\uFF0C\u865A\u7EBF\u4E3A\u8DEF\u7F51\u63A8\u7B97"+(s?"\u3002\u5F53\u524D\u8DEF\u7EBF\u6709 "+s.percent+"% \u91C7\u6837\u70B9\u547D\u4E2D\u5730\u9762":"")),Ea=(s="")=>uo(xe("lead",Jt("walk")+"\u5F00\u59CB\u9886\u822A",s),xe("fast",Jt("play")+"\u7A7A\u4E2D\u5FEB\u89C8",s,!0));function lf(s,t){return s.rooms[t].menu_items.map(e=>af(Bt(e.name),lo(e.price_cny))).join("")+oe("\u5355\u4EFD\u53C2\u8003\u4EF7 \xB7 \u53C2\u89C2\u514D\u8D39\uFF0C\u4F53\u9A8C\u81EA\u9009\uFF0C\u4EE5\u95E8\u5E97\u5F53\u65E5\u516C\u793A\u4E3A\u51C6\u3002"+(t==="S02"?"\u9152\u7C7B\u4F53\u9A8C\u4EC5\u9762\u5411\u6210\u5E74\u4EBA\u3002":""))}function u0(s,t){let e=Object.keys(Fe).map(n=>cf(s,s.pois[n])).join("");return t?'<div class="offer"><span class="eyebrow">\u8DE8\u6865\u4F18\u4EAB \xB7 '+fn+"</span><strong>"+zn(s,t.id)+"</strong><p>\u4ECE\u6469\u5929\u8F6E\u5E7F\u573A\u51FA\u53D1\uFF0C\u8DE8\u8FC7\u6728\u6808\u6865"+(t.via?"\uFF0C\u987A\u8BBF"+zn(s,t.via):"")+'\u3002</p><p class="fine">'+wi(t.route.meters)+" \xB7 \u7EA6 "+t.route.walkMin+" \u5206\u949F"+(t.via?" \xB7 \u6BD4\u76F4\u8FBE\u591A "+t.extra+" \u7C73":"")+"</p>"+xe("offer","\u770B\u5DE5\u827A\u4E0E\u4EF7\u76EE "+Jt("arrow"),t.id)+"</div><h3>\u6B65\u5165\u5F0F\u5DE5\u574A</h3>"+e+oe("\u5BA4\u5916\u6765\u81EA\u822A\u62CD\u4E09\u7EF4\u91CD\u5EFA\u3002\u4E24\u95F4\u5BA4\u5185\u6309\u975E\u9057\u5DE5\u827A\u590D\u539F\uFF0C\u4F7F\u7528\u72EC\u7ACB\u70D8\u7119\u5149\u7167\u3002"):e+ho("\u4E24\u95F4\u5DE5\u574A\u76EE\u524D\u5747\u6682\u505C\u63A5\u5F85\u3002")}function h0(s,t,e,n,i){return du(s,t,e)+'<label for="wish">\u540C\u884C\u4EBA\u6570\u3001\u8EAB\u9AD8\u3001\u65F6\u95F4\u4E0E\u9884\u7B97</label><textarea id="wish" rows="3" maxlength="320" placeholder="\u544A\u8BC9\u6211\u4F60\u60F3\u600E\u4E48\u73A9">'+Bt(n)+"</textarea>"+bi(["\u4EB2\u5B50 150 \u5143","\u957F\u8005\u5E73\u5761","\u8C46\u8150 DIY"].map((r,o)=>Sn("example",r,o)))+oe("\u672A\u8BF4\u660E\u5DF2\u8D2D\u7968\u65F6\u8BA1\u5165\u5927\u95E8\u7968\u3002\u5E74\u9F84\u4E0D\u80FD\u4EE3\u66FF\u8EAB\u9AD8\uFF0C\u4F18\u60E0\u8D44\u683C\u672A\u660E\u65F6\u6309\u5168\u7968\u9884\u7559\u3002")+ir("\u53EF\u9009 \xB7 \u8054\u7F51\u504F\u597D\u6392\u5E8F",oe("\u9ED8\u8BA4\u79BB\u7EBF\u3002\u586B\u5199\u540E\u4F1A\u5411\u6307\u5B9A\u63A5\u53E3\u53D1\u9001\u9700\u6C42\u548C\u516C\u5F00\u666F\u70B9\u540D\u5F55\uFF0C\u5BC6\u94A5\u4EC5\u4FDD\u7559\u5728\u5F53\u524D\u9875\u9762\u3002")+'<label>\u517C\u5BB9\u63A5\u53E3\u5730\u5740<input id="endpoint" autocomplete="off" placeholder="https://\u2026" value="'+Bt(i.endpoint)+'"></label><label>\u6A21\u578B\u540D\u79F0<input id="model" autocomplete="off" value="'+Bt(i.model)+'"></label><label>\u8BBF\u95EE\u5BC6\u94A5<input type="password" autocomplete="off" id="secret"></label>'+De("offline","\u6062\u590D\u79BB\u7EBF","","link"))+oe("\u53C2\u8003 2024\u20132026 \u5E74\u7968\u52A1\u8D44\u6599\u3002"+Wg+"\u3002")}function uf(s,t,e){let n=t.items.map(r=>De("poi","<span>"+zn(s,r.id)+(r.experience?"<small>"+Bt(r.experience)+"</small>":r.optional?"<small>\u53E6\u9009\u6700\u591A "+lo(r.optional)+"\uFF0C\u672A\u8BA1\u5165</small>":"")+"</span><small>"+r.stay+" \u5206\u949F</small><b>"+(r.max?lo(r.min,r.max):"\u5DF2\u542B")+"</b>",r.id,"row")).join(""),i=Xg(t.intent);return'<div class="split"><small>'+(t.ranked?"\u8054\u7F51\u504F\u597D \xB7 \u672C\u5730\u6838\u4EF7":"\u79BB\u7EBF\u591A\u76EE\u6807\u89C4\u5212")+" \xB7 "+t.solverMs+" ms</small>"+De("plan","\u8C03\u6574\u6761\u4EF6","","link")+"</div>"+(t.route?nr([["\u5168\u7A0B\u9884\u4F30",lo(t.costMin,t.costMax)],["\u6E38\u73A9\u542B\u6B65\u884C",t.time+" \u5206\u949F"],["\u6B65\u884C",wi(t.route.meters)]])+"<p><b>"+er[t.route.mode]+"</b> \xB7 "+zn(s,t.route.start)+"\u51FA\u53D1</p>":"")+ps(t.warnings)+af("\u5927\u95E8\u7968<small>"+Bt(i)+"</small>",lo(t.gateMin,t.gateMax))+(n?'<div class="stops">'+n+"</div>":"")+(t.route?Aa(e):"")+oe("\u6309 2024\u20132026 \u5E74\u56ED\u533A\u8D44\u6599\u4F30\u7B97\uFF0C\u672A\u9009\u7684\u5355\u9879\u6D88\u8D39\u4E0D\u8BA1\u5165\u603B\u4EF7\u3002")}function a0(s){let t=s.observations,e=t?.rise_m!=null&&t?.ground_support>=.65,n=t?.heights_m??[],i="";if(e){let r=n.filter(u=>u!=null),o=Math.min(...r),a=Math.max(1.5,Math.max(...r)-o),c="",l=!0;for(let u=0;u<n.length;u++){if(n[u]==null){l=!0;continue}c+=(l?"M":"L")+(3+u*306/(n.length-1)).toFixed(1)+" "+(51-45*(n[u]-o)/a).toFixed(1),l=!1}i='<svg class="chart" viewBox="0 0 312 58" role="img" aria-label="\u9AD8\u7A0B\u5256\u9762\uFF0C\u7EB5\u8F74\u653E\u5927"><path d="M2 52H310" stroke="#abc3b8"/><path d="'+c+'" stroke="#19765e" stroke-linecap="round" stroke-width="2.2" fill="none"/></svg>'}return'<div class="row"><span><b>'+Bt(s.name)+"</b><small>"+(e?"\u91CD\u5EFA\u4F30\u8BA1 \xB7 \u5730\u9762\u8986\u76D6 "+Math.round(t.ground_support*100)+"%":"\u5BFC\u89C8\u56FE\u4F30\u8BA1 \xB7 \u91CD\u5EFA\u652F\u6491\u4E0D\u8DB3")+"</small></span><span>\u9AD8\u5DEE\u7EA6 "+(e?t.rise_m:s.rise_m).toFixed(2)+" m</span></div>"+i}function d0(s,t,e,n){let i=t.map((o,a)=>{let c=o&&t[0]?Math.round(o.meters-t[0].meters):0,l=Object.values(er)[a];return De("variant",'<span class="split"><b>'+l+"</b><span>"+(o?wi(o.meters):"\u4E0D\u53EF\u8FBE")+"</span></span>"+(o?"<small>\u6700\u5927\u5761\u5EA6\u7EA6 "+Number(o.maxSlope).toFixed(1)+"\xB0 \xB7 \u6797\u836B\u7EA6 "+o.shade+"%"+(a&&c?" \xB7 "+(c>0?"\u591A\u8D70 ":"\u5C11\u8D70 ")+Math.abs(c)+" \u7C73":"")+"</small>":""),a,"route-choice",'aria-pressed="'+(e===a)+'" '+(o?"":"disabled"))}).join(""),r=t[e];return"<p><b>"+zn(s,r?.start??jn)+"</b> \u51FA\u53D1 \xB7 \u725B\u5C9B\u666F\u89C2 \u2192 \u8C46\u8150\u574A</p>"+i+ps(r?.warnings)+(r?oe("\u5761\u5EA6\u91CD\u5EFA\u652F\u6491 "+r.slopeCoverage+"% \xB7 \u6811\u51A0\u652F\u6491 "+r.shadeCoverage+"% \xB7 \u7F3A\u6D4B\u6CBF\u7528\u8DEF\u7F51\u4F30\u503C"):"")+(e===2?ho("\u53EF\u5728\u8C46\u8150\u574A\u5165\u5185\u4F11\u606F\u3002\u6811\u836B\u4E0E\u5BA4\u5185\u5206\u5F00\u8BA1\u7B97\uFF0C\u6811\u51A0\u4E0D\u80FD\u906E\u6321\u66B4\u96E8\u3002"):"")+ir("\u6865\u9762\u9AD8\u5DEE\u4E0E\u6570\u636E\u6765\u6E90",a0(s.bridges[kn])+a0(s.bridges[$s])+oe("\u9AD8\u5DEE\u53D6\u6865\u9876\u4E0E\u4E24\u7AEF\u7684\u5DEE\u503C\u3002\u7EB5\u8F74\u653E\u5927\uFF0C\u5761\u5EA6\u4E3A\u6A21\u578B\u4F30\u8BA1\uFF0C\u5B9E\u9645\u65E0\u969C\u788D\u6761\u4EF6\u8BF7\u4EE5\u73B0\u573A\u4E3A\u51C6\u3002"))+Aa(n)}function f0(s,t,e,n){let i=e.bridges.find(l=>l.id===kn),r=s.closed.has(kn),o=bi([Sn("congest","\u767D\u62F1\u6865\u62E5\u5835","",t.congested),Sn("closure",r?"\u6062\u590D\u901A\u884C":"\u4E34\u65F6\u5C01\u6865",kn,r),Sn("stagger","\u591A\u73ED\u9519\u5CF0","",t.stagger)]),a=e.bridges.map(l=>{let u=n?l.before:l.after;return'<div class="bar"><div class="split"><span>'+Bt(l.name)+"</span><b>"+l.before+" \u2192 "+l.after+' \u4EBA</b></div><div class="gauge"><i class="'+(u>l.threshold?"over":"")+'" style="width:'+100*u/300+'%"></i></div><small>'+(l.closed?"\u4E34\u65F6\u5C01\u95ED":u>l.threshold?"\u8D85\u51FA\u9608\u503C\uFF0C\u5EFA\u8BAE\u5206\u6D41":"\u672A\u8D85\u9884\u8B66\u9608\u503C")+" \xB7 \u9884\u8B66 "+l.threshold+" \u4EBA</small></div>"}).join(""),c=e.after.map(({team:l,delay:u,route:h})=>De("team","<span>"+l+" \u73ED \xB7 "+(u?"\u5EF6\u540E "+u+" \u5206\u949F":"\u7ACB\u5373\u51FA\u53D1")+"<small>"+h.stops.map(d=>zn(s,d)).join(" \u2192 ")+"</small></span>"+Jt("next"),l,"row")).join("");return"<p><b>\u7814\u5B66\u56E2 \xB7 6 \u4E2A\u73ED / 300 \u4EBA</b></p>"+o+nr([["\u767D\u62F1\u6865\u539F\u5CF0\u503C",i.before+" \u4EBA"],["\u65B9\u6848\u5CF0\u503C",i.after+" \u4EBA"],["\u53EF\u6392\u73ED\u7EA7",e.after.length+" / 6"]])+bi([Sn("before","\u5206\u6D41\u524D","",n),Sn("after","\u5206\u6D41\u540E","",!n),Sn("reset","\u6062\u590D\u521D\u59CB")])+"<h3>\u7A84\u6865\u8D1F\u8F7D</h3>"+a+(e.feasible?"":ps(["\u5B58\u5728\u8D85\u8F7D\u6216\u65E0\u6CD5\u6392\u73ED\u7684\u56E2\u961F\uFF0C\u8BF7\u8C03\u6574\u65F6\u6BB5\u6216\u5F00\u653E\u8BBE\u65BD\u3002"]))+oe("\u70ED\u529B\u8868\u793A\u73ED\u7EA7\u7D2F\u8BA1\u9014\u7ECF\u4EBA\u6570\uFF0C\u5CF0\u503C\u6309\u5728\u6865\u65F6\u6BB5\u91CD\u53E0\u4F30\u7B97\u3002\u5B9E\u65F6\u5BA2\u6D41\u3001\u7968\u52A1\u4E0E\u6392\u961F\u63A5\u53E3\u5F85\u63A5\u5165\u3002")+ir("\u67E5\u770B\u5404\u73ED\u7684\u8DEF\u7EBF\u4E0E\u65F6\u5DEE",c||"\u65E0\u53EF\u7528\u73ED\u7EA7\u8DEF\u7EBF")}function p0(s,t){let n=t.state.preferred,{counts:i,rate:r}=t.report(n),a=["\u66DD\u5149","\u67E5\u770B\u8BE6\u60C5","\u53D1\u8D77\u5BFC\u822A","\u6B65\u5165\u9884\u89C8"].map((c,l)=>'<div class="bar"><div class="split"><span>'+c+"</span><b>"+i[l]+'</b></div><div class="gauge"><i style="width:'+100*i[l]/Math.max(1,i[0])+'%"></i></div></div>').join("");return"<h3>\u8DE8\u6865\u4F18\u4EAB\u6295\u653E</h3>"+bi(["S01","S02"].map(c=>Sn("publish",zn(s,c),c,c===n)))+oe("\u9762\u5411\u6469\u5929\u8F6E\u5E7F\u573A\u5468\u8FB9\u6E38\u5BA2\u3002\u540C\u4E00\u6D4F\u89C8\u5668\u7684\u5BFC\u89C8\u9875\u4F1A\u540C\u6B65\u53D8\u5316\u3002")+"<p>\u5F53\u524D\u5F15\u6D41\u81F3 <b>"+zn(s,n)+"</b></p>"+a+ho("\u6B65\u5165\u9884\u89C8\u8F6C\u5316\u7387\u3000<b>"+(r==null?"\u6682\u65E0\u66DD\u5149":r+"%")+"</b>")+oe("\u4EC5\u7EDF\u8BA1\u672C\u673A\u6F14\u793A\u4F1A\u8BDD\u6309\u987A\u5E8F\u5B8C\u6210\u7684\u4E92\u52A8\uFF0C\u6BCF\u6B21\u8BBF\u95EE\u53BB\u91CD\u3002\u6B65\u5165\u5BA4\u5185\u9884\u89C8\u4E0D\u4EE3\u8868\u5230\u5E97\u3001\u6D88\u8D39\u6216\u6838\u9500\u3002")}function m0(s){return[kn,$s,"A04","S01","S02","W04","S08","P08","F03"].map(e=>{let n=s.status(e)==="\u5F00\u653E";return af(Bt(s.bridges[e]?.name||s.name(e))+"<small>"+s.status(e)+"</small>",De("closure",n?"\u6682\u505C":"\u6062\u590D",e,"status "+(n?"":"danger")))}).join("")+oe("\u4EC5\u5F71\u54CD\u672C\u673A\u63A8\u6F14\u3002\u8FD0\u884C\u4E2D\u7684\u6E38\u5BA2\u8DEF\u7EBF\u4F1A\u968F\u8BBE\u65BD\u53D8\u66F4\u91CD\u65B0\u8BA1\u7B97\u3002")}var x0="yl.yanxue.customRoutes.v1";var df="https://yanxue-pricing-lab.pages.dev",Fb=[[/豆腐坊|磨豆浆|石磨豆浆|豆腐DIY/i,["S01","WORKSHOP_TOFU_DOOR"]],[/酒坊|花露酒|封坛|酿酒/i,["S02","WORKSHOP_WINE_DOOR"]],[/粉条坊|老味道/i,["S03","WORKSHOP_NOODLE"]],[/暨阳书画|书画社/i,["S04","WORKSHOP_CERAMIC"]],[/沙洲春晓|糕点坊/i,["S05","WORKSHOP_PASTRY"]],[/永瓷工坊|拉胚|陶瓷|古窑/i,["S06","WORKSHOP_CERAMIC"]],[/永联美术馆|美术馆/i,["S08","WORKSHOP_ART"]],[/永联戏楼|戏楼|戏台/i,["S09","WORKSHOP_OPERA"]],[/永联文体馆|文体中心|射击馆|篮球馆|冠军/i,["W04","SPORTS_HALL_ENTRY"]],[/北门|游客中心|入园集结|返程集结|集合签退|集合离场/i,["GATE_NORTH"]],[/西门/i,["GATE_WEST"]],[/田野厨房|稻田餐厅|稻田小课堂|割水稻|水稻体验|水稻画框|水稻/i,["F01","PADDY_REST_ENTRY"]],[/枇杷小院|手工区|室内手作/i,["F02","FARM_COURTYARD"]],[/木楝花下|木槿花下|牛岛|湖心岛/i,["F03","COW_CENTER"]],[/新农耕长廊|商业连廊|商业区/i,["W10","COMMERCIAL_CORRIDOR","F05"]],[/农耕长廊|农耕文化长廊/i,["C02","CAMP_CORRIDOR"]],[/阳光大?草坪|大草坪|拓展草坪/i,["SUNSHINE_LAWN_N","SUNSHINE_LAWN_SE"]],[/海狮表演|海狮剧场/i,["P03","PET_SWAN_NE"]],[/小猪跳水/i,["P14","BR_11_AVIARY_BRIDGE_B"]],[/动物表演|动物剧场/i,["P19","PET_TRAIN_TURN"]],[/百鸟园/i,["P15","PET_AVIARY_HUB"]],[/天鹅湖/i,["P08","PET_SWAN_NE"]],[/生态马场|马场|观光塔/i,["P29","P28","PET_RANCH_CENTER"]],[/紫藤长廊/i,["G06","PET_WISTERIA"]],[/白鹿园/i,["G13","BR_10_SWAN_LAKE_A"]],[/水豚|鸽子广场|百花球/i,["G08","G11","PET_PLAZA_CENTER"]],[/肥米粒.*南|萌宠.*南|迷雾兽林|黇鹿|梅花鹿|麋鹿/i,["P26","P23","PET_COURTYARD_WEST"]],[/肥米粒|萌宠乐园|萌宠|动物区|动物朋友|喂动物|投喂/i,["G08","G11","PET_PLAZA_CENTER"]],[/农家土灶|土灶区|土灶|野炊/i,["C04","CAMP_STOVE_HUB"]],[/滨水平台|粉色沙滩|沙滩/i,["C05","CAMP_STOVE_HUB"]],[/南门菜地|小菜地|小菜园|菜地/i,["C03","CAMP_MID_S"]],[/小森林营地|小森林|庇护所|营地/i,["C02","C01","CAMP_CORRIDOR"]],[/水上乐园|水乐园|水世界|海浪池|大喇叭|儿童水寨/i,["W08","W01","WATERPARK_GATE"]],[/游乐区|游乐场|摩天轮|旋转木马/i,["A04","FERRIS_PLAZA"]],[/作坊街|作坊区|老街/i,["S01","WORKSHOP_TOFU_DOOR","S08"]]];function Ob(s){return String(s||"").toLowerCase().replace(/[\s·\-—_()（）【】[\]「」『』,，。、:：;；/\\]+/g,"")}function g0(s){let t=Ob(s),e=new Set;for(let n=0;n<t.length-1;n++)e.add(t.slice(n,n+2));return e}function Ra(s,t){let e=g0(s),n=g0(t);if(!e.size||!n.size)return 0;let i=0;for(let r of e)n.has(r)&&i++;return i/Math.min(e.size,n.size)}function Ca(s,t){return!t||!s?!1:s.pois?.[t]?!!s.pois[t].is_public:!!s.nodes?.[t]}function hf(s,t){return!t||!s?null:s.pois?.[t]?s.pois[t].nearest_nav_node:s.nodes?.[t]?t:null}function Bb(s,t){return s.pois?.[t]?.three_pos?s.pois[t].three_pos:s.nodes?.[t]?.three?s.nodes[t].three:null}function _0(s,t=[]){let e=[];for(let l of t){if(!Number.isFinite(l?.x)||!Number.isFinite(l?.y))continue;let u=(l.targetIds||[]).find(d=>Ca(s,d)),h=u?Bb(s,u):null;h&&e.push({x:l.x,y:l.y,tx:h[0],tz:h[2]})}if(e.length<3)return null;let n=[[0,0,0],[0,0,0],[0,0,0]],i=[0,0,0],r=[0,0,0];for(let l of e){let u=[1,l.x,l.y];for(let h=0;h<3;h++){i[h]+=u[h]*l.tx,r[h]+=u[h]*l.tz;for(let d=0;d<3;d++)n[h][d]+=u[h]*u[d]}}let o=(l,u)=>{let h=l.map((d,f)=>[...d,u[f]]);for(let d=0;d<3;d++){let f=d;for(let x=d+1;x<3;x++)Math.abs(h[x][d])>Math.abs(h[f][d])&&(f=x);if(Math.abs(h[f][d])<1e-8)return null;[h[d],h[f]]=[h[f],h[d]];let p=h[d][d];for(let x=d;x<4;x++)h[d][x]/=p;for(let x=0;x<3;x++){if(x===d)continue;let m=h[x][d];for(let g=d;g<4;g++)h[x][g]-=m*h[d][g]}}return[h[0][3],h[1][3],h[2][3]]},a=o(n,i),c=o(n,r);return!a||!c?null:(l,u)=>[a[0]+a[1]*l+a[2]*u,.5,c[0]+c[1]*l+c[2]*u]}function kb(s,t,e=[],n=null){for(let h of[s?.targetId,s?.poiId,s?.nodeId])if(Ca(t,h))return{targetId:h,nodeId:hf(t,h),matchedBy:"direct",resolvedName:t.name(h)};let i=`${s?.location||""} ${s?.title||""}`.trim(),r=`${i} ${s?.activityName||""} ${s?.task||s?.note||""}`.trim();for(let h of[i,r])if(h){for(let[d,f]of Fb)if(d.test(h)){let p=f.find(x=>Ca(t,x));if(p)return{targetId:p,nodeId:hf(t,p),matchedBy:"alias",resolvedName:t.name(p)}}}let o=null,a=0;for(let h of e){let d=[h.title,...h.aliases||[]];for(let f of d){let p=Math.max(Ra(i,f),Ra(r,f)*.85);p>a&&(a=p,o=h)}}if(o&&a>=.45){let h=(o.targetIds||[]).find(d=>Ca(t,d));if(h)return{targetId:h,nodeId:hf(t,h),matchedBy:"zone",resolvedName:t.name(h)}}let c=null,l=0;for(let h of t.data.pois){if(!h.is_public)continue;let d=h.name,f=t.name(h.id);if(i&&(i.includes(d)||i.includes(f))){c=h,l=1;break}let p=Math.max(Ra(i,d),Ra(i,f),Ra(r,d)*.75);p>l&&(l=p,c=h)}if(c&&l>=.5)return{targetId:c.id,nodeId:c.nearest_nav_node,matchedBy:"poi",resolvedName:t.name(c.id)};if(Number.isFinite(s?.x)&&Number.isFinite(s?.y)){let h=n||_0(t,e);if(h){let d=h(s.x,s.y),f=Object.values(t.nodes).filter(x=>!x.indoor),p=t.nearest(d,f);if(p)return{targetId:p.id,nodeId:p.id,matchedBy:"coords",resolvedName:t.name(p.id)}}}let u=Ca(t,"GATE_NORTH")?"GATE_NORTH":Object.keys(t.nodes)[0];return{targetId:u,nodeId:u,matchedBy:"fallback",resolvedName:t.name(u)}}function fo(s,t,e="balanced",n=[]){if(!s?.stops?.length||!t)return null;let i=_0(t,n),r=s.stops.map((b,w)=>{let _=kb(b,t,n,i);return{...b,index:w,order:b.order||w+1,targetId:_.targetId,nodeId:_.nodeId,matchedBy:_.matchedBy,resolvedName:_.resolvedName,atMeters:0,reachable:!0}}),o=r[0],a=o.nodeId,c=[],l=[a],u=[],h=[],d=a,f=0,p=(b,w)=>{if(typeof t.itinerary=="function")return t.itinerary(b,[w],e);let _=t.route(b,[w],e);if(_)return _;if(w==="F03"&&t.nodes.FARM_EAST_FORK){let S=t.route(b,["FARM_EAST_FORK"],e);if(S)return S.warnings=[...S.warnings||[],"\u725B\u5C9B\u901A\u9053\u6682\u4E0D\u53EF\u7528\uFF0C\u5DF2\u6539\u4E3A\u767D\u62F1\u6865\u4E1C\u5CB8\u89C2\u666F\u8282\u70B9\u3002"],S}return null};for(let b=1;b<r.length;b++){let w=r[b];if(w.nodeId===d){w.atMeters=Math.round(f*10)/10;continue}let S=p(d,w.targetId);if(!S){w.reachable=!1,w.atMeters=Math.round(f*10)/10,h.push(`\u7B2C ${w.order} \u7AD9\u300C${w.location||w.resolvedName}\u300D\u5728\u5F53\u524D\u901A\u884C\u6761\u4EF6\u4E0B\u6682\u4E0D\u53EF\u8FBE\uFF0C\u5DF2\u987A\u5EF6\u4E0B\u4E00\u7AD9\u3002`);continue}if(S.warnings?.length)for(let A of S.warnings)h.includes(A)||h.push(A);for(let A of S.edges)c.push(A),l.push(A.to),f+=A.length_m;d=S.nodes.at(-1),w.nodeId=d,w.atMeters=Math.round(f*10)/10;let C=S.stops?.at(-1)||w.targetId;w.actualTargetId=C,u.push(C)}let x=Math.round(c.reduce((b,w)=>b+w.length_m,0)*10)/10,m=Math.round(Math.max(0,...c.map(b=>t.bridges?.[b.bridge_id]?.max_slope_deg??b.slope_deg??0))*10)/10,g=Math.round(100*c.reduce((b,w)=>b+w.length_m*(typeof t.shade=="function"?t.shade(w):w.shade_ratio??.5),0)/(x||1)),y=0,M=0;for(let b of c){let w=b.observation;w?.slope_deg!=null&&(y+=b.length_m*w.ground_support),w?.canopy_ratio!=null&&(M+=b.length_m*w.shade_support)}let v={start:a,stops:u.length?u:[o.targetId],requested:r.map(b=>b.targetId),mode:e,edges:c,nodes:l,bridges:[...new Set(c.map(b=>b.bridge_id).filter(Boolean))],warnings:h,meters:x,maxSlope:m,shade:g,walkMin:Math.ceil(x/(e==="stroller"?62:78)),slopeCoverage:Math.min(100,Math.round(100*y/(x||1))),shadeCoverage:Math.min(100,Math.round(100*M/(x||1))),studyId:s.id,studyName:s.name};return{studyRoute:s,route:v,resolvedStops:r,warnings:h}}function y0(s,t){if(!s?.resolvedStops?.length)return{current:null,next:null,index:0};let e=s.resolvedStops,n=Math.max(0,Number(t)||0),i=0;for(let a=0;a<e.length;a++)n>=e[a].atMeters-4&&(i=a);let r=e[i],o=e[Math.min(e.length-1,i+1)];return{current:r,next:o,index:i}}function ms(s,t){return{order:Number(s.order)||t+1,timeRange:String(s.timeRange||`\u7B2C ${t+1} \u7AD9`).trim(),duration:String(s.duration||"").trim(),location:String(s.location||s.title||s.activityName||`\u70B9\u4F4D ${t+1}`).trim(),activityName:String(s.activityName||s.title||s.location||`\u7814\u5B66\u73AF\u8282 ${t+1}`).trim(),task:String(s.task||s.note||s.goalAndContent||"").trim(),indoorOutdoor:String(s.indoorOutdoor||"").trim(),...s.targetId?{targetId:String(s.targetId)}:{},...Number.isFinite(Number(s.x))?{x:Number(s.x)}:{},...Number.isFinite(Number(s.y))?{y:Number(s.y)}:{}}}function fu(s,t=[]){let e=[],n=s;if(typeof s=="string"){let i=s.trim();if(!i)throw Error("\u8BF7\u8F93\u5165\u7814\u5B66\u8DEF\u7EBF JSON \u6216\u4E2D\u6587\u7AD9\u70B9\u5E8F\u5217");if(i.startsWith("{")||i.startsWith("["))try{n=JSON.parse(i)}catch{throw Error("JSON \u683C\u5F0F\u89E3\u6790\u5931\u8D25\uFF0C\u8BF7\u6838\u5BF9\u662F\u5426\u590D\u5236\u5B8C\u6574")}else{let r=i.split(/\r?\n/).map(a=>a.trim()).filter(Boolean),o=[];if(r.length===1&&/[→\->＞、，,]/.test(r[0])?r[0].split(/\s*(?:→|->|-->|＞|>|、|，|,)\s*/).map(c=>c.trim()).filter(Boolean).forEach((c,l)=>{o.push({order:l+1,timeRange:`\u7B2C ${l+1} \u7AD9`,duration:"",location:c,activityName:c,task:`\u5BFC\u5165\u81EA\u6587\u672C\u52A8\u7EBF \xB7 \u7B2C ${l+1} \u7AD9`})}):r.forEach((a,c)=>{let l=a.match(/^(\d{1,2}[:：]\d{2}\s*[-—~至到]\s*\d{1,2}[:：]\d{2}|\d{1,2}[:：]\d{2})/),u=l?l[1].replace(/：/g,":"):`\u7B2C ${c+1} \u7AD9`,h=(l?a.slice(l[0].length):a).replace(/^[\s|｜,，\-—:：]+/,"").trim();if(!h)return;let d=h.split(/\s*[|｜:：]\s*|\s{2,}/).filter(Boolean),f=d[0]||h,p=d[1]||f,x=d.slice(2).join(" \xB7 ")||h;o.push({order:o.length+1,timeRange:u,duration:"",location:f,activityName:p,task:x})}),!o.length)throw Error("\u672A\u80FD\u4ECE\u6587\u672C\u4E2D\u63D0\u53D6\u51FA\u6709\u6548\u7AD9\u70B9");return[{id:"custom-"+Date.now(),name:`\u81EA\u5B9A\u4E49\u7814\u5B66\u8DEF\u7EBF\uFF08${o.length} \u7AD9\uFF09`,subtitle:o.map(a=>a.location).slice(0,4).join(" \u2192 "),sourceLabel:"\u624B\u5DE5\u6587\u672C\u5BFC\u5165",audience:"\u81EA\u5B9A\u4E49\u7814\u5B66\u56E2",duration:`${o.length} \u4E2A\u7AD9\u70B9`,recommendedMode:"balanced",tags:["\u81EA\u5B9A\u4E49\u5BFC\u5165"],highlights:"\u7531\u6587\u672C\u52A8\u7EBF\u81EA\u52A8\u6620\u5C04\u81F3\u5B9E\u666F\u4E09\u7EF4\u8DEF\u7F51\u3002",stops:o}]}}if(n&&typeof n=="object"&&!Array.isArray(n)&&(n.docTitle||n.mapRouteMarkers||n.schedule)){let i=String(n.docTitle||n.title||n.name||"\u5BFC\u5165\u7814\u5B66\u65B9\u6848").trim(),r=Array.isArray(n.mapRouteMarkers)&&n.mapRouteMarkers.length?n.mapRouteMarkers:Array.isArray(n.schedule)?n.schedule.map((o,a)=>({order:a+1,timeRange:o.timeRange,duration:o.duration,location:o.location,activityName:o.activityName,note:o.goalAndContent||o.supportNotes})):[];if(r.length&&e.push({id:String(n.id||"plan-"+Date.now()),name:i,subtitle:String(n.subtitle||n.meta?.audience||"\u6765\u81EA yanxue-pricing-lab \u65B9\u6848").trim(),sourceLabel:"yanxue-pricing-lab \xB7 \u65B9\u6848\u5BFC\u5165",audience:String(n.meta?.audience||"\u7814\u5B66\u56E2\u961F").trim(),duration:String(n.meta?.totalDuration||`${r.length} \u4E2A\u7AD9\u70B9`).trim(),priceHint:n.pricingEstimate?.suggestedPricePerPerson?`\u5EFA\u8BAE\u62A5\u4EF7 \xA5${n.pricingEstimate.suggestedPricePerPerson} / \u4EBA`:"",recommendedMode:"balanced",tags:["\u65B9\u6848\u5BFC\u5165","\u6674\u5929\u4E3B\u7EBF"],highlights:String(n.subtitle||"\u4ECE yanxue-pricing-lab \u7814\u5B66\u65B9\u6848\u81EA\u52A8\u5BFC\u5165\u3002"),stops:r.map(ms)}),Array.isArray(n.rainyMapRouteMarkers)&&n.rainyMapRouteMarkers.length&&e.push({id:(n.id||"plan-"+Date.now())+"-rainy",name:`${i}\uFF08\u96E8\u5929\u5907\u9009\u7EBF\uFF09`,subtitle:"\u5BA4\u5185/\u534A\u5BA4\u5185\u907F\u96E8\u52A8\u7EBF \xB7 \u6765\u81EA yanxue-pricing-lab",sourceLabel:"yanxue-pricing-lab \xB7 \u96E8\u5929\u5907\u9009",audience:String(n.meta?.audience||"\u7814\u5B66\u56E2\u961F").trim(),duration:String(n.meta?.totalDuration||`${n.rainyMapRouteMarkers.length} \u4E2A\u7AD9\u70B9`).trim(),recommendedMode:"shade",tags:["\u96E8\u5929\u5907\u9009","\u5BA4\u5185\u907F\u96E8"],highlights:"\u4F18\u5148\u5BA4\u5185\u5DE5\u574A\u4E0E\u907F\u96E8\u8FDE\u5ECA\uFF0C\u96E8\u96EA\u5929\u53EF\u65E0\u7F1D\u5207\u6362\u3002",stops:n.rainyMapRouteMarkers.map(ms)}),e.length)return e}if(n&&typeof n=="object"&&Array.isArray(n.templates)){for(let i of n.templates)Array.isArray(i?.markers)&&i.markers.length&&e.push({id:String(i.id||"tpl-"+Math.random().toString(36).slice(2,8)),name:String(i.name||"\u8DEF\u7EBF\u6A21\u677F").trim(),subtitle:String(i.description||"\u6765\u81EA yanxue-pricing-lab \u8DEF\u7EBF\u6A21\u677F").trim(),sourceLabel:"yanxue-pricing-lab \xB7 \u8DEF\u7EBF\u6A21\u677F",audience:"\u7814\u5B66\u8DEF\u7EBF\u6A21\u677F",duration:`${i.markers.length} \u4E2A\u70B9\u4F4D`,recommendedMode:"balanced",tags:["\u8DEF\u7EBF\u6A21\u677F"],highlights:String(i.description||"\u540C\u6B65\u81EA yanxue-pricing-lab \u8DEF\u7EBF\u6A21\u677F\u5E93\u3002"),stops:i.markers.map(ms)});if(e.length)return e}if(n&&typeof n=="object"&&!Array.isArray(n)&&Array.isArray(n.markers)&&n.markers.length)return[{id:String(n.id||"tpl-"+Date.now()),name:String(n.name||"\u5BFC\u5165\u8DEF\u7EBF\u6A21\u677F").trim(),subtitle:String(n.description||"\u6765\u81EA yanxue-pricing-lab \u8DEF\u7EBF\u6A21\u677F").trim(),sourceLabel:"yanxue-pricing-lab \xB7 \u8DEF\u7EBF\u6A21\u677F",audience:"\u7814\u5B66\u56E2\u961F",duration:`${n.markers.length} \u4E2A\u70B9\u4F4D`,recommendedMode:"balanced",tags:["\u8DEF\u7EBF\u6A21\u677F"],highlights:String(n.description||"\u5BFC\u5165\u81EA\u8DEF\u7EBF\u6A21\u677F JSON\u3002"),stops:n.markers.map(ms)}];if(n&&typeof n=="object"&&Array.isArray(n.routes)){for(let i of n.routes)Array.isArray(i?.stops)&&i.stops.length&&e.push({...i,id:String(i.id||"route-"+Math.random().toString(36).slice(2,8)),name:String(i.name||"\u7814\u5B66\u8DEF\u7EBF").trim(),stops:i.stops.map(ms)});if(e.length)return e}if(n&&typeof n=="object"&&n.parkMap&&Array.isArray(n.parkMap.zones)){let i=n.parkMap.zones.filter(r=>r?.title);if(i.length)return[{id:"parkmap-"+Date.now(),name:`${n.parkMap.mapName||"\u56ED\u533A\u5730\u56FE"} \xB7 \u5168\u5206\u533A\u5DE1\u89C8`,subtitle:`${i.length} \u4E2A\u6807\u6CE8\u5206\u533A`,sourceLabel:"yanxue-pricing-lab \xB7 \u56ED\u533A\u5730\u56FE",audience:"\u5168\u56ED\u8E29\u70B9",duration:`${i.length} \u4E2A\u5206\u533A`,recommendedMode:"balanced",tags:["\u56ED\u533A\u5730\u56FE\u540C\u6B65"],highlights:String(n.parkMap.overallLayoutSummary||"\u540C\u6B65\u81EA\u56ED\u533A\u6807\u6CE8\u5206\u533A\u3002"),stops:i.slice(0,12).map((r,o)=>ms({order:o+1,timeRange:`\u5206\u533A ${o+1}`,location:r.title,activityName:r.title,note:r.content||r.category,indoorOutdoor:r.indoorOutdoor,x:r.x,y:r.y},o))}]}if(Array.isArray(n)&&n.length)return n[0]?.stops?n.filter(i=>Array.isArray(i?.stops)&&i.stops.length).map((i,r)=>({...i,id:String(i.id||`import-${Date.now()}-${r}`),name:String(i.name||`\u5BFC\u5165\u8DEF\u7EBF ${r+1}`),stops:i.stops.map(ms)})):[{id:"markers-"+Date.now(),name:`\u5BFC\u5165\u7814\u5B66\u8DEF\u7EBF\uFF08${n.length} \u7AD9\uFF09`,subtitle:"\u6765\u81EA PlanMapMarker \u5750\u6807\u70B9\u4F4D\u6570\u7EC4",sourceLabel:"yanxue-pricing-lab \xB7 \u5750\u6807\u70B9\u4F4D\u5BFC\u5165",audience:"\u7814\u5B66\u56E2\u961F",duration:`${n.length} \u4E2A\u7AD9\u70B9`,recommendedMode:"balanced",tags:["\u70B9\u4F4D\u5BFC\u5165"],highlights:"\u7531\u7814\u5B66\u5730\u56FE\u70B9\u4F4D\u5750\u6807\u81EA\u52A8\u6620\u5C04\u81F3\u5B9E\u666F\u4E09\u7EF4\u6B65\u884C\u8DEF\u7F51\u3002",stops:n.map(ms)}];throw Error("\u672A\u8BC6\u522B\u5230\u6709\u6548\u7684\u7814\u5B66\u8DEF\u7EBF\u6570\u636E\uFF08\u652F\u6301\u65B9\u6848 JSON\u3001\u8DEF\u7EBF\u6A21\u677F JSON\u3001\u70B9\u4F4D\u6570\u7EC4\u6216\u4E2D\u6587\u8DEF\u7EBF\u4E32\uFF09")}function v0(s){try{let t=s?.getItem?.(x0);if(!t)return[];let e=JSON.parse(t);return Array.isArray(e)?e.filter(n=>n?.id&&Array.isArray(n?.stops)&&n.stops.length):[]}catch{return[]}}function Ia(s,t){try{return s?.setItem?.(x0,JSON.stringify((t||[]).slice(0,24))),!0}catch{return!1}}function S0(s=[],t=[]){let e=new Map;for(let n of t)n?.id&&e.set(n.id,{...n,isCustom:!0});for(let n of s)n?.id&&!e.has(n.id)&&e.set(n.id,n);return[...e.values()]}function ff(s){let t={id:s.id,name:s.name,subtitle:s.subtitle||"",audience:s.audience||"",duration:s.duration||"",recommendedMode:s.recommendedMode||"balanced",stops:(s.stops||[]).map(i=>({order:i.order,timeRange:i.timeRange||"",location:i.location||"",activityName:i.activityName||"",task:(i.task||"").slice(0,120),targetId:i.targetId||"",...Number.isFinite(i.x)?{x:i.x,y:i.y}:{}}))},e=new TextEncoder().encode(JSON.stringify(t)),n="";for(let i of e)n+=String.fromCharCode(i);return btoa(n).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function M0(s){try{let t=s.replace(/-/g,"+").replace(/_/g,"/"),e=t+"=".repeat((4-t.length%4)%4),n=atob(e),i=Uint8Array.from(n,o=>o.charCodeAt(0)),r=JSON.parse(new TextDecoder().decode(i));if(r?.stops?.length)return r}catch{return null}return null}function b0(s,t=[]){let e=[],n=s?.parkMap?.zones?.length?s.parkMap.zones:t;if(Array.isArray(s?.templates))for(let i of fu({templates:s.templates},n))e.push(i);if(Array.isArray(s?.plans))for(let i of s.plans)try{e.push(...fu(i.plan||i,n))}catch{}if(Array.isArray(s?.calendarEvents)){let i=s.calendarEvents.filter(r=>r?.flow&&/[→\->]/.test(r.flow));for(let r of i.slice(0,6)){let o=r.flow.split(/\s*(?:→|->)\s*/).map(a=>a.trim()).filter(Boolean).map((a,c)=>({order:c+1,timeRange:r.start_time||`\u73AF\u8282 ${c+1}`,location:r.place||a,activityName:a,task:`${r.name}\uFF08${r.event_date||""} \xB7 ${r.people||""}\u4EBA\uFF09`}));o.length&&e.push({id:"cal-"+r.id,name:`${r.name}\uFF08\u65E5\u5386\u5B9E\u5F55\uFF09`,subtitle:`${r.event_date||""} \xB7 ${r.audience||"\u7814\u5B66\u56E2"} \xB7 ${r.people||""}\u4EBA`,sourceLabel:"yanxue-pricing-lab \xB7 \u6D3B\u52A8\u65E5\u5386\u540C\u6B65",audience:r.audience||"\u7814\u5B66\u56E2",duration:r.duration||"\u534A\u65E5",recommendedMode:"balanced",tags:["\u65E5\u5386\u540C\u6B65"],highlights:r.flow,stops:o})}}return{routes:e,zones:n}}var yt=s=>document.getElementById(s),Pa=document.body,po=(s,t)=>Pa.classList.toggle(s,!!t),zb=s=>new Promise(t=>setTimeout(t,s)),Vb=(s,t,e)=>s>=t&&s<=e,pf=s=>{yt("loading").className="fail",yt("progress").textContent=s.message||String(s),yt("retry").hidden=!1};function mo(){try{return localStorage.setItem("yl.pure.test","1"),localStorage.removeItem("yl.pure.test"),localStorage}catch{let s=new Map;return{getItem:t=>s.get(t),setItem:(t,e)=>s.set(t,e),key:t=>[...s.keys()][t],get length(){return s.size}}}}function Hb(){try{let s="yl.pure.journey";return sessionStorage.getItem(s)||sessionStorage.setItem(s,crypto.randomUUID()),sessionStorage.getItem(s)}catch{return String(Math.random())}}var mf=class{constructor(){this.campaign=new ou(mo(),Hb()),this.start=jn,this.request=of[0],this.config={},this.index=0,this.pins=!0,this.marks=new Map,this.ops=!1,this.before=!1,this.active="",this.log=[],this.style="balanced",this.studyBaseRoutes=[],this.studyZones=[],this.studyCustomRoutes=v0(mo()),this.studyBuilt=null,this.studyActive=null,this.studyStopIndex=0,this.studyStartOffset=0,this.studyLastAnnounced=-1,this.studySyncUrl=df,this.world=new hu(yt("scene"),{stage:t=>{yt("progress").textContent=t},data:(t,e)=>{this.park=t,this.spec=e,this.sync(!1)},paint:()=>this.reveal(),ready:()=>{this.reveal(),this.bindPins(),this.loadYanxueLibrary()},notice:t=>this.notice(t),metrics:t=>this.metrics(t),labels:()=>this.labels(),busy:t=>{yt("busy").textContent=t,yt("busy").hidden=!t},veil:t=>yt("veil").classList.toggle("on",t),fade:()=>zb(this.world.reduced?5:440),room:t=>this.indoor(t),entered:t=>{this.campaign.record(t,"entry"),this.log.push({event:"enter",id:t})},exited:(t,e,n)=>{this.log.push({event:"exit",id:t,walk:e,mode:n}),this.notice(n==="street"?t==="S01"?"\u5DF2\u56DE\u5230\u8C46\u8150\u574A\u95E8\u524D":"\u5DF2\u56DE\u5230\u4F5C\u574A\u8857\u516C\u5171\u5165\u53E3":e?"\u5DF2\u56DE\u5230\u5DE5\u574A\u8857\u53E3":"\u8857\u53E3\u5730\u9762\u652F\u6491\u4E0D\u8DB3\uFF0C\u5DF2\u56DE\u5230\u5DE5\u574A\u5916\u7684\u822A\u62CD\u673A\u4F4D")},select:t=>this.detail(t,!1),inspect:(t,e)=>this.notice("\u91CD\u5EFA\u8868\u9762\u9AD8\u5EA6 "+t.y.toFixed(2)+" m"+(e?.crown?" \xB7 \u4E0A\u65B9\u8986\u76D6\u9AD8 "+e.crown.toFixed(1)+" m":"")),landed:t=>{this.start=this.world.nearest(),this.notice((t?this.park.name(t)+" \xB7 ":"")+"WASD \u884C\u8D70\uFF0C\u62D6\u52A8\u73AF\u987E\uFF0CShift \u5FEB\u6B65")},paused:t=>{this.navbar(),this.log.push({event:"manual",s:t.s})},navigation:t=>{this.stopTour(),this.navbar(),this.log.push({event:"lead",kind:t.kind})},arrived:t=>this.arrive(t),reroute:()=>this.replan(),xr:t=>this.notice(t?"\u624B\u67C4\u6447\u6746\u79FB\u52A8\uFF0C\u6273\u673A\u70B9\u9009\u5DE5\u574A":"\u5DF2\u9000\u51FA\u7ACB\u4F53\u6F2B\u6E38"),error:pf}),this.bind(),this.postcard(),this.world.init().catch(pf)}reveal(){if(!this.world.live){yt("progress").textContent="\u5EFA\u7ACB\u5730\u8868\u4E0E\u78B0\u649E\u7D22\u5F15";return}if(!this.world.firstDraw){yt("progress").textContent="\u6B63\u5728\u7ED8\u5236\u9996\u4E2A\u5B9E\u666F\u673A\u4F4D";return}yt("loading").classList.contains("fail")||yt("loading").classList.add("done"),this.ready=!0}bind(){document.addEventListener("click",t=>{let e=t.target.closest("button[data-act]");if(!e||e.disabled)return;let{act:n,id:i}=e.dataset;this.act(n,i,e).catch(r=>{console.error(r.message),this.notice(r.message)})}),document.addEventListener("keydown",t=>{t.key==="Escape"&&(Pa.classList.contains("clean")?this.clean():this.active?this.close():this.world.room?this.world.exit():this.world.interrupt()),!t.target.closest?.("input,textarea,select,[contenteditable]")&&(t.code==="KeyH"&&this.clean(),t.code==="KeyV"&&!this.ops&&this.world.lift(),t.code==="Space"&&t.target===Pa&&this.world.nav&&!this.world.room&&(t.preventDefault(),this.world.nav.active?this.world.interrupt():this.lead()),this.touring&&this.stopTour())}),yt("scene").addEventListener("pointerdown",()=>this.stopTour()),yt("scene").addEventListener("wheel",()=>this.stopTour(),{passive:!0}),yt("panel").addEventListener("input",t=>{t.target.id==="poiSearch"&&this.searchList(t.target.value),t.target.id==="wish"&&(this.request=t.target.value)}),yt("panel").addEventListener("change",t=>{t.target.id==="origin"&&(this.start=t.target.value,this.active==="route"?this.navigate(this.destination,!1):this.active==="comfort"&&this.comfort(this.variant))}),yt("panel").addEventListener("keydown",t=>{t.target.id==="wish"&&t.key==="Enter"&&!t.isComposing&&!t.shiftKey&&(t.preventDefault(),this.solve().catch(e=>this.notice(e.message)))});for(let t of yt("joystick").querySelectorAll("[data-key]")){t.addEventListener("pointerdown",e=>{e.preventDefault(),t.setPointerCapture(e.pointerId),this.world.key(t.dataset.key,!0)});for(let e of["pointerup","pointercancel","lostpointercapture"])t.addEventListener(e,()=>this.world.key(t.dataset.key,!1))}window.addEventListener("storage",t=>{t.key===this.campaign.key?this.sync(!0):t.key?.startsWith(this.campaign.prefix+"visit.")&&this.active==="funnel"&&this.opsPanel("funnel",!0)})}notice(t){clearTimeout(this.notifyTimer),yt("snack").hidden=!1,yt("snack").textContent=t,this.notifyTimer=setTimeout(()=>{yt("snack").hidden=!0},3700)}clean(){let t=Pa.classList.toggle("clean");yt("restore").hidden=!t}panel(t,e,n,i,r="",o=!1){let a=yt("panel"),c=a.querySelector(".scroller")?.scrollTop??0,l=t!==this.active;this.active=t,a.innerHTML='<header class="split"><div><div class="eyebrow '+(this.ops?"sim":"")+'">'+Bt(n)+"</div><h2>"+Bt(e)+"</h2></div>"+De("close",Jt("close"),"","close",'aria-label="\u5173\u95ED\u9762\u677F"')+'</header><div class="scroller">'+i+"</div><footer>"+r+"</footer>",a.hidden=!1,o&&(a.querySelector(".scroller").scrollTop=c),a.classList.toggle("fresh",l),po("panel",!0);for(let u of yt("dock").querySelectorAll("button"))u.setAttribute("aria-pressed",String(u.dataset.act===t||t==="result"&&u.dataset.act==="plan"||t==="yanxue-detail"&&u.dataset.act==="yanxue"));this.layoutPins=!0}close(){this.active="",yt("panel").hidden=!0,yt("panel").replaceChildren(),po("panel",!1);for(let t of yt("dock").querySelectorAll("button"))t.setAttribute("aria-pressed","false");this.layoutPins=!0}search(){this.panel("search","\u627E\u666F\u70B9","\u56ED\u5185\u7D22\u5F15 \xB7 "+this.park.data.pois.length+" \u5904",'<input id="poiSearch" type="search" placeholder="\u8F93\u5165\u540D\u79F0\u3001\u7F16\u53F7\u6216\u533A\u57DF" aria-label="\u641C\u7D22\u666F\u70B9">'+bi(["\u5168\u90E8","\u4F5C\u574A\u533A","\u6E38\u4E50\u533A","\u840C\u5BA0","\u9910\u5385"].map(t=>Sn("filter",t,t==="\u5168\u90E8"?"":t)))+'<div id="matches"></div>'),this.searchList(""),innerWidth>750&&yt("poiSearch").focus({preventScroll:!0})}searchList(t){let e=this.park.search(t).filter(r=>this.ops||r.is_public),n=["S01","S02","A04","F03","P08","W04","F01"],i=r=>n.includes(r.id)?n.indexOf(r.id):99;e.sort((r,o)=>i(r)-i(o)),yt("matches").innerHTML=oe("\u627E\u5230 "+e.length+" \u5904"+(this.ops?"":"\u5F00\u653E\u53C2\u89C2\u70B9 \xB7 \u4E0D\u542B\u56ED\u52A1\u533A\u57DF"))+e.map(r=>cf(this.park,r)).join("")}detail(t,e=!0,n=!1){let i=this.world,r=this.park.pois[t];if(!r||i.room||i.busy)return;if(this.ops){this.facilityView(t);return}this.selected=t;let o=!!Fe[t],a=this.park.status(t)==="\u5F00\u653E";e&&i.focus(t),o&&(this.campaign.record(t,"exposure"),this.campaign.record(t,"detail"));let c=oe("\u5EFA\u8BAE\u505C\u7559 "+r.stay_min+" \u5206\u949F \xB7 "+(r.shaded_or_indoor?"\u53EF\u4F11\u6574":"\u6237\u5916")+" \xB7 \u4F4D\u7F6E\u4F9D\u822A\u62CD\u4E0E\u5BFC\u89C8\u56FE\u914D\u51C6"),l=this.park.rooms[t],h=t==="A04"||r.group.includes("\u840C\u5BA0")?this.park.referral(r.nearest_nav_node,this.campaign.state.preferred):null;this.ref=n?this.offer:null,h&&(this.offer=h,this.campaign.record(h.id,"exposure"));let d=h?'<div class="offer"><small>\u8DE8\u6865\u4F18\u4EAB \xB7 '+fn+"</small><strong>"+zn(this.park,h.id)+"</strong>"+oe("\u6CBF\u9014\u7EA6 "+h.route.walkMin+" \u5206\u949F\uFF0C\u53EF\u514D\u8D39\u6B65\u5165\u53C2\u89C2")+xe("offer","\u770B\u770B\u4F5C\u574A "+Jt("arrow"),h.id)+"</div>":"",f=o&&this.world.street.has("p00"),p=o?"<p>"+Bt(t==="S01"?"\u4ECE\u77F3\u78E8\u5236\u6D46\u5230\u9752\u7816\u7076\u53F0\uFF0C\u518D\u770B\u6728\u69A8\u538B\u5236\u8C46\u8150\u3002":"\u8D70\u8FDB\u9152\u574A\uFF0C\u770B\u9676\u7F38\u53D1\u9175\u3001\u6728\u7511\u84B8\u917F\u4E0E\u9152\u575B\u5C01\u6CE5\u3002")+"</p>"+(f?xe("street",t==="S01"?"\u770B\u8C46\u8150\u574A\u95E8\u524D\u5B9E\u666F":"\u770B\u4F5C\u574A\u8857\u516C\u5171\u5165\u53E3","p00",!0)+(t==="S02"?oe("\u9152\u574A\u95E8\u5934\u5C1A\u672A\u6838\u9A8C\uFF0C\u8FDB\u51FA\u5171\u7528\u8C46\u8150\u574A\u524D\u7684\u8857\u666F\u673A\u4F4D\u3002"):""):"")+"<h3>\u900F\u660E\u4EF7\u76EE</h3>"+lf(this.park,t)+(n?ho("\u8DE8\u6865\u4F18\u4EAB \xB7 "+fn+"<br>\u4ECE"+zn(this.park,this.start)+"\u51FA\u53D1\uFF0C\u7EA6 "+this.offer.route.walkMin+" \u5206\u949F\u3002"):""):"<p>"+Bt(r.price_note||r.note||"\u9879\u76EE\u4EE5\u56ED\u533A\u73B0\u573A\u5F00\u653E\u60C5\u51B5\u4E3A\u51C6\u3002")+"</p>"+d,x=a?(o?xe("enter",Jt("door")+"\u63A8\u95E8\u6B65\u5165\u5DE5\u574A",t):"")+uo(xe("navigate","\u5BFC\u822A\u524D\u5F80",t,o),xe("land","\u7ACB\u5373\u524D\u5F80",t,!0)):ps(["\u5F53\u524D\u6682\u505C\u63A5\u5F85 \xB7 "+fn]);this.panel("poi",this.park.name(t),r.group+" \xB7 "+t,c+p+(o?oe("\u5BA4\u5185\u4E3A 4K \u70D8\u7119\u590D\u539F\uFF0C\u5BA4\u5916\u4ECD\u4E3A\u5B9E\u62CD 3DGS\u3002"):"")+(o?"":oe("\u8D39\u7528\u4E3A 2024\u20132026 \u5E74\u8D44\u6599\u53C2\u8003\uFF0C\u4EE5\u73B0\u573A\u4E3A\u51C6\u3002")),x)}workshops(){let t=this.park,e=t.referral("FERRIS_PLAZA",this.campaign.state.preferred);this.offer=e,e&&this.campaign.record(e.id,"exposure"),this.panel("workshops","\u4E1C\u5357\u4F5C\u574A\u8857","\u975E\u9057\u4F53\u9A8C \xB7 \u987A\u8DEF\u6E38",u0(t,e)),this.world.capture(1500)}setRoute(t,e,n=!0){let i=this.world;this.routing=e;let r=i.setRoute(t);if(e==="yanxue"&&t?.nodes?.length){let o=[],a=null;for(let c of t.nodes){let l=this.park.nodes[c]?.three;if(l){if(a){let u=l[0]-a[0],h=l[2]-a[2],d=Math.hypot(u,h),f=Math.max(1,Math.floor(d/15));for(let p=1;p<=f;p++)o.push(a[0]+u*p/f,a[2]+h*p/f)}else o.push(l[0],l[2]);a=l}}i.field?.setCorridor?.(o,!0)}else i.field?.setCorridor?.([],!1);return po("guiding",!!r),this.navbar(),t&&n&&i.frameRoute(t),this.log.push({event:"route",source:e,nodes:t?.nodes??[],bridges:t?.bridges??[]}),r}navigate(t,e=!0){this.destination=t,this.selected=t;let n=this.start,i=this.ref?.id===t&&this.ref?.route.start===n?this.park.referral(n,t,this.style):null,r=i?.id===t?i.route:this.park.itinerary(n,[t],this.style,this.foot(n)),o=this.setRoute(r,"direct",e),a=bi(Object.entries(er).map(([h,d])=>Sn("routeStyle",d,h,h===this.style)));Fe[t]&&r&&this.campaign.record(t,"navigation");let c=this.world.foot?this.world.nearest():null,l=i?.via?ho("\u987A\u8DEF\u7ECF\u8FC7"+zn(this.park,i.via)+"\uFF0C\u6BD4\u76F4\u8FBE\u591A "+i.extra+" \u7C73\u3002"):"",u=o?.length?Ea(t):"";Fe[t]&&r&&(u+=xe("enter",Jt("door")+"\u63A8\u95E8\u6B65\u5165\u5DE5\u574A",t,!0)),this.panel("route",this.park.name(t),"\u8DEF\u7EBF\u9884\u89C8 \xB7 \u7A7A\u95F4\u4F30\u8BA1",du(this.park,n,c)+a+l0(this.park,r)+l+Aa(o),u)}planner(){let t=this.world.foot?this.world.nearest():null;this.panel("plan","\u4ECA\u5929\u600E\u4E48\u73A9","AI \u8DEF\u7EBF\u89C4\u5212",h0(this.park,this.start,t,this.request,this.config),xe("solve",Jt("spark")+"\u89C4\u5212\u6E38\u56ED\u8DEF\u7EBF"))}foot(t){return this.world.foot&&t===this.world.nearest()?this.world.foot.clone():void 0}async solve(){let t=yt("wish")?.value.trim()??this.request;if(!t){this.notice("\u8BF7\u586B\u5199\u4EBA\u6570\u3001\u9884\u7B97\u6216\u60F3\u53BB\u7684\u666F\u70B9");return}this.request=t,yt("endpoint")&&(this.config={endpoint:yt("endpoint").value.trim(),model:yt("model").value.trim(),key:yt("secret").value||this.config.key||""});let e=yt("panel").querySelector('[data-act="solve"]');e&&(e.disabled=!0,e.textContent="\u6B63\u5728\u6838\u5BF9\u8DEF\u7EBF\u4E0E\u9884\u7B97");let n=this.campaign.state.revision,i=this.active,r=await this.park.suggest(t,this.start,this.config,this.foot(this.start));if(this.active!==i||this.ops)return;if(this.campaign.state.revision!==n)return this.solve();this.plan=r;let o=this.setRoute(r.route,"plan");this.panel("result",r.route?"\u4F60\u7684\u6E38\u56ED\u8DEF\u7EBF":"\u9700\u8981\u8C03\u6574\u6761\u4EF6","AI \u89C4\u5212 \xB7 \u900F\u660E\u9884\u7B97",uf(this.park,r,o),r.route?Ea():xe("plan","\u91CD\u65B0\u89C4\u5212"))}comfort(t=1){let e=this.park.compare(this.start,["F03","S01"]);this.variant=t;let n=this.setRoute(e[t],"comfort");this.panel("comfort","\u54EA\u6761\u8DEF\u66F4\u8212\u670D","\u540C\u4E00\u51FA\u53D1\u70B9 \xB7 \u4E09\u79CD\u8D70\u6CD5",d0(this.park,e,t,n)+du(this.park,this.start,this.world.foot?this.world.nearest():null),n?.length?Ea():"")}lead(t=!1){let e=this.world;e.nav&&(e.nav.arrived&&(e.nav.s=0,e.nav.arrived=!1),this.close(),this.stopTour(),e.lead(t?6:1))}arrive(t){this.start=t.route.nodes.at(-1);let e=t.route.stops.at(-1);this.navbar(),Fe[e]&&this.park.status(e)==="\u5F00\u653E"&&this.detail(e,!1),this.notice((t.kind==="walk"?"\u6B65\u884C\u5230\u8FBE":"\u7A7A\u4E2D\u9884\u89C8\u7ED3\u675F")+" \xB7 "+this.park.name(e))}navbar(){let t=yt("navstrip"),e=this.world.nav;if(t.hidden=!e||this.ops||this.world.room!=null,t.hidden)return;let n=e.active,i=wi(Math.max(0,e.track.length-e.s)),r=e.arrived?"\u5DF2\u62B5\u8FBE\u7EC8\u70B9":n?e.kind==="walk"?"\u7B2C\u4E00\u89C6\u89D2\u6B65\u884C":"\u6CBF\u7EBF\u4F4E\u7A7A\u6D4F\u89C8":e.paused?"\u624B\u52A8\u63A5\u7BA1":"\u8DEF\u7EBF\u5DF2\u5C31\u7EEA",o=e.arrived?"\u91CD\u64AD":n?"\u6682\u505C":e.paused?"\u7EE7\u7EED":"\u51FA\u53D1";if(this.routing==="yanxue"&&this.studyActive){let c=Math.min(this.studyActive.route.meters,(this.studyStartOffset||0)+e.s),{current:l,index:u}=y0(this.studyActive,c);this.studyStopIndex=u,n&&u!==this.studyLastAnnounced&&(this.studyLastAnnounced=u,l&&this.notice("\u7B2C "+(u+1)+" \u7AD9 \xB7 "+l.location+"\uFF1A"+l.activityName));let h=this.studyActive.resolvedStops.length,d=Fe[l?.targetId]?l.targetId:null;t.innerHTML="<div><b>"+Bt(this.studyActive.studyRoute.name)+" \xB7 \u7B2C "+(u+1)+"/"+h+" \u7AD9</b><small>"+r+" \xB7 "+Bt(l?.location||"")+" \xB7 \u5269\u4F59 "+i+' \xB7 \u8D70\u5ECALOD2\u9884\u53D6</small><span class="yx-sub">'+Bt(l?.activityName||"")+(l?.task?" \u2014 "+Bt(l.task):"")+'</span><progress value="'+c+'" max="'+Math.max(1,this.studyActive.route.meters)+'"></progress></div>'+De("yxPrev",Jt("prev"),"","",'aria-label="\u4E0A\u4E00\u7AD9"')+De(n?"pause":"resume",Jt(n?"pause":"play")+o,"","",'aria-label="'+o+'\u7814\u5B66\u6F2B\u6E38"')+De("yxNext",Jt("next"),"","",'aria-label="\u4E0B\u4E00\u7AD9"')+(d?De("enter",Jt("door")+"\u8FDB\u574A",d,"",'aria-label="\u6B65\u5165\u5DE5\u574A"'):"")+De("yxDetail",Jt("route"),"","",'aria-label="\u7814\u5B66\u5206\u7AD9\u6E05\u5355"')+De("cancel",Jt("close"),"","",'aria-label="\u7ED3\u675F\u7814\u5B66\u5BFC\u822A"');return}let a=this.park.name(e.route.stops.at(-1));t.innerHTML="<div><b>"+r+" \xB7 "+Bt(a)+"</b><small>"+i+" \xB7 "+(n?"WASD \u968F\u65F6\u63A5\u7BA1":"\u8DEF\u7EBF\u4ECD\u4FDD\u7559")+'</small><progress value="'+e.s+'" max="'+e.track.length+'"></progress></div>'+De(n?"pause":"resume",Jt(n?"pause":"play")+o,"","",'aria-label="'+o+'\u9886\u822A"')+De("cancel",Jt("close"),"","",'aria-label="\u7ED3\u675F\u5BFC\u822A"')}indoor(t){po("inside",t),this.close(),yt("interior").hidden=!t,this.navbar(),t&&(yt("workshopTitle").textContent=this.park.name(t.id),yt("stations").innerHTML=t.stops.map(([e],n)=>De("station","<span>0"+(n+1)+"</span>"+Bt(e),n,"",'aria-pressed="'+(n===0)+'"')).join(""))}sync(t){if(!this.park)return;let e=this.state,n=this.state=this.campaign.state,i=c=>c.slice().sort().join(","),r=!e||i(e.closed)!==i(n.closed),o=new Set(n.closed);if(r)for(let c of[...Object.keys(this.park.bridges),...this.park.data.pois.filter(l=>l.is_public).map(l=>l.id)])this.park.facility(c,o.has(c));if(yt("condition").hidden=!o.size||this.ops,yt("condition").textContent=o.size+" \u5904\u6682\u505C \xB7 "+fn,!t||!this.ready)return;if(this.ops){this.opsPanel(this.active||"dispatch",!0);return}if(this.world.room){o.has(this.world.room.id)&&this.notice("\u5DE5\u574A\u6682\u505C\u63A5\u5F85\uFF0C\u53EF\u7531\u539F\u95E8\u79BB\u5F00 \xB7 "+fn);return}r&&this.world.route&&this.replan(),this.active==="workshops"?this.workshops():this.active==="poi"&&this.selected&&this.detail(this.selected,!1),e&&n.preferred!==e.preferred&&this.notice("\u8DE8\u6865\u4F18\u4EAB\u5DF2\u66F4\u65B0 \xB7 "+this.park.name(n.preferred)+" \xB7 "+fn)}replan(){let t=this.world,e=t.route;if(!e||this.ops)return;let n=t.nav?.active,i=t.nav?.kind,r=t.nav?.speed;if(t.foot&&i==="walk"&&(this.start=t.nearest()),this.routing==="direct")this.ref=null,this.navigate(this.destination,!1);else if(this.routing==="comfort")this.comfort(this.variant);else if(this.routing==="plan"){let o=this.plan=this.park.plan(this.request,this.start,[],this.foot(this.start)),a=this.setRoute(o.route,"plan",!1);this.panel("result","\u5DF2\u91CD\u7B97\u6E38\u56ED\u8DEF\u7EBF","\u8BBE\u65BD\u8C03\u6574 \xB7 "+fn,uf(this.park,o,a),a?.length?Ea():"")}else if(this.routing==="yanxue"&&this.studyActive){let o=fo(this.studyActive.studyRoute,this.park,this.style,this.studyZones);o&&(this.studyActive=o,this.studyBuilt=o,this.setRoute(o.route,"yanxue",!1))}else this.setRoute(this.park.itinerary(this.start,e.stops,e.mode,this.foot(this.start)),"direct",!1);this.log.push({event:"reroute",blocked:[...this.park.closed],route:t.route?.bridges}),n&&t.nav&&this.lead(r>2),this.notice((t.route?"\u8BBE\u65BD\u72B6\u6001\u6709\u53D8\uFF0C\u5DF2\u91CD\u7B97\u8DEF\u7EBF":"\u76EE\u7684\u5730\u6682\u4E0D\u53EF\u8FBE\uFF0C\u9886\u822A\u5DF2\u505C\u6B62")+" \xB7 "+fn)}publish(t){this.campaign.publish(t),this.sync(!0)}toggle(t){let e=new Set(this.campaign.state.closed);e.has(t)?e.delete(t):e.add(t),this.before=!1,this.publish({closed:[...e],stagger:!0})}mode(t){if(this.world.room||this.world.busy)return;let e=this.world;if(t===this.ops){t?this.opsPanel():this.close();return}if(this.stopTour(),this.ops=t,po("ops",t),yt("simulation").hidden=!t,document.querySelector("[data-act=ops]").setAttribute("aria-pressed",String(t)),document.querySelector("[data-act=guest]").setAttribute("aria-pressed",String(!t)),this.sync(!1),t)this.before=!1,this.guest={source:this.routing,route:e.route,view:e.snapshot(),mode:e.mode,closed:this.state.closed.slice(),s:e.nav?.s,paused:e.nav?.active||e.nav?.paused},e.interrupt(),e.nav=null,e.route=null,this.navbar(),e.mode="air",this.opsPanel(),e.capture(1325,1200);else{e.layers.clear(),this.close();let n=this.guest;n?.route&&(this.routing=n.source,e.setRoute(n.route),JSON.stringify(n.closed)!==JSON.stringify(this.state.closed)?this.replan():e.nav&&(e.nav.s=n.s??0,e.nav.paused=n.paused,e.layers.progress(e.nav.s),this.navbar())),e.mode=n?.mode||"air",n?.view&&e.fly(n.view,1220)}this.postcard()}opsPanel(t="dispatch",e=!1){let n=this.campaign.state,i=this.park,r=this.dispatch=qg(i,n),o=this.before?r.before:r.after;this.world.layers.simulate(o,i),this.loads=au(o);let a=bi([["dispatch","\u5206\u6D41\u63A8\u6F14"],["facilities","\u8BBE\u65BD\u5F00\u5173"],["funnel","\u8DE8\u6865\u5F15\u6D41"]].map(([h,d])=>Sn("opTab",d,h,h===t))),c=t==="facilities"?"\u8BBE\u65BD\u72B6\u6001":t==="funnel"?"\u4F5C\u574A\u8F6C\u5316":"\u7814\u5B66\u56E2\u8C03\u5EA6",l=t==="facilities"?m0(i):t==="funnel"?p0(i,this.campaign):f0(i,n,r,this.before),u=t==="dispatch"?xe("showTeams",Jt("route")+"\u67E5\u770B\u5206\u6D41\u5168\u7EBF",null,!0):t==="funnel"?oe("\u5F53\u524D\u4F18\u4EAB\u7248\u672C "+n.revision+" \xB7 "+fn):xe("opTab","\u8FD4\u56DE\u5206\u6D41\u63A8\u6F14","dispatch",!0);this.panel(t,c,fn+" \xB7 \u975E\u5B9E\u65F6\u6570\u636E",a+"<hr>"+l,u,e)}facilityView(t){this.park.pois[t]?.is_public&&(this.opsPanel("facilities"),this.world.focus(t),this.notice(this.park.name(t)+" \xB7 "+this.park.status(t)+" \xB7 "+fn))}drawTeam(t){let e=(this.before?this.dispatch.before:this.dispatch.after).find(n=>n.team===t);e&&(this.world.layers.simulate([e],this.park),this.world.frameRoute(e.route),this.notice(t+" \u73ED \xB7 "+wi(e.route.meters)+" \xB7 "+fn))}views(){let t=Array.from(this.world.street.values(),({id:e,title:n})=>De("street","<span>"+Bt(n)+"<small>\u5730\u9762\u5B9E\u62CD \xB7 4K \u673A\u4F4D</small></span>"+Jt("next"),e,"row")).join("");this.panel("views","\u6CBF\u822A\u7EBF\u770B\u6C38\u8054","\u5B9E\u62CD\u91CD\u5EFA \xB7 \u81EA\u7531\u673A\u4F4D",tr.map(([e,n,i],r)=>De("capture",c0(r)+"<span>"+n+"<small>"+i+" \xB7 "+(e>=1500?"\u9AD8\u6E05\u822A\u62CD":"\u539F\u59CB\u822A\u7EBF")+"</small></span>"+Jt("next"),r,"row")).join("")+t,xe("tour",Jt("play")+"\u81EA\u52A8\u5DE1\u89C8"))}info(){let t=this.spec,e=this.park.data.survey,n=this.park.data.freshness_verified_policy,r=ir("\u64CD\u4F5C\u63D0\u793A","<ul>"+["\u62D6\u52A8\u73AF\u7ED5\uFF0C\u53F3\u952E\u5E73\u79FB\uFF0C\u6EDA\u8F6E\u5411\u6307\u9488\u62C9\u8FD1\u3002\u70B9\u51FB\u6807\u6CE8\u6216\u5B9E\u666F\u8868\u9762\u4E86\u89E3\u666F\u70B9\u3002","\u6309 V \u539F\u5730\u5347\u964D\uFF0CWASD \u6216\u65B9\u5411\u952E\u79FB\u52A8\uFF0CShift \u5FEB\u6B65\u3002\u7A7A\u4E2D\u7528 Q\u3001E \u8C03\u6574\u9AD8\u5EA6\u3002","\u81EA\u52A8\u9886\u822A\u65F6\u53EF\u968F\u65F6\u7528\u79FB\u52A8\u952E\u63A5\u7BA1\uFF0C\u7A7A\u683C\u6682\u505C\u6216\u6062\u590D\u3002H \u6536\u8D77\u5DE5\u5177\uFF0CEsc \u8FD4\u56DE\u3002","\u5934\u663E\u5185\u7528\u6447\u6746\u79FB\u52A8\u3002\u7528\u6273\u673A\u9009\u4E2D\u5DE5\u574A\u8FDB\u5165\uFF0C\u518D\u6B21\u6309\u4E0B\u53EF\u51FA\u95E8\u3002"].map(a=>"<li>"+a+"</li>").join("")+"</ul>"),o=nr([["\u6709\u6548\u9AD8\u65AF",(t.gaussians/1e4).toFixed(1)+" \u4E07"],["\u4F18\u5316\u6B65\u6570",t.steps.toLocaleString()],["\u5B9E\u62CD\u673A\u4F4D",this.world.views.length]])+"<p>\u5BA4\u5916\u7531\u5B9E\u62CD\u8BAD\u7EC3\u7684 3D \u9AD8\u65AF\u7ED8\u5236\u3002\u5DE5\u574A\u4E3A\u72EC\u7ACB\u5BA4\u5185\u590D\u539F\u3002\u4F4E\u7A7A\u3001\u80CC\u7ACB\u9762\u548C\u6C34\u9762\u53EF\u80FD\u7F3A\u5931\u3002</p>"+oe("\u6765\u6E90\u4E3A DJI_0720 \u4E0E\u539F\u751F\u822A\u62CD\u7167\u7247"+(this.world.views.some(a=>a.kind==="supplement")?"\uFF0C\u542B\u8865\u62CD\u5F71\u50CF":"")+"\u3002\u9AD8\u7A0B\u6765\u81EA\u591A\u89C6\u89D2\u671F\u671B\u6DF1\u5EA6\u878D\u5408\u3002"+e.measured_nodes+" / "+e.nodes+" \u4E2A\u8282\u70B9\u6709\u5730\u9762\u91CD\u5EFA\u652F\u6491\uFF0C"+e.canopy_nodes+" \u4E2A\u8282\u70B9\u6709\u6811\u51A0\u5206\u6790\u3002")+oe(Bt(e.source_note)+" \u6E38\u89C8\u987B\u4EE5\u73B0\u573A\u6807\u5FD7\u548C\u5DE5\u4F5C\u4EBA\u5458\u6307\u5F15\u4E3A\u51C6\u3002")+ir("\u7968\u52A1\u4E0E\u8FD0\u8425\u4F9D\u636E",oe("\u7968\u4EF7\u4E0E\u514D\u7968\u53E3\u5F84\u53C2\u8003\u56ED\u533A\u8D44\u6599 "+Bt(n.audit_period)+"\u3002"+Bt(n.main_ticket.free_policy))+oe("\u5BA2\u6D41\u4E0E\u8BBE\u65BD\u5F00\u5173\u53EA\u7528\u4E8E\u6F14\u793A\u6A21\u62DF\u3002\u771F\u5B9E\u8FD0\u8425\u72B6\u6001\u5F85\u56ED\u65B9\u7968\u52A1\u4E0E\u7269\u8054\u7F51\u63A5\u53E3\u63A5\u5165\u3002"))+ir("\u56FE\u5F62\u6027\u80FD",oe(Bt(this.world.gpu))+'<p id="perf"></p>'+bi([Sn("quality","\u6D41\u5F0F LOD","auto",this.world.quality==="auto"),Sn("quality","\u5168\u7CBE\u5EA6","full",this.world.quality==="full")]));this.panel("info","\u5B9E\u666F\u6F2B\u6E38","\u5173\u4E8E\u4E0E\u64CD\u4F5C",r+o,uo(xe("xr",Jt("xr")+"\u7ACB\u4F53 VR","",!0),xe("hud",Jt("eye")+"\u9690\u85CF\u5DE5\u5177","",!0))),this.metrics(this.world.metrics)}postcard(){let[,t,e]=tr[this.index];yt("pageIndex").textContent=String(this.index+1).padStart(2,"0"),yt("pageCount").textContent=String(tr.length).padStart(2,"0"),yt("viewTitle").textContent=t,yt("pageSection").textContent=e,yt("tour").innerHTML=this.ops?Jt("chart")+"\u8C03\u5EA6\u9762\u677F":this.touring?Jt("pause")+"\u6682\u505C\u5DE1\u89C8":Jt("play")+"\u81EA\u52A8\u5DE1\u89C8",yt("source").textContent=this.ops?"\u6A21\u62DF\u73ED\u7EA7\u70ED\u529B \xB7 \u6F14\u793A\u6A21\u62DF\u6001":"\u5B9E\u62CD\u91CD\u5EFA \xB7 3DGS"}stopTour(){clearTimeout(this.tourId),this.touring&&(this.touring=!1,this.postcard())}go(t,e){if(!(this.world.room||this.world.busy))return this.index=(t+tr.length)%tr.length,this.selected=null,this.postcard(),this.world.capture(tr[this.index][0],e)}async tour(){if(this.ops)return this.opsPanel();if(this.touring)return this.stopTour();this.close(),this.touring=!0,this.postcard();let t=async()=>{if(!await this.go(this.index+1,2900)||!this.touring)return this.stopTour();this.tourId=setTimeout(t,4700)};await t()}metrics(t){let e=this.world,n=e.mode==="walk",i=e.mode==="street";po("walking",n),yt("liftText").textContent=n||i?"\u5347\u7A7A":"\u843D\u5730",yt("joystick").hidden=!matchMedia("(pointer:coarse)").matches||e.mode==="air"||i;let r=document.querySelector("[data-act=lift] [data-icon]"),o=n||i?"rise":"walk";if(r.dataset.icon!==o&&(r.dataset.icon=o,r.innerHTML=Jt(o)),yt("needle").style.transform="rotate("+-t.heading+"deg)",yt("altitude").textContent=i?"\u8857\u666F \xB7 "+e.anchor.title:n?"\u6B65\u884C \xB7 \u89C6\u9AD8 1.65 m":"\u9AD8\u5EA6 "+e.camera.position.y.toFixed(1)+" m",yt("perf")&&(yt("perf").textContent=e.canvas.width+" \xD7 "+e.canvas.height+" \xB7 "+(t.idle?"\u9759\u6B62\u8282\u80FD":t.fps.toFixed(1)+" FPS")+" \xB7 \u7ED8\u5236 "+((t.draw||0)/1e4).toFixed(1)+" \u4E07\u70B9"),e.nav?.active&&this.navbar(),n&&e.foot&&!e.nav?.active&&!e.tween){let a=e.nearest();a!==this.lastNode&&(this.lastNode=a,this.active||(this.start=a))}}bindPins(){let t=this.park,e=t.data.pois.filter(n=>n.is_public).map(n=>({id:n.id,name:t.name(n.id),p:n.three_pos}));for(let n of[kn,$s]){let i=t.bridges[n];e.push({id:n,name:n===kn?"\u767D\u62F1\u6865":"\u6728\u6808\u6865",p:[(i.p1_three[0]+i.p2_three[0])/2,i.crown_y_m,(i.p1_three[2]+i.p2_three[2])/2]})}for(let n of e){let i=document.createElement("button");i.type="button",i.dataset.act=t.bridges[n.id]?"bridge":"hit",i.dataset.id=n.id;let r=!!Fe[n.id];i.className=r?"shop":"",i.innerHTML=(r?Jt("house"):"")+"<span>"+Bt(n.name)+"</span>",i.hidden=!0,yt("pins").append(i),this.marks.set(n.id,{...n,el:i,width:n.name.length*14+(r?48:25)})}this.layoutPins=!0}labels(){let t=this.world;if(!this.ready||t.room||!this.pins||Pa.classList.contains("clean")||!this.layoutPins&&this.labelPose===t.field.revision&&this.labelKey===this.active)return;this.layoutPins=!1,this.labelPose=t.field.revision,this.labelKey=this.active;let e=innerWidth,n=innerHeight,i=e<=800,r=[];this.active&&r.push(yt("panel").getBoundingClientRect()),yt("navstrip").hidden||r.push(yt("navstrip").getBoundingClientRect());let o=this.ops?[kn,$s,"S01","A04","W04"]:this.active==="workshops"?["S01","S02","S09"]:[this.selected,...t.route?.stops??[],"A04",kn,"S01","F03",$s,"W04","S02","P08","S09","F01","P15"],a=[],c=new Set(o);for(let u of this.marks.values()){let{id:h,p:d}=u,f=t.projected([d[0],d[1]+(h==="A04"?14:this.park.bridges[h]?0:1.4),d[2]]);if(!f||f.distance>495||!c.has(h)&&f.distance>(i?67:115))continue;let{x:p,y:x,distance:m}=f,g=o.indexOf(h),y=(g<0?26:g)+m*.012,M=u.width/2+4,v={left:p-M,right:p+M,top:x-64,bottom:x+13};!Vb(v.left,8,e-15)||v.right>e-65||v.top<96||v.bottom>n-(i?150:128)||a.push({item:u,hit:f,score:y,rect:v})}a.sort((u,h)=>u.score-h.score);let l=new Set;for(let{item:u,hit:h,rect:d}of a){if(r.some(M=>M.left<d.right+15&&M.right>d.left-15&&M.top<d.bottom&&M.bottom>d.top))continue;let{el:f,id:p,name:x}=u,m=this.ops&&this.dispatch?.bridges.find(M=>M.id===p),g=m?this.before?m.before:m.after:null,y=m?x+" \xB7 "+(m.closed&&!this.before?"\u5C01\u95ED":g+"\u4EBA"):x;if(f.lastElementChild.textContent!==y&&(f.lastElementChild.textContent=y),f.classList.toggle("hot",!!m&&(m.closed||g>m.threshold)),f.style.transform="translate3d("+Math.round(h.x)+"px,"+Math.round(h.y-24)+"px,0) translate(-50%,-100%)",l.add(p),r.push(d),l.size>=(i?3:this.ops?5:4))break}for(let{id:u,el:h}of this.marks.values())h.hidden=!l.has(u)}bridge(t){if(this.ops){this.opsPanel();return}let e=this.park.bridges[t];this.panel("bridge",e.name,"\u6B65\u884C\u63D0\u793A \xB7 "+this.park.status(t),"<p>"+Bt(e.desc)+"</p>"+nr([["\u6865\u957F\u7EA6",wi(e.span_m)],["\u6865\u5BBD\u7EA6",e.width_m+" m"],["\u901A\u884C",e.has_steps?"\u6709\u77F3\u9636":"\u5E73\u7F13"]])+oe("\u6865\u578B\u548C\u901A\u884C\u6761\u4EF6\u6765\u81EA\u822A\u62CD\u4E0E\u5BFC\u89C8\u8D44\u6599\uFF0C\u73B0\u573A\u4EE5\u56ED\u533A\u6807\u5FD7\u4E3A\u51C6\u3002"),xe("comfort",Jt("leaf")+"\u6BD4\u8F83\u5E73\u5761\u4E0E\u6797\u836B\u8DEF\u7EBF"))}async loadYanxueLibrary(){try{let t=await fetch("/vr/yanxue_routes.json");if(!t.ok)return;let e=await t.json();this.studyBaseRoutes=Array.isArray(e.routes)?e.routes:[],this.studyZones=Array.isArray(e.parkZones)?e.parkZones:[],this.applyYanxueQueryParams()}catch{}}getYanxueRoutes(){return S0(this.studyBaseRoutes,this.studyCustomRoutes)}applyYanxueQueryParams(){let t=new URLSearchParams(location.search),e=t.get("yanxueData"),n=t.get("yanxue")||t.get("studyRoute");if(e){let o=M0(e);o&&(o.id=String(o.id||"shared-"+Date.now()),this.studyCustomRoutes=[o,...this.studyCustomRoutes.filter(a=>a.id!==o.id)],Ia(mo(),this.studyCustomRoutes),n=o.id)}if(!n)return;let i=this.getYanxueRoutes().find(o=>o.id===n);if(!i)return;let r=t.get("mode")||i.recommendedMode;r&&er[r]&&(this.style=r),t.get("fp")==="1"||t.get("autoplay")==="1"?this.startYanxueTour(i.id,0,!1):this.openYanxue(i.id,!0)}yanxue(){let t=this.getYanxueRoutes(),e=t.map(r=>{let o=fo(r,this.park,r.recommendedMode||"balanced",this.studyZones),a=o?wi(o.route.meters)+" \xB7 \u7EA6 "+o.route.walkMin+" \u5206\u949F":"";return'<button type="button" class="yx-card" data-act="yxOpen" data-id="'+Bt(r.id)+'"><strong>'+Bt(r.name)+"</strong><small>"+Bt(r.subtitle||r.highlights||"")+'</small><div class="yx-tags"><span class="yx-tag">'+(r.stops?.length||0)+" \u7AD9</span>"+(a?'<span class="yx-tag">'+Bt(a)+"</span>":"")+'<span class="yx-tag'+(r.isCustom?" warn":"")+'">'+(r.isCustom?"\u81EA\u5B9A\u4E49\u5BFC\u5165":"yanxue-pricing-lab")+"</span></div></button>"}).join(""),n="<details><summary>\uFF0B \u5BFC\u5165 / \u540C\u6B65 yanxue-pricing-lab \u81EA\u5B9A\u4E49\u8DEF\u7EBF</summary>"+oe("\u7C98\u8D34\u65B9\u6848 JSON\u3001\u8DEF\u7EBF\u6A21\u677F JSON\u3001\u70B9\u4F4D\u6570\u7EC4\uFF0C\u6216\u8F93\u5165\u4E2D\u6587\u8DEF\u7EBF\uFF08\u5982\uFF1A\u5317\u95E8 \u2192 \u9633\u5149\u8349\u576A \u2192 \u8C46\u8150\u574A \u2192 \u840C\u5BA0\u4E50\u56ED\uFF09\u3002")+'<textarea id="yxImportText" placeholder="\u7C98\u8D34 yanxue-pricing-lab \u8DEF\u7EBF JSON\uFF0C\u6216\u4E2D\u6587\u7AD9\u70B9\u5E8F\u5217"></textarea>'+uo(xe("yxImport","\u89E3\u6790\u5E76\u5BFC\u5165"),'<label class="yx-file">\u8BFB\u53D6 JSON \u6587\u4EF6<input id="yxFileInput" type="file" accept=".json,application/json,text/plain" hidden></label>')+'<input id="yxSyncEndpoint" value="'+Bt(this.studySyncUrl)+'" placeholder="yanxue-pricing-lab \u5730\u5740\uFF08\u5982 https://yanxue-pricing-lab.pages.dev\uFF09">'+xe("yxSync","\u4ECE\u7814\u5B66\u5E73\u53F0\u540C\u6B65\u6700\u65B0\u8DEF\u7EBF","",!0)+"</details>";this.panel("yanxue","\u7814\u5B66\u8DEF\u7EBF","yanxue-pricing-lab \xB7 "+t.length+" \u6761\u5B9E\u666F\u52A8\u7EBF",oe("\u5DF2\u5C06\u7814\u5B66\u5E73\u53F0 17 \u4E2A\u56ED\u533A\u6807\u6CE8\u5206\u533A\u4E0E\u771F\u5B9E\u7814\u5B66\u8DEF\u7EBF\u914D\u51C6\u81F3 3DGS \u9AD8\u65AF\u6CFC\u6E85\u5750\u6807\u7CFB\uFF0C\u70B9\u51FB\u8DEF\u7EBF\u5373\u53EF\u7B2C\u4E00\u89C6\u89D2\u6B65\u884C\u6F2B\u6E38\u3002")+n+"<h3>\u5DF2\u5BFC\u5165\u8DEF\u7EBF</h3>"+e);let i=yt("yxFileInput");i&&(i.onchange=async()=>{let r=i.files?.[0];if(!r)return;let o=await r.text();yt("yxImportText")&&(yt("yxImportText").value=o),this.handleYanxueImport(o)})}openYanxue(t,e=!0){let n=this.getYanxueRoutes().find(u=>u.id===t);if(!n)return this.notice("\u672A\u627E\u5230\u8BE5\u7814\u5B66\u8DEF\u7EBF"),null;this.studyBuilt?.studyRoute?.id!==t&&n.recommendedMode&&er[n.recommendedMode]&&(this.style=n.recommendedMode);let i=fo(n,this.park,this.style,this.studyZones);if(!i)return this.notice("\u8BE5\u7814\u5B66\u8DEF\u7EBF\u6682\u65E0\u53EF\u901A\u884C\u7AD9\u70B9"),null;this.studyBuilt=i,this.studyActive=i,this.studyStartOffset=0,this.studyStopIndex=0,this.studyLastAnnounced=-1;let r=this.setRoute(i.route,"yanxue",e),o=bi(Object.entries(er).map(([u,h])=>Sn("yxStyle",h,u,u===this.style))),a=i.resolvedStops.map((u,h)=>{let d=this.studyStopIndex===h,f=Fe[u.targetId]?" \xB7 \u53EF\u8FDB\u5BA4\u5185":"";return'<button type="button" class="yx-stop'+(d?" on":"")+'" data-act="yxStop" data-id="'+h+'"><span class="yx-badge">'+(h+1)+"</span><div><b>"+Bt(u.location)+" <small>"+Bt(u.timeRange||"")+" \xB7 \u5BF9\u5E94 "+Bt(u.resolvedName)+f+"</small></b><p>"+Bt(u.activityName)+(u.task?" \u2014 "+Bt(u.task):"")+"</p></div></button>"}).join(""),c=nr([["\u5168\u7A0B\u8DDD\u79BB",wi(i.route.meters)],["\u6B65\u884C\u7EA6",i.route.walkMin+" \u5206\u949F"],["\u6700\u5927\u5761\u5EA6",i.route.maxSlope+"\xB0"]])+oe([n.audience,n.duration,n.priceHint].filter(Boolean).join(" \xB7 "))+(i.warnings.length?ps(i.warnings):"")+Aa(r)+"<h3>\u901A\u884C\u504F\u597D</h3>"+o+"<h3>\u5206\u7AD9\u7814\u5B66\u65F6\u95F4\u8F74\uFF08\u70B9\u51FB\u843D\u5730\u7B2C\u4E00\u89C6\u89D2\uFF09</h3>"+a+'<div class="pair" style="margin-top:12px">'+xe("yxOpen3D","\u57283D\u7CBE\u6A21\u5730\u56FE\u6253\u5F00",n.id,!0)+xe("yxShare","\u590D\u5236\u76F4\u8FBE\u94FE\u63A5",n.id,!0)+"</div>"+(n.isCustom?xe("yxDelete","\u5220\u9664\u6B64\u81EA\u5B9A\u4E49\u8DEF\u7EBF",n.id,!0):"")+xe("yanxue","\u2190 \u8FD4\u56DE\u5168\u90E8\u7814\u5B66\u8DEF\u7EBF","",!0),l=r?.length?uo(xe("yxFast",Jt("play")+"\u4F4E\u7A7A\u5B9E\u666F\u4F34\u98DE",n.id),xe("yxLead",Jt("walk")+"1.65m \u8D34\u5730\u6B65\u884C",n.id,!0)):"";return this.panel("yanxue-detail",n.name,n.sourceLabel||"yanxue-pricing-lab",c,l),i}async startYanxueTour(t,e=0,n=!1){let i=this.getYanxueRoutes().find(u=>u.id===t);if(!i)return!1;let r=fo(i,this.park,this.style,this.studyZones);if(!r||!r.resolvedStops.length)return!1;this.studyBuilt=r,this.studyActive=r;let o=Math.max(0,Math.min(r.resolvedStops.length-1,e));this.studyStopIndex=o,this.studyStartOffset=r.resolvedStops[o]?.atMeters||0,this.studyLastAnnounced=-1;let a={...i,stops:i.stops.slice(o)},c=o>0?fo(a,this.park,this.style,this.studyZones):r;return this.setRoute((c||r).route,"yanxue",!1)?.length?(n?(this.close(),this.stopTour(),this.world.lead(2.4)):this.lead(!1),!0):(this.close(),await this.world.land(r.resolvedStops[o].targetId),!0)}async jumpYanxueStop(t){let e=this.studyActive||this.studyBuilt;if(!e)return!1;let n=Math.max(0,Math.min(e.resolvedStops.length-1,t)),i=e.resolvedStops[n];if(n===e.resolvedStops.length-1){this.studyStopIndex=n,this.studyStartOffset=i.atMeters,this.close();let r=await this.world.land(i.targetId);return r&&this.notice("\u5DF2\u62B5\u8FBE\u7EC8\u70B9\u7B2C "+(n+1)+" \u7AD9 \xB7 "+i.location),r}return this.startYanxueTour(e.studyRoute.id,n,this.world.nav?.speed>2)}importYanxuePayload(t){let e=fu(t,this.studyZones).map(i=>({...i,id:String(i.id||"custom-"+Date.now()),isCustom:!0})),n=new Set(e.map(i=>i.id));return this.studyCustomRoutes=[...e,...this.studyCustomRoutes.filter(i=>!n.has(i.id))],Ia(mo(),this.studyCustomRoutes),e}handleYanxueImport(t){let e=t??yt("yxImportText")?.value??"";try{let n=this.importYanxuePayload(e);this.notice("\u5DF2\u5BFC\u5165 "+n.length+" \u6761\u7814\u5B66\u8DEF\u7EBF\uFF1A"+n[0].name),this.openYanxue(n[0].id,!0)}catch(n){this.notice(n.message||"\u8DEF\u7EBF\u683C\u5F0F\u89E3\u6790\u5931\u8D25")}}async syncYanxueFromPlatform(){let t=(yt("yxSyncEndpoint")?.value||this.studySyncUrl||df).trim();this.studySyncUrl=t,this.notice("\u6B63\u5728\u4ECE\u7814\u5B66\u5E73\u53F0\u540C\u6B65\u6700\u65B0\u8DEF\u7EBF\u2026");try{let e=await fetch("/vr/yanxue-sync?base="+encodeURIComponent(t)),n=await e.json();if(!e.ok||!n.ok){this.notice(n.message||"\u7814\u5B66\u5E73\u53F0\u9700\u767B\u5F55\u540E\u8BBF\u95EE\uFF0C\u53EF\u76F4\u63A5\u590D\u5236\u8DEF\u7EBF JSON \u5728\u4E0A\u65B9\u5BFC\u5165");return}Array.isArray(n.parkMap?.zones)&&n.parkMap.zones.length&&(this.studyZones=n.parkMap.zones);let{routes:i}=b0(n,this.studyZones);if(!i.length){this.notice(n.authRequired?"\u7814\u5B66\u5E73\u53F0\u5DF2\u5F00\u542F\u767B\u5F55\u9694\u79BB\uFF08401\uFF09\uFF0C\u5DF2\u4FDD\u7559\u672C\u5730 8 \u6761\u8DEF\u7EBF\uFF1B\u53EF\u7C98\u8D34\u65B9\u6848 JSON \u5BFC\u5165":"\u5DF2\u8FDE\u63A5\u7814\u5B66\u5E73\u53F0\uFF0C\u6682\u65E0\u65B0\u589E\u516C\u5F00\u6A21\u677F");return}let r=new Set(i.map(o=>o.id));this.studyCustomRoutes=[...i,...this.studyCustomRoutes.filter(o=>!r.has(o.id))],Ia(mo(),this.studyCustomRoutes),this.notice("\u5DF2\u540C\u6B65 "+i.length+" \u6761\u6700\u65B0\u7814\u5B66\u8DEF\u7EBF"),this.openYanxue(i[0].id,!0)}catch{this.notice("\u540C\u6B65\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216\u76F4\u63A5\u7C98\u8D34\u8DEF\u7EBF JSON \u5BFC\u5165")}}openIn3DMap(t){let e=this.getYanxueRoutes().find(r=>r.id===t);if(!e)return;let n=location.hostname||"127.0.0.1",i=new URL("http://"+n+":8765/");e.isCustom?i.searchParams.set("yanxueData",ff(e)):i.searchParams.set("yanxue",e.id),i.searchParams.set("mode",this.style),i.searchParams.set("fp","1"),window.open(i.href,"_blank","noopener"),this.notice("\u5DF2\u5728\u65B0\u6807\u7B7E\u6253\u5F00 3D + 3DGS \u5730\u56FE\u540C\u6B65\u6F2B\u6E38\u6B64\u8DEF\u7EBF")}copyYanxueShareUrl(t){let e=this.getYanxueRoutes().find(i=>i.id===t);if(!e)return;let n=new URL(location.href);n.search="",e.isCustom?n.searchParams.set("yanxueData",ff(e)):n.searchParams.set("yanxue",e.id),n.searchParams.set("mode",this.style),n.searchParams.set("fp","1"),navigator.clipboard?.writeText?.(n.href).then(()=>this.notice("\u5DF2\u590D\u5236\u5B9E\u666F\u9AD8\u65AFVR\u7814\u5B66\u76F4\u8FBE\u94FE\u63A5"),()=>this.notice("\u94FE\u63A5\u53C2\u6570\uFF1A"+n.search))}async act(t,e,n){let i=this.world;if(t==="reload")return location.reload();if(!(!this.ready||i.busy)){if(["next","prev","tour"].includes(t)||this.stopTour(),t==="close"){this.close();return}if(t==="hud"){this.clean();return}if(t==="info"){this.info();return}if(t==="guest"||t==="ops"){this.mode(t==="ops");return}if(t==="xr"){await i.enableXR();return}if(t==="full"){document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen();return}if(t==="home"){this.close(),await this.go(0);return}if(t==="in"||t==="out"){i.interrupt(),i.zoom(t==="in"?-.22:.22,0,0);return}if(t==="pins"){this.pins=!this.pins,yt("pins").hidden=!this.pins,n.setAttribute("aria-pressed",String(this.pins));return}if(t==="lift"){this.ops&&this.mode(!1),await i.lift();return}if(t==="quality"){i.quality=e,this.info(),yt("perf").parentElement.open=!0;return}if(t==="prev"||t==="next"){this.stopTour(),await this.go(this.index+(t==="prev"?-1:1));return}if(t==="capture"){this.close(),await this.go(Number(e));return}if(t==="street"){this.stopTour(),this.close(),await i.toStreet(e)&&this.notice(i.anchor.title+" \xB7 \u62D6\u52A8\u67E5\u770B\uFF0C\u6309 V \u5347\u7A7A");return}if(t==="tour"){await this.tour();return}if(t==="views"){this.views();return}if(t==="search"){this.search();return}if(t==="yanxue"){this.yanxue();return}if(t==="yxOpen"){this.openYanxue(e,!0);return}if(t==="yxDetail"){this.studyActive?this.openYanxue(this.studyActive.studyRoute.id,!1):this.yanxue();return}if(t==="yxStyle"){this.style=e,this.studyBuilt&&this.openYanxue(this.studyBuilt.studyRoute.id,!0);return}if(t==="yxLead"||t==="yxFast"){await this.startYanxueTour(e||this.studyBuilt?.studyRoute?.id,0,t==="yxFast");return}if(t==="yxStop"){await this.jumpYanxueStop(Number(e));return}if(t==="yxPrev"){await this.jumpYanxueStop((this.studyStopIndex||0)-1);return}if(t==="yxNext"){await this.jumpYanxueStop((this.studyStopIndex||0)+1);return}if(t==="yxImport"){this.handleYanxueImport();return}if(t==="yxSync"){await this.syncYanxueFromPlatform();return}if(t==="yxDelete"){this.studyCustomRoutes=this.studyCustomRoutes.filter(r=>r.id!==e),Ia(mo(),this.studyCustomRoutes),this.studyActive?.studyRoute?.id===e&&(this.studyActive=null,this.setRoute(null,null,!1)),this.notice("\u5DF2\u5220\u9664\u81EA\u5B9A\u4E49\u7814\u5B66\u8DEF\u7EBF"),this.yanxue();return}if(t==="yxOpen3D"){this.openIn3DMap(e||this.studyBuilt?.studyRoute?.id);return}if(t==="yxShare"){this.copyYanxueShareUrl(e||this.studyBuilt?.studyRoute?.id);return}if(t==="filter"){yt("poiSearch").value=e,this.searchList(e);return}if(t==="poi"||t==="hit"){this.ref=null,this.detail(e,t==="poi");return}if(t==="bridge"){this.bridge(e);return}if(t==="plan"){this.planner();return}if(t==="example"){this.request=of[Number(e)],yt("wish").value=this.request;return}if(t==="offline"){this.config={},this.planner();return}if(t==="solve"){await this.solve();return}if(t==="workshops"){this.workshops();return}if(t==="offer"){this.start=this.offer.route.start,this.style=this.offer.route.mode,this.detail(e,!0,!0);return}if(t==="comfort"||t==="variant"){this.comfort(t==="variant"?Number(e):1);return}if(t==="navigate"){this.navigate(e);return}if(t==="routeStyle"){this.style=e,this.navigate(this.destination);return}if(t==="lead"||t==="fast"||t==="resume"){this.lead(t==="fast"||t==="resume"&&i.nav?.speed>2);return}if(t==="pause"){i.interrupt();return}if(t==="cancel"){this.studyActive=null,this.setRoute(null,null,!1),this.close();return}if(t==="land"){this.close(),await i.land(e);return}if(t==="enter"){this.close(),await i.enter(e);return}if(t==="exit"){await i.exit();return}if(t==="station"){for(let r of yt("stations").children)r.setAttribute("aria-pressed",String(r===n));await i.station(Number(e));return}if(t==="bill"){this.panel("bill","\u4F53\u9A8C\u4EF7\u76EE",this.park.name(i.room.id),lf(this.park,i.room.id),xe("exit",Jt("door")+"\u51FA\u95E8\u56DE\u8857\u53E3"));return}if(this.ops){if(t==="opTab"){this.opsPanel(e);return}if(t==="team"){this.drawTeam(Number(e));return}if(t==="showTeams"){let r=[...new Set((this.before?this.dispatch.before:this.dispatch.after).flatMap(o=>o.route.nodes))];r.length&&i.frameRoute({nodes:r});return}if(t==="before"||t==="after"){this.before=t==="before",this.opsPanel("dispatch",!0);return}if(this.before=!1,t==="congest"){this.publish({congested:!this.state.congested,stagger:!0}),i.capture(1325,840);return}if(t==="stagger"){this.publish({stagger:!this.state.stagger});return}if(t==="closure"){this.toggle(e);return}if(t==="publish"){if(this.park.status(e)!=="\u5F00\u653E")return this.notice("\u6682\u505C\u63A5\u5F85\u7684\u5DE5\u574A\u4E0D\u80FD\u5F15\u6D41");this.publish({preferred:e});return}if(t==="reset"){this.publish({closed:[],stagger:!1,congested:!1,preferred:"S01"});return}}}}};o0();try{let s=new mf;new URLSearchParams(location.search).get("check")==="1"&&(window.pure=s)}catch(s){pf(s)}
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
