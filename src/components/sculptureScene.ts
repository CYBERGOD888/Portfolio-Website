import {
  Color, Curve, Mesh, OrthographicCamera, Scene, ShaderMaterial,
  TubeGeometry, Vector3, WebGLRenderer, Euler,
} from 'three';

class Loop extends Curve<Vector3> {
  constructor(private form: number) { super(); }

  getPoint(t: number, target = new Vector3()) {
    const a = t * 2 * Math.PI;
    if (this.form === 1) {
      return target.set(2.24 * Math.cos(a), 2.24 * Math.sin(a), 1.2 * Math.sin(3 * a));
    }
    if (this.form === 2) {
      const r = 1.91 + .66 * Math.cos(a * 4);
      return target.set(r * Math.cos(a), r * Math.sin(a), .96 * Math.sin(4 * a));
    }
    return target.set(
      Math.sin(a) + 1.88 * Math.sin(2 * a),
      Math.cos(a) - 1.88 * Math.cos(2 * a),
      -1.12 * Math.sin(3 * a),
    );
  }
}

// A ribbed metal surface reflecting bands of studio light. Coordinates are in view space.
const vertexShader = `
  varying vec3 n, p;
  varying vec2 v;
  void main() {
    v = uv;
    n = normalMatrix * normal;
    vec4 pos = modelViewMatrix * vec4(position, 1.);
    p = pos.xyz;
    gl_Position = projectionMatrix * pos;
  }`;

const fragmentShader = `
  varying vec3 n, p;
  varying vec2 v;
  uniform vec3 tint;
  uniform float ribs;
  float band(float d, float w) { return exp(-d*d / (w*w)); }
  void main() {
    vec3 normal = normalize(n);
    vec3 tangent = normalize(dFdx(p)*dFdy(v.y) - dFdy(p)*dFdx(v.y));
    float phase = v.x * ribs * 6.283185;
    float aa = 1. - smoothstep(1.8, 5., fwidth(phase));
    vec3 N = normalize(normal + tangent * .032 * sin(phase) * aa);
    vec3 R = reflect(vec3(0.,0.,-1.),N);
    float rim = pow(1. - abs(normal.z), 2.);
    float y = R.y + .26*R.x + .14*sin(R.x*5. + p.y);
    vec3 violet = vec3(.65,.29,1.);
    vec3 ice = vec3(.44,.83,1.);
    vec3 color = mix(tint*.07, tint*.84, .5 + .5*sin(5.*y+1.3*R.z));
    color += mix(ice, violet, .5+.5*R.x) * band(y-.45,.28) * .82;
    color += violet * band(y+.74,.18) * .82;
    color += ice * band(R.x+.82,.10) * .77;
    color += vec3(.93,.96,1.) * (band(y-.68,.08) + .76*band(y+.44,.045));
    color += vec3(.8,.88,1.) * band(R.x-.55,.065)*smoothstep(-.2,.4,R.z);
    color *= .96 + .04*cos(phase)*aa;
    color *= mix(.38,1.02,smoothstep(-1.6,1.,p.z+10.));
    color += rim * mix(tint,ice,.5+.5*N.y) * .95;
    gl_FragColor = vec4(color, 1.);
  }`;

export interface SceneControls { update(playing: boolean, accent: string): void; dispose(): void }

