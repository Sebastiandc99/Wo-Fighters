"""Objects of the finishing scenes. Usage: python finale.py [name ...]"""
from studio import *
from mathutils import noise as N
BOLD='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf';SIGNS='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
want=sys.argv[1:] if Path(sys.argv[0]).name=="finale.py" else ["-"]
def job(f):
    if not want or f.__name__ in want:f()
def lumps(items,mat,resolution=.045,rough=0,scale=3,seed=0):
    """Smooth union of ellipsoids; a negative size carves. Items: (x,y,z),(rx,ry,rz)[,-1]"""
    d=bpy.data.metaballs.new('m');d.resolution=d.render_resolution=resolution;d.threshold=.5
    for it in items:
        e=d.elements.new(type='ELLIPSOID');e.co=it[0];e.radius=1.0;k=1.62;e.size_x,e.size_y,e.size_z=(v*k for v in it[1]);e.use_negative=len(it)>2;e.stiffness=2.0
    o=bpy.data.objects.new('m',d);bpy.context.collection.objects.link(o);bpy.context.view_layer.update()
    mesh=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
    n=bpy.data.objects.new('mesh',mesh);bpy.context.collection.objects.link(n)
    if rough:
        for v in mesh.vertices:v.co+=v.normal*rough*N.noise(v.co*scale+Vector((seed,seed,0)))
    return finish(n,mat)
def ivory():
    m=Mat('ivory');big=m.noise(2.6,9,.7);fine=m.noise(22,8,.75);dirt=m.math('MULTIPLY',m.ramp(big,(.42,0.),(.75,1.)),m.ramp(fine,(.35,.4),(.7,1.)))
    cav=m.ramp(m.edges(.40,.50),(0.,1.),(1.,0.))
    return m.set(color=m.mix(cav,m.mix(dirt,(.82,.74,.58),(.48,.35,.20)),(.16,.09,.05)),rough=.55,coat=.15).bump(fine,.25,.012).bump(big,.25,.03)
def leather(color=(.33,.17,.065)):
    m=Mat('leather');big=m.noise(2.4,9,.7);fine=m.noise(30,8,.7);return m.set(color=m.mix(m.ramp(big,(.40,0.),(.80,1.)),color,tuple(c*.30 for c in color)),rough=m.ramp(big,(.3,.42),(.8,.85))).bump(fine,.35,.015).bump(big,.3,.04)
def flesh():
    m=Mat('flesh');big=m.noise(2.2,9,.7,(1,1,.4),1.2);fine=m.noise(14,8,.7);return m.set(color=m.mix(m.ramp(big,(.46,0.),(.62,1.)),(.34,.008,.012),m.mix(m.ramp(fine,(.4,0.),(.7,1.)),(.62,.05,.05),(.78,.42,.34))),rough=.16,coat=1.0).bump(fine,.5,.04).bump(big,.5,.08)
