"use client";

import { useEffect, useRef } from "react";

export default function RippleGrid({ surfaceRef, beat }) {
  const canvasRef = useRef(null);
  const waves = useRef([]);
  const fullMotion = useRef(false);

  useEffect(() => {
    fullMotion.current = beat === "shockwave" || beat === "rest";
    if (beat === "dot") waves.current = [];
    if (beat === "shockwave") {
      waves.current.push({ centered: true, born: performance.now(), lifetime: 1800, amplitude: 0.64 });
    }
  }, [beat]);

  useEffect(() => {
    const surface = surfaceRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, strength: 0, inside: false };
    const sample = { x: 0, y: 0 };
    let lastWake = null;
    let width = 0;
    let height = 0;
    let step = 0;
    let phase = 0;
    let motionLevel = 0.08;
    let lastFrame = 0;
    let frame = 0;
    let visible = true;
    let rings = [];

    function displaced(x, y) {
      const col = (x - width / 2) / step;
      const row = (y - height / 2) / step;
      let dx = step * motionLevel * (0.25 * Math.sin(row * 0.57 + col * 0.39 + phase)
        + 0.15 * Math.sin(row * 0.38 - col * 0.52 - phase * 0.71));
      let dy = step * motionLevel * (0.17 * Math.sin(col * 0.67 + row * 0.26 - phase * 0.82)
        + 0.10 * Math.sin(col * 0.4 - row * 0.43 + phase * 0.68));

      if (pointer.strength > 0.002) {
        const px = x + dx - pointer.x;
        const py = y + dy - pointer.y;
        const radius = Math.max(115, step * 1.95);
        const falloff = Math.exp(-(px * px + py * py) / (radius * radius));
        dx += px * falloff * pointer.strength * 0.82;
        dy += py * falloff * pointer.strength * 0.82;
      }

      for (const ring of rings) {
        const px = x - ring.x;
        const py = y - ring.y;
        const squared = px * px + py * py;
        if (squared < ring.innerSquared || squared > ring.outerSquared) continue;
        const distance = Math.sqrt(squared);
        const band = (distance - ring.radius) / ring.spread;
        const force = ring.strength * Math.cos(band * ring.frequency) * Math.exp(-band * band)
          / Math.max(distance, step * 0.14);
        dx += px * force;
        dy += py * force;
      }
      sample.x = x + dx;
      sample.y = y + dy;
    }

    function traceLine(startX, startY, endX, endY) {
      const samples = Math.ceil(Math.hypot(endX - startX, endY - startY) / Math.max(8, step / 6));
      displaced(startX, startY);
      let prevX = sample.x;
      let prevY = sample.y;
      ctx.moveTo(prevX, prevY);
      for (let index = 1; index <= samples; index++) {
        const t = index / samples;
        displaced(startX + (endX - startX) * t, startY + (endY - startY) * t);
        ctx.quadraticCurveTo(prevX, prevY, (prevX + sample.x) / 2, (prevY + sample.y) / 2);
        prevX = sample.x;
        prevY = sample.y;
      }
      ctx.lineTo(prevX, prevY);
    }

    function paint(now = performance.now()) {
      if (!step) return;
      // Prepare each moving crest once per frame, then sample it along both grid axes.
      waves.current = waves.current.filter((wave) => now - wave.born < wave.lifetime);
      rings = waves.current.map((wave) => {
        const age = Math.max(0, now - wave.born);
        const t = age / wave.lifetime;
        const spread = step * (wave.centered ? 1.7 : 0.58);
        const radius = wave.centered
          ? t * (Math.hypot(width / 2, height / 2) + spread)
          : age * (0.18 + step / 1000);
        const attack = Math.min(1, age / 110);
        const release = Math.min(1, (wave.lifetime - age) / 520);
        return {
          x: wave.centered ? width / 2 : wave.x,
          y: wave.centered ? height / 2 : wave.y,
          radius, spread, frequency: wave.centered ? 0.95 : 1.85,
          strength: step * wave.amplitude * (1 - 0.35 * t)
            * Math.sin(attack * Math.PI / 2) * Math.sin(release * Math.PI / 2),
          innerSquared: Math.max(0, radius - spread * 3) ** 2,
          outerSquared: (radius + spread * 3) ** 2,
        };
      });
      ctx.clearRect(0, 0, width, height);
      ctx.beginPath();
      const offsetX = (width * 0.5 + step * 0.16) % step;
      const offsetY = (height * 0.5 - step * 0.12) % step;
      for (let x = offsetX - 2 * step; x <= width + 2 * step; x += step) {
        traceLine(x, -2 * step, x, height + 2 * step);
      }
      for (let y = offsetY - 2 * step; y <= height + 2 * step; y += step) {
        traceLine(-2 * step, y, width + 2 * step, y);
      }
      ctx.strokeStyle = "rgba(247, 245, 240, 0.52)";
      ctx.lineWidth = Math.max(1.15, Math.min(3.1, step * 0.021));
      ctx.lineJoin = "round";
      ctx.stroke();
    }

    function animate(now) {
      const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
      lastFrame = now;
      motionLevel += ((fullMotion.current ? 1 : 0.08) - motionLevel) * (1 - Math.exp(-dt * 3));
      phase += dt * (0.08 + 0.29 * motionLevel);
      const ease = 1 - Math.exp(-dt * 12);
      pointer.x += (pointer.targetX - pointer.x) * ease;
      pointer.y += (pointer.targetY - pointer.y) * ease;
      const swell = 1 - Math.exp(-dt * (pointer.inside ? 8 : 4));
      pointer.strength += (Number(pointer.inside && fullMotion.current) - pointer.strength) * swell;
      paint(now);
      frame = window.requestAnimationFrame(animate);
    }

    function refresh() {
      window.cancelAnimationFrame(frame);
      lastFrame = 0;
      if (visible && !document.hidden && !motion.matches) {
        frame = window.requestAnimationFrame(animate);
      } else {
        waves.current = [];
        pointer.inside = false;
        pointer.strength = 0;
        paint();
      }
    }

    function resize() {
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = Math.max(48, Math.min(height, width * 0.88) / 9.1);
      paint();
    }

    function point(event) {
      if (!fullMotion.current || motion.matches || !event.isPrimary) return;
      const box = canvas.getBoundingClientRect();
      pointer.targetX = event.clientX - box.left;
      pointer.targetY = event.clientY - box.top;
      if (!pointer.inside && pointer.strength < 0.02) {
        pointer.x = pointer.targetX;
        pointer.y = pointer.targetY;
      }
      const now = performance.now();
      const press = event.type === "pointerdown";
      const moved = !lastWake || (now - lastWake.born > 150 &&
        Math.hypot(pointer.targetX - lastWake.x, pointer.targetY - lastWake.y) > step * 0.38);
      if ((press || moved) && waves.current.length < 9) {
        lastWake = {
          x: pointer.targetX, y: pointer.targetY, born: now,
          lifetime: 1800, amplitude: press ? 0.43 : 0.21,
        };
        waves.current.push(lastWake);
      }
      pointer.inside = true;
    }
    function leave() { pointer.inside = false; }
    function release(event) { if (event.pointerType !== "mouse") leave(); }

    resize();
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    viewport.observe(surface);
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    surface.addEventListener("pointermove", point, { passive: true });
    surface.addEventListener("pointerdown", point, { passive: true });
    surface.addEventListener("pointerleave", leave);
    surface.addEventListener("pointercancel", leave);
    surface.addEventListener("pointerup", release);
    refresh();
    return () => {
      window.cancelAnimationFrame(frame);
      size.disconnect();
      viewport.disconnect();
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      surface.removeEventListener("pointermove", point);
      surface.removeEventListener("pointerdown", point);
      surface.removeEventListener("pointerleave", leave);
      surface.removeEventListener("pointercancel", leave);
      surface.removeEventListener("pointerup", release);
    };
  }, [surfaceRef]);

  return <canvas ref={canvasRef} className="water-grid pointer-events-none absolute inset-0 size-full" aria-hidden="true" />;
}
