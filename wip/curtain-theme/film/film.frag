#version 300 es
precision highp float;precision highp sampler2D;
uniform vec2 R;uniform float T;uniform vec2 J;uniform float S;uniform sampler2D P0,P1,P2,P3,RA;out vec4 o;
const float TAU=6.2831853,PI=3.14159265;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){return vec2(h21(p),h21(p+17.3));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec4 pose(int i,vec2 p){ // p in metres; premultiplied
  vec2 uv=vec2(p.x/3.2+.5,(p.y+.4)/3.2);if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return vec4(0);
  vec4 c=i==0?texture(P0,uv):i==1?texture(P1,uv):i==2?texture(P2,uv):texture(P3,uv);return c;}
float rad(int i,float y){return texture(RA,vec2((2.8-y)/3.2,(float(i)+.5)/4.)).r;}
// the turn: four half-turns a loop, never standing still
void turn(out int a,out int b,out float ph,out float sp){float s=T*4.;float k=floor(s),p=s-k;a=int(k);b=int(mod(k+1.,4.));ph=PI*(p-.86*sin(TAU*p)/TAU);sp=1.-.86*cos(TAU*p);}
vec4 slab(int i,vec2 p,float ph,float w,float dir){ // one hold, kept rigid: it narrows and slides as it turns away
  float s2=sin(ph);s2*=s2;float body=smoothstep(.75,1.25,p.y);
  float sc=mix(1.,mix(.90,.66,body),s2);float x=(p.x-dir*s2*mix(.03,.10,body))/sc;
  float jq=h21(gl_FragCoord.xy+S*3.7)-.5;vec4 c=vec4(0);for(int k=-4;k<=4;k++){float q=(float(k)+jq)/4.;c+=pose(i,vec2(x+q*w,p.y))*(1.-.75*q*q);}return c/6.1875;}
vec4 couple(vec2 p){
  int a,b;float ph,sp;turn(a,b,ph,sp);
  p.x-=.05*sin(TAU*T);p.y-=.012*(.5+.5*sin(TAU*8.*T))*smoothstep(0.,.8,p.y);
  float v=smoothstep(1.05,.05,p.y);                 // cloth: soft ripples, swinging out with the turn
  p.x+=v*v*(.016*sin(p.y*6.+TAU*4.*T)+.007*sin(p.y*13.-TAU*6.*T));p.x/=1.+.07*v*max(sp-1.,0.);
  float w=.115*smoothstep(.55,1.75,sp),m=smoothstep(PI*.5-.26,PI*.5+.26,ph);
  vec4 c=vec4(0);if(m<1.)c+=slab(a,p,ph,w,-1.)*(1.-m);if(m>0.)c+=slab(b,p,ph,w,1.)*m;
  float lum=dot(c.rgb,vec3(.3,.55,.15));vec2 g=p*vec2(30.,30.);vec2 id=floor(g);float tw=pow(.5+.5*sin(TAU*(floor(4.+h21(id)*8.)*T+h21(id+3.))),14.);
  vec2 gc=.5+.3*(h22(id+5.)-.5);float gl=step(.72,h21(id+9.))*tw*smoothstep(.16,0.,length(fract(g)-gc))*smoothstep(.34,.6,lum)*smoothstep(1.35,1.1,p.y);
  c.rgb+=vec3(1.,.93,.86)*gl*.8*c.a;return c;}

const vec3 LP=vec3(-1.75,6.6,-2.3),LT=vec3(0.,.55,0.);
float cang(vec3 p){vec3 a=normalize(LT-LP),l=normalize(p-LP);return acos(clamp(dot(a,l),-1.,1.));}
float cone(vec3 p){return smoothstep(.185,.085,cang(p));}
vec3 backdrop(vec3 rd,vec3 ro){float t=(-4.2-ro.z)/rd.z;vec3 p=ro+rd*t;
  float n=noise(p.xy*.9+vec2(.4*sin(TAU*T),.4*cos(TAU*T)))*.6+noise(p.xy*2.1-vec2(.3*cos(TAU*T),0.))*.4;
  float g=exp(-pow(length((p.xy-vec2(.1,1.2))*vec2(.50,.44)),2.));float f=pow(.5+.5*sin(p.x*7.+1.3*sin(p.x*2.1)),2.);
  return vec3(.095,.008,.013)*(.03+g*(.10+.75*n)*(.62+.55*f)*(.25+.75*smoothstep(-.4,1.6,p.y)));}
vec3 grade(vec4 c,vec3 p){ // sit the photograph in this light
  vec3 k=c.rgb;k=pow(k,vec3(2.05));k=mix(vec3(dot(k,vec3(.3,.59,.11))),k,.86);float cn=smoothstep(.27,.12,cang(p));k*=mix(vec3(.24,.17,.17),vec3(.70,.67,.655),cn);return k;}
void main(){
  vec2 px=gl_FragCoord.xy,uv=(px+J-.5*R)/R.y;vec3 ro=vec3(0.,1.20,7.4),ta=vec3(0.,1.72,0.);
  vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f),rd=normalize(f+(uv.x*r+uv.y*u)*.76);
  float tf=rd.y<0.?-ro.y/rd.y:1e3,tw=(-4.2-ro.z)/rd.z,tz=-ro.z/rd.z;vec3 col;
  if(tf<tw){vec3 p=ro+rd*tf;float q=length(p.xz),cn=cone(p);cn*=cn;
    float shd=1.-.80*exp(-dot(p.xz*vec2(1.05,2.1),p.xz*vec2(1.05,2.1)));
    col=vec3(.040,.013,.014)*(vec3(1.,.8,.7)*cn*1.25*(.8+.4*noise(p.xz*3.))+vec3(.03,.006,.008))*shd;
    float ring=smoothstep(.0055,0.,abs(q-1.52)),halo=exp(-abs(q-1.52)*16.);col+=vec3(1.,.60,.52)*(ring*1.7+halo*.12);
    vec2 j=(h22(px+S*13.7)-.5)*.016;vec3 rr=reflect(rd,normalize(vec3(j.x,1.,j.y)));
    vec3 rc=backdrop(rr,p);float t2=-p.z/rr.z;
    if(t2>0.){vec3 h=p+rr*t2;vec4 c=couple(h.xy);rc=mix(rc,grade(c,h)/max(c.a,.001),c.a)*1.;rc*=mix(1.,exp(-.95*h.y),c.a);}
    col+=rc*(.17+.80*pow(1.-max(-rd.y,0.),4.))*.72;col*=smoothstep(5.4,2.2,q)*.85+.15;
  }else col=backdrop(rd,ro);
  vec3 h=ro+rd*tz;vec4 c=couple(h.xy);vec3 g=c.a>0.?grade(vec4(c.rgb/c.a,1.),h):vec3(0);
  // a thin rim from the lamp behind them
  float e=clamp(c.a-.5*(couple(h.xy+vec2(-.010,.020)).a+couple(h.xy+vec2(-.020,.034)).a),0.,1.);g+=vec3(1.,.70,.62)*e*.20*smoothstep(.4,1.4,h.y)*smoothstep(.27,.12,cang(h));
  col=mix(col,g,c.a);
  float acc=0.;const int N=30;float t0=3.6,t1=min(tf,11.5),dt=(t1-t0)/float(N),jt=h21(px+S*7.1);
  if(dt>0.)for(int i=0;i<N;i++){float t=t0+(float(i)+jt)*dt;vec3 p=ro+rd*t;float k=smoothstep(.150,.128,cang(p));if(k<=0.)continue;
    float al=dot(p-LP,normalize(LT-LP)),an=cang(p);k*=.62+.55*smoothstep(.05,.128,an)+.22*sin(an*120.+1.5*sin(TAU*T))*sin((p.x-LP.x)*3.+TAU*T);
    if(t>tz)k*=1.-c.a;acc+=k*(.75+.5*noise(p.xy*1.3+vec2(sin(TAU*T),cos(TAU*T))*.35))*dt/(1.+.045*al*al);}
  col+=vec3(1.,.52,.45)*acc*.125;
  for(int k=0;k<2;k++){float sc=22.+float(k)*15.;vec2 gd=uv*sc;float cy=1.+float(k);vec2 id=floor(gd),hh=h22(id+float(k)*31.);
    vec2 cc=.5+.32*vec2(sin(TAU*(cy*T+hh.x)),cos(TAU*(cy*T+hh.y)));float d=length(fract(gd)-cc),on=step(.88,h21(id+float(k)*9.7)),tk=.35+.65*pow(.5+.5*sin(TAU*(cy*2.*T+hh.x*3.)),2.);
    col+=vec3(1.,.80,.70)*on*tk*(.06+.8*cone(vec3((ro+rd*7.).xy,0.)))*smoothstep(.07+.04*hh.y,0.,d)*.6;}
  col=max(col,0.);col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);col=pow(col,vec3(1./2.05));col=mix(col,col*col*(3.-2.*col),.35);
  vec2 vq=px/R;col*=.55+.45*pow(16.*vq.x*vq.y*(1.-vq.x)*(1.-vq.y),.16);o=vec4(col,1.);
}
