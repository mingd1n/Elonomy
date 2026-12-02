"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Theme = "day" | "night";
type Phase = "loading" | "ready" | "fallback";

type CompanyNode = {
  id: string;
  name: string;
  color: string;
  angle: number;
  startAt: number;
  endAt: number;
};

const COMPANIES: CompanyNode[] = [
  { id: "tesla", name: "Tesla", color: "#e31937", angle: -150, startAt: 0.03, endAt: 0.27 },
  { id: "spacex", name: "SpaceX", color: "#38bdf8", angle: -90, startAt: 0.16, endAt: 0.41 },
  { id: "xai", name: "xAI", color: "#a78bfa", angle: -30, startAt: 0.30, endAt: 0.55 },
  { id: "neuralink", name: "Neuralink", color: "#2dd4bf", angle: 30, startAt: 0.44, endAt: 0.69 },
  { id: "boring", name: "Boring", color: "#f59e0b", angle: 90, startAt: 0.58, endAt: 0.83 },
  { id: "x", name: "X", color: "#e2e8f0", angle: 150, startAt: 0.72, endAt: 0.96 },
];

function CompanyGlyph({ id }: { id: string }) {
  switch (id) {
    case "tesla":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 5.2c3.5 0 6.8.6 9 1.6l-.8 1.7c-2-.7-4.5-1.1-6.5-1.1L12 19.6 10.3 7.4c-2 0-4.5.4-6.5 1.1L3 6.8c2.2-1 5.5-1.6 9-1.6zM12 2.4c3.9 0 7.6.6 10 1.8l-.6 1.2C19.1 4.4 15.7 3.9 12 3.9S4.9 4.4 2.6 5.4L2 4.2c2.4-1.2 6.1-1.8 10-1.8z" />
        </svg>
      );
    case "spacex":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
          <path d="M4 18C9 12 14.5 7.5 21 5" />
          <path d="M5 6l12 12" />
        </svg>
      );
    case "xai":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4 18.5L13.5 5.5h3.2L7.2 18.5H4zm10.2-5.4L19 18.5h-3.1l-3.3-3.9 1.6-1.5zM17.5 5.5H20v13h-2.5v-13z" />
        </svg>
      );
    case "neuralink":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 17V7l8 10V7" />
          <path d="M12 12h7" />
          <circle cx="20" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case "boring":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3.2" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.2 3h3.3l-7.2 8.2L22.8 21h-6.6l-5.2-6.8L5 21H1.7l7.7-8.8L1.2 3H8l4.7 6.2L18.2 3zm-1.2 16.1h1.8L7.1 4.8H5.2l11.8 14.3z" />
        </svg>
      );
  }
}

const easeInCubic = (x: number) => x * x * x;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

