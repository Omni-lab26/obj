from common import *
import random
# hospital room, fixed camera; STATE=night|dawn rendered once each and blended later
ST=os.environ.get('STATE','night')
s=reset(samples=int(os.environ.get('SMP','160')),res=tuple(int(x) for x in os.environ.get('RES','2240x1260').split('x')))
s.world.node_tree.nodes['Background'].inputs[1].default_value=0.02
wall=mat('wall',(.42,.44,.43),.85); floor=mat('floor',(.16,.17,.17),.22); white=mat('sheet',(.72,.73,.72),.9); steel=mat('steel',(.5,.5,.5),.28,1); dark=mat('dark',(.03,.03,.035),.5)
vinyl=mat('vinyl',(.10,.055,.035),.42); woodm=wood('wd',(.05,.022,.01),(.2,.09,.04))
box((7,7,.1),(0,0,-.05),floor,bevel=0)
# back wall with window opening x -1.0..1.3, z .95..2.35 at y=2.6
Y=2.6
box((3.0,.16,3),(-2.5,Y,1.5),wall,bevel=0); box((3.0,.16,3),(2.8,Y,1.5),wall,bevel=0)
box((2.4,.16,.95),(.15,Y,.475),wall,bevel=0); box((2.4,.16,.7),(.15,Y,2.7),wall,bevel=0)
box((.16,7,3),(-2.7,0,1.5),wall,bevel=0); box((7,7,.1),(0,0,3.05),wall,bevel=0)
box((2.4,.22,.05),(.15,Y-.08,.94),white,bevel=.006)
for x in (-1.02,.15,1.32): box((.05,.06,1.42),(x,Y+.02,1.65),dark,bevel=.004)
for z in (.97,2.33): box((2.36,.06,.05),(.15,Y+.02,z),dark,bevel=.004)
# blinds, upper part lowered, slats tilted open
for i in range(17): box((2.26,.045,.003),(.15,Y-.07,2.30-i*.042),white,(.5,0,0),bevel=0)
for x in (-.7,1.0): cyl(.002,.72,(x,Y-.07,1.95),white)
# sky plane outside + far roofs
sk=bpy.data.materials.new('sky'); sk.use_nodes=True; n=sk.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); e=n.nodes.new('ShaderNodeEmission'); r=n.nodes.new('ShaderNodeValToRGB'); tc=n.nodes.new('ShaderNodeTexCoord'); sp=n.nodes.new('ShaderNodeSeparateXYZ')
n.links.new(tc.outputs['Generated'],sp.inputs[0]); n.links.new(sp.outputs[1],r.inputs[0]); n.links.new(r.outputs[0],e.inputs[0]); n.links.new(e.outputs[0],o.inputs[0])
if ST=='night': c0,c1,E=(.012,.02,.045),(.004,.008,.022),1.0
else: c0,c1,E=(1.0,.50,.26),(.22,.38,.62),1.5
r.color_ramp.elements[0].position=.30; r.color_ramp.elements[0].color=(*c0,1); r.color_ramp.elements[1].position=.62; r.color_ramp.elements[1].color=(*c1,1); e.inputs[1].default_value=E
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,14,2),rotation=(math.pi/2,0,0)); p=bpy.context.object; p.scale=(26,13,1); p.data.materials.append(sk)
# distant hills
hill=mat('hill',(.02,.025,.03),1)
random.seed(4)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=90,y_subdivisions=1,size=1,location=(0,12.5,0),rotation=(math.pi/2,0,0)); h=bpy.context.object; h.data.materials.append(hill)
for v in h.data.vertices:
    x=v.co.x*24; v.co.x=x; v.co.y=(1.55+.35*math.sin(x*.55+1)+.16*math.sin(x*1.7)+.05*math.sin(x*4.3)) if v.co.y>0 else -3
if ST=='night':
    for i in range(9):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=6,radius=.018,location=(random.uniform(-4,5),12.3,random.uniform(.6,1.25))); m=mat(f'l{i}'); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,.62,.3,1); b.inputs['Emission Strength'].default_value=9; bpy.context.object.data.materials.append(m)
