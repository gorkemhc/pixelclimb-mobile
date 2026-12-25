// js/game.js — Pixel Climb Mobile v2.0 Ana Oyun Motoru (GHC Studio)
class GameEngine {
  constructor(canvas, shop) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.shop = shop;
    this.world = new WorldRenderer();

    // Tam ekran dinamik ölçekleme metrikleri
    this.viewW = W;
    this.viewH = H;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.dpr = 1;

    this.state = 'MENU'; // MENU | PLAYING | PAUSED | VICTORY | GAMEOVER
    this.tickCount = 0;
    this.hitStopTimer = 0;
    this.endlessMode = false;

    this.keys = { left: false, right: false };
    this.pointerZones = new Map(); // pointerId -> 'left' | 'right'
    this.ripples = []; // Dokunmatik düşük opaklık çember efektleri
    this.guideTimer = 0; // "Alanları Göster" 2sn önizleme

    this.bannerText = '';
    this.bannerSub = '';
    this.bannerTimer = 0;
    this.toastText = '';
    this.toastTimer = 0;

    this.shakeIntensity = 0;
    this.windDir = 0;
    this.windTimer = 0;

    this.lastTime = 0;
    this.accumulator = 0;
    this.fixedDt = 1000 / 60;

    this.player = new Player(W / 2 - GAME_CONFIG.playerWidth / 2, H - 180);
    this.platforms = [];
    this.coins = [];
    this.gems = [];
    this.powerups = [];
    this.crates = [];
    this.portals = [];
    this.enemies = [];
    this.projectiles = [];
    this.icicles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.trails = [];

    this.activeBoss = null;
    this.nextBossHeight = 500;
    this.bossesDefeatedThisRun = 0;
    this.enemiesSmashedThisRun = 0;
    this.cratesBrokenThisRun = 0;
    this.feversThisRun = 0;
    this.finalDefeated = false;
    this.fallSavesLeft = 2;
    this.recordBroken = false;
    this.missionCoinsThisRun = 0;

    this.camY = 0;
    this.startY = H - 100;
    this.maxHeightMeters = 0;
    this.nextHeartHeight = 1000;
    this.score = 0;
    this.coinsCollected = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxCombo = 0;
    this.feverTimer = 0;
    this.currentBiome = BIOMES[0];

