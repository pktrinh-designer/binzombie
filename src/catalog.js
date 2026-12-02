// 150 weapons, 150 active skills, and 40 evolving zombie species for BINZOMBIE

const RAW_WEAPONS = [
  // --- TIER 1 (Starter & Light Weapons: 1-10) ---
  ['rusty_carbine', 'Rusty Carbine', 'AR', 1, '#38bdf8', 13, 0.18, 950, 1, 0.065, 0, 0, 20, 1.25, 65, 4, 14, false, null, 'Súng trường khởi đầu gọn nhẹ'],
  ['scrap_smg', 'Scrap SMG', 'SMG', 1, '#60a5fa', 9, 0.095, 920, 1, 0.13, 0, 0, 34, 1.15, 40, 3.4, 12, false, null, 'Tiểu liên bắn nhanh tầm gần'],
  ['sawed_off', 'Sawed-Off SG', 'SG', 1, '#fb923c', 11, 0.66, 860, 5, 0.34, 0, 0, 6, 1.35, 200, 3.8, 20, false, null, 'Shotgun nòng ngắn 5 viên'],
  ['bolt_marksman', 'Bolt Marksman', 'Sniper', 1, '#a78bfa', 38, 0.62, 1450, 1, 0.015, 2, 0, 8, 1.35, 160, 4.8, 18, false, null, 'Súng trường bắn tỉa xuyên 2 mục tiêu'],
  ['spark_pistol', 'Spark Arc', 'Tesla', 1, '#7dd3fc', 16, 0.24, 1050, 1, 0.05, 0, 0, 16, 1.05, 70, 4.4, 15, false, 'shock', 'Đạn điện làm tê nhẹ zombie'],
  ['ember_carbine', 'Ember Carbine', 'Pyro', 1, '#f97316', 14, 0.19, 940, 1, 0.07, 0, 0, 24, 1.2, 65, 4.2, 15, false, 'burn', 'Đạn cháy gây bỏng mục tiêu'],
  ['frost_pistol', 'Frost Shard', 'Cryo', 1, '#67e8f9', 15, 0.22, 980, 1, 0.05, 0, 0, 20, 1.15, 70, 4.2, 14, false, 'cryo', 'Bắn mảnh băng làm chậm zombie'],
  ['vanguard_ar', 'Vanguard AR', 'AR', 1, '#38bdf8', 17, 0.15, 1020, 1, 0.05, 0, 0, 28, 1.15, 85, 4.2, 15, false, null, 'Súng trường tiêu chuẩn cân bằng'],
  ['viper_mp5', 'Viper MP5', 'SMG', 1, '#34d399', 11, 0.085, 970, 1, 0.11, 0, 0, 38, 1.1, 48, 3.6, 13, false, null, 'Tiểu liên cơ động cao'],
  ['spore_launcher', 'Spore Popper', 'Launcher', 1, '#a3e635', 28, 0.55, 780, 1, 0.04, 0, 56, 10, 1.4, 150, 6, 18, false, 'acid', 'Phóng lựu axit nổ lan nhẹ'],

  // --- TIER 2 (Tactical Weapons: 11-20) ---
  ['pulse_rifle', 'Pulse Rifle', 'AR', 2, '#0ea5e9', 22, 0.135, 1100, 1, 0.04, 1, 0, 32, 1.1, 95, 4.4, 16, false, null, 'Súng trường xung lực xuyên 1 mục tiêu'],
  ['hellfire_sg', 'Hellfire SG', 'SG', 2, '#fb923c', 14, 0.58, 920, 7, 0.28, 0, 0, 8, 1.25, 240, 4, 22, false, null, 'Shotgun 7 viên đẩy lùi cực mạnh'],
  ['vector_neon', 'Vector Neon', 'SMG', 2, '#2dd4bf', 13, 0.068, 1040, 1, 0.1, 0, 0, 45, 1.05, 50, 3.6, 14, false, null, 'Tốc độ xả đạn siêu nhanh'],
  ['gauss_sniper', 'Gauss Sniper', 'Sniper', 2, '#c084fc', 62, 0.68, 1650, 1, 0.008, 4, 0, 7, 1.35, 210, 5.2, 20, true, null, 'Tia Gauss xuyên 4 zombie'],
  ['cryo_cannon', 'Cryo Cannon', 'Cryo', 2, '#22d3ee', 20, 0.22, 920, 2, 0.12, 0, 42, 24, 1.25, 95, 5, 17, false, 'cryo', 'Pháo băng nổ lan làm đông chậm đàn quái'],
  ['pyro_grenadier', 'Pyro Grenadier', 'Launcher', 2, '#ef4444', 44, 0.62, 800, 1, 0.05, 0, 78, 8, 1.45, 210, 6.5, 21, false, 'burn', 'Súng phóng lựu lửa nổ diện rộng'],
  ['phantom_m4', 'Phantom M4', 'AR', 2, '#818cf8', 24, 0.125, 1140, 1, 0.035, 1, 0, 34, 1.05, 95, 4.4, 16, false, null, 'Súng trường chiến thuật chính xác cao'],
  ['striker_sg', 'Striker Auto-SG', 'SG', 2, '#f59e0b', 12, 0.34, 930, 5, 0.26, 0, 0, 12, 1.3, 180, 3.8, 19, false, null, 'Shotgun liên thanh 5 viên'],
  ['tesla_arc', 'Tesla Arc Gun', 'Tesla', 2, '#38bdf8', 25, 0.2, 1200, 1, 0.04, 2, 0, 24, 1.15, 90, 4.8, 17, true, 'shock', 'Tia hồ quang điện xuyên 2 mục tiêu'],
  ['acid_sprayer', 'Acid Sprayer', 'Pyro', 2, '#84cc16', 14, 0.1, 880, 2, 0.16, 0, 30, 44, 1.25, 55, 4.4, 15, false, 'acid', 'Phun tia axit ăn mòn liên tục'],

  // --- TIER 3 (Heavy Combat Weapons: 21-30) ---
  ['obsidian_ak', 'Obsidian AK', 'AR', 3, '#f43f5e', 31, 0.13, 1160, 1, 0.045, 1, 0, 36, 1.1, 115, 4.6, 17, false, null, 'Sát thương mỗi viên cực gắt'],
  ['hurricane_smg', 'Hurricane SMG', 'SMG', 3, '#38bdf8', 16, 0.06, 1080, 1, 0.12, 0, 0, 56, 1.1, 55, 3.8, 15, false, null, 'Cơn bão đạn tiểu liên 56 viên'],
  ['magma_scatter', 'Magma Scatter', 'SG', 3, '#ea580c', 17, 0.52, 950, 8, 0.3, 0, 28, 8, 1.25, 250, 4.2, 23, false, 'burn', 'Shotgun dung nham 8 viên nổ lửa'],
  ['volt_railgun', 'Volt Railgun', 'Rail', 3, '#a855f7', 82, 0.66, 1750, 1, 0.005, 5, 0, 7, 1.35, 220, 5.5, 22, true, 'shock', 'Tia điện từ xuyên 5 mục tiêu'],
  ['nova_minigun', 'Nova Minigun', 'Minigun', 3, '#4ade80', 18, 0.072, 1120, 1, 0.11, 0, 44, 64, 1.4, 65, 4.8, 18, false, null, 'Súng máy Plasma 64 viên nổ lan'],
  ['frostbite_sg', 'Frostbite SG', 'SG', 3, '#67e8f9', 16, 0.5, 940, 7, 0.27, 1, 0, 9, 1.2, 220, 4.2, 21, false, 'cryo', 'Shotgun băng giá xuyên 1 mục tiêu'],
  ['plasma_mortar', 'Plasma Mortar', 'Launcher', 3, '#c084fc', 58, 0.65, 840, 1, 0.04, 0, 96, 8, 1.4, 240, 7, 22, false, null, 'Cối plasma nổ bán kính cực rộng'],
  ['hyperion_burst', 'Hyperion Twin', 'AR', 3, '#60a5fa', 22, 0.14, 1180, 2, 0.07, 1, 0, 38, 1.1, 85, 4.3, 17, false, null, 'Bắn song song 2 tia năng lượng'],
  ['venom_blaster', 'Venom Blaster', 'Pyro', 3, '#a3e635', 26, 0.16, 1020, 1, 0.06, 1, 48, 30, 1.2, 90, 5, 18, false, 'acid', 'Đạn nọc độc nổ lan & xuyên'],
  ['cyclone_minigun', 'Cyclone Rotary', 'Minigun', 3, '#fbbf24', 17, 0.058, 1140, 1, 0.13, 0, 0, 75, 1.45, 70, 4.4, 19, false, null, 'Nòng xoay tốc độ 17 viên/giây'],

  // --- TIER 4 (High-Tech / Mythic Arsenal: 31-40) ---
  ['titan_heavy_ar', 'Titan Heavy AR', 'AR', 4, '#fbbf24', 42, 0.125, 1220, 1, 0.035, 2, 0, 40, 1.1, 130, 5, 18, false, null, 'Súng trường hạng nặng xuyên 2'],
  ['dragonbreath_sg', 'Dragonbreath SG', 'SG', 4, '#f97316', 21, 0.48, 980, 9, 0.31, 1, 35, 9, 1.25, 270, 4.4, 24, false, 'burn', 'Shotgun hơi thở rồng 9 viên cháy nổ'],
  ['ion_piercer', 'Ion Piercer', 'Rail', 4, '#38bdf8', 105, 0.6, 1850, 1, 0.004, 7, 0, 8, 1.3, 240, 6, 23, true, 'shock', 'Tia Ion xuyên thủng 7 zombie'],
  ['gatling_vulcan', 'Gatling Vulcan', 'Minigun', 4, '#f97316', 22, 0.055, 1180, 1, 0.12, 1, 32, 85, 1.45, 75, 4.6, 20, false, 'burn', 'Vulcan 85 viên đạn lửa xuyên'],
  ['meteor_cannon', 'Meteor Cannon', 'Launcher', 4, '#ef4444', 82, 0.62, 900, 1, 0.03, 0, 118, 8, 1.4, 280, 7.5, 24, false, 'burn', 'Pháo thiên thạch hủy diệt bầy quái'],
  ['thunder_blunder', 'Thunder Flak', 'SG', 4, '#7dd3fc', 20, 0.46, 1020, 8, 0.26, 2, 0, 10, 1.2, 260, 4.5, 22, false, 'shock', 'Shotgun sấm sét 8 viên xuyên 2'],
  ['chrono_rifle', 'Chrono Rifle', 'AR', 4, '#22d3ee', 34, 0.11, 1260, 1, 0.03, 2, 36, 42, 1.0, 105, 4.6, 18, false, 'cryo', 'Súng trường lượng tử làm chậm & nổ'],
  ['crimson_lance', 'Crimson Lance', 'Rail', 4, '#fb7185', 118, 0.64, 1900, 1, 0.004, 8, 42, 7, 1.35, 250, 6.2, 24, true, null, 'Thương ánh sáng đỏ xuyên 8 & nổ'],
  ['storm_shredder', 'Storm Shredder', 'SMG', 4, '#4ade80', 22, 0.05, 1200, 1, 0.1, 1, 0, 72, 1.05, 65, 4.2, 17, false, null, 'Tiểu liên siêu thanh 20 viên/giây'],
  ['antimatter_rpg', 'Antimatter RPG', 'Launcher', 4, '#e879f9', 96, 0.68, 940, 1, 0.02, 0, 132, 6, 1.45, 310, 8, 25, false, null, 'Tên lửa phản vật chất nổ cực đại'],

  // --- TIER 5 (Omega Endgame Superweapons: 41-50) ---
  ['apex_war_rifle', 'Apex War-Rifle', 'AR', 5, '#fde047', 52, 0.105, 1320, 2, 0.05, 2, 0, 48, 1.0, 135, 5, 20, false, null, 'Siêu súng trường 2 tia xuyên phá'],
  ['doomsday_double', 'Doomsday SG', 'SG', 5, '#f43f5e', 26, 0.42, 1060, 11, 0.29, 2, 40, 10, 1.15, 310, 4.6, 26, false, 'burn', 'Shotgun 11 viên hủy diệt mọi thứ trước mặt'],
  ['starbreaker', 'Starbreaker Beam', 'Rail', 5, '#fde047', 155, 0.56, 2050, 1, 0.002, 10, 56, 9, 1.25, 280, 6.8, 26, true, 'shock', 'Tia phá sao xuyên 10 quái & nổ lan'],
  ['quantum_shredder', 'Quantum Minigun', 'Minigun', 5, '#38bdf8', 27, 0.048, 1260, 2, 0.13, 1, 34, 100, 1.35, 75, 4.6, 21, false, 'shock', 'Minigun 100 viên 2 tia plasma'],
  ['void_flak', 'Void Flak Cannon', 'SG', 5, '#c084fc', 28, 0.45, 1080, 9, 0.24, 3, 45, 10, 1.2, 290, 5, 24, false, null, 'Pháo mảnh Hư Không xuyên 3 & nổ'],
  ['aether_rail', 'Aether Twin-Rail', 'Rail', 5, '#a855f7', 110, 0.52, 1950, 2, 0.03, 8, 0, 10, 1.25, 240, 5.8, 25, true, null, 'Bắn song song 2 tia railgun xuyên 8'],
  ['infinity_gatling', 'Infinity Gatling', 'Minigun', 5, '#f59e0b', 30, 0.045, 1280, 1, 0.1, 2, 46, 120, 1.35, 85, 5, 22, false, 'burn', '120 viên đạn lửa xuyên & nổ liên hoàn'],
  ['astral_oblit', 'Astral Obliterator', 'Rail', 5, '#f472b6', 185, 0.62, 2150, 1, 0.001, 14, 75, 8, 1.3, 300, 7.2, 28, true, null, 'Tia hủy diệt tối thượng xuyên 14 quái'],
  ['omega_sovereign', 'Omega Sovereign', 'AR', 5, '#4ade80', 48, 0.09, 1380, 3, 0.075, 3, 36, 54, 0.95, 125, 5, 21, false, 'cryo', 'Tam tia băng giá liên thanh siêu cấp'],
  ['apocalypse_core', 'Apocalypse Core', 'Launcher', 5, '#ffffff', 135, 0.52, 1040, 2, 0.06, 1, 145, 12, 1.3, 320, 8, 28, false, 'burn', 'Vũ khí tối thượng bắn 2 lõi nổ tận thế'],
];

