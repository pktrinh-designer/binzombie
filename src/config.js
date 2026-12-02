import {
  WEAPON_CATALOG,
  WEAPON_DEFS,
  SKILL_CATALOG,
  SKILL_DEFS,
  CHARACTER_ROSTER,
  ZOMBIE_SPECIES,
  ZOMBIE_BOSS_DEF,
  getActiveZombiePool,
} from './catalog.js';

export {
  WEAPON_CATALOG,
  WEAPON_DEFS,
  SKILL_CATALOG,
  SKILL_DEFS,
  CHARACTER_ROSTER,
  ZOMBIE_SPECIES,
  ZOMBIE_BOSS_DEF,
  getActiveZombiePool,
};

export const SECTOR_SIZE = 2400;
export const ARENA_SIZE = 4800; // 2x2 interconnected 4-zone Mega-Map
export const SANCTUARY_WIDTH = 1100;
export const SANCTUARY_HEIGHT = 760;

export const SECTOR_ZONES = [
  {
    id: 'cyber',
    name: 'KHU 1: CẢNG TÂY AKLOVIC',
    shortName: 'CẢNG TÂY AKLOVIC',
    x0: 0,
    y0: 0,
    x1: 2400,
    y1: 2400,
    floorBg: '#060f1e',
    subBg: '#0b1930',
    gridColor: 'rgba(56, 189, 248, 0.11)',
    accent: '#38bdf8',
    secondaryAccent: '#818cf8',
    pillarColor: '#112240',
    emblem: 'AKLOVIC // BẾN CẢNG PHÍA TÂY',
    perkHint: 'Đường băng cảng (+Tốc chạy)',
  },
  {
    id: 'biolab',
    name: 'KHU 2: VIỆN NGHIÊN CỨU BENROCK',
    shortName: 'VIỆN BENROCK',
    x0: 2400,
    y0: 0,
    x1: 4800,
    y1: 2400,
    floorBg: '#071712',
    subBg: '#0d261d',
    gridColor: 'rgba(74, 222, 128, 0.10)',
    accent: '#4ade80',
    secondaryAccent: '#facc15',
    pillarColor: '#0f2b22',
    emblem: 'AKLOVIC // VIỆN NGHIÊN CỨU BENROCK',
    perkHint: 'Bể chất nhầy đột biến',
  },
  {
    id: 'magma',
    name: 'KHU 3: PHỐ CHÁY AKLOVIC',
    shortName: 'PHỐ CHÁY',
    x0: 0,
    y0: 2400,
    x1: 2400,
    y1: 4800,
    floorBg: '#190807',
    subBg: '#27100c',
    gridColor: 'rgba(249, 115, 22, 0.11)',
    accent: '#f97316',
    secondaryAccent: '#fde047',
    pillarColor: '#2d120e',
    emblem: 'AKLOVIC // PHỐ CHÁY',
    perkHint: 'Hố lửa và thùng nhiên liệu',
  },
  {
    id: 'void',
    name: 'KHU 4: THÀNH NỘI HOÀNG GIA',
    shortName: 'THÀNH NỘI HOÀNG GIA',
    x0: 2400,
    y0: 2400,
    x1: 4800,
    y1: 4800,
    floorBg: '#10071c',
    subBg: '#1b0d2e',
    gridColor: 'rgba(192, 132, 252, 0.11)',
    accent: '#c084fc',
    secondaryAccent: '#f472b6',
    pillarColor: '#221038',
    emblem: 'AKLOVIC // THÀNH NỘI HOÀNG GIA',
    perkHint: 'Di tích hoàng gia và cổng dịch chuyển',
  },
];

export function getZoneAt(x, y) {
  if (x < SECTOR_SIZE && y < SECTOR_SIZE) return SECTOR_ZONES[0];
  if (x >= SECTOR_SIZE && y < SECTOR_SIZE) return SECTOR_ZONES[1];
  if (x < SECTOR_SIZE && y >= SECTOR_SIZE) return SECTOR_ZONES[2];
  return SECTOR_ZONES[3];
}

export function isPortalWave(wave) {
  return wave === 3 || wave === 7 || wave === 12 || (wave >= 15 && wave % 5 === 0);
}

