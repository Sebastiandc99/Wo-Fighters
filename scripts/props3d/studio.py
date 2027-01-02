"""Small photographic studio for the props of the 3D edition (Blender 4.5, `pip install bpy`)."""
import bpy,math,os,sys
from mathutils import Vector
from pathlib import Path
OUT=Path(os.environ.get('PROPS_OUT','props-renders')) # full-size renders, packed later by pack.py
def reset(size=(512,512),samples=96,exposure=0,look='AgX - Punchy'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True
    s.cycles.max_bounces=6;s.render.film_transparent=True;s.render.resolution_x,s.render.resolution_y=size;s.render.resolution_percentage=int(os.environ.get('PROPS_SCALE',100)) # 50: quick look
    s.view_settings.view_transform='AgX';s.view_settings.look=look;s.view_settings.exposure=exposure
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links
    # Dark floor, bright horizon band and a pale sky: metal needs something to reflect.
    c=n.new('ShaderNodeTexCoord');x=n.new('ShaderNodeSeparateXYZ');r=n.new('ShaderNodeValToRGB');l.new(c.outputs['Generated'],x.inputs[0]);l.new(x.outputs['Z'],r.inputs[0])
    e=r.color_ramp.elements;e[0].position=0;e[0].color=(.03,.028,.03,1);e[1].position=1;e[1].color=(.42,.50,.66,1)
    for p,k in ((.40,(.05,.045,.045,1)),(.50,(1.1,.85,.62,1)),(.60,(.32,.36,.46,1))):q=e.new(p);q.color=k
    l.new(r.outputs[0],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=.75
    return s
def camera(s,at=(0,0,0),distance=8,angle=(12,18),lens=70,ortho=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o
    a,b=math.radians(angle[0]),math.radians(angle[1]);d=Vector((math.sin(b)*math.cos(a),-math.cos(b)*math.cos(a),math.sin(a)))*distance
    o.location=Vector(at)+d;o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();c.lens=lens
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    return o
def light(s,where,power,size=2,color=(1,1,1),at=(0,0,0)):
    d=bpy.data.lights.new('l','AREA');d.energy=power;d.size=size;d.color=color;o=bpy.data.objects.new('l',d);s.collection.objects.link(o)
    o.location=where;o.rotation_euler=(Vector(at)-Vector(where)).to_track_quat('-Z','Y').to_euler();return o
def rig(s,k=1):
    light(s,(-4,-5,6),900*k,2.5,(1,.93,.82));light(s,(6,-3,2),260*k,3,(.62,.78,1));light(s,(3,5,4),1100*k,1.6,(1,.80,.55));light(s,(-5,4,1),380*k,2,(.5,.7,1))
class Mat:
    """Principled material built from layered noises."""
    def __init__(self,name):
        self.m=bpy.data.materials.new(name);self.m.use_nodes=True;self.n=self.m.node_tree.nodes;self.l=self.m.node_tree.links;self.b=self.n['Principled BSDF'];self.c=self.n.new('ShaderNodeTexCoord')
    def noise(self,scale,detail=8,rough=.6,stretch=(1,1,1),distort=0):
        t=self.n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=detail;t.inputs['Roughness'].default_value=rough;t.inputs['Distortion'].default_value=distort
        m=self.n.new('ShaderNodeMapping');m.inputs['Scale'].default_value=stretch;self.l.new(self.c.outputs['Object'],m.inputs[0]);self.l.new(m.outputs[0],t.inputs[0]);return t.outputs[0]
    def ramp(self,source,*stops):
        r=self.n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;self.l.new(source,r.inputs[0])
        for i,(p,k) in enumerate(stops):
            q=e[i] if i<2 else e.new(p);q.position=p;q.color=(*k,1) if isinstance(k,tuple) else (k,k,k,1)
        return r.outputs[0]
    def mix(self,f,a,b):
        m=self.n.new('ShaderNodeMix');m.data_type='RGBA'
        for i,v in ((0,f),(6,a),(7,b)):
            if isinstance(v,(int,float)):m.inputs[i].default_value=v if i==0 else (v,v,v,1)
            elif isinstance(v,tuple):m.inputs[i].default_value=(*v,1)
            else:self.l.new(v,m.inputs[i])
        return m.outputs[2]
    def math(self,op,a,b=0):
        m=self.n.new('ShaderNodeMath');m.operation=op
        for i,v in enumerate((a,b)):
            if isinstance(v,(int,float)):m.inputs[i].default_value=v
            else:self.l.new(v,m.inputs[i])
        return m.outputs[0]
    def edges(self,low=.50,high=.58):
        g=self.n.new('ShaderNodeNewGeometry');return self.ramp(g.outputs['Pointiness'],(low,0.),(high,1.))
    def set(self,**k):
        for key,v in k.items():
            i=self.b.inputs[{'color':'Base Color','metal':'Metallic','rough':'Roughness','coat':'Coat Weight','alpha':'Alpha','emit':'Emission Color','power':'Emission Strength','sub':'Subsurface Weight','trans':'Transmission Weight'}[key]]
            if isinstance(v,(int,float)):i.default_value=v
            elif isinstance(v,tuple):i.default_value=(*v,1)
            else:self.l.new(v,i)
        return self
    def bump(self,source,strength=.3,distance=.02):
        b=self.n.new('ShaderNodeBump');b.inputs['Strength'].default_value=strength;b.inputs['Distance'].default_value=distance
        if self.b.inputs['Normal'].is_linked:self.l.new(self.b.inputs['Normal'].links[0].from_socket,b.inputs['Normal'])
        self.l.new(source,b.inputs['Height']);self.l.new(b.outputs[0],self.b.inputs['Normal']);return self
def rusty(name='rust',steel=.45,amount=.5,scale=2.2,base=(.30,.30,.32)):
    """Worked steel: polished on the edges, brown in the pits."""
    m=Mat(name);big=m.noise(scale,10,.68);fine=m.noise(scale*9,8,.7);f=m.ramp(big,(amount-.09,1.),(amount+.09,0.))
    rust=m.ramp(fine,(.30,(.055,.018,.008)),(.55,(.22,.075,.022)),(.72,(.42,.17,.055)))
    worn=m.math('MULTIPLY',f,m.math('SUBTRACT',1,m.edges(.52,.60)))
    m.set(color=m.mix(worn,m.mix(m.ramp(fine,(.35,0.),(.7,1.)),tuple(c*.55 for c in base),base),rust),metal=m.math('SUBTRACT',1,m.math('MULTIPLY',worn,.92)),rough=m.mix(worn,m.ramp(fine,(.3,steel*.7),(.7,steel*1.3)),.88))
    return m.bump(fine,.35,.02).bump(big,.4,.05)
def painted(color,name='paint',wear=.40,rough=.34,scale=3,dirt=.55,under=(.25,.24,.24)):
    """Site paint: chipped on the edges down to steel, with dirt and rust runs."""
    m=Mat(name);big=m.noise(scale,9,.66);fine=m.noise(scale*7,8,.72);chips=m.math('GREATER_THAN',m.math('ADD',m.math('MULTIPLY',m.edges(.525,.62),.30),fine),1-wear*.62)
    grime=m.ramp(m.noise(scale*.8,8,.7,(1,1,.35)),(.46,0.),(.80,dirt))
    paint=m.mix(grime,color,tuple(c*.22+.02 for c in color))
    m.set(color=m.mix(chips,paint,m.mix(m.ramp(big,(.45,0.),(.55,1.)),under,(.20,.07,.025))),metal=m.mix(chips,0.,.7),rough=m.mix(chips,m.ramp(big,(.3,rough*.8),(.75,rough*1.7)),.62),coat=.25)
    return m.bump(chips,-.5,.012).bump(fine,.10,.01)
def rubber(color=(.02,.02,.022),name='rubber'):
    m=Mat(name);f=m.noise(26,6);return m.set(color=m.mix(m.ramp(m.noise(4),(.45,0.),(.8,.6)),color,tuple(c*2+.05 for c in color)),rough=.72).bump(f,.12,.01)
def concrete(color=(.36,.36,.34),name='concrete',wet=.0,scale=3):
    m=Mat(name);big=m.noise(scale,10,.7);fine=m.noise(scale*8,10,.75);v=m.n.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=scale*5;m.l.new(m.c.outputs['Object'],v.inputs[0])
    return m.set(color=m.mix(m.ramp(fine,(.3,0.),(.7,1.)),tuple(c*.45 for c in color),color),rough=.92-wet*.7).bump(fine,.55,.03).bump(big,.6,.10).bump(v.outputs[0],.25,.03)
def flat(color,rough=.5,metal=0,name='flat',power=0):
    m=Mat(name).set(color=color,rough=rough,metal=metal)
    if power:m.set(emit=color,power=power)
    return m
def finish(o,mat=None,smooth=True,bevel=0,segments=3,sub=0):
    if mat:o.data.materials.append(mat.m)
    if smooth and o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    if bevel:
        b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=segments;b.limit_method='ANGLE';b.harden_normals=False
        w=o.modifiers.new('w','WEIGHTED_NORMAL')
    if sub:q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=sub
    return o
def last():return bpy.context.object
def box(size,at=(0,0,0),mat=None,bevel=.03,turn=(0,0,0),**k):
    bpy.ops.mesh.primitive_cube_add(size=1,location=at,rotation=turn);o=last();o.scale=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,mat,bevel=bevel,**k)
def rod(a,b,r,mat=None,sides=40,bevel=0,r2=None):
    a,b=Vector(a),Vector(b);d=b-a
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,vertices=sides,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler())
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=d.length,vertices=sides,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler())
    return finish(last(),mat,bevel=bevel)
