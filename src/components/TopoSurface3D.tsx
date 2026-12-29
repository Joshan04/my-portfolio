'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from './ThemeProvider';

const VERTEX_SHADER = `
  attribute vec2 aPos;
  uniform float uTime;
  uniform float uScroll;
  uniform float uAspect;
  uniform vec2 uPointer;
  uniform vec2 uRipple;
  uniform float uRippleAge;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vHeight;
  varying vec2 vUv;

  float heightFn(vec2 p, float t) {
    // Organic rolling architectural topography
    float h = 0.0;
    h += 0.24 * sin(p.x * 1.45 + t * 0.42) * cos(p.y * 1.25 - t * 0.30);
    h += 0.14 * sin((p.x * 2.3 - p.y * 1.9) + t * 0.55);
    h += 0.08 * cos((p.x * 0.85 + p.y * 2.65) - t * 0.34);
    h += 0.045 * sin(length(p * 1.8) - t * 0.7);

    // Subtle pointer-following elevation wave
    vec2 ptr = uPointer * 1.95;
    float pd = length(p - ptr);
    h += 0.16 * exp(-pd * pd * 1.35) * cos(pd * 3.2 - t * 1.4);

    // Click ripple impulse
    vec2 rp = uRipple * 1.95;
    float rd = length(p - rp);
    float ring = sin((rd - uRippleAge * 2.15) * 8.5);
    float env = exp(-rd * 1.25) * exp(-uRippleAge * 1.65) * step(0.0, uRippleAge);
    h += 0.18 * ring * env;

    // Gentle dome focus + edge taper so silhouette feels sculpted
    float r = length(p);
    h *= smoothstep(3.15, 0.9, r);

    // Subtle scroll morph
    h += 0.06 * sin(p.y * 1.8 + uScroll * 2.4) * smoothstep(2.9, 0.5, r);
    return h;
  }

  void main() {
    vUv = aPos * 0.5 + 0.5;
    vec2 p = aPos * 2.35;

    float eps = 0.045;
    float h = heightFn(p, uTime);
    float hx = heightFn(p + vec2(eps, 0.0), uTime);
    float hy = heightFn(p + vec2(0.0, eps), uTime);

    vec3 n = normalize(vec3((h - hx) / eps, 1.0, (h - hy) / eps));
    vec3 world = vec3(p.x, h * 1.32, p.y);

    // Interactive camera tilt around X & Y
    float yaw = -0.34 + uPointer.x * 0.22 + uScroll * 0.18;
    float pitch = 0.68 - uPointer.y * 0.13 + uScroll * 0.08;

    float cy = cos(yaw), sy = sin(yaw);
    float cp = cos(pitch), sp = sin(pitch);

    // Rotate Y (yaw)
    vec3 r1 = vec3(
      world.x * cy + world.z * sy,
      world.y,
      -world.x * sy + world.z * cy
    );
    vec3 n1 = vec3(
      n.x * cy + n.z * sy,
      n.y,
      -n.x * sy + n.z * cy
    );

    // Rotate X (pitch)
    vec3 viewPos = vec3(
      r1.x,
      r1.y * cp - r1.z * sp,
      r1.y * sp + r1.z * cp
    );
    vec3 viewNormal = vec3(
      n1.x,
      n1.y * cp - n1.z * sp,
      n1.y * sp + n1.z * cp
    );

    // Perspective projection
    float dist = 5.45;
    float z = viewPos.z - dist;
    float fov = 1.68;
    float sx = (viewPos.x * fov) / (-z * max(uAspect, 0.65));
    float syProj = ((viewPos.y - 0.06) * fov) / (-z);

    vNormal = normalize(viewNormal);
    vWorldPos = world;
    vHeight = h;

    gl_Position = vec4(sx, syProj, (-z - 1.0) / 10.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vHeight;
  varying vec2 vUv;

  uniform vec3 uBaseColor;
  uniform vec3 uCrestColor;
  uniform vec3 uAccentColor;
  uniform vec3 uKeyColor;
  uniform float uIsDark;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vec3(0.0, 0.0, 1.0));
    vec3 L = normalize(vec3(0.55, 0.85, 0.65));
    vec3 H = normalize(L + V);

    float diff = max(dot(N, L), 0.0);
    float spec = pow(max(dot(N, H), 0.0), uIsDark > 0.5 ? 54.0 : 28.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    // Smooth elevation blend
    float hNorm = clamp((vHeight + 0.30) / 0.62, 0.0, 1.0);
    vec3 albedo = mix(uBaseColor, uCrestColor, smoothstep(0.18, 0.88, hNorm));

    // Subtle procedural topographic contour bands (no extensions required)
    float contourCoord = vHeight * 19.0;
    float cDist = abs(fract(contourCoord - 0.5) - 0.5);
    float contour = 1.0 - smoothstep(0.025, 0.095, cDist);

    // Secondary crisp fine grid across mesh surface
    vec2 gridCoord = vWorldPos.xz * 2.2;
    vec2 gDist = abs(fract(gridCoord - 0.5) - 0.5);
    float grid = 1.0 - smoothstep(0.015, 0.045, min(gDist.x, gDist.y));

    vec3 color = albedo * (0.48 + 0.58 * diff);

    // Accent highlights on elevated contour ridges
    float accentMask = smoothstep(0.52, 0.96, hNorm);
    color = mix(color, uAccentColor, contour * mix(0.22, 0.72, accentMask));

    // Very soft structural mesh grid
    color += (uIsDark > 0.5 ? vec3(0.95, 0.94, 0.90) : vec3(0.10, 0.12, 0.10)) * grid * (uIsDark > 0.5 ? 0.045 : 0.038);

    // Specular liquid-glass / ceramic highlight + Fresnel rim
    color += uKeyColor * spec * (uIsDark > 0.5 ? 0.58 : 0.10);
    color += uAccentColor * fresnel * (uIsDark > 0.5 ? 0.38 : 0.18);

    // Smooth radial edge fade so the 3D surface floats seamlessly inside the hero
    float distFromCenter = length((vUv - 0.5) * 2.0);
    float alpha = smoothstep(1.0, 0.42, distFromCenter);
    alpha *= smoothstep(-0.36, -0.05, vHeight + 0.24);

    gl_FragColor = vec4(color, alpha * (uIsDark > 0.5 ? 0.96 : 0.94));
  }
`;

