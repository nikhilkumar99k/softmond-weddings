#version 300 es
precision highp float;
#ifndef V
#define V 3
#endif
// 3 Shiv-Parvati on Kailash · 4 Radha-Krishna by the Yamuna · 5 the mandir · 6 Siya-Ram at sunrise
uniform vec2 R; uniform float T; uniform vec2 J; uniform float S; out vec4 o;
const float TAU=6.2831853;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){return vec2(h21(p),h21(p+17.3));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float sph(vec3 p,float r){return length(p)-r;}
float tor(vec3 p,float R0,float r){return length(vec2(length(p.xz)-R0,p.y))-r;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float sw(float k,float ph){return sin(TAU*(k*T+ph));}

// materials
const float SKA=1.,SKB=2.,CLA=3.,CLB=4.,GOLD=5.,HAIR=6.,STONE=7.,MOON=8.,FEATH=9.,SNAKE=10.,FLOW=11.,CLC=12.,WOOD=13.,LEAF=14.;

// ---- a head that looks towards us (face = +z)
float headD(vec3 h){
  float d=ell(h-vec3(0,.012,-.006),vec3(.077,.103,.088));
  d=smin(d,ell(h-vec3(0,-.050,.020),vec3(.053,.060,.055)),.045);
  d=smax(d,-sph(vec3(abs(h.x)-.032,h.y-.010,h.z-.112),.030),.022);
  d=smin(d,cap(h,vec3(0,.016,.083),vec3(0,-.020,.099),.006,.011),.016);
  d=smin(d,ell(h-vec3(0,-.054,.074),vec3(.021,.009,.012)),.010);
  d=smin(d,ell(vec3(abs(h.x)-.078,h.y+.006,h.z+.004),vec3(.010,.034,.018)),.008);
  return d;
}
// tall crown
float mukut(vec3 h,float t){
  vec3 q=h-vec3(0,.070,-.008);q.yz=rot(.10)*q.yz;
  float y=clamp(q.y/t,0.,1.);
  float r=mix(.094,.026,pow(y,1.25))+.007*sin(y*20.)*(1.-y);
  float d=max(length(q.xz)-r,max(-q.y-.012,q.y-t));
  float a=atan(q.x,q.z);
  d=min(d,max(length(q.xz)-(.099+.010*pow(abs(cos(a*3.)),4.)),abs(q.y-.012-.030*pow(abs(cos(a*3.)),3.))-.022));
  d=min(d,sph(q-vec3(0,t+.010,0),.020));
  return d*.72;
}
float earring(vec3 h){vec3 q=vec3(abs(h.x)-.086,h.y+.060,h.z-.004);return min(sph(q,.014),ell(q-vec3(0,-.024,0),vec3(.010,.016,.010)));}
// necklaces follow the chest
float necklace(vec3 p,vec3 c,float w,float dr,float r){vec3 q=p-c;q.yz=rot(dr)*q.yz;return length(vec2(length(q.xz*vec2(1.,1.25))-w,q.y))-r;}
// pleated cloth from the waist
float drape(vec3 p,vec2 c,float y0,float y1,float r0,float r1,float n,float am,float ph){
  float v=clamp((y0-p.y)/(y0-y1),0.,1.);vec2 q=(p.xz-c)*vec2(1.,1.18);float a=atan(q.y,q.x);
  float r=mix(r0,r1,pow(v,.85))+am*v*sin(a*n+ph+1.2*v)+am*.4*v*sin(a*n*2.3-ph);
  return smax(length(q)-r,max(p.y-y0,y1-p.y),.02)*.75;
}
float lotusF(vec3 p,float s){ // an open lotus: two rings of petals
  p/=s;float d=1e3;for(int k=0;k<2;k++){float n=k==0?8.:6.;float a=atan(p.z,p.x)+(k==0?0.:.4);float i=floor(a/TAU*n+.5)*TAU/n;vec3 q=p;q.xz=rot(i-(k==0?0.:.4))*q.xz;
    q-=vec3(k==0?.55:.30,k==0?.28:.42,0);q.xy=rot(k==0?.75:.35)*q.xy;d=min(d,ell(q,vec3(.13,.46,.24)));}
  return d*s*.7;
}

// ---------------------------------------------------------------- scenes
vec3 HA,HB; mat3 MA,MB;     // head frames, shared with the painter
mat3 look(float yaw,float pitch,float roll){float a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll);
  return mat3(a,0,-b,0,1,0,b,0,a)*mat3(1,0,0,0,c,d,0,-d,c)*mat3(e,f,0,-f,e,0,0,0,1);}
vec3 inH(vec3 p,vec3 c,mat3 m){return (p-c)*m;}
float SC=1.;

#if V==3
const float FS=1.32; const vec3 FO=vec3(0,.36,0);
void frames(){HA=vec3(-.27,.905+.004*sw(2.,0.),.02);MA=look(.10,.06,-.03);HB=vec3(.31,.800+.004*sw(2.,.3),.06);MB=look(-.24,.08,.09);}
vec2 fig(vec3 w){
  vec3 p=(w-FO)/FS;vec2 r=vec2(1e3,0.);
  // the ledge of rock and a tiger skin's worth of soft fold
  float br=.006*sw(2.,0.);
  // ---- Shiva, seated
  vec3 q=p-vec3(-.27,0,0);
  float sk=ell(q-vec3(0,.50+br,0),vec3(.150,.200,.098));sk=smin(sk,ell(q-vec3(0,.27,0),vec3(.120,.16,.095)),.09);
  sk=smin(sk,cap(q,vec3(-.135,.625,0),vec3(.135,.625,0),.056,.056),.07);
  sk=smin(sk,cap(q,vec3(0,.66,0),vec3(0,.83,.005),.050,.044),.05);
  // right hand raised in blessing, left on the knee
  float ar=smin(cap(q,vec3(-.182,.615,0),vec3(-.285,.40,.09),.047,.038),cap(q,vec3(-.285,.40,.09),vec3(-.225,.575,.215),.036,.026),.02);
  ar=smin(ar,ell(q-vec3(-.222,.632,.222),vec3(.030,.048,.013)),.02);
  float al=smin(cap(q,vec3(.182,.615,0),vec3(.255,.40,.05),.047,.038),cap(q,vec3(.255,.40,.05),vec3(.270,.215,.215),.036,.026),.02);
  al=smin(al,ell(q-vec3(.268,.195,.245),vec3(.030,.018,.045)),.02);
  sk=smin(sk,min(ar,al),.035);
  // crossed legs
  float lg=min(cap(q,vec3(-.09,.12,.0),vec3(-.375,.095,.17),.090,.068),cap(q,vec3(.09,.12,.0),vec3(.375,.095,.17),.090,.068));
  float cloth=smin(lg,ell(q-vec3(0,.13,.0),vec3(.17,.12,.13)),.06);
  float sh=min(cap(q,vec3(-.36,.085,.18),vec3(.10,.070,.275),.058,.040),cap(q,vec3(.36,.085,.18),vec3(-.12,.115,.265),.058,.040));
  sk=min(sk,sh);sk=min(sk,min(ell(q-vec3(.165,.070,.285),vec3(.070,.028,.036)),ell(q-vec3(-.185,.128,.270),vec3(.070,.028,.036))));
  r=U(r,vec2(cloth+.004*sin(q.x*42.+q.y*30.),CLA));
  vec3 h=inH(p,HA,MA);sk=smin(sk,headD(h),.02);r=U(r,vec2(sk,SKA));
  // jata: matted locks gathered on top, some falling on the shoulders
  float hr=ell(h-vec3(0,.030,-.024),vec3(.092,.098,.090));hr=smax(hr,dot(h-vec3(0,.058,.040),normalize(vec3(0,-.62,1.))),.015);
  vec3 jb=h-vec3(0,.150,-.030);hr=smin(hr,ell(jb,vec3(.062,.062,.058)),.03);hr=smin(hr,ell(jb-vec3(0,.058,0),vec3(.036,.046,.034)),.02);
  hr+=.0040*sin(atan(h.x,h.z)*16.+h.y*70.);
  float lk=min(cap(h,vec3(-.080,-.01,-.035),vec3(-.150,-.24,-.02),.028,.012),cap(h,vec3(.080,-.01,-.035),vec3(.150,-.24,-.02),.028,.012));
  lk=smin(lk,ell(h-vec3(0,-.10,-.080),vec3(.120,.16,.040)),.04);hr=smin(hr,lk+.0035*sin(h.y*90.+h.x*60.),.03);
  r=U(r,vec2(hr*.85,HAIR));
  // crescent moon in his hair
  vec3 m=h-vec3(.062,.158,.028);m.xy=rot(.55)*m.xy;float cr=max(length(m.xy)-.050,-(length(m.xy-vec2(0,.024))-.046));cr=max(cr,abs(m.z)-.006);r=U(r,vec2(cr*.8,MOON));
  // Vasuki round his neck, hood raised at the shoulder; rudraksha
  vec3 s=q-vec3(0,.685,.012);s.yz=rot(-.35)*s.yz;float a=atan(s.x,s.z);float sn=length(vec2(length(s.xz)-.090,s.y+.010*sin(a*2.)))-.0165;
  sn=smin(sn,cap(q,vec3(.085,.68,.04),vec3(.135,.755,.075),.015,.012),.02);sn=smin(sn,ell(q-vec3(.142,.785,.088),vec3(.026,.032,.012)),.015);
  r=U(r,vec2(sn,SNAKE));
  float mk=necklace(q,vec3(0,.600,.045),.108,.95,.0085+.004*sin(atan(q.x,q.z-.045)*44.));r=U(r,vec2(mk*.8,WOOD));
  r=U(r,vec2(min(length(vec2(length(q.xz-vec2(-.262,.07))-.050,q.y-.455))-.008,length(vec2(length(q.xz-vec2(.240,.04))-.050,q.y-.455))-.008),WOOD));
  // trishul with the damru
  vec3 t=p-vec3(-.665,0,-.02);float ts=cap(t,vec3(0,-.10,0),vec3(0,1.17,0),.011,.010);
  float pr=cap(t,vec3(0,1.15,0),vec3(0,1.385,0),.012,.002);vec3 tt=vec3(abs(t.x),t.y-1.225,t.z);
  float arc=max(abs(length(tt.xy-vec2(0,.02))-.088)-.009,max(tt.y-.02,abs(tt.z)-.009));pr=min(pr,arc);pr=min(pr,cap(tt,vec3(.088,.018,0),vec3(.070,.125,0),.010,.002));
  pr=min(pr,ell(t-vec3(0,1.145,0),vec3(.026,.018,.026)));r=U(r,vec2(min(ts,pr)*.85,GOLD));
  vec3 dm=t-vec3(.030,.96,.022);dm.xy=rot(1.25+.10*sw(1.,0.))*dm.xy;float dy=abs(dm.y);float dd=max(length(dm.xz)-mix(.014,.044,smoothstep(0.,.055,dy)),dy-.055);r=U(r,vec2(dd*.7,WOOD));
  // ---- Parvati beside him
  vec3 g=p-vec3(.31,0,.04);
  float cl=smin(min(cap(g,vec3(-.06,.12,0),vec3(-.270,.090,.19),.088,.066),cap(g,vec3(.06,.12,0),vec3(.285,.090,.17),.088,.066)),ell(g-vec3(0,.12,.05),vec3(.20,.105,.17)),.08);
  cl=smin(cl,cap(g,vec3(-.24,.075,.20),vec3(.20,.065,.255),.060,.050),.05);
  cl+=.006*sin(g.x*34.-g.y*22.+g.z*20.);
  float bl=ell(g-vec3(0,.455+br,0),vec3(.112,.115,.082));bl=smin(bl,min(sph(g-vec3(-.050,.470,.055),.050),sph(g-vec3(.050,.470,.055),.050)),.04);
  r=U(r,vec2(min(cl,smax(bl,.375-g.y,.01)),CLB));
  float s2=smin(ell(g-vec3(0,.29,0),vec3(.088,.15,.072)),ell(g-vec3(0,.560,0),vec3(.130,.052,.056)),.06);s2=smin(s2,bl+.006,.03);
  s2=smin(s2,cap(g,vec3(0,.58,0),vec3(0,.73,.01),.038,.033),.04);
  float a1=smin(cap(g,vec3(.140,.545,0),vec3(.215,.355,.07),.034,.027),cap(g,vec3(.215,.355,.07),vec3(.150,.500,.205),.026,.019),.02);a1=smin(a1,ell(g-vec3(.147,.545,.212),vec3(.022,.036,.010)),.015);
  float a2=smin(cap(g,vec3(-.140,.545,0),vec3(-.205,.355,.08),.034,.027),cap(g,vec3(-.205,.355,.08),vec3(-.105,.215,.205),.026,.019),.02);a2=smin(a2,ell(g-vec3(-.085,.200,.225),vec3(.036,.014,.028)),.015);
  s2=smin(s2,min(a1,a2),.03);vec3 k=inH(p,HB,MB);s2=smin(s2,headD(k/.94)*.94,.02);r=U(r,vec2(s2,SKB));
  float h2=ell(k-vec3(0,.026,-.020),vec3(.084,.094,.084));h2=smax(h2,dot(k-vec3(0,.052,.040),normalize(vec3(0,-.55,1.))),.012);h2=smin(h2,ell(k-vec3(0,-.11,-.075),vec3(.085,.19,.034)),.04);r=U(r,vec2(h2,HAIR));
  r=U(r,vec2(min(mukut(k/.94,.165)*.94,earring(k/.94)*.94),GOLD));
  r=U(r,vec2(min(necklace(g,vec3(0,.560,.030),.078,.80,.008),necklace(g,vec3(0,.530,.040),.100,1.02,.006)),GOLD));
  r=U(r,vec2(min(length(vec2(length(g.xz-vec2(.163,.18))-.027,g.y-.470))-.006,length(vec2(length(g.xz-vec2(.181,.036))-.038,g.y-.450))-.006),GOLD));
  // her veil falls behind
  float ve=max(abs(ell(k-vec3(0,-.02,-.045),vec3(.125,.165,.105)))-.004,k.z-.0);ve=smin(ve,max(max(abs(length((g.xz-vec2(0,-.05))*vec2(1.,1.4))-(.135+.12*clamp((.62-g.y)/.5,0.,1.)+.008*sin(atan(g.x,g.z)*14.)))-.005,g.z+.005),max(g.y-.66,.08-g.y)),.03);
  r=U(r,vec2(ve*.6,CLC));
  // garland of white flowers
  r=U(r,vec2(necklace(q,vec3(0,.545,.060),.150,1.12,.014+.005*sin(atan(q.x,q.z-.06)*38.))*.7,FLOW));
  r.x*=FS;
  // the rock
  vec3 z=w-vec3(0,.10,-.02);float rk=ell(z,vec3(1.32,.355,.78));rk=smax(rk,z.y-.285,.06);
  rk+=.055*(fbm(z.xz*3.1+z.y*2.)-.5)+.05*(fbm(vec2(z.x*4.,z.y*5.)+3.)-.5);r=U(r,vec2(rk*.6,STONE));
  return r;
}
#elif V==4
const float FS=1.0; const vec3 FO=vec3(0,.0,0);
void frames(){float s=.010*sw(1.,0.);HA=vec3(-.255+s,1.655,.045);MA=look(-.30,.05,.17);HB=vec3(.150+s*.6,1.545,.05);MB=look(-.42,.06,.20);}
vec2 fig(vec3 w){
  vec3 p=w;vec2 r=vec2(1e3,0.);float s=.010*sw(1.,0.);
  // ---- Krishna in his threefold bend, the flute at his lips
  vec3 q=p-vec3(-.22,0,0);q.x-=s*smoothstep(.2,1.6,p.y);
  vec3 hip=vec3(.045,.95,0),chs=vec3(-.012,1.33,0);
  float sk=ell(q-chs,vec3(.140,.180,.092));sk=smin(sk,cap(q,hip+vec3(0,.06,0),chs-vec3(0,.10,0),.105,.100),.08);
  sk=smin(sk,cap(q,vec3(-.135,1.445,0),vec3(.115,1.425,0),.050,.050),.06);sk=smin(sk,cap(q,vec3(-.015,1.46,0),vec3(-.030,1.585,.02),.043,.038),.05);
  float ar=smin(cap(q,vec3(-.172,1.435,0),vec3(-.375,1.345,.085),.042,.034),cap(q,vec3(-.375,1.345,.085),vec3(-.305,1.555,.165),.033,.023),.02);
  float al=smin(cap(q,vec3(.152,1.418,0),vec3(.115,1.255,.185),.042,.034),cap(q,vec3(.115,1.255,.185),vec3(-.135,1.545,.185),.033,.023),.02);
  ar=smin(ar,ell(q-vec3(-.300,1.590,.170),vec3(.026,.030,.020)),.015);al=smin(al,ell(q-vec3(-.150,1.585,.180),vec3(.028,.028,.020)),.015);
  sk=smin(sk,min(ar,al),.03);
  float ft=min(ell(q-vec3(.075,.040,.05),vec3(.042,.034,.095)),ell(q-vec3(.165,.055,.11),vec3(.040,.055,.060)));sk=min(sk,ft);
  vec3 h=inH(p,HA,MA);sk=smin(sk,headD(h),.02);r=U(r,vec2(sk,SKA));
  // pitambar: the yellow dhoti
  float lg=smin(cap(q,hip+vec3(.055,.0,0),vec3(.090,.50,.03),.110,.090),cap(q,vec3(.090,.50,.03),vec3(.075,.10,.02),.088,.070),.04);
  float lx=smin(cap(q,hip+vec3(-.055,.0,0),vec3(-.050,.52,.11),.110,.088),cap(q,vec3(-.050,.52,.11),vec3(.160,.13,.10),.086,.064),.04);
  float dh=smin(smin(lg,lx,.07),ell(q-hip,vec3(.150,.10,.115)),.05);dh+=.0065*sin(q.y*46.+q.x*34.+2.*sin(q.x*14.));dh=max(dh,q.y-1.035);
  float pl=drape(q,vec2(.015,.105),1.0,.24,.030,.085,7.,.012,TAU*T);dh=smin(dh,pl,.03);r=U(r,vec2(dh*.8,CLA));
  float sash=length(vec2(length((q.xz-hip.xz)*vec2(1.,1.25))-.142,q.y-1.005))-.022;sash=smin(sash,cap(q,vec3(.13,1.0,.07),vec3(.185+.02*sw(1.,.2),.60,.10+.02*sw(2.,0.)),.024,.034),.03);r=U(r,vec2(sash,CLC));
  // crown, peacock feather, curls
  float hr=ell(h-vec3(0,.026,-.022),vec3(.090,.096,.090));hr=smax(hr,dot(h-vec3(0,.056,.040),normalize(vec3(0,-.6,1.))),.012);
  hr=smin(hr,min(cap(h,vec3(-.078,-.01,-.03),vec3(-.120,-.17,-.02),.032,.020),cap(h,vec3(.078,-.01,-.03),vec3(.120,-.17,-.02),.032,.020)),.03);hr+=.004*sin(h.y*110.+h.x*50.);r=U(r,vec2(hr*.85,HAIR));
  r=U(r,vec2(min(mukut(h,.115),earring(h)),GOLD));
  vec3 f=h-vec3(-.012,.265,-.012);f.xy=rot(-.22+.05*sw(1.,.1))*f.xy;float fe=ell(f,vec3(.052,.112,.010));fe=min(fe,cap(f,vec3(0,-.15,0),vec3(0,0,0),.004,.004));r=U(r,vec2(fe*.8,FEATH));
  r=U(r,vec2(cap(q,vec3(-.470,1.585,.215),vec3(.030,1.598,.170),.0125,.0125),GOLD));
  r=U(r,vec2(min(necklace(q,vec3(-.015,1.43,.03),.088,.80,.009),min(length(vec2(length(q.xz-vec2(-.265,.043))-.045,q.y-1.395))-.008,length(vec2(length(q.xz-vec2(.135,.08))-.043,q.y-1.345))-.008)),GOLD));
  r=U(r,vec2(necklace(q,vec3(-.005,1.265,.070),.150,1.22,.017+.006*sin(atan(q.x,q.z-.07)*34.))*.7,FLOW));
  // ---- Radha leaning towards him
  vec3 g=p-vec3(.215,0,.02);g.x-=s*.6*smoothstep(.2,1.5,p.y);g.x+=.10*smoothstep(.95,1.6,g.y);
  float skt=drape(g,vec2(.015+.02*sw(1.,.15),0),1.0,.035,.105,.345,15.,.020,TAU*T+.5);r=U(r,vec2(skt,CLB));
  float bl=ell(g-vec3(0,1.265,0),vec3(.112,.110,.082));bl=smin(bl,min(sph(g-vec3(-.050,1.285,.055),.050),sph(g-vec3(.050,1.285,.055),.050)),.04);r=U(r,vec2(smax(bl,1.185-g.y,.01),CLB));
  float s2=smin(cap(g,vec3(0,.98,0),vec3(0,1.17,0),.094,.084),ell(g-vec3(0,1.372,0),vec3(.130,.052,.056)),.06);s2=smin(s2,bl+.006,.03);s2=smin(s2,cap(g,vec3(0,1.39,0),vec3(-.005,1.50,.015),.038,.033),.04);
  float a1=smin(cap(g,vec3(.140,1.358,0),vec3(.225,1.165,.075),.034,.027),cap(g,vec3(.225,1.165,.075),vec3(.085,1.235,.190),.026,.019),.02);a1=smin(a1,ell(g-vec3(.060,1.250,.200),vec3(.028,.018,.018)),.015);
  float a2=smin(cap(g,vec3(-.140,1.358,0),vec3(-.215,1.215,.10),.034,.027),cap(g,vec3(-.215,1.215,.10),vec3(-.290,1.375,.135),.026,.019),.02);a2=smin(a2,ell(g-vec3(-.305,1.395,.125),vec3(.030,.020,.018)),.015);
  s2=smin(s2,min(a1,a2),.03);vec3 k=inH(p,HB,MB);s2=smin(s2,headD(k/.93)*.93,.02);r=U(r,vec2(s2,SKB));
  float h2=ell(k-vec3(0,.026,-.020),vec3(.084,.094,.084));h2=smax(h2,dot(k-vec3(0,.052,.040),normalize(vec3(0,-.55,1.))),.012);r=U(r,vec2(h2,HAIR));
  float tk=max(abs(ell(k-vec3(0,.030,-.014),vec3(.090,.100,.090)))-.004,abs(k.x)-.006);tk=min(tk,sph(k-vec3(0,.060,.082),.014));tk=min(tk,length(vec2(length(k.xz)-.087,k.y-.066+.2*k.z*0.))-.006);r=U(r,vec2(min(tk,earring(k/.93)*.93),GOLD));
  r=U(r,vec2(min(necklace(g,vec3(0,1.372,.030),.078,.80,.008),necklace(g,vec3(0,1.340,.040),.102,1.02,.006)),GOLD));
  r=U(r,vec2(min(length(vec2(length(g.xz-vec2(.105,.175))-.027,g.y-1.226))-.0,length(vec2(length(g.xz-vec2(.015,0))-.108,g.y-1.0))-.012),GOLD));
  float ve=max(abs(ell(k-vec3(0,-.005,-.040),vec3(.118,.150,.108)))-.004,k.z-.005);
  float vv=clamp((1.46-g.y)/1.0,0.,1.);ve=smin(ve,max(max(abs(length((g.xz-vec2(.01,-.05))*vec2(1.,1.3))-(.125+.20*vv+.012*sin(atan(g.x,g.z)*13.+TAU*T)))-.005,g.z-.01+.10*vv),max(g.y-1.50,.42-g.y)),.03);r=U(r,vec2(ve*.6,CLC));
  return r;
}
#elif V==6
const float FS=1.0; const vec3 FO=vec3(0,.0,0);
void frames(){HA=vec3(-.27,1.685+.003*sw(2.,0.),.02);MA=look(.10,.05,-.02);HB=vec3(.29,1.525+.003*sw(2.,.3),.045);MB=look(-.18,.12,.05);}
vec2 fig(vec3 w){
  vec3 p=w;vec2 r=vec2(1e3,0.);float br=.004*sw(2.,0.);
  // ---- Ram, the Kodanda in his left hand
  vec3 q=p-vec3(-.27,0,0);
  float sk=ell(q-vec3(0,1.335+br,0),vec3(.155,.195,.100));sk=smin(sk,ell(q-vec3(0,1.09,0),vec3(.120,.17,.092)),.08);
  sk=smin(sk,cap(q,vec3(-.145,1.462,0),vec3(.145,1.462,0),.056,.056),.07);sk=smin(sk,cap(q,vec3(0,1.49,0),vec3(0,1.62,.01),.048,.043),.05);
  float ar=smin(cap(q,vec3(-.190,1.45,0),vec3(-.315,1.235,.02),.047,.038),cap(q,vec3(-.315,1.235,.02),vec3(-.385,1.375,.185),.036,.026),.02);ar=smin(ar,ell(q-vec3(-.392,1.395,.198),vec3(.026,.032,.026)),.02);
  float al=smin(cap(q,vec3(.190,1.45,0),vec3(.255,1.225,.045),.047,.038),cap(q,vec3(.255,1.225,.045),vec3(.140,1.325,.205),.036,.026),.02);al=smin(al,ell(q-vec3(.128,1.375,.215),vec3(.026,.046,.012)),.02);
  sk=smin(sk,min(ar,al),.035);sk=min(sk,ell(vec3(abs(q.x)-.085,q.y-.040,q.z-.06),vec3(.044,.034,.100)));
  vec3 h=inH(p,HA,MA);sk=smin(sk,headD(h),.02);r=U(r,vec2(sk,SKA));
  float ax=abs(q.x);vec3 qa=vec3(ax,q.yz);
  float dh=smin(cap(qa,vec3(.060,.95,0),vec3(.080,.52,.02),.115,.098),cap(qa,vec3(.080,.52,.02),vec3(.085,.10,.01),.098,.078),.04);dh=smin(dh,ell(q-vec3(0,.96,0),vec3(.155,.10,.115)),.05);
  dh+=.007*sin(q.y*44.-ax*42.);dh=max(dh,q.y-1.04);dh=smin(dh,drape(q,vec2(0,.115),1.0,.17,.030,.090,7.,.013,.4),.03);r=U(r,vec2(dh*.8,CLA));
  r=U(r,vec2(length(vec2(length(q.xz*vec2(1.,1.25))-.146,q.y-1.012))-.020,GOLD));
  // the stole over both shoulders
  float st=max(abs(ax-.150-.02*(1.45-q.y))-.030,max(abs(q.z-.075+.05*smoothstep(1.2,1.5,q.y))-.008,max(q.y-1.49,.62+.03*sin(q.x*20.)-q.y)));r=U(r,vec2(st*.8,CLC));
  float hr=ell(h-vec3(0,.026,-.022),vec3(.090,.096,.090));hr=smax(hr,dot(h-vec3(0,.056,.040),normalize(vec3(0,-.6,1.))),.012);hr=smin(hr,min(cap(h,vec3(-.078,-.01,-.03),vec3(-.125,-.20,-.02),.030,.018),cap(h,vec3(.078,-.01,-.03),vec3(.125,-.20,-.02),.030,.018)),.03);hr+=.003*sin(h.y*100.+h.x*50.);r=U(r,vec2(hr*.85,HAIR));
  r=U(r,vec2(min(mukut(h,.225),earring(h)),GOLD));
  r=U(r,vec2(min(min(necklace(q,vec3(0,1.450,.030),.092,.80,.010),necklace(q,vec3(0,1.400,.045),.120,1.05,.007)),min(length(vec2(length(q.xz-vec2(-.253,.01))-.052,q.y-1.34))-.009,length(vec2(length(q.xz-vec2(.222,.02))-.052,q.y-1.34))-.009)),GOLD));
  r=U(r,vec2(necklace(q,vec3(0,1.285,.070),.165,1.25,.019+.006*sin(atan(q.x,q.z-.07)*36.))*.7,FLOW));
  // the bow: taller than his shoulder, string drawn straight
  vec3 b=p-vec3(-.665,.98,.20);float by=b.y/.92;float bx=-.165*(1.-by*by)+.045*pow(abs(by),6.)*0.+.165;
  float bw=length(vec2(b.x+.165*(1.-by*by)*1.-.165*0.,b.z))*.80-(.017-.009*abs(by));bw=max(bw,abs(b.y)-.92);bw=min(bw,length(vec2(b.x+.150-.0,b.z))*.8-.0+.0+1e3);
  r=U(r,vec2(bw*.8,GOLD));r=U(r,vec2(max(length(b.xz)-.0030,abs(b.y)-.92),MOON));
  // quiver at his shoulder
  vec3 v=q-vec3(.175,1.52,-.115);v.xy=rot(.42)*v.xy;r=U(r,vec2(cyl(v,.044,.20),WOOD));for(int i=0;i<3;i++){vec3 e=v-vec3(-.02+.02*float(i),.27,.012*float(i));r=U(r,vec2(min(cap(e,vec3(0,-.1,0),vec3(0,.04,0),.004,.004),ell(e-vec3(0,.03,0),vec3(.014,.040,.004))),FLOW));}
  // ---- Sita, a lotus in her hand
  vec3 g=p-vec3(.29,0,.02);
  float skt=drape(g,vec2(0,0),1.0,.035,.108,.300,13.,.017,.7);r=U(r,vec2(skt,CLB));
  float bl=ell(g-vec3(0,1.250+br,0),vec3(.112,.110,.082));bl=smin(bl,min(sph(g-vec3(-.050,1.270,.055),.050),sph(g-vec3(.050,1.270,.055),.050)),.04);r=U(r,vec2(smax(bl,1.170-g.y,.01),CLB));
  // pallu across the chest
  vec3 pq=g-vec3(0,1.18,.0);pq.xy=rot(-.72)*pq.xy;float pa=max(abs(ell(g-vec3(0,1.19,0),vec3(.132,.25,.106)))-.006,abs(pq.x)-.062);r=U(r,vec2(pa*.8,CLC));
  float s2=smin(cap(g,vec3(0,.98,0),vec3(0,1.155,0),.094,.084),ell(g-vec3(0,1.357,0),vec3(.130,.052,.056)),.06);s2=smin(s2,bl+.006,.03);s2=smin(s2,cap(g,vec3(0,1.375,0),vec3(0,1.48,.015),.038,.033),.04);
  float a1=smin(cap(g,vec3(.140,1.343,0),vec3(.225,1.150,.06),.034,.027),cap(g,vec3(.225,1.150,.06),vec3(.170,1.300,.205),.026,.019),.02);a1=smin(a1,ell(g-vec3(.165,1.330,.215),vec3(.022,.028,.020)),.015);
  float a2=smin(cap(g,vec3(-.140,1.343,0),vec3(-.205,1.130,.06),.034,.027),cap(g,vec3(-.205,1.130,.06),vec3(-.215,.945,.140),.026,.019),.02);a2=smin(a2,ell(g-vec3(-.217,.905,.155),vec3(.017,.036,.022)),.015);
  s2=smin(s2,min(a1,a2),.03);vec3 k=inH(p,HB,MB);s2=smin(s2,headD(k/.93)*.93,.02);r=U(r,vec2(s2,SKB));
  float h2=ell(k-vec3(0,.026,-.020),vec3(.084,.094,.084));h2=smax(h2,dot(k-vec3(0,.052,.040),normalize(vec3(0,-.55,1.))),.012);r=U(r,vec2(h2,HAIR));
  r=U(r,vec2(min(mukut(k/.93,.155)*.93,earring(k/.93)*.93),GOLD));
  r=U(r,vec2(min(min(necklace(g,vec3(0,1.357,.030),.078,.80,.008),necklace(g,vec3(0,1.325,.040),.102,1.02,.006)),length(vec2(length(g.xz*vec2(1.,1.18))-.112,g.y-1.0))-.012),GOLD));
  r=U(r,vec2(lotusF(g-vec3(.163,1.372,.225),.075),FLOW));r=U(r,vec2(cap(g,vec3(.166,1.38,.222),vec3(.185,1.21,.21),.005,.004),LEAF));
  float ve=max(abs(ell(k-vec3(0,-.005,-.040),vec3(.118,.150,.108)))-.004,k.z-.005);float vv=clamp((1.46-g.y)/1.0,0.,1.);
  ve=smin(ve,max(max(abs(length((g.xz-vec2(0,-.05))*vec2(1.,1.3))-(.125+.17*vv+.011*sin(atan(g.x,g.z)*13.)))-.005,g.z-.01+.09*vv),max(g.y-1.50,.35-g.y)),.03);r=U(r,vec2(ve*.6,CLC));
  return r;
}
#else
// ---- the mandir: a carved arch, bells, a kalash in the light
void frames(){HA=vec3(0);HB=vec3(0);MA=mat3(1);MB=mat3(1);}
float pillar(vec3 p){
  float d=cyl(p-vec3(0,1.35,0),.125+.012*cos(atan(p.z,p.x)*12.),1.10);
  d=min(d,box(p-vec3(0,.10,0),vec3(.215,.10,.215),.02));d=min(d,box(p-vec3(0,.25,0),vec3(.175,.05,.175),.015));
  d=min(d,ell(p-vec3(0,.42,0),vec3(.185,.13,.185)));d=min(d,tor(p-vec3(0,.60,0),.135,.028));
  d=min(d,tor(p-vec3(0,1.30,0),.130,.026));d=min(d,tor(p-vec3(0,1.38,0),.130,.018));
  d=min(d,ell(p-vec3(0,2.18,0),vec3(.180,.11,.180)));d=min(d,tor(p-vec3(0,2.05,0),.132,.026));
  d=min(d,box(p-vec3(0,2.36,0),vec3(.225,.055,.225),.02));d=min(d,box(p-vec3(0,2.47,0),vec3(.270,.060,.250),.02));return d;
}
float bell(vec3 p,float ph){
  float a=.17*sw(3.,ph)+.05*sw(5.,ph);p.xy=rot(a)*p.xy;
  float d=cap(p,vec3(0,0,0),vec3(0,-.62,0),.0065,.0065);
  vec3 q=p-vec3(0,-.78,0);float y=clamp((.12-q.y)/.27,0.,1.);float r=.052+.028*smoothstep(0.,.5,y)+.060*pow(y,3.5);
  d=min(d,smax(length(q.xz)-r,max(q.y-.12,-.15-q.y),.03)*.8);d=min(d,sph(q-vec3(0,.140,0),.026));d=min(d,sph(q-vec3(0,-.175,0),.030));d=min(d,tor(q-vec3(0,-.135,0),.137,.011));return d;
}
vec2 fig(vec3 p){
  vec2 r=vec2(1e3,0.);vec3 q=vec3(abs(p.x),p.yz);
  float d=pillar(q-vec3(1.02,.16,.05));d=min(d,pillar((q-vec3(1.02,.16,-1.15))));
  // the cusped arch between them
  vec2 a=vec2(q.x,p.y-2.28);float an=atan(a.y,a.x);float R0=.80+.045*abs(sin(an*4.5));
  float ar=max(max(-(length(a*vec2(1.,.86))-R0),box(p-vec3(0,2.95,.05),vec3(1.30,.42,.13),.02)),-10.);
  ar=max(ar,-(max(q.x-R0,p.y-2.28)));d=min(d,ar);
  float ed=max(abs(length(a*vec2(1.,.86))-R0-.035)-.014,abs(p.z-.19)-.02);ed=max(ed,-a.y);r=U(r,vec2(ed*.8,GOLD));
  // cornice and stepped roof
  d=min(d,box(p-vec3(0,3.42,.05),vec3(1.42,.055,.24),.02));d=min(d,box(p-vec3(0,3.55,.0),vec3(1.30,.075,.20),.02));
  r=U(r,vec2(box(p-vec3(0,3.485,.06),vec3(1.40,.012,.25),.006),GOLD));
  // steps
  d=min(d,box(p-vec3(0,.02,.25),vec3(1.75,.07,1.05),.02));d=min(d,box(p-vec3(0,.12,.0),vec3(1.50,.06,.78),.02));
  r=U(r,vec2(d,STONE));
  // plinth with the kalash
  float pl=box(p-vec3(0,.36,-.25),vec3(.36,.20,.30),.02);pl=min(pl,box(p-vec3(0,.58,-.25),vec3(.42,.035,.36),.015));r=U(r,vec2(pl,STONE));
  vec3 k=p-vec3(0,.87,-.25);float kl=ell(k,vec3(.235,.215,.235));kl=smin(kl,cyl(k-vec3(0,.215,0),.115,.045),.05);kl=min(kl,tor(k-vec3(0,.262,0),.140,.020));kl=min(kl,tor(k-vec3(0,-.205,0),.120,.026));kl=min(kl,tor(k-vec3(0,.02,0),.236,.009));kl=min(kl,tor(k-vec3(0,-.05,0),.232,.007));r=U(r,vec2(kl,GOLD));
  float lf=1e3;for(int i=0;i<7;i++){float an2=float(i)/7.*TAU+.22;vec3 l=k-vec3(0,.265,0);l.xz=rot(an2)*l.xz;l-=vec3(.150,.055,0);l.xy=rot(-.95)*l.xy;lf=min(lf,ell(l,vec3(.030,.145,.055)));}r=U(r,vec2(lf*.7,LEAF));
  vec3 c=k-vec3(0,.425,0);float cn=ell(c,vec3(.112,.140,.112))+.004*sin(atan(c.x,c.z)*22.+c.y*30.);cn=smin(cn,cap(c,vec3(0,.11,0),vec3(.01,.20,0),.030,.006),.04);r=U(r,vec2(cn*.9,WOOD));
  // garland round the kalash
  r=U(r,vec2(necklace(k,vec3(0,.03,.02),.262,.40,.030+.008*sin(atan(k.x,k.z)*30.))*.7,FLOW));
  // bells
  r=U(r,vec2(min(bell(p-vec3(0,3.10,.10),0.)*1.,min(bell(p-vec3(-.46,2.96,.10),.21),bell(p-vec3(.46,2.96,.10),.43))),GOLD));
  return r;
}
#endif

vec2 map(vec3 p){return fig(p);}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
const vec3 BB0=V==3?vec3(-1.45,-.02,-.95):V==5?vec3(-1.80,-.06,-1.45):vec3(-1.05,-.01,-.55);
const vec3 BB1=V==3?vec3(1.45,2.30,.95):V==5?vec3(1.80,3.66,1.35):vec3(.95,2.12,.60);
vec2 bbox(vec3 ro,vec3 rd){vec3 a=(BB0-ro)/rd,b=(BB1-ro)/rd;vec3 mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(mx.x,min(mx.y,mx.z));return t1<t0?vec2(-1.):vec2(t0,t1);}
vec2 trace(vec3 ro,vec3 rd,int n){vec2 b=bbox(ro,rd);if(b.y<0.)return vec2(-1.);float t=b.x;for(int i=0;i<n;i++){vec2 m=map(ro+rd*t);if(m.x<.0005*t)return vec2(t,m.y);t+=m.x*.85;if(t>b.y)break;}return vec2(-1.);}
float shadow(vec3 ro,vec3 rd,float k,int n){vec2 b=bbox(ro,rd);if(b.y<0.)return 1.;float t=max(b.x,.02),s=1.;for(int i=0;i<n;i++){float d=map(ro+rd*t).x;s=min(s,k*d/t);if(s<.003)return 0.;t+=clamp(d,.012,.2);if(t>b.y)break;}s=clamp(s,0.,1.);return s*s*(3.-2.*s);}
float ao(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<=5;i++){float h=.022*float(i);a+=w*(h-map(p+n*h).x);w*=.7;}return clamp(1.-3.*a,0.,1.);}

