"use client";

import { useEffect, useRef, useState } from "react";

const VERT = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const GLYPHS = " .:-+=*#%@";
const CELL_CSS = 11;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uDpr;
uniform float uCell;
uniform float uWake;
uniform float uQuiet;
uniform sampler2D uAtlas;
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
  float cell = max(uCell * uDpr, 1.0);
  vec2 cellId = floor(gl_FragCoord.xy / cell);
  vec2 cellUv = fract(gl_FragCoord.xy / cell);
  vec2 cellCenter = (cellId + 0.5) * cell;

  vec2 p = (cellCenter - 0.5 * uRes) / uRes.y;
  vec2 mouseP = (uMouse * uRes - 0.5 * uRes) / uRes.y;
  float t = uTime;

  vec2 flow = vec2(
    fbm(p * 1.2 + vec2(t * 0.12, -t * 0.08)),
    fbm(p.yx * 1.2 + vec2(-t * 0.09, t * 0.11))
  ) - 0.5;
  vec2 advected = p * 1.05 + flow * 0.55;

  float dist = length(p - mouseP);
  float ripple = sin(dist * 22.0 - t * 5.0) * exp(-dist * 3.2) * uWake;
  float h = heightField(advected, t) + ripple * 0.22;

  float hx = heightField(advected + vec2(0.02, 0.0), t);
  float hy = heightField(advected + vec2(0.0, 0.02), t);
  vec3 n = normalize(vec3((h - hx) * 16.0, (h - hy) * 16.0, 0.28));
  vec3 light = normalize(vec3((uMouse.x - 0.5) * 1.2, (uMouse.y - 0.5) * 0.9, 0.78));
  float spec = pow(max(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0), 48.0);
  float ridge = clamp(length(n.xy) * 0.7, 0.0, 1.0);

  float swell = smoothstep(0.26, 0.74, h);
  float density = clamp(swell * 0.7 + ridge * 0.16 + spec * 0.5 + abs(ripple) * 0.2, 0.0, 0.999);
  float glyphCount = 10.0;
  float idx = floor(density * glyphCount);
  vec2 atlasUv = vec2((idx + cellUv.x) / glyphCount, cellUv.y);
  float glyph = texture(uAtlas, atlasUv).r;

  vec3 obsidian = vec3(0.020, 0.020, 0.027);
  vec3 deep = vec3(0.180, 0.063, 0.396);
  vec3 violet = vec3(0.357, 0.129, 0.714);
  vec3 era = vec3(0.545, 0.361, 0.965);
  vec3 lavender = vec3(0.769, 0.710, 0.992);
  vec3 crest = vec3(1.0);

  vec3 ink = deep;
  if (idx >= 7.0) ink = mix(lavender, crest, clamp(spec * 1.4 + swell * 0.35, 0.0, 1.0));
  else if (idx >= 4.0) ink = era;
  else if (idx >= 1.0) ink = mix(deep, violet, (idx - 1.0) / 3.0);

  vec3 col = mix(obsidian, ink, glyph);
  col = mix(obsidian, col, 1.0 - uQuiet * 0.42);
  fragColor = vec4(col, 1.0);
}`;

function createAtlas() {
  const cell = 64;
  const canvas = document.createElement("canvas");
  canvas.width = cell * GLYPHS.length;
  canvas.height = cell;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = `700 ${Math.round(cell * 0.92)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < GLYPHS.length; i++) {
    const glyph = GLYPHS[i] ?? " ";
    ctx.fillText(glyph, i * cell + cell / 2, cell / 2 + 1);
  }
  return canvas;
}

function slatCount(width: number) {
  if (width < 640) return 4;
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

export default function HoloLiquidStage({
  variant = "hero",
}: {
  variant?: "hero" | "ribbon";
}) {
  const ribbon = variant === "ribbon";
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

    const atlasCanvas = createAtlas();
    if (!atlasCanvas) {
      setWebgl(false);
      return;
    }
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      atlasCanvas,
    );

    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uDpr = gl.getUniformLocation(program, "uDpr");
    const uCell = gl.getUniformLocation(program, "uCell");
    const uWake = gl.getUniformLocation(program, "uWake");
    const uQuiet = gl.getUniformLocation(program, "uQuiet");
    const uAtlas = gl.getUniformLocation(program, "uAtlas");
    gl.uniform1i(uAtlas, 0);

    const mouse = { x: 0.5, y: 0.5 };
    const target = { x: 0.5, y: 0.5 };
    let wake = 0;
    let dpr = 1;
    let frame = 0;
    let running = false;
    let visible = true;
    const start = performance.now();

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      const prevX = mouse.x;
      const prevY = mouse.y;
      mouse.x += (target.x - mouse.x) * 0.08;
      mouse.y += (target.y - mouse.y) * 0.08;
      const speed = Math.hypot(mouse.x - prevX, mouse.y - prevY);
      wake = Math.min(1, wake * 0.92 + speed * 8);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduceMotion ? 1.6 : (now - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, 1 - mouse.y);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uCell, ribbon ? 9 : CELL_CSS);
      gl.uniform1f(uWake, reduceMotion ? 0 : wake);
      gl.uniform1f(uQuiet, ribbon ? 1 : 0);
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
      gl.deleteTexture(texture);
    };
  }, [ribbon]);

  return (
    <div
      ref={stageRef}
      className={
        ribbon
          ? "holo-stage relative h-10 w-full overflow-hidden rounded-card border border-mio-border sm:h-12"
          : "holo-stage relative mx-auto h-[220px] w-full max-w-5xl sm:h-[260px] md:h-[300px]"
      }
      aria-hidden
    >
      {webgl ? (
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 h-full w-full ${ribbon ? "opacity-70" : ""}`}
        />
      ) : (
        <div className="holo-fallback absolute inset-0" />
      )}
      {ribbon ? null : (
        <>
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
        </>
      )}
    </div>
  );
}
