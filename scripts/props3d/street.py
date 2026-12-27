"""Road works for Germán's second power. Usage: python street.py [barrier] [cone]"""
from studio import *
import bmesh
BOLD='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
want=sys.argv[1:]
def job(f):
    if not want or f.__name__ in want:f()
def solid(profile,x0,x1,mat,bevel=.05):
    """Extrude a (y,z) outline along x."""
    n=len(profile);v=[(x,y,z) for x in (x0,x1) for y,z in profile];f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    me=bpy.data.meshes.new('b');me.from_pydata(v,[],f);b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free()
    o=bpy.data.objects.new('b',me);bpy.context.collection.objects.link(o);return finish(o,mat,bevel=bevel)
@job
def barrier():
    s=reset((900,560),110,.05);rig(s,1.15);camera(s,(0,0,1.02),16,(9,24),72)
    red=painted((.66,.030,.014),'red',.10,.42,2.2,.42,(.42,.05,.03));white=painted((.88,.87,.82),'white',.08,.40,2.6,.40,(.60,.58,.54))
    black=rubber((.018,.018,.02));steel=rusty('steel',.28,.30,5,(.58,.60,.62));dark=flat((.02,.02,.022),.6)
    amber=flat((1,.42,.02),.18,0,'amber',5.5);glass=flat((1,.55,.08),.08);board=flat((.90,.90,.86),.42)
    half=lambda w0,w1:[(-w0,0),(-w0,.26),(-w1,.62),(-w1*.86,1.52),(w1*.86,1.52),(w1,.62),(w0,.26),(w0,0)]
    solid(half(.62,.36),-2.05,2.05,red,.06)
    # White bands over the plastic, as in the barriers that are filled with water.
    for x in (-1.28,0,1.28):solid([(a*1.012,b*1.004+.002) for a,b in half(.62,.36)],x-.31,x+.31,white,.05)
    for x in (-.66,.66):  # openings for the forks
        box((.42,1.4,.17),(x,0,.10),dark,.02)
    for x in (-2.11,2.11):box((.12,.30,.92),(x,0,.92),red,.03)
    for x in (-1.55,1.55):rod((x,0,1.50),(x,0,1.60),.12,black,24,.02)
    # Striped board on two posts, and a warning lamp at each end.
    for x in (-1.18,1.18):rod((x,0,1.45),(x,0,2.36),.055,steel,20)
    box((3.5,.09,.50),(0,-.05,2.12),board,.02)
    for i in range(-3,4):
        v=[(i*.52-.20,-.101,1.875),(i*.52+.06,-.101,1.875),(i*.52+.26,-.101,2.365),(i*.52,-.101,2.365)];me=bpy.data.meshes.new('s');me.from_pydata(v,[],[(0,1,2,3)]);o=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(o);q=o.modifiers.new('t','SOLIDIFY');q.thickness=.006;finish(o,red,False)
    for x in (-1.48,1.48):
        rod((x,0,2.34),(x,0,2.46),.13,black,28,.02);rod((x,0,2.46),(x,0,2.66),.125,amber,28,.02);ball(.125,(x,0,2.66),glass,(1,1,.8),28)
    shoot('barrier')
@job
def cone():
    s=reset((420,420),110,.05);rig(s,1.15);camera(s,(0,0,0),12,(9,20),70)
    orange=painted((.90,.17,.012),'orange',.06,.46,2.6,.42,(.55,.10,.02));white=painted((.90,.90,.86),'white',.05,.34,3,.30,(.6,.6,.58));black=rubber((.02,.02,.022))
    z=-.98;r=lambda h:.62-.50*h/1.86
    box((1.62,1.62,.13),(0,0,z+.065),black,.05)
    rod((0,0,z+.12),(0,0,z+.20),.72,orange,64,.02)
    for a,b,mat,k in ((.18,.62,orange,1),(.62,.98,white,1.012),(.98,1.24,orange,1),(1.24,1.50,white,1.012),(1.50,2.04,orange,1)):
        rod((0,0,z+a),(0,0,z+b),r(a-.18)*k,mat,64,0,r(b-.18)*k)
    ring(r(1.86),.028,(0,0,z+2.04),orange);rod((0,0,z+1.99),(0,0,z+2.045),r(1.86)*.86,flat((.03,.02,.02),.8),40)
    shoot('cone')
