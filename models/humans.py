"""Clover Cove family. Rebuild with blender -b -t 4 -P models/humans.py."""
import bpy, math, os
from math import pi, sin, cos, atan2, acos, sqrt, exp
from mathutils import Vector as V, Matrix, Euler
from functools import lru_cache

@lru_cache(None)
def rgb(c):
    return tuple(int(c[i:i+2],16)/255 for i in (0,2,4))+(1.,)
def mix(a,b,w):
    a,b=rgb(a),rgb(b)
    return tuple(x*(1-w)+y*w for x,y in zip(a,b))
def signed(x,e):
    return math.copysign(abs(x)**e,x)
def smooth(vals,n=3):
    result=[]
    for i in range(len(vals)-1):
        a,b,c,d=[vals[max(0,min(len(vals)-1,j))] for j in (i-1,i,i+1,i+2)]
        for j in range(n):
            t=j/n
            result.append([v + t*.5*((w-u)+t*((2*u-5*v+4*w-x)+t*(-u+3*v-3*w+x))) for u,v,w,x in zip(a,b,c,d)])
    return result+[vals[-1]]

class Part:
    def __init__(self,name,pos=(0,0,0)):
        self.name=name
        self.pos=V(pos)
        self.v=[]; self.f=[]; self.c=[]
    def rings(self,rows,c,loop=True):
        off=len(self.v); n=len(rows[0])
        for j,row in enumerate(rows):
            for k,v in enumerate(row):
                self.v.append(V(v))
                col=c(j,k) if callable(c) else c
                self.c.append(rgb(col) if isinstance(col,str) else col)
                if j and (k<n-1 or loop):
                    i=off+j*n+k
                    w=i+1 if k+1<n else i-n+1
                    self.f.append((i-n,w-n,w,i))
    def egg(self,xyz,r,c,n=16,m=10,rot=(0,0,0),e=1):
        mat=Euler(rot).to_matrix(); center=V(xyz)
        ring=[]
        for i in range(m+1):
            a=1.5703*(2*i/m-1)
            ring.append([center+mat@V((r[0]*cos(a)**e*signed(sin(b),e), -r[1]*cos(a)**e*signed(cos(b),e), r[2]*signed(sin(a),e))) for b in (k*2*pi/n for k in range(n))])
        self.rings(ring,c)
    def lathe(self,profile,c,n=24,center=(0,0,0),steps=1):
        if steps>1: profile=smooth(profile,steps)
        self.rings([[V(center)+V((w*sin(a),-d*cos(a),z)) for a in (i*2*pi/n for i in range(n))] for z,w,d in profile],c)
    def hose(self,path,c,n=8,steps=3,basis=(0,0,1),cap=True):
        p=smooth(path,steps) if steps>1 else path
        centers=[V(a[:3]) for a in p]
        rows=[]
        normal=V(basis)
        for i,center in enumerate(centers):
            tangent=(centers[min(i+1,len(p)-1)]-centers[max(i-1,0)]).normalized()
            side=tangent.cross(normal)
            if side.length<.01: side=tangent.orthogonal()
            side.normalize()
            normal=side.cross(tangent)
            r=p[i][3]
            d=p[i][4] if len(p[i])>4 else r
            rows.append([center+normal*(r*cos(b))+side*(d*sin(b)) for b in (k*2*pi/n for k in range(n))])
        if cap:
            rows=[ [centers[0]]*n ]+rows+[ [centers[-1]]*n ]
        self.rings(rows,c)
    def bake(self,root,mat):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata([p-self.pos for p in self.v],[],self.f)
        mesh.update()
        mesh.polygons.foreach_set("use_smooth",[True]*len(mesh.polygons))
        layer=mesh.color_attributes.new(name='Col',type='BYTE_COLOR',domain='POINT')
        layer.data.foreach_set('color_srgb',[v for p in self.c for v in p])
        mesh.color_attributes.active_color_index=0
        mesh.color_attributes.render_color_index=0
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(self.name,mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent=root
        obj.location=self.pos
        return obj

def build(name):
    sarah=name=='sarah'; rob=name=='rob'; mom=name=='mom'; tay=name=='taryn'
    skin='ffcea5' if rob else ('ffcca9' if sarah else 'ffd3b2')
    hair='623c2d' if sarah else ('744430' if tay else ('975e40' if mom else '533325'))
    shine='88513a' if sarah else ('a8694d' if tay else ('c88d65' if mom else '724630'))
    shade='452a23' if not mom else '78452e'
    jacket='38313b' if sarah else ('b093df' if tay else ('7ac6ac' if mom else '3c7277'))
    trim='534654' if sarah else ('8666b7' if tay else ('4d948a' if mom else '285256'))
    root=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(root)
    mat=bpy.data.materials.get('Cove vinyl')
    if not mat:
        mat=bpy.data.materials.new('Cove vinyl')
        mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Roughness'].default_value=.71
        vertex=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        vertex.layer_name='Col'
        mat.node_tree.links.new(vertex.outputs['Color'],shader.inputs['Base Color'])
    h=Part('head',(0,0,1.38)); body=Part('body')
    zc=1.417
    rx,ry,rz=.536,.47,.470
    def face(x,z,d=0):
        return -ry*max(0.001,(1-abs((z-zc)/rz)**2.32)-abs(x/rx)**2.32)**(1/2.32)-d
    def patch(x,z,w,t,col,depth=.005,height=.008,n=20,blend=None):
        rings=[]
        for scale in [1,.89,.57,.135,.0001]:
            row=[]
            for i in range(n):
                a=i*2*pi/n
                xx=x+scale*w*cos(a)
                zz=z+scale*t*sin(a)
                row.append((xx,face(xx,zz,depth+height*sqrt(1-scale*scale)),zz))
            rings.append(row)
        h.rings(rings,(lambda j,k:mix(blend,col,[0,.47,.86,1,1][j])) if blend else col)
    def feature(path,col,depth=.005,n=7,steps=3):
        points=smooth(path,steps)
        h.hose([(x,face(x,z,depth),z,r) for x,z,r in points],col,n,1,(0,1,0))
    h.egg((0,0,zc),(rx,ry,rz),skin,40,26,e=2/2.32)
    for s in (-1,1):
        h.egg((.5*s,-.05,1.312),(.088,.066,.108),skin,14,9)
        h.egg((.52*s,-.096,1.317),(.042,.018,.057),'f3a68b',12,7)
        if not rob: h.egg((.535*s,-.106,1.242),(.031,.027,.034),'ffe997',10,8)
        ex=.204*s; ez=1.375
        patch(s*.313,1.271,.097,.049,'f68b83',.0025,.003,18,skin)
        for i in (-1,1):
            feature([(s*(.31+.026*i-.005),1.263,.002),(s*(.31+.026*i+.005),1.282,.002)],'ffd1b0',.009,5,1)
        patch(ex,ez,.061,.084,'2e1d22',.005,.027)
        patch(ex-.002*s,ez-.05,.037,.021,'98542e',.025,.005,12)
        patch(ex,ez-.034,.035,.023,'2e1d22',.03,.004,12)
        patch(ex-.018,ez+.03,.018,.020,'fff9f1',.035,.005,12)
        patch(ex+.021,ez-.036,.008,.008,'ffedcf',.036,.003,8)
        if not rob:
            feature([(s*.161,1.429,.003),(s*.206,1.451,.013),(s*.256,1.416,.012),(s*.305,1.442,.0007)],'391f25',.015)
        if mom:
            feature([(s*.13,1.514,.005),(s*.199,1.545,.014),(s*.26,1.523,.003)],shade)
        else:
            feature([(s*.132,1.522,.008),(s*.204,1.54,.018 if rob else .013),(s*.265,1.519,.003)],hair)
    h.egg((0,-.466,1.291),(.034,.029,.025),'f5a77d',14,8)
    if sarah:
        h.hose([(.02,-.484,1.293,.004),(.017,-.497,1.276,.005),(.031,-.493,1.272,.005),(.037,-.474,1.286,.004)],'fff3b2',6,3)
    feature([(-.069,1.239,.007),(-.041,1.218,.009),(0,1.211,.01),(.041,1.219,.009),(.069,1.241,.007)],'773c31',.009)
    if rob:
        for s in (-1,1):
            # frames with rounded, slightly squared corners and arched bridge
            rim=[]
            for i in range(33):
                a=i*pi/16
                rim.append((.212*s+.172*signed(cos(a),.72),-.515+.03*(s*cos(a)),1.38+.13*signed(sin(a),.72),.019))
            h.hose(rim,'392e31',8,1,(0,1,0))
            h.hose([(.38*s,-.48,1.403,.018),(.47*s,-.365,1.41,.016),(.544*s,-.075,1.41,.016)],'423638')
            feature([(.009*s,1.262,.009),(.044*s,1.266,.015),(.078*s,1.254,.009),(.108*s,1.224,.001)],'784633')
            for i in range(9):
                x=s*(.013+.029*i); z=1.077+ .076*(x/.27)**2
                feature([(x,z,.003),(x*1.058,z+.021-.001*i,.005)],'935e45',.004,5,1)
            feature([(.014*s,1.111,.014),(.049*s,1.105,.018),(.105*s,1.12,.002)],'805039')
        h.hose([(-.04,-.517,1.408,.017),(0,-.53,1.425,.015),(.04,-.517,1.408,.017)],'392e31')
    # Sculpted crown: short at hairline, full over ears and nape.
    def cap(a,t,extra=0):
        return ((.582+extra)*sin(a)*sin(t),.005-(.55+extra)*cos(a)*sin(t),1.414+(.526+extra)*cos(t))
    def hairline(a):
        a=abs(a)
        if rob:
            return 1.016+.83/(1+exp(-19*(a-1.006)))+.8/(1+exp(-6*(a-1.67)))
        return .823+.235*min(1,a)+.96/(1+exp(-12*(a-.955)))+.34/(1+exp(-7*(a-1.64)))
    slices=[(i/32-1)*pi for i in range(64)]
    rows=[]
    for u in range(15):
        rows.append([cap(a,hairline(a)*(1-u/14)+.0001,-.008 if u==0 else 0) for a in slices])
    h.rings(rows,hair)
    if not rob:
        end=.316 if mom else .607 if sarah else .697
        # One continuous cascade of hair, curled in at the ends.
        profile=[(end,.033,.033,.271),(end+.075,.42,.127,.271),(end+.167,.536,.174,.252),(1.036,.545,.229,.196),(1.345,.56,.314,.137),(1.532,.488,.331,.084),(1.711,.34,.227,.067),(1.794,.088,.064,.05)]
        h.rings([[(w*sin(a),y-d*cos(a),z+.034*(cos(5*a)-1)*max(0,1.1-z)) for a in (2*pi*k/40 for k in range(40))] for z,w,d,y in smooth(profile,3)],hair)
        for s in (-1,1):
            zz=end+.044
            # Curving locks individually shaped to hug cheek and shoulder.
            bang=[(.011,-.31,1.801,.044,.056),(.127,-.372,1.771,.079,.083),(.279,-.355,1.71,.098,.079),(.423,-.294,1.623,.106,.102),(.498,-.235,1.481,.093,.109),(.512,-.204,1.277,.098,.11),(.515,-.158,1.107,.092,.099),(.52,-.101,.929,.088,.097),(.549,-.04,zz+.107,.067,.073),(.515,-.024,zz,.007,.009)]
            h.hose([(s*x,y,z,w,d) for x,y,z,w,d in bang],hair,14,3,(0,-1,0))
            h.hose([(s*x,y,z,w) for x,y,z,w in [(.072,-.412,1.818,.001),(.187,-.442,1.78,.01),(.291,-.442,1.726,.012),(.393,-.407,1.663,.001)]],shine,6,3)
            h.hose([(s*x,y,z,w) for x,y,z,w in [(.47,-.344,1.495,.002),(.485,-.315,1.349,.009),(.491,-.285,1.209,.009),(.501,-.244,1.073,.001)]],shine,6,3)
            h.hose([(s*x,y,z,w) for x,y,z,w in [(.51,.042,1.399,.079),(.504,.043,1.113,.086),(.511,.093,.85,.092),(.516,.154,zz+.058,.075),(.412,.136,zz-.02,.002)]],hair,10,3)
        if sarah:
            h.hose([(.571*sin(a),-.158,1.415+.52*cos(a),.032,.063) for a in ((i/24-.5)*pi for i in range(25))],'d52c45',12,1,(1,0,0))
            # Bow
            for s in (-1,1):
                h.egg((.296+s*.094,-.252,1.886-s*.036),(.116,.062,.083),'ee3d54',18,12,(.12,.38-.11*s,0),.75)
                h.egg((.296+s*.085,-.313,1.883-s*.037),(.049,.009,.018),'bc263e',12,7,(0,.394,0))
            h.egg((.293,-.308,1.881),(.06,.044,.06),'ff6670',14,9,(0,.36,0),.77)
        if tay or mom:
            for i in [0,1]:
                h.hose([(.321+.026*i,-.433+.014*i,1.739+.028*i,.013),(.441+.016*i,-.405+.021*i,1.635+.028*i,.013)],'ffe4a0' if mom else 'f8bdff',8,1)
    else:
        for i in range(5):
            t=(i-2)/2
            h.egg((t*.299,-.346+.048*t*t,1.743+.045*t-.083*t*t),(.12,.092,.18-.033*t*t),hair,16,9,(.31,.6,0))
        for s in [-1,1]:
            h.egg((s*.456,-.168,1.509),(.092,.119,.19),hair,12,8,(.15,-s*.236,0))
        h.hose([(-.094,.034,1.818,.124),(-.036,-.026,1.91,.071),(.078,-.104,1.987,.001)],hair,12)
    # Tilt toward the game camera.
    tilt=Matrix.Rotation(-.105,3,'X')
    h.v=[tilt@(v-h.pos)+h.pos for v in h.v]
    h.bake(root,mat)
    # Clothing
    body.egg((0,0,.918),(.146,.141,.157),skin)
    if sarah:
        profile=[(.342,.012,.014),(.343,.31,.25),(.351,.376,.303),(.378,.39,.316),(.424,.378,.306),(.645,.283,.237),(.762,.262,.219),(.878,.22,.179),(.922,.17,.157),(.929,.107,.093)]
        # Gingham plaid woven into the mesh as vertex colour strips.
        colors=('eeb840','916035','ffdb72','754139')
        def check(a):
            m=abs((a+.5)%1-.5)
            return 1 if m<.157 else 2 if m<.245 and m>.237 else 0
        def px(x,y):
            x,y=check(x),check(y)
            if x==2 or y==2: return 'ffe6a2' if x+y<3 else 'c48c46'
            return colors[x+y] if x+y<2 else colors[3]
        def dress(z):
            for (a,b,c),(d,e,f) in zip(profile,profile[1:]):
                if z<=d:
                    t=(z-a)/(d-a)
                    return (b+(e-b)*t,c+(f-c)*t)
            return profile[-1][1:]
        pat=[-.253,-.242,-.167,-.146,.146,.167,.242,.253]
        us=[(i+k)/15*2*pi for i in range(15) for k in pat]
        zs=sorted(set([z for z,w,d in profile]+[.349+.126*(j+k) for j in range(5) for k in pat if .343<.349+.126*(j+k)<.93]))
        body.rings([[(dress(z)[0]*sin(a),-dress(z)[1]*cos(a),z) for a in us] for z in zs],lambda j,k:px(us[k]*15/2/pi,(zs[j]-.349)/.126))
        body.lathe([(.34,.345,.282),(.348,.379,.306),(.365,.389,.316),(.37,.389,.315)],'fff0cf',36)
        jacket_profile=[(.511,.311,.252,.58),(.519,.36,.284,.55),(.559,.351,.285,.554),(.732,.296,.259,.54),(.845,.276,.205,.546),(.914,.233,.18,.467),(.948,.139,.133,.28)]
        body.rings([[(w*sin(a),-d*cos(a),z) for a in (t+(2*pi-2*t)*i/28 for i in range(29))] for z,w,d,t in jacket_profile],jacket,False)
        for s in (-1,1):
            body.hose([(s*w*sin(t),-d*cos(t),z,.014) for z,w,d,t in jacket_profile],trim,8,2,(1,0,0))
            body.egg((.073*s,-.198,.872),(.075,.035,.059),'fff4d6',14,8,(0,.37*s,0))
            if s==1:
                for z in [.592,.724,.855]: body.egg((.176,-.244+(z-.592)*.27,z),(.018,.018,.018),'f5ba6a',10,6)
    else:
        body.egg((0,0,.448),(.267,.213,.139),'3c4d67' if rob else ('8f614b' if mom else '45385e'))
        body.lathe([(.413,.186,.151),(.425,.291,.234),(.464,.32,.247),(.561,.328,.265),(.75,.302,.251),(.857,.262,.218),(.92,.182,.161),(.947,.087,.081)],jacket,28,steps=2)
        body.lathe([(.422,.277,.209),(.43,.317,.244),(.464,.325,.251),(.477,.317,.243)],trim,28)
        if tay:
            body.egg((0,.12,.825),(.359,.235,.171),trim,22,12)
            body.egg((0,-.235,.584),(.172,.052,.101),'bc9ee8',14,9,e=.76)
            for s in (-1,1):
                body.hose([(.083*s,-.196,.907,.025),(.09*s,-.268,.786,.012),(.12*s,-.27,.69,.015)],'fff1d4')
        if mom:
            body.hose([(.164*sin(a),-.261+.067*sin(a)**2,.761+.131*(1-cos(a)),.009) for a in ((i/12-1)*1.6 for i in range(25))],'ffe497',7,1)
            body.egg((0,-.27,.754),(.042,.024,.044),'fff5d0',12,8)
        if rob:
            body.egg((.143,-.234,.739),(.068,.026,.074),'669b8c',14,8,e=.6)
    body.bake(root,mat)
    for s,key in [(-1,'R'),(1,'L')]:
        x=.138*s
        leg=Part('leg'+key,(x,0,.474))
        if sarah:
            leg.egg((x,0,.308),(.097,.098,.209),skin,16,10)
            leg.lathe([(.102,.08,.082),(.178,.104,.109),(.25,.097,.099),(.26,.107,.108),(.28,.104,.105),(.287,.086,.089)],'fff0d1',16,(x,0,0))
        else:
            leg.lathe([(.117,.094,.089),(.14,.114,.118),(.185,.121,.127),(.341,.129,.134),(.475,.135,.136),(.542,.104,.11),(.561,.031,.029)],'405977' if rob else ('b3835b' if mom else '51496a'),18,(x,0,0))
        shoe='852f32' if sarah else ('d4994a' if rob else ('925944' if mom else 'ede9fc'))
        leg.egg((x,-.039,.056),(.13,.174,.055),'733c30' if sarah or mom else 'fff6dd',18,10,e=.63)
        leg.egg((x,-.036,.106),(.129,.168,.085),shoe,20,10,e=.79)
        leg.egg((x,-.1,.164),(.102,.035,.033),'b24947' if sarah else 'fff3da',16,8)
        leg.bake(root,mat)
        arm=Part('arm'+key,(.252*s,0,.799))
        if rob:
            arm.hose([(.315*s,-.015,.706,.069),(.36*s,-.034,.62,.091),(.407*s,-.056,.536,.084)],skin,14,3,(0,1,0))
            arm.hose([(.196*s,.01,.844,.063),(.266*s,0,.788,.134),(.35*s,-.022,.673,.126),(.362*s,-.031,.637,.115)],jacket,16,3,(0,1,0))
        else:
            arm.hose([(.197*s,.006,.835,.088),(.288*s,0,.774,.124),(.363*s,-.033,.648,.115),(.4*s,-.054,.56,.099),(.408*s,-.063,.521,.084)],jacket,16,3,(0,1,0))
            arm.hose([(.391*s,-.056,.579,.103),(.407*s,-.062,.539,.105),(.406*s,-.063,.529,.092)],trim,16,1,(0,1,0))
        arm.egg((.422*s,-.069,.486),(.089,.089,.102),skin,14,9)
        arm.egg((.398*s,-.138,.502),(.043,.044,.058),skin,10,7)
        arm.bake(root,mat)
    return root

if __name__=='__main__':
    folder=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','dist'))
    for name in ['sarah','taryn','rob','mom']:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        root=build(name)
        print(name, sum(sum(len(poly.vertices)-2 for poly in obj.data.polygons) for obj in root.children))
        bpy.ops.export_scene.gltf(filepath=os.path.join(folder,name+'.glb'),export_format='GLB',export_yup=True,export_cameras=False,export_lights=False,export_materials='EXPORT')