// 100 additional weapons: 20 distinct designs across tiers 6–10.
const EXTRA_WEAPON_NAMES = [
  'Harbor Warden', 'Greenwake', 'BenRock Prototype', 'Quarantine Bell', 'Emberline',
  'Royal Decree', 'Westwind', 'Aklovic Breaker', 'Slime Eater', 'Cinder Marshal',
  'Moonlit Anchor', 'Glass Tempest', 'Black Buoy', 'Dawn Patrol', 'Iron Regent',
  'Tide Splitter', 'Last Lighthouse', 'Crownfall', 'Deep Current', 'Beacon Zero',
];
const EXTRA_WEAPON_STYLES = [
  { category: 'AR', rate: 0.15 }, { category: 'SMG', rate: 0.095 },
  { category: 'SG', rate: 0.48 }, { category: 'Sniper', rate: 0.58 },
  { category: 'Tesla', rate: 0.22 }, { category: 'Cryo', rate: 0.24 },
  { category: 'Pyro', rate: 0.2 }, { category: 'Launcher', rate: 0.46 },
  { category: 'Minigun', rate: 0.075 }, { category: 'Rail', rate: 0.54 },
];
const EXTRA_WEAPON_COLORS = ['#38bdf8', '#2dd4bf', '#fb923c', '#c084fc', '#67e8f9'];

