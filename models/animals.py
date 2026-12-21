"""Clover Cove • animal neighbors. Run with Blender 4.3 -b -P animals.py
Append '-- check' to also render three-quarter and frontal lineups to /tmp.
Each colorized limb is a single mesh with an articulated pivot.
"""
import bpy, math, os, sys
from math import sin,cos,pi,sqrt,atan2
from mathutils import Vector, Matrix, Euler
from pathlib import Path
from functools import lru_cache
from collections import defaultdict
OUT = Path(__file__).resolve().parent.parent/'dist'
OUT.mkdir(exist_ok=True)
U=Vector((0,0,1))
V=Vector
Y=Vector((0,-1,0))
def rot(d): return d*pi/180
def pw(x,n):return math.copysign(abs(x)**n,x)
@lru_cache(None)
def color(hex):
    def cv(n):
        s=int(n,16)/255
        return s/12.92 if s<=.04045 else ((s+.055)/1.055)**2.4
    return tuple(cv(hex[i:i+2]) for i in (0,2,4))
def tint(c,a):
    return tuple(min(1,v*a) for v in (color(c) if isinstance(c,str) else c))
def mix(a,b,x):return tuple((1-x)*s+x*e for s,e in zip(color(a),color(b)))
def limit(a):return min(1,max(0,a))
class Batch:
    def __init__(self,pivot):
        self.pivot=V(pivot)
        self.v=[];self.f=[];self.c=[]
    def vert(self,p,c):
        self.v.append(V(p))
        self.c.append(color(c) if isinstance(c,str) else c)
        return len(self.v)-1
    def rings(self,rings,close=True):
        # Each ring winds counterclockwise looking down the spine.
        N=len(rings[0])
        for a,b in zip(rings,rings[1:]):
            for i in range(N):
                j=(i+1)%N
                self.f.append((a[i],a[j],b[j],b[i]))
        if close:
            self.f.extend([tuple(reversed(rings[0])),tuple(rings[-1])])
    def mesh(self,name,parent,material):
        data=bpy.data.meshes.new(name)
        data.from_pydata([p-self.pivot for p in self.v],[],self.f)
        vcol=data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        for i,v in enumerate(self.c):vcol.data[i].color=(*v,1)
        data.color_attributes.active_color=vcol
        for f in data.polygons: f.use_smooth=True
        data.materials.append(material);data.update()
        obj=bpy.data.objects.new(name,data);obj.parent=parent;obj.location=self.pivot
        bpy.context.collection.objects.link(obj)
        return obj
def pivot(key,p):
    global B
    B=parts[key]=Batch(p)
def ell(p,s,c,angle=(0,0,0),n=16,m=11,soft=1,taper=0,shape=None):
    # Custom superellipsoid profiles, rounded soles or flared silhouettes.
    R=Euler(tuple(rot(a) for a in angle)).to_matrix()
    rings=[]
    for j in range(m+1):
        u=(j/m-.5)*(pi-.025)
        r=cos(u)**soft;z=pw(sin(u),soft);ring=[]
        for i in range(n):
            a=i*2*pi/n
            x=r*pw(cos(a),soft)*(1-taper*z)
            y=r*pw(sin(a),soft)*(1-taper*z)
            local=V((x,y,z))
            if shape:local=V(shape(*local))
            pt=V(p)+R@V([t*d for t,d in zip(local,s)])
            tone=c(x,y,z) if callable(c) else c
            ring.append(B.vert(pt,tint(tone,.935+.065*z)))
        rings.append(ring)
    B.rings(rings)
def loft(rows,c,n=18,soft=1):
    rings=[]
    for x,y,z,w,d in rows:
        ring=[]
        for i in range(n):
            a=i*2*pi/n
            tone=c(x,y,z,a) if callable(c) else c
            ring.append(B.vert((x+w*pw(cos(a),soft),y+d*pw(sin(a),soft),z),tone))
        rings.append(ring)
    B.rings(rings)
