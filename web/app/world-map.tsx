"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { byId, catalog, catalogProductId, groups, starbaseSites, type Group } from "../lib/catalog";
import { Box } from "lucide-react";
import { makeLandscape, makeSunBeacon, outdoorSky } from "./landscape";
import { makeFlightDemo } from "./flight-demo";
import { LoadingScreen } from "./loading-screen";

type Theme = "day" | "night";
type CameraSpec = { position: [number, number, number]; target: [number, number, number]; verticalFov: number; cameraAspect: number };
type Hover = { id: string; x: number; y: number };
type MapStatus = "loading" | "ready" | "fallback";
type Orbit = { object: THREE.Object3D; origin: THREE.Vector3; orientation: THREE.Quaternion; spin: boolean; x: number; y: number; bob: number; seconds: number };
type TagBounds = { left: number; top: number; right: number; bottom: number };

export type MapControls = { zoom: (amount: number) => void; reset: () => void; locate: (id: string) => boolean; launchStarship: () => void };
type Props = {
  theme: Theme;
  paused: boolean;
  group: Group | "all";
  selected: string | null;
  previews: Record<string,string>;
  onOpen: (id: string | null) => void;
  onStatus: (status: MapStatus, nodes?: string[]) => void;
};

const anchorPriority: Record<string, string> = {
  colossus: "Colossus", telepathy_n1: "Neuralink_Brain", supercharger: "Supercharger",
  starship: "Starship", starlink: "Starlink_Satellite",
};
const titles: Record<string,string> = {
  telepathy_n1: "Neuralink", tesla_ai_chip: "Tesla AI 芯片", supercharger: "超级充电站",
  boring_loop: "Boring Loop", moon: "月球", fsd_supervised: "FSD", neuralink_r1: "R1 手术机器人",
  starship_hls: "HLS 着陆器", starlink_mobile: "Starlink 直连",
};
const tagOrder = [...new Set(["starbase", "megapack", "moon", "cybercab", "boring_loop", "colossus",
  "terafab", "gigafactory", "x_platform", "telepathy_n1", "tesla_ai_chip", ...catalog.map(product => product.id)])];