export function LoadingScreen({ phase, percent, theme }: { phase: Phase; percent: number; theme: Theme }) {
  const [mounted, setMounted] = useState(phase === "loading");
  const [exiting, setExiting] = useState(false);
  const [displayPct, setDisplayPct] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [pulseColor, setPulseColor] = useState<string>("");

  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const targetRef = useRef(0);
  const progressRef = useRef(0);
  const absorbedRef = useRef(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // Map real network/parse progress cleanly into smooth 0..1 target
  useEffect(() => {
    if (phase === "ready") {
      targetRef.current = 1;
    } else if (phase === "loading") {
      // Reserve 0..86% for network fetch, 86..98% for Draco/Three.js parse
      const mapped = percent > 0 ? Math.min(0.96, 0.08 + (percent / 100) * 0.88) : 0.12;
      targetRef.current = Math.max(targetRef.current, mapped);
    }
  }, [phase, percent]);

  // Smooth exit when 3D scene is ready (or hide immediately on fallback)
  useEffect(() => {
    if (phase === "fallback") {
      setMounted(false);
      return;
    }
    if (phase !== "ready") return;
    const t1 = setTimeout(() => setExiting(true), 320);
    const t2 = setTimeout(() => setMounted(false), 820);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase]);

  // Precompute 24 radial lines around center
  const rays = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const a = (i * 15 * Math.PI) / 180;
      const r1 = i % 2 === 0 ? 64 : 86;
      const r2 = i % 2 === 0 ? 275 : 205;
      return {
        x1: +(Math.cos(a) * r1).toFixed(1),
        y1: +(Math.sin(a) * r1).toFixed(1),
        x2: +(Math.cos(a) * r2).toFixed(1),
        y2: +(Math.sin(a) * r2).toFixed(1),
        major: i % 2 === 0,
      };
    });
  }, []);

  // Drive GPU transforms of spiraling company chips smoothly without React re-render per frame
  useEffect(() => {
    if (!mounted) return;
    let raf = 0;
    let lastShownPct = -1;
    let prev = performance.now();
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      // Gently advance progress while decoding so orbital motion never freezes
      if (phaseRef.current === "loading" && targetRef.current < 0.97) {
        targetRef.current = Math.min(0.97, targetRef.current + dt * 0.045);
      }
      const speed = phaseRef.current === "ready" ? 8.5 : 3.2;
      progressRef.current += (targetRef.current - progressRef.current) * Math.min(1, dt * speed);
      if (phaseRef.current === "ready" && progressRef.current > 0.992) progressRef.current = 1;

      const p = progressRef.current;
      const pctInt = Math.min(100, Math.round(p * 100));
      if (pctInt !== lastShownPct) {
        lastShownPct = pctInt;
        setDisplayPct(pctInt);
      }

      const maxRadius = typeof window !== "undefined" && window.innerWidth <= 600 ? 132 : 196;
      let absorbed = 0;

      for (let i = 0; i < COMPANIES.length; i++) {
        const c = COMPANIES[i];
        const el = chipRefs.current[i];
        if (!el) continue;

        if (p < c.startAt) {
          el.style.opacity = "0";
          continue;
        }
        const local = Math.min(1, (p - c.startAt) / (c.endAt - c.startAt));
        if (local >= 1) {
          absorbed++;
          el.style.opacity = "0";
          continue;
        }

        if (reduced) {
          const rad = (c.angle * Math.PI) / 180;
          const rx = Math.cos(rad) * (maxRadius * 0.72);
          const ry = Math.sin(rad) * (maxRadius * 0.56);
          el.style.opacity = "0.92";
          el.style.transform = `translate(-50%, -50%) translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        } else {
          const radius = maxRadius * (1 - easeInCubic(local));
          const angleRad = ((c.angle + local * 165) * Math.PI) / 180;
          const x = Math.cos(angleRad) * radius;
          const y = Math.sin(angleRad) * radius * 0.78;
          const scale =
            local < 0.2
              ? 0.72 + 0.32 * easeOutCubic(local / 0.2)
              : 1.04 * (1 - 0.66 * easeInCubic((local - 0.2) / 0.8));
          const opacity =
            local < 0.14
              ? local / 0.14
              : local > 0.82
                ? Math.max(0, (1 - local) / 0.18)
                : 1;
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        }
      }

      if (absorbed > absorbedRef.current) {
        absorbedRef.current = absorbed;
        setPulseColor(COMPANIES[Math.min(absorbed - 1, COMPANIES.length - 1)].color);
        setPulseKey(k => k + 1);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [mounted]);

  if (!mounted) return null;

  const activeCompany = COMPANIES.find(c => displayPct / 100 >= c.startAt && displayPct / 100 < c.endAt);
  const stageLabel =
    phase === "ready" || displayPct >= 100
      ? "六大生态汇聚完成 · 进入 3D 园区"
      : activeCompany
        ? `正在汇入 ${activeCompany.name} 展区`
        : displayPct < 80
          ? "正在加载 3D 园区资产"
          : "正在解码几何网格与光影";

  return (
    <div
      className={`orbital-loader ${exiting ? "is-exiting" : ""}`}
      data-theme={theme}
      role="status"
      aria-live="polite"
      aria-label={`正在加载 3D 地图 ${displayPct}%`}
    >
      {/* Center Radial Rays */}
      <svg className="loader-rays" viewBox="-280 -280 560 560" aria-hidden="true">
        {rays.map((r, idx) => (
          <line
            key={idx}
            x1={r.x1}
            y1={r.y1}
            x2={r.x2}
            y2={r.y2}
            strokeWidth={r.major ? 1.05 : 0.7}
            className={r.major ? "ray-major" : "ray-minor"}
          />
        ))}
      </svg>

      {/* Concentric Gravity Orbits */}
      <div className="loader-ring loader-ring-outer" aria-hidden="true" />
      <div className="loader-ring loader-ring-mid" aria-hidden="true" />

      {/* Absorption Shockwave */}
      {pulseKey > 0 && (
        <div
          key={pulseKey}
          className="loader-shockwave"
          style={pulseColor ? { borderColor: pulseColor } : undefined}
          aria-hidden="true"
        />
      )}

      {/* Central 3D Rotating Wireframe Core */}
      <div className="loader-core-shell">
        <div className="loader-core-glow" aria-hidden="true" />
        <div className="loader-sphere">
          <div className="loader-meridians" aria-hidden="true">
            <span style={{ transform: "rotateY(0deg)" }} />
            <span style={{ transform: "rotateY(45deg)" }} />
            <span style={{ transform: "rotateY(90deg)" }} />
            <span style={{ transform: "rotateY(135deg)" }} />
          </div>
          <span className="loader-lat loader-lat-inner" aria-hidden="true" />
          <span className="loader-lat loader-lat-outer" aria-hidden="true" />
          <div className="loader-readout">
            <strong className="loader-pct">{String(displayPct).padStart(2, "0")}%</strong>
            <span className="loader-wordmark">ELONOMY</span>
          </div>
        </div>
      </div>

      {/* 6 Spiraling Company Logo Chips */}
      <div className="loader-logos" aria-hidden="true">
        {COMPANIES.map((c, idx) => (
          <div
            key={c.id}
            ref={el => {
              chipRefs.current[idx] = el;
            }}
            className="loader-chip"
            style={{ "--chip-accent": c.color } as React.CSSProperties}
          >
            <i className="loader-chip-icon">
              <CompanyGlyph id={c.id} />
            </i>
            <span>{c.name}</span>
          </div>
        ))}
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="loader-footer">
        <span className="loader-stage">{stageLabel}</span>
        <div className="loader-dots" aria-hidden="true">
          {COMPANIES.map(c => {
            const lit = displayPct / 100 >= c.endAt || phase === "ready";
            return (
              <span
                key={c.id}
                className={`loader-dot ${lit ? "is-lit" : ""}`}
                style={{ "--dot-color": c.color } as React.CSSProperties}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
