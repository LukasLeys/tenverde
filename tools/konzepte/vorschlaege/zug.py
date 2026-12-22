from hz import *
from mathutils import noise
art=sys.argv[1]; sc=int(sys.argv[2]) if len(sys.argv)>2 else 40
random.seed(5); R=random.random; rng=np.random.default_rng(7)
fein=sc>70
perm=rng.permutation(4096); G=rng.uniform(0,2*PI,4096)
def grad(x,y):
    xi=np.floor(x).astype(int); yi=np.floor(y).astype(int); xf=x-xi; yf=y-yi
    h=lambda i,j: G[(perm[(i)&4095]+j)&4095]
    def g(i,j,a,b): w=h(xi+i,yi+j); return np.cos(w)*a+np.sin(w)*b
    u=xf**3*(xf*(xf*6-15)+10); v=yf**3*(yf*(yf*6-15)+10)
    a=g(0,0,xf,yf)*(1-u)+g(1,0,xf-1,yf)*u; b=g(0,1,xf,yf-1)*(1-u)+g(1,1,xf-1,yf-1)*u
    return (a*(1-v)+b*v)*1.5
def fbm(x,y,o=6): return sum(grad(x*2**i+i*17.3,y*2**i+i*9.1)*.5**i for i in range(o))
def berge(x,y,o=9):
    """Ridged Multifractal mit verzerrtem Raum: Grate und Rinnen"""
    wx=.28*fbm(x*1.1+5,y*1.1,4); wy=.28*fbm(x*1.1,y*1.1+9,4); x=x+wx; y=y+wy; s=0; w=1.; a=1.; q=1.
    for i in range(o):
        n=1-np.sqrt(grad(x*q+i*13.7,y*q+i*5.3)**2+.0012*(1+i))*1.25; n=np.clip(n,0,1)**2; s=s+a*n*w; w=np.clip(n*1.5,0,1); a*=.47; q*=2.07
    return s
def rutschen(Z,dx,dy,n=10,tan=2.1):
    """Thermische Erosion: zu steile Wände rutschen nach"""
    for _ in range(n):
        D=np.zeros_like(Z)
        for ax,d in((0,dy),(1,dx)):
            g=np.diff(Z,axis=ax); u=np.sign(g)*np.maximum(np.abs(g)-tan*d,0)*.22
            a=[slice(None)]*2; b=[slice(None)]*2; a[ax]=slice(0,-1); b[ax]=slice(1,None); D[tuple(a)]+=u; D[tuple(b)]-=u
        Z=Z+D
    return Z
def gitter(x0,x1,y0,y1,nx,ny,h,m):
    X,Y=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(y0,y1,ny)); Z=h(X,Y); Z=rutschen(Z,(x1-x0)/nx,(y1-y0)/ny) if h.__name__=='hoehe' and art in 'bl' else Z; me=bpy.data.meshes.new('t'); v=np.stack([X,Y,Z],-1).reshape(-1,3).astype(np.float32)
    i=(np.arange(ny-1)[:,None]*nx+np.arange(nx-1)).ravel(); f=np.stack([i,i+1,i+nx+1,i+nx],-1).astype(np.int32)
    me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(len(f),dtype=np.int32)*4); me.polygons.foreach_set('use_smooth',np.ones(len(f),bool)); me.update(calc_edges=True)
    o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o
def dunst(m,rampe,nah,fern,st=1,maxi=.95):
    """Luftperspektive: mischt je nach Entfernung zur Dunstfarbe, die von links nach rechts wechselt"""
    t=m.node_tree; N=t.nodes; out=N['Material Output']; sh=out.inputs[0].links[0].from_socket
    c=N.new('ShaderNodeCameraData'); r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=nah; r.inputs[2].default_value=fern; r.inputs[4].default_value=maxi; r.interpolation_type='SMOOTHSTEP'; t.links.new(c.outputs['View Z Depth'],r.inputs[0])
    tc=N.new('ShaderNodeTexCoord'); se=N.new('ShaderNodeSeparateXYZ'); t.links.new(tc.outputs['Window'],se.inputs[0]); cr=N.new('ShaderNodeValToRGB'); el=cr.color_ramp.elements
    while len(el)<len(rampe): el.new(.5)
    for e,(p,f) in zip(el,rampe): e.position=p; e.color=lin(f)
    cr.color_ramp.interpolation='B_SPLINE'
    t.links.new(se.outputs[0],cr.inputs[0]); em=N.new('ShaderNodeEmission'); em.inputs[1].default_value=st; t.links.new(cr.outputs[0],em.inputs[0]); mx=N.new('ShaderNodeMixShader'); t.links.new(r.outputs[0],mx.inputs[0]); t.links.new(sh,mx.inputs[1]); t.links.new(em.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],out.inputs[0])
