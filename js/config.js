// js/config.js — Oyun Sabitleri, Fizik Kuralları ve Biyom Tanımları
const W = 450;
const H = 800;

const GAME_CONFIG = Object.freeze({
  // Oyuncu temel boyut ve fizik sabitleri
  playerWidth: 39,
  playerHeight: 51,
  maxSpeed: 6.2,
  accel: 0.85,
  friction: 0.78,
  gravity: 0.28,
  jumpForce: -9.2,
  springForce: -14.8,

  // Gelişmiş Parkur Mekanikleri
  coyoteFrames: 8,
  jumpBufferFrames: 8,

  // Vuruş Hissi (Game Feel) & Kombo / Fever
  hitStopFrames: 3,
  comboTimerMax: 215, // ~3.6 saniye (60fps)
  feverComboThreshold: 10,
  feverDurationFrames: 420, // 7 saniye

  // Güçlendirici süreleri (60fps)
  jetpackDuration: 180,
  magnetDuration: 360,

  // Puanlama
  platformScore: 10,
  coinScore: 10,
  crateScore: 20,
  enemyScore: 25,
  bossScore: 200,
  maxHealth: 3
});

const BIOMES = [
  {
    id: 'forest',
    name: 'Orman',
    minHeight: 0,
    maxHeight: 500,
    skyTop: '#0d2b45',
    skyBottom: '#203c56',
    horizonGlow: '#547e64',
    platTop: '#5ab552',
    platBody: '#6d4c41',
    platShadow: '#3e2723',
    accent: '#a8e6cf',
    gravityMult: 1.0,
    windStrength: 0,
    glowMode: false,
    description: 'Canlı ağaçlar ve uçuşan ateşböcekleri'
  },
  {
    id: 'mountains',
    name: 'Dağlar',
    minHeight: 500,
    maxHeight: 1000,
    skyTop: '#1a1c3b',
    skyBottom: '#3b3355',
    horizonGlow: '#6e5773',
    platTop: '#9badb7',
    platBody: '#596a74',
    platShadow: '#323c44',
    accent: '#ffd369',
    gravityMult: 1.0,
    windStrength: 0.14,
    glowMode: false,
    description: 'Sert rüzgar akımları ve sarp kayalıklar'
  },
  {
    id: 'snow',
    name: 'Kar Zirvesi',
    minHeight: 1000,
    maxHeight: 1500,
    skyTop: '#0f203c',
    skyBottom: '#284b70',
    horizonGlow: '#78b7d0',
    platTop: '#e8f7ff',
    platBody: '#6c92b8',
    platShadow: '#3c5675',
    accent: '#80ffdb',
    gravityMult: 1.0,
    windStrength: 0.08,
    icicleHazard: true,
    glowMode: false,
    description: 'Kaygan buz zeminler ve düşen buz sarkıtları'
  },
  {
    id: 'ruins',
    name: 'Antik Harabeler',
    minHeight: 1500,
    maxHeight: 2000,
    skyTop: '#140a24',
    skyBottom: '#2e1647',
    horizonGlow: '#7b2cbf',
    platTop: '#c77dff',
    platBody: '#48266d',
    platShadow: '#240f3b',
    accent: '#e0aaff',
    gravityMult: 0.94,
    windStrength: 0,
    glowMode: true,
    description: 'Faz platformları ve antik portallar'
  },
  {
    id: 'space',
    name: 'Gökyüzü & Uzay',
    minHeight: 2000,
    maxHeight: 999999,
    skyTop: '#04050f',
    skyBottom: '#0d132a',
    horizonGlow: '#3a0ca3',
    platTop: '#4cc9f0',
    platBody: '#3f37c9',
    platShadow: '#1d186b',
    accent: '#f72585',
    gravityMult: 0.68,
    windStrength: 0,
    glowMode: true,
    description: 'Düşük yerçekimi ve yörüngeli asteroitler'
  }
];

function getCurrentBiome(h) {
  const heightMeters = Math.max(0, Number(h) || 0);
  for (let i = BIOMES.length - 1; i >= 0; i--) {
    if (heightMeters >= BIOMES[i].minHeight) {
      return BIOMES[i];
    }
  }
  return BIOMES[0];
}
