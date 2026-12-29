"""The concrete mixer truck of Peluche's short finisher: rig, turning drum (outside
and cut open), wheel, chute and the concrete before and after swallowing somebody.
Usage: PROPS_OUT=folder python mixer.py [name ...]; then python pack-mixer.py <folder>
One unit is one metre of truck; its rear is at x=0 and the ground at z=0. Every
layer of the truck shares one framing, so the game can put a body between them."""
from studio import *
from mathutils import noise as N
import random
want=sys.argv[1:]
def job(f):
    if not want or f.__name__ in want:f()
PX=150;FRAME=(-.5,8.5,-.12,4.28)  # x0,x1,z0,z1 of the shared framing
YAW,PITCH=-9,3
C=Vector((2.95,0,2.52));TILT=math.radians(12.5);E1=Vector((math.cos(TILT),0,-math.sin(TILT)));E2=Vector((0,-1,0));E3=Vector((math.sin(TILT),0,math.cos(TILT)))
PROFILE=((-2.15,.50),(-2.02,.52),(-1.10,.86),(-.30,1.13),(.05,1.17),(.80,1.17),(1.45,1.00),(1.95,.76),(2.12,.60))
FRAMES=8 # frames of half a turn: the drum repeats itself every 180 degrees
def radius(s):
    for (a,p),(b,q) in zip(PROFILE,PROFILE[1:]):
        if s<=b:return p+(q-p)*max(0,(s-a)/(b-a))
    return PROFILE[-1][1]
def at(s,r,a):return C+E1*s+(E2*math.cos(a)+E3*math.sin(a))*r
def stage(samples=72,k=1.0):
    x0,x1,z0,z1=FRAME;s=reset((round((x1-x0)*PX),round((z1-z0)*PX)),samples,.05)
    m=((x0+x1)/2,0,(z0+z1)/2);light(s,(-5,-10,11),3300*k,2.2,(1,.90,.76),(3,0,2));light(s,(9,-9,2),700*k,6,(.55,.70,1),(4,0,2));light(s,(7,8,9),3000*k,2,(1,.78,.52),(3,0,2));light(s,(-7,-1,3),500*k,3,(1,.86,.7),(1,0,2))
    camera(s,m,40,(PITCH,YAW),0,ortho=x1-x0);return s
def hidden(o):o.visible_camera=False;return o
def mesh(name,v,f,mat,smooth=True):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return finish(o,mat,smooth)
def attribute(o,values):
    a=o.data.attributes.new('sym','FLOAT_VECTOR','POINT')
    for q,v in zip(a.data,values):q.vector=v
class Skin(Mat):
    """Material that reads its noise from a stored coordinate, so the picture closes on itself."""
    def __init__(self,name):
        super().__init__(name);a=self.n.new('ShaderNodeAttribute');a.attribute_name='sym';self.a=a
        class Sockets:outputs={'Object':a.outputs['Vector']}
        self.c=Sockets
def crusted(m,paint,scale=1.5,rear=True):
    # Concrete that dried on it, thicker towards the mouth, over scratched paint and rust.
    big=m.noise(scale,10,.70);fine=m.noise(scale*7,9,.74);speck=m.noise(scale*16,6,.7)
    dirt=m.ramp(big,(.40,0.),(.72,.75));col=m.mix(dirt,paint,tuple(c*.42+.03 for c in paint))
    rust=m.math('MULTIPLY',m.ramp(fine,(.60,0.),(.66,1.)),m.ramp(big,(.45,0.),(.60,1.)));col=m.mix(rust,col,m.mix(m.ramp(speck,(.4,0.),(.6,1.)),(.09,.030,.012),(.30,.11,.04)))
    q=fine
    if rear:
        x=m.n.new('ShaderNodeSeparateXYZ');m.l.new(m.c.outputs['Object'],x.inputs[0]);q=m.math('ADD',fine,m.math('MULTIPLY',m.math('ADD',x.outputs['X'],.6),-.13))
    crust=m.ramp(q,(.60,0.),(.635,1.));col=m.mix(crust,col,m.mix(m.ramp(speck,(.35,0.),(.65,1.)),(.24,.23,.21),(.52,.51,.48)))
    m.set(color=col,rough=m.mix(crust,m.ramp(big,(.3,.30),(.7,.62)),.95),coat=m.mix(crust,.3,0.));return m.bump(crust,.8,.03).bump(speck,.18,.012).bump(fine,.15,.02)
