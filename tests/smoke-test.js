// tests/smoke-test.js — Saf Arcade Fizik, Biyom, Arka Plan ve Boss Doğrulama Testi
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const files = [
  'js/config.js',
  'js/cosmetics.js',
  'js/storage.js',
  'js/audio.js',
  'js/icons.js',
  'js/particles.js',
  'js/shop.js',
  'js/collectibles.js',
  'js/platforms.js',
  'js/enemies.js',
  'js/player.js',
  'js/world.js',
  'js/game.js'
];

const sandbox = {
  window: {
    localStorage: {
      store: {},
      getItem(k) { return this.store[k] || null; },
      setItem(k, v) { this.store[k] = String(v); }
    },
    addEventListener() {}
  },
  document: {
    getElementById() { return null; },
    querySelectorAll() { return []; },
    createElement() {
      return {
        width: 0,
        height: 0,
        style: {},
        getContext() {
          return {
            save() {}, restore() {}, fillRect() {}, strokeRect() {}, clearRect() {},
            beginPath() {}, arc() {}, ellipse() {}, moveTo() {}, lineTo() {}, closePath() {},
            quadraticCurveTo() {}, roundRect() {},
            fill() {}, stroke() {}, translate() {}, rotate() {}, scale() {},
            createLinearGradient() { return { addColorStop() {} }; },
            createRadialGradient() { return { addColorStop() {} }; },
            fillText() {}, setLineDash() {}
          };
        }
      };
    }
  },
  performance: { now: () => 0 },
  requestAnimationFrame: () => {},
  setTimeout: () => 1,
  clearTimeout: () => {},
  Math, Date, Number, String, Boolean, Array, Object, JSON, console
};
sandbox.window.document = sandbox.document;

vm.createContext(sandbox);
files.forEach((rel) => {
  const code = fs.readFileSync(path.join(root, rel), 'utf8');
  vm.runInContext(code, sandbox, { filename: rel });
});

const testCode = `
  const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

  // 1) Biyom testleri
  assert(getCurrentBiome(0).id === 'forest', '0m orman olmali');
  assert(getCurrentBiome(500).id === 'mountains', '500m daglar olmali');
  assert(getCurrentBiome(1000).id === 'snow', '1000m kar zirvesi olmali');
  assert(getCurrentBiome(1500).id === 'ruins', '1500m harabeler olmali');
  assert(getCurrentBiome(2200).id === 'space', '2200m uzay olmali');

  const dummyCanvas = document.createElement('canvas');
  const shop = new Shop();
  const game = new GameEngine(dummyCanvas, shop);
  game.init();

  // 2) Dash/Slam kaldirildi kontrolu
  assert(typeof game.player.triggerDash === 'undefined', 'Dash kaldirilmali');
  assert(typeof game.player.triggerGroundPound === 'undefined', 'Slam kaldirilmali');

  // 3) Tum biyom arka planlarini cizme kontrolu
  BIOMES.forEach((b) => {
    game.currentBiome = b;
    game.draw();
  });

  // 4) Coyote Time & Cift Ziplama
  game.start();
  game.player.onGround = false;
  game.player.coyoteTimer = 5;
  assert(game.player.jump(false, game) && game.player.vy < 0, 'Coyote Time ziplamasi basarisiz!');
  assert(game.player.jump(false, game) && game.player.jumpsLeft === 0, 'Cift ziplama basarisiz!');

  // 5) Yayli platform ziplamasi
  const springPlat = new Platform(100, 300, 120, PLAT_SPRING);
  game.platforms = [springPlat];
  game.player.x = 120;
  game.player.prevY = 235;
  game.player.y = 262;
  game.player.vy = 10;
  game.handleCollisions();
  assert(game.player.vy <= GAME_CONFIG.springForce + 0.1, 'Yay ziplamasi uygulanmadi!');

  // 6) Boss hurtTimer korumasi
  const boss = new Enemy(200, 200, 'guardian', null, 1);
  game.enemies = [boss];
  game.player.x = 210;
  game.player.prevY = 140;
  game.player.y = 165;
  game.player.vy = 6;
  game.handleCollisions();
  const hpAfterFirst = boss.hp;
  assert(hpAfterFirst === boss.maxHp - 1 && boss.hurtTimer > 0, 'Boss ilk hasari almali!');
  game.player.y = 165;
  game.player.vy = 6;
  game.handleCollisions();
  assert(boss.hp === hpAfterFirst, 'Boss hurtTimer aktifken ikinci kez hasar almamali!');

  // 7) Fever Mode
  game.combo = 9;
  game.feverTimer = 0;
  game.addScoreAndCombo(10, true);
  assert(game.feverTimer === GAME_CONFIG.feverDurationFrames, 'Fever Mode aktif olmali!');

  // 8) 600 kare simulasyon
  game.start();
  for (let i = 0; i < 600; i++) {
    game.keys.left = (i % 120 < 40);
    game.keys.right = (i % 120 >= 60 && i % 120 < 100);
    if (i % 55 === 0) game.player.jump(false, game);
    game.update();
    game.draw();
  }

  console.log('ALL TESTS OK: Dash/Slam kaldirildi, 5 biyom arka plani, Coyote/Cift ziplama, Yay, Boss korumasi, Fever 3x ve 600-kare simulasyon basariyla gecti.');
`;

vm.runInContext(testCode, sandbox);
