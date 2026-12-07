import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.querySelector('#scene');
const status = document.querySelector('#renderStatus');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#e9e1d5');
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 2.15, 7.8);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.85, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.minDistance = 5;
controls.maxDistance = 11;
controls.maxPolarAngle = Math.PI * 0.86;
controls.minPolarAngle = Math.PI * 0.18;

scene.add(new THREE.HemisphereLight(0xffffff, 0x8b7863, 2.0));
const key = new THREE.DirectionalLight(0xfff4e5, 2.4);
key.position.set(3.5, 7, 5);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
scene.add(key);
const fill = new THREE.DirectionalLight(0xd7e1ef, 1.0);
fill.position.set(-4, 3, -4);
scene.add(fill);
const floor = new THREE.Mesh(new THREE.CircleGeometry(2.5, 64), new THREE.MeshStandardMaterial({ color: '#cbbba5', roughness: 1 }));
floor.rotation.x = -Math.PI / 2;
floor.position.y = 0.015;
floor.receiveShadow = true;
scene.add(floor);
const garmentRoot = new THREE.Group();
scene.add(garmentRoot);

const state = { color: '#e9e5dc', fabric: 'أبيض كلاسيكي', collar: 'stand', cuff: 'plain', pocket: true, pocketStyle: 'classic', buttons: true, placketStyle: 'visible' };
const collarLabels = { stand: 'ياقة قائمة', classic: 'ياقة كلاسيكية', spread: 'ياقة مفتوحة' };
const cuffLabels = { plain: 'كم عادي', button: 'أزرار', cufflink: 'كبك' };
let garmentMaterial;

