const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 50, 100);

// Add lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(10, 50, 50);
directionalLight.castShadow = true;
scene.add(directionalLight);

// State
const state = {
  galaxy: [],
  selectedBody: null,
  isPaused: false,
};

// Generate random celestial bodies
function generateGalaxy(count = 300) {
  const galaxy = [];
  const geometry = new THREE.SphereGeometry(1, 16, 16);

  for (let i = 0; i < count; i++) {
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(Math.random(), Math.random(), Math.random()),
      metalness: Math.random() * 0.5 + 0.4,
      roughness: 0.5,
    });

    const star = new THREE.Mesh(geometry, material);
    star.position.set(
      (Math.random() - 0.5) * 200,
      (Math.random() - 0.5) * 200,
      (Math.random() - 0.5) * 200
    );

    star.scale.setScalar(Math.random() * 3 + 0.5);
    galaxy.push(star);
  }

  return galaxy;
}

function resetGalaxy() {
  state.galaxy = generateGalaxy(300);
  while (scene.children.length > 2) { // Keep lights intact
    scene.remove(scene.children[2]);
  }
  state.galaxy.forEach(star => scene.add(star));
  camera.position.set(0, 50, 100);
  renderer.render(scene, camera);
  const resetLabel = document.getElementById('reset-label');
  if (!resetLabel) {
    const label = document.createElement('div');
    label.id = 'reset-label';
    label.innerText = 'Galaxy has been reset.';
    label.style.cssText = 'position: absolute; top: 20px; left: 20px; color: yellow;';
    document.body.appendChild(label);
    setTimeout(() => label.remove(), 3000);
  }
}

function updateZoom(value) {
  camera.position.z = parseFloat(value);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

// Simulate movement by rotating celestial bodies
function simulateCelestialMovements() {
  if (!state.isPaused) {
    state.galaxy.forEach(star => {
      star.rotation.x += 0.01;
      star.rotation.y += 0.01;
    });
  }
}

function animate() {
  requestAnimationFrame(animate);

  // Simulate movements
  simulateCelestialMovements();

  // Render scene
  renderer.render(scene, camera);
}

function initScene() {
  state.galaxy = generateGalaxy(300);

  // Clear existing stars from the scene
  state.galaxy.forEach(star => scene.add(star));

  // Mouse controls
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.1;
  controls.minDistance = 20;
  controls.maxDistance = 300;

  animate();
}

// Manage window resizing
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Event listener for selecting celestial body
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const mouse = new THREE.Vector2(
    ((event.clientX - rect.left) / canvas.clientWidth) * 2 - 1,
    -((event.clientY - rect.top) / canvas.clientHeight) * 2 + 1
  );

  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(state.galaxy);

  if (intersects.length > 0) {
    state.selectedBody = intersects[0].object;
    displayInfo(state.selectedBody);
  }
});

function displayInfo(selectedBody) {
  const infoText = document.getElementById('info-text');
  const color = selectedBody.material.color;
  const position = selectedBody.position;

  infoText.innerHTML = `
    <strong>Color:</strong> RGB(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)})<br>
    <strong>Position:</strong> X: ${position.x.toFixed(2)}, Y: ${position.y.toFixed(2)}, Z: ${position.z.toFixed(2)}<br>
    <strong>Size:</strong> ${selectedBody.scale.x.toFixed(2)}
  `;

  const infoPanel = document.getElementById('info-panel');
  infoPanel.classList.remove('hidden');
}