def steelwork(color,name='work'):return crusted(Mat(name),color,1.6,False)
def drum(phase,camera_=True):
    white=crusted(Skin('white'),(.74,.73,.69));blue=crusted(Skin('blue'),(.035,.115,.33));n,k=150,144;twist=1.05;v=[];sym=[]
    for i in range(n+1):
        s=-2.15+4.27*i/n;r=radius(s)+(.018 if any(abs(s-p[0])<.022 for p in PROFILE[2:7]) else 0)
        for j in range(k):
            a=j/k*2*math.pi+s*twist;v.append(at(s,r,a+phase));sym.append((s*1.25,r*math.cos(2*a)*.9,r*math.sin(2*a)*.9))
    groups=([],[])
    for i in range(n):
        for j in range(k):groups[1 if (j%(k//2))<k*.115 else 0].append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    out=[]
    for f,m in zip(groups,(white,blue)):o=mesh('drum',v,f,m);attribute(o,sym);out.append(o)
    # Track ring, front cap, mouth rim and the inspection hatch with its bolts (one on each side).
    dark=rusty('ring',.35,.52,3)
    def band(s0,s1,r,m):
        q=[];kk=96
        for s,rr in ((s0,radius(s0)-.02),(s0,r),(s1,r),(s1,radius(s1)-.02)):q+=[at(s,rr,j/kk*2*math.pi) for j in range(kk)]
        out.append(mesh('band',q,[(i*kk+j,i*kk+(j+1)%kk,(i+1)*kk+(j+1)%kk,(i+1)*kk+j) for i in range(3) for j in range(kk)],m,False))
    band(-1.36,-1.20,.93,dark);band(-2.17,-2.08,.575,dark);band(1.98,2.14,.80,dark)
    out.append(mesh('cap',[at(2.12,.6,j/64*2*math.pi) for j in range(64)],[tuple(range(64))],dark))
    for half in (0,math.pi):
        a0=phase+half+1.7+.45*twist;plate=[]
        for s,da in ((.20,-.20),(.20,.20),(.72,.20),(.72,-.20)):plate+=[at(s,radius(s)-.01,a0+da),at(s,radius(s)+.045,a0+da)]
        out.append(finish(mesh('hatch',plate,[(1,3,5,7),(0,1,3,2),(2,3,5,4),(4,5,7,6),(6,7,1,0)],dark,False),bevel=.012))
        for s in (.25,.46,.67):
            for da in (-.17,.17):out.append(ball(.026,at(s,radius(s)+.05,a0+da),dark,detail=12))
    if not camera_:[hidden(o) for o in out]
    return out
def inside(phase):
    """The far half of the drum, as if the near one were not there: worn steel, two spiral blades."""
    m=crusted(Mat('wall'),(.20,.185,.17),1.4,False);edge=flat((.62,.60,.56),.35,.9,'edge');blade=rusty('blade',.36,.44,2.6,(.42,.41,.40));n,k=110,72;v=[]
    for i in range(n+1):
        s=-2.15+4.27*i/n
        for j in range(k+1):v.append(at(s,radius(s),math.pi/2+math.pi*j/k))
    f=[(i*(k+1)+j,i*(k+1)+j+1,(i+1)*(k+1)+j+1,(i+1)*(k+1)+j) for i in range(n) for j in range(k)];mesh('wall',v,f,m)
    f=[];mesh('cap',[at(2.12,.6,math.pi/2+math.pi*j/40) for j in range(41)],[tuple(range(41))],m)
    for side in (math.pi/2,-math.pi/2): # the sawn edge of the shell
        q=[]
        for i in range(n+1):s=-2.15+4.27*i/n;q+=[at(s,radius(s)-.012,side)+Vector((0,-.012,0)),at(s,radius(s)+.05,side)+Vector((0,-.012,0))]
        mesh('edge',q,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],edge,False)
    for start in (0,math.pi):
        n2=760;v=[];ok=[]
        for i in range(n2+1):
            s=-2.05+4.05*i/n2;a=phase+start+s*2.75;R=radius(s)-.01;h=min(.50,R*.46)
            v+=[at(s,R,a),at(s-.05,R-h*.55,a),at(s-.02,R-h,a),at(s+.10,R-h-.015,a)];ok.append(math.cos(a)<.03)
        f=[(4*i+j,4*i+j+1,4*i+j+5,4*i+j+4) for i in range(n2) if ok[i] and ok[i+1] for j in range(3)];o=mesh('blade',v,f,blade);q=o.modifiers.new('t','SOLIDIFY');q.thickness=.035;q.offset=0
BLUE=(.040,.125,.34)
def near(p):return Vector(p)
def fender(x,r,mat,dark):
    v=[];f=[];n=26
    for i in range(n+1):
        a=math.radians(8+164*i/n);c=Vector((x+math.cos(a)*r,0,.56+math.sin(a)*r));v+=[c+Vector((0,-1.24,0)),c+Vector((0,-.62,0))]
    f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)];o=mesh('fender',v,f,mat);q=o.modifiers.new('t','SOLIDIFY');q.thickness=.035
