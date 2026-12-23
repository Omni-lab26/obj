from common import *
import random
s=reset(samples=int(os.environ.get('SMP','20')),res=tuple(int(x) for x in os.environ.get('RES','1280x720').split('x')))
s.world.node_tree.nodes['Background'].inputs[1].default_value=.05
random.seed(3)
box((60,60,.1),(0,0,-.05),mat('g',(.012,.012,.013),.28),bevel=0)
st=mat('stone',(.055,.052,.05),.42); n=st.node_tree; no=n.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=7; no.inputs['Detail'].default_value=8; bu=n.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.25; bu.inputs['Distance'].default_value=.03; n.links.new(no.outputs[0],bu.inputs['Height']); n.links.new(bu.outputs[0],n.nodes['Principled BSDF'].inputs['Normal'])
# 100 blocks = 100%. The cash left to the three children (60M / ~157,000M dollars = 0.038%) is 3.8% of one block.
HX,HY=5,3
em=mat('em',(0,0,0)); b=em.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,.42,.12,1); b.inputs['Emission Strength'].default_value=0
for i in range(10):
    for j in range(10):
        x,y=(i-4.5)*1.06,(j-4.5)*1.06
        if (i,j)==(HX,HY):
            sl=.038*.86; box((.86-sl,.86,1),(x-sl/2,y,.5),st,bevel=.004); box((sl,.86,1.004),(x+.43-sl/2,y,.502),em,bevel=0); T=(x+.3,y,1)
        else: box((.86,.86,1),(x,y,.5),st,bevel=.012)
CUT=int(os.environ.get('CUT','15'))
d=bpy.data.lights.new('top','AREA'); d.size=9; d.color=(1,.74,.48); o=bpy.data.objects.new('top',d); o.location=(3,7,6.5); s.collection.objects.link(o); o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
key(d,'energy',[(0,1500),(CUT-1,1500),(CUT,250),(CUT+1,900),(CUT+2,0)]); interp(d,'CONSTANT')
d=bpy.data.lights.new('rim','AREA'); d.size=6; d.color=(.32,.52,1); d.energy=420; o=bpy.data.objects.new('rim',d); o.location=(-9,8,5); s.collection.objects.link(o); o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
inp=b.inputs['Emission Strength']
for f,v in ((0,0),(CUT+1,0),(CUT+2,38)): inp.default_value=v; inp.keyframe_insert('default_value',frame=f)
interp(em.node_tree,'CONSTANT')
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); s.collection.objects.link(cam); s.camera=cam; c.lens=40
tg=bpy.data.objects.new('tg',None); s.collection.objects.link(tg); tg.location=T; c.dof.use_dof=True; c.dof.focus_object=tg; c.dof.aperture_fstop=.55
key(cam,'location',[(0,(-2.6,-8.6,4.9)),(50,(-1.5,-6.4,3.5))]); interp(cam); look(cam,tg)
run(s,'blocks',range(0,50))
