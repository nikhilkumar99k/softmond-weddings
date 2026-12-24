s=open('dance.v3.frag').read()
def sub(a,b):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a)); s=s.replace(a,b,1)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
sub("bool ve=veil(q)<.004;","bool ve=veil(q)<skirt(q,.055,1.7);")
# floor only in front of the back wall
sub("float tf=rd.y<0.?-ro.y/rd.y:1e3;","float tf=rd.y<0.?-ro.y/rd.y:1e3;float tw=(-4.2-ro.z)/rd.z;")
sub("if(tf<14.){vec3 p=ro+rd*tf;col=length(p.xz)<3.6?floorCol(p,ro,rd,px):backdrop(vec3(rd.x,.02,rd.z),ro)*.8;tmax=tf;}","if(tf<tw){col=floorCol(ro+rd*tf,ro,rd,px);tmax=tf;}")
sub("col=mix(backdrop(vec3(rd.x,.02,rd.z),ro)*.8,col,smoothstep(3.6,1.7,r));","col*=smoothstep(5.4,2.2,r)*.85+.15;")
# softer key so the folds read; cooler shadows in the chapel
sub("vec3 key=KEY*cn*2.7","vec3 key=KEY*cn*(V==2?2.1:1.75)")
sub("amb=vec3(.050,.012,.016);","amb=V==1?vec3(.022,.026,.060):vec3(.050,.012,.016);if(V==1)fill=vec3(.55,.62,1.)*.10;")
sub("*cn*(.20+.55*thru","*cn*(.09+.46*thru")
sub("vec3 alb=vec3(.80,.44,.33);","vec3 alb=V==2?vec3(.74,.43,.27):vec3(.84,.54,.42);")
sub("fill*(fl+wr*.4)*1.4*a","fill*(fl+wr*.4)*2.4*a")
sub("pow(max(dot(n,H),0.),10.)*.13*sh*cn+rim*.34*cn*a","pow(max(dot(n,H),0.),12.)*.06*sh*cn+rim*.26*cn*a")
sub("vec3(1.,.75,.68)*pow(max(dot(n,HF),0.),8.)*.022","vec3(1.,.75,.68)*pow(max(dot(n,HF),0.),8.)*.006")
# zari less hot
sub("alb=mix(alb,vec3(1.,.58,.20),gb*.85);","alb=mix(alb,vec3(.78,.40,.11),gb*.85);")
sub("(vec3(.62,.03,.03)+vec3(.4,.22,.06)*gb)","(vec3(.62,.03,.03)+vec3(.16,.10,.02)*gb)") if "(vec3(.62,.03,.03)+vec3(.4,.22,.06)*gb)" in s else sub("vec3(.62,.03,.03)+vec3(.4,.22,.06)*gb","vec3(.62,.03,.03)+vec3(.16,.10,.02)*gb")
# the tail of the safa lies on his back
sub("vec3 tl=p-vec3(.265+.05*sin(p.y*5.+TAU*T),0.,.02*sin(p.y*7.-TAU*T));","vec3 tl=p-vec3(mix(.318,.262,smoothstep(1.46,1.66,p.y))+.008*sin(p.y*9.+TAU*T),0.,.018*sin(p.y*7.-TAU*T));")
sub("max(max(abs(tl.x)-.006,","max(max(abs(tl.x)-.010,")
# garlands: thick, soft, drawn to the sides so the names stay clear
cut("  float x=p.x*2.6;float id=floor(x);","  return c;\n#else","""  for(int k=0;k<2;k++){
    float fr=k==0?1.55:2.35;float x=p.x*fr+.37*float(k);float id=floor(x);float hh=h21(vec2(id,3.+float(k)));
    float len=(k==0?1.75:2.7)+.8*hh+3.4*exp(-p.x*p.x*.62);
    float sway=.05*sin(TAU*T+id*1.3)*(6.-p.y)*.22;float fx=(fract(x)-.5)/fr+sway*.3;
    float fy=p.y*7.5+hh*5.;float by=fract(fy)-.5;float w=k==0?.074:.050;
    float bead=smoothstep(w*1.25,w*.35,length(vec2(fx,by/7.5*.62)));
    vec3 mg=mix(vec3(.85,.24,.02),vec3(1.,.50,.05),h21(vec2(id,floor(fy))));
    c+=mg*bead*step(len,p.y)*(k==0?.20:.07)*(.35+.65*smoothstep(1.8,5.,p.y));
    vec2 lq=vec2(fx,p.y-len+.10);float fk=.85+.15*sin(TAU*(6.+mod(id,4.))*T+id);
    c+=vec3(1.,.50,.15)*fk*(k==0?1.:.45)*(.8*exp(-dot(lq,lq)*700.)+.10*exp(-dot(lq,lq)*34.));
  }
""")
# chapel: the window sits behind, quieter, so white names read on top
sub("*(.35+.9*n)*.62;","*(.30+.8*n)*.36;")
sub("smoothstep(.012,0.,cr)*.75","smoothstep(.012,0.,cr)*.60")
open('dance.frag','w').write(s)
