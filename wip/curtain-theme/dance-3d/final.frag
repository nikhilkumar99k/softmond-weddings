#version 300 es
precision highp float;
#ifndef V
#define V 0
#endif
uniform vec2 R;      // output size
uniform float T;     // place in the loop, 0..1
uniform vec2 J;      // sub-pixel jitter
uniform float S;     // sample number (for glossy blur)
out vec4 o;

const float TAU=6.2831853;
const float TURNS=2.;

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){return vec2(h21(p),h21(p+17.3));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float sph(vec3 p,float r){return length(p)-r;}

// ---- the turn: two full spins per loop, breathing with the waltz (one-two-three)
float spin(){return -TAU*TURNS*T-.10*sin(TAU*6.*T);}
vec3 toLocal(vec3 p){
  p.xz-=vec2(.05*sin(TAU*T),.05*cos(TAU*T));
  p.xz=rot(spin())*p.xz;
  float sw=.5+.5*sin(TAU*6.*T);
  // rise and fall, and a slight sway from the ankles
  p.y-=.022*sw*smoothstep(.05,.7,p.y);
  p.z-=.035*sin(TAU*2.*T+.6)*smoothstep(.2,1.7,p.y)*p.y;
  return p;
}

// ---- the dress: a bell of folds that winds up behind the turn
float ridge(float x){float s=sin(x);return 1.-1.55*sqrt(s*s+.05);}
float hem(float th){
  float tr=.5+.5*cos(th-2.35);                       // the trailing side flies up
  return .030+.33*tr*tr*tr+.045*sin(3.*th+TAU*2.*T)+.024*sin(7.*th-TAU*3.*T)+.010*sin(15.*th+TAU*2.*T);
}
float skirt(vec3 p,float extra,float seed){
  float v0=clamp((1.09-p.y)/1.05,0.,1.2);
  vec2 c=vec2(-.15,0.)+rot(-.55*v0)*vec2(-.17*pow(v0,1.3),0.);
  vec2 q=p.xz-c;
  float th=atan(q.y,q.x);
  float yh=mix(.075,hem(th),smoothstep(.04,.42,length(q)))-extra*.3;
  float v=clamp((1.09-p.y)/(1.09-yh),0.,1.15);
  float r=.106+.070*smoothstep(0.,.2,v)+.56*pow(v,1.38)+.09*smoothstep(.7,1.05,v);
  r*=1.-.34*smoothstep(-.1,1.,cos(th+.25))*smoothstep(.1,.8,v);   // room for his steps
  float ph=th+1.25*v*v+.10*sin(2.*th+TAU*2.*T)*v;
  float A=(.012*smoothstep(.04,.2,v)+.098*pow(v,1.25))*(.75+.25*sin(2.*th+seed-TAU*T));
  float f=ridge(4.5*ph+seed+.35*sin(TAU*T))+.45*sin(17.*ph+2.*seed+TAU*T)*smoothstep(.3,1.,v)+.2*sin(31.*ph-TAU*2.*T)*smoothstep(.6,1.,v);
  r+=A*f+extra*v;
  float d=length(q)-r;
  d=smax(d,yh-p.y,.02);
  return smax(d,p.y-1.12,.03);
}

// leg helper: hip, knee, ankle
float leg(vec3 p,vec3 h,vec3 k,vec3 a){return smin(cap(p,h,k,.088,.062),cap(p,k,a,.062,.047),.04);}

// materials: 1 dress  2 skin  3 suit  4 shirt  5 hair  6 shoes 7 bodice
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}

