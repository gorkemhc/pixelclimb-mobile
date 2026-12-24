// js/player.js — Akıcı Oyuncu Fiziği, Coyote Time, Jump Buffer, Çift Zıplama ve Prosedürel Atkı
class Player {
  constructor(x, y) {
    this.w = GAME_CONFIG.playerWidth;
    this.h = GAME_CONFIG.playerHeight;
    this.reset(x, y);
  }

  syncEquipment() {
    const prof = Storage.profile();
    this.equipped = Object.assign({}, prof.equipped);
    this.perks = getEquippedPerks(this.equipped);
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

    this.health = GAME_CONFIG.maxHealth;
    this.invulnTimer = 0;
    this.jetpackTimer = 0;
    this.magnetTimer = 0;
    this.shield = false;

    this.syncEquipment();
    if (this.perks.startWithShield) {
      this.shield = true;
    }

    this.scarfNodes = [];
    for (let i = 0; i < 5; i++) {
      this.scarfNodes.push({ x: this.x + this.w / 2, y: this.y + 18 });
    }
  }

  requestJump() {
    this.jumpBufferTimer = GAME_CONFIG.jumpBufferFrames;
  }

  jump(isSpring = false, game = null) {
    const combo = game ? game.combo : 0;
    if (isSpring) {
      this.vy = GAME_CONFIG.springForce * (this.perks.springMult || 1.0);
      this.jumpsLeft = 2;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.scaleX = 0.72;
      this.scaleY = 1.35;
      Sfx.spring();
      return true;
    }

    if (this.onGround || this.coyoteTimer > 0) {
      const wasCoyote = !this.onGround && this.coyoteTimer > 0;
      this.vy = GAME_CONFIG.jumpForce * (this.perks.jumpForceMult || 1.0);
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.jumpsLeft = 1;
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
      this.vy = GAME_CONFIG.jumpForce * 0.94 * (this.perks.doubleJumpMult || 1.0) * (this.perks.jumpForceMult || 1.0);
      this.jumpsLeft--;
      this.jumpBufferTimer = 0;
      this.scaleX = 0.78;
      this.scaleY = 1.28;
      Sfx.doubleJump(combo);
      if (game) {
        this.spawnJumpParticles(game, true);
        game.trails.push(
          new JumpTrail(this.x, this.y, this.w, this.h, '#00e5ff', this.angle, this.scaleX, this.scaleY)
        );
      }
      return true;
    }

    return false;
  }

