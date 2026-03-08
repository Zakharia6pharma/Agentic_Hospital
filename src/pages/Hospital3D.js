// Hospital 3D Visualization Page
import { api } from '../utils/api.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, camera, renderer, controls, animationId;
let agentMeshes = [];
let serviceGroups = {};

const SERVICE_COLORS = {
    pharmacie: 0x22d3ee,
    urgences: 0xef4444,
    chirurgie: 0xa855f7,
    pediatrie: 0xf59e0b,
    oncologie: 0x10b981,
    cardiologie: 0xf43f5e,
    neurologie: 0x6366f1
};

const STATUS_COLORS = {
    active: 0x22c55e,
    idle: 0x3b82f6,
    sleeping: 0x64748b,
    error: 0xef4444
};

export async function renderHospital3D(container, state) {
    // Cleanup previous
    if (animationId) cancelAnimationFrame(animationId);
    agentMeshes = [];
    serviceGroups = {};

    container.innerHTML = `
    <div class="animate-in">
      <div class="page-header">
        <div>
          <h1>🏗️ Hôpital 3D — Digital Twin</h1>
          <p class="page-subtitle">Visualisation en temps réel des services et agents</p>
        </div>
      </div>

      <div class="hospital-3d-container">
        <div class="three-viewport" id="three-viewport">
          <div class="three-overlay">
            <div class="three-overlay-stats" id="three-stats"></div>
          </div>
          <div class="three-legend">
            <div class="legend-item"><div class="legend-dot" style="background:#22c55e;"></div>Actif</div>
            <div class="legend-item"><div class="legend-dot" style="background:#3b82f6;"></div>Inactif</div>
            <div class="legend-item"><div class="legend-dot" style="background:#64748b;"></div>Dormant</div>
            <div class="legend-item"><div class="legend-dot" style="background:#ef4444;"></div>Erreur</div>
          </div>
        </div>

        <div class="three-sidebar" id="three-sidebar"></div>
      </div>
    </div>
  `;

    const viewport = document.getElementById('three-viewport');

    try {
        const [{ services }, { agents }] = await Promise.all([
            api.getServices(),
            api.getAgents()
        ]);

        // Stats overlay
        const totalActive = agents.filter(a => a.status === 'active').length;
        document.getElementById('three-stats').innerHTML = `
      <div class="stat-row"><span style="color:var(--text-secondary)">Agents Total</span><span style="font-weight:700">${agents.length}</span></div>
      <div class="stat-row"><span style="color:var(--text-secondary)">Actifs</span><span style="font-weight:700;color:#22c55e">${totalActive}</span></div>
      <div class="stat-row"><span style="color:var(--text-secondary)">Services</span><span style="font-weight:700">${services.length}</span></div>
    `;

        // Sidebar panels
        document.getElementById('three-sidebar').innerHTML = services.map(s => `
      <div class="three-service-panel" data-service="${s.id}">
        <div class="service-header">
          <span>${s.icon}</span>
          <span style="font-weight:600;font-size:var(--font-sm);">${s.name}</span>
          <span style="font-size:var(--font-xs);color:var(--text-tertiary);margin-left:auto;">Étage ${s.floor}</span>
        </div>
        <div class="agent-counts">
          <span class="agent-count-item"><span style="color:#22c55e">●</span> ${s.activeAgents}</span>
          <span class="agent-count-item"><span style="color:#3b82f6">●</span> ${s.idleAgents}</span>
          <span class="agent-count-item"><span style="color:#64748b">●</span> ${s.sleepingAgents}</span>
          <span class="agent-count-item"><span style="color:#ef4444">●</span> ${s.errorAgents}</span>
        </div>
        <div style="margin-top:6px;">
          <div class="progress-bar" style="height:4px;">
            <div class="progress-fill" style="width:${s.avgEfficiency}%;"></div>
          </div>
          <span style="font-size:10px;color:var(--text-tertiary);">${s.avgEfficiency}% efficacité | ${s.employeeCount} employés</span>
        </div>
      </div>
    `).join('');

        // Initialize Three.js
        initScene(viewport, services, agents);

    } catch (err) {
        console.error('Hospital3D error:', err);
        viewport.innerHTML += '<p style="color:var(--status-error);padding:16px;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);">Erreur de chargement 3D</p>';
    }
}

function initScene(viewport, services, agents) {
    const width = viewport.offsetWidth;
    const height = viewport.offsetHeight;

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060a14);
    scene.fog = new THREE.FogExp2(0x060a14, 0.015);

    // Camera
    camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(30, 25, 35);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    viewport.appendChild(renderer.domElement);

    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 8, 0);
    controls.maxPolarAngle = Math.PI / 2.1;

    // Lights
    const ambientLight = new THREE.AmbientLight(0x334466, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(20, 40, 20);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const pointLight1 = new THREE.PointLight(0x3b82f6, 0.5, 50);
    pointLight1.position.set(-10, 15, 10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x06b6d4, 0.5, 50);
    pointLight2.position.set(10, 15, -10);
    scene.add(pointLight2);

    // Ground
    const groundGeo = new THREE.PlaneGeometry(100, 100);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x0a1020, roughness: 0.9, metalness: 0.1 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid
    const gridHelper = new THREE.GridHelper(80, 40, 0x1a2744, 0x111830);
    scene.add(gridHelper);

    // Build hospital floors
    buildHospital(services, agents);

    // Particles
    addParticles();

    // Resize
    const resizeObserver = new ResizeObserver(() => {
        const w = viewport.offsetWidth;
        const h = viewport.offsetHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    });
    resizeObserver.observe(viewport);

    // Animate
    const clock = new THREE.Clock();
    function animate() {
        animationId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        controls.update();

        // Animate agent orbs
        agentMeshes.forEach((mesh, i) => {
            mesh.position.y = mesh.userData.baseY + Math.sin(elapsed * 2 + i * 0.5) * 0.15;
            if (mesh.userData.status === 'active') {
                mesh.material.emissiveIntensity = 0.5 + Math.sin(elapsed * 3 + i) * 0.3;
            }
        });

        renderer.render(scene, camera);
    }

    animate();
}

