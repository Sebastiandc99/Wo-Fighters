"""What moves behind the fight: vehicles, machines, workers and birds. Usage: python field.py [name ...]"""
from studio import *
from finale import lumps,BOLD
from mathutils import noise as N
want=sys.argv[1:]
def job(f):
    if not want or f.__name__ in want:f()
def sun(s,k=1):
    """High desert sun from the front right, sky from the left."""
    light(s,(5,-6,7),1500*k,1.4,(1,.94,.84));light(s,(-6,-4,3),420*k,4,(.62,.76,1));light(s,(0,5,5),700*k,2,(1,.86,.66))
def side(s,width,at=(0,0,0),up=5,yaw=0):camera(s,at,20,(up,yaw),100,ortho=width)
def tyre(x,y,z,r,w,mat,rim):
    rod((x,y-w/2,z),(x,y+w/2,z),r,mat,48,.05);rod((x,y-w/2-.012,z),(x,y-w/2+.05,z),r*.56,rim,32,.02)
    for i in range(6):a=i*math.pi/3;ball(r*.06,(x+math.cos(a)*r*.38,y-w/2-.02,z+math.sin(a)*r*.38),rim,detail=10)
WHITE=(.74,.75,.74);YELLOW=(.80,.42,.015)
@job
def truck():
    """Tipper, facing right. The salt it carries is a separate picture."""
    s=reset((600,260),64);sun(s);side(s,8.7,(0,0,1.45),5,13);w=painted(WHITE,'white',.10,.36,2,.45);b=painted((.70,.30,.012),'body',.26,.42,2.2,.7);k=rubber();d=flat((.03,.03,.035),.6);g=flat((.02,.035,.05),.08,.3)
    box((6.9,1.0,.24),(-.2,0,.98),d,.03)
    # Cab with a sloping windscreen.
    c=box((1.7,2.1,1.55),(2.95,0,1.95),w,.14,segments=5)
    for v in c.data.vertices:
        if v.co.z>.5 and v.co.x>0:v.co.x-=.28
    box((.95,.03,.62),(2.92,-1.06,2.26),g,.04);box((.05,1.7,.62),(3.66,0,2.26),g,.02,turn=(0,-.2,0));box((.30,2.15,.42),(3.68,0,1.16),d,.06);box((.06,.3,.16),(3.82,-.8,1.22),flat((1,.95,.8),.2,power=2.5),.02)
    box((.05,.10,.42),(3.5,-1.20,2.35),d,.02);rod((1.93,-.98,1.1),(1.93,-.98,2.7),.07,rusty('pipe',.3,.2))
    # Steel body with ribs.
    box((1.1,.30,.50),(1.35,-.95,.92),d,.08);box((1.7,2.1,.34),(2.95,0,1.06),w,.08);m=box((5.5,2.2,1.5),(-1.05,0,1.98),b,.05)
    for v in m.data.vertices:
        if v.co.z<0 and v.co.x<0:v.co.x+=.55
    for x in (-2.9,-2.1,-1.3,-.5,.3,1.1):box((.13,.12,1.42),(x,-1.12,1.98),b,.03)
    box((5.6,.16,.14),(-1.05,-1.13,2.74),b,.03);box((1.35,2.2,.10),(2.30,0,2.90),b,.03);box((.12,2.2,.30),(1.68,0,2.78),b,.03)
    for x in (-2.55,-1.35,2.35):
        for y in (-.92,.92):tyre(x,y,.52,.52,.42,k,rusty('rim',.4,.35,4,(.5,.5,.5)))
    box((.5,.04,.16),(-3.4,-1.08,1.05),flat((.6,.02,.02),.4,power=.6),.02);ball(.11,(3.2,-.5,2.86),flat((1,.35,.02),.2,power=2),detail=20);shoot('truck')
    s=reset((400,110),64);sun(s);side(s,5.3,(0,0,.3));m=Mat('salt');f=m.noise(7,9,.7);m.set(color=m.mix(m.ramp(f,(.35,0.),(.7,1.)),(.62,.60,.58),(.90,.89,.88)),rough=.85,sub=.1).bump(f,.8,.08)
    lumps([((x,0,-.35+z),(1.25,1.2,.85+z)) for x,z in ((-1.6,-.05),(-.6,.10),(.4,.14),(1.5,-.02))],m,.06,.10,3);shoot('truckload')