@job
def bones():
    s=reset((420,130),72);rig(s);camera(s,(0,0,0),12,(12,8),100);b=ivory()
    lumps([((x,0,0),(.52,.17,.17)) for x in (-.7,-.35,0,.35,.7)]+[((sx*1.18,0,sz*.17),(.26,.24,.22)) for sx in (-1,1) for sz in (-1,1)]+[((sx*.98,0,0),(.24,.19,.20)) for sx in (-1,1)],b,rough=.05);shoot('bone')
    s=reset((320,340),84);rig(s);camera(s,(0,0,-.05),12,(3,-20),100);b=ivory()
    lumps([((0,.22,.42),(.86,1.02,.80)),((0,-.38,.02),(.60,.46,.46)),((0,-.46,-.38),(.42,.36,.30)),((-.56,-.36,-.10),(.24,.34,.16)),((.56,-.36,-.10),(.24,.34,.16)),((-.33,-.66,.32),(.32,.16,.10)),((.33,-.66,.32),(.32,.16,.10)),
        ((-.33,-.98,.04),(.27,.40,.25),-1),((.33,-.98,.04),(.27,.40,.25),-1),((0,-1.02,-.24),(.13,.34,.20),-1)],b,.04,.03)
    dark=flat((.012,.006,.006),.9)
    for x in (-.33,.33):ball(.29,(x,-.60,.05),dark,(1,.62,.88),32)
    ball(.15,(0,-.72,-.24),dark,(.8,.6,1.3),24);tooth=ivory()
    for i in range(7):a=(i-3)*.21;box((.105,.10,.20),(math.sin(a)*.44,-.40-math.cos(a)*.40,-.70),tooth,.03,turn=(0,0,a))
    shoot('skull')
    s=reset((240,150),72);rig(s);camera(s,(0,0,0),12,(3,-20),130);b=ivory()
    lumps([((math.sin(a)*.48,-.02-math.cos(a)*.42,-.10),(.20,.18,.19)) for a in (-1.3,-.9,-.5,-.15,.15,.5,.9,1.3)]+[((sx*.52,.30,.16),(.13,.20,.34)) for sx in (-1,1)]+[((0,-.42,-.20),(.26,.18,.16))],b,.035,.03)
    for i in range(6):a=(i-2.5)*.22;box((.10,.09,.18),(math.sin(a)*.44,-.06-math.cos(a)*.42,.12),ivory(),.03,turn=(0,0,a))
    shoot('jaw')
    s=reset((330,420),84);rig(s,1.1);camera(s,(0,0,0),14,(6,-14),100);b=ivory()
    for i in range(13):ball(.155,(0,.34+.10*math.sin(i*.35),1.35-i*.235),b,(1.05,1,.72),24)
    for k in range(8):
        z=1.15-k*.225;w=(.62,.78,.90,.96,.98,.94,.86,.74)[k];front=k<6
        for sd in (-1,1):
            pts=[(0,.40,z),(sd*w*.62,.52,z-.02),(sd*w,.12,z-.12),(sd*w*.92,-.34,z-.24)]+([(sd*w*.50,-.60,z-.27),(sd*.10,-.62,z-.20)] if front else [(sd*w*.70,-.50,z-.32)])
            path(pts,.068,b)
    box((.20,.10,1.15),(0,-.62,.42),b,.05)
    for sd in (-1,1):path([(sd*.06,-.60,1.0),(sd*.5,-.44,1.16),(sd*1.05,-.10,1.20)],.075,b);lumps([((sd*.86,.42,.78),(.34,.09,.46))],b,.05,.02)
    shoot('ribs')
    s=reset((300,190),72);rig(s);camera(s,(0,0,0),12,(6,-10),105);b=ivory()
    lumps([((sd*.62,.04,.20),(.46,.17,.40)) for sd in (-1,1)]+[((sd*.36,-.10,-.26),(.30,.15,.17)) for sd in (-1,1)]+[((0,.10,.16),(.30,.20,.36)),((sd:=0,-.16,-.34),(.18,.12,.12)),((.36,-.18,-.10),(.15,.34,.13),-1),((-.36,-.18,-.10),(.15,.34,.13),-1)],b,.045,.03);shoot('pelvis')
@job
def meat():
    for i in range(3):
        s=reset((170,150),72);rig(s,1.2);camera(s,(0,0,0),9,(15,0),84);f=flesh();r=[N.noise(Vector((i*9.1,k*3.7,2))) for k in range(12)]
        lumps([((r[0]*.7,0,r[1]*.4),(.72,.5,.42)),((.45+r[2]*.4,.1,r[3]*.6),(.42,.4,.36)),((-.5+r[4]*.4,0,r[5]*.6),(.46,.4,.34))],f,.05,.26,2.3,i*5)
        if i==1:lumps([((x,0,.10),(.4,.12,.12)) for x in (.5,.8,1.05)]+[((1.25,0,.18),(.2,.18,.15)),((1.25,0,.02),(.2,.18,.15))],ivory())
        shoot(f'meat{i}')
@job
def boot():
    s=reset((320,290),84);rig(s,1.1);camera(s,(0,0,0),12,(8,10),105);k=leather();sole=rubber((.03,.025,.022))
    lumps([((-.42,0,.55),(.42,.36,.62)),((-.46,0,-.05),(.44,.38,.42)),((.05,0,-.22),(.50,.38,.34)),((.62,0,-.36),(.52,.42,.27)),((.86,0,-.36),(.34,.40,.27)),((-.42,0,1.25),(.40,.35,.18),-1)],k,.04,.05,2.4)
    lumps([((-.42,0,.96),(.44,.39,.11))],leather((.20,.10,.04)),.04);ball(.33,(-.42,0,1.02),flat((.015,.01,.01),.9),(1,.86,.18))
    box((1.95,.84,.17),(.22,0,-.57),sole,.07);box((.62,.82,.16),(-.42,0,-.69),sole,.05)
    for i in range(7):box((.10,.86,.09),(.06+i*.18,0,-.67),sole,.02)
    lace=flat((.75,.66,.30),.8)
    for i in range(5):a=i/4;rod((-.10+a*.34,-.33,.62-a*.62),(.02+a*.34,.20,.66-a*.62),.028,lace,12)
    shoot('boot')