def hopper(blue,steel,far):
    # A steel funnel over the mouth: what falls in slides down to the drum.
    top=[(-.16,3.98),(1.12,3.98)];bottom=[(.42,3.04),(1.02,3.04)];W,w=.74,.40;v=[];n=28
    def rim(x0,x1,y,z,a):
        cx,rx=(x0+x1)/2,(x1-x0)/2;c,q=math.cos(a),math.sin(a);e=.42;return Vector((cx+rx*math.copysign(abs(c)**e,c),y*math.copysign(abs(q)**e,q),z))
    lo,hi=(0,math.pi) if far else (math.pi,2*math.pi)
    for i in range(n+1):
        a=lo+(hi-lo)*i/n
        for t in (0,.12,.5,1):
            p=rim(-.16,1.12,W,3.98,a).lerp(rim(.42,1.02,w,3.04,a),max(0,(t-.12)/.88));p.z=3.98 if t==0 else p.z-.10*(1-t);v.append(p)
    o=mesh('hopper',v,[(4*i+j,4*i+j+1,4*i+j+5,4*i+j+4) for i in range(n) for j in range(3)],blue);q=o.modifiers.new('t','SOLIDIFY');q.thickness=.03;q.offset=1
    path([rim(-.18,1.14,W+.02,3.98,lo+(hi-lo)*i/20) for i in range(21)],.032,steel)