@job
def pickup():
    """Mine pickup with beacon and whip flag."""
    s=reset((520,330),64);sun(s);side(s,6.1,(0,0,1.35),6);w=painted((.80,.81,.80),'white',.06,.25,2,.30);k=rubber();d=flat((.03,.03,.035),.6);g=flat((.02,.035,.05),.06,.3);r=rusty('rim',.3,.15,4,(.6,.6,.6))
    box((5.0,1.75,.52),(0,0,.86),w,.12,segments=5);box((1.25,1.7,.30),(1.75,0,1.14),w,.10,segments=5)
    c=box((2.0,1.6,.78),(.28,0,1.48),w,.12,segments=5)
    for v in c.data.vertices:
        if v.co.z>0:v.co.x=v.co.x*.74-.10;v.co.y*=.90
    for x,ww in ((-.32,.74),(.62,.66)):
        q=box((ww,.02,.44),(x,-.80,1.53),g,.03)
        for v in q.data.vertices:
            if v.co.z>0:v.co.x=v.co.x*.80-.02
            if v.co.z>0:v.co.y+=.05
    for x in (-1.62,1.55):
        rod((x,-.885,.60),(x,-.70,.60),.47,d,48)
        for y in (-.78,.78):tyre(x,y,.42,.42,.28,k,r)
    box((.10,1.7,.26),(2.5,0,.72),d,.04);box((.05,.36,.18),(2.49,-.6,1.02),flat((1,.95,.8),.2,power=3),.02);box((.05,.2,.24),(-2.5,-.72,.98),flat((.6,.01,.01),.3,power=.8),.02)
    box((3.2,.02,.12),(-.2,-.885,.92),flat((.85,.30,.01),.4),.0);rod((-.75,-.6,1.2),(-.75,-.6,1.95),.035,d);rod((-.75,.6,1.2),(-.75,.6,1.95),.035,d);rod((-.75,-.6,1.95),(-.75,.6,1.95),.035,d)
    ball(.12,(.15,0,1.95),flat((1,.35,.02),.2,power=3),(1,1,.8),24);rod((-2.2,-.6,1.1),(-2.35,-.6,2.75),.018,d);box((.42,.01,.26),(-2.58,-.6,2.60),flat((.75,.05,.01),.7),.0,turn=(0,.1,0));shoot('pickup')