vec2 couple(vec3 p){
  float bound=length(p.xz)-1.05; bound=max(bound,p.y-1.95);
  if(bound>.25) return vec2(bound,0.);
  vec2 res=vec2(1e3,0.);
  // ---------- she
  float d=skirt(p,0.,0.)*.5;
  res=U(res,vec2(d,1.));
  vec3 p0=p; float up=max(p.y-1.08,0.); p.x+=.30*up*up;
  if(p.y>.95){
    float bod=cap(p,vec3(-.148,1.03,0),vec3(-.158,1.16,0),.108,.098);
    bod=smin(bod,ell(p-vec3(-.172,1.27,0),vec3(.1,.135,.128)),.08);
    float bust=min(sph(p-vec3(-.105,1.315,.052),.058),sph(p-vec3(-.105,1.315,-.052),.058));
    bod=smin(bod,bust,.05);
    float neckline=1.352+.10*(-.12-p.x)*.0-.055*smoothstep(-.12,-.26,p.x);  // lower at the back
    float bodice=smax(bod-.006,p.y-neckline,.008);
    res=U(res,vec2(bodice,7.));
    float az=abs(p.z);
    float sk=smin(bod,ell(p-vec3(-.186,1.385,0),vec3(.062,.062,.150)),.06);
    sk=smin(sk,cap(p,vec3(-.192,1.41,0),vec3(-.208,1.52,0),.041,.034),.05);
    // arms
    float ar=smin(cap(p,vec3(-.186,1.395,.142),vec3(-.09,1.385,.37),.035,.027),cap(p,vec3(-.09,1.385,.37),vec3(.035,1.475,.565),.027,.017),.02);
    float al=smin(cap(p,vec3(-.186,1.395,-.142),vec3(-.01,1.385,-.33),.037,.029),cap(p,vec3(-.01,1.385,-.33),vec3(.175,1.522,-.222),.029,.019),.02);
    sk=smin(sk,min(ar,al),.045);
    sk=min(sk,ell(p-vec3(.198,1.536,-.212),vec3(.045,.014,.025)));
    // head: turned a little to her left and up
    vec3 h=p-vec3(-.226,1.606,0.); h.xy=rot(-.20)*h.xy; h.xz=rot(-.35)*h.xz;
    float hd=ell(h-vec3(-.008,.012,0),vec3(.083,.095,.070));
    hd=smin(hd,ell(h-vec3(.030,-.042,0),vec3(.047,.055,.046)),.045);
    hd=smin(hd,cap(h,vec3(.078,.008,0),vec3(.092,-.018,0),.007,.010),.018);
    hd=smin(hd,ell(h-vec3(.074,-.046,0),vec3(.012,.012,.018)),.012);
    sk=smin(sk,hd,.03);
    res=U(res,vec2(sk,2.));
    float hr=ell(h-vec3(-.020,.026,0),vec3(.092,.096,.081));
    hr=smax(hr,dot(h-vec3(.036,.030,0),normalize(vec3(1.,-.55,0.))),.02);
    hr+=.0025*sin(h.y*150.+h.x*90.);
    float bun=sph(h-vec3(-.105,-.012,0),.050)+.004*sin(atan(h.y+.012,h.z)*7.+length(h.yz)*120.);
    hr=smin(hr,bun,.02);
    res=U(res,vec2(hr,5.));
  }
  p=p0;
  // ---------- he
  float st=sin(TAU*6.*T), s1=.5+.5*st, s2=1.-s1;
  float lg=leg(p,vec3(.18,.95,.085),vec3(.20+.05*s1,.52,.10),vec3(.20+.20*s1,.10+.03*s1,.11));
  lg=min(lg,leg(p,vec3(.18,.95,-.085),vec3(.20+.05*s2,.52,-.10),vec3(.20+.20*s2,.10+.03*s2,-.11)));
  float suit=lg;
  float ch=ell(p-vec3(.182,1.36,0),vec3(.115,.21,.172));
  ch=smin(ch,ell(p-vec3(.182,1.10,0),vec3(.102,.24,.142)),.10);
  ch=smin(ch,cap(p,vec3(.185,1.468,-.135),vec3(.185,1.468,.135),.060,.060),.07);
  // jacket skirt
  #if V==2
  float jk=length((p.xz-vec2(.185+.03*st*smoothstep(1.,.5,p.y),0))*vec2(1.18,.98))-(.138+.115*smoothstep(1.1,.5,p.y)+.006*sin(atan(p.z,p.x-.185)*10.)*smoothstep(1.,.6,p.y));
  jk=smax(smax(jk*.8,p.y-1.12,.05),.52-p.y,.012);
#else
  float jk=length((p.xz-vec2(.182,0))*vec2(1.25,1.02))-(.138+.055*smoothstep(1.1,.8,p.y));
  jk=smax(smax(jk*.8,p.y-1.12,.05),.86-p.y,.012);
#endif
  ch=smin(ch,jk,.05);
  suit=smin(suit,ch,.03);
  float sl=smin(cap(p,vec3(.185,1.462,.165),vec3(.165,1.375,.40),.062,.049),cap(p,vec3(.165,1.375,.40),vec3(.055,1.445,.545),.049,.037),.03);
  float sr=smin(cap(p,vec3(.185,1.462,-.165),vec3(.045,1.29,-.335),.062,.050),cap(p,vec3(.045,1.29,-.335),vec3(-.175,1.235,-.185),.050,.037),.03);
  suit=smin(suit,min(sl,sr),.035);
  res=U(res,vec2(suit,3.));
  float cf=min(cap(p,vec3(.055,1.445,.545),vec3(.044,1.452,.560),.0385,.0375),cap(p,vec3(-.175,1.235,-.185),vec3(-.19,1.232,-.175),.0385,.0375));
  if(p.y>1.) {
    float cl=cap(p,vec3(.178,1.525,0),vec3(.172,1.556,0),.062,.058);
    res=U(res,vec2(min(cf,cl),4.));
    float sk=cap(p,vec3(.176,1.53,0),vec3(.158,1.63,0),.052,.050);
    sk=min(sk,smin(sph(p-vec3(.020,1.466,.580),.027),ell(p-vec3(.000,1.478,.596),vec3(.024,.030,.020)),.02));
    sk=min(sk,ell(p-vec3(-.232,1.230,-.135),vec3(.040,.030,.040)));
    vec3 h=p-vec3(.142,1.722,0.); h.xy=rot(.16)*h.xy; h.xz=rot(-.15)*h.xz; h.x=-h.x;
    float hd=ell(h-vec3(-.010,.010,0),vec3(.092,.108,.076));
    hd=smin(hd,ell(h-vec3(.030,-.052,0),vec3(.054,.060,.054)),.045);
    hd=smin(hd,cap(h,vec3(.086,.010,0),vec3(.104,-.020,0),.009,.012),.018);
    hd=smin(hd,ell(h-vec3(.082,-.056,0),vec3(.012,.012,.021)),.012);
    hd=smin(hd,ell(h-vec3(-.005,-.004,.077),vec3(.018,.028,.010)),.006);
    hd=smin(hd,ell(h-vec3(-.005,-.004,-.077),vec3(.018,.028,.010)),.006);
    sk=smin(sk,hd,.03);
    res=U(res,vec2(sk,2.));
    float hr=ell(h-vec3(-.020,.030,0),vec3(.100,.106,.084));
    hr=smax(hr,dot(h-vec3(.040,.040,0),normalize(vec3(1.,-.95,0.))),.02);
    hr+=.003*sin(h.x*120.+h.z*70.+sin(h.y*60.));
#if V==2
    vec3 tb=h-vec3(-.012,.075,0);tb.xy=rot(-.22)*tb.xy;
    float tu=ell(tb,vec3(.122,.078,.108));
    tu=smin(tu,ell(tb-vec3(-.02,.045,0),vec3(.088,.062,.080)),.03);
    tu+=.0055*sin((tb.y*1.0+tb.x*.55*sign(tb.z))*95.);
    res=U(res,vec2(tu*.8,8.));
    float kg=cap(tb,vec3(.108,.03,0),vec3(.085,.20,0),.012,.004);
    res=U(res,vec2(min(kg,sph(tb-vec3(.118,.028,0),.018)),9.));
    // the tail of the safa down his back
    vec3 tl=p-vec3(mix(.318,.262,smoothstep(1.46,1.66,p.y))+.008*sin(p.y*9.+TAU*T),0.,.018*sin(p.y*7.-TAU*T));
    float ta2=max(max(abs(tl.x)-.010,abs(tl.z)-(.030+.03*(1.7-p.y))),max(p.y-1.72,1.12-p.y));
    res=U(res,vec2(ta2*.6,8.));
#else
    res=U(res,vec2(hr,5.));
#endif
  }
  if(p.y<.3){
    float sh=ell(p-vec3(.15+.20*s1,.052+.03*s1,.11),vec3(.135,.046,.047));
    sh=min(sh,ell(p-vec3(.15+.20*s2,.052+.03*s2,-.11),vec3(.135,.046,.047)));
    res=U(res,vec2(sh,6.));
  }
  return res;
}
vec2 map(vec3 p){return couple(toLocal(p));}
vec3 veilUV(vec3 p){
  float s=clamp((1.70-p.y)/(V==1?1.62:1.28),0.,1.);
  float x0=-.215-.30*pow(max(p.y-1.08,0.),2.);
  vec2 c=vec2(x0,0.)+rot(-.75*s)*vec2(-.02-.26*pow(s,1.3),0.);
  vec2 k=p.xz-c;
  float an=atan(k.y,-k.x)+.80*s;                     // 0 = straight behind her
  return vec3(an,s,length(k));
}
float veil(vec3 p){
  vec3 u=veilUV(p);float s=u.y;
  float r=.098*smoothstep(-.02,.10,s)+(V==1?.62:.44)*pow(s,1.15);
  r+=(.004+.045*s)*sin(u.x*9.+TAU*T+2.5*s)+.018*s*sin(u.x*21.-TAU*2.*T);
  float d=abs(u.z-r)-.0012;
  float w=1.45-.35*s;
  d=max(d,(abs(u.x)-w)*max(u.z,.05));
  float yb=(V==1?.05:.42)+.06*sin(u.x*6.+TAU*T)+.05*abs(u.x);
  return max(max(d,p.y-1.70),yb-p.y);
}
float tulle(vec3 p){vec3 q=toLocal(p);float b=max(length(q.xz)-1.3,q.y-1.75);if(b>.25)return b;return min(skirt(q,.055,1.7)*.42,veil(q)*.42);}

vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
vec3 norT(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*tulle(p+k.xyy*e)+k.yyx*tulle(p+k.yyx*e)+k.yxy*tulle(p+k.yxy*e)+k.xxx*tulle(p+k.xxx*e));}

// ray against the couple's bounding cylinder
vec2 bcyl(vec3 ro,vec3 rd,float r,float y0,float y1){
  float a=dot(rd.xz,rd.xz),b=dot(ro.xz,rd.xz),c=dot(ro.xz,ro.xz)-r*r,h=b*b-a*c;
  if(h<0.)return vec2(-1.);h=sqrt(h);float t0=(-b-h)/a,t1=(-b+h)/a;
  float ya=(y0-ro.y)/rd.y,yb=(y1-ro.y)/rd.y;t0=max(t0,min(ya,yb));t1=min(t1,max(ya,yb));
  return t1<max(t0,0.)?vec2(-1.):vec2(max(t0,0.),t1);
}
vec2 trace(vec3 ro,vec3 rd,int n){
  vec2 b=bcyl(ro,rd,1.2,-.01,1.95);if(b.y<0.)return vec2(-1.);
  float t=b.x;for(int i=0;i<n;i++){vec2 m=map(ro+rd*t);if(m.x<.0006*t){return vec2(t,m.y);}t+=m.x*.9;if(t>b.y)break;}return vec2(-1.);
}
float traceT(vec3 ro,vec3 rd,float t0,float tmax){
  vec2 b=bcyl(ro,rd,1.35,-.01,1.75);if(b.y<0.)return -1.;
  float t=max(b.x,t0);b.y=min(b.y,tmax);for(int i=0;i<220;i++){float m=tulle(ro+rd*t);if(m<.0008*t)return t;t+=m;if(t>b.y)break;}return -1.;
}
float shadow(vec3 ro,vec3 rd,float k,int n){
  vec2 b=bcyl(ro,rd,1.2,-.01,1.95);if(b.y<0.)return 1.;
  float t=max(b.x,.02),s=1.;for(int i=0;i<n;i++){float d=map(ro+rd*t).x;s=min(s,k*d/t);if(s<.003)return 0.;t+=clamp(d,.012,.2);if(t>b.y)break;}
  s=clamp(s,0.,1.);return s*s*(3.-2.*s);
}
float ao(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<=5;i++){float h=.025*float(i);a+=w*(h-map(p+n*h).x);w*=.7;}return clamp(1.-2.6*a,0.,1.);}

