"""The loads of Primitivo's two finishers: the tail of a flatbed truck with three
containers (whole and crushed), the crane hook, and the forklift he drives, in layers.
Usage: PROPS_OUT=folder python cargo.py [name ...]; then python pack-cargo.py <folder>
One unit is one metre. Every object is seen without perspective, so the game can put
them together with the same projection: see `project` in arena/cargo.js."""
from studio import *
from mathutils import noise as N
import json
want=sys.argv[1:];JOBS=[]
def job(f):JOBS.append(f);return f
ROAD=(-22,6);LIFT=(38,9) # yaw and pitch of the truck and its load, and of the forklift
def project(p,view):
    b,a=map(math.radians,view);x,y,z=p;return x*math.cos(b)+y*math.sin(b),z*math.cos(a)+(y*math.cos(b)-x*math.sin(b))*math.sin(a)
def view(centre,width,height,angle,density,samples=72,k=1.0):
    """Studio around a point; the sun comes from the upper left of the picture."""
    s=reset((round(width*density),round(height*density)),samples,.05);c=Vector(centre);b=math.radians(angle[0]);r=max(width,height)/3.2
    def lamp(right,near,up,power,size,color):light(s,c+Vector((right*math.cos(b)+near*math.sin(b),right*math.sin(b)-near*math.cos(b),up))*r,power*k*r*r,size*r,color,c)
    lamp(-3.4,5.5,6,900,1.3,(1,.91,.78));lamp(6,5,1.2,230,3.6,(.58,.72,1));lamp(3.5,-5,5,850,1.3,(1,.80,.55));lamp(-6,1.5,1.5,200,2,(.75,.83,1))
    camera(s,centre,40,(angle[1],angle[0]),0,ortho=max(width,height));global NOW;NOW=(centre,width,height,angle,density);return s
def snap(name):
    c,w,h,a,d=NOW;u,v=project(c,a);shoot(name);OUT.mkdir(parents=True,exist_ok=True);(OUT/f'{name}.json').write_text(json.dumps([u-w/2,v+h/2,w])) # left, top, width of the picture
def beam(a,b,w,h,mat,n=1,bevel=.012):
    """Square bar from a to b in n stretches, so that it can be bent."""
    a,b=Vector(a),Vector(b);d=(b-a);o=box((w,h,d.length),(0,0,0),mat,bevel)
    if n>1:
        import bmesh
        m=bmesh.new();m.from_mesh(o.data)
        for i in range(1,n):
            z=-d.length/2+d.length*i/n;bmesh.ops.bisect_plane(m,geom=m.verts[:]+m.edges[:]+m.faces[:],plane_co=(0,0,z),plane_no=(0,0,1))
        m.to_mesh(o.data);m.free()
    o.location=(a+b)/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler() if abs(d.normalized().z)<.999 else (0,0,0);return o
def grid(name,rows,mat,thick=0):
    k=len(rows[0]);o=mesh(name,[v for r in rows for v in r],[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(len(rows)-1) for j in range(k-1)],mat,False)
    if thick:q=o.modifiers.new('t','SOLIDIFY');q.thickness=thick;q.offset=0
    return o

# Containers --------------------------------------------------------------------
L,W,H=2.9,2.1,2.2
def waves(length,period,depth):
    """Trapezoidal corrugation as (distance, depth) pairs."""
    out=[];n=max(1,round(length/period));p=length/n
    for i in range(n):
        for q,d in ((.0,0),(.12,0),(.30,0),(.34,.25),(.46,.9),(.50,1),(.66,1),(.80,1),(.84,.75),(.96,.1)):out.append(((i+q)*p,d*depth))
    return out+[(length,0)]