def fels(fels_,schnee,z0,z1,gruen=None):
    m=mat(fels_,.9,bump=(2.2,1)); m.node_tree.nodes['Bump'].inputs['Distance'].default_value=.55; m.node_tree.nodes['Noise Texture'].inputs['Detail'].default_value=12; t=m.node_tree; N=t.nodes; L=t.links; g=N.new('ShaderNodeNewGeometry'); a=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'],a.inputs[0]); p=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],p.inputs[0])
    s=N.new('ShaderNodeMapRange'); s.inputs[1].default_value=.52; s.inputs[2].default_value=.7; L.new(a.outputs[2],s.inputs[0]); h=N.new('ShaderNodeMapRange'); h.inputs[1].default_value=z0; h.inputs[2].default_value=z1; L.new(p.outputs[2],h.inputs[0])
    k=N.new('ShaderNodeMath'); k.operation='MULTIPLY'; L.new(s.outputs[0],k.inputs[0]); L.new(h.outputs[0],k.inputs[1]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(k.outputs[0],mx.inputs[0]); mx.inputs[6].default_value=lin(fels_); mx.inputs[7].default_value=lin(schnee)
    if gruen:
        m2=N.new('ShaderNodeMix'); m2.data_type='RGBA'; h2=N.new('ShaderNodeMapRange'); h2.inputs[1].default_value=z0*.35; h2.inputs[2].default_value=z0; L.new(p.outputs[2],h2.inputs[0]); L.new(h2.outputs[0],m2.inputs[0]); m2.inputs[6].default_value=lin(gruen); m2.inputs[7].default_value=lin(fels_); L.new(m2.outputs[2],mx.inputs[6])
    L.new(mx.outputs[2],N['Principled BSDF'].inputs['Base Color']); return m
def fichte(m,schnee=None):
    v=[];f=[];mi=[]; n=26
    for l in range(9):
        z0=.12+l*.098; r=.27*(1-l/9.4)**.9; z1=z0+.2*(1-l/14); b=len(v); v.append((0,0,z1))
        for i in range(n): w=2*PI*i/n+R()*.1; q=r*(1 if i%2 else .62)*(.85+R()*.3); v.append((q*math.cos(w),q*math.sin(w),z0-(.03 if i%2 else 0)))
        for i in range(n): f.append((b,b+1+i,b+1+(i+1)%n))
    o=obj('fi',v,f,m); 
    if schnee: o.data.materials.append(schnee); [setattr(p,'material_index',1) for p in o.data.polygons if R()<.38]
    o.hide_render=True; return o
def kopie(o,loc,sk,rz=None):
    c=o.copy(); c.hide_render=False; bpy.context.collection.objects.link(c); c.location=loc; c.scale=(sk,sk,sk) if not isinstance(sk,tuple) else sk; c.rotation_euler=(0,0,R()*6.28 if rz is None else rz); return c
def wagen(m_l,m_b,m_f,m_d,L=5.2,lok=False,es=None):
    """Wagen entlang X, Mitte im Ursprung, Schiene bei z=0. Liefert Liste der Objekte"""
    g=bpy.data.objects.new('wg',None); bpy.context.collection.objects.link(g); W,H=.92,1.12
    pr=[(-W/2,.0),(-W/2,H*.62),(-W/2+.05,H*.82),(-W/2+.16,H*.95),(-W/4+.02,H),(W/4-.02,H),(W/2-.16,H*.95),(W/2-.05,H*.82),(W/2,H*.62),(W/2,0)]
    xs=[-L/2,L/2-.02] if not lok else [-L/2]+[L/2-1.7+1.7*math.sin(i*PI/2/14) for i in range(15)]
    v=[];f=[];n=len(pr)
    for x in xs:
        t=0 if not lok or x<=L/2-1.7 else (x-(L/2-1.7))/1.7; q=(1-t**2.4)
        for y,z in pr: v.append((x,y*(.35+.65*q**.6),.24+(z*(1-t**1.7*.62))))
    for a in range(len(xs)-1):
        for i in range(n-1): f.append((a*n+i,(a+1)*n+i,(a+1)*n+i+1,a*n+i+1))
        f.append((a*n+n-1,(a+1)*n+n-1,(a+1)*n,a*n))
    f+= [tuple(range(n)),tuple(reversed(range((len(xs)-1)*n,len(xs)*n)))]; o=obj('k',v,f,m_l,35,g); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    k=9 if not lok else 5; x0=-L/2+.42
    for s_ in(-1,1):
        quader(L-.1 if not lok else L-2,.012,.07,m_b,(0 if not lok else -.95,s_*(W/2+.004),.36),0,g)
        quader(L-.5 if not lok else 2.9,.012,.4,m_d,(0 if not lok else -.95,s_*(W/2+.003),.74),0,g)
        for i in range(k): quader(.36,.014,.29,m_f if (R()>.22) else m_d,(x0+i*.51,s_*(W/2+.008),.75),0,g)
    if lok:
        quader(.02,.3,.05,m_f,(L/2-.12,0,.42),0,g)
    for x in(-L/2+.8,L/2-(.8 if not lok else 1.5)): quader(1.0,.7,.2,m_d,(x,0,.13),.03,g)
    quader(L*.5,.5,.06,m_d,(0 if not lok else -.7,0,.24+H+.0),.02,g); return g
def material_zug(es): return mat('#c43a22',.3,coat=.6),mat('#f3ead8',.4),mat('#ffd9a0',.4,emit='#ffbe6a',es=es),mat('#141722',.25)
def himmel(rampe,st=1,sterne=True):
    w=bpy.context.scene.world.node_tree; N=w.nodes; L=w.links; b=N.get('Background') or N.new('ShaderNodeBackground'); tc=N.new('ShaderNodeTexCoord'); se=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Window'],se.inputs[0]); cr=N.new('ShaderNodeValToRGB'); el=cr.color_ramp.elements
    while len(el)<len(rampe): el.new(.5)
    for e,(p,f) in zip(el,rampe): e.position=p; e.color=lin(f)
    cr.color_ramp.interpolation='B_SPLINE'
    L.new(se.outputs[0],cr.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.45; mr.inputs[2].default_value=1.05; mr.inputs[3].default_value=1; mr.inputs[4].default_value=.22; L.new(se.outputs[1],mr.inputs[0]); mu=N.new('ShaderNodeVectorMath'); mu.operation='SCALE'; L.new(cr.outputs[0],mu.inputs[0]); L.new(mr.outputs[0],mu.inputs[3]); L.new(mu.outputs[0],b.inputs[0]); b.inputs[1].default_value=st
    # Licht aus der Umgebung ist einfarbig, nur die Kamera sieht den Verlauf
    lp=N.new('ShaderNodeLightPath'); b2=N.new('ShaderNodeBackground'); b2.inputs[0].default_value=lin('#4a5f9a'); b2.inputs[1].default_value=.95; mx=N.new('ShaderNodeMixShader'); L.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); L.new(b2.outputs[0],mx.inputs[1]); L.new(b.outputs[0],mx.inputs[2]); out=N.get('World Output') or N.new('ShaderNodeOutputWorld'); L.new(mx.outputs[0],out.inputs[0])
if art in 'bl':   # b: Panorama mit Viadukt · l: Landschaft für das Abteilfenster
    s=start(96 if sc>70 else 32,sc,exposure=.35)
    ram=[(0,'#27407a'),(.35,'#46558f'),(.6,'#9a7194'),(.8,'#ee9a78'),(1,'#ffc98a')]
    himmel([(0,'#0d1a42'),(.35,'#27366e'),(.6,'#6d5a8c'),(.8,'#f08d70'),(1,'#ffcd8c')],1.5)
    gl=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    def hoehe(X,Y):
        nord=1-gl(-22,30,X); b=berge(X/26+3.1,Y/26+1.7)-.62; h=np.maximum(b,0)**1.15*(14*nord+2.6)*gl(6,34,Y); sanft=(fbm(X/17,Y/17,5)+.35)*3.4*gl(6,22,Y)*(1-nord*.6); return h+sanft-2.6*(1-gl(4,16,Y))-.3
    k=1 if fein else .6
    m=fels('#3c3f52','#eef2ff',2.6,5.5,'#26382f'); dunst(m,ram,48,122,.62,.93); gitter(-75,75,3,92,int(1500*k),int(1000*k),hoehe,m)
    wa=mat('#0f1c33',.09,0,coat=1,bump=(3,.12)); dunst(wa,ram,45,120,.6,.8); quader(300,60,.1,wa,(0,-6,-2.75))
    n1=fels('#1c2630','#8fa0c0',20,30,'#16241f'); 
    def vorn(X,Y): return (fbm(X/9+3,Y/9,5)*1.6-.4)*1.0+3.6*gl(-14,-34,X)*gl(2,-8,Y)*0+(-2.6+4.6*gl(-16,-40,X)+3.4*gl(24,44,X)-gl(-8,-1,Y)*.9)
    gitter(-60,60,-13,1.5,900,220,vorn,n1)
    wald=mat('#14231f',.95); dunst(wald,ram,46,120,.6,.9); F=[fichte(wald) for _ in range(4)]
    def setze(x0,x1,y0,y1,n,fn,mn,mx):
        X=rng.uniform(x0,x1,n); Y=rng.uniform(y0,y1,n); Z=fn(X,Y)
        for x,y,z in zip(X,Y,Z):
            if mn<z<mx: kopie(F[int(R()*4)],(x,y,z-.1),1.2+R()*1.3)
    setze(-46,16,9,40,2600 if fein else 1500,hoehe,-1.6,4.2); setze(-44,-15,-11,0,260,vorn,-1.9,9); setze(20,46,10,34,240,hoehe,-1.6,4)
    # Zypressen im Süden
    zy=mat('#1b2520',.95)
    for i in range(46):
        x=22+R()*24; y=-10+R()*9; z=float(vorn(np.array([x]),np.array([y]))[0]); 
        if z>-2.4: o=dreh([(0,.0),(0,.05),(.15,.13),(.5,.15),(.85,.07),(1,0)],zy,10,60); o.rotation_euler=(0,-PI/2,0); o.location=(x,y,z-.05); q=1.4+R()*1.5; o.scale=(q,q*.8,q*.8)
    if art=='b':
        st=mat('#8d8790',.85,bump=(5,.4)); w=4.2; pw=.42; top=1.55; gz=3.0
        for i in range(-15,18):
            x=i*w; pts=[(0,-5),(pw,-5),(pw,.0)]+[(w/2-(w/2-pw)*math.cos(t),(w/2-pw)*.55*math.sin(t)) for t in [PI*j/18 for j in range(1,18)]]+[(w-pw,.0),(w-pw,-5),(w,-5),(w,top),(0,top)]
            N_=len(pts); v=[(x+a,y,gz-top+b) for y in(5.4,6.8) for a,b in pts]; f=[tuple(range(N_)),tuple(reversed(range(N_,2*N_)))]+[(j,j+N_,(j+1)%N_+N_,(j+1)%N_) for j in range(N_)]; obj('v',v,f,st)
        quader(160,1.7,.16,st,(0,6.1,gz+.04),.02)
        for y in(5.42,6.78): quader(160,.09,.28,st,(0,y,gz+.2),.02)
        M=material_zug(7); x=11.5
        for i in range(7): g=wagen(*M,lok=i==0); g.location=(x,6.1,gz+.13); x-=5.36
        sp=flaeche((14.6,6.1,gz+.6),(24,6.1,gz),.3,160,'#ffdca0')
    sonne((1,.55,.13),3.6,'#ff9a5e',1.2); sonne((-.8,-.6,.55),1.5,'#9db8ff',2)
    if art=='b': kamera((0,-38,7.2),(0,6,6.0),40,(0,.06)); s.cycles.sample_clamp_indirect=3
    else: kamera((14,-22,7.0),(20,20,5.0),38)
    los('zug-b' if art=='b' else 'fenster')
if art=='c':   # Winterwald von oben, ein Lichtband
    s=start(128 if sc>70 else 40,sc,exposure=.6); welt('#31508f',.55); sonne((-.7,.5,.75),.75,'#a9c3ff',1.5)
    kurve=lambda t:(t*1.0, 7.5*math.sin(t/11.5+.5)+t*.12)
    def hoehe(X,Y):
        d=np.abs(Y-(7.5*np.sin(X/11.5+.5)+X*.12)); a=np.clip((d-1.1)/6,0,1); return (fbm(X/14,Y/14,6)*2.6+.5)*a*a*(3-2*a)+fbm(X*.6,Y*.6,3)*.05*np.clip(d-1,0,1)
    gitter(-60,60,-45,60,1200 if fein else 700,1000 if fein else 600,hoehe,mat('#e8eefb',.75,sss=.0,bump=(6,.35)))
    wald=mat('#17302b',.9); sn=mat('#cfdcf2',.8); F=[fichte(wald,sn) for _ in range(6)]
    N_=15000; X=rng.uniform(-52,52,N_); Y=rng.uniform(-38,55,N_); Z=hoehe(X,Y); D=np.abs(Y-(7.5*np.sin(X/11.5+.5)+X*.12)); dichte=fbm(X/9+4,Y/9,3)
    for x,y,z,d,q in zip(X,Y,Z,D,dichte):
        if d>2.0+R()*1.2 and q>-.22+.0*R(): kopie(F[int(R()*6)],(x,y,z-.05),1.5+R()*1.7)
    # Gleis
    t=np.linspace(-58,58,700); P=[Vector((*kurve(q),.0)) for q in t]
    for off,b,m,h in [(0,1.5,mat('#6f7487',.95,bump=(25,.6)),.06),(-.36,.05,mat('#c9ced8',.25,1),.12),(.36,.05,mat('#c9ced8',.25,1),.12)]:
        v=[];f=[]
        for i,p in enumerate(P):
            a=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); n=Vector((-a.y,a.x,0)); v+=[tuple(p+n*(off+b/2)+Vector((0,0,h))),tuple(p+n*(off-b/2)+Vector((0,0,h)))]
        for i in range(len(P)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
        obj('gl',v,f,m)
    M=material_zug(10); bog=[0]
    for a,b in zip(P,P[1:]): bog.append(bog[-1]+(b-a).length)
    def bei(sw): i=min(max(int(np.searchsorted(bog,sw)),1),len(P)-1); u=(sw-bog[i-1])/(bog[i]-bog[i-1]); return P[i-1].lerp(P[i],u)
    kopf=float(np.interp(17,t,bog))
    for i in range(9):
        m_=kopf-i*5.36; a,b=bei(m_-1.9),bei(m_+1.9); g=wagen(*M,lok=i==0); g.location=(a+b)/2+Vector((0,0,.1)); r=(b-a).normalized(); g.rotation_euler=(0,0,math.atan2(r.y,r.x)); n=Vector((-r.y,r.x,0))
        for q in(-1,1): flaeche(g.location+n*q*.56+Vector((0,0,.8)),g.location+n*q*3.2,4.4,34,'#ffae55',.25)
    a,b=bei(kopf+2.7),bei(kopf+9); l=bpy.data.lights.new('sp','SPOT'); l.energy=2200; l.color=lin('#ffd9a0')[:3]; l.spot_size=.7; l.spot_blend=.7; l.shadow_soft_size=.1; o=bpy.data.objects.new('sp',l); bpy.context.collection.objects.link(o); o.location=a+Vector((0,0,.9)); o.rotation_euler=(b-o.location).to_track_quat('-Z','Y').to_euler()
    kamera((6,-34,46),(-3,1.5,0),44,(0,0),blende=.6,fokus=(6,3,0)); los('zug-c')
if art=='a':   # Abteil mit Blick
    s=start(160 if sc>70 else 48,sc,exposure=.35); welt('#8fa3d8',.12)
    wand=mat('#2c5a53',.6,coat=0,bump=(120,.04)); eiche=mat('#8a5e3a',.42); messing=mat('#c79a55',.22,1); leinen=mat('#f1ece2',.9,bump=(220,.12)); decke=mat('#e9e1d2',.95,bump=(240,.2)); wolle=mat('#b5482c',.95,bump=(260,.12))
    t=eiche.node_tree; w=t.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=3; w.inputs['Detail'].default_value=9; mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.6,9,9); co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],w.inputs[0]); r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin('#5a3820'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].color=lin('#b07c4c'); r.color_ramp.elements[1].position=.66; t.links.new(w.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
    fx,fz,fw,fh,fr=1.12,1.45,2.05,1.1,.3
    def rr(w,h,r,n=14): return [(sx*(w/2-r)+r*math.cos(a0+PI/2*i/n), sz*(h/2-r)+r*math.sin(a0+PI/2*i/n)) for sx,sz,a0 in((1,1,0),(-1,1,PI/2),(-1,-1,PI),(1,-1,1.5*PI)) for i in range(n+1)]
    # Wand mit Fensterloch
    bm=bmesh.new(); aus=[bm.verts.new((x,0,z)) for x,z in((6,4),(-6,4),(-6,-1),(6,-1))]; inn=[bm.verts.new((fx+a,0,fz+b)) for a,b in rr(fw,fh,fr)]; k=[bm.edges.new((p[i],p[(i+1)%len(p)])) for p in(aus,inn) for i in range(len(p))]; bmesh.ops.triangle_fill(bm,use_beauty=True,edges=k); me=bpy.data.meshes.new('w'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('w',me); bpy.context.collection.objects.link(o); fertig(o,wand)
    def ring(w0,h0,r0,prof,m):
        v=[];f=[];K=len(prof); n=0
        A=[rr(w0+2*d,h0+2*d,r0+d) for d,_ in prof]; n=len(A[0])
        for j,(d,y) in enumerate(prof): v+=[(fx+a,y,fz+b) for a,b in A[j]]
        for j in range(K-1):
            for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
        obj('r',v,f,m,40)
    ring(fw,fh,fr,[(-.005,.2),(-.005,-.0),(.0,-.03),(.02,-.04),(.05,-.04),(.065,-.03),(.07,0)],messing); ring(fw,fh,fr,[(0,.2),(0,0)],mat('#20201f',.5))
    im=bpy.data.images.load(os.path.abspath('out/fenster.png')); b=mat('#000000'); t=b.node_tree; ti=t.nodes.new('ShaderNodeTexImage'); ti.image=im; em=t.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value=1.7; t.links.new(ti.outputs[0],em.inputs[0]); t.links.new(em.outputs[0],t.nodes['Material Output'].inputs[0])
    me=bpy.data.meshes.new('b'); W,H=5.0,3.125; me.from_pydata([(fx-W/2,1.3,fz-H/2),(fx+W/2,1.3,fz-H/2),(fx+W/2,1.3,fz+H/2),(fx-W/2,1.3,fz+H/2)],[],[(0,1,2,3)]); u=me.uv_layers.new(); [setattr(u.data[i],'uv',q) for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)])]; o=bpy.data.objects.new('b',me); bpy.context.collection.objects.link(o); fertig(o,b)
    gl_=quader(fw+.1,.01,fh+.1,mat('#ffffff',.0,trans=1,ior=1.1),(fx,.12,fz)); 
    # Paneele, Leiste, Ablage
    for x in(-3.1,-1.2,2.75): quader(.012,.012,3.4,mat('#142a28',.5),(x,-.002,1.9))
    quader(12,.05,.05,eiche,(0,-.02,2.3),.012); quader(12,.17,.045,eiche,(0,-.085,.7),.014)
    matr=quader(6.6,1.15,.3,leinen,(.2,-.72,.27),.07,seg=5); quader(12,1.35,.3,eiche,(0,-.72,-.05),.02)
    # Decke folgt einem Profil: oben über die Matratze, vorne herunter
    def tuch(x0,x1,nx,ny,m,auf=0,laenge=1.0,seed=0,y0=-.06):
        U,V=np.meshgrid(np.linspace(0,1,nx),np.linspace(0,1,ny)); X=x0+(x1-x0)*U; s_=V*1.62*laenge; yk=-1.22; rad=.13; top=.42
        a=(y0-yk); bo=rad*PI/2; Y=np.where(s_<a,y0-s_,np.where(s_<a+bo,yk-rad*np.sin((s_-a)/rad),yk-rad)); Zz=np.where(s_<a,top,np.where(s_<a+bo,top-rad+rad*np.cos((s_-a)/rad),top-rad-(s_-a-bo)))
        ny_=np.where(s_<a,0,np.where(s_<a+bo,-np.sin((s_-a)/rad),-1)); nz_=np.where(s_<a,1,np.where(s_<a+bo,np.cos((s_-a)/rad),0))
        wx=X+.25*fbm(X*.9+seed,s_*.9,3); ws=s_+.16*fbm(X*1.2+4,s_*1.2+seed,3)
        falt=(1-np.abs(grad(wx*1.5+ws*.8+seed,ws*2.3-wx*.5))*1.5).clip(0,1)**2.2*.04+(1-np.abs(grad(wx*3.1-ws*1.4+7,ws*4.1+wx*1.2+seed))*1.5).clip(0,1)**2.5*.022+fbm(X*1.1+seed,s_*1.4,3)*.035
        rand=np.minimum(np.minimum(U*(x1-x0),(1-U)*(x1-x0))/.13,1).clip(0,1)**.5*np.minimum((1-V)*1.62*laenge/.1,1).clip(0,1)**.5
        d=(.085+auf+falt)*rand+.005; P_=np.stack([X,Y+ny_*d,Zz+nz_*d],-1).reshape(-1,3)
        f=[(j_*nx+i_,j_*nx+i_+1,(j_+1)*nx+i_+1,(j_+1)*nx+i_) for j_ in range(ny-1) for i_ in range(nx-1)]; return obj('tu',P_.tolist(),f,m,180)
    q=2 if fein else 1
    tuch(-3.2,1.72,430*q,170*q,decke,0,1.0,2.0); tuch(1.38,1.9,60*q,170*q,leinen,.035,.985,5.0)
    def kissen(loc,rot,b,t,h,seed,m):
        nx,ny=150*q,110*q; U,V=np.meshgrid(np.linspace(-1,1,nx),np.linspace(-1,1,ny)); vv=[];ff=[]
        for s_ in(1,-1):
            e=((1-np.abs(U)**3.2)*(1-np.abs(V)**3.2)).clip(0,1)**.48; z=s_*h*e*(1+.0*U)+(.03*fbm(U*1.8+seed,V*1.8,4)+.016*(1-np.abs(grad(U*3+seed,V*3))*1.5).clip(0,1)**2)*e
            zieh=1-.07*(1-np.abs(V)**2)*np.abs(U)**6; zieh2=1-.07*(1-np.abs(U)**2)*np.abs(V)**6
            o_=len(vv); vv+=np.stack([U*b/2*zieh,V*t/2*zieh2,z],-1).reshape(-1,3).tolist()
            for j_ in range(ny-1):
                for i_ in range(nx-1): k=(o_+j_*nx+i_,o_+j_*nx+i_+1,o_+(j_+1)*nx+i_+1,o_+(j_+1)*nx+i_); ff.append(k if s_>0 else k[::-1])
        o=obj('ki',vv,ff,m,180); o.location=loc; o.rotation_euler=rot
    kissen((2.62,-.52,.66),(.12,-.62,.1),.62,.92,.13,1,leinen); kissen((2.28,-.66,.60),(.05,-.38,-.12),.6,.86,.125,8,leinen); kissen((2.0,-.86,.60),(.35,-.5,.35),.4,.4,.085,4,wolle)
    # Leselampe
    dreh([(0,0),(0,.055),(.015,.06),(.02,0)],messing,48,30).location=(0,0,0); ro=bpy.context.collection.objects[-1]; ro.rotation_euler=(0,0,-PI/2); ro.location=(2.5,0,1.72)
    quader(.016,.2,.016,messing,(2.5,-.1,1.72),.005); sch=dreh([(0,.035),(.03,.05),(.14,.085),(.14,.08),(.03,.045),(0,.03)],messing,64,30); sch.rotation_euler=(0,PI/2+.25,0); sch.location=(2.51,-.2,1.75)
    l=bpy.data.lights.new('l','SPOT'); l.energy=22; l.color=lin('#ffb469')[:3]; l.spot_size=2.0; l.spot_blend=1; l.shadow_soft_size=.05; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=(2.47,-.2,1.64); o.rotation_euler=(.12,-.2,0)
    # Glas und Buch auf der Ablage
    g=dreh([(0,0),(0,.034),(.11,.04),(.11,.037),(.012,.031),(.012,0)],mat('#ffffff',.0,trans=1),64,40); g.rotation_euler=(0,-PI/2,0); g.location=(-.42,-.09,.724); wa=dreh([(.013,0),(.013,.0305),(.07,.0345),(.07,0)],mat('#ffffff',.0,trans=1,ior=1.33),64,40); wa.rotation_euler=(0,-PI/2,0); wa.location=(-.42,-.09,.724)
    quader(.24,.15,.03,wolle,(-.8,-.09,.74),.004,rot=(0,0,.12)); quader(.232,.145,.022,leinen,(-.797,-.093,.741),0,rot=(0,0,.12))
    flaeche((fx,.6,fz),(fx-.4,-1.2,.4),1.7,60,'#ffb98a',.9); flaeche((-3,-4,3.2),(0,-.3,1),2.5,190,'#ffdcb8')
    kamera((.5,-5.6,1.66),(.5,0,1.12),40,(0,0),blende=2.2,fokus=(.6,-.3,1)); los('zug-a')