@job
def panel():
    # Shuttering: ply face, timber walers and the tie bars.
    s=reset((300,520),72);rig(s,1.1);camera(s,(0,0,0),16,(6,16),96)
    m=Mat('ply');g=m.noise(1.3,10,.7,(9,9,.5),.6);f=m.noise(24,8);splat=m.ramp(m.noise(3.2,9,.7),(.60,0.),(.68,.85));m.set(color=m.mix(splat,m.mix(m.ramp(g,(.35,0.),(.68,1.)),(.55,.31,.12),(.26,.12,.04)),(.42,.42,.40)),rough=.75).bump(g,.3,.03).bump(f,.15,.01)
    t=Mat('timber');g=t.noise(1.4,10,.7,(.5,9,9),.6);t.set(color=t.mix(t.ramp(g,(.35,0.),(.68,1.)),(.62,.40,.18),(.32,.17,.06)),rough=.8).bump(g,.35,.03);st=rusty('tie',.3,.5,4)
    box((1.9,.10,3.6),(0,0,0),m,.02)
    for z in (-1.35,-.45,.45,1.35):
        box((2.1,.26,.30),(0,-.18,z),t,.03)
        for x in (-.62,.62):rod((x,-.55,z),(x,-.2,z),.05,st);box((.30,.05,.24),(x,-.34,z),st,.02);rod((x,-.46,z),(x,-.37,z),.12,st,6)
    shoot('panel')
@job
def plinth():
    s=reset((520,300),84);rig(s,1.05);camera(s,(0,0,0),14,(10,0),90);c=concrete((.50,.49,.46),scale=2)
    box((3.4,2.0,.26),(0,0,-.82),c,.05);box((3.0,1.7,.26),(0,0,-.58),c,.05);box((2.6,1.4,1.10),(0,0,0),c,.05);box((2.9,1.6,.20),(0,0,.62),c,.05)
    g=Mat('brass');f=g.noise(8,9,.7);g.set(color=g.mix(g.ramp(f,(.4,0.),(.7,1.)),(.80,.52,.16),(.32,.18,.05)),metal=1.0,rough=.32).bump(f,.15,.01)
    box((2.0,.08,.56),(0,-.72,.02),g,.03)
    d=flat((1,.90,.62),.5);text('OBRA TERMINADA',.215,(0,-.775,.02),d,font=BOLD,depth=.004)
    for x in (-.9,.9):
        for z in (-.18,.22):ball(.035,(x,-.76,z),g,detail=16)
    shoot('plinth')