def container(color,level=0,seed=0):
    paint=painted(color,'paint',.47,.50,1.7,.62).set(coat=.04);steel=rusty('steel',.35,.42,4,(.46,.46,.47));dark=painted(tuple(c*.55 for c in color),'frame',.52,.45,2.2,.7);seal=rubber();hole=flat((.004,.004,.004),.9)
    hx,hy=L/2,W/2;p=.13
    for x in (-hx+p/2,hx-p/2):
        for y in (-hy+p/2,hy-p/2):beam((x,y,.02),(x,y,H-.02),p,p,dark,14)
    for z,h in ((.085,.17),(H-.055,.11)):
        for y in (-hy+.05,hy-.05):beam((-hx,y,z),(hx,y,z),h,.10,dark,22)
        for x in (-hx+.05,hx-.05):beam((x,-hy,z),(x,hy,z),.10,h,dark,14)
    for x in (-.62,.62): # fork pockets
        box((.30,.012,.095),(x,-hy-.002,.085),hole,.004)
    for y in (-hy+.035,hy-.035): # corrugated walls
        s=-1 if y<0 else 1;prof=waves(L-2*p,.245,.05);grid('wall',[[(-hx+p+a,y-s*d,.16+(H-.26)*j/30) for a,d in prof] for j in range(31)],paint,.008)
    prof=waves(L-.1,.245,.03);grid('roof',[[(-hx+.05+a,-hy+.04+(W-.08)*j/22,H-.02-d) for a,d in prof] for j in range(23)],paint,.008)
    grid('floor',[[(-hx+.05+(L-.1)*i/12,-hy+.05+(W-.1)*j/10,.14) for i in range(13)] for j in range(11)],dark,.02)
    prof=waves(W-2*p,.24,.045);grid('end',[[(hx-.03-d,-hy+p+a,.16+(H-.26)*j/24) for a,d in prof] for j in range(25)],paint,.008)
    for x in (-hx+.085,hx-.085): # corner castings with their holes
        for y in (-hy+.08,hy-.08):
            for z in (.06,H-.06):
                box((.19,.18,.13),(x,y,z),steel,.014);box((.085,.20,.055),(x,y,z),hole,.02);box((.21,.07,.055),(x,y,z),hole,.02)
    # Doors, with their gaskets, hinges, four locking bars, cams and handles.
    for side in (-1,1):
        w=(W-2*p)/2-.012;y0=side*(w/2+.008);face=-hx+.055;rows=[]
        for j in range(27):
            z=.17+(H-.30)*j/26;q=((z-.17)/(H-.30)*4)%1;d=.032 if .16<q<.84 and 0<j<26 else 0
            rows.append([(face+(d if .05<i/14<.95 else 0),y0-w/2+w*i/14,z) for i in range(15)])
        grid('door',rows,paint,.02)
        for z in (.17,H-.13):beam((face-.012,y0-w/2,z),(face-.012,y0+w/2,z),.02,.03,seal,10)
        for yy in (y0-w/2+.008,y0+w/2-.008):beam((face-.012,yy,.17),(face-.012,yy,H-.13),.02,.022,seal,12)
        for f in (.30,.74):
            yy=y0+side*(f-.5)*w;n=12
            path([(face-.065,yy,.05+(H-.10)*i/n) for i in range(n+1)],.020,steel)
            for z in (.10,H-.10,.50,1.05,1.62):box((.06,.085,.05),(face-.05,yy,z),steel,.01)
            path([(face-.085,yy,.88+.10*(f>.5)),(face-.105,yy-side*.10,.87+.10*(f>.5)),(face-.10,yy-side*.30,.86+.10*(f>.5))],.014,steel);box((.03,.10,.07),(face-.07,yy-side*.27,.87+.10*(f>.5)),steel,.01)
        for z in (.36,.84,1.34,1.84):rod((face-.03,side*(hy-.085),z-.055),(face-.03,side*(hy-.085),z+.055),.026,steel,16);box((.02,.15,.06),(face-.035,side*(hy-.16),z),steel,.008)
    white=flat((.62,.62,.58),.5);amber=flat((.75,.33,.01),.5)
    box((.005,.16,.16),(-hx+.036,.66,1.50),amber,.001);box((.005,.24,.15),(-hx+.036,-.68,1.82),white,.001);box((.005,.20,.10),(-hx+.036,-.68,1.62),white,.001)
    for i in range(3):box((.30-.06*i,.004,.035),(hx-.62,-hy+.012,1.86-i*.07),white,.001)
    # One mesh, so that the blows fold all of it together.
    bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=next(o for o in bpy.context.scene.objects if o.type=='MESH')
    for o in bpy.context.scene.objects:
        if o.type not in ('MESH','CURVE'):o.select_set(False)
    bpy.ops.object.convert(target='MESH')
    if level:
        for o in bpy.context.selected_objects:
            m=o.matrix_world;i=m.inverted()
            for v in o.data.vertices:v.co=i@dent(m@v.co,level,seed)
            o.data.update()
