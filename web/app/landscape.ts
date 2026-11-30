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
  projectSurface(material, {
    name: metal ? "weathered-alloy" : "industrial-concrete",
    uniforms: { buildingDetail: texture },
    declarations: "uniform sampler2D buildingDetail;",
    color: /* glsl */ `
      vec3 p = surfacePosition;
      vec3 axis = abs(normalize(cross(dFdx(p), dFdy(p))));
      axis *= axis;
      axis /= max(.01, axis.x + axis.y + axis.z);
      vec3 coords = p * ${metal ? "vec3(.059, .11, .19)" : ".081"};
      float grain = dot(axis, vec3(texture2D(buildingDetail, coords.zy).r,
        texture2D(buildingDetail, coords.xz).r, texture2D(buildingDetail, coords.xy).r));
      float weathering = texture2D(buildingDetail, p.xz * .014 + vec2(.37, .64)).r;
      diffuseColor.rgb *= ${metal ? ".71 + .18 * grain + .18 * weathering" : ".54 + .45 * grain + .22 * weathering"};
    `,
    roughness: /* glsl */ `
      roughnessFactor = clamp(roughnessFactor + (grain - .5) * ${metal ? ".32" : ".2"}, .24, .95);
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

const glossyProducts = new Set([
  "model_3", "model_y", "cybertruck", "semi", "cybercab", "robovan", "roadster",
  "supercharger", "starship", "starship_hls", "falcon_9", "falcon_heavy",
  "starlink", "starlink_mobile", "starmind", "optimus", "powerwall", "megapack",
  "x_platform", "tesla_ai_chip", "telepathy_n1", "neuralink_r1", "ai5", "fsd_supervised",
]);
const roughProducts = new Set(["colossus", "gigafactory", "terafab", "moon", "prufrock", "boring_loop"]);

function productOf(obj: THREE.Object3D): string | undefined {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (typeof cur.userData.product_id === "string") return cur.userData.product_id;
    cur = cur.parent;
  }
  return undefined;
}

function polishHeroMaterial(material: THREE.MeshStandardMaterial, product: string) {
  const n = material.name.toLowerCase();
  // Keep tires, rubber, asphalt, and concrete bases realistically matte.
  if (/(tire|tyre|rubber|tread|matte|concrete|plinth|gravel|soil|terrain|asphalt|vent|frame|chassis)/.test(n)) {
    material.envMapIntensity = Math.min(material.envMapIntensity, 0.65);
    return;
  }
  // Glass / windshields: crisp mirror-like reflections
  if (/(glass|window|windshield|glaz|visor)/.test(n)) {
    material.roughness = Math.min(material.roughness, 0.08);
    material.metalness = Math.max(material.metalness, 0.22);
    material.envMapIntensity = 2.2;
    return;
  }
  // Stainless steel / metallic rockets, Cybertruck, rims, satellite arrays
  const isMetalHero = product === "cybertruck" || product === "starship" || product === "falcon_9" ||
    product === "falcon_heavy" || product === "starlink" || product === "starlink_mobile" ||
    product === "starmind" || /(metal|steel|chrome|alloy|silver|rim|disk|aluminum|solar|panel)/.test(n);
  if (isMetalHero && material.metalness >= 0.25) {
    material.roughness = Math.max(0.11, Math.min(material.roughness * 0.68, 0.26));
    material.metalness = Math.max(material.metalness, 0.72);
    material.envMapIntensity = 2.0;
  } else {
    // Smooth automotive clearcoat / glossy aerospace shell finish (no plastic look)
    material.roughness = Math.max(0.12, Math.min(material.roughness * 0.65, 0.26));
    material.metalness = Math.max(material.metalness, 0.16);
    material.envMapIntensity = 1.65;
  }
  if (material instanceof THREE.MeshPhysicalMaterial) {
    material.clearcoat = Math.max(material.clearcoat, 0.65);
    material.clearcoatRoughness = Math.min(material.clearcoatRoughness || 0.18, 0.14);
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
          } else if (/^(Colossus TPO weathered roof|Colossus eggshell wall|Colossus warm-gray tilt-up|Colossus and Gigafactory gray concrete|Cast concrete|Launch platform gray concrete|Roof walkway|Roof identification panels|Terafab gray tilt-up|Terafab gray site gravel)/.test(name)) {
            concreteSurface(material, textures.concreteDetail, false);
          } else if (/^(Terafab pale gray alloy roof|Colossus aged rooftop sheet aluminum|Roof trim)/.test(name)) {
            concreteSurface(material, textures.concreteDetail, true);
          } else if (product && glossyProducts.has(product)) {
            polishHeroMaterial(material, product);
          } else if (product && roughProducts.has(product)) {
            material.envMapIntensity = Math.min(material.envMapIntensity, 0.72);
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
  const horizon = new THREE.Color(night ? "#313e58" : "#edf1f5");
  const zenith = new THREE.Color(night ? "#071225" : "#b9d2ea");
  const ground = new THREE.Color(night ? "#191e26" : "#e3e6ea");
  const sunColor = new THREE.Color(night ? "#86a9ff" : "#fff7e8");
  const color = new THREE.Color();
  const direction = new THREE.Vector3();
  for (let y = 0; y < height; y++) {
    const angle = ((y + .5) / height - .5) * Math.PI;
    const elevation = Math.sin(angle);
    for (let x = 0; x < width; x++) {
      const heading = ((x + .5) / width - .5) * (2 * Math.PI);
      direction.set(Math.cos(angle) * Math.cos(heading), elevation, Math.cos(angle) * Math.sin(heading));
      color.copy(horizon).lerp(elevation > 0 ? zenith : ground, 1 - Math.exp(-4 * Math.abs(elevation)));
      // Studio/outdoor HDR reflection bands so cars, stainless rockets, and satellites catch crisp specular highlights.
      const horizonBand = Math.exp(-Math.pow((elevation - 0.14) * 9.5, 2)) * (night ? 0.14 : 0.42);
      const studioKey = Math.exp(-Math.pow((elevation - 0.58) * 4.5, 2)) * (night ? 0.08 : 0.34);
      const glare = Math.exp((direction.dot(sun) - 1) * 42) * (night ? .18 : 1.85);
      const sunCore = Math.exp((direction.dot(sun) - 1) * 260) * (night ? .35 : 3.4);
      color.r += sunColor.r * (glare + sunCore) + horizonBand + studioKey * 0.96;
      color.g += sunColor.g * (glare + sunCore) + horizonBand + studioKey * 0.99;
      color.b += sunColor.b * (glare + sunCore) + horizonBand + studioKey * 1.05;
      const i = (y * width + x) * 4;
      values[i] = THREE.DataUtils.toHalfFloat(color.r);
      values[i + 1] = THREE.DataUtils.toHalfFloat(color.g);
      values[i + 2] = THREE.DataUtils.toHalfFloat(color.b);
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
