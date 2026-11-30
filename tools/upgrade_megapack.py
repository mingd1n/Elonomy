"""Replace dense small Megapack grid with a crisp, larger 2x6 array of unmistakable white rectangular battery cabinets."""
import bmesh
import bpy
from mathutils import Vector


def make_mat(name, color, rough=0.26, metal=0.14, clearcoat=0.35):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = clearcoat
    return mat


def add_bm_box(bm, center, size, mat_idx, bevel=0.0):
    res = bmesh.ops.create_cube(bm, size=1.0)
    verts = res["verts"]
    sx, sy, sz = size
    cx, cy, cz = center
    for v in verts:
        v.co.x = v.co.x * sx + cx
        v.co.y = v.co.y * sy + cy
        v.co.z = v.co.z * sz + cz
    edges = list({e for v in verts for e in v.link_edges})
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, affect="EDGES", clamp_overlap=True)
    # Assign material index to newly created faces
    vert_set = set(verts)
    for f in bm.faces:
        if any(v in vert_set for v in f.verts):
            f.material_index = mat_idx


def main():
    mp_root = bpy.data.objects["Megapack"]
    pad = bpy.data.objects["Megapack_GravelPad"]
    group = mp_root.users_collection[0]

    # Remove previous cabinet array
    for child in list(mp_root.children):
        if child != pad:
            bpy.data.objects.remove(child, do_unlink=True)

    # Pad world bounds: x=[164.1, 356.0], y=[-32.9, 32.9], z_top=2.02
    white_body = make_mat("Megapack_White_Shell", (0.91, 0.925, 0.94), rough=0.22, metal=0.14, clearcoat=0.45)
    dark_vent = make_mat("Megapack_Top_Vent", (0.12, 0.135, 0.155), rough=0.48, metal=0.35, clearcoat=0.0)
    door_seam = make_mat("Megapack_Door_Trim", (0.32, 0.35, 0.39), rough=0.42, metal=0.28, clearcoat=0.0)
    plinth = make_mat("Megapack_Concrete_Plinth", (0.52, 0.54, 0.56), rough=0.82, metal=0.0, clearcoat=0.0)

    bm = bmesh.new()
    # 2 rows x 6 cols = 12 unmistakable, well-spaced rectangular Tesla Megapack units
    cols, rows = 6, 2
    unit_x, unit_y, unit_z = 24.0, 13.5, 16.2
    step_x, step_y = 28.8, 27.5
    center_x, center_y = 260.0, 0.0
    z_base = 2.02

    x0 = center_x - 0.5 * (cols - 1) * step_x
    y0 = center_y - 0.5 * (rows - 1) * step_y

    for r in range(rows):
        for c in range(cols):
            cx = x0 + c * step_x
            cy = y0 + r * step_y
            # Concrete plinth
            add_bm_box(bm, (cx, cy, z_base + 0.55), (unit_x + 1.2, unit_y + 1.2, 1.1), 3, bevel=0.0)
            # Main white rectangular battery enclosure
            body_z = z_base + 1.1 + unit_z * 0.5
            add_bm_box(bm, (cx, cy, body_z), (unit_x, unit_y, unit_z), 0, bevel=0.45)
            # Top dark cooling fan module (iconic Megapack roof deck)
            top_z = z_base + 1.1 + unit_z + 0.55
            add_bm_box(bm, (cx, cy, top_z), (unit_x - 2.6, unit_y - 2.2, 1.1), 1, bevel=0.15)
            # Vertical cabinet bay seams (4 bays along X)
            for k in (-1, 0, 1):
                sx = cx + k * (unit_x * 0.25)
                add_bm_box(bm, (sx, cy, body_z), (0.35, unit_y + 0.18, unit_z - 1.6), 2, bevel=0.0)
            # End cooling intake grille on both short ends
            for side in (-1, 1):
                add_bm_box(bm, (cx + side * (unit_x * 0.5 + 0.08), cy, body_z - 1.2), (0.25, unit_y - 3.6, unit_z * 0.52), 1, bevel=0.0)

    mesh = bpy.data.meshes.new("Megapack_Battery_Array")
    bm.to_mesh(mesh)
    bm.free()
    for m in (white_body, dark_vent, door_seam, plinth):
        mesh.materials.append(m)
    for p in mesh.polygons:
        p.use_smooth = False

    arr = bpy.data.objects.new("Megapack_Battery_Array", mesh)
    group.objects.link(arr)
    arr.parent = mp_root
    arr.matrix_parent_inverse = mp_root.matrix_world.inverted()
    bpy.context.view_layer.update()

    assert bpy.ops.wm.save_as_mainfile(filepath="/Users/mingd1n/Elonomy/Elonomy-Orbit.blend", compress=True) == {"FINISHED"}
    print(f"UPDATED Megapack to {rows}x{cols} large rectangular battery cabinets ({len(mesh.polygons)} polys) and saved Elonomy-Orbit.blend")


if __name__ == "__main__":
    main()