def dent(p,k,seed):
    """Folds a container under what fell on it: walls buckle outwards, the roof caves in."""
    x,y,z=p;h=max(0,min(1,z/H));hx,hy=L/2,W/2;n=lambda a,b,c:N.noise(Vector((a+seed*7.3,b-seed*3.1,c+seed)))
    corner=min(1,(abs(abs(x)-hx)/.5)**2+(abs(abs(y)-hy)/.5)**2)**.5;belly=math.sin(math.pi*h)
    fold=math.sin(h*math.pi*3.4+n(x*.9,y*.9,0)*4.5)*belly
    out=k*(.42*belly*(.55+.9*n(x*.8,y*.8,1.3))+.20*fold)*(.45+.55*corner)
    wide=abs(x)/hx,abs(y)/hy
    if wide[1]>.85:y+=math.copysign(out,y)
    if wide[0]>.85:x+=math.copysign(out*.85,x)
    cave=(1-(x/hx)**2*.55)*(1-(y/hy)**4*.5)
    squeeze=1-k*(.86+.30*n(x*.7,y*.7,5))
    z=z*squeeze-k*.34*cave*h**6+k*.13*n(x*2.2,y*2.2,z*2.2)*belly
    x+=k*h*.34*n(seed,1,2)+k*.10*n(x*1.8,y,z*2.4);y+=k*.06*n(x*2,y*2,z*2.5)
    return Vector((x,y,max(.0,z)))
PAINTS=((.018,.105,.42),(.50,.095,.018),(.60,.59,.54))
def crate(name,i,level=0):
    top=H*(1-level*.55);view((0,0,top/2),4.1 if level else 3.85,top+.95+(.35 if level else 0),ROAD,150);container(PAINTS[i],level,i+1);snap(name)
@job
def boxes():
    for i in range(3):crate(f'box{i}',i)
@job
def dented():crate('dent0',0,.13)
@job
def crushed():
    for i,k in ((0,.46),(1,.22),(2,.26)):crate(f'crush{i}',i,k)

