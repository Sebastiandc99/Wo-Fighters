"""The loads of Primitivo's two finishers: the tail of a flatbed truck with three
containers (whole and crushed), the crane hook, and the forklift he drives, in layers.
Usage: PROPS_OUT=folder python cargo.py [name ...]; then python pack-cargo.py <folder>
One unit is one metre. Every object is seen without perspective, so the game can put
them together with the same projection: see `project` in arena/cargo.js.
Names that end in `m` are for the picture turned left to right: their signs are written
backwards, so that they read well once flipped."""
from studio import *
from mathutils import noise as N
from PIL import Image,ImageDraw,ImageFont,ImageOps
import json
want=sys.argv[1:];JOBS=[]
def job(f):JOBS.append(f);return f
ROAD=(-22,6);LIFT=(38,9) # yaw and pitch of the truck and its load, and of the forklift
def project(p,view):
    b,a=map(math.radians,view);x,y,z=p;return x*math.cos(b)+y*math.sin(b),z*math.cos(a)+(y*math.cos(b)-x*math.sin(b))*math.sin(a)
def view(centre,width,height,angle,density,samples=44,floor=0):
    """Open air around a point; the sun comes from the upper left of the picture."""
    s=reset((round(width*density),round(height*density)),samples,-.10,'AgX - Medium High Contrast');b=math.radians(angle[0]);right,near=Vector((math.cos(b),math.sin(b),0)),Vector((math.sin(b),-math.cos(b),0))
    daylight(s,'city',.62,turn=b+2.2,sun=4.6,aim=right*.62-near*.58-Vector((0,0,.72)),floor=floor)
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
FONT='/usr/share/fonts/truetype/freefont/FreeSansBold.ttf';INK=400 # pixels of paint per metre
def signs(name,size,labels,mirror):
    """Painted signs of one wall as a mask: (text or drawing, x, top, height), in metres."""
    im=Image.new('L',(round(size[0]*INK),round(size[1]*INK)),0)
    for what,x,y,h in labels:
        if callable(what):t=what(round(h*INK))
        else:f=ImageFont.truetype(FONT,round(h*INK*1.36));l,u,r,d=f.getbbox(what);t=Image.new('L',(r-l,d-u),0);ImageDraw.Draw(t).text((-l,-u),what,255,f)
        if mirror:t=ImageOps.mirror(t)
        im.paste(255,(round(x*INK),round((size[1]-y)*INK)),t)
    (OUT/'signs').mkdir(parents=True,exist_ok=True);f=str((OUT/'signs'/f'{name}{"m" if mirror else ""}.png').resolve());im.transpose(Image.FLIP_TOP_BOTTOM).transpose(Image.FLIP_TOP_BOTTOM).save(f);return f
def peaks(h):
    t=Image.new('L',(round(h*1.9),h),0);d=ImageDraw.Draw(t);w=t.width;d.polygon([(0,h),(w*.34,h*.10),(w*.50,h*.50),(w*.64,h*.26),(w,h)],255);d.polygon([(w*.10,h),(w*.35,h*.42),(w*.47,h*.72),(w*.63,h*.50),(w*.84,h)],0);return t
def bars(h):
    t=Image.new('L',(round(h*1.1),h),0);d=ImageDraw.Draw(t)
    for i in range(3):d.polygon([(t.width*(.02+.30*i),h),(t.width*(.24+.30*i),0),(t.width*(.42+.30*i),0),(t.width*(.20+.30*i),h)],255)
    return t
def rule(w):return lambda h:Image.new('L',(round(w*INK),h),255)
SIGNS=(([(peaks,.30,1.66,.32),('PUNA LINE',.98,1.64,.235),('PNAU 482913 7',1.86,2.00,.075),('22G1',2.44,1.88,.07)],'PNAU 482913 7'),([(bars,.32,1.68,.40),('ANDINA',.86,1.66,.36),('ADNU 307254 1',1.86,2.00,.075),('22G1',2.44,1.88,.07)],'ADNU 307254 1'),([('SUR AUSTRAL',.34,1.60,.25),(rule(2.16),.34,1.27,.045),('SRAU 651038 4',1.86,2.00,.075),('22G1',2.44,1.88,.07)],'SRAU 651038 4'))
def doors(code):return [(code,1.13,2.00,.072),('22G1',1.13,1.89,.065)]+[q for i,(k,v) in enumerate((('MAX. GROSS','30.480 KG'),('TARE','2.230 KG'),('NET','28.250 KG'),('CU. CAP.','33,2 CU.M'))) for q in ((k,1.13,1.72-i*.082,.036),(v,1.50,1.72-i*.082,.036))]
def printed(file,size,ink,axis):
    """Sign painted on the wall itself: it follows every fold and wears off with it."""
    def paint(m,under,fine,mid):
        t=m.n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(file);t.image.colorspace_settings.name='Non-Color';t.extension='CLIP';c=m.n.new('ShaderNodeCombineXYZ')
        m.l.new(m.math('DIVIDE',m.math('ADD',m.axis(m.p,axis),size[0]/2),size[0]),c.inputs[0]);m.l.new(m.math('DIVIDE',m.axis(m.p,2),size[1]),c.inputs[1]);m.l.new(c.outputs[0],t.inputs[0])
        return m.mix(m.times(t.outputs[0],m.ramp(m.add(m.times(fine,.6),m.times(mid,.4)),(.40,.10),(.50,.92))),under,ink)
    return paint
