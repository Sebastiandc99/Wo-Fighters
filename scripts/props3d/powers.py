"""Objects of the second common powers. Usage: python powers.py [name ...]"""
from studio import *
BOLD='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
want=sys.argv[1:]
def job(f):
    if not want or f.__name__ in want:f()
def displace(o,kind,scale,strength):
    t=bpy.data.textures.new('t',kind);t.noise_scale=scale;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=strength;return o
@job
def suitcase():
    # One full turn in space, as a thrown case tumbles.
    for i in range(16):
        s=reset((288,288),40);rig(s);camera(s,(0,0,0),12,(10,14),112)
        shell=Mat('shell');grain=shell.noise(60,6);big=shell.noise(3,8);shell.set(color=shell.mix(shell.ramp(big,(.45,0.),(.8,.5)),(.78,.16,.035),(.30,.05,.015)),rough=shell.ramp(big,(.3,.22),(.8,.5)),coat=.5).bump(grain,.10,.01)
        steel=rusty('steel',.25,.30,5,(.62,.64,.67));black=rubber();white=flat((.86,.84,.78),.6);red=flat((.55,.02,.03),.5);blue=flat((.03,.10,.30),.5);gold=flat((.85,.60,.10),.4)
        bits=[box((2.5,.86,1.72),(0,0,0),shell,.20,segments=6)]
        for k in range(7):
            x=-.96+k*.32
            for y in (-.44,.44):bits.append(box((.13,.06,1.40),(x,y,0),shell,.028))
        bits.append(box((2.53,.07,1.75),(0,0,0),steel,.02))
        for x in (-1.08,1.08):
            for z in (-.70,.70):
                for y in (-.33,.33):bits.append(ball(.27,(x,y,z),steel,(.72,.62,.72),24))
        for x in (-.55,.55):bits.append(box((.30,.93,.24),(x,0,.80),steel,.03))
        bits.append(path([(-.36,0,.86),(-.36,0,1.10),(-.2,0,1.15),(.2,0,1.15),(.36,0,1.10),(.36,0,.86)],.055,black))
        for x in (-.95,.95):bits.append(rod((x,-.26,-.98),(x,.26,-.98),.13,black,24,.02))
        for turn in (0,math.pi):
            sg=-1 if turn==0 else 1
            y=sg*.505;r=(math.pi/2,0,turn)
            bits+=[box((.78,.012,.46),(-.52*-sg,y,.12),white,.0,turn=(0,.16,0)),box((.70,.014,.38),(-.52*-sg,y*1.004,.12),red,.0,turn=(0,.16,0)),text('WO',.36,(-.52*-sg,y*1.02,.12),white,r,.006,BOLD)]
            bits+=[rod((.55*-sg,y,-.12),(.55*-sg,y*1.01,-.12),.34,gold,40),rod((.55*-sg,y,-.12),(.55*-sg,y*1.016,-.12),.29,blue,40),text('✈',.34,(.55*-sg,y*1.03,-.12),white,r,.004,'/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')]
        hub=bpy.data.objects.new('hub',None);s.collection.objects.link(hub)
        for o in bits:o.parent=hub
        a=i/16*math.tau;hub.rotation_mode='XYZ';hub.rotation_euler=(.42*math.sin(a),a,.62*math.sin(a+.7))
        shoot(f'suitcase{i:02d}')
def cloth(name,outline,colour,size=(200,200),folds=.34,seed=0):
    """A garment in the air: an outline cut from a wavy sheet, coloured by position."""
    from mathutils import noise as N;from mathutils.geometry import intersect_point_line
    import bmesh
    s=reset(size,64);rig(s,1.1);camera(s,(0,0,0),10,(12,16),92)
    def inside(x,y):
        c=False;j=len(outline)-1
        for i in range(len(outline)):
            (a,b),(d,e)=outline[i],outline[j]
            if (b>y)!=(e>y) and x<(d-a)*(y-b)/(e-b)+a:c=not c
            j=i
        return c
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=170,y_subdivisions=170,size=2.6);o=last();bm=bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not inside(v.co.x,v.co.y)],context='VERTS');layer=bm.verts.layers.color.new('c')
    for v in bm.verts:
        x,y=v.co.x,v.co.y;v[layer]=(*colour(x,y),1);h=folds*N.noise(Vector((x*1.5+seed,y*.9,seed)))+folds*.45*N.noise(Vector((x*3.4,y*2.1+seed,4)))+.16*math.sin(x*2.2+seed)
        v.co=(x+.10*math.sin(y*3+seed),h,y+.06*math.sin(x*4))
    bm.to_mesh(o.data);bm.free();m=Mat('cloth');a=m.n.new('ShaderNodeVertexColor');a.layer_name='c';w=m.noise(70,3);m.set(color=a.outputs[0],rough=.9).bump(w,.12,.01)
    k=o.modifiers.new('k','SOLIDIFY');k.thickness=.035;finish(o,m);shoot(name)
