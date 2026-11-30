import * as THREE from "three";

// Outer rim of the Blender terrain, with Blender's Y converted to glTF's -Z.
const rim = [[-360, 570], [-332, 603], [770, 603], [839, 552], [839, -647],
  [782, -694], [-310, -694], [-360, -642]].map(([x, z]) => new THREE.Vector2(x, z));
const center = new THREE.Vector2(240, -45);
const rimPlanes = rim.map((point, index) => {
  const edge = rim[(index + 1) % rim.length].clone().sub(point);
  const inward = new THREE.Vector2(edge.y, -edge.x).normalize();
  return new THREE.Vector3(inward.x, inward.y, -inward.dot(point));
});

function desertGeometry() {
  const contour = rim.flatMap((point, index) => {
    const end = rim[(index + 1) % rim.length];
    const divisions = Math.ceil(point.distanceTo(end) / 34);
    return Array.from({ length: divisions }, (_, i) => point.clone().lerp(end, i / divisions));
  });
  const bands = [-1.2, 9, 22, 39, 61, 89, 124, 168, 223, 290, 372,
    475, 602, 753, 934, 1150, 1410, 1740, 2130, 2620, 3260, 4120, 5270, 6900, 9150, 12500];
  const vertices = [], faces = [];
  for (const distance of bands) {
    const rise = THREE.MathUtils.smoothstep(distance, 24, 520);
    const height = 4 + 18 * THREE.MathUtils.smoothstep(distance, 180, 2200);
    for (const point of contour) {
      const { x, y: z } = point.clone().addScaledVector(point.clone().sub(center).normalize(), distance);
      const ridges = .52 * Math.sin(x * .0032 + z * .0022)
        + .27 * Math.cos(x * .0072 - z * .0036 + Math.sin(z * .0052))
        + .14 * Math.sin(z * .011 + x * .010);
      // Meet the edge just below the Blender ground surface at 1.72.
      vertices.push(x, THREE.MathUtils.lerp(1.52, 2.8 + height * ridges, rise), z);
    }
  }
  const count = contour.length;
  for (let band = 0; band < bands.length - 1; band++) {
    for (let i = 0; i < count; i++) {
      const current = band * count + i;
      const next = band * count + (i + 1) % count;
      faces.push(current, current + count, next, next, current + count, next + count);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

const textureFiles = {
  earthDetail: "desert.webp",
  grassDetail: "grass.webp",
  concreteDetail: "concrete.webp",
  asphaltDetail: "asphalt.webp",
};
type SurfaceTextures = Record<keyof typeof textureFiles, THREE.IUniform<THREE.Texture>>;
type ShaderPatch = {
  name: string;
  uniforms?: Record<string, THREE.IUniform>;
  declarations: string;
  color?: string;
  normal?: string;
  roughness?: string;
};

function projectSurface(material: THREE.MeshStandardMaterial, patch: ShaderPatch) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, patch.uniforms);
    shader.vertexShader = `varying vec3 surfacePosition;\n${shader.vertexShader}`.replace(
      "#include <worldpos_vertex>",
      "#include <worldpos_vertex>\nsurfacePosition = (modelMatrix * vec4(transformed, 1.0)).xyz;",
    );
    shader.fragmentShader = `varying vec3 surfacePosition;\n${patch.declarations}\n${shader.fragmentShader}`;
    for (const [chunk, source] of Object.entries({
      color_fragment: patch.color, roughnessmap_fragment: patch.roughness, normal_fragment_maps: patch.normal,
    })) {
      if (source) shader.fragmentShader = shader.fragmentShader.replace(`#include <${chunk}>`, `#include <${chunk}>\n${source}`);
    }
  };
  material.customProgramCacheKey = () => patch.name;
}