@job
def digger():
    """Excavator in parts: every joint turns in the game."""
    y=lambda:painted(YELLOW,'yellow',.18,.38,2.2,.55);st=lambda:rusty('steel',.4,.35)
    s=reset((420,130),64);sun(s);side(s,4.6,(0,0,.55));k=flat((.035,.033,.032),.7);box((2.9,2.4,.36),(0,0,.52),k,.05)
    pad=rusty('pad',.5,.3,5,(.16,.15,.15));N1=60
    for sd in (-1.0,1.0):
        for i in range(N1):
            d=i/N1*(5.6+2*math.pi*.42);R=.42 # once around the stadium
            if d<2.8:x,z,a=-1.4+d,.52+R,0
            elif d<2.8+math.pi*R:a=(d-2.8)/R;x,z=1.4+math.sin(a)*R,.52+math.cos(a)*R
            elif d<5.6+math.pi*R:x,z,a=1.4-(d-2.8-math.pi*R),.52-R,math.pi
            else:a=math.pi+(d-5.6-math.pi*R)/R;x,z=-1.4+math.sin(a)*R,.52+math.cos(a)*R
            box((.12,.56,.09),(x,sd,z),pad,.015,turn=(0,a,0))
        for x in (-1.4,-.7,0,.7,1.4):rod((x,sd-.2,.52),(x,sd+.2,.52),.30,st(),24,.03)
    shoot('digtracks')
    s=reset((430,330),64);sun(s);side(s,4.4,(-.2,0,1.0));w=y();d=flat((.03,.03,.035),.6);g=flat((.02,.035,.05),.06,.3);box((3.3,2.3,.24),(-.25,0,.12),d,.05);box((1.9,2.3,1.0),(-.95,0,.74),w,.12,segments=5);box((.7,2.35,.80),(-1.72,0,.66),w,.16,segments=5)
    c=box((1.25,1.0,1.55),(.72,-.62,1.02),w,.10,segments=5);box((.98,.03,1.0),(.76,-1.13,1.20),g,.05);box((.04,.8,1.15),(1.36,-.62,1.10),g,.05);box((1.35,1.1,.08),(.72,-.62,1.83),w,.03)
    for i in range(5):box((.55,.03,.05),(-1.70,-1.19,.44+i*.12),d,.0)
    rod((-1.35,-.3,1.2),(-1.35,-.3,1.62),.07,d);text('RINCÓN',.27,(-.70,-1.17,.95),d,font=BOLD,depth=.003);shoot('dighouse')
    # Boom and stick run along +X from their pivots.
    s=reset((560,220),64);sun(s);side(s,5.9,(2.55,0,.55));w=y()
    for x0,z0,x1,z1,h in ((0,0,2.3,1.25,.55),(2.3,1.25,5.0,.55,.50)):a=math.atan2(z1-z0,x1-x0);L=math.hypot(x1-x0,z1-z0);box((L+.25,.42,h),((x0+x1)/2,0,(z0+z1)/2),w,.08,turn=(0,-a,0))
    for x,z in ((0,0),(5.0,.55)):rod((x,-.30,z),(x,.30,z),.30,w,32,.04)
    rod((.5,-.28,-.25),(1.8,-.28,.62),.13,flat((.05,.05,.05),.4));rod((1.8,-.28,.62),(2.5,-.28,1.08),.07,flat((.8,.8,.82),.15,1.));rod((2.3,-.215,1.25),(2.3,.215,1.25),.34,w,40,.04);rod((2.45,0,1.62),(3.6,0,1.34),.11,flat((.05,.05,.05),.4));rod((3.6,0,1.34),(4.6,0,1.10),.06,flat((.8,.8,.82),.15,1.));box((.30,.2,.35),(2.45,0,1.50),w,.03);box((.22,.2,.3),(4.65,0,.98),w,.03);shoot('digboom')
    s=reset((400,120),64);sun(s);side(s,3.6,(1.2,0,.12));w=y();q=box((3.0,.34,.50),(1.2,0,.05),w,.08)
    for v in q.data.vertices:
        if v.co.x>0:v.co.z*=.55
    rod((0,-.26,0),(0,.26,0),.22,w,32,.03);rod((2.7,-.24,0),(2.7,.24,0),.16,st(),32,.03);rod((.2,0,.38),(1.4,0,.32),.10,flat((.05,.05,.05),.4));rod((1.4,0,.32),(2.3,0,.26),.055,flat((.8,.8,.82),.15,1.));box((.2,.2,.24),(.2,0,.30),w,.03);box((.2,.2,.24),(2.3,0,.18),w,.03);shoot('digstick')
    s=reset((260,260),64);sun(s);side(s,2.2,(.45,0,-.45));m=st();pts=[(0,.10),(.55,.02),(1.05,-.30),(1.20,-.80),(.98,-1.22),(.45,-1.30)]
    for sd in (-.55,.55):
        bpy.ops.mesh.primitive_cube_add();o=last();o.data.clear_geometry();o.data.from_pydata([(x,sd-.03,z) for x,z in pts]+[(x,sd+.03,z) for x,z in pts],[],[tuple(range(6)),tuple(range(11,5,-1))]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)]);finish(o,m,False)
    for (x0,z0),(x1,z1) in zip(pts,pts[1:]):a=math.atan2(z1-z0,x1-x0);box((math.hypot(x1-x0,z1-z0)+.04,1.1,.06),((x0+x1)/2,0,(z0+z1)/2),m,.0,turn=(0,-a,0))
    for i in range(4):box((.34,.12,.07),(.30,-.42+i*.28,-1.32),m,.02,turn=(0,.12,0))
    shoot('digbucket')
