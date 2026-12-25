// js/cosmetics.js — 10'lu Karakter Serisi, Arka Plan Temaları, Yükseltmeler, Görevler ve Rozetler
const CHARACTERS = [
  { id: 'char_01', stage: 1, name: 'Klasik Kahraman', price: 0, desc: 'Orijinal kırmızı tişörtlü ve atkılı tırmanıcı.', hair: '#5d4037', shirt: '#ff5252', pants: '#1e88e5', shoes: '#00bcd4', scarf: '#ff4757', aura: null, crown: null, eyes: '#111111' },
  { id: 'char_02', stage: 2, name: 'Kapüşonlu Çırak', price: 1200, desc: 'Kırmızı hoodie ve beyaz spor ayakkabı.', hair: '#4a2c2a', shirt: '#e53935', pants: '#1e6091', shoes: '#e2e8f0', scarf: '#ff5252', hoodie: true, aura: null, crown: null, eyes: '#111111' },
  { id: 'char_03', stage: 3, name: 'Dağınık Saç', price: 1800, desc: 'Siyah pantolon, keskin stil. Zıplama +%3.', hair: '#3e2723', shirt: '#d32f2f', pants: '#18181b', shoes: '#f8fafc', scarf: '#ff4757', hoodie: true, spikyHair: true, perk: { jumpMult: 1.03 }, aura: null, crown: null, eyes: '#111111' },
  { id: 'char_04', stage: 4, name: 'Sokak Koşucusu', price: 2500, desc: 'Gelişmiş kırmızı hoodie. Hız +%4.', hair: '#2c1e1a', shirt: '#c62828', pants: '#111827', shoes: '#ffffff', scarf: '#ff1744', hoodie: true, spikyHair: true, stripe: true, perk: { speedMult: 1.04 }, aura: '#38bdf8', crown: null, eyes: '#111111' },
  { id: 'char_05', stage: 5, name: 'Oyuncu Kulaklığı', price: 3500, desc: 'Kızıl kulaklık ve koyu ceket. Altın +%10.', hair: '#18181b', shirt: '#7f1d1d', pants: '#0f172a', shoes: '#ef4444', scarf: '#ef4444', hoodie: true, headphones: true, perk: { coinBonus: 1 }, aura: '#38bdf8', crown: null, eyes: '#1e293b' },
  { id: 'char_06', stage: 6, name: 'Gölge Maskesi', price: 4600, desc: 'Koyu ninja maske ve kırmızı çizgiler. Kalkan şansı.', hair: '#2c1b18', shirt: '#111827', pants: '#09090b', shoes: '#ef4444', scarf: '#dc2626', spikyHair: true, mask: true, trim: '#ef4444', perk: { startShield: false, jumpMult: 1.05 }, aura: '#38bdf8', crown: null, eyes: '#ef4444' },
  { id: 'char_07', stage: 7, name: 'Kızıl Kulaklık', price: 6000, desc: 'Kırmızı enerji aurası & kulaklık. Hız +%6.', hair: '#111111', shirt: '#18181b', pants: '#09090b', shoes: '#ef4444', scarf: '#ff1744', spikyHair: true, mask: true, headphones: true, trim: '#ff1744', perk: { speedMult: 1.06, jumpMult: 1.05 }, aura: '#ff1744', crown: null, eyes: '#ff1744' },
  { id: 'char_08', stage: 8, name: 'Altın Taçlı', price: 7400, desc: 'Uzun palto, kızıl aura ve altın taç! Kalkanla başlar.', hair: '#0a0a0a', shirt: '#111111', pants: '#050505', shoes: '#dc2626', scarf: '#ff1744', spikyHair: true, mask: true, coat: true, headphones: true, trim: '#ff1744', perk: { startShield: true, speedMult: 1.07 }, aura: '#ff1744', crown: '#ffd700', eyes: '#ff1744' },
  { id: 'char_09', stage: 9, name: 'Gümüş Fırtına', price: 8800, desc: 'Beyaz saç, kırmızı taç ve çift aura. Zıplama +%8.', hair: '#e2e8f0', shirt: '#0f172a', pants: '#050505', shoes: '#ef4444', scarf: '#38bdf8', spikyHair: true, mask: true, coat: true, trim: '#ff1744', perk: { startShield: true, jumpMult: 1.08, coinBonus: 1 }, aura: '#ff1744', aura2: '#38bdf8', crown: '#ff3b5c', eyes: '#ff1744' },
  { id: 'char_10', stage: 10, name: 'Kozmik Kral', price: 10000, desc: 'Mor taç, kozmik enerji aurası! Zıplama +%10 & +2 sandık altını.', hair: '#f8fafc', shirt: '#110c24', pants: '#060312', shoes: '#c084fc', scarf: '#c084fc', spikyHair: true, mask: true, coat: true, trim: '#e879f9', perk: { startShield: true, jumpMult: 1.10, speedMult: 1.08, coinBonus: 2 }, aura: '#a855f7', aura2: '#38bdf8', crown: '#c084fc', eyes: '#ff1744' }
];