// ---- light and colour of each scene
const vec3 LP=V==3?vec3(-1.9,6.6,-1.6):V==4?vec3(1.7,6.6,-2.2):V==5?vec3(0.,6.6,-1.7):vec3(-1.6,6.6,-2.2);
const vec3 LT=V==5?vec3(0,.7,-.25):vec3(0.,.8,0.);
const vec3 KEY=V==3?vec3(.78,.90,1.18):V==4?vec3(.80,1.0,1.05):V==5?vec3(1.10,.80,.48):vec3(1.12,.78,.45);
const vec3 FILL=V==3?vec3(.52,.62,.95):V==4?vec3(.55,.80,.86):V==5?vec3(1.,.62,.34):vec3(1.,.66,.40);
const vec3 AMB=V==3?vec3(.030,.042,.090):V==4?vec3(.014,.050,.062):V==5?vec3(.075,.030,.014):vec3(.085,.030,.012);
float coneA(vec3 p){vec3 a=normalize(LT-LP),l=normalize(p-LP);return acos(clamp(dot(a,l),-1.,1.));}
float cone(vec3 p){return smoothstep(V==5?.120:.165,V==5?.095:.140,coneA(p));}

float faceInk(vec3 h){ // calm, lowered eyes and brows
  if(h.z<.02)return 0.;float x=abs(h.x)-.031;float y=h.y-.006+x*x*13.;
  float e=smoothstep(.0034,.0012,abs(y))*smoothstep(.021,.017,abs(x));
  float b=smoothstep(.0036,.0014,abs(h.y-.036+x*x*9.-.10*x))*smoothstep(.026,.018,abs(x));return clamp(e+b*.85,0.,1.);}
