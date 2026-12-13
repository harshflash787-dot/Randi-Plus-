import { useEffect, useRef } from 'react';

interface ParticleHaloCanvasProps {
  /** Returns current playback time in seconds, or null when idle. */
  getPlaybackTime: () => number | null;
  /** Returns normalized voice energy (0..1) for a given playback time. */
  getVoiceLevel: (timeSec: number) => number;
}

const TAU = Math.PI * 2;

const HALO_CONFIG = {
  reach: { x: 96, y: 80 },
  ring: { x: 48, y: 30, stackedY: 26, band: 16, rim: 1.6, haze: 40 },
  density: { perPx: 0.025, min: 1200, max: 4800, phone: 0.55, phoneDpr: 1.5, dpr: 2 },
  banded: 0.9,
  dot: { size: [1.5, 3.1] as const, alpha: [0.3, 0.75] as const, hazeAlpha: [0.05, 0.14] as const },
  turn: [0.02, 0.05] as const,
  voice: { swell: 0.05, bend: 0.05, light: 0.62, grow: 1.1, attack: 0.035, release: 0.2 },
  ripple: { jump: 0.22, reach: 70, life: 1.3, light: 0.5, max: 3, gap: 0.18 },
  touch: { reach: 70, push: 18, settle: 0.12 },
};

const IDLE_VARS = ['--color-brand-600', '--color-brand-500', '--color-brand-300'];
const ACTIVE_VARS = ['--color-brand-700', '--color-brand-600', '--color-brand-400'];

function lerp([min, max]: readonly [number, number], t: number): number {
  return min + (max - min) * t;
}

function gaussianRandom(): number {
  const u = Math.max(1e-7, 1 - Math.random());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * Math.random());
}