for (let i = 0; i < 100; i++) {
  const tier = 6 + Math.floor(i / 20);
  const model = i % 20;
  const styleIndex = model % EXTRA_WEAPON_STYLES.length;
  const style = EXTRA_WEAPON_STYLES[styleIndex];
  const scale = tier - 5;
  const damage = 33 + scale * 15 + (model % 5) * 4;
  const pellets = styleIndex === 2 ? 6 + Math.floor(scale / 2) : styleIndex === 8 ? 2 : 1;
  const pierce = styleIndex === 3 || styleIndex === 9 ? scale : styleIndex === 0 ? Math.floor(scale / 2) : 0;
  const splash = styleIndex === 7 ? 34 + tier * 7 : styleIndex === 2 ? 0 : styleIndex === 9 ? 24 : 0;
  const magazine = styleIndex === 8 ? 70 + scale * 8 : styleIndex === 2 ? 6 + scale : styleIndex === 3 || styleIndex === 9 ? 5 : 28 + scale * 4;
  const effect = styleIndex === 4 ? 'shock' : styleIndex === 5 ? 'cryo' : styleIndex === 6 ? 'burn' : styleIndex === 7 ? 'acid' : null;
  RAW_WEAPONS.push([
    `aklovic_arm_${String(i + 1).padStart(3, '0')}`,
    `${EXTRA_WEAPON_NAMES[model]} Mk-${tier}`,
    style.category, tier, EXTRA_WEAPON_COLORS[scale - 1], damage,
    +(style.rate * (1 - (scale - 1) * 0.025) * (1 + (model % 3) * 0.04)).toFixed(3),
    1080 + tier * 62 + (model % 4) * 35, pellets,
    styleIndex === 2 ? 0.26 : styleIndex === 1 || styleIndex === 8 ? 0.09 : 0.035,
    pierce, splash, magazine, +(1.05 + (model % 4) * 0.12).toFixed(2),
    82 + tier * 12, 4 + (model % 4), 16 + Math.floor(tier / 2),
    styleIndex === 5 || styleIndex === 9, effect,
    `Vũ khí tiếp tế AKLOVIC cấp ${tier}, thiết kế ${model + 1}/20.`,
  ]);
}

