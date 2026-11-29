"""Use --python ... -- OUTPUT_DIR with Elonomy-Centered.blend, or add --export-only with Elonomy-Orbit.blend."""
import json
import math
import re
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.noise import noise

OUTPUT = Path(sys.argv[sys.argv.index("--") + 1])
OUTPUT.mkdir(parents=True, exist_ok=True)
day = bpy.context.scene
layer = bpy.context.view_layer
camera = day.camera

def collection(name, scene=day):
    group = bpy.data.collections.new(name)
    scene.collection.children.link(group)
    return group

def empty(name, group, parent=None, product=None):
    item = bpy.data.objects.new(name, None)
    group.objects.link(item)
    item.parent = parent
    item.empty_display_size = 2
    if product:
        item["product_id"] = product
    return item

def finish(name, color, glow=0, metal=0, rough=.45):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    material.diffuse_color = (*color, 1)
    bsdf = next(n for n in material.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Emission Color"].default_value = (*color, 1)
    bsdf.inputs["Emission Strength"].default_value = glow
    return material

def mesh(group, parent, name, verts, faces, material, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    data.materials.append(material)
    item = bpy.data.objects.new(name, data)
    group.objects.link(item)
    item.parent = parent
    for poly in data.polygons:
        poly.use_smooth = smooth
    return item

def slab(group, root, name, outline, depth, mat, z=0):
    length = len(outline)
    verts = [(x, y, z + height) for height in (-depth/2, depth/2) for x, y in outline]
    faces = [list(reversed(range(length))), list(range(length, 2*length))]
    faces += [(i, (i+1)%length, (i+1)%length+length, i+length) for i in range(length)]
    return mesh(group, root, name, verts, faces, mat)

def block(group, root, name, pos, size, mat, bevel=0):
    x, y, z = pos
    w, h, d = [i/2 for i in size]
    part = slab(group, root, name, [(x-w,y-h),(x+w,y-h),(x+w,y+h),(x-w,y+h)],d,mat,z)
    if bevel:
        mod = part.modifiers.new("Rounded manufactured edges", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    return part

def wire(group, root, name, points, thickness, mat, cyclic=False):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.bevel_depth = thickness
    data.bevel_resolution = 2
    poly = data.splines.new("POLY")
    poly.points.add(len(points)-1)
    for node, p in zip(poly.points, points):
        node.co = (*p, 1)
    poly.use_cyclic_u = cyclic
    obj = bpy.data.objects.new(name, data)
    group.objects.link(obj)
    obj.parent = root
    data.materials.append(mat)
    return obj

def inscription(group, root, word, size, pos, mat):
    data = bpy.data.curves.new(word, "FONT")
    data.body = word
    data.align_x = "CENTER"
    data.size = size
    data.extrude = .045
    data.space_character = 1.25
    obj = bpy.data.objects.new(word, data)
    group.objects.link(obj)
    obj.parent = root
    obj.location = pos
    data.materials.append(mat)

def uv_ellipsoid(group, root, name, center, radii, mat):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=44, v_segments=26, radius=1)
    for v in bm.verts:
        p = v.co
        irregularity = 1 + noise(p*4)*.09
        v.co = Vector(center) + Vector([p[k]*radii[k]*irregularity for k in range(3)])
    data = bpy.data.meshes.new(name)
    bm.to_mesh(data)
    bm.free()
    item = bpy.data.objects.new(name, data)
    group.objects.link(item)
    item.parent = root
    data.materials.append(mat)
    for face in data.polygons:
        face.use_smooth = True

def position(u, v, height):
    frame = camera.data.view_frame(scene=day)
    a, b = min(p.x for p in frame), max(p.x for p in frame)
    c, d = min(p.y for p in frame), max(p.y for p in frame)
    ray = camera.matrix_world.to_3x3() @ Vector((a+(b-a)*u,c+(d-c)*v,frame[0].z))
    origin = camera.matrix_world.translation
    return origin + ray*((height-origin.z)/ray.z)

def floating_exhibits():
    group = collection("Digital exhibits | X, Neuralink, Tesla AI")
    pearl = finish("Digital white porcelain", (.69,.88,.90), .23, .25)
    cyan = finish("Holographic cyan", (.055,.67,.83), .75, .30)
    blue = finish("Neuralink azure shell", (.085,.29,.44), .19, .29)
    dark = finish("Electronic carbon black", (.029,.049,.059), 0, .35)
    gold = finish("Chip bond pads", (.69,.43,.127), .16, .67)
    emerald = finish("Chip signal traces", (.07,.53,.35), .34, .24)
    for name, product, u, v, z in [
        ("X_Platform", "x_platform", .164,.730,187),
        ("Neuralink_Brain", "telepathy_n1", .825,.716,170),
        ("Tesla_AI_Chip_Concept", "tesla_ai_chip", .850,.580,160),
    ]:
        root = empty(name, group, product=product)
        root.location = position(u,v,z)
        root.rotation_euler = (camera.matrix_world.translation-root.location).to_track_quat("Z","Y").to_euler()
        radius = 45 if name == "X_Platform" else 48
        for a, b in [(.06,1.17),(1.64,2.82),(3.34,4.62),(5.03,6.09)]:
            wire(group,root,name+" display arc",[(radius*math.cos(a+(b-a)*k/28),
                 radius*math.sin(a+(b-a)*k/28),-8) for k in range(29)],.56,cyan)
        if name == "X_Platform":
            r=30
            slab(group,root,"X beveled slash",[(-r,-r),(-r+7,-r),(r,r),(r-7,r)],4.0,pearl)
            for x in (-8,8):
                slab(group,root,"X diagonal outline",[(x-r,-r),(x-r+4,-r),(x+r,r),(x+r-4,r)],4,pearl)
            # Two quads close the hollow stroke; flip it so both strokes cross.
            for item in list(root.children):
                if item.name.startswith("X diagonal"):
                    item.rotation_euler.y=math.pi
            for y, x in [(30,-30),(-30,30)]:
                block(group,root,"X hollow stroke end",(x,y,0),(17,3.5,4.1),pearl,.3)
            inscription(group,root,"X PLATFORM",5.7,(0,-36,0),pearl)
        elif name == "Neuralink_Brain":
            for side in (-1,1):
                uv_ellipsoid(group,root,"Cortical hemisphere",(side*13,3,0),(15.2,23,15),blue)
                for line in range(6):
                    points=[]
                    for i in range(76):
                        t=i/75
                        x=side*(13+9*math.sin(line*.83+math.tau*t)*(.58+.40*math.sin(math.pi*t)))
                        y=-15+37*t
                        r=1-((x-side*13)/15.2)**2-((y-3)/23)**2
                        zz=16.2*math.sqrt(max(.055,r))+.8*math.sin(t*11+line)
                        points.append((x,y,zz))
                    wire(group,root,"Cortical signal",points,.36,cyan)
            block(group,root,"Schematic N1 implant",(16,10,18),(12.5,12.5,4),pearl,1.5)
            for q in range(5):
                wire(group,root,"Illustrative implant leads",[(9+3*q,7,19),(7+q*3,1,20),
                      (3+q*2,-6,14),(q,-13,13)],.28,cyan)
            inscription(group,root,"NEURALINK",5.7,(0,-35,1),pearl)
        else:
            block(group,root,"Concept chip substrate",(0,0,0),(66,62,5),dark,1.1)
            block(group,root,"Concept chip package",(0,0,3),(39,32,7),dark,1.1)
            block(group,root,"Concept chip inset",(0,1,7),(32,24,1),blue,.7)
            for side in (-1,1):
                for p in range(-21,22,4):
                    block(group,root,"Bond pad",(side*34,p,.6),(7,1.4,2.9),gold,.2)
                    block(group,root,"Bond pad",(p,side*32,.6),(1.4,7,2.9),gold,.2)
                    wire(group,root,"Trace escape",[(side*30,p,2.58),(side*25,p,2.58),
                          (side*21,p*.56,2.6),(side*17,p*.56,2.6)],.32,emerald)
            inscription(group,root,"TESLA AI",6.5,(0,-2,7.7),pearl)
            inscription(group,root,"CONCEPT",5.3,(0,-40,0),pearl)
            root["representation"]="Generic chip concept, no production model or technical specification"

def replace_lander():
    # The input STL remains in the authoring file as a hidden source reference.
    # The browser model is a newly drawn exhibition silhouette and four supports.
    root=bpy.data.objects["HLS"]
    source=bpy.data.objects["starship_hls"]
    moon=bpy.data.objects["Moon terrain"]
    group=root.users_collection[0]
    transform=root.matrix_world.inverted()
    center=moon.matrix_world.translation
    normal=Vector((-.30,-.33,.895)).normalized()
    right=Vector((0,1,0)).cross(normal).normalized()
    across=normal.cross(right).normalized()
    points=[moon.matrix_world@v.co for v in moon.data.vertices]
    moon_surface=BVHTree.FromPolygons(points,[tuple(p.vertices) for p in moon.data.polygons])
    hit,*_=moon_surface.ray_cast(center+normal*180,-normal,210)
    assert hit is not None
    base=hit+normal*2.3
    pearl=finish("Lander white ceramic",(.71,.76,.79),.045,.11)
    charcoal=finish("Lander obscured glazing",(.038,.085,.119),.03,.49)
    metal=finish("Lander support nickel",(.39,.46,.51),0,.52)
    rings=[(0,8.3),(2,9.4),(10,9.5),(66,9.4),(77,9.05),(86,7.45),(94,4.85),(99,1.5),(99.5,.2)]
    steps=48
    verts=[transform@(base+normal*z+r*(right*math.cos(i*math.tau/steps)+across*math.sin(i*math.tau/steps)))
           for z,r in rings for i in range(steps)]
    faces=[tuple(reversed(range(steps)))]
    faces += [(i*steps+j,i*steps+(j+1)%steps,(i+1)*steps+(j+1)%steps,(i+1)*steps+j)
              for i in range(len(rings)-1) for j in range(steps)]
    faces.append(tuple(range((len(rings)-1)*steps,len(rings)*steps)))
    mesh(group,root,"HLS exhibition hull",verts,faces,pearl,True)
    for i in range(4):
        radial=right*math.cos(i*math.pi/2+.5)+across*math.sin(i*math.pi/2+.5)
        sole,*_=moon_surface.ray_cast(hit+radial*15+normal*20,-normal,30)
        assert sole is not None
        shoe=[transform@(sole+normal*.15+1.6*(right*math.cos(j*math.tau/24)+across*math.sin(j*math.tau/24))) for j in range(24)]
        shoe += [p+transform.to_3x3()@(normal*.54) for p in shoe]
        shoe_faces=[tuple(reversed(range(24))),tuple(range(24,48))]+[(j,(j+1)%24,(j+1)%24+24,j+24) for j in range(24)]
        mesh(group,root,"HLS lunar footplate",shoe,shoe_faces,metal)
        scale=sum(transform.to_scale())/3
        wire(group,root,"HLS support", [transform@p for p in (sole+normal*.37, base+radial*7+normal*9)],.51*scale,pearl)
        wire(group,root,"HLS diagonal brace", [transform@p for p in (sole+normal*.52, base+radial*7+normal*4)],.29*scale,metal)
    front=(camera.location-base).normalized()
    yaw=math.atan2(front.dot(across),front.dot(right))
    for i in range(3):
        angle=yaw+(.25*(i-1))
        v=[]
        for u,z in ((-.067,76),(.067,76),(.067,79),(-.067,79)):
            d=angle+u
            v.append(transform@(base+normal*z+9.265*(right*math.cos(d)+across*math.sin(d))))
        mesh(group,root,"HLS observation window",v,[(0,1,2,3)],charcoal)
    source.hide_render=True
    source.hide_viewport=True
    root["representation"]="Original display lander silhouette. Imported reference hidden and kept local."

def animate_orbits():
    group=collection("Clockwise orbits | 56 seconds")
    exhibits=[
        (("Starmind_AI1",),21,15,3.1), (("Starlink_Mobile",),16,13,2.8),
        (("Starlink_Satellite",),22,16,4.1), (("Starship",),24,18,5),
        (("Moon","HLS"),14,10,2.4),
    ]
    duration=56
    day.render.fps=24
    day.frame_start=1
    day.frame_end=duration*day.render.fps+1
    for names, x, y, z in exhibits:
        pivot=empty("Orbit | "+names[0],group)
        pivot["orbit_x"]=x
        pivot["orbit_y"]=y
        pivot["orbit_bob"]=z
        pivot["orbit_seconds"]=duration
        for name in names:
            item=bpy.data.objects[name]
            transform=item.matrix_world.copy()
            item.parent=pivot
            item.matrix_parent_inverse=Matrix.Identity(4)
            item.matrix_world=transform
        for k in range(73):
            t=-math.tau*k/72
            pivot.location=(x*(math.cos(t)-1),y*math.sin(t),z*math.sin(t))
            pivot.keyframe_insert(data_path="location",frame=1+k*duration*24/72)
        action=pivot.animation_data.action
        action.name=pivot.name
        for action_layer in action.layers:
            for strip in action_layer.strips:
                for bag in strip.channelbags:
                    for fcurve in bag.fcurves:
                        for key in fcurve.keyframe_points:
                            key.interpolation="LINEAR"
    day.frame_set(1)

def lamp(group,name,kind,loc,rotation,color,energy,size=25):
    data=bpy.data.lights.new(name,kind)
    data.color=color
    data.energy=energy
    if kind=="AREA":
        data.shape="DISK"
        data.size=size
    if kind=="SUN":
        data.angle=math.radians(7)
    obj=bpy.data.objects.new(name,data)
    group.objects.link(obj)
    obj.location=loc
    obj.rotation_euler=rotation
    return obj

def backdrop(s,name,color):
    world=bpy.data.worlds.new(name)
    world.use_nodes=True
    nodes=world.node_tree.nodes
    bg=next((n for n in nodes if n.type=="BACKGROUND"),None) or nodes.new("ShaderNodeBackground")
    out=next((n for n in nodes if n.type=="OUTPUT_WORLD"),None) or nodes.new("ShaderNodeOutputWorld")
    bg.inputs["Color"].default_value=(*color,1)
    bg.inputs["Strength"].default_value=.62
    world.node_tree.links.new(bg.outputs["Background"],out.inputs["Surface"])
    s.world=world

def two_lighting_scenes():
    day.name="Elonomy | Day"
    sun=collection("Lighting | Warm sun")
    for name in ("日光","Cool ambient fill"):
        obj=bpy.data.objects.get(name)
        if obj:
            obj.hide_render=True
            obj.hide_viewport=True
    lamp(sun,"Afternoon sun","SUN",(30,-25,80),(.47,-.59,-.25),(1,.87,.72),3.0)
    lamp(sun,"Blue sky fill","SUN",(0,0,40),(.72,.36,2.1),(.65,.80,1),.60)
    backdrop(day,"Clear afternoon",(.48,.61,.73))
    night=bpy.data.scenes.new("Elonomy | Night")
    for group in day.collection.children:
        if group!=sun:
            night.collection.children.link(group)
    for obj in day.collection.objects:
        night.collection.objects.link(obj)
    rig=collection("Lighting | Blue hour and warm paths",night)
    lamp(rig,"Silver moonlight","SUN",(0,0,240),(.54,-.42,-.35),(.43,.60,1),1.10)
    lamp(rig,"Blue-hour bounce","SUN",(0,0,1),(.52,.72,1.47),(.37,.50,1),.34)
    for i,(x,y,h,energy) in enumerate([(-132,-425,89,480000),(176,-440,83,440000),(383,-532,74,470000),
        (33,-118,120,630000),(247,200,134,550000),(510,-292,85,420000),(92,595,127,565000)]):
        lamp(rig,"Warm district wash "+str(i),"AREA",(x,y,h),(0,0,0),(1,.64,.30),energy,59)
    backdrop(night,"Night sky",(.041,.076,.149))
    night.camera=camera
    night.render.engine=day.render.engine
    night.render.fps=day.render.fps
    night.frame_start=day.frame_start
    night.frame_end=day.frame_end
    night.frame_set(1)
    night.view_settings.view_transform=day.view_settings.view_transform
    background=bpy.data.objects.get("Presentation floor beneath the raised site")
    if background:
        # An enormous flat photo stage would obscure the dark world in the second scene.
        background.hide_render=True
        background.hide_viewport=True
    return night

def web_terrain_colors():
    ob=bpy.data.objects["Gravel terrain"]
    colors=ob.data.color_attributes.new(name="Campus materials",type="BYTE_COLOR",domain="CORNER")
    material=finish("Campus surface colors",(.96,.96,.96),0,0,.89)
    node=material.node_tree.nodes.new("ShaderNodeVertexColor")
    node.layer_name=colors.name
    shader=next(n for n in material.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
    material.node_tree.links.new(node.outputs["Color"],shader.inputs["Base Color"])
    sources=list(ob.data.materials)
    for p in ob.data.polygons:
        source=sources[p.material_index]
        color=source.diffuse_color[:3]
        name=source.name.lower()
        variance=.072 if "grass" in name or "meadow" in name or "lawn" in name else .045
        for i in p.loop_indices:
            v=ob.data.vertices[ob.data.loops[i].vertex_index].co
            gain=1+variance*noise(Vector((v.x*.039,v.y*.039,v.z*.10)))
            colors.data[i].color=(*[min(c*gain,1) for c in color],1)
        p.material_index=0
    ob.data.materials.clear()
    ob.data.materials.append(material)
    ob.data.color_attributes.active_color=colors

def export_surface_colors():
    """Carry the color of Blender's procedural surfaces into ordinary glTF PBR."""
    for material in bpy.data.materials:
        if not material.use_nodes:
            continue
        nodes=material.node_tree.nodes
        bsdf=next((n for n in nodes if n.type=="BSDF_PRINCIPLED"),None)
        if not bsdf or not bsdf.inputs["Base Color"].is_linked:
            continue
        if any(n.type in {"TEX_IMAGE","VERTEX_COLOR"} for n in nodes):
            continue
        for link in list(bsdf.inputs["Base Color"].links):
            material.node_tree.links.remove(link)
        bsdf.inputs["Base Color"].default_value=material.diffuse_color
    moon=bpy.data.objects["Moon terrain"]
    lunar=moon.data.color_attributes.new(name="Lunar relief",type="BYTE_COLOR",domain="POINT")
    for v in moon.data.vertices:
        direction=v.co.normalized()
        basin=noise(direction*3.7)
        grain=noise(direction*19.7)
        tone=max(.145,min(.48,.346+.18*basin+.052*grain))
        lunar.data[v.index].color=(tone*.96,tone*.98,tone,1)
    moon.data.color_attributes.active_color=lunar
    material=finish("Lunar gray terrain for web",(.9,.9,.9),0,0,.85)
    attribute=material.node_tree.nodes.new("ShaderNodeVertexColor")
    attribute.layer_name=lunar.name
    shader=next(n for n in material.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
    material.node_tree.links.new(attribute.outputs["Color"],shader.inputs["Base Color"])
    moon.data.materials.clear()
    moon.data.materials.append(material)

def render(s, name):
    s.render.resolution_x=1800
    s.render.resolution_y=1012
    s.render.resolution_percentage=100
    s.render.image_settings.file_format="JPEG"
    s.render.image_settings.quality=91
    s.render.filepath=str(OUTPUT/name)
    assert bpy.ops.render.render(write_still=True,scene=s.name)=={"FINISHED"}

def bind_megapack():
    pad = day.objects.get("Megapack_GravelPad")
    if pad is None or (pad.parent and pad.parent.get("product_id") == "megapack"):
        return
    cabinets = [obj for obj in day.objects if obj.type == "MESH" and re.fullmatch(r"MP_r\d+_c\d+", obj.name)]
    if not cabinets:
        return
    root = empty("Megapack", pad.users_collection[0], product="megapack")
    root.location = pad.matrix_world.translation
    layer.update()
    for obj in [pad, *cabinets]:
        pose = obj.matrix_world.copy()
        obj.parent = root
        obj.matrix_world = pose
    layer.update()

def build_scene():
    floating_exhibits()
    layer.update()
    replace_lander()
    animate_orbits()
    bind_megapack()
    night=two_lighting_scenes()
    day.camera=camera
    camera.name="Elonomy | Landscape overview"
    day.frame_set(1)
    for obj in bpy.context.selected_objects:
        obj.select_set(False)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=="VIEW_3D":
                s=area.spaces.active
                s.camera=camera
                s.region_3d.view_perspective="CAMERA"
                s.overlay.show_overlays=False
    day.render.resolution_x=1800
    day.render.resolution_y=1012
    night.render.resolution_x=1800
    night.render.resolution_y=1012
    assert bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT/"Elonomy-Orbit.blend"),compress=True)=={"FINISHED"}
    render(day,"day.jpg")
    render(night,"night.jpg")

def export_web_assets():
    day.frame_set(1)
    layer.update()
    bind_megapack()
    view_pos=camera.matrix_world.translation.copy()
    direction=camera.matrix_world.to_quaternion()@Vector((0,0,-1))
    target=view_pos+direction*((31-view_pos.z)/direction.z)
    def web_vector(p):
        return [round(v,5) for v in (p.x,p.z,-p.y)]
    spec={"position":web_vector(view_pos),"target":web_vector(target),
          "verticalFov":math.degrees(2*math.atan(camera.data.sensor_width/camera.data.lens*9/32)),
          "cameraAspect":16/9,"orbitSeconds":56}
    (OUTPUT/"camera.json").write_text(json.dumps(spec,indent=2)+"\n")

    web_terrain_colors()
    export_surface_colors()
    for image in bpy.data.images:
        if image.source=="FILE" and max(image.size)>768:
            w,h=image.size
            scale=768/max(w,h)
            image.scale(max(1,round(w*scale)),max(1,round(h*scale)))

    # Merge the 240 Megapack cabinet objects into a single mesh for faster web loading and fewer draw calls.
    mp_root = day.objects.get("Megapack")
    if mp_root is not None:
        mp_cabinets = [obj for obj in mp_root.children if obj.type == "MESH" and re.fullmatch(r"MP_r\d+_c\d+", obj.name)]
        if len(mp_cabinets) > 1:
            for obj in bpy.context.selected_objects:
                obj.select_set(False)
            for obj in mp_cabinets:
                obj.select_set(True)
            layer.objects.active = mp_cabinets[0]
            with bpy.context.temp_override(
                active_object=mp_cabinets[0],
                selected_objects=mp_cabinets,
                selected_editable_objects=mp_cabinets,
            ):
                bpy.ops.object.join()
            mp_cabinets[0].name = "Megapack_Cabinets"
            layer.update()

    for obj in bpy.context.selected_objects:
        obj.select_set(False)
    terrain=bpy.data.objects["Gravel terrain"]
    vehicle_roots = {"Model_3", "Model_Y", "Cybertruck", "Cybercab", "Roadster", "Semi", "Tesla_Robovan", "Loop demo | Model_3"}
    def is_vehicle_part(o):
        cur = o
        while cur is not None:
            if cur.name in vehicle_roots:
                return True
            cur = cur.parent
        return False
    for obj in day.objects:
        if obj.hide_render or obj.hide_viewport or not obj.visible_get():
            continue
        # The paved stripes are coplanar faces in this mesh. Decimation erases them.
        if obj.type=="MESH" and obj!=terrain and not obj.name.startswith("Semi_Trailer"):
            poly_count = len(obj.data.polygons)
            if is_vehicle_part(obj):
                # Keep thin car shells, glass, and trim intact to prevent Z-fighting flicker;
                # only gently reduce extreme high-poly meshes (> 22k polys).
                if poly_count > 22000:
                    modifier=obj.modifiers.new("Browser mesh budget","DECIMATE")
                    modifier.ratio=max(.38,min(.68,36000/poly_count))
            elif poly_count > 6000:
                modifier=obj.modifiers.new("Browser mesh budget","DECIMATE")
                modifier.ratio=max(.22,min(.60,12000/poly_count))
        if obj.type in {"MESH","EMPTY","CURVE","FONT"}:
            obj.select_set(True)
    properties=bpy.ops.export_scene.gltf.get_rna_type().properties
    options=dict(filepath=str(OUTPUT/"campus.glb"),export_format="GLB",use_selection=True,export_extras=True,
                 export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
    if "use_active_scene" in properties:
        options["use_active_scene"]=True
    if "export_draco_mesh_compression_enable" in properties:
        # Keep 15-bit position quantization so close thin surfaces (car shells/glass/interior) never collapse and flicker.
        options.update(export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=7,
                       export_draco_position_quantization=15,export_draco_normal_quantization=10,
                       export_draco_texcoord_quantization=12)
    if "export_vertex_color" in properties:
        options["export_vertex_color"]="ACTIVE"
    if "export_image_quality" in properties:
        options["export_image_quality"]=82
    print("EXPORT OPTIONS",options,flush=True)
    assert bpy.ops.export_scene.gltf(**options)=={"FINISHED"}
    print("WEB EXPORT COMPLETE", (OUTPUT/"campus.glb").stat().st_size, flush=True)
    singles=OUTPUT/"exhibits"
    singles.mkdir(exist_ok=True)
    for name in ("X_Platform","Neuralink_Brain","Tesla_AI_Chip_Concept"):
        for obj in bpy.context.selected_objects:
            obj.select_set(False)
        root=bpy.data.objects[name]
        for obj in (root,*root.children_recursive):
            obj.select_set(True)
        saved=root.location.copy()
        root.location=(0,0,0)
        layer.update()
        path=singles/(root["product_id"]+".glb")
        assert bpy.ops.export_scene.gltf(**{**options,"filepath":str(path)})=={"FINISHED"}
        root.location=saved
        layer.update()

if __name__=="__main__":
    if "--export-only" not in sys.argv[sys.argv.index("--")+2:]:
        build_scene()
    export_web_assets()
