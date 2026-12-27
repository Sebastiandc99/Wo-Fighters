from studio import *
s=reset((512,640),110);rig(s);camera(s,(0,0,.42),11,(8,14),75)
steel=rusty('ball',.42,.47,1.5,(.34,.34,.36));plain=rusty('lug',.32,.40,4,(.42,.42,.44))
b=ball(1.45,(0,0,-.35),steel,detail=128)
t=bpy.data.textures.new('d','CLOUDS');t.noise_scale=.9;d=b.modifiers.new('d','DISPLACE');d.texture=t;d.strength=.05
t2=bpy.data.textures.new('e','VORONOI');t2.noise_scale=.55;d=b.modifiers.new('e','DISPLACE');d.texture=t2;d.strength=-.05
ring(1.452,.055,(0,0,-.35),plain,(0,0,0))
rod((0,0,1.02),(0,0,1.30),.46,plain,bevel=.05);rod((0,0,1.22),(0,0,1.42),.30,plain,bevel=.04)
for a in range(6):x,y=math.cos(a*math.pi/3)*.36,math.sin(a*math.pi/3)*.36;rod((x,y,1.28),(x,y,1.36),.065,plain,6,.012)
ring(.27,.085,(0,0,1.66),plain,(math.pi/2,0,0),(1,1.25,1))
shoot('ball')
