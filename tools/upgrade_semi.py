"""Align Tesla Semi with the fleet (-Y facing), refine cab finish, and add a sleek modern box trailer."""
import math
import bmesh
import bpy
from mathutils import Matrix, Vector


def make_mat(name, color, rough=0.38, metal=0.05, clearcoat=0.0, emission=0.0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = (*color, 1.0)
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = clearcoat
    if emission > 0:
        bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat


def add_box(group, parent, name, center, size, mat, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size
    cx, cy, cz = center
    for v in bm.verts:
        v.co.x = v.co.x * sx + cx
        v.co.y = v.co.y * sy + cy
        v.co.z = v.co.z * sz + cz
    if bevel > 0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel,
            segments=2,
            affect="EDGES",
            clamp_overlap=True,
        )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    for p in mesh.polygons:
        p.use_smooth = bevel > 0
    obj = bpy.data.objects.new(name, mesh)
    group.objects.link(obj)
    obj.parent = parent
    return obj


def add_wheel(group, parent, name, center, radius, width, tire_mat, rim_mat):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=24,
        radius1=radius,
        radius2=radius,
        depth=width,
        matrix=Matrix.Rotation(math.pi / 2, 4, "Y"),
    )
    for v in bm.verts:
        v.co += Vector(center)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(tire_mat)
    for p in mesh.polygons:
        p.use_smooth = True
    tire = bpy.data.objects.new(name, mesh)
    group.objects.link(tire)
    tire.parent = parent

    # Outer rim cap
    bm2 = bmesh.new()
    bmesh.ops.create_cone(
        bm2,
        cap_ends=True,
        cap_tris=False,
        segments=20,
        radius1=radius * 0.56,
        radius2=radius * 0.56,
        depth=width + 0.35,
        matrix=Matrix.Rotation(math.pi / 2, 4, "Y"),
    )
    for v in bm2.verts:
        v.co += Vector(center)
    rmesh = bpy.data.meshes.new(name + "_Rim")
    bm2.to_mesh(rmesh)
    bm2.free()
    rmesh.materials.append(rim_mat)
    for p in rmesh.polygons:
        p.use_smooth = True
    rim = bpy.data.objects.new(name + "_Rim", rmesh)
    group.objects.link(rim)
    rim.parent = parent
    return tire


