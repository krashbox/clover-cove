"""Clover Cove cottage. Build with blender -b -t 3 -P models/cottage.py.
Optional render via COTTAGE_QA=/tmp/cottage.png
"""
import bpy, bmesh, math, os, random
from math import sqrt, sin, cos, pi, radians
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
rng=random.Random(847)
path=Path(__file__).resolve().parent.parent/'dist'
materials={}
def linear(v):
    u=v/255.
    return ((u+.055)/1.055)**2.4 if u>.04045 else u/12.92
def mat(hexcol):
    if hexcol in materials:return materials[hexcol]
    col=tuple(linear(c) for c in bytes.fromhex(hexcol))+(1,)
    m=bpy.data.materials.new(hexcol)
    m.diffuse_color=col
    materials[hexcol]=m
    return m
def mesh(label, vs, fs, color, bevel=0, seg=2, smooth=True):
    data=bpy.data.meshes.new(label)
    data.from_pydata(vs,[],fs)
    data.materials.append(mat(color))
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(data)
    bm.free()
    data.update()
    ob=bpy.data.objects.new(label,data)
    scene.collection.objects.link(ob)
    if smooth:
        for p in data.polygons:p.use_smooth=True
    if bevel:
        b=ob.modifiers.new('soft edge','BEVEL')
        b.width=bevel
        b.segments=seg
        b.limit_method='ANGLE'
        b.angle_limit=radians(31)
        b.harden_normals=True
        b.use_clamp_overlap=False
        n=ob.modifiers.new('porcelain','WEIGHTED_NORMAL')
        n.keep_sharp=True
        n.weight=50
    return ob

def trim(label, outline, yf,yb,col,bev=0,seg=2):
    n=len(outline)
    vs=[(x,y,z) for y in (yf,yb) for x,z in outline]
    fs=[tuple(range(n)), tuple(range(n,2*n))]
    fs+=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    return mesh(label,vs,fs,col,bev,seg)
def box(label,p,dim,col,bev=0,seg=2):
    a,b,c=[v*.5 for v in dim]
    ob=trim(label,[(-a,-c),(a,-c),(a,c),(-a,c)],-b,b,col,bev,seg)
    ob.location=p
    return ob
def oval(label,p,rads,col,res=12,rows=7):
    sx,sy,sz=rads
    vs=[(0,0,-sz)]
    fs=[]
    for j in range(1,rows):
        phi=pi*(j/rows-.5)
        for i in range(res):
            a=i*2*pi/res
            vs.append((sx*cos(phi)*cos(a),sy*cos(phi)*sin(a),sz*sin(phi)))
    vs.append((0,0,sz))
    for i in range(res):
        ni=(i+1)%res
        fs.extend([(0,i+1,ni+1), (len(vs)-1,len(vs)-2-i,len(vs)-2-ni)])
        for j in range(rows-2):
            a,b=j*res+i+1,j*res+ni+1
            fs.append((a,b,b+res,a+res))
    ob=mesh(label,vs,fs,col)
    ob.location=p
    return ob
def arch(label,x,y,z,r,h,d,c,bev=.02):
    sides=22
    outline=[(x-r,z),(x+r,z)]+[(x+r*cos(i*pi/sides),z+h-r+r*sin(i*pi/sides)) for i in range(sides+1)]
    return trim(label,outline,y-d/2,y+d/2,c,bev,3)
def disk(label,x,y,z,r,d,c,bev=.02,steps=28):
    outline=[(x+r*cos(i*2*pi/steps),z+r*sin(i*2*pi/steps)) for i in range(steps)]
    return trim(label,outline,y-d*.5,y+d*.5,c,bev,3)
def heart(x,y,z,w):
    pts=[]
    for i in range(36):
        a=2*pi*(i+.5)/36
        pts.append((x+w*(sin(a))**3,z+w*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16))
    trim('love',pts,y-.034,y+.035,'FFDC76',.006,2)

plaster='FFE7B6'; cream='FFF8DB'; cocoa='A05743'; honey='CB8158'; dark='793F37'
def roofline(x):
    return 3.2+.90*cos(pi*x/2.72)