# Truck -------------------------------------------------------------------------
BED=1.08
@job
def truck():
    view((3.75,0,.78),8.6,2.3,ROAD,118,96);dark=painted((.045,.047,.052),'chassis',.46,.5,2.5,.8);steel=rusty('steel',.42,.50,2.4);red=painted((.33,.022,.016),'rail',.50,.42,2.4,.75);yellow=painted((.75,.42,.02),'yellow',.40,.45,3,.8);tyre=rubber()
    wood=Mat('wood');g=wood.noise(2.2,10,.72,(1,14,1));wood.set(color=wood.mix(wood.ramp(g,(.35,0.),(.68,1.)),(.055,.032,.018),(.24,.155,.085)),rough=.85).bump(g,.5,.02)
    for i in range(15):box((7.5,.136,.05),(3.78,-1.02+i*.1457,BED-.027),wood,.006)
    for y in (-1.10,1.10):box((7.6,.07,.17),(3.8,y,BED-.085),red,.014)
    for i in range(12):rod((.35+i*.64,-1.14,BED-.20),(.35+i*.64,-1.14,BED-.02),.017,steel,12);path([(.27+i*.64,-1.14,BED-.17),(.35+i*.64,-1.20,BED-.20),(.43+i*.64,-1.14,BED-.17)],.013,steel)
    box((.09,2.27,.20),(.0,0,BED-.10),red,.016)
    for y in (-.43,.43):box((7.5,.09,.26),(3.85,y,.84),dark,.014)
    for i in range(9):box((.07,2.1,.10),(.5+i*.82,0,.94),dark,.01)
    # Tail: bumper with hazard plates, lamps, plate holder, hitch and mudflaps.
    for y in (-.62,.62):box((.08,.09,.40),(.10,y,.74),dark,.01)
    box((.10,2.2,.15),(.03,0,.53),dark,.02);lamp=flat((.62,.010,.012),.18,0,'lamp',.9);amber=flat((.85,.30,.01),.2,0,'amber',.6)
    for s in (-1,1):
        for i in range(5):box((.012,.085,.115),(-.026,s*(.34+i*.098),.53),yellow if i%2 else lamp,.002)
        box((.06,.36,.15),(-.02,s*.90,.82),dark,.02);rod((-.07,s*.99,.82),(-.02,s*.99,.82),.058,lamp,32,.01);rod((-.07,s*.84,.82),(-.02,s*.84,.82),.058,amber,32,.01)
        box((.02,.52,.62),(.42,s*.84,.50),tyre,.01);box((.03,.56,.05),(.42,s*.84,.82),steel,.01)
    box((.02,.42,.13),(-.045,0,.80),flat((.55,.55,.52),.5),.01);rod((-.12,0,.62),(.05,0,.62),.045,steel,24);ring(.06,.022,(-.15,0,.62),steel,(0,math.pi/2,0))
    # Axles, springs, far wheels, landing legs, side guard and tool box.
    for x in AXLES:
        rod((x,-.9,.49),(x,.9,.49),.07,steel,24);path([(x-.55,-.55,.72),(x,-.55,.58),(x+.55,-.55,.72)],.05,steel)
        wheel(x,.86,.49,.49,tyre,far=True)
    for y in (-.75,.75):box((.11,.11,.72),(5.3,y,.55),steel,.012);box((.30,.28,.03),(5.3,y,.17),steel,.01)
    for z in (.46,.66):box((1.75,.03,.09),(3.95,-1.08,z),steel,.01)
    for x in (3.2,4.7):box((.05,.05,.5),(x,-1.05,.70),dark,.01)
    box((.62,.42,.40),(6.1,-.85,.72),yellow,.03);box((.03,2.2,1.1),(7.56,0,BED+.55),red,.02)
    snap('truck')
AXLES=(1.22,2.36)
def wheel(x,y,z,r,tyre,far=False,turn=0,lugs=30,holes=6,rim=(.55,.54,.50),wide=.27,deep=.05):
    """Everything repeats every sixth of a turn."""
    dust=Mat('dust');n=dust.noise(5,9,.7);dust.set(color=dust.mix(dust.ramp(n,(.40,0.),(.78,1.)),(.020,.019,.019),(.13,.10,.075)),rough=.88).bump(dust.noise(22,6),.2,.01)
    ring(r*.77,r*.235,(x,y,z),dust,(math.pi/2,0,0),(1,1,wide/2/(r*.235)))
    for i in range(lugs):
        a=turn+i/lugs*math.tau
        for s in (-1,1):q=a+(s>0)*math.pi/lugs;box((r*.13,wide*.42,r*.10),(x+math.sin(q)*r*(.90+deep),y+s*wide*.20,z+math.cos(q)*r*(.90+deep)),dust,.006,turn=(0,q,s*.32))
    m=painted(rim,'rim',.42,.45,5,.8);steel=rusty('hub',.38,.48,6);dark=flat((.01,.01,.01),.9);near=y-wide*.42
    if far:return
    rod((x,near+.05,z),(x,y+.1,z),r*.60,dark,64);ring(r*.585,r*.040,(x,near,z),m,(math.pi/2,0,0))
    v=[];f=[];k=96;prof=((.57,.02),(.50,.07),(.40,.075),(.30,.045),(.22,.0),(.0,.0))
    for q,d in prof:v+=[(x+math.cos(j/k*math.tau)*r*q,near+d,z+math.sin(j/k*math.tau)*r*q) for j in range(k)]
    mesh('disc',v,[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(len(prof)-1) for j in range(k)],m)
    for i in range(holes):
        a=turn+i/holes*math.tau;rod((x+math.sin(a)*r*.45,near+.055,z+math.cos(a)*r*.45),(x+math.sin(a)*r*.45,near+.12,z+math.cos(a)*r*.45),r*.065,dark,24)
        a+=math.pi/holes;rod((x+math.sin(a)*r*.27,near-.005,z+math.cos(a)*r*.27),(x+math.sin(a)*r*.27,near+.06,z+math.cos(a)*r*.27),r*.035,steel,6)
    rod((x,near-.05,z),(x,near+.05,z),r*.15,steel,32,.012)