def waves(length,period,depth):
    """Trapezoidal corrugation as (distance, depth) pairs."""
    out=[];n=max(1,round(length/period));p=length/n
    for i in range(n):
        for q,d in ((.0,0),(.12,0),(.28,0),(.31,.10),(.34,.25),(.46,.90),(.49,.99),(.52,1),(.66,1),(.79,1),(.82,.90),(.94,.22),(.97,.04)):out.append(((i+q)*p,d*depth))
    return out+[(length,0)]
def container(i,level=0,mirror=False):
    color=PAINTS[i];ink=(.56,.55,.51) if i<2 else (.030,.060,.13);side,code=SIGNS[i];old=dict(wear=(.50,.62,.48)[i]+(.35 if level else 0),rust=(.72,.85,.85)[i],fade=(.26,.22,.05)[i],streak=(.75,.8,1.)[i],rest=True,low=.36,dust=.34)
    wall=weathered(color,'wall',decal=printed(signs(f'side{i}',(L,H),side,mirror),(L,H),ink,0),**old);front=weathered(color,'front',decal=printed(signs(f'door{i}',(W,H),doors(code),not mirror),(W,H),ink,1),**old);paint=weathered(color,'paint',**old)
    dark=weathered(tuple(c*.72 for c in color),'frame',edge=.03,**{**old,'wear':old['wear']+.22,'rust':min(1,old['rust']+.2)});steel=iron('steel',(.36,.355,.35),.55,.42,.4,rest=True);cast=weathered(tuple(c*.60 for c in color),'cast',edge=.035,**{**old,'wear':.9,'rust':.95})
    seal=Worn('seal',True);seal.set(color=seal.mix(seal.ramp(seal.noise(12,8,.7),(.4,0.),(.7,1.)),(.012,.012,.012),(.085,.070,.055)),rough=.85);hole=flat((.004,.004,.004),.9)
    hx,hy=L/2,W/2;p=.13
    for x in (-hx+p/2,hx-p/2):
        for y in (-hy+p/2,hy-p/2):beam((x,y,.02),(x,y,H-.02),p,p,dark,14,.016)
    for z,h in ((.085,.17),(H-.055,.11)):
        for y in (-hy+.05,hy-.05):beam((-hx,y,z),(hx,y,z),h,.10,dark,22,.014)
        for x in (-hx+.05,hx-.05):beam((x,-hy,z),(x,hy,z),.10,h,dark,14,.014)
    for y in (-hy+.006,-hy-.004):beam((-hx+.14,y,H-.118),(hx-.14,y,H-.118),.014,.02,dark,22,.003) # weld under the top rail
    for x in (-.62,.62): # fork pockets
        box((.34,.02,.125),(x,-hy-.002,.085),dark,.012);box((.28,.03,.085),(x,-hy-.004,.085),hole,.004)
    for y in (-hy+.035,hy-.035): # corrugated walls
        s=-1 if y<0 else 1;prof=waves(L-2*p,.245,.05);grid('wall',[[(-hx+p+a,y-s*d,.16+(H-.26)*j/40) for a,d in prof] for j in range(41)],wall if y<0 else paint,.006)
    prof=waves(L-.1,.245,.03);grid('roof',[[(-hx+.05+a,-hy+.04+(W-.08)*j/22,H-.02-d) for a,d in prof] for j in range(23)],paint,.006)
    grid('floor',[[(-hx+.05+(L-.1)*i/12,-hy+.05+(W-.1)*j/10,.14) for i in range(13)] for j in range(11)],dark,.02)
    prof=waves(W-2*p,.24,.045);grid('end',[[(hx-.03-d,-hy+p+a,.16+(H-.26)*j/24) for a,d in prof] for j in range(25)],paint,.006)
    for x in (-hx+.085,hx-.085): # corner castings with their holes
        for y in (-hy+.08,hy-.08):
            for z in (.06,H-.06):
                box((.19,.18,.13),(x,y,z),cast,.016,segments=4);box((.085,.20,.055),(x,y,z),hole,.02);box((.21,.07,.055),(x,y,z),hole,.02)
    # Doors, with their gaskets, hinges, four locking bars, cams and handles.
    for side_ in (-1,1):
        w=(W-2*p)/2-.012;y0=side_*(w/2+.008);face=-hx+.055;rows=[]
        for j in range(41):
            z=.17+(H-.30)*j/40;q=((z-.17)/(H-.30)*5)%1;d=.032*max(0,min(1,(.34-abs(q-.5))/.05))
            rows.append([(face+(d*max(0,min(1,(.46-abs(i/20-.5))/.03))),y0-w/2+w*i/20,z) for i in range(21)])
        grid('door',rows,front,.02)
        for z in (.17,H-.13):beam((face-.012,y0-w/2,z),(face-.012,y0+w/2,z),.02,.03,seal,10,.006)
        for yy in (y0-w/2+.008,y0+w/2-.008):beam((face-.012,yy,.17),(face-.012,yy,H-.13),.02,.022,seal,12,.006)
        for f in (.30,.74):
            yy=y0+side_*(f-.5)*w;n=14
            path([(face-.065,yy,.05+(H-.10)*i/n) for i in range(n+1)],.019,steel)
            for z in (.10,H-.10):box((.085,.10,.075),(face-.045,yy,z),cast,.012);box((.05,.06,.035),(face-.088,yy,z),steel,.008)
            for z in (.50,1.05,1.62):box((.050,.095,.055),(face-.055,yy,z),steel,.012);rod((face-.07,yy-.036,z),(face-.088,yy-.036,z),.010,steel,6);rod((face-.07,yy+.036,z),(face-.088,yy+.036,z),.010,steel,6)
            h=.88+.13*(f>.5);path([(face-.080,yy,h),(face-.110,yy-side_*.08,h),(face-.105,yy-side_*.20,h-.01),(face-.10,yy-side_*.33,h-.012)],.0125,steel);box((.045,.055,.10),(face-.065,yy-side_*.28,h),steel,.010);box((.02,.022,.05),(face-.118,yy-side_*.28,h-.02),steel,.006)
        for z in (.36,.84,1.34,1.84):rod((face-.03,side_*(hy-.085),z-.055),(face-.03,side_*(hy-.085),z+.055),.024,steel,16);box((.02,.17,.06),(face-.035,side_*(hy-.17),z),cast,.008);rod((face-.04,side_*(hy-.20),z),(face-.058,side_*(hy-.20),z),.013,steel,8)
    plate=iron('plate',(.62,.62,.60),.15,.36,.2,rest=True);box((.006,.20,.16),(-hx+.030,-.70,1.16),plate,.002) # approval plate
    # One mesh, so that the blows fold all of it together; its paint remembers where it was.
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.context.scene.objects:o.select_set(o.type in ('MESH','CURVE') and o.visible_camera)
    bpy.context.view_layer.objects.active=next(o for o in bpy.context.selected_objects if o.type=='MESH');bpy.ops.object.convert(target='MESH')
    for o in bpy.context.selected_objects:
        m=o.matrix_world;back=m.inverted();attribute(o,[m@v.co for v in o.data.vertices])
        if level:
            for v in o.data.vertices:v.co=back@dent(m@v.co,level,i+1)
            o.data.update()