@job
def smoking():
    # A cigarette as long as a man, a tray for it and the lighter.
    s=reset((760,150),84);rig(s,1.1);camera(s,(0,0,0),18,(8,4),88)
    p=Mat('paper');f=p.noise(3,9,.75,(1,1,1));w=p.noise(2.2,8,.7,(9,.4,.4));p.set(color=p.mix(p.ramp(f,(.45,0.),(.85,.55)),(.86,.83,.75),(.55,.45,.30)),rough=.85).bump(w,.6,.05).bump(f,.3,.03)
    c=Mat('cork');v=c.noise(16,6,.6);c.set(color=c.mix(c.ramp(v,(.42,0.),(.60,1.)),(.74,.36,.10),(.40,.16,.04)),rough=.7).bump(v,.2,.01)
    rod((-2.0,0,0),(3.3,0,0),.46,p,64,.02);rod((-3.4,0,0),(-1.95,0,0),.472,c,64,.02);ring(.468,.012,(-1.95,0,0),flat((.75,.55,.12),.3,1),(0,math.pi/2,0));rod((3.28,0,0),(3.33,0,0),.42,flat((.20,.09,.03),.95),48)
    shoot('cigarette')
    s=reset((520,210),84);rig(s,1.1);camera(s,(0,0,0),14,(24,0),84);g=Mat('glaze');f=g.noise(5,9,.7);g.set(color=g.mix(g.ramp(f,(.45,0.),(.8,1.)),(.035,.06,.075),(.12,.14,.14)),rough=.18,coat=.8).bump(f,.1,.01)
    bpy.ops.mesh.primitive_cylinder_add(radius=1.9,depth=.62,vertices=96);o=last();ball(1.0,(0,0,.62),scale=(1.66,1.66,.72));c=last();b=o.modifiers.new('b','BOOLEAN');b.object=c;b.operation='DIFFERENCE';c.hide_render=True
    for a in (0,math.pi/2,math.pi,-math.pi/2):
        rod((math.cos(a)*1.2,math.sin(a)*1.2,.34),(math.cos(a)*2.2,math.sin(a)*2.2,.34),.20);q=last();b=o.modifiers.new('b','BOOLEAN');b.object=q;b.operation='DIFFERENCE';q.hide_render=True
    finish(o,g,bevel=.04);b=Mat('ash');f=b.noise(9,9,.75);b.set(color=b.mix(b.ramp(f,(.4,0.),(.65,1.)),(.05,.045,.045),(.38,.36,.35)),rough=1.0).bump(f,1.0,.08);ball(1.42,(0,0,-.10),b,(1,1,.16));shoot('ashtray')
    s=reset((190,300),84);rig(s,1.2);camera(s,(0,0,0),12,(6,-22),100);m=rusty('chrome',.16,.24,3,(.72,.73,.76));dark=rusty('chimney',.4,.4,5)
    box((1.1,.42,1.5),(0,0,-.55),m,.09,segments=5);box((.62,.30,.42),(-.12,0,.38),dark,.05)
    for i in range(4):rod((-.32+i*.14,-.17,.42),(-.32+i*.14,.17,.42),.035,flat((.01,.01,.01),.9),12)
    box((1.1,.42,.62),(.98,0,.62),m,.09,turn=(0,1.15,0),segments=5);rod((.36,-.12,.42),(.36,.12,.42),.10,dark,24);text('WO',.42,(0,-.22,-.6),flat((.12,.05,.03),.6,.6),font=BOLD,depth=.004);shoot('lighter')
@job
def recycling():
    green=painted((.015,.20,.06),'green',.16,.42);dark=painted((.010,.13,.04),'dark',.16,.42);black=rubber;white=lambda:flat((.80,.82,.78),.6)
    s=reset((360,400),84);rig(s,1.05);camera(s,(0,0,0),15,(9,0),100);green=painted((.015,.20,.06),'green',.16,.42)
    bpy.ops.mesh.primitive_cube_add(size=1);o=last();o.scale=(2.3,1.7,2.7);bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices:
        if v.co.z<0:v.co.x*=.80;v.co.y*=.80
    finish(o,green,bevel=.12,segments=5);box((2.55,1.95,.20),(0,0,1.32),green,.07)
    for x in (-.78,.78):box((.10,.10,1.9),(x,-.80,-.15),green,.04,turn=(-.10,0,0))
    for x in (-.98,.98):rod((x-.12,-.5,-1.36),(x+.12,-.5,-1.36),.30,rubber(),40,.05)
    text('♻',1.55,(0,-.86,.12),white(),turn=(math.pi/2-.10,0,0),depth=.006,font=SIGNS);shoot('bin')
    s=reset((360,130),72);rig(s,1.05);camera(s,(0,0,0),15,(9,0),100);d=painted((.012,.16,.05),'dark',.16,.42);box((2.62,2.0,.16),(0,0,0),d,.07);box((2.1,1.5,.16),(0,0,.12),d,.07);rod((-.5,-1.05,.02),(.5,-1.05,.02),.07,d);shoot('lid')
    # What the bin gives back: a tied bale of work clothes.
    s=reset((330,330),84);rig(s,1.1);camera(s,(0,0,0),13,(16,20),100);m=Mat('bale');f=m.noise(2.6,9,.7,(1,1,2.6),1.4);w=m.noise(40,5)
    m.set(color=m.mix(m.ramp(f,(.50,0.),(.53,1.)),m.mix(m.ramp(m.noise(4,8,.7,(1,1,3),1),(.60,0.),(.63,1.)),(.72,.60,.02),(.55,.57,.58)),(.018,.030,.075)),rough=.92).bump(f,1.0,.16).bump(w,.15,.01)
    bpy.ops.mesh.primitive_cube_add(size=2.3);o=last();q=o.modifiers.new('s','SUBSURF');q.subdivision_type='SIMPLE';q.levels=q.render_levels=6;t=bpy.data.textures.new('t','CLOUDS');t.noise_scale=.42;dd=o.modifiers.new('d','DISPLACE');dd.texture=t;dd.strength=.26;finish(o,m)
    st=rusty('strap',.3,.3,4)
    for x in (-.55,.55):
        for a,b in (((x,-1.24,0),(.12,.03,2.5)),((x,0,1.24),(.12,2.5,.03))):box(b,a,st,.01)
    shoot('bale')
