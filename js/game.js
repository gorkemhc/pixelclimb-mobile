// js/game.js — Sabit Delta Döngüsü, Hit-Stop, Screen Shake, Fever Mode ve Ana Oyun Motoru
class GameEngine {
  constructor(canvas, shop) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shop = shop;

    this.world = new WorldRenderer();
    this.player = new Player(W / 2 - 20, H - 110);

    this.state = 'MENU'; // 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER'
    this.keys = { left: false, right: false };

    this.platforms = [];
    this.enemies = [];
    this.projectiles = [];
    this.icicles = [];
    this.coins = [];
    this.gems = [];
    this.powerups = [];
    this.crates = [];
    this.portals = [];
    this.particles = [];
    this.trails = [];
    this.shockwaves = [];
    this.floatingTexts = [];

    this.camY = 0;
    this.menuCamY = 0;
    this.startY = H - 60;
    this.highestY = H - 60;
    this.heightMeters = 0;
    this.bestHeightAtRunStart = 0;
    this.passedRecordLine = false;
    this.score = 0;
    this.runCoins = 0;
    this.bossesDefeatedThisRun = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.feverTimer = 0;

    this.hitStopTimer = 0;
    this.shakeIntensity = 0;

    this.windDir = 0;
    this.windTimer = 180;
    this.nextBossMilestone = 500;
    this.bossTier = 0;
    this.currentBiome = BIOMES[0];
    this.bannerText = '';
    this.bannerSubText = '';
    this.bannerTimer = 0;

    this.tickCount = 0;
    this.lastFrameTime = performance.now();
    this.accumulator = 0;
    this.fixedStep = 1000 / 60;