def dent(p,k,seed):
    """Folds a container under what fell on it: walls buckle outwards, the roof caves in."""
    x,y,z=p;h=max(0,min(1,z/H));hx,hy=L/2,W/2;n=lambda a,b,c:N.noise(Vector((a+seed*7.3,b-seed*3.1,c+seed)))
    corner=min(1,(abs(abs(x)-hx)/.5)**2+(abs(abs(y)-hy)/.5)**2)**.5;belly=math.sin(math.pi*h)
    fold=math.asin(math.sin(h*math.pi*3.4+n(x*.9,y*.9,0)*4.5)*.985)/1.4*belly # sharp, like sheet metal
    crease=(1-abs(n(x*1.7+h,y*1.7,h*2.3))*3.2)*belly
    out=k*(.42*belly*(.55+.9*n(x*.8,y*.8,1.3))+.24*fold+.10*crease)*(.45+.55*corner)
    wide=abs(x)/hx,abs(y)/hy
    if wide[1]>.85:y+=math.copysign(out,y)
    if wide[0]>.85:x+=math.copysign(out*.85,x)
    cave=(1-(x/hx)**2*.55)*(1-(y/hy)**4*.5)
    squeeze=1-k*(.86+.30*n(x*.7,y*.7,5))
    z=z*squeeze-k*.34*cave*h**6+k*.13*n(x*2.2,y*2.2,z*2.2)*belly
    x+=k*h*.34*n(seed,1,2)+k*.10*n(x*1.8,y,z*2.4);y+=k*.06*n(x*2,y*2,z*2.5)
    return Vector((x,y,max(.0,z)))
