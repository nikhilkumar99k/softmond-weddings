s=open('film.frag').read()
def r(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b)
r('float q=float(k)/4.;c+=','float q=(float(k)+jq)/4.;c+=')
r('vec4 c=vec4(0);for(int k=-4;k<=4;k++)','float jq=h21(gl_FragCoord.xy+S*3.7)-.5;vec4 c=vec4(0);for(int k=-4;k<=4;k++)')
r('float e=clamp(c.a-couple(h.xy+vec2(-.012,.016)).a,0.,1.);','float e=clamp(c.a-.5*(couple(h.xy+vec2(-.010,.020)).a+couple(h.xy+vec2(-.020,.034)).a),0.,1.);')
r('*e*.55*','*e*.20*smoothstep(.4,1.4,h.y)*')
r('q-1.62','q-1.52')
r('col=vec3(.052,.011,.014)*(vec3(1.,.8,.7)*cn*1.9','col=vec3(.040,.013,.014)*(vec3(1.,.8,.7)*cn*1.25')
r('cn=cone(p);\n','cn=cone(p);cn*=cn;\n')
open('film.frag','w').write(s)