// ---- light
const vec3 LP=vec3(-1.75,6.6,-2.3);           // the lamp, high and a little behind
const vec3 LT=vec3(0.,.55,0.);
float coneW(vec3 p){vec3 a=normalize(LT-LP),l=normalize(p-LP);float c=acos(clamp(dot(a,l),-1.,1.));return smoothstep(.235,.135,c);}
float cone(vec3 p){vec3 a=normalize(LT-LP),l=normalize(p-LP);float c=acos(clamp(dot(a,l),-1.,1.));return smoothstep(.150,.128,c);}
const vec3 KEY=V==1?vec3(.90,.92,1.05):V==2?vec3(1.05,.78,.50):vec3(1.0,.80,.70);

vec3 skirtCoords(vec3 q){float v=clamp((1.09-q.y)/1.05,0.,1.2);vec2 c=vec2(-.15,0.)+rot(-.55*v)*vec2(-.17*pow(v,1.3),0.);vec2 k=q.xz-c;return vec3(atan(k.y,k.x),v,length(k));}
float glint(vec2 g,float dens,vec3 n,vec3 rd){
  vec2 i=floor(g),f=fract(g)-.5;vec2 h=h22(i);if(h.x>dens)return 0.;
  float d=length(f-(h22(i+3.1)-.5)*.6);float tw=.5+.5*sin(TAU*(floor(3.+h.y*6.)*T+h.y*7.));
  return smoothstep(.34,.0,d)*pow(tw,6.);
}

