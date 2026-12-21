"""Sammy & Bumi. blender -b -P models/bonus.py -- check"""
import bpy, sys, math
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import animals as base
from animals import (ell, line, pivot, color, loft, face, marks, foot, tilt, mix, limit,
                     rot, reset, shader, V, U, OUT, Matrix, cos, sin, pi)
def shine(x,y,z,r,angle,c='231D27',stretch=1,depth=.47):
    normal=Matrix.Rotation(rot(angle),3,'Z')
    p=V((x,y,z))
    ell(p,(r,r*depth,r*stretch),c,(0,0,angle),n=21,m=14)
    for u,v,w in ((-.31,.35,.205),(.32,-.23,.088)):
        o=p+normal@V((u*r,-r*depth*.909,v*r*stretch))
        ell(o,(w*r,.5*w*r,w*r),'FFFEF1',(0,0,angle),n=12,m=8)
def sammy():
    white='FFFDF8';warm='F8E9D9';peach='FFB7A6';black='271C25';teal='26B9B8'
    pivot('head',(0,0,.54))
    F=face(.934,.466,.4,.385,lambda x,y,z:mix('F7EDE4','FFFDFB',limit(.6+z*.48-y*.25)),.115,.91)
    for a in (-1,1):
        # Deeply cupped ears, blunted tips and velvety pink inside.
        rows=[(.265,.003,1.072,.16,.117),(.295,0,1.137,.164,.124),(.314,0,1.205,.149,.109),(.33,0,1.27,.118,.088),(.356,.002,1.337,.078,.063),(.371,0,1.378,.044,.038),(.375,0,1.391,.02,.02),(.375,0,1.394,.004,.004)]
        loft([(a*x,y,z,w,d) for x,y,z,w,d in rows],white,20)
        rows=[(.282,-.102,1.122,.029,.013),(.318,-.109,1.157,.08,.024),(.33,-.095,1.201,.079,.024),(.349,-.078,1.251,.061,.022),(.36,-.059,1.301,.033,.016),(.369,-.049,1.326,.006,.009)]
        loft([(a*x,y,z,w,d) for x,y,z,w,d in rows],lambda x,y,z,t: mix('E6A79B','FFD1C0',limit((z-1.13)*6)),18)
        # Curved cheek ruff and tiny tufts. Keep the front open for the smile.
        for x,y,z,rx,ry,rz,ang in [(.371,-.003,.938,.117,.174,.173,35),(.369,.003,.806,.128,.181,.151,61),(.30,.009,.725,.128,.19,.143,58)]:
            ell((x*a,y,z),(rx,ry,rz),white,(0,a*ang,0),n=18,m=12,taper=.18)
        x=.219*a;z=.981
        shine(x,F(x,z)-.005,z,.048,21*a,black,1.19)
    marks(F,.285,.881,.058,.028,'FFB0A3')
    # Sammy's open smile and the little hanging tongue.
    ell((0,-.373,.86),(.206,.105,.145),white,n=28,m=17,soft=.87)
    loft([(0,-.468,.779,.013,.006),(0,-.47,.793,.064,.012),(0,-.47,.818,.094,.014),(0,-.47,.842,.101,.015),(0,-.47,.853,.052,.018)],'562D35')
    ell((0,-.482,.794),(.056,.018,.063),'FA737F',angle=(-8,0,0),n=18,m=12,soft=.84)
    line([(0,-.502,.821),(0,-.503,.797)],[.005,.002],'CD495A')
    for a in (-1,1):
        line([(0,-.49,.859),(.043*a,-.49,.844),(.092*a,-.477,.846),(.128*a,-.453,.879)],[.011,.012,.012,.009],black)
    line([(0,-.485,.857),(0,-.487,.909)],.009,black)
    loft([(0,-.468,.886,.007,.009),(0,-.472,.893,.028,.021),(0,-.479,.91,.055,.031),(0,-.479,.931,.064,.032),(0,-.473,.95,.058,.03),(0,-.468,.957,.038,.019),(0,-.465,.96,.012,.009)],black,n=20,soft=.87)
    ell((-.022,-.509,.938),(.013,.006,.008),'9C8D8E',n=10,m=7)
    tilt(13,(0,0,.934))
    pivot('body',(0,0,.25))
    ell((0,.02,.377),(.301,.267,.309),lambda x,y,z:mix('F6E6D5',white,limit(.6-z*.49-y*.21)),n=26,m=18)
    loft([(0,-.261,.298,.008,.007),(0,-.252,.317,.041,.025),(0,-.223,.4,.148,.069),(0,-.18,.48,.219,.094),(0,-.108,.529,.244,.139),(0,0,.592,.255,.228)],teal,n=27)
    line([(-.233,-.12,.51),(-.247,.051,.521),(-.148,.204,.523),(0,.251,.522),(.148,.204,.523),(.247,.051,.521),(.233,-.12,.51)],.047,teal,n=11)
    line([(-.155,-.267,.432),(0,-.277,.333),(.155,-.267,.432)],.009,'A2FAE3',n=8)
    ell((0,-.299,.438),(.047,.012,.047),'FFB738',n=17,m=11)
    ell((0,-.308,.438),(.034,.009,.034),'FFE17D',n=15,m=10)
    for a in (-1,1):
        foot(a,.2,white,.145)
        pivot('arm'+('L' if a>0 else 'R'),(.26*a,-.01,.491))
        line([(.251*a,-.009,.474),(.298*a,-.061,.408),(.313*a,-.099,.355),(.31*a,-.136,.301)],[.084,.092,.088,.08],lambda t:mix(warm,white,t),n=16)
    pivot('tail',(-.094,.2,.233))
    line([(-.091,.203,.232),(-.257,.259,.274),(-.411,.285,.381),(-.496,.317,.525),(-.45,.33,.658),(-.339,.331,.7),(-.212,.32,.636),(-.2,.319,.525),(-.275,.313,.487)],[.061,.079,.094,.104,.109,.107,.099,.084,.051],lambda t:mix(warm,white,limit(1.5*t)),n=18,steps=4)