interface ThemeUniforms {
  base: [number, number, number];
  crest: [number, number, number];
  accent: [number, number, number];
  key: [number, number, number];
  isDark: number;
}

const THEME_UNIFORMS: Record<'dark' | 'light', ThemeUniforms> = {
  dark: {
    base: [0.075, 0.102, 0.095],   // Deep ink-pine base
    crest: [0.165, 0.215, 0.195],  // Elevated smoked obsidian-moss
    accent: [0.718, 0.863, 0.345], // #b7dc58 moss-lime contour glow
    key: [0.95, 0.94, 0.88],       // Warm parchment specular light
    isDark: 1.0,
  },
  light: {
    base: [0.760, 0.745, 0.690],   // Warm alabaster shadow tone
    crest: [0.900, 0.885, 0.845],  // Sculpted warm paper ceramic
    accent: [0.173, 0.373, 0.220], // #2c5f38 botanical green contours
    key: [1.0, 0.99, 0.96],        // Soft daylight highlight
    isDark: 0.0,
  },
};

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function TopoFallback({ isDark }: { isDark: boolean }) {
  const stroke = isDark ? 'rgba(183, 220, 88, 0.42)' : 'rgba(44, 95, 56, 0.38)';
  const subtle = isDark ? 'rgba(240, 237, 229, 0.16)' : 'rgba(22, 26, 23, 0.15)';
  return (
    <svg viewBox="0 0 480 380" className="h-full w-full" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, i) => {
        const rx = 200 - i * 14;
        const ry = 105 - i * 7;
        const cy = 200 - i * 6;
        return (
          <ellipse
            key={i}
            cx={240 + (i % 2 === 0 ? 8 : -8)}
            cy={cy}
            rx={rx}
            ry={ry}
            fill="none"
            stroke={i > 6 ? stroke : subtle}
            strokeWidth={i > 6 ? 1.4 : 1}
          />
        );
      })}
    </svg>
  );
}