vec3 shade(vec3 p,vec3 rd,vec3 n,float m,bool full){
  vec3 q=toLocal(p);
  vec3 L=normalize(LP-p);float cn=coneW(p);
  float sh=full?shadow(p+n*.006,L,14.,50):1.;
  float a=full?ao(p,n):.8;
  float nl=dot(n,L);
  vec3 F=normalize(vec3(-.75,.75,1.1)), B=normalize(vec3(1.2,.55,-.55)), C=normalize(vec3(-1.3,.35,-.5));
  float fl=max(dot(n,F),0.),wr=max(.5+.5*dot(n,F),0.);
  float rim=pow(clamp(1.+dot(n,rd),0.,1.),3.);
  vec3 H=normalize(L-rd),HF=normalize(F-rd);
  vec3 col=vec3(0.);
  vec3 key=KEY*cn*(V==2?2.1:1.75),fill=vec3(1.,.60,.54)*.085,amb=V==1?vec3(.022,.026,.060):vec3(.050,.012,.016);if(V==1)fill=vec3(.55,.62,1.)*.10;
  float back=max(dot(n,B),0.),bk2=max(dot(n,C),0.);
  if(m<1.5||(m>6.5&&m<7.5)){                        // silk
#if V==2
    vec3 alb=vec3(.40,.012,.028);
#elif V==1
    vec3 alb=vec3(.90,.86,.86);
#else
    vec3 alb=vec3(.93,.60,.56);
#endif
    vec3 sc=skirtCoords(q);
    float wrap=clamp((nl+.45)/1.45,0.,1.);
    float gb=0.;
#if V==2
    // zari: a gold border, a second band and small motifs
    float hv=m<1.5?1.-(q.y-hem(sc.x))/1.09:0.;
    gb=smoothstep(.905,.915,hv)+smoothstep(.012,.004,abs(hv-.875))+smoothstep(.010,.003,abs(hv-.70));
    gb+=smoothstep(.0,.05,.22-length(vec2(fract(sc.x*4.4+.5*floor(hv*7.))-.5,(fract(hv*7.)-.5)*1.1)))*.8*step(hv,.86)*step(.12,hv);
    if(m>6.5)gb=smoothstep(.30,.36,sin(q.y*150.)*sin(atan(q.z,q.x+.17)*22.))+smoothstep(1.335,1.342,q.y);
    gb=clamp(gb,0.,1.);alb=mix(alb,vec3(.78,.40,.11),gb*.85);
#endif
    col=alb*(key*mix(.35,1.,sh)*wrap+fill*(fl*.75+wr*.35)*a+amb*a*1.6);
    {float thru=clamp(.55-.45*nl,0.,1.);col+=(V==2?vec3(.36,.012,.018)+vec3(.12,.07,.012)*gb:V==1?vec3(.78,.74,.84):vec3(1.,.46,.40))*cn*(.09+.46*thru*smoothstep(.15,1.,sc.y))*a*(.35+.65*a);col+=(V==2?vec3(1.,.42,.18):V==1?vec3(.95,.92,1.):vec3(1.,.62,.56))*.35*cn*pow(clamp(1.+dot(n,rd),0.,1.),1.8);}            // light coming through the cloth
    col+=vec3(1.,.86,.80)*pow(max(dot(n,H),0.),26.)*.35*sh*cn;
    col+=vec3(1.,.86,.82)*pow(max(dot(n,HF),0.),18.)*.10;
    col+=vec3(.8,.08,.10)*back*.20+vec3(1.,.5,.45)*bk2*.16;
    float g;
    if(m>6.5) g=glint(vec2(atan(q.z,q.x+.17)*16.,q.y*95.),.75,n,rd)*1.6;
    else g=glint(vec2(sc.x*22.,sc.y*70.),.16+.38*smoothstep(.45,.0,sc.y)+.16*smoothstep(.7,1.,sc.y),n,rd);
    col+=(V==2?vec3(1.,.70,.32):vec3(1.,.90,.80))*g*(.25+1.1*cn*sh);
  }else if(m<2.5){                         // skin
    vec3 alb=V==2?vec3(.74,.43,.27):vec3(.84,.54,.42);
    float wrap=clamp((nl+.3)/1.3,0.,1.);
    col=alb*(key*.55*sh*wrap+fill*(fl+wr*.4)*2.4*a+amb*a*1.5);
    col+=vec3(1.,.8,.7)*pow(max(dot(n,H),0.),20.)*.25*sh*cn+vec3(1.,.55,.45)*rim*.22*a*cn+vec3(.8,.12,.12)*back*.25;
  }else if(m>8.5){                         // gold
    col=vec3(1.,.62,.24)*(key*sh*max(nl,0.)*.8+vec3(.25))+vec3(1.,.8,.5)*pow(max(dot(n,H),0.),20.)*sh;
  }else if(m>7.5){                         // turban
    col=vec3(.62,.05,.06)*(key*sh*(.25+.75*max(nl,0.))+fill*4.+amb*4.)+vec3(1.,.5,.25)*rim*.35*cn;
#if V==2
  }else if(m<3.5){                         // ivory sherwani with gold work
    vec3 al=vec3(.80,.66,.48);float bt=smoothstep(.55,.8,sin(q.y*70.)*sin(atan(q.z,q.x-.185)*13.));
    if(q.y<.52)al=vec3(.74,.60,.44);
    al=mix(al,vec3(1.,.58,.20),.55*bt);
    float wrap=clamp((nl+.25)/1.25,0.,1.);
    col=al*(key*mix(.25,1.,sh)*wrap*.85+fill*(fl+wr*.6)*2.2*a+amb*a*3.)+vec3(1.,.70,.42)*(rim*.35*cn+pow(max(dot(n,H),0.),14.)*.18*sh*cn);
#endif
  }else if(m<3.5){                         // suit
    col=vec3(.010,.006,.008)*(key*sh*max(nl,0.)*1.3+fill*2.+amb*3.);
    col+=vec3(1.,.72,.64)*(pow(max(dot(n,H),0.),12.)*.06*sh*cn+rim*.26*cn*a)+vec3(.9,.08,.10)*(pow(back,2.)*.05+rim*back*.35)+vec3(1.,.6,.52)*pow(bk2,2.)*.07+vec3(1.,.75,.68)*pow(max(dot(n,HF),0.),8.)*.006;
  }else if(m<4.5){
    col=vec3(.92,.84,.80)*(key*sh*max(nl,0.)+fill*(fl+wr*.5)*a+amb*a);
  }else if(m<5.5){                         // hair
    col=vec3(.022,.009,.008)*(key*sh*max(nl,0.)*1.5+fill*2.2*wr+amb*3.);
    col+=vec3(1.,.66,.5)*(pow(max(dot(n,H),0.),16.)*.30*sh*cn+rim*.28*cn)+vec3(.8,.12,.12)*back*rim*.5;
  }else{
    col=vec3(.012)+vec3(1.,.8,.72)*(pow(max(dot(n,H),0.),40.)*.8*sh+rim*.10+pow(max(dot(n,HF),0.),40.)*.25);
  }
  return col;
}

