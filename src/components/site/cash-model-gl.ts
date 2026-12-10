// HTML-in-Canvas + WebGL scene for the home page cash model (cash-model.tsx).
//
// HTML-in-Canvas is an experimental Chromium feature (WICG/html-in-canvas): on by default from
// Chrome/Edge 157, behind chrome://flags/#canvas-draw-element in 147–156, absent in Safari and
// Firefox. The page always server-renders a normal HTML section; this scene is only switched on
// in the browser when supportsHtmlInCanvas() says yes. API names as of the explainer (Dec 2026):
//   <canvas content="drawable"> with `drawable` children   (older builds: layoutsubtree)
//   gl.texElementSubImage2D(target, level, x, y, element, {width, height})   (older: texElementImage2D)
//   canvas "paint" event, canvas.requestPaint(), canvas.updateElementGeometry(el, {canvasTransform})
// canvasTransform is read in CSS pixels of the canvas box (measured in Chrome 158).

type Mode = "content" | "layoutsubtree";
type Upload = "sub" | "legacy";
export interface HtmlCanvasSupport {
  mode: Mode;
  upload: Upload;
}

interface DrawableCanvas extends HTMLCanvasElement {
  content?: string;
  requestPaint?: () => void;
  updateElementGeometry?: (el: Element, o: { canvasTransform: DOMMatrix }) => void;
  clearElementGeometry?: (el: Element) => void;
  onpaint?: ((e: Event) => void) | null;
}
interface DrawableGL extends WebGLRenderingContext {
  texElementSubImage2D?: (
    t: number,
    l: number,
    x: number,
    y: number,
    el: Element,
    o: { width: number; height: number },
  ) => void;
  texElementImage2D?: (t: number, l: number, i: number, f: number, ty: number, el: Element) => void;
}

/** Detect by the attribute, not the method: some builds expose the method but not `content`. */
export function supportsHtmlInCanvas(doc: Document = document): HtmlCanvasSupport | null {
  try {
    const c = doc.createElement("canvas") as DrawableCanvas;
    c.setAttribute("content", "drawable");
    const mode: Mode | null =
      c.content === "drawable" ? "content" : "layoutSubtree" in c ? "layoutsubtree" : null;
    if (!mode) return null;
    const gl = c.getContext("webgl") as DrawableGL | null;
    if (!gl) return null;
    const upload: Upload | null =
      typeof gl.texElementSubImage2D === "function"
        ? "sub"
        : typeof gl.texElementImage2D === "function"
          ? "legacy"
          : null;
    return upload ? { mode, upload } : null;
  } catch {
    return null;
  }
}

export interface SceneInput {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  support: HtmlCanvasSupport;
  chart: HTMLElement;
  area: HTMLElement;
  bars: HTMLElement[];
  cards: HTMLElement[];
  pins: Array<{ el: HTMLElement; week: number }>;
  thr: HTMLElement;
  cash: number[];
  threshold: number;
  max: number;
  onFail: () => void;
}
export interface Scene {
  setDepth: (on: boolean) => void;
  destroy: () => void;
}

/** Ease between flat (p=0, pixel-identical to the HTML) and 3D (p=1). */
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------- 4x4 matrices, column-major ----------
type M4 = number[];
export function mul(a: M4, b: M4): M4 {
  const o = new Array<number>(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r]! * b[c * 4 + k]!;
      o[c * 4 + r] = s;
    }
  return o;
}
const T = (x: number, y: number, z: number): M4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const S = (s: number): M4 => [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1];
const Rx = (a: number): M4 => [
  1,
  0,
  0,
  0,
  0,
  Math.cos(a),
  Math.sin(a),
  0,
  0,
  -Math.sin(a),
  Math.cos(a),
  0,
  0,
  0,
  0,
  1,
];
const Rz = (a: number): M4 => [
  Math.cos(a),
  Math.sin(a),
  0,
  0,
  -Math.sin(a),
  Math.cos(a),
  0,
  0,
  0,
  0,
  1,
  0,
  0,
  0,
  0,
  1,
];
const persp = (f: number, asp: number, n: number, fr: number): M4 => [
  f / asp,
  0,
  0,
  0,
  0,
  f,
  0,
  0,
  0,
  0,
  (fr + n) / (n - fr),
  -1,
  0,
  0,
  (2 * fr * n) / (n - fr),
  0,
];

