from common import *
import random
s=reset(samples=int(os.environ.get('SMP','40')),res=tuple(int(x) for x in os.environ.get('RES','1600x900').split('x')))
W=wood('desk')
box((3.2,2.2,.08),(0,0,-.04),W,bevel=.01)
# paper: slightly curled grid
def paper(tex,loc,rot,curl=.006,seed=0):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=60,y_subdivisions=78,size=1,location=loc,rotation=(0,0,rot)); o=bpy.context.object
    w,h=.216,.279; k=5  # scene is 5x life size
    for v in o.data.vertices:
        x,y=v.co.x,v.co.y; v.co.x=x*w*k; v.co.y=y*h*k
        v.co.z=curl*k*(max(0,abs(x)*2-.55)**2*1.2+max(0,(y*2-.6))**2*1.4)+.0012*k*math.sin(x*7+seed)*math.sin(y*5+seed*2)*.6+.002*k
    m=mat('pap'+str(seed),rough=.75); n=m.node_tree.nodes; im=n.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(f'{S}/tex/{tex}'); im.interpolation='Cubic'
    m.node_tree.links.new(im.outputs[0],n['Principled BSDF'].inputs['Base Color'])
    o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    return o
random.seed(2)
edge=mat('edge',(.72,.68,.58),.8)
for i in range(12): box((.216*5,.279*5,.0045),(random.uniform(-.008,.008),random.uniform(-.008,.008),.003+i*.0055),edge,(0,0,-.13+random.uniform(-.012,.012)),bevel=0)
paper('p1.png',(0,0,.068),-.13,seed=1)
paper('p2.png',(-1.02,.32,.002),.24,seed=2)
# fountain pen
blk=mat('lacquer',(.004,.004,.005),.12,Coat_Weight=1.0); gold=mat('gold',(.75,.46,.16),.22,1)
pen=bpy.data.objects.new('pen',None); s.collection.objects.link(pen)
R=(0,math.pi/2,0)
cyl(.032,.42,(0,0,0),blk,R,parent=pen); cyl(.036,.3,(.36,0,0),blk,R,r2=.033,parent=pen); cyl(.0375,.02,(.215,0,0),gold,R,parent=pen); cyl(.033,.03,(.525,0,0),gold,R,r2=.012,parent=pen)
cyl(.027,.09,(-.255,0,0),blk,(0,-math.pi/2,0),r2=.02,parent=pen); cyl(.02,.12,(-.35,0,0),gold,(0,-math.pi/2,0),r2=.002,parent=pen)
box((.2,.012,.008),(.4,0,.042),gold,bevel=.003,parent=pen)
pen.location=(.42,-.36,.12); pen.rotation_euler=(0,.02,.62)
# glasses: thick frames
fr=mat('frame',(.03,.012,.006),.15,Coat_Weight=1.0); gl=mat('glass',(1,1,1),.0,0,Transmission_Weight=1.0,IOR=1.12)
G=bpy.data.objects.new('glasses',None); s.collection.objects.link(G)
def rim(cx):
    cu=bpy.data.curves.new('rim','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0105; cu.bevel_resolution=4; sp=cu.splines.new('POLY'); N=64; sp.points.add(N-1); sp.use_cyclic_u=True
    for i in range(N):
        a=i/N*2*math.pi; c,sn=math.cos(a),math.sin(a); e=.62
        sp.points[i].co=(cx+.15*math.copysign(abs(c)**e,c),0,.125*math.copysign(abs(sn)**e,sn)+.0,1)
    o=bpy.data.objects.new('rim',cu); s.collection.objects.link(o); o.data.materials.append(fr); o.parent=G
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=(cx,0,0)); L=bpy.context.object; L.scale=(.15,.006,.122); L.data.materials.append(gl); L.parent=G
rim(-.19); rim(.19)
def wire(pts,d=.012):
    cu=bpy.data.curves.new('w','CURVE'); cu.dimensions='3D'; cu.bevel_depth=d; cu.bevel_resolution=4; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for p,q in zip(sp.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('w',cu); s.collection.objects.link(o); o.data.materials.append(fr); o.parent=G
wire([(-.045,0,.03),(0,-.01,.055),(.045,0,.03)])
for sg in (-1,1): wire([(sg*.34,.0,.06),(sg*.36,.12,.055),(sg*.355,.5,.03),(sg*.34,.66,-.09)],.011)
G.location=(-.36,-.63,.195); G.rotation_euler=(0,0,-.35)
# back of the desk: book spines + out-of-focus city lights
random.seed(9)
x=-1.5
for i in range(17):
    w=random.uniform(.07,.16); c=random.choice([(.09,.012,.01),(.012,.03,.022),(.05,.03,.015),(.012,.018,.04),(.03,.022,.018)])
    box((w,.42,random.uniform(.6,.85)),(x+w/2,1.0,.36),mat(f'bk{i}',c,.45),bevel=.012)
    if random.random()<.6: box((w*1.01,.43,.012),(x+w/2,.998,.55),gold,bevel=0)
    x+=w+.006
# out-of-focus night window behind the desk
for i in range(46):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=6,radius=random.uniform(.012,.03),location=(random.uniform(-3.2,3.6),6+random.uniform(0,2),random.uniform(-.3,1.7)))
    e=mat(f'bo{i}',(0,0,0)); b=e.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*random.choice([(1,.55,.22),(1,.7,.4),(.35,.55,1),(1,.35,.15)]),1); b.inputs['Emission Strength'].default_value=random.uniform(5,16); bpy.context.object.data.materials.append(e)
# lights
def area(loc,tgt,e,size,col):
    d=bpy.data.lights.new('a','AREA'); d.energy=e; d.size=size; d.color=col; o=bpy.data.objects.new('a',d); o.location=loc; s.collection.objects.link(o)
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return d
d=bpy.data.lights.new('lamp','SPOT'); d.energy=0; d.color=(1,.66,.36); d.spot_size=.62; d.spot_blend=.9; d.shadow_soft_size=.07
lamp=bpy.data.objects.new('lamp',d); lamp.location=(.75,.75,1.55); s.collection.objects.link(lamp); lamp.rotation_euler=(Vector((-.03,.17,0))-lamp.location).to_track_quat('-Z','Y').to_euler()
P=46
key(d,'energy',[(0,0),(9,0),(10,P*.75),(11,P*.2),(13,P*.9),(15,P),(200,P)]); interp(d)
area((-2.6,.9,1.8),(0,0,0),9,1.4,(.35,.55,1))      # cold window rim, always there
# camera
foc=bpy.data.objects.new('foc',None); s.collection.objects.link(foc)
tg=bpy.data.objects.new('tg',None); s.collection.objects.link(tg)
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); s.collection.objects.link(cam); s.camera=cam
c.lens=58; c.dof.use_dof=True; c.dof.focus_object=foc; c.dof.aperture_fstop=.42; c.dof.aperture_blades=9
key(cam,'location',[(0,(-.66,-1.98,.80)),(108,(-.28,-1.46,.70))]); interp(cam)
key(tg,'location',[(0,(-.12,-.05,.08)),(108,(-.0,.14,.08))]); interp(tg)
look(cam,tg)
key(foc,'location',[(0,(-.36,-.66,.2)),(30,(-.36,-.66,.2)),(58,(.02,.33,.08)),(108,(.02,.33,.08))]); interp(foc,'BEZIER')
run(s,'desk',range(0,108))