float arch(vec2 p,float w,float h){  // pointed gothic arch: <0 inside
  float y=p.y-h;if(y<0.)return abs(p.x)-w;
  float R=w*1.55;return length(vec2(abs(p.x)+R-w,y))-R;
}
vec3 backdrop(vec3 rd,vec3 ro){
  float t=(-4.2-ro.z)/rd.z;vec3 p=ro+rd*t;
  float n=noise(p.xy*.9+vec2(.4*sin(TAU*T),.4*cos(TAU*T)))*.6+noise(p.xy*2.1-vec2(.3*cos(TAU*T),0.))*.4;
  float base=smoothstep(-.4,1.6,p.y);
#if V==1
  // a chapel's east window: three lancets, thin tracery, a cross of light
  vec3 c=vec3(.012,.016,.040)*(.5+n);
  float gl=0.,ln=0.;
  for(int i=-1;i<2;i++){vec2 q=p.xy-vec2(float(i)*1.02,0.);float hh=i==0?4.1:3.0,w=i==0?.44:.36;float d=arch(q,w,hh);
    gl+=smoothstep(.02,-.05,d)*(i==0?1.:.55);ln+=smoothstep(.030,.012,abs(d))+.6*smoothstep(.02,.008,abs(d-.09));
    float bars=smoothstep(.014,.004,abs(q.x))*(i==0?0.:1.)+smoothstep(.014,.004,abs(fract(q.y*1.4)-.5)/1.4);ln+=bars*step(d,0.)*.35;}
  float fall=smoothstep(.1,1.4,p.y);
  c+=vec3(.16,.21,.42)*gl*fall*(.30+.8*n)*.36;
  c+=vec3(.80,.74,.62)*ln*fall*.10;
  vec2 q=p.xy-vec2(0.,3.75);float cr=min(max(abs(q.x)-.022,abs(q.y)-.50),max(abs(q.x)-.24,abs(q.y-.16)-.022));
  c+=vec3(1.,.93,.80)*(smoothstep(.012,0.,cr)*.60+.10*exp(-max(cr,0.)*7.));
  return c;
#elif V==2
  // strings of marigold, out of focus, and small lamps between them
  vec3 c=vec3(.085,.010,.012)*(.12+.9*n*base*exp(-pow(length((p.xy-vec2(0.,1.6))*vec2(.36,.34)),2.)));
  for(int k=0;k<2;k++){
    float fr=k==0?1.55:2.35;float x=p.x*fr+.37*float(k);float id=floor(x);float hh=h21(vec2(id,3.+float(k)));
    float len=(k==0?1.75:2.7)+.8*hh;float cx=(id+.5-.37*float(k))/fr;len+=3.4*exp(-cx*cx*.62);
    float sway=.05*sin(TAU*T+id*1.3)*(6.-p.y)*.22;float fx=(fract(x)-.5)/fr+sway*.3;
    float fy=p.y*7.5+hh*5.;float by=fract(fy)-.5;float w=k==0?.074:.050;
    float bead=smoothstep(w*1.25,w*.35,length(vec2(fx,by/7.5*.62)));
    vec3 mg=mix(vec3(.85,.24,.02),vec3(1.,.50,.05),h21(vec2(id,floor(fy))));
    c+=mg*bead*step(len,p.y)*(k==0?.20:.07)*(.35+.65*smoothstep(1.8,5.,p.y));
    vec2 lq=vec2(fx,p.y-len+.10);float fk=.85+.15*sin(TAU*(6.+mod(id,4.))*T+id);
    c+=vec3(1.,.50,.15)*fk*(k==0?1.:.45)*(.8*exp(-dot(lq,lq)*700.)+.10*exp(-dot(lq,lq)*34.));
  }
  return c;
#else
  float g=exp(-pow(length((p.xy-vec2(.1,1.1))*vec2(.56,.50)),2.));
  return vec3(.085,.007,.012)*(.03+g*(.10+.95*n)*(.25+.75*base));
#endif
}