const TIER_BRACKETS = [
  { maxWave: 3, era: 'normal', prefix: 'BÌNH THƯỜNG', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.14)', floorBg: '#090e1a', gridColor: 'rgba(56, 189, 248, 0.065)' },
  { maxWave: 7, era: 'tense', prefix: 'CĂNG THẲNG', color: '#4ade80', bg: 'rgba(74, 222, 128, 0.14)', floorBg: '#091118', gridColor: 'rgba(74, 222, 128, 0.07)' },
  { maxWave: 11, era: 'danger', prefix: 'NGUY HIỂM', color: '#facc15', bg: 'rgba(250, 204, 21, 0.14)', floorBg: '#111015', gridColor: 'rgba(250, 204, 21, 0.07)' },
  { maxWave: 19, era: 'nightmare', prefix: 'ÁC MỘNG', color: '#fb923c', bg: 'rgba(251, 146, 60, 0.16)', floorBg: '#120b18', gridColor: 'rgba(251, 146, 60, 0.08)' },
  { maxWave: 34, era: 'catastrophe', prefix: 'THẢM HỌA', color: '#fb7185', bg: 'rgba(251, 113, 133, 0.16)', floorBg: '#10140e', gridColor: 'rgba(163, 230, 53, 0.08)' },
  { maxWave: 54, era: 'hell', prefix: 'ĐỊA NGỤC', color: '#f43f5e', bg: 'rgba(244, 63, 94, 0.22)', floorBg: '#18070a', gridColor: 'rgba(249, 115, 22, 0.1)' },
  { maxWave: 74, era: 'annihilation', prefix: 'HỦY DIỆT', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.22)', floorBg: '#12081c', gridColor: 'rgba(192, 132, 252, 0.1)' },
  { maxWave: 94, era: 'apocalypse', prefix: 'TẬN THẾ', color: '#e879f9', bg: 'rgba(232, 121, 249, 0.22)', floorBg: '#140614', gridColor: 'rgba(232, 121, 249, 0.11)' },
  { maxWave: 112, era: 'chaos', prefix: 'HỖN MANG', color: '#fde047', bg: 'rgba(253, 224, 71, 0.22)', floorBg: '#17090f', gridColor: 'rgba(253, 224, 71, 0.11)' },
  { maxWave: Infinity, era: 'infinity', prefix: 'VÔ CỰC TUYỆT ĐỐI', color: '#ffffff', bg: 'rgba(244, 63, 94, 0.35)', floorBg: '#18050b', gridColor: 'rgba(244, 63, 94, 0.14)' },
];

const TIER_SUBTITLES = [
  'Khởi Phát', 'Lan Rộng', 'Báo Động', 'Áp Lực', 'Rình Rập', 'Đột Kích', 'Vây Hãm', 'Cuồng Nộ', 'Khát Máu', 'Bùng Nổ',
  'Săn Mồi', 'Ác Mộng', 'Bóng Tối', 'Kinh Hoàng', 'Hỗn Loạn', 'Gãy Vỡ', 'Xâm Lược', 'Tuyệt Vọng', 'Cuồng Loạn', 'Biến Dị',
  'Độc Tố', 'Tàn Sát', 'Huyết Nguyệt', 'Lửa Địa Ngục', 'Sét Tử Thần', 'Nghiệt Ngã', 'Bão Táp', 'Xé Xác', 'Trừng Phạt', 'Suy Tàn',
  'Vỡ Vụn', 'Nghẽn Mạch', 'Bóng Ma', 'Thảm Khốc', 'Huyết Chiến', 'Luyện Ngục', 'Vô Vọng', 'Cấm Địa', 'Huyết Hải', 'Tử Địa',
  'Hắc Ám', 'Ác Quỷ', 'Ma Vương', 'Lôi Đình', 'Băng Giá', 'Thiêu Rụi', 'Nghiền Nát', 'Truy Sát', 'Vĩnh Cửu', 'Đoạn Tuyệt',
  'Tử Thần', 'Cực Hạn', 'Siêu Biến Dị', 'Cuồng Sát', 'Diệt Vong', 'Huyết Sát', 'Thiên Tai', 'Dịch Hạch', 'Đổ Nát', 'Tan Hoang',
  'Địa Chấn', 'Hố Đen', 'Phân Rã', 'Hư Vô', 'Vô Hình', 'Bất Tử', 'Bạo Chúa', 'Đế Chế Xác', 'Ác Thần', 'Tà Linh',
  'Khủng Khiếp', 'Sụp Đổ', 'Hủy Hoại', 'Tàn Phá', 'Mạt Thế', 'Tối Thượng', 'Bất Khả Chiến', 'Áp Đảo', 'Vượt Ngưỡng', 'Quá Tải',
  'Huyết Thống', 'Phản Vật Chất', 'Lượng Tử', 'Dị Giới', 'Khoảng Không', 'Vô Tận', 'Siêu Thoát', 'Hắc Diệt', 'Thần Sát', 'Trùng Sinh',
  'Cuối Cùng', 'Hoàng Hôn', 'Đại Nạn', 'Sát Thần', 'Tận Diệt', 'Vô Song', 'Siêu Việt', 'Bất Diệt', 'Hỗn Nguyên', 'Chân Ngã',
  'Thiên Mệnh', 'Vô Biên', 'Ám Ảnh', 'Đỉnh Cao', 'Khai Thiên', 'Tịch Diệt', 'Hồng Hoang', 'Vĩnh Hằng', 'Chí Tôn', 'Tận Thế Thực',
  'Vô Cực I', 'Vô Cực II', 'Vô Cực III',
];