# bed: along x at the right, head to the right
def cloth(w,l,loc,seed,amp,edge):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=130,y_subdivisions=90,size=1,location=loc); o=bpy.context.object; random.seed(seed); P=[(random.uniform(-7,7),random.uniform(-7,7),random.uniform(0,6)) for _ in range(9)]
    for v in o.data.vertices:
        x,y=v.co.x*l,v.co.y*w; z=sum(math.sin(a*x*1.3+b*y*1.9+c) for a,b,c in P)/9*amp
        z+=abs(math.sin(x*3.1+y*5+seed))**6*amp*.8
        d=max(0,abs(v.co.y)-.40)/.10
        z-=d*d*edge; y=math.copysign(min(abs(y),w*.455+.01*math.sin(x*22)),y) if d>0 else y
        v.co=(x,y,z)
    for p in o.data.polygons: p.use_smooth=True
    o.data.materials.append(white); return o
BX,BY=1.35,1.25
box((2.1,.92,.16),(BX,BY,.62),white,bevel=.05); cloth(1.12,1.75,(BX-.18,BY,.735),3,.035,.34)
bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=20,location=(BX+.78,BY,.80)); pl=bpy.context.object; pl.scale=(.22,.34,.085); pl.data.materials.append(white); [setattr(q,'use_smooth',True) for q in pl.data.polygons]
box((2.1,.86,.05),(BX,BY,.50),steel,bevel=.01)
for x in (BX-.95,BX+.95):
    for y in (BY-.38,BY+.38): cyl(.018,.46,(x,y,.24),steel)
    box((.03,.9,.42),(x,BY,.78 if x<BX else .92),woodm,bevel=.02)
# lowered rail on the near side
for z in (.60,.70): cyl(.011,1.0,(BX+.1,BY-.50,z),steel,(0,math.pi/2,0))
for x in (-.4,.1,.6): cyl(.009,.12,(BX+x,BY-.50,.65),steel)
# IV stand beyond the bed
cyl(.011,1.75,(BX+.62,BY+.72,.9),steel); cyl(.006,.26,(BX+.62,BY+.72,1.78),steel,(0,math.pi/2,0)); box((.10,.02,.17),(BX+.52,BY+.72,1.66),mat('bag',(.75,.8,.8),.1,0,Transmission_Weight=.7),bevel=.02); cyl(.0025,.8,(BX+.52,BY+.72,1.2),mat('tube',(.7,.75,.75),.2))
# visitor's armchair, near the bed's foot-left, turned to the bed
ch=bpy.data.objects.new('ch',None); s.collection.objects.link(ch)
box((.56,.54,.12),(0,0,.43),vinyl,bevel=.045,parent=ch); box((.54,.11,.56),(0,.27,.78),vinyl,(-.16,0,0),.05,ch)
for sx in (-.31,.31):
    box((.05,.52,.035),(sx,.0,.66),woodm,bevel=.014,parent=ch)
    for sy in (-.23,.23): box((.04,.04,.66),(sx,sy,.33),woodm,bevel=.01,parent=ch)
ch.location=(.02,.98,0); ch.rotation_euler=(0,0,math.pi/2+.12)
# a cardigan-like blanket over the far arm
# lights
def area(loc,tgt,size,col,en):
    d=bpy.data.lights.new('a','AREA'); d.energy=en; d.size=size; d.color=col; o=bpy.data.objects.new('a',d); o.location=loc; s.collection.objects.link(o); o.rotation_euler=(Vector(tgt)-o.location).to_track_quat('-Z','Y').to_euler(); return o
if ST=='night':
    area((BX+.95,2.42,1.75),(BX+.2,1.0,.7),.28,(1,.62,.32),9)      # reading lamp at the head
    area((.2,3.6,3.0),(.4,.6,.5),1.5,(.30,.48,1),16)               # moon through the window
    area((-2.3,-3.0,2.2),(0,1,.4),.5,(1,.86,.62),3.5)              # light from the corridor
else:
    area((-1.6,5.6,2.75),(1.0,.8,.55),.35,(1,.60,.32),620)         # low sun
    area((.15,3.0,1.8),(.3,.4,.6),1.8,(.62,.76,1),42)
    area((-2.3,-3.0,2.2),(0,1,.4),.5,(1,.86,.62),2)
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); s.collection.objects.link(cam); s.camera=cam; c.lens=33
tg=bpy.data.objects.new('tg',None); s.collection.objects.link(tg); tg.location=(.52,1.2,.98); cam.location=(-.95,-2.7,1.28); look(cam,tg)
c.dof.use_dof=True; c.dof.focus_object=ch; c.dof.aperture_fstop=3.2
run(s,'room_'+ST,range(0,1))