PAINTS=((.020,.072,.195),(.265,.050,.022),(.50,.49,.455))
def crate(name,i,level=0):
    for mirror in (False,True):top=H*(1-level*.55);view((0,0,top/2),4.1 if level else 3.85,top+.95+(.35 if level else 0),ROAD,150);container(i,level,mirror);snap(name+'m'*mirror)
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
    view((3.75,0,.78),8.6,2.3,ROAD,125);dark=weathered((.030,.031,.034),'chassis',.55,.7,.75,.2,.5,low=0);steel=iron('steel',(.33,.325,.32),.6,.45,.5,.4);red=weathered((.23,.020,.014),'rail',.75,.7,.35,.25,.42,low=0,edge=.02);yellow=weathered((.62,.33,.02),'yellow',.7,.6,.5,.2,.45,low=0);tyre=tyred();white=weathered((.62,.61,.57),'white',.3,.2,.5,0,.35,low=0);tape=weathered((.42,.012,.010),'tape',.3,.1,.4,0,.3,low=0)
    wood=Worn('wood');g=wood.noise(1.6,10,.72,(1,16,1));b=wood.noise(2.3,8,.66);board=wood.n.new('ShaderNodeTexWhiteNoise');board.noise_dimensions='1D';wood.l.new(wood.n.new('ShaderNodeObjectInfo').outputs['Random'],board.inputs['W'])
    c=wood.mix(wood.ramp(g,(.35,0.),(.66,1.)),(.045,.030,.020),(.27,.205,.145));c=wood.mix(wood.times(board.outputs[0],.55),c,(.10,.075,.055));c=wood.mix(wood.ramp(b,(.50,0.),(.68,.75)),c,(.022,.017,.013))
    wood.set(color=c,rough=.88).bump(g,.6,.02).bump(wood.noise(24,8,.7,(.3,3,1)),.25,.01)
    for i in range(15):box((7.5,.136,.05),(3.78,-1.02+i*.1457,BED-.027+.004*math.sin(i*2.7)),wood,.008)
    for i in range(9):
        for j in range(15):rod((.5+i*.82,-1.02+j*.1457,BED-.01),(.5+i*.82,-1.02+j*.1457,BED+.004),.013,steel,8)
    for i in range(13):box((.27,.004,.05),(.20+i*.60,-1.1365,BED-.055),tape if i%2 else white,.001) # reflective tape
    for y in (-1.10,1.10):box((7.6,.07,.17),(3.8,y,BED-.085),red,.014)
    for i in range(12):rod((.35+i*.64,-1.14,BED-.20),(.35+i*.64,-1.14,BED-.02),.017,steel,12);path([(.27+i*.64,-1.14,BED-.17),(.35+i*.64,-1.20,BED-.20),(.43+i*.64,-1.14,BED-.17)],.013,steel)
    box((.09,2.27,.20),(.0,0,BED-.10),red,.016)
    for y in (-.43,.43):box((7.5,.09,.26),(3.85,y,.84),dark,.014)
    for i in range(9):box((.07,2.1,.10),(.5+i*.82,0,.94),dark,.01)
    # Tail: bumper with hazard plates, lamps, plate holder, hitch and mudflaps.
    for y in (-.62,.62):box((.08,.09,.40),(.10,y,.74),dark,.01)
    box((.10,2.2,.15),(.03,0,.53),dark,.02);lamp=flat((.42,.006,.007),.16,0,'lamp',.25);amber=flat((.60,.17,.008),.18,0,'amber',.2)
    for s in (-1,1):
        for i in range(5):box((.012,.085,.115),(-.026,s*(.34+i*.098),.53),yellow if i%2 else lamp,.002)
        box((.06,.36,.15),(-.02,s*.90,.82),dark,.02);rod((-.07,s*.99,.82),(-.02,s*.99,.82),.058,lamp,32,.01);rod((-.07,s*.84,.82),(-.02,s*.84,.82),.058,amber,32,.01)
        box((.02,.52,.62),(.42,s*.84,.50),tyre,.01);box((.03,.56,.05),(.42,s*.84,.82),steel,.01)
    box((.02,.42,.13),(-.045,0,.80),white,.01);rod((-.12,0,.62),(.05,0,.62),.045,steel,24);ring(.06,.022,(-.15,0,.62),steel,(0,math.pi/2,0))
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
def wheel(x,y,z,r,tyre,far=False,turn=0,lugs=30,holes=6,rim=(.42,.41,.38),wide=.27,deep=.05):
    """Everything repeats every sixth of a turn."""
    dust=tyred(scale=.5/r)
    ring(r*.77,r*.235,(x,y,z),dust,(math.pi/2,0,0),(1,1,wide/2/(r*.235)))
    for q_,d in ((.86,.006),(.70,.004)):ring(r*q_,r*.012,(x,y-wide*.47,z),dust,(math.pi/2,0,0))
    for i in range(lugs):
        a=turn+i/lugs*math.tau
        for s in (-1,1):q=a+(s>0)*math.pi/lugs;box((r*.13,wide*.42,r*.10),(x+math.sin(q)*r*(.90+deep),y+s*wide*.20,z+math.cos(q)*r*(.90+deep)),dust,.006,turn=(0,q,s*.32))
    m=weathered(rim,'rim',.6,.75,.45,.15,.45,low=0,edge=.02,scale=1.6);steel=iron('hub',(.30,.29,.28),.7,.5,.7,.3,scale=1.5);dark=flat((.01,.01,.01),.9);near=y-wide*.42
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
    for i in range(WHEELS):view((0,0,0),1.12,1.12,ROAD,200,floor=-.5);wheel(0,0,0,.49,None,turn=i/WHEELS*math.tau/6,lugs=36,deep=.03);snap(f'road{i}')

