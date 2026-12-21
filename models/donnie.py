"""Rebuild Sarah's dad using blender -b -t 4 -P models/donnie.py."""
import os
import sys
import bpy
from math import sin,cos,pi,sqrt
from mathutils import Matrix,Vector as V
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,HERE)
from humans import Part,signed,mix,smooth

TAU=2*pi
skin='ffcea5'
coal='222330'
trim='39394a'
silver='e7dcc5'
ivory='fff5d8'


def ballcap(h):
    # An open adjustable cap seen from the back. The sweatband and the crown
    # meet at the temples while the arched gap reveals the forehead.
    def edge(a):
        a=abs(a)
        return 1.557+.025*cos(a)+.229*sqrt(max(0,1-(a/.545)**2))
    def crown(a,z,r=0):
        w=max(.000001,1-((z-1.55)/.437)**2)**.47
        return ((.591*w+r)*sin(a),.017-(.545*w+r)*cos(a),z)
    angles=[(i/36-1)*pi for i in range(72)]
    rows=[]
    for zoff,d in [(.008,-.064),(.002,-.021),(.007,-.005),(.017,0)]:
        rows.append([crown(a,edge(a)+zoff,d) for a in angles])
    for i in range(1,11):
        f=sin(i/10*1.5700)
        rows.append([crown(a,edge(a)+.017+(1.987-edge(a)-.017)*f) for a in angles])
    h.rings(rows,lambda j,k:'14141e' if j<2 else coal)
    h.hose([(*crown(a,edge(a)+.024,.002),.005) for a in angles+[angles[0]]],'363744',5,1,(0,0,1))
    for a in (0,pi/3,-pi/3,pi,2*pi/3,-2*pi/3):
        z0=edge(a)+.03
        h.hose([(*crown(a,z0+(1.986-z0)*sin(i*pi/24),.001),.005) for i in range(13)],'32323f',5,1)
    h.egg((0,.017,1.986),(.049,.049,.021),'30303e',12,6)
    # Woven strap with a metal slider, eyelets and a retaining loop.
    def strap(a,r=.0,d=0):
        return ((.573+r)*sin(a),.006-(.503+r)*cos(a),1.601+.019*a+d)
    rows=[[strap(.675*(k/10-1),r,d) for k in range(21)] for d,r in
          [(-.036,-.029),(-.041,-.006),(-.036,0),(.036,0),(.041,-.006),(.036,-.029)]]
    h.rings(rows,'191922')
    for i in range(5):
        h.egg(strap(-.3+.105*i),(.01,.006,.01),'53515a',8,5)
    for a in (.257,.365):
        h.egg(strap(a,.008),(.009,.012,.054),'bfad88',8,5,e=.54)
    for d in (-.047,.047):
        h.egg(strap(.31,.008,d),(.036,.012,.008),'cabea4',8,5,(0,0,.31))
    h.egg(strap(.451,.008),(.015,.013,.048),'393746',8,5,(0,0,.45),.6)
    # Shaped brim, curved from side to side, with a stitched edge on top.
    brim=Part('brim')
    brim.egg((0,.493,1.565),(.561,.445,.038),lambda j,k:'161722' if j<3 else coal,38,8,e=.64)
    brim.hose([(.515*signed(sin(t),.64),.493+.398*signed(cos(t),.64),1.60,.006) for t in ((i-12)*pi/24 for i in range(25))],'403f4b',5,1)
    brim.v=[V((x,y,z-.11*(x/.56)**2+.064*(y-.493))) for x,y,z in brim.v]
    append(h,brim)


def append(part,other):
    start=len(part.v)
    part.v.extend(other.v)
    part.c.extend(other.c)
    part.f.extend([tuple(i+start for i in f) for f in other.f])


