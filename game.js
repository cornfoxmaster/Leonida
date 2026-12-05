// game.js - Master 60 FPS Game Loop, Careers, Mega-Stores, Heists, Jail & Settings

(() => {
  const { WEAPONS, VEHICLE_CATALOG, createCharacterMesh, createVehicleMesh, createSkateboardMesh, createWildlifeMesh } = window.LeonidaEntities;

  const defaultState = {
    cash: 2500,
    health: 100,
    maxHealth: 100,
    armor: 50,
    oxygen: 100,
    fuel: 100,
    wanted: 0,
    wantedTimer: 0,
    career: 'Freelancer',
    mafiaRespect: 50,
    followers: 120,
    trustMeter: 65,
    stats: { strength: 20, stamina: 25, driving: 20, shooting: 20 },
    unlockedWeapons: WEAPONS.map(w => w.id),
    equippedWeaponIdx: 0,
    hasScuba: false,
    hasParachute: true,
    onSkateboard: false,
    inVehicle: null,
    jailed: false,
    jailTimer: 0,
    activeContract: null,
    feed: [
      { user: '@ViceBeachLive', text: 'Someone just dropped onto the Ocean Drive boardwalk in camo shorts!' },
      { user: '@LeonidaNews', text: 'Mega-stores Vice Wholesale, Leonida Club & SunMart open on North Highway.' }
    ],
    settings: {
      character: 'Jason',
      hat: true,
      glasses: false,
      bag: false,
      shirtColor: '#f8fafc',
      pantsColor: '#4b5335',
      badLanguage: false,
      relationshipMeter: true,
      fuelEnabled: true,
      policeDifficulty: 'Standard',
      density: 18,
      graphicsQuality: 'Balanced',
      springIntensity: 1.0,
      timeOverride: 'auto',
      cameraMode: 'shoulder',
      sensitivity: 1.0,
      autoAim: true,
      hudSize: 'standard'
    }
  };

  let state = JSON.parse(localStorage.getItem('leonida3d_save') || 'null') || structuredClone(defaultState);

  function saveGame() {
    localStorage.setItem('leonida3d_save', JSON.stringify(state));
    notify('Progress saved to iPad!');
  }

  const canvas = document.getElementById('game-canvas') || (() => {
    const c = document.createElement('canvas');
    c.id = 'game-canvas';
    document.body.prepend(c);
    return c;
  })();

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x60a5fa);
  scene.fog = new THREE.FogExp2(0x93c5fd, 0.0022);

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.3, 950);

  const hemiLight = new THREE.HemisphereLight(0xfff7ed, 0x3b5249, 0.9);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
  sunLight.position.set(120, 180, 90);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 520;
  const d = 140;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);

  const gfx = window.LeonidaGraphics ? window.LeonidaGraphics.init(scene, renderer, sunLight, hemiLight) : null;
  const worldData = window.LeonidaWorld ? window.LeonidaWorld.build(scene, gfx) : buildFallbackArchipelago();

  function buildFallbackArchipelago() {
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(2400, 2400),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.18, metalness: 0.65 })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.4;
    ocean.receiveShadow = true;
    scene.add(ocean);

    const landmarks = [];
    function addIsland(x, z, w, d, color) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, 2.2, d),
        new THREE.MeshStandardMaterial({ color, roughness: 0.85 })
      );
      mesh.position.set(x, -0.9, z);
      mesh.receiveShadow = true;
      scene.add(mesh);
    }

    addIsland(0, 0, 420, 420, 0x3f6212);
    addIsland(0, 340, 140, 120, 0x4d7c0f);
    addIsland(240, 320, 95, 95, 0xd97706);
    addIsland(-160, -340, 170, 140, 0x475569);

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(18, 1.2, 140),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
    );
    bridge.position.set(0, 0.3, 245);
    bridge.receiveShadow = true;
    scene.add(bridge);

    const beach = new THREE.Mesh(
      new THREE.BoxGeometry(400, 0.4, 65),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 })
    );
    beach.position.set(0, 0.1, 170);
    beach.receiveShadow = true;
    scene.add(beach);

    const boardwalk = new THREE.Mesh(
      new THREE.BoxGeometry(360, 0.35, 14),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 })
    );
    boardwalk.position.set(0, 0.25, 138);
    boardwalk.receiveShadow = true;
    scene.add(boardwalk);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const hwyNS = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 380), roadMat);
    hwyNS.position.set(0, 0.22, -10);
    hwyNS.receiveShadow = true;
    const hwyEW = new THREE.Mesh(new THREE.BoxGeometry(380, 0.3, 18), roadMat);
    hwyEW.position.set(0, 0.22, 0);
    hwyEW.receiveShadow = true;
    scene.add(hwyNS, hwyEW);

    const spots = [
      { id: 'vice_wholesale', name: 'Vice Wholesale (Costco)', x: -95, z: -135, w: 46, h: 14, d: 36, color: 0x1d4ed8, type: 'store' },
      { id: 'leonida_club', name: 'Leonida Club (Sam\'s)', x: 0, z: -155, w: 46, h: 14, d: 36, color: 0x047857, type: 'store' },
      { id: 'sunmart', name: 'SunMart Supercenter (Walmart)', x: 95, z: -135, w: 50, h: 14, d: 38, color: 0x0284c7, type: 'store' },
      { id: 'bank', name: 'Vice City Bank (Vault Heist)', x: 45, z: -25, w: 28, h: 22, d: 24, color: 0xfbbf24, type: 'heist' },
      { id: 'jail', name: 'Leonida County Jail', x: -135, z: -20, w: 38, h: 14, d: 34, color: 0x64748b, type: 'jail' },
      { id: 'police_hq', name: 'Vice City Police HQ', x: 45, z: 30, w: 26, h: 16, d: 24, color: 0x1e3a8a, type: 'career' },
      { id: 'city_hall', name: 'Leonida City Hall (President/Gov)', x: -45, z: 30, w: 30, h: 20, d: 26, color: 0xf8fafc, type: 'career' },
      { id: 'vice_customs', name: 'Vice Customs Tuning Shop', x: -125, z: 55, w: 24, h: 10, d: 22, color: 0x9333ea, type: 'customs' },
      { id: 'casino', name: 'Diamond Casino & Nightclub', x: 85, z: 105, w: 32, h: 18, d: 28, color: 0xec4899, type: 'casino' },
      { id: 'gym', name: 'Muscle Beach Gym', x: -65, z: 122, w: 22, h: 6, d: 18, color: 0xf97316, type: 'gym' },
      { id: 'shipwreck', name: 'Sunken Galleon Wreck (Scuba)', x: 260, z: -220, w: 18, h: 5, d: 12, color: 0x78350f, type: 'wreck' }
    ];

    spots.forEach(s => {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(s.w, s.h, s.d),
        new THREE.MeshStandardMaterial({ color: s.color, roughness: 0.45, metalness: 0.25 })
      );
      b.position.set(s.x, s.type === 'wreck' ? -0.3 : s.h / 2, s.z);
      b.castShadow = true;
      b.receiveShadow = true;
      scene.add(b);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 3.0, 24),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(s.x, 0.42, s.z + s.d / 2 + 4);
      scene.add(ring);
      landmarks.push({ ...s, entryX: s.x, entryZ: s.z + s.d / 2 + 4, ring });
    });

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 });
    const palmTrees = [];
    for (let i = -150; i <= 150; i += 22) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.42, 7.5, 8), trunkMat);
      trunk.position.y = 3.75;
      trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(2.8, 2.2, 7), leafMat);
      crown.position.y = 7.8;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(i, 0.2, 128 + (i % 7));
      scene.add(tree);
      palmTrees.push(tree);
    }

    return { landmarks, palmTrees };
  }

  const player = createCharacterMesh({
    hasHat: state.settings.hat,
    hasGlasses: state.settings.glasses,
    hasBag: state.settings.bag,
    shirt: state.settings.shirtColor,
    pants: state.settings.pantsColor
  });
  player.position.set(0, 0.35, 138);
  scene.add(player);

  const skateboardMesh = createSkateboardMesh();
  skateboardMesh.visible = false;
  player.add(skateboardMesh);

  let playerVel = new THREE.Vector3();
  let playerYaw = Math.PI;
  let camYaw = Math.PI;
  let camPitch = 0.22;
  let isGrounded = true;
  let springVelY = 0;
  let springOffsetY = 0;

  const worldVehicles = [];
  function spawnVehicleAt(specId, x, z, custom = {}) {
    const spec = VEHICLE_CATALOG.find(v => v.id === specId) || VEHICLE_CATALOG[0];
    const mesh = createVehicleMesh(spec, custom);
    mesh.position.set(x, spec.mode === 'boat' ? -0.1 : 0.35, z);
    scene.add(mesh);
    const ent = {
      spec,
      mesh,
      speed: 0,
      yaw: 0,
      custom,
      isAmphibiousWater: false
    };
    worldVehicles.push(ent);
    return ent;
  }

  spawnVehicleAt(1, 14, 132, { color: 0xef4444 });
  spawnVehicleAt(371, 24, 158, { color: 0x06b6d4 });
  spawnVehicleAt(357, -8, 136);
  spawnVehicleAt(375, 42, 198);
  spawnVehicleAt(393, -160, -340);
  spawnVehicleAt(389, 45, 48);

  const npcs = [];
  function spawnNPC(role, x, z) {
    const colors = {
      ped: { shirt: 0x38bdf8, pants: 0xfef08a },
      cop: { shirt: 0x1e3a8a, pants: 0x0f172a },
      mafia: { shirt: 0x111827, pants: 0x18181b },
      target: { shirt: 0xdc2626, pants: 0xf8fafc }
    };
    const c = colors[role] || colors.ped;
    const mesh = createCharacterMesh({ shirt: c.shirt, pants: c.pants, hasHat: role === 'cop' });
    mesh.position.set(x, 0.35, z);
    scene.add(mesh);
    const npc = { role, mesh, hp: role === 'cop' ? 120 : 80, dir: Math.random() * Math.PI * 2, timer: 2 + Math.random() * 4, cash: 40 + Math.floor(Math.random() * 180) };
    npcs.push(npc);
    return npc;
  }

  for (let i = 0; i < state.settings.density; i++) {
    spawnNPC(i % 5 === 0 ? 'mafia' : 'ped', (Math.random() - 0.5) * 240, (Math.random() - 0.5) * 240);
  }

  const animals = [];
  ['gator', 'gator', 'flamingo', 'flamingo', 'boar', 'shark'].forEach((type, i) => {
    const m = createWildlifeMesh(type);
    const pos = type === 'shark' ? [120, -0.3, 210] : [-120 + i * 18, 0.3, -110 + i * 12];
    m.position.set(pos[0], pos[1], pos[2]);
    scene.add(m);
    animals.push({ type, mesh: m, dir: i });
  });

  const input = { moveX: 0, moveY: 0, gas: false, brake: false, jump: false, fire: false };
  const keys = {};

  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'KeyF') toggleEnterVehicle();
    if (e.code === 'Space') triggerJumpOrTrick();
    if (e.code === 'KeyE') interactNearby();
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  const joyZone = document.getElementById('joystick-zone');
  const joyKnob = document.getElementById('joystick-knob');
  let joyTouchId = null;
  let lookTouchId = null;
  let lastLookX = 0;
  let lastLookY = 0;

  if (joyZone && joyKnob) {
    joyZone.addEventListener('touchstart', e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      joyTouchId = t.identifier;
      updateJoystick(t);
    }, { passive: false });

    joyZone.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) updateJoystick(t);
      }
    }, { passive: false });

    const resetJoy = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) {
          joyTouchId = null;
          input.moveX = 0;
          input.moveY = 0;
          joyKnob.style.transform = 'translate(0px, 0px)';
        }
      }
    };
    joyZone.addEventListener('touchend', resetJoy);
    joyZone.addEventListener('touchcancel', resetJoy);
  }

  function updateJoystick(touch) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    input.moveX = dx / maxR;
    input.moveY = dy / maxR;
  }

  canvas.addEventListener('touchstart', e => {
    for (const t of e.changedTouches) {
      if (lookTouchId === null && t.clientX > window.innerWidth * 0.35) {
        lookTouchId = t.identifier;
        lastLookX = t.clientX;
        lastLookY = t.clientY;
      }
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === lookTouchId) {
        const dx = t.clientX - lastLookX;
        const dy = t.clientY - lastLookY;
        lastLookX = t.clientX;
        lastLookY = t.clientY;
        camYaw -= dx * 0.0065 * state.settings.sensitivity;
        camPitch = Math.max(-0.25, Math.min(0.85, camPitch + dy * 0.0045 * state.settings.sensitivity));
      }
    }
  }, { passive: true });

  canvas.addEventListener('touchend', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === lookTouchId) lookTouchId = null;
    }
  });

  function bindBtn(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', e => { e.preventDefault(); onDown(); }, { passive: false });
    el.addEventListener('mousedown', onDown);
    if (onUp) {
      el.addEventListener('touchend', e => { e.preventDefault(); onUp(); }, { passive: false });
      el.addEventListener('mouseup', onUp);
    }
  }

  bindBtn('btn-attack', () => { input.fire = true; performAttack(); }, () => { input.fire = false; });
  bindBtn('btn-jump', () => triggerJumpOrTrick());
  bindBtn('btn-enter', () => toggleEnterVehicle());
  bindBtn('btn-interact', () => interactNearby());
  bindBtn('btn-gas', () => { input.gas = true; }, () => { input.gas = false; });
  bindBtn('btn-brake', () => { input.brake = true; }, () => { input.brake = false; });

  function notify(msg) {
    const box = document.getElementById('toast-banner') || (() => {
      const div = document.createElement('div');
      div.id = 'toast-banner';
      div.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.88);color:#f8fafc;padding:10px 18px;border-radius:999px;border:1px solid #38bdf8;font-family:sans-serif;font-weight:600;font-size:14px;z-index:9999;pointer-events:none;transition:opacity 0.25s;';
      document.body.appendChild(div);
      return div;
    })();
    box.textContent = msg;
    box.style.opacity = '1';
    clearTimeout(box._t);
    box._t = setTimeout(() => { box.style.opacity = '0'; }, 2800);
  }

  function addWanted(stars) {
    if (state.career === 'Police Officer' || state.career === 'President') {
      notify(`${state.career} immunity blocked wanted stars!`);
      return;
    }
    state.wanted = Math.min(5, Math.max(state.wanted, stars));
    state.wantedTimer = 28;
    const line = state.settings.badLanguage ? 'VCPD: Freeze dirtbag, you are surrounded!' : 'VCPD: Stop right there! Leonida Police are in pursuit!';
    notify(`★ ${state.wanted}-Star Wanted! ${line}`);
    for (let i = 0; i < state.wanted; i++) {
      spawnNPC('cop', player.position.x + (Math.random() - 0.5) * 35, player.position.z + (Math.random() - 0.5) * 35);
    }
  }

  function performAttack() {
    if (state.jailed) {
      notify('You are in Leonida County Jail! Pick your lock or start a riot.');
      return;
    }
    const w = WEAPONS[state.equippedWeaponIdx] || WEAPONS[0];
    if (state.inVehicle && !w.driveBy) {
      notify(`${w.name} cannot be fired while driving!`);
      return;
    }

    player.userData.rightArm.rotation.x = -1.6;
    setTimeout(() => { player.userData.rightArm.rotation.x = 0; }, 160);

    let bestNpc = null;
    let bestDist = w.range;
    npcs.forEach(n => {
      const d = n.mesh.position.distanceTo(player.position);
      if (d < bestDist) {
        bestDist = d;
        bestNpc = n;
      }
    });

    if (bestNpc) {
      const dmg = w.dmg + state.stats.strength * 0.5;
      bestNpc.hp -= dmg;
      state.stats.shooting = Math.min(100, state.stats.shooting + 0.5);
      if (bestNpc.hp <= 0) {
        scene.remove(bestNpc.mesh);
        npcs.splice(npcs.indexOf(bestNpc), 1);
        state.cash += bestNpc.cash;
        state.followers += 35;
        if (bestNpc.role === 'target') {
          state.cash += 5000;
          state.activeContract = null;
          notify('Contract Target Eliminated! +$5,000 Clean Hit Bonus!');
        } else {
          notify(`Looted +$${bestNpc.cash} with ${w.name}!`);
        }
        if (!w.silent) addWanted(bestNpc.role === 'cop' ? 3 : 1);
      }
    } else if (!w.silent) {
      addWanted(1);
    }
  }

  function triggerJumpOrTrick() {
    if (state.inVehicle) {
      if (state.inVehicle.spec.mode === 'bike') {
        state.inVehicle.mesh.rotation.x = -0.35;
        state.followers += 25;
        notify('Wheelie Stunt! +25 Social Followers');
      }
      return;
    }
    if (isGrounded) {
      playerVel.y = 8.5 + state.stats.stamina * 0.03;
      isGrounded = false;
      if (state.onSkateboard) {
        let spin = 0;
        const flip = setInterval(() => {
          spin += 0.45;
          skateboardMesh.rotation.z = spin;
          if (spin >= Math.PI * 2) {
            skateboardMesh.rotation.z = 0;
            clearInterval(flip);
          }
        }, 16);
        state.cash += 50;
        state.followers += 40;
        notify('Kickflip Trick Combo! +$50 & +40 Followers');
      }
    } else if (state.hasParachute && player.position.y > 12) {
      playerVel.y = -2.2;
      notify('Parachute Deployed! Gliding smoothly.');
    }
  }

  function toggleEnterVehicle() {
    if (state.inVehicle) {
      const v = state.inVehicle;
      player.position.set(v.mesh.position.x + 2.4, Math.max(0.4, v.mesh.position.y), v.mesh.position.z);
      player.visible = true;
      state.inVehicle = null;
      notify(`Exited ${v.spec.name}`);
      return;
    }
    let nearest = null;
    let best = 6.5;
    worldVehicles.forEach(v => {
      const d = v.mesh.position.distanceTo(player.position);
      if (d < best) {
        best = d;
        nearest = v;
      }
    });
    if (nearest) {
      state.inVehicle = nearest;
      state.onSkateboard = false;
      skateboardMesh.visible = false;
      player.visible = false;
      notify(`Driving ${nearest.spec.name} (${nearest.spec.category})`);
      if (nearest.spec.type === 'Emergency & Gov' && state.career === 'Freelancer') {
        addWanted(2);
      }
    } else {
      state.onSkateboard = !state.onSkateboard;
      skateboardMesh.visible = state.onSkateboard;
      notify(state.onSkateboard ? 'Equipped Skateboard! Tap Jump for Kickflips.' : 'Put away Skateboard.');
    }
  }

  function interactNearby() {
    for (const n of npcs) {
      if (n.mesh.position.distanceTo(player.position) < 2.8 && n.cash > 0) {
        state.cash += n.cash;
        notify(`Snatched wallet/purse! +$${n.cash}`);
        n.cash = 0;
        addWanted(1);
        return;
      }
    }

    for (const spot of worldData.landmarks) {
      const d = Math.hypot(player.position.x - spot.entryX, player.position.z - spot.entryZ);
      if (d < 8.5) {
        openLocationAction(spot);
        return;
      }
    }
    notify('Walk up to a glowing store door, bank, gym, or pedestrian to interact.');
  }

  function openLocationAction(spot) {
    if (spot.id === 'vice_wholesale') {
      if (state.cash >= 2) {
        state.cash -= 2;
        state.health = state.maxHealth;
        state.armor = 100;
        state.hasScuba = true;
        notify('Vice Wholesale (Costco): Bought $1.50 Hot Dog Combo + Bulk Armor + Scuba Gear!');
      }
    } else if (spot.id === 'leonida_club') {
      if (state.cash >= 150) {
        state.cash -= 150;
        spawnVehicleAt(285, spot.entryX + 10, spot.entryZ + 8, { color: 0xf97316 });
        notify('Leonida Club (Sam\'s): Bought Spy Gadgets, Bulk Ammo & unlocked a Forklift outside!');
      }
    } else if (spot.id === 'sunmart') {
      state.settings.shirtColor = state.settings.shirtColor === '#f8fafc' ? '#ec4899' : '#f8fafc';
      player.userData.shirtMat.color.set(state.settings.shirtColor);
      state.onSkateboard = true;
      skateboardMesh.visible = true;
      notify('SunMart Supercenter (Walmart): Swapped fresh outfit & grabbed a pro skateboard!');
    } else if (spot.id === 'bank') {
      const loot = 12500 + Math.floor(Math.random() * 15000);
      state.cash += loot;
      state.followers += 300;
      notify(`BANK VAULT HEIST COMPLETE! +$${loot.toLocaleString()}!`);
      addWanted(4);
    } else if (spot.id === 'gym') {
      state.stats.strength = Math.min(100, state.stats.strength + 8);
      state.stats.stamina = Math.min(100, state.stats.stamina + 8);
      notify(`Muscle Beach Workout! Strength: ${state.stats.strength} | Stamina: ${state.stats.stamina}`);
    } else if (spot.id === 'vice_customs') {
      if (state.inVehicle) {
        const colors = [0xef4444, 0x8b5cf6, 0x06b6d4, 0xfacc15, 0x10b981];
        const nextC = colors[Math.floor(Math.random() * colors.length)];
        state.inVehicle.mesh.userData.bodyMat.color.setHex(nextC);
        if (state.inVehicle.mesh.userData.spoiler) state.inVehicle.mesh.userData.spoiler.visible = true;
        if (state.inVehicle.mesh.userData.neonLight) state.inVehicle.mesh.userData.neonLight.intensity = 2.5;
        state.fuel = 100;
        notify('Vice Customs: Applied Metallic Paint, Spoiler, Neon Underglow & Full Turbo!');
      } else {
        notify('Drive a vehicle into Vice Customs to tune it!');
      }
    } else if (spot.id === 'casino') {
      const win = Math.random() > 0.45;
      if (win) {
        state.cash += 1500;
        notify('Diamond Casino Blackjack WIN! +$1,500');
      } else {
        state.cash = Math.max(0, state.cash - 300);
        notify('Diamond Casino: House won this hand (-$300).');
      }
    } else if (spot.id === 'police_hq') {
      state.career = 'Police Officer';
      notify('Hired as VCPD Police Officer! Wanted immunity active while on patrol.');
    } else if (spot.id === 'city_hall') {
      state.career = 'President';
      spawnVehicleAt(393, -160, -340);
      notify('Elected PRESIDENT OF LEONIDA! Air Force One is ready at Airport Island.');
    } else if (spot.id === 'wreck') {
      state.cash += 8500;
      notify('Scuba Shipwreck Treasure Found! +$8,500 Gold Doubloons!');
    } else if (spot.id === 'jail') {
      if (state.jailed) {
        state.jailed = false;
        player.position.set(-135, 0.4, 8);
        notify('JAILBREAK SUCCESS! Escaped Leonida County Jail!');
        addWanted(3);
      } else {
        notify('Leonida County Jail: Watch your wanted level or you\'ll end up inside.');
      }
    }
  }

  window.LeonidaAPI = {
    getState: () => state,
    getWeapons: () => WEAPONS,
    getVehicles: () => VEHICLE_CATALOG,
    equipWeapon: (idx) => {
      state.equippedWeaponIdx = idx;
      const w = WEAPONS[idx];
      player.userData.weaponMesh.visible = true;
      player.userData.weaponMesh.material.color.setHex(w.color);
      player.userData.weaponMesh.scale.z = w.len;
      notify(`Equipped: ${w.name} (${w.cat})`);
    },
    spawnVehicleById: (id) => {
      const v = spawnVehicleAt(id, player.position.x + 5, player.position.z + 5);
      notify(`Delivered: ${v.spec.name}`);
    },
    setCareer: (career) => {
      state.career = career;
      if (career === 'Contract Assassin') {
        const target = spawnNPC('target', player.position.x + 45, player.position.z - 45);
        state.activeContract = target;
        notify('Assassin Contract Accepted: Eliminate the red-shirt target nearby (+$5,000)!');
      } else if (career === 'Undercover Spy') {
        spawnVehicleAt(371, player.position.x + 6, player.position.z + 4, { color: 0x0f172a });
        notify('Spy Mode Active: Suppressed Pistol & Amphibious Spy Supercar deployed!');
      } else {
        notify(`Career switched to: ${career}`);
      }
    },
    updateSetting: (key, val) => {
      state.settings[key] = val;
      if (key === 'hat') player.userData.capGroup.visible = val;
      if (key === 'glasses') player.userData.glasses.visible = val;
      if (key === 'bag') player.userData.backpack.visible = val;
      if (key === 'shirtColor') player.userData.shirtMat.color.set(val);
      if (key === 'pantsColor') player.userData.pantsMat.color.set(val);
      if (key === 'character') {
        if (val === 'Lucia') {
          player.userData.capGroup.visible = false;
          player.userData.shirtMat.color.set('#ec4899');
          player.userData.pantsMat.color.set('#1e293b');
        } else if (val === 'Jason') {
          player.userData.capGroup.visible = true;
          player.userData.shirtMat.color.set('#f8fafc');
          player.userData.pantsMat.color.set('#4b5335');
        }
        notify(`Switched active character to ${val}`);
      }
      if (key === 'graphicsQuality') {
        renderer.shadowMap.enabled = val !== 'Performance';
        renderer.setPixelRatio(val === 'Ultra' ? Math.min(window.devicePixelRatio, 2) : 1.25);
      }
      saveGame();
    },
    jailAction: (mode) => {
      if (!state.jailed) return;
      if (mode === 'bail' && state.cash >= 500) {
        state.cash -= 500;
        state.jailed = false;
        state.wanted = 0;
        player.position.set(-135, 0.4, 8);
        notify('Paid $500 Bail — Released from Leonida County Jail.');
      } else {
        state.jailed = false;
        player.position.set(-135, 0.4, 8);
        addWanted(3);
        notify(mode === 'riot' ? 'Prison Riot Started! Escaped Jail!' : 'Cell Lockpicked! Escaped Jail!');
      }
    },
    saveGame
  };

  const miniCanvas = document.getElementById('minimap-canvas');
  const miniCtx = miniCanvas ? miniCanvas.getContext('2d') : null;

  function drawMiniMap() {
    if (!miniCtx) return;
    const w = miniCanvas.width;
    const h = miniCanvas.height;
    miniCtx.fillStyle = '#0369a1';
    miniCtx.fillRect(0, 0, w, h);

    const scale = 0.28;
    const cx = w / 2;
    const cy = h / 2;
    const px = state.inVehicle ? state.inVehicle.mesh.position.x : player.position.x;
    const pz = state.inVehicle ? state.inVehicle.mesh.position.z : player.position.z;

    miniCtx.fillStyle = '#3f6212';
    miniCtx.fillRect(cx + (-210 - px) * scale, cy + (-210 - pz) * scale, 420 * scale, 420 * scale);
    miniCtx.fillStyle = '#fde68a';
    miniCtx.fillRect(cx + (-200 - px) * scale, cy + (138 - pz) * scale, 400 * scale, 60 * scale);

    worldData.landmarks.forEach(s => {
      miniCtx.fillStyle = s.type === 'heist' ? '#facc15' : (s.type === 'store' ? '#38bdf8' : '#f472b6');
      miniCtx.beginPath();
      miniCtx.arc(cx + (s.entryX - px) * scale, cy + (s.entryZ - pz) * scale, 3.5, 0, Math.PI * 2);
      miniCtx.fill();
    });

    miniCtx.fillStyle = '#ffffff';
    miniCtx.beginPath();
    miniCtx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    miniCtx.fill();
  }

  let lastTime = performance.now();
  let worldClock = 10.5;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    worldClock = (worldClock + dt * 0.08) % 24;
    if (gfx && gfx.update) {
      gfx.update(dt, worldClock, state.settings.timeOverride, state.settings.springIntensity);
    } else {
      worldData.palmTrees.forEach((t, idx) => {
        t.rotation.z = Math.sin(now * 0.0015 + idx) * 0.035 * state.settings.springIntensity;
      });
    }

    let moveX = input.moveX;
    let moveY = input.moveY;
    if (keys['KeyW'] || keys['ArrowUp']) moveY = -1;
    if (keys['KeyS'] || keys['ArrowDown']) moveY = 1;
    if (keys['KeyA'] || keys['ArrowLeft']) moveX = -1;
    if (keys['KeyD'] || keys['ArrowRight']) moveX = 1;

    if (state.inVehicle) {
      const v = state.inVehicle;
      const gas = input.gas || moveY < -0.15;
      const brake = input.brake || moveY > 0.15;
      const steer = -moveX;

      if (gas && (!state.settings.fuelEnabled || state.fuel > 0)) {
        v.speed = Math.min(v.spec.maxSpeed, v.speed + v.spec.accel * dt);
        if (state.settings.fuelEnabled) state.fuel = Math.max(0, state.fuel - dt * 0.35);
      } else if (brake) {
        v.speed = Math.max(-v.spec.maxSpeed * 0.4, v.speed - v.spec.accel * 1.3 * dt);
      } else {
        v.speed *= Math.pow(0.25, dt);
      }

      if (Math.abs(v.speed) > 0.4) {
        v.yaw += steer * v.spec.turnSpeed * dt * Math.sign(v.speed);
      }

      v.mesh.rotation.y = v.yaw;
      v.mesh.position.x += Math.sin(v.yaw) * v.speed * dt;
      v.mesh.position.z += Math.cos(v.yaw) * v.speed * dt;

      const overWater = Math.abs(v.mesh.position.x) > 210 || Math.abs(v.mesh.position.z) > 210;
      if (v.spec.mode === 'amphibious') {
        if (overWater && !v.isAmphibiousWater) {
          v.isAmphibiousWater = true;
          notify('Amphibious Mode: Hydro-Jets Engaged!');
        } else if (!overWater && v.isAmphibiousWater) {
          v.isAmphibiousWater = false;
          notify('Land Mode: All-Wheel Drive Engaged!');
        }
      }

      if (v.spec.mode === 'heli' || v.spec.mode === 'plane') {
        if (gas) v.mesh.position.y = Math.min(95, v.mesh.position.y + 12 * dt);
        else if (brake) v.mesh.position.y = Math.max(0.4, v.mesh.position.y - 12 * dt);
        if (v.mesh.userData.rotor) v.mesh.userData.rotor.rotation.y += 22 * dt;
      }

      const spring = state.settings.springIntensity;
      v.mesh.userData.chassis.rotation.z = THREE.MathUtils.lerp(v.mesh.userData.chassis.rotation.z, -steer * 0.09 * spring, 10 * dt);
      v.mesh.userData.chassis.rotation.x = THREE.MathUtils.lerp(v.mesh.userData.chassis.rotation.x, (gas ? -0.04 : 0) * spring, 8 * dt);
      v.mesh.userData.wheels.forEach(w => { w.rotation.x += v.speed * dt * 1.8; });

      player.position.copy(v.mesh.position);
      camYaw = THREE.MathUtils.lerp(camYaw, v.yaw + Math.PI, 3.5 * dt);
    } else if (!state.jailed) {
      const speed = state.onSkateboard ? 15.5 : 8.2 + state.stats.stamina * 0.03;
      const inputMag = Math.min(1, Math.hypot(moveX, moveY));
      if (inputMag > 0.08) {
        const moveAngle = camYaw + Math.atan2(-moveX, -moveY);
        playerYaw = moveAngle;
        player.rotation.y = playerYaw;
        player.position.x += Math.sin(playerYaw) * speed * inputMag * dt;
        player.position.z += Math.cos(playerYaw) * speed * inputMag * dt;

        const stride = Math.sin(now * 0.012) * 0.65;
        player.userData.leftLeg.rotation.x = state.onSkateboard ? 0 : stride;
        player.userData.rightLeg.rotation.x = state.onSkateboard ? 0 : -stride;
        player.userData.leftArm.rotation.x = -stride * 0.7;
        player.userData.rightArm.rotation.x = stride * 0.7;
        springVelY += Math.cos(now * 0.024) * 0.25 * state.settings.springIntensity;
      } else {
        player.userData.leftLeg.rotation.x = 0;
        player.userData.rightLeg.rotation.x = 0;
      }

      playerVel.y -= 21 * dt;
      player.position.y += playerVel.y * dt;
      if (player.position.y <= 0.35) {
        player.position.y = 0.35;
        playerVel.y = 0;
        isGrounded = true;
      }

      springVelY += (-springOffsetY * 45 - springVelY * 6) * dt;
      springOffsetY += springVelY * dt;
      player.userData.hair.position.y = 1.85 + springOffsetY * 0.08;
      player.userData.backpack.position.y = 1.22 + springOffsetY * 0.1;

      const inDeepWater = Math.abs(player.position.x) > 212 || Math.abs(player.position.z) > 212;
      if (inDeepWater && !state.hasScuba) {
        state.oxygen = Math.max(0, state.oxygen - 12 * dt);
        if (state.oxygen <= 0) state.health -= 15 * dt;
      } else {
        state.oxygen = Math.min(100, state.oxygen + 20 * dt);
      }
    }

    npcs.forEach(n => {
      n.timer -= dt;
      if (n.role === 'cop' && state.wanted > 0) {
        const dx = player.position.x - n.mesh.position.x;
        const dz = player.position.z - n.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        n.dir = Math.atan2(dx, dz);
        n.mesh.rotation.y = n.dir;
        n.mesh.position.x += Math.sin(n.dir) * 6.8 * dt;
        n.mesh.position.z += Math.cos(n.dir) * 6.8 * dt;

        if (dist < 2.2 && !state.inVehicle && !state.jailed) {
          state.jailed = true;
          state.wanted = 0;
          player.position.set(-135, 0.35, -20);
          notify('BUSTED! Sent inside Leonida County Jail — Pick lock, start a riot, or pay $500 bail!');
        } else if (dist < 24 && Math.random() < 0.03) {
          state.health -= 4 * state.wanted;
        }
      } else {
        if (n.timer <= 0) {
          n.dir = Math.random() * Math.PI * 2;
          n.timer = 2 + Math.random() * 4;
        }
        n.mesh.rotation.y = n.dir;
        n.mesh.position.x += Math.sin(n.dir) * 2.2 * dt;
        n.mesh.position.z += Math.cos(n.dir) * 2.2 * dt;
      }
    });

    animals.forEach(a => {
      a.dir += 0.25 * dt;
      a.mesh.rotation.y = a.dir;
      a.mesh.position.x += Math.sin(a.dir) * 1.8 * dt;
      a.mesh.position.z += Math.cos(a.dir) * 1.8 * dt;
    });

    if (state.health <= 0) {
      state.health = state.maxHealth;
      state.wanted = 0;
      state.inVehicle = null;
      player.visible = true;
      player.position.set(18, 0.35, 18);
      state.cash = Math.max(0, state.cash - 250);
      notify('WASTED — Treated at Vice City Medical Center (-$250).');
    }

    if (state.wanted > 0) {
      state.wantedTimer -= dt;
      if (state.wantedTimer <= 0) {
        state.wanted = 0;
        notify('Escaped the police! Wanted level cleared.');
      }
    }

    const targetPos = state.inVehicle ? state.inVehicle.mesh.position : player.position;
    const dist = state.settings.cameraMode === 'first' ? 0.2 : (state.inVehicle ? 11.5 : 4.6);
    const height = state.settings.cameraMode === 'first' ? 1.75 : (state.inVehicle ? 3.8 : 2.15);
    const shoulderOffset = state.inVehicle || state.settings.cameraMode === 'first' ? 0 : 0.75;

    const camX = targetPos.x + Math.sin(camYaw) * dist + Math.cos(camYaw) * shoulderOffset;
    const camZ = targetPos.z + Math.cos(camYaw) * dist - Math.sin(camYaw) * shoulderOffset;
    const camY = targetPos.y + height + Math.sin(camPitch) * dist * 0.65;

    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 12 * dt);
    camera.lookAt(targetPos.x - Math.cos(camYaw) * shoulderOffset, targetPos.y + 1.45, targetPos.z + Math.sin(camYaw) * shoulderOffset);

    sunLight.position.set(targetPos.x + 90, 150, targetPos.z + 75);
    sunLight.target.position.copy(targetPos);
    sunLight.target.updateMatrixWorld();

    const cashEl = document.getElementById('hud-cash');
    if (cashEl) cashEl.textContent = `$${state.cash.toLocaleString()}`;
    const hpEl = document.getElementById('hud-health');
    if (hpEl) hpEl.style.width = `${Math.max(0, state.health)}%`;
    const starsEl = document.getElementById('hud-stars');
    if (starsEl) starsEl.textContent = '★'.repeat(state.wanted) + '☆'.repeat(5 - state.wanted);

    drawMiniMap();
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  requestAnimationFrame(animate);
})();