@job
def rotor():
    """Radiator fan, and the turbine ventilator of a roof."""
    s=reset((240,240),64);sun(s);side(s,2.2,(0,0,0),0);k=painted((.55,.56,.57),'blade',.2,.35)
    for i in range(7):
        a=i*2*math.pi/7;o=box((.80,.05,.36),(math.cos(a)*.60,0,math.sin(a)*.60),k,.02,turn=(.5,0,0));o.rotation_mode='QUATERNION'
        from mathutils import Quaternion;o.rotation_quaternion=Quaternion((0,1,0),-a)@Quaternion((1,0,0),.6)
    rod((0,-.18,0),(0,.1,0),.24,rusty('hub',.3,.2),32,.05);shoot('fan')
    for f in range(4):
        s=reset((150,170),48);sun(s);side(s,2.6,(0,0,.1),8);m=rusty('galv',.28,.12,5,(.62,.64,.66));rod((0,0,-.95),(0,0,-.45),.42,m);ring(.62,.05,(0,0,-.42),m);ball(.28,(0,0,.98),m,(1,1,.35),32)
        for i in range(18):
            a=(i+f/4)*2*math.pi/18;p=[]
            for j in range(9):t=j/8;b=a+t*.5;r=.55+.42*math.sin(math.pi*(.12+.80*t));p.append((math.cos(b)*r*1.0,math.sin(b)*r,-.42+t*1.38))
            path(p,.018,m,flat_width=.20)
        shoot(f'vent{f}')
@job
def mill():
    """Wind turbine: tower and nacelle, and the three blades that turn."""
    w=lambda:flat((.80,.81,.82),.35);s=reset((90,560),64);sun(s);side(s,14,(0,0,6.0),0);rod((0,0,0),(0,0,12),.30,w(),32,0,.17);box((.5,1.3,.55),(0,.3,12.1),w(),.14,segments=5);s.render.resolution_x=90;shoot('milltower')
    s=reset((520,520),64);sun(s);side(s,14.4,(0,0,0),0);m=w()
    for i in range(3):
        a=math.pi/2+i*2*math.pi/3;c,q=math.cos(a),math.sin(a);pts=[(0,.13),(.6,.17),(1.4,.40),(3.0,.32),(5.0,.20),(6.8,.05)];v=[];n=len(pts)
        for sd in (-.05,.05):
            for r,h in pts:
                for e in (-.35*h,.65*h*1.6):v.append((c*r-q*e,sd,q*r+c*e))
        f=[]
        for j in range(n-1):f+=[(j*2,j*2+1,j*2+3,j*2+2),(n*2+j*2+2,n*2+j*2+3,n*2+j*2+1,n*2+j*2),(j*2,j*2+2,n*2+j*2+2,n*2+j*2),(j*2+1,n*2+j*2+1,n*2+j*2+3,j*2+3)]
        me=bpy.data.meshes.new('b');me.from_pydata(v,[],f);o=bpy.data.objects.new('b',me);bpy.context.collection.objects.link(o);finish(o,m,False,.02)
    ball(.42,(0,-.2,0),m,(1,1.2,1),32);shoot('millblades')