const groundVariation = /* glsl */ `
  float groundHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float groundVariation(vec2 p) {
    vec2 cell = floor(p);
    vec2 uv = fract(p);
    uv = uv * uv * (3.0 - 2.0 * uv);
    return mix(mix(groundHash(cell), groundHash(cell + vec2(1.0, 0.0)), uv.x),
      mix(groundHash(cell + vec2(0.0, 1.0)), groundHash(cell + 1.0), uv.x), uv.y);
  }
`;

const earth = groundVariation + /* glsl */ `
  uniform sampler2D earthDetail;
  vec3 desertGround(vec2 p) {
    vec2 geology = (p + p.yx * vec2(.35, -.35)) * vec2(.0032, .0016);
    float strata = groundVariation(geology + 13.0);
    float fans = groundVariation(geology * 2.6 + 21.0);
    float folds = texture2D(earthDetail, (p + vec2(650.0, 204.0)) * .0038).r;
    float stones = texture2D(earthDetail, p * .045).r;
    float patina = smoothstep(.12, .88, .52 * strata + .28 * fans + .20 * folds);
    // Clean, bright architectural-model pale warm alabaster / light stone shell.
    return mix(vec3(.82, .835, .848), vec3(.935, .94, .946), patina) * mix(.965, 1.025, stones);
  }
`;

function campusSurface(material: THREE.MeshStandardMaterial, textures: SurfaceTextures) {
  projectSurface(material, {
    name: "campus",
    uniforms: { ...textures, campusRim: { value: rimPlanes } },
    declarations: earth + /* glsl */ `
      uniform sampler2D grassDetail;
      uniform sampler2D concreteDetail;
      uniform sampler2D asphaltDetail;
      uniform vec3 campusRim[${rim.length}];
    `,
    color: /* glsl */ `
      vec3 original = diffuseColor.rgb;
      vec2 p = surfacePosition.xz;
      float grass = smoothstep(.014, .042, original.g - original.r) * smoothstep(.02, .05, original.g - original.b);
      float paved = smoothstep(.033, .11, original.g) * (1.0 - smoothstep(.36, .63, original.g));
      float asphalt = 1.0 - smoothstep(.034, .079, max(max(original.r, original.g), original.b));
      float blades = texture2D(grassDetail, p * .085).r;
      float meadow = .65 * groundVariation(p * .010 + 37.0) + .35 * groundVariation(p * .032);
      float greening = smoothstep(.18, .82, meadow);
      // Clean, bright sage-mint minimalist lawn palette.
      vec3 grassColor = mix(vec3(.56, .74, .59), vec3(.69, .84, .68), greening);
      grassColor *= .93 + .09 * blades + .05 * meadow;
      float grit = texture2D(asphaltDetail, p * .15).r;
      float concrete = texture2D(concreteDetail, p * .082).r;
      vec3 madeGround = original * mix(1.0, .74 + .40 * concrete, paved);
      madeGround = mix(madeGround, original * (.52 + .36 * grit), asphalt);
      float boundary = 1e5;
      for (int i = 0; i < ${rim.length}; i++) {
        boundary = min(boundary, dot(campusRim[i], vec3(p, 1.0)));
      }
      float blend = smoothstep(2.0, 42.0, boundary + 16.0 * (groundVariation(p * .048) - .5));
      vec3 sand = desertGround(p);
      vec3 bank = mix(sand, grassColor, blend);
      float seam = (1.0 - smoothstep(.15, 2.0, boundary)) * smoothstep(1.24, 1.49, surfacePosition.y);
      diffuseColor.rgb = mix(mix(madeGround, bank, grass), sand, seam);
    `,
    normal: /* glsl */ `
      // Shade the exposed soil at the join like the surrounding terrain.
      normal = normalize(mix(normal, viewMatrix[1].xyz, seam));
    `,
  });
}