export function getDifficultyTier(wave) {
  const bracket = TIER_BRACKETS.find((b) => wave <= b.maxWave) || TIER_BRACKETS[TIER_BRACKETS.length - 1];
  const sub =
    wave <= TIER_SUBTITLES.length
      ? TIER_SUBTITLES[wave - 1]
      : `Vô Cực +${wave - TIER_SUBTITLES.length}`;
  return {
    level: wave,
    era: bracket.era,
    prefix: bracket.prefix,
    label: `CẤP ${wave}/113+ · ${bracket.prefix}: ${sub.toUpperCase()}`,
    shortLabel: `CẤP ${wave} · ${bracket.prefix}`,
    color: bracket.color,
    bg: bracket.bg,
    floorBg: bracket.floorBg,
    gridColor: bracket.gridColor,
  };
}

export function getWaveScaling(wave, playerCount = 1) {
  const extra = Math.max(0, playerCount - 1);
  // Gentle logarithmic curve past 4 players so 5–12 player Co-op stays intense yet fair
  const scaleExtra = extra <= 3 ? extra : 3 + Math.sqrt(extra - 3) * 1.65;
  // Co-op Bloodlust: zombies are noticeably faster, deadlier, and swarm in larger numbers in Multiplayer!
  const bloodlustSpeed = 1 + scaleExtra * 0.14;
  const bloodlustDmg = 1 + scaleExtra * 0.18;
  const bloodlustHp = 1 + scaleExtra * 0.35;
  const bloodlustCount = 1 + scaleExtra * 0.55;

  return {
    hpMult: (0.85 + (wave - 1) * 0.24 + Math.pow(Math.max(0, wave - 3), 1.44) * 0.045) * bloodlustHp,
    speedMult: Math.min(3.1, (0.98 + (wave - 1) * 0.03) * bloodlustSpeed),
    dmgMult: (0.95 + (wave - 1) * 0.14 + Math.floor(wave / 10) * 0.4) * bloodlustDmg,
    totalEnemies: Math.round((12 + wave * 7.2 + Math.pow(wave, 1.42)) * bloodlustCount),
    spawnInterval: Math.max(0.045, (0.9 - wave * 0.026) / (1 + scaleExtra * 0.25)),
    maxActive: Math.min(220, 65 + wave * 2 + Math.round(scaleExtra * 18)),
    eliteChance: Math.min(0.75, Math.max(0, (wave - 5) * 0.018 + scaleExtra * 0.055)),
    bloodlustCooldownMult: Math.max(0.55, 1 - scaleExtra * 0.12),
    isBloodlust: extra > 0,
    isBossWave: wave % 5 === 0,
  };
}

export function getAdaptiveZombieProfile(playersIterable, wave) {
  const list = Array.from(playersIterable || []);
  const count = Math.max(1, list.length);

  let maxDmg = 1;
  let maxCrit = 0.05;
  let minFireRateMult = 1;
  let maxPellets = 0;
  let maxShield = 0;
  let maxSpeed = 1;
  let maxCryo = 0;
  let maxHp = 110;
  let maxVamp = 0;
  let totalCoins = 0;

  for (const p of list) {
    if (!p) continue;
    maxDmg = Math.max(maxDmg, p.damageMult || 1);
    maxCrit = Math.max(maxCrit, p.critChance || 0.05);
    minFireRateMult = Math.min(minFireRateMult, p.fireRateMult || 1);
    maxPellets = Math.max(maxPellets, p.bonusPellets || 0);
    maxShield = Math.max(maxShield, p.maxShield || 0);
    maxSpeed = Math.max(maxSpeed, p.speedMult || 1);
    maxCryo = Math.max(maxCryo, (p.passives && p.passives.cryo) || 0);
    maxHp = Math.max(maxHp, p.maxHp || 110);
    maxVamp = Math.max(maxVamp, (p.passives && p.passives.vampiric) || 0);
    totalCoins += p.coins || 0;
  }

  const fireRatePower = 1 / Math.max(0.25, minFireRateMult);
  const offenseScore = maxDmg * fireRatePower * (1 + maxCrit * 0.8) * (1 + maxPellets * 0.35);
  const defenseScore = maxHp / 110 + maxShield / 60 + maxVamp * 0.35;
  const wealthBonus = Math.min(0.6, totalCoins / (count * 900));
  const adaptiveHpMult = 1 + Math.max(0, offenseScore - 1.35) * 0.36 + wealthBonus;
  const adaptiveDmgMult = 1 + Math.max(0, defenseScore - 1.25) * 0.25;

  const counters = [];
  const hasAntiCritArmor = maxDmg >= 1.45 || maxCrit >= 0.18;
  const hasBulletDeflect = fireRatePower >= 1.35 || maxPellets >= 1;
  const hasShieldBreaker = maxShield >= 30;
  const hasFrostImmuneBlink = maxSpeed >= 1.15 || maxCryo > 0;
  const hasHemorrhage = maxHp >= 145 || maxVamp > 0;

  if (hasAntiCritArmor) counters.push({ id: 'armor', label: '🛡️ Thiết Giáp (-Chí Mạng)' });
  if (hasBulletDeflect) counters.push({ id: 'deflect', label: '⚡ Né & Phản Đạn' });
  if (hasShieldBreaker) counters.push({ id: 'emp_bite', label: '💥 Nanh Phá Giáp x2.3' });
  if (hasFrostImmuneBlink) counters.push({ id: 'blink', label: '🌀 Kháng Băng & Tốc Biến' });
  if (hasHemorrhage) counters.push({ id: 'bleed', label: '🩸 Phá Hồi Máu (%HP)' });

  return {
    adaptiveHpMult,
    adaptiveDmgMult,
    hasAntiCritArmor,
    hasBulletDeflect,
    hasShieldBreaker,
    hasFrostImmuneBlink,
    hasHemorrhage,
    counters,
    wave,
  };
}