const VS = `attribute vec3 aP,aN;attribute vec2 aU;attribute vec4 aC;uniform mat4 uVP;varying vec3 vN;varying vec2 vU;varying vec4 vC;
void main(){vN=aN;vU=aU;vC=aC;gl_Position=uVP*vec4(aP,1.0);}`;
const FS = `precision mediump float;uniform sampler2D uT;uniform int uM;varying vec3 vN;varying vec2 vU;varying vec4 vC;
void main(){vec3 L=normalize(vec3(-0.35,-0.5,0.8));float s=clamp((0.45+0.55*max(dot(normalize(vN),L),0.0))/(0.45+0.55*L.z),0.0,1.06);
  if(uM==1){gl_FragColor=texture2D(uT,vU);}
  else if(uM==2){vec2 q=max(abs(vU-0.5)-0.5,0.0)/vC.xy;float a=vC.w*(1.0-smoothstep(0.0,1.0,length(q)));gl_FragColor=vec4(vec3(0.02,0.06,0.05)*a,a);}
  else{gl_FragColor=vec4(vC.rgb*s*vC.a,vC.a);}}`;

const rgb = (hex: string, a = 1) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, a];
};

interface Item {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
  lift: number;
  th: number;
  z?: number;
  dy?: number;
}

export function createScene(input: SceneInput): Scene {
  const { stage, support, chart, area, bars, cards, pins, thr, cash, threshold, max } = input;
  const cv = input.canvas as DrawableCanvas;
  const gl = cv.getContext("webgl", {
    antialias: true,
    premultipliedAlpha: true,
  }) as DrawableGL | null;
  if (!gl) throw new Error("webgl unavailable");

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(pr) ?? "link");
  gl.useProgram(pr);
  const attrs = (["aP", "aN", "aU", "aC"] as const).map((n) => gl.getAttribLocation(pr, n));
  const uVP = gl.getUniformLocation(pr, "uVP");
  const uM = gl.getUniformLocation(pr, "uM");
  const buf = gl.createBuffer();
  const draw = (arr: number[], mode: number) => {
    if (!arr.length) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STREAM_DRAW);
    (
      [
        [3, 0],
        [3, 12],
        [2, 24],
        [4, 32],
      ] as const
    ).forEach(([n, o], i) => {
      gl.enableVertexAttribArray(attrs[i]!);
      gl.vertexAttribPointer(attrs[i]!, n, gl.FLOAT, false, 48, o);
    });
    gl.uniform1i(uM, mode);
    gl.drawArrays(gl.TRIANGLES, 0, arr.length / 12);
  };

  const drawables: HTMLElement[] = [chart, ...cards, ...pins.map((p) => p.el), thr];
  const texs = new Map(
    drawables.map((el) => {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k!, v!);
      return [el, { t, w: 0, h: 0, ok: false }] as [
        HTMLElement,
        { t: WebGLTexture; w: number; h: number; ok: boolean },
      ];
    }),
  );

  // ---------- layout (scene pixels, y down). Canvas children are absolutely placed by us. ----------
  const off = (el: HTMLElement, root: HTMLElement) => {
    let x = 0,
      y = 0;
    for (
      let e: HTMLElement | null = el;
      e && e !== root;
      e = e.offsetParent as HTMLElement | null
    ) {
      x += e.offsetLeft;
      y += e.offsetTop;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  let DW = 0,
    DH = 0,
    items: Item[] = [],
    barBoxes: Array<{ x: number; y: number; w: number; h: number; risk: boolean }> = [],
    pinItems: Array<Item & { bar: (typeof barBoxes)[number] }> = [],
    thrItem: Item = { el: thr, x: 0, y: 0, w: 0, h: 0, lift: 0, th: 0 },
    thrInfo = { x: 0, w: 0, px: 0, base: 0 },
    maxH = 0;
  let W = 0,
    H = 0,
    dpr = 1;

  function layout() {
    const G = 18,
      CW = 640;
    DW = 1100;
    const RW = DW - CW - G;
    for (const el of drawables) cv.clearElementGeometry?.(el);
    Object.assign(chart.style, { left: "0px", top: "0px", width: `${CW}px`, height: "" });
    for (const el of cards) Object.assign(el.style, { width: `${RW}px`, height: "" });
    // The side cards share the chart's height, so both columns end together.
    const natural = cards.map((el) => el.offsetHeight);
    const sum = natural.reduce((a, b) => a + b, 0) + G * (cards.length - 1);
    DH = Math.max(sum, chart.offsetHeight);
    chart.style.height = `${DH}px`;
    const extra = (DH - sum) / Math.max(1, cards.length);
    let y = 0;
    const ys: number[] = [];
    cards.forEach((el, i) => {
      const h = natural[i]! + extra;
      Object.assign(el.style, { left: `${CW + G}px`, top: `${y}px`, height: `${h}px` });
      ys.push(y);
      y += h + G;
    });
    const ar = off(area, chart);
    barBoxes = bars.map((b, i) => ({ ...off(b, chart), risk: (cash[i] ?? 0) < threshold }));
    maxH = Math.max(...barBoxes.map((b) => b.h));
    const lineY = ar.y + ar.h * (1 - threshold / max);
    Object.assign(thr.style, {
      left: `${ar.x - 6}px`,
      top: `${lineY - 26}px`,
      width: `${ar.w + 12}px`,
      height: "28px",
    });
    thrItem = { el: thr, x: ar.x - 6, y: lineY - 26, w: ar.w + 12, h: 28, lift: 0, th: 0 };
    thrInfo = { x: ar.x, w: ar.w, px: (ar.h * threshold) / max, base: ar.y + ar.h };
    pinItems = pins.map(({ el, week }) => {
      const b = barBoxes[week]!;
      el.style.width = "max-content";
      const w = el.offsetWidth,
        h = el.offsetHeight;
      // The risk pin leans left so the two pins never overlap.
      const x = b.risk ? b.x + b.w / 2 - w + 18 : b.x + b.w / 2 - w / 2;
      const py = b.y - h - 14;
      Object.assign(el.style, { left: `${x}px`, top: `${py}px` });
      return { el, x, y: py, w, h, lift: 0, th: 0, bar: b };
    });
    items = [
      { el: chart, x: 0, y: 0, w: CW, h: DH, lift: 0, th: 22 },
      ...cards.map((el, i) => ({
        el,
        x: CW + G,
        y: ys[i]!,
        w: RW,
        h: el.offsetHeight,
        lift: 18,
        th: 12,
      })),
    ];
    resize();
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = stage.clientWidth;
    H = stage.clientHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    for (const [el, t] of texs) {
      t.w = Math.round(el.offsetWidth * dpr);
      t.h = Math.round(el.offsetHeight * dpr);
      gl!.bindTexture(gl!.TEXTURE_2D, t.t);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, t.w, t.h, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
      t.ok = false;
    }
    cv.requestPaint?.();
  }
  cv.onpaint = () => {
    for (const [el, t] of texs) {
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      if (support.upload === "sub")
        gl.texElementSubImage2D!(gl.TEXTURE_2D, 0, 0, 0, el, { width: t.w, height: t.h });
      else gl.texElementImage2D!(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
      t.ok = true;
    }
  };

  // ---------- geometry ----------
  const V = (
    o: number[],
    x: number,
    y: number,
    z: number,
    n: number[],
    u: number,
    v: number,
    c: number[],
  ) => o.push(x - DW / 2, DH / 2 - y, z, ...n, u, v, ...c);
  const UV = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const quad = (o: number[], p: number[][], n: number[], c: number[], uv = UV) => {
    for (const i of [0, 1, 2, 0, 2, 3])
      V(o, p[i]![0]!, p[i]![1]!, p[i]![2]!, n, uv[i]![0]!, uv[i]![1]!, c);
  };
  function box(
    o: number[],
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    zt: number,
    zb: number,
    c: number[],
    top = true,
  ) {
    if (top)
      quad(
        o,
        [
          [x0, y0, zt],
          [x1, y0, zt],
          [x1, y1, zt],
          [x0, y1, zt],
        ],
        [0, 0, 1],
        c,
      );
    if (zt - zb < 0.01) return;
    quad(
      o,
      [
        [x0, y1, zt],
        [x1, y1, zt],
        [x1, y1, zb],
        [x0, y1, zb],
      ],
      [0, -1, 0],
      c,
    );
    quad(
      o,
      [
        [x1, y0, zt],
        [x0, y0, zt],
        [x0, y0, zb],
        [x1, y0, zb],
      ],
      [0, 1, 0],
      c,
    );
    quad(
      o,
      [
        [x0, y0, zt],
        [x0, y1, zt],
        [x0, y1, zb],
        [x0, y0, zb],
      ],
      [-1, 0, 0],
      c,
    );
    quad(
      o,
      [
        [x1, y1, zt],
        [x1, y0, zt],
        [x1, y0, zb],
        [x1, y1, zb],
      ],
      [1, 0, 0],
      c,
    );
  }

  // ---------- animation ----------
  let p = 0,
    from = 0,
    to = 0,
    t0 = 0,
    ox = 0,
    oy = 0,
    tx = 0,
    ty = 0,
    raf = 0,
    ready = false,
    alive = true;
  const DUR = 1700;
  const onMove = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  stage.addEventListener("pointermove", onMove, { passive: true });
  const ro = new ResizeObserver(() => layout());
  ro.observe(stage);
  // Pause drawing while the section is off screen.
  // If nothing has been drawn 5 s after the section first comes on screen, fall back to HTML.
  let onScreen = true;
  let failTimer = 0;
  const io = new IntersectionObserver(([e]) => {
    onScreen = Boolean(e?.isIntersecting);
    if (onScreen && alive && !raf) raf = requestAnimationFrame(frame);
    if (onScreen && !ready && !failTimer)
      failTimer = window.setTimeout(() => {
        if (!ready && alive) input.onFail();
      }, 5000);
  });
  io.observe(stage);
  layout();
  void document.fonts?.ready.then(() => alive && layout());

  function frame(now: number) {
    raf = 0;
    if (!alive || !onScreen) return;
    raf = requestAnimationFrame(frame);
    if (![...texs.values()].every((t) => t.ok)) {
      cv.requestPaint?.();
      return;
    }
    ready = true;
    p = from + (to - from) * easeInOut(Math.min(1, (now - t0) / DUR));
    ox += (tx - ox) * 0.05;
    oy += (ty - oy) * 0.05;
    const mix = Math.round(p * 100);
    stage.style.background = `linear-gradient(180deg,color-mix(in oklab,#eef1e6,#2a3d36 ${mix}%),color-mix(in oklab,#e8ecdf,#141f1b ${mix}%))`;

    // Camera: at p=0 the z=0 plane maps 1:1 to the stage, so flat equals the HTML.
    const m = 28,
      fit = Math.min((W - 2 * m) / DW, (H - 2 * m) / DH);
    const D = H / 2 / Math.tan((15 * Math.PI) / 180);
    const P = persp(1 / Math.tan((15 * Math.PI) / 180), W / H, D * 0.2, D * 4);
    const view = mul(
      T(0, p * H * 0.07, -D),
      mul(Rx(-p * (0.78 + oy * 0.08)), mul(Rz(p * (-0.13 + ox * 0.12)), S(fit * (1 - 0.17 * p)))),
    );
    const VP = mul(P, view);
    gl!.viewport(0, 0, cv.width, cv.height);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    gl!.uniformMatrix4fv(uVP, false, new Float32Array(VP));
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
    gl!.enable(gl!.DEPTH_TEST);
    gl!.depthFunc(gl!.LEQUAL);

    const zOf = (it: Item) => p * (it.lift + it.th);
    const solid: number[] = [],
      shadows: number[] = [];
    const cz = zOf(items[0]!),
      K = 0.95,
      ink = rgb("#16302a");
    // Bars stand up from their baseline; at p=0 their tops replace the hidden HTML bars exactly.
    for (const b of barBoxes) {
      const dep = Math.min(b.w * 0.9, 26),
        base = b.y + b.h,
        y0 = b.y + (base - dep - b.y) * p;
      box(
        solid,
        b.x,
        y0,
        b.x + b.w,
        base,
        cz + p * b.h * K + 0.3,
        cz,
        b.risk ? rgb("#c0503a") : rgb("#9cc46a"),
      );
    }
    for (const q of pinItems) {
      const b = q.bar,
        dep = Math.min(b.w * 0.9, 26),
        cx = b.x + b.w / 2,
        cy = b.y + b.h - dep / 2,
        top = cz + p * b.h * K;
      q.z = cz + p * (maxH * K + 40) + 0.6;
      q.dy = (cy - q.h / 2 - q.y) * p;
      if (p > 0.002) box(solid, cx - 1.5, cy - 1.5, cx + 1.5, cy + 1.5, q.z, top, ink);
    }
    const dep0 = Math.min((barBoxes[0]?.w ?? 0) * 0.9, 26);
    thrItem.z = cz + p * thrInfo.px * K + 0.5;
    thrItem.dy = (thrInfo.base + 34 - thrItem.h - thrItem.y) * p;
    if (p > 0.002) {
      const pad = 34;
      box(solid, -pad, -pad, DW + pad, DH + pad, -1, -1 - p * 22, [
        ...rgb("#ecebe4").slice(0, 3),
        Math.min(1, p * 2.5),
      ]);
      for (const it of items) {
        const zt = zOf(it);
        box(
          solid,
          it.x,
          it.y,
          it.x + it.w,
          it.y + it.h,
          zt - 0.2,
          zt - p * it.th,
          rgb("#e6e9df"),
          false,
        );
        const sx = p * (10 + it.lift * 0.5),
          sy = p * (14 + it.lift * 0.6),
          B = 20 + it.lift * 0.6;
        quad(
          shadows,
          [
            [it.x - B + sx, it.y - B + sy, -0.5],
            [it.x + it.w + B + sx, it.y - B + sy, -0.5],
            [it.x + it.w + B + sx, it.y + it.h + B + sy, -0.5],
            [it.x - B + sx, it.y + it.h + B + sy, -0.5],
          ],
          [0, 0, 1],
          [(B / (it.w + 2 * B)) * 2, (B / (it.h + 2 * B)) * 2, 0, 0.22 * p],
          [
            [-0.02, -0.02],
            [1.02, -0.02],
            [1.02, 1.02],
            [-0.02, 1.02],
          ],
        );
      }
    }
    draw(solid, 0);
    if (shadows.length) {
      gl!.depthMask(false);
      draw(shadows, 2);
      gl!.depthMask(true);
    }
    // Card faces are the HTML itself. Tell the browser where each one is, for clicks and focus.
    const Vp: M4 = [W / 2, 0, 0, 0, 0, -H / 2, 0, 0, 0, 0, 1, 0, W / 2, H / 2, 0, 1];
    const VpVP = mul(Vp, VP);
    for (const it of [...items, ...pinItems, thrItem]) {
      const t = texs.get(it.el)!,
        z = it.z ?? zOf(it),
        y = it.y + (it.dy ?? 0),
        f: number[] = [];
      quad(
        f,
        [
          [it.x, y, z],
          [it.x + it.w, y, z],
          [it.x + it.w, y + it.h, z],
          [it.x, y + it.h, z],
        ],
        [0, 0, 1],
        [1, 1, 1, 1],
      );
      gl!.bindTexture(gl!.TEXTURE_2D, t.t);
      draw(f, 1);
      if (cv.updateElementGeometry) {
        const Lm: M4 = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, it.x - DW / 2, DH / 2 - y, z, 1];
        try {
          cv.updateElementGeometry(it.el, {
            canvasTransform: DOMMatrix.fromFloat32Array(new Float32Array(mul(VpVP, Lm))),
          });
        } catch {
          /* geometry is a hint for hit testing; drawing does not depend on it */
        }
      }
    }
    if (p > 0.002) {
      const z = cz + p * thrInfo.px * K,
        y0 = thrInfo.base - dep0 - 16,
        y1 = thrInfo.base + 8,
        g: number[] = [];
      gl!.depthMask(false);
      quad(
        g,
        [
          [thrInfo.x - 8, y0, z],
          [thrInfo.x + thrInfo.w + 8, y0, z],
          [thrInfo.x + thrInfo.w + 8, y1, z],
          [thrInfo.x - 8, y1, z],
        ],
        [0, 0, 1],
        [0.75, 0.31, 0.23, 0.3 * p],
      );
      draw(g, 0);
      gl!.depthMask(true);
    }
  }
  raf = requestAnimationFrame(frame);

  return {
    setDepth(on) {
      from = p;
      to = on ? 1 : 0;
      t0 = performance.now();
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(failTimer);
      ro.disconnect();
      io.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.style.background = "";
      cv.onpaint = null;
      for (const el of drawables) cv.clearElementGeometry?.(el);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
