"""Give X_Platform a high-contrast obsidian 3D badge backing and crisp white raised X logo."""
import math
import bmesh
import bpy


def make_mat(name, color, rough=0.25, metal=0.15, clearcoat=0.0, emission=0.0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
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
    else:
        bsdf.inputs["Emission Strength"].default_value = 0.0
    return mat


def add_rounded_disc(group, parent, name, radius, thickness, z_center, mat, segments=48, bevel=1.2):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=thickness,
    )
    for v in bm.verts:
        v.co.z += z_center
    if bevel > 0:
        bmesh.ops.bevel(
            bm,
            geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 0.01],
            offset=bevel,
            segments=3,
            affect="EDGES",
            clamp_overlap=True,
        )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    group.objects.link(obj)
    obj.parent = parent
    return obj


def main():
    root = bpy.data.objects["X_Platform"]
    group = root.users_collection[0]

    # Remove old badge parts if re-running
    for child in list(root.children):
        if child.name.startswith("X_Badge_"):
            bpy.data.objects.remove(child, do_unlink=True)

    # High-contrast materials: deep obsidian glossy medallion + crisp pure white raised X + metallic silver bezel
    obsidian = make_mat("X_Obsidian_Badge", (0.025, 0.028, 0.036), rough=0.18, metal=0.25, clearcoat=0.85)
    bezel = make_mat("X_Silver_Bezel", (0.28, 0.32, 0.38), rough=0.22, metal=0.85, clearcoat=0.4)
    pure_white = make_mat("X_Pure_White_Logo", (0.98, 0.99, 1.0), rough=0.18, metal=0.05, emission=0.45)
    accent_ring = make_mat("X_Accent_Cyan", (0.08, 0.58, 0.85), rough=0.25, metal=0.35, emission=0.35)
    dark_label = make_mat("X_Dark_Label", (0.08, 0.10, 0.14), rough=0.32, metal=0.20)

    # Solid 3D circular medallion behind the X strokes (which live around z=0, radius ~30)
    add_rounded_disc(group, root, "X_Badge_Backplate", radius=42.0, thickness=5.4, z_center=-4.8, mat=obsidian, bevel=1.3)
    add_rounded_disc(group, root, "X_Badge_Bezel", radius=44.2, thickness=3.6, z_center=-5.6, mat=bezel, bevel=0.8)

    # Upgrade existing X strokes, arcs, and text for crisp readability on bright & dark skies
    for child in root.children:
        if child.name.startswith("X_Badge_"):
            continue
        if child.name.startswith("X beveled") or child.name.startswith("X diagonal") or child.name.startswith("X hollow"):
            child.data.materials.clear()
            child.data.materials.append(pure_white)
            # Nudge X strokes slightly forward so they sit crisply proud of the obsidian disc
            if child.location.z < 0.5:
                child.location.z = 0.8
        elif child.name.startswith("X_Platform display arc"):
            child.data.materials.clear()
            child.data.materials.append(accent_ring)
        elif child.name == "X PLATFORM":
            child.data.materials.clear()
            child.data.materials.append(dark_label)
            child.location.y = -50.5
            child.location.z = 0.0

    bpy.context.view_layer.update()
    assert bpy.ops.wm.save_as_mainfile(filepath="/Users/mingd1n/Elonomy/Elonomy-Orbit.blend", compress=True) == {"FINISHED"}
    print("UPDATED X_Platform badge and saved Elonomy-Orbit.blend")


if __name__ == "__main__":
    main()