WHEELS=5 # frames of a sixth of a turn
@job
def roadwheel():
    for i in range(WHEELS):view((0,0,0),1.12,1.12,ROAD,180,48);wheel(0,0,0,.49,None,turn=i/WHEELS*math.tau/6,lugs=36,deep=.03);snap(f'road{i}')

# Crane hook --------------------------------------------------------------------
def tapered(points,mat):
    c=bpy.data.curves.new('p','CURVE');c.dimensions='3D';c.resolution_u=14;s=c.splines.new('NURBS');s.points.add(len(points)-1);c.bevel_depth=1;c.bevel_resolution=10;c.use_fill_caps=True
    for p,q in zip(s.points,points):p.co=(*q[:3],1);p.radius=q[3]
    s.use_endpoint_u=True;s.order_u=4;o=bpy.data.objects.new('p',c);bpy.context.collection.objects.link(o);c.materials.append(mat.m);return o
@job
def hook():
    view((0,0,-.62),.95,1.75,(-28,7),330,110);yellow=painted((.78,.43,.015),'yellow',.46,.38,4,.6);black=painted((.018,.018,.02),'black',.40,.45,5,.5);steel=rusty('steel',.28,.36,3.5,(.42,.42,.43));bright=rusty('bright',.2,.30,6,(.6,.6,.6));red=painted((.42,.02,.012),'forged',.52,.36,4,.6)
    for y in (-.125,.125):
        o=mesh('cheek',[],[],yellow);pts=[(-.16,.0),(.16,.0),(.27,-.16),(.27,-.40),(.15,-.60),(-.15,-.60),(-.27,-.40),(-.27,-.16)];v=[(x,y+d,z) for d in (-.02,.02) for x,z in pts];k=len(pts)
        o.data.from_pydata(v,[],[tuple(range(k)),tuple(reversed(range(k,2*k)))]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)]);o.data.materials.clear();o.data.materials.append(yellow.m);b=o.modifiers.new('b','BEVEL');b.width=.022;b.segments=4
    for i in range(3): # hazard bands, kept inside the plate
        z=-.14-.15*i;half=.225
        mesh('band',[(-half,-.1462,z-.10),(half,-.1462,z+.06),(half,-.1462,z+.125),(-half,-.1462,z-.035)],[(0,1,2,3)],black,False)
    for y in (-.05,.05):rod((0,y-.03,-.28),(0,y+.03,-.28),.235,steel,64,.012);ring(.235,.022,(0,y-.03,-.28),bright,(math.pi/2,0,0));ring(.235,.022,(0,y+.03,-.28),bright,(math.pi/2,0,0))
    rod((0,-.19,-.28),(0,.19,-.28),.060,bright,6,.008);ring(.075,.014,(0,-.155,-.28),steel,(math.pi/2,0,0))
    for x,z in ((-.17,-.12),(.17,-.12),(-.14,-.52),(.14,-.52)):rod((x,-.168,z),(x,.168,z),.030,bright,6,.005)
    box((.26,.22,.10),(0,0,-.62),steel,.025);rod((0,0,-.78),(0,0,-.60),.085,bright,40,.014);rod((0,0,-.84),(0,0,-.77),.062,steel,32,.01)
    c=Vector((0.0,0,-1.10));pts=[(0,0,-.70,.050),(0,0,-.82,.054),(-.015,0,-.90,.058)]
    for deg,r,w in ((125,.205,.064),(158,.205,.072),(195,.200,.082),(232,.198,.090),(270,.196,.092),(305,.198,.084),(338,.204,.068),(8,.214,.052),(32,.232,.036),(44,.248,.020)):a=math.radians(deg);pts.append((c.x+math.cos(a)*r,0,c.z+math.sin(a)*r,w))
    tapered(pts,red);path([(-.03,-.02,-.86),(.07,-.03,-.93),(.185,-.02,-1.02)],.017,bright,flat_width=.05);rod((-.03,-.085,-.86),(-.03,.085,-.86),.022,bright,16)
    snap('hook')