export function getGunsmithItems(player) {
  const w = WEAPON_DEFS[player.activeWeaponId];
  const g = player.gunsmith;
  return [
    {
      id: 'gs_dmg',
      icon: '🔥',
      name: 'Nòng Xuyên Phá',
      stat: `+18% Sát thương (${w.name})`,
      level: g.dmgLevel,
      cost: 40 + g.dmgLevel * 30,
      apply: () => {
        g.dmgLevel += 1;
        player.damageMult += 0.18;
        player.weaponLevels[w.id] = (player.weaponLevels[w.id] || 1) + 1;
      },
    },
    {
      id: 'gs_rate',
      icon: '⚡',
      name: 'Cò Súng Siêu Thanh',
      stat: '+14% Tốc độ bắn & +12% Tốc nạp',
      level: g.rateLevel,
      cost: 45 + g.rateLevel * 32,
      apply: () => {
        g.rateLevel += 1;
        player.fireRateMult *= 0.87;
        player.reloadMult *= 0.88;
        player.weaponLevels[w.id] = (player.weaponLevels[w.id] || 1) + 1;
      },
    },
    {
      id: 'gs_crit',
      icon: '🎯',
      name: 'Kính Ngắm Laser',
      stat: '+8% Tỉ lệ chí mạng & +15% Vận tốc đạn',
      level: g.critLevel,
      cost: 35 + g.critLevel * 28,
      apply: () => {
        g.critLevel += 1;
        player.critChance = Math.min(0.85, player.critChance + 0.08);
        player.bulletSpeedMult += 0.15;
      },
    },
    {
      id: 'gs_mag',
      icon: '🔋',
      name: 'Băng Đạn Mở Rộng',
      stat: '+25% Băng đạn & +1 Đạn xuyên',
      level: g.magLevel,
      cost: 50 + g.magLevel * 38,
      apply: () => {
        g.magLevel += 1;
        player.magMult += 0.25;
        if (g.magLevel % 2 === 1) player.bonusPierce += 1;
        player.weaponAmmo[w.id] = Math.round(w.magSize * player.magMult);
      },
    },
    {
      id: 'gs_multi',
      icon: '✨',
      name: 'Đầu Nòng Đa Tia',
      stat: '+1 Viên đạn phụ mỗi phát bắn',
      level: g.multiLevel,
      cost: 110 + g.multiLevel * 95,
      apply: () => {
        g.multiLevel += 1;
        player.bonusPellets += 1;
      },
    },
  ];
}

