import { sound } from './audio.js';
import {
  SECTOR_SIZE,
  ARENA_SIZE,
  SANCTUARY_WIDTH,
  SANCTUARY_HEIGHT,
  SECTOR_ZONES,
  getZoneAt,
  isPortalWave,
  getDifficultyTier,
  getAdaptiveZombieProfile,
  getGunsmithItems,
  getSupplyItems,
  getForgeItems,
  getWeaponMarketItems,
  WEAPON_CATALOG,
  WEAPON_DEFS,
  SKILL_CATALOG,
  SKILL_DEFS,
  CHARACTER_ROSTER,
  ZOMBIE_BOSS_DEF,
  getActiveZombiePool,
  getWaveScaling,
  buildUpgradeChoices,
  isAdminCode,
  applyAdminLoadout,
} from './config.js';
import { FXSystem } from './particles.js';
import { NetClient } from './net.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const radarCanvas = document.getElementById('radarCanvas');
const radarCtx = radarCanvas.getContext('2d');

// DOM Elements
const hudEl = document.getElementById('hud');
const startScreen = document.getElementById('screen-start');
const storyScreen = document.getElementById('screen-story');
const characterScreen = document.getElementById('screen-characters');
const characterGridEl = document.getElementById('character-grid');
const btnStoryContinue = document.getElementById('btn-story-continue');
const btnStorySkip = document.getElementById('btn-story-skip');
const btnStoryPause = document.getElementById('btn-story-pause');
const btnStoryAudio = document.getElementById('btn-story-audio');
const storyAudioStatusEl = document.getElementById('story-audio-status');
const btnCharacterConfirm = document.getElementById('btn-character-confirm');
const btnCharacterBack = document.getElementById('btn-character-back');
const storyKickerEl = document.getElementById('story-kicker');
const storyCaptionEl = document.getElementById('story-caption');
const storyTitleEl = document.getElementById('story-title');
const storyCopyEl = document.getElementById('story-copy');
const storyVoiceSpeakerEl = document.getElementById('story-voice-speaker');
const storyVoiceTextEl = document.getElementById('story-voice-text');
const storyProgressEl = document.getElementById('story-progress');
const storyPausedLabelEl = document.getElementById('story-paused-label');
const characterDialogueEl = document.getElementById('character-dialogue');
const touchMoveEl = document.getElementById('touch-move');
const touchMoveKnobEl = document.getElementById('touch-move-knob');
const touchFireEl = document.getElementById('touch-fire');
const touchInteractEl = document.getElementById('touch-interact');
const touchSwitchEl = document.getElementById('touch-switch');
const coopScreen = document.getElementById('screen-coop');
const upgradeScreen = document.getElementById('screen-upgrade');
const shopScreen = document.getElementById('screen-shop');
const arsenalScreen = document.getElementById('screen-arsenal');
const pauseScreen = document.getElementById('screen-pause');
const gameoverScreen = document.getElementById('screen-gameover');
const damageVignette = document.getElementById('damage-vignette');

const waveLabelEl = document.getElementById('wave-label');
const waveThreatEl = document.getElementById('wave-threat');
const waveProgressFillEl = document.getElementById('wave-progress-fill');
const enemiesLeftEl = document.getElementById('enemies-left');
const killsTotalEl = document.getElementById('kills-total');
const adaptiveRowEl = document.getElementById('adaptive-row');

const bossHudEl = document.getElementById('boss-hud');
const bossNameEl = document.getElementById('boss-name');
const bossHpTextEl = document.getElementById('boss-hp-text');
const bossHpFillEl = document.getElementById('boss-hp-fill');

const scoreValueEl = document.getElementById('score-value');
const comboBadgeEl = document.getElementById('combo-badge');
const comboFillEl = document.getElementById('combo-fill');
const coinsValueEl = document.getElementById('coins-value');
const alliesValueEl = document.getElementById('allies-value');
const highscoreValueEl = document.getElementById('highscore-value');

const hpTextEl = document.getElementById('hp-text');
const hpFillEl = document.getElementById('hp-fill');
const hpTrailEl = document.getElementById('hp-trail');
const shieldRowEl = document.getElementById('shield-row');
const shieldTextEl = document.getElementById('shield-text');
const shieldFillEl = document.getElementById('shield-fill');
const passivePillsEl = document.getElementById('passive-pills');

const weaponsDockEl = document.getElementById('weapons-dock');
const skillsDockEl = document.getElementById('skills-dock');

const waveBannerEl = document.getElementById('wave-banner');
const waveBannerSubEl = document.getElementById('wave-banner-sub');
const waveBannerTitleEl = document.getElementById('wave-banner-title');
const cameraBadgeEl = document.getElementById('camera-badge');
const zoneBadgeEl = document.getElementById('zone-badge');
const bloodlustBadgeEl = document.getElementById('bloodlust-badge');
const missionBannerEl = document.getElementById('mission-banner');

const upgradeWaveTagEl = document.getElementById('upgrade-wave-tag');
const upgradeCardsEl = document.getElementById('upgrade-cards');

const btnStart = document.getElementById('btn-start');
const btnOpenCoop = document.getElementById('btn-open-coop');
const btnArsenal = document.getElementById('btn-arsenal');
const btnCamera = document.getElementById('btn-camera');
const btnMute = document.getElementById('btn-mute');
const btnPause = document.getElementById('btn-pause');
const btnResume = document.getElementById('btn-resume');
const btnRestartPause = document.getElementById('btn-restart-pause');
const btnRestart = document.getElementById('btn-restart');
const btnCloseShop = document.getElementById('btn-close-shop');
const btnCloseArsenal = document.getElementById('btn-close-arsenal');
const startCodeInput = document.getElementById('start-code-input');
const startCodeStatusEl = document.getElementById('start-code-status');
const coopAdminCodeInput = document.getElementById('coop-admin-code');
const tabArsenalWeapons = document.getElementById('tab-arsenal-weapons');
const tabArsenalSkills = document.getElementById('tab-arsenal-skills');
const arsenalTitleEl = document.getElementById('arsenal-title');
const arsenalSubtitleEl = document.getElementById('arsenal-subtitle');

function segmentCircleHitTime(x1, y1, x2, y2, cx, cy, radius) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const fx = x1 - cx;
  const fy = y1 - cy;
  const a = dx * dx + dy * dy;
  const c = fx * fx + fy * fy - radius * radius;
  if (c <= 0) return 0;
  if (a <= Number.EPSILON) return null;

  const b = 2 * (fx * dx + fy * dy);
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return null;

  const t = (-b - Math.sqrt(discriminant)) / (2 * a);
  return t >= 0 && t <= 1 ? t : null;
}

function segmentAabbHit(x1, y1, x2, y2, minX, minY, maxX, maxY) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let enter = 0;
  let exit = 1;
  let nx = 0;
  let ny = 0;

  for (const axis of [
    { start: x1, delta: dx, min: minX, max: maxX, isX: true },
    { start: y1, delta: dy, min: minY, max: maxY, isX: false },
  ]) {
    if (Math.abs(axis.delta) <= Number.EPSILON) {
      if (axis.start < axis.min || axis.start > axis.max) return null;
      continue;
    }

    const t1 = (axis.min - axis.start) / axis.delta;
    const t2 = (axis.max - axis.start) / axis.delta;
    const axisEnter = Math.min(t1, t2);
    const axisExit = Math.max(t1, t2);
    if (axisEnter > enter) {
      enter = axisEnter;
      const normal = axis.delta > 0 ? -1 : 1;
      if (axis.isX) {
        nx = normal;
        ny = 0;
      } else {
        nx = 0;
        ny = normal;
      }
    }
    exit = Math.min(exit, axisExit);
    if (enter > exit) return null;
  }

  if (enter < 0 || enter > 1) return null;
  if (nx === 0 && ny === 0) {
    const edges = [
      { distance: Math.abs(x1 - minX), nx: -1, ny: 0 },
      { distance: Math.abs(maxX - x1), nx: 1, ny: 0 },
      { distance: Math.abs(y1 - minY), nx: 0, ny: -1 },
      { distance: Math.abs(maxY - y1), nx: 0, ny: 1 },
    ].sort((a, b) => a.distance - b.distance);
    nx = edges[0].nx;
    ny = edges[0].ny;
  }
  return { t: enter, nx, ny };
}

// Coop Lobby DOM
const coopNameInput = document.getElementById('coop-name');
const coopRoomInput = document.getElementById('coop-room');
const coopLobbyControls = document.getElementById('coop-lobby-controls');
const btnCreateRoom = document.getElementById('btn-create-room');
const btnJoinRoom = document.getElementById('btn-join-room');
const coopRoomBox = document.getElementById('coop-room-box');
const coopRoomCodeEl = document.getElementById('coop-room-code');
const coopRoomCountEl = document.getElementById('coop-room-count');
const coopRoleBadgeEl = document.getElementById('coop-role-badge');
const coopMembersEl = document.getElementById('coop-members');
const btnStartCoop = document.getElementById('btn-start-coop');
const btnLeaveRoom = document.getElementById('btn-leave-room');
const coopWaitHostEl = document.getElementById('coop-wait-host');
const coopErrorEl = document.getElementById('coop-error');
const btnBackCoop = document.getElementById('btn-back-coop');

const CAMERA_MODES = [
  { id: 'topdown', label: 'Toàn cảnh', zoom: 1.0, tiltY: 1.0, rot: 0, lookAhead: 45 },
  { id: 'action', label: 'Cận cảnh (Hành động)', zoom: 1.32, tiltY: 1.0, rot: 0, lookAhead: 120 },
  { id: 'drone', label: 'Drone (Góc rộng)', zoom: 0.72, tiltY: 1.0, rot: 0, lookAhead: 40 },
  { id: 'tilt25d', label: 'Nghiêng 2.5D', zoom: 1.08, tiltY: 0.74, rot: 0, lookAhead: 65 },
  { id: 'isometric', label: 'Isometric 45°', zoom: 1.04, tiltY: 0.7, rot: -Math.PI / 4, lookAhead: 65 },
];

const STORY_TRAILER_SCENES = [
  {
    id: 'kingdom', duration: 6.5,
    kicker: 'PHẦN 1 · VƯƠNG QUỐC AKLOVIC',
    title: 'TRƯỚC KHI BÓNG TỐI ĐẾN',
    copy: 'AKLOVIC từng là vương quốc ven biển yên bình, nơi những ngọn hải đăng soi đường cho tàu thuyền về bến.',
    speaker: 'Aria · bản ghi ký ức', voice: 'AKLOVIC bình yên đến mức chúng tôi tin bóng tối chỉ có trong chuyện kể.', pitch: 1.12, sound: 'kingdom',
  },
  {
    id: 'lab', duration: 6.5,
    kicker: 'PHẦN 2 · HÒN ĐẢO NGHIÊN CỨU',
    title: 'MẪU THỬ XANH ĐEN',
    copy: 'Ngoài biển phía tây, BenRock nghiên cứu một chất nhầy lạ với hy vọng tạo ra nguồn năng lượng mới.',
    speaker: 'BenRock', voice: 'Mẫu thử này có thể thắp sáng cả vương quốc. Chỉ cần thêm một phép đo.', pitch: 0.78, sound: 'lab',
  },
  {
    id: 'pulse', duration: 6.5,
    kicker: 'PHẦN 3 · DẤU HIỆU SỰ SỐNG',
    title: 'NHỊP ĐẬP SAU LỚP KÍNH',
    copy: 'Khi căn phòng vắng người, khối nhầy co giật. Những cảm biến bắt đầu ghi nhận một nhịp sống không thể giải thích.',
    speaker: 'Tsukiko', voice: 'Nhịp đập này không đến từ máy. Nó đang tự cử động.', pitch: 1.22, sound: 'pulse',
  },
  {
    id: 'silence', duration: 6.5,
    kicker: 'PHẦN 4 · CĂN PHÒNG BỎ TRỐNG',
    title: 'CHỈ VÀI PHÚT',
    copy: 'BenRock rời phòng thí nghiệm để xử lý một việc khẩn cấp, bỏ lại buồng số bảy trong im lặng.',
    speaker: 'BenRock · ghi âm', voice: 'Tôi chỉ rời phòng vài phút. Đừng chạm vào buồng số bảy.', pitch: 0.78, sound: 'silence',
  },
  {
    id: 'breakout', duration: 6.5,
    kicker: 'PHẦN 5 · THÍ NGHIỆM SỤP ĐỔ',
    title: 'KHI ÔNG QUAY TRỞ LẠI',
    copy: 'Mọi bể chứa đã vỡ. Chất nhầy hóa điên, tràn qua cửa cách ly trước khi BenRock kịp phản ứng.',
    speaker: 'Aria · liên lạc khẩn', voice: 'Giáo sư! Bể chứa vỡ rồi, cửa cách ly không giữ nổi nữa!', pitch: 1.16, sound: 'breakout',
  },
  {
    id: 'escape', duration: 6.5,
    kicker: 'PHẦN 6 · VƯỢT QUA BIỂN TÂY',
    title: 'BẦY ĐÀN HƯỚNG VÀO ĐẤT LIỀN',
    copy: 'Những khối nhầy lao xuống biển, bơi về cảng và len theo các tuyến đường vào thành phố.',
    speaker: 'Freya', voice: 'Chúng đang bơi vào cảng. Không thứ gì cản được chúng.', pitch: 1.16, sound: 'escape',
  },
  {
    id: 'city', duration: 6.5,
    kicker: 'PHẦN 7 · VÀI GIỜ SAU',
    title: 'AKLOVIC BỐC CHÁY',
    copy: 'Người dân nhiễm chất nhầy trở thành xác sống. Từng khu phố tắt đèn dưới những đám cháy.',
    speaker: 'Nia · tín hiệu cứu hộ', voice: 'Phố cảng đã mất. Xác sống đang tràn qua cổng phía đông.', pitch: 1.23, sound: 'city',
  },
  {
    id: 'signal', duration: 6.5,
    kicker: 'PHẦN 8 · TÍN HIỆU CUỐI CÙNG',
    title: 'VẪN CÒN NGƯỜI SỐNG SÓT',
    copy: 'Giữa phố cháy, một đội cứu hộ phát hiện tín hiệu yếu từ khu thành nội và xin mở đường tiến vào.',
    speaker: 'Lyra', voice: 'Tôi còn nghe người sống sót ở khu phố cháy. Cho tôi vào!', pitch: 1.2, sound: 'signal',
  },
  {
    id: 'workshop', duration: 6.5,
    kicker: 'PHẦN 9 · HẦM CHẾ TẠO BENROCK',
    title: 'KÝ ỨC ĐƯỢC CẤY VÀO MÁY',
    copy: 'Để chống lại bầy xác sống, BenRock chế tạo những cỗ máy chiến đấu và truyền cho họ ký ức, kỹ năng cùng tính cách riêng.',
    speaker: 'Elara', voice: 'Ký ức trong lõi máy... chúng có thể nghĩ như con người sao?', pitch: 1.14, sound: 'workshop',
  },
  {
    id: 'awakening', duration: 8.5,
    kicker: 'PHẦN 10 · ĐIỀU CHƯA ĐƯỢC GIẢI ĐÁP',
    title: 'CÁC CỖ MÁY ĐÃ THỨC TỈNH',
    copy: 'Họ mạnh mẽ, can đảm và có thể nói chuyện như con người. Nhưng một tín hiệu lạ vẫn vang lên từ bên dưới thành phố.',
    speaker: 'Tsukiko', voice: 'Chúng tôi đã thức dậy trước khi ông bật nguồn. Có thứ gì đó gọi chúng tôi dưới lòng thành.', pitch: 1.24, sound: 'awakening',
  },
];