@job
def back():
    s=stage(96);dark=painted((.045,.047,.052),'chassis',.46,.5,2.5,.8);blue=steelwork(BLUE);steel=rusty('steel',.42,.50,2.4);tyre=rubber()
    for y in (-.46,.46):box((7.4,.10,.28),(4.15,y,1.10),dark,.02)
    for x in (.62,1.5,2.35,3.2,4.1,4.9,6.0):box((.09,.92,.20),(x,0,1.10),dark,.01)
    # Side guard, air tanks and battery box between the axles and the cab.
    for x in (4.55,5.15):rod((x,-.95,.86),(x+.46,-.95,.86),.20,steel,48,.05)
    box((.62,.45,.50),(5.95,-.88,.82),dark,.03);box((1.55,.03,.10),(4.95,-1.16,.60),steel,.01);box((1.55,.03,.10),(4.95,-1.16,.42),steel,.01)
    for x in (4.3,5.6):box((.06,.06,.62),(x,-1.12,.72),dark,.01)
    # Front pedestal: gearbox that turns the drum.
    for y in (-.62,.62):path([(4.72,y,1.2),(4.98,y*.8,1.7),(5.12,y*.55,2.05)],.075,blue);path([(5.55,y,1.2),(5.36,y*.8,1.7),(5.26,y*.55,2.05)],.075,blue)
    box((.62,1.0,.12),(5.12,0,1.62),blue,.02);g=at(2.38,0,0);rod(at(2.10,0,0),at(2.62,0,0),.44,steel,48,.05);rod(at(2.55,0,0),at(2.86,0,0),.26,dark,32,.03)
    for i in range(10):a=i*.628;rod(at(2.60,.36,a),at(2.66,.36,a),.035,steel,6)
    path([(5.4,-.3,1.95),(5.6,-.5,1.5),(5.3,-.62,1.15)],.030,tyre);path([(5.45,-.2,1.9),(5.75,-.55,1.6),(5.6,-.62,1.12)],.030,tyre)
    # Water tank, with its gauge and straps.
    tank=crusted(Mat('tank'),(.66,.66,.63),2,False);bpy.ops.mesh.primitive_cylinder_add(radius=.36,depth=1.36,vertices=72,location=(5.92,-.42,2.02));finish(last(),tank,bevel=.09,segments=6)
    for z in (1.62,2.42):ring(.365,.022,(5.92,-.42,z),steel,scale=(1,1,1.6))
    path([(5.62,-.70,1.45),(5.60,-.74,2.0),(5.62,-.70,2.6)],.022,flat((.30,.42,.50),.08));path([(5.92,-.42,1.34),(5.7,-.6,1.25),(5.2,-.62,1.28),(3.6,-.58,1.32),(1.2,-.6,1.40)],.028,steel)
    # Cab.
    cab=crusted(Mat('cab'),(.70,.69,.65),1.2,False);glass=Mat('glass').set(color=(.006,.009,.012),rough=.22,coat=.3)
    box((1.72,2.3,1.28),(7.28,0,1.44),cab,.10,segments=5);box((1.55,2.2,1.05),(7.20,0,2.52),cab,.20,segments=6);box((1.60,2.1,.10),(7.18,0,3.06),cab,.05)
    box((.72,.05,.62),(7.38,-1.095,2.50),glass,.10);box((.30,.05,.50),(6.74,-1.095,2.50),glass,.08)
    for x in (6.98,7.86):box((.016,.03,1.9),(x,-1.145,1.95),dark,.002)
    box((.20,.05,.05),(7.12,-1.17,1.92),dark,.015);box((.50,.40,.10),(7.42,-1.05,.62),dark,.02);box((.30,2.4,.42),(8.12,0,.72),dark,.06);box((1.75,.03,.16),(7.28,-1.155,1.42),steelwork(BLUE,'band'),.004)
    path([(7.92,-1.1,2.95),(8.10,-1.32,2.9),(8.08,-1.36,2.3),(7.92,-1.12,2.2)],.022,dark);box((.08,.22,.50),(8.10,-1.36,2.60),dark,.03);rod((6.28,-.86,1.3),(6.28,-.86,3.28),.075,steel,32);rod((6.28,-.86,2.2),(6.28,-.86,2.9),.12,steel,32,.02)
    # Rear: far post, bumper, lamps and the far wall of the hopper.
    path([(.98,.66,1.2),(.90,.62,2.0),(.80,.52,2.75)],.085,blue);path([(1.62,.66,1.2),(1.35,.62,2.0),(1.16,.52,2.62)],.075,blue)
    hopper(blue,steel,True)
    drum(0,False)
    shoot('back')
