# Three folded votes land on a table one after another; the third stays face down. Overhead, hard late-day light.
from common import *
s=reset(samples=int(os.environ.get('SMP','40')),res=tuple(int(x) for x in os.environ.get('RES','1600x900').split('x')))
box((8,6,.1),(0,0,-.05),wood('desk',dark=(.02,.009,.005),light=(.13,.06,.028),scale=(1.0,9,9)),bevel=0)
def slip(k,x,y,rot,f0,frm):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=40,y_subdivisions=12,size=1); o=bpy.context.object
    for v in o.data.vertices: a,b=v.co.x,v.co.y; fold=abs(a); v.co=(a*1.0,b*.7,.05*max(0,.12-fold)/.12+.10*fold*fold)
    m=mat(f'v{k}',rough=.8); n=m.node_tree.nodes; im=n.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(f'{S}/tex/v{k}.png'); m.node_tree.links.new(im.outputs[0],n['Principled BSDF'].inputs['Base Color']); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    o.location=(x+frm[0],y+frm[1],1.3); key(o,'location',[(0,(x+frm[0],y+frm[1],1.5)),(f0-9,(x+frm[0],y+frm[1],1.5)),(f0,(x+frm[0]*.12,y+frm[1]*.12,.02)),(f0+7,(x,y,.004))]); interp(o,'BEZIER')
    key(o,'rotation_euler',[(0,(.5,.3,rot-.6)),(f0-9,(.5,.3,rot-.6)),(f0,(0,0,rot-.05)),(f0+7,(0,0,rot))]); interp(o,'BEZIER')
slip(0,-1.22,.12,.10,16,(-1.4,.9)); slip(1,.05,-.18,-.07,59,(0,-1.9)); slip(2,1.32,.14,.16,101,(1.5,.9))
def area(loc,tgt,e,sx,col):
    d=bpy.data.lights.new('a','AREA'); d.energy=e; d.size=sx; d.color=col; o=bpy.data.objects.new('a',d); o.location=loc; s.collection.objects.link(o); o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4.2,2.6,1.7),(0,0,0),190,.5,(1,.78,.55)); area((3,-3,3),(0,0,0),14,2,(.5,.68,1))
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); s.collection.objects.link(cam); s.camera=cam; c.lens=50; tg=bpy.data.objects.new('tg',None); s.collection.objects.link(tg)
key(cam,'location',[(0,(-.95,-1.6,4.0)),(89,(.2,-1.35,3.6)),(166,(1.15,-1.0,2.2))]); key(tg,'location',[(0,(-.75,0,0)),(89,(.1,0,0)),(166,(1.25,.1,0))]); interp(cam,'BEZIER'); interp(tg,'BEZIER'); look(cam,tg)
run(s,'slips2',range(0,101,2))