@job
def clothes():
    hi,grey,navy=(.80,.72,.01),(.62,.64,.66),(.02,.035,.09)
    cloth('vest',[(-.30,1.05),(-.12,.93),(.12,.93),(.30,1.05),(1.12,.62),(.92,.16),(.62,.30),(.64,-1.05),(-.64,-1.05),(-.62,.30),(-.92,.16),(-1.12,.62)],lambda x,y:navy if y>.90 else grey if abs(y+.05)<.10 or abs(y+.52)<.10 else navy if y<-.86 else hi)
    cloth('towel',[(-.95,.62),(.95,.70),(.92,-.66),(-.93,-.60)],lambda x,y:(.85,.86,.88) if abs(abs(x)-.62)>.09 else (.04,.16,.45),seed=3)
    cloth('sock',[(-.38,1.1),(.30,1.1),(.30,-.05),(.95,-.35),(1.0,-.72),(.55,-.92),(-.20,-.80),(-.42,-.35)],lambda x,y:(.65,.02,.03) if y>.86 or y<-.70 else (.70,.70,.68),folds=.18,seed=5)
    cloth('ticket',[(-1.1,.46),(1.1,.46),(1.1,-.46),(-1.1,-.46)],lambda x,y:(.02,.10,.32) if y>.22 else (.02,.10,.32) if x>.55 and abs(math.sin(y*26))>.6 or x<.3 and x>-.95 and -.30<y<.10 and abs(math.sin(y*17))>.93 else (.88,.86,.80),folds=.16,seed=8)
@job
def opencase():
    s=reset((420,300),90);rig(s);camera(s,(0,0,.1),12,(20,10),58)
    shell=Mat('shell');big=shell.noise(3,8);shell.set(color=shell.mix(shell.ramp(big,(.45,0.),(.8,.5)),(.78,.16,.035),(.30,.05,.015)),rough=.32,coat=.5);steel=rusty('steel',.25,.30,5,(.62,.64,.67));lining=flat((.10,.07,.05),.9);black=rubber()
    for sg in (-1,1):
        tilt=(0,-sg*.24,0);c=(sg*1.42,0,.10)
        box((2.5,1.72,.12),(c[0],0,-.22+.10),shell,.05,turn=tilt);box((2.34,1.56,.03),(c[0],0,-.04),lining,.01,turn=tilt)
        for y in (-.84,.84):box((2.5,.09,.42),(c[0],y,.06),shell,.03,turn=tilt)
        for x in (-1.22,1.22):box((.09,1.72,.42),(c[0]+x*math.cos(.24),0,.06+sg*x*math.sin(.24)),shell,.03,turn=tilt)
        for x in (-1.14,1.14):
            for y in (-.78,.78):ball(.21,(c[0]+x*.97,y,.02+sg*x*.24),steel,(1,.9,1),24)
    for i,(x,y,k) in enumerate([(-1.5,.2,(.80,.72,.01)),(-.9,-.25,(.03,.05,.14)),(1.2,.1,(.75,.75,.73)),(1.9,-.2,(.45,.03,.03)),(-2.0,-.35,(.62,.64,.66)),(.7,.35,(.02,.14,.34))]):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.5,location=(x,y,.16),segments=48,ring_count=24);o=last();o.scale=(1.05,.62,.34);displace(o,'CLOUDS',.35,.22);finish(o,flat(k,.9))
    shoot('opencase')