    this.loop = this.loop.bind(this);
  }

  init() {
    this.reset();
    this.bindEvents();
    this.updateMenuBadges();
    this.applyVisualSettings();
  }

  applyVisualSettings() {
    const s = Storage.settings();
    const crt = document.getElementById('crt-overlay');
    if (crt) {
      crt.classList.toggle('crt-off', !s.crtEnabled);
    }
    const muteBtn = document.getElementById('btn-mute-hud');
    if (muteBtn) {
      muteBtn.textContent = s.muted ? 'SES: KAPALI' : 'SES: AÇIK';
    }
    const mode = s.controlMode || 'buttons';
    if (typeof document !== 'undefined' && document.body) {
      document.body.dataset.controlMode = mode;
    }
    const dockEl = document.getElementById('touch-dock');
    if (dockEl) {
      dockEl.classList.toggle('hidden', mode === 'swipe');
    }
    const swipeHint = document.getElementById('swipe-hint');
    if (swipeHint) {
      swipeHint.classList.toggle('hidden', mode === 'buttons');
    }
    this.keys.left = false;
    this.keys.right = false;
  }

  addShake(amount = 6) {
    const s = Storage.settings();
    if (!s.shakeEnabled) return;
    this.shakeIntensity = Math.min(18, Math.max(this.shakeIntensity, amount));
  }

  triggerHitStop(frames = GAME_CONFIG.hitStopFrames) {
    this.hitStopTimer = Math.max(this.hitStopTimer, frames);
  }

  triggerDamageFlash() {
    const wrapper = document.getElementById('game-wrapper');
    if (!wrapper) return;
    wrapper.classList.add('damage-flash');
    setTimeout(() => wrapper.classList.remove('damage-flash'), 260);
  }

  showBanner(title, sub = '', duration = 120) {
    this.bannerText = title;
    this.bannerSubText = sub;
    this.bannerTimer = duration;
  }

  reset() {
    this.camY = 0;
    this.startY = H - 60;
    this.highestY = this.startY;
    this.heightMeters = 0;
    this.bestHeightAtRunStart = Storage.profile().bestHeight || 0;
    this.passedRecordLine = false;
    this.score = 0;
    this.runCoins = 0;
    this.bossesDefeatedThisRun = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.feverTimer = 0;
    this.hitStopTimer = 0;
    this.shakeIntensity = 0;
    this.windDir = 0;
    this.windTimer = 180;
    this.nextBossMilestone = 500;
    this.bossTier = 0;
    this.currentBiome = BIOMES[0];
    this.showBanner('ORMAN BÖLGESİ (0m)', BIOMES[0].description, 110);

    this.keys.left = false;
    this.keys.right = false;

    this.platforms = [];
    this.enemies = [];
    this.projectiles = [];
    this.icicles = [];
    this.coins = [];
    this.gems = [];
    this.powerups = [];
    this.crates = [];
    this.portals = [];
    this.particles = [];
    this.trails = [];
    this.shockwaves = [];
    this.floatingTexts = [];

    const basePlat = new Platform(W / 2 - 75, H - 48, 150, PLAT_NORMAL);
    basePlat.scored = true;
    this.platforms.push(basePlat);

    this.player.reset(W / 2 - this.player.w / 2, H - 48 - this.player.h);
    this.player.onGround = true;

    this.generatePlatforms();
  }

  start() {
    Sfx.init();
    Sfx.button();
    this.hideAllModals();
    this.reset();
    this.state = 'PLAYING';
    const wrapper = document.getElementById('game-wrapper');
    if (wrapper) wrapper.classList.remove('fever-active');
    Sfx.setBiomeAndFever(this.currentBiome.id, false);
    Sfx.startMusic('game');
  }

  pause() {
    if (this.state !== 'PLAYING') return;
    this.state = 'PAUSED';
    this.keys.left = false;
    this.keys.right = false;
    Sfx.pauseMusic();
    const modal = document.getElementById('pause-modal');
    if (modal) modal.classList.remove('hidden');
  }

  resume() {
    if (this.state !== 'PAUSED') return;
    this.state = 'PLAYING';
    this.lastFrameTime = performance.now();
    const modal = document.getElementById('pause-modal');
    if (modal) modal.classList.add('hidden');
    Sfx.resumeMusic();
  }

  returnToMenu() {
    this.state = 'MENU';
    this.keys.left = false;
    this.keys.right = false;
    const wrapper = document.getElementById('game-wrapper');
    if (wrapper) wrapper.classList.remove('fever-active');
    this.hideAllModals();
    const menu = document.getElementById('screen-menu');
    if (menu) menu.classList.remove('hidden');
    this.updateMenuBadges();
    Sfx.startMusic('menu');
  }

  hideAllModals() {
    ['screen-menu', 'screen-shop', 'howto-modal', 'settings-modal', 'pause-modal', 'gameover-screen'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
  }

  isModalOpen(id) {
    const el = document.getElementById(id);
    return Boolean(el && !el.classList.contains('hidden'));
  }

  updateMenuBadges() {
    const prof = Storage.profile();
    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setTxt('menu-best-score', prof.bestScore || 0);
    setTxt('menu-best-height', `${prof.bestHeight || 0}m`);
    setTxt('menu-coins', prof.coins || 0);
    setTxt('menu-bosses', prof.bossesDefeated || 0);
  }

  generatePlatforms() {
    let topY = this.platforms.length > 0
      ? Math.min(...this.platforms.map((p) => p.y))
      : H - 48;

    while (topY > this.camY - H * 1.2) {
      const gapY = 62 + Math.random() * 34;
      topY -= gapY;

      const altAtPlat = Math.max(0, Math.floor((this.startY - topY) / 10));
      const biome = getCurrentBiome(altAtPlat);
      const pw = Math.max(72, 108 - Math.min(28, Math.floor(altAtPlat / 90)));
      const px = 24 + Math.random() * (W - pw - 48);

      let pType = PLAT_NORMAL;
      const roll = Math.random();
      if (biome.id === 'snow' && roll < 0.34) {
        pType = PLAT_ICE;
      } else if (biome.id === 'ruins' && roll < 0.28) {
        pType = PLAT_PHASE;
      } else if (biome.id === 'space' && roll < 0.28) {
        pType = PLAT_CONVEYOR;
      } else if (roll < 0.16) {
        pType = PLAT_MOVING;
      } else if (roll < 0.28) {
        pType = PLAT_CRUMBLE;
      } else if (roll < 0.38) {
        pType = PLAT_ICE;
      } else if (roll < 0.48) {
        pType = PLAT_SPRING;
      } else if (altAtPlat > 250 && roll < 0.58) {
        pType = PLAT_CONVEYOR;
      } else if (altAtPlat > 400 && roll < 0.66) {
        pType = PLAT_PHASE;
      }

      const plat = new Platform(px, topY, pw, pType);
      this.platforms.push(plat);

      if (Math.random() < 0.55) {
        this.coins.push(new Coin(px + pw / 2, topY - 22));
        if (Math.random() < 0.28) {
          this.coins.push(new Coin(px + pw / 2 - 22, topY - 22));
          this.coins.push(new Coin(px + pw / 2 + 22, topY - 22));
        }
      } else if (Math.random() < 0.14) {
        const gemTypes = ['ruby', 'emerald', 'diamond'];
        const gType = gemTypes[Math.floor(Math.random() * gemTypes.length)];
        this.gems.push(new Gem(px + pw / 2, topY - 24, gType));
      }

      if (pType === PLAT_NORMAL && Math.random() < 0.18) {
        this.crates.push(new Crate(px + pw / 2 - 14, topY - 26));
      }

      if (Math.random() < 0.09) {
        const puTypes = ['jetpack', 'shield', 'magnet', 'spring'];
        const chosen = puTypes[Math.floor(Math.random() * puTypes.length)];
        this.powerups.push(new PowerUp(px + pw / 2, topY - 28, chosen));
      }

      if ((biome.id === 'ruins' || biome.id === 'space') && Math.random() < 0.07) {
        this.portals.push(new Portal(px + pw / 2, topY - 34));
      }

      if (altAtPlat > 45 && Math.random() < 0.22) {
        const eRoll = Math.random();
        if (eRoll < 0.34 && pType === PLAT_NORMAL && pw >= 84) {
          this.enemies.push(
            new Enemy(px + 10, topY - 24, 'slime', { minX: px + 4, maxX: px + pw - 34 })
          );
        } else if (eRoll < 0.56 && pType === PLAT_NORMAL && pw >= 86 && altAtPlat > 180) {
          this.enemies.push(
            new Enemy(px + 10, topY - 26, 'spiky', { minX: px + 4, maxX: px + pw - 36 })
          );
        } else if (eRoll < 0.78 && altAtPlat > 120) {
          this.enemies.push(new Enemy(px, topY - 52, 'bat'));
        } else {
          this.enemies.push(new Enemy(px, topY - 48, 'bird'));
        }
      }
    }
  }

  addScoreAndCombo(basePoints, incrementCombo = false) {
    if (incrementCombo) {
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.comboTimer = GAME_CONFIG.comboTimerMax;

      if (this.combo === GAME_CONFIG.feverComboThreshold && this.feverTimer <= 0) {
        this.feverTimer = GAME_CONFIG.feverDurationFrames;
        const wrapper = document.getElementById('game-wrapper');
        if (wrapper) wrapper.classList.add('fever-active');
        Sfx.feverStart();
        Sfx.setBiomeAndFever(this.currentBiome.id, true);
        this.addShake(8);
        this.floatingTexts.push(
          new FloatingText(this.player.x + this.player.w / 2, this.player.y - 20, '🔥 ALEV MODU (3x)!', '#ff3d00')
        );
      } else if (this.combo === 20) {
        this.floatingTexts.push(
          new FloatingText(this.player.x + this.player.w / 2, this.player.y - 24, '⚡ EFSANE 20x!', '#ffd700')
        );
      }
    }

    const mult = this.feverTimer > 0 ? 3 : Math.min(5, 1 + Math.floor(this.combo / 4));
    this.score += basePoints * mult;
  }

  update() {
    this.tickCount++;

    if (this.state === 'MENU') {
      this.menuCamY -= 0.45;
      return;
    }

    if (this.shakeIntensity > 0) {
      this.shakeIntensity *= 0.84;
      if (this.shakeIntensity < 0.25) this.shakeIntensity = 0;
    }

    if (this.state !== 'PLAYING') return;

    if (this.hitStopTimer > 0) {
      this.hitStopTimer--;
      return;
    }

    if (this.bannerTimer > 0) this.bannerTimer--;

    if (this.comboTimer > 0) {
      const decay = this.player.perks ? (this.player.perks.comboDecayMult || 1.0) : 1.0;
      this.comboTimer -= decay;
      if (this.comboTimer <= 0) {
        this.combo = 0;
      }
    }
    if (this.feverTimer > 0) {
      this.feverTimer--;
      if (this.feverTimer === 0) {
        const wrapper = document.getElementById('game-wrapper');
        if (wrapper) wrapper.classList.remove('fever-active');
        Sfx.setBiomeAndFever(this.currentBiome.id, false);
      }
    }

    if (this.currentBiome.windStrength > 0) {
      this.windTimer--;
      if (this.windTimer <= 0) {
        this.windTimer = 180 + Math.floor(Math.random() * 120);
        this.windDir = Math.random() < 0.5 ? 1 : -1;
      }
    } else {
      this.windDir = 0;
    }

    if (this.currentBiome.icicleHazard && this.tickCount % 135 === 0) {
      this.icicles.push(new IcicleHazard(40 + Math.random() * (W - 80), this.camY - 10));
    }

    const wasOnGround = this.player.onGround;
    this.player.onGround = false;
    this.player.onIce = false;

    this.platforms.forEach((p) => p.update());
    this.player.update(this.keys, this);

    if (wasOnGround && !this.player.onGround && this.player.vy >= 0) {
      const bonusCoyote = this.player.perks ? (this.player.perks.bonusCoyoteFrames || 0) : 0;
      this.player.coyoteTimer = GAME_CONFIG.coyoteFrames + bonusCoyote;
    }

    const targetCamY = this.player.y - H * 0.42;
    if (targetCamY < this.camY) {
      this.camY += (targetCamY - this.camY) * 0.18;
    }

    if (this.player.y < this.highestY) {
      this.highestY = this.player.y;
      const newMeters = Math.max(0, Math.floor((this.startY - this.highestY) / 10));
      if (newMeters > this.heightMeters) {
        this.score += (newMeters - this.heightMeters);
        this.heightMeters = newMeters;
      }

      if (this.bestHeightAtRunStart >= 20 && !this.passedRecordLine && this.heightMeters > this.bestHeightAtRunStart) {
        this.passedRecordLine = true;
        Sfx.bossVictory();
        this.showBanner('🏆 YENİ İRTİFA REKORU!', `${this.heightMeters}m ile önceki rekoru geçtin!`, 125);
      }

      const nextBiome = getCurrentBiome(this.heightMeters);
      if (nextBiome.id !== this.currentBiome.id) {
        this.currentBiome = nextBiome;
        this.showBanner(`${nextBiome.name.toUpperCase()} BÖLGESİ (${this.heightMeters}m)`, nextBiome.description, 140);
        Sfx.setBiomeAndFever(this.currentBiome.id, this.feverTimer > 0);
      }

      if (this.heightMeters >= this.nextBossMilestone) {
        this.nextBossMilestone += 500;
        this.bossTier++;
        const hasBoss = this.enemies.some((e) => e.type === 'guardian' && !e.dead);
        if (!hasBoss) {
          this.enemies.push(new Enemy(W / 2 - 34, this.camY + 50, 'guardian', null, this.bossTier));
          this.showBanner(`⚠️ BİYOM MUHAFIZI (SV. ${this.bossTier})!`, 'Üstüne zıplayarak hasar ver!', 150);
          this.addShake(9);
        }
      }
    }

    this.generatePlatforms();
    this.handleCollisions();
    this.handlePowerups();

    this.enemies.forEach((e) => e.update(this.player, this));
    this.projectiles.forEach((pr) => pr.update());
    this.icicles.forEach((ic) => ic.update());
    this.coins.forEach((c) => c.update(this.player));
    this.gems.forEach((g) => g.update(this.player));
    this.powerups.forEach((pu) => pu.update());
    this.portals.forEach((po) => po.update());
    this.particles.forEach((pt) => pt.update());
    this.trails.forEach((tr) => tr.update());
    this.shockwaves.forEach((sw) => sw.update());
    this.floatingTexts.forEach((ft) => ft.update());

    const cullY = this.camY + H + 140;
    this.platforms = this.platforms.filter((p) => !p.broken && p.y < cullY);
    this.enemies = this.enemies.filter((e) => !e.dead && (e.type === 'guardian' || e.y < cullY));
    this.projectiles = this.projectiles.filter((pr) => pr.active && pr.y < cullY);
    this.icicles = this.icicles.filter((ic) => ic.active && ic.y < cullY);
    this.coins = this.coins.filter((c) => !c.collected && c.y < cullY);
    this.gems = this.gems.filter((g) => !g.collected && g.y < cullY);
    this.powerups = this.powerups.filter((pu) => !pu.collected && pu.y < cullY);
    this.crates = this.crates.filter((cr) => !cr.broken && cr.y < cullY);
    this.portals = this.portals.filter((po) => !po.used && po.y < cullY);
    this.particles = this.particles.filter((pt) => pt.life > 0);
    this.trails = this.trails.filter((tr) => tr.life > 0);
    this.shockwaves = this.shockwaves.filter((sw) => sw.life > 0);
    this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0);

    if (this.player.y > this.camY + H + 36) {
      if (this.player.shield) {
        this.player.shield = false;
        this.player.vy = -14.8;
        this.player.y = this.camY + H - 30;
        Sfx.shieldBreak();
        this.addShake(8);
        this.floatingTexts.push(
          new FloatingText(this.player.x + this.player.w / 2, this.player.y, 'KALKAN KURTARDI!', '#4fc3f7')
        );
      } else {
        this.player.health--;
        Sfx.hit();
        this.addShake(10);
        this.triggerDamageFlash();
        if (this.player.health <= 0) {
          this.gameOver();
        } else {
          this.player.y = this.camY + H - 65;
          this.player.vy = -13.5;
          this.player.invulnTimer = 70;
          this.platforms.push(new Platform(Math.max(16, Math.min(W - 126, this.player.x - 25)), this.camY + H - 25, 110, PLAT_NORMAL));
        }
      }
    }
  }

  handleCollisions() {
    const p = this.player;

    // 1) Platform Çakışmaları — Swept segment kontrolü
    if (p.vy >= 0) {
      for (let i = 0; i < this.platforms.length; i++) {
        const plat = this.platforms[i];
        if (plat.broken) continue;
        if (plat.type === PLAT_PHASE && !plat.phaseSolid) continue;

        const withinX = p.x + p.w - 6 > plat.x && p.x + 6 < plat.x + plat.w;
        const wasAbove = (p.prevY + p.h) <= plat.y + 12;
        const nowTouchingOrPassed = (p.y + p.h) >= plat.y && (p.y + p.h) <= plat.y + plat.h + Math.max(16, p.vy + 4);

        if (withinX && wasAbove && nowTouchingOrPassed) {
          p.y = plat.y - p.h;
          p.onGround = true;
          p.jumpsLeft = 2;
          p.coyoteTimer = GAME_CONFIG.coyoteFrames + (p.perks.bonusCoyoteFrames || 0);
          plat.triggerLandBump();

          if (plat.type === PLAT_SPRING) {
            p.jump(true, this);
          } else {
            p.vy = 0;
            p.scaleX = 1.22;
            p.scaleY = 0.80;
          }

          if (plat.type === PLAT_MOVING) {
            p.x += plat.vx;
          } else if (plat.type === PLAT_CONVEYOR) {
            p.x += plat.conveyorSpeed;
          } else if (plat.type === PLAT_ICE) {
            p.onIce = true;
          }

          if (!plat.scored) {
            plat.scored = true;
            this.addScoreAndCombo(GAME_CONFIG.platformScore, true);
          }
          break;
        }
      }
    }

    // 2) Kırılabilir Sandık (Crate)
    for (let i = 0; i < this.crates.length; i++) {
      const cr = this.crates[i];
      if (cr.broken) continue;
      const overlap =
        p.x + p.w > cr.x &&
        p.x < cr.x + cr.w &&
        p.y + p.h > cr.y &&
        p.y < cr.y + cr.h;

      if (overlap) {
        cr.broken = true;
        Sfx.crateBreak();
        this.triggerHitStop(3);
        this.addShake(7);
        this.shockwaves.push(new ShockwaveRing(cr.x + cr.w / 2, cr.y + cr.h / 2, '#ffd700', 60));

        if (p.vy > 0) {
          p.vy = -10.2;
          p.jumpsLeft = 2;
        }

        const bonusCoins = 3 + (p.perks ? (p.perks.crateBonusCoins || 0) : 0);
        this.runCoins += bonusCoins;
        this.addScoreAndCombo(GAME_CONFIG.crateScore, true);
        this.floatingTexts.push(
          new FloatingText(cr.x + cr.w / 2, cr.y, `+${bonusCoins} ALTIN!`, '#ffd700')
        );

        for (let k = 0; k < 10; k++) {
          this.particles.push(
            new Particle(
              cr.x + cr.w / 2,
              cr.y + cr.h / 2,
              (Math.random() - 0.5) * 6,
              (Math.random() - 0.8) * 5,
              k % 2 === 0 ? '#ffb300' : '#8d6e63',
              6,
              26,
              'star'
            )
          );
        }
      }
    }

    // 3) Düşman Çakışmaları
    for (let i = 0; i < this.enemies.length; i++) {
      const en = this.enemies[i];
      if (en.dead) continue;

      const overlap =
        p.x + p.w - 4 > en.x &&
        p.x + 4 < en.x + en.w &&
        p.y + p.h - 4 > en.y &&
        p.y + 4 < en.y + en.h;

      if (!overlap) continue;

      const isStomping = p.vy > 0 && (p.prevY + p.h) <= en.y + en.h * 0.6;
      const canJetpackCrush = p.jetpackTimer > 0;

      if ((isStomping && en.type !== 'spiky') || canJetpackCrush) {
        if (en.hurtTimer > 0) continue;

        en.hp = (en.hp || 1) - 1;
        en.hurtTimer = 22;

        if (!canJetpackCrush) {
          p.vy = -9.8;
        }
        p.jumpsLeft = 2;
        this.triggerHitStop(3);
        this.addShake(7);
        Sfx.stomp(this.combo);

        if (en.hp <= 0) {
          en.dead = true;
          const pts = en.type === 'guardian' ? GAME_CONFIG.bossScore : GAME_CONFIG.enemyScore;
          this.addScoreAndCombo(pts, true);
          if (en.type === 'guardian') {
            this.bossesDefeatedThisRun++;
            const rewardCoins = 15 + (en.tier || 1) * 5;
            this.runCoins += rewardCoins;
            p.shield = true;
            Sfx.bossVictory();
            this.showBanner('MUHAFIZ YENİLDİ!', `+${rewardCoins} Altın & Ücretsiz Kalkan!`, 130);
            this.shockwaves.push(new ShockwaveRing(en.x + en.w / 2, en.y + en.h / 2, '#00e676', 95));
          } else {
            this.floatingTexts.push(
              new FloatingText(en.x + en.w / 2, en.y, `+${pts}`, '#69f0ae')
            );
            this.shockwaves.push(new ShockwaveRing(en.x + en.w / 2, en.y + en.h / 2, '#69f0ae', 56));
          }
        } else {
          this.floatingTexts.push(
            new FloatingText(en.x + en.w / 2, en.y, `BOSS CAN: ${en.hp}/${en.maxHp}`, '#ff5252')
          );
        }
      } else if (p.invulnTimer <= 0 && en.hurtTimer <= 0) {
        this.damagePlayer();
      }
    }

    // 4) Boss Mermileri ve Buz Sarkıtları
    this.projectiles.forEach((pr) => {
      if (!pr.active) return;
      if (pr.x > p.x && pr.x < p.x + p.w && pr.y > p.y && pr.y < p.y + p.h) {
        pr.active = false;
        if (p.invulnTimer <= 0) {
          this.damagePlayer();
        }
      }
    });

    this.icicles.forEach((ic) => {
      if (!ic.active) return;
      if (ic.x > p.x && ic.x < p.x + p.w && ic.y + 20 > p.y && ic.y < p.y + p.h) {
        ic.active = false;
        if (p.invulnTimer <= 0) {
          this.damagePlayer();
        }
      }
    });
  }

  damagePlayer() {
    const p = this.player;
    if (p.shield) {
      p.shield = false;
      p.invulnTimer = 45;
      Sfx.shieldBreak();
      this.addShake(6);
      this.floatingTexts.push(new FloatingText(p.x + p.w / 2, p.y, 'KALKAN KIRILDI!', '#4fc3f7'));
      return;
    }

    p.health--;
    p.invulnTimer = 65;
    p.vy = -7.5;
    this.combo = 0;
    this.comboTimer = 0;
    Sfx.hit();
    this.addShake(10);
    this.triggerDamageFlash();

    if (p.health <= 0) {
      this.gameOver();
    }
  }

  handlePowerups() {
    const p = this.player;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    this.coins.forEach((c) => {
      if (c.collected) return;
      if (Math.hypot(pcx - c.x, pcy - c.y) < 26) {
        c.collected = true;
        const coinMult = this.feverTimer > 0 ? 2 : 1;
        this.runCoins += coinMult;
        this.addScoreAndCombo(GAME_CONFIG.coinScore, false);
        Sfx.coin(this.combo);
        this.floatingTexts.push(new FloatingText(c.x, c.y, `+${coinMult}`, '#ffd700'));
      }
    });

    this.gems.forEach((g) => {
      if (g.collected) return;
      if (Math.hypot(pcx - g.x, pcy - g.y) < 28) {
        g.collected = true;
        this.runCoins += g.value;
        this.addScoreAndCombo(g.score, true);
        Sfx.gem();
        this.floatingTexts.push(new FloatingText(g.x, g.y, `+${g.value} MÜCEVHER!`, g.color));
      }
    });

    this.powerups.forEach((pu) => {
      if (pu.collected) return;
      if (Math.hypot(pcx - pu.x, pcy - pu.y) < 30) {
        pu.collected = true;
        Sfx.powerup();
        if (pu.type === 'jetpack') {
          p.jetpackTimer = GAME_CONFIG.jetpackDuration;
          this.floatingTexts.push(new FloatingText(pu.x, pu.y, '🚀 JETPACK!', '#ff7043'));
        } else if (pu.type === 'shield') {
          p.shield = true;
          this.floatingTexts.push(new FloatingText(pu.x, pu.y, '🛡️ KALKAN!', '#4fc3f7'));
        } else if (pu.type === 'magnet') {
          p.magnetTimer = GAME_CONFIG.magnetDuration;
          Sfx.magnet();
          this.floatingTexts.push(new FloatingText(pu.x, pu.y, '🧲 MIKNATIS!', '#ff5252'));
        } else if (pu.type === 'spring') {
          p.jump(true, this);
          this.floatingTexts.push(new FloatingText(pu.x, pu.y, '⚡ SÜPER YAY!', '#ffca28'));
        }
      }
    });

    this.portals.forEach((po) => {
      if (po.used) return;
      if (Math.hypot(pcx - po.x, pcy - po.y) < 30) {
        po.used = true;
        Sfx.portal();
        this.addShake(6);
        p.y -= 190;
        p.vy = -10.5;
        this.shockwaves.push(new ShockwaveRing(p.x + p.w / 2, p.y + p.h / 2, '#e040fb', 75));
        this.floatingTexts.push(new FloatingText(p.x + p.w / 2, p.y, '🌀 PORTAL SIÇRAMASI!', '#e040fb'));
      }
    });
  }

  gameOver() {
    this.state = 'GAMEOVER';
    const wrapper = document.getElementById('game-wrapper');
    if (wrapper) wrapper.classList.remove('fever-active');
    Sfx.stopMusic();
    Sfx.hit();

    const prevBest = Storage.profile().bestScore || 0;
    const isNewRecord = this.score > prevBest;
    const updated = Storage.completeRun({
      coins: this.runCoins,
      score: this.score,
      height: this.heightMeters,
      maxCombo: this.maxCombo,
      bossesDefeated: this.bossesDefeatedThisRun
    });

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setTxt('go-score', this.score);
    setTxt('go-height', `${this.heightMeters}m`);
    setTxt('go-coins', `+${this.runCoins}`);
    setTxt('go-combo', `${this.maxCombo}x`);
    setTxt('go-best-score', updated.bestScore);

    const badge = document.getElementById('go-new-record');
    if (badge) badge.classList.toggle('hidden', !isNewRecord);

    const screen = document.getElementById('gameover-screen');
    if (screen) screen.classList.remove('hidden');
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeIntensity > 0) {
      const dx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const dy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      ctx.translate(dx, dy);
    }

    const activeCamY = this.state === 'MENU' ? this.menuCamY : this.camY;
    this.world.draw(ctx, this.currentBiome, activeCamY, this.tickCount, this.windDir);

    if (this.state !== 'MENU') {
      this.world.drawRecordLine(ctx, this.camY, this.bestHeightAtRunStart, this.startY);

      const glow = Boolean(this.currentBiome.glowMode || this.feverTimer > 0);
      this.platforms.forEach((p) => p.draw(ctx, this.camY, this.currentBiome));
      this.crates.forEach((cr) => cr.draw(ctx, this.camY));
      this.portals.forEach((po) => po.draw(ctx, this.camY));
      this.coins.forEach((c) => c.draw(ctx, this.camY, glow));
      this.gems.forEach((g) => g.draw(ctx, this.camY));
      this.powerups.forEach((pu) => pu.draw(ctx, this.camY));

      this.trails.forEach((tr) => tr.draw(ctx, this.camY));
      this.shockwaves.forEach((sw) => sw.draw(ctx, this.camY));
      this.particles.forEach((pt) => pt.draw(ctx, this.camY));

      this.enemies.forEach((e) => e.draw(ctx, this.camY));
      this.projectiles.forEach((pr) => pr.draw(ctx, this.camY));
      this.icicles.forEach((ic) => ic.draw(ctx, this.camY));
      this.player.draw(ctx, this.camY, this);

      this.floatingTexts.forEach((ft) => ft.draw(ctx, this.camY));
      this.drawHUD(ctx);
    }

    ctx.restore();
  }

  haptic(ms = 12) {
    try {
      const s = Storage.settings();
      if (s.hapticsEnabled !== false && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch (e) {}
  }

  drawHUD(ctx) {
    ctx.save();
    // Sol Üst (Dikey Mobil HUD): Skor, Yükseklik, Altın ve Biyom ilerleme çubuğu
    ctx.fillStyle = 'rgba(10, 18, 32, 0.82)';
    ctx.fillRect(10, 10, 206, 78);
    ctx.strokeStyle = this.feverTimer > 0 ? '#ff3d00' : '#4cc9f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 206, 78);

    ctx.font = 'bold 10px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`SKOR: ${this.score}`, 18, 28);
    ctx.fillStyle = '#80ffdb';
    ctx.fillText(`İRTİFA: ${this.heightMeters}m`, 18, 45);
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`ALTIN: ${this.runCoins}`, 18, 62);

    const segStart = Math.floor(this.heightMeters / 500) * 500;
    const bossPct = Math.max(0, Math.min(1, (this.heightMeters - segStart) / 500));
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(18, 71, 188, 10);
    ctx.fillStyle = this.currentBiome.accent;
    ctx.fillRect(18, 71, 188 * bossPct, 10);
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(`${this.currentBiome.name.toUpperCase()} / ${segStart + 500}m`, 22, 79);

    // Sağ Üst: Can Kalpleri
    ctx.fillStyle = 'rgba(10, 18, 32, 0.78)';
    ctx.fillRect(W - 116, 10, 106, 30);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(W - 116, 10, 106, 30);

    for (let i = 0; i < GAME_CONFIG.maxHealth; i++) {
      const hx = W - 109 + i * 32;
      if (i < this.player.health) {
        PixelIcons.draw(ctx, 'heart', hx, 13, 24, '#ff1744');
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(hx + 4, 17, 16, 14);
      }
    }

    // Aktif Güçlendirici Zaman Çubukları (Jetpack / Mıknatıs)
    let puY = 46;
    if (this.player.jetpackTimer > 0) {
      ctx.fillStyle = 'rgba(10, 18, 32, 0.80)';
      ctx.fillRect(W - 116, puY, 106, 14);
      ctx.fillStyle = '#ff7043';
      ctx.fillRect(W - 114, puY + 2, 102 * (this.player.jetpackTimer / GAME_CONFIG.jetpackDuration), 10);
      ctx.fillStyle = '#040814';
      ctx.font = '6px "Press Start 2P", monospace';
      ctx.fillText('JETPACK', W - 108, puY + 10);
      puY += 18;
    }
    if (this.player.magnetTimer > 0) {
      ctx.fillStyle = 'rgba(10, 18, 32, 0.80)';
      ctx.fillRect(W - 116, puY, 106, 14);
      ctx.fillStyle = '#ff5252';
      ctx.fillRect(W - 114, puY + 2, 102 * (this.player.magnetTimer / GAME_CONFIG.magnetDuration), 10);
      ctx.fillStyle = '#ffffff';
      ctx.font = '6px "Press Start 2P", monospace';
      ctx.fillText('MIKNATIS', W - 108, puY + 10);
    }

    // Alt Satır Ortası: Kombo / Fever Barı (üst HUD ile asla çakışmaz)
    if (this.combo > 1 || this.feverTimer > 0) {
      const barW = 220;
      const bx = W / 2 - barW / 2;
      ctx.fillStyle = 'rgba(10, 18, 32, 0.86)';
      ctx.fillRect(bx, 96, barW, 24);

      const pct = this.feverTimer > 0
        ? this.feverTimer / GAME_CONFIG.feverDurationFrames
        : this.comboTimer / GAME_CONFIG.comboTimerMax;

      ctx.fillStyle = this.feverTimer > 0 ? '#ff3d00' : '#ffd54f';
      ctx.fillRect(bx + 2, 98, (barW - 4) * Math.max(0, Math.min(1, pct)), 20);

      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      const label = this.feverTimer > 0 ? `ALEV MODU 3x!` : `${this.combo}x KOMBO`;
      ctx.fillText(label, W / 2 + 1, 112);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, W / 2, 111);
      ctx.textAlign = 'left';
    }

    // Biyom / Boss Geçiş Başlığı (Banner)
    if (this.bannerTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.bannerTimer / 25);
      const bh = this.bannerSubText ? 48 : 32;
      ctx.fillStyle = 'rgba(13, 27, 42, 0.90)';
      ctx.fillRect(W / 2 - 190, 128, 380, bh);
      ctx.strokeStyle = this.currentBiome.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 190, 128, 380, bh);
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px "Press Start 2P", monospace';
      ctx.fillStyle = this.currentBiome.accent;
      ctx.fillText(this.bannerText, W / 2, 148);
      if (this.bannerSubText) {
        ctx.font = '11px "Inter", sans-serif';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(this.bannerSubText, W / 2, 167);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  loop(now) {
    const dt = Math.min(100, Math.max(0, now - this.lastFrameTime));
    this.lastFrameTime = now;
    this.accumulator += dt;

    while (this.accumulator >= this.fixedStep) {
      this.update();
      this.accumulator -= this.fixedStep;
    }

    this.draw();
    requestAnimationFrame(this.loop);
  }

  showHowTo() {
    Sfx.button();
    const el = document.getElementById('howto-modal');
    if (el) el.classList.remove('hidden');
  }

  closeHowTo() {
    Sfx.button();
    const el = document.getElementById('howto-modal');
    if (el) el.classList.add('hidden');
  }

  showSettings() {
    Sfx.button();
    const s = Storage.settings();
    const mSlider = document.getElementById('setting-music');
    const sSlider = document.getElementById('setting-sfx');
    const crtChk = document.getElementById('setting-crt');
    const shakeChk = document.getElementById('setting-shake');
    const touchSel = document.getElementById('setting-touch');
    if (mSlider) mSlider.value = String(Math.round((s.musicVol ?? 0.6) * 100));
    if (sSlider) sSlider.value = String(Math.round((s.sfxVol ?? 0.8) * 100));
    if (crtChk) crtChk.checked = Boolean(s.crtEnabled);
    if (shakeChk) shakeChk.checked = Boolean(s.shakeEnabled);
    if (touchSel) touchSel.value = s.touchButtons || 'auto';

    const status = document.getElementById('settings-status');
    if (status) status.textContent = '';

    const el = document.getElementById('settings-modal');
    if (el) el.classList.remove('hidden');
  }

  closeSettings() {
    Sfx.button();
    const el = document.getElementById('settings-modal');
    if (el) el.classList.add('hidden');
  }

  showShop() {
    Sfx.button();
    this.shop.open();
  }

  closeShop() {
    Sfx.button();
    this.shop.close();
    this.updateMenuBadges();
  }

  toggleFullscreen() {
    const wrapper = document.getElementById('game-wrapper');
    if (!wrapper) return;
    if (!document.fullscreenElement) {
      if (wrapper.requestFullscreen) wrapper.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;

      if (e.repeat) return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (this.state === 'PLAYING') {
          const mode = Storage.settings().controlMode || 'buttons';
          if (mode === 'swipe') return;
          if (!this.player.jump(false, this)) {
            this.player.requestJump();
          }
          jumpBtn.classList.add('is-pressed');
          this.haptic(14);
          setTimeout(() => jumpBtn.classList.remove('is-pressed'), 120);
        }
      }

      if (e.code === 'KeyR' && this.state === 'GAMEOVER') {
        this.start();
      }

      if (e.code === 'KeyM') {
        Sfx.toggleMute();
        this.applyVisualSettings();
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (e.code === 'Escape') {
          if (this.isModalOpen('screen-shop')) { this.closeShop(); return; }
          if (this.isModalOpen('howto-modal')) { this.closeHowTo(); return; }
          if (this.isModalOpen('settings-modal')) { this.closeSettings(); return; }
        }
        if (this.state === 'PLAYING') this.pause();
        else if (this.state === 'PAUSED') this.resume();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
    });

    window.addEventListener('blur', () => {
      this.keys.left = false;
      this.keys.right = false;
    });

    const onClick = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    onClick('btn-play', () => this.start());
    onClick('btn-howto', () => this.showHowTo());
    onClick('btn-close-howto', () => this.closeHowTo());
    onClick('btn-settings', () => this.showSettings());
    onClick('btn-close-settings', () => this.closeSettings());
    onClick('btn-shop', () => this.showShop());
    onClick('btn-close-shop', () => this.closeShop());
    onClick('btn-fullscreen-hud', () => this.toggleFullscreen());
    onClick('btn-mute-hud', () => {
      Sfx.toggleMute();
      this.applyVisualSettings();
    });
    onClick('btn-pause-hud', () => {
      if (this.state === 'PLAYING') this.pause();
      else if (this.state === 'PAUSED') this.resume();
    });
    onClick('btn-resume', () => this.resume());
    onClick('btn-restart-pause', () => this.start());
    onClick('btn-menu-pause', () => this.returnToMenu());
    onClick('btn-retry', () => this.start());
    onClick('btn-go-shop', () => {
      const go = document.getElementById('gameover-screen');
      if (go) go.classList.add('hidden');
      this.showShop();
    });
    onClick('btn-go-menu', () => this.returnToMenu());

    const mSlider = document.getElementById('setting-music');
    const sSlider = document.getElementById('setting-sfx');
    const crtChk = document.getElementById('setting-crt');
    const shakeChk = document.getElementById('setting-shake');
    const touchSel = document.getElementById('setting-touch');

    const updateSettingsFromDOM = () => {
      const next = {
        musicVol: mSlider ? Number(mSlider.value) / 100 : 0.6,
        sfxVol: sSlider ? Number(sSlider.value) / 100 : 0.8,
        crtEnabled: crtChk ? crtChk.checked : true,
        shakeEnabled: shakeChk ? shakeChk.checked : true,
        touchButtons: touchSel ? touchSel.value : 'auto'
      };
      const saved = Storage.saveSettings(next);
      Sfx.setSettings(saved);
      this.applyVisualSettings();
    };

    if (mSlider) mSlider.addEventListener('input', updateSettingsFromDOM);
    if (sSlider) sSlider.addEventListener('input', updateSettingsFromDOM);
    if (crtChk) crtChk.addEventListener('change', updateSettingsFromDOM);
    if (shakeChk) shakeChk.addEventListener('change', updateSettingsFromDOM);
    if (touchSel) touchSel.addEventListener('change', updateSettingsFromDOM);

    onClick('btn-reset-progress', () => {
      Storage.resetAll();
      this.player.syncEquipment();
      Sfx.hit();
      this.updateMenuBadges();
      const status = document.getElementById('settings-status');
      if (status) status.textContent = 'Tüm ilerleme ve rekorlar sıfırlandı!';
    });

    const bindHold = (id, keyName) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const startHold = (ev) => {
        ev.preventDefault();
        const mode = Storage.settings().controlMode || 'buttons';
        if (mode === 'swipe') return;
        this.keys[keyName] = true;
        btn.classList.add('is-pressed');
        this.haptic(8);
      };
      const endHold = (ev) => {
        ev.preventDefault();
        this.keys[keyName] = false;
        btn.classList.remove('is-pressed');
      };
      btn.addEventListener('pointerdown', startHold);
      btn.addEventListener('pointerup', endHold);
      btn.addEventListener('pointerleave', endHold);
      btn.addEventListener('pointercancel', endHold);
    };

    bindHold('btn-left', 'left');
    bindHold('btn-right', 'right');

    const jumpBtn = document.getElementById('btn-jump');
    if (jumpBtn) {
      jumpBtn.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        if (this.state === 'PLAYING') {
          const mode = Storage.settings().controlMode || 'buttons';
          if (mode === 'swipe') return;
          if (!this.player.jump(false, this)) {
            this.player.requestJump();
          }
          jumpBtn.classList.add('is-pressed');
          this.haptic(14);
          setTimeout(() => jumpBtn.classList.remove('is-pressed'), 120);
        }
      });
    }

    // Dokunmatik kaydırma kontrolleri (Sağa/Sola sürükle = hareket, Yukarı kaydır = zıpla)
    let activeTouchId = null;
    let swipeAnchorX = 0;
    let swipeLastJumpY = 0;
    let swipeLastJumpTime = 0;
    const deadzoneX = 12;
    const maxAnchorLag = 42;
    const swipeUpThreshold = 26;
    const swipeJumpCooldownMs = 170;

    const resetTouchGesture = () => {
      activeTouchId = null;
      this.keys.left = false;
      this.keys.right = false;
    };

    const findActiveTouch = (touchList) => {
      for (let i = 0; i < touchList.length; i++) {
        if (touchList[i].identifier === activeTouchId) return touchList[i];
      }
      return null;
    };

    if (this.canvas && typeof this.canvas.addEventListener === 'function') {
    this.canvas.addEventListener('touchstart', (ev) => {
      const mode = Storage.settings().controlMode || 'buttons';
      if (mode === 'buttons' || this.state !== 'PLAYING') return;
      ev.preventDefault();
      if (activeTouchId !== null) return;
      const t = ev.changedTouches[0];
      if (!t) return;
      activeTouchId = t.identifier;
      swipeAnchorX = t.clientX;
      swipeLastJumpY = t.clientY;
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (ev) => {
      const mode = Storage.settings().controlMode || 'buttons';
      if (mode === 'buttons' || this.state !== 'PLAYING' || activeTouchId === null) return;
      ev.preventDefault();
      const t = findActiveTouch(ev.touches);
      if (!t) return;

      const dx = t.clientX - swipeAnchorX;
      if (dx < -deadzoneX) {
        this.keys.left = true;
        this.keys.right = false;
        if (dx < -maxAnchorLag) swipeAnchorX = t.clientX + maxAnchorLag;
      } else if (dx > deadzoneX) {
        this.keys.right = true;
        this.keys.left = false;
        if (dx > maxAnchorLag) swipeAnchorX = t.clientX - maxAnchorLag;
      } else {
        this.keys.left = false;
        this.keys.right = false;
      }

      const dy = t.clientY - swipeLastJumpY;
      const now = performance.now();
      if (dy < -swipeUpThreshold && now - swipeLastJumpTime > swipeJumpCooldownMs) {
        if (!this.player.jump(false, this)) {
          this.player.requestJump();
        }
        this.haptic(14);
        swipeLastJumpY = t.clientY;
        swipeLastJumpTime = now;
      } else if (dy > 14) {
        // Parmağı biraz aşağı indirince yeni yukarı kaydırma (çift zıplama) anında hazır olur
        swipeLastJumpY = t.clientY;
      }
    }, { passive: false });

    this.canvas.addEventListener('touchend', (ev) => {
      if (activeTouchId === null) return;
      if (findActiveTouch(ev.changedTouches)) resetTouchGesture();
    }, { passive: true });

    this.canvas.addEventListener('touchcancel', (ev) => {
      if (activeTouchId === null) return;
      if (findActiveTouch(ev.changedTouches)) resetTouchGesture();
    }, { passive: true });
    }
  }
}
