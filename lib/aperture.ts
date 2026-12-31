import { createFilms } from "./film";
import imageLoader from "./imageLoader";
import { CLEAR_FROM, CLEAR_TO, THREAD_NODES } from "./thread";

const VERTEX = `#version 300 es
in vec2 position;
out vec2 screen;
void main() {
  screen = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
const int NODES = ${THREAD_NODES};
in vec2 screen;
out vec4 color;
uniform sampler2D fromMap;
uniform sampler2D toMap;
uniform vec4 fromCrop;
uniform vec4 toCrop;
uniform vec2 shades;
uniform vec2 dims;
uniform vec2 solids;
uniform vec2 grains;
uniform float line[NODES];
uniform bool stacked;
uniform float seed;
uniform float progress;
uniform float direction;
uniform vec2 resolution;

const vec3 INK = vec3(0.043, 0.043, 0.047);

float grain() {
  return fract(sin(dot(floor(gl_FragCoord.xy * 0.5) + seed, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
}

vec3 look(sampler2D map, vec4 crop, float shade, float dim, vec2 at, float zoom) {
  vec2 acrossStep = vec2(crop.z * zoom / resolution.x, 0.0);
  vec2 downStep = vec2(0.0, crop.w * zoom / resolution.y);
  vec3 photo = textureGrad(map, crop.xy + at * crop.zw, acrossStep, downStep).rgb;
  return photo * (1.0 - dim) * (1.0 - shade * (1.0 - smoothstep(0.0, 0.26, screen.y)));
}

float threadAt(float x) {
  float along = clamp(x, 0.0, 1.0) * float(NODES - 1);
  int node = min(int(along), NODES - 2);
  float t = along - float(node);
  float a = line[max(node - 1, 0)];
  float b = line[node];
  float c = line[node + 1];
  float d = line[min(node + 2, NODES - 1)];
  return b + 0.5 * t * (c - a + t * (2.0 * a - 5.0 * b + 4.0 * c - d + t * (3.0 * (b - c) + d - a)));
}

void main() {
  bool opening = direction > 0.0;
  float open = opening ? progress : 1.0 - progress;
  float side = screen.y - 0.5;
  float away = abs(side) * 2.0;
  float edge = 2.0 / resolution.y;

  float clear = smoothstep(${CLEAR_FROM}, ${CLEAR_TO}, screen.x);
  float swell = opening ? max(threadAt(screen.x) * clear - 0.004, 0.0) : 0.0;
  float reach = max(open, swell);
  float cover = reach <= 0.0 ? 0.0 : open >= 1.0 ? 1.0 : 1.0 - smoothstep(reach - edge, reach + edge, away);

  float beyond = max(away - reach, 0.0) * 0.5;
  float within = max(reach - away, 0.0) * 0.5;
  float gathered = max(swell - open, 0.0) * 0.42 * exp(-beyond / 0.16);
  float zoom = mix(0.86, 1.0, open);
  vec2 insideAt = 0.5 + (screen - 0.5) * zoom;
  vec2 outsideAt = vec2(screen.x, screen.y - sign(side) * (open * 0.12 + gathered));

  vec3 incoming = look(toMap, toCrop, shades.y, dims.y, opening ? insideAt : outsideAt, opening ? zoom : 1.0);
  vec3 outgoing = look(fromMap, fromCrop, shades.x, dims.x, opening ? outsideAt : insideAt, opening ? 1.0 : zoom);
  float noise = grain() * 0.055;
  outgoing += noise * grains.x;
  incoming += noise * grains.y;
  outgoing = mix(outgoing, INK, solids.x);
  incoming = mix(incoming, INK, solids.y);

  float depth = smoothstep(0.0, 0.06, reach) * (1.0 - smoothstep(0.5, 1.0, open));
  bool upper = side < 0.0;
  float under = 1.0 - smoothstep(-0.5, 0.5, side * 2.0 / max(reach, 0.001));
  vec3 inside = opening ? incoming : outgoing;
  inside *= 1.0 - depth * mix(0.25, 0.6, under) * exp(-within / mix(0.01, 0.02, under));
  vec3 outside = (opening ? outgoing : incoming) * (1.0 - 0.45 * open);
  outside *= 1.0 + depth * (upper ? -0.22 : 0.2) * exp(-beyond / 0.014);
  color = stacked ? vec4(inside, cover) : vec4(mix(outside, inside, cover), 1.0);
}`;

