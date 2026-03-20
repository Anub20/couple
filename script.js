const canvas = document.getElementById('c');
const H = 520;
const W = canvas.clientWidth || 720;
canvas.width = W;
canvas.height = H;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(W, H);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
camera.position.set(5, 3.5, 6);
camera.lookAt(0, 0.2, 0);

// --- Lighting ---
scene.add(new THREE.AmbientLight(0xffffff, 0.55));

const key = new THREE.DirectionalLight(0xffffff, 1.1);
key.position.set(5, 8, 5);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
scene.add(key);

const fill = new THREE.DirectionalLight(0xaaccff, 0.4);
fill.position.set(-4, 2, -3);
scene.add(fill);

// --- Materials ---
const MAT = {
  silver: new THREE.MeshStandardMaterial({ color: 0xc8cdd8, metalness: 0.85, roughness: 0.2 }),
  dark:   new THREE.MeshStandardMaterial({ color: 0x555e6e, metalness: 0.8,  roughness: 0.3 }),
  gold:   new THREE.MeshStandardMaterial({ color: 0xc8922a, metalness: 0.85, roughness: 0.25 }),
  face:   new THREE.MeshStandardMaterial({ color: 0x9aa4b4, metalness: 0.7,  roughness: 0.35 }),
};

// --- Rotation hierarchy ---
const pivotGroup  = new THREE.Group(); scene.add(pivotGroup);
const gimbalGroup = new THREE.Group(); pivotGroup.add(gimbalGroup);
const wheelGroup  = new THREE.Group(); gimbalGroup.add(wheelGroup);

// --- Outer gimbal ring ---
const outerRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.05, 0.055, 18, 72),
  MAT.silver
);
outerRing.rotation.x = Math.PI / 2;
outerRing.castShadow = true;
pivotGroup.add(outerRing);

// --- Inner gimbal ring ---
const innerRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.85, 0.045, 16, 64),
  MAT.dark
);
innerRing.castShadow = true;
gimbalGroup.add(innerRing);

// --- Outer ring pivots (4 directions) ---
[[1,0,0], [-1,0,0], [0,1,0], [0,-1,0]].forEach(([x, y, z]) => {
  const peg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.18, 10),
    MAT.gold
  );
  peg.position.set(x * 1.05, y * 1.05, z * 1.05);
  if (x !== 0) peg.rotation.z = Math.PI / 2;
  pivotGroup.add(peg);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 14), MAT.gold);
  ball.position.set(x * 1.05, y * 1.05, z * 1.05);
  pivotGroup.add(ball);
});

// --- Inner ring pivots (axle side) ---
[-1, 1].forEach(x => {
  const peg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.15, 10),
    MAT.gold
  );
  peg.position.set(x * 0.85, 0, 0);
  peg.rotation.z = Math.PI / 2;
  gimbalGroup.add(peg);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), MAT.gold);
  ball.position.set(x * 0.85, 0, 0);
  gimbalGroup.add(ball);
});

// --- Flywheel disk ---
const disk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.62, 0.62, 0.14, 64),
  MAT.face
);
disk.rotation.z = Math.PI / 2;
disk.castShadow = true;
wheelGroup.add(disk);

// --- Wheel rim edge ---
const edge = new THREE.Mesh(
  new THREE.TorusGeometry(0.62, 0.07, 14, 72),
  MAT.silver
);
edge.castShadow = true;
wheelGroup.add(edge);

// --- Wheel spokes (8x) ---
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2;
  const spoke = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.58, 8),
    MAT.dark
  );
  spoke.position.set(Math.cos(a) * 0.29, 0, Math.sin(a) * 0.29);
  spoke.rotation.z = Math.PI / 2;
  spoke.rotation.y = -a;
  wheelGroup.add(spoke);
}

// --- Hub ---
const hub = new THREE.Mesh(
  new THREE.CylinderGeometry(0.1, 0.1, 0.2, 28),
  MAT.gold
);
hub.rotation.z = Math.PI / 2;
wheelGroup.add(hub);

[-0.11, 0.11].forEach(x => {
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 16), MAT.gold);
  cap.position.x = x;
  wheelGroup.add(cap);
});

// --- Axle ---
const axle = new THREE.Mesh(
  new THREE.CylinderGeometry(0.026, 0.026, 1.8, 14),
  MAT.silver
);
axle.rotation.z = Math.PI / 2;
wheelGroup.add(axle);

// --- Stand post ---
const post = new THREE.Mesh(
  new THREE.CylinderGeometry(0.035, 0.035, 1.45, 14),
  MAT.dark
);
post.position.y = -0.83;
post.castShadow = true;
scene.add(post);

// --- Base ---
const base = new THREE.Mesh(
  new THREE.CylinderGeometry(0.16, 0.22, 0.1, 32),
  MAT.dark
);
base.position.y = -1.58;
base.castShadow = true;
scene.add(base);

