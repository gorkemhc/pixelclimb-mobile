// tests/smoke-test.js — Pixel Climb Mobile v2.0 Doğrulama Testi (GHC Studio)
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const html = read('index.html');
const css = read('css/style.css');
const manifest = JSON.parse(read('manifest.json'));
const sw = read('sw.js');

// 1. Marka, sürüm ve yasaklı eski mekanik kontrolü
assert(html.includes('GHC STUDIO'), 'GHC STUDIO eksik!');
assert(html.includes('Pixel Climb v2.0'), 'v2.0 başlık eksik!');
assert(!/GH STUDIO/i.test(html), 'Eski GH STUDIO metni kaldı!');
assert(!/İRTİFA/i.test(html), 'Bozuk İRTİFA glifi kaldı!');
assert(manifest.orientation === 'any', 'Manifest tam ekran yönelimi (any) olmalı!');
assert(sw.includes('pixel-climb-mobile-v2.0'), 'sw.js cache sürümü v2.0 olmalı!');

const allJs = fs.readdirSync(path.join(root, 'js'))
  .filter((f) => f.endsWith('.js'))
  .map((f) => ({ name: f, code: read('js/' + f) }));

allJs.forEach(({ name, code }) => {
  assert(!/\bdash\b/i.test(code) || name === 'cosmetics.js', `${name} içinde yasaklı dash referansı!`);
  assert(!/\bgroundPound\b|\bslam\b/i.test(code), `${name} içinde yasaklı slam referansı!`);
  assert(!/COSMETICS|cosmeticFor|getEquippedPerks/.test(code), `${name} içinde eski v1 kozmetik API kaldı!`);
  assert(!/GH STUDIO/i.test(code), `${name} içinde eski GH STUDIO kaldı!`);
});

// 2. Sandbox içinde JS modüllerini yükle ve mantık testleri çalıştır
const storageMap = {};
const sandbox = {
  console,
  Math,
  Date,
  setTimeout: () => 0,
  clearTimeout: () => {},
  requestAnimationFrame: () => 0,
  window: {
    innerWidth: 412,
    innerHeight: 915,
    devicePixelRatio: 2,
    localStorage: {
      getItem: (k) => storageMap[k] || null,
      setItem: (k, v) => { storageMap[k] = String(v); }
    },
    addEventListener: () => {}
  },
  document: {
    getElementById: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {}
  },
  navigator: {}
};
sandbox.localStorage = sandbox.window.localStorage;
vm.createContext(sandbox);

const loadOrder = [
  'js/config.js',
  'js/cosmetics.js',
  'js/storage.js',
  'js/icons.js',
  'js/audio.js',
  'js/particles.js',
  'js/platforms.js',
  'js/collectibles.js',
  'js/enemies.js',
  'js/world.js',
  'js/player.js',
  'js/shop.js',
  'js/game.js'
];
loadOrder.forEach((f) => vm.runInContext(read(f), sandbox, { filename: f }));

// Config & Cosmetics testleri
const check = vm.runInContext(`({
  chars: CHARACTERS.length,
  themes: BG_THEMES.length,
  upgrades: UPGRADES.length,
  ach: ACHIEVEMENTS.length,
  finalBossHeight: GAME_CONFIG.finalBossHeight,
  minThemePrice: Math.min(...BG_THEMES.filter(t => t.price > 0).map(t => t.price)),
  studioName: GAME_CONFIG.studioName
})`, sandbox);

assert.strictEqual(check.chars, 10, '10 karakter evrimi olmalı!');
assert.strictEqual(check.themes, 5, '1 ücretsiz + 4 premium tema olmalı!');
assert(check.minThemePrice >= 10000, 'Premium tema fiyatı min 10.000 olmalı!');
assert.strictEqual(check.upgrades, 3, '3 kalıcı yükseltme olmalı!');
assert.strictEqual(check.ach, 8, '8 rozet olmalı!');
assert.strictEqual(check.finalBossHeight, 2500, 'Final Boss 2500m olmalı!');
assert.strictEqual(check.studioName, 'GHC STUDIO', 'Studio adı GHC STUDIO olmalı!');

// Storage satın alma & ayarlar testi
const st = vm.runInContext(`(() => {
  Storage.resetAll();
  const p = Storage.profile();
  p.coins = 50000;
  Storage.saveProfile(p);
  const cRes = Storage.buyCharacter('char_10');
  const tRes = Storage.buyTheme('cosmic');
  const uRes = Storage.buyUpgrade('jetpack');
  Storage.saveSettings({ fixedButtons: false, leftHanded: true });
  return {
    cOk: cRes.ok,
    tOk: tRes.ok,
    uOk: uRes.ok,
    selChar: Storage.profile().selectedChar,
    selTheme: Storage.profile().selectedTheme,
    jetLvl: Storage.profile().upgrades.jetpack,
    fixed: Storage.settings().fixedButtons,
    left: Storage.settings().leftHanded
  };
})()`, sandbox);

assert(st.cOk && st.tOk && st.uOk, 'Mağaza satın almaları başarısız!');
assert.strictEqual(st.selChar, 'char_10');
assert.strictEqual(st.selTheme, 'cosmic');
assert.strictEqual(st.jetLvl, 1);
assert.strictEqual(st.fixed, false);
assert.strictEqual(st.left, true);

// Boss & Parry Orb testi
const bossTest = vm.runInContext(`(() => {
  const b = new Enemy(100, 100, 'guardian', null, 5, true);
  const orb = new BossProjectile(120, 150, 0, 2.5, true);
  return { isFinal: b.isFinal, hp: b.hp, maxHp: b.maxHp, hasStun: typeof b.stunTimer === 'number', isParry: orb.isParry };
})()`, sandbox);

assert(bossTest.isFinal && bossTest.hp === 9 && bossTest.hasStun && bossTest.isParry, 'Final Boss veya Parry Orb hatalı!');

// CSS tam ekran kontrolü
assert(css.includes('100vw') && css.includes('100dvh'), 'CSS tam ekran 100vw/100dvh eksik!');

console.log('ALL v2.0 SMOKE TESTS PASSED ✓');
console.log(JSON.stringify({ check, st, bossTest }, null, 2));
