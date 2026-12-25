// js/player.js — Pixel Climb Mobile v2.0 (10'lu Karakter Evrimi, Güçlendirici Uyarısı & Prosedürel Atkı)
class Player {
  constructor(x, y) {
    this.w = GAME_CONFIG.playerWidth;
    this.h = GAME_CONFIG.playerHeight;
    this.reset(x, y);
  }

  syncEquipment() {
    const prof = Storage.profile();
    this.charId = prof.selectedChar || 'char_01';
    this.char = characterFor(this.charId);
    this.perks = getCharacterPerks(this.charId, prof.upgrades || {});
    this.charStyle = (prof.charStyles && prof.charStyles[this.charId]) || { hat: 'default', shirt: 'default' };
    this.hasAuraRingPerk = (this.char.stage || 1) >= 6;
    this.auraRingColor = this.char.aura || this.char.crown || '#38bdf8';
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.prevY = y;
    this.vx = 0;
    this.vy = 0;

    this.scaleX = 1;
    this.scaleY = 1;
    this.angle = 0;
    this.facing = 1;

    this.onGround = false;
    this.jumpsLeft = 2;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.onIce = false;
    this.wallCling = 0;
    this.capeGrapple = null;
    this.capeUsedThisAir = false;

    this.health = GAME_CONFIG.maxHealth;
    this.invulnTimer = 0;
    this.jetpackTimer = 0;
    this.magnetTimer = 0;
    this.shield = false;
    this.auraShieldActive = false;
    this.auraRestoreAtHeight = null;

    this.syncEquipment();
    if (this.hasAuraRingPerk) this.auraShieldActive = true;
    if (this.perks.startShield) this.shield = true;

    this.scarfNodes = [];
    for (let i = 0; i < 5; i++) {
      this.scarfNodes.push({ x: this.x + this.w / 2, y: this.y + 18 });
    }
  }

  requestJump(game = null) {
    if (this.onGround || this.coyoteTimer > 0) {
      this.jump(false, game);
    } else if (this.jumpsLeft > 0) {
      this.jump(false, game);
    } else if (game && !this.capeGrapple && !this.capeUsedThisAir && this.jetpackTimer <= 0) {
      this.triggerCapeGrapple(game);
    } else {
      this.jumpBufferTimer = GAME_CONFIG.jumpBufferFrames;
    }
  }

  triggerCapeGrapple(game) {
    const cx = this.x + this.w / 2;
    const cy = this.y + 14;
    const platforms = (game && game.platforms) || [];
    let best = null;
    let bestDist = Infinity;

    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (!p || p.broken) continue;
      if (typeof PLAT_PHASE !== 'undefined' && p.type === PLAT_PHASE && !p.solid) continue;
      const dy = (this.y + this.h) - p.y;
      if (dy < -24 || dy > 115) continue;
      const edgeX = Math.max(p.x + 10, Math.min(p.x + p.w - 10, cx));
      const edgeY = p.y + 3;
      const dist = Math.hypot(edgeX - cx, edgeY - cy);
      if (dist < bestDist) {
        bestDist = dist;
        best = { p, edgeX, edgeY, dist };
      }
    }

    this.capeUsedThisAir = true;
    this.wallCling = 0;