@job
def paddle():
    s=reset((360,900),110);rig(s);camera(s,(0,0,.35),14,(4,12),76)
    red=painted((.62,.012,.018),'red',.30,.30,2.4,.35);white=painted((.82,.82,.78),'white',.24,.34,3,.35);pole=rusty('pole',.26,.28,5,(.58,.60,.62));grip=rubber()
    def eight(r,y,depth,mat):bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=r,depth=depth,location=(0,y,2.0),rotation=(math.pi/2,0,0));o=last();o.data.transform(__import__('mathutils').Matrix.Rotation(math.pi/8,4,'Z'));return finish(o,mat,smooth=False,bevel=.02)
    rod((0,.08,-3.6),(0,.08,2.5),.095,pole,32);rod((0,.08,-3.6),(0,.08,-1.9),.135,grip,32,.03)
    for k in range(10):ring(.137,.016,(0,.08,-3.5+k*.16),grip)
    eight(1.28,0,.07,white);eight(1.15,-.012,.075,red)
    text('STOP',.86,(0,-.062,1.98),flat((.90,.90,.86),.42),(math.pi/2,0,0),.02,BOLD)
    for z in (1.12,2.88):rod((0,-.075,z),(0,.02,z),.07,pole,6,.012)
    box((.34,.12,.16),(0,.09,1.2),pole,.02);box((.34,.12,.16),(0,.09,2.8),pole,.02)
    shoot('paddle')
@job
def beam():
    s=reset((900,300),110);rig(s,1.1);camera(s,(0,0,0),14,(14,20),70)
    red=painted((.60,.02,.035),'red',.36,.36,1.8,.5);white=painted((.85,.83,.78),'w',.30,.4,4,.4)
    for z in (-.52,.52):box((6.2,.86,.13),(0,0,z),red,.02)
    box((6.2,.10,1.02),(0,0,0),red,.012)
    for x in (-2.85,2.85):
        box((.07,.80,1.0),(x,0,0),red,.012)
        for z in (-.28,.28):
            for y in (-.24,.24):rod((x-.05,y,z),(x+.05,y,z),.055,red,6)
    text('CORREGIDO',.66,(0,-.06,-.01),flat((.92,.90,.84),.45),(math.pi/2,0,0),.012,BOLD)
    shoot('beam')
@job
def groundrod():
    s=reset((260,900),110);rig(s);camera(s,(0,0,0),14,(6,16),72)
    copper=Mat('copper');n=copper.noise(6,8);f=copper.noise(40,6);copper.set(color=copper.mix(copper.ramp(n,(.5,0.),(.85,.8)),(.86,.36,.16),(.18,.26,.20)),metal=.95,rough=copper.ramp(f,(.3,.18),(.7,.42))).bump(f,.12,.01)
    steel=rusty('s',.3,.36,5,(.5,.5,.52));gy=flat((.12,.42,.05),.45);y=flat((.90,.68,.04),.45);black=rubber()
    rod((0,0,-2.9),(0,0,2.5),.15,copper,40);rod((0,0,-2.9),(0,0,-3.5),.15,copper,40,r2=.012);rod((0,0,2.45),(0,0,2.72),.23,steel,24,.05)
    box((.62,.44,.36),(.06,0,1.45),steel,.05);rod((.30,-.32,1.45),(.30,.28,1.45),.09,steel,6,.01);rod((.30,-.40,1.45),(.30,-.30,1.45),.13,steel,6,.012)
    pts=[(.32,0,1.4),(.62,0,1.35),(.92,-.05,.8),(.80,-.05,.1),(.98,0,-.5)]
    path(pts,.11,y);path([(a+.0,b-.03,c) for a,b,c in pts],.086,gy)
    shoot('groundrod')
@job
def rocks():
    for i in range(6):
        s=reset((128,128),40);rig(s);camera(s,(0,0,0),7,(18,i*61),70)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1);o=last();o.scale=(1,.8,.66+.06*i);m=concrete((.30,.29,.27) if i%2 else (.20,.20,.21),'c',0,2)
        displace(o,'VORONOI',1.1+.1*i,.8);displace(o,'CLOUDS',.35,.22);finish(o,m,smooth=False);shoot(f'rock{i}')