SKIN=(.42,.22,.13)
def person(hips,feet,hands,lean=0,helmet=(.86,.86,.84),head=(0,0),mask=False,elbows=(1,1),vest=(.85,.62,.015)):
    """Worker facing +X; near limbs first. Heights in metres."""
    navy=flat((.018,.028,.075),.85);hv=flat(vest,.8);tape=flat((.75,.76,.74),.35);boot=flat((.09,.045,.02),.7);skin=flat(SKIN,.6)
    hx,hz=hips;cx,cz=hx+math.sin(lean)*.50,hz+math.cos(lean)*.50
    for i,(fx,fz) in enumerate(feet):
        y=(-.11,.11)[i];kx,kz=(hx+fx)/2,(hz+fz)/2;L=math.hypot(fx-hx,fz-hz);b=math.sqrt(max(0,.46**2-(L/2)**2));kx+=(hz-fz)/L*b;kz+=(fx-hx)/L*b
        rod((hx,y,hz),(kx,y,kz),.095,navy,20,0,.078);ball(.080,(kx,y,kz),navy,detail=20);rod((kx,y,kz),(fx,y,fz+.08),.078,navy,20,0,.066);box((.27,.11,.12),(fx+.05,y,fz+.05),boot,.03)
        q=.55;rod((kx+(fx-kx)*q,y,kz+(fz-kz)*q),(kx+(fx-kx)*(q+.12),y,kz+(fz-kz)*(q+.12)),.082,tape,20)
    ball(.145,(hx,0,hz+.02),navy,(1,1.15,.9),28);rod((hx,0,hz),(cx,0,cz),.150,hv,28,.02,.185);ball(.185,(cx,0,cz),hv,(1,1.15,.62),28)
    for t in (.42,.80):x,z=hx+(cx-hx)*t,hz+(cz-hz)*t;rod((x-math.sin(lean)*.02,0,z-.02),(x+math.sin(lean)*.02,0,z+.025),.150+.035*t+.008,tape,28)
    for i,(ax,az) in enumerate(hands):
        y=(-.24,.24)[i];x0,z0=cx,cz+.0;L=math.hypot(ax-x0,az-z0);b=math.sqrt(max(0,.29**2-(L/2)**2))*elbows[i];ex,ez=(x0+ax)/2-(z0-az)/max(L,.01)*b,(z0+az)/2-(ax-x0)/max(L,.01)*b
        ball(.085,(x0,y,z0),hv,detail=20);rod((x0,y,z0),(ex,y,ez),.070,hv,20,0,.060);ball(.060,(ex,y,ez),hv,detail=16);rod((ex,y,ez),(ax,y,az),.058,hv,20,0,.046);ball(.055,(ax,y,az),flat((.10,.09,.08),.7) if mask else skin,detail=16)
    nx,nz=cx+math.sin(lean+head[0])*.30,cz+math.cos(lean+head[0])*.30;rod((cx,0,cz),(nx,0,nz),.060,skin,16);ball(.108,(nx,0,nz),skin,(1,.86,1.15),28)
    if mask:
        d=flat((.02,.02,.022),.35);ball(.150,(nx+.015,0,nz+.02),d,(1,.9,1.15),28);box((.03,.17,.08),(nx+.155,0,nz+.03),flat((.10,.30,.12),.1),.01)
    else:
        h=flat(helmet,.3);ball(.135,(nx-.01,0,nz+.045),h,(1.08,.95,.86),28);box((.16,.19,.02),(nx+.12,0,nz+.045),h,.008);rod((nx-.01,0,nz+.03),(nx-.01,0,nz+.05),.150,h,28)
def crew(name,**k):
    s=reset((200,320),56);sun(s,.55);side(s,2.15,(.05,0,.98),4,k.pop('yaw',-14));person(**k);shoot(name)
@job
def forklift():
    """Lift truck, forks to the right; the bag of salt is a separate picture."""
    s=reset((560,420),64);sun(s);side(s,5.0,(.15,0,1.45),6,16);y=painted(YELLOW,'yellow',.20,.36,2.2,.5);d=flat((.03,.03,.035),.6);st=rusty('steel',.35,.3);k=rubber();r=rusty('rim',.4,.3,4,(.55,.55,.55))
    box((2.0,1.25,.62),(-.55,0,.78),y,.14,segments=5);box((.75,1.3,.95),(-1.45,0,.95),y,.22,segments=6);box((.9,1.2,.18),(-.55,0,1.16),d,.05);box((.16,.55,.62),(-.98,0,1.52),d,.06,turn=(0,-.12,0));box((.55,.55,.14),(-.72,0,1.28),d,.05)
    for sy in (-.56,.56):rod((.32,sy,1.0),(.02,sy,2.42),.05,d);rod((-1.35,sy,1.3),(-1.25,sy,2.42),.05,d)
    box((1.55,1.28,.07),(-.62,0,2.44),d,.02)
    for i in range(4):box((.05,1.2,.05),(-1.15+i*.36,0,2.50),d,.01)
    rod((.05,0,1.1),(.22,0,1.55),.03,d);ring(.17,.025,(.22,0,1.56),d,(0,.4,0));ball(.10,(-1.15,0,2.58),flat((1,.35,.02),.2,power=3),(1,1,1.1),24)
    for sy in (-.42,.42):box((.13,.12,2.7),(.82,sy,1.45),st,.02);box((.09,.09,2.3),(.93,sy,1.45),st,.02)
    for z in (.35,1.5,2.75):box((.10,.95,.10),(.84,0,z),st,.02)
    rod((.76,0,.3),(.76,0,2.2),.06,flat((.7,.7,.72),.2,1.))
    for x,q in ((.42,.40),(-1.35,.32)):
        for sy in (-.58,.58):tyre(x,sy,q,q,.26,k,r)
    text('RINCÓN',.24,(-.52,-.64,.80),d,font=BOLD,depth=.003);person(hips=(-.72,1.44),feet=[(-.10,1.12),(-.16,1.12)],hands=[(.10,1.62),(.12,1.58)],lean=.06,elbows=(1,1));shoot('forklift')
    s=reset((250,150),48);sun(s);side(s,2.2,(.55,0,.35),6,16);st=rusty('steel',.35,.3)
    for sy in (-.32,.32):box((1.35,.13,.06),(.62,sy,.03),st,.01)
    box((.07,1.05,.62),(-.03,0,.34),st,.02);shoot('forks')
    s=reset((300,300),72);sun(s);side(s,2.1,(0,0,.72),8,16);m=Mat('bag');f=m.noise(3.2,9,.7,(1,1,.5),.5);w=m.noise(60,4);m.set(color=m.mix(m.ramp(f,(.35,0.),(.7,1.)),(.62,.62,.60),(.84,.84,.82)),rough=.9).bump(f,.9,.10).bump(w,.15,.01)
    bpy.ops.mesh.primitive_cube_add(size=1.15,location=(0,0,.62));o=last();q=o.modifiers.new('s','SUBSURF');q.subdivision_type='SIMPLE';q.levels=q.render_levels=5;c=o.modifiers.new('c','CAST');c.factor=.32;t=bpy.data.textures.new('t','CLOUDS');t.noise_scale=.4;dd=o.modifiers.new('d','DISPLACE');dd.texture=t;dd.strength=.14;finish(o,m)
    b=flat((.02,.09,.30),.6)
    for sx in (-.36,.36):
        for sy in (-.36,.36):path([(sx,sy,1.08),(sx*.8,sy*.8,1.42),(0,0,1.50)],.028,b)
    text('SALINAS',.20,(0,-.615,.62),b,font=BOLD,depth=.004);box((1.2,1.05,.10),(0,0,-.05),Mat('wood').set(color=(.36,.22,.10),rough=.85),.02);shoot('bigbag')
