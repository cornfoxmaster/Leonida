// weapons_vehicles.js - 28 Weapons Arsenal & ~400 Vehicle Catalog
window.LeonidaEntities = window.LeonidaEntities || {};

window.LeonidaEntities.WEAPONS = [
  { id: 'katana', name: 'Katana', cat: 'Blades', dmg: 85, range: 3.2, rate: 0.35, auto: false, silent: true, color: 0xe2e8f0, len: 1.35 },
  { id: 'dual_katana', name: 'Dual Katanas', cat: 'Blades', dmg: 115, range: 3.3, rate: 0.28, auto: false, silent: true, color: 0xf8fafc, len: 1.35 },
  { id: 'machete', name: 'Machete', cat: 'Blades', dmg: 75, range: 2.7, rate: 0.38, auto: false, silent: true, color: 0x94a3b8, len: 0.95 },
  { id: 'broadsword', name: 'Broadsword', cat: 'Blades', dmg: 95, range: 3.4, rate: 0.48, auto: false, silent: true, color: 0xcbd5e1, len: 1.45 },
  { id: 'cutlass', name: 'Pirate Cutlass', cat: 'Blades', dmg: 80, range: 2.9, rate: 0.36, auto: false, silent: true, color: 0xfbbf24, len: 1.1 },
  { id: 'tomahawk', name: 'Tactical Tomahawk', cat: 'Blades', dmg: 72, range: 2.5, rate: 0.32, auto: false, silent: true, color: 0x334155, len: 0.75 },
  { id: 'fire_axe', name: 'Fire Axe', cat: 'Blades', dmg: 90, range: 2.9, rate: 0.52, auto: false, silent: true, color: 0xdc2626, len: 1.05 },
  { id: 'chainsaw', name: 'Chainsaw', cat: 'Blades', dmg: 140, range: 2.6, rate: 0.12, auto: true, silent: false, color: 0xf97316, len: 1.15 },
  { id: 'knife', name: 'Combat Knife', cat: 'Melee', dmg: 55, range: 2.1, rate: 0.22, auto: false, silent: true, color: 0x64748b, len: 0.45 },
  { id: 'switchblade', name: 'Switchblade', cat: 'Melee', dmg: 50, range: 2.0, rate: 0.18, auto: false, silent: true, color: 0x94a3b8, len: 0.4 },
  { id: 'karambit', name: 'Karambit', cat: 'Melee', dmg: 65, range: 2.1, rate: 0.2, auto: false, silent: true, color: 0x1e293b, len: 0.42 },
  { id: 'knuckles', name: 'Brass Knuckles', cat: 'Melee', dmg: 45, range: 1.8, rate: 0.2, auto: false, silent: true, color: 0xeab308, len: 0.25 },
  { id: 'bat', name: 'Baseball Bat', cat: 'Melee', dmg: 60, range: 2.6, rate: 0.4, auto: false, silent: true, color: 0xb45309, len: 0.9 },
  { id: 'crowbar', name: 'Crowbar', cat: 'Melee', dmg: 62, range: 2.5, rate: 0.38, auto: false, silent: true, color: 0xef4444, len: 0.85 },
  { id: 'pistol', name: '9mm Pistol', cat: 'Pistols', dmg: 34, range: 55, rate: 0.24, auto: false, silent: false, color: 0x1f2937, len: 0.35, driveBy: true },
  { id: 'spy_pistol', name: 'Suppressed Spy Pistol', cat: 'Pistols', dmg: 48, range: 65, rate: 0.22, auto: false, silent: true, color: 0x0f172a, len: 0.52, driveBy: true },
  { id: 'deagle', name: 'Desert Eagle', cat: 'Pistols', dmg: 78, range: 65, rate: 0.42, auto: false, silent: false, color: 0xd1d5db, len: 0.42, driveBy: true },
  { id: 'micro_smg', name: 'Micro-SMG', cat: 'SMGs', dmg: 24, range: 50, rate: 0.08, auto: true, silent: false, color: 0x111827, len: 0.45, driveBy: true },
  { id: 'mp5', name: 'MP5 Tactical SMG', cat: 'SMGs', dmg: 30, range: 65, rate: 0.09, auto: true, silent: false, color: 0x1e293b, len: 0.65, driveBy: true },
  { id: 'tommy', name: 'Mafia Tommy Gun', cat: 'SMGs', dmg: 35, range: 62, rate: 0.095, auto: true, silent: false, color: 0x78350f, len: 0.82, driveBy: true },
  { id: 'pump_shotgun', name: 'Pump Shotgun', cat: 'Shotguns', dmg: 110, range: 28, rate: 0.75, auto: false, silent: false, color: 0x374151, len: 0.95, pellets: 6 },
  { id: 'auto_shotgun', name: 'Combat Auto-Shotgun', cat: 'Shotguns', dmg: 95, range: 30, rate: 0.32, auto: true, silent: false, color: 0x111827, len: 0.92, pellets: 5 },
  { id: 'ak47', name: 'AK-47 Rifle', cat: 'Rifles', dmg: 44, range: 95, rate: 0.11, auto: true, silent: false, color: 0x92400e, len: 0.95 },
  { id: 'm4', name: 'M4 Carbine', cat: 'Rifles', dmg: 42, range: 105, rate: 0.095, auto: true, silent: false, color: 0x1f2937, len: 0.9 },
  { id: 'sniper', name: 'Heavy Sniper Rifle', cat: 'Snipers', dmg: 180, range: 220, rate: 1.1, auto: false, silent: true, color: 0x064e3b, len: 1.3 },
  { id: 'rpg', name: 'RPG Rocket Launcher', cat: 'Heavy', dmg: 350, range: 160, rate: 1.6, auto: false, silent: false, color: 0x3f6212, len: 1.35, explosive: true },
  { id: 'grenade_launcher', name: 'Grenade Launcher', cat: 'Heavy', dmg: 240, range: 110, rate: 0.85, auto: false, silent: false, color: 0x374151, len: 0.85, explosive: true },
  { id: 'minigun', name: 'Vulcan Minigun', cat: 'Heavy', dmg: 38, range: 115, rate: 0.045, auto: true, silent: false, color: 0x18181b, len: 1.25 }
];