def smooth(path,steps=3):
    P=list(map(V,path))
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for j in range(steps):
            t=j/steps
            yield .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
    yield P[-1]
def line(path,w,c,n=8,steps=3,cap=True):
    if type(w) in (float,int):w=[w]*len(path)
    pts=list(smooth([(*p,r) for p,r in zip(path,w)],steps))
    N=len(pts)
    normal=None
    rings=[]
    for j,p in enumerate(pts):
        t=(pts[min(j+1,N-1)].xyz-pts[max(0,j-1)].xyz).normalized()
        if normal is None: normal=t.orthogonal().normalized()
        normal=(normal-t*t.dot(normal)).normalized()
        d=t.cross(normal)
        for off,scale in (([(-.998,.065),(-.924,.383),(-.707,.707),(-.382,.924)] if j==0 and cap else []) + [(0,1)] + ([(.382,.924),(.707,.707),(.924,.383),(.998,.065)] if j==N-1 and cap else [])):
            ring=[]
            for i in range(n):
                a=i*2*pi/n
                pt=p.xyz+p.w*(off*t+scale*(cos(a)*normal+sin(a)*d))
                tone=c(j/(N-1)) if callable(c) else c
                ring.append(B.vert(pt,tone))
            rings.append(ring)
    B.rings(rings)
def face(z0,w,d,h,c,taper=.065,soft=.91,depth=0):
    ell((0,depth,z0),(w,d,h),c,n=40,m=26,soft=soft,taper=taper)
    def surface(x,z):
        t=(z-z0)/h
        k=2/soft
        return depth-d*(1-taper*t)*max(0,1-abs(t)**k-abs(x/w/(1-taper*t))**k)**(1/k)
    return surface
def marks(F,x,z,w,h,c):
    # Conformal flush cheek color
    for a in (-1,1):
        cx=x*a
        def lay(u,v,t):return B.vert((u,F(u,v)-.004-t*.003,v),c)
        ring=[lay(cx,z,1)]
        for k in (.42,.78,1):
            outer=[]
            for i in range(20):
                t=i*2*pi/20
                outer.append(lay(cx+w*k*cos(t),z+h*k*sin(t),1-k*k))
            for i in range(20):
                j=(i+1)%20
                if len(ring)==1: B.f.append((ring[0],outer[i],outer[j]))
                else:B.f.append((ring[i],outer[i],outer[j],ring[j]))
            ring=outer
def tilt(deg,center):
    R=Matrix.Rotation(rot(-deg),3,'X')
    B.v=[V(center)+R@(v-V(center)) for v in B.v]
def foot(a,z,c,x=.127):
    pivot('leg'+('L' if a>0 else 'R'),(x*a,0,z))
    ell((x*a,-.034,z*.55),(.099,.126,z*.55),c,n=18,soft=.83,taper=.07,
         shape=lambda u,v,t:(u,v+.25*t,max(-.97,t)))