def arc(maxx, height):
    return [(x,roofline(x)+height) for x in (maxx*i/28 for i in range(-28,29))]
def band(label,x,top,low,yf,yb,c,b):
    vs=[];fs=[]
    for i,((x,z1),(_,z0)) in enumerate(zip(arc(x,top),arc(x,low))):
        vs.extend([(x,yf,z0),(x,yb,z0),(x,yb,z1),(x,yf,z1)])
        if i:
            for j in range(4):
                a,b2=4*i+j,4*i+(j+1)%4
                fs.append((a-4,b2-4,b2,a))
    fs.extend([(3,2,1,0),tuple(range(len(vs)-4,len(vs)))])
    return mesh(label,vs,fs,c,min(b,.041),3)

# Broad rounded walls, contrasting sill and soft doorstep.
trim('marzipan wall',[(-2.39,.022),(2.39,.022)]+arc(2.39,.022)[::-1],-1.83,1.83,plaster,.155,4)
box('plinth',(0,0,.159),(4.93,3.765,.35),'D89268',.16,4)
box('stoop',(0,-2.09,.081),(1.94,.74,.18),'FFE0AC',.076,4)
box('doormat',(0,-2.235,.179),(1.19,.376,.029),'DA9870',.013,2)
band('rafters',2.694,-.005,-.145,-2.087,2.087,'A35440',.054)
band('frosting',2.724,.055,-.112,-2.152,-2.022,'FFF5CE',.053)
band('canopy',2.747,.139,-.011,-2.119,2.119,'C43F56',.059)
# Each tile has a curved surface, a rolled leading edge and a scalloped tip.
def tile(i,j,side):
    # parameter along roof slope and along ridge
    stride=.64
    a=-.387 if i==0 else .287+(i-1)*stride
    b=.387 if i==0 else .287+i*stride+.094
    if i==4:b=2.722
    lower=-2.18+j*4.36/7
    upper=lower+4.36/7
    vs=[]; fs=[]
    U=[0,.081,.32,.65,.931,1]
    V=[0,.087,.30,.70,.913,1]
    for k,u in enumerate(U):
        for m,v in enumerate(V):
            # crest of the cap tile covers both roof slopes
            lead=.072*sin(pi*v)
            x=(a+(b-a)*u+lead*(u if i else 2*u-1))*side
            y=(lower+(upper-lower)*v)
            if j==0: y-=.049*sin(pi*u)*(1-v)
            if j==6: y+=.049*sin(pi*u)*v
            z=roofline(x)+.211+.044*sin(pi*v)+.032*(u if i else abs(2*u-1))
            if k in (0,len(U)-1):z-=.036
            if m in (0,len(V)-1):z-=.038
            if i==0:z+=.038
            vs.append((x,y,z))
            p=k*len(V)+m
            if k and m:fs.append((p-1,p,p-len(V),p-len(V)-1))
    r,c=len(U),len(V)
    rim=list(range(c))+[k*c+c-1 for k in range(1,r)]+list(range(r*c-2,r*c-c-1,-1))+[k*c for k in range(r-2,0,-1)]
    cap=len(vs)
    for p in rim:
        x,y,z=vs[p]
        vs.append((x,y,roofline(x)+.065))
    n=len(rim)
    for m,p in enumerate(rim):
        q=(m+1)%n
        fs.append((p,rim[q],cap+q,cap+m))
    fs.append(tuple(range(cap,cap+n)))
    palette=['F56473','FC7278','FA6872','EE5368','FC7376','FA6A72','F45B6A']
    mesh('berry shingle',vs,fs,rng.choice(palette) if i else 'FC7276')
for i in range(5):
    for j in range(7):
        for s in ((1,) if not i else (-1,1)):
            tile(i,j,s)

# Stack with rounded cap.
cx,cy=1.652,.405
box('chimney',(cx,cy,3.587),(.645,.665,1.466),'DB835B',.101,3)
for x,z,dx in [(cx-.108,3.74,.285),(cx+.176,3.972,.201),(cx-.124,4.05,.225)]:
    box('brick',(x,cy-.334,z),(dx,.046,.114),'FBA277',.021)