window.LeonidaEntities.VEHICLE_CATALOG = (() => {
  const classes = [
    { type: 'Supercar', count: 55, speed: 58, accel: 34, turn: 2.5, w: 2.1, h: 1.15, l: 4.5, mode: 'car' },
    { type: 'Muscle', count: 48, speed: 50, accel: 30, turn: 2.3, w: 2.05, h: 1.28, l: 4.7, mode: 'car' },
    { type: 'Sports Coupe', count: 45, speed: 52, accel: 29, turn: 2.45, w: 2.0, h: 1.22, l: 4.4, mode: 'car' },
    { type: 'Sedan & Luxury', count: 42, speed: 42, accel: 22, turn: 2.1, w: 2.05, h: 1.42, l: 4.8, mode: 'car' },
    { type: 'SUV & Offroad', count: 40, speed: 40, accel: 21, turn: 2.0, w: 2.2, h: 1.75, l: 4.9, mode: 'car' },
    { type: 'Pickup & Van', count: 34, speed: 37, accel: 19, turn: 1.9, w: 2.25, h: 1.85, l: 5.2, mode: 'car' },
    { type: 'Commercial & Forklift', count: 24, speed: 28, accel: 14, turn: 1.6, w: 2.5, h: 2.7, l: 6.8, mode: 'car' },
    { type: 'Emergency & Gov', count: 22, speed: 51, accel: 31, turn: 2.4, w: 2.1, h: 1.48, l: 4.8, mode: 'car' },
    { type: 'Motorcycle', count: 42, speed: 54, accel: 36, turn: 3.1, w: 0.85, h: 1.15, l: 2.2, mode: 'bike' },
    { type: 'Bicycle & E-Scooter', count: 14, speed: 24, accel: 18, turn: 3.4, w: 0.65, h: 1.05, l: 1.75, mode: 'bike' },
    { type: 'Amphibious Boat-Car', count: 4, speed: 56, accel: 33, turn: 2.5, w: 2.15, h: 1.2, l: 4.6, mode: 'amphibious' },
    { type: 'Speedboat & Yacht', count: 14, speed: 46, accel: 24, turn: 2.0, w: 2.6, h: 1.4, l: 6.2, mode: 'boat' },
    { type: 'Airboat', count: 4, speed: 38, accel: 22, turn: 2.4, w: 2.3, h: 1.6, l: 4.5, mode: 'boat' },
    { type: 'Helicopter', count: 8, speed: 52, accel: 26, turn: 2.2, w: 2.6, h: 2.8, l: 7.5, mode: 'heli' },
    { type: 'Plane & Air Force One', count: 6, speed: 78, accel: 32, turn: 1.6, w: 9.5, h: 3.2, l: 10.5, mode: 'plane' },
    { type: 'Military Tank', count: 2, speed: 26, accel: 15, turn: 1.5, w: 3.2, h: 2.4, l: 6.6, mode: 'tank' }
  ];
  const prefixes = ['Vapid', 'Grotti', 'Pfister', 'Pegassi', 'Bravado', 'Declasse', 'Benefactor', 'Imponte', 'Invetero', 'Dinka', 'Nagasaki', 'Buckingham', 'HVY', 'Leonida'];
  const suffixes = ['GT', 'RS', 'Custom', 'V8', 'Turbo', 'Neon', 'Vice', 'X', 'Pro', 'Black', 'Sport', 'GTX', 'R', 'S'];
  const palette = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xec4899, 0xf8fafc, 0x111827, 0x06b6d4, 0xf97316, 0x84cc16, 0xe11d48];
  const list = [];
  let idx = 1;
  classes.forEach(cls => {
    for (let i = 0; i < cls.count; i++) {
      let name = `${prefixes[(idx + i) % prefixes.length]} ${cls.type.split(' ')[0]} ${suffixes[i % suffixes.length]}`;
      let color = palette[(idx * 7 + i) % palette.length];
      if (cls.mode === 'amphibious') {
        name = i === 0 ? 'Spy Hydro-Supercar' : `Aqua-Viper Boat-Car ${i + 1}`;
        color = i === 0 ? 0x0f172a : 0x06b6d4;
      } else if (cls.type === 'Emergency & Gov') {
        name = i % 3 === 0 ? 'VCPD Interceptor' : (i % 3 === 1 ? 'SWAT Enforcer' : 'Secret Service SUV');
        color = i % 3 === 0 ? 0x1e293b : 0x090d16;
      } else if (cls.mode === 'plane' && i === 0) {
        name = 'Air Force One (President Jet)';
        color = 0xf8fafc;
      } else if (cls.type === 'Bicycle & E-Scooter') {
        name = i < 5 ? `Vice E-Scooter ${i + 1}` : `BMX Cruiser ${i - 4}`;
        color = i < 5 ? 0x22c55e : 0xfacc15;
      }
      list.push({ id: idx++, name, category: cls.type, mode: cls.mode, maxSpeed: cls.speed + (i % 6), accel: cls.accel, turnSpeed: cls.turn, w: cls.w, h: cls.h, l: cls.l, color });
    }
  });
  return list;
})();