const BG_THEMES = [
  { id: 'classic', name: 'Klasik', price: 0, desc: '5 dinamik biyom (Orman → Uzay).', preview: ['#0d2b45', '#547e64'], particle: 'auto' },
  { id: 'cyber', name: 'Cyber Neon', price: 10000, desc: 'Mor-cyan neon şehir silüeti ve dijital yıldızlar.', preview: ['#09061f', '#00f5d4'], skyTop: '#07041a', skyBottom: '#1c1045', horizonGlow: '#00f5d4', mtnFar: '#120a33', mtnNear: '#1b114d', accent: '#00f5d4', platTop: '#00f5d4', platBody: '#2b1b5e', platShadow: '#120933', particle: 'neon' },
  { id: 'sakura', name: 'Sakura Gün Batımı', price: 12000, desc: 'Pembe-turuncu gökyüzü ve süzülen yapraklar.', preview: ['#3b1d4a', '#ff8fab'], skyTop: '#2a163b', skyBottom: '#7a2c53', horizonGlow: '#ff9e7d', mtnFar: '#4c1d45', mtnNear: '#311433', accent: '#ff8fab', platTop: '#ff9ebb', platBody: '#6d3254', platShadow: '#3d192e', particle: 'petal' },
  { id: 'lava', name: 'Lav & Obsidyen', price: 15000, desc: 'Kızıl volkan dağları ve yükselen köz kıvılcımları.', preview: ['#1f0606', '#ff5722'], skyTop: '#160404', skyBottom: '#420d0d', horizonGlow: '#ff5722', mtnFar: '#2b0909', mtnNear: '#1a0606', accent: '#ff7043', platTop: '#ff7043', platBody: '#4a1c17', platShadow: '#240b09', particle: 'ember' },
  { id: 'cosmic', name: 'Kozmik Altın', price: 20000, desc: 'Lacivert-altın nebula ve parlak takımyıldızlar.', preview: ['#050819', '#ffd700'], skyTop: '#030511', skyBottom: '#121b3d', horizonGlow: '#ffd700', mtnFar: '#0b1026', mtnNear: '#070b1a', accent: '#ffd700', platTop: '#ffd700', platBody: '#4a2e6b', platShadow: '#231338', particle: 'goldstar' }
];

const UPGRADES = [
  { id: 'jetpack', name: 'Jetpack Süresi', maxLevel: 5, baseCost: 1000, costStep: 750, desc: 'Her seviye +0.6 sn uçuş süresi.' },
  { id: 'magnet', name: 'Mıknatıs Alanı', maxLevel: 5, baseCost: 1000, costStep: 750, desc: 'Her seviye +%20 çekim menzili.' },
  { id: 'crate', name: 'Sandık Altını', maxLevel: 5, baseCost: 1000, costStep: 750, desc: 'Her seviye sandıktan +3 ekstra altın.' }
];

