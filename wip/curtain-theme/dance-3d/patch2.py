s=open('dance.v2.frag').read()
def sub(a,b):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a)); s=s.replace(a,b,1)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
# variant: 0 = first dance, 1 = chapel, 2 = hindu
sub("precision highp float;","precision highp float;\n#ifndef V\n#define V 0\n#endif")
# veil: wraps round her back like real tulle (on the bride's head it is a dupatta in V2)
cut("float veil(vec3 p){","float tulle(vec3 p)","""vec3 veilUV(vec3 p){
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
""")
sub("float b=max(length(q.xz)-1.25,q.y-1.75);if(b>.25)return b;return min(skirt(q,.055,1.7)*.42,veil(q)*.45);","float b=max(length(q.xz)-1.3,q.y-1.75);if(b>.25)return b;return min(skirt(q,.055,1.7)*.42,veil(q)*.42);")
# shading cone: softer and wide enough for the whole dress
sub("float cone(vec3 p){","float coneW(vec3 p){vec3 a=normalize(LT-LP),l=normalize(p-LP);float c=acos(clamp(dot(a,l),-1.,1.));return smoothstep(.235,.135,c);}\nfloat cone(vec3 p){")
s=s.replace("float cn=cone(p);\n  float sh=full","float cn=coneW(p);\n  float sh=full")
sub("vec3 L=normalize(LP-p);float cn=cone(p),e=","vec3 L=normalize(LP-p);float cn=coneW(p),e=")
# the jacket (V2: a knee-length sherwani)
sub("float jk=length((p.xz-vec2(.182,0))*vec2(1.25,.98))-(.142+.10*smoothstep(1.1,.8,p.y));\n  jk=smax(smax(jk*.8,p.y-1.12,.05),.84-p.y,.012);",
"""#if V==2
  float jk=length((p.xz-vec2(.185+.03*st*smoothstep(1.,.5,p.y),0))*vec2(1.18,.98))-(.138+.115*smoothstep(1.1,.5,p.y)+.006*sin(atan(p.z,p.x-.185)*10.)*smoothstep(1.,.6,p.y));
  jk=smax(smax(jk*.8,p.y-1.12,.05),.52-p.y,.012);
#else
  float jk=length((p.xz-vec2(.182,0))*vec2(1.25,1.02))-(.138+.055*smoothstep(1.1,.8,p.y));
  jk=smax(smax(jk*.8,p.y-1.12,.05),.86-p.y,.012);
#endif""")
# his turban
sub("    hr+=.003*sin(h.x*120.+h.z*70.+sin(h.y*60.));\n    res=U(res,vec2(hr,5.));",
"""    hr+=.003*sin(h.x*120.+h.z*70.+sin(h.y*60.));
#if V==2
    vec3 tb=h-vec3(-.012,.075,0);tb.xy=rot(-.22)*tb.xy;
    float tu=ell(tb,vec3(.122,.078,.108));
    tu=smin(tu,ell(tb-vec3(-.02,.045,0),vec3(.088,.062,.080)),.03);
    tu+=.0055*sin((tb.y*1.0+tb.x*.55*sign(tb.z))*95.);
    res=U(res,vec2(tu*.8,8.));
    float kg=cap(tb,vec3(.108,.03,0),vec3(.085,.20,0),.012,.004);
    res=U(res,vec2(min(kg,sph(tb-vec3(.118,.028,0),.018)),9.));
    // the tail of the safa down his back
    vec3 tl=p-vec3(.265+.05*sin(p.y*5.+TAU*T),0.,.02*sin(p.y*7.-TAU*T));
    float ta2=max(max(abs(tl.x)-.006,abs(tl.z)-(.030+.03*(1.7-p.y))),max(p.y-1.72,1.12-p.y));
    res=U(res,vec2(ta2*.6,8.));
#else
    res=U(res,vec2(hr,5.));
#endif""")
# materials
cut("  if(m<1.5||m>6.5){                        // silk","    vec3 sc=skirtCoords(q);","""  if(m<1.5||(m>6.5&&m<7.5)){                        // silk
#if V==2
    vec3 alb=vec3(.60,.022,.040);
#elif V==1
    vec3 alb=vec3(.90,.86,.86);
#else
    vec3 alb=vec3(.93,.60,.56);
#endif
""")
sub("col=alb*(key*mix(.35,1.,sh)*wrap","""float gb=0.;
#if V==2
    // zari: a gold border, a second band and small motifs
    float hv=m<1.5?1.-(q.y-hem(sc.x))/1.09:0.;
    gb=smoothstep(.905,.915,hv)+smoothstep(.012,.004,abs(hv-.875))+smoothstep(.010,.003,abs(hv-.70));
    gb+=smoothstep(.0,.05,.22-length(vec2(fract(sc.x*4.4+.5*floor(hv*7.))-.5,(fract(hv*7.)-.5)*1.1)))*.8*step(hv,.86)*step(.12,hv);
    if(m>6.5)gb=smoothstep(.30,.36,sin(q.y*150.)*sin(atan(q.z,q.x+.17)*22.))+smoothstep(1.335,1.342,q.y);
    gb=clamp(gb,0.,1.);alb=mix(alb,vec3(1.,.58,.20),gb*.85);
#endif
    col=alb*(key*mix(.35,1.,sh)*wrap""")