# Forklift ----------------------------------------------------------------------
# Front axle at x=0, forks forward (+x), ground at z=0.
GOLD=(.80,.36,.008);SEAT=.93;REAR=-1.38;HALF=.50
FRAME=((-.45,0,1.18),4.0,3.0)
def lift(samples=96):return view(*FRAME[:1],*FRAME[1:],LIFT,185,samples)
def pillar(points,mat,r=.032):return path(points,r,mat)
@job
def cabin():
    """What is behind the driver: far pillars, seat, far half of the roof, far wheels."""
    lift();gold=painted(GOLD,'gold',.40,.36,2.6,.55);dark=painted((.030,.031,.034),'dark',.40,.45,3,.6);vinyl=flat((.014,.014,.016),.42);wheel(0,.50,.33,.33,None,far=True,wide=.24);wheel(REAR,.46,.27,.27,None,far=True,wide=.20)
    pillar([(.22,.46,.9),(.16,.47,1.3),(-.10,.47,2.02),(-.16,.47,2.13)],dark);pillar([(-1.28,.44,.9),(-1.20,.46,1.6),(-1.05,.47,2.05),(-.98,.47,2.13)],dark)
    for x in (-.24,-.40,-.56,-.72,-.88):rod((x,-.02,2.13),(x,.47,2.13),.020,dark,16)
    box((.90,.05,.05),(-.57,.47,2.13),dark,.015)
    o=box((.16,.46,.66),(-.98,.02,1.28),vinyl,.07,turn=(0,-.16,0),segments=6);box((.12,.34,.18),(-1.05,.02,1.66),vinyl,.05,turn=(0,-.16,0),segments=6);box((.52,.48,.14),(-.72,.02,.92),vinyl,.06,segments=6)
    snap('cabin')
