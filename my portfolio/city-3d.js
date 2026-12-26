/* ==========================================================================
   3D FUTURISTIC AI & ROBOTS CITY BACKGROUND (#fx-canvas)
   Powered by Three.js — Scroll-driven 3D camera flythrough
   ========================================================================== */
(() => {
  if (typeof THREE === "undefined") return;

  const canvas = document.getElementById("fx-canvas");
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
  } catch (err) {
    return; // Fall back to 2D canvas in app.js if WebGL is unavailable
  }

  window.__CITY_3D_ACTIVE__ = true;

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  // --- Scene, Camera & Atmospheric Fog (Ember Theme) ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08040b);
  scene.fog = new THREE.FogExp2(0x08040b, 0.008);

  const baseFov = isMobile ? 64 : 56;
  const camera = new THREE.PerspectiveCamera(
    baseFov,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.2,
    420
  );
  camera.position.set(0, 7, 30);

  // --- Lighting (Ember Orange, Warm Amber & Plum Violet Palette) ---
  const ambientLight = new THREE.AmbientLight(0x3b1824, 1.8);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xff8a5b, 0x120614, 1.35);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfde68a, 1.45);
  dirLight.position.set(35, 70, 40);
  scene.add(dirLight);

  const rimLight = new THREE.DirectionalLight(0xc084fc, 1.2);
  rimLight.position.set(-40, 45, -80);
  scene.add(rimLight);

  const nexusLight = new THREE.PointLight(0xff7849, 5.5, 165, 1.3);
  nexusLight.position.set(0, 28, -210);
  scene.add(nexusLight);

  // Architectural boulevard accent lights
  [
    { x: -10, y: 10, z: 5, color: 0xff7849 },
    { x: 10, y: 10, z: -35, color: 0xfbbf24 },
    { x: -10, y: 10, z: -85, color: 0xc084fc },
    { x: 10, y: 10, z: -135, color: 0xff8a5b },
    { x: -10, y: 10, z: -175, color: 0xf59e0b }
  ].forEach(l => {
    const pt = new THREE.PointLight(l.color, 3.0, 55, 1.5);
    pt.position.set(l.x, l.y, l.z);
    scene.add(pt);
  });

  // --- Procedural Emissive Window Texture ---
  function createBuildingTexture(accentHex, secondaryHex, tertiaryHex) {
    const texCanvas = document.createElement("canvas");
    texCanvas.width = 256;
    texCanvas.height = 512;
    const ctx = texCanvas.getContext("2d");

    ctx.fillStyle = "#060b18";
    ctx.fillRect(0, 0, 256, 512);

    const cols = 12;
    const rows = 36;
    const cellW = 256 / cols;
    const cellH = 512 / rows;

    for (let r = 0; r < rows; r++) {
      const rowLitChance = 0.34 + Math.random() * 0.42;
      for (let c = 0; c < cols; c++) {
        if (Math.random() < rowLitChance) {
          const rnd = Math.random();
          if (rnd < 0.52) ctx.fillStyle = accentHex;
          else if (rnd < 0.82) ctx.fillStyle = secondaryHex;
          else if (rnd < 0.94) ctx.fillStyle = tertiaryHex;
          else ctx.fillStyle = "#f8fafc";
          ctx.globalAlpha = 0.42 + Math.random() * 0.55;
          ctx.fillRect(c * cellW + 3, r * cellH + 3, cellW - 6, cellH - 6);
        } else {
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = "#0b1326";
          ctx.fillRect(c * cellW + 3, r * cellH + 3, cellW - 6, cellH - 6);
        }
      }
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(texCanvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const windowTexA = createBuildingTexture("#ff8a5b", "#f97316", "#fed7aa"); // Ember Orange & Warm Flame
  const windowTexB = createBuildingTexture("#fbbf24", "#ff7849", "#fde68a"); // Amber Gold & Ember
  const windowTexC = createBuildingTexture("#c084fc", "#ff8a5b", "#fbbf24"); // Plum Violet & Ember Gold

  // --- Shared Materials (Ember Tech Palette) ---
  const buildingMaterials = [
    new THREE.MeshStandardMaterial({
      color: 0x1a0b12,
      map: windowTexA,
      emissive: 0xea580c,
      emissiveMap: windowTexA,
      emissiveIntensity: 1.05,
      roughness: 0.28,
      metalness: 0.78
    }),
    new THREE.MeshStandardMaterial({
      color: 0x1c100b,
      map: windowTexB,
      emissive: 0xd97706,
      emissiveMap: windowTexB,
      emissiveIntensity: 1.0,
      roughness: 0.3,
      metalness: 0.76
    }),
    new THREE.MeshStandardMaterial({
      color: 0x180b1f,
      map: windowTexC,
      emissive: 0x9333ea,
      emissiveMap: windowTexC,
      emissiveIntensity: 0.98,
      roughness: 0.3,
      metalness: 0.76
    })
  ];

  const matDarkMetal = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.26,
    metalness: 0.88
  });

  const matRobotJoint = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.38,
    metalness: 0.8
  });

  const matGlowCyan = new THREE.MeshBasicMaterial({ color: 0xff8a5b });   // Ember Orange
  const matGlowTeal = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });   // Ember Amber Gold
  const matGlowMagenta = new THREE.MeshBasicMaterial({ color: 0xc084fc }); // Ember Plum Violet
  const matGlowViolet = new THREE.MeshBasicMaterial({ color: 0xf43f5e });  // Crimson Ember
  const matGlowGold = new THREE.MeshBasicMaterial({ color: 0xf59e0b });    // Warm Amber Gold
  const matHeadlight = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const matTaillight = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const neonGlowPalette = [matGlowCyan, matGlowTeal, matGlowMagenta, matGlowViolet, matGlowGold];

  const robotArmorPalette = [
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.22, metalness: 0.9 }),  // Brushed Titanium
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.24, metalness: 0.85 }), // Deep Sapphire
    new THREE.MeshStandardMaterial({ color: 0x115e59, roughness: 0.24, metalness: 0.85 }), // Stealth Teal
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.2, metalness: 0.92 }),  // Platinum Silver
    new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.25, metalness: 0.85 }), // Midnight Indigo
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22, metalness: 0.88 })  // Obsidian Carbon
  ];

  // --- Ground & Cybernetic Boulevard ---
  const groundGeo = new THREE.PlaneGeometry(360, 420);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0c050d,
    roughness: 0.22,
    metalness: 0.85
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -90);
  scene.add(ground);

  const gridHelper = new THREE.GridHelper(360, 90, 0xff8a5b, 0x2a1222);
  gridHelper.position.set(0, 0.03, -90);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.36;
  scene.add(gridHelper);

  // Glowing boulevard lane strips
  [-7.5, 0, 7.5].forEach((xPos, idx) => {
    const stripGeo = new THREE.PlaneGeometry(idx === 1 ? 0.22 : 0.35, 380);
    const stripMat = new THREE.MeshBasicMaterial({
      color: idx === 1 ? 0xfbbf24 : 0xff7849,
      transparent: true,
      opacity: idx === 1 ? 0.55 : 0.75
    });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(xPos, 0.05, -90);
    scene.add(strip);
  });

  // --- Futuristic Skyscrapers & AI Towers ---
  const cityGroup = new THREE.Group();
  scene.add(cityGroup);

  const holoRings = [];
  const cityZStart = 40;
  const cityZEnd = -245;
  const buildingStep = 14;

  function addSkyscraper(x, z, side) {
    const tower = new THREE.Group();
    const w = 5.5 + Math.random() * 6.5;
    const d = 5.5 + Math.random() * 6.5;
    const h = 16 + Math.random() * 44;

    const mainGeo = new THREE.BoxGeometry(w, h, d);
    const matChoice = buildingMaterials[Math.floor(Math.random() * buildingMaterials.length)];
    const neonChoice = neonGlowPalette[Math.floor(Math.random() * neonGlowPalette.length)];
    const mainMesh = new THREE.Mesh(mainGeo, matChoice);
    mainMesh.position.y = h / 2;
    tower.add(mainMesh);

    // Upper setback tier
    if (Math.random() > 0.35) {
      const h2 = 6 + Math.random() * 14;
      const tier2 = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.66, h2, d * 0.66),
        matDarkMetal
      );
      tier2.position.y = h + h2 / 2;
      tower.add(tier2);

      // Rooftop AI spire
      const spireH = 4 + Math.random() * 8;
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.25, spireH, 6),
        neonChoice
      );
      spire.position.y = h + h2 + spireH / 2;
      tower.add(spire);
    }

    // Vertical neon accent edges facing the boulevard
    const edgeX = side < 0 ? w / 2 + 0.06 : -w / 2 - 0.06;
    const neonStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, h * 0.92, 0.18),
      neonChoice
    );
    neonStrip.position.set(edgeX, h * 0.46, d / 2 - 0.4);
    tower.add(neonStrip);

    // Glowing horizontal neon crown band
    if (Math.random() > 0.35) {
      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.24, 0.35, d + 0.24),
        neonGlowPalette[Math.floor(Math.random() * neonGlowPalette.length)]
      );
      crown.position.y = h - 0.4;
      tower.add(crown);
    }

    // Occasional holographic ring around tall AI towers
    if (h > 34 && Math.random() > 0.4) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(w * 0.72, 0.12, 8, 32),
        neonGlowPalette[Math.floor(Math.random() * neonGlowPalette.length)]
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = h * (0.65 + Math.random() * 0.25);
      tower.add(ring);
      holoRings.push({ mesh: ring, speed: (Math.random() > 0.5 ? 1 : -1) * (0.4 + Math.random() * 0.6) });
    }

    tower.position.set(x, 0, z);
    cityGroup.add(tower);
  }

  for (let z = cityZStart; z >= cityZEnd; z -= buildingStep) {
    // Inner boulevard row (left & right)
    addSkyscraper(-14 - Math.random() * 5, z + (Math.random() - 0.5) * 3, -1);
    addSkyscraper(14 + Math.random() * 5, z + (Math.random() - 0.5) * 3, 1);

    // Outer skyline row
    if (!isMobile || Math.abs(z) % 28 < 14) {
      addSkyscraper(-30 - Math.random() * 14, z + (Math.random() - 0.5) * 5, -1);
      addSkyscraper(30 + Math.random() * 14, z + (Math.random() - 0.5) * 5, 1);
    }
  }

  // --- Elevated Sky-Bridges ---
  const bridgeZPositions = [-18, -68, -124, -176];
  bridgeZPositions.forEach((bz, idx) => {
    const bridgeGroup = new THREE.Group();
    const bridgeY = 14 + (idx % 2) * 5;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(32, 1.1, 3.2), matDarkMetal);
    bridgeGroup.add(deck);

    const railL = new THREE.Mesh(new THREE.BoxGeometry(32, 0.14, 0.14), matGlowCyan);
    railL.position.set(0, 0.65, 1.55);
    bridgeGroup.add(railL);

    const railR = new THREE.Mesh(new THREE.BoxGeometry(32, 0.14, 0.14), matGlowTeal);
    railR.position.set(0, 0.65, -1.55);
    bridgeGroup.add(railR);

    bridgeGroup.position.set(0, bridgeY, bz);
    scene.add(bridgeGroup);
  });

  // --- Central AI Nexus Spire (Focal Landmark at end of boulevard) ---
  const nexusGroup = new THREE.Group();
  nexusGroup.position.set(0, 0, -218);
  scene.add(nexusGroup);

  const nexusBase = new THREE.Mesh(new THREE.CylinderGeometry(8, 12, 18, 8), matDarkMetal);
  nexusBase.position.y = 9;
  nexusGroup.add(nexusBase);

  const nexusBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.8, 110, 16),
    new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.42 })
  );
  nexusBeam.position.y = 65;
  nexusGroup.add(nexusBeam);

  const nexusCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(7.2, 1),
    new THREE.MeshBasicMaterial({ color: 0x5eead4, wireframe: true })
  );
  nexusCore.position.y = 34;
  nexusGroup.add(nexusCore);

  const nexusInnerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(4.2, 0),
    matGlowCyan
  );
  nexusInnerCore.position.y = 34;
  nexusGroup.add(nexusInnerCore);

  const nexusRing1 = new THREE.Mesh(new THREE.TorusGeometry(12.5, 0.25, 12, 48), matGlowCyan);
  nexusRing1.position.y = 34;
  nexusGroup.add(nexusRing1);

  const nexusRing2 = new THREE.Mesh(new THREE.TorusGeometry(16, 0.2, 12, 48), matGlowTeal);
  nexusRing2.position.y = 34;
  nexusRing2.rotation.x = Math.PI / 3;
  nexusGroup.add(nexusRing2);

  // --- 3D Articulated Robots ---
  const robots = [];

  function createRobot(scale = 1, armorMat = robotArmorPalette[0], accentMat = matGlowCyan) {
    const root = new THREE.Group();

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 0.68), armorMat);
    torso.position.y = 2.05;
    root.add(torso);

    // Glowing Arc Core on chest
    const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16), accentMat);
    chestCore.rotation.x = Math.PI / 2;
    chestCore.position.set(0, 2.18, 0.35);
    root.add(chestCore);

    // Pelvis
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.55), matRobotJoint);
    pelvis.position.y = 1.28;
    root.add(pelvis);

    // Head Group (rotates independently to scan)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.95, 0);
    const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 0.62), armorMat);
    headGroup.add(headBox);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.12), accentMat);
    visor.position.set(0, 0.04, 0.3);
    headGroup.add(visor);

    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.38, 6), accentMat);
    antenna.position.set(0.24, 0.44, 0);
    headGroup.add(antenna);
    root.add(headGroup);

    // Left & Right Arms
    function makeArm(side) {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.78, 2.55, 0);

      const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.44), armorMat);
      armPivot.add(shoulder);

      const shoulderLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.46), accentMat);
      armPivot.add(shoulderLight);

      const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 0.26), matRobotJoint);
      upperArm.position.y = -0.45;
      armPivot.add(upperArm);

      const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.68, 0.3), armorMat);
      forearm.position.y = -1.08;
      armPivot.add(forearm);

      const handGlow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.2), accentMat);
      handGlow.position.y = -1.46;
      armPivot.add(handGlow);

      root.add(armPivot);
      return armPivot;
    }

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Left & Right Legs
    function makeLeg(side) {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.32, 1.15, 0);

      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.36), armorMat);
      thigh.position.y = -0.32;
      legPivot.add(thigh);

      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.66, 0.34), matRobotJoint);
      shin.position.y = -0.88;
      legPivot.add(shin);

      const kneeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.36), accentMat);
      kneeGlow.position.set(0, -0.64, 0.02);
      legPivot.add(kneeGlow);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.56), armorMat);
      foot.position.set(0, -1.24, 0.08);
      legPivot.add(foot);

      root.add(legPivot);
      return legPivot;
    }

    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    root.scale.setScalar(scale);
    scene.add(root);

    return {
      type: "humanoid",
      root,
      headGroup,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg
    };
  }

  // Type 2: Heavy Titan Mech Walker (Broad shoulders, twin pods, panoramic visor)
  function createMechRobot(scale = 1, armorMat = robotArmorPalette[0], accentMat = matGlowGold) {
    const root = new THREE.Group();

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 1.05), armorMat);
    torso.position.y = 2.45;
    root.add(torso);

    const reactor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 16), accentMat);
    reactor.rotation.x = Math.PI / 2;
    reactor.position.set(0, 2.5, 0.54);
    root.add(reactor);

    // Twin Shoulder Pods
    [-1.12, 1.12].forEach(sx => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.6, 0.9), matDarkMetal);
      pod.position.set(sx, 3.05, 0);
      root.add(pod);
      const podGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), accentMat);
      podGlow.rotation.x = Math.PI / 2;
      podGlow.position.set(sx, 3.05, 0.46);
      root.add(podGlow);
    });

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 3.35, 0.15);
    const dome = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.44, 0.68), armorMat);
    headGroup.add(dome);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.12), accentMat);
    visor.position.set(0, 0.02, 0.35);
    headGroup.add(visor);
    root.add(headGroup);

    function makeMechLeg(side) {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.54, 1.65, 0);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.85, 0.55), armorMat);
      upper.position.y = -0.42;
      legPivot.add(upper);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.82, 0.52), matRobotJoint);
      lower.position.y = -1.2;
      legPivot.add(lower);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.24, 0.88), armorMat);
      foot.position.set(0, -1.55, 0.14);
      legPivot.add(foot);
      root.add(legPivot);
      return legPivot;
    }

    const leftLeg = makeMechLeg(-1);
    const rightLeg = makeMechLeg(1);

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "mech", root, headGroup, leftLeg, rightLeg };
  }

  // Type 3: Wheeled AI Scout Rover (Compact chassis, 4 glowing wheels, rotating radar head)
  function createScoutRoverRobot(scale = 1, armorMat = robotArmorPalette[2], accentMat = matGlowTeal) {
    const root = new THREE.Group();

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.58, 1.6), armorMat);
    body.position.y = 0.62;
    root.add(body);

    const frontEye = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.1), accentMat);
    frontEye.position.set(0, 0.66, 0.82);
    root.add(frontEye);

    // 4 Glowing Wheels
    const wheels = [];
    [[-0.68, 0.34, 0.55], [0.68, 0.34, 0.55], [-0.68, 0.34, -0.55], [0.68, 0.34, -0.55]].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 14), matDarkMetal);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, wy, wz);
      root.add(w);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 16), accentMat);
      rim.rotation.y = Math.PI / 2;
      rim.position.set(wx + (wx > 0 ? 0.12 : -0.12), wy, wz);
      root.add(rim);
      wheels.push(w);
    });

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.15, 0.15);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.4, 8), matRobotJoint);
    headGroup.add(mast);
    const sensorBar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 0.34), armorMat);
    sensorBar.position.y = 0.24;
    headGroup.add(sensorBar);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), accentMat);
    lens.position.set(0, 0.24, 0.18);
    headGroup.add(lens);
    root.add(headGroup);

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "rover", root, headGroup, wheels };
  }

  // Type 4: Floating AI Sentinel Orb (Hovering core + orbiting armored wing-fins)
  function createOrbSentinelRobot(scale = 1, armorMat = robotArmorPalette[4], accentMat = matGlowCyan) {
    const root = new THREE.Group();

    const coreShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.65, 1), armorMat);
    coreShell.position.y = 2.6;
    root.add(coreShell);

    const eyeLens = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), accentMat);
    eyeLens.position.set(0, 2.6, 0.56);
    root.add(eyeLens);

    const ringGroup = new THREE.Group();
    ringGroup.position.y = 2.6;
    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 8, 28), accentMat);
    orbitRing.rotation.x = Math.PI / 2.3;
    ringGroup.add(orbitRing);

    for (let f = 0; f < 3; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.36), armorMat);
      const ang = (f / 3) * Math.PI * 2;
      fin.position.set(Math.cos(ang) * 1.05, 0, Math.sin(ang) * 1.05);
      fin.rotation.y = -ang;
      ringGroup.add(fin);
    }
    root.add(ringGroup);

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "orb", root, ringGroup, coreShell };
  }

  // Type 5: Four-legged AI Spider (Armored chassis, scanning eye, articulated legs)
  function createSpiderRobot(scale = 1, armorMat = robotArmorPalette[1], accentMat = matGlowViolet) {
    const root = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.55, 1.05), armorMat);
    body.position.y = 0.76;
    root.add(body);

    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.16, 0.12), accentMat);
    eye.position.set(0, 0.79, 0.54);
    root.add(eye);

    const legs = [];
    [-1, 1].forEach(side => {
      [-0.38, 0.38].forEach(zOffset => {
        const leg = new THREE.Group();
        leg.position.set(side * 0.68, 0.68, zOffset);
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.22), matRobotJoint);
        upper.position.set(side * 0.22, -0.24, 0);
        upper.rotation.z = side * 0.42;
        leg.add(upper);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.25), armorMat);
        foot.position.set(side * 0.48, -0.64, 0);
        leg.add(foot);
        root.add(leg);
        legs.push(leg);
      });
    });

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "spider", root, legs };
  }

  // Type 6: Hovering Aerial Security Bot (Twin rotor rings and scanning underside)
  function createAerialSecurityRobot(scale = 1, armorMat = robotArmorPalette[5], accentMat = matGlowGold) {
    const root = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), armorMat);
    core.position.y = 2.4;
    root.add(core);

    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), accentMat);
    lens.position.set(0, 2.4, 0.64);
    root.add(lens);

    const rotorRings = [];
    [-1, 1].forEach(side => {
      const rotor = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.06, 8, 28), accentMat);
      rotor.position.set(side * 1.05, 2.4, 0);
      rotor.rotation.x = Math.PI / 2;
      root.add(rotor);
      rotorRings.push(rotor);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.13, 0.13), armorMat);
      arm.position.set(side * 0.54, 2.4, 0);
      root.add(arm);
    });

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "aerial", root, rotorRings };
  }

  // Type 7: Tracked AI Tank Bot (Armored chassis, rotating turret, twin tread wheels)
  function createTankRobot(scale = 1, armorMat = robotArmorPalette[3], accentMat = matGlowCyan) {
    const root = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 1.65), armorMat);
    chassis.position.y = 0.62;
    root.add(chassis);

    const wheels = [];
    [-1, 1].forEach(side => {
      [-0.55, 0.55].forEach(zOffset => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 12), matDarkMetal);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(side * 0.98, 0.34, zOffset);
        root.add(wheel);
        wheels.push(wheel);
      });
    });

    const turret = new THREE.Group();
    turret.position.y = 1.05;
    const turretBody = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.48, 12), armorMat);
    turret.add(turretBody);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.45, 10), matDarkMetal);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0.72, 0.05, 0);
    turret.add(barrel);
    const barrelGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 10), accentMat);
    barrelGlow.rotation.z = Math.PI / 2;
    barrelGlow.position.set(1.48, 0.05, 0);
    turret.add(barrelGlow);
    root.add(turret);

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "tank", root, turret, barrel, wheels };
  }

  // Type 8: Guardian Robot (Tall armored frame, shield arm, energy lance)
  function createGuardianRobot(scale = 1, armorMat = robotArmorPalette[0], accentMat = matGlowTeal) {
    const root = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.42, 0.72), armorMat);
    torso.position.y = 2.18;
    root.add(torso);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.12), accentMat);
    chest.position.set(0, 2.25, 0.38);
    root.add(chest);

    const headGroup = new THREE.Group();
    headGroup.position.y = 3.22;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.58, 0.66), armorMat);
    headGroup.add(head);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.16, 0.12), accentMat);
    visor.position.set(0, 0.04, 0.34);
    headGroup.add(visor);
    root.add(headGroup);

    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.28, 0.92), armorMat);
    shield.position.set(-0.92, 2.05, 0);
    root.add(shield);
    const shieldCore = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.58), accentMat);
    shieldCore.position.set(-1.03, 2.05, 0);
    root.add(shieldCore);

    const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.35, 8), matDarkMetal);
    lance.position.set(0.92, 1.88, 0);
    root.add(lance);
    const lanceTip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.15, 0.42, 8), accentMat);
    lanceTip.position.set(0.92, 3.14, 0);
    root.add(lanceTip);

    const legs = [];
    [-1, 1].forEach(side => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.34, 1.42, 0);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.8, 0.42), armorMat);
      upper.position.y = -0.42;
      leg.add(upper);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.74, 0.38), matRobotJoint);
      lower.position.y = -1.12;
      leg.add(lower);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.62), armorMat);
      foot.position.set(0, -1.52, 0.08);
      leg.add(foot);
      root.add(leg);
      legs.push(leg);
    });

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "guardian", root, headGroup, legs, lance, lanceTip };
  }

  // Shared materials for custom showcase robots
  const matPearlWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.24, metalness: 0.35 });
  const matSoftTaupe = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.25 });
  const matGlossyVisor = new THREE.MeshStandardMaterial({ color: 0x050814, roughness: 0.08, metalness: 0.92 });
  const matGlowGreen = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const matGlowRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const matGlowWhite = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  // Type 9: ASIMO-Style Humanoid Robot (Rounded pearl-white armor, backpack, dark visor, walking)
  function createAsimoRobot(scale = 1) {
    const root = new THREE.Group();

    // Torso & Backpack
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.18, 0.62), matPearlWhite);
    torso.position.y = 2.02;
    root.add(torso);

    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.96, 0.34), matPearlWhite);
    backpack.position.set(0, 2.08, -0.42);
    root.add(backpack);

    const greenLed = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), matGlowGreen);
    greenLed.position.set(-0.08, 2.48, 0.33);
    root.add(greenLed);

    const redLed = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), matGlowRed);
    redLed.position.set(0.08, 2.48, 0.33);
    root.add(redLed);

    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 0.52), matPearlWhite);
    pelvis.position.y = 1.32;
    root.add(pelvis);

    // Helmet Head with dark visor & twin optical lenses
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.94, 0);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), matPearlWhite);
    helmet.scale.set(1.05, 1.0, 1.05);
    headGroup.add(helmet);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.16), matGlossyVisor);
    visor.position.set(0, -0.02, 0.34);
    headGroup.add(visor);

    [-0.12, 0.12].forEach(lx => {
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), matDarkMetal);
      lens.position.set(lx, 0.0, 0.42);
      headGroup.add(lens);
    });
    root.add(headGroup);

    function makeAsimoArm(side) {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.66, 2.46, 0);
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), matPearlWhite);
      armPivot.add(shoulder);
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.58, 12), matPearlWhite);
      upperArm.position.y = -0.36;
      armPivot.add(upperArm);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.56, 12), matPearlWhite);
      forearm.position.y = -0.92;
      armPivot.add(forearm);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), matPearlWhite);
      hand.position.y = -1.24;
      armPivot.add(hand);
      root.add(armPivot);
      return armPivot;
    }

    function makeAsimoLeg(side) {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.25, 1.24, 0);
      const hipPad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.44), matSoftTaupe);
      hipPad.position.y = -0.08;
      legPivot.add(hipPad);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.56, 0.42), matPearlWhite);
      thigh.position.y = -0.36;
      legPivot.add(thigh);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.58, 0.4), matPearlWhite);
      shin.position.y = -0.92;
      legPivot.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.58), matPearlWhite);
      foot.position.set(0, -1.22, 0.08);
      legPivot.add(foot);
      root.add(legPivot);
      return legPivot;
    }

    const leftArm = makeAsimoArm(-1);
    const rightArm = makeAsimoArm(1);
    const leftLeg = makeAsimoLeg(-1);
    const rightLeg = makeAsimoLeg(1);

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "asimo", root, headGroup, leftArm, rightArm, leftLeg, rightLeg };
  }

  // Type 10: Cute 6-Legged Hexabot Toy Robot (Orange/White/Blue dome head, friendly face, blaster arms, 6 walking legs)
  function createHexabotRobot(scale = 1, shellHex = 0xf97316, accentMat = matGlowCyan) {
    const root = new THREE.Group();
    const matShell = new THREE.MeshStandardMaterial({ color: shellHex, roughness: 0.28, metalness: 0.25 });

    // Lower Chassis & Underglow
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.82, 0.34, 16), matDarkMetal);
    baseRing.position.y = 0.78;
    root.add(baseRing);

    const underGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 16), accentMat);
    underGlow.position.y = 0.58;
    root.add(underGlow);

    // Chest Body & Glowing Green Core
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.68, 16), matShell);
    torso.position.y = 1.24;
    root.add(torso);

    const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.14), matGlowGreen);
    chestCore.position.set(0, 1.24, 0.64);
    root.add(chestCore);

    // Big Friendly Rounded Head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.08, 0);
    const headDome = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 14), matShell);
    headDome.scale.set(1.08, 0.92, 0.95);
    headGroup.add(headDome);

    // Side Ear Pods
    [-0.76, 0.76].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 14), matPearlWhite);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(ex, 0.0, 0);
      headGroup.add(ear);
    });

    // Dark Face Screen with Glowing Eyes & Smile
    const faceScreen = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.64, 0.16), matGlossyVisor);
    faceScreen.position.set(0, -0.02, 0.62);
    headGroup.add(faceScreen);

    [-0.22, 0.22].forEach(ex => {
      const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 16), matGlowWhite);
      eyeRing.position.set(ex, 0.08, 0.71);
      headGroup.add(eyeRing);
    });
    const smile = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.04), matGlowWhite);
    smile.position.set(0, -0.16, 0.71);
    headGroup.add(smile);
    root.add(headGroup);

    // Twin Blaster / Sensor Arms
    const arms = [];
    [-1, 1].forEach(side => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.78, 1.32, 0.12);
      const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 10), matRobotJoint);
      shoulder.rotation.z = Math.PI / 2;
      armPivot.add(shoulder);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.48, 12), matRobotJoint);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(side * 0.12, -0.04, 0.28);
      armPivot.add(barrel);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), accentMat);
      tip.position.set(side * 0.12, -0.04, 0.54);
      armPivot.add(tip);
      root.add(armPivot);
      arms.push(armPivot);
    });

    // 6 Articulated Walking Legs
    const legs = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const legPivot = new THREE.Group();
      legPivot.position.set(Math.cos(angle) * 0.76, 0.78, Math.sin(angle) * 0.76);
      legPivot.rotation.y = -angle;

      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.22), matRobotJoint);
      upper.position.set(0.22, -0.05, 0);
      legPivot.add(upper);

      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.66, 0.26), matShell);
      shin.position.set(0.46, -0.4, 0);
      legPivot.add(shin);

      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), matDarkMetal);
      foot.position.set(0.46, -0.74, 0);
      legPivot.add(foot);

      root.add(legPivot);
      legs.push(legPivot);
    }

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "hexabot", root, headGroup, arms, legs };
  }

  // Type 11: Flying Hover Companion Bot (White rounded head, cyan happy eyes & smile, floating arms, hover thruster)
  function createHoverCompanionRobot(scale = 1, accentMat = matGlowCyan) {
    const root = new THREE.Group();

    // Smooth Tapered Hover Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.66, 18, 16), matPearlWhite);
    torso.scale.set(1.0, 1.18, 0.9);
    torso.position.y = 1.45;
    root.add(torso);

    const thrusterRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 20), accentMat);
    thrusterRing.rotation.x = Math.PI / 2;
    thrusterRing.position.y = 0.68;
    root.add(thrusterRing);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.24, 12), matSoftTaupe);
    neck.position.y = 2.22;
    root.add(neck);

    // Friendly Rounded-Square Head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.74, 0);

    const headShell = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.88, 0.86), matPearlWhite);
    headGroup.add(headShell);

    const topCrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.36), matSoftTaupe);
    topCrest.position.y = 0.48;
    headGroup.add(topCrest);

    [-0.68, 0.68].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), matSoftTaupe);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(ex, 0, 0);
      headGroup.add(ear);
    });

    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.62, 0.12), matGlossyVisor);
    screen.position.set(0, 0, 0.42);
    headGroup.add(screen);

    [-0.22, 0.22].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), accentMat);
      eye.scale.set(1.2, 0.75, 0.5);
      eye.position.set(ex, 0.08, 0.49);
      headGroup.add(eye);
    });

    const smile = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.06), accentMat);
    smile.position.set(0, -0.14, 0.49);
    headGroup.add(smile);
    root.add(headGroup);

    // Floating Tapered Arms
    const arms = [];
    [-1, 1].forEach(side => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.84, 1.72, 0);
      const armGeo = typeof THREE.CapsuleGeometry === "function"
        ? new THREE.CapsuleGeometry(0.18, 0.56, 6, 12)
        : new THREE.CylinderGeometry(0.18, 0.14, 0.78, 12);
      const armMesh = new THREE.Mesh(armGeo, matPearlWhite);
      armMesh.position.y = -0.34;
      armMesh.rotation.z = side * 0.18;
      armPivot.add(armMesh);
      root.add(armPivot);
      arms.push(armPivot);
    });

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "hoverbot", root, headGroup, arms, thrusterRing };
  }

  // Type 12: Sleek Modern White & Black Android (Sculpted white armor over dark joints, oval visor, green chest strip, walking)
  function createSleekAndroidRobot(scale = 1, accentMat = matGlowGreen) {
    const root = new THREE.Group();

    const chestArmor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.82, 0.54), matPearlWhite);
    chestArmor.position.y = 2.38;
    root.add(chestArmor);

    const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.08), accentMat);
    chestCore.position.set(0, 2.4, 0.28);
    root.add(chestCore);

    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.52, 12), matDarkMetal);
    waist.position.y = 1.78;
    root.add(waist);

    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, 0.44), matPearlWhite);
    pelvis.position.y = 1.42;
    root.add(pelvis);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 3.12, 0);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), matPearlWhite);
    skull.scale.set(0.92, 1.15, 1.0);
    headGroup.add(skull);

    const faceVisor = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), matGlossyVisor);
    faceVisor.scale.set(0.85, 1.08, 0.45);
    faceVisor.position.set(0, 0, 0.22);
    headGroup.add(faceVisor);
    root.add(headGroup);

    function makeAndroidArm(side) {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.62, 2.66, 0);
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), matDarkMetal);
      armPivot.add(shoulder);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.62, 10), matPearlWhite);
      upper.position.y = -0.36;
      armPivot.add(upper);
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), matDarkMetal);
      elbow.position.y = -0.7;
      armPivot.add(elbow);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.58, 10), matPearlWhite);
      forearm.position.y = -1.02;
      armPivot.add(forearm);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.14), matDarkMetal);
      hand.position.y = -1.36;
      armPivot.add(hand);
      root.add(armPivot);
      return armPivot;
    }

    function makeAndroidLeg(side) {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.22, 1.28, 0);
      const hip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), matDarkMetal);
      legPivot.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.62, 10), matPearlWhite);
      thigh.position.y = -0.34;
      legPivot.add(thigh);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), matDarkMetal);
      knee.position.y = -0.68;
      legPivot.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.62, 10), matPearlWhite);
      shin.position.y = -1.0;
      legPivot.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.42), matDarkMetal);
      foot.position.set(0, -1.34, 0.08);
      legPivot.add(foot);
      root.add(legPivot);
      return legPivot;
    }

    const leftArm = makeAndroidArm(-1);
    const rightArm = makeAndroidArm(1);
    const leftLeg = makeAndroidLeg(-1);
    const rightLeg = makeAndroidLeg(1);

    root.scale.setScalar(scale);
    scene.add(root);
    return { type: "android", root, headGroup, leftArm, rightArm, leftLeg, rightLeg };
  }

  // Place mixed-type 3D robots across the boulevard (walking & flying)
  const robotConfigs = [
    // Foreground & Midground Showcase Robots (Walking & Flying)
    { type: "asimo", x: -4.2, y: 0, z: 16, scale: 1.2, mode: "patrolZ", range: 9, speed: 0.75 },
    { type: "hexabot", x: 3.8, y: 0, z: 14, scale: 1.05, mode: "patrolZ", range: 8, speed: 0.85, shell: 0xf97316, glow: matGlowCyan },
    { type: "hoverbot", x: -3.2, y: 5.2, z: 12, scale: 1.05, mode: "fly", range: 9, speed: 0.72, glow: matGlowCyan },
    { type: "android", x: 5.4, y: 0, z: 8, scale: 1.22, mode: "patrolZ", range: 10, speed: 0.82, glow: matGlowGreen },
    { type: "hoverbot", x: 4.5, y: 7.4, z: 2, scale: 1.1, mode: "fly", range: 11, speed: 0.68, glow: matGlowTeal },
    { type: "hexabot", x: -5.6, y: 0, z: -4, scale: 0.95, mode: "patrolZ", range: 9, speed: 0.92, shell: 0xf1f5f9, glow: matGlowCyan },
    { type: "hexabot", x: 6.2, y: 0, z: -10, scale: 0.9, mode: "patrolZ", range: 8, speed: 0.96, shell: 0x2563eb, glow: matGlowCyan },
    { type: "asimo", x: 4.4, y: 0, z: -22, scale: 1.24, mode: "patrolZ", range: 11, speed: 0.74 },
    { type: "android", x: -4.8, y: 0, z: -30, scale: 1.25, mode: "patrolZ", range: 12, speed: 0.8, glow: matGlowCyan },
    { type: "hoverbot", x: 0, y: 11.5, z: -38, scale: 1.18, mode: "fly", range: 12, speed: 0.76, glow: matGlowCyan },
    { type: "aerial", x: -6.5, y: 8.5, z: -48, scale: 1.15, mode: "fly", range: 10, speed: 0.84, armor: 5, glow: matGlowGold },
    { type: "hexabot", x: 5.2, y: 0, z: -56, scale: 1.05, mode: "patrolZ", range: 10, speed: 0.88, shell: 0xf97316, glow: matGlowCyan },
    { type: "android", x: -5.0, y: 0, z: -72, scale: 1.25, mode: "patrolZ", range: 11, speed: 0.78, glow: matGlowGreen },
    { type: "hoverbot", x: 6.0, y: 6.8, z: -84, scale: 1.08, mode: "fly", range: 10, speed: 0.82, glow: matGlowCyan },
    { type: "asimo", x: -4.6, y: 0, z: -96, scale: 1.22, mode: "patrolZ", range: 10, speed: 0.72 },
    { type: "hoverbot", x: -5.5, y: 12.2, z: -118, scale: 1.15, mode: "fly", range: 11, speed: 0.7, glow: matGlowTeal },
    { type: "android", x: 4.8, y: 0, z: -136, scale: 1.26, mode: "patrolZ", range: 12, speed: 0.82, glow: matGlowGreen },
    { type: "hexabot", x: -4.4, y: 0, z: -148, scale: 1.02, mode: "patrolZ", range: 9, speed: 0.9, shell: 0x2563eb, glow: matGlowCyan },

    // Existing City Fleet
    { type: "humanoid", x: -7.4, y: 0, z: 18, scale: 1.25, mode: "patrolZ", range: 8, speed: 0.78, armor: 0, glow: matGlowCyan },
    { type: "rover", x: 7.4, y: 0, z: 15, scale: 1.15, mode: "patrolZ", range: 11, speed: 0.95, armor: 2, glow: matGlowTeal },
    { type: "mech", x: -9.4, y: 0, z: 4, scale: 1.25, mode: "sentinel", range: 0, speed: 0.55, armor: 3, glow: matGlowGold },
    { type: "orb", x: 9.0, y: 0.5, z: -3, scale: 1.2, mode: "sentinel", range: 0, speed: 0.7, armor: 4, glow: matGlowCyan },
    { type: "rover", x: -7.6, y: 0, z: -12, scale: 1.15, mode: "patrolZ", range: 11, speed: 0.88, armor: 1, glow: matGlowCyan },
    { type: "humanoid", x: 7.6, y: 0, z: -16, scale: 1.22, mode: "patrolZ", range: 12, speed: 0.68, armor: 5, glow: matGlowCyan },
    { type: "humanoid", x: 0, y: 14.6, z: -18, scale: 1.05, mode: "patrolX", range: 10, speed: 0.9, armor: 1, glow: matGlowCyan },
    { type: "orb", x: -7.4, y: 0.8, z: -28, scale: 1.18, mode: "patrolZ", range: 9, speed: 0.76, armor: 3, glow: matGlowTeal },
    { type: "mech", x: 8.6, y: 0, z: -36, scale: 1.3, mode: "sentinel", range: 0, speed: 0.52, armor: 0, glow: matGlowGold },
    { type: "humanoid", x: 9.1, y: 0, z: -44, scale: 1.38, mode: "sentinel", range: 0, speed: 0.6, armor: 4, glow: matGlowCyan },
    { type: "humanoid", x: -7.6, y: 0, z: -52, scale: 1.25, mode: "patrolZ", range: 14, speed: 0.8, armor: 1, glow: matGlowTeal },
    { type: "rover", x: 7.6, y: 0, z: -60, scale: 1.18, mode: "patrolZ", range: 10, speed: 0.92, armor: 2, glow: matGlowCyan },
    { type: "orb", x: 0, y: 19.6, z: -68, scale: 1.15, mode: "patrolX", range: 11, speed: 0.85, armor: 5, glow: matGlowGold },
    { type: "mech", x: -9.2, y: 0, z: -76, scale: 1.3, mode: "sentinel", range: 0, speed: 0.55, armor: 0, glow: matGlowTeal },
    { type: "humanoid", x: 7.5, y: 0, z: -88, scale: 1.25, mode: "patrolZ", range: 12, speed: 0.7, armor: 3, glow: matGlowCyan },
    { type: "orb", x: -9.1, y: 0.6, z: -98, scale: 1.25, mode: "sentinel", range: 0, speed: 0.65, armor: 1, glow: matGlowGold },
    { type: "mech", x: 9.1, y: 0, z: -106, scale: 1.32, mode: "sentinel", range: 0, speed: 0.58, armor: 4, glow: matGlowTeal },
    { type: "rover", x: -7.5, y: 0, z: -114, scale: 1.18, mode: "patrolZ", range: 13, speed: 0.9, armor: 2, glow: matGlowCyan },
    { type: "humanoid", x: 0, y: 14.6, z: -124, scale: 1.05, mode: "patrolX", range: 10, speed: 0.92, armor: 3, glow: matGlowTeal },
    { type: "humanoid", x: 7.5, y: 0, z: -130, scale: 1.3, mode: "patrolZ", range: 12, speed: 0.78, armor: 5, glow: matGlowCyan },
    { type: "orb", x: -7.6, y: 0.7, z: -140, scale: 1.22, mode: "patrolZ", range: 14, speed: 0.75, armor: 0, glow: matGlowTeal },
    { type: "rover", x: 7.6, y: 0, z: -154, scale: 1.2, mode: "patrolZ", range: 12, speed: 0.88, armor: 1, glow: matGlowGold },
    { type: "mech", x: -9.0, y: 0, z: -164, scale: 1.35, mode: "sentinel", range: 0, speed: 0.54, armor: 2, glow: matGlowCyan },
    { type: "humanoid", x: 0, y: 19.6, z: -176, scale: 1.1, mode: "patrolX", range: 10, speed: 0.88, armor: 4, glow: matGlowTeal },
    { type: "orb", x: -7.8, y: 0.8, z: -182, scale: 1.25, mode: "sentinel", range: 0, speed: 0.62, armor: 3, glow: matGlowGold },
    { type: "mech", x: 7.8, y: 0, z: -186, scale: 1.35, mode: "sentinel", range: 0, speed: 0.56, armor: 5, glow: matGlowCyan },
    { type: "spider", x: -7.2, y: 0, z: -198, scale: 1.15, mode: "patrolZ", range: 10, speed: 0.9, armor: 1, glow: matGlowViolet },
    { type: "aerial", x: 7.4, y: 5.5, z: -208, scale: 1.1, mode: "patrolX", range: 10, speed: 0.82, armor: 5, glow: matGlowGold },
    { type: "tank", x: -7.8, y: 0, z: -220, scale: 1.16, mode: "patrolZ", range: 11, speed: 0.76, armor: 3, glow: matGlowCyan },
    { type: "guardian", x: 7.8, y: 0, z: -232, scale: 1.12, mode: "sentinel", range: 0, speed: 0.64, armor: 0, glow: matGlowTeal }
  ];

  robotConfigs.forEach((cfg, idx) => {
    const armorMat = robotArmorPalette[(cfg.armor || 0) % robotArmorPalette.length];
    let r;
    if (cfg.type === "mech") r = createMechRobot(cfg.scale, armorMat, cfg.glow);
    else if (cfg.type === "rover") r = createScoutRoverRobot(cfg.scale, armorMat, cfg.glow);
    else if (cfg.type === "orb") r = createOrbSentinelRobot(cfg.scale, armorMat, cfg.glow);
    else if (cfg.type === "spider") r = createSpiderRobot(cfg.scale, armorMat, cfg.glow);
    else if (cfg.type === "aerial") r = createAerialSecurityRobot(cfg.scale, armorMat, cfg.glow);
    else if (cfg.type === "tank") r = createTankRobot(cfg.scale, armorMat, cfg.glow);
    else if (cfg.type === "guardian") r = createGuardianRobot(cfg.scale, armorMat, cfg.glow);
    else if (cfg.type === "asimo") r = createAsimoRobot(cfg.scale);
    else if (cfg.type === "hexabot") r = createHexabotRobot(cfg.scale, cfg.shell || 0xf97316, cfg.glow || matGlowCyan);
    else if (cfg.type === "hoverbot") r = createHoverCompanionRobot(cfg.scale, cfg.glow || matGlowCyan);
    else if (cfg.type === "android") r = createSleekAndroidRobot(cfg.scale, cfg.glow || matGlowGreen);
    else r = createRobot(cfg.scale, armorMat, cfg.glow);

    r.root.position.set(cfg.x, cfg.y, cfg.z);
    robots.push({
      ...r,
      baseX: cfg.x,
      baseY: cfg.y,
      baseZ: cfg.z,
      mode: cfg.mode,
      range: cfg.range,
      speed: cfg.speed,
      phase: idx * 1.15
    });
  });

  // --- Autonomous Flying AI Drones (More Overhead Drones) ---
  const drones = [];
  const droneCount = isMobile ? 18 : 34;

  for (let i = 0; i < droneCount; i++) {
    const dGroup = new THREE.Group();
    const droneArmor = robotArmorPalette[i % robotArmorPalette.length];
    const droneGlow = neonGlowPalette[i % neonGlowPalette.length];
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), droneArmor);
    dGroup.add(body);

    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      droneGlow
    );
    eye.position.z = 0.44;
    dGroup.add(eye);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.06, 6, 24),
      neonGlowPalette[(i + 2) % neonGlowPalette.length]
    );
    halo.rotation.x = Math.PI / 2;
    dGroup.add(halo);

    const startZ = 28 - i * 7.2;
    const startX = (i % 2 === 0 ? -1 : 1) * (3 + Math.random() * 11);
    const startY = 12 + Math.random() * 20; // Higher overhead canopy
    dGroup.position.set(startX, startY, startZ);
    scene.add(dGroup);

    drones.push({
      group: dGroup,
      halo,
      baseX: startX,
      baseY: startY,
      baseZ: startZ,
      speed: 0.7 + Math.random() * 0.95,
      phase: Math.random() * Math.PI * 2
    });
  }

  // --- Helicopters & Deep-Space Ships ---
  const helicopters = [];
  const spacecraft = [];

  function createHelicopter(bodyMat, glowMat) {
    const heli = new THREE.Group();
    const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.75, 6, 12), bodyMat);
    fuselage.rotation.z = Math.PI / 2;
    heli.add(fuselage);

    const cockpit = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x071529, roughness: 0.12, metalness: 0.9 })
    );
    cockpit.scale.set(1, 0.7, 0.8);
    cockpit.position.set(0.72, 0.2, 0);
    heli.add(cockpit);

    const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.18, 0.18), bodyMat);
    tailBoom.position.set(-1.85, 0.08, 0);
    heli.add(tailBoom);

    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.55), bodyMat);
    tailFin.position.set(-3.1, 0.34, 0);
    heli.add(tailFin);

    const mainRotor = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.07, 0.16), glowMat);
    mainRotor.position.y = 0.82;
    heli.add(mainRotor);

    const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.12), glowMat);
    tailRotor.position.set(-3.12, 0.38, 0);
    heli.add(tailRotor);

    const landingSkids = [];
    [-0.52, 0.52].forEach(side => {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.08), matDarkMetal);
      skid.position.set(0, -0.72, side);
      heli.add(skid);
      landingSkids.push(skid);
    });

    scene.add(heli);
    return { group: heli, mainRotor, tailRotor, landingSkids };
  }

  function createSpaceShip(bodyMat, glowMat, variant = 0) {
    const ship = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.58, 3.8, 6, 12), bodyMat);
    hull.rotation.z = Math.PI / 2;
    ship.add(hull);

    const cockpit = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 12, 8),
      new THREE.MeshStandardMaterial({ color: 0x081a30, roughness: 0.08, metalness: 0.95 })
    );
    cockpit.scale.set(1.1, 0.55, 0.75);
    cockpit.position.set(1.15, 0.32, 0);
    ship.add(cockpit);

    const wingSpread = variant === 0 ? 1.75 : 2.35;
    [-1, 1].forEach(side => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, wingSpread), bodyMat);
      wing.position.set(-0.35, -0.08, side * 1.05);
      wing.rotation.y = side * (variant === 0 ? 0.18 : 0.42);
      ship.add(wing);
      const wingLight = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.08), glowMat);
      wingLight.position.set(-0.35, 0.02, side * (wingSpread + 0.15));
      ship.add(wingLight);
    });

    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.48, 0.8, 12), glowMat);
    thruster.rotation.z = Math.PI / 2;
    thruster.position.x = -2.25;
    ship.add(thruster);

    scene.add(ship);
    return { group: ship, thruster };
  }

  const heliCount = isMobile ? 1 : 3;
  for (let i = 0; i < heliCount; i++) {
    const heli = createHelicopter(robotArmorPalette[i + 1], neonGlowPalette[i]);
    heli.group.position.set(i % 2 === 0 ? -13 : 13, 20 + i * 6, 10 - i * 74);
    helicopters.push({
      ...heli,
      baseX: heli.group.position.x,
      baseY: heli.group.position.y,
      baseZ: heli.group.position.z,
      speed: 0.48 + i * 0.12,
      phase: i * 2.1
    });
  }

  const shipCount = isMobile ? 2 : 5;
  for (let i = 0; i < shipCount; i++) {
    const ship = createSpaceShip(
      robotArmorPalette[(i + 2) % robotArmorPalette.length],
      neonGlowPalette[(i + 1) % neonGlowPalette.length],
      i % 2
    );
    ship.group.position.set((i % 2 === 0 ? -1 : 1) * (10 + i * 3), 29 + (i % 3) * 8, -45 - i * 52);
    ship.group.scale.setScalar(0.85 + (i % 3) * 0.18);
    spacecraft.push({
      ...ship,
      baseX: ship.group.position.x,
      baseY: ship.group.position.y,
      baseZ: ship.group.position.z,
      speed: 0.22 + i * 0.04,
      phase: i * 1.7
    });
  }

  // --- Futuristic Autonomous Cars & Sky-Traffic Hover-Cars ---
  const cyberCars = [];
  const carCount = isMobile ? 12 : 22;
  const carLanes = [-4.2, -1.8, 1.8, 4.2];

  function createCyberCar(bodyMat, glowMat, isFlying) {
    const car = new THREE.Group();

    // Sleek aerodynamic chassis
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.48, 3.6), bodyMat);
    chassis.position.y = 0.42;
    car.add(chassis);

    // Tinted glass cockpit canopy
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.42, 1.75),
      new THREE.MeshStandardMaterial({ color: 0x090f1d, roughness: 0.1, metalness: 0.95 })
    );
    cabin.position.set(0, 0.82, -0.1);
    car.add(cabin);

    // Glowing side trim / underglow
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 3.2), glowMat);
    trimL.position.set(-0.79, 0.34, 0);
    car.add(trimL);

    const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 3.2), glowMat);
    trimR.position.set(0.79, 0.34, 0);
    car.add(trimR);

    // Headlights (+Z front)
    const headL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.08), matHeadlight);
    headL.position.set(-0.48, 0.44, 1.81);
    car.add(headL);
    const headR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.08), matHeadlight);
    headR.position.set(0.48, 0.44, 1.81);
    car.add(headR);

    // Taillights (-Z rear)
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 0.08), matTaillight);
    tailBar.position.set(0, 0.46, -1.81);
    car.add(tailBar);

    // Wheels or Hover-Thrusters
    if (!isFlying) {
      [
        [-0.78, 0.28, 1.15],
        [0.78, 0.28, 1.15],
        [-0.78, 0.28, -1.15],
        [0.78, 0.28, -1.15]
      ].forEach(([wx, wy, wz]) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 12), matDarkMetal);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, wy, wz);
        car.add(wheel);

        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 16), glowMat);
        rim.rotation.y = Math.PI / 2;
        rim.position.set(wx + (wx > 0 ? 0.11 : -0.11), wy, wz);
        car.add(rim);
      });
    } else {
      const hoverRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.05, 6, 24), glowMat);
      hoverRing.rotation.x = Math.PI / 2;
      hoverRing.position.y = 0.12;
      car.add(hoverRing);
    }

    scene.add(car);
    return car;
  }

  for (let i = 0; i < carCount; i++) {
    const isFlying = i % 3 === 2; // 1/3 are elevated flying hover-cars, 2/3 drive on the road
    const laneIdx = i % carLanes.length;
    const laneX = isFlying ? (i % 2 === 0 ? -7.5 : 7.5) + (Math.random() - 0.5) * 3 : carLanes[laneIdx];
    const dir = laneIdx < 2 ? 1 : -1; // Left lanes drive +Z, right lanes drive -Z
    const yPos = isFlying ? 15 + (i % 4) * 4.5 : 0.04;
    const zPos = 40 - (i / carCount) * 265;
    const speed = (isFlying ? 24 : 16) + Math.random() * 12;

    const carMesh = createCyberCar(
      robotArmorPalette[i % robotArmorPalette.length],
      neonGlowPalette[i % neonGlowPalette.length],
      isFlying
    );
    carMesh.position.set(laneX, yPos, zPos);
    carMesh.rotation.y = dir > 0 ? 0 : Math.PI;

    cyberCars.push({
      mesh: carMesh,
      dir,
      speed,
      baseY: yPos,
      isFlying,
      phase: Math.random() * Math.PI * 2
    });
  }

  // --- Floating AI Data Particles ---
  const particleCount = isMobile ? 220 : 480;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 90;
    pPositions[i * 3 + 1] = Math.random() * 48;
    pPositions[i * 3 + 2] = 40 - Math.random() * 270;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x5eead4,
    size: 0.28,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // --- Smooth Scroll & Pointer State ---
  let smoothScrollY = window.scrollY || 0;
  let lastSmoothY = smoothScrollY;
  let scrollVelocity = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  window.addEventListener("pointermove", e => {
    pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  window.addEventListener("resize", () => {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // --- Animation Loop ---
  let lastTime = performance.now();
  let elapsed = 0;
  let isHidden = document.hidden;

  document.addEventListener("visibilitychange", () => {
    isHidden = document.hidden;
    if (!isHidden) {
      lastTime = performance.now();
      requestAnimationFrame(animate);
    }
  });

  function animate(now) {
    if (isHidden) return;

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (!reducedMotion) elapsed += dt;

    // 1. Smooth Scroll Flythrough Physics
    const targetY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    if (reducedMotion) {
      smoothScrollY = targetY;
      scrollVelocity = 0;
    } else {
      smoothScrollY += (targetY - smoothScrollY) * 0.085;
      const delta = smoothScrollY - lastSmoothY;
      lastSmoothY = smoothScrollY;
      scrollVelocity += (delta - scrollVelocity) * 0.16;
    }

    const scrollRatio = Math.min(1, Math.max(0, smoothScrollY / maxScroll));

    smoothPointerX += (pointerX - smoothPointerX) * 0.06;
    smoothPointerY += (pointerY - smoothPointerY) * 0.06;

    // 2. 3D Camera Path Through the AI City
    const camZ = 28 - scrollRatio * 205;
    const camX = Math.sin(scrollRatio * Math.PI * 2.2) * 3.8 + smoothPointerX * 2.4;
    const camY = 5.8 + Math.sin(scrollRatio * Math.PI * 1.6) * 2.2 + scrollRatio * 4.5 - smoothPointerY * 1.4;

    camera.position.set(camX, camY, camZ);

    const lookZ = camZ - 32;
    const lookX = Math.sin((scrollRatio + 0.08) * Math.PI * 2.2) * 2.4 + smoothPointerX * 4.5;
    const lookY = 6.2 + scrollRatio * 5.0 - smoothPointerY * 2.4;
    camera.lookAt(lookX, lookY, lookZ);

    // Subtle banking & FOV warp during fast scrolling
    const bankAngle = -Math.cos(scrollRatio * Math.PI * 2.2) * 0.035 - scrollVelocity * 0.0007;
    camera.rotation.z += bankAngle;

    const targetFov = baseFov + Math.min(10, Math.abs(scrollVelocity) * 0.14);
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * 0.1;
      camera.updateProjectionMatrix();
    }

    // 3. Animate Central AI Nexus Spire
    nexusCore.rotation.y = elapsed * 0.55;
    nexusCore.rotation.x = elapsed * 0.3;
    nexusInnerCore.rotation.y = -elapsed * 0.9;
    nexusRing1.rotation.z = elapsed * 0.7;
    nexusRing1.rotation.x = Math.sin(elapsed * 0.4) * 0.5;
    nexusRing2.rotation.y = -elapsed * 0.6;
    nexusLight.intensity = 4.0 + Math.sin(elapsed * 2.5) * 1.0;

    // 4. Animate Holographic Tower Rings
    for (let i = 0; i < holoRings.length; i++) {
      holoRings[i].mesh.rotation.z += dt * holoRings[i].speed;
    }

    // 5. Animate Every 3D Robot Type
    for (let i = 0; i < robots.length; i++) {
      const r = robots[i];
      const t = elapsed * r.speed + r.phase;

      if (r.mode === "patrolZ") {
        const offset = Math.sin(t) * r.range;
        const dir = Math.cos(t) >= 0 ? 0 : Math.PI;
        r.root.position.z = r.baseZ + offset;
        r.root.rotation.y = dir;
      } else if (r.mode === "patrolX") {
        const offset = Math.sin(t) * r.range;
        const dir = Math.cos(t) >= 0 ? Math.PI / 2 : -Math.PI / 2;
        r.root.position.x = r.baseX + offset;
        r.root.rotation.y = dir;
      } else if (r.mode === "fly") {
        const fx = Math.sin(t) * r.range;
        const fz = Math.sin(t * 0.65) * (r.range * 0.75);
        const dx = Math.cos(t) * r.range;
        const dz = Math.cos(t * 0.65) * (r.range * 0.75) * 0.65;
        r.root.position.x = r.baseX + fx;
        r.root.position.z = r.baseZ + fz;
        r.root.position.y = r.baseY + Math.sin(t * 1.9) * 1.15;
        r.root.rotation.y = Math.atan2(dx, dz);
        r.root.rotation.z = -Math.cos(t) * 0.12;
      } else {
        r.root.rotation.y = Math.sin(t * 0.6) * 0.45;
      }

      if (r.type === "humanoid" || r.type === "asimo" || r.type === "android") {
        if (r.mode !== "sentinel") {
          const stride = Math.sin(t * 4.5);
          r.leftLeg.rotation.x = stride * 0.55;
          r.rightLeg.rotation.x = -stride * 0.55;
          r.leftArm.rotation.x = -stride * 0.42;
          r.rightArm.rotation.x = stride * 0.42;
          r.root.position.y = r.baseY + Math.abs(Math.sin(t * 4.5)) * 0.08;
        } else {
          r.leftArm.rotation.x = Math.sin(t * 1.2) * 0.12;
          r.rightArm.rotation.x = -Math.sin(t * 1.2) * 0.12;
        }
        r.headGroup.rotation.y = Math.sin(t * 1.7) * 0.48;
      } else if (r.type === "mech") {
        const stomp = Math.sin(t * 2.2) * 0.18;
        r.leftLeg.rotation.x = stomp;
        r.rightLeg.rotation.x = -stomp;
        r.headGroup.rotation.y = Math.sin(t * 1.2) * 0.55;
      } else if (r.type === "rover") {
        r.headGroup.rotation.y = t * 1.6;
        for (let w = 0; w < r.wheels.length; w++) {
          r.wheels[w].rotation.x += dt * 4.5;
        }
      } else if (r.type === "orb") {
        r.root.position.y = r.baseY + Math.sin(t * 2.2) * 0.35;
        r.ringGroup.rotation.y = elapsed * 2.1;
        r.ringGroup.rotation.z = Math.sin(t * 1.3) * 0.25;
        r.coreShell.rotation.y = -elapsed * 1.2;
      } else if (r.type === "spider") {
        const stride = Math.sin(t * 5);
        r.legs.forEach((leg, legIndex) => {
          leg.rotation.x = stride * (legIndex % 2 === 0 ? 0.28 : -0.28);
        });
        r.root.position.y = r.baseY + Math.abs(Math.sin(t * 5)) * 0.08;
      } else if (r.type === "aerial") {
        if (r.mode !== "fly") r.root.position.y = r.baseY + Math.sin(t * 2.3) * 0.45;
        r.rotorRings.forEach((ring, index) => {
          ring.rotation.z = elapsed * (index === 0 ? 7 : -7);
        });
      } else if (r.type === "hexabot") {
        const stride = Math.sin(t * 5.2);
        r.legs.forEach((leg, legIndex) => {
          leg.rotation.z = stride * (legIndex % 2 === 0 ? 0.24 : -0.24);
        });
        r.arms.forEach((arm, armIndex) => {
          arm.rotation.x = Math.sin(t * 2.6 + armIndex * Math.PI) * 0.16;
        });
        r.headGroup.rotation.y = Math.sin(t * 1.5) * 0.35;
        r.root.position.y = r.baseY + Math.abs(Math.sin(t * 5.2)) * 0.08;
      } else if (r.type === "hoverbot") {
        if (r.mode !== "fly") r.root.position.y = r.baseY + Math.sin(t * 2.4) * 0.45;
        r.headGroup.rotation.y = Math.sin(t * 1.5) * 0.35;
        r.arms.forEach((arm, armIndex) => {
          arm.rotation.x = Math.sin(t * 2.2 + armIndex * Math.PI) * 0.28;
        });
        r.thrusterRing.scale.setScalar(0.92 + Math.sin(t * 6) * 0.08);
      } else if (r.type === "tank") {
        r.turret.rotation.y = Math.sin(t * 1.1) * 0.72;
        r.barrel.rotation.x = Math.sin(t * 1.8) * 0.08;
        r.wheels.forEach(wheel => {
          wheel.rotation.x += dt * 4.8;
        });
      } else if (r.type === "guardian") {
        r.headGroup.rotation.y = Math.sin(t * 1.4) * 0.5;
        r.lance.rotation.z = Math.sin(t * 1.2) * 0.08;
        r.lanceTip.scale.y = 0.82 + Math.sin(t * 3.2) * 0.18;
        r.legs.forEach((leg, legIndex) => {
          leg.rotation.x = Math.sin(t * 2.2 + legIndex * Math.PI) * 0.12;
        });
      }
    }

    // 6. Animate Flying AI Drones
    for (let i = 0; i < drones.length; i++) {
      const d = drones[i];
      const t = elapsed * d.speed + d.phase;
      d.group.position.x = d.baseX + Math.sin(t) * 4.5;
      d.group.position.y = d.baseY + Math.cos(t * 1.4) * 1.8;
      d.group.position.z = d.baseZ + Math.sin(t * 0.6) * 8;
      d.group.rotation.y = Math.atan2(Math.cos(t) * 4.5, Math.cos(t * 0.6) * 8);
      d.halo.rotation.z = elapsed * 3.5;
    }

    // 7. Animate Helicopters
    for (let i = 0; i < helicopters.length; i++) {
      const heli = helicopters[i];
      const t = elapsed * heli.speed + heli.phase;
      heli.group.position.x = heli.baseX + Math.sin(t) * 9;
      heli.group.position.y = heli.baseY + Math.cos(t * 1.3) * 1.6;
      heli.group.position.z = heli.baseZ + Math.sin(t * 0.55) * 18;
      heli.group.rotation.y = Math.sin(t) * 0.32;
      heli.mainRotor.rotation.y = elapsed * 13;
      heli.tailRotor.rotation.x = elapsed * 15;
    }

    // 8. Animate Deep-Space Ships
    for (let i = 0; i < spacecraft.length; i++) {
      const ship = spacecraft[i];
      const t = elapsed * ship.speed + ship.phase;
      ship.group.position.x = ship.baseX + Math.sin(t) * 7;
      ship.group.position.y = ship.baseY + Math.cos(t * 1.2) * 2.2;
      ship.group.rotation.z = Math.sin(t * 0.8) * 0.12;
      ship.group.rotation.y = Math.sin(t * 0.45) * 0.35;
      ship.thruster.scale.x = 0.82 + Math.sin(t * 4) * 0.18;
    }

    // 9. Animate Driving Cyber-Cars & Flying Hover-Cars
    for (let i = 0; i < cyberCars.length; i++) {
      const c = cyberCars[i];
      c.mesh.position.z += c.dir * c.speed * dt;
      if (c.isFlying) {
        c.mesh.position.y = c.baseY + Math.sin(elapsed * 2.2 + c.phase) * 0.45;
      }
      if (c.dir > 0 && c.mesh.position.z > 46) c.mesh.position.z = -225;
      else if (c.dir < 0 && c.mesh.position.z < -225) c.mesh.position.z = 46;
    }

    // 10. Drift AI Data Particles Upward
    const posAttr = particleGeo.attributes.position;
    for (let i = 0; i < particleCount; i++) {
      let py = posAttr.array[i * 3 + 1] + dt * 2.2;
      if (py > 48) py = 0.5;
      posAttr.array[i * 3 + 1] = py;
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);
    if (!reducedMotion) requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();
