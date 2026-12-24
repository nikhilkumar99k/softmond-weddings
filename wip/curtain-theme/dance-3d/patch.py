import re
s=open('dance.frag').read()
def sub(a,b,c=1):
    global s
    assert s.count(a)>=1,(a[:60],s.count(a))
    s=s.replace(a,b) if c==0 else s.replace(a,b,c)
# --- dress: wider, deeper folds, hem flies
sub("return .035+.26*tr*tr*tr+.035*sin(3.*th+TAU*2.*T)+.018*sin(7.*th-TAU*3.*T);","return .030+.33*tr*tr*tr+.045*sin(3.*th+TAU*2.*T)+.024*sin(7.*th-TAU*3.*T)+.010*sin(15.*th+TAU*2.*T);")
sub("float r=.108+.085*smoothstep(0.,.2,v)+.50*pow(v,1.22)+.05*smoothstep(.75,1.,v);","float r=.106+.070*smoothstep(0.,.2,v)+.56*pow(v,1.38)+.09*smoothstep(.7,1.05,v);")
sub("float A=.075*pow(v,1.35)*(.75+.25*sin(2.*th+seed-TAU*T));","float A=(.012*smoothstep(.04,.2,v)+.098*pow(v,1.25))*(.75+.25*sin(2.*th+seed-TAU*T));")
sub("float ph=th+.95*v*v+","float ph=th+1.25*v*v+")
# --- her upper body arches away from him
sub("  float up=max(p.y,0.);\n  if(p.y>.95){","  vec3 p0=p; float up=max(p.y-1.08,0.); p.x+=.30*up*up;\n  if(p.y>.95){")
sub("vec3(-.03,1.375,-.33),vec3(.135,1.525,-.225)","vec3(-.01,1.385,-.33),vec3(.175,1.522,-.222)")
sub("cap(p,vec3(-.186,1.395,-.142),vec3(-.03,1.375,-.33),","cap(p,vec3(-.186,1.395,-.142),vec3(-.01,1.385,-.33),")
sub("ell(p-vec3(.16,1.538,-.215)","ell(p-vec3(.198,1.536,-.212)")
sub("vec3(-.10,1.375,.37),.037,.029),cap(p,vec3(-.10,1.375,.37),vec3(.0,1.462,.565),.029,.019)","vec3(-.09,1.385,.37),.035,.027),cap(p,vec3(-.09,1.385,.37),vec3(.035,1.475,.565),.027,.017)")
sub("vec3(-.192,1.41,0),vec3(-.212,1.54,0),.044,.036)","vec3(-.192,1.41,0),vec3(-.208,1.52,0),.041,.034)")
sub("vec3 h=p-vec3(-.232,1.628,0.);","vec3 h=p-vec3(-.226,1.606,0.);")
sub("    res=U(res,vec2(hr,5.));\n  }\n  // ---------- he","    res=U(res,vec2(hr,5.));\n  }\n  p=p0;\n  // ---------- he")
sub("sph(p-vec3(.018,1.468,.585),.032),ell(p-vec3(-.004,1.478,.600),vec3(.030,.034,.024))","sph(p-vec3(.020,1.466,.580),.027),ell(p-vec3(.000,1.478,.596),vec3(.024,.030,.020))")
# --- the veil: a second sheer layer that streams behind her
sub("float tulle(vec3 p){vec3 q=toLocal(p);float b=max(length(q.xz)-1.15,q.y-1.2);if(b>.25)return b;return skirt(q,.055,1.7)*.45;}",
"""float veil(vec3 p){
  float s=clamp((1.655-p.y)/1.30,0.,1.);
  vec2 c=vec2(-.285,0.)+rot(-.95*s)*vec2(-.05-.60*pow(s,1.25),0.);
  vec2 k=rot(1.05*s)*(p.xz-c);
  float w=.055+.34*pow(s,.8);
  float fold=(.012+.055*s)*sin(k.y*(30.-12.*s)+TAU*T*2.+3.*s)+.05*s*sin(k.y*6.-TAU*T+2.*s)+k.y*k.y*(.9-.5*s);
  float d=abs(k.x-fold)-.0015;
  d=max(d,abs(k.y)-w);
  float yb=.36+.07*sin(k.y*9.+TAU*T);
  return max(max(d,p.y-1.655),yb-p.y);
}
float tulle(vec3 p){vec3 q=toLocal(p);float b=max(length(q.xz)-1.25,q.y-1.75);if(b>.25)return b;return min(skirt(q,.055,1.7)*.42,veil(q)*.45);}""")
sub("vec2 b=bcyl(ro,rd,1.3,-.01,1.2);if(b.y<0.)return -1.;\n  float t=b.x;b.y=min(b.y,tmax);for(int i=0;i<150;i++)","vec2 b=bcyl(ro,rd,1.35,-.01,1.75);if(b.y<0.)return -1.;\n  float t=max(b.x,t0);b.y=min(b.y,tmax);for(int i=0;i<220;i++)")
sub("float traceT(vec3 ro,vec3 rd,float tmax){","float traceT(vec3 ro,vec3 rd,float t0,float tmax){")
# --- light: strong from behind, very little from the front
sub("const vec3 LP=vec3(-1.55,6.4,-1.5);","const vec3 LP=vec3(-1.75,6.6,-2.3);")
sub("return smoothstep(.205,.155,c);","return smoothstep(.150,.128,c);")
sub("fill=vec3(1.,.70,.64)*.42,amb=vec3(.16,.045,.05);","fill=vec3(1.,.60,.54)*.085,amb=vec3(.050,.012,.016);")
sub("vec3 key=KEY*cn*3.0","vec3 key=KEY*cn*2.7")
sub("vec3 alb=vec3(.93,.66,.62);","vec3 alb=vec3(.93,.60,.56);")
sub("col+=vec3(1.,.50,.44)*.30*cn*pow(clamp(1.+dot(n,rd),0.,1.),1.6)*a;","{float thru=clamp(.55-.45*nl,0.,1.);col+=vec3(1.,.46,.40)*cn*(.20+.55*thru*smoothstep(.15,1.,sc.y))*a*(.35+.65*a);col+=vec3(1.,.62,.56)*.35*cn*pow(clamp(1.+dot(n,rd),0.,1.),1.8);}")
sub("col+=vec3(.8,.12,.14)*back*.30+vec3(1.,.55,.5)*bk2*.22;","col+=vec3(.8,.08,.10)*back*.20+vec3(1.,.5,.45)*bk2*.16;")
sub("vec3 alb=vec3(.86,.52,.40);","vec3 alb=vec3(.80,.44,.33);")
sub("vec3(.018,.014,.017)*(key*sh*max(nl,0.)*1.6+fill*2.+amb*3.)","vec3(.010,.006,.008)*(key*sh*max(nl,0.)*1.3+fill*2.+amb*3.)")
sub("rim*.30*cn*a)+vec3(.9,.14,.14)*(pow(back,2.)*.12+rim*back*.5)","rim*.34*cn*a)+vec3(.9,.08,.10)*(pow(back,2.)*.05+rim*back*.35)")
sub("vec3(.055,.024,.018)*","vec3(.022,.009,.008)*")
# --- backdrop: black, a breath of red haze
i=s.index("vec3 backdrop("); j=s.index("// scene without the beam")
s=s[:i]+"""vec3 backdrop(vec3 rd,vec3 ro){
  float t=(-4.2-ro.z)/rd.z;vec3 p=ro+rd*t;
  float g=exp(-pow(length((p.xy-vec2(.1,1.0))*vec2(.50,.46)),2.));
  float n=noise(p.xy*.9+vec2(.4*sin(TAU*T),.4*cos(TAU*T)))*.6+noise(p.xy*2.1-vec2(.3*cos(TAU*T),0.))*.4;
  return vec3(.110,.012,.018)*(.05+g*(.35+.9*n));
}

"""+s[j:]
# --- floor: black glass, one ring of light
i=s.index("  vec3 base=vec3(.20,.055,.055);"); j=s.index("  // polished: the couple mirrored")
s=s[:i]+"""  vec3 base=vec3(.060,.016,.018);
  vec3 col=base*(KEY*cn*2.6*sh*contact+vec3(.03,.006,.008));
  float w=.0055;float ring=smoothstep(w,0.,abs(r-1.62));
  float halo=exp(-abs(r-1.62)*16.);
  col+=vec3(1.,.60,.52)*(ring*1.7+halo*.13);
"""+s[j:]
sub("vec2 j=(h22(px+S*13.7)-.5)*.030;","vec2 j=(h22(px+S*13.7)-.5)*.022;")
sub("float fr=.10+.75*pow(1.-max(-rd.y,0.),4.);","float fr=.16+.80*pow(1.-max(-rd.y,0.),4.);")
i=s.index("  // the stage ends in the dark"); j=s.index("  return col;\n}\n\nvoid main")
s=s[:i]+"  col=mix(vec3(.006,.001,.002),col,smoothstep(3.4,1.9,r));\n"+s[j:]
sub("length(p.xz)<2.36?floorCol(p,ro,rd,px):vec3(.010,.001,.003)*exp(-.3*(length(p.xz)-2.3))","length(p.xz)<3.4?floorCol(p,ro,rd,px):vec3(.006,.001,.002)")
# two sheer layers
sub("vec3 veilOver(vec3 col,vec3 ro,vec3 rd,float tmax){\n  float t=traceT(ro,rd,tmax);\n  if(t>0.){","vec3 veilOver(vec3 col,vec3 ro,vec3 rd,float tmax){\n  float t=traceT(ro,rd,0.,tmax);\n  if(t>0.){")
sub("float al=mix(.10,.78,pow(e,1.7))*smoothstep(.05,.45,sc.y);","bool ve=veil(q)<.004;float al=ve?mix(.13,.72,pow(e,1.5)):mix(.10,.80,pow(e,1.7))*smoothstep(.05,.45,sc.y);")
sub("vec3 c=vec3(1.,.76,.71)*(KEY*cn*2.2*(.35+.65*abs(dot(n,L)))+vec3(.34,.20,.19)*(.5+.5*dot(n,normalize(vec3(-.75,.75,1.1)))));","vec3 c=vec3(1.,.70,.65)*(KEY*cn*1.9*(.35+.65*abs(dot(n,L)))+vec3(.07,.03,.03));")
sub("float g=glint(vec2(sc.x*26.,sc.y*60.),.22,n,rd);","float g=ve?0.:glint(vec2(sc.x*26.,sc.y*60.),.22,n,rd);")
# camera
sub("vec3 ro=vec3(0.,1.32,7.0),ta=vec3(0.,1.52,0.);","vec3 ro=vec3(0.,1.20,7.4),ta=vec3(0.,1.72,0.);")
sub("*.74);","*.76);")
# beam
i=s.index("    vec3 e=normalize(cross(a"); j=s.index("    float smoke=")
s=s[:i]+"""    float ang=acos(clamp(along/length(l),-1.,1.));
    float streak=.62+.55*smoothstep(.05,.128,ang)+.22*sin(ang*120.+1.5*sin(TAU*T))*sin(l.x*3.+TAU*T);
"""+s[j:]
sub("col+=vec3(1.,.60,.50)*acc*.135;","col+=vec3(1.,.56,.48)*acc*.135;")
sub("for(int k=0;k<3;k++){","for(int k=0;k<2;k++){")
sub("float on=step(.86,","float on=step(.90,")
sub("lit=.12+.9*cone(vec3(wp.xy,0.));","lit=.05+.8*cone(vec3(wp.xy,0.));")
sub("smoothstep(.10+.05*h.y,.0,d)*.55","smoothstep(.07+.04*h.y,.0,d)*.6")
open('dance.frag','w').write(s)