def beard(h):
    # A short silver beard at the jaw gathers into one long, turned lock.
    for s in (-1,1):
        h.hose([(s*x,y,z,r,d) for x,y,z,r,d in [
            (.355,-.238,1.134,.001,.002),(.286,-.275,1.09,.018,.019),
            (.186,-.279,1.062,.047,.061),(.063,-.269,1.049,.063,.093)]],
            'c3b8a7',8,2,(0,-1,0))
    profile=[
        (.769,.055,-.414,.003,.003),(.807,.015,-.427,.038,.048),
        (.852,-.015,-.409,.054,.055),(.907,.011,-.39,.068,.079),
        (.991,.014,-.352,.122,.1),(1.06,0,-.328,.15,.108),
        (1.134,0,-.341,.124,.09),(1.175,0,-.373,.032,.041),
        (1.178,0,-.374,.003,.003)]
    rows=smooth(profile,3)
    def lock(a,z,x,y,w,d,offset=0):
        curl=.3*cos(z*29)
        a+=curl
        f=1+.045*cos(5*a-curl*2)
        return x+(w+offset)*sin(a)*f,y-(d+offset)*cos(a)*f,z
    h.rings([[lock(k*TAU/24,*row) for k in range(24)] for row in rows],
            lambda j,k:mix('cfc3af','f5e6bf',.48+.35*cos(TAU*k/24+.26*j)))
    for a,light in [(-1.35,'e8e3db'),(-.65,ivory),(.03,'d4b995'),(.68,ivory),(1.23,'e7dfce')]:
        h.hose([(*lock(a,*row,.001),.006*sin(i*pi/18)+.0001) for i,row in enumerate(rows[2:21])],light,5,1)
    # The moustache sits high enough to leave his smile readable.
    for s in (-1,1):
        path=[(.001,-.474,1.267,.008,.009),(.048,-.474,1.264,.021,.022),
              (.102,-.461,1.245,.02,.025),(.126,-.441,1.206,.021,.024),
              (.136,-.418,1.158,.019,.021),(.147,-.389,1.125,.003,.004)]
        h.hose([(s*x,y,z,r,d) for x,y,z,r,d in path],'c39c6a',9,3,(0,-1,0))
        h.hose([(s*x,y-r*.93,z+.003,r*.255) for x,y,z,r,d in path],'e3c695',5,3,(0,-1,0))


def head():
    h=Part('head',(0,0,1.38))
    zc=1.417
    rx,ry,rz=.536,.47,.470
    def face(x,z,d=0):
        return -ry*max(.001,1-abs((z-zc)/rz)**2.32-abs(x/rx)**2.32)**(1/2.32)-d
    def patch(x,z,w,t,col,depth=.005,height=.008,n=16,blend=None):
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
        h.hose([(x,face(x,z,depth),z,r) for x,z,r in smooth(path,steps)],col,n,1,(0,1,0))
    h.egg((0,0,zc),(rx,ry,rz),skin,40,26,e=2/2.32)
    for s in (-1,1):
        h.egg((.5*s,-.05,1.312),(.088,.066,.108),skin,14,9)
        h.egg((.52*s,-.096,1.317),(.042,.018,.057),'f3a68b',12,7)
        ex=.204*s; ez=1.375
        patch(s*.313,1.271,.097,.049,'f68b83',.0025,.003,18,skin)
        for i in (-1,1):
            feature([(s*(.31+.026*i-.005),1.263,.002),(s*(.31+.026*i+.005),1.282,.002)],'ffd1b0',.009,5,1)
        patch(ex,ez,.061,.084,'2e1d22',.005,.027,20)
        patch(ex-.002*s,ez-.05,.037,.021,'915937',.025,.005,12)
        patch(ex,ez-.034,.035,.023,'2e1d22',.03,.004,12)
        patch(ex-.018,ez+.03,.018,.020,'fff9f1',.035,.005,12)
        patch(ex+.021,ez-.036,.008,.008,'ffedcf',.036,.003,8)
        feature([(s*.126,1.512,.008),(s*.203,1.529+.01*s,.019),(s*.275,1.508,.004)],'ad8355')
        feature([(s*.127,1.52,.002),(s*.206,1.542+.01*s,.006),(s*.269,1.518,.001)],silver,.013)
    h.egg((0,-.466,1.291),(.034,.029,.025),'f5a77d',14,8)
    feature([(-.082,1.233,.007),(-.041,1.21,.009),(0,1.205,.01),(.045,1.217,.009),(.08,1.237,.007)],'773c31',.009)
    beard(h)
    ballcap(h)
    tilt=Matrix.Rotation(-.105,3,'X')
    h.v=[tilt@(v-h.pos)+h.pos for v in h.v]
    return h