export const WEAPON_CATALOG = RAW_WEAPONS.map((w, idx) => ({
  id: w[0],
  index: idx + 1,
  name: w[1],
  category: w[2],
  tier: w[3],
  color: w[4],
  damage: w[5],
  fireRate: w[6],
  bulletSpeed: w[7],
  pellets: w[8],
  spread: w[9],
  pierce: w[10],
  splashRadius: w[11],
  magSize: w[12],
  reloadTime: w[13],
  knockback: w[14],
  bulletRadius: w[15],
  muzzleSize: w[16],
  isBeam: w[17],
  effect: w[18],
  shortDesc: w[19],
}));

export const WEAPON_DEFS = Object.fromEntries(WEAPON_CATALOG.map((w) => [w.id, w]));

// --- 10 Active Skills (Player equips up to 4 max in SPACE, Q, E, R slots) ---
export const SKILL_CATALOG = [
  { id: 'dash', name: 'Lướt Ảo', icon: '⚡', cooldown: 2.5, desc: 'Lướt nhanh bất tử thoáng chốc, né đòn và tạo sóng nổ khi nâng cấp.' },
  { id: 'emp', name: 'Xung EMP', icon: '💥', cooldown: 8.5, desc: 'Phóng xung điện diện rộng làm choáng, đẩy lùi zombie và hủy đạn địch.' },
  { id: 'turret', name: 'Tháp AI', icon: '🤖', cooldown: 14, desc: 'Triển khai tháp pháo tự động khóa mục tiêu bắn yểm trợ.' },
  { id: 'orbital', name: 'Quỹ Đạo', icon: '☄️', cooldown: 15, desc: 'Gọi loạt tia laser vệ tinh giáng xuống vị trí con trỏ chuột.' },
  { id: 'blackhole', name: 'Hố Đen', icon: '🌀', cooldown: 13, desc: 'Tạo hố đen hút toàn bộ zombie gần con trỏ vào tâm và nghiền nát trong 3.2s.' },
  { id: 'blade_storm', name: 'Bão Kiếm', icon: '⚔️', cooldown: 11, desc: 'Triệu hồi 6 lưỡi kiếm plasma xoay quanh người chém nát zombie trong 5s.' },
  { id: 'cryo_nova', name: 'Bão Băng', icon: '❄️', cooldown: 12, desc: 'Đóng băng hoàn toàn toàn bộ zombie xung quanh trong 3s và làm chậm kéo dài.' },
  { id: 'hellfire_ring', name: 'Vòng Lửa', icon: '🔥', cooldown: 10, desc: 'Kích nổ vòng lửa địa ngục quanh người, thiêu đốt và rải hồ lửa.' },
  { id: 'chrono_field', name: 'Ngưng Đọng', icon: '⏳', cooldown: 15, desc: 'Làm chậm zombie 70% trong 4.5s đồng thời tăng mạnh tốc chạy & tốc bắn.' },
  { id: 'med_beacon', name: 'Trạm Nano', icon: '💉', cooldown: 16, desc: 'Thả trạm hồi phục Nano tồn tại 6s, liên tục hồi máu và nạp giáp cho cả đội.' },
];

