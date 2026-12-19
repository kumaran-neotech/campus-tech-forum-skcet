import * as THREE from "https://esm.sh/three@0.170.0";

const container = document.getElementById("hero-canvas");

if (container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  );
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Main Group for Smooth Parallax
  const heroGroup = new THREE.Group();
  scene.add(heroGroup);

  // 1. Metallic Inner Core
  const innerGeo = new THREE.OctahedronGeometry(0.95, 1);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x051829,
    emissive: 0x009999,
    emissiveIntensity: 0.7,
    metalness: 0.9,
    roughness: 0.15,
    flatShading: true,
  });
  const innerCore = new THREE.Mesh(innerGeo, innerMat);
  heroGroup.add(innerCore);

  // 2. Outer Wireframe Geodesic Shell
  const shellGeo = new THREE.IcosahedronGeometry(1.55, 2);
  const shellMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });
  const outerShell = new THREE.Mesh(shellGeo, shellMat);
  heroGroup.add(outerShell);

  // 3. Dual Counter-Rotating Orbital Rings
  const ringMat1 = new THREE.MeshStandardMaterial({
    color: 0x00e5ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 0.6,
    metalness: 0.8,
    roughness: 0.2,
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.018, 16, 120), ringMat1);
  ring1.rotation.x = Math.PI / 3;
  heroGroup.add(ring1);

  const ringMat2 = new THREE.MeshStandardMaterial({
    color: 0x009999,
    emissive: 0x00bfa5,
    emissiveIntensity: 0.5,
    metalness: 0.8,
    roughness: 0.2,
  });
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.014, 16, 120), ringMat2);
  ring2.rotation.y = Math.PI / 4;
  ring2.rotation.x = -Math.PI / 3.5;
  heroGroup.add(ring2);

  // 4. Depth Particle Field
  const particleCount = 500;
  const posArray = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 11;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
  const particleMat = new THREE.PointsMaterial({
    size: 0.028,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.7,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Lighting Setup
  scene.add(new THREE
