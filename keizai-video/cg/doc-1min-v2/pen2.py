# A fountain pen comes down to the signature line, stops just above it, and leaves without signing. Cold window light.
from common import *
s=reset(samples=int(os.environ.get('SMP','40')),res=tuple(int(x) for x in os.environ.get('RES','1600x900').split('x')))
box((9,7,.1),(0,0,-.056),wood('desk',dark=(.012,.008,.006),light=(.05,.03,.02)),bevel=.01)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=40,y_subdivisions=30,size=1); o=bpy.context.object
for v in o.data.vertices: x,y=v.co.x,v.co.y; v.co=(x*2.6,y*1.8,.004*math.sin(x*6+1)*math.sin(y*5)+.012)
m=mat('pap',rough=.8); n=m.node_tree.nodes; im=n.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(f'{S}/tex/sig.png'); im.interpolation='Cubic'; m.node_tree.links.new(im.outputs[0],n['Principled BSDF'].inputs['Base Color']); o.data.materials.append(m)
for p in o.data.polygons: p.use_smooth=True
blk=mat('lac',(.004,.004,.006),.1,Coat_Weight=1.0); gold=mat('gold',(.85,.60,.28),.34,1); dark=mat('slit',(.002,.002,.002),.6)
pen=bpy.data.objects.new('pen2',None); s.collection.objects.link(pen)
# pen axis = +X from the tip (origin = tip)
def nib():
    N,M=40,16; vs=[]; fs=[]; L=.30
    for i in range(N+1):
        t=i/N; w=.004+.062*min(1,(t/.62))**.85*(1-.12*max(0,(t-.62)/.38)); 
        for j in range(M+1):
            a=(j/M-.5)*2; r=.062; th=a*w/r*1.0; vs.append((t*L,r*math.sin(th),r*math.cos(th)-r+.016+.03*t))
    for i in range(N):
        for j in range(M): k=i*(M+1)+j; fs.append((k,k+1,k+M+2,k+M+1))
    me=bpy.data.meshes.new('nib'); me.from_pydata(vs,[],fs); q=bpy.data.objects.new('nib',me); s.collection.objects.link(q); q.data.materials.append(gold); q.parent=pen
    for p in me.polygons: p.use_smooth=True
    sd=q.modifiers.new('s','SOLIDIFY'); sd.thickness=.005
nib(); box((.165,.0028,.004),(.088,0,.0285),dark,(0,-.1,0),bevel=0,parent=pen); cyl(.0085,.006,(.175,0,.036),dark,parent=pen)
bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.0065,location=(.002,0,.0125)); b=bpy.context.object; b.data.materials.append(gold); b.parent=pen
R=(0,math.pi/2,0)
cyl(.018,.22,(.17,0,-.002),blk,R,r2=.042,parent=pen); cyl(.05,.30,(.42,0,-.0),blk,R,r2=.062,parent=pen); cyl(.066,.03,(.58,0,0),gold,R,parent=pen); cyl(.068,1.5,(1.34,0,0),blk,R,r2=.072,parent=pen)
def area(loc,tgt,e,sx,sy,col):
    d=bpy.data.lights.new('a','AREA'); d.energy=e; d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.color=col; o=bpy.data.objects.new('a',d); o.location=loc; s.collection.objects.link(o); o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return d
for i in range(3): area((-2.6,.7+i*.62-.2,1.35),(.35,-.05,0),15,.5,.9,(.62,.78,1))   # three panes of a window
area((-1.6,-1.7,.75),(.1,0,.15),9,.5,1.2,(1,.80,.6)) if 0 else area((-1.7,-1.5,.9),(.1,0,.2),5,.5,1.2,(1,.80,.6)); area((1.6,-.6,1.5),(.1,0,.1),7,.25,1.4,(1,.86,.7))
# tip above the line start
X,Y=-.02,-.075
key(pen,'location',[(0,(X+.16,Y+.13,.50)),(34,(X+.012,Y+.006,.085)),(44,(X,Y,.040)),(62,(X+.004,Y+.001,.043)),(70,(X+.01,Y+.006,.06)),(96,(X+.55,Y+.30,.62))]); interp(pen,'BEZIER')
pen.rotation_euler=(.85,-.70,.50)
foc=bpy.data.objects.new('foc',None); foc.location=(X+.03,Y,.03); s.collection.objects.link(foc); tg=bpy.data.objects.new('tg',None); s.collection.objects.link(tg)
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); s.collection.objects.link(cam); s.camera=cam; c.lens=70; c.dof.use_dof=True; c.dof.focus_object=foc; c.dof.aperture_fstop=.55; c.dof.aperture_blades=9
key(cam,'location',[(0,(-.42,-1.5,.50)),(96,(-.16,-1.16,.36))]); interp(cam); key(tg,'location',[(0,(.12,.02,.07)),(96,(.08,-.02,.05))]); interp(tg); look(cam,tg)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.12
run(s,'pen2',range(0,97,2))
