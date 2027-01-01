// A cat made of code characters: one flat rectangle on the graphics chip works out, per character cell, what the cat looks like there.
// Where it sits comes from CSS on its box: --cat-x and --cat-y (0 to 1), --cat-scale, and --cat-lx for where the light starts.
const RAMP = " .:-=+*#%@";
const HEX = "0123456789abcdef";
const VS = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1,0,1);}`;
const FS = `#version 300 es
precision highp float;uniform sampler2D font;uniform vec2 size,cell,at,eye,mouse;uniform vec3 ring;uniform vec4 hush;uniform float unit,time,lid,happy,angry,lit,ear;out vec4 o;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float el(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float tri(vec2 p,vec2 a,vec2 b,vec2 c){vec2 e=b-a,f=c-b,g=a-c,u=p-a,v=p-b,w=p-c;float s=sign(e.x*g.y-e.y*g.x);vec2 q=u-e*clamp(dot(u,e)/dot(e,e),0.,1.),r=v-f*clamp(dot(v,f)/dot(f,f),0.,1.),t=w-g*clamp(dot(w,g)/dot(g,g),0.,1.);vec2 d=min(min(vec2(dot(q,q),s*(u.x*e.y-u.y*e.x)),vec2(dot(r,r),s*(v.x*f.y-v.y*f.x))),vec2(dot(t,t),s*(w.x*g.y-w.y*g.x)));return -sqrt(d.x)*sign(d.y);}
float fur(vec2 p){p.x*=1.+.012*sin(time*1.6)*step(20.,p.y);float s=p.x<0.?ear:0.;vec2 q=vec2(abs(p.x),p.y);
float d=el(p-vec2(0,-5),vec2(31,26.5));d=min(d,tri(q,vec2(30,-12),vec2(27.5+s*3.,-46.+s*2.),vec2(6,-27))-1.);d=min(d,el(p-vec2(0,54),vec2(35,44)));d=min(d,el(q-vec2(13,91),vec2(11,8)));
float a=1e3;vec2 k=vec2(30,82);for(int i=1;i<9;i++){float f=float(i)/8.;vec2 n=vec2(30.+30.*sin(f*2.6),82.-f*46.)+vec2(sin(time*1.1+f*3.)*9.*f,0);a=min(a,seg(p,k,n)-(6.-2.*f));k=n;}return min(d,a);}
void main(){
vec2 px=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),id=floor(px/cell),mid=(id+.5)*cell,p=(mid-at)/unit;
float beat=floor(time*3.+h(id)*9.),n=h(id+beat*.37),d=fur(p);
vec3 cream=vec3(.965,.935,.88),amber=vec3(1.,.70,.0),red=vec3(.93,.20,.14),steel=vec3(.42,.55,.68),col=steel;
float near=exp(-pow(length(mid-mouse)/(unit*17.),2.))*lit,v=0.;bool code=true;
// The dark is full of numbers that only show near the pointer
v=step(.62,n)*.17+near*.75;col=mix(steel*.8,amber,near);
float r=abs(length(mid-ring.xy)-ring.z*unit*150.);float wave=exp(-r*r/(unit*unit*50.))*(1.-ring.z)*step(.001,ring.z);v+=wave*.9;col=mix(col,red,wave);
if(d<0.){code=false;vec2 e=vec2(.8,0);vec2 g=normalize(vec2(fur(p+e)-d,fur(p+e.yx)-d)+1e-4);vec2 l=normalize((mouse-mid)+1e-3);
float rim=smoothstep(-9.,-.3,d),face=max(dot(g,l),0.)*lit;v=.25+.13*h(id)+rim*(.2+.55*face);col=mix(steel,mix(cream,amber,.55),rim*face);
vec2 q=vec2(abs(p.x),p.y);if(tri(q,vec2(26,-20),vec2(25.5,-38),vec2(12,-27))<0.){v=.5;col=red*.85;}
// Chin and chest stand apart from the body
if(p.y>19.&&p.y<27.&&abs(p.x)<30.)v*=.55;
v+=wave*.5;}
float sx=sign(p.x);vec2 c=p-vec2(sx*12.5,-7.);
if(d<0.){
if(happy>.5){if(abs(length(c-vec2(0,2.5))-6.5)<1.35&&c.y<1.5){v=1.;col=amber;code=false;}}
else if(el(c,vec2(8.6,8.6))<0.){float top=-8.6+17.2*max(lid,angry*(.38-.022*c.x*sx)),open=step(top,c.y)*step(c.y,8.6-lid*7.);
if(open>.5){v=1.;col=mix(amber,red,angry*.75);vec2 u=c-eye*vec2(3.6,2.6);if(el(u,vec2(mix(2.5,1.5,angry),6.2))<0.){v=0.;}if(length(c-eye*2.-vec2(-3,-3.4))<1.15){v=1.;col=cream;}}else{v=.3;col=steel;}}
if(tri(p,vec2(-4,3),vec2(4,3),vec2(0,7.4))<0.){v=.95;col=red;}
if(p.y>7.&&(abs(length(p-vec2(-3.6,8.4))-3.6)<.75&&p.y>8.4||abs(length(p-vec2(3.6,8.4))-3.6)<.75&&p.y>8.4)){v=.7;col=cream;}}
for(int i=0;i<3;i++){float f=float(i)-1.;if(seg(vec2(abs(p.x),p.y),vec2(13,6.+f*2.4),vec2(40,4.+f*7.))<.62){v=max(v,.62);col=cream;code=false;}}
if(d<0.||!code)v=max(v,0.);
float idx=code?10.+floor(h(id+beat)*16.):floor(clamp(v,0.,1.)*9.49);float ink=texture(font,(vec2(idx,0)+fract(px/cell))/vec2(26.,1.)).r;
// Quiet behind the words
vec2 b=max(hush.xy-mid,mid-hush.zw);float quiet=mix(.1,1.,smoothstep(0.,unit*6.,max(b.x,b.y)));
o=vec4(vec3(.040,.051,.063)+col*ink*quiet*(code?clamp(v,0.,1.):.35+.65*clamp(v,0.,1.)),1);}`;

export interface Cat {
  look: (clientX: number, clientY: number, light?: boolean) => void;
  /** The cat follows what someone types into this field. */
  read: (input: HTMLInputElement) => void;
  mood: (mood: "angry" | "happy" | "calm", ms?: number) => void;
  /** A wave through the characters from this point. */
  ring: (clientX: number, clientY: number) => void;
  destroy: () => void;
}

/** Puts a cat behind the contents of `box`. Returns null where WebGL2 is missing; the page works without it. */
export function createCat(box: HTMLElement): Cat | null {
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 block h-full w-full";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("The cat didn't compile:", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) gl.texParameteri(gl.TEXTURE_2D, key, value);

  const places: Record<string, WebGLUniformLocation | null> = {};
  const u = (name: string) => (places[name] ??= gl.getUniformLocation(program, name));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dpr = 1, cw = 8, ch = 14, unit = 4, x = 0, y = 0;
  let raf = 0, last = 0, t = 0, seen = true, lost = false, placed = false;
  const s = { x: 0, y: 0, tx: 0, ty: 0, mx: 0, my: 0, lid: 0, happy: 0, angry: 0, ring: 0, rx: 0, ry: 0, blink: 2.5, ear: 0, until: 0, seenAt: performance.now() };

  const size = () => {
    const w = box.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return; // hidden at this screen size
    const css = getComputedStyle(box), get = (name: string, fallback: number) => parseFloat(css.getPropertyValue(name)) || fallback;
    x = w * get("--cat-x", 0.5);
    y = h * get("--cat-y", 0.5);
    dpr = Math.min(devicePixelRatio || 1, 2);
    unit = Math.min(h / 92, w / 74) * get("--cat-scale", 1); // the cat is 92 units tall to the chest
    if (!placed) { placed = true; s.mx = w * get("--cat-lx", 0.3); s.my = h * 0.3; }
    cw = Math.max(4, Math.round(Math.max(4.6, Math.min(8.5, unit * 1.15)) * dpr));
    ch = Math.round(cw * 1.72);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const sheet = document.createElement("canvas");
    sheet.width = cw * 26;
    sheet.height = ch;
    const g = sheet.getContext("2d")!;
    g.fillRect(0, 0, sheet.width, ch);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `700 ${Math.round(ch * 0.94)}px Consolas, ui-monospace, monospace`;
    [...(RAMP + HEX)].forEach((c, i) => {
      g.save();
      g.beginPath();
      g.rect(i * cw, 0, cw, ch);
      g.clip();
      g.fillText(c, (i + 0.5) * cw, ch * 0.54);
      g.restore();
    });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    wake();
  };

  const frame = (now: number) => {
    raf = 0;
    if (!seen || !placed || document.hidden || lost) return;
    const gap = now - last;
    if (gap < 30 && !calm) { raf = requestAnimationFrame(frame); return; } // 30 pictures a second is plenty for characters
    last = now;
    const dt = Math.min(0.1, gap / 1000), k = calm ? 1 : 1 - Math.exp(-dt * 9);
    if (!calm) t += dt;
    if (s.until && now > s.until) s.until = s.angry = s.happy = 0;
    if (!calm) {
      s.blink -= dt;
      if (s.blink < 0) s.blink = 2 + Math.random() * 4;
      s.lid = s.blink < 0.16 ? 1 - Math.abs(s.blink - 0.08) / 0.08 : 0;
      s.ear = Math.max(0, Math.sin(t * 0.7) * 12 - 11) * Math.sin(t * 30);
      if (s.ring) s.ring = s.ring + dt * 0.9 >= 1 ? 0 : s.ring + dt * 0.9;
      if (now - s.seenAt > 3500) { // nobody there: it looks around
        s.seenAt = now - 1800 + Math.random() * 1200;
        const a = Math.random() * 6.3;
        s.tx = Math.cos(a) * 0.9;
        s.ty = Math.sin(a) * 0.5;
      }
    }
    s.x += (s.tx - s.x) * k;
    s.y += (s.ty - s.y) * k;
    // Characters go quiet behind the words
    const words = box.querySelector(".cat-words")?.getBoundingClientRect(), at = canvas.getBoundingClientRect();
    if (words) gl.uniform4f(u("hush"), (words.left - at.left - 10) * dpr, (words.top - at.top - 6) * dpr, (words.right - at.left) * dpr, (words.bottom - at.top + 6) * dpr);
    else gl.uniform4f(u("hush"), -1e5, -1e5, -1e5, -1e5);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u("size"), canvas.width, canvas.height);
    gl.uniform2f(u("cell"), cw, ch);
    gl.uniform2f(u("at"), x * dpr, y * dpr);
    gl.uniform1f(u("unit"), unit * dpr);
    gl.uniform2f(u("eye"), s.x, s.y);
    gl.uniform2f(u("mouse"), s.mx * dpr, s.my * dpr);
    gl.uniform3f(u("ring"), s.rx * dpr, s.ry * dpr, s.ring);
    gl.uniform1f(u("lit"), 1);
    for (const name of ["lid", "happy", "angry", "ear"] as const) gl.uniform1f(u(name), s[name]);
    gl.uniform1f(u("time"), t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!calm || s.until) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const look = (cx: number, cy: number, light = true) => {
    const r = box.getBoundingClientRect(), dx = cx - r.left - x, dy = cy - r.top - (y - 7 * unit), l = Math.hypot(dx, dy) || 1, m = Math.min(1, l / (unit * 45));
    s.tx = (dx / l) * m;
    s.ty = (dy / l) * m;
    s.seenAt = performance.now();
    if (light) { s.mx = cx - r.left; s.my = cy - r.top; }
    wake();
  };
  const point = (e: PointerEvent) => look(e.clientX, e.clientY);
  const pen = document.createElement("canvas").getContext("2d")!;

  box.prepend(canvas);
  const resize = new ResizeObserver(size);
  resize.observe(canvas);
  const sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
  sight.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("pointermove", point, { passive: true });
  window.addEventListener("pointerdown", point, { passive: true });
  canvas.addEventListener("webglcontextlost", () => { lost = true; });

  return {
    look,
    read(input) {
      const r = input.getBoundingClientRect();
      pen.font = getComputedStyle(input).font;
      look(Math.min(r.right, r.left + pen.measureText(input.value).width), r.top + r.height / 2, false);
    },
    mood(mood, ms = 0) {
      s.angry = mood === "angry" ? 1 : 0;
      s.happy = mood === "happy" ? 1 : 0;
      s.until = ms ? performance.now() + ms : 0;
      wake();
    },
    ring(cx, cy) {
      if (calm) return;
      const r = box.getBoundingClientRect();
      s.rx = cx - r.left;
      s.ry = cy - r.top;
      s.ring = 0.01;
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
      resize.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pointermove", point);
      window.removeEventListener("pointerdown", point);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext(); // browsers allow only a handful at a time
    },
  };
}
