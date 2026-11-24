"""Keep geometry intact and convert large embedded GLB textures to browser-friendly WebP."""
from io import BytesIO
import json
from pathlib import Path
import struct
import sys

from PIL import Image


def compact(source: Path, destination: Path) -> None:
    with source.open("rb") as stream:
        magic, version, _, length, kind = struct.unpack("<4sIII4s", stream.read(20))
        assert (magic, version, kind) == (b"glTF", 2, b"JSON")
        model = json.loads(stream.read(length))
        length, kind = struct.unpack("<I4s", stream.read(8))
        assert kind == b"BIN\0"
        original = stream.read(length)

    data = bytearray()
    images = {image["bufferView"]: image for image in model.get("images", []) if "bufferView" in image}
    encoded = set()
    for i, image in enumerate(model.get("images", [])):
        image["image_index"] = i
    for i, view in enumerate(model["bufferViews"]):
        assert view.get("buffer", 0) == 0
        offset = view.get("byteOffset", 0)
        chunk = original[offset:offset + view["byteLength"]]
        image = images.get(i)
        if image and image["mimeType"] in {"image/png", "image/jpeg"} and len(chunk) > 12_000:
            with Image.open(BytesIO(chunk)) as texture:
                target = BytesIO()
                texture.save(target, format="WEBP", quality=84, method=5, exact=True)
            if len(target.getbuffer()) < len(chunk) * .93:
                encoded.add(image["image_index"])
                image["mimeType"] = "image/webp"
                chunk = target.getvalue()
        view["byteOffset"] = len(data)
        view["byteLength"] = len(chunk)
        data.extend(chunk)
        data.extend(b"\0" * (-len(data) % 4))
    for image in model.get("images", []):
        image.pop("image_index")
    if encoded:
        for texture in model.get("textures", []):
            if texture.get("source") in encoded:
                texture.setdefault("extensions", {})["EXT_texture_webp"] = {"source": texture.pop("source")}
        for field in ["extensionsUsed", "extensionsRequired"]:
            model.setdefault(field, []).append("EXT_texture_webp")
    model["buffers"][0]["byteLength"] = len(data)
    header = json.dumps(model, separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    total = 12 + 8 + len(header) + 8 + len(data)
    with destination.open("wb") as stream:
        stream.write(struct.pack("<4sIII4s", b"glTF", 2, total, len(header), b"JSON"))
        stream.write(header)
        stream.write(struct.pack("<I4s", len(data), b"BIN\0"))
        stream.write(data)
    print(f"GLB {source.stat().st_size:,} → {total:,} bytes, {len(encoded)} WebP textures")


if __name__ == "__main__":
    compact(Path(sys.argv[1]), Path(sys.argv[2]))
