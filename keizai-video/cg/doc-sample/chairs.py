from common import *
s=reset(samples=int(os.environ.get('SMP','20')),res=tuple(int(x) for x in os.environ.get('RES','1280x720').split('x')))
s.world.node_tree.nodes['Background'].inputs[1].default_value=.04
fl=wood('floor',(.012,.007,.004),(.05,.026,.013),(1.0,7,7),.22)
box((14,16,.1),(0,2,-.05),fl,bevel=0)
wl=mat('wall',(.035,.03,.027),.9); box((14,.1,6),(0,4.2,3),wl,bevel=0)
# wall panelling
pm=mat('panel',(.05,.03,.018),.4)
for i in range(-6,7): box((.06,.06,2.2),(i*.95,4.12,1.1),pm,bevel=.01)
box((14,.09,.09),(0,4.1,2.2),pm,bevel=.02)
cw=wood('cw',(.02,.008,.004),(.10,.042,.018),(9,9,1.4),.28); lea=mat('leather',(.09,.016,.010),.38)
def chair(x,y,rz):
    e=bpy.data.objects.new('ch',None); s.collection.objects.link(e)
    for sx in (-.23,.23):
        cyl(.018,.45,(sx,-.21,.225),cw,r2=.026,parent=e)
        box((.042,.042,1.08),(sx,.22,.54),cw,(-.06,0,0),.008,e)
        box((.03,.40,.03),(sx,0,.2),cw,(0,0,0),.006,e)
        box((.045,.36,.032),(sx*1.12,-.02,.68),cw,(0,0,0),.012,e); cyl(.016,.24,(sx*1.12,-.16,.56),cw,parent=e)
    box((.52,.48,.05),(0,0,.45),cw,bevel=.012,parent=e); box((.48,.44,.07),(0,-.005,.50),lea,bevel=.03,parent=e)
    box((.50,.045,.12),(0,.255,1.04),cw,(-.06,0,0),.02,e); box((.44,.03,.05),(0,.235,.66),cw,(-.06,0,0),.01,e)
    box((.36,.05,.32),(0,.232,.85),lea,(-.06,0,0),.022,e)
    e.location=(x,y,0); e.rotation_euler=(0,0,rz)
X=(-1.25,0,1.25)
for x,r in zip(X,(-.16,0,.16)): chair(x,0 if x==0 else -.12,-r)
# one lamp over each chair, switched on in turn; all go out at the end
on=[int(v) for v in os.environ.get('ON','4,16,28').split(',')]; off=int(os.environ.get('OFF','65')); P=1500
for i,x in enumerate(X):
    d=bpy.data.lights.new('sp','SPOT'); d.color=(1,.70,.42); d.spot_size=.56; d.spot_blend=.55; d.shadow_soft_size=.05; d.energy=0
    o=bpy.data.objects.new('sp',d); o.location=(x,.05,3.3); s.collection.objects.link(o)
    t=on[i]; key(d,'energy',[(0,0),(t-1,0),(t,P*1.1),(t+1,P*.35),(t+2,P),(off-1,P),(off,0)]); interp(d,'CONSTANT')
d=bpy.data.lights.new('rim','AREA'); d.energy=30; d.size=2.5; d.color=(.35,.55,1); o=bpy.data.objects.new('rim',d); o.location=(-4.6,3.2,2.6); s.collection.objects.link(o); o.rotation_euler=(Vector((0,0,.5))-o.location).to_track_quat('-Z','Y').to_euler()
d=bpy.data.lights.new('fr','AREA'); d.size=5; d.color=(1,.72,.5); d.energy=0; o=bpy.data.objects.new('fr',d); o.location=(0,-6,3); s.collection.objects.link(o); o.rotation_euler=(Vector((0,0,.5))-o.location).to_track_quat('-Z','Y').to_euler()
key(d,'energy',[(0,3),(on[0],14),(on[1],26),(on[2],40),(off,0)]); interp(d,'CONSTANT')
# haze
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,1.2,1.7)); h=bpy.context.object; h.scale=(9,5.6,3.5)
m=bpy.data.materials.new('haze'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); out=n.nodes.new('ShaderNodeOutputMaterial'); v=n.nodes.new('ShaderNodeVolumeScatter'); v.inputs['Density'].default_value=.05; v.inputs['Anisotropy'].default_value=.35; n.links.new(v.outputs[0],out.inputs['Volume']); h.data.materials.append(m)
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); s.collection.objects.link(cam); s.camera=cam; c.lens=42
tg=bpy.data.objects.new('tg',None); s.collection.objects.link(tg); tg.location=(0,.1,.95)
c.dof.use_dof=True; c.dof.focus_distance=5; c.dof.focus_object=tg; c.dof.aperture_fstop=2.0
key(cam,'location',[(0,(-.25,-5.3,.62)),(70,(.0,-4.2,.70))]); interp(cam); look(cam,tg)
run(s,'chairs',range(0,66))
