// js/collectibles.js — Pixel Climb Mobile v2.0 (Koyu Konturlu & Neon Parlamalı Piksel Eşyalar)
class Coin {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = 11;
    this.collected = false;
    this.tick = Math.random() * 100;
  }

  update(player) {
    if (this.collected) return;
    this.tick += 0.12;

    if (player && player.magnetTimer > 0) {
      const range = 180 * (player.perks ? player.perks.magnetRangeMult : 1);
      const dx = (player.x + player.w / 2) - this.x;
      const dy = (player.y + player.h / 2) - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < range && dist > 1) {
        this.x += (dx / dist) * 7.2;
        this.y += (dy / dist) * 7.2;
      }
    }
  }

  draw(ctx, camY) {
    if (this.collected) return;
    const sy = this.y - camY + Math.sin(this.tick) * 2.5;
    if (sy < -40 || sy > H + 40) return;

    const scaleX = Math.max(0.32, Math.abs(Math.cos(this.tick * 0.9)));
    const rw = Math.round(9 * scaleX);

    ctx.save();
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 9;
    // Dış koyu kontur
    ctx.fillStyle = '#1b1000';
    ctx.fillRect(this.x - rw - 2, sy - 11, (rw + 2) * 2, 22);
    // Altın kenar
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(this.x - rw, sy - 9, rw * 2, 18);
    // Parlak iç yüz
    ctx.fillStyle = '#fde047';
    ctx.fillRect(this.x - Math.max(1, rw - 2), sy - 7, Math.max(2, (rw - 2) * 2), 14);
    // Merkez parlama
    if (rw >= 5) {
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(this.x - rw + 3, sy - 5, 3, 7);
    }
    // Küçük köşe yıldızı
    ctx.shadowBlur = 0;
    if (Math.sin(this.tick * 2) > 0.35) {
      ctx.fillStyle = '#fff9c4';
      ctx.fillRect(this.x + rw + 2, sy - 12, 2, 6);
      ctx.fillRect(this.x + rw, sy - 10, 6, 2);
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
      ruby: { main: '#f43f5e', light: '#fda4af', dark: '#881337', glow: '#ff1744', value: 3, score: 35 },
      emerald: { main: '#10b981', light: '#6ee7b7', dark: '#064e3b', glow: '#00e676', value: 5, score: 50 },
      diamond: { main: '#38bdf8', light: '#e0f2fe', dark: '#075985', glow: '#00e5ff', value: 8, score: 80 }
    };
    const cfg = palette[type] || palette.ruby;
    this.color = cfg.main;
    this.light = cfg.light;
    this.dark = cfg.dark;
    this.glow = cfg.glow;
    this.value = cfg.value;
    this.score = cfg.score;
  }

  update(player) {
    if (this.collected) return;
    this.tick += 0.1;
    if (player && player.magnetTimer > 0) {
      const range = 170 * (player.perks ? player.perks.magnetRangeMult : 1);
      const dx = (player.x + player.w / 2) - this.x;
      const dy = (player.y + player.h / 2) - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < range && dist > 1) {
        this.x += (dx / dist) * 6.2;
        this.y += (dy / dist) * 6.2;
      }
    }
  }

  draw(ctx, camY) {
    if (this.collected) return;
    const sy = Math.round(this.y - camY + Math.sin(this.tick) * 3);
    if (sy < -40 || sy > H + 40) return;

    const x = Math.round(this.x);
    ctx.save();
    ctx.shadowColor = this.glow;
    ctx.shadowBlur = 12;

    // Koyu piksel kontur (fasetli elmas şekli)
    ctx.fillStyle = '#070b14';
    ctx.fillRect(x - 8, sy - 11, 16, 4);
    ctx.fillRect(x - 12, sy - 8, 24, 7);
    ctx.fillRect(x - 10, sy - 1, 20, 4);
    ctx.fillRect(x - 7, sy + 3, 14, 4);
    ctx.fillRect(x - 4, sy + 7, 8, 4);
    ctx.fillRect(x - 2, sy + 11, 4, 2);

    // Ana gövde
    ctx.fillStyle = this.main || this.color;
    ctx.fillRect(x - 7, sy - 9, 14, 3);
    ctx.fillRect(x - 10, sy - 6, 20, 5);
    ctx.fillRect(x - 8, sy - 1, 16, 4);
    ctx.fillRect(x - 5, sy + 3, 10, 4);
    ctx.fillRect(x - 2, sy + 7, 4, 3);

    // Üst parlak faset
    ctx.fillStyle = this.light;
    ctx.fillRect(x - 6, sy - 9, 8, 3);
    ctx.fillRect(x - 8, sy - 6, 6, 3);
    ctx.fillRect(x - 3, sy - 3, 4, 2);

    // Alt gölge faset
    ctx.fillStyle = this.dark;
    ctx.fillRect(x + 2, sy - 1, 6, 3);
    ctx.fillRect(x + 1, sy + 3, 4, 3);

    // Kıvılcım noktaları
    ctx.shadowBlur = 0;
    if (Math.sin(this.tick * 2.2) > 0.1) {
      ctx.fillStyle = this.light;
      ctx.fillRect(x + 10, sy - 10, 2, 2);
      ctx.fillRect(x - 13, sy + 4, 2, 2);
    }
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
    this.tick += 0.1;
  }

  draw(ctx, camY) {
    if (this.collected) return;
    const sy = Math.round(this.y - camY + Math.sin(this.tick) * 3.5);
    if (sy < -50 || sy > H + 50) return;

    const x = Math.round(this.x);
    ctx.save();
    if (this.type === 'jetpack') {
      ctx.shadowColor = '#ff7043';
      ctx.shadowBlur = 12;
      // Koyu kontur
      ctx.fillStyle = '#070b14';
      ctx.fillRect(x - 13, sy - 12, 26, 20);
      ctx.fillRect(x - 15, sy - 8, 30, 12);
      // Yan kırmızı tanklar
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 13, sy - 6, 4, 9);
      ctx.fillRect(x + 9, sy - 6, 4, 9);
      // Çift metalik itici gövde
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x - 9, sy - 10, 7, 15);
      ctx.fillRect(x + 2, sy - 10, 7, 15);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x - 8, sy - 9, 3, 12);
      ctx.fillRect(x + 3, sy - 9, 3, 12);
      // Orta kayış
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x - 2, sy - 7, 4, 8);
      // Çift alev animasyonu
      const fl = 5 + Math.floor(Math.abs(Math.sin(this.tick * 3)) * 6);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x - 8, sy + 6, 5, fl);
      ctx.fillRect(x + 3, sy + 6, 5, fl);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 7, sy + 6, 3, Math.max(2, fl - 3));
      ctx.fillRect(x + 4, sy + 6, 3, Math.max(2, fl - 3));
    } else if (this.type === 'shield') {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 13;
      // Kalkan dış kontur
      ctx.fillStyle = '#070b14';
      ctx.fillRect(x - 13, sy - 13, 26, 16);
      ctx.fillRect(x - 10, sy + 3, 20, 6);
      ctx.fillRect(x - 6, sy + 9, 12, 4);
      ctx.fillRect(x - 2, sy + 13, 4, 2);
      // Beyaz/buz çerçeve
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(x - 11, sy - 11, 22, 13);
      ctx.fillRect(x - 8, sy + 2, 16, 6);
      ctx.fillRect(x - 4, sy + 8, 8, 3);
      // Sol açık mavi, sağ koyu mavi
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 8, sy - 8, 8, 12);
      ctx.fillRect(x - 5, sy + 4, 5, 3);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x, sy - 8, 8, 12);
      ctx.fillRect(x, sy + 4, 5, 3);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(x - 7, sy - 7, 3, 7);
    } else if (this.type === 'magnet') {
      ctx.shadowColor = '#ff5252';
      ctx.shadowBlur = 12;
      // U-Mıknatıs koyu kontur
      ctx.fillStyle = '#070b14';
      ctx.fillRect(x - 13, sy - 12, 9, 19);
      ctx.fillRect(x + 4, sy - 12, 9, 19);
      ctx.fillRect(x - 11, sy + 4, 22, 9);
      // Kırmızı U gövde
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 11, sy - 5, 5, 11);
      ctx.fillRect(x + 6, sy - 5, 5, 11);
      ctx.fillRect(x - 9, sy + 6, 18, 5);
      // Parlak vurgular
      ctx.fillStyle = '#f87171';
      ctx.fillRect(x - 10, sy - 4, 2, 8);
      ctx.fillRect(x - 6, sy + 7, 12, 2);
      // Gümüş uçlar
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x - 11, sy - 10, 5, 5);
      ctx.fillRect(x + 6, sy - 10, 5, 5);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 10, sy - 10, 2, 4);
      ctx.fillRect(x + 7, sy - 10, 2, 4);
    } else if (this.type === 'spring') {
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 11;
      // Sarı sarmal yay
      for (let i = 0; i < 4; i++) {
        const ry = sy - 9 + i * 5;
        ctx.fillStyle = '#070b14';
        ctx.fillRect(x - 11, ry - 1, 22, 5);
        ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#f59e0b';
        ctx.fillRect(x - 9, ry, 18, 3);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(x - 7, ry, 6, 1);
      }
    }
    ctx.restore();
  }
}