@job
def slick():
    s=reset((1200,150),120,look='AgX - Punchy');rig(s,1.2);camera(s,(0,0,0),30,(9,0),92)
    wet=concrete((.33,.34,.33),'wet',1.12,1.1)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=700,y_subdivisions=120,size=2);o=last();o.scale=(6.1,1.9,1);bpy.ops.object.transform_apply(scale=True)
    import random;from mathutils import noise as N
    for v in o.data.vertices:
        x,y,_=v.co;q=(x/6.1)**2+(y/(1.78+.30*N.noise(Vector((x*.9,y*.3,2)))))**2+.10*N.noise(Vector((x*2.1,y*2.1,5)))
        v.co.z=.34*max(0,1-q)**.42+.05*N.noise(Vector((x*1.7+y,y*3,1)))*max(0,1-q)-.02 if q<1 else -.9
    finish(o,wet)
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.03));last().is_holdout=True
    shoot('slick')
@job
def pour():
    # A falling column of fresh concrete, tileable from top to bottom.
    s=reset((220,512),110);rig(s,1.1);camera(s,(0,0,0),20,(0,0),60,ortho=4.0)
    wet=concrete((.47,.48,.46),'wet',.95,.7)
    import bmesh;from mathutils import noise as N
    bpy.ops.mesh.primitive_cylinder_add(vertices=160,radius=.55,depth=8,end_fill_type='NOTHING');o=last();bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)>1],cuts=500);bm.to_mesh(o.data);bm.free()
    P=4.0*512/512
    for v in o.data.vertices:
        a=math.atan2(v.co.y,v.co.x);z=v.co.z/P*math.tau;q=Vector((math.cos(z)*1.6,math.sin(z)*1.6,a*.0));k=1+sum(w*(N.noise(Vector((math.cos(z)*r,math.sin(z)*r,math.cos(a)*t+i*7)))+N.noise(Vector((math.cos(z)*r,math.sin(z)*r,math.sin(a)*t+31+i*7)))) for i,(w,r,t) in enumerate(((.24,.7,1.6),(.17,1.0,3.6),(.07,2.2,8),(.03,6,16))))
        v.co.x*=k;v.co.y*=k
    finish(o,wet);shoot('pour')
@job
def smoke():
    # Grey clouds lit from above; the game tints and layers them.
    for i in range(6):
        s=reset((256,256),72,look='AgX - Medium High Contrast');light(s,(-3,-3,6),2300,2.5);light(s,(4,-3,-1),420,3,(.7,.8,1));camera(s,(0,0,0),9,(6,0),80);s.cycles.volume_max_steps=160;s.cycles.volume_bounces=3
        bpy.ops.mesh.primitive_cube_add(size=4);o=last();m=bpy.data.materials.new('v');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.remove(n['Principled BSDF'])
        v=n.new('ShaderNodeVolumePrincipled');v.inputs['Color'].default_value=(.92,.92,.94,1);v.inputs['Anisotropy'].default_value=.25;l.new(v.outputs[0],n['Material Output'].inputs['Volume'])
        c=n.new('ShaderNodeTexCoord');t=n.new('ShaderNodeTexNoise');t.noise_dimensions='4D';t.inputs['W'].default_value=i*3.7;t.inputs['Scale'].default_value=.95;t.inputs['Detail'].default_value=9;t.inputs['Roughness'].default_value=.62;t.inputs['Distortion'].default_value=.5;l.new(c.outputs['Object'],t.inputs[0])
        d=n.new('ShaderNodeVectorMath');d.operation='LENGTH';l.new(c.outputs['Object'],d.inputs[0])
        a=n.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';l.new(d.outputs['Value'],a.inputs[0]);a.inputs[1].default_value=-.52;a.inputs[2].default_value=.42
        b=n.new('ShaderNodeMath');b.operation='ADD';l.new(a.outputs[0],b.inputs[0]);l.new(t.outputs[0],b.inputs[1])
        r=n.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.42;r.inputs['From Max'].default_value=.62;r.inputs['To Max'].default_value=9;l.new(b.outputs[0],r.inputs['Value']);l.new(r.outputs[0],v.inputs['Density'])
        o.data.materials.append(m);shoot(f'smoke{i}')
