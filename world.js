// world.js — 4-Island Leonida Archipelago, Bridges, 3 Enterable Mega-Stores, Jail, Bank, Casino & Underwater Shipwrecks
window.LeonidaWorld = (function () {
  'use strict';

  function buildWorld(scene, materials, jiggleSystem) {
    const colliders = [];
    const interactables = [];
    const stuntRamps = [];
    const waterZones = [];
    const shipwrecks = [];
    const neonLights = [];

    function addBox(w, h, d, x, y, z, mat, solid = true, castShadow = true, receiveShadow = true) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      scene.add(mesh);
      if (solid) {
        colliders.push({
          minX: x - w / 2,
          maxX: x + w / 2,
          minY: y - h / 2,
          maxY: y + h / 2,
          minZ: z - d / 2,
          maxZ: z + d / 2,
          mesh
        });
      }
      return mesh;
    }

    function addInteractable(id, label, category, x, y, z, radius = 6, color = 0x22d3ee) {
      const ringGeo = new THREE.RingGeometry(1.4, 2.1, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, y + 0.08, z);
      scene.add(ring);

      const beaconGeo = new THREE.CylinderGeometry(0.18, 0.18, 8, 12);
      const beaconMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25 });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(x, y + 4, z);
      scene.add(beacon);

      const item = { id, label, category, x, y, z, radius, ring, beacon };
      interactables.push(item);
      return item;
    }

    function createSignBoard(text, bgColor, textColor, width = 16, height = 4) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, 500, 116);
      ctx.fillStyle = textColor;
      ctx.font = 'bold 46px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 256, 66);
      const tex = new THREE.CanvasTexture(canvas);
      const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: new THREE.Color(bgColor), emissiveIntensity: 0.35 });
      return new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.6), mat);
    }

    function spawnPalmTree(x, y, z, scale = 1.0) {
      const treeGroup = new THREE.Group();
      treeGroup.position.set(x, y, z);

      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.9 });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.48 * scale, 9.5 * scale, 8), trunkMat);
      trunk.position.y = 4.75 * scale;
      trunk.rotation.z = (Math.random() - 0.5) * 0.14;
      trunk.castShadow = true;
      treeGroup.add(trunk);

      const crown = new THREE.Group();
      crown.position.y = 9.3 * scale;
      const frondMat = new THREE.MeshStandardMaterial({ color: 0x2d6a2e, roughness: 0.7, side: THREE.DoubleSide });
      for (let i = 0; i < 7; i++) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(1.1 * scale, 4.8 * scale, 5), frondMat);
        frond.position.y = -0.4 * scale;
        frond.rotation.z = Math.PI / 2.6;
        frond.rotation.y = (i / 7) * Math.PI * 2;
        frond.castShadow = true;
        crown.add(frond);
      }
      treeGroup.add(crown);
      scene.add(treeGroup);

      // Hook canopy into Spring/Jiggle physics for tropical wind sway
      jiggleSystem.register(crown, { stiffness: 35, damping: 4, maxAngle: 0.16, windFactor: 0.45 });
      return treeGroup;
    }

    // =========================================================================
    // 0. INFINITE TURQUOISE OCEAN & SEAFLOOR
    // =========================================================================
    const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), materials.water);
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.y = -0.6;
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);

    const seabedMesh = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), materials.sand);
    seabedMesh.rotation.x = -Math.PI / 2;
    seabedMesh.position.y = -14;
    scene.add(seabedMesh);

    // =========================================================================
    // 1. ISLAND 1: MAIN ISLAND (VICE CITY / LEONIDA HUB)
    // Center: (0, 0, 0) | Size: 520 x 520
    // =========================================================================
    addBox(520, 2, 520, 0, -1, 0, materials.grass, false, false, true);
    // South Coast Sandy Beach & Boardwalk Strip (Player Spawn Zone)
    addBox(520, 2.05, 110, 0, -0.98, 205, materials.sand, false, false, true);
    // Wooden Boardwalk (Matches Screenshot Boardwalk Bar Scene)
    addBox(460, 0.35, 16, 0, 0.15, 178, materials.boardwalk, false, false, true);

    // Beach Bars & Tiki Huts along South Boardwalk
    for (let bx = -140; bx <= 140; bx += 70) {
      addBox(14, 4.5, 10, bx, 2.25, 164, materials.boardwalk, true);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(10.5, 3.2, 6), materials.sand);
      roof.position.set(bx, 6.0, 164);
      roof.castShadow = true;
      scene.add(roof);
      const barSign = createSignBoard('OCEAN TIKI BAR', '#ec4899', '#ffffff', 10, 2.2);
      barSign.position.set(bx, 4.8, 169.3);
      scene.add(barSign);
    }

    // Dappled Palm Tree Groves along the Boardwalk & Beaches
    for (let px = -220; px <= 220; px += 18) {
      if (Math.abs(px) % 36 !== 0) {
        spawnPalmTree(px + (Math.random() - 0.5) * 4, 0, 189 + (Math.random() - 0.5) * 5, 0.95 + Math.random() * 0.35);
      }
      spawnPalmTree(px + (Math.random() - 0.5) * 6, 0, 152 + (Math.random() - 0.5) * 5, 1.0 + Math.random() * 0.3);
    }

    // Road Network on Main Island
    addBox(480, 0.12, 22, 0, 0.05, 130, materials.asphalt, false, false, true); // Ocean Drive
    addBox(480, 0.12, 22, 0, 0.05, 0, materials.asphalt, false, false, true);   // Central Boulevard
    addBox(480, 0.12, 24, 0, 0.05, -145, materials.asphalt, false, false, true); // North Mega-Store Highway
    addBox(22, 0.12, 460, 0, 0.05, -15, materials.asphalt, false, false, true);  // North-South Interstate
    addBox(22, 0.12, 340, -140, 0.05, -10, materials.asphalt, false, false, true); // West Industrial Ave
    addBox(22, 0.12, 340, 140, 0.05, -10, materials.asphalt, false, false, true);  // East Downtown Ave

    // -------------------------------------------------------------------------
    // THREE ENTERABLE MEGA-STORES (Walk-In Interiors along North Highway z = -195)
    // -------------------------------------------------------------------------
    function buildMegaStore(name, sublabel, x, z, wallColor, signBg, signText, categoryId) {
      const W = 68, H = 16, D = 54;
      // Floor
      addBox(W, 0.2, D, x, 0.1, z, materials.concrete, false, false, true);
      // Back, Left, Right walls & Roof (Front z + D/2 has wide open automatic glass entrance)
      addBox(W, H, 1.5, x, H / 2, z - D / 2, materials.warehouseSteel, true);
      addBox(1.5, H, D, x - W / 2, H / 2, z, materials.warehouseSteel, true);
      addBox(1.5, H, D, x + W / 2, H / 2, z, materials.warehouseSteel, true);
      addBox(W, 1.2, D, x, H, z, materials.warehouseSteel, true);
      // Front header above wide entrance
      addBox(W, 6, 1.5, x, H - 3, z + D / 2, new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.5 }), true);

      const banner = createSignBoard(`${name} — ${sublabel}`, signBg, signText, 38, 4.5);
      banner.position.set(x, H - 2.8, z + D / 2 + 1.0);
      scene.add(banner);

      // Interior Pallet Racks & Shopping Aisles
      for (let ax = -22; ax <= 22; ax += 11) {
        addBox(3.2, 8.5, 28, x + ax, 4.25, z - 4, materials.warehouseSteel, true);
      }
      // Checkout Lanes near entrance
      for (let cx = -18; cx <= 18; cx += 12) {
        addBox(2.2, 1.4, 5, x + cx, 0.7, z + 18, materials.concrete, true);
      }

      addInteractable(categoryId, `Shop / Hold Up: ${name}`, 'megastore', x, 0.2, z + 12, 8, 0x38bdf8);
    }

    // 1. VICE WHOLESALE (Costco-Style Warehouse)
    buildMegaStore('VICE WHOLESALE', '$1.50 HOT DOG & BULK GEAR', -155, -195, 0x1d4ed8, '#dc2626', '#ffffff', 'store_costco');
    // 2. LEONIDA CLUB (Sam's Club-Style Warehouse)
    buildMegaStore('LEONIDA CLUB', 'SPY TECH, AMMO & FORKLIFTS', 0, -195, 0x0369a1, '#0284c7', '#ffffff', 'store_sams');
    // 3. SUNMART SUPERCENTER (Walmart-Style Mega-Store)
    buildMegaStore('SUNMART SUPERCENTER', 'CLOTHES, SWORDS & BIKES', 155, -195, 0x1e40af, '#facc15', '#1e3a8a', 'store_walmart');

    // -------------------------------------------------------------------------
    // DOWNTOWN CORE: SKYSCRAPERS, CITY HALL, BANK, POLICE HQ & HOSPITAL
    // -------------------------------------------------------------------------
    const towerCoords = [
      { x: 55, z: -45, w: 28, h: 95, d: 28 },
      { x: 95, z: -45, w: 24, h: 120, d: 24 },
      { x: 55, z: -95, w: 30, h: 80, d: 26 },
      { x: -55, z: -45, w: 26, h: 88, d: 26 },
      { x: 95, z: 45, w: 26, h: 72, d: 26 }
    ];
    towerCoords.forEach(t => addBox(t.w, t.h, t.d, t.x, t.h / 2, t.z, materials.skyscraper, true));

    // Vice City Bank (Heist Vault Location)
    addBox(36, 18, 32, -55, 9, -95, materials.concrete, true);
    const bankSign = createSignBoard('VICE CITY BANK — VAULT', '#065f46', '#fde047', 26, 4);
    bankSign.position.set(-55, 14, -78.6);
    scene.add(bankSign);
    addInteractable('heist_bank', 'Breach Vice City Bank Vault ($50,000)', 'heist', -55, 0, -74, 7, 0xfacc15);

    // City Hall (President / Government Career Hub)
    addBox(40, 20, 30, 55, 10, 45, materials.concrete, true);
    const govSign = createSignBoard('LEONIDA CITY HALL & CAPITOL', '#1e3a8a', '#ffffff', 28, 4);
    govSign.position.set(55, 15, 60.4);
    scene.add(govSign);
    addInteractable('career_gov', 'Apply: Government / Run for President', 'career', 55, 0, 65, 7, 0x60a5fa);

    // Vice City Police HQ
    addBox(32, 14, 28, -55, 7, 45, materials.concrete, true);
    const pdSign = createSignBoard('VICE CITY POLICE DEPT (VCPD)', '#1d4ed8', '#ffffff', 24, 3.6);
    pdSign.position.set(-55, 11, 59.4);
    scene.add(pdSign);
    addInteractable('career_police', 'Join VCPD Police Force / On-Duty', 'career', -55, 0, 64, 7, 0x3b82f6);

    // Vice City Medical Center (Hospital Respawn)
    addBox(36, 16, 28, 185, 8, 45, materials.concrete, true);
    const hospSign = createSignBoard('VICE MEDICAL CENTER (+)', '#dc2626', '#ffffff', 26, 3.8);
    hospSign.position.set(185, 12, 59.4);
    scene.add(hospSign);
    addInteractable('hospital_heal', 'Emergency Medical Treatment ($100)', 'service', 185, 0, 64, 7, 0xf87171);

    // -------------------------------------------------------------------------
    // WEST INDUSTRIAL: LEONIDA COUNTY JAIL, VICE CUSTOMS, AMMU-NATION & MAFIA DOCKS
    // -------------------------------------------------------------------------
    // Leonida County Jail (Interior Cell Block for Busted Escape!)
    const jx = -195, jz = -45;
    addBox(46, 0.2, 46, jx, 0.1, jz, materials.concrete, false);
    addBox(46, 14, 1.5, jx, 7, jz - 23, materials.warehouseSteel, true);
    addBox(1.5, 14, 46, jx - 23, 7, jz, materials.warehouseSteel, true);
    addBox(1.5, 14, 46, jx + 23, 7, jz, materials.warehouseSteel, true);
    addBox(16, 14, 1.5, jx - 15, 7, jz + 23, materials.warehouseSteel, true);
    addBox(16, 14, 1.5, jx + 15, 7, jz + 23, materials.warehouseSteel, true);
    const jailSign = createSignBoard('LEONIDA COUNTY JAIL', '#334155', '#f87171', 26, 4);
    jailSign.position.set(jx, 12, jz + 24);
    scene.add(jailSign);
    addInteractable('jail_escape', 'Jail Breakout: Lockpick / Evidence / Bail', 'jail', jx, 0.2, jz, 8, 0xf97316);

    // Vice Customs Car Tuning Garage
    addBox(28, 10, 24, -195, 5, 35, materials.warehouseSteel, true);
    const customsSign = createSignBoard('VICE CUSTOMS — CAR TUNING', '#7e22ce', '#facc15', 22, 3.5);
    customsSign.position.set(-195, 8.5, 47.4);
    scene.add(customsSign);
    addInteractable('vice_customs', 'Open Vice Customs Tuning Shop', 'customs', -195, 0, 53, 8, 0xc084fc);

    // Ammu-Nation & Blade Armory
    addBox(22, 9, 18, -195, 4.5, 90, materials.concrete, true);
    const gunSign = createSignBoard('AMMU-NATION (28 WEAPONS)', '#991b1b', '#fde047', 20, 3.2);
    gunSign.position.set(-195, 7.5, 99.4);
    scene.add(gunSign);
    addInteractable('ammu_nation', 'Browse 28 Swords, Blades & Guns', 'weapons', -195, 0, 104, 7, 0xef4444);

    // 24/7 Mini-Mart & Gas Station
    addBox(20, 8, 16, -95, 4, 105, materials.concrete, true);
    const martSign = createSignBoard('24/7 MINI-MART & GAS', '#ea580c', '#ffffff', 18, 3);
    martSign.position.set(-95, 6.8, 113.4);
    scene.add(martSign);
    addInteractable('mini_mart', 'Buy Snacks / Refuel / Hold Up Cashier', 'shop', -95, 0, 118, 7, 0xfb923c);

    // Diamond Casino & Neon Nightclub (South-East Coast)
    addBox(36, 16, 30, 185, 8, 115, materials.skyscraper, true);
    const casinoSign = createSignBoard('DIAMOND CASINO & NIGHTCLUB', '#be185d', '#fde047', 28, 4);
    casinoSign.position.set(185, 13, 130.4);
    scene.add(casinoSign);
    addInteractable('casino_club', 'Play Blackjack / Slots & Nightclub', 'casino', 185, 0, 136, 7, 0xf472b6);

    // Muscle Beach Outdoor Gym (South Boardwalk)
    addInteractable('muscle_gym', 'Muscle Beach Gym (Boost Strength & Stamina)', 'gym', 85, 0.2, 178, 7, 0x34d399);

    // Grassrivers Everglades Swamp (Northwest Corner)
    addBox(120, 0.3, 110, -190, 0.1, -115, materials.swamp, false);
    addInteractable('swamp_airboat', 'Grassrivers Swamp (Alligators & Airboats)', 'swamp', -180, 0.2, -105, 8, 0x4ade80);

    // =========================================================================
    // BRIDGE TO ISLAND 2 (MANSION & RESORT ISLAND)
    // =========================================================================
    addBox(20, 1.5, 220, 0, 2.5, 370, materials.asphalt, true);

    // =========================================================================
    // 2. ISLAND 2: MANSION & RESORT ISLAND (South: z = 560)
    // =========================================================================
    addBox(220, 2, 180, 0, -1, 560, materials.grass, false);
    addBox(235, 1.8, 195, 0, -1.1, 560, materials.sand, false);
    // Luxury Mafia Boss & Player Safehouse Mansion
    addBox(48, 14, 34, 0, 7, 565, materials.concrete, true);
    const mansionSign = createSignBoard('STARFISH MANSION & MAFIA HQ', '#854d0e', '#fef08a', 30, 4);
    mansionSign.position.set(0, 12, 582.4);
    scene.add(mansionSign);
    addInteractable('mansion_hub', 'Safehouse Penthouse / Mafia Turf Wars', 'mafia', 0, 0, 588, 8, 0xfacc15);
    for (let i = -80; i <= 80; i += 25) spawnPalmTree(i, 0, 625, 1.15);

    // =========================================================================
    // 3. ISLAND 3: SMUGGLER'S KEY (Tropical Atoll — East: x = 520, z = 420)
    // =========================================================================
    addBox(150, 2, 150, 520, -1, 420, materials.sand, false);
    addBox(115, 2.1, 115, 520, -0.95, 420, materials.grass, false);
    // Lighthouse & Smuggler Stash
    const lighthouse = new THREE.Mesh(new THREE.CylinderGeometry(3, 5, 34, 12), materials.concrete);
    lighthouse.position.set(545, 17, 395);
    lighthouse.castShadow = true;
    scene.add(lighthouse);
    addInteractable('smuggler_stash', 'Smuggler's Key Contraband Crate ($15,000)', 'heist', 515, 0, 425, 8, 0x2dd4bf);
    for (let i = 460; i <= 580; i += 24) spawnPalmTree(i, 0, 465, 1.1);

    // =========================================================================
    // 4. ISLAND 4: AIRPORT & AIRBASE ISLAND (North: x = 0, z = -560)
    // =========================================================================
    addBox(300, 2, 220, 0, -1, -560, materials.grass, false);
    // Commercial & Air Force One Runway
    addBox(240, 0.25, 34, 0, 0.12, -550, materials.asphalt, false);
    // Hangars
    addBox(44, 18, 36, -65, 9, -605, materials.warehouseSteel, true);
    addBox(44, 18, 36, 65, 9, -605, materials.warehouseSteel, true);
    const airSign = createSignBoard('LEONIDA INTL AIRPORT & AIRBASE', '#0f172a', '#38bdf8', 34, 4.2);
    airSign.position.set(0, 14, -622);
    scene.add(airSign);
    addInteractable('airport_hangar', 'Summon Jet / Air Force One / Parachute', 'airport', 0, 0, -595, 9, 0x38bdf8);

    // =========================================================================
    // MEGA STUNT RAMPS & UNDERWATER SUNKEN SHIPWRECKS
    // =========================================================================
    function createStuntRamp(x, z, rotY = 0) {
      const rampGeo = new THREE.BoxGeometry(12, 1.2, 22);
      const ramp = new THREE.Mesh(rampGeo, materials.boardwalk);
      ramp.position.set(x, 2.4, z);
      ramp.rotation.y = rotY;
      ramp.rotation.x = -0.24;
      ramp.castShadow = true;
      scene.add(ramp);
      stuntRamps.push({ x, z, radius: 11, boostY: 16, boostForward: 28 });
    }
    createStuntRamp(40, 178, 0);        // South Beach Boardwalk Stunt Ramp
    createStuntRamp(0, 255, 0);         // Bridge Launch Ramp
    createStuntRamp(500, 430, -0.7);    // Smuggler's Key Stunt Ramp

    // Underwater Sunken Shipwreck (East Ocean x = 350, z = 120)
    const wreckHull = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 36), materials.boardwalk);
    wreckHull.position.set(350, -11.5, 120);
    wreckHull.rotation.z = 0.35;
    scene.add(wreckHull);
    shipwrecks.push({ x: 350, y: -11, z: 120, looted: false, value: 25000 });
    addInteractable('scuba_wreck', 'Dive Sunken Shipwreck Treasure ($25,000)', 'scuba', 350, -0.4, 120, 14, 0x06b6d4);

    function update(dt, time, isNight) {
      oceanMesh.position.y = -0.6 + Math.sin(time * 1.6) * 0.12;
      for (let i = 0; i < interactables.length; i++) {
        const item = interactables[i];
        item.ring.rotation.z = time * 1.2;
        item.beacon.material.opacity = isNight ? 0.45 : 0.22;
      }
    }

    return {
      colliders,
      interactables,
      stuntRamps,
      shipwrecks,
      jailCoords: { x: jx, y: 0.5, z: jz },
      hospitalCoords: { x: 185, y: 0.5, z: 72 },
      spawnCoords: { x: 0, y: 0.5, z: 178 }, // South Boardwalk Bar (Screenshot Match)
      update
    };
  }

  return { buildWorld };
})();