def porter():
    black='282735';soot='343241';ear='292936';dark='181623';pink='D88781'
    s=.827
    pivot('head',(0,0,.55))
    F=face(s,.443,.371,.34,lambda x,y,z:mix('292735','434354',limit(.24+z*.64-y*.09)),taper=.1,soft=.92)
    for a in (-1,1):
        # Soft flared pinnae with rosy velvet insets and a dark raised rim.
        rows=[(.262,-.027,.922,.158,.127),(.27,-.013,1.01,.168,.118),(.290,.006,1.07,.147,.094),(.32,.021,1.14,.113,.076),(.351,.03,1.21,.08,.054),(.385,.025,1.27,.043,.037),(.4,.021,1.286,.021,.023),(.403,.021,1.291,.006,.008)]
        loft([(x*a,y,z,w,d) for x,y,z,w,d in rows],lambda x,y,z,t:mix(ear,'403D4D',limit((z-.94)*2.3)),n=22)
        rows=[(.296,-.097,.982,.055,.013),(.29,-.101,1.02,.103,.027),(.309,-.076,1.075,.095,.027),(.335,-.05,1.132,.071,.018),(.365,-.026,1.193,.039,.013),(.389,-.008,1.237,.015,.01),(.394,-.006,1.243,.004,.004)]
        loft([(x*a,y,z,w,d) for x,y,z,w,d in rows],lambda x,y,z,t:mix('855563','F8A79A',limit((z-1.01)*5.6)),n=18)
        # Dark almond border, citrus eyes, inky pupils and twin reflected catchlights.
        x=.181*a;z=.832;y=F(x,z)
        ang=(0,0,20*a)
        def eye(dx,dz,off,w,d,h,col,n=20,m=13):
            point=V((x,y,z))+Matrix.Rotation(rot(20*a),3,'Z')@V((dx,-off,dz))
            ell(point,(w,d,h),col,angle=ang,n=n,m=m)
        eye(0,0,-.016,.097,.045,.108,dark,24)
        eye(0,-.002,-.002,.085,.041,.095,lambda u,v,t:mix('FFF089','BE982B',limit(.4+.59*t)),24)
        eye(-.006*a,.003,.020,.063,.031,.075,'13101C',24)
        eye(-.024,.037,.046,.021,.01,.024,'FFFFFE',12,8)
        eye(.022,-.022,.046,.008,.006,.009,'FEEFDA',10,7)
        # Short whiskers, dark slate so they read against a pale backdrop.
        for i in range(2):
            xx=.334
            line([(a*xx,F(xx,.76-i*.039),.754-i*.039),(a*.406,-.218,.748-i*.049),(a*.482,-.207,.759-i*.073)],[.006,.008,.003],'54505B',steps=2)
        # Little upturned feline smile
        line([(0,F(0,.756)-.011,.756),(a*.028,F(.028,.731)-.009,.731),(a*.058,F(.058,.742)-.01,.742)],.009,'090712')
    marks(F,.278,.726,.049,.024,'DA807C')
    loft([(0,-.371,.753,.007,.006),(0,-.377,.77,.026,.014),(0,-.375,.783,.03,.014),(0,-.374,.789,.013,.008)],'C67572',n=14)
    tilt(14,(0,0,s))
    pivot('body',(0,0,.24))
    ell((0,.018,.356),(.241,.215,.281),lambda x,y,z:mix(black,soot,limit(.65-z*.5)),n=28,m=18,taper=.18)
    # The singular small white marking on Porter's chest.
    loft([(0,-.198,.279,.003,.005),(.003,-.20,.306,.03,.009),(0,-.194,.343,.057,.014),(0,-.183,.384,.063,.019),(0,-.175,.424,.037,.016)],'FFF0D6',n=16)
    for a in (-1,1):
        ell((a*.086,-.217,.467),(.079,.044,.063),'ED4F50',angle=(-10,a*-13,0),soft=.8,taper=-.06)
        line([(a*.023,-.259,.463),(a*.079,-.262,.457)], [.008,.003],'B83041',steps=2)
    ell((0,-.252,.466),(.05,.039,.05),'FF7860',soft=.85)
    ell((0,-.292,.47),(.022,.013,.022),'FFD15E',n=12,m=9)
    for a in (-1,1):
        foot(a,.19,black)
        pivot('arm'+('L' if a>0 else 'R'),(.204*a,-.012,.466))
        line([(.177*a,-.022,.453),(.221*a,-.046,.4),(.243*a,-.09,.315),(.242*a,-.108,.276)],[.069,.078,.069,.068],lambda t:mix(black,soot,t),n=15)
    pivot('tail',(.096,.16,.183))
    line([(.073,.15,.19),(.24,.179,.134),(.388,.212,.137),(.481,.239,.216),(.488,.239,.331),(.452,.22,.401),(.407,.191,.403)],[.049,.051,.053,.054,.056,.057,.055],lambda t:mix('211F2C','393748',t),n=14,steps=5)