export function mount(host: HTMLElement, accent: string, form: number, auto: boolean): SceneControls {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  const curve = new Loop(form);
  const radius = [.73, .82, .66][form];
  const rotation = new Euler();
  let width = 0, height = 0;
  let render: () => void;
  let resize: () => void;
  let release: () => void;
  let recolor: (color: string) => void;
  const scale = form === 0 ? 7.55 : 7.22;

  if (gl) {
    const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
    const camera = new OrthographicCamera(-4, 4, 4, -4, .1, 24);
    camera.position.z = 10;
    const scene = new Scene();
    const geometry = new TubeGeometry(curve, 480, radius, 72, true);
    const material = new ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms: {
        tint: { value: new Color(accent).convertLinearToSRGB() },
        ribs: { value: form === 0 ? 158 : 116 },
      },
    });
    const mesh = new Mesh(geometry, material);
    recolor = color => material.uniforms.tint.value.set(color).convertLinearToSRGB();
    scene.add(mesh);
    resize = () => {
      const unit = scale / Math.min(width, height);
      camera.right = width * unit / 2;
      camera.top = height * unit / 2;
      camera.left = -camera.right;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.setSize(width, height, false);
    };
    render = () => {
      mesh.rotation.copy(rotation);
      renderer.render(scene, camera);
    };
    release = () => { geometry.dispose(); material.dispose(); renderer.dispose(); };
  } else {
    // A projected stack of shaded slices keeps rotation available without WebGL.
    const ctx = canvas.getContext('2d')!;
    const points = curve.getSpacedPoints(225);
    const slice = document.createElement('canvas');
    slice.width = slice.height = 256;
    const brush = slice.getContext('2d')!;
    recolor = color => {
      const grad = brush.createRadialGradient(92, 71, 4, 128, 128, 128);
      ['#faffff', '#acbfff', color, '#302875', '#181143', '#b299ff'].forEach((c,i) =>
        grad.addColorStop([0,.22,.51,.78,.96,1][i], c));
      brush.fillStyle = grad;
      brush.beginPath();
      brush.arc(128,128,128,0,Math.PI*2);
      brush.fill();
    };
    recolor(accent);
    resize = () => { canvas.width = width * 1.5; canvas.height = height * 1.5; };
    render = () => {
      const u = Math.min(canvas.width,canvas.height) / scale;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const slices = points.map(pt => pt.clone().applyEuler(rotation)).sort((a,b) => a.z-b.z);
      for (const pt of slices) {
        ctx.drawImage(slice, canvas.width/2 + (pt.x-radius)*u, canvas.height/2 - (pt.y+radius)*u,
          radius*2*u, radius*2*u);
      }
    };
    release = () => {};
  }
  host.append(canvas);

  let x = 0, y = 0, pointerX = 0, pointerY = 0, dx = 0, dy = 0;
  let time = 0, frame = 0, last = 0, active = false;
  let scrollTurn = 0;
  let drag: { x: number; y: number; id: number } | null = null;
  function draw(now: number) {
    frame = 0;
    const dt = Math.min(.05, (now-last)/1000);
    last = now;
    if (auto && !drag) time += dt;
    const ease = auto && !drag ? 1 - Math.exp(-dt * 5) : 0;
    scrollTurn += (Math.min(1, window.scrollY / Math.max(height, 1)) - scrollTurn) * ease;
    dx += (pointerX - dx) * ease;
    dy += (pointerY - dy) * ease;
    rotation.set(x + .28 + Math.sin(time*.64)*.26 + dy + scrollTurn * .85,
      y - .22 + Math.sin(time*.46)*.4 + dx, -.36 + time*.115);
    if (width && height) render();
    if (active && auto && !drag) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    host.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }
  function move(e: PointerEvent) {
    if (drag && drag.id === e.pointerId) {
      x += (e.clientY - drag.y) * .012;
      y += (e.clientX - drag.x) * .012;
      drag.x = e.clientX; drag.y = e.clientY;
      request();
    } else if (auto && e.pointerType === 'mouse') {
      pointerX = (e.clientX / innerWidth - .5) * .52;
      pointerY = (e.clientY / innerHeight - .5) * .44;
    }
  }
  function up() { drag = null; request(); }
  function keys(e: KeyboardEvent) {
    if (!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    x += e.key === 'ArrowDown' ? .22 : e.key === 'ArrowUp' ? -.22 : 0;
    y += e.key === 'ArrowRight' ? .22 : e.key === 'ArrowLeft' ? -.22 : 0;
    request();
  }
  const size = new ResizeObserver(() => {
    width = host.clientWidth; height = host.clientHeight;
    if (width && height) { resize(); request(); }
  });
  const visibility = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (active) request();
  });
  visibility.observe(host);
  size.observe(host);
  host.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  host.addEventListener('lostpointercapture', up);
  host.addEventListener('keydown', keys);
  return {
    update(value, color) {
      auto = value;
      if (accent !== color) {
        recolor(color);
        accent = color;
      }
      request();
    },
    dispose() {
      size.disconnect();
      visibility.disconnect();
      host.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      host.removeEventListener('lostpointercapture', up);
      host.removeEventListener('keydown', keys);
      cancelAnimationFrame(frame);
      release();
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };
}