const EXTRA_SKILL_FAMILIES = [
  { effect: 'dash', name: 'Lướt Tia Chớp', icon: '⚡', cooldown: 8, damage: 28, radius: 115, duration: 0.2, desc: 'Lướt né đòn và gây sát thương khi băng qua kẻ địch.' },
  { effect: 'emp', name: 'Xung Phá Sóng', icon: '💥', cooldown: 12, damage: 72, radius: 220, duration: 1.4, desc: 'Gây sát thương điện, choáng diện rộng và dọn đạn địch.' },
  { effect: 'turret', name: 'Tháp Canh Aklovic', icon: '🤖', cooldown: 18, damage: 22, radius: 0, duration: 10, desc: 'Đặt một tháp tự động bắn zombie gần nhất.' },
  { effect: 'orbital', name: 'Pháo Hiệu Hoàng Gia', icon: '☄️', cooldown: 19, damage: 100, radius: 115, duration: 0, desc: 'Gọi các tia pháo quỹ đạo xuống điểm ngắm.' },
  { effect: 'blackhole', name: 'Hố Triều Hắc Ám', icon: '🌀', cooldown: 17, damage: 62, radius: 190, duration: 3, desc: 'Tạo vùng hút và nghiền nát zombie tại điểm ngắm.' },
  { effect: 'blade_storm', name: 'Bão Lưỡi Cưa', icon: '⚔️', cooldown: 15, damage: 34, radius: 108, duration: 4, desc: 'Triệu hồi lưỡi năng lượng xoay quanh người.' },
  { effect: 'cryo_nova', name: 'Sương Giá Biển Tây', icon: '❄️', cooldown: 16, damage: 58, radius: 270, duration: 2.5, desc: 'Đóng băng, làm chậm và gây sát thương quanh người.' },
  { effect: 'hellfire_ring', name: 'Vòng Lửa Aklo', icon: '🔥', cooldown: 14, damage: 90, radius: 215, duration: 4, desc: 'Thiêu đốt và đẩy lùi bầy zombie quanh người.' },
  { effect: 'chrono_field', name: 'Màn Chậm Thời Gian', icon: '⏳', cooldown: 20, damage: 0, radius: 320, duration: 4, desc: 'Làm chậm chiến trường và tăng nhịp chiến đấu.' },
  { effect: 'med_beacon', name: 'Tổ Ong Y Tế', icon: '💉', cooldown: 21, damage: 0, radius: 145, duration: 6, desc: 'Tạo vùng hồi máu và giáp cho đồng đội.' },
  { effect: 'shield_burst', name: 'Khiên Xung Kích', icon: '🛡️', cooldown: 16, damage: 24, radius: 180, duration: 2, desc: 'Nạp giáp và đẩy lùi zombie ở cự ly gần.' },
  { effect: 'chain_surge', name: 'Tia Điện Dây Chuyền', icon: '🔗', cooldown: 13, damage: 58, radius: 265, duration: 0, desc: 'Điện giật lần lượt nhiều zombie gần điểm ngắm.' },
  { effect: 'pulse_heal', name: 'Xung Hồi Phục', icon: '💚', cooldown: 18, damage: 0, healing: 54, radius: 250, duration: 0, desc: 'Hồi máu tức thời cho cả đội trong vùng.' },
  { effect: 'overdrive', name: 'Động Cơ Quá Tải', icon: '🚀', cooldown: 20, damage: 32, radius: 0, duration: 5, desc: 'Tăng tốc chạy, tốc bắn và tạo xung đẩy lùi.' },
];

for (let familyIndex = 0; familyIndex < EXTRA_SKILL_FAMILIES.length; familyIndex++) {
  const family = EXTRA_SKILL_FAMILIES[familyIndex];
  for (let rank = 1; rank <= 10; rank++) {
    const sequence = familyIndex * 10 + rank;
    const multiplier = +(0.7 + rank * 0.13).toFixed(2);
    const damage = Math.round(family.damage * multiplier);
    const radius = Math.round(family.radius * (0.78 + rank * 0.055));
    const duration = +(family.duration * (0.72 + rank * 0.055)).toFixed(1);
    const healing = family.healing ? Math.round(family.healing * multiplier) : 0;
    const cooldown = Math.max(5, +(family.cooldown - rank * 0.35).toFixed(1));
    SKILL_CATALOG.push({
      id: `skill_${String(sequence).padStart(3, '0')}`,
      name: `${family.name} Bậc ${rank}`,
      icon: family.icon,
      effect: family.effect,
      rank,
      tier: rank,
      cooldown,
      damage,
      healing,
      radius,
      duration,
      power: multiplier,
      strikes: 2 + Math.ceil(rank / 2),
      desc: `${family.desc} Chỉ số bậc ${rank}: ${damage ? `${damage} sát thương, ` : ''}${healing ? `${healing} hồi máu, ` : ''}${radius ? `bán kính ${radius}, ` : ''}${duration ? `thời lượng ${duration}s, ` : ''}hồi chiêu ${cooldown}s.`,
    });
  }
}

