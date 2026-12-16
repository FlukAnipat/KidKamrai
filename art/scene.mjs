import * as T from "three";
import { RoundedBoxGeometry } from "/box.js";

const renderer = new T.WebGLRenderer({
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setSize(2400, 1000);
const scene = new T.Scene();
const camera = new T.OrthographicCamera(-6, 6, 2.5, -2.5, 0.1, 80);
camera.position.set(0, 3.7, 21);
camera.lookAt(0, 0, 0);
scene.add(new T.HemisphereLight(0xfffaff, 0xa1baff, 1.75));
function light(position, color, intensity) {
  const l = new T.DirectionalLight(color, intensity);
  l.position.set(...position);
  scene.add(l);
}
light([-5, 9, 5], 0xfff8e5, 2.25);
light([4, 5, -5], 0xddefff, 3);
light([5, 1, 3], 0xffffff, 0.48);
function group(x, y, z, rx, ry, rz) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, rz);
  scene.add(g);
  return g;
}
function mesh(g, geo, color, x, y, z) {
  const m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, roughness: 0.38 }),
  );
  g.add(m);
  m.position.set(x, y, z);
  return m;
}
function box(g, color, x, y, z, w, h, d, r = 0.045) {
  return mesh(g, new RoundedBoxGeometry(w, h, d, 5, r), color, x, y, z);
}
function text(g, word, x, y, z, size, color) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = color;
  ctx.font = "bold 380px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(word, 256, 270);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const plane = new T.Mesh(
    new T.PlaneGeometry(size, size),
    new T.MeshBasicMaterial({ map, transparent: true }),
  );
  g.add(plane);
  plane.position.set(x, y, z);
}
const parcel = group(-1.77, -0.37, -0.45, 0.1, 0.52, -0.085);
box(parcel, 0xe89341, 0, 0, 0, 2.83, 2.38, 2.08, 0.14);
box(parcel, 0xffbf68, 0, 1.19, 0, 0.68, 0.03, 2.06);
box(parcel, 0xffc072, 0, 0.76, 1.044, 0.68, 0.84, 0.025);
box(parcel, 0xfff5df, -0.63, -0.58, 1.051, 1.02, 0.62, 0.04, 0.03);
for (let i = 0; i < 12; i++)
  box(
    parcel,
    0x57302a,
    -1.02 + i * 0.068,
    -0.57,
    1.076,
    0.019 + (i % 3) * 0.011,
    0.31,
    0.01,
  );
const calc = group(0.55, 0.06, 0.7, -0.15, -0.33, -0.21);
box(calc, 0x1341bc, 0, 0, -0.19, 2.57, 3.67, 0.65, 0.26);
box(calc, 0x2465f3, 0, 0, 0, 2.56, 3.65, 0.54, 0.26);
box(calc, 0x163a9e, 0, 1.04, 0.27, 2.05, 0.99, 0.13, 0.12);
box(calc, 0xc9f4ff, 0, 1.04, 0.32, 1.9, 0.82, 0.09, 0.1);
text(calc, "0", 0.61, 1.03, 0.374, 0.72, "#203a79");
for (let j = 0; j < 3; j++)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.704,
      y = 0.09 - j * 0.67;
    box(calc, 0x1344bb, x, y - 0.055, 0.31, 0.57, 0.54, 0.22, 0.1);
    box(calc, i === 2 ? 0xffa616 : 0xf5fbff, x, y, 0.37, 0.57, 0.54, 0.23, 0.1);
    if (i === 2) text(calc, ["−", "+", "="][j], x, y, 0.495, 0.52, "#ffffff");
  }
function coin(x, y, z, ry, rx, r) {
  const g = group(x, y, z, rx, ry, 0.18);
  mesh(
    g,
    new T.CylinderGeometry(r, r, 0.21, 96),
    0xffa50d,
    0,
    0,
    0,
  ).rotation.x = Math.PI / 2;
  mesh(
    g,
    new T.CylinderGeometry(0.84 * r, 0.84 * r, 0.22, 96),
    0xffbe19,
    0,
    0,
    0,
  ).rotation.x = Math.PI / 2;
  mesh(
    g,
    new T.TorusGeometry(0.91 * r, 0.084 * r, 18, 90),
    0xffdd47,
    0,
    0,
    0.095,
  );
  text(g, "฿", 0, 0, 0.12, r * 1.54, "#d77b00");
}
coin(2.56, -1.14, 1.2, -0.28, -0.22, 0.78);
coin(-3.45, 0.98, 0.45, 0.49, -0.4, 0.57);
for (let i = 0; i < 4; i++) coin(-1.53, -1.66 + i * 0.225, 1.42, 0, -1.52, 0.7);
const arrow = group(1.88, 0.24, -1, 0.05, -0.26, -0.12);
const shape = new T.Shape();
shape.moveTo(-0.1, -0.5);
shape.quadraticCurveTo(1, 0.1, 1.58, 1.12);
shape.lineTo(1.15, 1.14);
shape.lineTo(2.36, 1.94);
shape.lineTo(2.38, 0.53);
shape.lineTo(1.99, 0.85);
shape.quadraticCurveTo(1, 0.05, -0.1, -0.5);
mesh(
  arrow,
  new T.ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelThickness: 0.055,
    bevelSize: 0.05,
    bevelSegments: 8,
  }),
  0x367aff,
  0,
  0,
  0,
);
for (const [x, y, r, color] of [
  [-4.62, -0.56, 0.27, 0x4583ff],
  [-2.15, 1.79, 0.18, 0xffb513],
  [4.53, -0.1, 0.26, 0xffb000],
  [3.92, -1, 0.13, 0x689aff],
]) {
  const star = new T.Shape();
  star.moveTo(0, r);
  star.quadraticCurveTo(0.1 * r, 0.15 * r, 0.8 * r, 0);
  star.quadraticCurveTo(0.12 * r, -0.15 * r, 0, -r);
  star.quadraticCurveTo(-0.12 * r, -0.15 * r, -0.8 * r, 0);
  star.quadraticCurveTo(-0.1 * r, 0.15 * r, 0, r);
  mesh(
    scene,
    new T.ExtrudeGeometry(star, {
      depth: 0.04,
      bevelSize: 0.018,
      bevelThickness: 0.02,
    }),
    color,
    x,
    y,
    0,
  );
}
renderer.render(scene, camera);
export default renderer.domElement.toDataURL();