float lips(vec3 h){vec2 q=vec2(h.x/.019,(h.y+.054)/.0085);return h.z>.02?smoothstep(1.1,.7,length(q)):0.;}

vec3 albedo(vec3 p,float m,out float sp,out float met){
  sp=.12;met=0.;vec3 q=(p
#if V!=5
   -FO)/FS;
#else
   );
#endif
  if(m==SKA){vec3 h=inH(q,HA,MA);
#if V==3
    vec3 c=vec3(.40,.52,.70);float tri=0.;for(int i=-1;i<2;i++)tri+=smoothstep(.0032,.0014,abs(h.y-.066-.0095*float(i)))*smoothstep(.034,.028,abs(h.x));
    if(h.z>.03){c=mix(c,vec3(.95),clamp(tri,0.,1.)*.85);c=mix(c,vec3(.75,.10,.05),smoothstep(1.2,.7,length(vec2(h.x/.0048,(h.y-.058)/.014))));}
#elif V==4
    vec3 c=vec3(.10,.26,.44);if(h.z>.03)c=mix(c,vec3(1.,.80,.35),smoothstep(.0030,.0012,abs(abs(h.x)-.0085*smoothstep(.026,.050,h.y)-.0005))*step(.026,h.y)*step(h.y,.075));
#else
    vec3 c=vec3(.16,.32,.46);if(h.z>.03){c=mix(c,vec3(1.,.93,.82),smoothstep(.0030,.0012,abs(abs(h.x)-.0100*smoothstep(.024,.050,h.y)))*step(.024,h.y)*step(h.y,.072));c=mix(c,vec3(.85,.10,.04),smoothstep(.0032,.0014,abs(h.x))*step(.030,h.y)*step(h.y,.072));}
#endif
    c=mix(c,c*.10,faceInk(h)*.95);c=mix(c,vec3(.42,.13,.16),lips(h)*.55);sp=.22;return c;}
  if(m==SKB){vec3 h=inH(q,HB,MB)/(V==3?.94:.93);vec3 c=vec3(.80,.52,.34);c=mix(c,c*.08,faceInk(h)*.95);c=mix(c,vec3(.62,.07,.09),lips(h)*.8);if(h.z>.03)c=mix(c,vec3(.80,.02,.04),smoothstep(.0085,.0060,length(h.xy-vec2(0,.040))));sp=.18;return c;}
  if(m==GOLD){sp=.9;met=1.;return vec3(1.,.66,.26);}
  if(m==HAIR)return vec3(.030,.020,.022);
  if(m==MOON){return vec3(1.);}
  if(m==SNAKE){sp=.5;return mix(vec3(.10,.13,.12),vec3(.32,.34,.24),step(.5,fract(atan(q.x+.27,q.z)*9.+q.y*20.)));}
  if(m==WOOD)return V==5?vec3(.30,.17,.09):vec3(.34,.15,.07);
  if(m==LEAF){sp=.3;return vec3(.09,.26,.08);}
  if(m==FLOW)return V==3?vec3(.92,.92,.88):V==4?mix(vec3(.95,.92,.85),vec3(.92,.30,.42),step(.6,noise(p.xy*46.))):V==6?mix(vec3(1.,.50,.05),vec3(.95,.62,.66),step(1.2,0.)):mix(vec3(1.,.46,.03),vec3(1.,.66,.08),noise(p.xy*30.));
  if(m==FEATH){vec3 h=inH(q,HA,MA);vec3 f=h-vec3(-.012,.265,-.012);f.xy=rot(-.22+.05*sw(1.,.1))*f.xy;float d=length((f.xy-vec2(0,.030))/vec2(.026,.036));
    vec3 c=mix(vec3(.05,.42,.28),vec3(.55,.62,.14),smoothstep(.6,1.,abs(f.x)/.05)*.6);c*=.7+.3*sin((f.y-abs(f.x)*1.2)*420.);c=mix(c,vec3(.75,.42,.10),smoothstep(1.1,1.,d));c=mix(c,vec3(.02,.42,.60),smoothstep(.78,.70,d));c=mix(c,vec3(.02,.03,.22),smoothstep(.46,.40,d));sp=.5;return c;}
  if(m==STONE){
#if V==3
    float n=fbm(p.xz*5.+p.y*3.);return mix(vec3(.10,.13,.20),vec3(.62,.70,.86),smoothstep(.42,.62,n)*smoothstep(-.05,.25,p.y-.18));
#else
    float n=fbm(p.xy*7.+p.z*5.);vec3 c=mix(vec3(.42,.21,.11),vec3(.66,.38,.21),n);return c;
#endif
  }
  float bd=0.;
  if(m==CLA){vec3 c=V==3?vec3(.52,.26,.09):V==4?vec3(.92,.55,.07):vec3(.90,.46,.06);if(V==3){c=mix(c,vec3(.06,.03,.02),smoothstep(.08,.2,sin(q.x*46.+6.*noise(q.xy*13.))*sin(q.y*30.+5.*noise(q.xz*9.))));}
    if(V!=3)bd=smoothstep(.135,.125,abs(q.y-.02))+0.;return c;}
  if(m==CLB){vec3 c=V==3?vec3(.62,.05,.09):V==4?vec3(.66,.05,.24):vec3(.72,.06,.05);float z=V==3?0.:smoothstep(.125,.115,q.y)+smoothstep(.010,.004,abs(q.y-.155));float dt=smoothstep(.72,.86,sin(atan(q.x-.25,q.z)*17.)*sin(q.y*50.));c=mix(c,vec3(1.,.62,.22),clamp(z+dt*.8,0.,1.)*.9);sp=.3;return c;}
  if(m==CLC){return V==3?vec3(.80,.16,.18):V==4?vec3(.04,.44,.42):vec3(.93,.60,.12);}
  return vec3(.5);
}
vec3 shade(vec3 p,vec3 rd,vec3 n,float m,bool full){
  float sp,met;vec3 al=albedo(p,m,sp,met);
  if(m==MOON)return V==3?vec3(1.,.98,.92)*1.5:vec3(.9,.8,.6);
  vec3 L=normalize(LP-p);float cn=smoothstep(.24,.12,coneA(p));float sh=full?shadow(p+n*.005,L,12.,50):1.,a=full?ao(p,n):.8;
  vec3 F=normalize(vec3(-.55,.55,1.1)),B=normalize(vec3(1.1,.3,-.5)),C=normalize(vec3(-1.1,.3,-.5));
  float nl=max(dot(n,L),0.),fl=max(dot(n,F),0.),wr=.5+.5*dot(n,F),rim=pow(clamp(1.+dot(n,rd),0.,1.),2.6);
  vec3 H=normalize(L-rd),HF=normalize(F-rd);
  float fk=V==5||V==6?.93+.07*sw(7.,.1):1.;
  vec3 col=al*(KEY*cn*sh*nl*2.4+FILL*(fl*.62+wr*.22)*a*fk+AMB*a*2.2);
  if(m==CLA||m==CLB||m==CLC||m==FLOW)col+=al*KEY*cn*.22*a;
  vec3 rc=V==3?vec3(.62,.80,1.2):V==4?vec3(.60,.95,1.05):V==5?vec3(1.,.55,.22):vec3(1.2,.60,.22);
  col+=rc*rim*(.35+.65*max(dot(n,normalize(vec3(0,.35,-1.))),0.)*2.)*a*(met>.5?.6:.42);
  col+=rc*(pow(max(dot(n,B),0.),2.)+pow(max(dot(n,C),0.),2.))*.10*a;
  col+=KEY*pow(max(dot(n,H),0.),mix(18.,40.,met))*sp*sh*cn*1.1+FILL*pow(max(dot(n,HF),0.),mix(16.,34.,met))*sp*.45*a;
  if(met>.5){vec3 r=reflect(rd,n);col*=.55;col+=vec3(1.,.62,.24)*(.22+.75*smoothstep(-.1,.9,r.y)*fk)*a*.55;}
#if V==5
  col+=al*vec3(1.,.50,.16)*1.1*exp(-pow(length((p-vec3(0,1.0,-.2))*vec3(.9,.55,.8)),2.)*.9)*(.35+.65*max(dot(n,normalize(vec3(0,1.,.3)-p)),0.))*a*fk;
#endif
  return col;
}