export const SKILL_DEFS = Object.fromEntries(SKILL_CATALOG.map((s) => [s.id, s]));

const CHARACTER_ROWS = [
  ['bamin', 'BaMin', 'nam', '🧭', '#38bdf8', 'Bình tĩnh, luôn dẫn đường cho cả đội.', 'Cựu hoa tiêu bến cảng, thuộc từng con phố phía tây.', 'Bước Chân Gió Biển', { speedMult: 1.1 }, 'skill_001'],
  ['jesas', 'Jesas', 'nam', '🧪', '#34d399', 'Tò mò và hay đùa ngay cả lúc nguy cấp.', 'Từng phụ BenRock chế tạo lõi điện chống nhiễm.', 'Mạch Điện Tỉnh Táo', { critChance: 0.09 }, 'skill_011'],
  ['monkeytype', 'MonkeyType', 'nam', '⌨️', '#f59e0b', 'Nhanh trí, nói nhanh và phản ứng còn nhanh hơn.', 'Chuyên viên liên lạc, sửa radio bằng bất cứ thứ gì nhặt được.', 'Thao Tác Siêu Tốc', { fireRateMult: 0.92 }, 'skill_021'],
  ['gongcha', 'GongCha', 'nam', '🎯', '#a78bfa', 'Ít nói, quan sát kỹ trước khi hành động.', 'Xạ thủ canh gác ngọn hải đăng khi đàn xác sống tràn tới.', 'Mắt Hải Đăng', { critChance: 0.07, bulletSpeedMult: 1.1 }, 'skill_031'],
  ['bigman', 'BigMan', 'nam', '🛡️', '#fb923c', 'Vui tính, luôn đứng chắn trước đồng đội.', 'Kỹ sư cầu cảng với bộ giáp tự hàn từ thép tàu.', 'Khung Thép Cảng', { maxHp: 25 }, 'skill_041'],
  ['gohan', 'GoHan', 'nam', '⚔️', '#f43f5e', 'Quyết đoán, không bỏ lại ai phía sau.', 'Cựu đội trưởng cứu hộ của thành phố AKLOVIC.', 'Đường Kiếm Cứu Hộ', { damageMult: 1.07 }, 'skill_051'],
  ['ginechi', 'Ginechi', 'nam', '❄️', '#67e8f9', 'Kiên nhẫn và rất giỏi giữ bình tĩnh.', 'Nhà khí tượng học, tận dụng sương lạnh làm chậm bầy đàn.', 'Hơi Lạnh Kỷ Luật', { reloadMult: 0.9 }, 'skill_061'],
  ['moonnice', 'MoonNice', 'nam', '🔥', '#e879f9', 'Lạc quan, thường biến sợ hãi thành quyết tâm.', 'Người giữ lò sưởi của khu tị nạn phía nam.', 'Ánh Lửa Hy Vọng', { maxShield: 18 }, 'skill_071'],
  ['glokvic', 'Glokvic', 'nam', '⏳', '#94a3b8', 'Nghiêm nghị, tính toán mọi đường lui.', 'Kỹ thuật viên đồng hồ đã giúp BenRock hiệu chỉnh máy chiến đấu.', 'Nhịp Độ Chính Xác', { speedMult: 1.05, damageMult: 1.04 }, 'skill_081'],
  ['tsukiko', 'Tsukiko', 'nữ', '🌙', '#c084fc', 'Trầm lặng, giàu lòng trắc ẩn.', 'Bác sĩ trực đêm đầu tiên phát hiện chất nhầy biết cử động.', 'Y Thuật Ánh Trăng', { maxHp: 15 }, 'skill_091'],
  ['aria', 'Aria', 'nữ', '🎼', '#22d3ee', 'Tự tin, truyền nhịp chiến đấu cho đội.', 'Nghệ sĩ đường phố dùng âm thanh để đánh lạc hướng zombie.', 'Nhịp Sóng Cộng Hưởng', { fireRateMult: 0.94 }, 'skill_101'],
  ['freya', 'Freya', 'nữ', '🦅', '#4ade80', 'Táo bạo, thích tìm lối đi ít người chọn.', 'Trinh sát hoàng gia, biết mọi cổng phụ trong thành.', 'Mắt Chim Trinh Sát', { speedMult: 1.08, critChance: 0.03 }, 'skill_111'],
  ['lyra', 'Lyra', 'nữ', '💚', '#86efac', 'Dịu dàng nhưng rất kiên cường.', 'Tình nguyện viên cứu trợ, luôn mang theo bộ sơ cứu.', 'Bàn Tay Cứu Hộ', { maxHp: 12, maxShield: 12 }, 'skill_121'],
  ['elara', 'Elara', 'nữ', '🚀', '#f472b6', 'Năng động, thích thử nghiệm công nghệ mới.', 'Kỹ sư động cơ từng bảo trì tàu tuần tra ven biển.', 'Động Cơ Tinh Tú', { reloadMult: 0.92, magMult: 1.12 }, 'skill_131'],
  ['charlotte', 'Charlotte', 'nữ', '🗡️', '#fda4af', 'Có kỷ luật, bảo vệ người yếu thế.', 'Đội phó cận vệ đã đưa dân thường tới trạm tiếp tế.', 'Lưỡi Kiếm Hộ Vệ', { damageMult: 1.06, maxHp: 8 }, 'skill_032'],
  ['genevieve', 'Genevieve', 'nữ', '📚', '#fde047', 'Sáng suốt, luôn hỏi vì sao trước khi bấm nút.', 'Nhà nghiên cứu đã giải mã nhật ký thí nghiệm của BenRock.', 'Công Thức Sinh Tồn', { damageMult: 1.04, critChance: 0.04 }, 'skill_052'],
  ['luna', 'Luna', 'nữ', '✨', '#818cf8', 'Mơ mộng, nhưng luôn nhớ lời hứa với đội.', 'Phi công cứu hộ mất tàu trong đêm thành phố bốc cháy.', 'Vệt Sao Dẫn Lối', { speedMult: 1.06, magMult: 1.08 }, 'skill_062'],
  ['nia', 'Nia', 'nữ', '🌱', '#a3e635', 'Gan dạ, tin rằng thành phố có thể hồi sinh.', 'Người làm vườn biến mái nhà trú ẩn thành vườn thuốc.', 'Mầm Sống Bền Bỉ', { maxHp: 10, maxShield: 16 }, 'skill_072'],
];

