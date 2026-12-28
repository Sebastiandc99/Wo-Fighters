"""The power line of Linares' fatality (mast and winch) and the human cigarette of Heraldo's.
Usage: python line.py [name ...]; then python pack.py --add <folder with the renders>
Every picture of the winch shares one framing, so the game can put half a body between its layers."""
from studio import *
from mathutils import noise as N
import random
want=sys.argv[1:]
def job(f):
    if not want or f.__name__ in want:f()
def timber(color=(.20,.125,.075),along='Z',scale=1):
    """Weathered pole: grey skin, open cracks along the grain, tar and dust."""
    m=Mat('timber');k={'Z':(7*scale,7*scale,.30),'X':(.30,7*scale,7*scale)}[along];grain=m.noise(2.6,12,.74,k,.8);fine=m.noise(11,9,.75,k);big=m.noise(.8,8,.68);crack=m.ramp(m.noise(1.7,6,.62,k,.35),(.475,0.),(.505,1.));crack2=m.ramp(m.noise(1.7,6,.62,k,.35),(.505,1.),(.535,0.))
    slit=m.math('SUBTRACT',1,m.math('MULTIPLY',crack,crack2))
    body=m.mix(m.ramp(grain,(.34,0.),(.68,1.)),tuple(c*.34 for c in color),color);grey=m.mix(m.ramp(fine,(.35,0.),(.7,1.)),(.15,.135,.12),(.36,.33,.295))
    col=m.mix(m.ramp(big,(.36,.15),(.66,.85)),body,grey)
    return m.set(color=m.mix(slit,(.012,.009,.007),col),rough=.93).bump(grain,.9,.06).bump(fine,.5,.025).bump(slit,.9,.05)
def zinc(rust=.42,scale=2.4):return rusty('zinc',.46,rust,scale,(.40,.41,.42))
def soil():
    m=Mat('soil');a=m.noise(2.2,10,.72);b=m.noise(14,9,.75);return m.set(color=m.mix(m.ramp(a,(.35,0.),(.7,1.)),(.085,.050,.032),(.27,.175,.115)),rough=.97).bump(b,.8,.05).bump(a,.8,.12)
def clod(r,at,mat,seed,flat_=.7):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=r,location=at);o=last();o.rotation_euler=(seed,seed*2.1,seed*.7)
    for v in o.data.vertices:
        d=N.noise(v.co*(1.7/r)+Vector((seed*7,0,0)))*.55+N.noise(v.co*(4.5/r)+Vector((0,seed*5,0)))*.22;v.co*=1+d;v.co.z*=flat_
    return finish(o,mat)
def sun(s,k=1):
    # The same low desert light as the arenas: warm from the upper left, cool fill, hot rim.
    light(s,(-6,-9,9),1500*k,1.6,(1,.90,.76));light(s,(7,-6,1),240*k,5,(.55,.70,1));light(s,(5,7,6),1500*k,1.5,(1,.78,.52))