sub("col+=vec3(1.,.46,.40)*cn*(.20+","col+=(V==2?vec3(.62,.03,.03)+vec3(.4,.22,.06)*gb:V==1?vec3(.78,.74,.84):vec3(1.,.46,.40))*cn*(.20+")
sub("col+=vec3(1.,.62,.56)*.35*cn","col+=(V==2?vec3(1.,.42,.18):V==1?vec3(.95,.92,1.):vec3(1.,.62,.56))*.35*cn")
sub("col+=vec3(1.,.90,.80)*g*(.4+1.1*cn*sh);","col+=(V==2?vec3(1.,.70,.32):vec3(1.,.90,.80))*g*(.25+1.1*cn*sh);")
sub("  }else if(m<3.5){                         // suit","""  }else if(m>8.5){                         // gold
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
  }else if(m<3.5){                         // suit""")
s=s.replace("}else if(m>8.5){","}else if(m>8.5){",1)
# darker skin light so faces stay in shadow like a stage photograph
sub("col=alb*(key*.8*sh*wrap+fill*(fl+wr*.4)*a+amb*a*1.5);","col=alb*(key*.55*sh*wrap+fill*(fl+wr*.4)*1.4*a+amb*a*1.5);")
sub("+vec3(1.,.55,.45)*rim*.28*a+","+vec3(1.,.55,.45)*rim*.22*a*cn+")
sub("vec3 KEY=vec3(1.0,.80,.70);","vec3 KEY=V==1?vec3(.90,.92,1.05):V==2?vec3(1.05,.78,.50):vec3(1.0,.80,.70);")
# backdrops
cut("vec3 backdrop(","// scene without the beam","""float arch(vec2 p,float w,float h){  // pointed gothic arch: <0 inside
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
  c+=vec3(.16,.21,.42)*gl*fall*(.35+.9*n)*.62;
  c+=vec3(.80,.74,.62)*ln*fall*.10;
  vec2 q=p.xy-vec2(0.,3.75);float cr=min(max(abs(q.x)-.022,abs(q.y)-.50),max(abs(q.x)-.24,abs(q.y-.16)-.022));
  c+=vec3(1.,.93,.80)*(smoothstep(.012,0.,cr)*.75+.10*exp(-max(cr,0.)*7.));
  return c;
#elif V==2
  // strings of marigold, out of focus, and small lamps between them
  vec3 c=vec3(.085,.010,.012)*(.12+.9*n*base*exp(-pow(length((p.xy-vec2(0.,1.6))*vec2(.36,.34)),2.)));
  float x=p.x*2.6;float id=floor(x);float len=2.35+1.0*h21(vec2(id,3.))-.9*exp(-p.x*p.x*.45);
  float sway=.05*sin(TAU*T+id*1.3)*(5.2-p.y)*.25;
  float fx=fract(x+sway)-.5;float by=fract(p.y*5.2+h21(vec2(id,9.)))-.5;
  float bead=smoothstep(.36,.16,length(vec2(fx*1.55,by*.95)));
  float on=step(len,p.y);vec3 mg=mix(vec3(.95,.36,.03),vec3(1.,.62,.08),h21(vec2(id,floor(p.y*5.2))));
  if(mod(id,3.)==0.)mg=vec3(.80,.72,.60);
  c+=mg*bead*on*(.055+.16*smoothstep(3.,5.6,p.y));
  float ly=len-.16;vec2 lq=vec2((fx)/2.6,p.y-ly);float fk=.8+.2*sin(TAU*(6.+mod(id,4.))*T+id);
  c+=vec3(1.,.52,.16)*fk*(.9*exp(-dot(lq,lq)*900.)+.10*exp(-dot(lq,lq)*40.));
  return c;
#else
  float g=exp(-pow(length((p.xy-vec2(.1,1.1))*vec2(.56,.50)),2.));
  return vec3(.085,.007,.012)*(.03+g*(.10+.95*n)*(.25+.75*base));
#endif
}

""")
# floor horizon melts into the haze
sub("col=mix(vec3(.006,.001,.002),col,smoothstep(3.4,1.9,r));","col=mix(backdrop(vec3(rd.x,.02,rd.z),ro)*.8,col,smoothstep(3.6,1.7,r));")
sub("length(p.xz)<3.4?floorCol(p,ro,rd,px):vec3(.006,.001,.002)","length(p.xz)<3.6?floorCol(p,ro,rd,px):backdrop(vec3(rd.x,.02,rd.z),ro)*.8")
cut("  vec3 base=vec3(.060,.016,.018);","  // polished: the couple","""  vec3 base=V==1?vec3(.030,.034,.055):V==2?vec3(.075,.018,.012):vec3(.050,.010,.013);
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
""")
# flames of the diyas stand on the floor: drawn as small billboards
sub("  col=veilOver(col,ro,rd,tmax);","""#if V==2
  {const float ND=22.;for(float i=0.;i<ND;i++){float k=(i+.5)/ND*TAU;vec3 dp=vec3(cos(k)*1.62,.055,sin(k)*1.62);
    vec3 v=dp-ro;float z=dot(v,f);if(z>tmax+.05)continue;vec2 sp=vec2(dot(v,r),dot(v,u))/z/.76;vec2 e=(uv-sp)*z*.76;
    float fk=.85+.15*sin(TAU*(5.+mod(floor(k*9.),4.))*T+k*7.);
    float bowl=ell(vec3(e+vec2(0.,.045),0.),vec3(.052,.022,.05));col=mix(col,vec3(.16,.050,.018),smoothstep(.004,-.004,bowl));
    vec2 fe=e*vec2(1.+max(e.y,0.)*14.,1.);float fl=exp(-dot(fe*vec2(48.,25.),fe*vec2(48.,25.)));
    col+=vec3(1.,.62,.24)*fk*(fl*1.7+.11*exp(-dot(e,e)*70.));}}
#endif
  col=veilOver(col,ro,rd,tmax);""")
