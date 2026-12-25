// js/enemies.js — Pixel Climb Mobile v2.0 (Stun, Parry Orb, 2.500m Final Boss & Uyarı Sistemi)
class BossProjectile {
  constructor(x, y, vx, vy, isParry = false) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.r = isParry ? 11 : 7;
    this.isParry = isParry; // Oyuncu üstüne zıplayınca Boss'a geri fırlar!
    this.deflected = false;
    this.active = true;
    this.tick = 0;
  }

  update(boss) {
    this.tick += 0.25;
    if (this.deflected && boss && !boss.dead) {
      const tx = boss.x + boss.w / 2;
      const ty = boss.y + boss.h / 2;
      const dx = tx - this.x;
      const dy = ty - this.y;
      const d = Math.hypot(dx, dy) || 1;
      this.vx = (dx / d) * 11.5;
      this.vy = (dy / d) * 11.5;
      this.x += this.vx;
      this.y += this.vy;
      return;
    }
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.isParry ? 0.045 : 0.07;
  }

  draw(ctx, camY) {
    if (!this.active) return;
    const sy = this.y - camY;
    if (sy < -40 || sy > H + 50) return;
    ctx.save();
    if (this.deflected) {
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#00f5d4';
      ctx.beginPath();
      ctx.arc(this.x, sy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(this.x, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.isParry) {
      const pulse = 1 + Math.sin(this.tick * 1.4) * 0.16;
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#070b14';
      ctx.beginPath();
      ctx.arc(this.x, sy, 12 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(this.x, sy, 9 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(this.x, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.shadowColor = '#ff1744';
      ctx.shadowBlur = 9;
      ctx.fillStyle = '#140505';
      ctx.fillRect(this.x - 8, sy - 8, 16, 16);
      ctx.fillStyle = '#ff1744';
      ctx.fillRect(this.x - 6, sy - 6, 12, 12);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(this.x - 3, sy - 3, 6, 6);
    }
    ctx.restore();
  }
}

class Enemy {
  constructor(x, y, type = 'bird', bounds = null, tier = 1, isFinal = false) {
    this.x = x;
    this.y = y;
    this.type = type; // 'bird' | 'slime' | 'bat' | 'spiky' | 'guardian'
    this.dead = false;
    this.tick = Math.random() * 60;
    this.hurtTimer = 0;
    this.isFinal = Boolean(isFinal);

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
      this.tier = Math.max(1, tier);
      this.w = this.isFinal ? 92 : 70;
      this.h = this.isFinal ? 68 : 52;
      this.vx = this.isFinal ? 3.0 : (2.3 + Math.min(1.5, this.tier * 0.25));
      this.minX = 26;
      this.maxX = W - this.w - 26;
      this.hp = this.isFinal ? 9 : (3 + Math.min(3, this.tier));
      this.maxHp = this.hp;
      this.attackTimer = 95;
      this.attackCount = 0;
      this.stunTimer = 0; // Sersemleme süresi: kafasına zıplayıp hasar verme penceresi!
      this.phase = 1;
    }
  }

  getPhase() {
    if (!this.isFinal) return 1;
    const ratio = this.hp / this.maxHp;
    if (ratio <= 0.34) return 3;
    if (ratio <= 0.67) return 2;
    return 1;
  }

  update(player, game) {
    if (this.dead) return;
    this.tick += 0.16;
    if (this.hurtTimer > 0) this.hurtTimer--;

    if (this.type === 'guardian' && this.stunTimer > 0) {
      this.stunTimer--;
      // Sersemken daha alçakta ve yavaş sallanır — kafa vuruşu kolaylaşır!
      if (game) {
        this.y = game.camY + 128 + Math.sin(this.tick * 0.9) * 6;
      }
      return;
    }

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
      if (Math.hypot(dx, dy) < 190 && this.swoopCooldown === 0) {
        this.alertTimer = 24;
        this.vx = dx > 0 ? 4.4 : -4.4;
        this.swoopCooldown = 110;
      }
      if (this.alertTimer > 0) this.alertTimer--;
    }

    if (this.type === 'guardian' && game) {
      this.phase = this.getPhase();
      const targetOffset = 82 + Math.sin(this.tick * 0.55) * 14;
      this.y = game.camY + targetOffset;
      this.attackTimer--;

      if (this.attackTimer <= 0) {
        this.attackCount++;
        const cdBase = this.isFinal ? Math.max(46, 86 - this.phase * 14) : Math.max(60, 96 - this.tier * 6);
        this.attackTimer = cdBase;

        if (game.projectiles) {
          const cx = this.x + this.w / 2;
          const cy = this.y + this.h;
          const sendParry = this.attackCount % 2 === 0;
          if (sendParry) {
            // Geri fırlatılabilir Parlak Altın/Mavi Küre
            game.projectiles.push(new BossProjectile(cx, cy + 4, (Math.random() - 0.5) * 1.2, 2.5, true));
          } else {
            const count = this.isFinal ? (this.phase + 1) : (this.tier >= 2 ? 2 : 1);
            for (let i = 0; i < count; i++) {
              const spread = count === 1 ? (Math.random() - 0.5) * 1.4 : ((i / (count - 1)) * 2 - 1) * 1.85;
              game.projectiles.push(new BossProjectile(cx, cy, spread, 3.2, false));
            }
          }
        }

        // Her 2 saldırıda bir 2.6 saniyelik SERSEMLEME penceresi açılır
        if (this.attackCount % 2 === 0) {
          this.stunTimer = this.isFinal ? 135 : 160;
        }
      }
    }
  }

  draw(ctx, camY) {
    if (this.dead) return;
    const sy = Math.round(this.y - camY);
    if (sy < -90 || sy > H + 90) return;

    ctx.save();
    if (this.type === 'bird') {
      const wingY = Math.sin(this.tick * 2) > 0 ? -5 : 4;
      ctx.fillStyle = '#1f0b2e';
      ctx.fillRect(this.x + 4, sy + 4, 28, 22);
      ctx.fillStyle = '#8e24aa';
      ctx.fillRect(this.x + 6, sy + 6, 24, 18);
      ctx.fillStyle = '#ce93d8';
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
      ctx.fillStyle = '#052e16';
      ctx.fillRect(this.x - squash - 2, sy + 2 + squash, this.w + squash * 2 + 4, this.h - squash);
      ctx.fillStyle = '#00c853';
      ctx.fillRect(this.x - squash, sy + 4 + squash, this.w + squash * 2, this.h - 4 - squash);
      ctx.fillStyle = '#69f0ae';
      ctx.fillRect(this.x + 4, sy + 6 + squash, this.w - 8, 6);
      ctx.fillStyle = '#052e16';
      ctx.fillRect(this.x + 6, sy + 12, 4, 5);
      ctx.fillRect(this.x + 20, sy + 12, 4, 5);
    } else if (this.type === 'bat') {
      const wing = Math.sin(this.tick * 2.6) * 6;
      ctx.fillStyle = '#111827';
      ctx.fillRect(this.x + 7, sy + 4, 20, 20);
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
        ctx.fillText('!', this.x + 12, sy - 6);
      }
    } else if (this.type === 'spiky') {
      ctx.fillStyle = '#2b0909';
      ctx.fillRect(this.x, sy + 6, this.w, this.h - 4);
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
      const stunned = this.stunTimer > 0;
      const telegraph = !stunned && this.attackTimer <= 24;
      const pColor = this.isFinal ? (this.phase === 3 ? '#f72585' : (this.phase === 2 ? '#7209b7' : '#3a0ca3')) : '#4a148c';
      ctx.shadowColor = stunned ? '#facc15' : (telegraph ? '#ffea00' : (this.isFinal ? '#f72585' : '#ff1744'));
      ctx.shadowBlur = stunned ? 22 : (telegraph ? 20 : 14);

      // Kanatlar (Final Boss daha görkemli)
      const wingFlap = Math.sin(this.tick * 1.8) * 6;
      ctx.fillStyle = this.isFinal ? '#4c1d95' : '#311b92';
      ctx.fillRect(this.x - 16, sy + 12 + wingFlap, 18, 24);
      ctx.fillRect(this.x + this.w - 2, sy + 12 + wingFlap, 18, 24);

      // Dış koyu kontur
      ctx.fillStyle = '#07040f';
      ctx.fillRect(this.x - 3, sy - 3, this.w + 6, this.h + 6);
      // Ana gövde
      ctx.fillStyle = this.hurtTimer % 4 > 1 ? '#ffffff' : (stunned ? '#64748b' : pColor);
      ctx.fillRect(this.x, sy, this.w, this.h);
      ctx.fillStyle = this.isFinal ? '#c084fc' : '#ea80fc';
      ctx.fillRect(this.x + 6, sy + 6, this.w - 12, 10);

      // Final Boss Taç
      if (this.isFinal) {
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(this.x + this.w / 2 - 18, sy - 12, 36, 9);
        ctx.fillRect(this.x + this.w / 2 - 18, sy - 18, 8, 8);
        ctx.fillRect(this.x + this.w / 2 - 4, sy - 20, 8, 10);
        ctx.fillRect(this.x + this.w / 2 + 10, sy - 18, 8, 8);
      }

      // Gözler
      ctx.fillStyle = stunned ? '#facc15' : (telegraph ? '#ffff00' : '#ff1744');
      ctx.fillRect(this.x + 14, sy + 24, 14, 9);
      ctx.fillRect(this.x + this.w - 28, sy + 24, 14, 9);

      // Sersemleme yıldızları (KAFASINA ZIPLA!)
      if (stunned) {
        ctx.shadowBlur = 0;
        for (let i = 0; i < 3; i++) {
          const ang = this.tick * 2 + (i * Math.PI * 2) / 3;
          const sx = this.x + this.w / 2 + Math.cos(ang) * 26;
          const starY = sy - 14 + Math.sin(ang) * 5;
          ctx.fillStyle = '#fde047';
          ctx.fillRect(sx - 3, starY - 3, 6, 6);
        }
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 9px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ZIPLA!', this.x + this.w / 2, sy - 28);
        ctx.textAlign = 'left';
      } else if (telegraph) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ff1744';
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('!', this.x + this.w / 2, sy - 26);
        ctx.textAlign = 'left';
      }

      // Üst Can Barı
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(this.x + 2, sy - (this.isFinal ? 26 : 15), this.w - 4, 9);
      ctx.fillStyle = this.isFinal ? '#f72585' : '#ff1744';
      const hpW = Math.max(0, ((this.w - 8) * this.hp) / this.maxHp);
      ctx.fillRect(this.x + 4, sy - (this.isFinal ? 24 : 13), hpW, 5);
    }
    ctx.restore();
  }
}