@job
def walk():
    for f in range(6):
        a=f/6*2*math.pi;feet=[];hands=[]
        for ph in (0,math.pi):
            p=a+ph;feet.append((.27*math.cos(p),max(0,.13*math.sin(p))));hands.append((.02-.22*math.cos(p),.84+.05*abs(math.cos(p))))
        crew(f'walk{f}',hips=(0,.88+.018*math.cos(2*a)),feet=feet,hands=hands,lean=.05,elbows=(1,1))
@job
def welder():
    crew('welder',hips=(-.12,.42),feet=[(.20,0),(-.18,0)],hands=[(.52,.62),(.44,.56)],lean=.42,head=(.5,0),mask=True,vest=(.55,.24,.02),yaw=-8)
    for i,h in enumerate(((.30,1.95),(.52,1.62))):crew(f'signal{i}',hips=(0,.90),feet=[(.06,0),(-.08,0)],hands=[h,(-.06,.80)],elbows=(-1,1),helmet=(.80,.03,.02))
@job
def crane():
    s=reset((900,110),48);sun(s);side(s,9.0,(4.5,0,0),8);y=painted(YELLOW,'yellow',.2,.4,2,.4)
    for sy in (-.42,.42):
        for z in (-.42,.42):rod((0,sy,z),(9,sy,z),.060,y,12)
    for i in range(10):
        x=i*.9
        for sy in (-.42,.42):rod((x,sy,-.42),(x+.45,sy,.42),.034,y,10);rod((x+.45,sy,.42),(x+.9,sy,-.42),.034,y,10)
        for z in (-.42,.42):rod((x,-.42,z),(x+.45,.42,z),.030,y,10);rod((x+.45,.42,z),(x+.9,-.42,z),.030,y,10)
    shoot('jib')
    s=reset((140,230),56);sun(s);side(s,2.5,(0,0,-.1));y=painted(YELLOW,'yellow',.2,.4,2,.4);d=flat((.03,.03,.035),.6)
    box((.75,.36,.85),(0,0,.45),y,.10,segments=5);rod((0,-.24,.55),(0,.24,.55),.34,d,40,.03);rod((0,0,.1),(0,0,-.35),.09,rusty('h',.3,.2));path([(0,0,-.3),(.10,0,-.50),(.42,0,-.62),(.40,0,-1.02),(0,0,-1.15),(-.36,0,-1.0),(-.40,0,-.78)],.10,rusty('h',.3,.2));shoot('hook')
    # Pipe spool with flanges, slung from two points.
    s=reset((520,240),64);sun(s);side(s,6.2,(0,0,.35),8,-10);m=rusty('pipe',.24,.10,3,(.62,.64,.67));rod((-2.4,0,0),(1.9,0,0),.36,m,48);ball(.36,(1.9,0,0),m);rod((1.9,0,0),(1.9,0,1.2),.36,m,48)
    for a,b in (((-2.55,0,0),(-2.35,0,0)),((1.9,0,1.15),(1.9,0,1.33)),((-.3,0,0),(-.16,0,0))):rod(a,b,.58,m,48,.03)
    for x in (-1.3,.8):ring(.40,.05,(x,0,0),flat((.75,.30,.02),.7),(0,math.pi/2,0))
    shoot('spool')