# Crane hook --------------------------------------------------------------------
def tapered(points,mat):
    c=bpy.data.curves.new('p','CURVE');c.dimensions='3D';c.resolution_u=14;s=c.splines.new('NURBS');s.points.add(len(points)-1);c.bevel_depth=1;c.bevel_resolution=10;c.use_fill_caps=True
    for p,q in zip(s.points,points):p.co=(*q[:3],1);p.radius=q[3]
    s.use_endpoint_u=True;s.order_u=4;o=bpy.data.objects.new('p',c);bpy.context.collection.objects.link(o);c.materials.append(mat.m);return o
def bands(m,paint,fine,mid):
    """Hazard stripes, painted on the plate."""
    u=m.math('FRACT',m.math('MULTIPLY',m.add(m.times(m.axis(m.p,0),.55),m.axis(m.p,2)),6.4),0);return m.mix(m.times(m.ramp(u,(.50,0.),(.515,1.)),m.ramp(fine,(.30,.25),(.42,1.))),paint,(.016,.016,.017))
def rubbed(m,paint,fine,mid):
    """The slings wear the saddle of the hook down to greasy steel."""
    bowl=m.ramp(m.math('ADD',m.axis(m.p,2),1.40),(.02,1.),(.34,0.));return m.mix(m.ramp(m.add(m.times(mid,.6),m.times(fine,.4),m.times(bowl,.10)),(.50,0.),(.56,.92)),paint,m.mix(fine,(.030,.024,.020),(.13,.115,.10)))
@job
def hook():
    view((0,0,-.62),.95,1.75,(-28,7),330,44,-3);k=dict(low=0,dust=.25,scale=2.2,edge=.012);yellow=weathered((.50,.245,.018),'yellow',.95,.85,fade=.18,gloss=.45,streak=1,decal=bands,**k);steel=iron('steel',(.34,.335,.33),.35,.40,.8,.1,scale=2);bright=iron('bright',(.52,.515,.50),.15,.30,.6,0,scale=2);red=weathered((.22,.010,.006),'forged',1,.8,fade=.04,gloss=.50,streak=.9,decal=rubbed,**k)
    for y in (-.125,.125):
        o=mesh('cheek',[],[],yellow);pts=[(-.16,.0),(.16,.0),(.27,-.16),(.27,-.40),(.15,-.60),(-.15,-.60),(-.27,-.40),(-.27,-.16)];v=[(x,y+d,z) for d in (-.02,.02) for x,z in pts];k=len(pts)
        o.data.from_pydata(v,[],[tuple(range(k)),tuple(reversed(range(k,2*k)))]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)]);o.data.materials.clear();o.data.materials.append(yellow.m);b=o.modifiers.new('b','BEVEL');b.width=.022;b.segments=4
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
GOLD=(.57,.215,.008);SEAT=.93;REAR=-1.38;HALF=.50
FRAME=((-.45,0,1.18),4.0,3.0)
def lift(samples=44):return view(*FRAME[:1],*FRAME[1:],LIFT,200,samples)
def prism(points,y0,y1,mat,bevel=.01,segments=3):
    """Side profile (x, z) extruded from y0 to y1, with a narrow rounded edge."""
    k=len(points);o=mesh('prism',[(x,y,z) for y in (y0,y1) for x,z in points],[tuple(range(k)),tuple(reversed(range(k,2*k)))]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)],mat,False)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent();bpy.ops.object.mode_set(mode='OBJECT')
    b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=segments;b.limit_method='ANGLE';b.angle_limit=.6;b.harden_normals=True
    for f in o.data.polygons:f.use_smooth=True
    return o