def capy():
    fur='CB864C';cocoa='714230';brown='A05D35';black='3B211F';sage='50B08D'
    pivot('head',(0,0,.62))
    F=face(.89,.468,.414,.367,lambda x,y,z:mix('C48147','EEB876',limit(.53+z*.52-y*.12)),.11,.89)
    for a in (-1,1):
        ell((.319*a,.019,1.19),(.091,.068,.118),brown,(0,27*a,13*a),n=19,m=13)
        ell((.329*a,-.027,1.194),(.059,.031,.079),cocoa,(0,27*a,13*a),n=16,m=12)
        # Peaceful eyelids
        line([(a*x,F(x,z)-.008,z) for x,z in [(.218,.929),(.251,.914),(.286,.914),(.324,.931)]],[.013,.017,.017,.012],black,n=10)
    marks(F,.332,.851,.062,.029,'F28B65')
    # Bell-shaped snout, nostrils, smile.
    ell((0,-.374,.813),(.235,.146,.166),lambda x,y,z:mix('A3653C','87502D',limit(z)),n=28,m=17,soft=.79,taper=.07)
    for a in (-1,1):
        ell((a*.074,-.511,.865),(.024,.014,.037),black,(-6,a*24,0),n=14,m=10)
    line([(-.059,-.514,.791),(-.031,-.517,.78),(0,-.518,.779),(.031,-.517,.78),(.059,-.514,.791)],.01,black)
    # A satsuma balancing atop the head.
    ell((0,-.055,1.345),(.152,.147,.127),lambda x,y,z:mix('FF8008','FFC131',limit(.46+z*.58)),n=24,m=14,soft=.93)
    line([(0,-.052,1.456),(.006,-.049,1.5)],.015,'6B8232')
    line([(.012,-.056,1.48),(.066,-.073,1.522),(.122,-.069,1.523),(.161,-.068,1.504)],[.004,.032,.03,.003],'7AC044',n=10)
    line([(-.025,-.043,1.465),(-.111,-.054,1.477),(-.158,-.06,1.459)],[.01,.021,.003],'4A9A44',n=9)
    ell((-.073,-.17,1.397),(.025,.011,.014),'FFDD89',angle=(-25,-19,-19),n=10,m=6)
    tilt(11,(0,0,.89))
    pivot('body',(0,0,.21))
    ell((0,.017,.405),(.327,.284,.346),lambda x,y,z:mix('C27A44','EBA866',limit(.53-z*.41-y*.15)),n=30,m=17,taper=.106,soft=.93)
    # Folded sage neckerchief, tipped point and a little floral embroidery.
    loft([(0,-.271,.343,.01,.006),(0,-.263,.37,.051,.017),(0,-.24,.432,.145,.046),(0,-.142,.514,.273,.117),(0,0,.576,.303,.278),(0,0,.634,.287,.273)],sage,n=28)
    line([(-.26,-.092,.527),(-.284,.043,.54),(-.228,.176,.535),(-.114,.262,.535),(0,.283,.538),(.114,.262,.535),(.228,.176,.535),(.284,.043,.54),(.26,-.092,.527)],.04,sage,n=12)
    ell((.034,.318,.53),(.053,.047,.046),sage,n=13,m=9)
    line([(.039,.318,.514),(.091,.302,.477),(.132,.298,.441)],[.018,.042,.004],sage,n=11)
    line([(.034,.309,.51),(-.016,.312,.471),(-.032,.319,.398)],[.019,.041,.004],'3EA484',n=11)
    for i in range(5):
        a=i*2*pi/5
        ell((.026*sin(a),-.284,.441+.022*cos(a)),(.014,.012,.016),'FFF9CA',n=10,m=6)
    ell((0,-.294,.441),(.015,.011,.016),'FFBC40',n=10,m=6)
    for a in (-1,1):
        foot(a,.195,cocoa,.156)
        pivot('arm'+('L' if a>0 else 'R'),(a*.273,-.021,.506))
        line([(a*.265,-.01,.494),(a*.302,-.072,.429),(a*.315,-.117,.35),(a*.303,-.135,.301)],[.073,.086,.076,.069],lambda t:mix(fur,brown,t*t),n=16)
        ell((a*.296,-.147,.286),(.07,.072,.071),brown,n=16,m=12)