@job
def mast():
    s=reset((640,1480),128,.1);sun(s,2.1);camera(s,(0,0,3.42),30,(-3,16),0,ortho=8.4)
    wood=timber();arm=timber((.23,.15,.09),'X');steel=zinc(.46,3);dark=zinc(.60,4);glaze=Mat('porcelain');gn=glaze.noise(5,8,.7);glaze.set(color=glaze.mix(glaze.ramp(gn,(.45,0.),(.8,.65)),(.15,.040,.018),(.16,.12,.09)),rough=glaze.ramp(gn,(.3,.12),(.8,.55)),coat=.6)
    bpy.ops.mesh.primitive_cylinder_add(vertices=72,radius=.27,depth=7.5,location=(0,0,3.3));o=last();bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.subdivide(number_cuts=1);bpy.ops.object.mode_set(mode='OBJECT')
    q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.035;bpy.ops.object.modifier_apply(modifier='r')
    for v in o.data.vertices:
        z=v.co.z;a=math.atan2(v.co.y,v.co.x);k=(1-.22*(z+3.75)/7.5)*(1+.045*N.noise(Vector((math.cos(a)*1.3,math.sin(a)*1.3,z*.45)))+.030*N.noise(Vector((math.cos(a)*6,math.sin(a)*6,z*.25))));v.co.x=v.co.x*k+.05*math.sin(z*.45);v.co.y*=k
    finish(o,wood)
    box((3.0,.24,.27),(.03,-.30,6.30),arm,.025);box((3.0,.24,.27),(.03,.30,6.30),arm,.025)
    for sd in (-1,1):
        box((.055,.02,1.25),(sd*.62+.03,-.44,5.86),steel,.006,turn=(0,sd*.86,0));x=sd*1.24+.03
        rod((x,-.30,6.42),(x,-.30,6.70),.035,dark,16);rod((x,-.30,6.10),(x,-.30,6.17),.06,dark,6,.01)
        for i,r in enumerate((.185,.165,.140)):
            rod((x,-.30,6.66+i*.13),(x,-.30,6.715+i*.13),r,glaze,48,.028,r2=r*.72);rod((x,-.30,6.71+i*.13),(x,-.30,6.79+i*.13),.085,glaze,32)
        ball(.085,(x,-.30,7.07),glaze,(1,1,.7),32);ring(.095,.018,(x,-.30,7.0),steel)
    for z in (6.30,5.42):
        ring(.262,.028,(.04,0,z),dark,scale=(1,1,2.2));rod((.03,-.52,z),(.03,-.28,z),.055,dark,6,.012)
    for i,z in enumerate((.95,1.45,1.95,2.45,2.95)):
        sd=-1 if i%2 else 1;rod((sd*.10,-.10,z),(sd*.50,-.14,z+.02),.028,dark,14);rod((sd*.49,-.14,z+.02),(sd*.50,-.14,z+.10),.028,dark,14)
    path([(.16,-.24,6.2),(.19,-.25,5.2),(.17,-.27,4.2)],.022,rubber());box((.40,.02,.46),(-.01,-.285,2.25),painted((.62,.42,.02),'plate',.42,.55,5,.8,(.20,.13,.08)),.012)
    bpy.ops.mesh.primitive_plane_add();o=last();me=o.data;me.clear_geometry();pts=[(.045,.17),(-.09,-.02),(-.01,-.02),(-.055,-.18),(.09,.035),(.01,.035)];me.from_pydata([(x-.01,-.299,2.25+z) for x,z in pts],[],[(0,1,2,5),(2,3,4,5)]);o.location=(0,0,0);finish(o,flat((.03,.028,.025),.8),smooth=False)
    # Driven into the ground: the earth it pushed up.
    e=soil();random.seed(4);clod(.62,(0,.05,-.36),e,3.3,.42)
    for i in range(46):
        a=random.random()*6.28;r=.34+random.random()**.8*.62;q=(.20-.13*(r-.3))*(.55+random.random()*.8);clod(max(.05,q),(math.cos(a)*r*1.12,math.sin(a)*r*.7,-.30+.22*(1-r)),e,i*1.37+1,.8)
    shoot('mast')
R=1.96
def winch_scene():
    s=reset((520,520),96,.1);sun(s,1.25);camera(s,(0,0,0),30,(-5,26),0,ortho=5.1);return s
def conductor():
    m=Mat('conductor');n=m.noise(9,8,.7);b=m.noise(1.6,6,.6);return m.set(color=m.mix(m.ramp(b,(.4,0.),(.75,.7)),m.mix(m.ramp(n,(.35,0.),(.7,1.)),(.16,.16,.165),(.46,.465,.47)),(.19,.12,.075)),metal=.75,rough=.48).bump(n,.4,.02)
def flange(y,steel,dark,turn=0,back=False):
    ring(R,.12,(0,y,0),steel,(math.pi/2,0,0),(1,1,1.25));ring(R-.13,.045,(0,y,0),dark,(math.pi/2,0,0))
    for i in range(6):
        a=i*math.pi/3+turn;c,z=math.cos(a),math.sin(a);m=Vector((c*1.13,y,z*1.13))
        box((1.62,.10,.20),m,steel,.02,turn=(0,-a,0));box((1.62,.20,.05),m+Vector((0,-.03,0)),steel,.012,turn=(0,-a,0))
        if not back:
            for r in (1.78,.62):rod((c*r,y-.16,z*r),(c*r,y-.02,z*r),.058,dark,6,.01)
    rod((0,y-.07,0),(0,y+.07,0),.56,steel,64,.03)
    if not back:
        rod((0,y-.24,0),(0,y,0),.30,dark,48,.04);rod((0,y-.34,0),(0,y-.2,0),.13,dark,6,.02)
        for i in range(6):a=i*math.pi/3+turn+.52;rod((math.cos(a)*.43,y-.12,math.sin(a)*.43),(math.cos(a)*.43,y-.02,math.sin(a)*.43),.048,dark,6,.01)