export function getForgeItems(player) {
  const wep = WEAPON_DEFS[player.activeWeaponId];
  return [
    {
      id: 'forge_power',
      icon: '⚡',
      name: `Ép Nòng Cao Áp (${wep.name})`,
      chance: 75,
      cost: 45,
      winDesc: '+28% Sát thương & +15% Tốc độ bắn',
      loseDesc: 'Mất -12% Sát thương & -8% Tốc độ bắn',
      forge: () => {
        const win = Math.random() * 100 < 75;
        if (win) {
          player.damageMult += 0.28;
          player.fireRateMult *= 0.87;
          player.weaponLevels[wep.id] = (player.weaponLevels[wep.id] || 1) + 1;
        } else {
          player.damageMult = Math.max(0.45, +(player.damageMult - 0.12).toFixed(2));
          player.fireRateMult = Math.min(1.45, +(player.fireRateMult * 1.09).toFixed(3));
        }
        return win;
      },
    },
    {
      id: 'forge_precision',
      icon: '🎯',
      name: 'Ép Lõi Chí Mạng & Xuyên Giáp',
      chance: 60,
      cost: 55,
      winDesc: '+14% Chí mạng & +1 Đạn xuyên mục tiêu',
      loseDesc: 'Mất -8% Chí mạng & -1 Đạn xuyên (hoặc -10% Sát thương)',
      forge: () => {
        const win = Math.random() * 100 < 60;
        if (win) {
          player.critChance = Math.min(0.9, +(player.critChance + 0.14).toFixed(2));
          player.bonusPierce += 1;
          player.weaponLevels[wep.id] = (player.weaponLevels[wep.id] || 1) + 1;
        } else {
          player.critChance = Math.max(0, +(player.critChance - 0.08).toFixed(2));
          if (player.bonusPierce > 0) player.bonusPierce -= 1;
          else player.damageMult = Math.max(0.45, +(player.damageMult - 0.1).toFixed(2));
        }
        return win;
      },
    },
    {
      id: 'forge_multishot',
      icon: '💠',
      name: 'Ép Phân Tách Đa Tia & Băng Đạn',
      chance: 45,
      cost: 75,
      winDesc: '+1 Tia đạn bắn ra & +35% Băng đạn',
      loseDesc: 'Mất -1 Tia đạn phụ (hoặc -15% Sát thương) & -20% Băng đạn',
      forge: () => {
        const win = Math.random() * 100 < 45;
        if (win) {
          player.bonusPellets += 1;
          player.magMult += 0.35;
          player.weaponAmmo[wep.id] = Math.round(wep.magSize * player.magMult);
          player.weaponLevels[wep.id] = (player.weaponLevels[wep.id] || 1) + 1;
        } else {
          if (player.bonusPellets > 0) player.bonusPellets -= 1;
          else player.damageMult = Math.max(0.45, +(player.damageMult - 0.15).toFixed(2));
          player.magMult = Math.max(0.55, +(player.magMult - 0.2).toFixed(2));
          player.weaponAmmo[wep.id] = Math.min(
            player.weaponAmmo[wep.id] || 10,
            Math.round(wep.magSize * player.magMult)
          );
        }
        return win;
      },
    },
    {
      id: 'forge_overclock',
      icon: '🔥',
      name: 'Ép Siêu Đột Biến Lượng Tử',
      chance: 30,
      cost: 90,
      winDesc: '+55% Sát thương & +25% Tốc độ bắn',
      loseDesc: 'Mất -22% Sát thương & -15% Tốc độ bắn',
      forge: () => {
        const win = Math.random() * 100 < 30;
        if (win) {
          player.damageMult += 0.55;
          player.fireRateMult *= 0.8;
          player.weaponLevels[wep.id] = (player.weaponLevels[wep.id] || 1) + 2;
        } else {
          player.damageMult = Math.max(0.45, +(player.damageMult - 0.22).toFixed(2));
          player.fireRateMult = Math.min(1.45, +(player.fireRateMult * 1.18).toFixed(3));
        }
        return win;
      },
    },
  ];
}

export function getSupplyItems(player) {
  return [
    {
      id: 'sup_bread',
      icon: '🥖',
      name: 'Lương Khô Chiến Đấu',
      stat: 'Hồi ngay +45 Máu',
      cost: 25,
      disabled: player.hp >= player.maxHp,
      apply: () => {
        player.hp = Math.min(player.maxHp, player.hp + 45);
      },
    },
    {
      id: 'sup_ration',
      icon: '🍱',
      name: 'Suất Ăn Đặc Biệt',
      stat: 'Hồi đầy 100% Máu & +15 Máu tối đa',
      cost: 60,
      apply: () => {
        player.maxHp += 15;
        player.hp = player.maxHp;
      },
    },
    {
      id: 'sup_energy_drink',
      icon: '🥤',
      name: 'Nước Tăng Lực Cyber',
      stat: 'Hồi +35 Máu & +8% Tốc độ di chuyển',
      cost: 55,
      apply: () => {
        player.hp = Math.min(player.maxHp, player.hp + 35);
        player.speedMult += 0.08;
      },
    },
    {
      id: 'sup_armor_light',
      icon: '🦺',
      name: 'Giáp Kevlar Cấp Quân Đội',
      stat: '+35 Giáp tối đa & Nạp đầy Giáp',
      cost: 50,
      apply: () => {
        player.maxShield += 35;
        player.shield = player.maxShield;
      },
    },
    {
      id: 'sup_armor_heavy',
      icon: '🛡️',
      name: 'Giáp Năng Lượng Titan',
      stat: '+75 Giáp tối đa & Hồi đầy Giáp',
      cost: 95,
      apply: () => {
        player.maxShield += 75;
        player.shield = player.maxShield;
      },
    },
  ];
}