// ---- behind them
vec3 backdrop(vec3 rd,vec3 ro){
  float t=(-5.-ro.z)/rd.z;vec2 p=(ro+rd*t).xy;vec3 c;
#if V==3
  c=mix(vec3(.020,.034,.090),vec3(.003,.006,.022),smoothstep(0.,6.,p.y));
  // stars
  vec2 g=p*7.;vec2 id=floor(g);vec2 h=h22(id);float tw=.5+.5*sin(TAU*(floor(1.+h.x*4.)*T+h.y));c+=vec3(.7,.8,1.)*step(.80,h21(id+4.))*smoothstep(.10,0.,length(fract(g)-.2-.6*h))*(.2+.6*tw)*smoothstep(2.,3.4,p.y);
  // Kailash: one great snowy dome with banded rock, lower ranges in front
  float hg=3.05-1.05*pow(abs(p.x-.15),1.18)-.12*fbm(p.xx*3.)+.10*(fbm(vec2(p.x*7.,2.))-.5);
  if(p.y<hg){float sl=fbm(vec2(p.x*4.+p.y*1.6,p.y*7.));float bandz=smoothstep(.45,.62,fbm(vec2(p.x*1.2,p.y*9.)));float lit=smoothstep(.5,-.9,p.x-.15+.5*(sl-.5));
    vec3 s=mix(vec3(.055,.085,.19),vec3(.40,.52,.80),lit);s*=mix(1.,.42,bandz)*(.65+.7*sl);c=mix(s,vec3(.03,.05,.12),smoothstep(2.0,.2,p.y));}
  float h2=.95+.55*fbm(vec2(p.x*1.1+4.,1.))+.35*abs(p.x)*.6;if(p.y<h2)c=mix(vec3(.022,.036,.088),vec3(.05,.08,.17),fbm(p*3.));
  c+=vec3(.20,.32,.62)*.16*exp(-pow((p.y-.9-.25*noise(vec2(p.x*.9+sin(TAU*T)*.3,cos(TAU*T)*.3)))*1.6,2.));
#elif V==4
  c=mix(vec3(.010,.070,.085),vec3(.002,.014,.028),smoothstep(0.,5.,p.y));
  vec2 g=p*6.;vec2 id=floor(g);vec2 h=h22(id);c+=vec3(.7,.95,1.)*step(.86,h21(id+4.))*smoothstep(.09,0.,length(fract(g)-.2-.6*h))*(.15+.5*(.5+.5*sin(TAU*(floor(1.+h.x*4.)*T+h.y))))*smoothstep(1.5,3.,p.y);
  // the full moon of Sharad Purnima, behind their heads
  vec2 m=p-vec2(-.02,1.86);float d=length(m);float mr=fbm(m*1.7+3.);
  c+=vec3(.42,.72,.74)*.42*exp(-max(d-1.22,0.)*1.7);
  c=mix(c,mix(vec3(.62,.78,.74),vec3(.93,.95,.86),smoothstep(.35,.65,mr))*(.52+.10*smoothstep(1.2,.2,d)),smoothstep(1.235,1.215,d));
  // far bank
  float hb=.55+.22*fbm(vec2(p.x*2.6,3.))+.14*fbm(vec2(p.x*9.,1.));c=mix(c,vec3(.004,.028,.034),smoothstep(.02,-.02,p.y-hb));
  // kadamba boughs hang in from the top corners
  float sx=abs(p.x+.04*sw(1.,0.));float bg=smoothstep(.03,-.02,(5.3-1.15*pow(sx,1.25)*1.-.0)-p.y+.9*(fbm(p*2.6)-.5));
  vec2 lg=vec2(p.x*5.+.4*sw(1.,.1),p.y*5.);vec2 li=floor(lg);vec2 lo=h22(li);vec2 lf=(fract(lg)-.5-.25*(lo-.5))*rot(lo.x*6.);float leaf=smoothstep(1.,.8,length(lf*vec2(2.1,4.6)));
  float mask=smoothstep(1.25,2.3,sx+.55*(p.y-3.6))*smoothstep(1.7,2.7,p.y);
  c=mix(c,vec3(.010,.085,.070)*(.5+lo.y),leaf*mask*.95);
  vec2 kg=p*2.1+5.;vec2 ki=floor(kg);vec2 kh=h22(ki+2.);float kd=length(fract(kg)-.3-.4*kh);c+=vec3(1.,.62,.14)*step(.62,kh.x)*mask*(.55*smoothstep(.115,.07,kd)+.12*exp(-kd*9.));
#elif V==5
  c=vec3(.050,.016,.008)*(.4+.6*smoothstep(4.,0.,p.y));
  float d=length((p-vec2(0,1.75))*vec2(1.,.80));c+=vec3(1.,.46,.13)*(.50*exp(-d*d*1.1)+.10*exp(-d*1.1));
  // rays of the prabha
  float an=atan(p.y-1.75,p.x);c+=vec3(1.,.55,.18)*.12*pow(.5+.5*cos(an*24.),3.)*smoothstep(1.7,.6,d)*smoothstep(.2,.6,d);
  c+=vec3(1.,.70,.32)*.5*smoothstep(.018,0.,abs(d-1.02));
#else
  c=mix(vec3(.62,.17,.035),vec3(.060,.010,.018),smoothstep(.2,4.2,p.y));
  vec2 m=p-vec2(-.02,1.72);float d=length(m);c+=vec3(1.,.42,.10)*.42*exp(-max(d-1.15,0.)*1.25);
  float an=atan(m.y,m.x);c+=vec3(1.,.50,.14)*.10*pow(.5+.5*cos(an*18.+.6*sin(TAU*T)),4.)*smoothstep(3.4,1.2,d);
  c=mix(c,mix(vec3(1.,.42,.10),vec3(1.,.70,.28),smoothstep(-1.1,1.1,m.y))*.80,smoothstep(1.165,1.145,d));
  // Ayodhya: shikharas on the far bank
  float hb=.55;for(int i=0;i<9;i++){float x=float(i)*.62-2.5+.12*h21(vec2(float(i),2.));float hh=.55+.65*h21(vec2(float(i),7.))+.25*smoothstep(.8,2.2,abs(x));float w=.17+.09*h21(vec2(float(i),5.));float u=abs(p.x-x)/w;if(u<1.)hb=max(hb,.60+hh*pow(1.-u,.62)*.95);if(u<.05)hb=max(hb,.60+hh*.95+.13);}
  c=mix(c,vec3(.115,.028,.014),smoothstep(.012,-.012,p.y-hb));
  vec2 wg=p*vec2(6.,7.);vec2 wi=floor(wg);float on=step(.74,h21(wi))*step(p.y,hb-.06);c+=vec3(1.,.60,.18)*on*smoothstep(.16,.05,length(fract(wg)-.5))*.55*(.7+.3*sin(TAU*(3.*T+h21(wi+1.))));
#endif
  return c;
}

