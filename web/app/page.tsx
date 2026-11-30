import Explorer from "./explorer";

export default function Home() {
  return <>
    <link rel="preload" href="/scene/camera.json" as="fetch" crossOrigin="anonymous" />
    <link rel="preload" href="/scene/campus.glb" as="fetch" crossOrigin="anonymous" />
    <Explorer/>
  </>;
}