function drawTrailerScientist(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(0,0,0,.7)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#dbeafe';
  ctx.beginPath();
  ctx.moveTo(-43, 30);
  ctx.lineTo(-62, 122);
  ctx.lineTo(60, 122);
  ctx.lineTo(39, 30);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.moveTo(-18, 36);
  ctx.lineTo(0, 97);
  ctx.lineTo(19, 36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c7a5';
  ctx.beginPath();
  ctx.arc(0, 0, 37, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(0, -11, 38, Math.PI, Math.PI * 2);
  ctx.lineTo(30, -18);
  ctx.lineTo(-30, -18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-12, 2, 8, 0, Math.PI * 2);
  ctx.arc(12, 2, 8, 0, Math.PI * 2);
  ctx.moveTo(-4, 2);
  ctx.lineTo(4, 2);
  ctx.stroke();
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, 22);
  ctx.quadraticCurveTo(0, 28, 9, 22);
  ctx.stroke();
  ctx.restore();
}

function drawTrailerSlime(ctx, x, y, size, time, alpha = 1) {
  const pulse = 1 + Math.sin(time * 4) * 0.055;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = '#84cc16';
  ctx.shadowBlur = 34;
  ctx.fillStyle = '#65a30d';
  ctx.beginPath();
  ctx.moveTo(-size, size * 0.34);
  ctx.bezierCurveTo(-size * 1.15, -size * 0.18, -size * 0.66, -size * 0.62, -size * 0.18, -size * 0.46);
  ctx.bezierCurveTo(size * 0.12, -size * 0.9, size * 0.74, -size * 0.53, size * 0.81, -size * 0.15);
  ctx.bezierCurveTo(size * 1.2, size * 0.06, size * 1.08, size * 0.58, size * 0.69, size * 0.64);
  ctx.lineTo(-size * 0.66, size * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#07110b';
  ctx.beginPath();
  ctx.ellipse(0, size * 0.14, size * 0.61, size * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9f99d';
  ctx.beginPath();
  ctx.ellipse(-size * 0.24, size * 0.05, size * 0.07, size * 0.11, 0, 0, Math.PI * 2);
  ctx.ellipse(size * 0.23, size * 0.05, size * 0.07, size * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTrailerZombie(ctx, x, y, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(x + Math.sin(time * 4 + x) * 5, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(8, 13, 18, .92)';
  ctx.strokeStyle = 'rgba(251, 113, 133, .32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -45, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-24, -22, 48, 70);
  ctx.strokeRect(-24, -22, 48, 70);
  ctx.beginPath();
  ctx.moveTo(-18, 44);
  ctx.lineTo(-25, 91);
  ctx.moveTo(18, 44);
  ctx.lineTo(28, 88);
  ctx.moveTo(-18, -7);
  ctx.lineTo(-55, 18);
  ctx.moveTo(18, -7);
  ctx.lineTo(52, -29 + Math.sin(time * 3 + x) * 9);
  ctx.stroke();
  ctx.fillStyle = '#fb7185';
  ctx.shadowColor = '#fb7185';
  ctx.shadowBlur = 12;
  ctx.fillRect(-10, -51, 5, 4);
  ctx.fillRect(6, -51, 5, 4);
  ctx.restore();
}

function drawTrailerHero(ctx, hero, x, y, radius, time, delay = 0) {
  const reveal = Math.max(0, Math.min(1, (time - delay) * 2.8));
  if (reveal <= 0) return;
  ctx.save();
  ctx.globalAlpha = reveal;
  ctx.translate(x, y + (1 - reveal) * 20);
  ctx.shadowColor = hero.color;
  ctx.shadowBlur = 20;
  ctx.fillStyle = 'rgba(3, 10, 22, .86)';
  ctx.strokeStyle = hero.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.font = `${Math.round(radius * 1.05)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(hero.icon, 0, 1);
  ctx.restore();
}

const PLAYER_COLORS = [
  '#0ea5e9',
  '#f59e0b',
  '#a855f7',
  '#ec4899',
  '#22c55e',
  '#f43f5e',
  '#14b8a6',
  '#eab308',
  '#6366f1',
  '#fb923c',
  '#06b6d4',
  '#d946ef',
];
const STORAGE_KEY = 'binzombie_records_v2';

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { highScore: 0, bestWave: 0 };
  } catch {
    return { highScore: 0, bestWave: 0 };
  }
}

function saveRecords(score, wave) {
  const rec = loadRecords();
  const isNew = score > rec.highScore;
  const updated = {
    highScore: Math.max(rec.highScore, score),
    bestWave: Math.max(rec.bestWave, wave),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
  return { ...updated, isNew };
}

class BinZombieGame {
  constructor() {
    this.fx = new FXSystem();
    this.net = new NetClient();
    this.state = 'story';
    this.storyElapsed = 0;
    this.storySceneIndex = -1;
    this.storyPaused = false;
    this.trailerAudioEnabled = false;
    this.characterSelectMode = 'solo';
    this.selectedCharacterId = 'bamin';
    this.touch = { moveId: null, fireId: null, x: 0, y: 0, firing: false };
    this.dialogueCooldown = 34;
    this.dialogueTimer = 0;
    this.keys = new Set();
    this.mouse = {
      x: window.innerWidth / 2 + 160,
      y: window.innerHeight / 2,
      down: false,
      worldX: 1360,
      worldY: 1200,
    };
    this.cameraModeIdx = 0;
    this.camera = { x: 1200, y: 1200, shake: 0, zoom: 1.0, tiltY: 1.0, rot: 0 };
    this.crosshairBloom = 0;

    this.players = new Map();
    this.player = null;
    this.obstacles = [];
    this.sectorWalls = []; // Laser walls separating the 4 zones with wide open gates
    this.sectorPads = [];  // Jump pads, speed pads, lava pools, energy pads
    this.sectorProps = []; // Rich per-zone decorative scenery, props, fissures, crystals, grates
    this.barrels = [];
    this.bullets = [];
    this.enemyProjectiles = [];
    this.zombies = [];
    this.pickups = [];
    this.turrets = [];
    this.muzzleFlashes = [];
    this.allies = [];
    this.portal = null;
    this.rescueTarget = null;
    this.zone = 'arena';
    this.currentSectorId = 'cyber';
    this.activeShopNpc = null;
    this.currentShopItems = [];
    this.pendingMarketPurchaseIds = new Set();
    this.forgeFeedback = null;
    this.arsenalTargetSlot = 0;
    this.arsenalSkillSlot = 0;
    this.arsenalTab = 'weapons';
    this.npcs = [
      { id: 'gunsmith', x: 220, y: 380, r: 24, name: 'Kael (Thợ Rèn)', color: '#fb923c', icon: '⚒️' },
      { id: 'forger', x: 550, y: 340, r: 24, name: 'Vex (Ép Chỉ Số %)', color: '#c084fc', icon: '🎲' },
      { id: 'quartermaster', x: 880, y: 380, r: 24, name: 'Mira (Tiếp Tế)', color: '#4ade80', icon: '🛡️' },
      { id: 'weapon_dealer', x: 800, y: 560, r: 26, name: 'Rhea Vân · Kho Súng', color: '#f472b6', icon: '🔫' },
      { id: 'benrock', x: 170, y: 590, r: 24, name: 'BenRock · Nhà bác học', color: '#fde047', icon: '🧑‍🔬' },
    ];
    this.exitPortal = { x: SANCTUARY_WIDTH / 2, y: 118, radius: 52 };

    this.currentChoices = [];
    this.pendingUpgradePlayers = new Map();
    this.localPickedUpgrade = false;
    this.chronoTimer = 0;
    this.bannerTimer = 0;
    this.vignetteTimer = 0;
    this.netSyncTimer = 0;
    this.inputSendTimer = 0;
    this.adaptiveProfile = getAdaptiveZombieProfile([], 1);
    this.lastTime = performance.now();

    this.resize();
    this.syncRecordsUI();
    this.renderStoryTrailerScene(0);
    this.renderCharacterSelect();
    this.bindEvents();
    this.bindNetEvents();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  syncRecordsUI() {
    const rec = loadRecords();
    document.getElementById('start-highscore').textContent = rec.highScore.toLocaleString();
    document.getElementById('start-bestwave').textContent = rec.bestWave;
    highscoreValueEl.textContent = rec.highScore.toLocaleString();
  }

  createPlayerEntity(id, name, colorIdx, x, y, characterId = this.selectedCharacterId) {
    const character = CHARACTER_ROSTER.find((entry) => entry.id === characterId) || CHARACTER_ROSTER[0];
    const starterSkillId = character.starterSkillId;
    const player = {
      id,
      name: character.name || name || 'Chiến Binh',
      characterId: character.id,
      personality: character.personality,
      color: character.color || PLAYER_COLORS[colorIdx % PLAYER_COLORS.length],
      x,
      y,
      radius: 17,
      angle: 0,
      hp: 115,
      maxHp: 115,
      shield: 0,
      maxShield: 0,
      shieldDelay: 0,
      downed: false,
      reviveProgress: 0,
      coins: 0,
      baseSpeed: 285,
      speedMult: 1,
      damageMult: 1,
      fireRateMult: 1,
      magMult: 1,
      reloadMult: 1,
      bulletSpeedMult: 1,
      critChance: 0.05,
      bonusPellets: 0,
      bonusPierce: 0,
      gunsmith: { dmgLevel: 0, rateLevel: 0, critLevel: 0, magLevel: 0, multiLevel: 0 },
      invulnTimer: 0,
      bleedTimer: 0,
      dashTimer: 0,
      dashDirX: 0,
      dashDirY: 0,
      overdriveTimer: 0,
      speedBoostTimer: 0,
      padCooldown: 0,
      bladeStormTimer: 0,
      bladeStormDamage: 40,
      bladeHitTimer: 0,
      dialogueLockTimer: 0,
      fireTimer: 0,
      reloading: false,
      reloadTimer: 0,
      reloadDuration: 1,
      // 150-weapon system: 4 active slots + full unlocked set
      weaponSlots: ['rusty_carbine', null, null, null],
      activeSlot: 0,
      activeWeaponId: 'rusty_carbine',
      unlockedWeapons: new Set(['rusty_carbine']),
      weaponLevels: { rusty_carbine: 1 },
      weaponAmmo: { rusty_carbine: WEAPON_DEFS.rusty_carbine.magSize },
      // 150-skill catalog, with four active slots (SPACE, Q, E, R).
      skillSlots: [starterSkillId, 'emp', null, null],
      skillState: {
        [starterSkillId]: { level: 1, timer: 0, cooldown: SKILL_DEFS[starterSkillId].cooldown },
        emp: { level: 1, timer: 0, cooldown: SKILL_DEFS.emp.cooldown },
      },
      passives: {
        chainLightning: 0,
        cryo: 0,
        ricochet: 0,
        vampiric: 0,
      },
      vampCounter: 0,
      input: { up: false, down: false, left: false, right: false, shoot: false, aimX: x + 160, aimY: y },
    };
    const passive = character.passive || {};
    player.maxHp += passive.maxHp || 0;
    player.hp = player.maxHp;
    player.maxShield = passive.maxShield || 0;
    player.shield = player.maxShield;
    player.speedMult = passive.speedMult || 1;
    player.damageMult = passive.damageMult || 1;
    player.fireRateMult = passive.fireRateMult || 1;
    player.reloadMult = passive.reloadMult || 1;
    player.magMult = passive.magMult || 1;
    player.bulletSpeedMult = passive.bulletSpeedMult || 1;
    player.critChance += passive.critChance || 0;
    return player;
  }

  renderStoryTrailerScene(index) {
    const scene = STORY_TRAILER_SCENES[index] || STORY_TRAILER_SCENES[0];
    this.storySceneIndex = index;
    storyKickerEl.textContent = scene.kicker;
    storyTitleEl.textContent = scene.title;
    storyCopyEl.textContent = scene.copy;
    storyVoiceSpeakerEl.textContent = scene.speaker.toUpperCase();
    storyVoiceTextEl.textContent = `“${scene.voice}”`;
    storyProgressEl.innerHTML = STORY_TRAILER_SCENES.map((_, sceneIndex) => `<i><span style="transform:scaleX(${sceneIndex < index ? 1 : 0})"></span></i>`).join('');
    storyCaptionEl.classList.remove('scene-cut');
    void storyCaptionEl.offsetWidth;
    storyCaptionEl.classList.add('scene-cut');
    btnStoryContinue.classList.toggle('hidden', index !== STORY_TRAILER_SCENES.length - 1);
    if (this.trailerAudioEnabled) this.playStorySceneAudio(scene);
  }

  speakStoryScene(scene) {
    if (!this.trailerAudioEnabled || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(scene.voice);
    utterance.lang = 'vi-VN';
    utterance.rate = scene.pitch < 1 ? 0.9 : 0.96;
    utterance.pitch = scene.pitch || 1;
    utterance.volume = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const vietnameseVoices = voices.filter((voice) => /^vi([_-]|$)/i.test(voice.lang));
    const voiceHint = scene.pitch < 1
      ? /male|minh|quang|nam/i
      : /female|hoai|mai|linh|thuy|ngoc|huong/i;
    utterance.voice = vietnameseVoices.find((voice) => voiceHint.test(voice.name)) || vietnameseVoices[0] || null;
    window.speechSynthesis.speak(utterance);
  }

  playStorySceneAudio(scene) {
    sound.playTrailerCue(scene.sound);
    this.speakStoryScene(scene);
  }

  updateStoryTrailer(dt) {
    if (this.storyPaused) return;
    this.storyElapsed += dt;
    let sceneStart = 0;
    let sceneIndex = STORY_TRAILER_SCENES.length - 1;
    for (let i = 0; i < STORY_TRAILER_SCENES.length; i++) {
      if (this.storyElapsed < sceneStart + STORY_TRAILER_SCENES[i].duration) {
        sceneIndex = i;
        break;
      }
      sceneStart += STORY_TRAILER_SCENES[i].duration;
    }
    const totalDuration = STORY_TRAILER_SCENES.reduce((sum, scene) => sum + scene.duration, 0);
    if (this.storyElapsed >= totalDuration) {
      this.showStartMenu();
      return;
    }
    if (sceneIndex !== this.storySceneIndex) this.renderStoryTrailerScene(sceneIndex);

    const scene = STORY_TRAILER_SCENES[sceneIndex];
    const sceneProgress = Math.max(0, Math.min(1, (this.storyElapsed - sceneStart) / scene.duration));
    const segments = storyProgressEl.children;
    for (let i = 0; i < segments.length; i++) {
      const fill = i < sceneIndex ? 1 : i === sceneIndex ? sceneProgress : 0;
      const bar = segments[i].firstElementChild;
      if (bar) bar.style.transform = `scaleX(${fill})`;
    }
  }

  drawStoryCinematic(ctx, viewW, viewH) {
    const scene = STORY_TRAILER_SCENES[this.storySceneIndex] || STORY_TRAILER_SCENES[0];
    let sceneStart = 0;
    for (let i = 0; i < this.storySceneIndex; i++) sceneStart += STORY_TRAILER_SCENES[i].duration;
    const localTime = Math.max(0, this.storyElapsed - sceneStart);
    const sceneProgress = Math.min(1, localTime / scene.duration);
    const cover = Math.max(viewW / 1280, viewH / 720);
    const zoom = 0.96 + sceneProgress * 0.08;
    const panX = Math.sin(localTime * 0.22 + this.storySceneIndex) * 15;
    const panY = Math.cos(localTime * 0.18) * 6;

    ctx.save();
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.translate(viewW / 2, viewH / 2);
    ctx.scale(cover * zoom, cover * zoom);
    ctx.translate(-640 + panX, -360 + panY);

    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    if (scene.id === 'kingdom' || scene.id === 'escape') {
      sky.addColorStop(0, '#030914');
      sky.addColorStop(0.55, '#0b2940');
      sky.addColorStop(1, '#071b2a');
    } else if (['lab', 'pulse', 'silence', 'breakout', 'workshop'].includes(scene.id)) {
      sky.addColorStop(0, '#07131d');
      sky.addColorStop(0.62, '#122632');
      sky.addColorStop(1, '#080f17');
    } else {
      sky.addColorStop(0, '#100a18');
      sky.addColorStop(0.6, '#241018');
      sky.addColorStop(1, '#08080d');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(-500, -500, 2280, 1720);

    if (scene.id === 'kingdom') {
      const moon = ctx.createRadialGradient(978, 145, 8, 978, 145, 180);
      moon.addColorStop(0, 'rgba(219, 234, 254, .9)');
      moon.addColorStop(0.18, 'rgba(125, 211, 252, .22)');
      moon.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = moon;
      ctx.fillRect(760, -25, 440, 360);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(978, 145, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#07101b';
      for (let i = 0; i < 14; i++) {
        const x = i * 96 - 30;
        const h = 100 + ((i * 49) % 145);
        ctx.fillRect(x, 405 - h, 80, h);
        ctx.fillStyle = '#facc15';
        for (let wy = 0; wy < 3; wy++) ctx.fillRect(x + 20, 315 - h + wy * 30, 7, 10);
        ctx.fillStyle = '#07101b';
      }
      ctx.fillStyle = '#16263a';
      ctx.fillRect(520, 226, 240, 184);
      ctx.fillRect(560, 190, 160, 36);
      ctx.beginPath();
      ctx.moveTo(520, 230); ctx.lineTo(640, 132); ctx.lineTo(760, 230); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.font = '48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♛', 640, 296);
      ctx.fillStyle = '#061322';
      ctx.fillRect(0, 420, 1280, 300);
      for (let i = 0; i < 11; i++) {
        const y = 450 + i * 27;
        const drift = (localTime * (18 + i * 2)) % 80;
        ctx.strokeStyle = `rgba(125, 211, 252, ${0.13 - i * 0.006})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-50 + drift, y + Math.sin(localTime * 1.4 + i) * 5);
        ctx.lineTo(520 + drift, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#facc15';
      ctx.fillRect(340, 424, 600, 3);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VƯƠNG QUỐC AKLOVIC', 640, 466);
    } else if (scene.id === 'lab') {
      ctx.fillStyle = 'rgba(56, 189, 248, .08)';
      for (let i = 0; i < 9; i++) ctx.fillRect(0, 125 + i * 64, 1280, 1);
      for (let i = 0; i < 14; i++) ctx.fillRect(i * 96 + 25, 100, 1, 460);
      ctx.fillStyle = '#111d27';
      ctx.fillRect(180, 145, 920, 370);
      ctx.fillStyle = '#1f3340';
      ctx.fillRect(424, 152, 340, 360);
      ctx.fillStyle = 'rgba(34, 211, 238, .09)';
      ctx.fillRect(435, 164, 318, 340);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 5;
      ctx.strokeRect(435, 164, 318, 340);
      ctx.fillStyle = 'rgba(132, 204, 22, .7)';
      ctx.beginPath();
      ctx.moveTo(452, 420);
      ctx.bezierCurveTo(500, 387, 528, 434, 574, 397);
      ctx.bezierCurveTo(620, 358, 679, 435, 738, 389);
      ctx.lineTo(738, 495);
      ctx.lineTo(452, 495);
      ctx.closePath();
      ctx.fill();
      drawTrailerSlime(ctx, 595, 370 + Math.sin(localTime * 2) * 8, 65, localTime, 0.95);
      ctx.fillStyle = '#fb7185';
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = localTime % 1 < 0.5 ? 32 : 5;
      ctx.fillRect(190, 165, 18, 18);
      ctx.shadowBlur = 0;
      drawTrailerScientist(ctx, 924, 390, 1.25);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 18px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BENROCK', 920, 558);
    } else if (scene.id === 'pulse') {
      ctx.fillStyle = '#0d1d29';
      ctx.fillRect(130, 110, 1020, 500);
      ctx.strokeStyle = 'rgba(56, 189, 248, .12)';
      for (let i = 0; i < 14; i++) {
        ctx.beginPath(); ctx.moveTo(130 + i * 78, 110); ctx.lineTo(130 + i * 78, 610); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(34, 211, 238, .09)';
      ctx.fillRect(437, 153, 406, 384);
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 5;
      ctx.strokeRect(437, 153, 406, 384);
      const pulse = 1 + Math.sin(localTime * 5) * 0.06;
      ctx.strokeStyle = `rgba(163, 230, 53, ${0.22 + Math.abs(Math.sin(localTime * 5)) * 0.42})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(640, 370, 132 * pulse, 158 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      drawTrailerSlime(ctx, 640, 376, 95, localTime, 0.97);
      ctx.fillStyle = '#111827';
      ctx.fillRect(913, 248, 154, 112);
      ctx.strokeStyle = '#22d3ee';
      ctx.strokeRect(913, 248, 154, 112);
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(928, 314);
      for (let i = 0; i < 10; i++) ctx.lineTo(928 + i * 14, 311 + Math.sin(localTime * 5 - i * 0.8) * (i % 3 === 0 ? 24 : 6));
      ctx.stroke();
      ctx.fillStyle = '#d9f99d';
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.fillText('NHỊP SỐNG: KHÔNG XÁC ĐỊNH', 990, 384);
    } else if (scene.id === 'silence') {
      ctx.fillStyle = '#0a121c';
      ctx.fillRect(110, 105, 1060, 510);
      ctx.fillStyle = '#03070c';
      ctx.fillRect(140, 142, 188, 403);
      ctx.fillStyle = 'rgba(250, 204, 21, .58)';
      ctx.fillRect(319, 145, 10, 400);
      ctx.fillStyle = '#21303a';
      ctx.fillRect(450, 170, 360, 340);
      ctx.fillStyle = 'rgba(132, 204, 22, .28)';
      ctx.fillRect(465, 185, 330, 310);
      ctx.strokeStyle = 'rgba(125, 211, 252, .56)';
      ctx.lineWidth = 5;
      ctx.strokeRect(450, 170, 360, 340);
      drawTrailerSlime(ctx, 636, 380, 65, localTime, 0.8);
      ctx.fillStyle = '#fb7185';
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = localTime % 1.2 < 0.6 ? 30 : 4;
      ctx.fillRect(1040, 145, 21, 21);
      ctx.shadowBlur = 0;
      const leavingAlpha = Math.max(0, 1 - localTime / 3.4);
      if (leavingAlpha > 0) {
        ctx.globalAlpha = leavingAlpha;
        drawTrailerScientist(ctx, 275 - localTime * 33, 423, 0.76);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BUỒNG SỐ 7 · KHÓA TỰ ĐỘNG', 630, 568);
    } else if (scene.id === 'breakout') {
      ctx.fillStyle = '#111722';
      ctx.fillRect(90, 112, 1100, 496);
      ctx.fillStyle = 'rgba(132, 204, 22, .11)';
      ctx.fillRect(220, 160, 860, 370);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(458, 158, 325, 352);
      ctx.fillStyle = 'rgba(101, 163, 13, .22)';
      ctx.fillRect(470, 170, 301, 328);
      ctx.strokeStyle = 'rgba(125, 211, 252, .65)';
      ctx.lineWidth = 4;
      ctx.strokeRect(458, 158, 325, 352);
      ctx.strokeStyle = 'rgba(248, 250, 252, .85)';
      ctx.lineWidth = 3;
      [[520, 205, 555, 292, 505, 359], [730, 186, 680, 277, 754, 330], [610, 410, 550, 360, 574, 299]].forEach(([x1, y1, x2, y2, x3, y3]) => {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
      });
      for (let i = 0; i < 16; i++) {
        const x = 450 + ((i * 89 + localTime * 110) % 360);
        const y = 170 + ((i * 61 + localTime * 80) % 340);
        ctx.fillStyle = 'rgba(186, 230, 253, .58)';
        ctx.save(); ctx.translate(x, y); ctx.rotate(localTime * 2 + i);
        ctx.fillRect(-3, -9, 6, 18); ctx.restore();
      }
      drawTrailerSlime(ctx, 650 + Math.sin(localTime * 1.8) * 28, 378, 132, localTime, 0.96);
      ctx.fillStyle = '#fb7185';
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = localTime % 0.8 < 0.4 ? 42 : 5;
      ctx.fillRect(188, 164, 26, 24);
      ctx.shadowBlur = 0;
      drawTrailerScientist(ctx, 950, 413, 1.12);
      ctx.fillStyle = '#fff';
      ctx.font = '800 15px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BENROCK · QUÁ MUỘN', 954, 562);
    } else if (scene.id === 'escape') {
      ctx.fillStyle = '#030a13';
      ctx.fillRect(0, 338, 1280, 382);
      ctx.fillStyle = '#10161f';
      for (let i = 0; i < 12; i++) {
        const x = i * 114 - 18;
        const h = 75 + (i * 37) % 125;
        ctx.fillRect(x, 360 - h, 76, h);
        ctx.fillStyle = i % 3 === 0 ? '#f97316' : '#67e8f9';
        ctx.fillRect(x + 18, 323 - h, 8, 12);
        ctx.fillStyle = '#10161f';
      }
      for (let i = 0; i < 15; i++) {
        const x = 120 + ((i * 137 + localTime * 115) % 1120);
        const y = 450 + Math.sin(localTime * 1.4 + i) * 72 + (i % 4) * 32;
        drawTrailerSlime(ctx, x, y, 16 + (i % 3) * 8, localTime + i, 0.55);
      }
      const wave = ctx.createLinearGradient(0, 405, 0, 655);
      wave.addColorStop(0, 'rgba(101, 163, 13, .05)');
      wave.addColorStop(0.45, 'rgba(101, 163, 13, .42)');
      wave.addColorStop(1, 'rgba(7, 17, 11, .95)');
      ctx.fillStyle = wave;
      ctx.beginPath();
      ctx.moveTo(0, 535);
      for (let x = 0; x <= 1280; x += 32) ctx.lineTo(x, 510 + Math.sin(x * 0.014 + localTime * 2.5) * 52);
      ctx.lineTo(1280, 720);
      ctx.lineTo(0, 720);
      ctx.closePath();
      ctx.fill();
    } else if (scene.id === 'city') {
      ctx.fillStyle = '#080910';
      ctx.fillRect(0, 350, 1280, 370);
      for (let i = 0; i < 14; i++) {
        const x = i * 94 - 5;
        const height = 90 + ((i * 67) % 180);
        ctx.fillStyle = i % 2 ? '#151723' : '#1c1720';
        ctx.fillRect(x, 350 - height, 78, height);
        for (let wy = 0; wy < 4; wy++) {
          ctx.fillStyle = (i + wy) % 3 === 0 ? 'rgba(251, 191, 36, .8)' : 'rgba(148, 163, 184, .17)';
          ctx.fillRect(x + 15, 370 - height + wy * 34, 7, 12);
          ctx.fillRect(x + 41, 370 - height + wy * 34, 7, 12);
        }
      }
      for (let i = 0; i < 8; i++) {
        const x = 90 + i * 158;
        const flameHeight = 40 + Math.abs(Math.sin(localTime * 5 + i)) * 72;
        ctx.fillStyle = 'rgba(249, 115, 22, .78)';
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.moveTo(x - 24, 359);
        ctx.quadraticCurveTo(x - 5, 359 - flameHeight, x + 2, 350);
        ctx.quadraticCurveTo(x + 32, 360 - flameHeight * 0.75, x + 29, 365);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      for (let i = 0; i < 5; i++) drawTrailerZombie(ctx, 130 + i * 250 + localTime * 14, 592 + (i % 2) * 20, 0.78 + (i % 3) * 0.12, localTime);
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 17px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('AKLOVIC · TÍN HIỆU CẦU CỨU CUỐI CÙNG', 640, 305);
    } else if (scene.id === 'signal') {
      ctx.fillStyle = '#090b12';
      ctx.fillRect(0, 305, 1280, 415);
      for (let i = 0; i < 12; i++) {
        const x = i * 108 - 16;
        const h = 110 + ((i * 43) % 150);
        ctx.fillStyle = i % 2 ? '#17151d' : '#211821';
        ctx.fillRect(x, 380 - h, 88, h);
        ctx.fillStyle = 'rgba(249, 115, 22, .68)';
        ctx.fillRect(x + 19, 336 - h, 8, 14);
        ctx.fillStyle = '#17151d';
      }
      const beam = ctx.createLinearGradient(700, 115, 700, 480);
      beam.addColorStop(0, 'rgba(251, 113, 133, .38)');
      beam.addColorStop(1, 'rgba(251, 113, 133, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(690, 108); ctx.lineTo(555, 470); ctx.lineTo(830, 470); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 42;
      ctx.beginPath();
      ctx.arc(690, 116, 16 + Math.sin(localTime * 9) * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      const rescuer = CHARACTER_ROSTER.find((hero) => hero.id === 'lyra') || CHARACTER_ROSTER[12];
      drawTrailerHero(ctx, rescuer, 690, 485, 57, localTime, 0.3);
      for (let i = 0; i < 3; i++) drawTrailerZombie(ctx, 330 + i * 240, 615, 0.58, localTime);
      ctx.fillStyle = '#fda4af';
      ctx.font = '800 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TÍN HIỆU YẾU · KHU THÀNH NỘI', 690, 574);
    } else if (scene.id === 'workshop') {
      ctx.fillStyle = '#101b27';
      ctx.fillRect(0, 455, 1280, 265);
      ctx.strokeStyle = 'rgba(56, 189, 248, .2)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 150, 0);
        ctx.lineTo(i * 150 + 48, 540);
        ctx.stroke();
      }
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(342, 410, 612, 36);
      ctx.fillStyle = '#475569';
      ctx.fillRect(396, 446, 25, 130);
      ctx.fillRect(865, 446, 25, 130);
      const robotY = 314 + Math.sin(localTime * 1.8) * 6;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#172554';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(535, robotY, 210, 142, 38);
      else ctx.rect(535, robotY, 210, 142);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(596, robotY + 56, 17, 0, Math.PI * 2);
      ctx.arc(684, robotY + 56, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      drawTrailerScientist(ctx, 220, 378, 1.15);
      ctx.fillStyle = '#fde047';
      ctx.font = '800 15px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BENROCK', 220, 526);
      ctx.strokeStyle = 'rgba(125, 211, 252, .3)';
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.ellipse(640, 472, 390, 58 + Math.sin(localTime * 3) * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const titleGlow = ctx.createRadialGradient(640, 150, 20, 640, 150, 390);
      titleGlow.addColorStop(0, 'rgba(56, 189, 248, .22)');
      titleGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = titleGlow;
      ctx.fillRect(120, -70, 1040, 460);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '1000 68px "Segoe UI", sans-serif';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 32;
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('BINZOMBIE', 640, 114);
      ctx.shadowBlur = 0;
      ctx.font = '800 17px "Segoe UI", sans-serif';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('AKLOVIC OUTBREAK', 640, 165);
      CHARACTER_ROSTER.forEach((hero, index) => {
        const row = Math.floor(index / 9);
        const col = index % 9;
        const x = 100 + col * 135;
        const y = 326 + row * 158;
        drawTrailerHero(ctx, hero, x, y, 37, localTime, index * 0.085);
        if (localTime > index * 0.085 + 0.2) {
          ctx.fillStyle = '#f8fafc';
          ctx.font = '700 13px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(hero.name, x, y + 63);
          ctx.fillStyle = hero.gender === 'nữ' ? '#f9a8d4' : '#7dd3fc';
          ctx.font = '700 10px "Segoe UI", sans-serif';
          ctx.fillText(hero.gender === 'nữ' ? 'NỮ' : 'NAM', x, y + 81);
        }
      });
      ctx.strokeStyle = 'rgba(132, 204, 22, .8)';
      ctx.shadowColor = '#84cc16';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 680);
      for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, 672 + Math.sin(x * 0.012 + localTime * 3) * 13);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#a3e635';
      ctx.font = '800 12px "Segoe UI", sans-serif';
      ctx.fillText('TÍN HIỆU LẠ ĐANG PHÁT TỪ DƯỚI LÒNG THÀNH PHỐ', 640, 699);
      const glintX = (localTime * 250) % 1480 - 100;
      ctx.strokeStyle = 'rgba(255, 255, 255, .45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(glintX, 205);
      ctx.lineTo(glintX - 150, 640);
      ctx.stroke();
    }

    for (let i = 0; i < 52; i++) {
      const x = (i * 193 + this.storyElapsed * (8 + i % 4)) % 1280;
      const y = (i * 79 + Math.sin(this.storyElapsed + i) * 24) % 720;
      ctx.fillStyle = `rgba(226, 232, 240, ${0.08 + (i % 4) * 0.035})`;
      ctx.fillRect(x, y, 2, 2);
    }

    const fadeIn = Math.min(1, localTime / 0.42);
    const fadeOut = Math.min(1, Math.max(0, (scene.duration - localTime) / 0.28));
    const fade = Math.min(fadeIn, fadeOut);
    if (fade < 1) {
      ctx.fillStyle = `rgba(0, 0, 0, ${1 - fade})`;
      ctx.fillRect(-500, -500, 2280, 1720);
    }
    ctx.restore();
  }

  showStartMenu() {
    this.storyPaused = true;
    sound.stopTrailerMusic();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    storyPausedLabelEl.classList.add('hidden');
    storyScreen.classList.remove('paused');
    storyScreen.classList.add('hidden');
    characterScreen.classList.add('hidden');
    coopScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    this.state = 'menu';
  }

  describePassive(character) {
    const passive = character.passive || {};
    const traits = [];
    if (passive.speedMult) traits.push(`tốc độ +${Math.round((passive.speedMult - 1) * 100)}%`);
    if (passive.damageMult) traits.push(`sát thương +${Math.round((passive.damageMult - 1) * 100)}%`);
    if (passive.fireRateMult) traits.push(`tốc bắn +${Math.round((1 - passive.fireRateMult) * 100)}%`);
    if (passive.maxHp) traits.push(`máu +${passive.maxHp}`);
    if (passive.maxShield) traits.push(`giáp +${passive.maxShield}`);
    if (passive.critChance) traits.push(`chí mạng +${Math.round(passive.critChance * 100)}%`);
    if (passive.reloadMult) traits.push(`nạp đạn nhanh hơn ${Math.round((1 - passive.reloadMult) * 100)}%`);
    if (passive.magMult) traits.push(`băng đạn +${Math.round((passive.magMult - 1) * 100)}%`);
    return traits.length ? traits.join(' · ') : 'Bộ trang bị cân bằng';
  }

  renderCharacterSelect() {
    characterGridEl.innerHTML = '';
    for (const character of CHARACTER_ROSTER) {
      const skill = SKILL_DEFS[character.starterSkillId];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `character-card ${character.id === this.selectedCharacterId ? 'selected' : ''}`;
      card.style.setProperty('--hero-color', character.color);
      card.innerHTML = `
        <div class="character-card-head">
          <span class="character-avatar">${character.icon}</span>
          <span><strong>${character.name}</strong><small>${character.gender === 'nữ' ? 'Nữ' : 'Nam'} · Cỗ máy chiến đấu</small></span>
        </div>
        <p>${character.biography}</p>
        <p>${character.personality}</p>
        <span class="character-skill">${skill.icon} ${skill.name}</span>
        <small>${character.passiveName}: ${this.describePassive(character)}</small>
      `;
      card.addEventListener('click', () => {
        this.selectedCharacterId = character.id;
        this.renderCharacterSelect();
      });
      characterGridEl.appendChild(card);
    }
  }

  openCharacterSelect(mode) {
    this.characterSelectMode = mode;
    startScreen.classList.add('hidden');
    coopScreen.classList.add('hidden');
    characterScreen.classList.remove('hidden');
    btnCharacterConfirm.textContent = mode === 'coop' ? 'TIẾP TỤC ĐẾN PHÒNG CO-OP' : 'BẮT ĐẦU CHIẾN ĐẤU';
    this.renderCharacterSelect();
    this.state = 'characterselect';
  }

  confirmCharacterSelect() {
    characterScreen.classList.add('hidden');
    if (this.characterSelectMode === 'coop') {
      coopErrorEl.classList.add('hidden');
      coopScreen.classList.remove('hidden');
      this.state = 'menu';
      return;
    }
    this.startSoloRun();
  }

  updateTouchMove(event) {
    const rect = touchMoveEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const max = rect.width * 0.32;
    const dx = event.clientX - centerX;
    const dy = event.clientY - centerY;
    const length = Math.hypot(dx, dy) || 1;
    const scale = Math.min(1, max / length);
    this.touch.x = (dx * scale) / max;
    this.touch.y = (dy * scale) / max;
    touchMoveKnobEl.style.transform = `translate(calc(-50% + ${dx * scale}px), calc(-50% + ${dy * scale}px))`;
  }

  clearTouchMove() {
    this.touch.moveId = null;
    this.touch.x = 0;
    this.touch.y = 0;
    touchMoveKnobEl.style.transform = 'translate(-50%, -50%)';
  }

  clearTouchInput() {
    this.clearTouchMove();
    this.touch.fireId = null;
    this.touch.firing = false;
  }

  setCharacterDialogue(text) {
    characterDialogueEl.textContent = text;
    characterDialogueEl.classList.remove('hidden');
    this.dialogueTimer = 3.4;
  }

  updateCharacterDialogue(dt) {
    if (this.dialogueTimer > 0) {
      this.dialogueTimer -= dt;
      if (this.dialogueTimer <= 0) characterDialogueEl.classList.add('hidden');
    }
    if (this.net.mode === 'client') return;
    this.dialogueCooldown -= dt;
    const safeMoment = this.zone === 'sanctuary' || (this.waveToSpawn === 0 && this.zombies.length === 0);
    if (this.dialogueCooldown > 0 || !safeMoment) return;

    const active = Array.from(this.players.values()).filter((pl) => !pl.downed);
    if (active.length === 0) return;
    const local = this.player;
    const partner = active.find((pl) => pl !== local && Math.hypot(pl.x - local.x, pl.y - local.y) < 460);
    const hero = CHARACTER_ROSTER.find((entry) => entry.id === local.characterId) || CHARACTER_ROSTER[0];
    const lines = [
      `${hero.name}: “AKLOVIC vẫn còn người cần cứu.” · BenRock: “Đúng vậy. Tôi sẽ dẫn đường tới khu tiếp theo.”`,
      `${hero.name}: “Bộ giáp này nghe như sắp rã ra.” · BenRock: “Tôi sẽ ghi chú lại… sau khi thành phố an toàn.”`,
      `${hero.name}: “Ông có biết chất nhầy phát ra tiếng không?” · BenRock: “Tôi biết. Và tôi ước gì mình chưa từng nghe thấy.”`,
      `${hero.name}: “Cảm ơn vì đã tạo ra chúng tôi, BenRock.” · BenRock: “Hãy giúp tôi sửa lại sai lầm này.”`,
    ];
    const text = partner
      ? `${hero.name}: “Cậu còn ổn chứ?” · ${partner.name}: “Ổn. Tiến lên cùng nhau.”`
      : lines[Math.floor(Math.random() * lines.length)];
    local.dialogueLockTimer = Math.max(local.dialogueLockTimer, 1.5);
    if (partner) partner.dialogueLockTimer = Math.max(partner.dialogueLockTimer, 1.5);
    this.setCharacterDialogue(text);
    if (this.net.mode === 'host') this.net.send({ type: 'coop_dialogue', text });
    this.dialogueCooldown = 38 + Math.random() * 28;
  }

  bindNetEvents() {
    this.net.on('error', (msg) => {
      coopErrorEl.textContent = msg.message || 'Lỗi kết nối.';
      coopErrorEl.classList.remove('hidden');
    });

    this.net.on('coop_dialogue', (msg) => this.setCharacterDialogue(msg.text || 'BenRock: “Giữ đội hình, chiến binh.”'));

    this.net.on('joined', (msg) => {
      coopErrorEl.classList.add('hidden');
      coopLobbyControls.classList.add('hidden');
      coopRoomBox.classList.remove('hidden');
      coopRoomCodeEl.textContent = msg.roomCode;
      this.updateLobbyRoleUI(msg.isHost);
    });

    this.net.on('room_update', (msg) => {
      const list = msg.members || [];
      const maxP = msg.maxPlayers || 12;
      if (coopRoomCountEl) coopRoomCountEl.textContent = `(${list.length}/${maxP})`;
      coopMembersEl.innerHTML = list
        .map(
          (m) => `
        <div class="coop-member-item">
          <span>${m.name} ${m.isAdmin ? '<span style="color:#facc15;font-weight:700">👑 ADMIN</span>' : ''} ${m.id === this.net.clientId ? '<small style="color:#38bdf8">(Bạn)</small>' : ''}</span>
          <span>${m.isHost ? '👑 Chủ phòng' : '🟢 Sẵn sàng'}</span>
        </div>`
        )
        .join('');
    });

    this.net.on('host_changed', (msg) => {
      this.updateLobbyRoleUI(msg.newHostId === this.net.clientId);
    });

    this.net.on('coop_started', (msg) => {
      coopScreen.classList.add('hidden');
      if (this.net.mode === 'host') {
        this.startCoopHostRun(msg.members);
      } else {
        this.startCoopClientRun(msg.members);
      }
    });

    this.net.on('player_joined', (msg) => {
      if (this.net.mode === 'host' && this.state !== 'menu' && !this.players.has(msg.id)) {
        const cx = this.zone === 'sanctuary' ? SANCTUARY_WIDTH / 2 : 1200;
        const cy = this.zone === 'sanctuary' ? SANCTUARY_HEIGHT / 2 : 1200;
        const ang = this.players.size * 0.55;
        const pl = this.createPlayerEntity(
          msg.id,
          msg.name,
          this.players.size,
          cx + Math.cos(ang) * 68,
          cy + Math.sin(ang) * 68,
          msg.characterId
        );
        if (msg.isAdmin) applyAdminLoadout(pl);
        this.players.set(msg.id, pl);
        this.emitFx('text', [
          pl.x,
          pl.y - 25,
          `${pl.name} đã tham chiến!`,
          msg.isAdmin ? '#facc15' : '#38bdf8',
          15,
        ]);
      }
    });

    this.net.on('player_left', (msg) => {
      if (this.net.mode === 'host' && this.players.has(msg.id)) {
        const pl = this.players.get(msg.id);
        this.players.delete(msg.id);
        this.pendingUpgradePlayers.delete(msg.id);
        this.emitFx('text', [pl.x, pl.y - 25, `${pl.name} đã rời phòng`, '#94a3b8', 14]);
        this.checkAllUpgradesPicked();
      }
    });

    this.net.on('input', (msg) => {
      if (this.net.mode !== 'host') return;
      const pl = this.players.get(msg.from);
      if (pl) pl.input = msg.input;
    });

    this.net.on('action', (msg) => {
      if (this.net.mode !== 'host') return;
      const pl = this.players.get(msg.from);
      if (!pl) return;
      this.handlePlayerAction(pl, msg);
    });

    this.net.on('state', (snap) => {
      if (this.net.mode !== 'client') return;
      this.applyServerSnapshot(snap);
    });

    this.net.on('fx_event', (msg) => {
      if (this.net.mode !== 'client') return;
      this.playLocalFx(msg.eventName, msg.args);
    });

    this.net.on('coop_upgrade', (msg) => {
      if (this.net.mode !== 'client') return;
      this.openClientUpgradeDraft(msg.wave, msg.choices);
    });

    this.net.on('coop_wave_banner', (msg) => {
      if (this.net.mode !== 'client') return;
      upgradeScreen.classList.add('hidden');
      this.localPickedUpgrade = false;
      this.state = this.activeShopNpc ? 'shop' : 'playing';
      waveBannerSubEl.textContent = msg.sub;
      waveBannerTitleEl.textContent = msg.title;
      waveBannerEl.classList.remove('hidden');
      this.bannerTimer = 2.2;
      this.renderDocks();
    });

    this.net.on('coop_gameover', (msg) => {
      if (this.net.mode !== 'client') return;
      this.score = msg.score;
      this.wave = msg.wave;
      this.kills = msg.kills;
      this.elapsedTime = msg.elapsedTime;
      this.triggerGameOver(true);
    });

    this.net.on('forge_result', (msg) => {
      if (this.net.mode !== 'client') return;
      if (msg.win) sound.playPurchase();
      else sound.playForgeFail();
      this.forgeFeedback = { win: msg.win, text: msg.text };
      if (this.state === 'shop' && this.activeShopNpc === 'forger') {
        this.renderShop();
      }
    });

    this.net.on('disconnected', () => {
      if (this.state !== 'menu' && this.net.mode !== 'solo') {
        this.net.disconnectToSolo();
      }
    });
  }

  updateLobbyRoleUI(isHost) {
    coopRoleBadgeEl.textContent = isHost ? 'CHỦ PHÒNG' : 'THÀNH VIÊN';
    if (isHost) {
      btnStartCoop.classList.remove('hidden');
      coopWaitHostEl.classList.add('hidden');
    } else {
      btnStartCoop.classList.add('hidden');
      coopWaitHostEl.classList.remove('hidden');
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (document.activeElement && document.activeElement.tagName === 'INPUT') {
        if (code === 'Enter' && !coopScreen.classList.contains('hidden')) btnJoinRoom.click();
        return;
      }

      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        if (this.state === 'playing') e.preventDefault();
      }
      this.keys.add(code);

      if (this.state === 'menu' && code === 'Enter' && coopScreen.classList.contains('hidden')) {
        this.openCharacterSelect('solo');
        return;
      }
      if (this.state === 'story' && code === 'Enter') {
        this.showStartMenu();
        return;
      }

      if (this.state === 'upgrade') {
        if (code === 'Digit1' && this.currentChoices[0]) this.selectUpgrade(0);
        if (code === 'Digit2' && this.currentChoices[1]) this.selectUpgrade(1);
        if (code === 'Digit3' && this.currentChoices[2]) this.selectUpgrade(2);
        return;
      }

      if (this.state === 'shop') {
        if (code === 'Escape' || code === 'KeyG') {
          this.closeShop();
          return;
        }
        const num = parseInt(code.replace('Digit', ''), 10);
        if (num >= 1 && num <= this.currentShopItems.length) this.buyShopItem(num - 1);
        return;
      }

      if (this.state === 'arsenal') {
        if (code === 'Escape' || code === 'KeyB') {
          this.closeArsenal();
        }
        return;
      }

      if (code === 'KeyM') {
        const muted = sound.toggleMute();
        btnMute.textContent = muted ? '🔇' : '🔊';
      }

      if (code === 'KeyV' && this.state === 'playing') {
        this.cycleCameraMode();
      }

      if (code === 'KeyB' && this.state === 'playing') {
        this.openArsenal();
        return;
      }

      if (code === 'KeyG' && this.state === 'playing' && this.zone === 'sanctuary') {
        const nearNpc = this.getNearbyNpc();
        if (nearNpc) {
          this.openShop(nearNpc.id);
          return;
        }
      }

      if (code === 'Escape' || code === 'KeyP') {
        if (this.net.mode === 'solo') {
          if (this.state === 'playing') this.pauseGame();
          else if (this.state === 'paused') this.resumeGame();
        }
        return;
      }

      if (this.state !== 'playing') return;

      if (code === 'Digit1') this.dispatchLocalAction({ action: 'switchSlot', slot: 0 });
      if (code === 'Digit2') this.dispatchLocalAction({ action: 'switchSlot', slot: 1 });
      if (code === 'Digit3') this.dispatchLocalAction({ action: 'switchSlot', slot: 2 });
      if (code === 'Digit4') this.dispatchLocalAction({ action: 'switchSlot', slot: 3 });
      if (code === 'KeyF') this.dispatchLocalAction({ action: 'reload' });
      if (code === 'Space') this.dispatchLocalAction({ action: 'skillSlot', slot: 0, aimX: this.mouse.worldX, aimY: this.mouse.worldY });
      if (code === 'KeyQ') this.dispatchLocalAction({ action: 'skillSlot', slot: 1, aimX: this.mouse.worldX, aimY: this.mouse.worldY });
      if (code === 'KeyE') this.dispatchLocalAction({ action: 'skillSlot', slot: 2, aimX: this.mouse.worldX, aimY: this.mouse.worldY });
      if (code === 'KeyR') this.dispatchLocalAction({ action: 'skillSlot', slot: 3, aimX: this.mouse.worldX, aimY: this.mouse.worldY });
    });

    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouse.down = false;
      this.clearTouchInput();
    });
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    window.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        if (this.state === 'playing' && this.zone === 'sanctuary') {
          for (const npc of this.npcs) {
            if (Math.hypot(this.mouse.worldX - npc.x, this.mouse.worldY - npc.y) <= npc.r + 30) {
              this.openShop(npc.id);
              return;
            }
          }
        }
        this.mouse.down = true;
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.down = false;
    });
    window.addEventListener('wheel', (e) => {
      if (this.state !== 'playing' || !this.player) return;
      const validSlots = this.player.weaponSlots
        .map((id, idx) => (id ? idx : -1))
        .filter((idx) => idx !== -1);
      if (validSlots.length <= 1) return;
      const curPos = validSlots.indexOf(this.player.activeSlot);
      const nextPos = (curPos + (e.deltaY > 0 ? 1 : -1) + validSlots.length) % validSlots.length;
      this.dispatchLocalAction({ action: 'switchSlot', slot: validSlots[nextPos] });
    });

    touchMoveEl.addEventListener('pointerdown', (e) => {
      if (this.state !== 'playing') return;
      e.preventDefault();
      this.touch.moveId = e.pointerId;
      touchMoveEl.setPointerCapture(e.pointerId);
      this.updateTouchMove(e);
    });
    touchMoveEl.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.touch.moveId) this.updateTouchMove(e);
    });
    const releaseTouch = (e) => {
      if (e.pointerId === this.touch.moveId) this.clearTouchMove();
      if (e.pointerId === this.touch.fireId) {
        this.touch.fireId = null;
        this.touch.firing = false;
      }
    };
    window.addEventListener('pointerup', releaseTouch);
    window.addEventListener('pointercancel', releaseTouch);
    touchFireEl.addEventListener('pointerdown', (e) => {
      if (this.state !== 'playing') return;
      e.preventDefault();
      this.touch.fireId = e.pointerId;
      this.touch.firing = true;
      touchFireEl.setPointerCapture(e.pointerId);
    });
    touchFireEl.addEventListener('contextmenu', (e) => e.preventDefault());
    for (let slot = 0; slot < 4; slot++) {
      const button = document.getElementById(`touch-skill-${slot}`);
      button.addEventListener('pointerdown', (e) => {
        if (this.state !== 'playing') return;
        e.preventDefault();
        if (!this.player?.skillSlots[slot]) {
          this.openArsenal();
          return;
        }
        this.dispatchLocalAction({
          action: 'skillSlot',
          slot,
          aimX: this.mouse.worldX,
          aimY: this.mouse.worldY,
        });
      });
    }
    touchInteractEl.addEventListener('pointerdown', (e) => {
      if (this.state !== 'playing' || this.zone !== 'sanctuary') return;
      e.preventDefault();
      const npc = this.getNearbyNpc();
      if (npc) this.openShop(npc.id);
    });
    touchSwitchEl.addEventListener('pointerdown', (e) => {
      if (this.state !== 'playing' || !this.player) return;
      e.preventDefault();
      const validSlots = this.player.weaponSlots.map((id, idx) => (id ? idx : -1)).filter((idx) => idx !== -1);
      if (validSlots.length < 2) return;
      const current = validSlots.indexOf(this.player.activeSlot);
      this.dispatchLocalAction({ action: 'switchSlot', slot: validSlots[(current + 1) % validSlots.length] });
    });

    const syncAdminCodeUi = (raw) => {
      const val = String(raw || '');
      if (startCodeInput && startCodeInput.value !== val) startCodeInput.value = val;
      if (coopAdminCodeInput && coopAdminCodeInput.value !== val) coopAdminCodeInput.value = val;
      if (startCodeStatusEl) {
        const ok = isAdminCode(val);
        startCodeStatusEl.classList.toggle('admin', ok);
        startCodeStatusEl.textContent = ok
          ? `👑 ADMIN ĐÃ KÍCH HOẠT: Mở toàn bộ ${WEAPON_CATALOG.length} súng, ${SKILL_CATALOG.length} skill, giáp & chỉ số tối đa!`
          : val.trim()
            ? '❌ Mã không hợp lệ (chỉ có duy nhất 1 mã đặc quyền Admin).'
            : 'Chế độ Thường · Nhập đúng mã duy nhất để nhận đặc quyền Admin';
      }
    };
    if (startCodeInput) startCodeInput.addEventListener('input', (e) => syncAdminCodeUi(e.target.value));
    if (coopAdminCodeInput) coopAdminCodeInput.addEventListener('input', (e) => syncAdminCodeUi(e.target.value));

    btnStoryContinue.addEventListener('click', () => this.showStartMenu());
    btnStorySkip.addEventListener('click', () => this.showStartMenu());
    btnStoryPause.addEventListener('click', () => {
      this.storyPaused = !this.storyPaused;
      btnStoryPause.textContent = this.storyPaused ? '▶ TIẾP TỤC' : 'Ⅱ TẠM DỪNG';
      storyPausedLabelEl.classList.toggle('hidden', !this.storyPaused);
      storyScreen.classList.toggle('paused', this.storyPaused);
      if (this.storyPaused) {
        sound.stopTrailerMusic();
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } else if (this.trailerAudioEnabled) {
        sound.startTrailerMusic();
        this.playStorySceneAudio(STORY_TRAILER_SCENES[this.storySceneIndex] || STORY_TRAILER_SCENES[0]);
      }
    });
    btnStoryAudio.addEventListener('click', async () => {
      this.trailerAudioEnabled = !this.trailerAudioEnabled;
      if (this.trailerAudioEnabled) {
        btnStoryAudio.disabled = true;
        btnStoryAudio.textContent = '⏳ ĐANG BẬT...';
        if (storyAudioStatusEl) storyAudioStatusEl.textContent = 'Đang khởi tạo âm thanh và giọng đọc…';
        const audioReadyPromise = sound.unlockFromUserGesture();
        if (!this.storyPaused) {
          sound.startTrailerMusic();
          this.playStorySceneAudio(STORY_TRAILER_SCENES[this.storySceneIndex] || STORY_TRAILER_SCENES[0]);
        }
        const audioReady = await audioReadyPromise;
        if (audioReady.running) sound.playTrailerAudioCheck();
        btnStoryAudio.disabled = false;
        btnStoryAudio.textContent = '🔇 TẮT TIẾNG';
        if (storyAudioStatusEl) {
          if (audioReady.running) {
            const hasSpeech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
            storyAudioStatusEl.textContent = hasSpeech
              ? 'Âm thanh trình duyệt đang chạy · vừa phát tiếng thử'
              : 'Nhạc/hiệu ứng đã bật · thiết bị không có giọng đọc';
          } else if (audioReady.supported) {
            storyAudioStatusEl.textContent = 'Trình duyệt chưa mở được âm thanh · hãy chạm BẬT TIẾNG lần nữa';
          } else {
            const hasSpeech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
            storyAudioStatusEl.textContent = hasSpeech
              ? 'Thiết bị không hỗ trợ nhạc/hiệu ứng · đang thử lời thoại'
              : 'Thiết bị không hỗ trợ nhạc, hiệu ứng hoặc lời thoại';
          }
        }
      } else {
        sound.stopTrailerMusic();
        sound.setMuted(true);
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        btnStoryAudio.textContent = '🔊 BẬT TIẾNG';
        if (storyAudioStatusEl) storyAudioStatusEl.textContent = 'Âm thanh đang tắt';
      }
    });
    btnStart.addEventListener('click', () => this.openCharacterSelect('solo'));
    btnOpenCoop.addEventListener('click', () => this.openCharacterSelect('coop'));
    btnCharacterConfirm.addEventListener('click', () => this.confirmCharacterSelect());
    btnCharacterBack.addEventListener('click', () => this.showStartMenu());
    btnBackCoop.addEventListener('click', () => {
      this.net.disconnectToSolo();
      coopRoomBox.classList.add('hidden');
      coopLobbyControls.classList.remove('hidden');
      coopScreen.classList.add('hidden');
      startScreen.classList.remove('hidden');
    });
    btnCreateRoom.addEventListener('click', async () => {
      try {
        coopErrorEl.classList.add('hidden');
        await this.net.connect();
        this.net.send({
          type: 'create_room',
          name: coopNameInput.value.trim() || 'Chiến Binh 1',
          characterId: this.selectedCharacterId,
          roomCode: coopRoomInput.value.trim() || 'ZOMBIE',
          adminCode: (coopAdminCodeInput?.value || startCodeInput?.value || '').trim(),
        });
      } catch (err) {
        coopErrorEl.textContent = err.message;
        coopErrorEl.classList.remove('hidden');
      }
    });
    btnJoinRoom.addEventListener('click', async () => {
      try {
        coopErrorEl.classList.add('hidden');
        await this.net.connect();
        this.net.send({
          type: 'join_room',
          name: coopNameInput.value.trim() || 'Chiến Binh',
          characterId: this.selectedCharacterId,
          roomCode: coopRoomInput.value.trim() || 'ZOMBIE',
          adminCode: (coopAdminCodeInput?.value || startCodeInput?.value || '').trim(),
        });
      } catch (err) {
        coopErrorEl.textContent = err.message;
        coopErrorEl.classList.remove('hidden');
      }
    });
    btnLeaveRoom.addEventListener('click', () => {
      this.net.disconnectToSolo();
      coopRoomBox.classList.add('hidden');
      coopLobbyControls.classList.remove('hidden');
    });
    btnStartCoop.addEventListener('click', () => this.net.send({ type: 'start_coop' }));
    btnArsenal.addEventListener('click', () => {
      if (this.state === 'playing') this.openArsenal();
    });
    btnCloseArsenal.addEventListener('click', () => this.closeArsenal());
    if (tabArsenalWeapons) {
      tabArsenalWeapons.addEventListener('click', () => {
        this.arsenalTab = 'weapons';
        this.renderArsenal();
      });
    }
    if (tabArsenalSkills) {
      tabArsenalSkills.addEventListener('click', () => {
        this.arsenalTab = 'skills';
        this.renderArsenal();
      });
    }
    btnCamera.addEventListener('click', () => {
      if (this.state === 'playing') this.cycleCameraMode();
    });
    cameraBadgeEl.addEventListener('click', () => {
      if (this.state === 'playing') this.cycleCameraMode();
    });
    btnMute.addEventListener('click', () => {
      const muted = sound.toggleMute();
      btnMute.textContent = muted ? '🔇' : '🔊';
    });
    btnPause.addEventListener('click', () => {
      if (this.state === 'playing' && this.net.mode === 'solo') this.pauseGame();
    });
    btnResume.addEventListener('click', () => this.resumeGame());
    btnRestartPause.addEventListener('click', () => this.startSoloRun());
    btnRestart.addEventListener('click', () => {
      if (this.net.mode === 'solo') this.startSoloRun();
      else {
        gameoverScreen.classList.add('hidden');
        if (this.net.mode === 'host') this.net.send({ type: 'start_coop' });
        else {
          startScreen.classList.remove('hidden');
          this.state = 'menu';
        }
      }
    });
    btnCloseShop.addEventListener('click', () => this.closeShop());
  }

  dispatchLocalAction(payload) {
    if (this.net.mode === 'client') {
      this.net.send({ type: 'action', ...payload });
    } else if (this.player) {
      this.handlePlayerAction(this.player, payload);
    }
  }

  handlePlayerAction(pl, msg) {
    if (!pl) return;
    if (msg.action === 'switchSlot') this.switchSlotFor(pl, msg.slot);
    else if (msg.action === 'equipWeapon') this.equipWeaponFromArsenal(pl, msg.weaponId, msg.slot);
    else if (msg.action === 'equipSkill') this.equipSkillFromArsenal(pl, msg.skillId, msg.slot);
    else if (msg.action === 'reload') this.startReloadFor(pl);
    else if (msg.action === 'skillSlot') this.triggerSkillSlotFor(pl, msg.slot, msg.aimX, msg.aimY);
    else if (msg.action === 'selectUpgrade') this.applyPlayerUpgrade(pl, msg.index);
    else if (msg.action === 'buyShop') this.applyPlayerShopBuy(pl, msg.npcId, msg.index, msg.itemId);
  }

  initArena() {
    // 4 Interconnected 2400x2400 Sectors inside 4800x4800 Mega-Map
    this.obstacles = [];
    const obsKindBySec = { cyber: 'server', biolab: 'bio_tank', magma: 'furnace', void: 'obelisk' };
    for (const sec of SECTOR_ZONES) {
      const cx = (sec.x0 + sec.x1) / 2;
      const cy = (sec.y0 + sec.y1) / 2;
      const r1 = sec.id === 'void' ? 44 : 48;
      const kind = obsKindBySec[sec.id] || 'pillar';
      const basePts = [
        { x: cx - 350, y: cy - 270, r: r1 },
        { x: cx + 350, y: cy - 270, r: r1 },
        { x: cx - 350, y: cy + 270, r: r1 },
        { x: cx + 350, y: cy + 270, r: r1 },
        { x: cx - 710, y: cy, r: 56 },
        { x: cx + 710, y: cy, r: 56 },
        { x: cx, y: cy - 660, r: 56 },
        { x: cx, y: cy + 660, r: 56 },
        // Outer corner cover monoliths/towers for tactical depth
        { x: cx - 860, y: cy - 860, r: 44 },
        { x: cx + 860, y: cy - 860, r: 44 },
        { x: cx - 860, y: cy + 860, r: 44 },
        { x: cx + 860, y: cy + 860, r: 44 },
      ];
      basePts.forEach((pt, idx) => {
        this.obstacles.push({
          ...pt,
          secId: sec.id,
          kind,
          variant: idx,
          color: sec.pillarColor,
          border: sec.accent,
          secondary: sec.secondaryAccent || sec.accent,
        });
      });
    }

    // Sector divider walls with wide 520px open laser archways connecting all 4 zones!
    const gateHalf = 260;
    this.sectorWalls = [
      // Vertical divider at x = 2400 (gates at y=1200 and y=3600)
      { x1: 2388, y1: 0, x2: 2412, y2: 1200 - gateHalf, color: '#38bdf8' },
      { x1: 2388, y1: 1200 + gateHalf, x2: 2412, y2: 2400 - 200, color: '#4ade80' },
      { x1: 2388, y1: 2400 + 200, x2: 2412, y2: 3600 - gateHalf, color: '#f97316' },
      { x1: 2388, y1: 3600 + gateHalf, x2: 2412, y2: 4800, color: '#c084fc' },
      // Horizontal divider at y = 2400 (gates at x=1200 and x=3600)
      { x1: 0, y1: 2388, x2: 1200 - gateHalf, y2: 2412, color: '#38bdf8' },
      { x1: 1200 + gateHalf, y1: 2388, x2: 2400 - 200, y2: 2412, color: '#f97316' },
      { x1: 2400 + 200, y1: 2388, x2: 3600 - gateHalf, y2: 2412, color: '#4ade80' },
      { x1: 3600 + gateHalf, y1: 2388, x2: 4800, y2: 2412, color: '#c084fc' },
    ];

    // Interactive environmental pads per zone (Speed pads, Bio-acid vats, Lava pools, Jump warps!)
    this.sectorPads = [
      // Cảng Tây AKLOVIC (bệ tăng tốc dọc cầu cảng)
      { x: 640, y: 640, r: 44, kind: 'speed', color: '#38bdf8', label: '⚡ TĂNG TỐC' },
      { x: 1760, y: 1760, r: 44, kind: 'speed', color: '#38bdf8', label: '⚡ TĂNG TỐC' },
      // Bio-Lab (Natural Bio-Acid Hazards)
      { x: 3150, y: 820, r: 64, kind: 'acid', color: '#a3e635', label: '☣ AXIT' },
      { x: 4050, y: 1580, r: 64, kind: 'acid', color: '#a3e635', label: '☣ AXIT' },
      // Phố Cháy (hố lửa và vùng đường nóng)
      { x: 820, y: 3150, r: 70, kind: 'lava', color: '#f97316', label: '🔥 HỐ LỬA' },
      { x: 1580, y: 4050, r: 70, kind: 'lava', color: '#f97316', label: '🔥 HỐ LỬA' },
      // Thành Nội Hoàng Gia (trạm năng lượng và cổng ngầm nối hai đầu thành phố)
      { x: 3600, y: 3100, r: 44, kind: 'energy', color: '#c084fc', label: '👑 HỒI CHIÊU' },
      { x: 4200, y: 4200, r: 46, kind: 'warp', targetX: 640, targetY: 1760, color: '#e879f9', label: '🚇 CỔNG TỚI CẢNG TÂY' },
      { x: 640, y: 1760, r: 46, kind: 'warp', targetX: 4200, targetY: 4200, color: '#e879f9', label: '🚇 CỔNG TỚI THÀNH NỘI' },
    ];

    this.buildSectorScenery();

    this.barrels = [];
    for (let i = 0; i < 16; i++) this.spawnBarrel();
  }

  buildSectorScenery() {
    // Deterministic PRNG so host and co-op clients see identical rich props
    let seed = 20261201;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const props = [];

    // 1) CẢNG TÂY: bến container, phao dẫn luồng và đường kẻ cầu cảng.
    const cyberPts = [
      { x: 680, y: 1200, w: 120, h: 120, angle: 0 },
      { x: 1720, y: 1200, w: 120, h: 120, angle: 0 },
      { x: 1200, y: 680, w: 120, h: 120, angle: 0 },
      { x: 1200, y: 1720, w: 120, h: 120, angle: 0 },
    ];
    for (const pt of cyberPts) {
      props.push({ secId: 'cyber', kind: 'helipad', x: pt.x, y: pt.y, r: 62 });
    }
    for (let i = 0; i < 24; i++) {
      props.push({
        secId: 'cyber',
        kind: i % 3 === 0 ? 'cyber_vent' : 'circuit_node',
        x: 160 + rand() * 2080,
        y: 160 + rand() * 2080,
        w: 44 + rand() * 54,
        h: 32 + rand() * 36,
        rot: Math.floor(rand() * 4) * (Math.PI / 2),
        phase: rand() * 6.28,
      });
    }

    // 2) VIỆN BENROCK: vũng chất nhầy, thùng mẫu vật và vòng phong tỏa.
    for (let i = 0; i < 22; i++) {
      const lobes = Array.from({ length: 4 }, () => ({
        dx: (rand() - 0.5) * 46,
        dy: (rand() - 0.5) * 46,
        r: 18 + rand() * 28,
      }));
      props.push({
        secId: 'biolab',
        kind: 'slime_puddle',
        x: 2560 + rand() * 2080,
        y: 160 + rand() * 2080,
        r: 36 + rand() * 34,
        phase: rand() * 6.28,
        lobes,
      });
    }
    for (let i = 0; i < 16; i++) {
      props.push({
        secId: 'biolab',
        kind: i % 2 === 0 ? 'bio_crate' : 'petri_decal',
        x: 2580 + rand() * 2040,
        y: 180 + rand() * 2040,
        w: 46 + rand() * 24,
        h: 30 + rand() * 18,
        r: 42 + rand() * 28,
        rot: rand() * Math.PI,
      });
    }

    // 3) PHỐ CHÁY: mặt đường nứt, hố nổ, đống sắt vụn và tàn lửa.
    for (let i = 0; i < 26; i++) {
      const x = 160 + rand() * 2080;
      const y = 2560 + rand() * 2080;
      const pts = [{ x: 0, y: 0 }];
      let ang = rand() * Math.PI * 2;
      for (let s = 1; s <= 4; s++) {
        ang += (rand() - 0.5) * 1.1;
        pts.push({
          x: pts[s - 1].x + Math.cos(ang) * (24 + rand() * 32),
          y: pts[s - 1].y + Math.sin(ang) * (24 + rand() * 32),
        });
      }
      props.push({
        secId: 'magma',
        kind: 'lava_crack',
        x,
        y,
        r: 130,
        pts,
        phase: rand() * 6.28,
      });
    }
    for (let i = 0; i < 16; i++) {
      props.push({
        secId: 'magma',
        kind: i % 2 === 0 ? 'foundry_grate' : 'ash_crater',
        x: 180 + rand() * 2040,
        y: 2580 + rand() * 2040,
        w: 76 + rand() * 44,
        h: 56 + rand() * 34,
        r: 34 + rand() * 32,
        rot: Math.floor(rand() * 2) * (Math.PI / 2),
      });
    }
    for (let i = 0; i < 42; i++) {
      props.push({
        secId: 'magma',
        kind: 'ember',
        x: 120 + rand() * 2160,
        y: 2520 + rand() * 2160,
        r: 2 + rand() * 3.5,
        phase: rand() * 10,
        speed: 0.7 + rand() * 1.2,
      });
    }

    // 4) THÀNH NỘI: quảng trường hoàng gia, tượng đài vỡ và đèn đường còn sáng.
    for (let i = 0; i < 10; i++) {
      props.push({
        secId: 'void',
        kind: 'rune_circle',
        x: 2620 + rand() * 1960,
        y: 2620 + rand() * 1960,
        r: 58 + rand() * 46,
        phase: rand() * 6.28,
        speed: (rand() > 0.5 ? 1 : -1) * (0.25 + rand() * 0.4),
      });
    }
    for (let i = 0; i < 24; i++) {
      const shards = Array.from({ length: 3 + Math.floor(rand() * 3) }, () => ({
        ang: rand() * Math.PI * 2,
        len: 12 + rand() * 18,
        w: 6 + rand() * 6,
      }));
      props.push({
        secId: 'void',
        kind: i % 3 === 0 ? 'ruin_stone' : 'crystal_cluster',
        x: 2540 + rand() * 2120,
        y: 2540 + rand() * 2120,
        r: 34,
        w: 58 + rand() * 42,
        h: 44 + rand() * 36,
        rot: rand() * Math.PI,
        shards,
        phase: rand() * 6.28,
      });
    }
    for (let i = 0; i < 42; i++) {
      props.push({
        secId: 'void',
        kind: 'void_wisp',
        x: 2520 + rand() * 2160,
        y: 2520 + rand() * 2160,
        r: 2.2 + rand() * 3.2,
        phase: rand() * 10,
        speed: 0.5 + rand() * 1.1,
      });
    }

    // Gate directional signposts painted at all 4 inter-zone archways
    props.push(
      { secId: 'gate', kind: 'gate_sign', x: 2295, y: 1200, text: 'KHU 2 ▶ VIỆN BENROCK', color: '#4ade80', rot: 0 },
      { secId: 'gate', kind: 'gate_sign', x: 2505, y: 1200, text: '◀ KHU 1 CẢNG TÂY', color: '#38bdf8', rot: 0 },
      { secId: 'gate', kind: 'gate_sign', x: 1200, y: 2295, text: '▼ KHU 3 PHỐ CHÁY', color: '#f97316', rot: 0 },
      { secId: 'gate', kind: 'gate_sign', x: 1200, y: 2505, text: '▲ KHU 1 CẢNG TÂY', color: '#38bdf8', rot: 0 },
      { secId: 'gate', kind: 'gate_sign', x: 3600, y: 2295, text: '▼ KHU 4 THÀNH NỘI', color: '#c084fc', rot: 0 },
      { secId: 'gate', kind: 'gate_sign', x: 3600, y: 2505, text: '▲ KHU 2 VIỆN BENROCK', color: '#4ade80', rot: 0 },
      { secId: 'gate', kind: 'gate_sign', x: 2295, y: 3600, text: 'KHU 4 ▶ THÀNH NỘI', color: '#c084fc', rot: 0 },
      { secId: 'gate', kind: 'gate_sign', x: 2505, y: 3600, text: '◀ KHU 3 PHỐ CHÁY', color: '#f97316', rot: 0 }
    );

    this.sectorProps = props;
  }

  spawnBarrel() {
    for (let attempt = 0; attempt < 25; attempt++) {
      const x = 220 + Math.random() * (ARENA_SIZE - 440);
      const y = 220 + Math.random() * (ARENA_SIZE - 440);
      if (Math.abs(x - SECTOR_SIZE) < 90 || Math.abs(y - SECTOR_SIZE) < 90) continue;
      if (this.player && Math.hypot(x - this.player.x, y - this.player.y) < 260) continue;
      if (this.obstacles.some((o) => Math.hypot(x - o.x, y - o.y) < o.r + 50)) continue;
      this.barrels.push({ x, y, r: 19, hp: 35, maxHp: 35, pulse: Math.random() * 6 });
      return;
    }
  }

  startSoloRun() {
    this.net.disconnectToSolo();
    const localPlayer = this.createPlayerEntity('solo', 'Bạn', 0, 1200, 1200, this.selectedCharacterId);
    const enteredCode = (startCodeInput?.value || coopAdminCodeInput?.value || '').trim();
    if (isAdminCode(enteredCode)) {
      applyAdminLoadout(localPlayer);
    }
    this.setupWorldRun(new Map([['solo', localPlayer]]), 'solo');
  }

  startCoopHostRun(members) {
    const map = new Map();
    const spawnRad = members.length > 6 ? 88 : 56;
    members.forEach((m, idx) => {
      const ang = (Math.PI * 2 * idx) / Math.max(1, members.length);
      const px = 1200 + (members.length > 1 ? Math.cos(ang) * spawnRad : 0);
      const py = 1200 + (members.length > 1 ? Math.sin(ang) * spawnRad : 0);
      const pl = this.createPlayerEntity(m.id, m.name, idx, px, py, m.characterId);
      if (m.isAdmin) applyAdminLoadout(pl);
      map.set(m.id, pl);
    });
    this.setupWorldRun(map, this.net.clientId);
  }

  startCoopClientRun(members) {
    sound.init();
    this.fx.reset();
    this.pendingMarketPurchaseIds.clear();
    this.dialogueTimer = 0;
    this.clearTouchInput();
    this.players.clear();
    members.forEach((m, idx) => {
      const pl = this.createPlayerEntity(m.id, m.name, idx, 1200, 1200, m.characterId);
      if (m.isAdmin) applyAdminLoadout(pl);
      this.players.set(m.id, pl);
    });
    this.player = this.players.get(this.net.clientId);
    this.initArena();
    this.zone = 'arena';
    this.currentSectorId = 'cyber';
    this.bullets = [];
    this.enemyProjectiles = [];
    this.zombies = [];
    this.pickups = [];
    this.turrets = [];
    this.muzzleFlashes = [];
    this.allies = [];
    this.portal = null;
    this.rescueTarget = null;
    this.score = 0;
    this.kills = 0;
    this.combo = 1.0;
    this.comboTimer = 0;
    this.wave = 1;
    this.waveTotal = 18;
    this.waveKilled = 0;
    this.waveToSpawn = 18;

    const camMode = CAMERA_MODES[this.cameraModeIdx];
    this.camera = { x: 1200, y: 1200, shake: 0, zoom: camMode.zoom, tiltY: camMode.tiltY, rot: camMode.rot };
    this.updateCameraBadge();

    startScreen.classList.add('hidden');
    storyScreen.classList.add('hidden');
    characterScreen.classList.add('hidden');
    coopScreen.classList.add('hidden');
    upgradeScreen.classList.add('hidden');
    shopScreen.classList.add('hidden');
    arsenalScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    hudEl.classList.remove('hidden');

    this.state = 'playing';
    this.renderDocks();
    this.updateHUD();
  }

  setupWorldRun(playersMap, localId) {
    sound.init();
    this.fx.reset();
    this.pendingMarketPurchaseIds.clear();
    this.dialogueTimer = 0;
    this.clearTouchInput();
    this.bullets.length = 0;
    this.enemyProjectiles.length = 0;
    this.zombies.length = 0;
    this.pickups.length = 0;
    this.turrets.length = 0;
    this.muzzleFlashes.length = 0;
    this.allies.length = 0;
    this.portal = null;
    this.rescueTarget = null;
    this.zone = 'arena';
    this.currentSectorId = 'cyber';
    this.activeShopNpc = null;
    this.pendingUpgradePlayers.clear();
    this.chronoTimer = 0;

    this.players = playersMap;
    this.player = this.players.get(localId);

    this.initArena();
    const camMode = CAMERA_MODES[this.cameraModeIdx];
    this.camera = { x: 1200, y: 1200, shake: 0, zoom: camMode.zoom, tiltY: camMode.tiltY, rot: camMode.rot };
    this.updateCameraBadge();

    this.score = 0;
    this.kills = 0;
    this.combo = 1.0;
    this.comboTimer = 0;
    this.wave = 1;
    this.waveClearing = false;
    this.waveClearTimer = 0;
    this.elapsedTime = 0;

    startScreen.classList.add('hidden');
    storyScreen.classList.add('hidden');
    characterScreen.classList.add('hidden');
    coopScreen.classList.add('hidden');
    upgradeScreen.classList.add('hidden');
    shopScreen.classList.add('hidden');
    arsenalScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    hudEl.classList.remove('hidden');

    this.state = 'playing';
    this.startWave(1);
    this.renderDocks();
    this.updateHUD();
  }

  cycleCameraMode() {
    this.cameraModeIdx = (this.cameraModeIdx + 1) % CAMERA_MODES.length;
    this.updateCameraBadge(true);
    sound.playReload();
  }

  updateCameraBadge(flash = false) {
    const mode = CAMERA_MODES[this.cameraModeIdx];
    cameraBadgeEl.textContent = `🎥 Góc nhìn: ${mode.label} [V]`;
    if (flash) {
      cameraBadgeEl.classList.add('flash');
      clearTimeout(this._camFlashTimer);
      this._camFlashTimer = setTimeout(() => cameraBadgeEl.classList.remove('flash'), 450);
    }
  }

  openArsenal() {
    if (!this.player) return;
    this.arsenalTargetSlot = this.player.activeSlot;
    this.state = 'arsenal';
    this.mouse.down = false;
    this.renderArsenal();
    arsenalScreen.classList.remove('hidden');
  }

  closeArsenal() {
    arsenalScreen.classList.add('hidden');
    this.state = 'playing';
    this.lastTime = performance.now();
    this.renderDocks();
    this.updateHUD();
  }

  renderArsenal() {
    const p = this.player;
    if (!p) return;
    const isSkills = this.arsenalTab === 'skills';
    if (tabArsenalWeapons) tabArsenalWeapons.classList.toggle('active', !isSkills);
    if (tabArsenalSkills) tabArsenalSkills.classList.toggle('active', isSkills);

    const pickerEl = document.getElementById('arsenal-slot-picker');
    const gridEl = document.getElementById('arsenal-grid');
    pickerEl.innerHTML = '';
    gridEl.innerHTML = '';

    if (isSkills) {
      const skillKeys = ['SPACE', 'Q', 'E', 'R'];
      if (arsenalTitleEl) arsenalTitleEl.textContent = `${SKILL_CATALOG.length} KỸ NĂNG · TỐI ĐA 4 Ô [SPACE / Q / E / R]`;
      if (arsenalSubtitleEl) {
        arsenalSubtitleEl.innerHTML = `Bấm vào kỹ năng đã mở khóa để lắp vào ô đang chọn (<strong id="arsenal-active-slot">${skillKeys[this.arsenalSkillSlot]}</strong>).`;
      }
      for (let s = 0; s < 4; s++) {
        const sid = p.skillSlots[s];
        const sDef = sid ? SKILL_DEFS[sid] : null;
        const btn = document.createElement('button');
        btn.className = `arsenal-slot-btn ${this.arsenalSkillSlot === s ? 'active' : ''}`;
        btn.textContent = `[${skillKeys[s]}] ${sDef ? `${sDef.icon} ${sDef.name}` : 'Trống'}`;
        btn.addEventListener('click', () => {
          this.arsenalSkillSlot = s;
          this.renderArsenal();
        });
        pickerEl.appendChild(btn);
      }

      for (const sk of SKILL_CATALOG) {
        const st = p.skillState[sk.id];
        const unlocked = Boolean(st);
        const eqSlot = p.skillSlots.indexOf(sk.id);
        const card = document.createElement('button');
        card.className = `arsenal-card ${eqSlot !== -1 ? 'equipped' : ''}`;
        card.disabled = !unlocked;
        card.innerHTML = `
          <div class="arsenal-card-head">
            <span style="color:${unlocked ? '#38bdf8' : '#64748b'}">${sk.icon} Lv.${st ? st.level : 0}</span>
            <span>${eqSlot !== -1 ? `Ô [${skillKeys[eqSlot]}]` : unlocked ? 'Đã mở' : '🔒'}</span>
          </div>
          <div class="arsenal-card-name" style="color:${unlocked ? '#fff' : '#64748b'}">${sk.name}</div>
          <div class="arsenal-card-stats">Hồi ${sk.cooldown}s · ${sk.desc}</div>
        `;
        card.addEventListener('click', () => {
          if (!unlocked) return;
          this.dispatchLocalAction({ action: 'equipSkill', skillId: sk.id, slot: this.arsenalSkillSlot });
          sound.playLevelUp();
          if (this.net.mode === 'client') {
            this.equipSkillFromArsenal(p, sk.id, this.arsenalSkillSlot);
          }
          this.renderArsenal();
        });
        gridEl.appendChild(card);
      }
      return;
    }

    if (arsenalTitleEl) arsenalTitleEl.textContent = `${WEAPON_CATALOG.length} VŨ KHÍ · LẮP VÀO Ô [1–4]`;
    if (arsenalSubtitleEl) {
      arsenalSubtitleEl.innerHTML = `Bấm vào trang bị đã mở khóa để lắp ngay vào ô đang chọn (<strong id="arsenal-active-slot">Ô ${this.arsenalTargetSlot + 1}</strong>).`;
    }
    for (let s = 0; s < 4; s++) {
      const wepId = p.weaponSlots[s];
      const wName = wepId ? WEAPON_DEFS[wepId].name : 'Trống';
      const btn = document.createElement('button');
      btn.className = `arsenal-slot-btn ${this.arsenalTargetSlot === s ? 'active' : ''}`;
      btn.textContent = `[${s + 1}] ${wName}`;
      btn.addEventListener('click', () => {
        this.arsenalTargetSlot = s;
        this.renderArsenal();
      });
      pickerEl.appendChild(btn);
    }

    for (const w of WEAPON_CATALOG) {
      const unlocked = p.unlockedWeapons.has(w.id);
      const eqSlot = p.weaponSlots.indexOf(w.id);
      const card = document.createElement('button');
      card.className = `arsenal-card ${eqSlot !== -1 ? 'equipped' : ''}`;
      card.disabled = !unlocked;
      card.innerHTML = `
        <div class="arsenal-card-head">
          <span style="color:${w.color}">#${w.index} ${w.category} · T${w.tier}</span>
          <span>${eqSlot !== -1 ? `Ô [${eqSlot + 1}]` : unlocked ? 'Đã mở' : '🔒'}</span>
        </div>
        <div class="arsenal-card-name" style="color:${unlocked ? '#fff' : '#64748b'}">${w.name}</div>
        <div class="arsenal-card-stats">DMG ${w.damage} · Tia ${w.pellets} · Băng ${w.magSize}${w.splashRadius ? ' · Nổ' : ''}${w.pierce ? ` · Xuyên ${w.pierce}` : ''}</div>
      `;
      card.addEventListener('click', () => {
        if (!unlocked) return;
        this.dispatchLocalAction({ action: 'equipWeapon', weaponId: w.id, slot: this.arsenalTargetSlot });
        sound.playReload();
        // Optimistic local update for client responsiveness
        if (this.net.mode === 'client') {
          this.equipWeaponFromArsenal(p, w.id, this.arsenalTargetSlot);
        }
        this.renderArsenal();
      });
      gridEl.appendChild(card);
    }
  }

  equipSkillFromArsenal(pl, skillId, targetSlot) {
    if (!pl.skillState[skillId] || targetSlot < 0 || targetSlot > 3) return;
    const prevIdx = pl.skillSlots.indexOf(skillId);
    if (prevIdx !== -1 && prevIdx !== targetSlot) {
      pl.skillSlots[prevIdx] = pl.skillSlots[targetSlot];
    }
    pl.skillSlots[targetSlot] = skillId;
    if (pl.id === this.player?.id) this.renderDocks();
  }

  equipWeaponFromArsenal(pl, weaponId, targetSlot) {
    if (!pl.unlockedWeapons.has(weaponId) || targetSlot < 0 || targetSlot > 3) return;
    const prevIdx = pl.weaponSlots.indexOf(weaponId);
    if (prevIdx !== -1 && prevIdx !== targetSlot) {
      pl.weaponSlots[prevIdx] = pl.weaponSlots[targetSlot];
    }
    pl.weaponSlots[targetSlot] = weaponId;
    pl.activeSlot = targetSlot;
    pl.activeWeaponId = weaponId;
    pl.reloading = false;
    if (pl.weaponAmmo[weaponId] === undefined) {
      pl.weaponAmmo[weaponId] = this.getMaxMag(WEAPON_DEFS[weaponId], pl);
    }
    if (pl.id === this.player.id) this.renderDocks();
  }

  emitFx(eventName, args) {
    this.playLocalFx(eventName, args);
    if (this.net.mode === 'host') {
      this.net.send({ type: 'fx_event', eventName, args });
    }
  }

  playLocalFx(eventName, args) {
    if (eventName === 'burst') this.fx.spawnBurst(...args);
    else if (eventName === 'dirSparks') this.fx.spawnDirectionalSparks(...args);
    else if (eventName === 'ring') this.fx.spawnRing(...args);
    else if (eventName === 'lightning') this.fx.spawnLightning(...args);
    else if (eventName === 'text') this.fx.spawnText(...args);
    else if (eventName === 'splatter') this.fx.addSplatter(...args);
    else if (eventName === 'scorch') this.fx.addScorch(...args);
    else if (eventName === 'acidPool') this.fx.spawnAcidPool(...args);
    else if (eventName === 'orbitalBeam') this.fx.spawnOrbitalBeam(...args);
    else if (eventName === 'casing') this.fx.spawnCasing(...args);
    else if (eventName === 'blackhole') {
      const [x, y, radius, duration] = args;
      this.fx.blackholes.push({ x, y, radius, life: duration, maxLife: duration });
    } else if (eventName === 'healZone') {
      const [x, y, radius, duration] = args;
      this.fx.healZones.push({ x, y, radius, life: duration, maxLife: duration, tick: 0 });
    } else if (eventName === 'muzzle') {
      const [x, y, angle, size, color] = args;
      this.muzzleFlashes.push({ x, y, angle, size, color, life: 0.06 });
    } else if (eventName === 'sound') {
      const [method, ...rest] = args;
      if (typeof sound[method] === 'function') sound[method](...rest);
    } else if (eventName === 'shake') {
      this.camera.shake = Math.max(this.camera.shake, args[0]);
    }
  }

  getNearbyNpc() {
    if (this.zone !== 'sanctuary' || !this.player) return null;
    for (const npc of this.npcs) {
      if (Math.hypot(this.player.x - npc.x, this.player.y - npc.y) <= 105) return npc;
    }
    return null;
  }

  openShop(npcId) {
    if (npcId === 'benrock') {
      const hero = CHARACTER_ROSTER.find((entry) => entry.id === this.player.characterId) || CHARACTER_ROSTER[0];
      this.setCharacterDialogue(`${hero.name}: “Tôi sẽ đưa AKLOVIC trở lại.” · BenRock: “Tôi sẽ ở trạm để hỗ trợ cậu.”`);
      return;
    }
    this.activeShopNpc = npcId;
    this.forgeFeedback = null;
    this.state = 'shop';
    this.mouse.down = false;
    this.renderShop();
    shopScreen.classList.remove('hidden');
  }

  closeShop() {
    shopScreen.classList.add('hidden');
    this.activeShopNpc = null;
    this.forgeFeedback = null;
    this.state = 'playing';
    this.lastTime = performance.now();
    this.renderDocks();
    this.updateHUD();
  }

  renderShop() {
    const p = this.player;
    if (!p) return;
    const npcId = this.activeShopNpc;
    const isGunsmith = npcId === 'gunsmith';
    const isForger = npcId === 'forger';
    const isWeaponDealer = npcId === 'weapon_dealer';
    const wep = WEAPON_DEFS[p.activeWeaponId];
    this.currentShopItems = isWeaponDealer
      ? getWeaponMarketItems(p, this.wave, this.currentSectorId)
      : isGunsmith
      ? getGunsmithItems(p)
      : isForger
      ? getForgeItems(p)
      : getSupplyItems(p);
    if (isWeaponDealer) {
      for (const item of this.currentShopItems) {
        if (this.pendingMarketPurchaseIds.has(item.id)) item.disabled = true;
      }
    }

    document.getElementById('shop-npc-role').textContent = isWeaponDealer
      ? 'KHO HÀNG NGẪU NHIÊN · GIỚI HẠN THEO ĐỢT'
      : isGunsmith
      ? 'THỢ RÈN VŨ KHÍ'
      : isForger
      ? 'KỸ SƯ LƯỢNG TỬ · ÉP XÁC SUẤT'
      : 'THƯƠNG NHÂN TIẾP TẾ';
    document.getElementById('shop-npc-name').textContent = isWeaponDealer
      ? 'RHEA VÂN // TIẾP TẾ SÚNG'
      : isGunsmith
      ? 'KAEL // NÂNG CẤP CHỈ SỐ SÚNG'
      : isForger
      ? 'VEX // ÉP CHỈ SỐ SÚNG ĐỎ ĐEN'
      : 'MIRA // GIÁP & LƯƠNG THỰC';
    document.getElementById('shop-npc-desc').textContent = isWeaponDealer
      ? `Rhea chỉ nhận đơn hàng cấp ${Math.min(10, 1 + Math.floor(Math.max(0, this.wave - 1) / 4), 1 + ['cyber', 'biolab', 'magma', 'void'].indexOf(this.currentSectorId) * 3)} trở xuống ở đợt ${this.wave}. Vũ khí càng hiếm, giá càng cao.`
      : isGunsmith
      ? `Nâng cấp an toàn cho súng (${wep.name}) bằng Vàng kiếm được.`
      : isForger
      ? `Thử vận may ép chỉ số súng (${wep.name}): TRÚNG tăng cực mạnh, XỊT sẽ mất cả 2 chỉ số!`
      : 'Mua thêm giáp năng lượng, lương khô và nước tăng lực hồi phục sinh lực.';
    document.getElementById('shop-coins').textContent = p.coins.toLocaleString();

    const feedbackEl = document.getElementById('shop-forge-feedback');
    if (isForger && this.forgeFeedback) {
      feedbackEl.className = `shop-forge-feedback ${this.forgeFeedback.win ? 'win' : 'lose'}`;
      feedbackEl.textContent = this.forgeFeedback.text;
      feedbackEl.classList.remove('hidden');
    } else {
      feedbackEl.classList.add('hidden');
    }

    const statsEl = document.getElementById('shop-player-stats');
    if (isGunsmith || isForger) {
      const dmg = Math.round(wep.damage * p.damageMult);
      const rps = (1 / (wep.fireRate * p.fireRateMult)).toFixed(1);
      const crit = Math.round(p.critChance * 100);
      const mag = this.getMaxMag(wep, p);
      const pierce = wep.pierce + p.bonusPierce;
      statsEl.innerHTML = `
        <span class="shop-stat-chip">🔫 ${wep.name}</span>
        <span class="shop-stat-chip">💥 Sát thương: <strong>${dmg}</strong> (${Math.round(p.damageMult * 100)}%)</span>
        <span class="shop-stat-chip">⚡ Tốc bắn: <strong>${rps}/s</strong></span>
        <span class="shop-stat-chip">🎯 Chí mạng: <strong>${crit}%</strong></span>
        <span class="shop-stat-chip">🔋 Băng đạn: <strong>${mag}</strong> · Tia: <strong>${wep.pellets + p.bonusPellets}</strong> · Xuyên: <strong>${pierce}</strong></span>
      `;
    } else {
      statsEl.innerHTML = `
        <span class="shop-stat-chip">❤️ Máu: <strong>${Math.ceil(p.hp)} / ${p.maxHp}</strong></span>
        <span class="shop-stat-chip">🛡️ Giáp: <strong>${Math.ceil(p.shield)} / ${p.maxShield}</strong></span>
        <span class="shop-stat-chip">🏃 Tốc chạy: <strong>${Math.round(p.speedMult * 100)}%</strong></span>
      `;
    }

    const itemsEl = document.getElementById('shop-items');
    itemsEl.innerHTML = '';
    this.currentShopItems.forEach((item, idx) => {
      const canAfford = p.coins >= item.cost && !item.disabled;
      const btn = document.createElement('button');
      btn.className = 'shop-item-row';
      btn.disabled = !canAfford;
      if (isForger) {
        btn.innerHTML = `
          <div class="shop-item-left">
            <div class="shop-item-icon">${item.icon}</div>
            <div>
              <div class="shop-item-title">[${idx + 1}] ${item.name}</div>
              <div class="shop-item-sub">
                <span class="forge-win-text">✔ Trúng: ${item.winDesc}</span><br/>
                <span class="forge-lose-text">✖ Xịt: ${item.loseDesc}</span>
              </div>
            </div>
          </div>
          <div class="shop-item-right">
            <span class="forge-chance-badge">${item.chance}%</span>
            <span class="shop-item-price">🪙 ${item.cost.toLocaleString('vi-VN')}</span>
          </div>
        `;
      } else {
        btn.innerHTML = `
          <div class="shop-item-left">
            <div class="shop-item-icon">${item.icon}</div>
            <div>
              <div class="shop-item-title">[${idx + 1}] ${item.name} ${
          item.level !== undefined ? `<small style="color:#38bdf8">(Lv.${item.level})</small>` : ''
        }</div>
              <div class="shop-item-sub">${item.stat}</div>
            </div>
          </div>
          <div class="shop-item-price">🪙 ${item.cost.toLocaleString('vi-VN')}</div>
        `;
      }
      btn.addEventListener('click', () => this.buyShopItem(idx));
      itemsEl.appendChild(btn);
    });
  }

  buyShopItem(idx) {
    const item = this.currentShopItems[idx];
    if (!item || item.disabled || this.player.coins < item.cost) return;
    if (this.net.mode === 'client') {
      this.net.send({ type: 'action', action: 'buyShop', npcId: this.activeShopNpc, index: idx, itemId: item.id });
      this.player.coins -= item.cost;
      if (this.activeShopNpc === 'weapon_dealer') this.pendingMarketPurchaseIds.add(item.id);
      item.disabled = true;
      if (this.activeShopNpc !== 'forger') sound.playPurchase();
      this.renderShop();
    } else {
      this.applyPlayerShopBuy(this.player, this.activeShopNpc, idx);
      this.renderShop();
      this.updateHUD();
    }
  }

  applyPlayerShopBuy(pl, npcId, idx, itemId = null) {
    const items =
      npcId === 'weapon_dealer'
        ? getWeaponMarketItems(pl, this.wave, this.currentSectorId)
        : npcId === 'gunsmith'
        ? getGunsmithItems(pl)
        : npcId === 'forger'
        ? getForgeItems(pl)
        : getSupplyItems(pl);
    const item = itemId ? items.find((offer) => offer.id === itemId) : items[idx];
    if (!item || item.disabled || pl.coins < item.cost) return;
    pl.coins -= item.cost;

    if (npcId === 'forger') {
      const win = item.forge();
      const text = win
        ? `✅ ÉP THÀNH CÔNG (${item.chance}%): Nhận ${item.winDesc}!`
        : `💥 ÉP XỊT (${item.chance}%): Đã bị trừ ${item.loseDesc}!`;
      if (pl.id === this.player.id) {
        if (win) sound.playPurchase();
        else sound.playForgeFail();
        this.forgeFeedback = { win, text };
      } else if (this.net.mode === 'host') {
        this.net.send({ type: 'forge_result', to: pl.id, win, text });
      }
    } else {
      item.apply();
      if (pl.id === this.player.id) sound.playPurchase();
    }
  }

  openPortalInArena() {
    // Spawn portal near the player's current sector center for convenience
    const sec = getZoneAt(this.player.x, this.player.y);
    const px = (sec.x0 + sec.x1) / 2;
    const py = (sec.y0 + sec.y1) / 2 - 120;
    this.portal = { x: px, y: py, radius: 52, pulse: 0 };
    this.emitFx('sound', ['playPortal']);
    this.emitFx('ring', [this.portal.x, this.portal.y, 140, '#c084fc', 6, 0.6]);
    this.announceWaveBanner('CỔNG DỊCH CHUYỂN ĐÃ KÍCH HOẠT', 'TRẠM TIẾP TẾ');
  }

  enterSanctuary() {
    this.emitFx('sound', ['playPortal']);
    this.zone = 'sanctuary';
    this.portal = null;
    this.rescueTarget = null;
    this.bullets.length = 0;
    this.enemyProjectiles.length = 0;
    this.zombies.length = 0;
    this.pickups.length = 0;
    this.turrets.length = 0;
    this.fx.reset();

    const list = Array.from(this.players.values());
    list.forEach((pl, idx) => {
      pl.downed = false;
      pl.reviveProgress = 0;
      pl.hp = Math.max(pl.hp, pl.maxHp * 0.6);
      pl.x = SANCTUARY_WIDTH / 2 + (idx - (list.length - 1) / 2) * 56;
      pl.y = SANCTUARY_HEIGHT - 125;
    });
    this.camera.x = this.player.x;
    this.camera.y = this.player.y;

    this.allies.forEach((ally, idx) => {
      ally.hp = ally.maxHp;
      ally.x = SANCTUARY_WIDTH / 2 + (idx - (this.allies.length - 1) / 2) * 52;
      ally.y = SANCTUARY_HEIGHT - 75;
    });

    this.announceWaveBanner('KHU VỰC AN TOÀN · KHÔNG CÓ ZOMBIE', 'TRẠM TIẾP TẾ');
    this.updateHUD();
  }

  exitSanctuary() {
    this.emitFx('sound', ['playPortal']);
    this.zone = 'arena';
    this.bullets.length = 0;
    this.fx.reset();
    const list = Array.from(this.players.values());
    list.forEach((pl, idx) => {
      const ang = (Math.PI * 2 * idx) / Math.max(1, list.length);
      pl.x = 1200 + (list.length > 1 ? Math.cos(ang) * 48 : 0);
      pl.y = 1200 + (list.length > 1 ? Math.sin(ang) * 48 : 0);
    });
    this.camera.x = this.player.x;
    this.camera.y = this.player.y;
    this.allies.forEach((ally, idx) => {
      const a = (Math.PI * 2 * idx) / Math.max(1, this.allies.length);
      ally.x = 1200 + Math.cos(a) * 65;
      ally.y = 1200 + Math.sin(a) * 65;
    });
    this.initArena();
    this.startWave(this.wave + 1);
    this.renderDocks();
    this.updateHUD();
  }

  spawnRescueMission() {
    for (let attempt = 0; attempt < 25; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 580 + Math.random() * 450;
      const rx = Math.max(180, Math.min(ARENA_SIZE - 180, this.player.x + Math.cos(angle) * dist));
      const ry = Math.max(180, Math.min(ARENA_SIZE - 180, this.player.y + Math.sin(angle) * dist));
      if (Math.abs(rx - SECTOR_SIZE) < 110 || Math.abs(ry - SECTOR_SIZE) < 110) continue;
      if (this.obstacles.some((o) => Math.hypot(rx - o.x, ry - o.y) < o.r + 80)) continue;
      this.rescueTarget = { x: rx, y: ry, radius: 56, progress: 0, rescued: false, pulse: 0 };
      for (let g = 0; g < 3; g++) {
        const ga = (Math.PI * 2 * g) / 3;
        this.spawnZombie(null, rx + Math.cos(ga) * 95, ry + Math.sin(ga) * 95);
      }
      return;
    }
  }

  announceWaveBanner(sub, title) {
    waveBannerSubEl.textContent = sub;
    waveBannerTitleEl.textContent = title;
    waveBannerEl.classList.remove('hidden');
    this.bannerTimer = 2.3;
    if (this.net.mode === 'host') {
      this.net.send({ type: 'coop_wave_banner', sub, title });
    }
  }

  startWave(waveNum) {
    this.wave = waveNum;
    this.waveClearing = false;
    this.waveClearTimer = 0;
    this.portal = null;
    this.rescueTarget = null;
    this.adaptiveProfile = getAdaptiveZombieProfile(this.players.values(), waveNum);
    const scaling = getWaveScaling(waveNum, this.players.size);
    this.waveTotal = scaling.totalEnemies;
    this.waveToSpawn = scaling.totalEnemies;
    this.waveKilled = 0;
    this.spawnTimer = 0.4;
    this.spawnInterval = scaling.spawnInterval;
    this.bossSpawnedThisWave = false;

    for (const ally of this.allies) {
      ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.35);
    }

    if (waveNum >= 4 && (waveNum === 4 || (Math.random() < 0.5 && this.allies.length < 4))) {
      this.spawnRescueMission();
    }

    while (this.barrels.length < 16) {
      this.spawnBarrel();
    }

    const evo = getActiveZombiePool(waveNum);
    const sub = scaling.isBossWave
      ? `⚠️ BOSS XUẤT HIỆN · QUÁI YẾU NHẤT: ${evo.weakest.name.toUpperCase()}`
      : this.rescueTarget
      ? '🆘 PHÁT HIỆN NGƯỜI SỐNG SÓT · HÃY GIẢI CỨU!'
      : `TIẾN HÓA BẦY ĐÀN · YẾU NHẤT: ${evo.weakest.name.toUpperCase()}`;
    this.announceWaveBanner(sub, `ĐỢT ${waveNum}`);
  }

  pauseGame() {
    this.state = 'paused';
    this.mouse.down = false;
    document.getElementById('pause-stats').innerHTML = `
      <div class="stat-box"><small>Đợt hiện tại</small><strong>Đợt ${this.wave}</strong></div>
      <div class="stat-box"><small>Điểm số</small><strong>${Math.floor(this.score).toLocaleString()}</strong></div>
      <div class="stat-box"><small>Đã tiêu diệt</small><strong>${this.kills}</strong></div>
      <div class="stat-box"><small>Vũ khí đã mở</small><strong>${this.player.unlockedWeapons.size} / ${WEAPON_CATALOG.length}</strong></div>
    `;
    pauseScreen.classList.remove('hidden');
  }

  resumeGame() {
    pauseScreen.classList.add('hidden');
    this.state = 'playing';
    this.lastTime = performance.now();
  }

  triggerGameOver(fromServer = false) {
    this.state = 'gameover';
    this.mouse.down = false;
    const finalScore = Math.floor(this.score);
    const rec = saveRecords(finalScore, this.wave);
    this.syncRecordsUI();

    if (!fromServer && this.net.mode === 'host') {
      this.net.send({
        type: 'coop_gameover',
        score: finalScore,
        wave: this.wave,
        kills: this.kills,
        elapsedTime: this.elapsedTime,
      });
    }

    const mins = Math.floor(this.elapsedTime / 60);
    const secs = Math.floor(this.elapsedTime % 60);
    document.getElementById('gameover-summary').innerHTML = `
      <div class="stat-box"><small>Điểm cuối cùng</small><strong>${finalScore.toLocaleString()}</strong></div>
      <div class="stat-box"><small>Đợt sống sót</small><strong>Đợt ${this.wave}</strong></div>
      <div class="stat-box"><small>Zombie tiêu diệt</small><strong>${this.kills}</strong></div>
      <div class="stat-box"><small>Thời gian chiến đấu</small><strong>${mins}p ${secs}s</strong></div>
    `;

    const nrBanner = document.getElementById('new-record-banner');
    if (rec.isNew && finalScore > 0) nrBanner.classList.remove('hidden');
    else nrBanner.classList.add('hidden');

    upgradeScreen.classList.add('hidden');
    shopScreen.classList.add('hidden');
    arsenalScreen.classList.add('hidden');
    hudEl.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');
  }

  openUpgradeDraft() {
    sound.playWaveClear();
    this.pendingUpgradePlayers.clear();
    this.localPickedUpgrade = false;

    for (const pl of this.players.values()) {
      if (pl.downed) {
        pl.downed = false;
        pl.reviveProgress = 0;
        pl.hp = Math.round(pl.maxHp * 0.45);
      } else {
        pl.hp = Math.min(pl.maxHp, pl.hp + pl.maxHp * 0.15);
      }
      const choices = buildUpgradeChoices(pl, this.wave);
      this.pendingUpgradePlayers.set(pl.id, choices);

      if (pl.id === this.player.id) {
        this.renderUpgradeModal(this.wave, choices);
      } else if (this.net.mode === 'host') {
        this.net.send({
          type: 'coop_upgrade',
          to: pl.id,
          wave: this.wave,
          choices: choices.map((c) => ({
            rarity: c.rarity,
            category: c.category,
            icon: c.icon,
            title: c.title,
            desc: c.desc,
          })),
        });
      }
    }
  }

  openClientUpgradeDraft(wave, choices) {
    sound.playWaveClear();
    this.localPickedUpgrade = false;
    this.renderUpgradeModal(wave, choices);
  }

  renderUpgradeModal(wave, choices) {
    this.state = 'upgrade';
    this.mouse.down = false;
    this.currentChoices = choices;
    upgradeWaveTagEl.textContent = `HOÀN THÀNH ĐỢT ${wave} · +15% MÁU HỒI PHỤC`;

    const rarityLabels = {
      common: 'PHỔ THÔNG',
      rare: 'HIẾM',
      epic: 'SỬ THI',
      legendary: 'HUYỀN THOẠI',
    };

    upgradeCardsEl.innerHTML = '';
    choices.forEach((card, index) => {
      const el = document.createElement('button');
      el.className = `upgrade-card rarity-${card.rarity}`;
      el.innerHTML = `
        <div class="card-top">
          <span class="card-rarity">${rarityLabels[card.rarity]}</span>
          <span class="card-shortcut">PHÍM [${index + 1}]</span>
        </div>
        <div class="card-icon-wrap">${card.icon}</div>
        <div class="card-title">${card.title}</div>
        <div class="card-category">${card.category}</div>
        <div class="card-desc">${card.desc}</div>
        <div class="card-cta">CHỌN NÂNG CẤP →</div>
      `;
      el.addEventListener('click', () => this.selectUpgrade(index));
      upgradeCardsEl.appendChild(el);
    });

    upgradeScreen.classList.remove('hidden');
  }

  selectUpgrade(index) {
    if (!this.currentChoices[index] || this.localPickedUpgrade) return;
    sound.playPickup();
    this.localPickedUpgrade = true;

    if (this.net.mode === 'client') {
      this.net.send({ type: 'action', action: 'selectUpgrade', index });
      upgradeCardsEl.innerHTML = `<div style="grid-column:1/-1;padding:32px;font-size:16px;font-weight:800;color:#fde047;">⏳ Đã chọn! Đang chờ đồng đội chọn nâng cấp...</div>`;
    } else {
      this.applyPlayerUpgrade(this.player, index);
    }
  }

  applyPlayerUpgrade(pl, index) {
    const choices = this.pendingUpgradePlayers.get(pl.id);
    if (!choices || !choices[index]) return;
    choices[index].apply();
    const wep = WEAPON_DEFS[pl.activeWeaponId];
    pl.weaponAmmo[wep.id] = this.getMaxMag(wep, pl);
    pl.reloading = false;
    this.pendingUpgradePlayers.delete(pl.id);

    if (pl.id === this.player.id && this.pendingUpgradePlayers.size > 0) {
      upgradeCardsEl.innerHTML = `<div style="grid-column:1/-1;padding:32px;font-size:16px;font-weight:800;color:#fde047;">⏳ Đã chọn! Đang chờ đồng đội (${this.players.size - this.pendingUpgradePlayers.size}/${this.players.size})...</div>`;
    }
    this.checkAllUpgradesPicked();
  }

  checkAllUpgradesPicked() {
    if (this.pendingUpgradePlayers.size > 0 || this.state !== 'upgrade') return;

    upgradeScreen.classList.add('hidden');
    this.state = 'playing';
    this.lastTime = performance.now();

    const bonusCoins = 35 + this.wave * 10;
    for (const pl of this.players.values()) pl.coins += bonusCoins;

    if (isPortalWave(this.wave)) {
      this.openPortalInArena();
    } else {
      this.startWave(this.wave + 1);
    }
    this.renderDocks();
    this.updateHUD();
  }

  getMaxMag(wep, pl = this.player) {
    return Math.round(wep.magSize * (pl ? pl.magMult : 1));
  }

  switchSlotFor(pl, slotIdx) {
    if (slotIdx < 0 || slotIdx > 3) return;
    const id = pl.weaponSlots[slotIdx];
    if (!id || pl.activeSlot === slotIdx) return;
    pl.activeSlot = slotIdx;
    pl.activeWeaponId = id;
    pl.reloading = false;
    if (pl.id === this.player.id) {
      sound.playReload();
      this.renderDocks();
    }
  }

  startReloadFor(pl) {
    const wep = WEAPON_DEFS[pl.activeWeaponId];
    const curAmmo = pl.weaponAmmo[wep.id] ?? 0;
    const maxMag = this.getMaxMag(wep, pl);
    if (pl.reloading || curAmmo >= maxMag) return;
    pl.reloading = true;
    pl.reloadDuration = Math.max(0.35, wep.reloadTime * pl.reloadMult);
    pl.reloadTimer = pl.reloadDuration;
    if (pl.id === this.player.id) sound.playReload();
  }

  triggerSkillSlotFor(pl, slotIdx, aimX, aimY) {
    if (pl.downed) return;
    const skillId = pl.skillSlots[slotIdx];
    if (!skillId) return;
    const baseSkillDef = SKILL_DEFS[skillId];
    const effectId = baseSkillDef?.effect || skillId;
    const st = pl.skillState[skillId];
    if (!st || st.timer > 0) return;

    const rankUpgrade = baseSkillDef?.rank ? 1 + (st.level - 1) * 0.35 : 1;
    const skillDef = baseSkillDef?.rank
      ? {
          ...baseSkillDef,
          damage: Math.round(baseSkillDef.damage * rankUpgrade),
          healing: Math.round((baseSkillDef.healing || 0) * rankUpgrade),
          radius: Math.round(baseSkillDef.radius * (1 + (st.level - 1) * 0.12)),
          duration: +(baseSkillDef.duration * (1 + (st.level - 1) * 0.12)).toFixed(1),
        }
      : baseSkillDef;

    st.timer = st.cooldown;

    if (effectId === 'dash') {
      let dx = 0;
      let dy = 0;
      if (pl.id === this.player.id && this.net.mode !== 'client') {
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;
        dy += this.touch.y;
        dx += this.touch.x;
      } else {
        if (pl.input.up) dy -= 1;
        if (pl.input.down) dy += 1;
        if (pl.input.left) dx -= 1;
        if (pl.input.right) dx += 1;
      }
      if (dx === 0 && dy === 0) {
        dx = Math.cos(pl.angle);
        dy = Math.sin(pl.angle);
      } else {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
      }
      pl.dashDirX = dx;
      pl.dashDirY = dy;
      pl.dashTimer = skillDef?.duration || 0.16;
      pl.invulnTimer = Math.max(pl.invulnTimer, 0.24);
      this.emitFx('sound', ['playDash']);
      this.emitFx('burst', [pl.x, pl.y, pl.color, 12, 220, 3, 0.35]);
      if (st.level >= 2) {
        this.emitFx('ring', [pl.x, pl.y, 110, '#fb923c', 4, 0.3]);
        for (const z of this.zombies) {
          if (Math.hypot(z.x - pl.x, z.y - pl.y) < 115 + z.radius) {
          this.damageZombie(z, (skillDef?.damage || 35 * st.level) * pl.damageMult, false, 180, pl.x, pl.y, pl);
          }
        }
      }
    } else if (effectId === 'emp') {
      const radius = skillDef?.radius || 230 + (st.level - 1) * 45;
      const dmg = (skillDef?.damage || 75 + (st.level - 1) * 35) * pl.damageMult;
      const stunTime = skillDef?.duration || 1.6 + (st.level - 1) * 0.4;
      this.emitFx('sound', ['playEMP']);
      this.emitFx('shake', [11]);
      this.emitFx('ring', [pl.x, pl.y, radius, '#38bdf8', 7, 0.42]);
      this.emitFx('burst', [pl.x, pl.y, '#7dd3fc', 24, 340, 4, 0.45]);
      this.enemyProjectiles = this.enemyProjectiles.filter((ep) => Math.hypot(ep.x - pl.x, ep.y - pl.y) > radius);
      for (const z of this.zombies) {
        if (Math.hypot(z.x - pl.x, z.y - pl.y) <= radius + z.radius) {
          z.stunTimer = Math.max(z.stunTimer, stunTime);
          this.damageZombie(z, dmg, false, 360, pl.x, pl.y, pl);
          this.emitFx('lightning', [pl.x, pl.y, z.x, z.y, '#38bdf8']);
        }
      }
    } else if (effectId === 'turret') {
      this.emitFx('sound', ['playTurret']);
      this.turrets.push({
        x: pl.x + Math.cos(pl.angle) * 34,
        y: pl.y + Math.sin(pl.angle) * 34,
        angle: pl.angle,
        life: skillDef?.duration || 12 + (st.level - 1) * 2,
        maxLife: skillDef?.duration || 12 + (st.level - 1) * 2,
        fireTimer: 0.1,
        fireRate: Math.max(0.08, 0.18 * Math.pow(0.76, st.level - 1)),
        damage: (skillDef?.damage || 22 + (st.level - 1) * 8) * pl.damageMult,
        ownerId: pl.id,
      });
      this.emitFx('ring', [pl.x, pl.y, 70, '#4ade80', 3, 0.3]);
    } else if (effectId === 'orbital') {
      this.emitFx('sound', ['playOrbital']);
      const strikes = skillDef?.strikes || 3 + (st.level - 1) * 2;
      const radius = skillDef?.radius || 125 * (1 + (st.level - 1) * 0.25);
      const txBase = aimX ?? pl.x + Math.cos(pl.angle) * 180;
      const tyBase = aimY ?? pl.y + Math.sin(pl.angle) * 180;
      for (let i = 0; i < strikes; i++) {
        const offsetAngle = (Math.PI * 2 * i) / strikes + Math.random() * 0.4;
        const offsetDist = i === 0 ? 0 : 75 + Math.random() * 75;
        const tx = Math.max(80, Math.min(ARENA_SIZE - 80, txBase + Math.cos(offsetAngle) * offsetDist));
        const ty = Math.max(80, Math.min(ARENA_SIZE - 80, tyBase + Math.sin(offsetAngle) * offsetDist));
        this.emitFx('orbitalBeam', [tx, ty, radius]);
        const beam = this.fx.orbitalBeams[this.fx.orbitalBeams.length - 1];
        if (beam) {
          beam.damage = skillDef?.damage || (240 + this.wave * 35);
          beam.ownerId = pl.id;
        }
      }
    } else if (effectId === 'blackhole') {
      this.emitFx('sound', ['playSkillGeneric', 'blackhole']);
      const tx = Math.max(120, Math.min(ARENA_SIZE - 120, aimX ?? pl.x + Math.cos(pl.angle) * 200));
      const ty = Math.max(120, Math.min(ARENA_SIZE - 120, aimY ?? pl.y + Math.sin(pl.angle) * 200));
      const radius = skillDef?.radius || 210 + (st.level - 1) * 35;
      const duration = skillDef?.duration || 3.2 + (st.level - 1) * 0.6;
      this.emitFx('blackhole', [tx, ty, radius, duration]);
      this.fx.blackholes[this.fx.blackholes.length - 1].damagePerSec = (skillDef?.damage || 55 + st.level * 25) * pl.damageMult;
    } else if (effectId === 'blade_storm') {
      this.emitFx('sound', ['playSkillGeneric', 'blade_storm']);
      pl.bladeStormTimer = skillDef?.duration || 5.0 + (st.level - 1) * 1.2;
      pl.bladeStormDamage = (skillDef?.damage || 26 + st.level * 14) * pl.damageMult;
      this.emitFx('ring', [pl.x, pl.y, 110, '#38bdf8', 4, 0.35]);
    } else if (effectId === 'cryo_nova') {
      this.emitFx('sound', ['playSkillGeneric', 'cryo_nova']);
      const radius = skillDef?.radius || 280 + (st.level - 1) * 50;
      this.emitFx('ring', [pl.x, pl.y, radius, '#67e8f9', 8, 0.45]);
      this.emitFx('burst', [pl.x, pl.y, '#67e8f9', 28, 320, 4, 0.5]);
      for (const z of this.zombies) {
        if (Math.hypot(z.x - pl.x, z.y - pl.y) <= radius + z.radius) {
          z.stunTimer = Math.max(z.stunTimer, skillDef?.duration || 2.8 + st.level * 0.4);
          z.slowTimer = Math.max(z.slowTimer, skillDef?.duration * 2 || 6.0);
          this.damageZombie(z, (skillDef?.damage || 65 + st.level * 28) * pl.damageMult, false, 140, pl.x, pl.y, pl);
        }
      }
    } else if (effectId === 'hellfire_ring') {
      this.emitFx('sound', ['playSkillGeneric', 'hellfire_ring']);
      this.emitFx('shake', [10]);
      const radius = skillDef?.radius || 220 + (st.level - 1) * 40;
      this.emitFx('ring', [pl.x, pl.y, radius, '#f97316', 8, 0.4]);
      this.emitFx('burst', [pl.x, pl.y, '#fb923c', 30, 340, 4.5, 0.5]);
      for (const z of this.zombies) {
        if (Math.hypot(z.x - pl.x, z.y - pl.y) <= radius + z.radius) {
          z.burnTimer = Math.max(z.burnTimer || 0, skillDef?.duration || 4.0);
          this.damageZombie(z, (skillDef?.damage || 95 + st.level * 38) * pl.damageMult, true, 240, pl.x, pl.y, pl);
        }
      }
    } else if (effectId === 'chrono_field') {
      this.emitFx('sound', ['playSkillGeneric', 'chrono_field']);
      this.chronoTimer = skillDef?.duration || 4.5 + (st.level - 1) * 0.8;
      pl.overdriveTimer = Math.max(pl.overdriveTimer, skillDef?.duration || 4.5);
      this.emitFx('ring', [pl.x, pl.y, 340, '#e879f9', 5, 0.5]);
      this.emitFx('text', [pl.x, pl.y - 28, 'NGƯNG ĐỌNG THỜI GIAN!', '#e879f9', 16]);
    } else if (effectId === 'med_beacon') {
      this.emitFx('sound', ['playSkillGeneric', 'med_beacon']);
      const radius = skillDef?.radius || 155 + (st.level - 1) * 25;
      const duration = skillDef?.duration || 6.0 + (st.level - 1) * 1.0;
      this.emitFx('healZone', [pl.x, pl.y, radius, duration]);
      this.fx.healZones[this.fx.healZones.length - 1].healPerSec = skillDef?.damage || 18 + st.level * 6;
    } else if (effectId === 'shield_burst') {
      const radius = skillDef.radius;
      const gain = Math.max(24, skillDef.damage);
      pl.maxShield = Math.max(pl.maxShield, gain);
      pl.shield = Math.min(pl.maxShield, pl.shield + gain);
      pl.invulnTimer = Math.max(pl.invulnTimer, skillDef.duration);
      this.emitFx('ring', [pl.x, pl.y, radius, '#7dd3fc', 6, 0.4]);
      for (const z of this.zombies) {
        if (Math.hypot(z.x - pl.x, z.y - pl.y) <= radius + z.radius) {
          this.damageZombie(z, skillDef.damage * pl.damageMult, false, 280, pl.x, pl.y, pl);
        }
      }
    } else if (effectId === 'chain_surge') {
      const tx = aimX ?? pl.x;
      const ty = aimY ?? pl.y;
      const targets = this.zombies
        .filter((z) => Math.hypot(z.x - tx, z.y - ty) <= skillDef.radius + z.radius)
        .sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))
        .slice(0, skillDef.strikes);
      let from = { x: tx, y: ty };
      for (const z of targets) {
        this.emitFx('lightning', [from.x, from.y, z.x, z.y, '#67e8f9']);
        this.damageZombie(z, skillDef.damage * pl.damageMult, false, 170, from.x, from.y, pl);
        from = z;
      }
    } else if (effectId === 'pulse_heal') {
      for (const ally of this.players.values()) {
        if (Math.hypot(ally.x - pl.x, ally.y - pl.y) <= skillDef.radius) {
          ally.hp = Math.min(ally.maxHp, ally.hp + (skillDef.healing || 54));
          ally.shield = Math.min(ally.maxShield, ally.shield + (skillDef.healing || 54) * 0.5);
        }
      }
      this.emitFx('ring', [pl.x, pl.y, skillDef.radius, '#4ade80', 5, 0.55]);
      this.emitFx('burst', [pl.x, pl.y, '#86efac', 22, 260, 4, 0.4]);
    } else if (effectId === 'overdrive') {
      pl.overdriveTimer = Math.max(pl.overdriveTimer, skillDef.duration);
      pl.speedBoostTimer = Math.max(pl.speedBoostTimer, skillDef.duration);
      this.emitFx('ring', [pl.x, pl.y, 130, '#38bdf8', 5, 0.42]);
      for (const z of this.zombies) {
        if (Math.hypot(z.x - pl.x, z.y - pl.y) <= 130 + z.radius) {
          this.damageZombie(z, skillDef.damage * pl.damageMult, false, 220, pl.x, pl.y, pl);
        }
      }
    }
  }

  fireActiveWeaponFor(pl) {
    if (pl.downed || pl.reloading) return;
    const wep = WEAPON_DEFS[pl.activeWeaponId];
    const curAmmo = pl.weaponAmmo[wep.id] ?? 0;
    if (curAmmo <= 0) {
      this.startReloadFor(pl);
      return;
    }

    const overdrive = pl.overdriveTimer > 0;
    const fireInterval = wep.fireRate * pl.fireRateMult * (overdrive ? 0.62 : 1);
    pl.fireTimer = fireInterval;

    if (!overdrive) {
      pl.weaponAmmo[wep.id] = curAmmo - 1;
      if (pl.weaponAmmo[wep.id] <= 0) {
        this.startReloadFor(pl);
      }
    }

    const muzzleX = pl.x + Math.cos(pl.angle) * 24;
    const muzzleY = pl.y + Math.sin(pl.angle) * 24;
    const totalPellets = wep.pellets + pl.bonusPellets;

    for (let i = 0; i < totalPellets; i++) {
      const spreadOffset =
        totalPellets === 1
          ? (Math.random() - 0.5) * wep.spread
          : ((i / (totalPellets - 1)) - 0.5) * Math.max(wep.spread, 0.14) + (Math.random() - 0.5) * 0.04;
      const shotAngle = pl.angle + spreadOffset;

      this.bullets.push({
        x: muzzleX,
        y: muzzleY,
        prevX: muzzleX,
        prevY: muzzleY,
        vx: Math.cos(shotAngle) * wep.bulletSpeed * pl.bulletSpeedMult,
        vy: Math.sin(shotAngle) * wep.bulletSpeed * pl.bulletSpeedMult,
        radius: wep.bulletRadius,
        damage: wep.damage * pl.damageMult,
        color: wep.color,
        pierceLeft: wep.pierce + pl.bonusPierce,
        ricochetLeft: pl.passives.ricochet,
        splashRadius: wep.splashRadius || 0,
        knockback: wep.knockback,
        isBeam: !!wep.isBeam,
        effect: wep.effect || null,
        hitIds: new Set(),
        ownerId: pl.id,
        life: 1.4,
      });
    }

    const sfxKind = wep.category === 'SG' ? 'shotgun' : wep.isBeam ? 'railgun' : wep.category === 'Minigun' ? 'plasma' : 'rifle';
    this.emitFx('sound', ['playShoot', sfxKind]);
    this.emitFx('muzzle', [muzzleX, muzzleY, pl.angle, wep.muzzleSize, wep.color]);
    this.emitFx('dirSparks', [muzzleX, muzzleY, pl.angle, 0.55, wep.color, 5, 290]);
    if (wep.category === 'AR' || wep.category === 'SG') {
      this.emitFx('casing', [pl.x + Math.cos(pl.angle) * 10, pl.y + Math.sin(pl.angle) * 10, pl.angle]);
    }

    if (pl.id === this.player.id) {
      this.crosshairBloom = Math.min(18, this.crosshairBloom + (wep.category === 'SG' ? 11 : 4.5));
      this.camera.shake = Math.max(this.camera.shake, wep.category === 'SG' || wep.isBeam ? 6.5 : 2.2);
    }
  }

  getNearestAlivePlayer(x, y) {
    let best = null;
    let bestDist = Infinity;
    for (const pl of this.players.values()) {
      if (pl.downed) continue;
      const d = Math.hypot(pl.x - x, pl.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = pl;
      }
    }
    return best;
  }

  spawnZombie(forcedIsBoss = false, forcedX = null, forcedY = null) {
    const scaling = getWaveScaling(this.wave, this.players.size);
    const tier = getDifficultyTier(this.wave);
    const adapt = this.adaptiveProfile || getAdaptiveZombieProfile(this.players.values(), this.wave);

    let def;
    if (forcedIsBoss === 'boss' || forcedIsBoss === true) {
      def = ZOMBIE_BOSS_DEF;
    } else {
      const evo = getActiveZombiePool(this.wave);
      // Weighted toward early pool entries (new baseline weakest) + specials
      const idx = Math.min(evo.pool.length - 1, Math.floor(Math.pow(Math.random(), 1.35) * evo.pool.length));
      def = evo.pool[idx];
    }

    const anchor = this.getNearestAlivePlayer(1200, 1200) || this.player;
    let sx = forcedX;
    let sy = forcedY;
    if (sx === null || sy === null) {
      for (let attempt = 0; attempt < 15; attempt++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 560 + Math.random() * 260;
        sx = Math.max(60, Math.min(ARENA_SIZE - 60, anchor.x + Math.cos(angle) * dist));
        sy = Math.max(60, Math.min(ARENA_SIZE - 60, anchor.y + Math.sin(angle) * dist));
        if (Math.hypot(sx - anchor.x, sy - anchor.y) > 420) break;
      }
    }

    const isElite = !def.isBoss && Math.random() < scaling.eliteChance;
    const eliteHp = isElite ? 1.9 : 1;
    const eliteSpd = isElite ? 1.2 : 1;
    const eliteDmg = isElite ? 1.3 : 1;
    const maxHp = Math.round(def.hp * scaling.hpMult * eliteHp * adapt.adaptiveHpMult);

    this.zombies.push({
      uid: Math.random().toString(36).slice(2),
      type: def.id,
      role: def.role || 'boss',
      era: tier.era,
      name: isElite ? `${def.name} (Tinh Anh)` : def.name,
      x: sx,
      y: sy,
      vx: 0,
      vy: 0,
      radius: def.radius + (isElite ? 4 : 0),
      hp: maxHp,
      maxHp,
      speed: def.speed * scaling.speedMult * eliteSpd,
      damage: Math.round(def.damage * scaling.dmgMult * eliteDmg * adapt.adaptiveDmgMult),
      score: Math.round(def.score * (isElite ? 2.5 : 1)),
      color: def.color,
      glow: scaling.isBloodlust ? 'rgba(244, 63, 94, 0.78)' : isElite ? 'rgba(253, 224, 71, 0.78)' : def.glow,
      eyeColor: scaling.isBloodlust ? '#ff0044' : isElite ? '#f43f5e' : def.eyeColor,
      knockbackResist: def.knockbackResist || (isElite ? 0.35 : 0),
      ranged: !!def.ranged,
      preferredRange: def.preferredRange || 0,
      attackTimer: 1 + Math.random(),
      attackCooldown: Math.max(0.95, (def.attackCooldown || 2) * scaling.bloodlustCooldownMult),
      explosive: !!def.explosive,
      blastRadius: def.blastRadius || 0,
      isBoss: !!def.isBoss,
      isElite,
      bossAbilityTimer: 4.0 * scaling.bloodlustCooldownMult,
      bossTelegraph: 0,
      lungeCooldown: (3.0 + Math.random() * 2.2) * scaling.bloodlustCooldownMult,
      lungeTelegraph: 0,
      lungeActive: 0,
      skillTimer: (3.4 + Math.random() * 2.6) * scaling.bloodlustCooldownMult,
      barrierTimer: 0,
      burnTimer: 0,
      burnTick: 0,
      enraged: false,
      hitFlash: 0,
      stunTimer: 0,
      slowTimer: 0,
      angle: 0,
    });
  }

  damageZombie(z, amount, isCrit = false, knockback = 0, srcX = 0, srcY = 0, attacker = null) {
    if (z.hp <= 0) return;

    const adapt = this.adaptiveProfile || {};
    const critMult = isCrit ? (adapt.hasAntiCritArmor ? 1.28 : 1.85) : 1;
    const armorReduction = adapt.hasAntiCritArmor ? 0.82 : 1;
    const barrierReduction = z.barrierTimer > 0 ? 0.55 : 1;

    const finalDmg = Math.max(1, Math.round(amount * critMult * armorReduction * barrierReduction));
    z.hp -= finalDmg;
    z.hitFlash = 0.09;

    if (adapt.hasBulletDeflect && (z.isElite || z.isBoss || z.role === 'tank') && z.barrierTimer <= 0 && Math.random() < 0.14) {
      z.barrierTimer = 1.1;
      const aim = Math.atan2((attacker ? attacker.y : this.player.y) - z.y, (attacker ? attacker.x : this.player.x) - z.x);
      this.enemyProjectiles.push({
        x: z.x + Math.cos(aim) * z.radius,
        y: z.y + Math.sin(aim) * z.radius,
        vx: Math.cos(aim) * 410,
        vy: Math.sin(aim) * 410,
        radius: 5,
        damage: Math.max(8, Math.round(z.damage * 0.65)),
        color: '#38bdf8',
        life: 1.8,
      });
    }

    if (!z.enraged && this.wave >= 12 && z.hp > 0 && z.hp < z.maxHp * 0.5) {
      z.enraged = true;
      z.speed *= 1.32;
      z.damage = Math.round(z.damage * 1.22);
      this.emitFx('burst', [z.x, z.y, '#ef4444', 8, 160, 3, 0.3]);
    }

    this.emitFx('sound', ['playHit', isCrit]);
    this.emitFx('text', [
      z.x,
      z.y - z.radius,
      isCrit ? `${finalDmg}!` : finalDmg,
      z.barrierTimer > 0 ? '#93c5fd' : isCrit ? '#fde047' : '#ffffff',
      isCrit ? 18 : 13,
    ]);

    if (knockback > 0) {
      const dx = z.x - srcX;
      const dy = z.y - srcY;
      const len = Math.hypot(dx, dy) || 1;
      const force = knockback * (1 - z.knockbackResist);
      z.vx += (dx / len) * force;
      z.vy += (dy / len) * force;
    }

    if (z.hp <= 0) {
      this.handleZombieDeath(z, attacker);
    }
  }

  handleZombieDeath(z, killer = null) {
    this.kills += 1;
    this.waveKilled += 1;

    this.combo = Math.min(5.0, +(this.combo + 0.1).toFixed(1));
    this.comboTimer = 3.2;
    this.score += z.score * this.combo * (1 + (this.wave - 1) * 0.12);
    const coinDrop = z.isBoss ? 90 : Math.max(2, Math.round(z.score * 0.14));
    for (const pl of this.players.values()) pl.coins += coinDrop;

    const creditPlayer = killer || this.player;
    if (creditPlayer && creditPlayer.passives.vampiric > 0) {
      creditPlayer.vampCounter += 1;
      if (creditPlayer.vampCounter >= 3) {
        creditPlayer.vampCounter = 0;
        const healMult = creditPlayer.bleedTimer > 0 ? 0.5 : 1;
        const heal = Math.max(1, Math.round(3 * creditPlayer.passives.vampiric * healMult));
        creditPlayer.hp = Math.min(creditPlayer.maxHp, creditPlayer.hp + heal);
      }
    }

    if ((z.era === 'hell' || z.era === 'chaos' || z.era === 'infinity') && (z.isElite || Math.random() < 0.25)) {
      this.emitFx('acidPool', [z.x, z.y, 38, 3.0]);
    } else if (z.era === 'catastrophe' && (z.isElite || Math.random() < 0.2)) {
      this.emitFx('acidPool', [z.x, z.y, 40, 3.2]);
    }

    this.emitFx('splatter', [z.x, z.y, z.color, z.isBoss ? 18 : 7, z.isBoss ? 14 : 8]);
    this.emitFx('burst', [z.x, z.y, z.color, z.isBoss ? 36 : 14, z.isBoss ? 340 : 210, z.isBoss ? 5 : 3.5, 0.5]);

    if (z.explosive) {
      this.triggerExplosion(z.x, z.y, z.blastRadius, z.damage * 1.4, true);
    }

    const dropRoll = Math.random();
    if (z.isBoss || dropRoll < 0.085) {
      const pRoll = Math.random();
      const kind = z.isBoss ? 'overdrive' : pRoll < 0.45 ? 'heal' : pRoll < 0.8 ? 'energy' : 'overdrive';
      this.pickups.push({ x: z.x, y: z.y, kind, life: 14, bob: Math.random() * 6 });
    }

    if (!this.waveClearing && this.waveToSpawn <= 0 && this.zombies.every((other) => other.hp <= 0)) {
      this.waveClearing = true;
      this.waveClearTimer = 0.55;
    }
  }

  triggerExplosion(x, y, radius, damage, hurtPlayer = false) {
    this.emitFx('sound', ['playExplosion', radius > 140 ? 1.25 : 0.9]);
    this.emitFx('shake', [13]);
    this.emitFx('scorch', [x, y, radius * 0.72]);
    this.emitFx('ring', [x, y, radius, '#fb923c', 7, 0.36]);
    this.emitFx('burst', [x, y, '#fbbf24', 26, 360, 5, 0.52]);
    this.emitFx('burst', [x, y, '#ef4444', 18, 250, 4, 0.45]);

    for (const z of this.zombies) {
      if (z.hp <= 0) continue;
      const dist = Math.hypot(z.x - x, z.y - y);
      if (dist <= radius + z.radius) {
        const falloff = 1 - (dist / (radius + z.radius)) * 0.45;
        this.damageZombie(z, damage * falloff, false, 320, x, y);
      }
    }

    if (hurtPlayer) {
      for (const pl of this.players.values()) {
        if (pl.downed) continue;
        if (Math.hypot(pl.x - x, pl.y - y) <= radius + pl.radius) {
          this.damagePlayerEntity(pl, Math.round(damage * 0.55));
        }
      }
    }

    for (let i = this.barrels.length - 1; i >= 0; i--) {
      const b = this.barrels[i];
      if (Math.hypot(b.x - x, b.y - y) < radius + b.r) {
        this.barrels.splice(i, 1);
        this.triggerExplosion(b.x, b.y, 175, 190 + this.wave * 24, false);
      }
    }
  }

  damagePlayerEntity(pl, amount) {
    if (pl.downed || pl.invulnTimer > 0 || this.state !== 'playing') return;

    const adapt = this.adaptiveProfile || {};
    pl.invulnTimer = 0.42;
    pl.shieldDelay = adapt.hasShieldBreaker ? 6.0 : 4.0;
    let remaining = amount;

    if (adapt.hasHemorrhage) {
      pl.bleedTimer = 2.6;
      remaining += Math.round(pl.maxHp * 0.04);
    }

    if (pl.shield > 0) {
      const shieldDmg = adapt.hasShieldBreaker ? Math.round(remaining * 2.3) : remaining;
      const absorbed = Math.min(pl.shield, shieldDmg);
      pl.shield -= absorbed;
      if (adapt.hasShieldBreaker && absorbed > 0) {
        this.emitFx('text', [pl.x, pl.y - 26, 'PHÁ GIÁP!', '#fb7185', 14]);
      }
      remaining = Math.max(0, remaining - Math.round(absorbed / (adapt.hasShieldBreaker ? 2.3 : 1)));
    }

    if (remaining > 0) {
      pl.hp = Math.max(0, pl.hp - remaining);
      if (pl.id === this.player.id) {
        this.vignetteTimer = 0.32;
        damageVignette.style.opacity = '1';
      }
    }

    this.emitFx('sound', ['playPlayerHurt']);
    if (pl.id === this.player.id) this.camera.shake = Math.max(this.camera.shake, 10);
    this.emitFx('burst', [pl.x, pl.y, '#fb7185', 14, 240, 3.5, 0.4]);

    if (pl.hp <= 0) {
      const anyOtherAlive = Array.from(this.players.values()).some((o) => o !== pl && !o.downed);
      if (anyOtherAlive) {
        pl.downed = true;
        pl.reviveProgress = 0;
        this.emitFx('text', [pl.x, pl.y - 26, `${pl.name} gục ngã! Hãy lại gần cứu!`, '#fb7185', 15]);
      } else {
        this.triggerGameOver(false);
      }
    }
  }

  resolveObstacleCollision(entity) {
    const r = entity.radius;
    if (this.zone === 'sanctuary') {
      entity.x = Math.max(r + 24, Math.min(SANCTUARY_WIDTH - r - 24, entity.x));
      entity.y = Math.max(r + 24, Math.min(SANCTUARY_HEIGHT - r - 24, entity.y));
      for (const npc of this.npcs) {
        const dx = entity.x - npc.x;
        const dy = entity.y - npc.y;
        const dist = Math.hypot(dx, dy);
        const minDist = r + npc.r;
        if (dist < minDist && dist > 0.001) {
          const push = minDist - dist;
          entity.x += (dx / dist) * push;
          entity.y += (dy / dist) * push;
        }
      }
      return;
    }

    entity.x = Math.max(r + 16, Math.min(ARENA_SIZE - r - 16, entity.x));
    entity.y = Math.max(r + 16, Math.min(ARENA_SIZE - r - 16, entity.y));

    for (const obs of this.obstacles) {
      const dx = entity.x - obs.x;
      const dy = entity.y - obs.y;
      const dist = Math.hypot(dx, dy);
      const minDist = r + obs.r;
      if (dist < minDist && dist > 0.001) {
        const push = minDist - dist;
        entity.x += (dx / dist) * push;
        entity.y += (dy / dist) * push;
      }
    }

    // Resolve circle-vs-AABB collision with sector divider walls
    for (const w of this.sectorWalls) {
      const cx = Math.max(w.x1, Math.min(w.x2, entity.x));
      const cy = Math.max(w.y1, Math.min(w.y2, entity.y));
      const dx = entity.x - cx;
      const dy = entity.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < r && dist > 0.001) {
        const push = r - dist;
        entity.x += (dx / dist) * push;
        entity.y += (dy / dist) * push;
      }
    }
  }

  updateCameraAndLocalAim(dt) {
    const p = this.player;
    if (!p) return;

    const mode = CAMERA_MODES[this.cameraModeIdx];
    const camLerp = 1 - Math.pow(0.0005, dt);
    const modeLerp = 1 - Math.pow(0.0002, dt);

    this.camera.zoom += (mode.zoom - this.camera.zoom) * modeLerp;
    this.camera.tiltY += (mode.tiltY - this.camera.tiltY) * modeLerp;
    this.camera.rot += (mode.rot - this.camera.rot) * modeLerp;

    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    const dxScreen = (this.mouse.x - viewW / 2) / this.camera.zoom;
    const dyScreen = (this.mouse.y - viewH / 2) / (this.camera.zoom * this.camera.tiltY);
    const cosR = Math.cos(-this.camera.rot);
    const sinR = Math.sin(-this.camera.rot);
    const aimOffX = dxScreen * cosR - dyScreen * sinR;
    const aimOffY = dxScreen * sinR + dyScreen * cosR;
    const aimLen = Math.hypot(aimOffX, aimOffY) || 1;
    const leadStrength = Math.min(1, aimLen / 380) * mode.lookAhead;

    const targetCamX = p.x + (aimOffX / aimLen) * leadStrength;
    const targetCamY = p.y + (aimOffY / aimLen) * leadStrength;
    this.camera.x += (targetCamX - this.camera.x) * camLerp;
    this.camera.y += (targetCamY - this.camera.y) * camLerp;

    this.mouse.worldX = this.camera.x + aimOffX;
    this.mouse.worldY = this.camera.y + aimOffY;
    if (this.touch.firing) {
      let nearest = null;
      let bestDistance = Infinity;
      for (const zombie of this.zombies) {
        if (zombie.hp <= 0) continue;
        const distance = Math.hypot(zombie.x - p.x, zombie.y - p.y);
        if (distance < bestDistance) {
          bestDistance = distance;
          nearest = zombie;
        }
      }
      if (nearest) {
        this.mouse.worldX = nearest.x;
        this.mouse.worldY = nearest.y;
      } else {
        this.mouse.worldX = p.x + Math.cos(p.angle) * 500;
        this.mouse.worldY = p.y + Math.sin(p.angle) * 500;
      }
    }
    if (!p.downed) {
      p.angle = Math.atan2(this.mouse.worldY - p.y, this.mouse.worldX - p.x);
    }
  }

  update(dt) {
    if (this.state !== 'playing' && this.state !== 'shop' && this.state !== 'arsenal') return;
    if (!this.player) return;

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) waveBannerEl.classList.add('hidden');
    }
    if (this.vignetteTimer > 0) {
      this.vignetteTimer -= dt;
      if (this.vignetteTimer <= 0) damageVignette.style.opacity = '0';
    }
    this.crosshairBloom = Math.max(0, this.crosshairBloom - dt * 28);
    this.camera.shake = Math.max(0, this.camera.shake - dt * 28);
    for (let i = this.muzzleFlashes.length - 1; i >= 0; i--) {
      this.muzzleFlashes[i].life -= dt;
      if (this.muzzleFlashes[i].life <= 0) this.muzzleFlashes.splice(i, 1);
    }
    this.updateCharacterDialogue(dt);

    if (this.net.mode === 'client') {
      this.updateCameraAndLocalAim(dt);
      this.inputSendTimer -= dt;
      if (this.inputSendTimer <= 0) {
        this.inputSendTimer = 0.033;
        const canInput = this.state === 'playing';
        this.net.send({
          type: 'input',
          input: {
            up: canInput && (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.touch.y < -0.18),
            down: canInput && (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.touch.y > 0.18),
            left: canInput && (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touch.x < -0.18),
            right: canInput && (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touch.x > 0.18),
            shoot: canInput && (this.mouse.down || this.touch.firing || this.keys.has('KeyK')),
            aimX: this.mouse.worldX,
            aimY: this.mouse.worldY,
          },
        });
      }
      this.fx.update(dt);
      this.updateHUD();
      return;
    }

    if ((this.state === 'shop' || this.state === 'arsenal') && this.net.mode === 'solo') return;

    this.elapsedTime += dt;
    this.adaptiveProfile = getAdaptiveZombieProfile(this.players.values(), this.wave);
    if (this.chronoTimer > 0) this.chronoTimer -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1.0;
    }

    // Update all players
    for (const pl of this.players.values()) {
      if (pl.maxShield > 0) {
        if (pl.shieldDelay > 0) pl.shieldDelay -= dt;
        else if (!pl.downed) pl.shield = Math.min(pl.maxShield, pl.shield + 14 * dt);
      }

      if (pl.invulnTimer > 0) pl.invulnTimer -= dt;
      if (pl.bleedTimer > 0) pl.bleedTimer -= dt;
      if (pl.overdriveTimer > 0) pl.overdriveTimer -= dt;
      if (pl.speedBoostTimer > 0) pl.speedBoostTimer -= dt;
      if (pl.padCooldown > 0) pl.padCooldown -= dt;
      if (pl.fireTimer > 0) pl.fireTimer -= dt;
      if (pl.dialogueLockTimer > 0) pl.dialogueLockTimer = Math.max(0, pl.dialogueLockTimer - dt);

      // Blade Storm orbiting blades damage
      if (pl.bladeStormTimer > 0) {
        pl.bladeStormTimer -= dt;
        pl.bladeHitTimer -= dt;
        if (pl.bladeHitTimer <= 0) {
          pl.bladeHitTimer = 0.22;
          const bDmg = pl.bladeStormDamage || 40 * pl.damageMult;
          for (const z of this.zombies) {
            if (z.hp > 0 && Math.hypot(z.x - pl.x, z.y - pl.y) <= 108 + z.radius) {
              this.damageZombie(z, bDmg, false, 95, pl.x, pl.y, pl);
            }
          }
        }
      }

      for (const sid of Object.keys(pl.skillState)) {
        if (pl.skillState[sid].timer > 0) {
          pl.skillState[sid].timer = Math.max(0, pl.skillState[sid].timer - dt);
        }
      }

      if (pl.reloading) {
        pl.reloadTimer -= dt;
        if (pl.reloadTimer <= 0) {
          pl.reloading = false;
          const wep = WEAPON_DEFS[pl.activeWeaponId];
          pl.weaponAmmo[wep.id] = this.getMaxMag(wep, pl);
        }
      }

      const isLocal = pl.id === this.player.id;
      if (pl.downed) {
        let beingRevived = false;
        for (const helper of this.players.values()) {
          if (helper !== pl && !helper.downed && Math.hypot(helper.x - pl.x, helper.y - pl.y) <= 68) {
            beingRevived = true;
            break;
          }
        }
        if (beingRevived) {
          pl.reviveProgress = Math.min(1, pl.reviveProgress + dt / 2.2);
          if (pl.reviveProgress >= 1) {
            pl.downed = false;
            pl.reviveProgress = 0;
            pl.hp = Math.round(pl.maxHp * 0.45);
            pl.invulnTimer = 1.5;
            this.emitFx('ring', [pl.x, pl.y, 90, '#4ade80', 4, 0.35]);
            this.emitFx('text', [pl.x, pl.y - 25, `ĐÃ HỒI SINH ${pl.name}!`, '#4ade80', 15]);
          }
        } else {
          pl.reviveProgress = Math.max(0, pl.reviveProgress - dt * 0.3);
        }
        continue;
      }

      if (pl.dashTimer > 0) {
        pl.dashTimer -= dt;
        const dashSpeed = 980;
        pl.x += pl.dashDirX * dashSpeed * dt;
        pl.y += pl.dashDirY * dashSpeed * dt;
        this.fx.spawnAfterimage(pl.x, pl.y, pl.angle, pl.radius, pl.color);
      } else {
        let mx = 0;
        let my = 0;
        if (isLocal) {
          if (this.state === 'playing') {
            if (pl.dialogueLockTimer <= 0) {
              if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
              if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;
              if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
              if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
              mx += this.touch.x;
              my += this.touch.y;
            }
          }
        } else {
          if (pl.dialogueLockTimer <= 0) {
            if (pl.input.up) my -= 1;
            if (pl.input.down) my += 1;
            if (pl.input.left) mx -= 1;
            if (pl.input.right) mx += 1;
          }
        }
        if (mx !== 0 || my !== 0) {
          const len = Math.hypot(mx, my);
          mx /= len;
          my /= len;
        }
        const spd = pl.baseSpeed * pl.speedMult * (pl.overdriveTimer > 0 ? 1.15 : 1) * (pl.speedBoostTimer > 0 ? 1.45 : 1);
        pl.x += mx * spd * dt;
        pl.y += my * spd * dt;
      }

      this.resolveObstacleCollision(pl);

      // Environmental sector pads interaction
      if (this.zone === 'arena') {
        for (const pad of this.sectorPads) {
          if (Math.hypot(pl.x - pad.x, pl.y - pad.y) <= pad.r + pl.radius * 0.5) {
            if (pad.kind === 'speed') {
              pl.speedBoostTimer = 2.0;
            } else if (pad.kind === 'energy' && pl.padCooldown <= 0) {
              pl.padCooldown = 5.0;
              for (const sid of Object.keys(pl.skillState)) pl.skillState[sid].timer *= 0.65;
              this.emitFx('text', [pl.x, pl.y - 24, 'HỒI CHIÊU -35%', '#c084fc', 14]);
            } else if (pad.kind === 'warp' && pl.padCooldown <= 0) {
              pl.padCooldown = 4.0;
              pl.x = pad.targetX;
              pl.y = pad.targetY;
              this.emitFx('ring', [pl.x, pl.y, 85, '#e879f9', 4, 0.35]);
            } else if ((pad.kind === 'acid' || pad.kind === 'lava') && pl.invulnTimer <= 0) {
              this.damagePlayerEntity(pl, 10 + Math.floor(this.wave * 0.8));
            }
          }
        }
      }

      if (!isLocal) {
        pl.angle = Math.atan2(pl.input.aimY - pl.y, pl.input.aimX - pl.x);
        if (pl.input.shoot && pl.fireTimer <= 0) this.fireActiveWeaponFor(pl);
      }
    }

    this.updateCameraAndLocalAim(dt);
    if (this.state === 'playing' && !this.player.downed && (this.mouse.down || this.touch.firing || this.keys.has('KeyK')) && this.player.fireTimer <= 0) {
      this.fireActiveWeaponFor(this.player);
    }

    // Blackholes update (pull & crush zombies)
    for (let i = this.fx.blackholes.length - 1; i >= 0; i--) {
      const bh = this.fx.blackholes[i];
      bh.life -= dt;
      if (bh.life <= 0) {
        this.fx.blackholes.splice(i, 1);
        continue;
      }
      for (const z of this.zombies) {
        if (z.hp <= 0) continue;
        const dx = bh.x - z.x;
        const dy = bh.y - z.y;
        const d = Math.hypot(dx, dy);
        if (d < bh.radius && d > 4) {
          const pull = (z.isBoss ? 90 : 280) * (1 - d / bh.radius);
          z.x += (dx / d) * pull * dt;
          z.y += (dy / d) * pull * dt;
          if (Math.random() < 4 * dt) {
            this.damageZombie(z, (bh.damagePerSec || 60) * 0.25, false, 0, bh.x, bh.y);
          }
        }
      }
    }

    // Nano Med Beacons update (heal players & allies inside)
    for (let i = this.fx.healZones.length - 1; i >= 0; i--) {
      const hz = this.fx.healZones[i];
      hz.life -= dt;
      if (hz.life <= 0) {
        this.fx.healZones.splice(i, 1);
        continue;
      }
      hz.tick += dt;
      if (hz.tick >= 0.4) {
        hz.tick = 0;
        for (const pl of this.players.values()) {
          if (!pl.downed && Math.hypot(pl.x - hz.x, pl.y - hz.y) <= hz.radius) {
            pl.hp = Math.min(pl.maxHp, pl.hp + (hz.healPerSec || 20) * 0.4);
            if (pl.maxShield > 0) pl.shield = Math.min(pl.maxShield, pl.shield + 8);
          }
        }
        for (const a of this.allies) {
          if (Math.hypot(a.x - hz.x, a.y - hz.y) <= hz.radius) {
            a.hp = Math.min(a.maxHp, a.hp + 15);
          }
        }
      }
    }

    // Portal checks
    if (this.zone === 'arena' && this.portal) {
      this.portal.pulse += dt * 4;
      for (const pl of this.players.values()) {
        if (!pl.downed && Math.hypot(pl.x - this.portal.x, pl.y - this.portal.y) <= pl.radius + this.portal.radius - 10) {
          this.enterSanctuary();
          return;
        }
      }
    }

    if (this.zone === 'sanctuary') {
      for (const pl of this.players.values()) {
        if (Math.hypot(pl.x - this.exitPortal.x, pl.y - this.exitPortal.y) <= pl.radius + this.exitPortal.radius - 8) {
          this.exitSanctuary();
          return;
        }
      }
    }

    // Rescue Mission Progress
    if (this.zone === 'arena' && this.rescueTarget && !this.rescueTarget.rescued) {
      this.rescueTarget.pulse += dt * 4;
      let someoneInside = false;
      for (const pl of this.players.values()) {
        if (!pl.downed && Math.hypot(pl.x - this.rescueTarget.x, pl.y - this.rescueTarget.y) <= this.rescueTarget.radius + pl.radius) {
          someoneInside = true;
          break;
        }
      }
      if (someoneInside) {
        this.rescueTarget.progress = Math.min(1, this.rescueTarget.progress + dt / 2.2);
        if (this.rescueTarget.progress >= 1) {
          this.rescueTarget.rescued = true;
          this.emitFx('sound', ['playWaveClear']);
          for (const pl of this.players.values()) pl.coins += 45;
          this.score += 250;
          this.emitFx('ring', [this.rescueTarget.x, this.rescueTarget.y, 130, '#4ade80', 5, 0.45]);
          this.emitFx('burst', [this.rescueTarget.x, this.rescueTarget.y, '#2dd4bf', 24, 280, 4, 0.5]);
          if (this.allies.length < 4) {
            this.allies.push({
              x: this.rescueTarget.x,
              y: this.rescueTarget.y,
              radius: 15,
              angle: 0,
              hp: 110 + this.wave * 15,
              maxHp: 110 + this.wave * 15,
              fireTimer: 0.2,
              invulnTimer: 0,
              damageBonus: 1,
            });
            this.emitFx('text', [this.rescueTarget.x, this.rescueTarget.y - 28, 'ĐỒNG MINH THAM CHIẾN!', '#4ade80', 17]);
          } else {
            for (const a of this.allies) {
              a.hp = a.maxHp;
              a.damageBonus += 0.35;
            }
            this.emitFx('text', [this.rescueTarget.x, this.rescueTarget.y - 28, 'ĐỘI ĐỒNG MINH TĂNG CƯỜNG!', '#4ade80', 17]);
          }
          this.rescueTarget = null;
        }
      } else {
        this.rescueTarget.progress = Math.max(0, this.rescueTarget.progress - dt * 0.25);
      }
    }

    // Update AI Combat Allies
    const allyLead = this.getNearestAlivePlayer(1200, 1200) || this.player;
    for (let i = this.allies.length - 1; i >= 0; i--) {
      const a = this.allies[i];
      if (a.invulnTimer > 0) a.invulnTimer -= dt;
      if (a.fireTimer > 0) a.fireTimer -= dt;

      const slotAngle = (Math.PI * 2 * i) / Math.max(1, this.allies.length) + 0.7;
      const targetX = allyLead.x + Math.cos(slotAngle) * 76;
      const targetY = allyLead.y + Math.sin(slotAngle) * 76;
      const fdx = targetX - a.x;
      const fdy = targetY - a.y;
      const fDist = Math.hypot(fdx, fdy);
      if (fDist > 12) {
        const moveSpd = Math.min(310, 195 + fDist * 1.4);
        a.x += (fdx / fDist) * moveSpd * dt;
        a.y += (fdy / fDist) * moveSpd * dt;
      }
      this.resolveObstacleCollision(a);

      if (this.zone === 'arena' && this.zombies.length > 0) {
        let nearest = null;
        let bestD = 500;
        for (const z of this.zombies) {
          if (z.hp <= 0) continue;
          const d = Math.hypot(z.x - a.x, z.y - a.y);
          if (d < bestD) {
            bestD = d;
            nearest = z;
          }
        }
        if (nearest) {
          a.angle = Math.atan2(nearest.y - a.y, nearest.x - a.x);
          if (a.fireTimer <= 0) {
            a.fireTimer = 0.36;
            const dmg = (12 + this.wave * 2.5) * a.damageBonus * (0.7 + allyLead.damageMult * 0.3);
            this.bullets.push({
              x: a.x + Math.cos(a.angle) * 18,
              y: a.y + Math.sin(a.angle) * 18,
              prevX: a.x,
              prevY: a.y,
              vx: Math.cos(a.angle) * 1050,
              vy: Math.sin(a.angle) * 1050,
              radius: 3.8,
              damage: dmg,
              color: '#2dd4bf',
              pierceLeft: 0,
              ricochetLeft: 0,
              splashRadius: 0,
              knockback: 65,
              isBeam: false,
              effect: null,
              hitIds: new Set(),
              ownerId: null,
              life: 0.95,
            });
          }
        } else {
          a.angle = allyLead.angle;
        }
      } else {
        a.angle = allyLead.angle;
      }
    }

    // Wave Spawning
    if (this.zone === 'arena' && !this.portal && this.waveToSpawn > 0) {
      const scaling = getWaveScaling(this.wave, this.players.size);
      if (scaling.isBossWave && !this.bossSpawnedThisWave && this.waveToSpawn <= Math.ceil(this.waveTotal * 0.5)) {
        this.bossSpawnedThisWave = true;
        this.spawnZombie('boss');
      }

      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.zombies.length < scaling.maxActive) {
        this.spawnZombie();
        this.waveToSpawn -= 1;
        this.spawnTimer = this.spawnInterval;
      }
    }

    // Update Turrets
    for (let i = this.turrets.length - 1; i >= 0; i--) {
      const t = this.turrets[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.emitFx('burst', [t.x, t.y, '#4ade80', 10, 150, 3, 0.3]);
        this.turrets.splice(i, 1);
        continue;
      }
      t.fireTimer -= dt;
      let nearest = null;
      let bestDist = 520;
      for (const z of this.zombies) {
        const d = Math.hypot(z.x - t.x, z.y - t.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = z;
        }
      }
      if (nearest) {
        t.angle = Math.atan2(nearest.y - t.y, nearest.x - t.x);
        if (t.fireTimer <= 0) {
          t.fireTimer = t.fireRate;
          this.bullets.push({
            x: t.x + Math.cos(t.angle) * 16,
            y: t.y + Math.sin(t.angle) * 16,
            prevX: t.x,
            prevY: t.y,
            vx: Math.cos(t.angle) * 1150,
            vy: Math.sin(t.angle) * 1150,
            radius: 4,
            damage: t.damage,
            color: '#4ade80',
            pierceLeft: 0,
            ricochetLeft: 0,
            splashRadius: 0,
            knockback: 75,
            isBeam: false,
            effect: null,
            hitIds: new Set(),
            ownerId: t.ownerId,
            life: 0.9,
          });
        }
      }
    }

    // Update Bullets
    const maxX = (this.zone === 'sanctuary' ? SANCTUARY_WIDTH : ARENA_SIZE) - 16;
    const maxY = (this.zone === 'sanctuary' ? SANCTUARY_HEIGHT : ARENA_SIZE) - 16;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.bullets.splice(i, 1);
        continue;
      }

      b.prevX = b.x;
      b.prevY = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      const startX = b.prevX;
      const startY = b.prevY;
      const fullEndX = b.x;
      const fullEndY = b.y;
      const pathX = fullEndX - startX;
      const pathY = fullEndY - startY;
      let wallHit = null;
      const considerWallHit = (hit) => {
        if (hit && (!wallHit || hit.t < wallHit.t)) wallHit = hit;
      };
      const addBoundaryHit = (t, nx, ny) => {
        if (t >= 0 && t <= 1) considerWallHit({ t, nx, ny });
      };

      if (startX < 16) addBoundaryHit(0, 1, 0);
      else if (pathX < 0 && fullEndX < 16) addBoundaryHit((16 - startX) / pathX, 1, 0);
      if (startX > maxX) addBoundaryHit(0, -1, 0);
      else if (pathX > 0 && fullEndX > maxX) addBoundaryHit((maxX - startX) / pathX, -1, 0);
      if (startY < 16) addBoundaryHit(0, 0, 1);
      else if (pathY < 0 && fullEndY < 16) addBoundaryHit((16 - startY) / pathY, 0, 1);
      if (startY > maxY) addBoundaryHit(0, 0, -1);
      else if (pathY > 0 && fullEndY > maxY) addBoundaryHit((maxY - startY) / pathY, 0, -1);

      if (this.zone === 'arena') {
        for (const obs of this.obstacles) {
          const t = segmentCircleHitTime(startX, startY, fullEndX, fullEndY, obs.x, obs.y, obs.r + b.radius);
          if (t === null) continue;
          const hitX = startX + pathX * t;
          const hitY = startY + pathY * t;
          const normalLength = Math.hypot(hitX - obs.x, hitY - obs.y) || Math.hypot(pathX, pathY) || 1;
          considerWallHit({
            t,
            nx: (hitX - obs.x) / normalLength || -pathX / (Math.hypot(pathX, pathY) || 1),
            ny: (hitY - obs.y) / normalLength || -pathY / (Math.hypot(pathX, pathY) || 1),
            circleX: obs.x,
            circleY: obs.y,
            circleRadius: obs.r + b.radius,
          });
        }
        for (const wall of this.sectorWalls) {
          considerWallHit(segmentAabbHit(
            startX, startY, fullEndX, fullEndY,
            wall.x1 - b.radius, wall.y1 - b.radius,
            wall.x2 + b.radius, wall.y2 + b.radius,
          ));
        }
      }

      const hitWall = Boolean(wallHit);
      const collisionEndX = hitWall ? startX + pathX * wallHit.t : fullEndX;
      const collisionEndY = hitWall ? startY + pathY * wallHit.t : fullEndY;
      b.x = collisionEndX;
      b.y = collisionEndY;

      let consumed = false;
      for (let bi = this.barrels.length - 1; bi >= 0; bi--) {
        const bar = this.barrels[bi];
        if (Math.hypot(b.x - bar.x, b.y - bar.y) <= bar.r + b.radius) {
          bar.hp -= b.damage;
          this.emitFx('burst', [b.x, b.y, '#fb923c', 6, 180, 2.5, 0.25]);
          if (bar.hp <= 0) {
            this.barrels.splice(bi, 1);
            this.triggerExplosion(bar.x, bar.y, 180, 210 + this.wave * 26, false);
          }
          if (b.pierceLeft <= 0) consumed = true;
          else b.pierceLeft -= 1;
          break;
        }
      }
      if (consumed) {
        this.bullets.splice(i, 1);
        continue;
      }

      const owner = b.ownerId ? this.players.get(b.ownerId) : null;
      let zombieRedirected = false;
      const bulletDx = b.x - b.prevX;
      const bulletDy = b.y - b.prevY;
      const zombieHits = this.zombies
        .map((z) => ({ z, t: segmentCircleHitTime(b.prevX, b.prevY, b.x, b.y, z.x, z.y, z.radius + b.radius) }))
        .filter(({ z, t }) => z.hp > 0 && !b.hitIds.has(z.uid) && t !== null)
        .sort((a, bHit) => a.t - bHit.t);

      for (const { z, t: hitT } of zombieHits) {
        if (z.hp <= 0 || b.hitIds.has(z.uid)) continue;
        const hitX = b.prevX + bulletDx * hitT;
        const hitY = b.prevY + bulletDy * hitT;
        if (hitT !== null) {
          b.hitIds.add(z.uid);
          const critChance = owner ? owner.critChance : 0.05;
          const isCrit = Math.random() < critChance;
          this.damageZombie(z, b.damage, isCrit, b.knockback, b.prevX, b.prevY, owner);
          this.emitFx('dirSparks', [hitX, hitY, Math.atan2(b.vy, b.vx), 0.9, z.color, 5, 220]);

          if ((owner && owner.passives.cryo > 0) || b.effect === 'cryo') {
            z.slowTimer = Math.max(z.slowTimer, 2.2 + (owner ? owner.passives.cryo * 0.5 : 0));
          }
          if (b.effect === 'burn') {
            z.burnTimer = Math.max(z.burnTimer || 0, 2.5);
          }
          if (b.effect === 'shock' && Math.random() < 0.35) {
            for (const cand of this.zombies) {
              if (cand !== z && cand.hp > 0 && Math.hypot(cand.x - z.x, cand.y - z.y) < 140) {
                this.emitFx('lightning', [z.x, z.y, cand.x, cand.y, '#7dd3fc']);
                this.damageZombie(cand, b.damage * 0.45, false, 20, z.x, z.y, owner);
                break;
              }
            }
          }

          if (b.splashRadius > 0) {
            this.emitFx('ring', [hitX, hitY, b.splashRadius, b.color, 3, 0.22]);
            for (const other of this.zombies) {
              if (other !== z && other.hp > 0 && Math.hypot(other.x - hitX, other.y - hitY) <= b.splashRadius + other.radius) {
                this.damageZombie(other, b.damage * 0.55, false, 40, hitX, hitY, owner);
              }
            }
          }

          if (owner && owner.passives.chainLightning > 0 && Math.random() < 0.3 + (owner.passives.chainLightning - 1) * 0.15) {
            let source = z;
            const visited = new Set([z.uid]);
            for (let hop = 0; hop < 3; hop++) {
              let best = null;
              let bestD = 185;
              for (const cand of this.zombies) {
                if (cand.hp > 0 && !visited.has(cand.uid)) {
                  const d = Math.hypot(cand.x - source.x, cand.y - source.y);
                  if (d < bestD) {
                    bestD = d;
                    best = cand;
                  }
                }
              }
              if (!best) break;
              visited.add(best.uid);
              this.emitFx('lightning', [source.x, source.y, best.x, best.y, '#7dd3fc']);
              this.damageZombie(best, b.damage * (0.55 + owner.passives.chainLightning * 0.1), false, 30, source.x, source.y, owner);
              source = best;
            }
          }

          if (b.pierceLeft > 0) {
            b.pierceLeft -= 1;
          } else if (b.ricochetLeft > 0) {
            b.ricochetLeft -= 1;
            let target = null;
            let bestD = 260;
            for (const cand of this.zombies) {
              if (cand.hp > 0 && !b.hitIds.has(cand.uid)) {
                const d = Math.hypot(cand.x - hitX, cand.y - hitY);
                if (d < bestD) {
                  bestD = d;
                  target = cand;
                }
              }
            }
            if (target) {
              b.x = hitX;
              b.y = hitY;
              const spd = Math.hypot(b.vx, b.vy);
              const ang = Math.atan2(target.y - hitY, target.x - hitX);
              b.vx = Math.cos(ang) * spd;
              b.vy = Math.sin(ang) * spd;
              zombieRedirected = true;
              break;
            } else {
              consumed = true;
              break;
            }
          } else {
            consumed = true;
            break;
          }
        }
      }
      if (hitWall && !consumed && !zombieRedirected) {
        this.emitFx('burst', [collisionEndX, collisionEndY, b.color, 5, 160, 2.5, 0.22]);
        if (b.ricochetLeft > 0) {
          b.ricochetLeft -= 1;
          let nx = wallHit.nx;
          let ny = wallHit.ny;
          const normalLength = Math.hypot(nx, ny) || 1;
          nx /= normalLength;
          ny /= normalLength;
          const dot = b.vx * nx + b.vy * ny;
          b.vx -= 2 * dot * nx;
          b.vy -= 2 * dot * ny;
          if (wallHit.circleX !== undefined) {
            b.x = wallHit.circleX + nx * (wallHit.circleRadius + 0.5);
            b.y = wallHit.circleY + ny * (wallHit.circleRadius + 0.5);
          } else {
            b.x = collisionEndX + nx * 0.5;
            b.y = collisionEndY + ny * 0.5;
          }
        } else {
          consumed = true;
        }
      }
      if (consumed) this.bullets.splice(i, 1);
    }

    // Orbital Beams
    for (let i = this.fx.orbitalBeams.length - 1; i >= 0; i--) {
      const b = this.fx.orbitalBeams[i];
      b.life -= dt;
      if (b.delay > 0) {
        b.delay -= dt;
        if (b.delay <= 0 && !b.triggered) {
          b.triggered = true;
          this.emitFx('shake', [12]);
          this.emitFx('scorch', [b.x, b.y, b.radius * 0.8]);
          this.emitFx('ring', [b.x, b.y, b.radius * 1.15, '#38bdf8', 7, 0.4]);
          this.emitFx('burst', [b.x, b.y, '#7dd3fc', 24, 340, 4.5, 0.5]);
          const owner = this.players.get(b.ownerId) || this.player;
          const dmg = (b.damage || (240 + this.wave * 35)) * owner.damageMult;
          for (const z of this.zombies) {
            if (z.hp > 0 && Math.hypot(z.x - b.x, z.y - b.y) <= b.radius + z.radius) {
              this.damageZombie(z, dmg, true, 240, b.x, b.y, owner);
            }
          }
        }
      }
      if (b.life <= 0) this.fx.orbitalBeams.splice(i, 1);
    }

    // Acid Pools
    for (let i = this.fx.acidPools.length - 1; i >= 0; i--) {
      const pool = this.fx.acidPools[i];
      pool.life -= dt;
      if (pool.life <= 0) {
        this.fx.acidPools.splice(i, 1);
        continue;
      }
      pool.tickTimer -= dt;
      if (pool.tickTimer <= 0) {
        pool.tickTimer = 0.45;
        for (const pl of this.players.values()) {
          if (!pl.downed && Math.hypot(pl.x - pool.x, pl.y - pool.y) < pool.radius + pl.radius * 0.6) {
            this.damagePlayerEntity(pl, 8 + Math.floor(this.wave * 0.8));
          }
        }
      }
    }

    // Enemy Projectiles
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      const epMult = this.chronoTimer > 0 ? 0.35 : 1;
      ep.life -= dt;
      ep.x += ep.vx * epMult * dt;
      ep.y += ep.vy * epMult * dt;

      let remove = ep.life <= 0;
      if (!remove && this.obstacles.some((o) => Math.hypot(ep.x - o.x, ep.y - o.y) < o.r + ep.radius)) {
        remove = true;
      }
      if (!remove) {
        for (const pl of this.players.values()) {
          if (!pl.downed && Math.hypot(ep.x - pl.x, ep.y - pl.y) <= ep.radius + pl.radius) {
            this.damagePlayerEntity(pl, ep.damage);
            this.emitFx('acidPool', [ep.x, ep.y, 40, 3.2]);
            remove = true;
            break;
          }
        }
      }
      if (remove) this.enemyProjectiles.splice(i, 1);
    }

    // Update Zombies
    const adapt = this.adaptiveProfile || {};
    const chronoMult = this.chronoTimer > 0 ? 0.3 : 1;
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      if (z.hp <= 0) {
        this.zombies.splice(i, 1);
        continue;
      }

      if (z.hitFlash > 0) z.hitFlash -= dt;
      if (z.stunTimer > 0) z.stunTimer -= dt;
      if (z.slowTimer > 0) z.slowTimer -= dt;
      if (z.barrierTimer > 0) z.barrierTimer -= dt;
      if (z.burnTimer > 0) {
        z.burnTimer -= dt;
        z.burnTick -= dt;
        if (z.burnTick <= 0) {
          z.burnTick = 0.5;
          this.damageZombie(z, Math.max(8, Math.round(12 + this.wave * 2)), false, 0, z.x, z.y);
          if (z.hp <= 0) {
            this.zombies.splice(i, 1);
            continue;
          }
        }
      }

      const targetPl = this.getNearestAlivePlayer(z.x, z.y) || this.player;
      const dx = targetPl.x - z.x;
      const dy = targetPl.y - z.y;
      const dist = Math.hypot(dx, dy) || 1;
      z.angle = Math.atan2(dy, dx);

      // Lava hazard also burns zombies in Magma Foundry!
      for (const pad of this.sectorPads) {
        if (pad.kind === 'lava' && Math.hypot(z.x - pad.x, z.y - pad.y) < pad.r) {
          z.burnTimer = Math.max(z.burnTimer, 0.8);
        }
      }

      if (z.isBoss && z.stunTimer <= 0) {
        z.bossAbilityTimer -= dt * chronoMult;
        if (z.bossAbilityTimer <= 0) {
          z.bossTelegraph += dt * chronoMult;
          if (z.bossTelegraph >= 0.85) {
            z.bossTelegraph = 0;
            z.bossAbilityTimer = Math.max(2.6, 5.0 - this.wave * 0.03);
            this.emitFx('ring', [z.x, z.y, 220, z.era === 'hell' ? '#f97316' : '#c084fc', 6, 0.42]);
            for (const pl of this.players.values()) {
              if (!pl.downed && Math.hypot(pl.x - z.x, pl.y - z.y) < 220 + pl.radius) {
                this.damagePlayerEntity(pl, Math.round(z.damage * 1.25));
              }
            }
            const boltCount = this.wave >= 35 ? 12 : 8;
            for (let k = 0; k < boltCount; k++) {
              const a = (Math.PI * 2 * k) / boltCount + z.angle;
              this.enemyProjectiles.push({
                x: z.x,
                y: z.y,
                vx: Math.cos(a) * 340,
                vy: Math.sin(a) * 340,
                radius: 7,
                damage: Math.round(z.damage * 0.72),
                color: z.era === 'hell' ? '#f97316' : '#c084fc',
                life: 2.3,
              });
            }
          }
        }
      }

      if (z.stunTimer <= 0 && !z.isBoss) {
        if (this.wave >= 3 && dist > 90 && dist < 310) {
          if (z.lungeActive > 0) {
            z.lungeActive -= dt;
          } else if (z.lungeTelegraph > 0) {
            z.lungeTelegraph -= dt;
            if (z.lungeTelegraph <= 0) z.lungeActive = 0.34;
          } else {
            z.lungeCooldown -= dt * chronoMult;
            if (z.lungeCooldown <= 0) {
              z.lungeTelegraph = 0.36;
              z.lungeCooldown = Math.max(1.8, 4.3 - this.wave * 0.03);
            }
          }
        }

        z.skillTimer -= dt * chronoMult;
        if (z.skillTimer <= 0) {
          z.skillTimer = Math.max(2.0, 5.2 - this.wave * 0.04);
          if ((this.wave >= 25 || adapt.hasFrostImmuneBlink) && dist > 280 && dist < 680) {
            const blinkDist = Math.min(185, dist - 140);
            this.emitFx('burst', [z.x, z.y, '#c084fc', 8, 160, 3, 0.3]);
            z.x += (dx / dist) * blinkDist;
            z.y += (dy / dist) * blinkDist;
            this.emitFx('burst', [z.x, z.y, '#e879f9', 10, 180, 3, 0.32]);
          } else if (this.wave >= 40 && z.role === 'tank' && dist < 175) {
            this.emitFx('ring', [z.x, z.y, 165, '#f43f5e', 5, 0.35]);
            for (const pl of this.players.values()) {
              if (!pl.downed && Math.hypot(pl.x - z.x, pl.y - z.y) < 165 + pl.radius) {
                this.damagePlayerEntity(pl, Math.round(z.damage * 0.9));
              }
            }
          } else if (this.wave >= 8 && (z.isElite || z.era === 'hell' || z.era === 'annihilation' || z.era === 'apocalypse' || z.era === 'chaos' || z.era === 'infinity') && dist < 440) {
            const aim = Math.atan2(dy, dx);
            const boltColor = z.era === 'hell' ? '#f97316' : z.era === 'catastrophe' ? '#a3e635' : '#e879f9';
            this.enemyProjectiles.push({
              x: z.x + Math.cos(aim) * z.radius,
              y: z.y + Math.sin(aim) * z.radius,
              vx: Math.cos(aim) * 390,
              vy: Math.sin(aim) * 390,
              radius: 6,
              damage: Math.round(z.damage * 0.78),
              color: boltColor,
              life: 2.1,
            });
          }
        }
      }

      if (z.stunTimer <= 0 && z.bossTelegraph <= 0 && z.lungeTelegraph <= 0) {
        const slowFactor = adapt.hasFrostImmuneBlink ? 0.84 : 0.62;
        const lungeMult = z.lungeActive > 0 ? 2.35 : 1;
        const moveMult = (z.slowTimer > 0 ? slowFactor : 1) * lungeMult * chronoMult;
        if (z.ranged && dist < z.preferredRange) {
          z.attackTimer -= dt * chronoMult;
          if (z.attackTimer <= 0) {
            z.attackTimer = z.attackCooldown;
            const aim = Math.atan2(dy, dx);
            this.enemyProjectiles.push({
              x: z.x + Math.cos(aim) * z.radius,
              y: z.y + Math.sin(aim) * z.radius,
              vx: Math.cos(aim) * 380,
              vy: Math.sin(aim) * 380,
              radius: 6,
              damage: z.damage,
              color: z.era === 'hell' ? '#fb923c' : '#bef264',
              life: 2.4,
            });
          }
        } else {
          z.x += (dx / dist) * z.speed * moveMult * dt;
          z.y += (dy / dist) * z.speed * moveMult * dt;
        }
      }

      z.x += z.vx * dt;
      z.y += z.vy * dt;
      z.vx *= Math.pow(0.84, dt * 60);
      z.vy *= Math.pow(0.84, dt * 60);

      for (let j = i - 1; j >= 0; j--) {
        const other = this.zombies[j];
        const sx = z.x - other.x;
        const sy = z.y - other.y;
        const sd = Math.hypot(sx, sy);
        const minD = z.radius + other.radius;
        if (sd < minD && sd > 0.01) {
          const push = (minD - sd) * 0.35;
          z.x += (sx / sd) * push;
          z.y += (sy / sd) * push;
          other.x -= (sx / sd) * push;
          other.y -= (sy / sd) * push;
        }
      }

      this.resolveObstacleCollision(z);

      let explodedOnContact = false;
      for (const pl of this.players.values()) {
        if (!pl.downed && Math.hypot(z.x - pl.x, z.y - pl.y) <= z.radius + pl.radius - 2) {
          if (z.explosive) {
            z.hp = 0;
            this.handleZombieDeath(z);
            this.zombies.splice(i, 1);
            explodedOnContact = true;
            break;
          } else {
            this.damagePlayerEntity(pl, z.damage);
          }
        }
      }
      if (explodedOnContact) continue;

      for (let ai = this.allies.length - 1; ai >= 0; ai--) {
        const ally = this.allies[ai];
        if (ally.invulnTimer <= 0 && Math.hypot(z.x - ally.x, z.y - ally.y) <= z.radius + ally.radius) {
          ally.invulnTimer = 0.65;
          ally.hp -= z.damage * 0.65;
          this.emitFx('burst', [ally.x, ally.y, '#fb7185', 6, 150, 2.5, 0.28]);
          if (ally.hp <= 0) {
            this.emitFx('text', [ally.x, ally.y - 20, 'Đồng minh gục ngã!', '#fb7185', 14]);
            this.allies.splice(ai, 1);
          }
        }
      }
    }

    // Pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life -= dt;
      pk.bob += dt * 4;
      if (pk.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }
      const collector = this.getNearestAlivePlayer(pk.x, pk.y);
      if (!collector) continue;
      const dist = Math.hypot(pk.x - collector.x, pk.y - collector.y);
      if (dist < 130) {
        pk.x += ((collector.x - pk.x) / (dist || 1)) * 280 * dt;
        pk.y += ((collector.y - pk.y) / (dist || 1)) * 280 * dt;
      }
      if (dist < collector.radius + 18) {
        this.emitFx('sound', ['playPickup']);
        if (pk.kind === 'heal') {
          collector.hp = Math.min(collector.maxHp, collector.hp + 30);
          this.emitFx('text', [collector.x, collector.y - 24, '+30 HP', '#4ade80', 15]);
        } else if (pk.kind === 'energy') {
          for (const k of Object.keys(collector.skillState)) collector.skillState[k].timer *= 0.5;
          this.emitFx('text', [collector.x, collector.y - 24, 'HỒI CHIÊU -50%', '#38bdf8', 15]);
        } else if (pk.kind === 'overdrive') {
          collector.overdriveTimer = 5.5;
          this.emitFx('text', [collector.x, collector.y - 24, 'OVERDRIVE!', '#fbbf24', 17]);
        }
        this.emitFx('burst', [pk.x, pk.y, '#fde047', 12, 180, 3, 0.35]);
        this.pickups.splice(i, 1);
      }
    }

    this.fx.update(dt);
    this.updateHUD();

    if (this.waveClearing && this.zombies.length === 0 && this.waveToSpawn <= 0) {
      this.waveClearTimer -= dt;
      if (this.waveClearTimer <= 0) {
        this.waveClearing = false;
        this.openUpgradeDraft();
      }
    }

    if (this.net.mode === 'host') {
      this.netSyncTimer -= dt;
      if (this.netSyncTimer <= 0) {
        this.netSyncTimer = 0.04;
        this.broadcastSnapshot();
      }
    }
  }

  broadcastSnapshot() {
    const snap = {
      type: 'state',
      zone: this.zone,
      wave: this.wave,
      waveTotal: this.waveTotal,
      waveKilled: this.waveKilled,
      waveToSpawn: this.waveToSpawn,
      score: Math.floor(this.score),
      combo: this.combo,
      comboTimer: this.comboTimer,
      kills: this.kills,
      portal: this.portal,
      rescueTarget: this.rescueTarget,
      players: Array.from(this.players.values()).map((pl) => ({
        id: pl.id,
        name: pl.name,
        characterId: pl.characterId,
        personality: pl.personality,
        dialogueLockTimer: +pl.dialogueLockTimer.toFixed(2),
        isAdmin: Boolean(pl.isAdmin),
        color: pl.color,
        x: Math.round(pl.x),
        y: Math.round(pl.y),
        angle: +pl.angle.toFixed(3),
        hp: Math.ceil(pl.hp),
        maxHp: pl.maxHp,
        shield: Math.ceil(pl.shield),
        maxShield: pl.maxShield,
        downed: pl.downed,
        reviveProgress: +pl.reviveProgress.toFixed(2),
        coins: pl.coins,
        weaponSlots: pl.weaponSlots,
        activeSlot: pl.activeSlot,
        activeWeaponId: pl.activeWeaponId,
        unlockedWeapons: Array.from(pl.unlockedWeapons),
        weaponLevels: pl.weaponLevels,
        weaponAmmo: pl.weaponAmmo,
        skillSlots: pl.skillSlots,
        skillState: pl.skillState,
        reloading: pl.reloading,
        reloadTimer: +pl.reloadTimer.toFixed(2),
        reloadDuration: pl.reloadDuration,
        invulnTimer: +pl.invulnTimer.toFixed(2),
        overdriveTimer: +pl.overdriveTimer.toFixed(2),
        bladeStormTimer: +pl.bladeStormTimer.toFixed(2),
        damageMult: pl.damageMult,
        fireRateMult: pl.fireRateMult,
        reloadMult: pl.reloadMult,
        magMult: pl.magMult,
        critChance: pl.critChance,
        bonusPellets: pl.bonusPellets,
        bonusPierce: pl.bonusPierce,
        speedMult: pl.speedMult,
        gunsmith: pl.gunsmith,
        passives: pl.passives,
      })),
      zombies: this.zombies.map((z) => ({
        x: Math.round(z.x),
        y: Math.round(z.y),
        radius: z.radius,
        angle: +z.angle.toFixed(2),
        hp: Math.ceil(z.hp),
        maxHp: z.maxHp,
        type: z.type,
        role: z.role,
        era: z.era,
        name: z.name,
        color: z.color,
        glow: z.glow,
        eyeColor: z.eyeColor,
        hitFlash: z.hitFlash,
        stunTimer: z.stunTimer,
        slowTimer: z.slowTimer,
        barrierTimer: z.barrierTimer,
        lungeTelegraph: z.lungeTelegraph,
        enraged: z.enraged,
        isBoss: z.isBoss,
        isElite: z.isElite,
        bossTelegraph: z.bossTelegraph,
      })),
      bullets: this.bullets.map((b) => ({
        x: Math.round(b.x),
        y: Math.round(b.y),
        vx: Math.round(b.vx),
        vy: Math.round(b.vy),
        radius: b.radius,
        color: b.color,
        isBeam: b.isBeam,
      })),
      enemyProjectiles: this.enemyProjectiles.map((ep) => ({
        x: Math.round(ep.x),
        y: Math.round(ep.y),
        radius: ep.radius,
        color: ep.color,
      })),
      barrels: this.barrels.map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), r: b.r, pulse: b.pulse })),
      pickups: this.pickups.map((pk) => ({ x: Math.round(pk.x), y: Math.round(pk.y), kind: pk.kind, bob: pk.bob })),
      turrets: this.turrets.map((t) => ({ x: Math.round(t.x), y: Math.round(t.y), angle: +t.angle.toFixed(2) })),
      allies: this.allies.map((a) => ({
        x: Math.round(a.x),
        y: Math.round(a.y),
        radius: a.radius,
        angle: +a.angle.toFixed(2),
        hp: Math.ceil(a.hp),
        maxHp: a.maxHp,
        invulnTimer: a.invulnTimer,
      })),
    };
    this.net.send(snap);
  }

  applyServerSnapshot(snap) {
    const prevZone = this.zone;
    this.zone = snap.zone;
    this.wave = snap.wave;
    this.waveTotal = snap.waveTotal;
    this.waveKilled = snap.waveKilled;
    this.waveToSpawn = snap.waveToSpawn;
    this.score = snap.score;
    this.combo = snap.combo;
    this.comboTimer = snap.comboTimer;
    this.kills = snap.kills;
    this.portal = snap.portal;
    this.rescueTarget = snap.rescueTarget;
    this.zombies = snap.zombies || [];
    this.bullets = snap.bullets || [];
    this.enemyProjectiles = snap.enemyProjectiles || [];
    this.barrels = snap.barrels || [];
    this.pickups = snap.pickups || [];
    this.turrets = snap.turrets || [];
    this.allies = snap.allies || [];

    if (prevZone !== this.zone) this.fx.reset();

    let dockNeedsRefresh = false;
    const seenIds = new Set();
    for (const sp of snap.players) {
      seenIds.add(sp.id);
      let pl = this.players.get(sp.id);
      if (!pl) {
        pl = this.createPlayerEntity(sp.id, sp.name, this.players.size, sp.x, sp.y, sp.characterId);
        this.players.set(sp.id, pl);
      }
      if (sp.id === this.net.clientId) {
        if (
          JSON.stringify(pl.weaponSlots) !== JSON.stringify(sp.weaponSlots) ||
          JSON.stringify(pl.skillSlots) !== JSON.stringify(sp.skillSlots) ||
          pl.activeSlot !== sp.activeSlot
        ) {
          dockNeedsRefresh = true;
        }
        if (sp.hp < pl.hp) {
          this.vignetteTimer = 0.25;
          damageVignette.style.opacity = '1';
        }
      }
      Object.assign(pl, {
        name: sp.name,
        characterId: sp.characterId || pl.characterId,
        personality: sp.personality || pl.personality,
        dialogueLockTimer: sp.dialogueLockTimer || 0,
        isAdmin: Boolean(sp.isAdmin),
        color: sp.color,
        x: sp.x,
        y: sp.y,
        angle: sp.angle,
        hp: sp.hp,
        maxHp: sp.maxHp,
        shield: sp.shield,
        maxShield: sp.maxShield,
        downed: sp.downed,
        reviveProgress: sp.reviveProgress,
        coins: sp.coins,
        weaponSlots: sp.weaponSlots,
        activeSlot: sp.activeSlot,
        activeWeaponId: sp.activeWeaponId,
        unlockedWeapons: new Set(sp.unlockedWeapons),
        weaponLevels: sp.weaponLevels,
        weaponAmmo: sp.weaponAmmo,
        skillSlots: sp.skillSlots,
        skillState: sp.skillState,
        reloading: sp.reloading,
        reloadTimer: sp.reloadTimer,
        reloadDuration: sp.reloadDuration,
        invulnTimer: sp.invulnTimer,
        overdriveTimer: sp.overdriveTimer,
        bladeStormTimer: sp.bladeStormTimer,
        damageMult: sp.damageMult,
        fireRateMult: sp.fireRateMult,
        reloadMult: sp.reloadMult,
        magMult: sp.magMult,
        critChance: sp.critChance,
        bonusPellets: sp.bonusPellets,
        bonusPierce: sp.bonusPierce,
        speedMult: sp.speedMult,
        gunsmith: sp.gunsmith,
        passives: sp.passives,
      });
    }
    for (const id of Array.from(this.players.keys())) {
      if (!seenIds.has(id)) this.players.delete(id);
    }
    this.player = this.players.get(this.net.clientId) || this.player;
    if (dockNeedsRefresh) this.renderDocks();
  }

  renderDocks() {
    const p = this.player;
    if (!p) return;
    weaponsDockEl.innerHTML = '';
    for (let slotIdx = 0; slotIdx < 4; slotIdx++) {
      const wepId = p.weaponSlots[slotIdx];
      const w = wepId ? WEAPON_DEFS[wepId] : null;
      const lvl = w ? p.weaponLevels[w.id] || 1 : 0;
      const ammo = w ? p.weaponAmmo[w.id] ?? this.getMaxMag(w, p) : 0;
      const div = document.createElement('div');
      div.className = `weapon-slot ${!w ? 'locked' : ''} ${p.activeSlot === slotIdx ? 'active' : ''}`;
      div.innerHTML = `
        <div class="weapon-slot-top">
          <span class="slot-key">${slotIdx + 1}</span>
          <span class="weapon-tier">${w ? `LV.${lvl}` : 'TRỐNG'}</span>
        </div>
        <div class="weapon-name">${w ? w.name : 'Ô Trống'}</div>
        <div class="weapon-ammo" id="wep-slot-ammo-${slotIdx}">${
        w ? `${ammo} / ${this.getMaxMag(w, p)}` : 'Mở ở Kho [B]'
      }</div>
      `;
      div.addEventListener('click', () => {
        if (this.state === 'playing' && w) {
          this.dispatchLocalAction({ action: 'switchSlot', slot: slotIdx });
        } else if (this.state === 'playing' && !w) {
          this.openArsenal();
        }
      });
      weaponsDockEl.appendChild(div);
    }

    const slotKeys = ['SPACE', 'Q', 'E', 'R'];
    skillsDockEl.innerHTML = '';
    for (let slotIdx = 0; slotIdx < 4; slotIdx++) {
      const sid = p.skillSlots[slotIdx];
      const sDef = sid ? SKILL_DEFS[sid] : null;
      const st = sid ? p.skillState[sid] : null;
      const touchButton = document.getElementById(`touch-skill-${slotIdx}`);
      if (touchButton) {
        touchButton.textContent = sDef ? sDef.icon : '➕';
        touchButton.title = sDef ? `${slotKeys[slotIdx]} · ${sDef.name}` : `${slotKeys[slotIdx]} · Chọn kỹ năng`;
        touchButton.setAttribute('aria-label', sDef ? `Dùng ${sDef.name}` : `Chọn kỹ năng cho ô ${slotKeys[slotIdx]}`);
      }
      const div = document.createElement('div');
      div.id = `skill-slot-${slotIdx}`;
      div.className = `skill-slot ${!sDef ? 'locked' : 'ready'}`;
      div.innerHTML = `
        <div class="skill-cd-overlay" id="skill-overlay-${slotIdx}"></div>
        <span class="skill-key">${slotKeys[slotIdx]}</span>
        <span class="skill-lvl">${st ? `Lv${st.level}` : '🔒'}</span>
        <span class="skill-icon">${sDef ? sDef.icon : '➕'}</span>
        <span class="skill-name">${sDef ? sDef.name : 'Ô Trống'}</span>
        <span class="skill-cd-text hidden" id="skill-cd-${slotIdx}"></span>
      `;
      skillsDockEl.appendChild(div);
    }
  }

  updateHUD() {
    const p = this.player;
    if (!p) return;
    const tier = getDifficultyTier(this.wave);
    waveLabelEl.textContent = `ĐỢT ${this.wave}`;
    waveThreatEl.textContent =
      this.net.mode !== 'solo'
        ? `CO-OP (${this.players.size}) · ${tier.shortLabel}`
        : tier.label;
    waveThreatEl.style.color = tier.color;
    waveThreatEl.style.background = tier.bg;

    if (this.players.size > 1) bloodlustBadgeEl.classList.remove('hidden');
    else bloodlustBadgeEl.classList.add('hidden');

    if (this.zone === 'sanctuary') {
      zoneBadgeEl.textContent = '🛡️ TRẠM TIẾP TẾ AN TOÀN';
      zoneBadgeEl.style.borderColor = '#4ade80';
      zoneBadgeEl.style.color = '#dcfce7';
    } else {
      const sec = getZoneAt(p.x, p.y);
      zoneBadgeEl.textContent = `📍 ${sec.name}`;
      zoneBadgeEl.style.borderColor = sec.accent;
      zoneBadgeEl.style.color = '#f8fafc';
      if (this.currentSectorId !== sec.id) {
        this.currentSectorId = sec.id;
        this.emitFx('text', [p.x, p.y - 34, sec.name, sec.accent, 16]);
      }
    }

    const pct = this.waveTotal > 0 ? (this.waveKilled / this.waveTotal) * 100 : 0;
    waveProgressFillEl.style.width = `${Math.min(100, pct)}%`;
    enemiesLeftEl.textContent = `Còn lại: ${this.waveToSpawn + this.zombies.length}`;
    killsTotalEl.textContent = `Tiêu diệt: ${this.kills}`;

    const adapt = this.net.mode === 'client' ? getAdaptiveZombieProfile(this.players.values(), this.wave) : this.adaptiveProfile;
    if (adapt && adapt.counters && adapt.counters.length > 0) {
      adaptiveRowEl.innerHTML = adapt.counters.map((c) => `<span class="adaptive-chip">${c.label}</span>`).join('');
      adaptiveRowEl.classList.remove('hidden');
    } else {
      adaptiveRowEl.classList.add('hidden');
    }

    const boss = this.zombies.find((z) => z.isBoss && z.hp > 0);
    if (boss) {
      bossHudEl.classList.remove('hidden');
      bossNameEl.textContent = `${boss.name} · ĐỢT ${this.wave}`;
      bossHpTextEl.textContent = `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`;
      bossHpFillEl.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      bossHudEl.classList.add('hidden');
    }

    scoreValueEl.textContent = Math.floor(this.score).toLocaleString();
    coinsValueEl.textContent = p.coins.toLocaleString();
    alliesValueEl.textContent = this.allies.length;
    comboBadgeEl.textContent = `x${this.combo.toFixed(1)}`;
    comboFillEl.style.width = `${Math.min(100, (this.comboTimer / 3.2) * 100)}%`;

    if (this.zone === 'sanctuary') {
      missionBannerEl.className = 'mission-banner portal';
      missionBannerEl.textContent = `🛡️ TRẠM TIẾP TẾ: Rhea bán súng ngẫu nhiên theo đợt · BenRock giải đáp · Kael, Vex và Mira hỗ trợ. Nhấn [G] / chạm 🛒 để giao dịch, rồi qua cổng vào đợt ${this.wave + 1}.`;
      missionBannerEl.classList.remove('hidden');
    } else if (this.portal) {
      missionBannerEl.className = 'mission-banner portal';
      missionBannerEl.textContent = '🌀 CỔNG DỊCH CHUYỂN ĐÃ MỞ! Đi vào cổng tím để sang Trạm Tiếp Tế';
      missionBannerEl.classList.remove('hidden');
    } else if (this.rescueTarget && !this.rescueTarget.rescued) {
      missionBannerEl.className = 'mission-banner rescue';
      missionBannerEl.textContent = '🆘 NHIỆM VỤ GIẢI CỨU: Đứng trong vòng tròn SOS xanh để giải cứu đồng minh!';
      missionBannerEl.classList.remove('hidden');
    } else {
      missionBannerEl.classList.add('hidden');
    }

    hpTextEl.textContent = p.downed ? 'GỤC NGÃ (Chờ cứu)' : `${Math.ceil(p.hp)} / ${p.maxHp}`;
    const hpPct = (p.hp / p.maxHp) * 100;
    hpFillEl.style.width = `${hpPct}%`;
    hpTrailEl.style.width = `${hpPct}%`;

    if (p.maxShield > 0) {
      shieldRowEl.style.opacity = '1';
      shieldTextEl.textContent = `${Math.ceil(p.shield)} / ${p.maxShield}`;
      shieldFillEl.style.width = `${(p.shield / p.maxShield) * 100}%`;
    } else {
      shieldRowEl.style.opacity = '0.35';
      shieldTextEl.textContent = '0 / 0';
      shieldFillEl.style.width = '0%';
    }

    const pills = [];
    pills.push(`🔫 Kho: ${p.unlockedWeapons.size}/${WEAPON_CATALOG.length} [B]`);
    if (p.overdriveTimer > 0) pills.push(`⚡ OVERDRIVE ${p.overdriveTimer.toFixed(1)}s`);
    if (p.passives.chainLightning > 0) pills.push(`🌩️ Sét Lv${p.passives.chainLightning}`);
    if (p.passives.cryo > 0) pills.push(`❄️ Băng Lv${p.passives.cryo}`);
    if (p.passives.ricochet > 0) pills.push(`💠 Nảy +${p.passives.ricochet}`);
    if (p.passives.vampiric > 0) pills.push(`🩸 Hút máu Lv${p.passives.vampiric}`);
    passivePillsEl.innerHTML = pills.map((t) => `<span class="stat-pill">${t}</span>`).join('');

    for (let slotIdx = 0; slotIdx < 4; slotIdx++) {
      const wepId = p.weaponSlots[slotIdx];
      const w = wepId ? WEAPON_DEFS[wepId] : null;
      const el = document.getElementById(`wep-slot-ammo-${slotIdx}`);
      if (el && w) {
        const ammo = p.weaponAmmo[w.id] ?? 0;
        el.textContent =
          p.activeSlot === slotIdx && p.reloading
            ? 'Đang nạp đạn...'
            : `${ammo} / ${this.getMaxMag(w, p)}`;
      }
    }

    for (let slotIdx = 0; slotIdx < 4; slotIdx++) {
      const sid = p.skillSlots[slotIdx];
      const st = sid ? p.skillState[sid] : null;
      const slotEl = document.getElementById(`skill-slot-${slotIdx}`);
      const overlayEl = document.getElementById(`skill-overlay-${slotIdx}`);
      const cdEl = document.getElementById(`skill-cd-${slotIdx}`);
      if (!slotEl || !st) continue;

      if (st.timer > 0) {
        slotEl.classList.remove('ready');
        slotEl.classList.add('on-cooldown');
        overlayEl.style.height = `${(st.timer / st.cooldown) * 100}%`;
        cdEl.classList.remove('hidden');
        cdEl.textContent = st.timer.toFixed(1);
      } else {
        slotEl.classList.add('ready');
        slotEl.classList.remove('on-cooldown');
        overlayEl.style.height = '0%';
        cdEl.classList.add('hidden');
      }
    }
  }

  drawPolygon(ctx, cx, cy, sides, r, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = rot + (Math.PI * 2 * i) / sides;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  drawSanctuaryArena(ctx, worldW, worldH, tNow) {
    ctx.fillStyle = '#091322';
    ctx.fillRect(0, 0, worldW, worldH);

    // Reinforced bunker steel plates
    const tileW = 110;
    const tileH = 95;
    for (let x = 20; x < worldW - 20; x += tileW) {
      for (let y = 20; y < worldH - 20; y += tileH) {
        const alt = ((Math.floor(x / tileW) + Math.floor(y / tileH)) & 1) === 0;
        ctx.fillStyle = alt ? 'rgba(30, 41, 59, 0.35)' : 'rgba(15, 23, 42, 0.35)';
        ctx.fillRect(x + 3, y + 3, Math.min(tileW - 6, worldW - 20 - x), Math.min(tileH - 6, worldH - 20 - y));
        ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.fillRect(x + 7, y + 7, 3, 3);
      }
    }

    // Center bunker emblem & tactical landing circle
    ctx.save();
    ctx.translate(worldW / 2, worldH / 2 + 20);
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 92, tNow * 0.2, tNow * 0.2 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '800 18px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(74, 222, 128, 0.26)';
    ctx.fillText('BINZOMBIE // TRẠM TIẾP TẾ AN TOÀN', 0, 6);
    ctx.restore();

    // Caution strip around Exit Portal dock
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.12)';
    ctx.fillRect(worldW / 2 - 140, 32, 280, 145);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(worldW / 2 - 140, 32, 280, 145);
    ctx.restore();

    // Outer bunker laser perimeter
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 6;
    ctx.shadowColor = '#4ade80';
    ctx.shadowBlur = 18;
    ctx.strokeRect(10, 10, worldW - 20, worldH - 20);
    ctx.shadowBlur = 0;

    // Exit portal
    const ep = this.exitPortal;
    ctx.save();
    ctx.translate(ep.x, ep.y);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(0, 0, ep.radius + Math.sin(tNow * 4) * 4, 0, Math.PI * 2);
    ctx.stroke();
    const epGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, ep.radius);
    epGrad.addColorStop(0, 'rgba(56, 189, 248, 0.78)');
    epGrad.addColorStop(1, 'rgba(56, 189, 248, 0.05)');
    ctx.fillStyle = epGrad;
    ctx.beginPath();
    ctx.arc(0, 0, ep.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '800 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🌀 CỔNG RA -> ĐỢT ${this.wave + 1}`, 0, -ep.radius - 14);
    ctx.restore();

    // Rich themed station floors under each NPC + NPC actors
    const nearNpc = this.getNearbyNpc();
    for (const npc of this.npcs) {
      const isNear = nearNpc && nearNpc.id === npc.id;
      ctx.save();
      ctx.translate(npc.x, npc.y);

      if (npc.id === 'weapon_dealer') {
        ctx.fillStyle = 'rgba(244, 114, 182, 0.18)';
        ctx.fillRect(-63, 10, 38, 24);
        ctx.strokeStyle = '#f472b6';
        ctx.strokeRect(-63, 10, 38, 24);
        ctx.fillStyle = '#7f1d45';
        ctx.fillRect(-57, 15, 26, 5);
        ctx.fillStyle = '#f9a8d4';
        ctx.fillRect(-50, 22, 12, 3);
        ctx.fillStyle = '#334155';
        ctx.fillRect(31, -17, 30, 18);
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(37, -13, 18, 5);
      } else if (npc.id === 'benrock') {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
        ctx.beginPath();
        ctx.arc(0, 22, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(-56, 12, 28, 17);
        ctx.strokeStyle = '#fde047';
        ctx.strokeRect(-56, 12, 28, 17);
        ctx.fillStyle = '#84cc16';
        ctx.fillRect(-48, 3, 11, 12);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(-42.5, 3, 7, Math.PI, 0);
        ctx.fill();
      } else if (npc.id === 'gunsmith') {
        const fg = ctx.createRadialGradient(-36, 18, 4, -36, 18, 56);
        fg.addColorStop(0, 'rgba(251, 146, 60, 0.42)');
        fg.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(-36, 18, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(-58, 4, 34, 20);
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(-52, 8, 22, 6);
      } else if (npc.id === 'forger') {
        ctx.save();
        ctx.rotate(tNow * 0.7);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.42)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-42, -42, 84, 84);
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-42, -42, 84, 84);
        ctx.restore();
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.5;
        ctx.fillRect(36, -12, 24, 18);
        ctx.strokeRect(36, -12, 24, 18);
        ctx.fillRect(38, 12, 22, 16);
        ctx.strokeRect(38, 12, 22, 16);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(-52, -4, 16, 5);
        ctx.fillRect(-46.5, -9.5, 5, 16);
      }

      ctx.strokeStyle = isNear ? '#fde047' : npc.color;
      ctx.lineWidth = isNear ? 3 : 1.8;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = npc.color;
      ctx.shadowColor = npc.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, npc.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(npc.icon, 0, 1);
      ctx.font = '800 13px "Segoe UI", sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(npc.name, 0, -npc.r - 16);
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.fillStyle = isNear ? '#fde047' : '#94a3b8';
      ctx.fillText(isNear ? (npc.id === 'benrock' ? '👉 Nhấn [G] để trò chuyện' : '👉 Nhấn [G] hoặc Click để mở') : 'Click hoặc lại gần', 0, npc.r + 20);
      ctx.restore();
    }
  }

  drawSectorFloorAndEmblems(ctx, tNow, vx0, vy0, vx1, vy1) {
    for (const sec of SECTOR_ZONES) {
      if (sec.x1 < vx0 || sec.x0 > vx1 || sec.y1 < vy0 || sec.y0 > vy1) continue;
      const sx0 = Math.max(sec.x0, Math.floor(vx0 / 100) * 100);
      const sy0 = Math.max(sec.y0, Math.floor(vy0 / 100) * 100);
      const sx1 = Math.min(sec.x1, Math.ceil(vx1 / 100) * 100);
      const sy1 = Math.min(sec.y1, Math.ceil(vy1 / 100) * 100);

      ctx.fillStyle = sec.floorBg;
      ctx.fillRect(sec.x0, sec.y0, SECTOR_SIZE, SECTOR_SIZE);

      const cx = (sec.x0 + sec.x1) / 2;
      const cy = (sec.y0 + sec.y1) / 2;

      // Zone-specific floor tile pattern
      if (sec.id === 'cyber') {
        const tile = 200;
        for (let x = Math.max(sec.x0, Math.floor(vx0 / tile) * tile); x < sx1; x += tile) {
          for (let y = Math.max(sec.y0, Math.floor(vy0 / tile) * tile); y < sy1; y += tile) {
            if (((Math.floor(x / tile) + Math.floor(y / tile)) & 1) === 0) {
              ctx.fillStyle = sec.subBg;
              ctx.fillRect(x + 8, y + 8, tile - 16, tile - 16);
            }
          }
        }
        ctx.strokeStyle = sec.gridColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = sx0; x <= sx1; x += 100) {
          ctx.moveTo(x, sy0);
          ctx.lineTo(x, sy1);
        }
        for (let y = sy0; y <= sy1; y += 100) {
          ctx.moveTo(sx0, y);
          ctx.lineTo(sx1, y);
        }
        ctx.stroke();

        // Làn dẫn luồng hàng nối từ bến trung tâm tới các cổng phía đông và nam.
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
        ctx.lineWidth = 3;
        ctx.setLineDash([24, 20]);
        ctx.beginPath();
        ctx.moveTo(cx + 210, cy);
        ctx.lineTo(sec.x1 - 30, cy);
        ctx.moveTo(cx, cy + 210);
        ctx.lineTo(cx, sec.y1 - 30);
        ctx.stroke();
        ctx.setLineDash([]);
        const pulsePos = (tNow * 240) % 900;
        ctx.fillStyle = '#fde047';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(cx + 220 + pulsePos, cy, 5, 0, Math.PI * 2);
        ctx.arc(cx, cy + 220 + pulsePos, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (sec.id === 'biolab') {
        const tile = 160;
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.14)';
        ctx.lineWidth = 1.5;
        for (let x = Math.max(sec.x0, Math.floor(vx0 / tile) * tile); x < sx1; x += tile) {
          for (let y = Math.max(sec.y0, Math.floor(vy0 / tile) * tile); y < sy1; y += tile) {
            ctx.fillStyle = ((x / tile + y / tile) & 1) === 0 ? 'rgba(13, 38, 29, 0.65)' : 'rgba(7, 23, 18, 0.65)';
            ctx.fillRect(x + 4, y + 4, tile - 8, tile - 8);
            ctx.strokeRect(x + 4, y + 4, tile - 8, tile - 8);
          }
        }
        // Quarantine hazard ring around center lab floor
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
        ctx.lineWidth = 10;
        ctx.setLineDash([18, 14]);
        ctx.beginPath();
        ctx.arc(cx, cy, 245, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (sec.id === 'magma') {
        // Mặt đường phố nứt vỡ và ánh lửa lan từ tâm khu dân cư.
        const slabW = 180;
        const slabH = 120;
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.13)';
        ctx.lineWidth = 1.4;
        for (let row = Math.floor(vy0 / slabH); row <= Math.ceil(vy1 / slabH); row++) {
          const y = row * slabH;
          if (y < sec.y0 || y >= sec.y1) continue;
          const off = (row & 1) * (slabW / 2);
          for (let x = Math.max(sec.x0, Math.floor(vx0 / slabW) * slabW) - slabW; x < sx1; x += slabW) {
            const px = Math.max(sec.x0, x + off);
            const pw = Math.min(slabW - 6, sec.x1 - px);
            if (pw <= 8) continue;
            ctx.fillStyle = (row + Math.floor(x / slabW)) % 3 === 0 ? sec.subBg : 'rgba(25, 8, 7, 0.7)';
            ctx.fillRect(px + 3, y + 3, pw, slabH - 6);
            ctx.strokeRect(px + 3, y + 3, pw, slabH - 6);
          }
        }
        const mGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
        mGrad.addColorStop(0, 'rgba(249, 115, 22, 0.22)');
        mGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, 320, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Quảng trường lát đá với vòng hoa văn dẫn tới cung điện.
        const tile = 200;
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.12)';
        ctx.lineWidth = 1;
        for (let x = Math.max(sec.x0, Math.floor(vx0 / tile) * tile); x < sx1; x += tile) {
          for (let y = Math.max(sec.y0, Math.floor(vy0 / tile) * tile); y < sy1; y += tile) {
            ctx.strokeRect(x + 12, y + 12, tile - 24, tile - 24);
          }
        }
        const vGrad = ctx.createRadialGradient(cx, cy, 15, cx, cy, 340);
        vGrad.addColorStop(0, 'rgba(250, 204, 21, 0.16)');
        vGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = vGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, 340, 0, Math.PI * 2);
        ctx.fill();
      }

      // Detailed Sector Center Emblem
      if (cx + 280 >= vx0 && cx - 280 <= vx1 && cy + 280 >= vy0 && cy - 280 <= vy1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = `${sec.accent}44`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 210, 0, Math.PI * 2);
        ctx.stroke();

        if (sec.id === 'cyber') {
          ctx.rotate(tNow * 0.35);
          ctx.setLineDash([28, 18]);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.beginPath();
          ctx.arc(0, 0, 168, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (sec.id === 'biolab') {
          ctx.fillStyle = 'rgba(74, 222, 128, 0.14)';
          for (let i = 0; i < 3; i++) {
            const a = (Math.PI * 2 * i) / 3 - Math.PI / 2;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * 62, Math.sin(a) * 62, 54, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (sec.id === 'magma') {
          ctx.rotate(-tNow * 0.25);
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.28)';
          ctx.lineWidth = 3;
          this.drawPolygon(ctx, 0, 0, 8, 175, 0);
          ctx.stroke();
        } else if (sec.id === 'void') {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.32)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, 150, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = '56px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
          ctx.fillText('♛', 0, 2);
        }
        ctx.restore();

        ctx.save();
        ctx.font = '800 18px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = `${sec.accent}66`;
        ctx.fillText(`BINZOMBIE // ${sec.emblem}`, cx, cy + 6);
        ctx.font = '700 12px "Segoe UI", sans-serif';
        ctx.fillText(sec.perkHint, cx, cy + 28);
        ctx.restore();
      }
    }
  }

  drawSectorScenery(ctx, tNow, vx0, vy0, vx1, vy1) {
    for (const pr of this.sectorProps) {
      const margin = pr.r || 120;
      if (pr.x + margin < vx0 || pr.x - margin > vx1 || pr.y + margin < vy0 || pr.y - margin > vy1) continue;

      ctx.save();
      if (pr.kind === 'helipad') {
        ctx.translate(pr.x, pr.y);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, pr.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '900 32px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.fillText('⚓', 0, 2);
      } else if (pr.kind === 'cyber_vent' || pr.kind === 'circuit_node') {
        ctx.translate(pr.x, pr.y);
        ctx.rotate(pr.rot);
        ctx.fillStyle = pr.kind === 'cyber_vent' ? '#713f12' : '#1e293b';
        ctx.strokeStyle = pr.kind === 'cyber_vent' ? 'rgba(250, 204, 21, 0.48)' : 'rgba(56, 189, 248, 0.32)';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-pr.w / 2, -pr.h / 2, pr.w, pr.h);
        ctx.strokeRect(-pr.w / 2, -pr.h / 2, pr.w, pr.h);
        if (pr.kind === 'cyber_vent') {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.48)';
          for (let lx = -pr.w / 2 + 8; lx < pr.w / 2 - 4; lx += 8) {
            ctx.beginPath();
            ctx.moveTo(lx, -pr.h / 2 + 5);
            ctx.lineTo(lx, pr.h / 2 - 5);
            ctx.stroke();
          }
        } else {
          const blink = 0.4 + 0.6 * Math.abs(Math.sin(tNow * 3 + pr.phase));
          ctx.fillStyle = `rgba(56, 189, 248, ${blink.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(-pr.w / 4, 0, 3.2, 0, Math.PI * 2);
          ctx.arc(pr.w / 4, 0, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (pr.kind === 'slime_puddle') {
        ctx.translate(pr.x, pr.y);
        ctx.fillStyle = 'rgba(132, 204, 22, 0.16)';
        ctx.strokeStyle = 'rgba(163, 230, 53, 0.26)';
        ctx.lineWidth = 1.5;
        for (const lb of pr.lobes) {
          ctx.beginPath();
          ctx.arc(lb.dx, lb.dy, lb.r, 0, Math.PI * 2);
          ctx.fill();
        }
        const bR = 3 + Math.abs(Math.sin(tNow * 2.5 + pr.phase)) * 4;
        ctx.fillStyle = 'rgba(217, 249, 157, 0.45)';
        ctx.beginPath();
        ctx.arc(pr.lobes[0].dx * 0.5, pr.lobes[0].dy * 0.5, bR, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'bio_crate') {
        ctx.translate(pr.x, pr.y);
        ctx.rotate(pr.rot);
        ctx.fillStyle = '#143326';
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.8;
        ctx.fillRect(-pr.w / 2, -pr.h / 2, pr.w, pr.h);
        ctx.strokeRect(-pr.w / 2, -pr.h / 2, pr.w, pr.h);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-pr.w / 2 + 4, -3, pr.w - 8, 6);
      } else if (pr.kind === 'petri_decal') {
        ctx.translate(pr.x, pr.y);
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.22)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, pr.r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pr.kind === 'lava_crack') {
        ctx.translate(pr.x, pr.y);
        const pulse = 0.55 + 0.35 * Math.sin(tNow * 3.2 + pr.phase);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = `rgba(249, 115, 22, ${(pulse * 0.55).toFixed(2)})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        pr.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        ctx.strokeStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else if (pr.kind === 'foundry_grate') {
        ctx.translate(pr.x, pr.y);
        ctx.rotate(pr.rot);
        ctx.fillStyle = '#1c1210';
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.34)';
        ctx.lineWidth = 2;
        ctx.fillRect(-pr.w / 2, -pr.h / 2, pr.w, pr.h);
        ctx.strokeRect(-pr.w / 2, -pr.h / 2, pr.w, pr.h);
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.18)';
        for (let gx = -pr.w / 2 + 10; gx < pr.w / 2 - 6; gx += 12) {
          ctx.beginPath();
          ctx.moveTo(gx, -pr.h / 2 + 4);
          ctx.lineTo(gx, pr.h / 2 - 4);
          ctx.stroke();
        }
      } else if (pr.kind === 'ash_crater') {
        ctx.translate(pr.x, pr.y);
        ctx.fillStyle = 'rgba(12, 5, 4, 0.65)';
        ctx.strokeStyle = 'rgba(234, 88, 12, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, pr.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (pr.kind === 'ember') {
        const driftY = ((tNow * 24 * pr.speed + pr.phase * 15) % 50);
        const driftX = Math.sin(tNow * 2 + pr.phase) * 14;
        const alpha = 0.25 + 0.65 * Math.abs(Math.sin(tNow * 2.6 + pr.phase));
        ctx.fillStyle = `rgba(251, 146, 60, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pr.x + driftX, pr.y - driftY, pr.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'rune_circle') {
        ctx.translate(pr.x, pr.y);
        ctx.rotate(tNow * pr.speed + pr.phase);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, pr.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, pr.r * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(253, 224, 71, 0.62)';
        ctx.fillText('♛', 0, 1);
      } else if (pr.kind === 'ruin_stone') {
        ctx.translate(pr.x, pr.y);
        ctx.rotate(pr.rot);
        ctx.fillStyle = 'rgba(71, 58, 43, 0.76)';
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.3)';
        ctx.lineWidth = 2;
        ctx.fillRect(-pr.w / 2, -pr.h / 2, pr.w, pr.h);
        ctx.strokeRect(-pr.w / 2, -pr.h / 2, pr.w, pr.h);
      } else if (pr.kind === 'crystal_cluster') {
        ctx.translate(pr.x, pr.y);
        for (const sh of pr.shards) {
          ctx.save();
          ctx.rotate(sh.ang);
          ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
          ctx.strokeStyle = '#fcd34d';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, -sh.w / 2);
          ctx.lineTo(sh.len, 0);
          ctx.lineTo(0, sh.w / 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (pr.kind === 'void_wisp') {
        const ox = Math.cos(tNow * pr.speed + pr.phase) * 18;
        const oy = Math.sin(tNow * pr.speed * 1.2 + pr.phase) * 18;
        const alpha = 0.25 + 0.65 * Math.abs(Math.sin(tNow * 2 + pr.phase));
        ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pr.x + ox, pr.y + oy, pr.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'gate_sign') {
        ctx.translate(pr.x, pr.y);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = 2;
        ctx.fillRect(-74, -15, 148, 30);
        ctx.strokeRect(-74, -15, 148, 30);
        ctx.fillStyle = pr.color;
        ctx.font = '800 11px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pr.text, 0, 1);
      }
      ctx.restore();
    }
  }

  drawSectorPadsDetailed(ctx, tNow) {
    for (const pad of this.sectorPads) {
      ctx.save();
      ctx.translate(pad.x, pad.y);
      const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, pad.r);
      grad.addColorStop(0, `${pad.color}aa`);
      grad.addColorStop(0.7, `${pad.color}33`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, pad.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = pad.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, pad.r * 0.88, 0, Math.PI * 2);
      ctx.stroke();

      if (pad.kind === 'warp' || pad.kind === 'energy') {
        ctx.save();
        ctx.rotate(tNow * (pad.kind === 'warp' ? 2.4 : -1.5));
        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = '#f5d0fe';
        ctx.beginPath();
        ctx.arc(0, 0, pad.r * 0.62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (pad.kind === 'lava' || pad.kind === 'acid') {
        for (let b = 0; b < 3; b++) {
          const ba = tNow * 1.4 + b * 2.1;
          const br = pad.r * 0.42;
          ctx.fillStyle = pad.kind === 'lava' ? 'rgba(253, 224, 71, 0.7)' : 'rgba(217, 249, 157, 0.7)';
          ctx.beginPath();
          ctx.arc(Math.cos(ba) * br, Math.sin(ba) * br, 4 + Math.sin(tNow * 4 + b) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = '#fff';
      ctx.font = '800 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pad.label, 0, 4);
      ctx.restore();
    }
  }

  drawSectorWallsDetailed(ctx, tNow) {
    for (const w of this.sectorWalls) {
      const ww = w.x2 - w.x1;
      const wh = w.y2 - w.y1;
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = w.color;
      ctx.lineWidth = 3;
      ctx.shadowColor = w.color;
      ctx.shadowBlur = 12;
      ctx.fillRect(w.x1, w.y1, ww, wh);
      ctx.strokeRect(w.x1, w.y1, ww, wh);

      // Glowing inner laser core & gate pylon caps
      ctx.fillStyle = w.color;
      ctx.globalAlpha = 0.55 + 0.3 * Math.sin(tNow * 4);
      if (ww > wh) {
        ctx.fillRect(w.x1 + 6, (w.y1 + w.y2) / 2 - 2, ww - 12, 4);
        ctx.globalAlpha = 1;
        ctx.fillRect(w.x1 - 4, w.y1 - 4, 14, wh + 8);
        ctx.fillRect(w.x2 - 10, w.y1 - 4, 14, wh + 8);
      } else {
        ctx.fillRect((w.x1 + w.x2) / 2 - 2, w.y1 + 6, 4, wh - 12);
        ctx.globalAlpha = 1;
        ctx.fillRect(w.x1 - 4, w.y1 - 4, ww + 8, 14);
        ctx.fillRect(w.x1 - 4, w.y2 - 10, ww + 8, 14);
      }
      ctx.restore();
    }
  }

  drawObstacleDetailed(ctx, obs, pillarHeight, upX, upY, tNow) {
    ctx.save();
    const sides = obs.kind === 'bio_tank' ? 16 : obs.kind === 'obelisk' ? 6 : 8;
    const baseRot = obs.kind === 'obelisk' ? (obs.variant || 0) * 0.4 : Math.PI / 8;

    if (pillarHeight > 1) {
      ctx.fillStyle = '#090e1a';
      this.drawPolygon(ctx, obs.x, obs.y, sides, obs.r, baseRot);
      ctx.fill();
      ctx.fillStyle = obs.color || '#0f182c';
      for (let s = 0.25; s < 1; s += 0.25) {
        this.drawPolygon(ctx, obs.x + upX * pillarHeight * s, obs.y + upY * pillarHeight * s, sides, obs.r, baseRot);
        ctx.fill();
      }
    }

    const topX = obs.x + upX * pillarHeight;
    const topY = obs.y + upY * pillarHeight;
    ctx.fillStyle = obs.color || '#131d33';
    ctx.strokeStyle = obs.border || 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 3;
    this.drawPolygon(ctx, topX, topY, sides, obs.r, baseRot);
    ctx.fill();
    ctx.stroke();

    // Rich custom top cap artwork per sector obstacle type
    if (obs.kind === 'server') {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(topX - obs.r * 0.46, topY - obs.r * 0.46, obs.r * 0.92, obs.r * 0.92);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(topX, topY, 6, 0, Math.PI * 2);
      ctx.fill();
      const sa = tNow * 1.8 + (obs.variant || 0);
      ctx.strokeStyle = '#818cf8';
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(topX + Math.cos(sa) * (obs.r * 0.68), topY + Math.sin(sa) * (obs.r * 0.68));
      ctx.stroke();
    } else if (obs.kind === 'bio_tank') {
      const tankGrad = ctx.createRadialGradient(topX, topY, 3, topX, topY, obs.r * 0.72);
      tankGrad.addColorStop(0, 'rgba(163, 230, 53, 0.65)');
      tankGrad.addColorStop(1, 'rgba(20, 83, 45, 0.85)');
      ctx.fillStyle = tankGrad;
      ctx.beginPath();
      ctx.arc(topX, topY, obs.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(236, 253, 245, 0.7)';
      const bx = Math.cos(tNow * 2 + (obs.variant || 0)) * (obs.r * 0.3);
      const by = Math.sin(tNow * 2.5 + (obs.variant || 0)) * (obs.r * 0.3);
      ctx.beginPath();
      ctx.arc(topX + bx, topY + by, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.kind === 'furnace') {
      const heat = 0.55 + 0.4 * Math.sin(tNow * 3 + (obs.variant || 0));
      ctx.fillStyle = `rgba(249, 115, 22, ${heat.toFixed(2)})`;
      this.drawPolygon(ctx, topX, topY, 8, obs.r * 0.54, baseRot);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(topX - obs.r * 0.35, topY);
      ctx.lineTo(topX + obs.r * 0.35, topY);
      ctx.moveTo(topX, topY - obs.r * 0.35);
      ctx.lineTo(topX, topY + obs.r * 0.35);
      ctx.stroke();
    } else if (obs.kind === 'obelisk') {
      ctx.fillStyle = '#e879f9';
      this.drawPolygon(ctx, topX, topY, 4, obs.r * 0.38, tNow * 0.9 + (obs.variant || 0));
      ctx.fill();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(topX, topY, obs.r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawArena(ctx, viewW, viewH) {
    ctx.fillStyle = '#04060c';
    ctx.fillRect(0, 0, viewW, viewH);

    const shakeX = (Math.random() - 0.5) * this.camera.shake * 2;
    const shakeY = (Math.random() - 0.5) * this.camera.shake * 2;
    const { zoom, tiltY, rot } = this.camera;
    const is25D = tiltY < 0.94;
    const depthFactor = Math.max(0, (1 - tiltY) / 0.3);
    const upX = -Math.sin(rot);
    const upY = -Math.cos(rot);

    ctx.save();
    ctx.translate(viewW / 2 + shakeX, viewH / 2 + shakeY);
    ctx.scale(zoom, zoom * tiltY);
    ctx.rotate(rot);
    ctx.translate(-this.camera.x, -this.camera.y);

    const isSanctuary = this.zone === 'sanctuary';
    const worldW = isSanctuary ? SANCTUARY_WIDTH : ARENA_SIZE;
    const worldH = isSanctuary ? SANCTUARY_HEIGHT : ARENA_SIZE;
    const tNow = performance.now() * 0.001;
    const cullPad = 320;
    const halfView = Math.hypot(viewW, viewH) / (2 * Math.max(0.4, zoom * tiltY)) + cullPad;
    const vx0 = Math.max(0, this.camera.x - halfView);
    const vy0 = Math.max(0, this.camera.y - halfView);
    const vx1 = Math.min(worldW, this.camera.x + halfView);
    const vy1 = Math.min(worldH, this.camera.y + halfView);

    if (isSanctuary) {
      this.drawSanctuaryArena(ctx, worldW, worldH, tNow);
    } else {
      this.drawSectorFloorAndEmblems(ctx, tNow, vx0, vy0, vx1, vy1);
      this.drawSectorScenery(ctx, tNow, vx0, vy0, vx1, vy1);
      this.drawSectorPadsDetailed(ctx, tNow);

      this.fx.drawGroundEffects(ctx);

      this.drawSectorWallsDetailed(ctx, tNow);

      // Outer Mega-Arena Neon Border
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 8;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 20;
      ctx.strokeRect(10, 10, ARENA_SIZE - 20, ARENA_SIZE - 20);
      ctx.shadowBlur = 0;

      if (this.portal) {
        const pt = this.portal;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        const rPulse = pt.radius + Math.sin(pt.pulse) * 5;
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 5;
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 26;
        ctx.beginPath();
        ctx.arc(0, 0, rPulse, 0, Math.PI * 2);
        ctx.stroke();
        const pGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, pt.radius);
        pGrad.addColorStop(0, '#f3e8ff');
        pGrad.addColorStop(0.5, 'rgba(192, 132, 252, 0.65)');
        pGrad.addColorStop(1, 'rgba(192, 132, 252, 0)');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(0, 0, pt.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f3e8ff';
        ctx.font = '900 14px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🌀 CỔNG TRẠM TIẾP TẾ', 0, -pt.radius - 16);
        ctx.restore();
      }

      if (this.rescueTarget && !this.rescueTarget.rescued) {
        const rt = this.rescueTarget;
        ctx.save();
        ctx.translate(rt.x, rt.y);
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, rt.radius + Math.sin(rt.pulse) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        if (rt.progress > 0) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 0, rt.radius + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rt.progress);
          ctx.stroke();
        }
        ctx.fillStyle = '#2dd4bf';
        ctx.shadowColor = '#2dd4bf';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ecfeff';
        ctx.font = '800 13px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          rt.progress > 0 ? `ĐANG GIẢI CỨU ${Math.round(rt.progress * 100)}%` : '🆘 CẦN GIẢI CỨU',
          0,
          -rt.radius - 12
        );
        ctx.restore();
      }

      const pillarHeight = is25D ? 28 * depthFactor : 0;
      for (const obs of this.obstacles) {
        if (obs.x + obs.r < vx0 || obs.x - obs.r > vx1 || obs.y + obs.r < vy0 || obs.y - obs.r > vy1) continue;
        this.drawObstacleDetailed(ctx, obs, pillarHeight, upX, upY, tNow);
      }

      const barrelHeight = is25D ? 14 * depthFactor : 0;
      for (const b of this.barrels) {
        b.pulse = (b.pulse || 0) + 0.06;
        const glow = 0.5 + 0.5 * Math.sin(b.pulse);
        ctx.save();
        if (barrelHeight > 1) {
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
        const bx = b.x + upX * barrelHeight;
        const by = b.y + upY * barrelHeight;
        ctx.fillStyle = '#dc2626';
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 10 + glow * 12;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = '900 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('☣', bx, by + 1);
        ctx.restore();
      }
    }

    // Pickups
    for (const pk of this.pickups) {
      const yOff = Math.sin(pk.bob || 0) * 4;
      const color = pk.kind === 'heal' ? '#4ade80' : pk.kind === 'energy' ? '#38bdf8' : '#fbbf24';
      const symbol = pk.kind === 'heal' ? '+' : pk.kind === 'energy' ? '⚡' : '★';
      ctx.save();
      ctx.translate(pk.x, pk.y + yOff);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#04101d';
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbol, 0, 1);
      ctx.restore();
    }

    // Turrets
    for (const t of this.turrets) {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.rotate(t.angle);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(0, -3.5, 22, 7);
      ctx.restore();
    }

    // AI Combat Allies
    for (const ally of this.allies) {
      ctx.save();
      ctx.translate(ally.x, ally.y);
      ctx.rotate(ally.angle);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(5, -3, 19, 6);
      ctx.fillStyle = ally.invulnTimer > 0 ? '#ffffff' : '#14b8a6';
      ctx.shadowColor = '#2dd4bf';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, ally.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ccfbf1';
      ctx.beginPath();
      ctx.arc(5, 0, 6, -Math.PI / 2.2, Math.PI / 2.2);
      ctx.fill();
      ctx.restore();

      const bw = 28;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(ally.x - bw / 2, ally.y - ally.radius - 10, bw, 4);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(ally.x - bw / 2, ally.y - ally.radius - 10, bw * Math.max(0, ally.hp / ally.maxHp), 4);
    }

    // Zombies (with Era horror shapes!)
    for (const z of this.zombies) {
      ctx.save();
      ctx.translate(z.x, z.y);

      if (z.isBoss && z.bossTelegraph > 0) {
        const prog = z.bossTelegraph / 0.85;
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 220, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(192, 132, 252, 0.16)';
        ctx.beginPath();
        ctx.arc(0, 0, 220 * prog, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.rotate(z.angle);
      const bodyColor = z.hitFlash > 0 ? '#ffffff' : z.slowTimer > 0 ? '#67e8f9' : z.color;
      const era = z.era || 'normal';
      ctx.fillStyle = bodyColor;
      ctx.shadowColor = z.enraged ? '#ef4444' : z.glow;
      ctx.shadowBlur = z.isBoss ? 24 : z.enraged ? 18 : 12;

      if (era === 'hell' || era === 'chaos' || era === 'infinity') {
        ctx.fillStyle = '#450a0a';
        ctx.beginPath();
        ctx.moveTo(2, -z.radius * 0.72);
        ctx.quadraticCurveTo(-z.radius * 0.4, -z.radius * 1.45, z.radius * 0.55, -z.radius * 1.15);
        ctx.lineTo(6, -z.radius * 0.5);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(2, z.radius * 0.72);
        ctx.quadraticCurveTo(-z.radius * 0.4, z.radius * 1.45, z.radius * 0.55, z.radius * 1.15);
        ctx.lineTo(6, z.radius * 0.5);
        ctx.fill();
        ctx.fillStyle = bodyColor;
      } else if (era === 'nightmare') {
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.moveTo(-4, -z.radius);
        ctx.lineTo(-z.radius * 0.85, -z.radius * 1.25);
        ctx.lineTo(6, -z.radius * 0.65);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-4, z.radius);
        ctx.lineTo(-z.radius * 0.85, z.radius * 1.25);
        ctx.lineTo(6, z.radius * 0.65);
        ctx.fill();
        ctx.fillStyle = bodyColor;
      } else if (era === 'catastrophe') {
        ctx.fillStyle = '#bef264';
        for (const sAngle of [-2.3, 3.14, 2.3]) {
          ctx.beginPath();
          ctx.arc(Math.cos(sAngle) * (z.radius + 2), Math.sin(sAngle) * (z.radius + 2), 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = bodyColor;
      }

      if (era === 'annihilation' || era === 'apocalypse' || era === 'chaos' || era === 'infinity') {
        const spin = performance.now() * 0.006;
        ctx.strokeStyle = era === 'chaos' || era === 'infinity' ? '#fde047' : '#e879f9';
        ctx.lineWidth = 2;
        for (let b = 0; b < 3; b++) {
          const ba = spin + (Math.PI * 2 * b) / 3;
          ctx.beginPath();
          ctx.arc(0, 0, z.radius + 6, ba, ba + 0.55);
          ctx.stroke();
        }
      }

      ctx.fillRect(4, -z.radius * 0.78, z.radius * 0.88, 5);
      ctx.fillRect(4, z.radius * 0.78 - 5, z.radius * 0.88, 5);
      ctx.beginPath();
      ctx.arc(0, 0, z.radius, 0, Math.PI * 2);
      ctx.fill();

      if (era === 'hell' || era === 'chaos' || era === 'infinity') {
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-z.radius * 0.4, -3);
        ctx.lineTo(0, 2);
        ctx.lineTo(z.radius * 0.35, -2);
        ctx.stroke();
      }

      ctx.fillStyle = z.eyeColor;
      ctx.beginPath();
      ctx.arc(z.radius * 0.45, -z.radius * 0.3, Math.max(2.3, z.radius * 0.16), 0, Math.PI * 2);
      ctx.arc(z.radius * 0.45, z.radius * 0.3, Math.max(2.3, z.radius * 0.16), 0, Math.PI * 2);
      if (era === 'annihilation' || era === 'apocalypse' || era === 'chaos' || era === 'infinity') {
        ctx.arc(z.radius * 0.18, -z.radius * 0.52, Math.max(1.8, z.radius * 0.11), 0, Math.PI * 2);
        ctx.arc(z.radius * 0.18, z.radius * 0.52, Math.max(1.8, z.radius * 0.11), 0, Math.PI * 2);
      }
      ctx.fill();

      if (z.barrierTimer > 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, z.radius + 7, -0.95, 0.95);
        ctx.stroke();
      }
      if (z.lungeTelegraph > 0) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, z.radius + 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (z.isElite) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, z.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (z.stunTimer > 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, z.radius + 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      if (!z.isBoss && z.hp < z.maxHp) {
        const bw = z.radius * 2;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(z.x - bw / 2, z.y - z.radius - 10, bw, 4);
        ctx.fillStyle = z.color;
        ctx.fillRect(z.x - bw / 2, z.y - z.radius - 10, bw * Math.max(0, z.hp / z.maxHp), 4);
      }
    }

    // Enemy Projectiles
    for (const ep of this.enemyProjectiles) {
      ctx.save();
      ctx.fillStyle = ep.color;
      ctx.shadowColor = ep.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Bullets
    for (const b of this.bullets) {
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.isBeam ? 5 : b.radius * 1.4;
      ctx.lineCap = 'round';
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      const tailX = b.x - b.vx * (b.isBeam ? 0.032 : 0.022);
      const tailY = b.y - b.vy * (b.isBeam ? 0.032 : 0.022);
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }

    // Muzzle Flashes
    for (const mf of this.muzzleFlashes) {
      ctx.save();
      ctx.translate(mf.x, mf.y);
      ctx.rotate(mf.angle);
      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, mf.size);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, mf.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, mf.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // All Players
    for (const pl of this.players.values()) {
      ctx.save();
      ctx.translate(pl.x, pl.y);

      if (pl.downed) {
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        if (pl.reviveProgress > 0) {
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 0, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pl.reviveProgress);
          ctx.stroke();
        }
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.arc(0, 0, pl.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '800 12px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fecdd3';
        ctx.fillText(`🆘 CỨU ${pl.name}`, 0, -28);
        ctx.restore();
        continue;
      }

      // Blade Storm orbiting blades
      if (pl.bladeStormTimer > 0) {
        const spin = performance.now() * 0.009;
        for (let b = 0; b < 6; b++) {
          const ba = spin + (Math.PI * 2 * b) / 6;
          const bx = Math.cos(ba) * 86;
          const by = Math.sin(ba) * 86;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(ba + Math.PI / 2);
          ctx.fillStyle = '#38bdf8';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 12;
          ctx.fillRect(-10, -3, 20, 6);
          ctx.restore();
        }
      }

      if (pl.shield > 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, pl.radius + 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (pl.overdriveTimer > 0) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, pl.radius + 11, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.save();
      ctx.rotate(pl.angle);
      const activeWep = WEAPON_DEFS[pl.activeWeaponId];
      ctx.fillStyle = activeWep.color;
      ctx.shadowColor = activeWep.color;
      ctx.shadowBlur = 10;
      ctx.fillRect(6, -3.5, 22, 7);

      ctx.fillStyle = pl.invulnTimer > 0 && Math.floor(pl.invulnTimer * 30) % 2 === 0 ? '#ffffff' : pl.color;
      ctx.shadowColor = pl.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, pl.radius, 0, Math.PI * 2);
      ctx.fill();

      const character = CHARACTER_ROSTER.find((entry) => entry.id === pl.characterId);
      ctx.shadowBlur = 0;
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(character?.icon || '•', 0, 0);

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(6, 0, 7.5, -Math.PI / 2.2, Math.PI / 2.2);
      ctx.fill();
      ctx.restore();

      if (this.players.size > 1 || pl.id === this.player.id) {
        ctx.font = '800 12px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = pl.color;
        ctx.fillText(pl.name, 0, -pl.radius - 12);
      }
      ctx.restore();
    }

    this.fx.drawTopEffects(ctx);
    ctx.restore();
    this.drawObjectivePointer(ctx, viewW, viewH);
  }

  drawObjectivePointer(ctx, viewW, viewH) {
    const target = this.portal
      ? { x: this.portal.x, y: this.portal.y, color: '#c084fc', label: 'CỔNG' }
      : this.rescueTarget && !this.rescueTarget.rescued
      ? { x: this.rescueTarget.x, y: this.rescueTarget.y, color: '#4ade80', label: 'SOS' }
      : null;
    if (!target || this.zone !== 'arena') return;

    const dx = target.x - this.camera.x;
    const dy = target.y - this.camera.y;
    const dist = Math.hypot(dx, dy);
    if (dist < Math.min(viewW, viewH) * 0.42) return;

    const cosR = Math.cos(this.camera.rot);
    const sinR = Math.sin(this.camera.rot);
    const rx = dx * cosR - dy * sinR;
    const ry = (dx * sinR + dy * cosR) * this.camera.tiltY;
    const ang = Math.atan2(ry, rx);

    const r = Math.min(viewW, viewH) * 0.36;
    const px = viewW / 2 + Math.cos(ang) * r;
    const py = viewH / 2 + Math.sin(ang) * r;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = target.color;
    ctx.shadowColor = target.color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-8, -9);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 9);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(-ang);
    ctx.font = '800 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(target.label, 0, -14);
    ctx.restore();
  }

  drawCrosshair(ctx) {
    if (this.state !== 'playing' || !this.player) return;
    const x = this.mouse.x;
    const y = this.mouse.y;
    const r = 10 + this.crosshairBloom;
    const p = this.player;
    const wep = WEAPON_DEFS[p.activeWeaponId];

    ctx.save();
    ctx.strokeStyle = wep.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - r - 6, y);
    ctx.lineTo(x - r + 2, y);
    ctx.moveTo(x + r - 2, y);
    ctx.lineTo(x + r + 6, y);
    ctx.moveTo(x, y - r - 6);
    ctx.lineTo(x, y - r + 2);
    ctx.moveTo(x, y + r - 2);
    ctx.lineTo(x, y + r + 6);
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();

    if (p.reloading) {
      const prog = 1 - p.reloadTimer / p.reloadDuration;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRadar() {
    if ((this.state !== 'playing' && this.state !== 'shop' && this.state !== 'arsenal') || !this.player) return;
    const size = radarCanvas.width;
    const half = size / 2;
    const worldMax = this.zone === 'sanctuary' ? Math.max(SANCTUARY_WIDTH, SANCTUARY_HEIGHT) : ARENA_SIZE;
    const scale = size / worldMax;

    radarCtx.clearRect(0, 0, size, size);
    radarCtx.fillStyle = 'rgba(4, 10, 22, 0.9)';
    radarCtx.beginPath();
    radarCtx.arc(half, half, half, 0, Math.PI * 2);
    radarCtx.fill();

    radarCtx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    radarCtx.lineWidth = 1;
    radarCtx.beginPath();
    radarCtx.moveTo(half, 0);
    radarCtx.lineTo(half, size);
    radarCtx.moveTo(0, half);
    radarCtx.lineTo(size, half);
    radarCtx.stroke();

    if (this.zone === 'sanctuary') {
      for (const npc of this.npcs) {
        radarCtx.fillStyle = npc.color;
        radarCtx.beginPath();
        radarCtx.arc(npc.x * scale, npc.y * scale, 3.5, 0, Math.PI * 2);
        radarCtx.fill();
      }
      radarCtx.fillStyle = '#38bdf8';
      radarCtx.beginPath();
      radarCtx.arc(this.exitPortal.x * scale, this.exitPortal.y * scale, 4.5, 0, Math.PI * 2);
      radarCtx.fill();
    } else {
      radarCtx.fillStyle = '#fb923c';
      for (const b of this.barrels) {
        radarCtx.fillRect(b.x * scale - 1, b.y * scale - 1, 2.5, 2.5);
      }
      if (this.portal) {
        radarCtx.fillStyle = '#c084fc';
        radarCtx.beginPath();
        radarCtx.arc(this.portal.x * scale, this.portal.y * scale, 5, 0, Math.PI * 2);
        radarCtx.fill();
      }
      if (this.rescueTarget && !this.rescueTarget.rescued) {
        radarCtx.fillStyle = '#4ade80';
        radarCtx.beginPath();
        radarCtx.arc(this.rescueTarget.x * scale, this.rescueTarget.y * scale, 4.5, 0, Math.PI * 2);
        radarCtx.fill();
      }
      for (const z of this.zombies) {
        radarCtx.fillStyle = z.isBoss ? '#c084fc' : '#fb7185';
        const r = z.isBoss ? 4 : 1.7;
        radarCtx.beginPath();
        radarCtx.arc(z.x * scale, z.y * scale, r, 0, Math.PI * 2);
        radarCtx.fill();
      }
    }

    radarCtx.fillStyle = '#2dd4bf';
    for (const a of this.allies) {
      radarCtx.beginPath();
      radarCtx.arc(a.x * scale, a.y * scale, 2.5, 0, Math.PI * 2);
      radarCtx.fill();
    }

    for (const pl of this.players.values()) {
      radarCtx.fillStyle = pl.id === this.player.id ? '#38bdf8' : pl.color;
      radarCtx.beginPath();
      radarCtx.arc(pl.x * scale, pl.y * scale, 3.5, 0, Math.PI * 2);
      radarCtx.fill();
    }
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.update(dt);

    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    if (this.state === 'story') {
      this.updateStoryTrailer(dt);
      if (this.state === 'story') this.drawStoryCinematic(ctx, viewW, viewH);
    }
    if (this.state === 'menu') {
      ctx.fillStyle = '#060a14';
      ctx.fillRect(0, 0, viewW, viewH);
      const t = now * 0.001;
      const offset = (t * 28) % 70;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -offset; x < viewW; x += 70) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, viewH);
      }
      for (let y = -offset; y < viewH; y += 70) {
        ctx.moveTo(0, y);
        ctx.lineTo(viewW, y);
      }
      ctx.stroke();

      const glow = ctx.createRadialGradient(viewW / 2, viewH / 2, 40, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.55);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      glow.addColorStop(0.5, 'rgba(74, 222, 128, 0.05)');
      glow.addColorStop(1, 'rgba(6, 10, 20, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, viewW, viewH);
    } else if (this.state !== 'story') {
      this.drawArena(ctx, viewW, viewH);
      this.drawCrosshair(ctx);
      this.drawRadar();
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }
}

const game = new BinZombieGame();
game.start();