function equipWeaponIntoPlayer(player, wepId) {
  player.unlockedWeapons.add(wepId);
  const def = WEAPON_DEFS[wepId];
  player.weaponLevels[wepId] = player.weaponLevels[wepId] || 1;
  player.weaponAmmo[wepId] = Math.round(def.magSize * player.magMult);

  const existingIdx = player.weaponSlots.indexOf(wepId);
  if (existingIdx !== -1) {
    player.activeSlot = existingIdx;
    player.activeWeaponId = wepId;
    return;
  }
  const emptyIdx = player.weaponSlots.indexOf(null);
  if (emptyIdx !== -1) {
    player.weaponSlots[emptyIdx] = wepId;
    player.activeSlot = emptyIdx;
    player.activeWeaponId = wepId;
  } else {
    // Replace currently active slot; old weapon remains unlocked in [B] Arsenal!
    player.weaponSlots[player.activeSlot] = wepId;
    player.activeWeaponId = wepId;
  }
}

export function getWeaponMarketItems(player, wave, zoneId) {
  const zoneIndex = Math.max(0, ['cyber', 'biolab', 'magma', 'void'].indexOf(zoneId));
  const waveTierCap = Math.min(10, 1 + Math.floor(Math.max(0, wave - 1) / 4));
  const zoneTierCap = Math.min(10, 1 + zoneIndex * 3);
  const tierCap = Math.min(waveTierCap, zoneTierCap);
  const tierPrices = [0, 140, 360, 820, 1800, 4200, 11000, 30000, 95000, 280000, 1000000];
  const eligible = WEAPON_CATALOG.filter(
    (weapon) => weapon.tier <= tierCap && !player.unlockedWeapons.has(weapon.id)
  );
  if (eligible.length === 0) {
    return [{
      id: 'market_stock_empty',
      icon: '📦',
      name: 'Đang kiểm kê kho vũ khí',
      stat: `Tất cả súng cấp ${tierCap} đã được mở khóa. Hãy quay lại ở đợt sau.`,
      cost: 0,
      disabled: true,
      apply: () => {},
    }];
  }

  // Stable per player/wave/zone so the co-op host and clients see the same stock.
  const seedText = `${player.id}:${wave}:${zoneId}`;
  let seed = 2166136261;
  for (let i = 0; i < seedText.length; i++) seed = Math.imul(seed ^ seedText.charCodeAt(i), 16777619) >>> 0;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stock = [...eligible];
  for (let i = stock.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [stock[i], stock[j]] = [stock[j], stock[i]];
  }

  return stock.slice(0, 5).map((weapon) => ({
    id: `market_${weapon.id}`,
    weaponId: weapon.id,
    icon: weapon.effect === 'burn' ? '🔥' : weapon.effect === 'cryo' ? '❄️' : weapon.effect === 'shock' ? '⚡' : '🔫',
    name: weapon.name,
    stat: `T${weapon.tier} · ${weapon.category} · ${weapon.damage} sát thương · ${weapon.shortDesc}`,
    cost: tierPrices[weapon.tier],
    apply: () => equipWeaponIntoPlayer(player, weapon.id),
  }));
}