export const CHARACTER_ROSTER = CHARACTER_ROWS.map((row) => ({
  id: row[0], name: row[1], gender: row[2], icon: row[3], color: row[4],
  personality: row[5], biography: row[6], passiveName: row[7], passive: row[8],
  starterSkillId: row[9],
}));

// --- 40 Evolving Zombie Species (rotates every 3 waves across 120+ waves!) ---
const SPECIES_DATA = [
  // Cohort 0 (Waves 1-3: weakest = Green Walker)
  ['z_green', 'Xác Sống Xanh', 'fodder', '#4ade80', '#fef08a', 17, 36, 102, 12, 22],
  ['z_red', 'Xác Sống Đỏ', 'fodder', '#fb7185', '#ffffff', 17, 54, 118, 15, 30],
  ['z_yellow', 'Xác Sống Vàng', 'fodder', '#facc15', '#ef4444', 18, 76, 128, 18, 38],
  ['z_feral', 'Chó Săn Đói', 'rusher', '#f87171', '#fef08a', 14, 48, 195, 14, 35],
  ['z_spitter', 'Phun Axit Xanh', 'ranged', '#a3e635', '#ecfccb', 16, 62, 98, 16, 48],
  ['z_orange', 'Quái Cam Nhiệt', 'fodder', '#fb923c', '#fde047', 18, 104, 134, 21, 46],
  ['z_volatile', 'Cảm Tử Đỏ', 'bomber', '#f43f5e', '#fde047', 18, 86, 155, 38, 65],
  ['z_brute', 'Quái Giáp Đồng', 'tank', '#d97706', '#ef4444', 27, 230, 78, 28, 90],
  ['z_cyan', 'Băng Hồn', 'rusher', '#22d3ee', '#ffffff', 15, 120, 205, 22, 62],
  ['z_purple', 'Bóng Ma Tím', 'stalker', '#a855f7', '#f43f5e', 17, 155, 165, 25, 75],

  ['z_venom', 'Độc Xà Phun', 'ranged', '#84cc16', '#fde047', 17, 175, 112, 26, 82],
  ['z_nightmare', 'Ác Mộng Đen', 'fodder', '#7c3aed', '#f43f5e', 19, 210, 148, 29, 92],
  ['z_crimson_rush', 'Huyết Sát Cuồng', 'rusher', '#e11d48', '#fde047', 16, 195, 225, 31, 98],
  ['z_bio_bomb', 'Bom Sinh Học', 'bomber', '#65a30d', '#bef264', 20, 240, 165, 48, 110],
  ['z_iron_tank', 'Thiết Giáp Khổng Lồ', 'tank', '#64748b', '#fb7185', 29, 520, 86, 40, 135],
  ['z_toxic_lord', 'Xác Độc Tố', 'fodder', '#4d7c0f', '#fde047', 19, 290, 154, 34, 115],
  ['z_mire_spit', 'Pháo Axit Đầm', 'ranged', '#bef264', '#ef4444', 18, 310, 120, 35, 122],
  ['z_hell_imp', 'Tiểu Quỷ Lửa', 'rusher', '#f97316', '#fef08a', 16, 330, 235, 38, 130],
  ['z_magma_walker', 'Xác Dung Nham', 'fodder', '#dc2626', '#fde047', 20, 390, 158, 42, 140],
  ['z_inferno_bomb', 'Lõi Hỏa Ngục', 'bomber', '#ea580c', '#ffffff', 21, 420, 175, 62, 155],

  ['z_hellhound', 'Chó Địa Ngục', 'rusher', '#b91c1c', '#fde047', 17, 460, 248, 46, 165],
  ['z_pyro_caster', 'Pháp Sư Lửa', 'ranged', '#fb923c', '#ffffff', 18, 490, 126, 48, 172],
  ['z_lava_golem', 'Cự Nhân Nham Thạch', 'tank', '#991b1b', '#fde047', 31, 1050, 92, 58, 220],
  ['z_shadow_stalker', 'Sát Thủ Bóng Đêm', 'stalker', '#4c1d95', '#f43f5e', 18, 560, 218, 52, 185],
  ['z_void_walker', 'Kẻ Hư Không', 'fodder', '#6d28d9', '#38bdf8', 20, 640, 168, 55, 195],
  ['z_plasma_spit', 'Pháo Thủ Hư Vô', 'ranged', '#c084fc', '#38bdf8', 19, 680, 132, 58, 205],
  ['z_void_bomb', 'Hạt Nhân Hư Vô', 'bomber', '#9333ea', '#ffffff', 22, 740, 186, 78, 225],
  ['z_cyber_brute', 'Bạo Chúa Thép', 'tank', '#0284c7', '#fde047', 32, 1550, 98, 68, 265],
  ['z_eldritch', 'Tà Linh 4 Mắt', 'stalker', '#db2777', '#38bdf8', 20, 860, 210, 64, 240],
  ['z_apoc_rusher', 'Hung Thần Tận Thế', 'rusher', '#be185d', '#fde047', 18, 920, 258, 68, 255],

  ['z_eclipse', 'Nhật Thực Đen', 'fodder', '#312e81', '#e879f9', 21, 1080, 178, 72, 275],
  ['z_star_spit', 'Xạ Thủ Dị Giới', 'ranged', '#e879f9', '#ffffff', 20, 1160, 138, 76, 290],
  ['z_doom_bomb', 'Sứ Giả Nổ Vỡ', 'bomber', '#e11d48', '#fef08a', 23, 1280, 195, 96, 315],
  ['z_abyss_titan', 'Cự Thú Vực Thẳm', 'tank', '#581c87', '#f43f5e', 34, 2600, 106, 88, 360],
  ['z_chaos_fiend', 'Ác Ma Hỗn Mang', 'stalker', '#b45309', '#fde047', 21, 1480, 232, 85, 340],
  ['z_prismatic', 'Quái Lăng Kính', 'fodder', '#0d9488', '#fde047', 22, 1680, 188, 90, 365],
  ['z_solar_flare', 'Tinh Vân Đốt Cháy', 'ranged', '#f59e0b', '#ffffff', 21, 1820, 146, 95, 390],
  ['z_nova_bomb', 'Siêu Tân Tinh Độc', 'bomber', '#f43f5e', '#ffffff', 24, 2050, 204, 120, 420],
  ['z_god_slayer', 'Hộ Vệ Tận Diệt', 'tank', '#be123c', '#fde047', 35, 4100, 114, 110, 480],
  ['z_infinity_omega', 'Thực Thể Vô Cực', 'stalker', '#fde047', '#f43f5e', 23, 2450, 245, 118, 520],
];

