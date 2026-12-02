import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elonomy · 马斯克生态地图",
  description: "在可交互的 3D 园区探索特斯拉、SpaceX、Neuralink、xAI 与 X，查看有出处的产品动态。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hans">
    <head>
      <link rel="preload" href="/fonts/MozillaHeadline[wdth,wght].woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href="/fonts/Geist[wght].woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    </head>
    <body>{children}</body>
  </html>;
}