def ball(r,at=(0,0,0),mat=None,scale=(1,1,1),detail=64):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=detail,ring_count=detail//2,location=at);o=last();o.scale=scale;return finish(o,mat)
def ring(r,tube,at=(0,0,0),mat=None,turn=(0,0,0),scale=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=tube,major_segments=64,minor_segments=20,location=at,rotation=turn);o=last();o.scale=scale;return finish(o,mat)
def path(points,r,mat=None,cyclic=False,flat_width=None):
    c=bpy.data.curves.new('p','CURVE');c.dimensions='3D';c.resolution_u=12;s=c.splines.new('NURBS');s.points.add(len(points)-1)
    for p,q in zip(s.points,points):p.co=(*q,1)
    s.use_endpoint_u=not cyclic;s.use_cyclic_u=cyclic;s.order_u=4
    if flat_width:c.extrude=flat_width/2;c.bevel_depth=r
    else:c.bevel_depth=r;c.bevel_resolution=6
    o=bpy.data.objects.new('p',c);bpy.context.collection.objects.link(o)
    if mat:c.materials.append(mat.m)
    return o
def text(word,size,at,mat,turn=(math.pi/2,0,0),depth=.01,font=None):
    c=bpy.data.curves.new('t','FONT');c.body=word;c.size=size;c.extrude=depth;c.align_x='CENTER';c.align_y='CENTER';c.offset=size*.012
    if font:c.font=bpy.data.fonts.load(font)
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);o.location=at;o.rotation_euler=turn;c.materials.append(mat.m);return o
def shoot(name,s=None):
    s=s or bpy.context.scene;OUT.mkdir(parents=True,exist_ok=True);f=str((OUT/f'{name}.png').resolve());s.render.filepath=f;bpy.ops.render.render(write_still=True);return f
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
# --- Photographic finish -------------------------------------------------------
# Sun and a photographed sky (the CC0 panoramas of Poly Haven that come with Blender)
# instead of studio lamps, and paint that has spent years outdoors.
def daylight(s,sky='city',power=.85,turn=0,sun=4.2,aim=(.55,.62,-.56),soft=.6,tint=(1,.93,.82),ground=(.20,.145,.10),floor=0):
    """`aim` is where the sun points; the ground is not seen but lights from below."""
    n=s.world.node_tree.nodes;l=s.world.node_tree.links;n.clear();c=n.new('ShaderNodeTexCoord');m=n.new('ShaderNodeMapping');m.inputs['Rotation'].default_value=(0,0,turn);e=n.new('ShaderNodeTexEnvironment')
    e.image=bpy.data.images.load(str(Path(bpy.utils.resource_path('LOCAL'))/'datafiles/studiolights/world'/f'{sky}.exr'));b=n.new('ShaderNodeBackground');b.inputs[1].default_value=power;o=n.new('ShaderNodeOutputWorld')
    l.new(c.outputs['Generated'],m.inputs[0]);l.new(m.outputs[0],e.inputs[0]);l.new(e.outputs[0],b.inputs[0]);l.new(b.outputs[0],o.inputs[0])
    d=bpy.data.lights.new('sun','SUN');d.energy=sun;d.angle=math.radians(soft);d.color=tint;q=bpy.data.objects.new('sun',d);s.collection.objects.link(q);q.rotation_euler=Vector(aim).to_track_quat('-Z','Y').to_euler()
    if ground:
        bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,floor));g=last();g.data.materials.append(flat(ground,.95).m);g.visible_camera=False