@job
def cage():
    """Site hoist cage."""
    s=reset((190,260),56);sun(s);side(s,2.9,(0,0,1.15),4,-12);r=painted((.62,.05,.02),'red',.2,.4);k=flat((.03,.03,.035),.6)
    for x in (-.7,.7):
        for y in (-.6,.6):rod((x,y,0),(x,y,2.1),.045,r,12)
    for z in (0,1.0,2.1):
        for y in (-.6,.6):rod((-.7,y,z),(.7,y,z),.040,r,12)
        for x in (-.7,.7):rod((x,-.6,z),(x,.6,z),.040,r,12)
    box((1.4,1.2,.08),(0,0,0),k,.0);box((1.45,1.25,.08),(0,0,2.14),r,.0)
    for i in range(9):rod((-.7+i*.175,-.6,0),(-.7+i*.175,-.6,1.0),.012,r,8)
    shoot('cage')
@job
def tumble():
    import random;random.seed(4);s=reset((240,240),72);sun(s);side(s,2.5);m=Mat('twig');f=m.noise(9,6);m.set(color=m.mix(f,(.30,.17,.06),(.56,.38,.17)),rough=.9)
    for i in range(150):
        a,b=random.random()*6.28,math.acos(2*random.random()-1);p=[];r=.15
        for j in range(8):p.append((math.sin(b)*math.cos(a)*r,math.sin(b)*math.sin(a)*r,math.cos(b)*r));r+=.125;a+=random.gauss(.12,.32);b+=random.gauss(.04,.28);r=min(1.08,r)
        path(p,.012+.010*random.random(),m)
    shoot('tumble')
PINK=(.80,.36,.36)
def feathers():
    m=Mat('pink');f=m.noise(6,8,.7,(1,1,3));m.set(color=m.mix(m.ramp(f,(.35,0.),(.72,1.)),(.88,.42,.42),(.84,.11,.17)),rough=.85,sub=.08).bump(f,.35,.03);return m
def beak(x,z,dx,dz,pink):
    """Head at (x,z) looking along (dx,dz): pale base and a bent black tip."""
    L=math.hypot(dx,dz);dx,dz=dx/L,dz/L;ball(.115,(x,0,z),pink,(1.15,.85,1),24);b=flat((.80,.62,.40),.5);k=flat((.015,.012,.012),.4)
    rod((x+dx*.06,0,z+dz*.06),(x+dx*.22,0,z+dz*.22),.070,b,16,0,.055);rod((x+dx*.21,0,z+dz*.21),(x+dx*.33+dz*.10,0,z+dz*.33-dx*.10),.056,k,16,0,.016);ball(.017,(x+dx*.03-dz*.03,-.095,z+dz*.03+dx*.03),flat((.9,.8,.1),.3),detail=8)
