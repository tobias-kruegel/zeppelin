// Kachelbares 3D-Rauschen, auf der Grafikkarte gerechnet (128³):
// r = Grundform der Wolke, g = feine Zellen, b = weiches Rauschen, a = Rippen
export const NOISE=`precision highp float;precision highp int;in vec2 uv0;out vec4 o;uniform float sl;uniform vec4 lo,hi;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(vec3 c,float f,float s){return vec3(pcg(uvec3(mod(c,f)+vec3(s*37.,s*11.,s*71.)))>>8u)/16777216.;}
float wor(vec3 p,float f,float s){p*=f;vec3 i=floor(p),r=p-i;float m=9.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 g=vec3(x,y,z);vec3 d=g+h3(i+g,f,s)-r;m=min(m,dot(d,d));}return 1.-min(1.,sqrt(m));}
float per(vec3 p,float f,float s){p*=f;vec3 i=floor(p),r=p-i,u=r*r*r*(r*(r*6.-15.)+10.);float a=0.;for(int z=0;z<2;z++)for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 g=vec3(x,y,z);vec3 n=normalize(h3(i+g,f,s)*2.-1.+1e-4);vec3 w=mix(1.-u,u,g);a+=w.x*w.y*w.z*dot(n,r-g);}return a;}
void main(){vec3 p=vec3(uv0,sl);float W=wor(p,4.,1.)*.56+wor(p,8.,2.)*.26+wor(p,16.,3.)*.12+wor(p,32.,4.)*.06;float P=.5+.9*(per(p,4.,5.)*.58+per(p,8.,6.)*.3+per(p,16.,7.)*.15+per(p,32.,8.)*.07);
 float b=per(p,3.,12.)*.56+per(p,6.,13.)*.28+per(p,12.,14.)*.14+per(p,24.,15.)*.07;
 vec4 v=vec4(P*.45+W*.75,wor(p,6.,9.)*.52+wor(p,12.,10.)*.28+wor(p,24.,11.)*.14+wor(p,48.,16.)*.06,b,1.-abs(per(p,8.,17.)+.5*per(p,16.,18.)+.25*per(p,32.,19.))*2.);o=clamp((v-lo)/(hi-lo),0.,1.);}`;