function buildHospital(services, agents) {
    const floorHeight = 4;
    const buildingWidth = 20;
    const buildingDepth = 12;

    // Organize services by floor
    const floors = {};
    services.forEach(s => {
        if (!floors[s.floor]) floors[s.floor] = [];
        floors[s.floor].push(s);
    });

    const maxFloor = Math.max(...Object.keys(floors).map(Number));

    for (let f = 0; f <= maxFloor; f++) {
        const floorServices = floors[f] || [];
        const y = f * floorHeight;

        // Floor slab
        const slabGeo = new THREE.BoxGeometry(buildingWidth, 0.3, buildingDepth);
        const slabMat = new THREE.MeshStandardMaterial({
            color: 0x1a2744,
            roughness: 0.6,
            metalness: 0.4,
            transparent: true,
            opacity: 0.9
        });
        const slab = new THREE.Mesh(slabGeo, slabMat);
        slab.position.set(0, y, 0);
        slab.castShadow = true;
        slab.receiveShadow = true;
        scene.add(slab);

        // Service zones on each floor
        const zoneWidth = (buildingWidth - 2) / Math.max(floorServices.length, 1);

        floorServices.forEach((service, idx) => {
            const x = -buildingWidth / 2 + 1 + idx * zoneWidth + zoneWidth / 2;
            const color = SERVICE_COLORS[service.id] || 0x3b82f6;

            // Service zone (glass block)
            const zoneGeo = new THREE.BoxGeometry(zoneWidth - 0.5, floorHeight - 0.5, buildingDepth - 1);
            const zoneMat = new THREE.MeshStandardMaterial({
                color: color,
                roughness: 0.2,
                metalness: 0.6,
                transparent: true,
                opacity: 0.12
            });
            const zone = new THREE.Mesh(zoneGeo, zoneMat);
            zone.position.set(x, y + floorHeight / 2, 0);
            scene.add(zone);

            // Edge glow
            const edgeGeo = new THREE.EdgesGeometry(zoneGeo);
            const edgeMat = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.3 });
            const edges = new THREE.LineSegments(edgeGeo, edgeMat);
            edges.position.copy(zone.position);
            scene.add(edges);

            serviceGroups[service.id] = { position: zone.position.clone(), color };

            // Place agent orbs inside this zone
            const serviceAgents = agents.filter(a => a.service === service.id);
            serviceAgents.forEach((agent, ai) => {
                const orb = createAgentOrb(agent);
                const agentAngle = (ai / serviceAgents.length) * Math.PI * 2;
                const agentRadius = Math.min(zoneWidth / 3, buildingDepth / 3) * 0.7;
                orb.position.set(
                    x + Math.cos(agentAngle) * agentRadius,
                    y + 1 + Math.random() * (floorHeight - 2),
                    Math.sin(agentAngle) * agentRadius
                );
                orb.userData.baseY = orb.position.y;
                scene.add(orb);
                agentMeshes.push(orb);
            });
        });
    }

    // Roof
    const roofGeo = new THREE.BoxGeometry(buildingWidth + 1, 0.2, buildingDepth + 1);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.3, metalness: 0.7 });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, (maxFloor + 1) * floorHeight, 0);
    scene.add(roof);

    // Pillars
    for (let px = -1; px <= 1; px += 2) {
        for (let pz = -1; pz <= 1; pz += 2) {
            const pillarGeo = new THREE.CylinderGeometry(0.15, 0.15, (maxFloor + 1) * floorHeight);
            const pillarMat = new THREE.MeshStandardMaterial({ color: 0x2a4060, roughness: 0.4, metalness: 0.6 });
            const pillar = new THREE.Mesh(pillarGeo, pillarMat);
            pillar.position.set(px * (buildingWidth / 2 - 0.3), ((maxFloor + 1) * floorHeight) / 2, pz * (buildingDepth / 2 - 0.3));
            scene.add(pillar);
        }
    }
}

function createAgentOrb(agent) {
    const color = STATUS_COLORS[agent.status] || 0x3b82f6;

    const geo = new THREE.SphereGeometry(0.2, 16, 16);
    const mat = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: agent.status === 'active' ? 0.6 : 0.2,
        roughness: 0.2,
        metalness: 0.5,
        transparent: true,
        opacity: agent.status === 'sleeping' ? 0.4 : 0.9
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData = { agentId: agent.id, status: agent.status, name: agent.name };

    // Glow
    const glowGeo = new THREE.SphereGeometry(0.35, 16, 16);
    const glowMat = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.1
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    mesh.add(glow);

    return mesh;
}

function addParticles() {
    const count = 200;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 60;
        positions[i * 3 + 1] = Math.random() * 30;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
        color: 0x3b82f6,
        size: 0.1,
        transparent: true,
        opacity: 0.3,
        sizeAttenuation: true
    });

    scene.add(new THREE.Points(geo, mat));
}
