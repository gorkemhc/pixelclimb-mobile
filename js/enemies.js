// js/enemies.js — 4 Düşman Tipi (Kuş, Slime, Atılgan Yarasa, Dikenli) ve Biyom Muhafızı Mini-Boss
class BossProjectile {
  constructor(x, y, vx, vy) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.r = 7;
    this.active = true;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.08;
  }

  draw(ctx, camY) {
    if (!this.active) return;
    const sy = this.y - camY;
    if (sy < -30 || sy > H + 40) return;
    ctx.save();
    ctx.shadowColor = '#ff1744';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ff1744';
    ctx.fillRect(this.x - 6, sy - 6, 12, 12);
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(this.x - 3, sy - 3, 6, 6);
    ctx.restore();
  }
}

class Enemy {
  constructor(x, y, type = 'bird', bounds = null, tier = 1) {
    this.x = x;
    this.y = y;
    this.type = type; // 'bird' | 'slime' | 'bat' | 'spiky' | 'guardian'
    this.dead = false;
    this.tick = Math.random() * 60;
    this.hurtTimer = 0;

    if (type === 'bird') {
      this.w = 36;
      this.h = 30;
      this.vx = Math.random() < 0.5 ? 2.4 : -2.4;
      this.minX = 24;
      this.maxX = W - 60;
      this.hp = 1;
    } else if (type === 'slime') {
      this.w = 30;
      this.h = 24;
      this.vx = Math.random() < 0.5 ? 1.8 : -1.8;
      this.minX = bounds ? bounds.minX : Math.max(16, x - 40);
      this.maxX = bounds ? bounds.maxX : Math.min(W - 46, x + 40);
      this.hp = 1;
    } else if (type === 'bat') {
      this.w = 34;
      this.h = 26;
      this.vx = Math.random() < 0.5 ? 2.0 : -2.0;
      this.minX = 24;
      this.maxX = W - 58;
      this.swoopCooldown = 90;
      this.alertTimer = 0;
      this.hp = 1;
    } else if (type === 'spiky') {
      this.w = 32;
      this.h = 26;
      this.vx = Math.random() < 0.5 ? 1.5 : -1.5;
      this.minX = bounds ? bounds.minX : Math.max(16, x - 40);
      this.maxX = bounds ? bounds.maxX : Math.min(W - 48, x + 40);
      this.hp = 1;
    } else if (type === 'guardian') {
      this.w = 68;
      this.h = 50;
      this.tier = Math.max(1, tier);
      this.vx = 2.4 + Math.min(1.6, this.tier * 0.25);
      this.minX = 40;
      this.maxX = W - 108;
      this.hp = 2 + Math.min(4, this.tier);
      this.maxHp = this.hp;
      this.attackTimer = 90;
    }
  }

  update(player, game) {
    if (this.dead) return;
    this.tick += 0.16;

    if (this.hurtTimer > 0) this.hurtTimer--;

    this.x += this.vx;
    if (this.x <= this.minX) {
      this.x = this.minX;
      this.vx = Math.abs(this.vx);
    } else if (this.x >= this.maxX) {
      this.x = this.maxX;
      this.vx = -Math.abs(this.vx);
    }

    if (this.type === 'bat' && player) {
      if (this.swoopCooldown > 0) this.swoopCooldown--;
      const dx = (player.x + player.w / 2) - (this.x + this.w / 2);
      const dy = (player.y + player.h / 2) - (this.y + this.h / 2);
      const dist = Math.hypot(dx, dy);
      if (dist < 190 && this.swoopCooldown === 0) {
        this.alertTimer = 22;
        this.vx = dx > 0 ? 4.4 : -4.4;
        this.swoopCooldown = 110;
      }
      if (this.alertTimer > 0) this.alertTimer--;
    }

    if (this.type === 'guardian' && game) {
      this.y = game.camY + 62 + Math.sin(this.tick * 0.5) * 14;
      this.attackTimer--;
      if (this.attackTimer <= 0) {
        this.attackTimer = Math.max(58, 92 - this.tier * 6);
        if (game.projectiles) {
          const cx = this.x + this.w / 2;
          const cy = this.y + this.h;
          const count = this.tier >= 2 ? 2 : 1;
          for (let i = 0; i < count; i++) {
            const spread = count === 1 ? (Math.random() - 0.5) * 1.6 : (i === 0 ? -1.4 : 1.4);
            game.projectiles.push(new BossProjectile(cx, cy, spread, 3.3));
          }
        }
      }
    }
  }

