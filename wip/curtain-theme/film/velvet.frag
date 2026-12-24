#version 300 es
precision highp float;precision highp sampler2D;
uniform vec2 R;uniform float T;uniform vec2 J;uniform float S;uniform sampler2D P0,P1,P2,P3,RA;out vec4 o;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fold(vec2 p){ // the depth of the cloth: pleats that wander a little as they fall
  float w=.10*sin(p.y*.9+1.3)+.05*sin(p.y*2.3+p.x*3.);float x=p.x+w*.35+.05*(noise(vec2(p.x*2.,p.y*.5))-.5);
  float a=x*26.+2.2*sin(x*4.1+.6)+1.1*noise(vec2(x*5.,2.));float s=.5+.5*sin(a);
  float d=pow(s,.75);d+=.22*sin(a*2.+.8+.5*sin(p.y*1.1))*(.4+.6*noise(vec2(x*7.,p.y*.7)));d+=.05*noise(vec2(x*46.,p.y*1.3));return d;}
void main(){vec2 uv=(gl_FragCoord.xy+J)/R.y;vec2 p=uv*2.;float e=.004;
  float h=fold(p),hx=(fold(p+vec2(e,0.))-fold(p-vec2(e,0.)))/(2.*e),hy=(fold(p+vec2(0.,e))-fold(p-vec2(0.,e)))/(2.*e);
  vec3 n=normalize(vec3(-hx*.052,-hy*.052,1.)),l=normalize(vec3(-.55,.5,.62)),v=vec3(0,0,1);
  float dif=max(dot(n,l),0.),rim=pow(1.-max(n.z,0.),1.4),occ=smoothstep(-.25,1.05,h);
  vec3 deep=vec3(.050,.002,.006),mid=vec3(.33,.012,.026),hi=vec3(.86,.10,.115);
  vec3 c=mix(deep,mid,occ*(.25+.95*dif));c+=hi*rim*(.10+.75*dif)*occ*.62;               // velvet glows where it turns away
  c+=hi*.10*pow(occ,5.)*smoothstep(.6,1.,dif);
  c*=.90+.16*noise(gl_FragCoord.xy*.55+S)+.05*noise(p*vec2(3.,2.));                          // the nap
  float y=uv.y;c*=mix(.30,1.,smoothstep(0.,.34,y))*mix(1.,.55,smoothstep(.72,1.,y));
  c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);o=vec4(pow(c,vec3(1./2.2)),1.);}