  spawnJumpParticles(game, isDouble = false) {
    const count = isDouble ? 10 : 6;
    const shape = this.perks.trailType === 'star' ? 'star' : (this.perks.trailType === 'ice' ? 'ice' : 'square');
    const col = this.perks.trailType === 'star'
      ? '#ce93d8'
      : (this.perks.trailType === 'crown' ? '#ffd700' : (isDouble ? '#00e5ff' : '#cfd8dc'));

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
          shape
        )
      );
    }
  }

  update(keys, game) {
    const biome = game ? game.currentBiome : BIOMES[0];

    if (this.invulnTimer > 0) this.invulnTimer--;
    if (this.jetpackTimer > 0) this.jetpackTimer--;
    if (this.magnetTimer > 0) this.magnetTimer--;
    if (this.coyoteTimer > 0) this.coyoteTimer--;
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer--;

    this.scaleX += (1 - this.scaleX) * 0.18;
    this.scaleY += (1 - this.scaleY) * 0.18;

    const accel = GAME_CONFIG.accel * (this.perks.accelMult || 1.0);
    if (keys.left) {
      this.vx -= accel;
      this.facing = -1;
    }
    if (keys.right) {
      this.vx += accel;
      this.facing = 1;
    }

    if (biome && biome.windStrength > 0 && game) {
      const resist = 1 - (this.perks.windResist || 0);
      this.vx += game.windDir * biome.windStrength * resist;
    }

    if (!keys.left && !keys.right) {
      const baseIceFriction = 0.96 - (this.perks.iceGrip || 0) * 0.18;
      const fric = this.onIce ? baseIceFriction : GAME_CONFIG.friction;
      this.vx *= fric;
      if (Math.abs(this.vx) < 0.08) this.vx = 0;
    }

    const maxSpd = game && game.feverTimer > 0 ? GAME_CONFIG.maxSpeed * 1.15 : GAME_CONFIG.maxSpeed;
    if (this.vx > maxSpd) this.vx = maxSpd;
    if (this.vx < -maxSpd) this.vx = -maxSpd;

    if (this.jetpackTimer > 0) {
      this.vy = -12.0;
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
        game.trails.push(
          new JumpTrail(this.x, this.y, this.w, this.h, '#ff9100', this.angle, this.scaleX, this.scaleY)
        );
      }
    } else {
      const gravMult = biome && biome.gravityMult ? biome.gravityMult : 1.0;
      this.vy += GAME_CONFIG.gravity * gravMult;
      if (this.vy > 14.5) this.vy = 14.5;
    }

    if (game && (this.vy < -10.5 || game.feverTimer > 0) && game.tickCount % 3 === 0) {
      const trailCol = game.feverTimer > 0 ? '#ff3d00' : '#7c4dff';
      game.trails.push(
        new JumpTrail(this.x, this.y, this.w, this.h, trailCol, this.angle, this.scaleX, this.scaleY)
      );
    }

    this.prevY = this.y;
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < -this.w * 0.5) {
      this.x = W - this.w * 0.5;
    } else if (this.x > W - this.w * 0.5) {
      this.x = -this.w * 0.5;
    }

    const targetAngle = Math.max(-0.22, Math.min(0.22, this.vx * 0.026));
    this.angle += (targetAngle - this.angle) * 0.25;

    this.updateScarf(game ? game.tickCount : 0);

    if (this.jumpBufferTimer > 0 && (this.onGround || this.coyoteTimer > 0)) {
      this.jump(false, game);
    }
  }

  updateScarf(tick = 0) {
    const anchorX = this.x + this.w / 2 - this.facing * 6;
    const anchorY = this.y + 18;
    this.scarfNodes[0].x = anchorX;
    this.scarfNodes[0].y = anchorY;

    for (let i = 1; i < this.scarfNodes.length; i++) {
      const prev = this.scarfNodes[i - 1];
      const curr = this.scarfNodes[i];
      const wave = Math.sin(tick * 0.24 + i * 0.9) * 1.8;
      curr.x += (prev.x - this.facing * 7 - curr.x) * 0.42;
      curr.y += (prev.y + 3 + wave - this.vy * 0.25 - curr.y) * 0.42;
    }
  }

  drawSprite(ctx, cx, cy, tick = 0, feverActive = false) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.angle);
    ctx.scale(this.scaleX, this.scaleY);

    const hw = this.w / 2;
    const hh = this.h / 2;

    if (feverActive) {
      ctx.shadowColor = '#ff3d00';
      ctx.shadowBlur = 16;
    }

    if (this.jetpackTimer > 0) {
      ctx.fillStyle = '#ff7043';
      ctx.fillRect(this.facing > 0 ? -hw - 7 : hw - 1, -4, 8, 20);
    }

    const shoeItem = cosmeticFor(this.equipped.shoes);
    ctx.fillStyle = shoeItem ? shoeItem.color : '#37474f';
    ctx.fillRect(-hw + 4, hh - 9, 12, 9);
    ctx.fillRect(hw - 16, hh - 9, 12, 9);

    const bottomItem = cosmeticFor(this.equipped.bottom);
    ctx.fillStyle = bottomItem ? bottomItem.color : '#1e88e5';
    ctx.fillRect(-hw + 4, 6, this.w - 8, hh - 14);

    const topItem = cosmeticFor(this.equipped.top);
    ctx.fillStyle = topItem ? topItem.color : '#ff5252';
    ctx.fillRect(-hw + 3, -8, this.w - 6, 18);

    ctx.fillStyle = '#ffe0b2';
    ctx.fillRect(-hw + 5, -hh + 6, this.w - 10, 16);

    const eyeShift = this.facing * 3;
    ctx.fillStyle = '#111111';
    const eyeH = this.jetpackTimer > 0 ? 6 : 4;
    ctx.fillRect(-6 + eyeShift, -hh + 11, 4, eyeH);
    ctx.fillRect(4 + eyeShift, -hh + 11, 4, eyeH);

    ctx.fillStyle = '#ff8a80';
    ctx.fillRect(-9 + eyeShift, -hh + 16, 3, 2);
    ctx.fillRect(8 + eyeShift, -hh + 16, 3, 2);

    const hatItem = cosmeticFor(this.equipped.hat);
    if (hatItem) {
      ctx.fillStyle = hatItem.color;
      if (hatItem.id === 'hat_crown') {
        ctx.fillRect(-hw + 4, -hh, this.w - 8, 7);
        ctx.fillRect(-hw + 4, -hh - 5, 6, 5);
        ctx.fillRect(-3, -hh - 7, 6, 7);
        ctx.fillRect(hw - 10, -hh - 5, 6, 5);
      } else if (hatItem.id === 'hat_wizard') {
        ctx.fillRect(-hw + 1, -hh + 3, this.w - 2, 4);
        ctx.fillRect(-hw + 7, -hh - 6, this.w - 14, 9);
        ctx.fillRect(-4, -hh - 12, 8, 6);
      } else {
        ctx.fillRect(-hw + 3, -hh + 1, this.w - 6, 6);
        ctx.fillRect(this.facing > 0 ? -hw + 3 : -hw - 2, -hh + 5, this.w, 3);
      }
    } else {
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(-hw + 4, -hh + 3, this.w - 8, 5);
    }

    ctx.restore();

    if (this.shield) {
      ctx.save();
      ctx.strokeStyle = '#4fc3f7';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00e5ff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, 32 + Math.sin(tick * 0.16) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  draw(ctx, camY, game) {
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer / 3) % 2 === 1) {
      return;
    }

    const sy = Math.round(this.y - camY);
    const tick = game ? game.tickCount : 0;

    ctx.save();
    ctx.strokeStyle = this.perks.scarfColor || '#ff4757';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < this.scarfNodes.length; i++) {
      const nx = this.scarfNodes[i].x;
      const ny = this.scarfNodes[i].y - camY;
      if (i === 0) ctx.moveTo(nx, ny);
      else ctx.lineTo(nx, ny);
    }
    ctx.stroke();
    ctx.restore();

    this.drawSprite(ctx, this.x + this.w / 2, sy + this.h / 2, tick, Boolean(game && game.feverTimer > 0));

    if (this.magnetTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 82, 82, 0.55)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x + this.w / 2, sy + this.h / 2, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}