@job
def chassis():
    """What is in front of him: hull, dashboard, wheel, near pillars and the near half of the roof."""
    lift();gold=painted(GOLD,'gold',.40,.34,2.6,.55);dark=painted((.030,.031,.034),'dark',.40,.45,3,.6);steel=rusty('steel',.35,.46,4);vinyl=flat((.014,.014,.016),.42);hole=flat((.003,.003,.003),.9)
    # Hull: engine hood under the seat, side panels, step and rear counterweight.
    box((1.02,.92,.34),(-.78,0,.72),gold,.06,segments=5);box((.60,.98,.20),(-.18,0,.42),dark,.03);box((1.10,1.0,.36),(-.72,0,.42),gold,.05,segments=5);box((.34,.06,.22),(-.16,-.49,.40),hole,.03)
    o=box((.52,1.02,.74),(-1.60,0,.68),gold,.13,segments=8);box((.10,.66,.30),(-1.84,0,.62),dark,.03)
    for i in range(5):box((.22,.012,.022),(-1.62,-.512,.72+i*.045),hole,.004)
    box((.52,.012,.10),(-.86,-.506,.50),dark,.01) # band on the side
    for i in range(7):box((.030,.014,.145),(-1.10+i*.085,-.508,.50),gold,.002,turn=(0,.5,0))
    # Near hip guard of the seat and lever box: they cover the seated driver from the waist down.
    box((.50,.10,.15),(-.74,-.36,.955),vinyl,.05,segments=6);box((.30,.10,.10),(-.34,-.40,.93),dark,.03)
    # Fenders.
    guard=painted(GOLD,'guard',.10,.38,2.6,.5)
    for x,z,r,w in ((0,.33,.42,1.02),(REAR,.27,.35,.98)):
        v=[];n=22
        for i in range(n+1):a=math.radians(4+172*i/n);v.append([(x+math.cos(a)*r,-w/2,z+math.sin(a)*r),(x+math.cos(a)*r,-w/2+.26,z+math.sin(a)*r)])
        grid('fender',v,guard if x==0 else dark,.03)
    # Dashboard, column and steering wheel.
    box((.20,.84,.56),(.14,0,.84),gold,.05,turn=(0,-.10,0),segments=5);box((.10,.60,.16),(.07,0,1.10),dark,.03,turn=(0,-.35,0))
    rod((.08,0,1.02),(-.10,0,1.24),.034,dark,24);ring(.17,.019,(-.11,0,1.25),vinyl,(0,-.72,0));rod((-.105,0,1.235),(-.125,0,1.262),.05,dark,24,.008)
    for i in range(3):a=i/3*math.tau;e=Vector((math.cos(a)*math.cos(.72),math.sin(a),math.cos(a)*math.sin(.72)))*.16;rod(Vector((-.11,0,1.25)),Vector((-.11,0,1.25))+e,.012,dark,12)
    for i in range(3):y=-.20-.07*i;rod((.02,y,1.08),(-.06,y,1.24),.009,steel,12);ball(.022,(-.06,y,1.25),flat((.35,.01,.01) if i==0 else (.02,.02,.02),.3))
    # Near pillars, near half of the roof, and the beacon.
    pillar([(.22,-.46,.9),(.16,-.47,1.3),(-.10,-.47,2.02),(-.16,-.47,2.13)],dark);pillar([(-1.28,-.44,.9),(-1.20,-.46,1.6),(-1.05,-.47,2.05),(-.98,-.47,2.13)],dark)
    for x in (-.24,-.40,-.56,-.72,-.88):rod((x,-.47,2.13),(x,-.02,2.13),.020,dark,16)
    box((.90,.05,.05),(-.57,-.47,2.13),dark,.015);box((.05,.96,.05),(-.15,0,2.13),dark,.015);box((.05,.96,.05),(-1.0,0,2.13),dark,.015)
    rod((-.9,.0,2.15),(-.9,.0,2.19),.055,dark,24);rod((-.9,0,2.19),(-.9,0,2.30),.045,flat((.9,.32,.01),.15,0,'beacon',1.6),24,.014)
    for y in (-.36,.36):rod((.05,y,.50),(.30,y,.75),.040,steel,24) # tilt cylinders
    snap('chassis')
@job
def mast():
    lift();dark=painted((.045,.046,.050),'mast',.47,.42,3,.6);steel=rusty('steel',.35,.46,4);chrome=rusty('chrome',.14,.22,6,(.62,.62,.63))
    for y in (-.36,.36):box((.13,.075,2.02),(.43,y,1.10),dark,.012);box((.05,.02,1.96),(.47,y-math.copysign(.045,y),1.10),steel,.004)
    for z in (.18,1.05,2.06):box((.06,.78,.10),(.36,0,z),dark,.012)
    rod((.42,0,.15),(.42,0,1.30),.055,dark,32);rod((.42,0,1.30),(.42,0,2.0),.032,chrome,24)
    snap('mast')
@job
def inner():
    """Second stage of the mast: it climbs half as much as the forks."""
    lift();dark=painted((.060,.061,.066),'inner',.50,.42,3,.6);steel=rusty('steel',.35,.46,4);chain=rusty('chain',.30,.40,9,(.35,.35,.35))
    for y in (-.265,.265):box((.10,.06,2.0),(.45,y,1.10),dark,.010);box((.03,.012,1.95),(.505,y,1.10),steel,.003)
    for z in (.2,2.05):box((.06,.58,.09),(.44,0,z),dark,.012)
    for y in (-.10,.10):
        rod((.45,y-.02,2.02),(.45,y+.02,2.02),.06,steel,32,.006)
        for i in range(46):box((.014,.030 if i%2 else .018,.036),(.505,y,.14+i*.0405),chain,.004)
    snap('inner')