def world_bounds(root):
    meshes = [c for c in [root, *root.children_recursive] if c.type == "MESH" and not c.hide_viewport]
    pts = [c.matrix_world @ Vector(b) for c in meshes for b in c.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx


def main():
    scene = bpy.context.scene
    layer = bpy.context.view_layer
    semi = bpy.data.objects["Semi"]
    group = semi.users_collection[0]

    # Remove previously generated trailer parts if re-running
    for obj in list(semi.children_recursive):
        if obj.name.startswith("Semi_Trailer"):
            bpy.data.objects.remove(obj, do_unlink=True)

    # 1. Rotate Semi so cab faces -Y (same direction as Model 3, Model Y, Cybertruck, Cybercab, Roadster, Robovan).
    # Previously rot_z = +90 deg had cab facing +X; rotating by -90 deg (to 0 deg) faces -Y.
    semi.rotation_euler = (0.0, 0.0, 0.0)
    layer.update()

    # Check bounds of cab after rotation
    mn, mx = world_bounds(semi)
    print(f"After rotation: x=[{mn.x:.1f},{mx.x:.1f}] y=[{mn.y:.1f},{mx.y:.1f}] z=[{mn.z:.2f},{mx.z:.2f}]")

    # Place Semi centered at x=246 (cleanly between Robovan x_max=149 and PV canopy x_min=344),
    # front bumper aligned with Robovan front at y=-520, tires resting cleanly at z=1.79.
    target_cx = 246.0
    target_front_y = -520.0
    target_min_z = 1.79
    cur_cx = 0.5 * (mn.x + mx.x)
    semi.location.x += target_cx - cur_cx
    semi.location.y += target_front_y - mn.y
    semi.location.z += target_min_z - mn.z
    layer.update()

    mn, mx = world_bounds(semi)
    print(f"After placement: x=[{mn.x:.1f},{mx.x:.1f}] y=[{mn.y:.1f},{mx.y:.1f}] z=[{mn.z:.2f},{mx.z:.2f}]")

    # 2. Refine Semi cab paint and materials for crisp, bright minimalist look
    cab_white = make_mat("Semi_Pearl_White", (0.92, 0.93, 0.94), rough=0.22, metal=0.12, clearcoat=0.6)
    cab_glass = make_mat("Semi_Dark_Glass", (0.04, 0.055, 0.075), rough=0.06, metal=0.25, clearcoat=0.8)
    cab_light = make_mat("Semi_LED_Headlight", (0.98, 0.99, 1.0), rough=0.1, metal=0.0, emission=2.2)
    cab_trim = make_mat("Semi_Matte_Charcoal", (0.08, 0.09, 0.10), rough=0.58, metal=0.12)
    cab_rim = make_mat("Semi_Aero_Wheel", (0.62, 0.65, 0.68), rough=0.28, metal=0.72)

    for obj in semi.children_recursive:
        if obj.type != "MESH":
            continue
        if obj.name == "Truck_0":
            obj.data.materials.clear()
            obj.data.materials.append(cab_white)
        elif obj.name == "Truck_1":
            obj.data.materials.clear()
            obj.data.materials.append(cab_glass)
        elif obj.name == "Truck_2":
            obj.data.materials.clear()
            obj.data.materials.append(cab_light)
        elif obj.name in {"Disks.001_0", "Disks.002_0"}:
            obj.data.materials.clear()
            obj.data.materials.append(cab_rim)

    # 3. Build a sleek modern Tesla Semi box trailer attached to the fifth wheel.
    # Build in a clean local wrapper parented to Semi with world-aligned coordinates.
    trailer_root = bpy.data.objects.new("Semi_Trailer", None)
    group.objects.link(trailer_root)
    trailer_root.parent = semi
    trailer_root.matrix_parent_inverse = semi.matrix_world.inverted()
    trailer_root.location = (0.0, 0.0, 0.0)
    layer.update()

    trailer_white = make_mat("Semi_Trailer_White", (0.91, 0.92, 0.935), rough=0.30, metal=0.08, clearcoat=0.35)
    trailer_panel = make_mat("Semi_Trailer_Seam", (0.76, 0.78, 0.81), rough=0.42, metal=0.15)
    trailer_skirt = make_mat("Semi_Trailer_Skirt", (0.20, 0.22, 0.25), rough=0.48, metal=0.22)
    trailer_frame = make_mat("Semi_Trailer_Chassis", (0.10, 0.11, 0.12), rough=0.62, metal=0.35)
    trailer_tire = make_mat("Semi_Trailer_Tire", (0.045, 0.048, 0.052), rough=0.78, metal=0.02)
    trailer_tail = make_mat("Semi_Trailer_Taillight", (0.88, 0.12, 0.10), rough=0.18, metal=0.0, emission=1.6)
    trailer_metal = make_mat("Semi_Trailer_Alloy", (0.68, 0.71, 0.75), rough=0.28, metal=0.78)

    # Cab spans y=[-520.0, -416.3], x=[222.5, 269.5], z=[1.79, 68.26].
    # Fifth wheel sits around y=-448, z=18..22. Cab rear fairing ends around y=-458.
    # Start trailer box at y_front = -454 (clean gap behind cab fairing, resting directly over fifth wheel)
    # and extend to y_rear = -318 (length = 136 units, sleek 53-ft trailer proportions).
    cx = target_cx
    y_front = -454.0
    y_rear = -318.0
    t_len = y_rear - y_front
    y_mid = 0.5 * (y_front + y_rear)
    t_width = 44.8
    z_floor = 21.0
    z_top = 67.2
    t_height = z_top - z_floor
    z_mid = 0.5 * (z_floor + z_top)

    # Main insulated container body
    add_box(group, trailer_root, "Semi_Trailer_Body", (cx, y_mid, z_mid), (t_width, t_len, t_height), trailer_white, bevel=0.9)

    # Subtle roof trim & side panel vertical ribs (modern clean architectural seams)
    add_box(group, trailer_root, "Semi_Trailer_RoofCap", (cx, y_mid, z_top + 0.35), (t_width - 1.2, t_len - 1.2, 0.7), trailer_panel, bevel=0.2)
    for idx in range(1, 7):
        ry = y_front + t_len * idx / 7.0
        add_box(group, trailer_root, f"Semi_Trailer_Rib_{idx}", (cx, ry, z_mid), (t_width + 0.35, 0.65, t_height - 2.6), trailer_panel)

    # Bottom chassis rail & kingpin coupler over fifth wheel
    add_box(group, trailer_root, "Semi_Trailer_Chassis", (cx, y_mid + 2.0, z_floor - 1.8), (t_width - 4.0, t_len - 6.0, 3.6), trailer_frame)
    add_box(group, trailer_root, "Semi_Trailer_KingpinPlate", (cx, y_front + 14.0, z_floor - 3.0), (24.0, 20.0, 2.2), trailer_frame)

    # Aerodynamic side skirts (left & right, between cab rear wheels and trailer rear axles)
    skirt_y0 = y_front + 40.0
    skirt_y1 = y_rear - 44.0
    skirt_len = skirt_y1 - skirt_y0
    skirt_ymid = 0.5 * (skirt_y0 + skirt_y1)
    for side, tag in ((-1, "L"), (1, "R")):
        add_box(
            group,
            trailer_root,
            f"Semi_Trailer_AeroSkirt_{tag}",
            (cx + side * (t_width * 0.5 - 1.1), skirt_ymid, 13.5),
            (1.4, skirt_len, 12.2),
            trailer_skirt,
            bevel=0.25,
        )

    # Retracted landing gear legs behind cab
    for side, tag in ((-1, "L"), (1, "R")):
        add_box(
            group,
            trailer_root,
            f"Semi_Trailer_LandingGear_{tag}",
            (cx + side * 14.5, y_front + 31.0, 14.0),
            (2.2, 2.6, 11.5),
            trailer_frame,
        )

    # Rear ICC underride bumper & LED taillight bar
    add_box(group, trailer_root, "Semi_Trailer_RearBumper", (cx, y_rear + 0.8, 10.2), (t_width - 3.0, 2.2, 3.0), trailer_metal, bevel=0.2)
    for side, tag in ((-1, "L"), (1, "R")):
        add_box(group, trailer_root, f"Semi_Trailer_BumperStrut_{tag}", (cx + side * 14.0, y_rear - 0.5, 14.8), (2.0, 2.0, 9.5), trailer_frame)
        add_box(group, trailer_root, f"Semi_Trailer_Taillight_{tag}", (cx + side * 16.5, y_rear + 0.45, 19.2), (7.5, 0.8, 1.8), trailer_tail)

    # Rear cargo door seam & lock rods
    add_box(group, trailer_root, "Semi_Trailer_DoorSeam", (cx, y_rear + 0.2, z_mid), (0.5, 0.5, t_height - 2.4), trailer_frame)
    for side, tag in ((-1, "L"), (1, "R")):
        add_box(group, trailer_root, f"Semi_Trailer_LockRod_{tag}", (cx + side * 4.5, y_rear + 0.55, z_mid), (0.7, 0.7, t_height - 4.0), trailer_metal)

    # Rear tandem axles (4 dual-tire wheel assemblies resting at z=1.79)
    wheel_r = 8.15
    wheel_z = target_min_z + wheel_r
    for ax_idx, ay in enumerate((y_rear - 31.0, y_rear - 13.5), start=1):
        # Axle beam
        add_box(group, trailer_root, f"Semi_Trailer_Axle_{ax_idx}", (cx, ay, wheel_z), (t_width - 8.0, 2.8, 2.8), trailer_frame)
        for side, tag in ((-1, "L"), (1, "R")):
            # Outer & inner dual tires
            add_wheel(group, trailer_root, f"Semi_Trailer_Wheel_{ax_idx}_{tag}_Out", (cx + side * (t_width * 0.5 - 3.6), ay, wheel_z), wheel_r, 4.4, trailer_tire, cab_rim)
            add_wheel(group, trailer_root, f"Semi_Trailer_Wheel_{ax_idx}_{tag}_In", (cx + side * (t_width * 0.5 - 8.8), ay, wheel_z), wheel_r, 4.4, trailer_tire, cab_rim)

    layer.update()
    fmn, fmx = world_bounds(semi)
    print(f"Final Semi+Trailer bounds: x=[{fmn.x:.1f},{fmx.x:.1f}] y=[{fmn.y:.1f},{fmx.y:.1f}] z=[{fmn.z:.2f},{fmx.z:.2f}]")

    assert bpy.ops.wm.save_as_mainfile(filepath="/Users/mingd1n/Elonomy/Elonomy-Orbit.blend", compress=True) == {"FINISHED"}
    print("SAVED Elonomy-Orbit.blend successfully")


if __name__ == "__main__":
    main()