export const WorldMap = forwardRef<MapControls, Props>(function WorldMap(props, ref) {
  const mount = useRef<HTMLDivElement>(null);
  const markerLayer = useRef<HTMLDivElement>(null);
  const tagRefs = useRef(new Map<string, HTMLButtonElement>());
  const current = useRef(props);
  current.current = props;
  const engine = useRef<MapControls>(null);
  const [phase, setPhase] = useState<MapStatus>("loading");
  const [percent, setPercent] = useState(0);
  const [hover, setHover] = useState<Hover | null>(null);
  const [labels, setLabels] = useState<string[]>([]);

  useImperativeHandle(ref, () => ({
    zoom: factor => engine.current?.zoom(factor),
    reset: () => engine.current?.reset(),
    locate: id => engine.current?.locate(id) ?? false,
    launchStarship: () => engine.current?.launchStarship(),
  }), []);

  useEffect(() => {
    const region = mount.current;
    const labelArea = markerLayer.current;
    if (!region || !labelArea) return;
    let wrapper: THREE.WebGLRenderer;
    try {
      wrapper = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        // Keep thin surfaces distinct while the camera can see the distant terrain.
        logarithmicDepthBuffer: true,
      });
    } catch {
      setPhase("fallback");
      current.current.onStatus("fallback");
      return;
    }
    const renderer = wrapper;
    const baseDpr = Math.min(window.devicePixelRatio || 1, 1.35);
    const interactDpr = Math.min(window.devicePixelRatio || 1, 1.0);
    let currentDpr = baseDpr;
    renderer.setPixelRatio(currentDpr);
    renderer.setClearColor(0, 0);
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.17;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.className = "three-canvas";
    renderer.domElement.setAttribute("aria-label", "可旋转的 3D 园区地图");
    region.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(27, 16/9, 5, 14500);
    camera.position.set(-850, 1480, 1900);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(245, 43, -66);
    controls.enableDamping = true;
    controls.dampingFactor = .10;
    controls.enablePan = true;
    controls.zoomSpeed = .92;
    controls.rotateSpeed = .57;
    controls.minDistance = 105;
    controls.maxDistance = 4550;
    controls.maxPolarAngle = Math.PI*.49;
    controls.update();

    const sun = new THREE.DirectionalLight("#fff8eb", 3.15);
    sun.position.set(-540, 740, 620);
    sun.target.position.set(200, 0, 15);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -1000;
    sun.shadow.camera.right = 1000;
    sun.shadow.camera.top = 1000;
    sun.shadow.camera.bottom = -1000;
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 2400;
    sun.shadow.bias = -.00017;
    sun.shadow.normalBias = .46;
    sun.shadow.autoUpdate = false;
    const sky = new THREE.HemisphereLight("#eef6ff", "#c4ceda", 1.05);
    const fill = new THREE.DirectionalLight("#fff3dc", .88);
    fill.position.set(1450, 760, -1650);
    scene.add(sun, sun.target, sky, fill);
    const washes = [[-135,78,420],[213,85,430],[438,65,509],[30,105,118],[243,130,-204],[511,75,295],[82,109,-575]].map(([x,y,z]) => {
      const light = new THREE.PointLight("#ffba61", 0, 220, 2);
      light.position.set(x,y,z);
      scene.add(light);
      return light;
    });
    const distantSunPos = new THREE.Vector3(2450, 1380, -3900);
    const distantSunDir = distantSunPos.clone().sub(sun.target.position).normalize();
    const sunBeacon = makeSunBeacon(distantSunPos);
    scene.add(sunBeacon.sprite);
    const skies = { day: outdoorSky(false, distantSunDir), night: outdoorSky(true, distantSunDir) };
    const haze = new THREE.Fog(skies.day.horizon, 5600, 16500);
    const landscape = makeLandscape(renderer.capabilities.getMaxAnisotropy());

    const roots = new Map<string, THREE.Object3D>();
    const pickGroups: { id: string; group: Group; box: THREE.Box3; meshes: THREE.Mesh[] }[] = [];
    const orbits: Orbit[] = [];
    const orbitOffset = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const spin = new THREE.Quaternion();
    let flight: ReturnType<typeof makeFlightDemo>;
    const tagCache = new Map<string, { x: number; y: number; show: boolean }>();
    const tagSizes = new Map<HTMLButtonElement, { width: number; height: number }>();
    let restoreDprTimer: ReturnType<typeof setTimeout> | undefined;
    let needsRender = true;
    let alive = true;
    let frame = 0;
    let width = 0;
    let height = 0;
    let labelTop = 0;
    let labelHeight = 0;
    let seconds = 0;
    let previous = performance.now();
    let loaded: THREE.Group | undefined;
    let home: CameraSpec | undefined;
    let mode: Theme | undefined;
    let drag = false;
    let travelled = 0;
    let down: { x: number; y: number } | undefined;
    let lastPick = 0;
    let focus: { position: THREE.Vector3; target: THREE.Vector3 } | undefined;
    const clickRay = new THREE.Raycaster();
    const anchor = new THREE.Vector3();
    const projected = new THREE.Vector3();
    const uv = new THREE.Vector2();
    const canvas = renderer.domElement;
    const invalidate = () => { needsRender = true; };
    controls.addEventListener("change", invalidate);
    void landscape.ready.then(invalidate);

    function setInteractiveResolution(active: boolean) {
      if (restoreDprTimer) {
        clearTimeout(restoreDprTimer);
        restoreDprTimer = undefined;
      }
      const next = active ? interactDpr : baseDpr;
      if (next !== currentDpr) {
        currentDpr = next;
        renderer.setPixelRatio(currentDpr);
        if (width > 0 && height > 0) renderer.setSize(width, height, false);
        invalidate();
      }
    }
    const onControlsStart = () => setInteractiveResolution(true);
    const onControlsEnd = () => {
      if (restoreDprTimer) clearTimeout(restoreDprTimer);
      restoreDprTimer = setTimeout(() => setInteractiveResolution(false), 160);
    };
    controls.addEventListener("start", onControlsStart);
    controls.addEventListener("end", onControlsEnd);

    const updateSize = (reset = false) => {
      const w = Math.max(region.clientWidth, 1), h = Math.max(region.clientHeight, 1);
      width = w;
      height = h;
      labelTop = labelArea.offsetTop;
      labelHeight = Math.max(labelArea.clientHeight, 1);
      tagSizes.clear();
      const aspect = w / labelHeight;
      const vfov = home?.verticalFov ?? 27;
      const minimum = home?.cameraAspect ?? 16/9;
      // Preserve the mobile framing and use more of the wider desktop viewport.
      const framing = THREE.MathUtils.lerp(1, .875, THREE.MathUtils.smoothstep(aspect, 1.35, minimum));
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(vfov/2)) *
        Math.max(1, minimum/aspect) * framing)) * (aspect < 1 ? 1.035 : 1);
      camera.fov = Math.min(camera.fov, 76);
      // Extend the visible scene behind the bars while preserving the central framing.
      camera.setViewOffset(w, labelHeight, 0, -labelTop, w, h);
      renderer.setSize(w,h,false);
      invalidate();
      if (reset && home) {
        camera.position.fromArray(home.position);
        controls.target.fromArray(home.target);
        controls.update();
      }
    };
    const resize = new ResizeObserver(() => updateSize());
    resize.observe(region);
    updateSize();

    const draco = new DRACOLoader();
    draco.setDecoderPath("/scene/draco/");
    draco.setWorkerLimit(Math.min(4, Math.max(2, navigator.hardwareConcurrency || 2)));
    draco.preload();
    const gltf = new GLTFLoader().setDRACOLoader(draco);
    const controller = new AbortController();
    const fail = () => {
      if (!alive) return;
      setPhase("fallback");
      current.current.onStatus("fallback");
    };
    async function readModel() {
      try {
        const [config, file] = await Promise.all([
          fetch("/scene/camera.json", { signal: controller.signal }),
          fetch("/scene/campus.glb", { signal: controller.signal }),
        ]);
        if (!config.ok) throw new Error("场景参数不可用");
        if (!file.ok) throw new Error("地图资源不可用");
        home = await config.json();
        if (!alive) return;
        updateSize(true);
        const length = Number(file.headers.get("content-length"));
        const reader = file.body?.getReader();
        let binary: ArrayBuffer;
        if (reader && length > 0) {
          const chunks: Uint8Array[] = [];
          let received = 0;
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            received += value.byteLength;
            if (alive) setPercent(Math.min(99,Math.round(99*received/length)));
          }
          const joined = new Uint8Array(received);
          let offset = 0;
          for (const c of chunks) { joined.set(c,offset); offset += c.byteLength; }
          binary = joined.buffer;
        } else {
          reader?.releaseLock();
          binary = await file.arrayBuffer();
        }
        const data = await gltf.parseAsync(binary, "/scene/");
        if (!alive) {
          disposeModel(data.scene);
          return;
        }
        loaded = data.scene;
        landscape.style(loaded);
        loaded.updateMatrixWorld(true);
        loaded.traverse(obj => {
          const id = obj.userData.product_id;
          if (typeof id === "string" && byId[catalogProductId(id)]) {
            if (!roots.has(id) || anchorPriority[id] === obj.name) roots.set(id,obj);
          }
          if (typeof obj.userData.orbit_x === "number") {
            orbits.push({ object: obj, origin:obj.position.clone(), orientation:obj.quaternion.clone(),
              spin: /Starlink|Starmind/.test(obj.name), x:obj.userData.orbit_x, y:obj.userData.orbit_y,
              bob:obj.userData.orbit_bob, seconds:obj.userData.orbit_seconds });
          }
        });
        const starbase = starbaseSites.map(site => roots.get(site.id)).find(root => root !== undefined);
        if (starbase) roots.set("starbase",starbase);
        // The web overview uses one Starbase label in place of the old regional plaque.
        for (const decoration of roots.get("starbase_louisiana")?.children ?? []) {
          if (decoration.name.startsWith("STARBASE_LOUISIANA_")) decoration.visible = false;
        }
        const orbitSet = new Set<THREE.Object3D>(orbits.map(o => o.object));
        const groupedMeshes = new Map<string, THREE.Mesh[]>();
        loaded.traverse(obj => {
          let isOrbitChild = false;
          let p: THREE.Object3D | null = obj;
          while (p) {
            if (orbitSet.has(p)) { isOrbitChild = true; break; }
            p = p.parent;
          }
          if (!isOrbitChild) {
            obj.updateMatrix();
            obj.matrixAutoUpdate = false;
          }
          if (!(obj instanceof THREE.Mesh)) return;
          let parent: THREE.Object3D | null = obj;
          let product: string | undefined;
          let floating = false;
          while (parent) {
            if (!parent.visible) return;
            product ??= parent.userData.product_id;
            floating ||= typeof parent.userData.orbit_x === "number" ||
              parent.userData.product_id === "tesla_ai_chip" ||
              parent.name === "X_Platform" || parent.name === "Neuralink_Brain";
            parent = parent.parent;
          }
          if (product && byId[catalogProductId(product)]) {
            obj.userData.pickId = product;
            const list = groupedMeshes.get(product) ?? [];
            list.push(obj);
            groupedMeshes.set(product, list);
          }
          obj.castShadow = !floating && obj.name !== "Gravel_terrain";
          obj.receiveShadow = !floating;
        });
        for (const [id, meshes] of groupedMeshes) {
          const box = new THREE.Box3();
          for (const m of meshes) box.expandByObject(m);
          pickGroups.push({ id, group: byId[catalogProductId(id)]!.group, box, meshes });
        }
        landscape.terrain.updateMatrix();
        landscape.terrain.matrixAutoUpdate = false;
        scene.add(landscape.terrain, loaded);
        flight = makeFlightDemo(loaded, scene, () => {
          sun.shadow.needsUpdate = true;
          canvas.dataset.flight = flight?.playing ? "playing" : "idle";
          invalidate();
        });
        scene.fog = haze;
        mode = undefined;
        for (const obj of new Set(roots.values())) {
          const box = new THREE.Box3().setFromObject(obj);
          const center = box.getCenter(new THREE.Vector3());
          if (center.lengthSq()>0) {
            center.y = box.max.y+3;
            obj.userData.marker = obj.worldToLocal(center);
          }
        }
        sun.shadow.needsUpdate = true;
        setLabels(catalog.map(item => item.id).filter(id => roots.has(id)));
        setPhase("ready");
        current.current.onStatus("ready",[...roots.keys()]);
      } catch (error) {
        if (alive && !(error instanceof DOMException && error.name === "AbortError")) fail();
      }
    }
    void readModel();

    function take(id: string) {
      const root = roots.get(id);
      if (!root) return false;
      const area = new THREE.Box3().setFromObject(root);
      if (area.isEmpty()) return false;
      const at = area.getCenter(new THREE.Vector3());
      const size = area.getSize(new THREE.Vector3()).length();
      const view = camera.position.clone().sub(controls.target).normalize();
      const distance = Math.max(230, Math.min(1550, size * 2.7));
      focus = { target: at, position: at.clone().addScaledVector(view,distance) };
      return true;
    }
    engine.current = {
      locate: take,
      zoom(amount) {
        const offset = camera.position.clone().sub(controls.target);
        const distance = THREE.MathUtils.clamp(offset.length() * amount,controls.minDistance,controls.maxDistance);
        camera.position.copy(controls.target).add(offset.setLength(distance));
        controls.update();
      },
      reset() {
        if (home) focus = { position:new THREE.Vector3(...home.position), target:new THREE.Vector3(...home.target) };
      },
      launchStarship() {
        if (home && flight && !flight.playing) {
          this.reset();
          flight.start();
        }
      },
    };

    function light(theme: Theme) {
      if (theme===mode) return;
      mode=theme;
      const night=theme==="night";
      sun.color.set(night ? "#91afff" : "#fff8eb");
      sun.intensity = night ? .84 : 3.15;
      sky.color.set(night ? "#8799ca" : "#eef6ff");
      sky.groundColor.set(night ? "#233354" : "#c4ceda");
      sky.intensity = night ? .51 : 1.02;
      fill.color.set(night ? "#527bbc" : "#fff2da");
      fill.intensity=night ? .36 : .86;
      sunBeacon.sprite.visible = !night;
      scene.environmentIntensity=night ? .61 : .98;
      renderer.toneMappingExposure=night ? 1.06 : 1.08;
      if (loaded) {
        scene.background = scene.environment = skies[theme].texture;
        haze.color.copy(skies[theme].horizon);
      }
      for (const lamp of washes) lamp.intensity=night ? 138000 : 0;
      sun.shadow.needsUpdate=true;
      invalidate();
    }

    function measureTags() {
      const buttons = [...tagRefs.current.values()].filter(button => !tagSizes.has(button));
      for (const button of buttons) {
        button.style.visibility = "hidden";
        button.hidden = false;
      }
      for (const button of buttons) {
        tagSizes.set(button, { width: button.offsetWidth, height: button.offsetHeight });
      }
      for (const button of buttons) button.style.removeProperty("visibility");
      if (buttons.length) tagCache.clear();
    }

    function drawTags() {
      if (tagSizes.size < tagRefs.current.size) measureTags();
      const occupied: TagBounds[] = [];
      const selected = current.current.selected;
      const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.exhibit : undefined;
      const order = [focused, selected, ...tagOrder];
      const gap = width <= 600 ? 4 : 2;
      for (const [index, id] of order.entries()) {
        if (!id || (index === 1 && id === focused) || (index > 1 && (id === focused || id === selected))) continue;
        const button = tagRefs.current.get(id);
        const root = roots.get(id);
        if (!button || !root?.userData.marker) continue;
        const size = tagSizes.get(button);
        if (!size) continue;
        anchor.copy(root.userData.marker);
        projected.copy(root.localToWorld(anchor)).project(camera);
        const x = (projected.x / 2 + .5) * width + (id === "moon" ? 36 : 0);
        const y = (-projected.y / 2 + .5) * height - labelTop + (id === "moon" ? 22 : 0);
        const bounds = { left: x - size.width / 2 - gap, right: x + size.width / 2 + gap,
          top: y - 1.1 * size.height - gap, bottom: y - .1 * size.height + gap };
        const show = projected.z < 1 && projected.z > -1 && bounds.left >= 0 && bounds.right <= width &&
          bounds.top >= 0 && bounds.bottom <= labelHeight &&
          (selected === id || current.current.group === "all" || current.current.group === byId[id]?.group) &&
          !occupied.some(box => bounds.left < box.right && bounds.right > box.left && bounds.top < box.bottom && bounds.bottom > box.top);
        if (show) occupied.push(bounds);
        const prev = tagCache.get(id);
        if (!prev || prev.show !== show) button.hidden = !show;
        if (show && (!prev || !prev.show || Math.abs(prev.x - x) > .35 || Math.abs(prev.y - y) > .35)) {
          button.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%, -110%)`;
          tagCache.set(id, { x, y, show });
        } else if (!prev || prev.show !== show) tagCache.set(id, { x, y, show });
      }
    }

    function draw(time: number) {
      if (!alive) return;
      frame = requestAnimationFrame(draw);
      const dt = Math.min(.12,(time-previous)/1000);
      previous=time;
      if (document.visibilityState==="hidden") return;
      light(current.current.theme);
      const orbiting = !current.current.paused;
      if (orbiting) seconds+=dt;
      landscape.seconds.value = seconds;
      for (const orbit of orbits) {
        const angle=-Math.PI*2*seconds/orbit.seconds;
        orbitOffset.set(
          orbit.x*(Math.cos(angle)-1), orbit.bob*Math.sin(angle), -orbit.y*Math.sin(angle)
        );
        orbit.object.position.copy(orbit.origin).add(orbitOffset);
        if (orbit.spin) orbit.object.quaternion.copy(orbit.orientation).premultiply(spin.setFromAxisAngle(up, seconds * .19));
      }
      const flying = flight?.playing === true;
      if (flying) flight?.update(dt);
      if (focus) {
        camera.position.lerp(focus.position,.11);
        controls.target.lerp(focus.target,.11);
        if (camera.position.distanceToSquared(focus.position)<.18) focus=undefined;
      }
      controls.update();
      if (needsRender || (loaded && orbiting) || flying) {
        renderer.render(scene,camera);
        needsRender = false;
      }
      drawTags();
    }
    frame=requestAnimationFrame(draw);

    function pick(event: PointerEvent) {
      const rect=canvas.getBoundingClientRect();
      uv.set(((event.clientX-rect.left)/rect.width)*2-1, -((event.clientY-rect.top)/rect.height)*2+1);
      clickRay.setFromCamera(uv,camera);
      const candidates: THREE.Mesh[] = [];
      for (const entry of pickGroups) {
        if (current.current.group !== "all" && current.current.group !== entry.group) continue;
        // Orbiting exhibits move slightly; skip AABB cull for them or expand check.
        const isOrbit = entry.id === "starship" || entry.id === "starship_hls" || entry.id === "starlink" ||
          entry.id === "starlink_mobile" || entry.id === "starmind" || entry.id === "moon";
        if (isOrbit || clickRay.ray.intersectsBox(entry.box)) {
          for (const m of entry.meshes) candidates.push(m);
        }
      }
      if (!candidates.length) return undefined;
      const hit=clickRay.intersectObjects(candidates,false)[0];
      return hit?.object.userData.pickId as string|undefined;
    }
    const pointerDown = (event: PointerEvent) => {
      down={x:event.clientX,y:event.clientY};
      travelled=0;
      drag=true;
      focus=undefined;
      setHover(null);
    };
    const pointerMove = (event: PointerEvent) => {
      if (down && drag) travelled=Math.max(travelled,Math.hypot(event.clientX-down.x,event.clientY-down.y));
      if (drag || event.pointerType==="touch" || performance.now()-lastPick<62 || !loaded) return;
      lastPick=performance.now();
      const id=pick(event);
      canvas.style.cursor=id ? "pointer" : "";
      const box=canvas.getBoundingClientRect();
      setHover(id ? { id,x:event.clientX-box.left,y:event.clientY-box.top } : null);
    };
    const pointerUp = (event: PointerEvent) => {
      if (drag && travelled<6 && event.button===0 && loaded) current.current.onOpen(pick(event) ?? null);
      drag=false;
      down=undefined;
    };
    const leave = () => { setHover(null); drag=false; down=undefined; };
    canvas.addEventListener("pointerdown",pointerDown);
    canvas.addEventListener("pointermove",pointerMove);
    canvas.addEventListener("pointerup",pointerUp);
    canvas.addEventListener("pointercancel",leave);
    canvas.addEventListener("pointerleave",leave);
    canvas.addEventListener("webglcontextlost",fail);

    return () => {
      alive=false;
      if (restoreDprTimer) clearTimeout(restoreDprTimer);
      controls.removeEventListener("start", onControlsStart);
      controls.removeEventListener("end", onControlsEnd);
      controls.removeEventListener("change", invalidate);
      controller.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      controls.dispose();
      draco.dispose();
      skies.day.texture.dispose();
      skies.night.texture.dispose();
      sunBeacon.dispose();
      landscape.dispose();
      sun.shadow.dispose();
      if (loaded) disposeModel(loaded);
      renderer.dispose();
      canvas.removeEventListener("pointerdown",pointerDown);
      canvas.removeEventListener("pointermove",pointerMove);
      canvas.removeEventListener("pointerup",pointerUp);
      canvas.removeEventListener("pointercancel",leave);
      canvas.removeEventListener("pointerleave",leave);
      canvas.removeEventListener("webglcontextlost",fail);
      canvas.remove();
      engine.current=null;
    };
  }, []);

  const hoverProduct = hover ? byId[catalogProductId(hover.id)] : undefined;
  return <div className="world-map" data-phase={phase}>
    {phase!=="ready" && <div className="map-poster" data-theme={props.theme} aria-hidden="true" />}
    <div ref={mount} className="canvas-mount" />
    <LoadingScreen phase={phase} percent={percent} theme={props.theme} />
    {phase==="fallback" && <span className="map-status" role="status"><Box size={16}/> 3D 暂不可用，可从展品目录查看动态</span>}
    <div ref={markerLayer} className="map-markers" aria-label="地图上的展品">
      {labels.map(id => <button key={id} ref={button=>{
        if (button) tagRefs.current.set(id,button);
        else tagRefs.current.delete(id);
      }} data-exhibit={id} className={`marker ${props.selected===id?"is-picked":""}`} style={{"--marker":groups[byId[id]!.group].color} as CSSProperties}
        onClick={()=>props.onOpen(id)} hidden aria-label={`查看 ${titles[id]??byId[id]!.name} 的动态`}>
        <span/>{titles[id]??byId[id]!.name}
      </button>)}
      {hover && hoverProduct && props.selected!==hoverProduct.id && <div className="map-tooltip" style={{
        left:`clamp(20px, ${hover.x}px, calc(100% - 260px))`,
        top:`clamp(8px, calc(${hover.y-(props.previews[hover.id]?61:37)}px - var(--bar-top)), calc(100% - 54px))`}}>
        {hoverProduct.name}<span>{props.previews[hover.id] ?? "点击查看"}</span>
      </div>}
    </div>
  </div>;
});

function disposeModel(root: THREE.Object3D) {
  const geometries=new Set<THREE.BufferGeometry>(), materials=new Set<THREE.Material>(), textures=new Set<THREE.Texture>();
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
    }
  });
  for (const item of geometries) item.dispose();
  for (const item of materials) item.dispose();
  for (const item of textures) {
    if (typeof ImageBitmap!=="undefined" && item.source.data instanceof ImageBitmap) item.source.data.close();
    item.dispose();
  }
}