class Worn(Mat):
    """Coordinates of the world, or of the undented object when `rest` is set."""
    def __init__(self,name,rest=False):
        super().__init__(name)
        if rest:a=self.n.new('ShaderNodeAttribute');a.attribute_name='sym';self.p=a.outputs['Vector']
        else:self.p=self.n.new('ShaderNodeNewGeometry').outputs['Position']
        class Sockets:outputs={'Object':self.p}
        self.c=Sockets
    def axis(self,source,i):
        x=self.n.new('ShaderNodeSeparateXYZ');self.l.new(source,x.inputs[0]);return x.outputs[i]
    def corner(self,radius=.012):
        """1 along the edges of the object, whatever its mesh."""
        b=self.n.new('ShaderNodeBevel');b.samples=6;b.inputs['Radius'].default_value=radius;g=self.n.new('ShaderNodeNewGeometry');d=self.n.new('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';self.l.new(b.outputs[0],d.inputs[0]);self.l.new(g.outputs['Normal'],d.inputs[1])
        return self.ramp(self.math('SUBTRACT',1,d.outputs['Value']),(.006,0.),(.13,1.))
    def nook(self,distance=.22,low=.35,high=.92):
        a=self.n.new('ShaderNodeAmbientOcclusion');a.samples=8;a.inputs['Distance'].default_value=distance;return self.ramp(a.outputs['AO'],(low,0.),(high,1.))
    def facing_up(self):return self.ramp(self.axis(self.n.new('ShaderNodeNewGeometry').outputs['Normal'],2),(.35,0.),(.95,1.))
    def add(self,*v):
        t=v[0]
        for q in v[1:]:t=self.math('ADD',t,q)
        return t
    def times(self,*v):
        t=v[0]
        for q in v[1:]:t=self.math('MULTIPLY',t,q)
        return t
RUST=((.24,(.030,.012,.007)),(.46,(.115,.040,.014)),(.62,(.235,.090,.032)),(.80,(.36,.17,.075)))
DUST=(.36,.27,.185)
def weathered(color,name='paint',wear=.5,rust=.5,dust=.5,fade=.3,gloss=.40,streak=.6,edge=.012,rest=False,decal=None,low=.5,scale=1.0,metal=(.34,.33,.32)):
    """Paint after years in the sun: faded, stained from top to bottom, chipped to primer
    and steel on the edges, rusty around the chips, grimy in the corners, dusty below `low`."""
    m=Worn(name,rest);k=scale;big=m.noise(1.3*k,7,.62);mid=m.noise(7*k,9,.68);fine=m.noise(38*k,9,.72);grit=m.noise(150*k,4,.6)
    lum=sum(color)/3;pale=tuple(c*(1-fade)+fade*(lum*.75+.16) for c in color);paint=m.mix(m.ramp(m.add(m.times(big,.7),m.times(mid,.3)),(.36,0.),(.66,1.)),tuple(c*.80 for c in color),pale)
    if decal:paint=decal(m,paint,fine,mid)
    runs=m.ramp(m.noise(11*k,7,.66,(1,1,.045)),(.50,0.),(.74,1.));paint=m.mix(m.times(runs,streak*.62),paint,tuple(c*.30+.018 for c in color));wash=m.ramp(m.noise(17*k,6,.6,(1,1,.03)),(.58,0.),(.76,1.));paint=m.mix(m.times(wash,streak*.22),paint,tuple(min(1,c*.8+.22) for c in color))
    paint=m.mix(m.times(m.ramp(fine,(.35,1.),(.60,0.)),.22),paint,tuple(c*.55 for c in color))
    ridge=m.corner(edge);chip=m.add(m.times(ridge,.10+.26*wear),m.times(mid,.55),m.times(fine,.45));spots=m.ramp(m.add(m.times(m.noise(15*k,12,.78),.8),m.times(big,.2)),(.665-.085*rust,0.),(.69-.085*rust,1.))
    bare=m.ramp(chip,(.665,0.),(.685,1.));halo=m.ramp(chip,(.58,0.),(.68,1.));hurt=m.math('MAXIMUM',bare,m.times(spots,min(1,rust*1.6)))
    drip=m.times(m.ramp(m.noise(21*k,7,.7,(1,1,.05)),(.53,0.),(.66,1.)),m.ramp(big,(.42,0.),(.58,1.)),rust*.95)
    oxide=m.ramp(m.add(m.times(fine,.7),m.times(grit,.3)),*RUST);col=m.mix(m.times(halo,.42*rust+.1),paint,(.13,.052,.024));col=m.mix(drip,col,m.mix(.35,oxide,(.16,.060,.022)))
    steel=m.times(m.ramp(chip,(.735,0.),(.76,1.)),m.ramp(mid,(.50,0.),(.60,1.)),1-rust*.6);col=m.mix(hurt,col,m.mix(steel,oxide,metal))
    nook=m.nook();col=m.mix(m.times(m.math('SUBTRACT',1,nook),.72),col,m.mix(.5,tuple(c*.16 for c in color),(.030,.022,.016)))
    settle=m.times(m.facing_up(),m.ramp(mid,(.30,.35),(.66,1.)),.80*dust)
    if low:ground=m.ramp(m.add(m.times(m.axis(m.p,2),1/low),m.times(mid,-.9)),(-.30,1.),(.55,0.));settle=m.math('MAXIMUM',settle,m.times(ground,m.ramp(m.noise(6*k,8,.7,(1,1,.35)),(.36,.25),(.62,1.)),1.5*dust))
    col=m.mix(settle,col,m.mix(m.times(fine,.6),DUST,tuple(c*.62 for c in DUST)))
    rough=m.mix(m.math('MAXIMUM',hurt,settle),m.mix(m.ramp(mid,(.30,0.),(.72,1.)),gloss*.82,min(1,gloss*1.55)),.92)
    m.set(color=col,rough=rough,metal=m.times(steel,hurt,.9));return m.bump(hurt,-.55,.006*k**-.5).bump(fine,.10,.006).bump(grit,.05,.004).bump(m.noise(2.6*k,3,.5),.16,.03)
def iron(name='iron',base=(.30,.295,.29),rust=.4,polish=.34,grease=.3,dust=.25,edge=.008,scale=1.0,rest=False):
    """Bare or galvanised steel in use: bright where it rubs, brown and greasy elsewhere."""
    m=Worn(name,rest);k=scale;big=m.noise(3*k,8,.66);mid=m.noise(14*k,10,.72);fine=m.noise(70*k,8,.7);ridge=m.corner(edge);body=m.mix(m.ramp(mid,(.3,0.),(.7,1.)),tuple(c*.45 for c in base),base)
    r=m.ramp(m.add(m.times(big,.45),m.times(mid,.55),m.times(ridge,-.22)),(.60-.17*rust,0.),(.68-.12*rust,1.));oxide=m.ramp(fine,*RUST);col=m.mix(r,body,oxide);nook=m.nook(.10);col=m.mix(m.times(m.math('SUBTRACT',1,nook),.5+.4*grease),col,(.014,.011,.009))
    settle=m.times(m.facing_up(),m.ramp(mid,(.35,.2),(.7,1.)),dust);col=m.mix(settle,col,DUST)
    m.set(color=col,metal=m.times(m.math('SUBTRACT',1,m.math('MAXIMUM',r,settle)),.95),rough=m.mix(m.math('MAXIMUM',r,settle),m.ramp(fine,(.3,polish*.75),(.7,min(1,polish*1.5))),.90));return m.bump(mid,.18,.008).bump(fine,.14,.004)
def tyred(name='tyre',dust=.6,scale=1.0):
    m=Worn(name);mid=m.noise(9*scale,9,.7);fine=m.noise(80*scale,6,.7);nook=m.nook(.05);body=m.mix(m.ramp(fine,(.3,0.),(.7,1.)),(.016,.0155,.015),(.040,.038,.036))
    return m.set(color=m.mix(m.times(m.math('MAXIMUM',m.ramp(mid,(.36,.10),(.70,.85)),m.times(m.math('SUBTRACT',1,nook),.9)),dust),body,(.25,.185,.125)),rough=.86).bump(fine,.22,.003)