def hull(wear=.9,**k):return weathered(GOLD,'hull',wear,.92,.34,.10,.38,streak=1,edge=.030,low=.55,scale=2.1,**k)
def frame(wear=.6,color=(.022,.0225,.024)):return weathered(color,'frame',wear,.45,.20,.06,.44,streak=.3,edge=.018,low=.5,scale=1.5)
def seat():
    m=Worn('vinyl');n=m.noise(6,8,.7);f=m.noise(160,3,.6);return m.set(color=m.mix(m.ramp(n,(.42,0.),(.70,.8)),(.011,.011,.012),(.095,.078,.060)),rough=m.ramp(n,(.3,.36),(.7,.7))).bump(f,.16,.003).bump(n,.2,.02)
def pillar(points,mat,r=.032):return path(points,r,mat)
@job
def cabin():
    """What is behind the driver: far pillars, seat, far half of the roof, far wheels."""
    lift();gold=hull();dark=frame();vinyl=seat();wheel(0,.50,.33,.33,None,far=True,wide=.24);wheel(REAR,.46,.27,.27,None,far=True,wide=.20)
    pillar([(.22,.46,.9),(.16,.47,1.3),(-.10,.47,2.02),(-.16,.47,2.13)],dark);pillar([(-1.28,.44,.9),(-1.20,.46,1.6),(-1.05,.47,2.05),(-.98,.47,2.13)],dark)
    for x in (-.24,-.40,-.56,-.72,-.88):rod((x,-.02,2.13),(x,.47,2.13),.020,dark,16)
    box((.90,.05,.05),(-.57,.47,2.13),dark,.015)
    o=box((.16,.46,.66),(-.98,.02,1.28),vinyl,.07,turn=(0,-.16,0),segments=6);box((.12,.34,.18),(-1.05,.02,1.66),vinyl,.05,turn=(0,-.16,0),segments=6);box((.52,.48,.14),(-.72,.02,.92),vinyl,.06,segments=6)
    snap('cabin')
@job
def chassis():
    for mirror in (False,True):front(mirror);snap('chassis'+'m'*mirror)
