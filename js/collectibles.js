// js/collectibles.js — Altın, Mücevher, Güçlendiriciler, Kırılabilir Sandık ve Antik Portal
class Coin {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = 10;
    this.collected = false;
    this.tick = Math.random() * 100;
  }

  update(player) {
    if (this.collected) return;
    this.tick += 0.12;

    if (player && player.magnetTimer > 0) {
      const range = 175 * (player.perks ? player.perks.magnetRangeMult : 1);
      const dx = (player.x + player.w / 2) - this.x;
      const dy = (player.y + player.h / 2) - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < range && dist > 1) {
        this.x += (dx / dist) * 6.8;
        this.y += (dy / dist) * 6.8;
      }
    }
  }

  draw(ctx, camY, glowMode = false) {
    if (this.collected) return;
    const sy = this.y - camY + Math.sin(this.tick) * 2.5;
    if (sy < -30 || sy > H + 30) return;

    const scaleX = Math.max(0.25, Math.abs(Math.cos(this.tick)));
    const w = 16 * scaleX;

    ctx.save();
    if (glowMode) {
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = '#ffab00';
    ctx.fillRect(this.x - w / 2 - 1, sy - 9, w + 2, 18);
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(this.x - w / 2, sy - 8, w, 16);
    if (w > 6) {
      ctx.fillStyle = '#fff9c4';
      ctx.fillRect(this.x - w * 0.15, sy - 5, Math.max(2, w * 0.25), 10);
    }
    ctx.restore();
  }
}

class Gem {
  constructor(x, y, type = 'ruby') {
    this.x = x;
    this.y = y;
    this.type = type; // 'ruby' | 'emerald' | 'diamond'
    this.collected = false;
    this.tick = Math.random() * 50;
    const palette = {
      ruby: { color: '#ff1744', value: 3, score: 35 },
      emerald: { color: '#00e676', value: 5, score: 50 },
      diamond: { color: '#00e5ff', value: 8, score: 80 }
    };
    const cfg = palette[type] || palette.ruby;
    this.color = cfg.color;
    this.value = cfg.value;
    this.score = cfg.score;
  }

  update(player) {
    if (this.collected) return;
    this.tick += 0.1;
    if (player && player.magnetTimer > 0) {
      const range = 165 * (player.perks ? player.perks.magnetRangeMult : 1);
      const dx = (player.x + player.w / 2) - this.x;
      const dy = (player.y + player.h / 2) - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < range && dist > 1) {
        this.x += (dx / dist) * 5.8;
        this.y += (dy / dist) * 5.8;
      }
    }
  }

  draw(ctx, camY) {
    if (this.collected) return;
    const sy = this.y - camY + Math.sin(this.tick) * 3;
    if (sy < -30 || sy > H + 30) return;

    ctx.save();
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10;
    PixelIcons.draw(ctx, 'gem', this.x - 12, sy - 12, 24, this.color);
    ctx.restore();
  }
}

class PowerUp {
  constructor(x, y, type = 'jetpack') {
    this.x = x;
    this.y = y;
    this.type = type; // 'jetpack' | 'shield' | 'magnet' | 'spring'
    this.collected = false;
    this.tick = Math.random() * 40;
  }

  update() {
    this.tick += 0.09;
  }

  draw(ctx, camY) {
    if (this.collected) return;
    const sy = this.y - camY + Math.sin(this.tick) * 3.5;
    if (sy < -40 || sy > H + 40) return;

    ctx.save();
    const glowColors = {
      jetpack: '#ff7043',
      shield: '#4fc3f7',
      magnet: '#ff5252',
      spring: '#ffca28'
    };
    ctx.shadowColor = glowColors[this.type] || '#ffffff';
    ctx.shadowBlur = 12;

    // Arka plan rozet çerçevesi
    ctx.fillStyle = 'rgba(13, 27, 42, 0.82)';
    ctx.fillRect(this.x - 14, sy - 14, 28, 28);
    ctx.strokeStyle = glowColors[this.type] || '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x - 14, sy - 14, 28, 28);

    const iconName = this.type === 'jetpack' ? 'rocket' : this.type;
    PixelIcons.draw(ctx, iconName, this.x - 12, sy - 12, 24, glowColors[this.type]);
    ctx.restore();
  }
}

// Kırılabilir Hazine Sandığı (Crate) — Üstüne zıplanarak, Dash veya Ground Pound ile kırılır
class Crate {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 28;
    this.h = 26;
    this.broken = false;
  }

  draw(ctx, camY) {
    if (this.broken) return;
    const sy = Math.round(this.y - camY);
    if (sy < -40 || sy > H + 40) return;

    ctx.save();
    // Dış ahşap kasa
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(this.x, sy, this.w, this.h);
    // İç tahta paneller
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(this.x + 3, sy + 3, this.w - 6, this.h - 6);
    // Altın kuşak ve kilit
    ctx.fillStyle = '#ffb300';
    ctx.fillRect(this.x, sy + 10, this.w, 5);
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(this.x + this.w / 2 - 3, sy + 8, 6, 9);
    ctx.restore();
  }
}

// Harabeler ve Uzay Biyomu için Işınlanma Portalı
class Portal {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = 18;
    this.used = false;
    this.tick = 0;
  }

  update() {
    this.tick += 0.12;
  }

  draw(ctx, camY) {
    if (this.used) return;
    const sy = this.y - camY;
    if (sy < -50 || sy > H + 50) return;

    ctx.save();
    ctx.shadowColor = '#e040fb';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = '#e040fb';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(this.x, sy, 14 + Math.sin(this.tick) * 2, 22, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(124, 77, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(this.x, sy, 9, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