// ---- water in front (stone in the mandir)
vec3 ground(vec3 p,vec3 ro,vec3 rd,vec2 px){
  float r=length(p.xz);float cn=cone(p);
#if V==5
  vec2 g=p.xz*1.4;vec2 f=abs(fract(g)-.5);float jn=smoothstep(.47,.495,max(f.x,f.y));vec3 n=normalize(vec3((h22(px+S*13.7)-.5)*.05,1.).xzy);
  vec3 col=vec3(.13,.055,.026)*(1.-.5*jn)*(AMB*5.+vec3(1.,.5,.2)*1.1*exp(-r*r*.16));float fr=.10+.5*pow(1.-max(-rd.y,0.),4.);
#else
  float k=V==3?.7:1.;vec2 w=vec2(0.);
  for(int i=0;i<4;i++){float fi=float(i);vec2 dr=vec2(cos(fi*2.1+.4),sin(fi*2.1+.4));float fq=(3.+fi*3.7);float ph=dot(p.xz,dr)*fq+TAU*(1.+fi)*T*(mod(fi,2.)<.5?1.:-1.);w+=dr*cos(ph)*(.016/(1.+fi*.55));}
  w+=(vec2(noise(p.xz*9.+vec2(sin(TAU*T),cos(TAU*T))),noise(p.xz*9.+vec2(7.+cos(TAU*T),sin(TAU*T))))-.5)*.022;w*=k;
  vec3 n=normalize(vec3(w.x,1.,w.y));vec3 col=(V==3?vec3(.006,.012,.034):V==4?vec3(.002,.020,.026):vec3(.050,.013,.008))*1.;float fr=.20+.75*pow(1.-max(-rd.y,0.),3.5);
#endif
  vec3 rr=reflect(rd,n);rr.y=abs(rr.y)+.001;vec2 h=trace(p+vec3(0,.004,0),rr,80);
  vec3 rc=h.x>0.?shade(p+rr*h.x,rr,nor(p+rr*h.x,.002),h.y,false):backdrop(rr,p);
  col+=rc*fr*(V==5?.5:.80);
  // light of the beam on the surface
  col+=KEY*cn*(V==5?.02:.035);
#if V==5
  float sh=shadow(p+vec3(0,.004,0),normalize(LP-p),9.,40);col*=.45+.55*sh;
#endif
  return col*smoothstep(9.,3.,r)*.85+col*.15;
}
// small lamps: position, returns light added (and draws the clay cup)
void lamp(inout vec3 col,vec3 dp,float s,float seed,vec3 ro,vec3 f,vec3 r,vec3 u,vec2 uv,float fov,float tmax){
  vec3 v=dp-ro;float z=dot(v,f);if(z>tmax+.08)return;vec2 sp=vec2(dot(v,r),dot(v,u))/z/fov;vec2 e=(uv-sp)*z*fov/s;
  float fk=.85+.15*sin(TAU*(5.+mod(floor(seed*9.),4.))*T+seed*7.);
  float b=ell(vec3(e+vec2(0.,.045),0.),vec3(.056,.024,.05));col=mix(col,vec3(.20,.065,.020),smoothstep(.004,-.004,b));
  vec2 fe=e*vec2(1.+max(e.y,0.)*14.,1.);col+=vec3(1.,.60,.22)*fk*(1.7*exp(-dot(fe*vec2(46.,24.),fe*vec2(46.,24.)))+.13*exp(-dot(e,e)*60.)+.03*exp(-dot(e,e)*9.));
}

