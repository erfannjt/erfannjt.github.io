// Draws the moving artwork in the two banners: a sheet of light with long, smooth folds.
// The folds shift as the page scrolls and follow the mouse, then come to rest.
// If a browser cannot draw it, the still image set in style.css shows instead.

const START = -0.2;            // look of the top banner before scrolling (0 = mostly blue, 2 = more orange)
const FINISH = 6;              // look of the contact card at the end of the page (6 = all colours)
const SCROLL_SPEED = 0.0022;   // how far the folds move for each pixel scrolled
const MOUSE_PULL = 1.0;        // how strongly they follow the mouse (0 = not at all)
const EASING = 0.07;           // how quickly they catch up (0 = never, 1 = at once)

const shader = `#version 300 es
precision highp float;
uniform vec2 size;     // canvas size in pixels
uniform float scroll;  // grows as the page scrolls
uniform vec3 mouse;    // position from 0 to 1, and strength (0 when the mouse is elsewhere)
uniform int place;     // which part is kept dark for the text: 0 introduction, 1 contact, 2 phone
out vec4 color;
float move;

vec3 rgb(int hex) {
  return pow(vec3((hex >> 16) & 255, (hex >> 8) & 255, hex & 255) / 255.0, vec3(2.2));
}

// The colours of the sheet, in order: navy, cobalt, blue, light blue, cream, gold, orange, crimson, plum
vec3 palette(float t) {
  int c[9] = int[9](0x0a1433, 0x12308a, 0x2f74e0, 0xa9dcf5, 0xfff3df, 0xffb977, 0xf0683f, 0x8c1f3f, 0x2a0f33);
  t = fract(t) * 9.0;
  int i = int(t);
  float f = smoothstep(0.0, 1.0, fract(t));
  return mix(rgb(c[i]), rgb(c[(i + 1) % 9]), f);
}

// Height of the folded sheet at a point; the second value shifts the colours
vec2 sheet(vec2 p) {
  vec2 q = p;
  q += vec2(0.34 * sin(1.87 * q.y + 4.860 + move + 0.6 * q.x) + 0.136 * cos(1.1 * q.x + 2.756),
            0.34 * sin(1.43 * q.x + 5.392 - 0.7 * move) + 0.119 * cos(1.54 * q.y + 4.379));
  q += vec2(0.20 * sin(3.23 * q.y + 0.591 - 0.8 * move + 0.6 * q.x) + 0.080 * cos(1.9 * q.x + 6.127),
            0.20 * sin(2.47 * q.x + 4.780 + 0.5 * move) + 0.070 * cos(2.66 * q.y + 4.936));
  q += vec2(0.10 * sin(5.27 * q.y + 0.805 + 0.6 * move + 0.6 * q.x) + 0.040 * cos(3.1 * q.x + 2.828),
            0.10 * sin(4.03 * q.x + 2.329) + 0.035 * cos(4.34 * q.y + 5.820));
  return vec2(sin(1.25 * q.x + 1.7 * q.y) + 0.55 * sin(2.1 * q.x - 1.1 * q.y + 1.3), q.x);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size;

  // How much of the sheet shows: a close view at the top of the page, a wider one with all the colours in the contact card
  vec2 shape = place == 0 ? vec2(2.17, 1.0)
             : place == 1 ? vec2(6.13, 1.0)
             : vec2(1.0, size.y / size.x);
  vec2 p = uv * shape;

  // The mouse swings the folds sideways, and spreads them where it points
  vec2 swing = mouse.z * (mouse.xy - 0.5);
  vec2 away = p - mouse.xy * shape;
  float near = mouse.z * exp(-5.0 * dot(away, away));
  move = scroll + 1.8 * swing.x;
  p -= 0.35 * near * away;

  // Light falling on the folds
  vec2 s = sheet(p);
  float e = 0.004;
  vec2 slope = vec2(sheet(p + vec2(e, 0)).x - s.x, sheet(p + vec2(0, e)).x - s.x) / e;
  float facing = 1.0 / sqrt(1.0 + 0.12 * dot(slope, slope));
  float light = clamp((0.75 - dot(slope, 0.153 + 0.06 * swing)) * facing, 0.0, 1.0);
  vec3 art = palette(0.40 * s.x + 0.10 * s.y + 0.18 + 0.05 * move + 0.10 * swing.y) * (0.55 + 0.65 * light) + 0.1 * pow(light, 18.0);

  // Keep the part behind the text dark
  float edge = 0.36 + 0.46 * smoothstep(0.0, 0.55, uv.y);
  float open = place == 0 ? smoothstep(0.56, 0.74, uv.x)
             : place == 1 ? smoothstep(edge, edge + 0.34, uv.x)
             : smoothstep(0.60, 0.78, uv.y);
  vec3 quiet = rgb(0x0b1533) + (art * 0.075 + 0.03 * near) * vec3(0.6, 0.8, 1.4);
  vec3 c = pow(clamp(mix(quiet, art, open), 0.0, 1.0), vec3(1.0 / 2.2));

  // A trace of grain, so that the dark parts stay smooth
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 128.0;
  color = vec4(c, 1.0);
}`;