const ACHIEVEMENTS = [
  { id: 'first_run', name: 'İlk Tırmanış', desc: 'İlk oyununu tamamla.', icon: 'star', check: (p) => p.totalRuns >= 1 },
  { id: 'height_100', name: 'Bulut Avcısı', desc: '100m yüksekliğe ulaş.', icon: 'cap', check: (p) => p.bestHeight >= 100 },
  { id: 'height_500', name: 'Dağ Fatihi', desc: '500m yüksekliğe ulaş.', icon: 'trophy', check: (p) => p.bestHeight >= 500 },
  { id: 'first_boss', name: 'Muhafız Avcısı', desc: 'İlk Boss düşmanı yen.', icon: 'crown', check: (p) => p.bossesDefeated >= 1 },
  { id: 'fever_pro', name: 'Alev Ustası', desc: '3 kez Alev Modu (3x) aç.', icon: 'rocket', check: (p) => (p.feverCount || 0) >= 3 },
  { id: 'smasher', name: 'Jetpack Kasırgası', desc: 'Toplam 10 düşman ez.', icon: 'wings', check: (p) => (p.enemiesSmashed || 0) >= 10 },
  { id: 'collector', name: 'Koleksiyoncu', desc: 'Mağazadan 1 karakter aç.', icon: 'coin', check: (p) => (p.ownedChars || []).length >= 2 },
  { id: 'champion', name: 'Zirve Fatihi', desc: '2.500m Final Boss\'u yen.', icon: 'trophy', check: (p) => Boolean(p.finalBeaten) }
];

const MISSION_POOL = [
  { id: 'm_height_200', text: '200m yüksekliğe ulaş', target: 200, stat: 'height', reward: 150 },
  { id: 'm_height_500', text: '500m yüksekliğe ulaş', target: 500, stat: 'height', reward: 300 },
  { id: 'm_coins_60', text: 'Tek oyunda 60 altın topla', target: 60, stat: 'runCoins', reward: 120 },
  { id: 'm_coins_140', text: 'Tek oyunda 140 altın topla', target: 140, stat: 'runCoins', reward: 250 },
  { id: 'm_enemy_3', text: '3 düşman ez/yen', target: 3, stat: 'runEnemies', reward: 150 },
  { id: 'm_crate_3', text: '3 hazine sandığı kır', target: 3, stat: 'runCrates', reward: 140 },
  { id: 'm_combo_10', text: '10x kombo yakala', target: 10, stat: 'runCombo', reward: 180 },
  { id: 'm_boss_1', text: '1 Boss yen', target: 1, stat: 'runBosses', reward: 400 }
];

function characterFor(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

function themeFor(id) {
  return BG_THEMES.find((t) => t.id === id) || BG_THEMES[0];
}

function upgradeCost(up, level) {
  return up.baseCost + level * up.costStep;
}

function getCharacterPerks(charId, upgrades = {}) {
  const ch = characterFor(charId);
  const p = ch.perk || {};
  return {
    speedMult: p.speedMult || 1.0,
    jumpMult: p.jumpMult || 1.0,
    startShield: Boolean(p.startShield),
    coinBonus: p.coinBonus || 0,
    jetpackBonusFrames: (upgrades.jetpack || 0) * 36, // +0.6s per level
    magnetRangeMult: 1 + (upgrades.magnet || 0) * 0.2,
    crateBonusCoins: (upgrades.crate || 0) * 3,
    scarfColor: ch.scarf || '#ff4757'
  };
}

function rollMissions() {
  const pool = [...MISSION_POOL];
  const picks = [];
  while (picks.length < 3 && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    picks.push(Object.assign({}, pool.splice(idx, 1)[0], { progress: 0, done: false }));
  }
  return picks;
}

const STYLE_HATS = [
  { id: 'default', name: 'Varsayılan', price: 0 },
  { id: 'none', name: 'Yok', price: 0 },
  { id: 'cap', name: 'Şapka', price: 350 },
  { id: 'wizard', name: 'Büyücü', price: 750 },
  { id: 'crown_gold', name: 'Altın Taç', price: 1500, color: '#ffd700' },
  { id: 'crown_red', name: 'Kızıl Taç', price: 2000, color: '#ff3b5c' },
  { id: 'crown_purple', name: 'Mor Taç', price: 2500, color: '#c084fc' }
];

const STYLE_SHIRTS = [
  { id: 'default', name: 'Oto', price: 0, color: null },
  { id: 'red', name: 'Kırmızı', price: 250, color: '#e53935' },
  { id: 'blue', name: 'Mavi', price: 250, color: '#1e88e5' },
  { id: 'green', name: 'Yeşil', price: 300, color: '#10b981' },
  { id: 'purple', name: 'Mor', price: 400, color: '#8b5cf6' },
  { id: 'gold', name: 'Sarı', price: 400, color: '#f59e0b' },
  { id: 'cyan', name: 'Cyan', price: 500, color: '#06b6d4' },
  { id: 'black', name: 'Siyah', price: 600, color: '#111827' }
];