// A subtle woven surface gives the preview more depth without pretending to be a real fabric scan.
function makeWeaveTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f4f1eb';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(95,82,66,.075)' : 'rgba(255,255,255,.20)';
    ctx.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(95,82,66,.055)' : 'rgba(255,255,255,.16)';
    ctx.fillRect(x, 0, 1, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  return tex;
}
const weaveTexture = makeWeaveTexture();
function fabricMat(color = state.color) {
  return new THREE.MeshStandardMaterial({
    color, map: weaveTexture, bumpMap: weaveTexture, bumpScale: 0.012,
    roughness: 0.93, metalness: 0.0, side: THREE.DoubleSide
  });
}
function addStitch(points, radius = 0.006) {
  const curve = new THREE.CatmullRomCurve3(points);
  const stitch = new THREE.Mesh(
    new THREE.TubeGeometry(curve, Math.max(24, points.length * 8), radius, 5, false),
    new THREE.MeshStandardMaterial({ color: '#a99b87', roughness: 0.9 })
  );
  stitch.castShadow = false;
  garmentRoot.add(stitch);
}
function makeSeams() {
  // Tailoring lines are intentionally subtle decorative guides in this concept preview.
  for (const side of [-1, 1]) {
    addStitch([
      new THREE.Vector3(side * 0.24, 3.15, 0.205),
      new THREE.Vector3(side * 0.34, 2.75, 0.222),
      new THREE.Vector3(side * 0.39, 1.75, 0.222),
      new THREE.Vector3(side * 0.43, 0.42, 0.265)
    ], 0.0045);
    addStitch([
      new THREE.Vector3(side * 0.24, 3.15, -0.205),
      new THREE.Vector3(side * 0.34, 2.75, -0.222),
      new THREE.Vector3(side * 0.39, 1.75, -0.222),
      new THREE.Vector3(side * 0.43, 0.42, -0.265)
    ], 0.0045);
  }
  addStitch([
    new THREE.Vector3(0, 3.18, -0.205),
    new THREE.Vector3(0, 2.55, -0.232),
    new THREE.Vector3(0, 1.45, -0.224),
    new THREE.Vector3(0, 0.28, -0.265)
  ], 0.005);
  // Back yoke seam and a restrained center-back tailoring line.
  addStitch([
    new THREE.Vector3(-0.48, 3.02, -0.19),
    new THREE.Vector3(0, 2.98, -0.235),
    new THREE.Vector3(0.48, 3.02, -0.19)
  ], 0.005);
  // Shoulder construction seams.
  for (const side of [-1, 1]) {
    addStitch([
      new THREE.Vector3(side * 0.12, 3.34, 0.17),
      new THREE.Vector3(side * 0.35, 3.31, 0.16),
      new THREE.Vector3(side * 0.58, 3.17, 0.11)
    ], 0.005);
  }
}
function addMesh(geometry, material, position, parent = garmentRoot) {
  const mesh = new THREE.Mesh(geometry, material);
  if (position) mesh.position.copy(position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function makeBody() {
  const profile = [
    [0.12, 0.69, 0.275], [0.22, 0.70, 0.28], [0.48, 0.66, 0.265],
    [1.0, 0.59, 0.235], [1.7, 0.565, 0.225], [2.35, 0.58, 0.23],
    [2.85, 0.66, 0.25], [3.18, 0.61, 0.235], [3.42, 0.28, 0.19],
    [3.5, 0.19, 0.17]
  ];
  const radial = 56, vertices = [], indices = [];
  for (let j = 0; j < profile.length; j++) {
    const [y, w, d] = profile[j];
    for (let i = 0; i < radial; i++) {
      const a = (i / radial) * Math.PI * 2;
      vertices.push(Math.cos(a) * w, y, Math.sin(a) * d);
    }
  }
  for (let j = 0; j < profile.length - 1; j++) {
    for (let i = 0; i < radial; i++) {
      const a = j * radial + i, b = j * radial + (i + 1) % radial;
      const c = (j + 1) * radial + i, d = (j + 1) * radial + (i + 1) % radial;
      indices.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  garmentMaterial = fabricMat();
  addMesh(g, garmentMaterial);
}
function makeSleeves() {
  for (const side of [-1, 1]) {
    const points = [
      new THREE.Vector3(side * 0.48, 3.22, 0),
      new THREE.Vector3(side * 0.72, 3.02, 0),
      new THREE.Vector3(side * 0.88, 2.62, 0),
      new THREE.Vector3(side * 1.00, 2.18, 0),
      new THREE.Vector3(side * 1.04, 1.98, 0)
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    const sleeve = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.145, 16, false), fabricMat());
    sleeve.castShadow = true; sleeve.receiveShadow = true; garmentRoot.add(sleeve);
    const tangent = curve.getTangent(1).normalize();
    const cuffGeo = new THREE.CylinderGeometry(0.151, 0.145, 0.14, 32, 1, false);
    const cuff = addMesh(cuffGeo, fabricMat());
    cuff.position.copy(points[4]).addScaledVector(tangent, -0.045);
    cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
    // A fine cuff edge gives the sleeve opening a tailored finish.
    const cuffEdge = addMesh(new THREE.TorusGeometry(0.148, 0.008, 8, 32), new THREE.MeshStandardMaterial({ color: '#b6a891', roughness: 0.82 }));
    cuffEdge.position.copy(points[4]).addScaledVector(tangent, -0.105);
    cuffEdge.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
    if (state.cuff === 'button') {
      const button = addMesh(new THREE.SphereGeometry(0.025, 12, 10), new THREE.MeshStandardMaterial({ color: '#9d8a70', metalness: 0.25, roughness: 0.45 }));
      button.position.copy(points[4]).add(new THREE.Vector3(0, 0.12, 0.04));
    }
    if (state.cuff === 'cufflink') {
      const link = addMesh(new THREE.CylinderGeometry(0.043, 0.043, 0.025, 20), new THREE.MeshStandardMaterial({ color: '#b49a6e', metalness: 0.78, roughness: 0.24 }));
      link.position.copy(points[4]).add(new THREE.Vector3(0, 0.04, 0.145));
      link.rotation.x = Math.PI / 2;
    }
  }
}
function makeCollar() {
  const collarMat = fabricMat();
  // Neck band: a softly raised ring, with a narrow stitched lower edge.
  const band = addMesh(
    new THREE.TorusGeometry(0.178, state.collar === 'stand' ? 0.052 : 0.036, 14, 56),
    collarMat, new THREE.Vector3(0, 3.49, 0)
  );
  band.rotation.x = Math.PI / 2;
  const edge = addMesh(
    new THREE.TorusGeometry(0.178, 0.006, 8, 56),
    new THREE.MeshStandardMaterial({ color: '#b7a991', roughness: 0.9 }),
    new THREE.Vector3(0, 3.445, 0)
  );
  edge.rotation.x = Math.PI / 2;

  if (state.collar !== 'stand') {
    const spread = state.collar === 'spread';
    for (const side of [-1, 1]) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.quadraticCurveTo(side * 0.11, -0.035, side * (spread ? 0.23 : 0.18), -0.055);
      shape.lineTo(side * (spread ? 0.30 : 0.23), -0.245);
      shape.quadraticCurveTo(side * 0.16, -0.205, side * 0.045, -0.155);
      shape.closePath();
      const geo = new THREE.ShapeGeometry(shape, 12);
      const piece = addMesh(geo, collarMat, new THREE.Vector3(side * 0.015, 3.465, 0.176));
      piece.rotation.x = 0.04;
      // A subtle seam traces each collar point.
      addStitch([
        new THREE.Vector3(side * 0.025, 3.44, 0.188),
        new THREE.Vector3(side * (spread ? 0.12 : 0.10), 3.43, 0.188),
        new THREE.Vector3(side * (spread ? 0.27 : 0.20), 3.25, 0.188)
      ], 0.004);
    }
  } else {
    // The standing collar gets a small front opening detail.
    const opening = addMesh(
      new THREE.BoxGeometry(0.018, 0.105, 0.012),
      new THREE.MeshStandardMaterial({ color: '#b6a891', roughness: 0.8 }),
      new THREE.Vector3(0, 3.43, 0.185)
    );
  }
}
function makeFrontDetails() {
  const detailMat = new THREE.MeshStandardMaterial({ color: '#b5a58e', roughness: 0.55, metalness: 0.15 });
  if (state.buttons && state.placketStyle !== 'plain') {
    const placket = addMesh(
      new THREE.BoxGeometry(state.placketStyle === 'hidden' ? 0.075 : 0.032, 1.08, 0.018),
      fabricMat()
    );
    placket.position.set(0, 2.82, 0.239);
    if (state.placketStyle === 'visible') {
      for (let i = 0; i < 6; i++) {
        const b = addMesh(new THREE.SphereGeometry(0.021, 12, 10), detailMat);
        b.position.set(0, 3.23 - i * 0.17, 0.258);
      }
    } else {
      // Concealed placket: two fine parallel stitch lines, with no exposed buttons.
      for (const x of [-0.035, 0.035]) {
        addStitch([
          new THREE.Vector3(x, 3.34, 0.252),
          new THREE.Vector3(x, 2.82, 0.252),
          new THREE.Vector3(x, 2.29, 0.252)
        ], 0.0035);
      }
    }
  }
  if (state.pocket && state.pocketStyle !== 'none') {
    const pocketShape = new THREE.Shape();
    pocketShape.moveTo(-0.115, 0.14);
    pocketShape.lineTo(0.115, 0.14);
    pocketShape.lineTo(0.105, -0.13);
    pocketShape.quadraticCurveTo(0, -0.17, -0.105, -0.13);
    pocketShape.closePath();
    const pocket = addMesh(new THREE.ShapeGeometry(pocketShape, 12), fabricMat(), new THREE.Vector3(0.29, 2.72, 0.228));
    if (state.pocketStyle === 'flap') {
      const flap = addMesh(new THREE.BoxGeometry(0.245, 0.065, 0.018), fabricMat());
      flap.position.set(0.29, 2.835, 0.246);
      const flapEdge = addMesh(new THREE.BoxGeometry(0.245, 0.006, 0.006), detailMat);
      flapEdge.position.set(0.29, 2.80, 0.258);
    } else {
      const pocketTop = addMesh(new THREE.BoxGeometry(0.235, 0.012, 0.009), detailMat);
      pocketTop.position.set(0.29, 2.86, 0.239);
    }
    addStitch([
      new THREE.Vector3(0.18, 2.84, 0.241),
      new THREE.Vector3(0.18, 2.64, 0.241),
      new THREE.Vector3(0.29, 2.57, 0.241),
      new THREE.Vector3(0.40, 2.64, 0.241),
      new THREE.Vector3(0.40, 2.84, 0.241)
    ], 0.0035);
  }
}
function rebuildGarment() {
  while (garmentRoot.children.length) {
    const child = garmentRoot.children[0];
    garmentRoot.remove(child);
    child.traverse?.(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    });
  }
  makeBody();
  makeSleeves();
  makeCollar();
  makeFrontDetails();
  makeSeams();
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas);
resize();
rebuildGarment();

window.RIFALDesign = { get: () => ({ ...state, collarLabel: collarLabels[state.collar], cuffLabel: cuffLabels[state.cuff], pocketLabel: !state.pocket || state.pocketStyle === 'none' ? 'بدون جيب' : (state.pocketStyle === 'flap' ? 'جيب بغطاء' : 'جيب كلاسيكي'), placketLabel: ({ visible: 'أزرار ظاهرة', hidden: 'أزرار مخفية', plain: 'بدون صف أزرار' }[state.placketStyle]) }) };\n\nfunction updateSummary() {
  document.querySelector('#fabricName').textContent = state.fabric;
  document.querySelector('#collarName').textContent = collarLabels[state.collar];
  document.querySelector('#cuffName').textContent = cuffLabels[state.cuff];
  document.querySelector('#sumFabric').textContent = state.fabric;
  document.querySelector('#sumCollar').textContent = collarLabels[state.collar];
  document.querySelector('#sumCuff').textContent = cuffLabels[state.cuff];
  document.querySelector('#sumPocket').textContent = !state.pocket || state.pocketStyle === 'none' ? 'بدون جيب' : (state.pocketStyle === 'flap' ? 'جيب بغطاء' : 'جيب كلاسيكي');
  document.querySelector('#sumPlacket').textContent = ({ visible: 'أزرار ظاهرة', hidden: 'أزرار مخفية', plain: 'بدون صف أزرار' }[state.placketStyle]);
}
function bindOptions(selector, key, onChange) {
  document.querySelectorAll(selector).forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll(selector).forEach(b => b.classList.toggle('selected', b === button));
    state[key] = button.dataset.value;
    onChange();
  }));
}
document.querySelectorAll('.swatch').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.swatch').forEach(b => b.classList.toggle('selected', b === button));
  state.color = button.dataset.color; state.fabric = button.dataset.name;
  rebuildGarment(); updateSummary();
}));
bindOptions('#collarOptions .option', 'collar', () => { rebuildGarment(); updateSummary(); });
bindOptions('#cuffOptions .option', 'cuff', () => { rebuildGarment(); updateSummary(); });
bindOptions('#placketOptions .option', 'placketStyle', () => {
  state.buttons = state.placketStyle !== 'plain';
  const toggle = document.querySelector('#buttonsToggle');
  toggle.classList.toggle('on', state.buttons);
  toggle.setAttribute('aria-pressed', String(state.buttons));
  rebuildGarment(); updateSummary();
});
bindOptions('#pocketStyleOptions .option', 'pocketStyle', () => {
  const enabled = state.pocketStyle !== 'none';
  state.pocket = enabled;
  const toggle = document.querySelector('#pocketToggle');
  toggle.classList.toggle('on', enabled);
  toggle.setAttribute('aria-pressed', String(enabled));
  rebuildGarment(); updateSummary();
});
function bindToggle(id, key) {
  const button = document.querySelector(id);
  button.addEventListener('click', () => {
    state[key] = !state[key];
    if (key === 'buttons' && state.buttons && state.placketStyle === 'plain') {
      state.placketStyle = 'visible';
      document.querySelectorAll('#placketOptions .option').forEach((b) => {
        b.classList.toggle('selected', b.dataset.value === 'visible');
      });
    }
    if (key === 'pocket' && state.pocket && state.pocketStyle === 'none') {
      state.pocketStyle = 'classic';
      document.querySelectorAll('#pocketStyleOptions .option').forEach((b) => {
        b.classList.toggle('selected', b.dataset.value === 'classic');
      });
    }
    if (key === 'pocket' && !state.pocket) {
      document.querySelectorAll('#pocketStyleOptions .option').forEach((b) => {
        b.classList.remove('selected');
      });
    }
    button.classList.toggle('on', state[key]);
    button.setAttribute('aria-pressed', String(state[key]));
    updateSummary();
    rebuildGarment();
  });
}
bindToggle('#pocketToggle', 'pocket');
bindToggle('#buttonsToggle', 'buttons');
updateSummary();