box('rim',(cx,cy,4.316),(.83,.811,.261),'FFF1CE',.087,3)
box('flue',(cx,cy,4.448),(.5,.493,.042),'744440',.021,2)

# Entry, trim and inset painted planks.
arch('door jamb',0,-1.851,.098,.891,2.499,.32,honey,.069)
arch('door trim',0,-1.955,.136,.806,2.379,.19,cream,.048)
arch('door reveal',0,-2.012,.15,.728,2.261,.113,'7A4840',.025)
arch('turquoise door',0,-2.054,.168,.679,2.183,.114,'3B9C8F',.024)
# inset wide boards cut to arch, leaving narrow darker seams
for i in range(5):
    l=-.64+i*.256+.006
    r=l+.244
    pts=[(l,.188),(r,.188)]
    for j in range(5):
        x=r-j*(r-l)/4
        pts.append((x,1.674+sqrt(.643**2-x*x)))
    trim('painted board',pts,-2.131,-2.081,['5CCCB4','64CEB7','61D1B7','68D4B8','5FCBB3'][i],.011)
disk('knob base',.448,-2.131,1.025,.135,.056,'996349',.015,16)
oval('knob',(.448,-2.209,1.025),(.101,.085,.101),'FFBB38')
heart(0,-2.163,1.76,.246)
# Small round attic and side windows.
def attic(x,y,z,s=1.,yaw=0):
    t=Matrix.Translation((x,y,z))@Matrix.Rotation(yaw,4,'Z')@Matrix.Scale(s,4)
    for o in [
        disk('frame',0,-.021,0,.511,.121,'D99A64',.045),
        disk('trim',0,-.069,0,.469,.151,cream,.046),
        disk('recess',0,-.139,0,.354,.043,'A86242',.013),
        disk('glass',0,-.159,0,.321,.028,'FFC663',.011),
        box('muntin',(0,-.194,0),(.068,.071,.743),cream,.031,3),
        box('muntin',(0,-.193,0),(.743,.071,.068),cream,.031,3)
    ]:
        o.matrix_world=t@Matrix.Translation(o.location.copy())
attic(0,-1.834,3.182,.924)
for s in (-1,1):attic(2.391*s,.095,1.366,1.285,pi/2*s)
# Front windows, planters and sweet little daisies.
for s in (-1,1):
    x=s*1.605
    arch('casing',x,-1.864,.782,.559,1.404,.188,'CC8053',.038)
    arch('frosting',x,-1.934,.802,.502,1.33,.152,cream,.044)
    arch('inside',x,-1.992,.876,.416,1.173,.07,'A86646',.02)
    arch('glass',x,-2.02,.915,.371,1.082,.042,'FFC15F',.012)
    box('window bar',(x,-2.054,1.463),(.076,.074,1.156),cream,.029)
    box('window bar',(x,-2.053,1.595),(.845,.074,.074),cream,.029)
    box('planter',(x,-2.015,.812),(1.054,.436,.315),'B45A43',.076,3)
    box('planter rim',(x,-2.032,.948),(1.149,.502,.123),'E28A5C',.046,3)
    for m in range(8):
        l=(m-3.5)/7
        leaf=oval('leaf',(x+l,-2.073,1.072+rng.uniform(-.02,.08)),(.095,.085,.179),rng.choice(['55A876','90CA53','5FBA67']),8,5)
        leaf.rotation_euler[1]=l*1.3+rng.uniform(-.39,.39)
    for n in range(3):
        a=x+(n-1)*.335
        b=1.172+.069*(n%2)
        col=['FC6A7A','FFFAE2','FF819C'][n]
        for k in range(5):
            angle=2*pi*k/5
            oval('petal',(a+.093*sin(angle),-2.187,b+.093*cos(angle)),(.074,.062,.074),col,8,4)
        oval('pollen',(a,-2.218,b),(.069,.066,.069),'FFE060',8,4)