@job
def winch():
    s=winch_scene();steel=zinc(.44);dark=zinc(.58,4);cable=conductor()
    flange(.72,steel,dark,.3,True);rod((0,-.66,0),(0,.70,0),1.06,dark,72)
    for layer,(r,n) in enumerate(((1.12,11),(1.23,10))):
        for i in range(n):ring(r,.062,(0,-.58+.06*layer+i*.118,0),cable,(math.pi/2+.012*(-1)**i,0,.012*(i%3-1)))
    # What holds and turns it: bearing plate, gearbox and motor behind the wheel.
    green=painted((.10,.15,.13),'gear',.42,.55,3,.8);box((1.0,.16,1.5),(.0,1.02,0),dark,.03);box((1.25,.62,1.0),(.15,1.42,-.62),green,.09);rod((.6,1.42,-.75),(1.78,1.42,-.75),.36,green,40,.05)
    for i in range(5):rod((.95+i*.13,1.42,-.75),(.99+i*.13,1.42,-.75),.42,green,40)
    shoot('winch')
@job
def wheels():
    # One spoke's turn in six pictures: the light stays put while the wheel goes round.
    for k in range(6):
        s=winch_scene();steel=zinc(.44);dark=zinc(.58,4);flange(-.76,steel,dark,-k*math.pi/18);shoot(f'wheel{k}')
def flesh():
    m=Mat('flesh');big=m.noise(2.0,10,.72,(1,1,1),1.4);fine=m.noise(12,9,.75);return m.set(color=m.mix(m.ramp(big,(.42,0.),(.63,1.)),(.16,.004,.006),m.mix(m.ramp(fine,(.42,0.),(.72,1.)),(.36,.018,.020),(.60,.30,.22))),rough=.18,coat=1.).bump(fine,.7,.05).bump(big,.8,.12)
@job
def mince():
    # What is left of him around the drum, between its two wheels.
    s=winch_scene();f=flesh();random.seed(9);cloth=[(.42,.36,.02),(.02,.035,.07)]
    bpy.ops.mesh.primitive_torus_add(major_radius=1.40,minor_radius=.25,major_segments=220,minor_segments=56,rotation=(math.pi/2,0,0));o=last();bpy.ops.object.transform_apply(rotation=True)
    for v in o.data.vertices:v.co.y*=2.0;d=N.noise(v.co*1.9)*.62+N.noise(v.co*5.2)*.26+N.noise(v.co*13)*.09;c=Vector((v.co.x,0,v.co.z)).normalized();v.co+=(v.co-c*1.40)*d+c*d*.16
    finish(o,f)
    for i in range(9): # rags of his clothes, pressed into it
        a=random.random()*6.28;m=Mat('rag');n=m.noise(3,8,.7);w=cloth[i%2];m.set(color=m.mix(m.ramp(n,(.42,0.),(.60,1.)),w,(.13,.004,.006)),rough=.6).bump(m.noise(9,8,.7),.8,.08);path([(math.cos(a+q*.20)*(1.60+.10*math.sin(q*2+i)),-.42+.12*q*(-1)**i+random.random()*.05,math.sin(a+q*.20)*(1.60+.10*math.sin(q*2+i))) for q in range(5)],.085,m)
    b=Mat('ivory');bn=b.noise(6,8,.7);b.set(color=b.mix(b.ramp(bn,(.45,0.),(.65,1.)),(.66,.56,.42),(.24,.02,.015)),rough=.4,coat=.5)
    for i in range(6):a=i*1.05+.4;c=Vector((math.cos(a),0,math.sin(a)));t=Vector((-math.sin(a),0,math.cos(a)));p=c*1.58+Vector((0,-.40,0));rod(p-t*.26,p+t*.30+c*.14,.05,b,20);ball(.085,p+t*.30+c*.14,b,detail=24)
    shoot('mince')
def paper(name,blood,wrinkle,scale):
    m=Mat(name);a=m.noise(scale,9,.66,(.5,1,1),.6);f=m.noise(26,8,.7);soak=m.noise(1.55,10,.68,(1.0,1.2,1.2),.5);halo=m.noise(1.55,10,.68,(1.0,1.2,1.2),.5)
    x=m.n.new('ShaderNodeSeparateXYZ');m.l.new(m.c.outputs['Object'],x.inputs[0])
    clean=m.mix(m.ramp(a,(.30,.55),(.62,0.)),(.80,.775,.72),(.50,.455,.38))
    col=clean
    if blood:col=m.mix(m.ramp(halo,(.505,0.),(.545,.75)),col,(.52,.10,.075));col=m.mix(m.ramp(soak,(.535,0.),(.575,1.)),col,m.mix(m.ramp(f,(.3,0.),(.75,1.)),(.16,.004,.006),(.33,.012,.014)))
    return m.set(color=col,rough=m.mix(m.ramp(soak,(.55,0.),(.60,1.)),.86,.30) if blood else .86,sub=.08).bump(a,wrinkle,.06).bump(f,.18,.01)