class Crate {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 30;
    this.h = 28;
    this.broken = false;
  }

  draw(ctx, camY) {
    if (this.broken) return;
    const sy = Math.round(this.y - camY);
    if (sy < -40 || sy > H + 40) return;

    ctx.save();
    // Dış koyu kontur
    ctx.fillStyle = '#140c06';
    ctx.fillRect(this.x - 2, sy - 2, this.w + 4, this.h + 4);
    // Ana ahşap gövde
    ctx.fillStyle = '#92400e';
    ctx.fillRect(this.x, sy, this.w, this.h);
    // İç panel
    ctx.fillStyle = '#b45309';
    ctx.fillRect(this.x + 3, sy + 3, this.w - 6, this.h - 6);
    // Tehlike sarı-siyah şerit
    ctx.fillStyle = '#facc15';
    ctx.fillRect(this.x + 3, sy + 10, this.w - 6, 8);
    ctx.fillStyle = '#1c1917';
    for (let sx = 4; sx < this.w - 6; sx += 7) {
      ctx.fillRect(this.x + sx, sy + 10, 3, 8);
    }
    // Üst ışık
    ctx.fillStyle = '#d97706';
    ctx.fillRect(this.x + 2, sy + 2, this.w - 4, 3);
    ctx.restore();
  }
}

class Portal {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = 22;
    this.used = false;
    this.tick = 0;
  }

  update() {
    this.tick += 0.14;
  }

  draw(ctx, camY) {
    if (this.used) return;
    const sy = Math.round(this.y - camY);
    if (sy < -60 || sy > H + 60) return;
    const x = Math.round(this.x);

    ctx.save();
    ctx.shadowColor = '#60a5fa';
    ctx.shadowBlur = 16;
    // Taş kemer kontur
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 22, sy - 24, 44, 48);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x - 20, sy - 22, 40, 44);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x - 18, sy - 20, 36, 4);
    // İç mavi-mor dönen girdap
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(x - 13, sy - 15, 26, 33);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(x, sy + 1, 10 + Math.sin(this.tick) * 1.5, 13, this.tick * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.ellipse(x, sy + 1, 5.5, 7.5, -this.tick * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(x - 2, sy - 1, 4, 4);
    ctx.restore();
  }
}