    // Yakınsa A2->B2 / A->B veya ortadaysa kenardan sallanma yay animasyonu
    if (best && best.dist <= 122) {
      const p = best.p;
      const pMidX = p.x + p.w / 2;
      const isCenter = cx >= p.x + 12 && cx <= p.x + p.w - 12;
      // Taraf belirle: -1 = sol (A2->B2), +1 = sağ (A->B)
      const side = isCenter
        ? (cx < pMidX ? -1 : 1)
        : (cx < pMidX ? -1 : 1);

      const anchorX = side < 0 ? (p.x + 10) : (p.x + p.w - 10);
      const anchorY = p.y + 3;
      // Platformun çok az üstünde bırakıp yumuşak düşüşle indir
      const dropX = side < 0
        ? Math.min(p.x + p.w - this.w - 4, p.x + 14)
        : Math.max(p.x + 4, p.x + p.w - this.w - 14);
      const releaseX = Math.max(4, Math.min(W - this.w - 4, dropX));
      const releaseY = p.y - this.h - 20;

      // Dışarıdan kavisli kübik Bézier kontrol noktaları (bloğun içinden geçmez, TP hissi yok)
      const swingOut = isCenter ? (p.w * 0.42 + 44) : 42;
      const cp1X = side < 0
        ? Math.max(6, Math.min(this.x, anchorX - this.w / 2) - swingOut)
        : Math.min(W - this.w - 6, Math.max(this.x, anchorX - this.w / 2) + swingOut);
      const cp1Y = this.y - 18;
      const cp2X = side < 0
        ? Math.max(6, anchorX - this.w - 10)
        : Math.min(W - this.w - 6, anchorX + 10);
      const cp2Y = p.y - this.h - 34;

      this.capeGrapple = {
        mode: 'pull',
        variant: isCenter ? 'center' : (side < 0 ? 'A2' : 'A'),
        side,
        platform: p,
        platStartX: p.x,
        platStartY: p.y,
        anchorBaseX: anchorX,
        anchorBaseY: anchorY,
        cp1BaseX: cp1X,
        cp2BaseX: cp2X,
        releaseBaseX: releaseX,
        releaseBaseY: releaseY,
        targetX: anchorX,
        targetY: anchorY,
        startX: this.x,
        startY: this.y,
        cp1X, cp1Y,
        cp2X, cp2Y,
        releaseX,
        releaseY,
        landY: p.y - this.h,
        tipX: cx,
        tipY: cy,
        latchFrames: 9,
        swingFrames: 24,
        timer: 33,
        maxTimer: 33
      };
      this.vx *= 0.25;
      this.vy = -0.6;
      this.scaleX = 0.86;
      this.scaleY = 1.18;
      try { Sfx.playTone(300, 'triangle', 0.14, 0.09, 560); } catch (_) {}
      game.floatingTexts.push(new FloatingText(anchorX, anchorY - 8, isCenter ? 'SALLANDI!' : 'TUTUNDU!', this.perks.scarfColor || '#38bdf8'));
      game.haptic(18);
      return true;
    }