def front(mirror):
    """What is in front of him: hull, dashboard, wheel, near pillars and the near half of the roof."""
    lift();SIDE=(4,2);name=printed(signs('brand',SIDE,[('YUNQUE',.95,.480,.070),('35',1.36,.480,.070)],mirror),SIDE,(.020,.020,.021),0) if not mirror else printed(signs('brand',SIDE,[('YUNQUE',1.06,.480,.070),('35',.95,.480,.070)],True),SIDE,(.020,.020,.021),0)
    number=printed(signs('number',SIDE,[('08',.36,.875,.15)],mirror),SIDE,(.60,.59,.55),0);gold=hull(decal=name);dark=frame();steel=iron('steel',(.32,.315,.31),.35,.42,.9,.15);vinyl=seat();hole=flat((.003,.003,.003),.9)
    # Hull: pressed-steel frame with its step, engine hood under the seat and cast counterweight.
    cast=weathered((.040,.041,.043),'cast',.85,.6,.4,.10,.52,streak=.5,edge=.03,low=.6,scale=1.8,decal=number);label=weathered((.60,.58,.52),'label',.4,.2,.4,0,.4,low=0);black=frame(.5)
    prism([(-1.30,.27),(-.62,.27),(-.54,.34),(-.54,.60),(-1.30,.60)],-.50,.50,gold,.014);prism([(-.56,.24),(.10,.24),(.10,.33),(-.47,.33),(-.50,.60),(-.56,.60)],-.50,.50,black,.012)
    prism([(-.50,.46),(-.38,.48),(-.30,.60),(-.50,.60)],-.49,.49,black,.01)
    for i in range(6):rod((-.50+i*.055,-.515,.338),(-.47+i*.055,-.47,.338),.006,steel,6) # grip of the step
    prism([(-1.32,.60),(-1.32,.93),(-1.24,.985),(-.62,.90),(-.34,.885),(-.27,.84),(-.25,.60)],-.465,.465,gold,.022)
    prism([(-1.33,.34),(-1.58,.30),(-1.83,.34),(-1.92,.46),(-1.93,.74),(-1.86,.96),(-1.72,1.045),(-1.33,1.045)],-.515,.515,cast,.045)
    prism([(-1.345,.985),(-1.71,.985),(-1.815,.93),(-1.79,.90),(-1.345,.93)],-.521,.521,gold,.004) # painted band of the casting
    for i in range(7): # hood louvers, pressed out of the sheet
        x=-1.22+i*.062;box((.018,.014,.17),(x,-.462,.75),hole,.004,turn=(0,.22,0));box((.018,.020,.17),(x+.016,-.466,.75),gold,.006,turn=(0,.22,0))
    for z in (.60,):box((1.06,.006,.010),(-.79,-.498,z),hole,.001)
    for x in (-1.26,-.60):
        for z in (.31,.56):rod((x,-.492,z),(x,-.508,z),.014,steel,6)
    box((.07,.018,.032),(-.66,-.468,.80),steel,.006);box((.14,.006,.085),(-.47,-.467,.74),label,.002);box((.12,.005,.018),(-.47,-.470,.762),flat((.40,.02,.01),.5),.001)
    for i in range(4):box((.10,.005,.006),(-.47,-.470,.742-i*.012),hole,.001)
    gas=weathered((.43,.43,.415),'gas',.8,.7,.4,.05,.42,low=0,scale=2);rod((-1.55,-.27,1.20),(-1.55,.27,1.20),.135,gas,48,.05);rod((-1.55,-.37,1.20),(-1.55,-.26,1.20),.085,gas,32,.012);rod((-1.55,-.41,1.20),(-1.55,-.34,1.20),.022,iron('brass',(.55,.36,.12),0,.3),16)
    for y in (-.15,.15):ring(.140,.010,(-1.55,y,1.20),steel,(math.pi/2,0,0));box((.22,.05,.05),(-1.55,y,1.06),black,.008)
    path([(-1.55,-.40,1.20),(-1.50,-.47,1.15),(-1.40,-.475,1.02),(-1.34,-.47,.90)],.013,vinyl)
    # Near hip guard of the seat and lever box: they cover the seated driver from the waist down.
    box((.50,.10,.15),(-.74,-.36,.955),vinyl,.035,segments=5);box((.30,.10,.10),(-.34,-.40,.93),black,.014)
    # Fenders: an arch of bent plate with its lip.
    guard=hull(.55)
    for x,z,r,m in ((0,.33,.385,guard),(REAR,.27,.325,cast)):
        turns=[math.radians(8+(150 if x==0 else 164)*i/28) for i in range(29)];arch=lambda q:[(x+math.cos(a)*q,z+math.sin(a)*q) for a in turns]
        prism(arch(r)+arch(r+.028)[::-1],-.515,-.24,m,.005);prism(arch(r)+arch(r+.050)[::-1],-.522,-.505,m,.004)
    # Dashboard, column and steering wheel.
    prism([(.10,.50),(.03,.78),(.02,1.02),(.10,1.10),(.19,1.10),(.25,1.0),(.27,.52)],-.43,.43,gold,.018);prism([(-.01,.98),(.06,1.13),(.20,1.13),(.22,1.07),(.03,.96)],-.36,.36,dark,.012);prism([(.10,.60),(.14,.60),(.14,.95),(.10,.95)],-.434,-.42,hole,.004)
    for z in (.56,1.02):rod((.15,-.425,z),(.15,-.438,z),.013,steel,6)
    rod((.08,0,1.02),(-.10,0,1.24),.034,dark,24);ring(.17,.019,(-.11,0,1.25),vinyl,(0,-.72,0));rod((-.105,0,1.235),(-.125,0,1.262),.05,dark,24,.008)
    for i in range(3):a=i/3*math.tau;e=Vector((math.cos(a)*math.cos(.72),math.sin(a),math.cos(a)*math.sin(.72)))*.16;rod(Vector((-.11,0,1.25)),Vector((-.11,0,1.25))+e,.012,dark,12)
    for i in range(3):y=-.20-.07*i;rod((.02,y,1.08),(-.06,y,1.24),.009,steel,12);ball(.022,(-.06,y,1.25),flat((.35,.01,.01) if i==0 else (.02,.02,.02),.3))
    # Near pillars, near half of the roof, and the beacon.
    pillar([(.22,-.46,.9),(.16,-.47,1.3),(-.10,-.47,2.02),(-.16,-.47,2.13)],dark);pillar([(-1.28,-.44,.9),(-1.20,-.46,1.6),(-1.05,-.47,2.05),(-.98,-.47,2.13)],dark)
    for x in (-.24,-.40,-.56,-.72,-.88):rod((x,-.47,2.13),(x,-.02,2.13),.020,dark,16)
    box((.90,.05,.05),(-.57,-.47,2.13),dark,.015);box((.05,.96,.05),(-.15,0,2.13),dark,.015);box((.05,.96,.05),(-1.0,0,2.13),dark,.015)
    rod((-.9,.0,2.15),(-.9,.0,2.19),.055,dark,24);rod((-.9,0,2.19),(-.9,0,2.30),.045,flat((.62,.20,.008),.12,0,'beacon',.5),24,.014)
    for y in (-.36,.36):rod((.05,y,.50),(.30,y,.75),.040,steel,24) # tilt cylinders