void main(){
  frames();
  vec2 px=gl_FragCoord.xy;vec2 uv=(px+J-.5*R)/R.y;float fov=.76;
  float cx=(V==5?.35:.55)*sin(TAU*T);
  vec3 ro=vec3(cx,1.28,7.4),ta=vec3(0.,V==5?1.86:1.72,0.);if(V==5){ro.z=8.0;}
  vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);vec3 rd=normalize(f+(uv.x*r+uv.y*u)*fov);
  vec2 h=trace(ro,rd,220);vec3 col;float tmax=50.;
  float tf=rd.y<0.?-ro.y/rd.y:1e3,tw=(-5.-ro.z)/rd.z;
  if(h.x>0.){vec3 p=ro+rd*h.x;col=shade(p,rd,nor(p,.0010),h.y,true);tmax=h.x;}
  else if(tf<tw){col=ground(ro+rd*tf,ro,rd,px);tmax=tf;}else col=backdrop(rd,ro);
#if V==6
  for(float i=0.;i<11.;i++){float a=h21(vec2(i,3.)),b=h21(vec2(i,8.));lamp(col,vec3(mix(-1.75,1.75,(i+.5)/11.)+.05*sw(1.,a),.055+.012*sw(2.,b),.75+1.75*b),1.05,a*5.,ro,f,r,u,uv,fov,tmax);}