# sheer colours
sub("bool ve=veil(q)<.004;float al=","bool ve=veil(q)<.004;vec3 vu=veilUV(q);float al=")
sub("vec3 c=vec3(1.,.70,.65)*(KEY","vec3 tc=V==1?vec3(.95,.93,1.):V==2?vec3(.85,.05,.05):vec3(1.,.70,.65);\n#if V==2\n    float bz=ve?smoothstep(1.20,1.30,abs(vu.x)+.30*vu.y)+smoothstep(.52,.46,q.y):smoothstep(.9,1.,sc.y);bz=clamp(bz,0.,1.);tc=mix(tc,vec3(1.,.60,.22),bz);al=mix(ve?max(al,.42):al,.85,bz);\n#endif\n    vec3 c=tc*(KEY")
# beam colour and less haze in front of the figures
sub("col+=vec3(1.,.56,.48)*acc*.135;","col+=(V==1?vec3(.66,.74,1.):V==2?vec3(1.,.60,.30):vec3(1.,.50,.43))*acc*(V==1?.10:.115)*(tt>0.?.55:1.);")
sub("col+=vec3(.55,.10,.09)*.05*exp","col+=(V==1?vec3(.10,.14,.4):vec3(.5,.07,.06))*.03*exp")
# grade: deeper blacks
sub("col=pow(col,vec3(1./2.05));","col=pow(col,vec3(1./2.05));col=mix(col,col*col*(3.-2.*col),.55);")
open('dance.frag','w').write(s)