// --- Top joint ---
const joint = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), MAT.gold);
joint.position.y = -0.06;
scene.add(joint);

// --- Floor ---
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 12),
  new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.9, metalness: 0.05 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.64;
floor.receiveShadow = true;
scene.add(floor);

// --- Vector arrow helper ---
function makeArrow(color, length) {
  const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.6 });
  const group = new THREE.Group();

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, length, 10),
    mat
  );
  shaft.position.y = length / 2;
  group.add(shaft);

  const head = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.14, 12),
    mat
  );
  head.position.y = length + 0.07;
  group.add(head);

  return group;
}

// --- ω arrow — blue, along spin axis ---
const omegaArrow = makeArrow(0x3a7acc, 1.3);
omegaArrow.rotation.z = -Math.PI / 2;
omegaArrow.position.x = 0.7;
wheelGroup.add(omegaArrow);

// --- Ω arrow — red, vertical precession ---
const OmegaArrow = makeArrow(0xcc3a3a, 1.0);
OmegaArrow.position.y = 1.15;
scene.add(OmegaArrow);

// --- C couple arrow — orange, perpendicular ---
const coupleArrow = makeArrow(0xe8960a, 1.0);
coupleArrow.rotation.x = Math.PI / 2;
scene.add(coupleArrow);

// --- Animation state ---
let spinAngle  = 0;
let precAngle  = 0;
let spinSpeed  = 5;      // rad/s visual
let precSpeed  = 0.55;   // rad/s visual
let isRunning  = false;
let animId     = null;

function animate() {
  animId = requestAnimationFrame(animate);

  spinAngle += spinSpeed * 0.016;
  precAngle += precSpeed * 0.016;

  pivotGroup.rotation.y  = precAngle;
  gimbalGroup.rotation.z = Math.sin(precAngle * 0.5) * 0.06;
  wheelGroup.rotation.x  = spinAngle;

  coupleArrow.rotation.y = precAngle + Math.PI / 2;

  renderer.render(scene, camera);
}

// Render one static frame so scene is visible on load (stopped by default)
renderer.render(scene, camera);

// --- Responsive resize ---
window.addEventListener('resize', () => {
  const w = canvas.clientWidth;
  camera.aspect = w / H;
  camera.updateProjectionMatrix();
  renderer.setSize(w, H);
});

// ─────────────────────────────────────────
//  Control panel logic
// ─────────────────────────────────────────

const inpI    = document.getElementById('inp-I');
const inpRpm  = document.getElementById('inp-rpm');
const inpPrec = document.getElementById('inp-prec');
const resultBox = document.getElementById('result-box');

// Calculate button — compute C = I * ω * Ω and show result
document.getElementById('btn-calc').addEventListener('click', () => {
  const I    = parseFloat(inpI.value);
  const rpm  = parseFloat(inpRpm.value);
  const prec = parseFloat(inpPrec.value);

  if (isNaN(I) || isNaN(rpm) || isNaN(prec)) {
    resultBox.textContent = 'Fill all fields';
    return;
  }

  const omega = rpm * (2 * Math.PI / 60);   // rpm → rad/s
  const C     = I * omega * prec;
  resultBox.textContent = 'C = ' + C.toFixed(2) + ' N·m';
});

// Apply button — update animation speeds from inputs
document.getElementById('btn-apply').addEventListener('click', () => {
  const I    = parseFloat(inpI.value);
  const rpm  = parseFloat(inpRpm.value);
  const prec = parseFloat(inpPrec.value);

  if (isNaN(rpm) || isNaN(prec) || isNaN(I)) {
    resultBox.textContent = 'Fill all fields first';
    return;
  }

  const omega = rpm * (2 * Math.PI / 60);

  // Map physical values to a reasonable visual speed range
  spinSpeed = Math.min(Math.max(omega * 0.01, 0.5), 20);
  precSpeed = Math.min(Math.max(prec * 0.5,  0.1),  4);

  if (!isRunning) {
    isRunning = true;
    animate();
  }
});

// Stop button — pause animation
document.getElementById('btn-stop').addEventListener('click', () => {
  if (isRunning) {
    cancelAnimationFrame(animId);
    isRunning = false;
  }
});

// Reset button — restore defaults, clear inputs, stop animation
document.getElementById('btn-reset').addEventListener('click', () => {
  inpI.value    = '';
  inpRpm.value  = '';
  inpPrec.value = '';
  resultBox.textContent = 'Couple (C)';

  spinSpeed = 5;
  precSpeed = 0.55;
  spinAngle = 0;
  precAngle = 0;

  // Stop if running
  if (isRunning) {
    cancelAnimationFrame(animId);
    isRunning = false;
  }

  // Reset all rotations to default pose and render static frame
  pivotGroup.rotation.y  = 0;
  gimbalGroup.rotation.z = 0;
  wheelGroup.rotation.x  = 0;
  coupleArrow.rotation.y = Math.PI / 2;
  renderer.render(scene, camera);
});