def bumi():
    copper='DA642D'; rust='B8441D';amber='F2843F';tan='B9744A';skin='CE8656';brown='8D482F';black='351E22'
    pivot('head',(0,0,.57))
    F=face(.938,.44,.386,.388,lambda x,y,z:mix('AE421E','F48440',limit(.51+z*.48-y*.1)),.046,.96)
    # A broad, soft heart-shaped face framed by the darker copper pelt.
    def mask(x,y,z):
        u=max(0,z)
        return x*(1+.154*z),y,z-.138*u**4*math.exp(-17*x*x)
    ell((0,-.29,.917),(.359,.155,.307),lambda x,y,z:mix('AF6846','E69964',limit(.63+z*.41)),n=42,m=26,soft=.87,shape=mask)
    for a in (-1,1):
        ell((.421*a,-.006,.903),(.116,.069,.145),copper,(0,0,18*a),n=19,m=14,taper=-.082)
        ell((.446*a,-.049,.91),(.076,.043,.098),brown,(0,0,21*a),n=17,m=13)
        ell((.445*a,-.079,.897),(.048,.022,.061),skin,(0,0,22*a),n=16,m=10)
        # The long swept tufts on each side of a baby orangutan's cheeks
        ell((.346*a,-.038,.796),(.107,.194,.154),copper,(0,-24*a,0),n=17,m=11,taper=-.31)
        ell((.262*a,.021,.714),(.119,.182,.142),copper,(0,-22*a,0),n=16,m=11,taper=-.37)
        # Round dark irises and twin glints
        ell((.16*a,-.421,.963),(.105,.035,.107),brown,(0,12*a,14*a),n=23,m=13)
        shine(.16*a,-.439,.965,.086,13*a,lambda x,y,z:mix('53261C','1C0E12',limit(.44+z*.75)),1.05,.419)
        ell((.249*a,-.398,.846),(.042,.012,.019),'F1866A',(0,0,22*a),n=14,m=9)
        line([(.093*a,-.411,1.108),(.146*a,-.405,1.114),(.2*a,-.382,1.092)],[.005,.011,.004],brown)
    ell((0,-.413,.813),(.161,.083,.122),'EEB07D',n=25,m=16,soft=.89)
    ell((0,-.455,.887),(.068,.036,.044),'BC754F',n=16,m=11)
    for a in (-1,1): ell((.024*a,-.489,.887),(.011,.007,.015),black,(-14,-27*a,0),n=10,m=8)
    line([(-.068,-.487,.817),(-.035,-.493,.798),(0,-.496,.794),(.035,-.493,.798),(.068,-.487,.817)],.009,black)
    # A playful cowlick with two leaflets
    for x in (-.082,.018,.109):
        line([(x-.04,0,1.252),(x,-.01,1.32),(x+.06,-.002,1.343)],[.071,.042,.007],amber,n=12)
    line([(-.013,-.046,1.314),(-.031,-.053,1.374),(-.017,-.059,1.411)],[.013,.012,.009],'659634')
    for a in (-1,1):
        ell((-.026+.073*a,-.052,1.424 if a==1 else 1.409),(.046,.022,.093),'7BBC41' if a==1 else '94DA58',(0,58*a if a==1 else -73,0),n=17,m=11,taper=.16)
    tilt(14,(0,0,.938))
    pivot('body',(0,0,.28))
    ell((0,0,.397),(.274,.231,.324),lambda x,y,z:mix(rust,copper,limit(.67-.4*z)),n=27,m=19,taper=.154)
    ell((0,-.185,.352),(.175,.071,.205),'E88843',n=22,m=14,taper=.24)
    ell((0,-.255,.313),(.013,.006,.012),'A84A27',n=12,m=8)
    for a in (-1,1):
        pivot('leg'+('L' if a>0 else 'R'),(.146*a,0,.201))
        ell((.146*a,0,.167),(.104,.103,.111),copper,soft=.91)
        ell((.148*a,-.039,.08),(.108,.133,.081),tan,soft=.81)
        for k in range(-1,2):ell((a*(.146+.053*k),-.158+abs(k)*.009,.074),(.03,.027,.034),tan,n=10,m=8)
        pivot('arm'+('L' if a>0 else 'R'),(.233*a,.017,.547))
        line([(.226*a,.017,.537),(.314*a,.01,.476),(.377*a,-.016,.363),(.399*a,-.074,.264),(.391*a,-.137,.203)],[.081,.102,.098,.092,.076],lambda t:mix(copper,rust,t*.57),n=18,steps=4)
        ell((.386*a,-.147,.153),(.084,.078,.087),tan,(0,-22*a,0),n=18,m=11,soft=.89)
        ell((.331*a,-.194,.171),(.032,.035,.046),skin,(0,-34*a,0),n=12,m=8)
        for k in range(-1,2):ell((a*(.375+.046*k),-.19,.119+abs(k)*.009),(.026,.034,.032),tan,n=10,m=8)
def build(key):
    base.parts={}
    {'sammy':sammy,'bumi':bumi}[key]()
    rows=base.parts
    lo=min(v.z for item in rows.values() for v in item.v)
    hi=max(v.z for item in rows.values() for v in item.v)
    s=1.45/(hi-lo)
    root=bpy.data.objects.new(key,None)
    bpy.context.collection.objects.link(root)
    material=shader()
    tris=0
    for name,item in rows.items():
        item.v=[(v-U*lo)*s for v in item.v]
        item.pivot=(item.pivot-U*lo)*s
        item.mesh(name,root,material)
        tris+=sum(len(f)-2 for f in item.f)
    print(key, 'triangles',tris)
    return root
if __name__=='__main__':
    for key in ('sammy','bumi'):
        reset()
        build(key)
        bpy.ops.export_scene.gltf(filepath=str(OUT/(key+'.glb')),export_animations=False,export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_normals=True,export_materials='EXPORT')
    if 'check' in sys.argv:
        # Keep a matched camera and lighting setup for all neighbors.
        base.preview(build,('sammy','bumi'),'bonus')
