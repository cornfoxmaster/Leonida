// characters.js - 3D Character, Vehicle, Skateboard & Wildlife Meshes
window.LeonidaEntities = window.LeonidaEntities || {};

window.LeonidaEntities.createCharacterMesh = function(opts = {}) {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skin || 0xd69e72, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirt || 0xf8fafc, roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pants || 0x4b5335, map: opts.camoMap || null, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: opts.shoes || 0x1e293b, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hair || 0x271910, roughness: 0.75 });
  const hatMat = new THREE.MeshStandardMaterial({ color: opts.hat || 0x64748b, roughness: 0.75 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.3), shirtMat);
  torso.position.y = 1.18;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.34), skinMat);
  head.position.y = 1.74;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.36), hairMat);
  hair.position.set(0, 1.85, -0.02);
  group.add(hair);

  const capGroup = new THREE.Group();
  const capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.36), hatMat);
  capCrown.position.set(0, 1.93, 0);
  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.22), hatMat);
  capBrim.position.set(0, 1.89, 0.22);
  capGroup.add(capCrown, capBrim);
  capGroup.visible = opts.hasHat !== false;
  group.add(capGroup);

  const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.06), new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.8, roughness: 0.1 }));
  glasses.position.set(0, 1.76, 0.17);
  glasses.visible = !!opts.hasGlasses;
  group.add(glasses);

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.22), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }));
  backpack.position.set(0, 1.22, -0.24);
  backpack.visible = !!opts.hasBag;
  group.add(backpack);

  const legGeo = new THREE.BoxGeometry(0.22, 0.78, 0.24);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.15, 0.45, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.15, 0.45, 0);
  rightLeg.castShadow = true;

  const shoeGeo = new THREE.BoxGeometry(0.24, 0.14, 0.34);
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.36, 0.05);
  leftLeg.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.36, 0.05);
  rightLeg.add(rightShoe);

  const armGeo = new THREE.BoxGeometry(0.17, 0.64, 0.17);
  const leftArm = new THREE.Mesh(armGeo, skinMat);
  leftArm.position.set(-0.38, 1.16, 0);
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, skinMat);
  rightArm.position.set(0.38, 1.16, 0);
  rightArm.castShadow = true;

  const weaponMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.8), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.2 }));
  weaponMesh.position.set(0, -0.26, 0.36);
  weaponMesh.visible = false;
  rightArm.add(weaponMesh);

  group.add(leftLeg, rightLeg, leftArm, rightArm);
  group.userData = { torso, head, hair, capGroup, glasses, backpack, leftLeg, rightLeg, leftArm, rightArm, weaponMesh, skinMat, shirtMat, pantsMat, shoeMat, hairMat, hatMat };
  return group;
};

window.LeonidaEntities.createVehicleMesh = function(spec, custom = {}) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: custom.color || spec.color, metalness: spec.mode === 'boat' ? 0.35 : 0.72, roughness: 0.22 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.1, transparent: true, opacity: 0.82 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const chassis = new THREE.Group();
  group.add(chassis);

  if (spec.mode === 'bike') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, spec.l * 0.78), bodyMat);
    frame.position.y = 0.68;
    frame.castShadow = true;
    chassis.add(frame);
    const wGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.18, 16);
    wGeo.rotateZ(Math.PI / 2);
    const fw = new THREE.Mesh(wGeo, wheelMat);
    fw.position.set(0, 0.36, spec.l * 0.36);
    const rw = new THREE.Mesh(wGeo, wheelMat);
    rw.position.set(0, 0.36, -spec.l * 0.36);
    group.add(fw, rw);
    group.userData = { chassis, wheels: [fw, rw], bodyMat };
    return group;
  }

  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h * 0.58, spec.l), bodyMat);
  lowerBody.position.y = spec.h * 0.45;
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  chassis.add(lowerBody);

  if (spec.mode !== 'boat') {
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.82, spec.h * 0.45, spec.l * 0.52), glassMat);
    cabin.position.set(0, spec.h * 0.92, -spec.l * 0.05);
    chassis.add(cabin);
  }
  if (spec.mode === 'plane') {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 1.4, 0.16, spec.l * 0.24), bodyMat);
    wing.position.set(0, spec.h * 0.55, 0.4);
    chassis.add(wing);
  }
  let rotor = null;
  if (spec.mode === 'heli') {
    rotor = new THREE.Mesh(new THREE.BoxGeometry(spec.l * 1.15, 0.08, 0.25), wheelMat);
    rotor.position.set(0, spec.h * 1.25, 0);
    chassis.add(rotor);
  }
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.92, 0.12, 0.32), bodyMat);
  spoiler.position.set(0, spec.h * 0.88, -spec.l * 0.45);
  spoiler.visible = !!custom.spoiler;
  chassis.add(spoiler);

  const neonLight = new THREE.PointLight(custom.neonColor || 0xec4899, custom.neon ? 2.2 : 0, 7);
  neonLight.position.set(0, 0.25, 0);
  chassis.add(neonLight);

  const wheels = [];
  if (spec.mode !== 'boat') {
    const r = spec.mode === 'tank' ? 0.55 : 0.42;
    const wGeo = new THREE.CylinderGeometry(r, r, 0.28, 16);
    wGeo.rotateZ(Math.PI / 2);
    [[-spec.w * 0.48, r, spec.l * 0.32], [spec.w * 0.48, r, spec.l * 0.32], [-spec.w * 0.48, r, -spec.l * 0.32], [spec.w * 0.48, r, -spec.l * 0.32]].forEach(p => {
      const w = new THREE.Mesh(wGeo, wheelMat);
      w.position.set(p[0], p[1], p[2]);
      group.add(w);
      wheels.push(w);
    });
  }
  group.userData = { chassis, wheels, rotor, spoiler, neonLight, bodyMat };
  return group;
};

window.LeonidaEntities.createSkateboardMesh = function() {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.88), new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.4 }));
  deck.position.y = 0.11;
  g.add(deck);
  return g;
};

window.LeonidaEntities.createWildlifeMesh = function(type) {
  const g = new THREE.Group();
  const color = type === 'gator' ? 0x2d4a22 : (type === 'shark' ? 0x475569 : (type === 'flamingo' ? 0xf472b6 : 0x5c4033));
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, type === 'gator' || type === 'shark' ? 2.3 : 0.9), new THREE.MeshStandardMaterial({ color, roughness: 0.65 }));
  body.position.y = 0.45;
  g.add(body);
  return g;
};