def bunny():
    fur='FFF3E2'; dark='512C2D'; pink='F69695'; lilac='B69AEB'
    pivot('head',(0,0,.57))
    F=face(.792,.38,.345,.316,lambda x,y,z:mix('F1D6C4','FFFDF1',limit(.66+.5*z-.12*y)),.108,.94)
    for a in (-1,1):
        # A pair of long asymmetrical velvety ears.
        path=[(.11,.995,.07),(.131,1.074,.087),(.156,1.183,.091),(.18,1.278,.088),(.194,1.34,.07),(.202,1.37,.048),(.208,1.382,.027),(.21,1.387,.006)]
        def ear(x,z):
            return a*(x+(.07 if a<0 else 0)*limit((z-1.14)*4.2)**2)
        loft([(ear(x,z),.025,z,w,w*.77) for x,z,w in path],fur,n=19)
        inset=[(.122,1.046,.015),(.132,1.083,.042),(.152,1.18,.055),(.18,1.265,.05),(.19,1.313,.04),(.195,1.33,.023),(.199,1.339,.006)]
        loft([(ear(x,z),-.031,z,w,w*.4) for x,z,w in inset],'FFA39E',n=16)
        x=.146*a;z=.793;y=F(x,z)
        ell((x,y,z),(.033,.021,.051),dark,(0,0,a*18),n=16,m=11)
        ell((x-.007,y-.018,z+.022),(.009,.006,.011),'FFF9ED',n=10,m=7)
        line([(0,F(0,.75)-.009,.75),(a*.018,F(.018,.733)-.008,.733),(a*.037,F(.037,.742)-.008,.742)],.007,dark)
    marks(F,.213,.73,.048,.028,'FF9D9D')
    ell((0,F(0,.762)-.01,.762),(.02,.014,.014),'C26969',n=13,m=8)
    # Flower barrette
    for i in range(5):
        t=i*2*pi/5
        ell((-.226+.048*sin(t),-.212,1.006+.048*cos(t)),(.036,.029,.037),'FFAD37',n=11,m=8)
    ell((-.226,-.235,1.006),(.035,.025,.035),'FFF6CF',n=12,m=9)
    tilt(14,(0,0,.79))
    pivot('body',(0,0,.22))
    ell((0,0,.289),(.19,.167,.206),fur,n=20,m=12)
    loft([(0,0,.171,.221,.186),(0,0,.181,.245,.207),(0,0,.206,.253,.213),(0,0,.274,.248,.207),(0,0,.402,.202,.175),(0,0,.484,.173,.159),(0,0,.535,.154,.137),(0,0,.586,.13,.12)],lilac,n=28)
    loft([(0,0,.489,.17,.16),(0,0,.501,.191,.177),(0,0,.566,.158,.145)],'D6C6F8',n=26)
    for a in (-1,1):
        foot(a,.163,fur,.109)
        pivot('arm'+('L' if a>0 else 'R'),(a*.172,-.007,.468))
        line([(a*.17,-.007,.469),(a*.202,-.025,.431),(a*.251,-.061,.358),(a*.25,-.079,.324)],[.05,.067,.062,.06],lilac,n=14)
        ell((a*.246,-.083,.285),(.057,.061,.064),fur,n=15,m=9)
    Bbody=parts['body']
    global B
    B=Bbody
    line([(-.156,-.079,.517),(-.089,-.169,.466),(.025,-.202,.39),(.15,-.186,.31)],.018,'9B5E3F',n=9)
    line([(-.156,-.079,.517),(-.17,.033,.516),(-.14,.12,.481),(-.071,.172,.437),(.029,.19,.386),(.154,.155,.314),(.238,.013,.272),(.219,-.116,.26)],.018,'9B5E3F',n=9)
    ell((.165,-.17,.263),(.104,.062,.088),'AD6740',(-9,-5,27),n=17,m=12,soft=.52)
    ell((.188,-.208,.284),(.106,.03,.05),'E49752',(-9,-5,27),n=18,m=12,soft=.61)
    ell((.201,-.235,.266),(.019,.011,.019),'FFD263',(0,0,27),n=11,m=8)
    pivot('tail',(0,.175,.261))
    ell((0,.203,.236),(.096,.094,.093),fur,n=16,m=10)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def shader():
    mat=bpy.data.materials.new('Soft vinyl')
    mat.use_nodes=True;mat.use_backface_culling=True;nodes=mat.node_tree.nodes
    p=nodes.get('Principled BSDF')
    p.inputs['Roughness'].default_value=.67
    n=nodes.new('ShaderNodeVertexColor')
    n.layer_name='Color'
    mat.node_tree.links.new(n.outputs['Color'],p.inputs['Base Color'])
    return mat
