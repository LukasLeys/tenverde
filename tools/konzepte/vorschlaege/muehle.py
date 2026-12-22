from hz import *
art=sys.argv[1]; sc=int(sys.argv[2]) if len(sys.argv)>2 else 50
random.seed(4)
def teile():
    """Baut alle Teile, jedes um x=0 zentriert, Achse X. Liefert dict name->Empty"""
    M=dict(weiss=mat('#efece4',.38,coat=.25,bump=(60,.05)),dunkel=mat('#1b1b1c',.42,bump=(90,.08)),stahl=mat('#c9ccd0',.24,1),matt=mat('#a9adb2',.36,1),messing=mat('#caa35a',.25,1),kupfer=mat('#c8703c',.22,1),rot=mat('#e0301c',.36,sss=.08,coat=.2),glas=mat('#ffffff',.02,trans=1,ior=1.45),bohne=mat('#3a1d0e',.34,coat=.3,bump=(14,.35)),holz=mat('#6b4428',.45))
    # Schichtlinien des 3D-Drucks auf dem roten Zahnrad
    t=M['rot'].node_tree; w=t.nodes.new('ShaderNodeTexWave'); w.bands_direction='X'; w.inputs['Scale'].default_value=9; co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],w.inputs[0]); b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.25; b.inputs['Distance'].default_value=.02; t.links.new(w.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],t.nodes['Principled BSDF'].inputs['Normal'])
    # Maserung
    t=M['holz'].node_tree; w=t.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=2.2; w.inputs['Detail'].default_value=8; mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(6,1,14); co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],w.inputs[0]); r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin('#3b2213'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].color=lin('#8d5e38'); r.color_ramp.elements[1].position=.68; t.links.new(w.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
    E={}
    def gr(n): e=bpy.data.objects.new(n,None); bpy.context.collection.objects.link(e); E[n]=e; return e
    g=gr('sockel'); dreh([(-1.3,0),(-1.3,1.62),(-1.27,1.72),(-1.18,1.8),(-1.05,1.83),(1.05,1.83),(1.16,1.8),(1.2,1.74),(1.2,1.62),(1.14,1.6),(-.9,1.6),(-.9,0)],M['weiss'],smooth=25,parent=g); torus(1.835,.022,M['dunkel'],-.72,g)
    k=dreh([(0,0),(0,.42),(.05,.47),(.34,.47),(.4,.42),(.4,0)],M['stahl'],96,30,g,radius=lambda i,w,r:r*(1+(.02*math.sin(w*40) if i in(2,3) else 0))); k.rotation_euler=(0,0,-PI/2); k.location=(.12,-1.8,0)
    ri=dreh([(0,.5),(0,.6),(.05,.62),(.05,.5)],M['dunkel'],96,30,g); ri.rotation_euler=(0,0,-PI/2); ri.location=(.12,-1.8,0)
    g=gr('motor'); dreh([(-1,.0),(-1,1.1),(-.94,1.18),(-.72,1.18),(-.72,.86),(.72,.86),(.72,1.18),(.94,1.18),(1,1.1),(1,0)],M['dunkel'],smooth=25,parent=g)
    for l in range(2):
        for i in range(17-l): torus(.95+l*.085,.045,M['kupfer'],-.66+i*.0825+l*.041,g,140,12)
    dreh([(1,.2),(1.7,.2),(1.74,.16),(1.74,0)],M['stahl'],64,30,g); dreh([(1,.42),(1.1,.42),(1.14,.38),(1.14,.2)],M['messing'],64,30,g); dreh([(-1.05,0),(-1.05,.5),(-1,.55),(-1,.6)],M['matt'],64,30,g)
    for i in range(4):
        w=i*PI/2+.6; s=dreh([(1,.085),(1.05,.085),(1.07,.06),(1.07,0)],M['stahl'],24,30,g); s.location=(0,.78*math.cos(w),.78*math.sin(w))
    g=gr('rad'); zahnrad(24,1.36,1.7,1.1,.5,M['rot'],0,g,.03); dreh([(-.16,1.14),(-.16,.55),(.16,.55),(.16,1.14)],M['rot'],smooth=30,parent=g); dreh([(-.36,.3),(-.36,.52),(-.32,.57),(.32,.57),(.36,.52),(.36,.3),(-.36,.3)],M['rot'],96,30,g)
    for i in range(6):
        w=i*PI/3; q=quader(.42,.62,.13,M['rot'],(0,.86*math.cos(w),.86*math.sin(w)),.03,g,(w,0,0))
    g=gr('kegel'); 
    n=26; pr=[(-.75+i*1.5/n,1.12-.62*(i/n)**1.1) for i in range(n+1)]
    def rf(i,w,r): p=(w*13/(2*PI)+i/n*1.6)%1; return r*(1-.13*p) if 0<i<n else r*.86
    dreh([(-.8,0),(-.8,.9)]+pr+[(.8,.42),(.8,0)],M['stahl'],520,28,g,radius=lambda i,w,r: r if i<2 or i>n+2 else rf(i-2,w,r)); dreh([(-1.05,0),(-1.05,.34),(-.8,.34)],M['messing'],64,30,g); dreh([(.8,.2),(1.1,.2),(1.13,.17),(1.13,0)],M['matt'],6,10,g)
    g=gr('ring'); zahnrad(60,1.5,1.6,1.32,.34,M['matt'],-.2,g,.012); 
    dreh([(-.36,1.32),(.4,1.02),(.4,1.5),(-.02,1.5)],M['stahl'],480,28,g,radius=lambda i,w,r: r*(1-.07*((w*22/(2*PI)+i*.5)%1)) if i<2 else r)
    g=gr('skala'); dreh([(-.34,1.55),(-.34,1.8),(-.3,1.84),(.3,1.84),(.34,1.8),(.34,1.55),(-.34,1.55)],M['dunkel'],360,30,g,radius=lambda i,w,r: r*(1+.012*(1 if math.sin(w*60)>0 else -1)) if i in(2,3) else r)
    for i in range(30):
        w=i/30*2*PI; l=.3 if i%5==0 else .16; q=quader(.012,.022,l,M['weiss'],(.345,1.67*math.cos(w),1.67*math.sin(w)),0,g,(w-PI/2,0,0))
    g=gr('trichter'); a=[(-1.3,.95),(-1.0,1.0),(-.75,1.2),(.6,1.9),(1.25,2.0),(1.3,2.0)]
    dreh(a+[(1.3,1.93),(1.24,1.93),(.62,1.83),(-.72,1.13),(-.98,.93),(-1.3,.88),(-1.3,.95)],M['glas'],200,50,g); torus(2.0,.05,M['stahl'],1.28,g)
    # Bohnen: Ellipsoid mit Kerbe
    v=[];f=[];S,R=28,16
    for i in range(R+1):
        p=PI*i/R
        for j in range(S):
            w=2*PI*j/S; x,y,z=math.sin(p)*math.cos(w),math.sin(p)*math.sin(w),math.cos(p); z2=z*1.4; x2=x*(.72 if x>0 else .42); 
            if x<0: x2+=.2*math.exp(-(y/.12)**2)*(1-abs(z)**4)
            v.append((x2*.17,y*.17,z2*.17))
    for i in range(R):
        for j in range(S): k=(j+1)%S; f.append((i*S+j,i*S+k,(i+1)*S+k,(i+1)*S+j))
    b0=obj('bohne',v,f,M['bohne'],70); b0.hide_render=True
    P=[]; tr=0
    while len(P)<330 and tr<60000:
        tr+=1; h=random.uniform(-1.15,.55); R=(.86 if h<-.98 else .86+(h+.98)*.56)-.17; q=R*math.sqrt(random.random()); w=random.random()*2*PI; p=Vector((h,q*math.cos(w),q*math.sin(w)))
        if all((p-o).length>.2 for o in P): P.append(p)
    for p in P:
        o=b0.copy(); o.hide_render=False; bpy.context.collection.objects.link(o); o.parent=g; o.location=p; o.rotation_euler=[random.random()*6.28 for _ in 'abc']
    g=gr('deckel'); dreh([(-.1,0),(-.1,1.98),(-.06,2.04),(.1,2.04),(.16,1.98),(.16,0)],M['holz'],200,28,g); dreh([(-.3,1.8),(-.3,1.86),(-.1,1.86)],M['dunkel'],160,30,g); dreh([(.16,.16),(.36,.16),(.4,.3),(.44,.38),(.56,.38),(.6,.33),(.6,0)],M['stahl'],96,30,g)
    return E,M
E,M=None,None
if art=='a':   # Studio auf Gelb
    s=start(128 if sc==100 else 40,sc,exposure=.35,view='Khronos PBR Neutral',look='None'); E,M=teile(); welt('#fff0c0',.55)
    X=dict(sockel=-8.1,motor=-4.7,rad=-1.95,kegel=.35,ring=2.05,skala=3.35,trichter=5.55,deckel=8.0)
    A=bpy.data.objects.new('A',None); bpy.context.collection.objects.link(A)
    for n,x in X.items(): E[n].location.x=x; E[n].parent=A
    A.rotation_euler=(.25,-.2,-.42); A.location=(.2,0,.1)
    g=mat('#ffd93a',.9); v=[];f=[]; 
    pr=[(-40,-4.6),(9,-4.6)]+[(9+8*math.sin(t),-4.6+8*(1-math.cos(t))) for t in [i*PI/2/16 for i in range(1,17)]]+[(17,40)]
    for y,z in pr: v+=[(-70,y,z),(70,y,z)]
    for i in range(len(pr)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    obj('cyc',v,f,g,80)
    flaeche((-9,-9,13),(0,0,0),9,1500,'#ffffff'); flaeche((13,-4,7),(3,0,0),3,650,'#ffffff',10); flaeche((-4,8,11),(0,0,0),5,900,'#ffffff',14); flaeche((0,-16,3),(0,0,0),14,260)
    kamera((0,-34,8.5),(0,0,-.35),66,(-.0,.07),blende=1.6,fokus=(-1.9,-1.2,.3)); 
    print('RAD',bildpunkt(E['rad'].matrix_world.translation)); los('muehle-a')
if art=='b':   # Makro im Dunkeln: das rote Rad greift in Stahl
    s=start(160 if sc==100 else 48,sc,exposure=.7); E,M=teile(); welt('#0a0b0d',.5)
    for n in E:
        if n!='rad':
            for c in E[n].children: c.hide_render=True
    A=bpy.data.objects.new('A',None); bpy.context.collection.objects.link(A)
    E['rad'].location=(0,0,0); E['rad'].parent=A; E['rad'].rotation_euler.x=.06
    for z,(dy,dz,n,r) in enumerate([(3.02,.55,20,1.36),(-1.35,2.9,22,1.5),(-2.1,-2.55,26,1.72)]):
        g=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(g); g.parent=A; g.location=(-.02*z,dy,dz)
        zahnrad(n,r-.17,r+.17,.9 if n<26 else 1.15,.42,M['stahl' if z!=1 else 'messing'],0,g,.02); dreh([(-.12,r-.3),(-.12,.3),(.12,.3),(.12,r-.3)],M['matt'],160,30,g); dreh([(-.5,0),(-.5,.27),(-.46,.31),(.4,.31),(.45,.26),(.45,0)],M['stahl'],96,30,g); torus(.42,.03,M['dunkel'],.14,g)
        for i in range(5):
            w=i*2*PI/5+z; q=dreh([(.12,.12),(.16,.12),(.18,.09),(.18,0)],M['stahl'],32,30,g); q.location=(0,.68*math.cos(w),.68*math.sin(w))
    dreh([(-.7,0),(-.7,.2),(.62,.2),(.66,.16),(.66,0)],M['stahl'],96,30,A)
    pl=mat('#15171a',.42,.85,bump=(160,.15)); quader(.3,40,40,pl,(-1.0,0,0),0,A)
    A.rotation_euler=(0,0,0)
    flaeche((5,7,7),(0,0,0),1.6,520,'#ffffff',9); flaeche((9,-2,6),(0,0,0),3,700,'#fff4ea',3); flaeche((4,-8,3),(0,0,0),1.2,600,'#cfe0ff',8); flaeche((2.4,0,-9),(0,0,0),5,170,'#ff6a4a'); flaeche((11,1,4),(0,0,0),5,130)
    kamera((13.5,6.2,3.4),(0,.3,.05),62,(.235,0),blende=.9,fokus=(.3,.6,.4)); print('RAD',bildpunkt((0,0,0))); los('muehle-b')
if art=='c':   # Teile sauber ausgelegt, von oben
    s=start(128 if sc==100 else 40,sc,exposure=-.05,view='Khronos PBR Neutral',look='None'); E,M=teile(); welt('#ffffff',.38)
    tisch=mat('#ebe8e2',.8,bump=(24,.12)); quader(80,80,1,tisch,(0,0,-.5))
    # hochkant: Achse zeigt nach oben
    def steh(n,x,y,h,um=False): e=E[n]; e.rotation_euler=(0,PI/2 if um else -PI/2,0); e.location=(x,y,h)
    def lieg(n,x,y,h,w): e=E[n]; e.rotation_euler=(0,0,w); e.location=(x,y,h)
    steh('skala',-2.6,2.65,.34); steh('ring',1.6,2.65,.42); lieg('motor',-6.7,2.65,1.18,0)
    steh('rad',-2.6,-2.1,.36); lieg('kegel',1.65,-2.1,1.0,.0); lieg('sockel',-6.9,-2.1,1.84,PI/2+PI)
    lieg('trichter',6.1,2.3,2.05,-PI/2); steh('deckel',6.1,-2.55,.3)
    for i,o in enumerate([o for o in bpy.data.objects if o.name.startswith('bohne') and not o.hide_render][:7]):
        o.parent=None; o.location=(8.75+(i%2)*.45,-1.2+i*.42 -1.9,.13); o.rotation_euler=(PI/2,1.57,random.random()*6)
    flaeche((-11,9,12),(0,0,0),4.5,2300,'#fffaf0'); flaeche((5,3,60),(3,0,0),16,1100,'#ffffff',9); flaeche((9,-9,14),(0,0,0),7,700,'#e4eeff'); flaeche((0,16,10),(0,0,0),3,700,'#ffffff',22)
    kamera((-2.6,-3.2,40),(-2.6,.1,0),85,(-.0,0)); s.camera.data.type='ORTHO'; s.camera.data.ortho_scale=24.5; print('RAD',bildpunkt((-2.6,-2.1,.6))); los('muehle-c')
