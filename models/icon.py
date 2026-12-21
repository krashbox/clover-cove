"""Render the home screen tile, using the capybara model."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from animals import *
reset()
cap=build('capy')
cap.rotation_euler.z=rot(-12)
scene=bpy.context.scene
scene.world=bpy.data.worlds.new('Daylight')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes['Background']
bg.inputs[0].default_value=(.83,.92,1,1)
bg.inputs[1].default_value=.8
for pos,power,size,co in [((-3,-4,6),470,4,(1,.88,.76)),((3,3,4),350,3,(1,.87,.76))]:
    bpy.ops.object.light_add(type='AREA',location=pos)
    lamp=bpy.context.object
    lamp.data.energy=power
    lamp.data.shape='DISK'
    lamp.data.size=size
    lamp.rotation_euler=(V((0,0,.6))-lamp.location).to_track_quat('-Z','Y').to_euler()
    lamp.data.color=co
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,1,-1))
mat=bpy.data.materials.new('Island')
mat.diffuse_color=(*color('78CBAC'),1)
bpy.context.object.data.materials.append(mat)
bpy.ops.object.camera_add()
cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=1.47
scene.render.engine='CYCLES'
scene.cycles.samples=22
scene.cycles.use_denoising=False
scene.render.resolution_x=512
scene.render.resolution_y=512
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Khronos PBR Neutral'
scene.view_settings.exposure=-.36
cam.location=(0,-9,3)
cam.rotation_euler=(V((0,0,.99))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.filepath=str(Path(__file__).resolve().parents[1]/'dist'/'clover.png')
bpy.ops.render.render(write_still=True)