function concreteSurface(material: THREE.MeshStandardMaterial, texture: THREE.IUniform<THREE.Texture>, metal: boolean) {
  material.metalness = metal ? 1 : 0;
  material.roughness = metal ? .42 : .79;
  projectSurface(material, {
    name: metal ? "satin-alloy" : "cast-concrete",
    uniforms: { buildingDetail: texture },
    declarations: "uniform sampler2D buildingDetail;",
    color: /* glsl */ `
      vec3 p = surfacePosition;
      // Cast panels have a dominant plane. One grain lookup is enough for these walls and slabs.
      vec3 axis = abs(cross(dFdx(p), dFdy(p)));
      vec2 surfaceUv = axis.y >= max(axis.x, axis.z) ? p.xz : vec2(axis.x > axis.z ? p.z : p.x, p.y);
      float grain = texture2D(buildingDetail, surfaceUv * ${metal ? "vec2(.055, .14)" : ".064"}).r;
      diffuseColor.rgb *= ${metal ? ".86 + .22 * grain" : ".92 + .13 * grain"};
    `,
    roughness: /* glsl */ `
      roughnessFactor = clamp(roughnessFactor + (grain - .5) * .10, ${metal ? ".29, .62" : ".68, .94"});
    `,
  });
}

function plantedSurface(material: THREE.MeshStandardMaterial, texture: THREE.IUniform<THREE.Texture>) {
  projectSurface(material, {
    name: "planted-ground",
    uniforms: { grassDetail: texture },
    declarations: groundVariation + "uniform sampler2D grassDetail;",
    color: /* glsl */ `
      float tufts = texture2D(grassDetail, surfacePosition.xz * .065).r;
      float patches = groundVariation(surfacePosition.xz * .048);
      vec3 cleanLawn = mix(vec3(.58, .75, .60), vec3(.70, .84, .69), patches);
      diffuseColor.rgb = cleanLawn * (.94 + .09 * tufts);
    `,
  });
}

function waterSurface(material: THREE.MeshStandardMaterial, seconds: THREE.IUniform<number>) {
  material.roughness = .16;
  material.color.setRGB(.54, .77, .89);
  projectSurface(material, {
    name: "estuary-and-lakes",
    uniforms: { rippleTime: seconds },
    declarations: groundVariation + "uniform float rippleTime;",
    color: /* glsl */ `
      vec2 p = surfacePosition.xz;
      float current = groundVariation(p * vec2(.033, .057));
      diffuseColor.rgb *= .85 + .23 * current;
    `,
    roughness: /* glsl */ `
      vec2 gust = vec2(current, groundVariation(p * .082 + 29.0));
      vec2 waveUV = vec2(dot(p, vec2(.34, .91)), dot(p, vec2(.62, -.22))) + 7.0 * gust;
      float waveFade = 1.0 - smoothstep(.65, 2.2, length(fwidth(waveUV)));
      roughnessFactor = mix(.31, roughnessFactor, waveFade);
    `,
    normal: /* glsl */ `
      vec2 wave = cos(waveUV + rippleTime * vec2(.56, -.39));
      vec3 ripple = vec3(.061 * wave.x + .018 * wave.y, 0.0, .046 * wave.y - .023 * wave.x);
      normal = normalize(normal + mat3(viewMatrix) * ripple * waveFade);
    `,
  });
}

const vehicles = new Set(["model_3", "model_y", "cybertruck", "semi", "cybercab", "robovan", "roadster"]);
const carPaints = /^(carpaint|material_2125780326|material_2125780493|semi_pearl_white|semi_trailer_white|robovan brushed pearl body|megapack_white_shell)$/;

function productOf(obj: THREE.Object3D): string | undefined {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (typeof cur.userData.product_id === "string") return cur.userData.product_id;
    cur = cur.parent;
  }
  return undefined;
}