def cork():
    m=Mat('cork');a=m.noise(7,9,.75);v=m.noise(24,6,.8);return m.set(color=m.mix(m.ramp(a,(.40,0.),(.62,1.)),(.46,.235,.085),m.mix(m.ramp(v,(.5,0.),(.62,1.)),(.66,.40,.17),(.27,.115,.035))),rough=.72).bump(v,.2,.01)
def tube(length,r,mat,seed,crumple,spiral,x0=None):
    n,k=260,112;x0=-length/2 if x0 is None else x0;v=[];f=[]
    for i in range(n+1):
        x=x0+length*i/n
        for j in range(k):
            a=j/k*2*math.pi;p=Vector((x*1.3,math.cos(a)*1.4,math.sin(a)*1.4+seed));u=((x-x0)*spiral-a/(2*math.pi))%1
            d=1+crumple*(N.noise(p*1.1)*.9+abs(N.noise(p*2.7))*.55)+(.035*(1-u)**6 if spiral else 0);v.append((x,math.cos(a)*r*d+crumple*.35*r*N.noise(Vector((x*.8,seed,0))),math.sin(a)*r*d+crumple*.35*r*N.noise(Vector((x*.8,0,seed)))))
    for i in range(n):
        for j in range(k):f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    f+= [tuple(range(k))[::-1],tuple(n*k+j for j in range(k))]
    me=bpy.data.meshes.new('t');me.from_pydata(v,[],f);o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o);return finish(o,mat)
@job
def cigarettes():
    # The parcel as it is rolled (wide) and once it has been wrung out (thin), clean and soaked.
    for name,r,crumple,spiral,blood in (('parcel0',1.0,.055,1.15,0),('parcel1',1.0,.10,1.15,1),('human0',.27,.09,.62,0),('human1',.27,.10,.62,1)):
        L=4.8;s=reset((960,round(960*(2*r*1.16)/L)),88,.05);light(s,(-3,-6,8),900,3,(1,.93,.82));light(s,(5,-7,0),170,4,(.62,.75,1));light(s,(2,5,5),700,2,(1,.82,.6));camera(s,(0,0,0),30,(0,0),0,ortho=L)
        cut=L*.215;tube(L-cut-.02,r*.985,paper(name,blood,.75,2.6 if r>.5 else 4.5),3+blood,crumple,spiral,-L/2+cut);tube(cut+.04,r,cork(),1,crumple*.35,0,-L/2+.01);shoot(name)
@job
def ember():
    s=reset((300,300),110,.1);light(s,(-3,-6,8),420,3,(1,.93,.82));light(s,(4,-5,1),90,3,(.6,.75,1));camera(s,(0,0,0),30,(0,0),0,ortho=2.6)
    m=Mat('ember');a=m.noise(2.3,10,.74,distort=.7);b=m.noise(9,9,.76);x=m.n.new('ShaderNodeSeparateXYZ');m.l.new(m.c.outputs['Object'],x.inputs[0]);q=m.math('ADD',x.outputs['X'],m.math('MULTIPLY',m.math('SUBTRACT',a,.5),1.5))
    hot=m.math('MULTIPLY',m.ramp(q,(.0,0.),(.18,1.)),m.ramp(b,(.44,1.),(.60,.04)));ash=m.mix(m.ramp(b,(.35,0.),(.7,1.)),(.055,.050,.048),(.42,.40,.385))
    m.set(color=m.mix(m.ramp(q,(-.0,0.),(.12,1.)),(.018,.012,.010),ash),rough=.95,emit=m.mix(m.ramp(b,(.30,1.),(.52,0.)),(.80,.030,.001),(1.,.20,.012)),power=m.math('MULTIPLY',hot,2.6)).bump(a,.9,.14).bump(b,.9,.06)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=160,ring_count=100);o=last()
    for v in o.data.vertices:v.co.x=v.co.x*(.62 if v.co.x>0 else .5);v.co*=1+N.noise(v.co*2.1)*.20+N.noise(v.co*6)*.09
    finish(o,m);shoot('ember')
