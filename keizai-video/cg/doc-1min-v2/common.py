import bpy, math, sys, os
from mathutils import Vector
S=os.path.dirname(os.path.abspath(__file__))
def reset(res=(1600,900),samples=40,fps=24):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; r=s.render
    r.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.05
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.diffuse_bounces=2; c.glossy_bounces=3; c.volume_bounces=0; c.caustics_reflective=False; c.caustics_refractive=False
    r.resolution_x,r.resolution_y=res; r.fps=fps; r.use_motion_blur=False; r.use_persistent_data=True
    r.image_settings.file_format='PNG'
    s.view_settings.view_transform='AgX'
    for l in ('AgX - Medium High Contrast','Medium High Contrast'):
        try: s.view_settings.look=l; break
        except TypeError: pass
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.035,.06,1); w.node_tree.nodes['Background'].inputs[1].default_value=.25
    return s
def mat(name,color=(.5,.5,.5),rough=.5,metal=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for kk,v in k.items(): b.inputs[kk.replace('_',' ')].default_value=v
    return m
def wood(name,dark=(.018,.008,.004),light=(.11,.05,.022),scale=(1.2,14,14),rough=.32):
    m=mat(name,rough=rough); t=m.node_tree; n=t.nodes; l=t.links; b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale
    no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=9; no.inputs['Distortion'].default_value=.6
    cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.35; cr.color_ramp.elements[0].color=(*dark,1); cr.color_ramp.elements[1].position=.7; cr.color_ramp.elements[1].color=(*light,1)
    bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.12; bu.inputs['Distance'].default_value=.01
    l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],no.inputs['Vector']); l.new(no.outputs[0],cr.inputs[0]); l.new(cr.outputs[0],b.inputs['Base Color']); l.new(no.outputs[0],bu.inputs['Height']); l.new(bu.outputs[0],b.inputs['Normal'])
    return m
def box(size,loc,m,rot=(0,0,0),bevel=.004,parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel: 
        md=o.modifiers.new('b','BEVEL'); md.width=bevel; md.segments=3
    o.data.materials.append(m); 
    for p in o.data.polygons: p.use_smooth=True
    if parent: o.parent=parent
    return o
def cyl(r,h,loc,m,rot=(0,0,0),r2=None,parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=r,radius2=r if r2 is None else r2,depth=h,location=loc,rotation=rot); o=bpy.context.object
    o.data.materials.append(m); bpy.ops.object.shade_auto_smooth(angle=.7) if hasattr(bpy.ops.object,'shade_auto_smooth') else None
    if parent: o.parent=parent
    return o
def key(o,path,frames,idx=-1):
    for f,v in frames:
        setattr(o,path,v); o.keyframe_insert(path,frame=f)
def interp(o,kind='LINEAR'):
    ad=o.animation_data
    if not ad or not ad.action: return
    act=ad.action; fcs=[]
    try: fcs=list(act.fcurves)
    except AttributeError:
        for la in act.layers:
            for st in la.strips:
                for cb in st.channelbags: fcs+=list(cb.fcurves)
    for fc in fcs:
        for k in fc.keyframe_points: k.interpolation=kind
def look(cam,target):
    c=cam.constraints.new('TRACK_TO'); c.target=target; c.track_axis='TRACK_NEGATIVE_Z'; c.up_axis='UP_Y'
def run(s,name,frames=None):
    import time
    a=sys.argv[1:]; os.makedirs(f'{S}/out/{name}',exist_ok=True)
    fr=[int(x) for x in a[0].split(',')] if a and ',' in a[0] or (a and a[0].isdigit()) else range(*[int(x) for x in a[0].split(':')]) if a else frames
    for f in fr:
        p=f'{S}/out/{name}/{f:04d}.png'
        if os.path.exists(p) and '--force' not in a: continue
        t=time.time(); q=f*float(os.environ.get('RATE','1')); s.frame_set(int(q),subframe=q-int(q)); s.render.filepath=p; bpy.ops.render.render(write_still=True); print('FRAME',f,round(time.time()-t,1),flush=True)