const SLACK = new Float32Array(THREAD_NODES);
const MAX_PIXELS = 4_600_000;

export type Crop = [number, number, number, number];
type Framing = { focusX: number; focusY: number; centred: boolean };
type Loaded = { texture: WebGLTexture; ratio: number };

async function fitToScreen(whole: ImageBitmap) {
  if (!window.matchMedia("(pointer: coarse)").matches) return whole;
  const density = Math.min(window.devicePixelRatio, 2);
  const ratio = whole.height / whole.width;
  const width = Math.ceil(Math.max(window.innerWidth, window.innerHeight / ratio) * density);
  if (whole.width < width * 1.15) return whole;
  const fitted = await createImageBitmap(whole, {
    resizeWidth: width,
    resizeHeight: Math.round(width * ratio),
    resizeQuality: "high",
  });
  whole.close();
  return fitted;
}

type Sources = { images: string[]; films: (string | undefined)[]; shades: number[]; dims: number[] };

export function createAperture(canvas: HTMLCanvasElement, { images, films: filmSources, shades, dims }: Sources) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const corner = gl.getAttribLocation(program, "position");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    fromCrop: uniform("fromCrop"),
    toCrop: uniform("toCrop"),
    shades: uniform("shades"),
    dims: uniform("dims"),
    solids: uniform("solids"),
    grains: uniform("grains"),
    line: uniform("line"),
    stacked: uniform("stacked"),
    seed: uniform("seed"),
    progress: uniform("progress"),
    direction: uniform("direction"),
    resolution: uniform("resolution"),
  };
  gl.uniform1i(uniform("fromMap"), 0);
  gl.uniform1i(uniform("toMap"), 1);
  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");

  const films = createFilms(gl, [...filmSources]);
  const loaded = new Map<number, Loaded>();
  const decoded = new Map<number, ImageBitmap>();
  const abort = new AbortController();
  let failed = 0;
  let kept = images.length;
  let width = 1;
  let height = 1;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = Math.min(window.devicePixelRatio, 2, Math.sqrt(MAX_PIXELS / (width * height)));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(at.resolution, canvas.width, canvas.height);
    gl!.clearColor(0.043, 0.043, 0.047, 1);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
  }

  async function decode(index: number) {
    const upright = window.matchMedia("(orientation: portrait)").matches;
    const size = upright && window.innerWidth <= 600 ? 1080 : 2560;
    const response = await fetch(imageLoader({ src: images[index], width: size }), { signal: abort.signal });
    if (!response.ok) throw new Error(`${images[index]} ${response.status}`);
    const blob = await response.blob();
    const whole = await createImageBitmap(blob);
    const bitmap = await fitToScreen(whole);
    if (abort.signal.aborted || index >= kept) {
      bitmap.close();
      return;
    }
    decoded.set(index, bitmap);
  }

  async function loadFrom(first: number) {
    const attempt = async (index: number) => {
      try {
        await decode(index);
      } catch (error) {
        if (abort.signal.aborted) return;
        failed += 1;
        console.error(error);
      }
    };
    await attempt(first);
    await Promise.all(images.map((_, index) => (index === first ? null : attempt(index))));
  }

  function upload(index: number) {
    const entry = decoded.get(index);
    if (!entry) return false;
    const bitmap = entry;
    const texture = gl!.createTexture();
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, gl!.RGBA, gl!.UNSIGNED_BYTE, bitmap);
    gl!.generateMipmap(gl!.TEXTURE_2D);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    if (anisotropy) gl!.texParameterf(gl!.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    loaded.set(index, { texture, ratio: bitmap.height / bitmap.width });
    decoded.delete(index);
    bitmap.close();
    return true;
  }

  function keepFirst(count: number) {
    kept = count;
    for (const [index, { texture }] of loaded) {
      if (index < kept) continue;
      gl!.deleteTexture(texture);
      loaded.delete(index);
    }
    for (const [index, bitmap] of decoded) {
      if (index < kept) continue;
      bitmap.close();
      decoded.delete(index);
    }
  }

  function uploadNext() {
    const [index] = decoded.keys();
    if (index !== undefined) upload(index);
  }

  function crop(index: number, { focusX, focusY, centred }: Framing, travelled: number): Crop {
    const entry = loaded.get(index);
    if (!entry) return [0, 0, 1, 1];
    const film = films.playing(index);
    const ratio = film?.ratio ?? entry.ratio;
    const screenRatio = height / width;
    const line = film ? 0.5 : focusY;
    const tallest = centred || film ? 2 * Math.min(line, 1 - line) : 1;
    const rows = Math.min(screenRatio / ratio, tallest);
    const columns = (rows * ratio) / screenRatio;
    const zoom = 1 - travelled * 0.04;
    const above = Math.min(Math.max(line - rows / 2, 0), 1 - rows);
    const middle = Math.min(Math.max(film ? 0.5 : focusX, columns / 2), 1 - columns / 2);
    return [middle - (columns * zoom) / 2, above + (rows * (1 - zoom)) / 2, columns * zoom, rows * zoom];
  }

  const isSolid = (index: number) => (index < 0 || index >= images.length ? 1 : 0);

  function draw(
    from: number,
    fromCrop: Crop,
    to: number,
    toCrop: Crop,
    progress: number,
    direction: number,
    thread = SLACK,
  ) {
    const [spare] = loaded.values();
    const target = loaded.get(to) ?? spare;
    const origin = loaded.get(from) ?? target;
    if (!target || !origin) return;
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, films.playing(from)?.texture ?? origin.texture);
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, films.playing(to)?.texture ?? target.texture);
    gl!.uniform4fv(at.fromCrop, fromCrop);
    gl!.uniform4fv(at.toCrop, toCrop);
    gl!.uniform2f(at.shades, shades[from] ?? 0, shades[to] ?? 0);
    gl!.uniform2f(at.dims, dims[from] ?? 0, dims[to] ?? 0);
    gl!.uniform2f(at.solids, isSolid(from), isSolid(to));
    gl!.uniform2f(at.grains, films.playing(from) ? 1 : 0, films.playing(to) ? 1 : 0);
    gl!.uniform1fv(at.line, thread);
    gl!.uniform1f(at.seed, Math.floor(performance.now() / 42) % 251);
    gl!.uniform1f(at.progress, progress);
    gl!.uniform1f(at.direction, direction);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  function drawLayers(layers: { index: number; crop: Crop; open: number }[]) {
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.enable(gl!.SCISSOR_TEST);
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.SRC_ALPHA, gl!.ONE_MINUS_SRC_ALPHA);
    gl!.uniform1i(at.stacked, 1);
    for (const layer of layers) {
      const rows = layer.open >= 1 ? canvas.height : Math.min(Math.ceil(layer.open * canvas.height) + 2, canvas.height);
      if (rows <= 0) continue;
      gl!.scissor(0, Math.round((canvas.height - rows) / 2), canvas.width, rows);
      draw(-1, layer.crop, layer.index, layer.crop, layer.open, 1);
    }
    gl!.uniform1i(at.stacked, 0);
    gl!.disable(gl!.BLEND);
    gl!.disable(gl!.SCISSOR_TEST);
  }

  function dispose() {
    abort.abort();
    films.dispose();
    for (const entry of loaded.values()) gl!.deleteTexture(entry.texture);
    for (const bitmap of decoded.values()) bitmap.close();
    loaded.clear();
    decoded.clear();
  }

  return {
    resize,
    loadFrom,
    upload,
    uploadNext,
    keepFirst,
    crop,
    draw,
    drawLayers,
    dispose,
    films,
    has: (index: number) => loaded.has(index) || index === images.length,
    prepared: () => (loaded.size + failed) / images.length,
  };
}
