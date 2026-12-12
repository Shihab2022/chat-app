import React, { useEffect, useRef } from "react";
import { Box } from "@mui/material";
import { keyframes } from "@emotion/react";

const floatPrimary = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  33% { transform: translate3d(36px, -44px, 0) scale(1.08); }
  66% { transform: translate3d(-26px, 24px, 0) scale(0.94); }
`;

const floatSecondary = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  33% { transform: translate3d(-44px, 32px, 0) scale(1.12); }
  66% { transform: translate3d(28px, -30px, 0) scale(0.9); }
`;

const orbitSpin = keyframes`
  from { transform: translate(-50%, -50%) rotate(0deg); }
  to { transform: translate(-50%, -50%) rotate(360deg); }
`;

const pulseBeam = keyframes`
  0%, 100% { opacity: 0.55; transform: translateX(-50%) scale(1); }
  50% { opacity: 0.85; transform: translateX(-50%) scale(1.06); }
`;

/** Subtle inline SVG fractal-noise data URI to eliminate gradient banding. */
const NOISE_TEXTURE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`;

const BACKDROP_PALETTES = {
  dark: {
    spotlight:
      "conic-gradient(from 90deg at 50% 0%, rgba(0, 229, 255, 0) 0deg, rgba(124, 77, 255, 0.22) 55deg, rgba(0, 229, 255, 0.16) 90deg, rgba(255, 64, 129, 0.10) 125deg, rgba(0, 0, 0, 0) 180deg)",
    grid: `
      radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px),
      linear-gradient(to right, rgba(255, 255, 255, 0.028) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255, 255, 255, 0.028) 1px, transparent 1px)
    `,
    gridOpacity: 0.7,
    haloBorder: "rgba(255, 255, 255, 0.04)",
    haloConic:
      "conic-gradient(from 0deg, transparent 0deg, rgba(124, 77, 255, 0.14) 45deg, rgba(0, 229, 255, 0.10) 90deg, transparent 160deg)",
    haloOpacity: 0.85,
    orbTopLeft:
      "radial-gradient(circle, rgba(124, 77, 255, 0.24) 0%, rgba(99, 102, 241, 0.08) 45%, transparent 72%)",
    orbMidRight:
      "radial-gradient(circle, rgba(0, 229, 255, 0.16) 0%, rgba(14, 165, 233, 0.06) 45%, transparent 72%)",
    orbBottomLeft:
      "radial-gradient(circle, rgba(99, 102, 241, 0.18) 0%, rgba(124, 77, 255, 0.06) 45%, transparent 72%)",
    orbBottomRight:
      "radial-gradient(circle, rgba(255, 64, 129, 0.14) 0%, rgba(168, 85, 247, 0.05) 45%, transparent 72%)",
    cursorGlow:
      "radial-gradient(560px circle at var(--cursor-x) var(--cursor-y), rgba(0, 229, 255, 0.07), rgba(124, 77, 255, 0.04) 40%, transparent 75%)",
    grainOpacity: 0.035,
    grainBlend: "overlay" as const,
  },
  light: {
    spotlight:
      "conic-gradient(from 90deg at 50% 0%, rgba(14, 165, 233, 0) 0deg, rgba(124, 77, 255, 0.15) 55deg, rgba(14, 165, 233, 0.14) 90deg, rgba(244, 114, 182, 0.11) 125deg, rgba(255, 255, 255, 0) 180deg)",
    grid: `
      radial-gradient(rgba(15, 23, 42, 0.13) 1px, transparent 1px),
      linear-gradient(to right, rgba(99, 102, 241, 0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(99, 102, 241, 0.045) 1px, transparent 1px)
    `,
    gridOpacity: 0.65,
    haloBorder: "rgba(99, 102, 241, 0.08)",
    haloConic:
      "conic-gradient(from 0deg, transparent 0deg, rgba(124, 77, 255, 0.14) 45deg, rgba(14, 165, 233, 0.12) 90deg, transparent 160deg)",
    haloOpacity: 0.7,
    orbTopLeft:
      "radial-gradient(circle, rgba(139, 92, 246, 0.18) 0%, rgba(167, 139, 250, 0.07) 45%, transparent 72%)",
    orbMidRight:
      "radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, rgba(14, 165, 233, 0.06) 45%, transparent 72%)",
    orbBottomLeft:
      "radial-gradient(circle, rgba(99, 102, 241, 0.14) 0%, rgba(129, 140, 248, 0.05) 45%, transparent 72%)",
    orbBottomRight:
      "radial-gradient(circle, rgba(244, 114, 182, 0.14) 0%, rgba(192, 132, 252, 0.05) 45%, transparent 72%)",
    cursorGlow:
      "radial-gradient(560px circle at var(--cursor-x) var(--cursor-y), rgba(14, 165, 233, 0.08), rgba(124, 77, 255, 0.05) 40%, transparent 75%)",
    grainOpacity: 0.02,
    grainBlend: "multiply" as const,
  },
};

export interface FloatingBlobsProps {
  mode?: "dark" | "light";
}

export const FloatingBlobs: React.FC<FloatingBlobsProps> = ({
  mode = "dark",
}) => {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const palette = BACKDROP_PALETTES[mode];

  useEffect(() => {
    const el = backdropRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (prefersReduced || !isFinePointer) return;

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;

    const handlePointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          el.style.setProperty("--cursor-x", `${targetX}px`);
          el.style.setProperty("--cursor-y", `${targetY}px`);
          rafId = 0;
        });
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <Box
      ref={backdropRef}
      aria-hidden="true"
      sx={{
        "--cursor-x": "50vw",
        "--cursor-y": "32vh",
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden",
        "@media (prefers-reduced-motion: reduce)": {
          "& *": {
            animation: "none !important",
          },
        },
      }}
    >
      {/* 1. Top Hero Aurora Spotlight Cone */}
      <Box
        sx={{
          position: "absolute",
          top: "-18%",
          left: "50%",
          transform: "translateX(-50%)",
          width: { xs: "140vw", md: "110vw" },
          height: { xs: "520px", md: "680px" },
          background: palette.spotlight,
          filter: "blur(64px)",
          animation: `${pulseBeam} 14s ease-in-out infinite`,
        }}
      />

      {/* 2. Architectural Dot-Matrix + Hairline Grid (radially masked toward edges) */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: palette.grid,
          backgroundSize: "32px 32px, 64px 64px, 64px 64px",
          maskImage:
            "radial-gradient(ellipse 85% 70% at 50% 24%, rgba(0,0,0,0.95) 20%, rgba(0,0,0,0.35) 65%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 70% at 50% 24%, rgba(0,0,0,0.95) 20%, rgba(0,0,0,0.35) 65%, transparent 100%)",
          opacity: palette.gridOpacity,
        }}
      />

      {/* 3. Subtle Orbital Halo Ring behind Hero/Upper Viewport */}
      <Box
        sx={{
          position: "absolute",
          top: "14%",
          left: "50%",
          width: { xs: "460px", md: "860px" },
          height: { xs: "460px", md: "860px" },
          borderRadius: "50%",
          border: `1px solid ${palette.haloBorder}`,
          background: palette.haloConic,
          maskImage:
            "radial-gradient(circle, transparent 62%, black 63%, black 64.5%, transparent 66%)",
          WebkitMaskImage:
            "radial-gradient(circle, transparent 62%, black 63%, black 64.5%, transparent 66%)",
          animation: `${orbitSpin} 38s linear infinite`,
          opacity: palette.haloOpacity,
        }}
      />

      {/* 4. Volumetric Brand Aurora Orbs */}
      <Box
        sx={{
          position: "absolute",
          top: "-6%",
          left: "-6%",
          width: { xs: "300px", md: "580px" },
          height: { xs: "300px", md: "580px" },
          borderRadius: "50%",
          background: palette.orbTopLeft,
          filter: "blur(80px)",
          animation: `${floatPrimary} 20s ease-in-out infinite`,
        }}
      />

      <Box
        sx={{
          position: "absolute",
          top: "26%",
          right: "-8%",
          width: { xs: "280px", md: "540px" },
          height: { xs: "280px", md: "540px" },
          borderRadius: "50%",
          background: palette.orbMidRight,
          filter: "blur(90px)",
          animation: `${floatSecondary} 24s ease-in-out infinite`,
        }}
      />

      <Box
        sx={{
          position: "absolute",
          bottom: "6%",
          left: "8%",
          width: { xs: "260px", md: "460px" },
          height: { xs: "260px", md: "460px" },
          borderRadius: "50%",
          background: palette.orbBottomLeft,
          filter: "blur(95px)",
          animation: `${floatPrimary} 26s ease-in-out infinite reverse`,
        }}
      />

      <Box
        sx={{
          position: "absolute",
          bottom: "-10%",
          right: "14%",
          width: { xs: "240px", md: "440px" },
          height: { xs: "240px", md: "440px" },
          borderRadius: "50%",
          background: palette.orbBottomRight,
          filter: "blur(100px)",
          animation: `${floatSecondary} 28s ease-in-out infinite reverse`,
        }}
      />

      {/* 5. Interactive Cursor Ambient Spotlight (desktop pointer only) */}
      <Box
        sx={{
          display: { xs: "none", md: "block" },
          position: "absolute",
          inset: 0,
          background: palette.cursorGlow,
          transition: "opacity 0.3s ease",
        }}
      />

      {/* 6. Fine Tactile Film-Grain Overlay */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: NOISE_TEXTURE,
          backgroundRepeat: "repeat",
          opacity: palette.grainOpacity,
          mixBlendMode: palette.grainBlend,
        }}
      />
    </Box>
  );
};