#elif V==4
  for(float i=0.;i<6.;i++){float a=h21(vec2(i,5.)),b=h21(vec2(i,9.));lamp(col,vec3(mix(-1.6,1.6,(i+.5)/6.)+.05*sw(1.,a),.055+.012*sw(2.,b),1.1+1.3*b),.95,a*5.,ro,f,r,u,uv,fov,tmax);}
#elif V==5
  for(float i=0.;i<9.;i++)lamp(col,vec3((i-4.)*.36,.155,1.18),1.05,i*1.7,ro,f,r,u,uv,fov,tmax);
  for(float i=0.;i<8.;i++)if(abs(i-3.5)>1.)lamp(col,vec3((i-3.5)*.36,.245,.66),.95,i*2.3+.4,ro,f,r,u,uv,fov,tmax);
#endif
  // the beam
  float acc=0.;const int N=32;float t0=3.6,t1=min(tmax,12.);float dt=(t1-t0)/float(N),jt=h21(px+S*7.1);
  if(dt>0.)for(int i=0;i<N;i++){vec3 p=ro+rd*(t0+(float(i)+jt)*dt);float c=cone(p);if(c<=0.)continue;float al=dot(p-LP,normalize(LT-LP));
    acc+=c*(.7+.5*noise(p.xy*1.3+vec2(sin(TAU*T),cos(TAU*T))*.35))*dt/(1.+.045*al*al);}
  col+=KEY*acc*(V==3?.060:V==4?.040:V==5?.075:.050)*(h.x>0.?.5:1.);
  // motes: snow, fireflies, embers, petals of light
  for(int k=0;k<2;k++){float sc=19.+float(k)*14.;vec2 g=uv*sc;float cy=1.+float(k);g.y+=(V==3?1.:-1.)*T*cy*(V==3||V==5?2.:0.)*1.;
    vec2 id=floor(g);float per=cy*2.;if(V==3||V==5)id.y=mod(id.y+400.,1000.);vec2 hh=h22(mod(id,vec2(97.))+float(k)*31.);
    vec2 c=.5+.30*vec2(sin(TAU*(cy*T+hh.x)),cos(TAU*(cy*T+hh.y)));float d=length(fract(g)-c);float on=step(.90,h21(mod(id,vec2(97.))+float(k)*9.7));
    float tw=.3+.7*pow(.5+.5*sin(TAU*(cy*2.*T+hh.x*3.)),2.);if(V==3||V==5)on=0.;
    vec3 mc=V==4?vec3(.95,1.,.55):vec3(1.,.72,.35);col+=mc*on*tw*smoothstep(.07+.04*hh.y,0.,d)*.6;}