@job
def flamingo():
    # Neck as a curve from the breast to the head, for feeding and for looking around.
    necks=[([(.42,1.62),(.72,1.72),(.92,1.30),(.80,.75),(.86,.36)],(.86,.30),(-.45,-.9)),([(.42,1.62),(.74,1.66),(.90,1.20),(.86,.66),(.98,.38)],(.98,.32),(-.30,-.95)),
           ([(.42,1.62),(.78,1.62),(.72,2.05),(.60,2.30),(.80,2.52)],(.86,2.52),(.85,-.5)),([(.42,1.62),(.74,1.70),(.60,2.15),(.62,2.62),(.74,2.78)],(.80,2.78),(.95,-.3))]
    for i,(neck,head,look) in enumerate(necks):
        s=reset((300,420),64);sun(s,.8);side(s,3.4,(.12,0,1.45),4);p=feathers();leg=flat((.62,.40,.10),.6);k=flat((.02,.016,.018),.7)
        lumps([((0,0,1.57),(.54,.32,.33)),((.30,0,1.60),(.34,.26,.28)),((-.40,0,1.63),(.40,.24,.20))],p,.045,.015,6)
        for y in (-.20,.20):ball(1,(-.22,y,1.64),p,(.54,.12,.22),32)
        ball(1,(-.80,0,1.60),k,(.26,.14,.08),24);path([(x,0,z) for x,z in neck],.075,p)
        step=(.10,-.16,.02,-.05)[i];path([(-.02,-.10,1.30),(.03,-.10,.95),(-.05,-.10,.70),(0,-.10,0)],.026,leg);path([(-.02,.10,1.30),(step*.6+.02,.10,.95),(step-.04,.10,.72),(step+.02,.10,0)],.026,leg);ball(.045,(-.03,-.10,.72),leg,detail=12)
        beak(*head,*look,p);shoot(f'wade{i}')
    # In flight, neck and legs stretched, four wing positions.
    for i,lift in enumerate((1.05,.35,-.45,.25)):
        s=reset((420,300),64);sun(s,.8);side(s,4.6,(0,0,.1),10,0);p=feathers();leg=flat((.62,.40,.10),.6);k=flat((.02,.016,.018),.7)
        lumps([((0,0,0),(.55,.26,.26)),((.38,0,.02),(.32,.18,.18))],p,.045,.01,6);path([(.5,0,.03),(1.0,0,.08),(1.5,0,-.02),(1.85,0,.02)],.062,p);beak(1.90,.02,.95,-.3,p)
        for y in (-.05,.05):path([(-.4,y,0),(-1.0,y,.04),(-1.6,y,-.02),(-1.9,y,.02)],.024,leg)
        for sd in (-1,1):
            for part,mat,r0,r1 in ((0,p,0,.62),(1,k,.58,1.0)):
                v=[];n=10
                for j in range(n+1):
                    t=r0+(r1-r0)*j/n;y=sd*(.14+1.55*t*math.cos(lift*(.4+t*.6)));z=.10+1.55*t*math.sin(lift*(.4+t*.6)) ;c=.52*(1-.55*t**2.2);v+=[(.28-.22*t+0*c,y,z),(.28-.22*t-c*1.25,y,z-.02)]
                f=[(j*2,j*2+1,j*2+3,j*2+2) for j in range(n)];me=bpy.data.meshes.new('w');me.from_pydata(v,[],f);o=bpy.data.objects.new('w',me);bpy.context.collection.objects.link(o);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.045;finish(o,mat)
        shoot(f'fly{i}')
@job
def condor():
    s=reset((520,200),64);sun(s,.8);side(s,6.4,(0,0,.1),14,24);k=flat((.018,.018,.022),.75);w=flat((.80,.80,.78),.8);lumps([((0,0,0),(.75,.28,.26)),((.6,0,.04),(.30,.20,.18))],k,.05);ball(.17,(.86,0,.06),w,(1,1,.9),24);ball(.12,(1.05,0,.07),flat((.45,.20,.16),.6),(1.3,.8,.9),20)
    box((.9,.62,.03),(-.95,0,.02),k,.0)
    for sd in (-1,1):
        v=[];n=12
        for j in range(n+1):t=j/n;y=sd*(.12+2.5*t);z=.10+.30*t*t;c=.95*(1-.18*t);v+=[(.42-.10*t,y,z),(.42-.10*t-c,y,z-.03)]
        f=[(j*2,j*2+1,j*2+3,j*2+2) for j in range(n)];me=bpy.data.meshes.new('w');me.from_pydata(v,[],f);o=bpy.data.objects.new('w',me);bpy.context.collection.objects.link(o);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.05;finish(o,k)
        for i in range(6):rod((.30-i*.14,sd*2.55,.40),(.42-i*.22,sd*(3.25-abs(i-2)*.10),.62-i*.02),.055,k,10,0,.02)
    shoot('condor')