@job
def front():
    s=stage(96);blue=steelwork(BLUE);dark=painted((.045,.047,.052),'chassis',.46,.5,2.5,.8);steel=rusty('steel',.42,.50,2.4);yellow=painted((.72,.40,.02),'yellow',.40,.45,3,.8)
    hopper(blue,steel,False)
    path([(.98,-.70,1.2),(.90,-.66,2.0),(.80,-.60,2.75)],.085,blue);path([(1.66,-.70,1.2),(1.36,-.66,2.0),(1.14,-.60,2.66)],.075,blue)
    box((.70,.09,.10),(1.22,-.69,1.92),blue,.015,turn=(0,.10,0));rod((1.70,-.86,1.62),(1.70,-.52,1.62),.15,steel,40,.03)
    box((.16,.10,.95),(.47,-.62,3.32),blue,.01,turn=(0,-.5,0))
    # Collector under the mouth: it feeds the chute.
    v=[];n=22
    for i in range(n+1):
        a=math.pi*i/n
        for x,z,r in ((.86,2.72,.60),(.62,2.30,.42),(.42,2.02,.27)):v.append((x-.30*math.sin(a)*r,-math.cos(a)*r,z-(.10 if r<.3 else 0)*math.sin(a)))
    o=mesh('collector',v,[(3*i+j,3*i+j+1,3*i+j+4,3*i+j+3) for i in range(n) for j in range(2)],blue);q=o.modifiers.new('t','SOLIDIFY');q.thickness=.03
    rod((.50,0,1.30),(.50,0,1.96),.09,dark,32);ring(.17,.04,(.50,0,1.96),steel);path([(.62,-.50,1.25),(.42,-.36,1.55),(.36,-.20,1.86)],.040,steel)
    # Mudguards, tail lamp, plate, hazard bars.
    for x in (1.62,2.98):fender(x,.68,dark,dark)
    box((.10,2.3,.34),(.36,0,.98),dark,.02);red=flat((.50,.008,.010),.22,0,'lamp',.35)
    for i in range(4):box((.02,.17,.24),(.300,-1.02+i*.30,.98),yellow if i%2 else red,.004)
    box((.05,.22,.14),(.31,-.98,1.24),red,.02);box((.03,.55,.86),(.72,-.95,.56),rubber(),.01);box((.05,.62,.07),(.72,-.95,1.0),dark,.01)
    drum(0,False)
    shoot('front')
@job
def ladder():
    # On its own: it steps aside while the drum is cut open.
    s=stage(96);yellow=painted((.72,.40,.02),'yellow',.40,.45,3,.8)
    for x in (1.86,2.20):rod((x,-1.12,.92),(x-.62,-1.0,3.12),.026,yellow,20)
    for i in range(8):q=(i+.5)/8;a=Vector((1.86,-1.12,.92)).lerp(Vector((1.24,-1.0,3.12)),q);rod(a,a+Vector((.34,0,0)),.020,yellow,16)
    drum(0,False);shoot('ladder')
def only(i):return os.environ.get('ONLY','')!='' and int(os.environ['ONLY'])!=i  # one frame per process
def shadow_rig():
    m=flat((.05,.10,.25));hidden(box((7.4,1.1,.3),(4.15,0,1.05),m));hidden(box((1.3,1.3,.5),(.5,0,3.7),m));hidden(box((1.7,2.2,2.4),(7.3,0,1.9),m))
@job
def spin():
    for i in range(FRAMES):
        if only(i):continue
        stage(40);drum(i*math.pi/FRAMES);shadow_rig();shoot(f'drum{i}')
@job
def cutaway():
    for i in range(FRAMES):
        if only(i):continue
        s=stage(40,.85);inside(i*math.pi/FRAMES);light(s,(1,-7,2.4),420,2,(1,.86,.70),(3,0,2.3));shoot(f'inside{i}')
@job
def wheel():
    s=reset((420,420),96,.05);light(s,(-5,-9,8),1500,2.2,(1,.90,.76));light(s,(6,-6,1),260,5,(.55,.70,1));camera(s,(0,0,0),30,(0,0),0,ortho=1.20)
    r=rubber((.028,.027,.027));dust=Mat('tyre');n=dust.noise(4,9,.7);dust.set(color=dust.mix(dust.ramp(n,(.35,0.),(.72,1.)),(.022,.021,.021),(.17,.135,.10)),rough=.9).bump(dust.noise(20,6),.2,.01)
    rim_=crusted(Mat('rim'),(.60,.59,.56),3,False);hub=rusty('hub',.4,.52,4)
    ring(.42,.135,(0,0,0),dust,(math.pi/2,0,0),(1,1,1.25))
    for i in range(44):a=i/44*math.tau;box((.050,.30,.05),(math.cos(a)*.545,0,math.sin(a)*.545),dust,.01,turn=(0,-a,0))
    ring(.305,.030,(0,-.13,0),rim_,(math.pi/2,0,0));bpy.ops.mesh.primitive_cone_add(radius1=.30,radius2=.17,depth=.12,vertices=72,end_fill_type='NOTHING',location=(0,-.04,0),rotation=(-math.pi/2,0,0));finish(last(),rim_)
    rod((0,.02,0),(0,.05,0),.30,rim_,64);rod((0,-.18,0),(0,.05,0),.115,hub,48,.02);rod((0,-.21,0),(0,-.17,0),.06,hub,32,.01)
    for i in range(10):a=i/10*math.tau;c=(math.cos(a)*.165,math.sin(a)*.165);rod((c[0],-.13,c[1]),(c[0],.03,c[1]),.017,hub,6)
    for i in range(5):a=(i+.5)/5*math.tau;ball(.038,(math.cos(a)*.232,-.035,math.sin(a)*.232),flat((.004,.004,.004),1),(1,.3,1),24)
    shoot('wheel')