@job
def electric():
    s=reset((330,470),84);rig(s,1.05);camera(s,(0,0,0),15,(6,-14),100);c=painted((.42,.44,.45),'grey',.34,.40);d=flat((.02,.02,.025),.6)
    box((2.0,.7,3.0),(0,0,0),c,.08,segments=5);box((1.78,.06,2.78),(0,-.36,0),c,.05);rod((0,-.38,.72),(0,-.46,.72),.64,rusty('bezel',.25,.3,5,(.55,.56,.58)),64,.03);rod((0,-.44,.72),(0,-.475,.72),.55,flat((.88,.87,.80),.5),64)
    for i in range(11):a=math.radians(210-i*24);k=flat((.60,.02,.02) if i>7 else (.03,.03,.03),.6);rod((math.cos(a)*.40,-.48,.72+math.sin(a)*.40),(math.cos(a)*.51,-.48,.72+math.sin(a)*.51),.018,k,8)
    text('kV',.20,(0,-.485,.48),d,font=BOLD,depth=.003);box((.30,.05,1.0),(.0,-.41,-.62),d,.04)
    y=flat((.90,.62,.02),.5);bpy.ops.mesh.primitive_cone_add(vertices=3,radius1=.30,radius2=.30,depth=.02,location=(-.58,-.41,-.45),rotation=(math.pi/2,0,0));finish(last(),y,False);text('⚡',.30,(-.58,-.43,-.50),d,font=SIGNS,depth=.003)
    for x,k in ((-.50,(.03,.55,.10)),(.52,(.65,.02,.02))):ball(.10,(x+.04,-.42,-1.12),flat(k,.2,power=1.2),detail=24)
    shoot('board')
    # Jumper clamp, jaws to the right.
    s=reset((330,190),84);rig(s,1.2);camera(s,(0,0,0),12,(8,6),100);r=flat((.55,.012,.015),.38);m=rusty('jaw',.28,.3,5,(.62,.50,.36))
    for sd in (-1,1):
        path([(-1.5,0,sd*.42),(-.8,0,sd*.34),(-.1,0,sd*.16),(.25,0,sd*.18)],.15,r);path([(-.1,0,sd*.10),(.45,0,sd*.36),(1.0,0,sd*.30),(1.42,0,sd*.05)],.10,m)
        for i in range(4):box((.07,.16,.12),(.78+i*.17,0,sd*(.20-i*.045)),m,.015,turn=(0,sd*.4,0))
    ring(.17,.05,(-.08,0,0),m,(math.pi/2,0,0));shoot('clamp')
    s=reset((170,270),96);rig(s,1.1);camera(s,(0,0,0),12,(4,8),110);g=Mat('glass');g.set(color=(1,.86,.45),rough=.05,trans=.55,emit=(1,.62,.16),power=.55,coat=1)
    lumps([((0,0,.42),(.62,.62,.62)),((0,0,-.22),(.36,.36,.42))],g,.04);b=Mat('brass').set(color=(.72,.55,.26),metal=1.,rough=.3)
    for i in range(5):ring(.30,.055,(0,0,-.66-i*.105),b,(.08,0,0))
    rod((0,0,-.62),(0,0,-1.14),.29,b);rod((0,0,-1.14),(0,0,-1.24),.12,flat((.02,.02,.02),.5));path([(-.14,-.05,-.2),(-.18,0,.35),(0,0,.52),(.18,0,.35),(.14,.05,-.2)],.022,flat((1,.8,.4),.3,power=9));shoot('bulb')