function tuneFinish(material: THREE.MeshStandardMaterial, product?: string) {
  const name = material.name.toLowerCase();
  const isVehicle = product !== undefined && vehicles.has(product);

  if (/^(tower weathered gray structural steel|tower galvanized guard rails|rocket brushed stainless shell|rocket dark brushed circumferential joints|cybertruck \| brushed body)$/.test(name)) {
    material.metalness = 1;
    material.roughness = name.includes("joints") ? .41 : .32;
    if (name === "tower weathered gray structural steel") material.color.setRGB(.44, .48, .51);
    if (name === "tower galvanized guard rails") material.color.setRGB(.52, .55, .58);
    return;
  }
  if (/^(tower black service truss|tower safety amber|rocket matte dark exterior thermal panels)$/.test(name)) {
    material.metalness = 0;
    material.roughness = name.includes("thermal") ? .77 : .49;
    return;
  }
  if (isVehicle && /^(tire_?rubber|tire_material|rubber_rough|semi_trailer_tire|cybertruck \| rubber)/.test(name)) {
    material.metalness = 0;
    material.roughness = Math.max(material.roughness, .82);
    if (material instanceof THREE.MeshPhysicalMaterial) material.clearcoat = 0;
    return;
  }
  if (isVehicle && /(glass|window|windshield|glazing|material_2125773440)/.test(name)) {
    material.metalness = 0;
    material.roughness = .12;
    if (material instanceof THREE.MeshPhysicalMaterial) material.clearcoat = .25;
    return;
  }
  if (carPaints.test(name) || (product === "cybercab" && name.startsWith("tripo_mat_"))) {
    material.metalness = 0;
    material.roughness = product === "cybercab" ? .40 : .33;
    if (material instanceof THREE.MeshPhysicalMaterial) {
      material.clearcoat = product === "cybercab" ? .59 : .84;
      material.clearcoatRoughness = .13;
    }
    return;
  }
  if (product === "roadster" && name === "model") {
    material.color.set("#232e38");
    material.roughness = .31;
    return;
  }
  if (/^(dirty_chrome|chrome|semi_trailer_alloy|semi_aero_wheel|tire_rims|robovan polished mid-body strips|spacecraft metallic thermal foil|ai1 gold mli)$/.test(name)) {
    material.metalness = 1;
    material.roughness = THREE.MathUtils.clamp(material.roughness, .19, .32);
  } else if (product === "starship" && name === "starship" && material.roughnessMap) {
    // Keep the hull's packed map, including its darker thermal tiles.
    material.roughness = .67;
  }
}

export function makeLandscape(anisotropy: number) {
  let disposed = false;
  const neutral = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  neutral.needsUpdate = true;
  const maps = new Set<THREE.Texture>([neutral]);
  const textures: SurfaceTextures = {
    earthDetail: { value: neutral }, grassDetail: { value: neutral },
    concreteDetail: { value: neutral }, asphaltDetail: { value: neutral },
  };
  const loader = new THREE.TextureLoader();
  const entries = Object.entries(textureFiles) as [keyof SurfaceTextures, string][];
  const ready = Promise.allSettled(entries.map(async ([key, file]) => {
    const texture = await loader.loadAsync(`/scene/materials/${file}`);
    if (disposed) {
      texture.dispose();
      return;
    }
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(8, anisotropy);
    textures[key].value = texture;
    maps.add(texture);
  }));

  const terrainMaterial = new THREE.MeshStandardMaterial({ roughness: .94 });
  projectSurface(terrainMaterial, {
    name: "desert", uniforms: { earthDetail: textures.earthDetail }, declarations: earth,
    color: "diffuseColor.rgb = desertGround(surfacePosition.xz);",
  });
  const terrain = new THREE.Mesh(desertGeometry(), terrainMaterial);
  terrain.name = "Desert surrounding the campus";
  terrain.receiveShadow = true;
  const seconds = { value: 0 };

  return {
    terrain, ready, seconds,
    style(root: THREE.Object3D) {
      const processed = new Set<THREE.Material>();
      root.traverse(obj => {
        if (!(obj instanceof THREE.Mesh)) return;
        const product = productOf(obj);
        for (const material of Array.isArray(obj.material) ? obj.material : [obj.material]) {
          if (!(material instanceof THREE.MeshStandardMaterial) || processed.has(material)) continue;
          processed.add(material);
          const name = material.name;
          if (name === "Campus surface colors") campusSurface(material, textures);
          else if (/^(Coastal dark green-blue water|Shallow estuary water)/.test(name)) waterSurface(material, seconds);
          else if (/^(Brown-green marsh|Salt marsh foliage|Terafab landscaped site|Gigafactory roof garden)/.test(name)) {
            plantedSurface(material, textures.grassDetail);
          } else if (/^(Colossus TPO weathered roof|Colossus eggshell wall|Colossus warm-gray tilt-up|Colossus and Gigafactory gray concrete|Gigafactory mid-gray \| Concrete|Cast concrete|Launch platform gray concrete|Roof walkway|Roof identification panels|Terafab gray tilt-up|Terafab gray site gravel)/.test(name)) {
            concreteSurface(material, textures.concreteDetail, false);
          } else if (/^(Terafab pale gray alloy roof|Colossus aged rooftop sheet aluminum|Roof trim)/.test(name)) {
            concreteSurface(material, textures.concreteDetail, true);
          } else {
            tuneFinish(material, product);
          }
        }
      });
    },
    dispose() {
      disposed = true;
      terrain.geometry.dispose();
      terrainMaterial.dispose();
      for (const texture of maps) texture.dispose();
    },
  };
}

