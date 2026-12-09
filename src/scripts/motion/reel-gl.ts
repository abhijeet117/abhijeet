import { gsap } from "./core";

// The hero reel drawn as a deforming WebGL plane: a
// 32x32 grid where every vertex eases from the small window to the full screen on its own
// schedule (a weight from its position, so the right and top edges lead), while a horizontal
// wave carries the plane out to the right and back and a twist turns it about its centre.
// The video is the plane's texture, so the picture warps with it. Constants: wave strength 3,
// twist -1, and the curve and position scale/shift used for the weights.
const VERT = `#version 300 es
in vec2 aGrid;
uniform vec2 uView;
uniform vec4 uFrom;
uniform vec4 uTo;
uniform float uProgress;
out vec2 vUv;
out vec2 vSize;
out float vProgress;
const float TAU = 6.28318530718;
void main() {
  float xw = aGrid.x * 0.286 + 0.08;
  float yw = aGrid.y * 0.487 + 0.286;
  float weight = 2.0 - 0.5 * (pow(xw, 0.4) + pow(xw, 9.0) + pow(yw, 0.02) + pow(yw, -0.58));
  float p = smoothstep(weight * 0.3, 0.7 + weight * 0.3, uProgress);
  vec4 r = mix(uFrom, uTo, p);
  r.x += 3.0 * r.z * (0.5 - 0.5 * cos(p * TAU));
  vec2 local = aGrid * r.zw - 0.5 * r.zw;
  float a = -2.0 * (smoothstep(0.0, 1.0, p) - p);
  vec2 turned = vec2(local.x * cos(a) - local.y * sin(a), local.x * sin(a) + local.y * cos(a));
  vec2 px = r.xy + 0.5 * r.zw + turned;
  vUv = aGrid;
  vSize = r.zw;
  vProgress = p;
  gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vSize;
in float vProgress;
uniform sampler2D uTex;
uniform float uTexAspect;
uniform float uRadius;
out vec4 outColor;
float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
void main() {
  float scale = (vSize.x / vSize.y) / uTexAspect;
  vec2 uv = scale < 1.0 ? vec2((vUv.x - 0.5) * scale + 0.5, vUv.y) : vec2(vUv.x, (vUv.y - 0.5) / scale + 0.5);
  float d = roundedBox((vUv - 0.5) * vSize, 0.5 * vSize, mix(uRadius, 0.0, vProgress));
  float alpha = smoothstep(0.0, -fwidth(d), d);
  outColor = vec4(texture(uTex, uv).rgb * alpha, alpha);
}`;

const SEGMENTS = 32;

const compile = (gl: WebGL2RenderingContext, type: number, src: string) => {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
};

export interface ReelGL {
  setProgress: (p: number) => void;
}

/** Starts the WebGL reel, or returns null (the clip-path reel is used instead). */
export const initReelGL = (canvas: HTMLCanvasElement, video: HTMLVideoElement, small: () => { w: number; h: number }): ReelGL | null => {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: true, alpha: true });
  if (!gl) return null;
  let program: WebGLProgram;
  try {
    program = gl.createProgram()!;
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  } catch {
    return null;
  }
  gl.useProgram(program);

  const grid: number[] = [];
  for (let y = 0; y <= SEGMENTS; y++) for (let x = 0; x <= SEGMENTS; x++) grid.push(x / SEGMENTS, y / SEGMENTS);
  const index: number[] = [];
  for (let y = 0; y < SEGMENTS; y++)
    for (let x = 0; x < SEGMENTS; x++) {
      const i = y * (SEGMENTS + 1) + x;
      index.push(i, i + 1, i + SEGMENTS + 1, i + 1, i + SEGMENTS + 2, i + SEGMENTS + 1);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "aGrid");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uView = u("uView");
  const uFrom = u("uFrom");
  const uTo = u("uTo");
  const uProgress = u("uProgress");
  const uTexAspect = u("uTexAspect");
  gl.uniform1f(u("uRadius"), 20);
  gl.uniform1i(u("uTex"), 0);

  let progress = 0;
  let hasFrame = false;
  let fresh = true;
  let dirty = true;
  let width = 0;
  let height = 0;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    dirty = true;
  };
  resize();
  addEventListener("resize", resize);

  // Upload a video frame only when a new one is presented.
  const watch = () => {
    fresh = true;
    video.requestVideoFrameCallback?.(watch);
  };
  if ("requestVideoFrameCallback" in video) video.requestVideoFrameCallback(watch);

  // Idle unless a new video frame arrived or the progress/viewport changed.
  const draw = () => {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && (fresh || !("requestVideoFrameCallback" in video))) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.uniform1f(uTexAspect, video.videoWidth / Math.max(1, video.videoHeight));
      // Until the first frame, the stage keeps its CSS window (dark panel) as a placeholder.
      if (!hasFrame) document.documentElement.classList.add("reel-gl");
      hasFrame = true;
      fresh = false;
      dirty = true;
    }
    if (!hasFrame || !dirty) return;
    const s = small();
    gl.uniform2f(uView, width, height);
    gl.uniform4f(uFrom, (width - s.w) / 2, (height - s.h) / 2, s.w, s.h);
    gl.uniform4f(uTo, 0, 0, width, height);
    gl.uniform1f(uProgress, progress);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    dirty = false;
  };
  gsap.ticker.add(draw);

  return {
    setProgress: (p: number) => {
      if (p !== progress) dirty = true;
      progress = p;
    },
  };
};
