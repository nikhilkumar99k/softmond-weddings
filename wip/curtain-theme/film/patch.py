import re
s=open('film.frag').read()
a=s.index('vec4 couple(vec2 p){'); b=s.index('const vec3 LP=')
new='''vec4 slab(int i,vec2 p,float ph,float w,float dir){ // one hold, kept rigid: it narrows and slides as it turns away
  float s2=sin(ph);s2*=s2;float body=smoothstep(.75,1.25,p.y);
  float sc=mix(1.,mix(.90,.66,body),s2);float x=(p.x-dir*s2*mix(.03,.10,body))/sc;
  vec4 c=vec4(0);for(int k=-4;k<=4;k++){float q=float(k)/4.;c+=pose(i,vec2(x+q*w,p.y))*(1.-.75*q*q);}return c/6.1875;}
vec4 couple(vec2 p){
  int a,b;float ph,sp;turn(a,b,ph,sp);
  p.x-=.05*sin(TAU*T);p.y-=.012*(.5+.5*sin(TAU*8.*T))*smoothstep(0.,.8,p.y);
  float v=smoothstep(1.05,.05,p.y);                 // cloth: soft ripples, swinging out with the turn
  p.x+=v*v*(.016*sin(p.y*6.+TAU*4.*T)+.007*sin(p.y*13.-TAU*6.*T));p.x/=1.+.07*v*max(sp-1.,0.);
  float w=.115*smoothstep(.55,1.75,sp),m=smoothstep(PI*.5-.42,PI*.5+.42,ph);
  vec4 c=vec4(0);if(m<1.)c+=slab(a,p,ph,w,-1.)*(1.-m);if(m>0.)c+=slab(b,p,ph,w,1.)*m;
  float lum=dot(c.rgb,vec3(.3,.55,.15));vec2 g=p*vec2(30.,30.);vec2 id=floor(g);float tw=pow(.5+.5*sin(TAU*(floor(4.+h21(id)*8.)*T+h21(id+3.))),14.);
  vec2 gc=.5+.3*(h22(id+5.)-.5);float gl=step(.72,h21(id+9.))*tw*smoothstep(.16,0.,length(fract(g)-gc))*smoothstep(.34,.6,lum)*smoothstep(1.35,1.1,p.y);
  c.rgb+=vec3(1.,.93,.86)*gl*.8*c.a;return c;}

'''
s=s[:a]+new+s[b:]
s=s.replace('k=pow(k,vec3(2.05))*1.05;float cn=smoothstep(.27,.12,cang(p));k*=mix(vec3(.46,.33,.33),vec3(1.06,.93,.90),cn);return k;',
 'k=pow(k,vec3(2.05));k=mix(vec3(dot(k,vec3(.3,.59,.11))),k,.86);float cn=smoothstep(.27,.12,cang(p));k*=mix(vec3(.24,.17,.17),vec3(.56,.52,.51),cn);return k;')
s=s.replace('float ed=abs','float ed=abs')
s=s.replace('float cone(vec3 p){return smoothstep(.165,.140,cang(p));}','float cone(vec3 p){return smoothstep(.185,.085,cang(p));}')
s=s.replace('vec3(1.,.8,.7)*cn*2.4','vec3(1.,.8,.7)*cn*1.9*(.8+.4*noise(p.xz*3.))')
open('film.frag','w').write(s)