function setView(back) {
  camera.position.set(back ? 0.01 : 0, 2.15, back ? -7.8 : 7.8);
  controls.target.set(0, 1.85, 0); controls.update();
  document.querySelector('#frontView').classList.toggle('active', !back);
  document.querySelector('#backView').classList.toggle('active', back);
}
document.querySelector('#frontView').addEventListener('click', () => setView(false));
document.querySelector('#backView').addEventListener('click', () => setView(true));
const rotateButton = document.querySelector('#rotateView');
rotateButton.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  controls.autoRotateSpeed = 1.15;
  rotateButton.classList.toggle('active', controls.autoRotate);
  rotateButton.setAttribute('aria-pressed', String(controls.autoRotate));
  rotateButton.textContent = controls.autoRotate ? 'إيقاف الدوران' : 'دوران 360°';
});
document.querySelector('#resetView').addEventListener('click', () => {
  controls.autoRotate = false;
  rotateButton.classList.remove('active');
  rotateButton.setAttribute('aria-pressed', 'false');
  rotateButton.textContent = 'دوران 360°';
  setView(false); camera.position.set(0, 2.15, 7.8); controls.update();
});
document.querySelector('#resetDesign').addEventListener('click', () => {
  Object.assign(state, { color: '#e9e5dc', fabric: 'أبيض كلاسيكي', collar: 'stand', cuff: 'plain', pocket: true, pocketStyle: 'classic', buttons: true, placketStyle: 'visible' });
  document.querySelectorAll('.swatch').forEach((b, i) => b.classList.toggle('selected', i === 0));
  document.querySelectorAll('#collarOptions .option').forEach((b, i) => b.classList.toggle('selected', i === 0));
  document.querySelectorAll('#cuffOptions .option').forEach((b, i) => b.classList.toggle('selected', i === 0));
  document.querySelectorAll('#pocketStyleOptions .option').forEach((b, i) => b.classList.toggle('selected', i === 0));
  document.querySelectorAll('#placketOptions .option').forEach((b, i) => b.classList.toggle('selected', i === 0));
  for (const [id, key] of [['#pocketToggle','pocket'],['#buttonsToggle','buttons']]) {
    const el = document.querySelector(id); el.classList.toggle('on', state[key]); el.setAttribute('aria-pressed', String(state[key]));
  }
  rebuildGarment(); updateSummary(); setView(false);
  document.querySelector('#notice').textContent = 'تمت إعادة خيارات التصميم إلى الإعدادات الأولية.';
});
document.querySelector('#copyDesign').addEventListener('click', async () => {
  const text = [
    'RIFAL — مواصفات تصميم الثوب',
    'القماش: ' + state.fabric,
    'الياقة: ' + collarLabels[state.collar],
    'الأكمام: ' + cuffLabels[state.cuff],
    'جيب الصدر: ' + (!state.pocket || state.pocketStyle === 'none' ? 'بدون جيب' : (state.pocketStyle === 'flap' ? 'جيب بغطاء' : 'جيب كلاسيكي')),
    'فتحة الصدر: ' + ({ visible: 'أزرار ظاهرة', hidden: 'أزرار مخفية', plain: 'بدون صف أزرار' }[state.placketStyle]),
    'ملاحظة: معاينة أولية وليست اعتماداً للخياطة.'
  ].join('\n');
  try {
    await navigator.clipboard.writeText(text);
    document.querySelector('#notice').textContent = 'نُسخت مواصفات تصميمك. تقدر تلصقها في أي مكان.';
  } catch {
    document.querySelector('#notice').textContent = text;
  }
});
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
status.textContent = '3D ACTIVE';
window.addEventListener('beforeunload', () => renderer.dispose());