# Bake common corner normals and soft contact darkening to one mesh and one material.
def join():
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    objs=list(scene.objects)
    coords=[]; faces=[]; normals=[]; cols=[]
    for o in objs:
        ob=o.evaluated_get(deps); m=ob.data
        offset=len(coords); mw=ob.matrix_world; nt=mw.to_3x3().inverted().transposed()
        coords.extend(mw@v.co for v in m.vertices)
        faces.extend(tuple(offset+i for i in p.vertices) for p in m.polygons)
        normals.extend((nt@n.vector).normalized() for n in m.corner_normals)
        cols.extend([tuple(m.materials[0].diffuse_color[:3])]*len(m.vertices))
    for ob in objs:bpy.data.objects.remove(ob,do_unlink=True)
    out=bpy.data.meshes.new('Cottage')
    out.from_pydata(coords,[],faces)
    for p in out.polygons:p.use_smooth=True
    out.normals_split_custom_set(normals)
    out.update()
    print('Triangles',sum(len(f)-2 for f in faces),'vertices',len(coords),flush=True)
    obj=bpy.data.objects.new('Cottage',out)
    scene.collection.objects.link(obj)
    bvh=BVHTree.FromPolygons(coords,faces)
    attr=out.color_attributes.new('Col','BYTE_COLOR','POINT')
    N=54
    dirs=[]
    for i in range(N):
        v=(i+.5)*2/N-1; a=i*2.3999632
        d=sqrt(1-v*v)
        dirs.append(Vector((d*cos(a),d*sin(a),v)))
    for i,v in enumerate(out.vertices):
        o=coords[i];n=v.normal
        bias=o+n*.005
        dark=0
        for d in dirs:
            dp=n.dot(d)
            if dp<=0:continue
            dist=bvh.ray_cast(bias,d,.41)[3]
            if dist is not None:dark+=dp*(1-dist/.41)
        v=min(dark*4/N,.89)
        r,g,b=cols[i]
        attr.data[i].color=(r*(1-.505*v),g*(1-.565*v),b*(1-.527*v),1)
    m=bpy.data.materials.new('Clover enamel');m.use_nodes=True;m.use_backface_culling=True
    tree=m.node_tree; vertex=tree.nodes.new('ShaderNodeVertexColor');vertex.layer_name='Col'
    bsdf=tree.nodes.get('Principled BSDF');bsdf.inputs['Roughness'].default_value=.76
    tree.links.new(vertex.outputs[0],bsdf.inputs[0])
    out.materials.append(m)
    return obj
obj=join()
bpy.context.view_layer.update()
print('Dimensions',obj.dimensions,flush=True)
bpy.ops.export_scene.gltf(filepath=str(path/'cottage.glb'),export_format='GLB',export_yup=True,export_active_vertex_color_when_no_material=True)
if os.getenv('COTTAGE_QA'):
    scene.world=bpy.data.worlds.new('sky')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.70,.80,.91,1)
    scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.76
    scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=False
    scene.view_settings.view_transform='Khronos PBR Neutral'
    scene.render.resolution_x=800;scene.render.resolution_y=758;scene.render.resolution_percentage=100
    scene.render.filepath=os.getenv('COTTAGE_QA')
    bpy.ops.mesh.primitive_plane_add(size=100,location=(0,0,-.01))
    bpy.context.object.data.materials.append(mat('96D876'))
    bpy.ops.object.light_add(type='AREA',location=(-5,-6,9))
    light=bpy.context.object;light.data.energy=1250;light.data.shape='DISK';light.data.size=4
    light.rotation_euler=(Vector((0,0,1))-light.location).to_track_quat('-Z','Y').to_euler()
    az=radians(float(os.getenv('COTTAGE_AZ','15'))); el=radians(26)
    d=Vector((sin(az)*cos(el),-cos(az)*cos(el),sin(el)))
    bpy.ops.object.camera_add(location=Vector((0,0,2.08))+d*14)
    cam=bpy.context.object;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO';cam.data.ortho_scale=7.92
    scene.camera=cam
    bpy.ops.render.render(write_still=True)