// scene without the beam
vec3 figure(vec3 ro,vec3 rd,bool full,out float tt){
  vec2 h=trace(ro,rd,full?190:90);
  vec3 col;tt=h.x;
  if(h.x>0.){vec3 p=ro+rd*h.x;vec3 n=nor(p,.0012);col=shade(p,rd,n,h.y,full);}else col=vec3(-1.);
  return col;
}
vec3 veilOver(vec3 col,vec3 ro,vec3 rd,float tmax){
  float t=traceT(ro,rd,0.,tmax);
  if(t>0.){
    vec3 p=ro+rd*t,n=norT(p,.0015),q=toLocal(p);vec3 sc=skirtCoords(q);
    vec3 L=normalize(LP-p);float cn=coneW(p),e=1.-abs(dot(n,rd));
    bool ve=veil(q)<skirt(q,.055,1.7);vec3 vu=veilUV(q);float al=ve?mix(.13,.72,pow(e,1.5)):mix(.10,.80,pow(e,1.7))*smoothstep(.05,.45,sc.y);
    vec3 tc=V==1?vec3(.95,.93,1.):V==2?vec3(.42,.012,.022):vec3(1.,.70,.65);
#if V==2
    float bz=ve?smoothstep(1.20,1.30,abs(vu.x)+.30*vu.y)+smoothstep(.52,.46,q.y):smoothstep(.9,1.,sc.y);bz=clamp(bz,0.,1.);tc=mix(tc,vec3(.80,.42,.12),bz);al=mix(ve?max(al,.42):al,.85,bz);
#endif
    vec3 c=tc*(KEY*cn*1.9*(.35+.65*abs(dot(n,L)))+vec3(.07,.03,.03));
    float g=ve?0.:glint(vec2(sc.x*26.,sc.y*60.),.22,n,rd);
    col=mix(col,c,al)+vec3(1.,.9,.82)*g*(.3+.9*cn);
  }
  return col;
}

vec3 floorCol(vec3 p,vec3 ro,vec3 rd,vec2 px){
  float r=length(p.xz);
  float cn=cone(p);float sh=shadow(p+vec3(0,.004,0),normalize(LP-p),9.,46);
  float contact=1.-.55*exp(-pow(r/.62,2.));
  vec3 base=V==1?vec3(.030,.034,.055):V==2?vec3(.075,.018,.012):vec3(.050,.010,.013);
  vec3 col=base*(KEY*cone(p)*2.4*sh*contact+vec3(.03,.006,.008));
#if V==2
  // a ring of diyas and a fine rangoli line
  float ang=atan(p.z,p.x),ND=22.;float k=(floor(ang/TAU*ND)+.5)/ND*TAU;vec3 dp=vec3(cos(k),0.,sin(k))*1.62;
  float dd=length((p-dp).xz);float fk=.82+.18*sin(TAU*(5.+mod(floor(k*9.),4.))*T+k*7.);
  col+=vec3(1.,.42,.10)*fk*(.34*exp(-dd*7.)+.05*exp(-dd*2.));
  col+=vec3(1.,.55,.22)*(smoothstep(.006,0.,abs(r-1.40))+smoothstep(.006,0.,abs(r-1.33+.035*cos(ang*44.)))*.9)*.42;
#else
  float w=.0055;float ring=smoothstep(w,0.,abs(r-1.62));float halo=exp(-abs(r-1.62)*16.);
  col+=(V==1?vec3(1.,.90,.74):vec3(1.,.60,.52))*(ring*1.7+halo*.12);
#endif
  // polished: the couple mirrored, softened with distance
  vec2 j=(h22(px+S*13.7)-.5)*.022;
  vec3 rr=reflect(rd,normalize(vec3(j.x,1.,j.y)));float tt;
  vec3 rc=figure(p+vec3(0,.002,0),rr,false,tt);
  if(rc.x<0.)rc=backdrop(rr,p);else rc*=exp(-.55*(p.y+rr.y*tt));
  float fr=.16+.80*pow(1.-max(-rd.y,0.),4.);
  col+=rc*fr*.62;
  col*=smoothstep(5.4,2.2,r)*.85+.15;
  return col;
}