def hoodie_print(body):
    # A tiny alien holding up a white kitten. Curve the drawing over the hoodie.
    badge=Part('badge')
    blue='82bbfa'
    light='a6d8ff'
    kitten='fff9e7'
    ink='20213a'
    badge.egg((-.075,0,.58),(.066,.009,.067),blue,14,7)
    badge.egg((-.083,-.001,.681),(.073,.011,.084),blue,18,10,(0,.13,0))
    for s in (-1,1):
        badge.egg((-.072+.032*s,-.011,.683),(.022,.006,.026),ink,10,6)
        badge.egg((-.078+.032*s,-.016,.692),(.006,.003,.006),kitten,6,4)
    badge.egg((-.068,-.013,.644),(.009,.006,.006),ink,8,5)
    badge.hose([(.084,-.008,.56,.01),(.148,-.008,.58,.01),(.153,-.008,.595,.01),(.149,-.008,.605,.007)],kitten,6,2)
    badge.egg((.085,-.006,.607),(.041,.011,.063),kitten,12,7)
    badge.egg((.088,-.008,.677),(.059,.011,.046),kitten,14,8)
    for s in (-1,1):
        badge.hose([(.121 if s>0 else .055,-.008,.694,.023,.008),(.088+.054*s,-.008,.75,.001,.001)],kitten,9,1,(1,0,0))
        badge.hose([(.085+s*.02,-.009,.572,.012),(.085+s*.024,-.009,.535,.012)],kitten,8,1)
        badge.egg((.083+s*.023,-.019,.68),(.009,.003,.012),ink,8,5)
    badge.egg((.083,-.019,.663),(.007,.003,.005),'e0817c',8,5)
    badge.hose([(-.05,-.015,.612,.015),(.01,-.017,.599,.014),(.056,-.02,.631,.017)],blue,8,2)
    badge.hose([(-.101,-.019,.604,.018),(-.008,-.022,.577,.016),(.078,-.022,.598,.017)],light,8,2)
    badge.v=[V((x,-.274+.07*(z-.55)+1.25*x*x+y,z)) for x,y,z in badge.v]
    append(body,badge)


def build():
    root=bpy.data.objects.new('donnie',None)
    bpy.context.collection.objects.link(root)
    mat=bpy.data.materials.new('Cove vinyl')
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.71
    vertex=mat.node_tree.nodes.new('ShaderNodeVertexColor')
    vertex.layer_name='Col'
    mat.node_tree.links.new(vertex.outputs['Color'],shader.inputs['Base Color'])
    head().bake(root,mat)
    body=Part('body')
    body.egg((0,0,.918),(.146,.141,.157),skin)
    body.egg((0,0,.448),(.267,.213,.139),'3c4d67',14,8)
    body.lathe([(.413,.186,.151),(.425,.291,.234),(.464,.32,.247),(.561,.328,.265),(.75,.302,.251),(.857,.262,.218),(.92,.182,.161),(.947,.087,.081)],coal,28,steps=2)
    body.lathe([(.422,.277,.209),(.43,.317,.244),(.464,.325,.251),(.477,.317,.243)],trim,28)
    body.egg((0,.139,.833),(.359,.235,.171),'30303f',22,12)
    for s in (-1,1):
        body.hose([(.093*s,-.17,.925,.023),(.151*s,-.213,.8,.011),(.176*s,-.229,.642,.012)],trim,8,2)
        body.hose([(.174*s,-.229,.66,.011),(.177*s,-.229,.627,.01)],'c5b5a2',8,1)
    hoodie_print(body)
    body.bake(root,mat)
    for s,key in [(-1,'R'),(1,'L')]:
        x=.138*s
        leg=Part('leg'+key,(x,0,.474))
        leg.lathe([(.117,.094,.089),(.14,.114,.118),(.185,.121,.127),(.341,.129,.134),(.475,.135,.136),(.542,.104,.11),(.561,.031,.029)],'405977',18,(x,0,0))
        leg.egg((x,-.039,.056),(.13,.174,.055),'fff6dd',16,8,e=.63)
        leg.egg((x,-.036,.106),(.129,.168,.085),'292635',18,8,e=.79)
        leg.egg((x,-.148,.107),(.109,.066,.063),'f6f0df',14,8,e=.84)
        leg.egg((x,-.087,.176),(.071,.033,.013),'f6f0df',12,6)
        leg.bake(root,mat)
        arm=Part('arm'+key,(.252*s,0,.799))
        arm.hose([(.197*s,.006,.835,.088),(.288*s,0,.774,.124),(.363*s,-.033,.648,.115),(.4*s,-.054,.56,.099),(.408*s,-.063,.521,.084)],coal,14,3,(0,1,0))
        arm.hose([(.391*s,-.056,.579,.103),(.407*s,-.062,.539,.105),(.406*s,-.063,.529,.092)],trim,14,1,(0,1,0))
        arm.egg((.422*s,-.069,.486),(.089,.089,.102),skin,14,9)
        arm.egg((.398*s,-.138,.502),(.043,.044,.058),skin,10,7)
        arm.bake(root,mat)
    return root


if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    guy=build()
    print('Donnie',sum(sum(len(f.vertices)-2 for f in obj.data.polygons) for obj in guy.children),'triangles')
    bpy.ops.export_scene.gltf(filepath=os.path.join(HERE,'..','dist','donnie.glb'),export_format='GLB',export_yup=True,export_cameras=False,export_lights=False,export_materials='EXPORT')
