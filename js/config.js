// js/config.js — Pixel Climb Mobile v2.0 Sabitler, Fizik ve Biyomlar (GHC Studio)
const W = 450;
const H = 800;

const GAME_CONFIG = Object.freeze({
  studioName: 'GHC STUDIO',
  gameTitle: 'PIXEL CLIMB',
  version: '2.0',
  finalBossHeight: 2500,
  finalBossReward: 1000,

  // Oyuncu boyut ve fizik sabitleri (her ekran oranında adil oynanış)
  playerWidth: 39,
  playerHeight: 51,
  maxSpeed: 6.2,
  accel: 0.85,
  friction: 0.78,
  gravity: 0.28,
  jumpForce: -9.3,
  springForce: -14.8,

  // Parkur toleransları
  coyoteFrames: 8,
  jumpBufferFrames: 8,

  // Vuruş hissi & Kombo / Fever
  hitStopFrames: 3,
  comboTimerMax: 215,
  feverComboThreshold: 10,
  feverDurationFrames: 420,

  // Güçlendirici temel süreleri (60fps)
  jetpackDuration: 190,
  magnetDuration: 360,
  powerupWarningFrames: 90, // Son 1.5 saniye

  // Puanlama
  platformScore: 10,
  coinScore: 10,
  crateScore: 25,
  enemyScore: 30,
  bossScore: 250,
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
    glowMode: false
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
    windStrength: 0.12,
    glowMode: false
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
    glowMode: false
  },
  {
    id: 'ruins',
    name: 'Antik Harabe',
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
    glowMode: true
  },
  {
    id: 'space',
    name: 'Kozmik Uzay',
    minHeight: 2000,
    maxHeight: 999999,
    skyTop: '#04050f',
    skyBottom: '#0d132a',
    horizonGlow: '#3a0ca3',
    platTop: '#4cc9f0',
    platBody: '#3f37c9',
    platShadow: '#1d186b',
    accent: '#f72585',
    gravityMult: 0.88,
    windStrength: 0,
    glowMode: true
  }
];