@job
def carriage():
    """Side-shifting plates the forks run on, with the load backrest."""
    lift();dark=painted((.040,.041,.045),'plate',.50,.42,3,.6);steel=rusty('steel',.28,.40,4);gold=painted(GOLD,'gold',.44,.36,3,.6)
    for z in (.16,.50):box((.07,1.06,.10),(.56,0,z),dark,.012);rod((.60,-.50,z+.005),(.60,.50,z+.005),.022,steel,24)
    for y in (-.48,-.16,.16,.48):box((.04,.045,.92),(.55,y,.60),gold if abs(y)>.4 else dark,.010)
    box((.045,1.01,.045),(.55,0,1.05),gold,.010)
    for y in (-.26,.26):rod((.52,y-.16,.33),(.52,y+.16,.33),.030,steel,24) # rams that close the forks
    snap('carriage')
@job
def fork():
    """One fork, in the middle; the game shifts it to either side."""
    lift();m=rusty('fork',.26,.34,3.5,(.34,.34,.355));edge=rusty('edge',.16,.24,6,(.66,.66,.67))
    box((.085,.17,.60),(.640,0,.31),m,.014);rows=[]
    for i in range(13):
        q=i/12;x=.60+1.15*q;w=.088*(1-max(0,q-.72)/.28*.66);t=.088*(1-.70*q);rows.append([(x,-w,.035),(x,-w*.6,.035-t/2),(x,w*.6,.035-t/2),(x,w,.035),(x,w*.6,.035+t/2),(x,-w*.6,.035+t/2),(x,-w,.035)])
    grid('blade',rows,m);mesh('tip',rows[-1][:6],[tuple(range(6))],edge,False)
    for s in (-1,1):path([(x[0][0],s*abs(x[0][1]),.035) for x in rows],.010,edge) # both edges ground sharp
    path([(.64,0,.10),(.66,0,.045),(.74,0,.035)],.045,m);snap('fork')
@job
def liftwheel():
    for i in range(WHEELS):view((0,0,0),.84,.84,LIFT,230,48);wheel(0,0,0,.33,None,turn=i/WHEELS*math.tau/6,lugs=24,rim=(.66,.64,.58),wide=.24);snap(f'tyre{i}')

# Flesh -------------------------------------------------------------------------
@job
def gut():
    # A loop of bowel laid straight, tileable from end to end.
    s=reset((180,512),96);light(s,(-4,-6,4),1000,2,(1,.93,.82));light(s,(6,-3,1),300,3,(.62,.78,1));light(s,(3,5,3),900,1.6,(1,.80,.55));camera(s,(0,0,0),20,(0,0),0,ortho=4.0)
    m=Skin('gut');n=m.noise(3.2,9,.66);f=m.noise(11,8,.7);m.set(color=m.mix(m.ramp(n,(.40,0.),(.62,1.)),m.mix(m.ramp(f,(.45,0.),(.6,1.)),(.52,.13,.10),(.62,.27,.20)),(.30,.012,.014)),rough=.20,coat=.8,sub=.15).bump(f,.25,.03)
    q,k=700,64;v=[];sym=[]
    for i in range(q+1):
        z=-4+8*i/q;t=z/4*math.tau;c,w=math.cos(t),math.sin(t);bulge=.40*(1+.13*math.sin(t*3)+.16*N.noise(Vector((c*1.6,w*1.6,3)))) ;ox=.10*math.sin(t)+.05*math.sin(t*2+1)
        for j in range(k):a=j/k*math.tau;r=bulge*(1+.05*N.noise(Vector((c*4,w*4,math.cos(a)*2))));v.append((ox+math.cos(a)*r,math.sin(a)*r,z));sym.append((c*.9+math.cos(a)*.4,w*.9+math.sin(a)*.4,math.cos(a)*.8))
    o=mesh('gut',v,[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(q) for j in range(k)],m);attribute(o,sym);shoot('gut')

for f in JOBS:
    if not want or f.__name__ in want:f()
