"""The power line of Linares' fatality: a wooden mast and the steel wheel that reels in the cable.
Usage: python line.py [name ...]; then python pack.py --add <folder with the renders>"""
from studio import *
want=sys.argv[1:]
def job(f):
    if not want or f.__name__ in want:f()
def timber(color=(.25,.135,.065),along='Z'):
    m=Mat('timber');k={'Z':(6,6,.35),'X':(.35,6,6)}[along];grain=m.noise(2.6,10,.7,k,.6);fine=m.noise(9,8,.7,k);big=m.noise(.9,6,.6)
    return m.set(color=m.mix(m.ramp(big,(.40,0.),(.75,.75)),m.mix(m.ramp(grain,(.36,0.),(.66,1.)),tuple(c*.30 for c in color),color),(.30,.25,.21)),rough=.86).bump(grain,.75,.05).bump(fine,.35,.02)
@job
def mast():
    s=reset((560,1300),110);rig(s,1.25);camera(s,(0,0,3.35),30,(2,10),0,ortho=8.1)
    wood=timber();arm=timber((.29,.17,.09),'X');steel=rusty('steel',.26,.36,5,(.55,.57,.60));glass=Mat('porcelain').set(color=(.33,.085,.030),rough=.12,coat=1.0);cap=flat((.62,.62,.60),.35)
    rod((0,0,-.35),(0,0,7.0),.215,wood,40,.03,r2=.165);rod((0,0,6.98),(0,0,7.06),.185,steel,32,.02)
    box((2.9,.20,.24),(0,-.20,6.32),arm,.03)
    for sd in (-1,1):
        rod((sd*1.02,-.27,6.26),(0,-.20,5.50),.040,steel,16)
        x=sd*1.18;rod((x,-.20,6.40),(x,-.20,6.62),.035,steel,16)
        for i,r in enumerate((.165,.150,.130)):rod((x,-.20,6.60+i*.115),(x,-.20,6.67+i*.115),r,glass,40,.025);rod((x,-.20,6.66+i*.115),(x,-.20,6.72+i*.115),.075,glass,32)
        ball(.075,(x,-.20,6.99),cap,(1,1,.8),24)
    for z in (6.32,5.50):ring(.215,.035,(0,0,z),steel,scale=(1,1,1.6))
    for z in (6.32,5.50):rod((0,-.36,z),(0,-.26,z),.065,steel,6,.012)
    for z in (1.0,1.55,2.1,2.65,3.2):rod((-.40 if int(z*20)%2 else .40,-.05,z),(0,-.05,z),.030,steel,12)
    plate=painted((.86,.60,.02),'plate',.22,.36,4,.35);box((.44,.03,.50),(0,-.235,2.35),plate,.02);bolt=flat((.02,.02,.02),.5)
    bpy.ops.mesh.primitive_plane_add();o=last();me=o.data;me.clear_geometry()
    pts=[(.05,.19),(-.10,-.02),(-.01,-.02),(-.06,-.20),(.10,.04),(.01,.04)];me.from_pydata([(x,-.256,2.35+z) for x,z in pts],[],[(0,1,2,5),(2,3,4,5)]);o.location=(0,0,0);finish(o,bolt,smooth=False)
    shoot('mast')
@job
def reel():
    # Seen along its axle, so the game can turn it: open between the spokes.
    s=reset((760,760),110);camera(s,(0,0,0),20,(0,0),0,ortho=4.5)
    light(s,(-3,-7,4),700,5,(1,.95,.88));light(s,(3,-6,-2),320,5,(.70,.82,1));light(s,(0,4,0),500,4,(1,.85,.6))
    red=painted((.60,.055,.02),'wheel',.34,.36,2.6,.45);steel=rusty('hub',.24,.32,4,(.60,.62,.65))
    ring(1.96,.135,(0,0,0),red,(math.pi/2,0,0),(1,1,1));ring(1.96,.05,(0,-.13,0),steel,(math.pi/2,0,0))
    for i in range(6):
        a=i*math.pi/3+.26;c,z=math.cos(a),math.sin(a);rod((c*.34,-.02,z*.34),(c*1.92,-.02,z*1.92),.095,red,24);rod((c*1.96,-.22,z*1.96),(c*1.96,-.08,z*1.96),.075,steel,6,.012)
    rod((0,-.20,0),(0,.12,0),.52,red,64,.05);rod((0,-.30,0),(0,.12,0),.27,steel,48,.04);rod((0,-.40,0),(0,-.28,0),.13,steel,6,.02)
    for i in range(6):a=i*math.pi/3-.26;rod((math.cos(a)*.40,-.26,math.sin(a)*.40),(math.cos(a)*.40,-.18,math.sin(a)*.40),.05,steel,6,.01)
    shoot('reel')