    // Yakın değilse pelerin uzar ama yetişemez (normal düşüş devam eder)
    let dirX = this.facing * 0.55;
    let dirY = -0.84;
    if (best) {
      const dx = best.edgeX - cx;
      const dy = best.edgeY - cy;
      const len = Math.max(1, Math.hypot(dx, dy));
      dirX = dx / len;
      dirY = dy / len;
    }
    const reach = 72;
    this.capeGrapple = {
      mode: 'miss',
      targetX: cx + dirX * reach,
      targetY: cy + dirY * reach,
      dirX,
      dirY,
      reach,
      tipX: cx,
      tipY: cy,
      timer: 20,
      maxTimer: 20
    };
    try { Sfx.playTone(250, 'sine', 0.09, 0.06, 170); } catch (_) {}
    return false;
  }

  jump(isSpring = false, game = null) {
    const combo = game ? game.combo : 0;
    if (isSpring) {
      this.vy = GAME_CONFIG.springForce;
      this.onGround = false;
      this.jumpsLeft = 1;
      this.capeUsedThisAir = false;
      this.capeGrapple = null;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.scaleX = 0.72;
      this.scaleY = 1.35;
      Sfx.spring();
      return true;
    }

    if (this.onGround || this.coyoteTimer > 0) {
      const wasCoyote = !this.onGround && this.coyoteTimer > 0;
      this.vy = GAME_CONFIG.jumpForce * (this.perks.jumpMult || 1.0);
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.jumpsLeft = 1;
      this.capeUsedThisAir = false;
      this.capeGrapple = null;
      this.scaleX = 0.8;
      this.scaleY = 1.25;
      Sfx.jump(combo);
      if (game) {
        this.spawnJumpParticles(game, false);
        if (wasCoyote) {
          game.floatingTexts.push(new FloatingText(this.x + this.w / 2, this.y, 'COYOTE!', '#80ffdb'));
        }
      }
      return true;
    }

    if (this.jumpsLeft > 0) {
      if (this.wallCling !== 0) {
        this.vx = -this.wallCling * 5.2;
        this.facing = -this.wallCling;
        this.wallCling = 0;
      }
      this.vy = GAME_CONFIG.jumpForce * 0.94 * (this.perks.jumpMult || 1.0);
      this.jumpsLeft--;
      this.jumpBufferTimer = 0;
      this.scaleX = 0.78;
      this.scaleY = 1.28;
      Sfx.doubleJump(combo);
      if (game) {
        this.spawnJumpParticles(game, true);
        game.trails.push(new JumpTrail(this.x, this.y, this.w, this.h, this.char.aura || '#00e5ff', this.angle, this.scaleX, this.scaleY));
      }
      return true;
    }
    return false;
  }

  spawnJumpParticles(game, isDouble = false) {
    const count = isDouble ? 10 : 6;
    const col = isDouble ? (this.char.aura || '#00e5ff') : '#cfd8dc';
    for (let i = 0; i < count; i++) {
      game.particles.push(
        new Particle(
          this.x + this.w / 2 + (Math.random() - 0.5) * 18,
          this.y + this.h,
          (Math.random() - 0.5) * 4.2,
          Math.random() * 2.4 + 0.4,
          col,
          isDouble ? 6 : 5,
          22,
          isDouble ? 'star' : 'square'
        )
      );
    }
  }

  update(keys, game) {
    const biome = game ? game.currentBiome : BIOMES[0];

    // Pelerin tutunma / kavisli sallanma animasyonu (A2->B2, A->B ve ortadan sallanma)
    if (this.capeGrapple && this.capeGrapple.mode === 'pull') {
      const g = this.capeGrapple;
      if (this.invulnTimer > 0) this.invulnTimer--;
      if (this.jetpackTimer > 0) this.jetpackTimer--;
      if (this.magnetTimer > 0) this.magnetTimer--;
      // Kayan/hareket eden bloklarda pelerin ucu ve iniş hedefi bloka yapışık hareket eder
      if (g.platform) {
        const pdx = g.platform.x - g.platStartX;
        const pdy = g.platform.y - g.platStartY;
        g.targetX = g.anchorBaseX + pdx;
        g.targetY = g.anchorBaseY + pdy;
        g.cp1X = Math.max(6, Math.min(W - this.w - 6, g.cp1BaseX + pdx));
        g.cp2X = Math.max(6, Math.min(W - this.w - 6, g.cp2BaseX + pdx));
        g.releaseX = Math.max(4, Math.min(W - this.w - 4, g.releaseBaseX + pdx));
        g.releaseY = g.releaseBaseY + pdy;
        g.landY = g.platform.y - this.h;
      }
      g.timer--;
      const elapsed = g.maxTimer - g.timer;
      if (elapsed <= g.latchFrames) {
        // 1. Faz: pelerin kavisli şekilde kenara uzanıp tutunur
        const t = elapsed / g.latchFrames;
        const ease = 1 - Math.pow(1 - t, 2);
        const sx = this.x + this.w / 2;
        const sy = this.y + 14;
        g.tipX = sx + (g.targetX - sx) * ease;
        g.tipY = sy + (g.targetY - sy) * ease;
        this.scaleX = 0.88;
        this.scaleY = 1.15;
        this.angle = -g.side * 0.14 * t;
      } else {
        // 2. Faz: kübik Bézier yayı boyunca dışarıdan kavisle bloğun üstüne sallanış
        const rawT = Math.min(1, (elapsed - g.latchFrames) / g.swingFrames);
        const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
        const u = 1 - t;
        this.prevY = this.y;
        this.x = (u * u * u) * g.startX + (3 * u * u * t) * g.cp1X + (3 * u * t * t) * g.cp2X + (t * t * t) * g.releaseX;
        this.y = (u * u * u) * g.startY + (3 * u * u * t) * g.cp1Y + (3 * u * t * t) * g.cp2Y + (t * t * t) * g.releaseY;
        g.tipX = g.targetX;
        g.tipY = g.targetY;
        this.scaleX = 0.92 + Math.sin(rawT * Math.PI) * 0.1;
        this.scaleY = 1.1 - Math.sin(rawT * Math.PI) * 0.1;
        this.angle = g.side * Math.sin(rawT * Math.PI) * 0.24;
      }
      this.updateScarf(game ? game.tickCount : 0);
      if (g.timer <= 0) {
        // 3. Faz: bloğun hemen üstünde bırak -> hafif yumuşak düşüşle iner
        this.x = g.releaseX;
        this.y = g.releaseY;
        this.prevY = this.y;
        this.vx = (g.platform && typeof g.platform.vx === 'number' ? g.platform.vx * 0.65 : 0) - g.side * 0.6;
        this.vy = 1.2;
        this.angle = 0;
        this.onGround = false;
        this.jumpsLeft = 1;
        this.capeGrapple = null;
        if (game) {
          for (let i = 0; i < 6; i++) {
            game.particles.push(new Particle(g.targetX, g.targetY, (Math.random() - 0.5) * 3, -Math.random() * 1.6, this.perks.scarfColor || '#38bdf8', 4, 14, 'square'));
          }
        }
      }
      return;
    }

    if (this.invulnTimer > 0) this.invulnTimer--;
    if (this.jetpackTimer > 0) {
      this.jetpackTimer--;
      // Son 1.5 saniye uyarı bip sesi
      if (this.jetpackTimer <= GAME_CONFIG.powerupWarningFrames && this.jetpackTimer > 0 && this.jetpackTimer % 28 === 0) {
        Sfx.warning();
      }
    }
    if (this.magnetTimer > 0) {
      this.magnetTimer--;
      if (this.magnetTimer <= GAME_CONFIG.powerupWarningFrames && this.magnetTimer > 0 && this.magnetTimer % 30 === 0 && this.jetpackTimer <= 0) {
        Sfx.warning();
      }
    }
    if (this.coyoteTimer > 0) this.coyoteTimer--;
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer--;

    this.scaleX += (1 - this.scaleX) * 0.18;
    this.scaleY += (1 - this.scaleY) * 0.18;

    const accel = GAME_CONFIG.accel * (this.perks.speedMult || 1.0);
    if (keys.left) {
      this.vx -= accel;
      this.facing = -1;
    }
    if (keys.right) {
      this.vx += accel;
      this.facing = 1;
    }

    if (biome && biome.windStrength > 0 && game) {
      this.vx += game.windDir * biome.windStrength;
    }

    if (!keys.left && !keys.right) {
      const fric = this.onIce ? 0.96 : GAME_CONFIG.friction;
      this.vx *= fric;
      if (Math.abs(this.vx) < 0.08) this.vx = 0;
    }

    const baseMax = GAME_CONFIG.maxSpeed * (this.perks.speedMult || 1.0);
    const maxSpd = game && game.feverTimer > 0 ? baseMax * 1.15 : baseMax;
    if (this.vx > maxSpd) this.vx = maxSpd;
    if (this.vx < -maxSpd) this.vx = -maxSpd;

    if (this.jetpackTimer > 0) {
      this.vy = -12.2;
      this.jumpsLeft = 2;
      if (game && game.tickCount % 2 === 0) {
        game.particles.push(
          new Particle(
            this.x + this.w / 2 + (Math.random() - 0.5) * 10,
            this.y + this.h,
            (Math.random() - 0.5) * 2.5,
            3.5 + Math.random() * 2,
            Math.random() < 0.5 ? '#ff5722' : '#ffeb3b',
            7,
            16,
            'flame'
          )
        );
        game.trails.push(new JumpTrail(this.x, this.y, this.w, this.h, '#ff9100', this.angle, this.scaleX, this.scaleY));
      }
    } else {
      const gravMult = biome && biome.gravityMult ? biome.gravityMult : 1.0;
      this.vy += GAME_CONFIG.gravity * gravMult;
      if (this.vy > 14.5) this.vy = 14.5;
    }

    if (game && (this.vy < -10.5 || game.feverTimer > 0) && game.tickCount % 3 === 0) {
      const trailCol = game.feverTimer > 0 ? '#ff3d00' : (this.char.aura || '#7c4dff');
      game.trails.push(new JumpTrail(this.x, this.y, this.w, this.h, trailCol, this.angle, this.scaleX, this.scaleY));
    }

    this.prevY = this.y;
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < -this.w * 0.5) {
      this.x = W - this.w * 0.5;
      // Pelerini geçtiği taraftaki en yakın duvara kısa mesafede uzat
      this.scarfNodes.forEach((n, i) => { n.x = W - 4 - i * 16; });
    } else if (this.x > W - this.w * 0.5) {
      this.x = -this.w * 0.5;
      this.scarfNodes.forEach((n, i) => { n.x = 4 + i * 16; });
    }

    // Pelerinle duvara tutunma (Wall-Cling / yavaş kayma + duvar zıplaması)
    this.wallCling = 0;
    if (!this.onGround && this.jetpackTimer <= 0 && this.vy > 0.4) {
      if (this.x <= 8 && keys.left) {
        this.wallCling = -1;
        this.vy = Math.min(this.vy, 1.95);
        this.jumpsLeft = Math.max(this.jumpsLeft, 1);
      } else if (this.x + this.w >= W - 8 && keys.right) {
        this.wallCling = 1;
        this.vy = Math.min(this.vy, 1.95);
        this.jumpsLeft = Math.max(this.jumpsLeft, 1);
      }
      if (this.wallCling !== 0 && game && game.tickCount % 5 === 0) {
        game.particles.push(new Particle(
          this.wallCling < 0 ? 4 : W - 4,
          this.y + this.h * 0.5,
          -this.wallCling * 1.4,
          -0.6,
          this.perks.scarfColor || '#ff4757',
          4, 14, 'square'
        ));
      }
    }

    const targetAngle = Math.max(-0.22, Math.min(0.22, this.vx * 0.026));
    this.angle += (targetAngle - this.angle) * 0.25;

    this.updateScarf(game ? game.tickCount : 0);

    if (this.capeGrapple && this.capeGrapple.mode === 'miss') {
      const g = this.capeGrapple;
      g.timer--;
      const elapsed = g.maxTimer - g.timer;
      const cx = this.x + this.w / 2;
      const cy = this.y + 14;
      let ext = 0;
      if (elapsed <= 6) ext = elapsed / 6;
      else if (elapsed <= 11) ext = 1;
      else ext = Math.max(0, 1 - (elapsed - 11) / 7);
      g.tipX = cx + g.dirX * g.reach * ext;
      g.tipY = cy + g.dirY * g.reach * ext;
      if (g.timer <= 0) this.capeGrapple = null;
    }

    if (this.jumpBufferTimer > 0 && (this.onGround || this.coyoteTimer > 0)) {
      this.jump(false, game);
    }
  }

  updateScarf(tick = 0) {
    const anchorX = this.wallCling !== 0
      ? (this.wallCling < 0 ? 4 : W - 4)
      : (this.x + this.w / 2 - this.facing * 7);
    const anchorY = this.y + (this.wallCling !== 0 ? 14 : 19);
    this.scarfNodes[0].x = anchorX;
    this.scarfNodes[0].y = anchorY;

    for (let i = 1; i < this.scarfNodes.length; i++) {
      const prev = this.scarfNodes[i - 1];
      const curr = this.scarfNodes[i];
      const waveX = Math.sin(tick * 0.22 + i * 0.95) * 3.2;
      const targetX = prev.x - this.facing * 5.2 + waveX;
      const targetY = prev.y + 4.8 - Math.max(-3.5, Math.min(3.5, this.vy * 0.14));
      curr.x += (targetX - curr.x) * 0.28;
      curr.y += (targetY - curr.y) * 0.34;

    }
  }

  drawSprite(ctx, cx, cy, tick = 0, feverActive = false) {
    const ch = this.char || CHARACTERS[0];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.angle);
    ctx.scale(this.scaleX, this.scaleY);

    const hw = this.w / 2;
    const hh = this.h / 2;

    // Fever aurası (sadece Alev Modu aktifken)
    const auraCol = feverActive ? '#ff3d00' : null;
    if (auraCol) {
      ctx.save();
      ctx.strokeStyle = auraCol;
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.28 + Math.sin(tick * 0.18) * 0.10;
      ctx.beginPath();
      ctx.arc(0, 0, 29 + Math.sin(tick * 0.14) * 2.5, tick * 0.05, tick * 0.05 + Math.PI * 1.4);
      ctx.stroke();
      if (ch.aura2) {
        ctx.strokeStyle = ch.aura2;
        ctx.beginPath();
        ctx.arc(0, 0, 33, -tick * 0.06, -tick * 0.06 + Math.PI * 1.2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Jetpack sırt ünitesi (son 1.5s yanıp söner)
    if (this.jetpackTimer > 0) {
      const warnBlink = this.jetpackTimer <= GAME_CONFIG.powerupWarningFrames && Math.floor(tick / 4) % 2 === 0;
      ctx.fillStyle = warnBlink ? '#ffff00' : '#ef4444';
      ctx.fillRect(this.facing > 0 ? -hw - 8 : hw, -6, 8, 22);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(this.facing > 0 ? -hw - 6 : hw + 2, -4, 4, 14);
    }


    // Uzun palto (Evrim 8–10)
    if (ch.coat) {
      ctx.fillStyle = ch.shirt;
      ctx.fillRect(-hw + 1, -6, this.w - 2, hh - 2);
      if (ch.trim) {
        ctx.fillStyle = ch.trim;
        ctx.fillRect(-hw + 1, -4, 2, hh - 4);
        ctx.fillRect(hw - 3, -4, 2, hh - 4);
        ctx.fillRect(-hw + 1, hh - 9, this.w - 2, 2);
      }
    }

    // Ayakkabılar
    ctx.fillStyle = ch.shoes || '#00bcd4';
    ctx.fillRect(-hw + 4, hh - 9, 12, 9);
    ctx.fillRect(hw - 16, hh - 9, 12, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(-hw + 4, hh - 3, 12, 2);
    ctx.fillRect(hw - 16, hh - 3, 12, 2);

    // Pantolon
    ctx.fillStyle = ch.pants || '#1e88e5';
    ctx.fillRect(-hw + 4, 6, this.w - 8, hh - 14);
    if (ch.stripe) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-hw + 4, 9, 3, 10);
      ctx.fillRect(hw - 7, 9, 3, 10);
    }

    // Üst gövde / Hoodie (karaktere özel tişört rengi)
    const customShirt = this.charStyle && this.charStyle.shirt && this.charStyle.shirt !== 'default'
      ? (STYLE_SHIRTS.find((s) => s.id === this.charStyle.shirt) || {}).color
      : null;
    ctx.fillStyle = customShirt || ch.shirt || '#ff5252';
    ctx.fillRect(-hw + 3, -8, this.w - 6, 17);
    if (ch.hoodie) {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(-2, -6, 2, 13);
      ctx.fillRect(3, -6, 2, 13);
    }
    if (ch.trim) {
      ctx.fillStyle = ch.trim;
      ctx.fillRect(-hw + 4, -5, this.w - 8, 2);
    }

    // Yüz
    ctx.fillStyle = '#ffe0b2';
    ctx.fillRect(-hw + 5, -hh + 7, this.w - 10, 15);

    // Ninja maske (Evrim 6–10)
    if (ch.mask) {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-hw + 5, -hh + 15, this.w - 10, 8);
      if (ch.trim) {
        ctx.fillStyle = ch.trim;
        ctx.fillRect(-hw + 5, -hh + 21, this.w - 10, 2);
      }
    } else {
      // Yanak kızarıklığı
      ctx.fillStyle = '#ff8a80';
      ctx.fillRect(-9 + this.facing * 2, -hh + 17, 3, 2);
      ctx.fillRect(8 + this.facing * 2, -hh + 17, 3, 2);
    }

    // Gözler
    const eyeShift = this.facing * 2.5;
    ctx.fillStyle = ch.eyes || '#111111';
    const eyeH = this.jetpackTimer > 0 ? 6 : 4;
    ctx.fillRect(-6 + eyeShift, -hh + 11, 4, eyeH);
    ctx.fillRect(4 + eyeShift, -hh + 11, 4, eyeH);

    // Saç (Klasik vs Dağınık/Spiky)
    ctx.fillStyle = ch.hair || '#5d4037';
    ctx.fillRect(-hw + 3, -hh + 2, this.w - 6, 7);
    if (ch.spikyHair) {
      ctx.fillRect(-hw + 1, -hh, 7, 5);
      ctx.fillRect(-5, -hh - 3, 9, 6);
      ctx.fillRect(6, -hh - 1, 9, 5);
      ctx.fillRect(hw - 6, -hh + 4, 5, 5);
      ctx.fillRect(-hw, -hh + 4, 5, 5);
    }

    // Kulaklık (Evrim 5, 7, 8)
    if (ch.headphones) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-hw, -hh + 9, 5, 10);
      ctx.fillRect(hw - 5, -hh + 9, 5, 10);
      ctx.fillStyle = '#111111';
      ctx.fillRect(-hw + 2, -hh + 2, this.w - 4, 2);
    }

    // Karaktere özel şapka / taç
    const hatSel = (this.charStyle && this.charStyle.hat) || 'default';
    if (hatSel === 'cap') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-hw + 3, -hh - 2, this.w - 6, 7);
      ctx.fillRect(this.facing > 0 ? -hw + 3 : -hw - 4, -hh + 3, this.w + 2, 3);
    } else if (hatSel === 'wizard') {
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(-hw + 1, -hh + 2, this.w - 2, 4);
      ctx.fillRect(-hw + 7, -hh - 7, this.w - 14, 9);
      ctx.fillRect(-4, -hh - 13, 8, 6);
    } else if (hatSel === 'crown_gold' || hatSel === 'crown_red' || hatSel === 'crown_purple' || (hatSel === 'default' && ch.crown)) {
      const cCol = hatSel === 'crown_gold' ? '#ffd700' : (hatSel === 'crown_red' ? '#ff3b5c' : (hatSel === 'crown_purple' ? '#c084fc' : ch.crown));
      ctx.fillStyle = cCol;
      ctx.fillRect(-10, -hh - 9, 20, 6);
      ctx.fillRect(-10, -hh - 14, 5, 5);
      ctx.fillRect(-2, -hh - 16, 5, 7);
      ctx.fillRect(5, -hh - 14, 5, 5);
    }

    ctx.restore();

    // 5. karakterden sonrası için özel renkli dönen koruma çemberi (700m'de bir yenilenir!)
    if (this.auraShieldActive) {
      ctx.save();
      ctx.strokeStyle = this.auraRingColor || '#38bdf8';
      ctx.lineWidth = 3;
      const rot = tick * 0.055;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, 37, rot + i * ((Math.PI * 2) / 3), rot + i * ((Math.PI * 2) / 3) + 1.35);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Kalkan çemberi
    if (this.shield) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#00e5ff';
      ctx.shadowBlur = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 33 + Math.sin(tick * 0.16) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  draw(ctx, camY, game) {
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer / 3) % 2 === 1) return;

    const sy = Math.round(this.y - camY);
    const tick = game ? game.tickCount : 0;

    // Prosedürel atkı
    ctx.save();
    ctx.strokeStyle = this.perks.scarfColor || '#ff4757';
    ctx.lineCap = 'round';
    for (let i = 1; i < this.scarfNodes.length; i++) {
      ctx.lineWidth = Math.max(3, 8 - i * 1.1);
      ctx.beginPath();
      ctx.moveTo(this.scarfNodes[i - 1].x, this.scarfNodes[i - 1].y - camY);
      ctx.lineTo(this.scarfNodes[i].x, this.scarfNodes[i].y - camY);
      ctx.stroke();
    }
    ctx.restore();

    // 3. basış pelerin uzatma / kavisli tutunma çizgisi
    if (this.capeGrapple) {
      const g = this.capeGrapple;
      const sx0 = this.x + this.w / 2;
      const sy0 = sy + 14;
      const tx = g.tipX;
      const ty = g.tipY - camY;
      const midX = (sx0 + tx) * 0.5 + (g.side || this.facing) * (g.mode === 'pull' ? 14 : 6);
      const midY = (sy0 + ty) * 0.5 + (g.mode === 'pull' ? -12 : 4);
      ctx.save();
      ctx.strokeStyle = this.perks.scarfColor || '#ff4757';
      ctx.lineWidth = g.mode === 'pull' ? 6 : 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.quadraticCurveTo(midX, midY, tx, ty);
      ctx.stroke();
      // Uç tutuş düğümü
      ctx.fillStyle = g.mode === 'pull' ? '#fef08a' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(tx, ty, g.mode === 'pull' ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    this.drawSprite(ctx, this.x + this.w / 2, sy + this.h / 2, tick, Boolean(game && game.feverTimer > 0));

    // Mıknatıs halkası (son 1.5s yanıp söner)
    if (this.magnetTimer > 0) {
      const warn = this.magnetTimer <= GAME_CONFIG.powerupWarningFrames && Math.floor(tick / 4) % 2 === 0;
      ctx.save();
      ctx.strokeStyle = warn ? 'rgba(255, 255, 0, 0.9)' : 'rgba(255, 82, 82, 0.6)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x + this.w / 2, sy + this.h / 2, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}