  draw(ctx, camY) {
    if (this.dead) return;
    const sy = Math.round(this.y - camY);
    if (sy < -80 || sy > H + 80) return;

    ctx.save();
    if (this.type === 'bird') {
      const wingY = Math.sin(this.tick * 2) > 0 ? -5 : 4;
      ctx.fillStyle = '#8e24aa';
      ctx.fillRect(this.x + 6, sy + 6, 24, 18);
      ctx.fillStyle = '#ba68c8';
      ctx.fillRect(this.x + 10, sy + 8 + wingY, 14, 10);
      const dir = this.vx >= 0 ? 1 : -1;
      ctx.fillStyle = '#ffb300';
      ctx.fillRect(dir > 0 ? this.x + 30 : this.x, sy + 12, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(dir > 0 ? this.x + 22 : this.x + 8, sy + 9, 5, 5);
      ctx.fillStyle = '#111111';
      ctx.fillRect(dir > 0 ? this.x + 24 : this.x + 9, sy + 10, 3, 3);
    } else if (this.type === 'slime') {
      const squash = Math.sin(this.tick * 1.5) * 2;
      ctx.fillStyle = '#00c853';
      ctx.fillRect(this.x - squash, sy + 4 + squash, this.w + squash * 2, this.h - 4 - squash);
      ctx.fillStyle = '#69f0ae';
      ctx.fillRect(this.x + 4, sy + 6 + squash, this.w - 8, 6);
      ctx.fillStyle = '#1b5e20';
      ctx.fillRect(this.x + 6, sy + 12, 4, 5);
      ctx.fillRect(this.x + 20, sy + 12, 4, 5);
    } else if (this.type === 'bat') {
      const wing = Math.sin(this.tick * 2.6) * 6;
      ctx.fillStyle = '#37474f';
      ctx.fillRect(this.x + 9, sy + 6, 16, 16);
      ctx.fillStyle = '#546e7a';
      ctx.fillRect(this.x, sy + 6 + wing, 9, 10);
      ctx.fillRect(this.x + 25, sy + 6 + wing, 9, 10);
      ctx.fillStyle = '#ff1744';
      ctx.fillRect(this.x + 12, sy + 11, 3, 3);
      ctx.fillRect(this.x + 19, sy + 11, 3, 3);
      if (this.alertTimer > 0) {
        ctx.fillStyle = '#ffeb3b';
        ctx.font = 'bold 12px "Press Start 2P", monospace';
        ctx.fillText('!', this.x + 14, sy - 4);
      }
    } else if (this.type === 'spiky') {
      ctx.fillStyle = '#b71c1c';
      ctx.fillRect(this.x + 2, sy + 8, this.w - 4, this.h - 8);
      ctx.fillStyle = '#eceff1';
      for (let i = 4; i < this.w - 6; i += 8) {
        ctx.fillRect(this.x + i, sy + 1, 5, 7);
      }
      ctx.fillStyle = '#ffeb3b';
      ctx.fillRect(this.x + 8, sy + 14, 4, 4);
      ctx.fillRect(this.x + 20, sy + 14, 4, 4);
    } else if (this.type === 'guardian') {
      const telegraph = this.attackTimer <= 20;
      ctx.shadowColor = telegraph ? '#ffff00' : '#ff1744';
      ctx.shadowBlur = telegraph ? 20 : 14;
      ctx.fillStyle = this.hurtTimer % 4 > 1 ? '#ffffff' : (telegraph ? '#7b1fa2' : '#4a148c');
      ctx.fillRect(this.x, sy, this.w, this.h);
      ctx.fillStyle = '#ea80fc';
      ctx.fillRect(this.x + 6, sy + 6, this.w - 12, 10);
      // Gözler (ateş öncesi sarı parlar)
      ctx.fillStyle = telegraph ? '#ffff00' : '#ff1744';
      ctx.fillRect(this.x + 12, sy + 22, 12, 8);
      ctx.fillRect(this.x + this.w - 24, sy + 22, 12, 8);
      // Üst Can Barı
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#212121';
      ctx.fillRect(this.x + 4, sy - 13, this.w - 8, 8);
      ctx.fillStyle = '#ff1744';
      ctx.fillRect(this.x + 5, sy - 12, ((this.w - 10) * this.hp) / this.maxHp, 6);
    }
    ctx.restore();
  }
}