def build(name):
    global parts
    parts={}
    {'porter':porter,'capy':capy,'bunny':bunny}[name]()
    h={'porter':1.24,'capy':1.35,'bunny':1.42}[name]
    lowest=min(p.z for b in parts.values() for p in b.v)
    highest=max(p.z for b in parts.values() for p in b.v if name!='capy' or p.z<1.318)
    scale=h/(highest-lowest)
    material=shader()
    root=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(root)
    tris=0
    for key,b in parts.items():
        b.v=[(v-U*lowest)*scale for v in b.v]
        b.pivot=(b.pivot-U*lowest)*scale
        tris+=sum(len(f)-2 for f in b.f)
        b.mesh(key,root,material)
    print(name,'total triangles',tris,'height',max(p.z for b in parts.values() for p in b.v))
    return root
def preview(builder=build,names=('porter','capy','bunny'),prefix='friends'):
    reset()
    for i,n in enumerate(names):
        o=builder(n);o.location.x=(i-(len(names)-1)*.5)*1.38
        o.rotation_euler.z=rot([15,-12,-23][i])
    scene=bpy.context.scene
    scene.world=bpy.data.worlds.new('Daylight')
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.81,.9,1,1);bg.inputs[1].default_value=.86
    for pos,power,size,co in [((-3,-4,6),500,4,(1,.88,.74)),((3,3,4),420,3,(1,.87,.61))]:
        bpy.ops.object.light_add(type='AREA',location=pos)
        lamp=bpy.context.object;lamp.data.energy=power;lamp.data.shape='DISK';lamp.data.size=size
        lamp.rotation_euler=(V((0,0,.6))-lamp.location).to_track_quat('-Z','Y').to_euler();lamp.data.color=co
    bpy.ops.mesh.primitive_plane_add(size=85)
    mat=bpy.data.materials.new('Grass');mat.diffuse_color=(*color('B8DBA0'),1);bpy.context.object.data.materials.append(mat)
    bpy.ops.object.camera_add();cam=scene.camera=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=4.14 if len(names)==3 else 2.88
    scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=False
    scene.render.resolution_x=1400 if len(names)==3 else 1050;scene.render.resolution_y=650;scene.render.resolution_percentage=100
    scene.view_settings.view_transform='Khronos PBR Neutral'
    scene.view_settings.exposure=-.34
    for angle in (25,5,15,10):
        if angle==15 or angle==10:
            for o in bpy.data.objects:
                if o.type=='EMPTY':o.rotation_euler.z+=rot(90)
        cam.location=(0,-10*cos(rot(angle)),.71+10*sin(rot(angle)))
        cam.rotation_euler=(V((0,0,.71))-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=f'/tmp/cove-{prefix}-{angle}.png'
        bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    for name in ('porter','capy','bunny'):
        reset()
        build(name)
        bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_animations=False,export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_normals=True,export_materials='EXPORT')
    if 'check' in sys.argv:preview()
