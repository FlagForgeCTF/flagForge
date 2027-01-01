// The 3D room. The world is drawn small, then shown as solid shapes with characters printed on them, like the cat on the home page.
// No library: a few hundred boxes, balls and cones.
import type { Ink, Result } from "./types";

type V3 = [number, number, number];
export type View = "room" | "you" | "site" | "cat" | "answer";

const RAMP = " .:-=+*#%@", HEX = "0123456789abcdef";
const AMBER: V3 = [1, 0.7, 0.02], RED: V3 = [1, 0.3, 0.24], STEEL: V3 = [0.42, 0.55, 0.68], CREAM: V3 = [0.965, 0.935, 0.88], DARK: V3 = [0.2, 0.26, 0.32], NIGHT: V3 = [0.05, 0.06, 0.08];
const INK: Record<Ink, V3> = { site: STEEL, data: AMBER, code: RED, gone: DARK };
const YOU: V3 = [-6.3, 0, 0.9], SITE: V3 = [-0.3, 0, -0.9], VAULT: V3 = [6.4, 0, 0];

const SCENE_VS = `#version 300 es
in vec3 p,n;in mat4 m;in vec4 c;in float k;uniform mat4 vp;out vec3 N,W;flat out vec4 C;flat out float K;
void main(){vec4 w=m*vec4(p,1);W=w.xyz;N=normalize(transpose(inverse(mat3(m)))*n);C=c;K=k;gl_Position=vp*w;}`;
const SCENE_FS = `#version 300 es
precision highp float;in vec3 N,W;flat in vec4 C;flat in float K;uniform vec4 lamp;layout(location=0) out vec4 a;layout(location=1) out vec4 b;
void main(){vec3 n=normalize(N);float v;
if(K<.5){vec2 g=abs(fract(W.xz*.5)-.5);float line=step(.47,max(g.x,g.y));float d=length(W.xz-lamp.xz);v=line*(.1+.4*exp(-d*d*.03))*smoothstep(17.,6.,length(W.xz));a=vec4(mix(vec3(.42,.55,.68),lamp.w>.5?vec3(1.,.3,.24):vec3(1.,.7,.02),exp(-d*d*.06)*.8),v);b=vec4(.5,1,.5,0);return;}
v=.16+.62*max(dot(n,normalize(vec3(-.45,.75,.6))),0.)+.18*max(dot(n,vec3(.8,.1,.3)),0.);
v=C.a>1.5?(n.z>.8?0.:v):max(v,C.a);a=vec4(C.rgb,clamp(v,0.,1.));b=vec4(n*.5+.5,K/255.);}`;
const TEXT_VS = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1,0,1);}`;
const TEXT_FS = `#version 300 es
precision highp float;uniform sampler2D look,shape,font;uniform vec2 cell;uniform ivec2 grid;uniform float time,quiet;uniform vec3 ring;out vec4 o;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
const ivec2 SUB=ivec2(3,4);
void main(){vec2 c=gl_FragCoord.xy/cell,f=fract(c);ivec2 i=ivec2(c);if(i.x>=grid.x||i.y>=grid.y){o=vec4(.040,.051,.063,1);return;}
// Fine dots for the solid shapes and their outlines, one dot in the middle of the cell for the character on top
ivec2 s=ivec2(c*vec2(SUB)),top=grid*SUB-1;vec4 a=texelFetch(look,s,0),b=texelFetch(shape,s,0),A=texelFetch(look,i*SUB+SUB/2,0),B=texelFetch(shape,i*SUB+SUB/2,0);
vec4 r=texelFetch(shape,min(s+ivec2(1,0),top),0),d=texelFetch(shape,max(s-ivec2(0,1),ivec2(0)),0);
bool edge=abs(r.a-b.a)>.002||abs(d.a-b.a)>.002||distance(r.rgb,b.rgb)>.4||distance(d.rgb,b.rgb)>.4;
float away=length((c-ring.xy/cell)*cell)-ring.z*cell.x*150.,wave=exp(-away*away/(cell.x*cell.x*70.))*(1.-ring.z)*step(.001,ring.z);
vec3 col=a.rgb*a.a*.5;float g=0.,v=0.;vec3 pen=A.rgb;
if(B.a<.002){float beat=floor(time*2.+h(vec2(i))*9.);g=10.+floor(h(vec2(i)+beat)*16.);v=step(.9,h(vec2(i)+beat*.37))*.1+wave*.9;pen=mix(vec3(.34,.44,.55),vec3(1.,.3,.24),min(1.,wave*3.));}
else{v=A.a;g=floor(clamp(v,0.,1.)*9.49);v=.25+.75*v;v*=step(abs(B.a-b.a),.002)*step(.04,A.a);}
if(edge&&(b.a>.002||r.a>.002||d.a>.002))col=max(col,mix(b.a>.002?a.rgb:pen,vec3(.965,.935,.88),.35)*.72);
col+=pen*texture(font,vec2((g+f.x)/26.,1.-f.y)).r*v*.8;
o=vec4(vec3(.040,.051,.063)+col*smoothstep(quiet-cell.x*10.,quiet+cell.x*12.,gl_FragCoord.x),1);}`;

const mul = (a: Float32Array, b: Float32Array) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Boxes, balls and cones, one unit wide, as triangles with normals. */
function shapes() {
  const box: number[] = [], ball: number[] = [], cone: number[] = [];
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
    const p = [0, 0, 0], n = [0, 0, 0];
    p[axis] = side / 2; p[(axis + 1) % 3] = u / 2; p[(axis + 2) % 3] = v / 2; n[axis] = side;
    box.push(...p, ...n);
  }
  const S = 18, R = 10, turn = (i: number) => (i / S) * Math.PI * 2;
  for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
    const t = turn(i + a), f = ((j + b) / R) * Math.PI, n = [Math.sin(f) * Math.cos(t), Math.cos(f), Math.sin(f) * Math.sin(t)];
    ball.push(n[0] / 2, n[1] / 2, n[2] / 2, ...n);
  }
  for (let i = 0; i < S; i++) {
    const [c0, s0, c1, s1] = [Math.cos(turn(i)) / 2, Math.sin(turn(i)) / 2, Math.cos(turn(i + 1)) / 2, Math.sin(turn(i + 1)) / 2];
    for (const [c, s, y] of [[c0, s0, -0.5], [c1, s1, -0.5], [0, 0, 0.5]]) cone.push(c, y, s, c0 * 1.8, 0.45, s0 * 1.8);
  }
  return { box, ball, cone };
}
type Shape = keyof ReturnType<typeof shapes>;

interface Look {
  color: V3;
  /** Lit from inside, 0 to 1. 2 keeps the front dark, for words */
  glow?: number;
  spin?: V3;
}

interface Piece {
  text: string;
  ink: Ink;
  broken: boolean;
  w: number;
  at: V3;
  to: V3;
  size: number;
  tilt: number;
}

export interface Stage {
  /** The command as it stands while someone types */
  build: (result: Result) => void;
  /** Go and look at a stop. `play` runs what happens there; without it the end is shown */
  view: (view: View, play?: boolean) => void;
  reset: () => void;
  destroy: () => void;
}

interface Options {
  records: [string, string][];
  /** Pixels on the left that words cover */
  covered: () => number;
  /** Somebody clicked a thing in the room */
  pick: (view: View) => void;
}

/** Returns null without WebGL2; the page then shows the command as text. */
export function createStage(box: HTMLElement, { records, covered, pick }: Options): Stage | null {
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 block h-full w-full touch-pan-y cursor-grab active:cursor-grabbing";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;

  const compile = (vs: string, fs: string) => {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("The room didn't compile:", gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map((s) => gl.getShaderInfoLog(s)));
      return null;
    }
    const places: Record<string, WebGLUniformLocation | null> = {};
    return { program, at: (name: string) => (places[name] ??= gl.getUniformLocation(program, name)) };
  };
  const scene = compile(SCENE_VS, SCENE_FS), type = compile(TEXT_VS, TEXT_FS);
  if (!scene || !type) return null;

  // One buffer of copies per shape: matrix, colour and glow, and a number that tells things apart at their edges
  const FLOATS = 21;
  const kinds = Object.fromEntries(Object.entries(shapes()).map(([name, mesh]) => {
    const vao = gl.createVertexArray(), copies = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh), gl.STATIC_DRAW);
    const slot = (attribute: string) => gl.getAttribLocation(scene.program, attribute);
    for (const [attribute, from] of [["p", 0], ["n", 12]] as const) {
      gl.enableVertexAttribArray(slot(attribute));
      gl.vertexAttribPointer(slot(attribute), 3, gl.FLOAT, false, 24, from);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, copies);
    for (const [at, count, from] of [[slot("m"), 4, 0], [slot("m") + 1, 4, 16], [slot("m") + 2, 4, 32], [slot("m") + 3, 4, 48], [slot("c"), 4, 64], [slot("k"), 1, 80]]) {
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, count, gl.FLOAT, false, FLOATS * 4, from);
      gl.vertexAttribDivisor(at, 1);
    }
    return [name, { vao, copies, corners: mesh.length / 6, list: [] as number[] }];
  })) as Record<Shape, { vao: WebGLVertexArrayObject; copies: WebGLBuffer; corners: number; list: number[] }>;
  const blank = gl.createVertexArray();

  let name = 0;
  const put = (shape: Shape, [x, y, z]: V3, [w, h, d]: V3, { color, glow = 0, spin = [0, 0, 0] }: Look) => {
    const [a, b, c] = spin, [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
    name = (name % 250) + 1;
    kinds[shape].list.push(
      (cb * cc + sb * sa * sc) * w, ca * sc * w, (cb * sa * sc - sb * cc) * w, 0,
      (sb * sa * cc - cb * sc) * h, ca * cc * h, (sb * sc + cb * sa * cc) * h, 0,
      sb * ca * d, -sa * d, cb * ca * d, 0, x, y, z, 1, ...color, glow, name,
    );
  };

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const words = document.createElement("div");
  words.className = "pointer-events-none absolute inset-0 overflow-hidden";
  words.setAttribute("aria-hidden", "true");
  const tags: HTMLSpanElement[] = [];
  let used = 0;

  let W = 0, H = 0, dpr = 1, cw = 6, ch = 10, cols = 1, lines = 1;
  let raf = 0, last = 0, t = 0, since = 0, seen = true, lost = false, ring = 0;
  let view: View = "room", playing = false, result: Result | null = null, pieces: Piece[] = [], wall: [number, number] = [6, 2];
  let shake = 0, yaw = 0, pitch = 0, vp = new Float32Array(16);
  const drawers = records.map(() => 0), shards: { at: V3; go: V3; life: number }[] = [];
  const eye = { x: 0, y: 3, z: 0, far: 20, yaw: 0.3, pitch: 0.42 };

  const textures = [0, 1].map(() => gl.createTexture()), target = gl.createFramebuffer(), depth = gl.createRenderbuffer(), font = gl.createTexture();
  const plain = (texture: WebGLTexture | null, filter: number) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  };

  const size = () => {
    W = box.clientWidth;
    H = box.clientHeight;
    if (!W || !H || lost) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cw = Math.max(4, Math.round(Math.max(4.4, Math.min(6, W / 240)) * dpr));
    ch = Math.round(cw * 1.7);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    cols = Math.ceil(canvas.width / cw);
    lines = Math.ceil(canvas.height / ch);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    textures.forEach((texture, i) => {
      plain(texture, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols * 3, lines * 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
    });
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, cols * 3, lines * 4);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    const sheet = document.createElement("canvas"), glyphs = [...(RAMP + HEX)];
    sheet.width = cw * glyphs.length;
    sheet.height = ch;
    const g = sheet.getContext("2d")!;
    g.fillRect(0, 0, sheet.width, ch);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `700 ${Math.round(ch * 0.94)}px Consolas, ui-monospace, monospace`;
    glyphs.forEach((c, i) => {
      g.save();
      g.beginPath();
      g.rect(i * cw, 0, cw, ch);
      g.clip();
      g.fillText(c, (i + 0.5) * cw, ch * 0.54);
      g.restore();
    });
    plain(font, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    if (result) layout(result);
    wake();
  };

  /** Stacks the blocks in rows, like words on a page. */
  const layout = (next: Result) => {
    const most = W - covered() < 620 ? 27 : 44, CHAR = 0.17, GAP = 0.16, TALL = 0.92;
    const rows: { text: string; ink: Ink; broken: boolean; w: number }[][] = [[]];
    let used = 0;
    for (const b of next.blocks) {
      const text = b.text.length > most ? `${b.text.slice(0, most - 1)}…` : b.text, length = text.length + 2;
      if (rows[rows.length - 1].length && (b.row || used + length > most + 2)) {
        rows.push([]);
        used = 0;
      }
      used += length + 1;
      rows[rows.length - 1].push({ text, ink: b.ink, broken: !!b.broken, w: length * CHAR });
    }
    const wide = Math.max(...rows.map((r) => r.reduce((n, b) => n + b.w + GAP, -GAP)));
    wall = [Math.max(wide, 5), rows.length * TALL];
    const old = pieces;
    let n = 0;
    pieces = rows.flatMap((row, y) => {
      let x = -wide / 2;
      return row.map(({ text, ink, broken, w }) => {
        const was = old[n++];
        const to: V3 = [x + w / 2, (rows.length - y - 0.5) * TALL, ink === "code" ? 0.75 : ink === "gone" ? -0.5 : 0];
        x += w + GAP;
        return { text, ink, broken, w, to, at: was ? [...was.at] : [to[0], to[1] + 2, to[2] + 2], size: 1, tilt: ink === "gone" ? 0.12 : 0 } as Piece;
      });
    });
  };

  const VIEWS: Record<View, () => { at: V3; w: number; h: number; yaw: number; pitch: number }> = {
    room: () => ({ at: [0, 2.6, 0], w: 17.2, h: 9, yaw: -0.2, pitch: 0.34 }),
    you: () => ({ at: [-3.4, 2.2, 0], w: 10, h: 6, yaw: -0.25, pitch: 0.22 }),
    site: () => ({ at: [SITE[0], 3.1 + wall[1] * 0.32, 0.5], w: wall[0] + 1, h: wall[1] + 5.4, yaw: 0.1, pitch: 0.16 }),
    cat: () => ({ at: [VAULT[0] + (W - covered() < 620 ? 0.4 : 1.6), W - covered() < 620 ? 3.3 : 2.9, 0], w: W - covered() < 620 ? 6 : 10.5, h: W - covered() < 620 ? 10.6 : 8, yaw: -0.3, pitch: 0.13 }),
    answer: () => ({ at: [0, 2.6, 0], w: 17.2, h: 9, yaw: -0.16, pitch: 0.3 }),
  };

  const project = ([x, y, z]: V3): [number, number, number] => {
    const w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
    return [((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w / 2 + 0.5) * W, (0.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w / 2) * H, w];
  };
  /** Words in the room: `wide` is the width in the room the text has to fill, or 0 for a fixed size. */
  const tag = (at: V3, text: string, look: string, wide = 0, fade = 1, after = false) => {
    const [x, y, w] = project(at);
    if (w < 0.1 || fade < 0.03 || x < covered() + 30) return;
    const el = (tags[used] ??= words.appendChild(document.createElement("span")));
    used++;
    const scale = (vp[5] * H) / 2 / w, px = wide ? (wide * Math.cos(eye.yaw) * scale) / ((text.length + 2) * 0.56) : Math.max(12, Math.min(W > 1900 ? 24 : 17, scale * 0.3));
    const style = `${look} absolute left-0 top-0 whitespace-pre rounded-sm`;
    if (el.className !== style) el.className = style;
    if (el.textContent !== text) el.textContent = text;
    el.style.cssText = `font-size:${Math.min(px, W > 1900 ? 46 : 30).toFixed(1)}px;opacity:${fade.toFixed(2)};transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${after ? 0 : -50}%,-50%)`;
  };

  const between = (from: V3, to: V3, k: number, lift = 2): V3 => [lerp(from[0], to[0], k), lerp(from[1], to[1], k) + Math.sin(k * Math.PI) * lift, lerp(from[2], to[2], k)];
  const ease = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };

  const furnish = (dt: number) => {
    for (const kind of Object.values(kinds)) kind.list.length = 0;
    name = 0;
    used = 0;
    const slim = W - covered() < 620, gone = playing ? (t - since) : 99, bad = !!result?.error, attack = !!result?.attack || bad;
    const plate = "bg-gray-950/85 px-1.5 font-semibold text-gray-300";

    // You: a hood behind a laptop
    const [yx, , yz] = YOU, nod = Math.sin(t * 1.4) * 0.03, types = calm ? 0 : Math.sin(t * 13) * 0.05;
    put("ball", [yx, 1.15, yz - 0.75], [2.5, 2.1, 1.5], { color: AMBER });
    put("cone", [yx, 3.1 + nod, yz - 0.95], [1.25, 1.2, 1.2], { color: AMBER, spin: [-0.35, 0, 0] });
    put("ball", [yx, 2.35 + nod, yz - 0.7], [1.75, 1.85, 1.6], { color: AMBER });
    put("ball", [yx, 2.25 + nod, yz - 0.12], [1.2, 1.3, 0.8], { color: NIGHT });
    for (const s of [-1, 1]) {
      put("ball", [yx + s * 0.27, 2.32 + nod, yz + 0.24], [0.26, t % 5.1 < 0.12 && !calm ? 0.03 : 0.15, 0.12], { color: attack ? RED : CREAM, glow: 1, spin: [0, 0, s * 0.3] });
      put("ball", [yx + s * 1.08, 1.05, yz - 0.1], [0.6, 0.6, 1.3], { color: AMBER, spin: [0.2, 0, 0] });
      put("ball", [yx + s * 0.95, 0.98 + s * types, yz + 0.45], [0.36, 0.28, 0.4], { color: CREAM });
    }
    put("box", [yx, 0.4, yz + 0.75], [3.2, 0.8, 1.5], { color: DARK });
    put("box", [yx, 0.84, yz + 0.65], [1.6, 0.08, 1], { color: STEEL });
    put("box", [yx, 1.3, yz + 1.25], [1.6, 0.95, 0.08], { color: STEEL, glow: 2, spin: [0.15, 0, 0] });
    tag([yx, 1.3, yz + 1.32], ">_", `font-mono font-bold ${attack ? "text-red-400" : "text-amber-400"}`, 0.9);
    tag([yx, 4.05, yz - 0.7], "You", plate);

    // The website: a tower with lights
    const [sx, , sz] = SITE;
    put("box", [sx, 1.3, sz], [2.3, 2.6, 1.5], { color: STEEL });
    for (let i = 0; i < 5; i++) {
      put("box", [sx, 0.35 + i * 0.48, sz + 0.78], [2, 0.34, 0.1], { color: DARK });
      for (let j = 0; j < 4; j++) put("box", [sx - 0.8 + j * 0.24, 0.35 + i * 0.48, sz + 0.86], [0.12, 0.12, 0.06], { color: attack && i % 2 ? RED : AMBER, glow: Math.sin(t * (3 + j) + i * 2.1 + j) > 0 ? 1 : 0.15 });
    }
    if (view !== "site") tag([sx, 3.05, sz], "The website", plate);

    // The cat on the records: it is the database
    const [vx, , vz] = VAULT, n = records.length, eats = view === "cat" && result;
    records.forEach(([who, secret], i) => {
      const y = 0.42 + (n - 1 - i) * 0.72, turn = 1.1 + i * 0.75, row = result?.rows[i], judged = !!row && (view === "answer" || (!!eats && gone > turn));
      const open = judged && !!row?.hit;
      drawers[i] = calm ? +open : lerp(drawers[i], +open, 1 - Math.exp(-dt * 7));
      const out = drawers[i] * 0.7, now = eats && playing && !bad && gone > turn - 0.75 && gone < turn;
      put("box", [vx, y, vz + 0.15 + out / 2], [3.3, 0.64, 1.7 + out], { color: open ? (result?.attack ? RED : AMBER) : now ? CREAM : DARK, glow: 2 });
      put("box", [vx, y - 0.24, vz + 1.04 + out], [0.5, 0.08, 0.12], { color: CREAM, glow: 0.5 });
      if (view === "cat" || view === "answer" || view === "room") {
        const full = drawers[i] > 0.6 && open && !(slim && view === "answer");
        tag([vx, y + 0.07, vz + 1.02 + out], full ? `${who}: ${secret}` : who, `font-mono font-bold ${open ? (result?.attack ? "text-red-400" : "text-amber-400") : now ? "text-white" : "text-gray-300"}`, full ? 3 : 0);
      }
      // Why it opens or not, beside the drawer
      if (eats && !bad && (judged || now)) tag([vx + 1.85, y, vz + 1 + out], !judged ? "checking" : slim ? (open ? "opens" : "no") : row?.why || "", `bg-gray-950/85 px-1.5 font-mono font-semibold ${open ? (result?.attack ? "text-red-400" : "text-amber-400") : "text-gray-300"}`, 0, 1, true);
    });
    const top = n * 0.72 + 0.1, breath = Math.sin(t * 1.7) * 0.03, angry = bad && (view === "cat" || view === "answer"), fooled = !!result?.attack && !bad && view !== "site" && result.rows.some((r) => r.hit);
    const hiss = angry && !calm ? Math.sin(t * 40) * 0.03 : 0, cx = vx + hiss, cy = top + 2.05 + breath;
    put("ball", [cx, top + 0.72, vz - 0.15], [2, 1.9 + breath, 1.6], { color: STEEL });
    put("ball", [cx, top + 0.62, vz + 0.45], [1, 1.2, 0.7], { color: CREAM });
    for (const s of [-1, 1]) {
      put("ball", [cx + s * 0.45, top + 0.14, vz + 0.75], [0.55, 0.36, 0.7], { color: CREAM });
      put("cone", [cx + s * 0.62, cy + 0.82, vz + 0.1], [0.72, 0.95, 0.5], { color: STEEL, spin: [0, 0, -s * (0.24 + (angry ? 0.5 : 0))] });
      put("cone", [cx + s * 0.6, cy + 0.74, vz + 0.3], [0.38, 0.6, 0.2], { color: RED, glow: 0.45, spin: [0, 0, -s * (0.24 + (angry ? 0.5 : 0))] });
      const shut = t % 4.3 < 0.13 && !calm ? 0.12 : 1, look = Math.sin(t * 0.6) * 0.06;
      put("ball", [cx + s * 0.4, cy + 0.08, vz + 0.84], [0.52, 0.56 * shut * (angry ? 0.5 : 1), 0.3], { color: angry ? RED : AMBER, glow: 1 });
      put("ball", [cx + s * 0.4 + look, cy + 0.08, vz + 0.99], [fooled ? 0.34 : 0.15, 0.44 * shut * (angry ? 0.5 : 1), 0.12], { color: NIGHT });
      for (const w of [-1, 0, 1]) put("box", [cx + s * 1.05, cy - 0.3 + w * 0.1, vz + 0.75], [0.85, 0.035, 0.035], { color: CREAM, glow: 0.7, spin: [0, 0, s * w * 0.16] });
    }
    put("ball", [cx, cy, vz + 0.15], [1.95, 1.65, 1.5], { color: STEEL });
    put("ball", [cx, cy - 0.2, vz + 0.95], [0.24, 0.17, 0.16], { color: RED, glow: 0.9 });
    const chew = eats && playing && gone < 1 ? Math.abs(Math.sin(gone * 18)) * 0.3 : angry ? 0.34 : 0.05;
    put("ball", [cx, cy - 0.42, vz + 0.84], [0.4, 0.06 + chew, 0.2], { color: NIGHT });
    for (let i = 0; i < 9; i++) {
      const f = i / 8;
      put("ball", [vx + 1 + Math.sin(f * 2.6) * 0.95, top + 0.2 + f * 1.9, vz - 0.5 + Math.sin(t * 1.3 + f * 3) * 0.3 * f], [0.42 - f * 0.12, 0.42 - f * 0.1, 0.42 - f * 0.12], { color: STEEL });
    }
    if (view !== "cat" && view !== "site") tag([vx, top + 3.65, vz], slim ? "The cat" : "The cat (the database)", plate);

    // Wires, with something running through them
    const wire = (from: V3, to: V3, on: number, back: boolean) => {
      for (let i = 1; i < 20; i++) {
        const f = i / 20, lit = on >= 0 && Math.abs((back ? 1 - f : f) - on) < 0.07;
        put("box", [lerp(from[0], to[0], f), 0.08, lerp(from[2], to[2], f)], [0.18, 0.12, 0.18], { color: lit ? (attack ? RED : AMBER) : DARK, glow: lit ? 1 : 0.2 });
      }
    };
    const run = view === "answer" && playing ? gone / 1.1 : -1;
    wire([yx + 1.7, 0, yz + 0.7], [sx - 1.2, 0, sz + 0.3], view === "you" && playing ? gone / 1.1 : run > 1 ? run - 1 : -1, view === "answer");
    wire([sx + 1.2, 0, sz + 0.3], [vx - 1.7, 0, vz + 0.3], run, true);

    // What you typed, on its way
    if (view === "you" && playing && gone < 1.5) {
      const at = between([yx, 2.4, yz + 1.4], [sx, 3.4, sz + 0.8], ease(gone / 1.3), 1);
      put("box", at, [1.5, 0.6, 0.45], { color: attack ? RED : AMBER, glow: 0.5, spin: [gone * 2, gone * 3, 0] });
    }

    // The command, as blocks over the website. At the cat they fly into its mouth
    const reveal = view === "you" ? (playing ? ease((gone - 1.1) / 0.4) : 0) : view === "answer" || view === "room" ? 0 : 1;
    pieces.forEach((p, i) => {
      const k = calm ? 1 : 1 - Math.exp(-dt * (p.ink === "code" ? 7 : 11));
      p.at = [lerp(p.at[0], p.to[0], k), lerp(p.at[1], p.to[1], k), lerp(p.at[2], p.to[2], k)];
      let at: V3 = [SITE[0] + p.at[0], 3.15 + p.at[1], 0.9 + p.at[2]], shown = reveal;
      if (view === "cat") {
        const f = playing ? ease((gone - i * 0.07) / 0.6) : 1;
        at = between(at, [cx, cy - 0.4, vz + 1], f, 1);
        shown = 1 - f;
      }
      if (shown < 0.03) return;
      const wild = p.broken && !calm ? Math.sin(t * 34 + i) * 0.05 : 0, bob = calm ? 0 : Math.sin(t * 1.5 + p.to[0]) * 0.025;
      put("box", [at[0] + wild, at[1] + bob, at[2]], [p.w * shown, 0.7 * shown, 0.5 * shown], { color: INK[p.ink], glow: 2, spin: [p.tilt, 0, wild * 1.5] });
      const color = { site: "text-gray-200", data: "text-amber-400", code: "text-red-400", gone: "text-gray-500 line-through" }[p.ink];
      tag([at[0] + wild, at[1] + bob, at[2] + 0.27], p.text, `font-mono font-bold ${color}`, p.w, shown > 0.8 ? 1 : 0);
    });

    for (const s of shards) {
      s.life -= dt;
      s.go[1] -= dt * 9;
      s.at = [s.at[0] + s.go[0] * dt, Math.max(0.1, s.at[1] + s.go[1] * dt), s.at[2] + s.go[2] * dt];
      put("box", s.at, [0.14, 0.14, 0.14], { color: RED, glow: s.life, spin: [s.life * 9, s.life * 7, 0] });
    }
    for (let i = shards.length; i--; ) if (shards[i].life <= 0) shards.splice(i, 1);
    for (let i = used; i < tags.length; i++) tags[i].style.opacity = "0";
  };

  const frame = (now: number) => {
    raf = 0;
    if (!seen || document.hidden || lost || !W) return;
    if (now - last < 30 && !calm) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    t += dt;
    const want = VIEWS[view](), left = Math.min(covered(), W * 0.6), share = 1 - left / W, TAN = 0.3;
    const far = Math.max(want.h / 2 / TAN, want.w / 2 / (TAN * (W / H) * share)) + 1, k = calm ? 1 : 1 - Math.exp(-dt * 4);
    eye.x = lerp(eye.x, want.at[0], k);
    eye.y = lerp(eye.y, want.at[1], k);
    eye.z = lerp(eye.z, want.at[2], k);
    eye.far = lerp(eye.far, far, k);
    eye.yaw = lerp(eye.yaw, want.yaw + yaw, k);
    eye.pitch = lerp(eye.pitch, Math.max(0.03, Math.min(1.25, want.pitch + pitch)), k);
    shake = Math.max(0, shake - dt * 2.5);
    if (ring) ring = ring + dt * 0.8 >= 1 ? 0 : ring + dt * 0.8;

    const jolt = shake && !calm ? Math.sin(now * 0.09) * shake * 0.18 : 0;
    const [cy, sy, cp, sp] = [Math.cos(eye.yaw), Math.sin(eye.yaw), Math.cos(eye.pitch), Math.sin(eye.pitch)];
    const back: V3 = [sy * cp, sp, cy * cp], px = eye.x + back[0] * eye.far + jolt, py = eye.y + back[1] * eye.far, pz = eye.z + back[2] * eye.far;
    const side: V3 = [cy, 0, -sy], up: V3 = [-sy * sp, cp, -cy * sp];
    const see = new Float32Array([side[0], up[0], back[0], 0, side[1], up[1], back[1], 0, side[2], up[2], back[2], 0,
      -(side[0] * px + side[1] * py + side[2] * pz), -(up[0] * px + up[1] * py + up[2] * pz), -(back[0] * px + back[1] * py + back[2] * pz), 1]);
    const near = 0.5, end = 90;
    // The middle of the picture moves right, out from under the words
    vp = mul(new Float32Array([1 / (TAN * (W / H)), 0, 0, 0, 0, 1 / TAN, 0, 0, -left / W, 0, (end + near) / (near - end), -1, 0, 0, (2 * end * near) / (near - end), 0]), see);
    furnish(dt);

    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, cols * 3, lines * 4);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(scene.program);
    gl.uniformMatrix4fv(scene.at("vp"), false, vp);
    const lamp = view === "cat" ? VAULT : view === "you" ? YOU : SITE;
    gl.uniform4f(scene.at("lamp"), lamp[0], 0, lamp[2], result?.attack || result?.error ? 1 : 0);
    // The floor is number 0, so its edges are not drawn
    kinds.box.list.push(36, 0, 0, 0, 0, 0.02, 0, 0, 0, 0, 36, 0, 0, -0.02, 0, 1, ...DARK, 0, 0);
    for (const { vao, copies, corners, list } of Object.values(kinds)) {
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, copies);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, corners, list.length / FLOATS);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(type.program);
    gl.bindVertexArray(blank);
    [textures[0], textures[1], font].forEach((texture, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(type.at(["look", "shape", "font"][i]), i);
    });
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(type.at("cell"), cw, ch);
    gl.uniform2i(type.at("grid"), cols, lines);
    gl.uniform1f(type.at("time"), calm ? 0 : t);
    gl.uniform1f(type.at("quiet"), left * dpr);
    const [rx, ry] = project([SITE[0], 4, 1]);
    gl.uniform3f(type.at("ring"), rx * dpr, (H - ry) * dpr, ring);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!calm) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // Drag to look around
  let held: [number, number] | null = null, dragged = 0;
  const down = (e: PointerEvent) => { held = [e.clientX, e.clientY]; dragged = 0; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!held) return;
    dragged += Math.abs(e.clientX - held[0]) + Math.abs(e.clientY - held[1]);
    // Further round, close up, the camera would end up inside the next thing
    const most = view === "room" || view === "answer" ? 1.1 : 0.5;
    yaw = Math.max(-most, Math.min(most, yaw - (e.clientX - held[0]) * 0.006));
    if (e.pointerType === "mouse") pitch = Math.max(-0.5, Math.min(0.9, pitch + (e.clientY - held[1]) * 0.005));
    held = [e.clientX, e.clientY];
    wake();
  };
  const up = (e: PointerEvent) => {
    if (held && dragged < 6 && e.type === "pointerup") {
      const r = canvas.getBoundingClientRect(), things: [View, V3, number][] = [["you", [YOU[0], 1.6, YOU[2]], 2], ["site", [SITE[0], 1.4, SITE[2]], 1.9], ["cat", [VAULT[0], 3, VAULT[2]], 2.9]];
      const near = things.map(([v, at, wide]) => {
        const [x, y, w] = project(at);
        return { v, far: Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y) / ((wide * vp[5] * H) / 2 / w) };
      }).sort((a, b) => a.far - b.far)[0];
      if (near.far < 1) pick(near.v);
    }
    held = null;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("webglcontextlost", () => { lost = true; });

  box.prepend(canvas, words);
  const resize = new ResizeObserver(size);
  resize.observe(box);
  const sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
  sight.observe(canvas);
  document.addEventListener("visibilitychange", wake);

  return {
    build(next) {
      const broke = (next.attack || !!next.error) && !(result?.attack || result?.error);
      result = next;
      layout(next);
      if (broke && view === "site" && !calm) {
        shake = 1;
        ring = 0.01;
        for (let i = 0; i < 26; i++) shards.push({ at: [SITE[0] + (Math.random() - 0.5) * 3, 3.6 + Math.random(), 1.4], go: [(Math.random() - 0.5) * 7, 2 + Math.random() * 5, Math.random() * 4], life: 1 + Math.random() * 0.6 });
      }
      wake();
    },
    view(next, play = false) {
      view = next;
      playing = play && !calm;
      since = t;
      yaw = pitch = 0;
      wake();
    },
    reset() {
      yaw = pitch = 0;
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
      resize.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", wake);
      canvas.remove();
      words.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
