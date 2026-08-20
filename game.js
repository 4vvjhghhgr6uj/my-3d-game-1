import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fd3ff);
scene.fog = new THREE.Fog(0x8fd3ff, 35, 105);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 150);
camera.position.set(0, 5, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff4ff, 0x557744, 1.5));

const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.position.set(25, 35, 15);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

// Ground
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({ color: 0x5ea65b, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Simple paths
const pathMat = new THREE.MeshStandardMaterial({ color: 0xbca77c });
function path(x, z, w, d) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, .035, d), pathMat);
  m.position.set(x, .02, z);
  m.receiveShadow = true;
  scene.add(m);
}
path(0, 0, 7, 100);
path(0, 0, 100, 7);

// Buildings
function building(x, z, color, w=7, d=7, h=4) {
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color })
  );
  body.position.set(x, h/2, z);
  body.castShadow = body.receiveShadow = true;
  scene.add(body);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w,d)*.72, 2.4, 4),
    new THREE.MeshStandardMaterial({ color: 0x8c4a35 })
  );
  roof.position.set(x, h + 1.2, z);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  scene.add(roof);
}
building(-14, -14, 0xe7c56a);
building(16, -13, 0x9fc8df);
building(-16, 16, 0xd99b83);
building(17, 17, 0xb7d28d);

// Trees
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7b4b2a });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7f43 });

function tree(x, z, scale=1) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.22, .32, 1.8, 7), trunkMat);
  trunk.position.set(x, .9*scale, z);
  trunk.scale.setScalar(scale);
  trunk.castShadow = true;
  scene.add(trunk);

  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), leafMat);
  crown.position.set(x, 2.25*scale, z);
  crown.scale.setScalar(scale);
  crown.castShadow = true;
  scene.add(crown);
}

const trees = [
  [-28,-22,1.2],[-24,-18,.9],[-31,-12,1.1],[-25,25,1.1],
  [-20,30,.8],[25,-27,1.1],[30,-20,.9],[26,26,1.2],
  [31,30,.9],[22,24,.8],[-34,8,.9],[34,5,1.1]
];
trees.forEach(t => tree(...t));

// Small pond
const pond = new THREE.Mesh(
  new THREE.CircleGeometry(7, 32),
  new THREE.MeshStandardMaterial({ color: 0x3b9ed0, roughness: .2, metalness: .05 })
);
pond.rotation.x = -Math.PI/2;
pond.position.set(27, .04, 7);
scene.add(pond);

// Player
const player = new THREE.Group();
const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(.55, 1.15, 4, 8),
  new THREE.MeshStandardMaterial({ color: 0x3d5afe })
);
body.position.y = 1.15;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(.48, 12, 8),
  new THREE.MeshStandardMaterial({ color: 0xffd0a0 })
);
head.position.y = 2.15;
head.castShadow = true;
player.add(head);

scene.add(player);
player.position.set(0,0,0);

// Input
const keys = {};
addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

let touchX = 0, touchY = 0;
const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

joystick.addEventListener("pointerdown", e => {
  joystick.setPointerCapture(e.pointerId);
  updateJoy(e);
});
joystick.addEventListener("pointermove", e => {
  if (joystick.hasPointerCapture(e.pointerId)) updateJoy(e);
});
joystick.addEventListener("pointerup", resetJoy);
joystick.addEventListener("pointercancel", resetJoy);

function updateJoy(e) {
  const r = joystick.getBoundingClientRect();
  let x = e.clientX - (r.left + r.width/2);
  let y = e.clientY - (r.top + r.height/2);
  const max = 43;
  const len = Math.hypot(x,y) || 1;
  if (len > max) { x = x/len*max; y = y/len*max; }
  touchX = x/max;
  touchY = y/max;
  stick.style.transform = `translate(${x}px, ${y}px)`;
}
function resetJoy() {
  touchX = touchY = 0;
  stick.style.transform = "";
}

// Four mobile buttons
const buttons = { up:"w", down:"s", left:"a", right:"d" };
for (const [id,key] of Object.entries(buttons)) {
  const el = document.getElementById(id);
  el.addEventListener("pointerdown", e => { e.preventDefault(); keys[key]=true; });
  el.addEventListener("pointerup", e => { e.preventDefault(); keys[key]=false; });
  el.addEventListener("pointercancel", () => keys[key]=false);
  el.addEventListener("pointerleave", () => keys[key]=false);
}

// Mouse camera
let yaw = 0;
let dragging = false;
let lastX = 0;
renderer.domElement.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse") {
    dragging = true; lastX = e.clientX;
  }
});
addEventListener("pointerup", () => dragging = false);
addEventListener("pointermove", e => {
  if (!dragging) return;
  yaw -= (e.clientX - lastX) * 0.006;
  lastX = e.clientX;
});

const clock = new THREE.Clock();
const move = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), .05);

  let x = 0, z = 0;
  if (keys["w"] || keys["arrowup"]) z -= 1;
  if (keys["s"] || keys["arrowdown"]) z += 1;
  if (keys["a"] || keys["arrowleft"]) x -= 1;
  if (keys["d"] || keys["arrowright"]) x += 1;
  x += touchX;
  z += touchY;

  move.set(x, 0, z);
  if (move.lengthSq() > 1) move.normalize();

  const speed = 7;
  move.applyAxisAngle(new THREE.Vector3(0,1,0), yaw);
  player.position.addScaledVector(move, speed * dt);

  // Keep player inside the light world.
  player.position.x = THREE.MathUtils.clamp(player.position.x, -46, 46);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -46, 46);

  if (move.lengthSq() > 0.001) {
    player.rotation.y = Math.atan2(move.x, move.z);
    body.rotation.z = Math.sin(performance.now() * .012) * .035;
  }

  // Third-person camera
  const target = player.position.clone();
  const offset = new THREE.Vector3(0, 4.5, 7.5);
  offset.applyAxisAngle(new THREE.Vector3(0,1,0), yaw);
  camera.position.lerp(target.clone().add(offset), 1 - Math.pow(.001, dt));
  camera.lookAt(target.x, target.y + 1.0, target.z);

  renderer.render(scene, camera);
}

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

document.getElementById("loading").style.display = "none";
animate();