export const ZOMBIE_SPECIES = SPECIES_DATA.map((s, idx) => ({
  id: s[0],
  index: idx,
  name: s[1],
  role: s[2],
  color: s[3],
  glow: `${s[3]}66`,
  eyeColor: s[4],
  radius: s[5],
  hp: s[6],
  speed: s[7],
  damage: s[8],
  score: s[9],
  ranged: s[2] === 'ranged',
  preferredRange: s[2] === 'ranged' ? 350 : 0,
  attackCooldown: s[2] === 'ranged' ? 2.1 : 2.0,
  explosive: s[2] === 'bomber',
  blastRadius: s[2] === 'bomber' ? 128 : 0,
  knockbackResist: s[2] === 'tank' ? 0.78 : s[2] === 'stalker' ? 0.25 : 0,
}));

export const ZOMBIE_BOSS_DEF = {
  id: 'boss',
  name: 'APEX MUTANT',
  radius: 44,
  hp: 980,
  speed: 92,
  damage: 36,
  score: 650,
  color: '#c084fc',
  glow: 'rgba(192, 132, 252, 0.7)',
  eyeColor: '#fde047',
  knockbackResist: 0.9,
  isBoss: true,
};

/**
 * Every 3 waves, the weakest zombie species disappears permanently and stronger species take over!
 * Example: Wave 1-3 weakest = Green (idx 0); Wave 4-6 weakest = Red (idx 1); Wave 7-9 weakest = Yellow (idx 2)...
 */
export function getActiveZombiePool(wave) {
  const cohort = Math.floor((Math.max(1, wave) - 1) / 3);
  const startIdx = Math.min(ZOMBIE_SPECIES.length - 5, cohort);
  const windowSize = Math.min(ZOMBIE_SPECIES.length - startIdx, 6 + Math.floor(wave / 12));
  const pool = ZOMBIE_SPECIES.slice(startIdx, startIdx + windowSize);
  return {
    cohort,
    weakest: pool[0],
    pool,
  };
}