def slurry(name,blood,coat=Mat,scale=1.0):
    """Fresh concrete with its stones; `blood` tells how much of somebody is in it."""
    m=coat(name);a=m.noise(1.3*scale,10,.68,distort=.8);b=m.noise(9*scale,9,.74);g=m.noise(26*scale,5,.6)
    grey=m.mix(m.ramp(b,(.32,0.),(.68,1.)),(.17,.172,.165),(.43,.43,.405));col=grey
    if blood:
        red=m.mix(m.ramp(b,(.34,0.),(.66,1.)),(.040,.001,.002),(.27,.008,.009));flesh=m.mix(m.ramp(b,(.4,0.),(.6,1.)),(.30,.035,.028),(.55,.16,.12))
        c=m.noise(2.6*scale,9,.7,distort=1.2);col=m.mix(m.ramp(a,(.36,0.),(.50,.96)),m.mix(m.ramp(a,(.30,0.),(.38,.75)),grey,(.26,.07,.06)),red);col=m.mix(m.ramp(c,(.60,0.),(.65,.9)),col,flesh)
    return m.set(color=col,rough=m.ramp(b,(.3,.12 if blood else .22),(.7,.42 if blood else .60)),coat=.7 if blood else .35).bump(a,.5,.08).bump(b,.75,.05).bump(g,.35,.02)
def ivory():
    m=Mat('ivory');n=m.noise(5,8,.7);return m.set(color=m.mix(m.ramp(n,(.44,0.),(.60,1.)),(.70,.60,.46),(.25,.02,.015)),rough=.38,coat=.5)
def bone(a,b,r,mat):
    a,b=Vector(a),Vector(b);d=(b-a).normalized();s=d.cross(Vector((0,1,0)));s=s.normalized() if s.length>.01 else Vector((1,0,0));rod(a,b,r,mat,24)
    for e in (a,b):
        for k in (-1,1):ball(r*1.55,e+s*r*1.05*k,mat,detail=24)
def gibs(n,place,mat,seed):
    random.seed(seed)
    for i in range(n):
        p,r=place();bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=r,location=p);o=last();o.rotation_euler=(i,i*2.1,i*.7)
        for v in o.data.vertices:v.co*=1+N.noise(v.co*(1.5/r)+Vector((i*7,0,0)))*.6+N.noise(v.co*(4/r))*.2
        finish(o,mat)
def meat():
    m=Mat('meat');a=m.noise(3.2,9,.7,(1,1,2.4),1.);b=m.noise(16,6,.7);return m.set(color=m.mix(m.ramp(a,(.40,0.),(.62,1.)),(.17,.006,.007),m.mix(m.ramp(b,(.45,0.),(.6,1.)),(.44,.050,.036),(.66,.40,.28))),rough=.22,coat=.9,sub=.05).bump(a,.7,.05).bump(b,.3,.02)