@job
def chute():
    s=reset((470,300),72);rig(s,1.05);camera(s,(0,0,.4),16,(-4,0),92);m=Mat('silk');g=m.n.new('ShaderNodeTexCoord');x=m.n.new('ShaderNodeSeparateXYZ');m.l.new(g.outputs['Object'],x.inputs[0]);a=m.math('ARCTAN2',x.outputs[1],x.outputs[0]);b=m.math('GREATER_THAN',m.math('SINE',m.math('MULTIPLY',a,8)),0);f=m.noise(6,6)
    m.set(color=m.mix(b,(.78,.13,.02),(.82,.80,.74)),rough=.75).bump(f,.1,.01);bpy.ops.mesh.primitive_uv_sphere_add(radius=2,segments=192,ring_count=96);o=last()
    import bmesh;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<.25],context='VERTS')
    for v in bm.verts:t=math.atan2(v.co.y,v.co.x);k=1-.07*(1-abs(math.sin(t*8)))*(1-v.co.z/2.4);v.co.x*=k;v.co.y*=k;v.co.z*=.86
    bm.to_mesh(o.data);bm.free();q=o.modifiers.new('k','SOLIDIFY');q.thickness=.02;finish(o,m);cord=flat((.8,.8,.76),.8)
    shoot('chute')
@job
def papers():
    s=reset((300,400),72);rig(s,1.05);camera(s,(0,0,0),14,(5,-10),100);w=Mat('wood');g=w.noise(1.3,10,.7,(6,6,.5),.6);w.set(color=w.mix(w.ramp(g,(.35,0.),(.68,1.)),(.42,.21,.07),(.20,.09,.03)),rough=.5,coat=.3);p=flat((.90,.89,.83),.8);k=flat((.03,.05,.09),.7);red=flat((.62,.01,.02),.6)
    box((2.1,.10,2.9),(0,0,0),w,.05);box((1.8,.02,2.45),(0,-.065,-.12),p,.0);box((.95,.10,.24),(0,-.10,1.28),rusty('clip',.2,.25,5,(.62,.63,.66)),.04)
    text('ACTA N.º 1',.24,(0,-.085,.78),k,font=BOLD,depth=.003)
    for i in range(6):box((1.45-(i%2)*.35,.006,.055),(-.02-(i%2)*.17,-.08,.45-i*.19),flat((.36,.40,.45),.8),.0)
    box((1.55,.012,.05),(0,-.09,-.72),red,.0,turn=(0,.16,0));box((1.55,.012,.05),(0,-.09,-1.13),red,.0,turn=(0,.16,0));text('EXPULSADO',.25,(0,-.095,-.925),red,turn=(math.pi/2,.16,0),font=BOLD,depth=.003);shoot('acta')
    s=reset((400,190),72);rig(s,1.05);camera(s,(0,0,0),14,(5,8),100);c=Mat('card');f=c.noise(5,9,.7);c.set(color=c.mix(c.ramp(f,(.4,0.),(.8,.6)),(.74,.52,.27),(.50,.32,.14)),rough=.9).bump(f,.1,.01)
    box((3.0,.06,1.15),(0,0,0),c,.05);rod((-1.28,-.05,0),(-1.28,.05,0),.13,flat((.85,.84,.8),.6),32);rod((-1.28,-.06,0),(-1.28,.06,0),.06,flat((.01,.01,.01),.9),24);text('DESPACHADO',.36,(.16,-.045,.10),flat((.62,.01,.02),.6),font=BOLD,depth=.004);text('ORIGEN: RINCÓN',.17,(.16,-.045,-.26),flat((.04,.04,.05),.6),font=BOLD,depth=.003);shoot('tag')
@job
def block():
    # The fresh foundation, out of its shuttering.
    s=reset((360,520),84);rig(s,1.05);camera(s,(0,0,0),16,(9,14),96);c=concrete((.52,.52,.50),scale=1.6)
    bpy.ops.mesh.primitive_cube_add(size=1);o=last();o.scale=(2.1,1.6,3.5);bpy.ops.object.transform_apply(scale=True);q=o.modifiers.new('b','BEVEL');q.width=.09;q.segments=3;q=o.modifiers.new('s','SUBSURF');q.subdivision_type='SIMPLE';q.levels=q.render_levels=5
    t=bpy.data.textures.new('t','CLOUDS');t.noise_scale=.5;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=.07;finish(o,c)
    seam=concrete((.36,.36,.34),'seam',scale=4)
    for z in (-.90,.02,.92):box((2.13,1.63,.05),(0,0,z),seam,.02)
    for x in (-.62,.62):
        for z in (-1.32,-.42,.48,1.36):rod((x,-.86,z),(x,-.79,z),.055,flat((.05,.05,.05),.9),20)
    shoot('block')