    this.handleResize();
    this.bindEvents();
    this.loop = this.loop.bind(this);
  }

  init() {
    this.handleResize();
    this.reset();
    this.applyVisualSettings();
    this.updateMenuBadges();
  }

  handleResize() {
    const vw = window.innerWidth || W;
    const vh = window.innerHeight || H;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = vw;
    this.viewH = vh;

    this.canvas.width = Math.round(vw * this.dpr);
    this.canvas.height = Math.round(vh * this.dpr);
    this.canvas.style.width = `${vw}px`;
    this.canvas.style.height = `${vh}px`;

    // Her ekrana göre en soldan en sağa tam yayılım (duvar çizgileri tam kenarda!)
    this.scale = Math.max(0.55, vh / H);
    W = Math.max(400, Math.round(vw / this.scale));
    this.offsetX = 0;
    this.offsetY = 0;
  }

  haptic(pattern) {
    const s = Storage.settings();
    if (!s.hapticsEnabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (e) {}
  }

  applyVisualSettings() {
    const s = Storage.settings();
    Sfx.setSettings(s);

    const muteBtn = document.getElementById('btn-toggle-mute');
    if (muteBtn) muteBtn.textContent = s.muted ? '🔇' : '🔊';

    const crt = document.getElementById('crt-overlay');
    if (crt) crt.classList.toggle('hidden', !s.crtEnabled);

    const dock = document.getElementById('touch-dock');
    const zoneLayer = document.getElementById('touch-zone-layer');
    if (dock) {
      dock.classList.toggle('hidden', !s.fixedButtons);
      dock.classList.toggle('left-handed', Boolean(s.leftHanded));
    }
    if (zoneLayer) {
      zoneLayer.classList.toggle('hidden', Boolean(s.fixedButtons));
      zoneLayer.classList.toggle('left-handed', Boolean(s.leftHanded));
    }
  }

  addShake(amount = 6) {
    if (!Storage.settings().shakeEnabled) return;
    this.shakeIntensity = Math.min(20, this.shakeIntensity + amount * 1.45);
  }

  triggerHitStop(frames = GAME_CONFIG.hitStopFrames) {
    this.hitStopTimer = Math.max(this.hitStopTimer, frames);
  }

  triggerDamageFlash() {
    const flash = document.getElementById('damage-flash');
    if (!flash) return;
    flash.classList.add('active');
    setTimeout(() => flash.classList.remove('active'), 240);
  }

  showBanner(title, sub = '', duration = 120) {
    this.bannerText = title;
    this.bannerSub = sub;
    this.bannerTimer = duration;
  }

  showToast(text, duration = 140) {
    this.toastText = text;
    this.toastTimer = duration;
    const el = document.getElementById('toast-banner');
    if (el) {
      el.textContent = text;
      el.classList.remove('hidden');
    }
  }

  reset() {
    this.startY = H - 100;
    this.camY = 0;
    this.maxHeightMeters = 0;
    this.nextHeartHeight = 1000;
    this.score = 0;
    this.coinsCollected = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxCombo = 0;
    this.feverTimer = 0;
    this.hitStopTimer = 0;
    this.currentBiome = BIOMES[0];
    this.nextBossHeight = 500;
    this.activeBoss = null;
    this.bossesDefeatedThisRun = 0;
    this.enemiesSmashedThisRun = 0;
    this.cratesBrokenThisRun = 0;
    this.feversThisRun = 0;
    this.finalDefeated = false;
    this.fallSavesLeft = 2;
    this.endlessMode = false;
    this.recordBroken = false;
    this.missionCoinsThisRun = 0;
    this.bannerTimer = 0;
    this.keys.left = false;
    this.keys.right = false;
    this.pointerZones.clear();
    this.ripples = [];

    this.platforms = [];
    this.coins = [];
    this.gems = [];
    this.powerups = [];
    this.crates = [];
    this.portals = [];
    this.enemies = [];
    this.projectiles = [];
    this.icicles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.trails = [];

    this.player.reset(W / 2 - GAME_CONFIG.playerWidth / 2, H - 175);

    // Başlangıç güvenli zemini
    this.platforms.push(new Platform(W / 2 - 90, H - 100, 180, PLAT_NORMAL));
    this.platforms.push(new Platform(40, H - 195, 110, PLAT_NORMAL));
    this.platforms.push(new Platform(W - 150, H - 290, 110, PLAT_NORMAL));

    this.generatePlatforms();
    this.updateHUD();
  }

  start() {
    Sfx.init();
    this.hideAllModals();
    this.reset();
    this.state = 'PLAYING';
    this.applyVisualSettings();
    Sfx.setBiomeAndFever(this.currentBiome.id, false);
    Sfx.startMusic('game');
    this.showBanner('TIRMANIŞ BAŞLADI!', `${GAME_CONFIG.finalBossHeight}m Final Boss`, 110);
  }

  continueEndless() {
    this.hideAllModals();
    this.endlessMode = true;
    this.state = 'PLAYING';
    this.nextBossHeight = Math.ceil((this.maxHeightMeters + 100) / 500) * 500;
    this.showBanner('SONSUZ MOD!', 'Limit yok, rekoru kır!', 130);
    Sfx.resumeMusic();
  }

  pause() {
    if (this.state !== 'PLAYING') return;
    this.state = 'PAUSED';
    this.keys.left = false;
    this.keys.right = false;
    this.pointerZones.clear();
    Sfx.pauseMusic();
    const modal = document.getElementById('modal-pause');
    if (modal) modal.classList.remove('hidden');
  }

  resume() {
    if (this.state !== 'PAUSED') return;
    this.state = 'PLAYING';
    const modal = document.getElementById('modal-pause');
    if (modal) modal.classList.add('hidden');
    Sfx.resumeMusic();
  }

  returnToMenu() {
    this.state = 'MENU';
    this.hideAllModals();
    this.keys.left = false;
    this.keys.right = false;
    this.pointerZones.clear();
    const menu = document.getElementById('screen-menu');
    if (menu) menu.classList.remove('hidden');
    this.updateMenuBadges();
    Sfx.stopMusic();
  }

  hideAllModals() {
    ['screen-menu', 'screen-shop', 'modal-pause', 'modal-settings', 'modal-gameover', 'modal-victory', 'modal-missions'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
  }

  isModalOpen(id) {
    const el = document.getElementById(id);
    return el && !el.classList.contains('hidden');
  }

  updateMenuBadges() {
    const prof = Storage.profile();
    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setTxt('menu-best-score', Number(prof.bestScore || 0).toLocaleString('tr-TR'));
    setTxt('menu-best-height', `${prof.bestHeight || 0}m`);
    setTxt('menu-coins', Number(prof.coins || 0).toLocaleString('tr-TR'));
    setTxt('menu-bosses', prof.bossesDefeated || 0);
  }

  renderMissionsModal() {
    const list = document.getElementById('missions-list');
    if (!list) return;
    const prof = Storage.profile();
    list.innerHTML = (prof.missions || []).map((m) => {
      const pct = Math.min(100, Math.round((Math.min(m.progress || 0, m.target) / m.target) * 100));
      return `
        <div class="mission-row ${m.done ? 'done' : ''}">
          <div class="mission-top">
            <span>${m.done ? '✓ ' : ''}${m.text}</span>
            <span class="mission-reward">+${m.reward}</span>
          </div>
          <div class="mission-bar"><span style="width:${pct}%"></span></div>
        </div>
      `;
    }).join('');
  }

  checkMissions() {
    const prof = Storage.profile();
    const stats = {
      height: this.maxHeightMeters,
      runCoins: this.coinsCollected,
      runEnemies: this.enemiesSmashedThisRun,
      runCrates: this.cratesBrokenThisRun,
      runCombo: this.maxCombo,
      runBosses: this.bossesDefeatedThisRun
    };
    let changed = false;
    (prof.missions || []).forEach((m) => {
      if (m.done) return;
      const val = stats[m.stat] || 0;
      if (val > (m.progress || 0)) {
        m.progress = val;
        changed = true;
      }
      if (m.progress >= m.target) {
        m.done = true;
        this.missionCoinsThisRun += m.reward;
        this.coinsCollected += m.reward;
        Sfx.missionDone();
        this.showToast(`GÖREV TAMAM: +${m.reward} ALTIN!`);
        changed = true;
      }
    });
    if (changed) Storage.saveProfile(prof);
  }

  spawnBossArenaPlatforms() {
    // Boss arenası için 2 güvenli platform (1'i yaylı)
    const py1 = this.camY + H - 210;
    const py2 = this.camY + H - 350;
    this.platforms.push(new Platform(34, py1, 128, PLAT_SPRING));
    this.platforms.push(new Platform(W - 162, py2, 128, PLAT_NORMAL));
  }

  generatePlatforms() {
    let topY = this.platforms.length ? Math.min(...this.platforms.map((p) => p.y)) : H - 100;

    while (topY > this.camY - H * 1.2) {
      const gap = 82 + Math.random() * 44;
      topY -= gap;
      const altAtPlat = Math.max(0, Math.floor((this.startY - topY) / 10));
      const biome = BIOMES.find((b) => altAtPlat >= b.minHeight && altAtPlat < b.maxHeight) || BIOMES[BIOMES.length - 1];

      const pw = Math.max(66, 98 - Math.floor(altAtPlat / 500) * 5);
      const px = 16 + Math.random() * (W - pw - 32);

      let pType = PLAT_NORMAL;
      const roll = Math.random();
      if (biome.id === 'snow' && roll < 0.30) pType = PLAT_ICE;
      else if (roll < 0.20 && altAtPlat > 30) pType = PLAT_MOVING;
      else if (roll < 0.30 && altAtPlat > 60) pType = PLAT_CRUMBLE;
      else if (roll < 0.36 && altAtPlat > 90) pType = PLAT_PHASE;
      else if (roll < 0.43 && altAtPlat > 45) pType = PLAT_CONVEYOR;
      else if (roll < 0.56) pType = PLAT_SPRING;

      this.platforms.push(new Platform(px, topY, pw, pType));


      if (Math.random() < 0.56) {
        this.coins.push(new Coin(px + pw / 2, topY - 26));
        if (Math.random() < 0.26) {
          this.coins.push(new Coin(px + pw / 2 + (Math.random() < 0.5 ? -26 : 26), topY - 40));
        }
      }
      if (Math.random() < 0.10) {
        const gRoll = Math.random();
        const gType = gRoll < 0.55 ? 'ruby' : (gRoll < 0.85 ? 'emerald' : 'diamond');
        this.gems.push(new Gem(px + pw / 2, topY - 48, gType));
      }
      if (pType === PLAT_NORMAL && Math.random() < 0.17) {
        this.crates.push(new Crate(px + pw / 2 - 15, topY - 28));
      }
      if (Math.random() < 0.085) {
        const puRoll = Math.random();
        const puType = puRoll < 0.34 ? 'jetpack' : (puRoll < 0.64 ? 'shield' : (puRoll < 0.88 ? 'magnet' : 'spring'));
        this.powerups.push(new PowerUp(px + pw / 2, topY - 34, puType));
      }
      if ((biome.id === 'ruins' || biome.id === 'space') && Math.random() < 0.065) {
        this.portals.push(new Portal(px + pw / 2, topY - 38));
      }
      if (altAtPlat > 40 && Math.random() < 0.20) {
        const eRoll = Math.random();
        if (eRoll < 0.34 && pType === PLAT_NORMAL && pw >= 82) {
          const et = Math.random() < 0.55 ? 'slime' : 'spiky';
          this.enemies.push(new Enemy(px + 10, topY - 26, et, { minX: px, maxX: px + pw - 32 }));
        } else {
          const et = Math.random() < 0.52 ? 'bird' : 'bat';
          this.enemies.push(new Enemy(40 + Math.random() * (W - 90), topY - 46, et));
        }
      }
    }
  }

  addScoreAndCombo(basePoints, incCombo = false) {
    if (incCombo) {
      this.combo++;
      this.comboTimer = GAME_CONFIG.comboTimerMax;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      if (this.combo === GAME_CONFIG.feverComboThreshold && this.feverTimer <= 0) {
        this.feverTimer = GAME_CONFIG.feverDurationFrames;
        this.feversThisRun++;
        Sfx.feverStart();
        this.showBanner('ALEV MODU!', '3x SKOR!', 100);
        this.haptic([35, 30, 50]);
      }
    }
    const mult = this.feverTimer > 0 ? 3 : 1;
    this.score += Math.floor(basePoints * mult);
  }

  spawnConfetti(count = 45) {
    const cols = ['#ffd700', '#ff3b5c', '#00f5d4', '#38bdf8', '#c084fc', '#4ade80'];
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(
        Math.random() * W,
        this.camY + 40 + Math.random() * 140,
        (Math.random() - 0.5) * 6,
        -2 - Math.random() * 5,
        cols[i % cols.length],
        6,
        55 + Math.floor(Math.random() * 35),
        'star'
      ));
    }
  }

  takeDamage(sourceText = 'HASAR!') {
    if (this.player.invulnTimer > 0 || this.player.jetpackTimer > 0) return;

    if (this.player.auraShieldActive) {
      this.player.auraShieldActive = false;
      this.player.auraRestoreAtHeight = this.maxHeightMeters + 700;
      this.player.invulnTimer = 85;
      Sfx.shieldBreak();
      this.addShake(7);
      this.haptic(55);
      this.floatingTexts.push(new FloatingText(this.player.x + this.player.w / 2, this.player.y, 'ÇEMBER KORUDU! (700m)', this.player.auraRingColor || '#38bdf8'));
      return;
    }

    if (this.player.shield) {
      this.player.shield = false;
      this.player.invulnTimer = 80;
      Sfx.shieldBreak();
      this.addShake(6);
      this.haptic(60);
      this.floatingTexts.push(new FloatingText(this.player.x + this.player.w / 2, this.player.y, 'KALKAN KIRILDI!', '#38bdf8'));
      return;
    }

    this.player.health--;
    this.player.invulnTimer = 95;
    this.combo = 0;
    this.comboTimer = 0;
    Sfx.hit();
    this.addShake(10);
    this.triggerHitStop(4);
    this.triggerDamageFlash();
    this.haptic([80, 40, 80]);
    this.floatingTexts.push(new FloatingText(this.player.x + this.player.w / 2, this.player.y, sourceText, '#ff5252'));

    if (this.player.health <= 0) this.gameOver();
  }

  defeatBoss(boss) {
    boss.dead = true;
    this.activeBoss = null;
    this.bossesDefeatedThisRun++;
    this.enemiesSmashedThisRun++;
    this.projectiles = [];
    this.addShake(12);
    this.spawnConfetti(50);

    if (boss.isFinal && !this.endlessMode) {
      this.finalDefeated = true;
      this.coinsCollected += GAME_CONFIG.finalBossReward;
      this.addScoreAndCombo(1000, true);
      Sfx.victory();
      this.haptic([60, 40, 80, 40, 120]);
      this.checkMissions();
      Storage.completeRun({
        coins: this.coinsCollected,
        score: this.score,
        height: this.maxHeightMeters,
        maxCombo: this.maxCombo,
        bossesDefeated: this.bossesDefeatedThisRun,
        enemies: this.enemiesSmashedThisRun,
        crates: this.cratesBrokenThisRun,
        fevers: this.feversThisRun,
        finalBeaten: true
      });
      this.state = 'VICTORY';
      Sfx.stopMusic();
      const modal = document.getElementById('modal-victory');
      if (modal) modal.classList.remove('hidden');
      const vScore = document.getElementById('victory-score');
      if (vScore) vScore.textContent = Number(this.score).toLocaleString('tr-TR');
      return;
    }

    Sfx.bossVictory();
    this.coinsCollected += 45;
    this.addScoreAndCombo(GAME_CONFIG.bossScore, true);
    this.showBanner('BOSS YENİLDİ!', '+45 ALTIN', 130);
    this.nextBossHeight += 500;
    this.checkMissions();
  }

  damageBoss(boss, amount = 1, label = '-1 HP') {
    boss.hp -= amount;
    boss.hurtTimer = 20;
    boss.stunTimer = 0;
    this.addScoreAndCombo(80, true);
    this.addShake(7);
    this.triggerHitStop(3);
    this.haptic(45);
    this.floatingTexts.push(new FloatingText(boss.x + boss.w / 2, boss.y, label, '#facc15'));
    if (boss.hp <= 0) this.defeatBoss(boss);
  }

  update() {
    this.tickCount++;
    if (this.guideTimer > 0) this.guideTimer--;
    if (this.toastTimer > 0) {
      this.toastTimer--;
      if (this.toastTimer === 0) {
        const el = document.getElementById('toast-banner');
        if (el) el.classList.add('hidden');
      }
    }

    // Ripple animasyonu
    this.ripples.forEach((r) => {
      r.r += 3.2;
      r.alpha -= 0.045;
    });
    this.ripples = this.ripples.filter((r) => r.alpha > 0.01);

    if (this.state === 'MENU') {
      return;
    }

    if (this.shakeIntensity > 0) {
      this.shakeIntensity *= 0.85;
      if (this.shakeIntensity < 0.25) this.shakeIntensity = 0;
    }

    if (this.state !== 'PLAYING') return;

    if (this.hitStopTimer > 0) {
      this.hitStopTimer--;
      return;
    }

    if (this.bannerTimer > 0) this.bannerTimer--;
    if (this.comboTimer > 0) {
      this.comboTimer--;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.feverTimer > 0) this.feverTimer--;

    const prevBiomeId = this.currentBiome.id;
    const alt = Math.max(0, Math.floor((this.startY - this.player.y) / 10));
    if (alt > this.maxHeightMeters) {
      const prevBest = Storage.profile().bestHeight || 0;
      this.maxHeightMeters = alt;
      if (alt >= this.nextHeartHeight) {
        this.nextHeartHeight += 1000;
        if (this.player.health < GAME_CONFIG.maxHealth) {
          this.player.health = Math.min(GAME_CONFIG.maxHealth, this.player.health + 1);
          Sfx.powerup();
          this.floatingTexts.push(new FloatingText(this.player.x + this.player.w / 2, this.player.y, '+1 KALP!', '#ff3b5c'));
          this.showBanner('+1 KALP!', `${alt}m`, 110);
          this.haptic([30, 20, 40]);
        } else {
          this.coinsCollected += 100;
          Sfx.powerup();
          this.floatingTexts.push(new FloatingText(this.player.x + this.player.w / 2, this.player.y, 'CAN TAM! +100', '#facc15'));
        }
      }
      if (this.player.hasAuraRingPerk && !this.player.auraShieldActive && this.player.auraRestoreAtHeight !== null && alt >= this.player.auraRestoreAtHeight) {
        this.player.auraShieldActive = true;
        this.player.auraRestoreAtHeight = null;
        Sfx.powerup();
        this.floatingTexts.push(new FloatingText(this.player.x + this.player.w / 2, this.player.y, 'ÇEMBER YENİLENDİ!', this.player.auraRingColor || '#38bdf8'));
      }
      if (prevBest >= 20 && !this.recordBroken && alt > prevBest) {
        this.recordBroken = true;
        this.spawnConfetti(55);
        Sfx.recordBreak();
        this.showBanner('YENİ REKOR!', `${alt}m`, 140);
        this.haptic([40, 30, 70]);
      }
    }

    this.currentBiome = BIOMES.find((b) => this.maxHeightMeters >= b.minHeight && this.maxHeightMeters < b.maxHeight) || BIOMES[BIOMES.length - 1];
    if (this.currentBiome.id !== prevBiomeId) {
      Sfx.setBiomeAndFever(this.currentBiome.id, this.feverTimer > 0);
      this.showBanner(this.currentBiome.name.toUpperCase(), `${this.maxHeightMeters}m`, 110);
    } else {
      Sfx.setBiomeAndFever(this.currentBiome.id, this.feverTimer > 0);
    }

    // Rüzgar (Dağlar & Kar)
    if (this.currentBiome.windStrength > 0) {
      this.windTimer--;
      if (this.windTimer <= 0) {
        this.windTimer = 150 + Math.floor(Math.random() * 120);
        this.windDir = Math.random() < 0.5 ? -1 : 1;
      }
    } else {
      this.windDir = 0;
    }

    // Boss spawn (her 500m, 2500m = 3 fazlı Final Boss)
    if (!this.activeBoss && this.maxHeightMeters >= this.nextBossHeight) {
      const isFinal = this.maxHeightMeters >= GAME_CONFIG.finalBossHeight && !this.endlessMode;
      const tier = Math.floor(this.maxHeightMeters / 500);
      const boss = new Enemy(W / 2 - 40, this.camY + 80, 'guardian', null, tier, isFinal);
      this.activeBoss = boss;
      this.enemies.push(boss);
      this.spawnBossArenaPlatforms();
      this.showBanner(
        isFinal ? 'FİNAL BOSS: KOZMİK MUHAFIZ' : `${this.currentBiome.name.toUpperCase()} MUHAFIZI!`,
        'Sersemleyince kafasına veya altın küreye zıpla!',
        160
      );
      this.haptic([50, 40, 80]);
    }

    // Buz sarkıtları (Kar biyomunda "!" uyarılı)
    if (this.currentBiome.icicleHazard && this.tickCount % 165 === 0) {
      this.icicles.push(new IcicleHazard(35 + Math.random() * (W - 70), this.camY - 25));
    }

    const wasOnGround = this.player.onGround;
    this.player.onGround = false;
    this.player.onIce = false;
    this.player.update(this.keys, this);

    // Platform çarpışmaları
    this.platforms.forEach((p) => {
      p.update();
      if (p.broken) return;
      if (p.type === PLAT_PHASE && !p.phaseSolid) return;

      const feetPrev = this.player.prevY + this.player.h;
      const feetNow = this.player.y + this.player.h;
      const overlapX = this.player.x + this.player.w - 6 > p.x && this.player.x + 6 < p.x + p.w;

      if (this.player.vy >= 0 && overlapX && feetPrev <= p.y + 16 && feetNow >= p.y) {
        this.player.y = p.y - this.player.h;
        this.player.onGround = true;
        this.player.jumpsLeft = 2;
        this.player.capeUsedThisAir = false;
        this.player.capeGrapple = null;
        this.player.onIce = p.type === PLAT_ICE;
        p.triggerLandBump();

        if (p.type === PLAT_CONVEYOR) {
          this.player.vx += p.conveyorSpeed * 0.45;
        }

        if (p.type === PLAT_SPRING) {
          this.player.jump(true, this);
          this.addScoreAndCombo(15, true);
          this.addShake(4);
          this.haptic(30);
        } else if (this.player.jumpBufferTimer > 0) {
          this.player.jump(false, this);
        } else {
          this.player.vy = 0;
        }
        if (!p.scored) {
          p.scored = true;
          this.addScoreAndCombo(GAME_CONFIG.platformScore, false);
        }
      }
    });

    if (wasOnGround && !this.player.onGround && this.player.vy >= 0) {
      this.player.coyoteTimer = GAME_CONFIG.coyoteFrames;
    }

    // Kamera takibi
    const targetCamY = this.player.y - H * 0.44;
    if (targetCamY < this.camY) {
      this.camY += (targetCamY - this.camY) * 0.14;
    }

    this.generatePlatforms();

    // Altın, Mücevher, PowerUp, Sandık, Portal
    this.coins.forEach((c) => {
      c.update(this.player);
      if (!c.collected && Math.hypot(c.x - (this.player.x + this.player.w / 2), c.y - (this.player.y + this.player.h / 2)) < 28) {
        c.collected = true;
        const bonus = this.player.perks ? this.player.perks.coinBonus : 0;
        this.coinsCollected += 1 + bonus;
        this.addScoreAndCombo(GAME_CONFIG.coinScore, true);
        Sfx.coin(this.combo);
      }
    });

    this.gems.forEach((g) => {
      g.update(this.player);
      if (!g.collected && Math.hypot(g.x - (this.player.x + this.player.w / 2), g.y - (this.player.y + this.player.h / 2)) < 28) {
        g.collected = true;
        this.coinsCollected += g.value;
        this.addScoreAndCombo(g.score, true);
        Sfx.gem();
        this.floatingTexts.push(new FloatingText(g.x, g.y, `+${g.value} ALTIN`, g.color));
      }
    });

    this.powerups.forEach((pu) => {
      pu.update();
      if (!pu.collected && Math.hypot(pu.x - (this.player.x + this.player.w / 2), pu.y - (this.player.y + this.player.h / 2)) < 32) {
        pu.collected = true;
        Sfx.powerup();
        this.haptic(35);
        if (pu.type === 'jetpack') {
          this.player.jetpackTimer = GAME_CONFIG.jetpackDuration + (this.player.perks.jetpackBonusFrames || 0);
          this.floatingTexts.push(new FloatingText(pu.x, pu.y, 'JETPACK!', '#ff7043'));
        } else if (pu.type === 'shield') {
          this.player.shield = true;
          this.floatingTexts.push(new FloatingText(pu.x, pu.y, 'KALKAN!', '#38bdf8'));
        } else if (pu.type === 'magnet') {
          this.player.magnetTimer = GAME_CONFIG.magnetDuration;
          Sfx.magnet();
          this.floatingTexts.push(new FloatingText(pu.x, pu.y, 'MIKNATIS!', '#ff5252'));
        } else if (pu.type === 'spring') {
          this.player.jump(true, this);
          this.floatingTexts.push(new FloatingText(pu.x, pu.y, 'SÜPER YAY!', '#facc15'));
        }
      }
    });

    this.crates.forEach((cr) => {
      if (cr.broken) return;
      const hit = this.player.x + this.player.w > cr.x && this.player.x < cr.x + cr.w &&
        this.player.y + this.player.h > cr.y && this.player.y < cr.y + cr.h;
      if (hit) {
        cr.broken = true;
        this.cratesBrokenThisRun++;
        const gain = 5 + (this.player.perks.crateBonusCoins || 0);
        this.coinsCollected += gain;
        this.addScoreAndCombo(GAME_CONFIG.crateScore, true);
        Sfx.crateBreak();
        this.addShake(4);
        if (this.player.vy > 0) this.player.vy = GAME_CONFIG.jumpForce * 0.9;
        this.floatingTexts.push(new FloatingText(cr.x + cr.w / 2, cr.y, `+${gain} SANDIK!`, '#facc15'));
      }
    });

    this.portals.forEach((pt) => {
      pt.update();
      if (!pt.used && Math.hypot(pt.x - (this.player.x + this.player.w / 2), pt.y - (this.player.y + this.player.h / 2)) < 32) {
        pt.used = true;
        this.player.y -= 320;
        this.player.vy = -10.5;
        this.player.invulnTimer = 60;
        Sfx.portal();
        this.floatingTexts.push(new FloatingText(pt.x, pt.y, 'IŞINLANMA!', '#c084fc'));
      }
    });

    // Düşman ve Boss etkileşimleri
    this.enemies.forEach((e) => {
      e.update(this.player, this);
      if (e.dead) return;
      const overlap = this.player.x + this.player.w - 4 > e.x && this.player.x + 4 < e.x + e.w &&
        this.player.y + this.player.h - 4 > e.y && this.player.y + 4 < e.y + e.h;
      if (!overlap) return;

      // Jetpack açıkken her düşmanı ezer (hasar almaz!)
      if (this.player.jetpackTimer > 0) {
        if (e.type === 'guardian') {
          this.damageBoss(e, e.stunTimer > 0 ? 2 : 1, e.stunTimer > 0 ? 'SÜPER VURUŞ -2!' : 'JETPACK -1!');
          this.player.invulnTimer = 45;
          this.player.vy = -8;
        } else {
          e.dead = true;
          this.enemiesSmashedThisRun++;
          this.addScoreAndCombo(GAME_CONFIG.enemyScore + 20, true);
          Sfx.stomp(this.combo);
          this.addShake(5);
          this.haptic(30);
          this.floatingTexts.push(new FloatingText(e.x + e.w / 2, e.y, 'EZİLDİ! +50', '#ff9100'));
        }
        return;
      }

      if (e.type === 'guardian') {
        const stomp = this.player.vy > 0 && this.player.prevY + this.player.h <= e.y + 24;
        if (stomp && e.stunTimer > 0) {
          this.player.vy = GAME_CONFIG.jumpForce * 1.15;
          this.player.jumpsLeft = 1;
          this.damageBoss(e, 1, 'KAFA VURUŞU -1!');
        } else if (stomp) {
          this.player.vy = GAME_CONFIG.jumpForce * 1.05;
          this.player.jumpsLeft = 1;
          this.floatingTexts.push(new FloatingText(e.x + e.w / 2, e.y, 'SERSEMLEMESİNİ BEKLE!', '#cbd5e1'));
        } else {
          this.takeDamage('BOSS!');
        }
        return;
      }

      // Dikenli kırmızı yaratık: üstten basınca da can gider!
      if (e.type === 'spiky') {
        this.takeDamage('DİKEN!');
        this.player.vy = GAME_CONFIG.jumpForce * 0.75;
        return;
      }

      // Normal düşmana üstten basma (havada 1 zıplama hakkı yenilenir)
      if (this.player.vy > 0 && this.player.prevY + this.player.h <= e.y + 20) {
        e.dead = true;
        this.enemiesSmashedThisRun++;
        this.player.vy = GAME_CONFIG.jumpForce * 0.96;
        this.player.onGround = false;
        this.player.jumpsLeft = 1;
        this.player.capeUsedThisAir = false;
        this.addScoreAndCombo(GAME_CONFIG.enemyScore, true);
        Sfx.stomp(this.combo);
        this.haptic(25);
        this.floatingTexts.push(new FloatingText(e.x + e.w / 2, e.y, `+${GAME_CONFIG.enemyScore}`, '#69f0ae'));
      } else {
        this.takeDamage('ÇARPIŞMA!');
      }
    });

    // Boss mermileri & geri fırlatılabilir Parry Orb!
    this.projectiles.forEach((pr) => {
      pr.update(this.activeBoss);
      if (!pr.active) return;

      if (pr.deflected && this.activeBoss && !this.activeBoss.dead) {
        const dx = pr.x - (this.activeBoss.x + this.activeBoss.w / 2);
        const dy = pr.y - (this.activeBoss.y + this.activeBoss.h / 2);
        if (Math.hypot(dx, dy) < 42) {
          pr.active = false;
          this.damageBoss(this.activeBoss, 1, 'GERİ FIRLATMA -1!');
        }
        return;
      }

      const d = Math.hypot(pr.x - (this.player.x + this.player.w / 2), pr.y - (this.player.y + this.player.h / 2));
      if (d < pr.r + 22) {
        if (pr.isParry) {
          pr.deflected = true;
          this.player.vy = GAME_CONFIG.jumpForce * 0.9;
          Sfx.parry();
          this.haptic(35);
          this.floatingTexts.push(new FloatingText(pr.x, pr.y, 'PARRY!', '#00f5d4'));
        } else {
          pr.active = false;
          this.takeDamage('ATEŞ!');
        }
      }
    });

    // Buz sarkıtları
    this.icicles.forEach((ic) => {
      ic.update();
      if (ic.warnTimer <= 0 && Math.hypot(ic.x - (this.player.x + this.player.w / 2), ic.y + 12 - (this.player.y + this.player.h / 2)) < 22) {
        ic.active = false;
        this.takeDamage('SARKIT!');
      }
    });

    // Efekt güncellemeleri
    this.particles.forEach((pt) => pt.update());
    this.floatingTexts.forEach((ft) => ft.update());
    this.trails.forEach((tr) => tr.update());

    // Ekran dışı temizlik
    const cullY = this.camY + H + 140;
    this.platforms = this.platforms.filter((p) => p.y < cullY && !p.broken);
    this.coins = this.coins.filter((c) => c.y < cullY && !c.collected);
    this.gems = this.gems.filter((g) => g.y < cullY && !g.collected);
    this.powerups = this.powerups.filter((pu) => pu.y < cullY && !pu.collected);
    this.crates = this.crates.filter((cr) => cr.y < cullY && !cr.broken);
    this.portals = this.portals.filter((pt) => pt.y < cullY && !pt.used);
    this.enemies = this.enemies.filter((e) => (e.type === 'guardian' ? !e.dead : e.y < cullY && !e.dead));
    this.projectiles = this.projectiles.filter((pr) => pr.active && pr.y < cullY && pr.y > this.camY - 220);
    this.icicles = this.icicles.filter((ic) => ic.active && ic.y < cullY);
    this.particles = this.particles.filter((pt) => pt.life > 0);
    this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0);
    this.trails = this.trails.filter((tr) => tr.life > 0);

    this.checkMissions();
    this.updateHUD();

    // Düşme kontrolü (2 kez altımıza kurtarma bloğu koyar!)
    if (this.player.y - this.camY > H - 24 && this.fallSavesLeft > 0) {
      this.fallSavesLeft--;
      const rescueW = 160;
      const rescueX = Math.max(12, Math.min(W - rescueW - 12, this.player.x + this.player.w / 2 - rescueW / 2));
      const rescueY = this.camY + H - 46;
      this.platforms.push(new Platform(rescueX, rescueY, rescueW, PLAT_NORMAL));
      this.player.y = rescueY - this.player.h;
      this.player.vy = GAME_CONFIG.springForce * 0.92;
      this.player.jumpsLeft = 2;
      this.player.invulnTimer = 55;
      Sfx.spring();
      this.addShake(8);
      this.haptic([40, 30, 50]);
      this.floatingTexts.push(new FloatingText(this.player.x + this.player.w / 2, rescueY - 12, `KURTARMA! (${this.fallSavesLeft} Kaldı)`, '#4ade80'));
    } else if (this.player.y - this.camY > H + 75) {
      this.gameOver();
    }
  }

  gameOver() {
    this.state = 'GAMEOVER';
    this.keys.left = false;
    this.keys.right = false;
    this.pointerZones.clear();
    Sfx.stopMusic();
    Sfx.hit();

    const { profile, unlocked } = Storage.completeRun({
      coins: this.coinsCollected,
      score: this.score,
      height: this.maxHeightMeters,
      maxCombo: this.maxCombo,
      bossesDefeated: this.bossesDefeatedThisRun,
      enemies: this.enemiesSmashedThisRun,
      crates: this.cratesBrokenThisRun,
      fevers: this.feversThisRun,
      finalBeaten: this.finalDefeated
    });

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setTxt('go-score', Number(this.score).toLocaleString('tr-TR'));
    setTxt('go-height', `${this.maxHeightMeters}m`);
    setTxt('go-coins', `+${Number(this.coinsCollected).toLocaleString('tr-TR')}`);
    setTxt('go-best', Number(profile.bestScore || 0).toLocaleString('tr-TR'));
    const achEl = document.getElementById('go-ach');
    if (achEl) {
      achEl.textContent = unlocked.length ? `Yeni Rozet: ${unlocked.map((a) => a.name).join(', ')}` : '';
    }

    const modal = document.getElementById('modal-gameover');
    if (modal) modal.classList.remove('hidden');
    this.updateMenuBadges();
  }

  updateHUD() {
    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setTxt('hud-score', this.score);
    setTxt('hud-height', `${this.maxHeightMeters}m`);
    setTxt('hud-coins', this.coinsCollected);

    const bestH = Storage.profile().bestHeight || 0;
    const recEl = document.getElementById('hud-record-hint');
    if (recEl) {
      const diff = bestH - this.maxHeightMeters;
      if (bestH >= 20 && diff > 0 && diff <= 50) {
        recEl.textContent = `REKOR'a ${diff}m`;
        recEl.classList.remove('hidden');
      } else {
        recEl.classList.add('hidden');
      }
    }

    const bFill = document.getElementById('biome-bar-fill');
    const bLabel = document.getElementById('biome-bar-label');
    const progress = Math.min(100, Math.round(((this.maxHeightMeters % 500) / 500) * 100));
    if (bFill) bFill.style.width = `${this.activeBoss ? 100 : progress}%`;
    if (bLabel) {
      bLabel.textContent = this.activeBoss
        ? (this.activeBoss.isFinal ? 'FINAL BOSS' : `BOSS HP ${this.activeBoss.hp}/${this.activeBoss.maxHp}`)
        : `${this.currentBiome.name.toUpperCase()} ${this.maxHeightMeters}/${this.nextBossHeight}m`;
    }

    const heartsEl = document.getElementById('hud-hearts');
    if (heartsEl) {
      let html = '';
      for (let i = 0; i < GAME_CONFIG.maxHealth; i++) {
        html += `<span class="heart ${i < this.player.health ? 'full' : 'empty'}">♥</span>`;
      }
      heartsEl.innerHTML = html;
    }

    const comboEl = document.getElementById('hud-combo');
    if (comboEl) {
      if (this.combo >= 3) {
        comboEl.textContent = this.feverTimer > 0 ? `ALEV ${this.combo}x` : `${this.combo}x`;
        comboEl.classList.remove('hidden');
      } else {
        comboEl.classList.add('hidden');
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const theme = themeFor(Storage.profile().selectedTheme);
    this.world.drawFullScreen(
      ctx,
      this.viewW,
      this.viewH,
      this.currentBiome,
      this.maxHeightMeters,
      this.camY,
      this.tickCount,
      this.windDir,
      theme
    );

    ctx.save();
    let sx = this.offsetX;
    let sy = this.offsetY;
    if (this.shakeIntensity > 0) {
      sx += (Math.random() - 0.5) * this.shakeIntensity * 2;
      sy += (Math.random() - 0.5) * this.shakeIntensity * 2;
    }
    ctx.translate(sx, sy);
    ctx.scale(this.scale, this.scale);

    const platBiome = (theme && theme.id !== 'classic' && theme.platTop)
      ? Object.assign({}, this.currentBiome, { platTop: theme.platTop, platBody: theme.platBody, platShadow: theme.platShadow })
      : this.currentBiome;
    this.world.drawRecordLine(ctx, this.camY, Storage.profile().bestHeight || 0, this.startY);
    this.platforms.forEach((p) => p.draw(ctx, this.camY, platBiome));
    this.crates.forEach((cr) => cr.draw(ctx, this.camY));
    this.portals.forEach((pt) => pt.draw(ctx, this.camY));
    this.coins.forEach((c) => c.draw(ctx, this.camY));
    this.gems.forEach((g) => g.draw(ctx, this.camY));
    this.powerups.forEach((pu) => pu.draw(ctx, this.camY));
    this.trails.forEach((tr) => tr.draw(ctx, this.camY));
    this.enemies.forEach((e) => e.draw(ctx, this.camY));
    this.projectiles.forEach((pr) => pr.draw(ctx, this.camY));
    this.icicles.forEach((ic) => ic.draw(ctx, this.camY));
    this.player.draw(ctx, this.camY, this);
    this.particles.forEach((pt) => pt.draw(ctx, this.camY));
    this.floatingTexts.forEach((ft) => ft.draw(ctx, this.camY));

    // Merkez Banner
    if (this.bannerTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.bannerTimer / 25);
      ctx.fillStyle = 'rgba(7, 15, 28, 0.85)';
      ctx.fillRect(20, 145, W - 40, this.bannerSub ? 56 : 36);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 145, W - 40, this.bannerSub ? 56 : 36);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 12px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.bannerText, W / 2, 169);
      if (this.bannerSub) {
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 8px "Press Start 2P", monospace';
        ctx.fillText(this.bannerSub, W / 2, 190);
      }
      ctx.restore();
    }

    ctx.restore();

    // Tam ekran kenar duvarları (her cihazda en sol x=0 ve en sağ x=viewW)
    const wallAcc = (theme && theme.accent) || this.currentBiome.accent || '#38bdf8';
    ctx.save();
    ctx.fillStyle = wallAcc;
    ctx.globalAlpha = 0.72;
    ctx.fillRect(0, 0, 3, this.viewH);
    ctx.fillRect(this.viewW - 3, 0, 3, this.viewH);
    ctx.restore();

    // Dokunmatik çember (ripple) efektleri (ekran koordinatında düşük opaklık)
    this.ripples.forEach((r) => {
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // "Alanları Göster" 2 saniyelik rehber önizlemesi
    if (this.guideTimer > 0) {
      const s = Storage.settings();
      const leftHanded = Boolean(s.leftHanded);
      const a = Math.min(0.32, (this.guideTimer / 120) * 0.45);
      ctx.save();
      ctx.font = 'bold 12px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      const drawZone = (x, w, col, label) => {
        ctx.fillStyle = col;
        ctx.globalAlpha = a;
        ctx.fillRect(x, 0, w, this.viewH);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, x + w / 2, this.viewH * 0.68);
      };
      if (!leftHanded) {
        drawZone(0, this.viewW * 0.25, '#38bdf8', '◀ SOL');
        drawZone(this.viewW * 0.25, this.viewW * 0.25, '#a855f7', '▶ SAĞ');
        drawZone(this.viewW * 0.5, this.viewW * 0.5, '#facc15', '▲ ZIPLA');
      } else {
        drawZone(0, this.viewW * 0.5, '#facc15', '▲ ZIPLA');
        drawZone(this.viewW * 0.5, this.viewW * 0.25, '#38bdf8', '◀ SOL');
        drawZone(this.viewW * 0.75, this.viewW * 0.25, '#a855f7', '▶ SAĞ');
      }
      ctx.restore();
    }
  }

  loop(ts) {
    if (!this.lastTime) this.lastTime = ts;
    const dt = Math.min(60, ts - this.lastTime);
    this.lastTime = ts;
    this.accumulator += dt;
    while (this.accumulator >= this.fixedDt) {
      this.update();
      this.accumulator -= this.fixedDt;
    }
    this.draw();
    requestAnimationFrame(this.loop);
  }

  spawnRipple(x, y, color = 'rgba(255,255,255,0.42)') {
    this.ripples.push({ x, y, r: 10, alpha: 0.42, color });
  }

  syncPointerKeys() {
    let l = false;
    let r = false;
    this.pointerZones.forEach((v) => {
      if (v === 'left') l = true;
      if (v === 'right') r = true;
    });
    this.keys.left = l;
    this.keys.right = r;
  }

  bindEvents() {
    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.handleResize(), 120));

    // Klavye (masaüstü test / harici klavye)
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
      if (this.state === 'PLAYING') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
        if (!e.repeat && (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space')) this.player.requestJump(this);
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.state === 'PLAYING') this.pause();
        else if (this.state === 'PAUSED') this.resume();
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
    });

    // Görünmez Tam Ekran Dokunmatik Alanları (Sol, Sağ, Zıpla) + Ripple Çember
    const zoneLayer = document.getElementById('touch-zone-layer');
    if (zoneLayer) {
      const resolveZone = (clientX) => {
        const leftHanded = Boolean(Storage.settings().leftHanded);
        const rx = clientX / Math.max(1, this.viewW);
        if (!leftHanded) {
          if (rx < 0.25) return 'left';
          if (rx < 0.50) return 'right';
          return 'jump';
        }
        if (rx < 0.50) return 'jump';
        if (rx < 0.75) return 'left';
        return 'right';
      };

      zoneLayer.addEventListener('pointerdown', (e) => {
        if (this.state !== 'PLAYING') return;
        e.preventDefault();
        const zone = resolveZone(e.clientX);
        this.spawnRipple(e.clientX, e.clientY, zone === 'jump' ? '#facc15' : '#38bdf8');
        if (zone === 'jump') {
          this.player.requestJump(this);
          this.haptic(12);
        } else {
          this.pointerZones.set(e.pointerId, zone);
          this.syncPointerKeys();
        }
      });

      zoneLayer.addEventListener('pointermove', (e) => {
        if (!this.pointerZones.has(e.pointerId)) return;
        const zone = resolveZone(e.clientX);
        if (zone === 'left' || zone === 'right') {
          this.pointerZones.set(e.pointerId, zone);
          this.syncPointerKeys();
        }
      });

      const endPtr = (e) => {
        if (this.pointerZones.has(e.pointerId)) {
          this.pointerZones.delete(e.pointerId);
          this.syncPointerKeys();
        }
      };
      zoneLayer.addEventListener('pointerup', endPtr);
      zoneLayer.addEventListener('pointercancel', endPtr);
    }

    // Sabit Alt Tuşlar (Ayarlardan Aç/Kapa)
    const bindBtn = (id, zone) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.classList.add('pressed');
        this.spawnRipple(e.clientX, e.clientY, zone === 'jump' ? '#facc15' : '#38bdf8');
        if (zone === 'jump') {
          this.player.requestJump(this);
          this.haptic(12);
        } else {
          this.pointerZones.set(e.pointerId, zone);
          this.syncPointerKeys();
        }
      });
      const release = (e) => {
        el.classList.remove('pressed');
        if (this.pointerZones.has(e.pointerId)) {
          this.pointerZones.delete(e.pointerId);
          this.syncPointerKeys();
        }
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', release);
    };
    bindBtn('btn-touch-left', 'left');
    bindBtn('btn-touch-right', 'right');
    bindBtn('btn-touch-jump', 'jump');

    // UI Butonları
    const on = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    on('btn-play', () => { Sfx.button(); this.start(); });
    on('btn-shop', () => { Sfx.button(); this.hideAllModals(); this.shop.open(); });
    on('btn-shop-close', () => { Sfx.button(); this.shop.close(); this.returnToMenu(); });
    on('btn-missions', () => { Sfx.button(); this.hideAllModals(); this.renderMissionsModal(); document.getElementById('modal-missions')?.classList.remove('hidden'); });
    on('btn-missions-close', () => { Sfx.button(); this.returnToMenu(); });
    on('btn-settings', () => { Sfx.button(); this.openSettings(); });
    on('btn-pause-settings', () => { Sfx.button(); this.openSettings(); });
    on('btn-settings-close', () => {
      Sfx.button();
      document.getElementById('modal-settings')?.classList.add('hidden');
      if (this.state === 'MENU') document.getElementById('screen-menu')?.classList.remove('hidden');
      else if (this.state === 'PAUSED') document.getElementById('modal-pause')?.classList.remove('hidden');
    });
    on('btn-toggle-mute', () => { Sfx.toggleMute(); this.applyVisualSettings(); });
    on('btn-pause', () => { if (this.state === 'PLAYING') this.pause(); else if (this.state === 'PAUSED') this.resume(); });
    on('btn-resume', () => { Sfx.button(); this.resume(); });
    on('btn-restart', () => { Sfx.button(); this.start(); });
    on('btn-go-restart', () => { Sfx.button(); this.start(); });
    on('btn-go-menu', () => { Sfx.button(); this.returnToMenu(); });
    on('btn-pause-menu', () => { Sfx.button(); this.returnToMenu(); });
    on('btn-victory-endless', () => { Sfx.button(); this.continueEndless(); });
    on('btn-victory-restart', () => { Sfx.button(); this.start(); });

    // Ayar anahtarları
    on('btn-show-zones', () => {
      Sfx.button();
      this.guideTimer = 120;
      document.getElementById('modal-settings')?.classList.add('hidden');
      if (this.state === 'MENU') document.getElementById('screen-menu')?.classList.remove('hidden');
      else if (this.state === 'PAUSED') document.getElementById('modal-pause')?.classList.remove('hidden');
    });

    const bindToggle = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', () => {
        Storage.saveSettings({ [key]: el.checked });
        this.applyVisualSettings();
      });
    };
    bindToggle('set-fixed-buttons', 'fixedButtons');
    bindToggle('set-left-handed', 'leftHanded');
    bindToggle('set-haptics', 'hapticsEnabled');
    bindToggle('set-crt', 'crtEnabled');
    bindToggle('set-shake', 'shakeEnabled');

    const bindSlider = (id, valId, key, preview = false) => {
      const el = document.getElementById(id);
      const valEl = document.getElementById(valId);
      if (!el) return;
      el.addEventListener('input', () => {
        const pct = Math.max(0, Math.min(100, parseInt(el.value, 10) || 0));
        if (valEl) valEl.textContent = `%${pct}`;
        const v = pct / 100;
        Storage.saveSettings({ [key]: v });
        Sfx.setSettings({ [key]: v });
      });
      if (preview) {
        el.addEventListener('change', () => {
          if ((parseInt(el.value, 10) || 0) > 0) Sfx.jump(0);
        });
      }
    };
    bindSlider('set-music-vol', 'val-music-vol', 'musicVol', false);
    bindSlider('set-sfx-vol', 'val-sfx-vol', 'sfxVol', true);
  }

  openSettings() {
    const s = Storage.settings();
    const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = Boolean(val); };
    setChk('set-fixed-buttons', s.fixedButtons);
    setChk('set-left-handed', s.leftHanded);
    setChk('set-haptics', s.hapticsEnabled);
    setChk('set-crt', s.crtEnabled);
    setChk('set-shake', s.shakeEnabled);
    const setRng = (id, valId, val) => {
      const pct = Math.round(Math.max(0, Math.min(1, val ?? 0.8)) * 100);
      const el = document.getElementById(id);
      const valEl = document.getElementById(valId);
      if (el) el.value = String(pct);
      if (valEl) valEl.textContent = `%${pct}`;
    };
    setRng('set-music-vol', 'val-music-vol', s.musicVol);
    setRng('set-sfx-vol', 'val-sfx-vol', s.sfxVol);
    document.getElementById('screen-menu')?.classList.add('hidden');
    document.getElementById('modal-pause')?.classList.add('hidden');
    document.getElementById('modal-settings')?.classList.remove('hidden');
  }
}