export function buildUpgradeChoices(player, wave) {
  const pool = [];
  const tierCap = Math.min(10, 1 + Math.floor(Math.max(0, wave - 1) / 4));
  const tierLabels = ['', 'rare', 'rare', 'epic', 'epic', 'legendary', 'legendary', 'legendary', 'legendary', 'legendary', 'legendary'];

  // 1. Unlockable Weapons from the 150-gun catalog
  const lockedWeapons = WEAPON_CATALOG.filter(
    (w) => !player.unlockedWeapons.has(w.id) && w.tier <= tierCap
  );
  if (lockedWeapons.length > 0) {
    const picks = [...lockedWeapons].sort(() => Math.random() - 0.5).slice(0, 2);
    for (const w of picks) {
      const hasEmptySlot = player.weaponSlots.includes(null);
      pool.push({
        id: `unlock_wep_${w.id}`,
        rarity: tierLabels[w.tier] || 'rare',
        category: `VŨ KHÍ #${w.index}/${WEAPON_CATALOG.length} (${w.category} · T${w.tier})`,
        icon: '🔫',
        title: w.name,
        desc: `${w.shortDesc}. (${hasEmptySlot ? 'Tự lắp vào ô trống' : 'Lắp vào ô đang cầm, súng cũ lưu ở Kho [B]'}).`,
        weight: 2.3,
        apply: () => equipWeaponIntoPlayer(player, w.id),
      });
    }
  }

  // 2. 150 Skills with strict 4-slot cap (SPACE, Q, E, R)
  const slotKeys = ['SPACE', 'Q', 'E', 'R'];
  const emptySkillIdx = player.skillSlots.indexOf(null);
  const unequippedSkills = SKILL_CATALOG.filter(
    (s) => !player.skillSlots.includes(s.id) && (!s.tier || s.tier <= tierCap)
  );

  if (unequippedSkills.length > 0) {
    const sk = unequippedSkills[Math.floor(Math.random() * unequippedSkills.length)];
    if (emptySkillIdx !== -1) {
      pool.push({
        id: `unlock_skill_${sk.id}`,
        rarity: 'epic',
        category: `MỞ KHÓA KỸ NĂNG Ô [${slotKeys[emptySkillIdx]}]`,
        icon: sk.icon,
        title: sk.name,
        desc: `${sk.desc} (Tối đa 4 ô kỹ năng).`,
        weight: 2.5,
        apply: () => {
          player.skillSlots[emptySkillIdx] = sk.id;
          player.skillState[sk.id] = { level: 1, timer: 0, cooldown: sk.cooldown };
        },
      });
    } else {
      // All 4 slots full -> offer replacing slot 4 ([R]) or slot 3 ([E])
      const replaceIdx = Math.random() < 0.5 ? 3 : 2;
      const oldId = player.skillSlots[replaceIdx];
      const oldDef = SKILL_DEFS[oldId];
      pool.push({
        id: `swap_skill_${sk.id}`,
        rarity: 'epic',
        category: `ĐỔI KỸ NĂNG Ô [${slotKeys[replaceIdx]}] (ĐÃ ĐẦY 4/4)`,
        icon: sk.icon,
        title: `${sk.name} (Thay ${oldDef.name})`,
        desc: `${sk.desc} — Lắp vào ô [${slotKeys[replaceIdx]}] thay cho ${oldDef.name}.`,
        weight: 1.35,
        apply: () => {
          player.skillSlots[replaceIdx] = sk.id;
          player.skillState[sk.id] = { level: 1, timer: 0, cooldown: sk.cooldown };
        },
      });
    }
  }

  // Upgrade an already equipped skill (from the 4 active slots)
  const equippedIds = player.skillSlots.filter(Boolean);
  if (equippedIds.length > 0) {
    const upId = equippedIds[Math.floor(Math.random() * equippedIds.length)];
    const sk = SKILL_DEFS[upId];
    const slotNum = slotKeys[player.skillSlots.indexOf(upId)];
    pool.push({
      id: `up_skill_${upId}`,
      rarity: 'rare',
      category: `NÂNG CẤP KỸ NĂNG [${slotNum}]`,
      icon: sk.icon,
      title: `Cường Hóa ${sk.name}`,
      desc: `Tăng +35% uy lực/thời lượng cho ${sk.name} và giảm 15% thời gian hồi chiêu.`,
      weight: 1.4,
      apply: () => {
        const st = player.skillState[upId];
        st.level += 1;
        st.cooldown = Math.max(1.0, +(st.cooldown * 0.85).toFixed(2));
      },
    });
  }

  // 3. Core Weapon & Stat Upgrades
  const activeWep = WEAPON_DEFS[player.activeWeaponId];
  pool.push({
    id: 'wep_dmg',
    rarity: 'common',
    category: `NÂNG CẤP ${activeWep.name.toUpperCase()}`,
    icon: '🔥',
    title: 'Đạn Xuyên Phá Cao Cấp',
    desc: 'Tăng +24% sát thương và +8% tỉ lệ chí mạng cho tất cả vũ khí.',
    weight: 1.2,
    apply: () => {
      player.damageMult += 0.24;
      player.critChance = Math.min(0.8, player.critChance + 0.08);
      player.weaponLevels[activeWep.id] = (player.weaponLevels[activeWep.id] || 1) + 1;
    },
  });

  pool.push({
    id: 'wep_firerate',
    rarity: 'rare',
    category: 'NÂNG CẤP HỎA LỰC',
    icon: '⚡',
    title: 'Cơ Chế Nạp Siêu Thanh',
    desc: 'Tăng +20% tốc độ bắn, +30% dung lượng băng đạn và tăng tốc độ nạp đạn.',
    weight: 1.2,
    apply: () => {
      player.fireRateMult *= 0.83;
      player.magMult += 0.3;
      player.reloadMult *= 0.84;
      player.weaponLevels[activeWep.id] = (player.weaponLevels[activeWep.id] || 1) + 1;
    },
  });

  pool.push({
    id: 'wep_multishot',
    rarity: 'legendary',
    category: 'MOD VŨ KHÍ',
    icon: '✨',
    title: 'Đạn Phân Tách (+1 Tia)',
    desc: 'Mỗi phát bắn phóng thêm +1 viên đạn song song và tăng +1 độ xuyên mục tiêu.',
    weight: 0.9,
    apply: () => {
      player.bonusPellets += 1;
      player.bonusPierce += 1;
    },
  });

  // 4. Elemental & Combat Passives
  pool.push({
    id: 'passive_lightning',
    rarity: 'epic',
    category: 'KỸ NĂNG BỊ ĐỘNG',
    icon: '🌩️',
    title: 'Đạn Sét Lan Truyền',
    desc: 'Đòn bắn có 30% (+15% mỗi cấp) phóng tia sét giật lan sang tối đa 3 zombie gần đó.',
    weight: 1,
    apply: () => {
      player.passives.chainLightning += 1;
    },
  });

  pool.push({
    id: 'passive_cryo',
    rarity: 'rare',
    category: 'KỸ NĂNG BỊ ĐỘNG',
    icon: '❄️',
    title: 'Đầu Đạn Băng Giá',
    desc: 'Đạn làm chậm zombie đi 35% trong 2 giây.',
    weight: 1,
    apply: () => {
      player.passives.cryo += 1;
    },
  });

  pool.push({
    id: 'passive_ricochet',
    rarity: 'rare',
    category: 'KỸ NĂNG BỊ ĐỘNG',
    icon: '💠',
    title: 'Đạn Nảy Phản Xạ',
    desc: 'Đạn khi trúng mục tiêu hoặc tường nảy tiếp sang zombie lân cận (+1 lần nảy).',
    weight: 1,
    apply: () => {
      player.passives.ricochet += 1;
    },
  });

  pool.push({
    id: 'passive_vampiric',
    rarity: 'epic',
    category: 'SINH TỒN',
    icon: '🩸',
    title: 'Hấp Huyết Chiến Đấu',
    desc: 'Hồi +3 Máu (cộng dồn theo cấp) mỗi khi tiêu diệt 3 zombie.',
    weight: 1,
    apply: () => {
      player.passives.vampiric += 1;
    },
  });

  pool.push({
    id: 'stat_shield',
    rarity: 'common',
    category: 'PHÒNG THỦ',
    icon: '🛡️',
    title: 'Giáp Năng Lượng Tự Hồi',
    desc: 'Tăng +50 Giáp tối đa và hồi 40% Máu ngay.',
    weight: 1,
    apply: () => {
      player.maxShield += 50;
      player.shield = player.maxShield;
      player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.4);
    },
  });

  pool.push({
    id: 'stat_vitality',
    rarity: 'common',
    category: 'THỂ CHẤT',
    icon: '❤️',
    title: 'Huyết Thanh Chiến Binh',
    desc: 'Tăng +40 Máu tối đa, +12% tốc độ di chuyển và hồi đầy Máu lập tức.',
    weight: 1,
    apply: () => {
      player.maxHp += 40;
      player.hp = player.maxHp;
      player.speedMult += 0.12;
    },
  });

  const weighted = pool.map((card) => ({ card, score: Math.random() * (card.weight || 1) }));
  weighted.sort((a, b) => b.score - a.score);
  return weighted.slice(0, 3).map((x) => x.card);
}