#if V==3
  // slow snow: whole cells per loop so it repeats exactly
  for(int k=0;k<3;k++){float sc=12.+float(k)*9.;vec2 g=uv*sc+float(k)*3.7;float n=2.+float(k);g.y+=T*n;vec2 id=floor(g);float row=mod(id.y,n);
    vec2 hh=h22(vec2(id.x,row)+float(k)*31.);vec2 hh2=h22(vec2(id.x,row)*1.7+float(k)*11.);vec2 c=.5+.34*vec2(sin(TAU*(T+hh.x)),hh.y-.5);float on=step(.45,hh2.x);col+=vec3(.80,.90,1.)*on*smoothstep(.055+.03*hh2.y,0.,length(fract(g)-c))*.34;}
#elif V==5
  for(int k=0;k<2;k++){float sc=13.+float(k)*9.;vec2 g=uv*sc+float(k)*3.7;float n=3.+float(k);g.y-=T*n;vec2 id=floor(g);float row=mod(id.y,n);
    vec2 hh=h22(vec2(id.x,row)+float(k)*31.);vec2 hh2=h22(vec2(id.x,row)*1.7+float(k)*11.);vec2 c=.5+.34*vec2(sin(TAU*(T+hh.x)),hh.y-.5);float on=step(.72,hh2.x);col+=vec3(1.,.62,.22)*on*smoothstep(.050,0.,length(fract(g)-c))*.55;}
#endif
  col=max(col,0.);col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);col=pow(col,vec3(1./2.05));col=mix(col,col*col*(3.-2.*col),.45);
  vec2 vq=gl_FragCoord.xy/R;col*=.50+.50*pow(16.*vq.x*vq.y*(1.-vq.x)*(1.-vq.y),.16);
  o=vec4(col,1.);
}
