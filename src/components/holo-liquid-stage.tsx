"use client";

import { useEffect, useRef, useState } from "react";

const VERT = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float heightField(vec2 p, float t) {
  vec2 q = vec2(
    fbm(p + vec2(0.0, t * 0.18)),
    fbm(p + vec2(5.2, 1.3) - t * 0.14)
  );
  vec2 r = vec2(
    fbm(p + 3.6 * q + vec2(1.7, 9.2) + t * 0.11),
    fbm(p + 3.6 * q + vec2(8.3, 2.8) - t * 0.09)
  );
  return fbm(p + 3.8 * r);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  p += (uMouse - 0.5) * 0.18;
  float t = uTime;

  float h = heightField(p * 1.55, t);
  float hx = heightField((p + vec2(0.012, 0.0)) * 1.55, t);
  float hy = heightField((p + vec2(0.0, 0.012)) * 1.55, t);
  vec3 n = normalize(vec3((h - hx) * 18.0, (h - hy) * 18.0, 0.22));

  vec3 light = normalize(vec3((uMouse.x - 0.5) * 1.4, (uMouse.y - 0.5) * 1.1, 0.72));
  vec3 view = vec3(0.0, 0.0, 1.0);
  vec3 halfV = normalize(light + view);
  float ndl = max(dot(n, light), 0.0);
  float spec = pow(max(dot(n, halfV), 0.0), 140.0);
  float specWide = pow(max(dot(n, halfV), 0.0), 28.0);
  float ridge = pow(clamp(length(n.xy) * 0.55, 0.0, 1.0), 2.2);
  float fres = pow(1.0 - max(dot(n, view), 0.0), 3.0);

  vec3 obsidian = vec3(0.020, 0.020, 0.027);
  vec3 shadow = vec3(0.118, 0.039, 0.235);
  vec3 fold = vec3(0.298, 0.114, 0.584);
  vec3 era = vec3(0.545, 0.361, 0.965);
  vec3 lavender = vec3(0.769, 0.710, 0.992);
  vec3 chrome = vec3(0.961, 0.953, 1.0);

  vec3 col = mix(obsidian, shadow, smoothstep(0.28, 0.48, h));
  col = mix(col, fold, smoothstep(0.46, 0.62, h) * 0.85);
  col = mix(col, era, smoothstep(0.58, 0.78, h) * (0.25 + 0.75 * ndl));
  col = mix(col, lavender, fres * 0.28 + ridge * 0.22);
  col += chrome * spec * 1.8;
  col += lavender * specWide * 0.22;
  col = mix(col, chrome, smoothstep(0.92, 1.0, spec + ridge * 0.15));

  fragColor = vec4(col, 1.0);
}`;

function slatCount(width: number) {
  if (width < 420) return 4;
  if (width < 640) return 5;
  if (width < 1024) return 6;
  return 8;
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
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

export default function HoloLiquidStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webgl, setWebgl] = useState(true);
  const [slats, setSlats] = useState(8);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [hotSlat, setHotSlat] = useState<number | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      setWebgl(false);
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      setWebgl(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebgl(false);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "aPos");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebgl(false);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uMouse = gl.getUniformLocation(program, "uMouse");

    const mouse = { x: 0.5, y: 0.5 };
    const target = { x: 0.5, y: 0.5 };
    let frame = 0;
    let running = false;
    let visible = true;
    const start = performance.now();

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      gl.viewport(0, 0, width, height);
      setSlats(slatCount(rect.width));
      setStageSize({ width: rect.width, height: rect.height });
    };

    const draw = (now: number) => {
      mouse.x += (target.x - mouse.x) * 0.06;
      mouse.y += (target.y - mouse.y) * 0.06;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduceMotion ? 1.6 : (now - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, 1 - mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      if (!running) return;
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (running || reduceMotion || !visible || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      target.x = (event.clientX - rect.left) / rect.width;
      target.y = (event.clientY - rect.top) / rect.height;
      const count = slatCount(rect.width);
      const gap = 10;
      const slatW = (rect.width - gap * (count - 1)) / count;
      const x = event.clientX - rect.left;
      const index = Math.floor(x / (slatW + gap));
      setHotSlat(index >= 0 && index < count ? index : null);
    };

    const onLeave = () => {
      target.x = 0.5;
      target.y = 0.5;
      setHotSlat(null);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 },
    );

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    resize();
    draw(performance.now());
    if (reduceMotion) {
      draw(performance.now());
    } else {
      startLoop();
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduceMotion || !running) draw(performance.now());
    });

    observer.observe(stage);
    resizeObserver.observe(stage);
    stage.addEventListener("pointermove", onPointer);
    stage.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      stage.removeEventListener("pointermove", onPointer);
      stage.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="holo-stage relative mx-auto h-[220px] w-full max-w-5xl sm:h-[260px] md:h-[300px]"
      aria-hidden
    >
      {webgl ? (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      ) : (
        <div className="holo-fallback absolute inset-0" />
      )}
      <svg className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <mask id="holo-slat-mask">
            <rect width="100%" height="100%" fill="white" />
            {Array.from({ length: slats }, (_, index) => {
              const gap = 10;
              const width =
                stageSize.width > 0
                  ? (stageSize.width - gap * (slats - 1)) / slats
                  : 0;
              return (
                <rect
                  key={index}
                  x={index * (width + gap)}
                  y="0"
                  width={width}
                  height={stageSize.height || "100%"}
                  rx="12"
                  ry="12"
                  fill="black"
                />
              );
            })}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="var(--mio-bg)"
          mask="url(#holo-slat-mask)"
        />
      </svg>
      <div
        className="pointer-events-none absolute inset-0 grid h-full"
        style={{
          gridTemplateColumns: `repeat(${slats}, minmax(0, 1fr))`,
          gap: "10px",
        }}
      >
        {Array.from({ length: slats }, (_, index) => (
          <div
            key={index}
            className={`rounded-xl border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-[border-color,box-shadow] duration-mio ${
              hotSlat === index
                ? "border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.38)]"
                : ""
            }`}
          />
        ))}
      </div>
    </div>
  );
}