export function TopoSurface3D() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<'dark' | 'light'>(theme);
  const renderOnceRef = useRef<(() => void) | null>(null);
  const [fallback, setFallback] = useState(false);
  // Changes when the browser hands back a lost graphics context, to rebuild the scene
  const [contextVersion, setContextVersion] = useState(0);

  // Immediately sync theme uniform with zero React transition lag
  useEffect(() => {
    themeRef.current = theme;
    renderOnceRef.current?.();
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl =
      canvas.getContext('webgl', { alpha: true, antialias: true }) ||
      canvas.getContext('experimental-webgl', { alpha: true, antialias: true }) as WebGLRenderingContext | null;

    if (!gl) {
      queueMicrotask(() => setFallback(true));
      return;
    }

    // Phones often drop graphics contexts in the background. Show the still drawing
    // until the browser restores this one, then rebuild.
    let contextWasLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextWasLost = true;
      setFallback(true);
    };
    const onContextRestored = () => {
      setFallback(false);
      setContextVersion((version) => version + 1);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    const removeContextListeners = () => {
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
    };

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      queueMicrotask(() => setFallback(true));
      return removeContextListeners;
    }

    const program = gl.createProgram();
    if (!program) {
      queueMicrotask(() => setFallback(true));
      return removeContextListeners;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      queueMicrotask(() => setFallback(true));
      return removeContextListeners;
    }

    gl.useProgram(program);

    // Lighter mesh on narrow screens for smoother mobile scrolling and battery life
    const segs = window.innerWidth < 640 ? 56 : 84;
    const vertices: number[] = [];
    const indices: number[] = [];
    for (let y = 0; y <= segs; y++) {
      for (let x = 0; x <= segs; x++) {
        vertices.push((x / segs) * 2 - 1, (y / segs) * 2 - 1);
      }
    }
    for (let y = 0; y < segs; y++) {
      for (let x = 0; x < segs; x++) {
        const a = y * (segs + 1) + x;
        const b = a + 1;
        const c = a + segs + 1;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const vBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

    const iBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    // Uniform locations
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uScroll = gl.getUniformLocation(program, 'uScroll');
    const uAspect = gl.getUniformLocation(program, 'uAspect');
    const uPointer = gl.getUniformLocation(program, 'uPointer');
    const uRipple = gl.getUniformLocation(program, 'uRipple');
    const uRippleAge = gl.getUniformLocation(program, 'uRippleAge');
    const uBaseColor = gl.getUniformLocation(program, 'uBaseColor');
    const uCrestColor = gl.getUniformLocation(program, 'uCrestColor');
    const uAccentColor = gl.getUniformLocation(program, 'uAccentColor');
    const uKeyColor = gl.getUniformLocation(program, 'uKeyColor');
    const uIsDark = gl.getUniformLocation(program, 'uIsDark');

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    // Alpha is blended separately so faded edges mix with the page instead of glowing white.
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let aspect = 1.2;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 420;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      aspect = w / h;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const pointer = { x: 0.12, y: 0.08, tx: 0.12, ty: 0.08 };
    const ripple = { x: 0, y: 0, startTime: -10 };
    let scrollVal = 0;

    const handleMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointer.tx = Math.max(-1.1, Math.min(1.1, nx));
      pointer.ty = Math.max(-1.1, Math.min(1.1, ny));
    };

    const handleLeave = () => {
      pointer.tx = 0.08;
      pointer.ty = 0.06;
    };

    const handleDown = (e: PointerEvent) => {
      // A tap has no hover before it, so lean towards the finger as well
      handleMove(e);
      const rect = container.getBoundingClientRect();
      ripple.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ripple.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      ripple.startTime = performance.now() * 0.001;
    };

    const handleScroll = () => {
      scrollVal = Math.min(1, Math.max(0, window.scrollY / 680));
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startMs = performance.now();

    const draw = (nowMs: number) => {
      const t = reducedMotion ? 1.4 : (nowMs - startMs) * 0.001;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      const palette = THEME_UNIFORMS[themeRef.current];
      const rippleAge = ripple.startTime < 0 ? -1 : nowMs * 0.001 - ripple.startTime;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.uniform1f(uTime, t);
      gl.uniform1f(uScroll, scrollVal);
      gl.uniform1f(uAspect, aspect);
      gl.uniform2f(uPointer, pointer.x, -pointer.y);
      gl.uniform2f(uRipple, ripple.x, ripple.y);
      gl.uniform1f(uRippleAge, rippleAge < 4.0 ? rippleAge : -1.0);
      gl.uniform3fv(uBaseColor, palette.base);
      gl.uniform3fv(uCrestColor, palette.crest);
      gl.uniform3fv(uAccentColor, palette.accent);
      gl.uniform3fv(uKeyColor, palette.key);
      gl.uniform1f(uIsDark, palette.isDark);

      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };

    resize();
    handleScroll();
    renderOnceRef.current = () => draw(performance.now());

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) draw(performance.now());
    });
    ro.observe(container);

    container.addEventListener('pointermove', handleMove, { passive: true });
    container.addEventListener('pointerleave', handleLeave, { passive: true });
    container.addEventListener('pointercancel', handleLeave, { passive: true });
    container.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    let rafId = 0;
    let isVisible = true;
    const loop = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      draw(now);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!reducedMotion && isVisible && rafId === 0) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          draw(performance.now());
          startLoop();
        } else if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    visibilityObserver.observe(container);

    if (reducedMotion) {
      draw(performance.now());
    } else {
      startLoop();
    }

    return () => {
      renderOnceRef.current = null;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      visibilityObserver.disconnect();
      ro.disconnect();
      container.removeEventListener('pointermove', handleMove);
      container.removeEventListener('pointerleave', handleLeave);
      container.removeEventListener('pointercancel', handleLeave);
      container.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('scroll', handleScroll);
      removeContextListeners();
      if (contextWasLost) return; // The browser has already discarded these
      gl.deleteBuffer(vBuf);
      gl.deleteBuffer(iBuf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, [contextVersion]);

  return (
    <div
      ref={containerRef}
      className="relative flex h-[300px] w-full touch-pan-y cursor-crosshair items-center justify-center sm:h-[420px] lg:h-[480px]"
      role="img"
      aria-label="Interactive 3D surface. Move your cursor or drag to tilt it, and click or tap to make ripples."
    >
      {fallback && <TopoFallback isDark={theme === 'dark'} />}
      {/* Stays mounted while hidden, because only this canvas can regain its context */}
      <canvas ref={canvasRef} className={fallback ? 'hidden' : 'block h-full w-full'} />
    </div>
  );
}