@job
def soup():
    # What tumbles at the bottom of the drum: long, lumpy and wet.
    for name,blood in (('soup0',0),('soup1',1)):
        s=reset((1000,330),80,.1);light(s,(-4,-6,8),1500,2.4,(1,.90,.76));light(s,(5,-7,1),260,4,(.6,.72,1));light(s,(2,6,4),900,2,(1,.8,.55));camera(s,(0,0,-.32),30,(13,0),0,ortho=4.6);m=slurry(name,blood);nx,ny=240,90;v=[]
        def h(x,y):q=Vector((x*1.1,y*1.4,3));return .22*N.noise(q)+.13*abs(N.noise(q*2.6))+.05*N.noise(q*7)-.10*max(0,abs(x)-1.7)
        for i in range(nx+1):
            for j in range(ny+1):x=-2.5+5*i/nx;y=-.8+1.9*j/ny;v.append((x,y,h(x,y)-.22*max(0,(-.45-y)/.35)**2))
        mesh('top',v,[(i*(ny+1)+j,(i+1)*(ny+1)+j,(i+1)*(ny+1)+j+1,i*(ny+1)+j+1) for i in range(nx) for j in range(ny)],m)
        w=[]
        for i in range(nx+1):
            x=-2.5+5*i/nx;z=v[i*(ny+1)][2]
            for j in range(31):w.append((x,-.8-.10*math.sin(j/30*math.pi/2)+.05*N.noise(Vector((x*3,j*.25,9))),z-1.5*j/30))
        mesh('side',w,[(i*31+j,i*31+j+1,(i+1)*31+j+1,(i+1)*31+j) for i in range(nx) for j in range(30)],m)
        random.seed(8)
        if blood:
            iv=ivory();gibs(26,lambda:((lambda x,y:(Vector((x,y,h(x,y)+.02)),random.uniform(.07,.17)))(random.uniform(-2.1,2.1),random.uniform(-.75,.1))),meat(),5)
            for x,a in ((-1.6,.5),(-.7,-.7),(.35,.25),(1.25,-.35),(1.85,.9)):p=Vector((x,-.62,h(x,-.6)+.05));d=Vector((math.cos(a),-.15,math.sin(a)*.8))*.24;bone(p-d,p+d,.040,iv)
        else:gibs(60,lambda:((lambda x,y:(Vector((x,y,h(x,y)+.01)),random.uniform(.025,.06)))(random.uniform(-2.3,2.3),random.uniform(-.8,.3))),slurry('stone',0),5)
        shoot(name)
@job
def mound():
    # The load on the ground: a slump of concrete with somebody mixed in; his bones stand like rebar.
    for name,blood in (('mound0',0),('mound1',1)):
        s=reset((900,520),96,.05);light(s,(-5,-8,8),1500,1.8,(1,.90,.76),(0,0,.3));light(s,(6,-6,1),240,5,(.55,.70,1));light(s,(4,6,5),1100,1.6,(1,.78,.52));camera(s,(0,0,.48),30,(9,0),0,ortho=3.5);m=slurry(name,blood,scale=1.2);n,k=130,220;v=[(0,0,.93)]
        def top(q,a):
            lobe=1+.13*math.sin(a*3+1)+.09*math.sin(a*5+.4)+.05*math.sin(a*9);x,y=math.cos(a)*q*1.42*lobe,math.sin(a)*q*.86*lobe
            z=.93*(1-q**1.55)**1.15 if q<1 else 0;w=Vector((x*1.6,y*1.6,1.7));f=min(1,(1-q)*5);z+=f*(.15*N.noise(w*1.3)+.11*abs(N.noise(w*2.7))+.035*N.noise(w*8))+.05*f*math.sin(q*24+a*1.5);return Vector((x,y,max(-.02,z)))
        for i in range(1,n+1):
            for j in range(k):v.append(top(i/n,j/k*math.tau))
        f=[(0,1+j,1+(j+1)%k) for j in range(k)]+[(1+(i-1)*k+j,1+i*k+j,1+i*k+(j+1)%k,1+(i-1)*k+(j+1)%k) for i in range(1,n) for j in range(k)];mesh('mound',v,f,m)
        if blood:
            iv=ivory();random.seed(11)
            for a,q,lean,l in ((-2.45,.46,-.42,.52),(-1.95,.26,-.16,.66),(-1.15,.30,.22,.60),(-.62,.52,.52,.46),(-1.60,.62,.05,.34)):
                p=top(q,a);d=Vector((math.sin(lean),-.12,math.cos(lean)));bone(p-d*.15,p+d*l*.72,.042,iv)
            for i in range(5): # half a rib cage coming out
                x=.62+i*.085;p=top(.44,-.75);path([Vector((x,p.y-.10,.30)),Vector((x+.03,p.y-.34,.42+i*.01)),Vector((x+.06,p.y-.36,.60-i*.02)),Vector((x+.05,p.y-.12,.70-i*.03))],.020,iv)
            gibs(34,lambda:(top(random.uniform(.2,.97),random.uniform(-math.pi,0)),random.uniform(.045,.12)),meat(),6)
        else:gibs(60,lambda:(top(random.uniform(.1,1),random.uniform(-math.pi,0)),random.uniform(.02,.045)),slurry('stone',0),6)
        shoot(name)