export function outdoorSky(night: boolean, sun: THREE.Vector3) {
  const width = 256, height = 128;
  const values = new Uint16Array(width * height * 4);
  const horizon = new THREE.Color(night ? "#253953" : "#d0dbe5");
  const zenith = new THREE.Color(night ? "#071225" : "#7a95b1");
  const ground = new THREE.Color(night ? "#151d29" : "#71787f");
  const sunColor = new THREE.Color(night ? "#86a9ff" : "#fff7e8");
  const color = new THREE.Color();
  const azimuth = Math.atan2(sun.z, sun.x);
  const columns = Array.from({ length: width }, (_, x) => {
    const heading = ((x + .5) / width - .5) * (2 * Math.PI);
    const facing = Math.cos(heading), side = Math.sin(heading);
    return {
      sun: facing * sun.x + side * sun.z,
      key: Math.exp((Math.cos(heading - azimuth - .18) - 1) * 5.2),
      rim: Math.exp((Math.cos(heading - azimuth + 2.35) - 1) * 7.0),
    };
  });
  for (let y = 0; y < height; y++) {
    const angle = ((y + .5) / height - .5) * Math.PI;
    const elevation = Math.sin(angle), radius = Math.cos(angle);
    color.copy(horizon).lerp(elevation > 0 ? zenith : ground, 1 - Math.exp(-3.3 * Math.abs(elevation)));
    // Two finite light strips give polished surfaces highlights and a darker reflection between them.
    const key = Math.exp(-Math.pow((angle - .43) * 8.2, 2)) * (night ? .34 : 1.32);
    const rim = Math.exp(-Math.pow((angle - .27) * 11.0, 2)) * (night ? .27 : .91);
    for (let x = 0; x < width; x++) {
      const column = columns[x];
      const sunAngle = radius * column.sun + elevation * sun.y - 1;
      const glare = Math.exp(sunAngle * 108) * (night ? .25 : 2.65);
      const warm = key * column.key + glare;
      const cool = rim * column.rim;
      const i = (y * width + x) * 4;
      values[i] = THREE.DataUtils.toHalfFloat(color.r + sunColor.r * warm + .69 * cool);
      values[i + 1] = THREE.DataUtils.toHalfFloat(color.g + sunColor.g * warm + .88 * cool);
      values[i + 2] = THREE.DataUtils.toHalfFloat(color.b + sunColor.b * warm + cool);
      values[i + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  const texture = new THREE.DataTexture(values, width, height, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.LinearSRGBColorSpace;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return { texture, horizon };
}
