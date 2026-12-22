import os, bpy, bmesh, math, random, sys, time
import numpy as np
from mathutils import Vector, Matrix, Euler
PI=math.pi
def lin(h,a=1):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)
def start(samples=96,scale=100,look='AgX - Medium High Contrast',exposure=0,view='AgX'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True
    c.max_bounces=8; c.transmission_bounces=8; c.transparent_max_bounces=12; c.sample_clamp_indirect=6; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.resolution_x=1800; s.render.resolution_y=1125; s.render.resolution_percentage=scale
    try: s.view_settings.view_transform=view
    except Exception as e: print('VIEW',e)
    try: s.view_settings.look=look
    except Exception as e: print('LOOK',e)
    s.view_settings.exposure=exposure
    s.world=bpy.data.worlds.new('w'); s.world.use_nodes=True
    return s
def welt(farbe,st=1):
    n=bpy.context.scene.world.node_tree.nodes; b=n.get('Background') or n.new('ShaderNodeBackground'); b.inputs[0].default_value=lin(farbe); b.inputs[1].default_value=st
def mat(f,rough=.5,metal=0,emit=None,es=0,trans=0,ior=1.45,coat=0,bump=None,sss=0,name='m'):
    m=bpy.data.materials.new(name); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; i=p.inputs
    i['Base Color'].default_value=lin(f); i['Roughness'].default_value=rough; i['Metallic'].default_value=metal; i['IOR'].default_value=ior
    i['Transmission Weight'].default_value=trans; i['Coat Weight'].default_value=coat; i['Coat Roughness'].default_value=.12; i['Subsurface Weight'].default_value=sss
    if emit: i['Emission Color'].default_value=lin(emit); i['Emission Strength'].default_value=es
    if bump:  # (scale, strength)
        t=m.node_tree; n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bump[0]; n.inputs['Detail'].default_value=6
        co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],n.inputs['Vector'])
        b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump[1]; b.inputs['Distance'].default_value=.02
        t.links.new(n.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],i['Normal'])
    return m
def obj(name,verts,faces,m=None,smooth=None,parent=None,bevel=0,seg=3):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts],[],faces); me.validate(); me.update()
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    return fertig(o,m,smooth,parent,bevel,seg)
def fertig(o,m=None,smooth=None,parent=None,bevel=0,seg=3):
    if m: o.data.materials.append(m)
    if smooth is not None:
        o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); o.data.set_sharp_from_angle(angle=math.radians(smooth))
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(35); b.harden_normals=False
    if parent: o.parent=parent
    return o
def quader(x,y,z,m,loc=(0,0,0),bevel=0,parent=None,rot=None,seg=3):
    v=[(a*x/2,b*y/2,c*z/2) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=obj('q',v,f,m,40 if bevel else None,parent,bevel,seg); o.location=loc
    if rot: o.rotation_euler=rot
    return o
def dreh(profil,m,seg=160,smooth=32,parent=None,radius=None,x=0,zu=True):
    """Drehkörper um die X-Achse. profil: [(x,r)]; radius(i,w,r)->r optional"""
    n=len(profil); v=[];f=[]
    for j in range(seg):
        w=2*PI*j/seg
        for i,(h,r) in enumerate(profil):
            q=radius(i,w,r) if radius else r
            v.append((h,q*math.cos(w),q*math.sin(w)))
    for j in range(seg):
        k=(j+1)%seg
        for i in range(n-1): f.append((j*n+i,k*n+i,k*n+i+1,j*n+i+1))
    o=obj('d',v,f,None,None,parent); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    fertig(o,m,smooth); o.location.x=x; return o
def zahnrad(n,r1,r2,loch,d,m,x=0,parent=None,bevel=.025,zug=0,speichen=None):
    """Zahnrad um X mit Evolventen-ähnlichen Flanken"""
    pr=[(0,0),(.16,0),(.24,.35),(.31,.75),(.37,1),(.63,1),(.69,.75),(.76,.35),(.84,0)]
    a=[]; 
    for i in range(n):
        for t,q in pr: a.append(((i+t)*2*PI/n, r1+(r2-r1)*q))
    N=len(a); v=[]
    for xx,s in ((-d/2,0),(d/2,1)):
        for w,r in a: v.append((xx,r*math.cos(w+zug*s),r*math.sin(w+zug*s)))
        for w,r in a: v.append((xx,loch*math.cos(w+zug*s),loch*math.sin(w+zug*s)))
    f=[]
    for i in range(N):
        k=(i+1)%N; f+=[(i,k,N+k,N+i),(2*N+i,3*N+i,3*N+k,2*N+k),(i,2*N+i,2*N+k,k),(N+i,N+k,3*N+k,3*N+i)]
    o=obj('z',v,f,m,30,parent,bevel,3); o.location.x=x; return o
def torus(R,r,m,x=0,parent=None,a=120,b=16):
    return dreh([(r*math.cos(t),R+r*math.sin(t)) for t in [2*PI*i/b for i in range(b+1)]],m,a,60,parent,x=x)
def flaeche(loc,ziel,gr,kraft,farbe='#ffffff',gr2=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=kraft; l.color=lin(farbe)[:3]; l.shape='RECTANGLE'; l.size=gr; l.size_y=gr2 or gr
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(ziel)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_transmission=False; return o
def sonne(richtung,kraft,farbe='#ffffff',winkel=2):
    l=bpy.data.lights.new('s','SUN'); l.energy=kraft; l.color=lin(farbe)[:3]; l.angle=math.radians(winkel); o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o)
    o.rotation_euler=(-Vector(richtung)).to_track_quat('-Z','Y').to_euler(); return o
def kamera(loc,ziel,mm=85,shift=(0,0),blende=None,fokus=None,ortho=None,rolle=0):
    c=bpy.data.cameras.new('k'); o=bpy.data.objects.new('k',c); bpy.context.collection.objects.link(o); o.location=loc; q=(Vector(ziel)-Vector(loc)).to_track_quat('-Z','Y'); o.rotation_euler=q.to_euler(); c.lens=mm; c.shift_x,c.shift_y=shift; c.clip_end=20000
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    if blende: c.dof.use_dof=True; c.dof.aperture_fstop=blende; c.dof.focus_distance=(Vector(fokus or ziel)-Vector(loc)).length
    bpy.context.scene.camera=o; return o
def bildpunkt(p):
    from bpy_extras.object_utils import world_to_camera_view as w
    bpy.context.view_layer.update(); s=bpy.context.scene; v=w(s,s.camera,Vector(p)); return round(v.x*1440),round((1-v.y)*900)
def los(name):
    s=bpy.context.scene; s.render.filepath=os.path.abspath(f'out/{name}.png'); t=time.time(); bpy.ops.render.render(write_still=True); print('FERTIG',name,round(time.time()-t),'s')