void main(){
  vec2 px=gl_FragCoord.xy;
  vec2 uv=(px+J-.5*R)/R.y;
  vec3 ro=vec3(0.,1.20,7.4),ta=vec3(0.,1.72,0.);
  vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
  vec3 rd=normalize(f+(uv.x*r+uv.y*u)*.76);
  float tt;vec3 col=figure(ro,rd,true,tt);float tmax=tt>0.?tt:50.;
  float tf=rd.y<0.?-ro.y/rd.y:1e3;float tw=(-4.2-ro.z)/rd.z;
  if(tt<0.){
    if(tf<tw){col=floorCol(ro+rd*tf,ro,rd,px);tmax=tf;}
    else col=backdrop(rd,ro);
  }
#if V==2
  {const float ND=22.;for(float i=0.;i<ND;i++){float k=(i+.5)/ND*TAU;vec3 dp=vec3(cos(k)*1.62,.055,sin(k)*1.62);
    vec3 v=dp-ro;float z=dot(v,f);if(z>tmax+.05)continue;vec2 sp=vec2(dot(v,r),dot(v,u))/z/.76;vec2 e=(uv-sp)*z*.76;
    float fk=.85+.15*sin(TAU*(5.+mod(floor(k*9.),4.))*T+k*7.);
    float bowl=ell(vec3(e+vec2(0.,.045),0.),vec3(.052,.022,.05));col=mix(col,vec3(.16,.050,.018),smoothstep(.004,-.004,bowl));
    vec2 fe=e*vec2(1.+max(e.y,0.)*14.,1.);float fl=exp(-dot(fe*vec2(48.,25.),fe*vec2(48.,25.)));
    col+=vec3(1.,.62,.24)*fk*(fl*1.7+.11*exp(-dot(e,e)*70.));}}
#endif
  col=veilOver(col,ro,rd,tmax);
  // the beam: haze lit inside the cone
  float acc=0.;const int N=36;float t0=3.6,t1=min(tmax,11.5);float dt=(t1-t0)/float(N);float jt=h21(px+S*7.1);
  if(dt>0.)for(int i=0;i<N;i++){
    vec3 p=ro+rd*(t0+(float(i)+jt)*dt);float c=cone(p);if(c<=0.)continue;
    vec3 a=normalize(LT-LP),l=p-LP;float along=dot(l,a);
    float ang=acos(clamp(along/length(l),-1.,1.));
    float streak=.62+.55*smoothstep(.05,.128,ang)+.22*sin(ang*120.+1.5*sin(TAU*T))*sin(l.x*3.+TAU*T);
    float smoke=.75+.5*noise(p.xy*1.3+vec2(sin(TAU*T),cos(TAU*T))*.35);
    acc+=c*streak*smoke*dt/(1.+.045*along*along);
  }
  col+=(V==1?vec3(.66,.74,1.):V==2?vec3(1.,.60,.30):vec3(1.,.50,.43))*acc*(V==1?.10:.115)*(tt>0.?.55:1.);
  // glow around the pool of light
  col+=(V==1?vec3(.10,.14,.4):vec3(.5,.07,.06))*.03*exp(-dot(uv-vec2(0.,-.16),uv-vec2(0.,-.16))*9.);
  // dust in the beam
  for(int k=0;k<2;k++){
    float sc=22.+float(k)*15.;vec2 g=uv*sc;float cyc=1.+float(k);
    vec2 id=floor(g);vec2 h=h22(id+float(k)*31.);
    vec2 c=.5+.32*vec2(sin(TAU*(cyc*T+h.x)),cos(TAU*(cyc*T+h.y)));
    float d=length(fract(g)-c);float on=step(.90,h21(id+float(k)*9.7));
    float tw=.35+.65*pow(.5+.5*sin(TAU*(cyc*2.*T+h.x*3.)),2.);
    vec3 wp=ro+rd*7.;float lit=.05+.8*cone(vec3(wp.xy,0.));
    col+=vec3(1.,.80,.70)*on*tw*lit*smoothstep(.07+.04*h.y,.0,d)*.6;
  }
  col=max(col,0.);
  // filmic curve, gentle vignette
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  col=pow(col,vec3(1./2.05));col=mix(col,col*col*(3.-2.*col),.55);
  vec2 vq=gl_FragCoord.xy/R;col*=.55+.45*pow(16.*vq.x*vq.y*(1.-vq.x)*(1.-vq.y),.16);
  o=vec4(col,1.);
}