function setUp(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  const corners = `#version 300 es
    void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0, 1); }`;
  for (const [type, source] of [[gl.VERTEX_SHADER, corners], [gl.FRAGMENT_SHADER, shader]]) {
    const part = gl.createShader(type);
    gl.shaderSource(part, source);
    gl.compileShader(part);
    gl.attachShader(program, part);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const input = (name) => gl.getUniformLocation(program, name);
  const contact = canvas.closest(".contact") !== null;
  const banner = { contact, mouse: [0.5, 0.5, 0], goal: [0.5, 0.5, 0] };

  banner.paint = (scroll) => {
    const box = canvas.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;      // off screen: skip
    const sharpness = Math.min(devicePixelRatio, 1.5);
    const w = Math.round(box.width * sharpness), h = Math.round(box.height * sharpness);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(input("size"), w, h);
    const phone = box.width <= 608;
    if (phone) scroll += contact ? 6 : -0.9;                  // tall banners need another look to show the same colours
    gl.uniform1f(input("scroll"), scroll);
    gl.uniform3f(input("mouse"), ...banner.mouse);
    gl.uniform1i(input("place"), phone ? 2 : contact ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.classList.add("ready");
  };

  canvas.parentElement.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || still.matches) return;
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    if (banner.mouse[2] < 0.01) banner.mouse = [x, y, banner.mouse[2]];   // start where the mouse came in
    banner.goal = [x, y, MOUSE_PULL];
    wake();
  });
  canvas.parentElement.addEventListener("pointerleave", () => { banner.goal[2] = 0; wake(); });
  return banner;
}

const still = matchMedia("(prefers-reduced-motion: reduce)");
const banners = [...document.querySelectorAll("canvas.art")].map(setUp).filter(Boolean);
let now = scrollY;       // where the artwork is, in pixels scrolled; it trails behind the page
let running = false;

function draw() {
  const end = document.documentElement.scrollHeight - innerHeight;
  now = still.matches ? scrollY : now + (scrollY - now) * EASING;
  running = Math.abs(scrollY - now) > 0.5;
  const speed = still.matches ? 0 : SCROLL_SPEED;
  for (const banner of banners) {
    banner.mouse = banner.mouse.map((value, i) => value + (banner.goal[i] - value) * EASING);
    if (banner.mouse.some((value, i) => Math.abs(banner.goal[i] - value) > 0.001)) running = true;
    banner.paint(banner.contact ? FINISH + (now - end) * speed : START + now * speed);
  }
  if (running) requestAnimationFrame(draw);
}
function wake() {
  if (!running) { running = true; requestAnimationFrame(draw); }
}
addEventListener("scroll", wake, { passive: true });
addEventListener("resize", wake);
wake();