@job
def spout():
    # Chute, seen a little from above; the hinge is at its left end.
    s=reset((900,300),96,.05);light(s,(-4,-7,8),1300,2,(1,.90,.76));light(s,(5,-6,1),260,5,(.55,.70,1));light(s,(3,6,5),900,2,(1,.78,.52));camera(s,(1.18,0,0),30,(16,0),0,ortho=2.75)
    blue=steelwork(BLUE);inner=concrete((.44,.43,.41),'dry',.1,2.2);steel=rusty('steel',.42,.5,3);n,k=40,24
    for r,m in ((.30,blue),(.285,inner)):
        v=[]
        for i in range(n+1):
            x=2.36*i/n;q=r*(1-.10*i/n)
            for j in range(k+1):a=math.pi+math.pi*j/k;v.append((x,math.cos(a)*q,math.sin(a)*q*.95+(.004*N.noise(Vector((x*5,j,0))) if m is inner else 0)))
        mesh('chute',v,[(i*(k+1)+j,(i+1)*(k+1)+j,(i+1)*(k+1)+j+1,i*(k+1)+j+1) for i in range(n) for j in range(k)],m)
    for y in (-1,1):path([(0,y*.302,.0),(1.2,y*.288,.0),(2.36,y*.272,.0)],.024,steel)
    for x in (.05,.8,1.55,2.33):path([(x,math.cos(math.pi+math.pi*j/12)*(.315-.03*x/2.36),math.sin(math.pi+math.pi*j/12)*(.30-.03*x/2.36)) for j in range(13)],.022,steel)
    path([(.55,-.30,-.02),(.62,-.40,.08),(.86,-.40,.08),(.93,-.30,-.02)],.018,steel);rod((0,-.38,-.05),(0,.38,-.05),.05,steel,24);shoot('spout')
@job
def slop():
    # Falling column of the mixture, tileable from top to bottom.
    s=reset((260,512),96);light(s,(-4,-6,4),1000,2.5,(1,.93,.82));light(s,(6,-3,1),300,3,(.62,.78,1));light(s,(3,5,3),900,1.6,(1,.80,.55));camera(s,(0,0,0),20,(0,0),0,ortho=4.0)
    m=slurry('slop',1,Skin,.8);n,k=900,150;v=[];sym=[]
    for i in range(n+1):
        z=-4+8*i/n;t=z/4*math.tau;c,q=math.cos(t),math.sin(t)
        for j in range(k):
            a=j/k*math.tau;r=.58*(1+.26*N.noise(Vector((c*.8,q*.8,math.cos(a)*1.5+7)))+.24*N.noise(Vector((c*1.3+3,q*1.3,math.sin(a)*1.8)))+.13*N.noise(Vector((c*2.6,q*2.6,a if a<math.pi else math.tau-a)))+.05*N.noise(Vector((c*7,q*7,math.cos(a)*6))));v.append((math.cos(a)*r,math.sin(a)*r,z));sym.append((c*.9+math.cos(a)*.5,q*.9+math.sin(a)*.5,math.cos(a)*1.1))
    o=mesh('slop',v,[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n) for j in range(k)],m);attribute(o,sym);shoot('slop')
