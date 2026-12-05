// graphics.js — Leonida 3D Graphics Engine, Procedural PBR Textures, Sky/Weather & Spring/Jiggle Physics
window.LeonidaGraphics = (function () {
  'use strict';

  const textureCache = {};

  function createCanvasTexture(key, width, height, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
    if (textureCache[key]) return textureCache[key];
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, width, height);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isColor && THREE.SRGBColorSpace) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    textureCache[key] = tex;
    return tex;
  }

  // Procedural PBR Textures (Diffuse + Bump/Roughness)
  function buildProceduralMaterials() {
    // 1. Dappled Beach Sand & Gravel Boardwalk Path (Matches Screenshot Aesthetic)
    const sandTex = createCanvasTexture('sand_albedo', 512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#d7be92';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 18000; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = Math.random() * 2.2 + 0.5;
        const shade = Math.random();
        ctx.fillStyle = shade > 0.65 ? '#e7d3ad' : shade > 0.3 ? '#c4a878' : '#9c8359';
        ctx.fillRect(x, y, r, r);
      }
      // Subtle pebble & shell flecks
      for (let i = 0; i < 450; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? '#f5efe6' : '#7b6b53';
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 2.5 + 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 40, 40, true);

    const sandBump = createCanvasTexture('sand_bump', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const v = Math.floor(90 + Math.random() * 140);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    }, 40, 40, false);

    // 2. Weathered Wooden Boardwalk Planks
    const woodTex = createCanvasTexture('boardwalk_wood', 512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#7c5838';
      ctx.fillRect(0, 0, w, h);
      const planks = 8;
      const ph = h / planks;
      for (let p = 0; p < planks; p++) {
        const y0 = p * ph;
        const tone = 105 + Math.floor(Math.random() * 35);
        ctx.fillStyle = `rgb(${tone + 20}, ${Math.floor(tone * 0.72)}, ${Math.floor(tone * 0.45)})`;
        ctx.fillRect(0, y0 + 2, w, ph - 4);
        // Wood grain lines
        ctx.strokeStyle = 'rgba(42, 25, 12, 0.28)';
        ctx.lineWidth = 1.5;
        for (let g = 0; g < 10; g++) {
          ctx.beginPath();
          const gy = y0 + 4 + Math.random() * (ph - 8);
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(w * 0.33, gy + (Math.random() - 0.5) * 6, w * 0.66, gy + (Math.random() - 0.5) * 6, w, gy);
          ctx.stroke();
        }
        // Plank gap
        ctx.fillStyle = '#2d1c0e';
        ctx.fillRect(0, y0, w, 3);
      }
    }, 12, 60, true);

    // 3. Asphalt Highway & City Streets with Lane Markings
    const asphaltTex = createCanvasTexture('road_asphalt', 512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#282c34';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 14000; i++) {
        const v = 32 + Math.floor(Math.random() * 28);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      // Side white lines
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(18, 0, 8, h);
      ctx.fillRect(w - 26, 0, 8, h);
      // Center double yellow dashed/solid lines
      ctx.fillStyle = '#facc15';
      for (let y = 0; y < h; y += 64) {
        ctx.fillRect(w / 2 - 9, y + 8, 6, 40);
        ctx.fillRect(w / 2 + 3, y + 8, 6, 40);
      }
    }, 1, 18, true);

    // 4. Lush Tropical Grass & Grassrivers Wetlands
    const grassTex = createCanvasTexture('tropical_grass', 512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#3b6e34';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 16000; i++) {
        const g = 85 + Math.floor(Math.random() * 65);
        ctx.fillStyle = `rgb(${Math.floor(g * 0.52)}, ${g}, ${Math.floor(g * 0.42)})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 4);
      }
    }, 55, 55, true);

    // 5. Skyscraper & Store Facade Windows Texture
    const buildingTex = createCanvasTexture('building_glass', 512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, w, h);
      const cols = 8;
      const rows = 12;
      const cw = w / cols;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lit = Math.random() > 0.35;
          ctx.fillStyle = lit ? (Math.random() > 0.2 ? '#fef08a' : '#7dd3fc') : '#0f172a';
          ctx.fillRect(c * cw + 6, r * rh + 5, cw - 12, rh - 10);
        }
      }
    }, 2, 4, true);

    // 6. Camo Fabric Texture (Jason's Shorts)
    const camoTex = createCanvasTexture('camo_shorts', 256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#6b705c';
      ctx.fillRect(0, 0, w, h);
      const colors = ['#3f4238', '#a5a58d', '#582f0e', '#7f4f24'];
      for (let i = 0; i < 45; i++) {
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.ellipse(Math.random() * w, Math.random() * h, 18 + Math.random() * 25, 10 + Math.random() * 18, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 1, 1, true);

    return {
      sand: new THREE.MeshStandardMaterial({ map: sandTex, bumpMap: sandBump, bumpScale: 0.15, roughness: 0.88, metalness: 0.02 }),
      boardwalk: new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodTex, bumpScale: 0.12, roughness: 0.78, metalness: 0.05 }),
      asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.65, metalness: 0.08 }),
      grass: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.85, metalness: 0.02 }),
      swamp: new THREE.MeshStandardMaterial({ color: 0x2b3d26, roughness: 0.35, metalness: 0.15 }),
      skyscraper: new THREE.MeshStandardMaterial({ map: buildingTex, emissive: 0x1e293b, emissiveMap: buildingTex, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.6 }),
      concrete: new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.82, metalness: 0.05 }),
      warehouseSteel: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.75 }),
      camo: new THREE.MeshStandardMaterial({ map: camoTex, roughness: 0.85 }),
      water: new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0369a1,
        emissiveIntensity: 0.18,
        roughness: 0.14,
        metalness: 0.82,
        transparent: true,
        opacity: 0.9
      })
    };
  }

  // Spring / Jiggle Physics System (Vehicles, Characters, Palm Trees & Props)
  class JiggleSpringSystem {
    constructor() {
      this.springs = [];
      this.intensity = 1.0; // Adjustable from Settings (0.0 to 1.5)
    }

    register(object3D, options = {}) {
      const entry = {
        obj: object3D,
        baseRotX: object3D.rotation.x,
        baseRotZ: object3D.rotation.z,
        basePosY: object3D.position.y,
        velX: 0,
        velZ: 0,
        velY: 0,
        dispX: 0,
        dispZ: 0,
        dispY: 0,
        stiffness: options.stiffness || 110,
        damping: options.damping || 9,
        maxAngle: options.maxAngle || 0.25,
        windFactor: options.windFactor || 0
      };
      this.springs.push(entry);
      return entry;
    }

    impulse(entry, ix = 0, iy = 0, iz = 0) {
      if (!entry) return;
      entry.velX += ix * this.intensity;
      entry.velY += iy * this.intensity;
      entry.velZ += iz * this.intensity;
    }

    update(dt, time, windStrength = 0.2) {
      const clampedDt = Math.min(dt, 0.05);
      for (let i = 0; i < this.springs.length; i++) {
        const s = this.springs[i];
        if (!s.obj || !s.obj.parent) continue;

        const windForce = s.windFactor > 0
          ? Math.sin(time * 2.4 + s.obj.position.x * 0.15) * windStrength * s.windFactor * this.intensity
          : 0;

        const forceX = -s.stiffness * s.dispX - s.damping * s.velX + windForce;
        const forceZ = -s.stiffness * s.dispZ - s.damping * s.velZ + windForce * 0.7;
        const forceY = -s.stiffness * 1.4 * s.dispY - s.damping * s.velY;

        s.velX += forceX * clampedDt;
        s.velZ += forceZ * clampedDt;
        s.velY += forceY * clampedDt;

        s.dispX = THREE.MathUtils.clamp(s.dispX + s.velX * clampedDt, -s.maxAngle, s.maxAngle);
        s.dispZ = THREE.MathUtils.clamp(s.dispZ + s.velZ * clampedDt, -s.maxAngle, s.maxAngle);
        s.dispY = THREE.MathUtils.clamp(s.dispY + s.velY * clampedDt, -0.35, 0.35);

        s.obj.rotation.x = s.baseRotX + s.dispX * this.intensity;
        s.obj.rotation.z = s.baseRotZ + s.dispZ * this.intensity;
        s.obj.position.y = s.basePosY + s.dispY * this.intensity;
      }
    }
  }

  // Lighting, Day/Night Cycle & Weather Engine
  class AtmosphereEngine {
    constructor(scene, renderer, materials) {
      this.scene = scene;
      this.renderer = renderer;
      this.materials = materials;
      this.timeOfDay = 10.5; // Starts at bright golden Florida morning (matches screenshot)
      this.autoCycle = true;
      this.weather = 'sunny'; // 'sunny' | 'sunset' | 'night' | 'storm' | 'fog'
      this.windStrength = 0.25;

      this.hemiLight = new THREE.HemisphereLight(0xfffbeb, 0xd97706, 0.85);
      this.scene.add(this.hemiLight);

      this.sunLight = new THREE.DirectionalLight(0xfff3d6, 2.2);
      this.sunLight.position.set(160, 220, 140);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.width = 2048;
      this.sunLight.shadow.mapSize.height = 2048;
      this.sunLight.shadow.camera.near = 10;
      this.sunLight.shadow.camera.far = 650;
      const d = 160;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.0005;
      this.scene.add(this.sunLight);
      this.scene.add(this.sunLight.target);

      this.scene.fog = new THREE.FogExp2(0xbae6fd, 0.0011);
      this.scene.background = new THREE.Color(0x7dd3fc);

      // Rain Particle System
      this.rainCount = 2400;
      const rainGeo = new THREE.BufferGeometry();
      const rainPos = new Float32Array(this.rainCount * 3);
      for (let i = 0; i < this.rainCount; i++) {
        rainPos[i * 3] = (Math.random() - 0.5) * 180;
        rainPos[i * 3 + 1] = Math.random() * 70;
        rainPos[i * 3 + 2] = (Math.random() - 0.5) * 180;
      }
      rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
      const rainMat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.35, transparent: true, opacity: 0.65 });
      this.rainParticles = new THREE.Points(rainGeo, rainMat);
      this.rainParticles.visible = false;
      this.scene.add(this.rainParticles);
    }

    setQualityPreset(preset) {
      if (preset === 'performance') {
        this.sunLight.shadow.mapSize.set(1024, 1024);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
      } else if (preset === 'balanced') {
        this.sunLight.shadow.mapSize.set(2048, 2048);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      } else {
        this.sunLight.shadow.mapSize.set(2048, 2048);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
      }
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
    }

    applyMode(mode) {
      if (mode === 'auto') {
        this.autoCycle = true;
        return;
      }
      this.autoCycle = false;
      if (mode === 'morning') { this.timeOfDay = 10.5; this.weather = 'sunny'; }
      if (mode === 'sunset') { this.timeOfDay = 18.2; this.weather = 'sunset'; }
      if (mode === 'night') { this.timeOfDay = 23.0; this.weather = 'night'; }
      if (mode === 'storm') { this.timeOfDay = 15.0; this.weather = 'storm'; }
      if (mode === 'fog') { this.timeOfDay = 7.5; this.weather = 'fog'; }
    }

    update(dt, playerPos) {
      if (this.autoCycle) {
        this.timeOfDay = (this.timeOfDay + dt * 0.08) % 24;
      }

      // Follow player with directional shadow frustum so shadows stay crisp anywhere on the 4 islands
      if (playerPos) {
        this.sunLight.position.set(playerPos.x + 110, 175, playerPos.z + 95);
        this.sunLight.target.position.copy(playerPos);
        this.sunLight.target.updateMatrixWorld();
      }

      const isNight = this.timeOfDay < 5.5 || this.timeOfDay > 19.5;
      const isSunset = (this.timeOfDay >= 17.0 && this.timeOfDay <= 19.5) || (this.timeOfDay >= 5.5 && this.timeOfDay <= 7.0);

      if (this.weather === 'storm') {
        this.scene.background.setHex(0x1e293b);
        this.scene.fog.color.setHex(0x1e293b);
        this.scene.fog.density = 0.0042;
        this.sunLight.intensity = 0.55;
        this.hemiLight.intensity = 0.55;
        this.materials.asphalt.roughness = 0.14; // Wet mirror-like asphalt reflections
        this.materials.skyscraper.emissiveIntensity = 0.9;
        this.rainParticles.visible = true;
        this.windStrength = 0.95;
      } else if (this.weather === 'fog') {
        this.scene.background.setHex(0x94a3b8);
        this.scene.fog.color.setHex(0x94a3b8);
        this.scene.fog.density = 0.0065;
        this.sunLight.intensity = 0.9;
        this.hemiLight.intensity = 0.7;
        this.materials.asphalt.roughness = 0.55;
        this.rainParticles.visible = false;
        this.windStrength = 0.3;
      } else if (isNight) {
        this.scene.background.setHex(0x090d16);
        this.scene.fog.color.setHex(0x090d16);
        this.scene.fog.density = 0.0018;
        this.sunLight.color.setHex(0x6366f1);
        this.sunLight.intensity = 0.45;
        this.hemiLight.color.setHex(0x312e81);
        this.hemiLight.intensity = 0.5;
        this.materials.asphalt.roughness = 0.48;
        this.materials.skyscraper.emissiveIntensity = 1.15;
        this.rainParticles.visible = false;
        this.windStrength = 0.2;
      } else if (isSunset) {
        this.scene.background.setHex(0xfb7185);
        this.scene.fog.color.setHex(0xfda4af);
        this.scene.fog.density = 0.0014;
        this.sunLight.color.setHex(0xf97316);
        this.sunLight.intensity = 1.85;
        this.hemiLight.color.setHex(0xfecdd3);
        this.hemiLight.intensity = 0.85;
        this.materials.asphalt.roughness = 0.58;
        this.materials.skyscraper.emissiveIntensity = 0.65;
        this.rainParticles.visible = false;
        this.windStrength = 0.3;
      } else {
        // Bright Golden Tropical Florida Day (Matches Screenshot)
        this.scene.background.setHex(0x7dd3fc);
        this.scene.fog.color.setHex(0xbae6fd);
        this.scene.fog.density = 0.00095;
        this.sunLight.color.setHex(0xfff3d6);
        this.sunLight.intensity = 2.25;
        this.hemiLight.color.setHex(0xfffbeb);
        this.hemiLight.intensity = 0.9;
        this.materials.asphalt.roughness = 0.65;
        this.materials.skyscraper.emissiveIntensity = 0.2;
        this.rainParticles.visible = false;
        this.windStrength = 0.25;
      }

      // Animate Rain Streaks
      if (this.rainParticles.visible && playerPos) {
        this.rainParticles.position.set(playerPos.x, 0, playerPos.z);
        const pos = this.rainParticles.geometry.attributes.position.array;
        for (let i = 0; i < this.rainCount; i++) {
          pos[i * 3 + 1] -= 48 * dt;
          if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 65;
        }
        this.rainParticles.geometry.attributes.position.needsUpdate = true;
      }

      return { isNight, isSunset, timeOfDay: this.timeOfDay, weather: this.weather };
    }
  }

  return {
    buildProceduralMaterials,
    JiggleSpringSystem,
    AtmosphereEngine
  };
})();