// Single unique Admin privilege code
export const ADMIN_CODE = 'BINADMIN2026';

export function isAdminCode(rawCode) {
  return String(rawCode || '').trim() === ADMIN_CODE;
}

export function applyAdminLoadout(player) {
  player.isAdmin = true;
  if (!String(player.name || '').startsWith('👑')) {
    player.name = `👑 ${player.name}`;
  }

  // Maxed Vitals, Energy Shield, Combat Stats & Gold
  player.maxHp = 9999;
  player.hp = 9999;
  player.maxShield = 5000;
  player.shield = 5000;
  player.damageMult = 6.0;
  player.fireRateMult = 0.45;
  player.reloadMult = 0.35;
  player.magMult = 3.0;
  player.bulletSpeedMult = 1.6;
  player.critChance = 0.85;
  player.bonusPellets = 3;
  player.bonusPierce = 6;
  player.speedMult = 1.55;
  player.coins = 1_000_000;

  // All passives maxed
  player.passives = {
    chainLightning: 5,
    cryo: 5,
    ricochet: 4,
    vampiric: 5,
  };

  // Unlock all catalog weapons & max mag ammo
  for (const w of WEAPON_CATALOG) {
    player.unlockedWeapons.add(w.id);
    player.weaponLevels[w.id] = 10;
    player.weaponAmmo[w.id] = Math.round(w.magSize * player.magMult);
  }
  player.weaponSlots = ['omega_sovereign', 'apocalypse_core', 'starbreaker', 'infinity_gatling'];
  player.activeSlot = 0;
  player.activeWeaponId = player.weaponSlots[0];

  // Unlock all catalog skills at Lv.5 with ultra-fast cooldowns & equip 4 into dock
  for (const sk of SKILL_CATALOG) {
    player.skillState[sk.id] = {
      level: 5,
      timer: 0,
      cooldown: Math.max(0.8, +(sk.cooldown * 0.45).toFixed(2)),
    };
  }
  player.skillSlots = ['dash', 'emp', 'blackhole', 'orbital'];
}