@job
def mast():
    lift();dark=frame(.8);steel=iron('steel',(.32,.315,.31),.35,.42,.9,.15);chrome=iron('chrome',(.62,.62,.61),0,.14,.3,0)
    for y in (-.36,.36):box((.13,.075,2.02),(.43,y,1.10),dark,.012);box((.05,.02,1.96),(.47,y-math.copysign(.045,y),1.10),steel,.004)
    for z in (.18,1.05,2.06):box((.06,.78,.10),(.36,0,z),dark,.012)
    rod((.42,0,.15),(.42,0,1.30),.055,dark,32);rod((.42,0,1.30),(.42,0,2.0),.032,chrome,24)
    for y in (-.20,-.235):path([(.40,y,.25),(.47,y,.30),(.475,y,1.0),(.475,y,1.9),(.43,y,2.02)],.013,seat()) # hoses
    for z in (.45,.9,1.5,1.95):
        for y in (-.36,.36):rod((.49,y,z),(.50,y,z),.016,steel,6)
    snap('mast')
@job
def inner():
    """Second stage of the mast: it climbs half as much as the forks."""
    lift();dark=frame(.9,(.040,.041,.044));steel=iron('steel',(.32,.315,.31),.35,.42,.9,.15);chain=iron('chain',(.26,.25,.24),.3,.38,1,0,edge=.004)
    for y in (-.265,.265):box((.10,.06,2.0),(.45,y,1.10),dark,.010);box((.03,.012,1.95),(.505,y,1.10),steel,.003)
    for z in (.2,2.05):box((.06,.58,.09),(.44,0,z),dark,.012)
    for y in (-.10,.10):
        rod((.45,y-.02,2.02),(.45,y+.02,2.02),.06,steel,32,.006)
        for i in range(46):box((.014,.030 if i%2 else .018,.036),(.505,y,.14+i*.0405),chain,.004)
    snap('inner')
@job
def carriage():
    """Side-shifting plates the forks run on, with the load backrest."""
    lift();dark=frame(.95);steel=iron('steel',(.40,.395,.385),.2,.34,.8,.1);gold=hull(.9)
    for z in (.16,.50):box((.07,1.06,.10),(.56,0,z),dark,.012);rod((.60,-.50,z+.005),(.60,.50,z+.005),.022,steel,24)
    for y in (-.48,-.16,.16,.48):box((.04,.045,.92),(.55,y,.60),gold if abs(y)>.4 else dark,.010)
    box((.045,1.01,.045),(.55,0,1.05),gold,.010)
    for y in (-.26,.26):rod((.52,y-.16,.33),(.52,y+.16,.33),.030,steel,24) # rams that close the forks
    snap('carriage')
@job
def fork():
    """One fork, in the middle; the game shifts it to either side."""
    lift();m=iron('fork',(.34,.335,.33),.45,.34,.4,.05,edge=.02);edge=iron('edge',(.66,.655,.64),0,.20,.1,0)
    box((.085,.17,.60),(.640,0,.31),m,.014);rows=[]
    for i in range(13):
        q=i/12;x=.60+1.15*q;w=.088*(1-max(0,q-.72)/.28*.66);t=.088*(1-.70*q);rows.append([(x,-w,.035),(x,-w*.6,.035-t/2),(x,w*.6,.035-t/2),(x,w,.035),(x,w*.6,.035+t/2),(x,-w*.6,.035+t/2),(x,-w,.035)])
    grid('blade',rows,m);mesh('tip',rows[-1][:6],[tuple(range(6))],edge,False)
    for s in (-1,1):path([(x[0][0],s*abs(x[0][1]),.035) for x in rows],.010,edge) # both edges ground sharp
    path([(.64,0,.10),(.66,0,.045),(.74,0,.035)],.045,m);snap('fork')
@job
def liftwheel():
    for i in range(WHEELS):view((0,0,0),.84,.84,LIFT,240,floor=-.34);wheel(0,0,0,.33,None,turn=i/WHEELS*math.tau/6,lugs=24,rim=(.50,.47,.40),wide=.24);snap(f'tyre{i}')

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