function readCssColor(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/**
 * Renders the rotating, voice- and pointer-reactive radial particle halo
 * framing the Udhaar call phone mockup and audio player.
 */
export function ParticleHaloCanvas({ getPlaybackTime, getVoiceLevel }: ParticleHaloCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeFnRef = useRef(getPlaybackTime);
  const levelFnRef = useRef(getVoiceLevel);

  useEffect(() => {
    timeFnRef.current = getPlaybackTime;
  }, [getPlaybackTime]);

  useEffect(() => {
    levelFnRef.current = getVoiceLevel;
  }, [getVoiceLevel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !parent || !ctx) return;

    const getSiblingBoxes = () =>
      Array.from(parent.children).filter((el): el is HTMLElement => el !== canvas && el instanceof HTMLElement);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)');
    const { reach, ring, density, dot, voice, ripple, touch } = HALO_CONFIG;

    let idleColors = ['#1a6cf0', '#01a1fd', '#7cc4fd'];
    let activeColors = ['#0a47e8', '#1a6cf0', '#4ab0fc'];

    let width = 0;
    let height = 0;
    let centerX = 0;
    let centerY = 0;
    let radiusX = 0;
    let radiusY = 0;
    let count = 0;

    let angles = new Float32Array(0);
    let radialOffsets = new Float32Array(0);
    let turnSpeeds = new Float32Array(0);
    let baseSizes = new Float32Array(0);
    let baseAlphas = new Float32Array(0);
    let colorBias = new Float32Array(0);
    let voiceWeights = new Float32Array(0);
    let pushX = new Float32Array(0);
    let pushY = new Float32Array(0);
    let drawX = new Float32Array(0);
    let drawY = new Float32Array(0);
    let drawSize = new Float32Array(0);
    let bucketIds = new Uint16Array(0);
    let sortedIndices = new Uint32Array(0);

    const harmonics = [
      { k: 2, phase: Math.random() * TAU, rate: 0.6 },
      { k: 3, phase: Math.random() * TAU, rate: -0.9 },
      { k: 5, phase: Math.random() * TAU, rate: 1.3 },
    ];

    let pointer: { x: number; y: number } | null = null;
    const ripples: Array<{ born: number; x?: number; y?: number }> = [];
    let isVisible = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTimestamp = 0;
    let lastIdleDraw = 0;
    let smoothedEnergy = 0;
    let slowEnergy = 0;
    let lastAutoRipple = -1;

    const rebuildParticles = () => {
      const target = Math.round(
        Math.min(density.max, Math.max(density.min, width * height * density.perPx)) *
          (coarsePointerQuery.matches ? density.phone : 1)
      );
      count = target;
      angles = new Float32Array(count);
      radialOffsets = new Float32Array(count);
      turnSpeeds = new Float32Array(count);
      baseSizes = new Float32Array(count);
      baseAlphas = new Float32Array(count);
      colorBias = new Float32Array(count);
      voiceWeights = new Float32Array(count);
      pushX = new Float32Array(count);
      pushY = new Float32Array(count);
      drawX = new Float32Array(count);
      drawY = new Float32Array(count);
      drawSize = new Float32Array(count);
      bucketIds = new Uint16Array(count);
      sortedIndices = new Uint32Array(count);

      for (let i = 0; i < count; i++) {
        const isBanded = Math.random() < HALO_CONFIG.banded;
        angles[i] = Math.random() * TAU;
        const gAbs = Math.abs(gaussianRandom());
        radialOffsets[i] = isBanded
          ? -gAbs * ring.band + gaussianRandom() * ring.rim
          : gaussianRandom() * ring.haze;
        turnSpeeds[i] = lerp(HALO_CONFIG.turn, Math.random());
        const sizeCurve = Math.pow(Math.random(), 1.6);
        const falloff = isBanded ? Math.exp(-0.8 * gAbs) : 1;
        baseSizes[i] = lerp(dot.size, sizeCurve) * (isBanded ? 0.7 + 0.3 * falloff : 0.8);
        baseAlphas[i] = isBanded
          ? lerp(dot.alpha, Math.random()) * (0.35 + 0.65 * falloff)
          : lerp(dot.hazeAlpha, Math.random());
        colorBias[i] = (Math.random() - 0.5) * 0.5;
        voiceWeights[i] = isBanded ? 0.4 + 0.6 * falloff : 0.25;
      }
    };

    const drawFrame = (energy: number, dt = 1 / 60) => {
      const reduced = reducedMotionQuery.matches;
      const swell = 1 + (reduced ? 0 : voice.swell * energy);
      const bend = reduced ? 0 : voice.bend * energy;
      const activeRipples = ripples.map((r) => ({ ...r, p: (elapsed - r.born) / ripple.life }));
      const palette = energy > 0.02 ? activeColors : idleColors;
      const settleAlpha = 1 - Math.exp(-dt / touch.settle);

      for (let i = 0; i < count; i++) {
        const angle = angles[i] + (reduced ? 0 : turnSpeeds[i] * elapsed);
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);

        let wave = 0;
        if (bend) {
          for (const h of harmonics) {
            wave += Math.sin(h.k * angle + h.phase + h.rate * elapsed) / harmonics.length;
          }
        }

        let offset = radialOffsets[i];
        let glow = energy * voiceWeights[i];

        for (const rip of activeRipples) {
          const fade = 1 - rip.p;
          if (rip.x === undefined) {
            const dist = Math.abs(offset - rip.p * ripple.reach);
            if (dist < 14 && voiceWeights[i] > 0.2) {
              const strength = fade * (1 - dist / 14);
              glow += strength * ripple.light;
              offset += 6 * strength;
            }
          }
        }

        let px = centerX + (radiusX * (swell + wave * bend) + offset) * cosA;
        let py = centerY + (radiusY * (swell + wave * bend) + offset) * sinA;

        for (const rip of activeRipples) {
          if (rip.x === undefined || rip.y === undefined) continue;
          const dx = px - rip.x;
          const dy = py - rip.y;
          const dist = Math.hypot(dx, dy) + 0.001;
          const ringDist = Math.abs(dist - rip.p * ripple.reach * 1.6);
          if (ringDist < 16) {
            const strength = (1 - rip.p) * (1 - ringDist / 16);
            glow += strength * ripple.light;
            px += (dx / dist) * strength * 8;
            py += (dy / dist) * strength * 8;
          }
        }

        let targetPushX = 0;
        let targetPushY = 0;
        if (pointer && !reduced) {
          const dx = px + pushX[i] - pointer.x;
          const dy = py + pushY[i] - pointer.y;
          const dist = Math.hypot(dx, dy) + 0.001;
          if (dist < touch.reach) {
            const force = (1 - dist / touch.reach) ** 2;
            targetPushX = (dx / dist) * force * touch.push;
            targetPushY = (dy / dist) * force * touch.push;
            glow += 0.25 * force;
          }
        }

        pushX[i] += (targetPushX - pushX[i]) * settleAlpha;
        pushY[i] += (targetPushY - pushY[i]) * settleAlpha;
        px += pushX[i];
        py += pushY[i];
        glow = Math.min(1, glow);

        const alpha = Math.min(1, baseAlphas[i] + glow * voice.light);
        drawX[i] = px;
        drawY[i] = py;
        drawSize[i] = baseSizes[i] + (reduced ? 0 : glow * voice.grow);

        const shadeIdx = Math.min(2, Math.max(0, Math.floor(((sinA + 1) / 2 + colorBias[i]) * 3)));
        const colorGroup = glow > 0.12 ? 3 + shadeIdx : shadeIdx;
        bucketIds[i] = 12 * colorGroup + Math.min(11, Math.floor(12 * alpha));
      }

      const counts = new Uint32Array(73);
      for (let i = 0; i < count; i++) counts[bucketIds[i] + 1]++;
      for (let b = 0; b < 72; b++) counts[b + 1] += counts[b];
      const offsets = counts.slice();
      for (let i = 0; i < count; i++) sortedIndices[offsets[bucketIds[i]]++] = i;

      ctx.clearRect(0, 0, width, height);
      for (let b = 0; b < 72; b++) {
        if (counts[b] === counts[b + 1]) continue;
        const group = Math.floor(b / 12);
        ctx.fillStyle = group < 3 ? idleColors[group] : palette[group - 3];
        ctx.globalAlpha = ((b % 12) + 0.5) / 12;
        ctx.beginPath();
        for (let k = counts[b]; k < counts[b + 1]; k++) {
          const idx = sortedIndices[k];
          const s = drawSize[idx];
          if (s < 1.8) {
            ctx.rect(drawX[idx] - s / 2, drawY[idx] - s / 2, s, s);
          } else {
            ctx.moveTo(drawX[idx] + s / 2, drawY[idx]);
            ctx.arc(drawX[idx], drawY[idx], s / 2, 0, TAU);
          }
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const measureLayout = () => {
      const rects = getSiblingBoxes().map((el) => el.getBoundingClientRect());
      if (!rects.length) return;

      const minLeft = Math.min(...rects.map((r) => r.left));
      const minTop = Math.min(...rects.map((r) => r.top));
      const maxRight = Math.max(...rects.map((r) => r.right));
      const maxBottom = Math.max(...rects.map((r) => r.bottom));

      const contentW = maxRight - minLeft;
      const contentH = maxBottom - minTop;
      if (!contentW || !contentH) return;

      const parentRect = parent.getBoundingClientRect();
      const viewportW = document.documentElement.clientWidth;
      const nextW = Math.min(contentW + 2 * reach.x, viewportW);
      const nextH = contentH + 2 * reach.y;

      const canvasLeft = Math.min(Math.max(minLeft + contentW / 2 - nextW / 2, 0), viewportW - nextW);
      const canvasTop = minTop + contentH / 2 - nextH / 2;
      const dpr = Math.min(window.devicePixelRatio || 1, coarsePointerQuery.matches ? density.phoneDpr : density.dpr);

      canvas.style.left = `${canvasLeft - parentRect.left}px`;
      canvas.style.top = `${canvasTop - parentRect.top}px`;
      canvas.style.width = `${nextW}px`;
      canvas.style.height = `${nextH}px`;
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      centerX = minLeft + contentW / 2 - canvasLeft;
      centerY = nextH / 2;
      const isStacked = getComputedStyle(parent).flexDirection === 'column';
      radiusX = Math.min(contentW / 2 + ring.x, centerX - 2 * dot.size[1], nextW - centerX - 2 * dot.size[1]);
      radiusY = contentH / 2 + (isStacked ? ring.stackedY : ring.y);

      const areaChanged = !count || Math.abs(nextW * nextH - width * height) > width * height * 0.3;
      width = nextW;
      height = nextH;
      if (areaChanged) rebuildParticles();

      idleColors = IDLE_VARS.map((v, idx) => readCssColor(v, idleColors[idx]));
      activeColors = ACTIVE_VARS.map((v, idx) => readCssColor(v, activeColors[idx]));
      drawFrame(smoothedEnergy);
    };

    const scheduleFrame = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTimestamp = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible || document.hidden) return;

      const dt = lastTimestamp ? Math.min(0.05, (now - lastTimestamp) / 1000) : 1 / 60;
      const playbackTime = timeFnRef.current();
      const interactive = playbackTime !== null || smoothedEnergy > 0.01 || pointer !== null || ripples.length > 0;

      if (!interactive && now - lastIdleDraw < 1000 / 30 - 2) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      lastTimestamp = now;
      lastIdleDraw = now;
      elapsed += dt;

      const rawEnergy = playbackTime !== null ? levelFnRef.current(playbackTime) : 0;
      const rate = rawEnergy > smoothedEnergy ? voice.attack : voice.release;
      smoothedEnergy += (rawEnergy - smoothedEnergy) * (1 - Math.exp(-dt / rate));
      slowEnergy += (smoothedEnergy - slowEnergy) * (1 - Math.exp(-dt / 0.5));

      if (
        !reducedMotionQuery.matches &&
        playbackTime !== null &&
        smoothedEnergy - slowEnergy > ripple.jump &&
        elapsed - lastAutoRipple > ripple.gap
      ) {
        ripples.push({ born: elapsed });
        if (ripples.length > ripple.max) ripples.shift();
        lastAutoRipple = elapsed;
      }

      while (ripples.length && elapsed - ripples[0].born > ripple.life) {
        ripples.shift();
      }

      drawFrame(smoothedEnergy, dt);
      if (!reducedMotionQuery.matches || interactive) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const toLocalPoint = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      return x >= 0 && y >= 0 && x <= rect.width && y <= rect.height ? { x, y } : null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') pointer = toLocalPoint(e.clientX, e.clientY);
      scheduleFrame();
    };

    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      pointer = t ? toLocalPoint(t.clientX, t.clientY) : null;
      scheduleFrame();
    };

    const onPointerLeave = () => {
      pointer = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (target?.closest?.("a, button, input, select, textarea, label, [role='button']")) return;
      const pt = toLocalPoint(e.clientX, e.clientY);
      if (pt && !reducedMotionQuery.matches) {
        ripples.push({ born: elapsed, ...pt });
        if (ripples.length > ripple.max) ripples.shift();
        scheduleFrame();
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      isVisible = Boolean(entry?.isIntersecting);
      if (isVisible) scheduleFrame();
      else pointer = null;
    });
    io.observe(canvas);

    const ro = new ResizeObserver(measureLayout);
    ro.observe(parent);
    for (const sibling of getSiblingBoxes()) ro.observe(sibling);

    const onReducedChange = () => {
      drawFrame(smoothedEnergy);
      scheduleFrame();
    };

    window.addEventListener('resize', measureLayout);
    reducedMotionQuery.addEventListener('change', onReducedChange);
    coarsePointerQuery.addEventListener('change', measureLayout);
    document.addEventListener('visibilitychange', scheduleFrame);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', onPointerLeave, { passive: true });
    window.addEventListener('touchcancel', onPointerLeave, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    measureLayout();

    const wakeupInterval = window.setInterval(() => {
      if (timeFnRef.current() !== null) scheduleFrame();
    }, 250);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(wakeupInterval);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', measureLayout);
      reducedMotionQuery.removeEventListener('change', onReducedChange);
      coarsePointerQuery.removeEventListener('change', measureLayout);
      document.removeEventListener('visibilitychange', scheduleFrame);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', onPointerLeave);
      window.removeEventListener('touchcancel', onPointerLeave);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="udhaar-halo-canvas" />;
}
