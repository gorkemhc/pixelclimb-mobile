// js/world.js — Pixel Climb Mobile v2.0 (Tam Ekran Arka Plan, Yumuşak Biyom Geçişi & 4 Premium Tema)
class IcicleHazard {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vy = 0;
    this.warnTimer = 46;
    this.active = true;
  }

  update() {
    if (this.warnTimer > 0) this.warnTimer--;
    else {
      this.vy += 0.25;
      this.y += this.vy;
    }
  }

  draw(ctx, camY) {
    if (!this.active) return;
    const sy = this.y - camY;
    if (sy < -60 || sy > H + 50) return;

    const shake = this.warnTimer > 0 ? (Math.random() - 0.5) * 3.5 : 0;
    ctx.save();
    // Düşmeden 0.5 sn önce kırmızı "!" uyarı işareti
    if (this.warnTimer > 0) {
      const blink = Math.floor(this.warnTimer / 5) % 2 === 0;
      ctx.fillStyle = blink ? '#ff1744' : '#facc15';
      ctx.font = 'bold 14px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', this.x, Math.max(24, sy - 6));
    }
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(this.x - 9 + shake, sy);
    ctx.lineTo(this.x + 9 + shake, sy);
    ctx.lineTo(this.x + shake, sy + 28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e0f7fa';
    ctx.beginPath();
    ctx.moveTo(this.x - 7 + shake, sy);
    ctx.lineTo(this.x + 7 + shake, sy);
    ctx.lineTo(this.x + shake, sy + 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

class WorldRenderer {
  constructor() {
    this.stars = [];
    this.clouds = [];
    this.ambientSpecks = [];
    this.initLayers();
  }

  initLayers() {
    this.stars = Array.from({ length: 80 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() < 0.25 ? 3 : (Math.random() < 0.65 ? 2 : 1.5),
      twinkle: Math.random() * 100,
      hue: Math.random() < 0.2 ? '#a5f3fc' : (Math.random() < 0.16 ? '#fde68a' : '#ffffff')
    }));
    this.clouds = Array.from({ length: 6 }, (_, i) => ({
      x: Math.random(),
      y: 0.08 + i * 0.09,
      w: 96 + Math.random() * 80,
      h: 22 + Math.random() * 14,
      speed: 0.0002 + Math.random() * 0.00035,
      alpha: 0.08 + Math.random() * 0.09
    }));
    this.ambientSpecks = Array.from({ length: 38 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0018,
      vy: 0.0006 + Math.random() * 0.0018,
      size: 2 + Math.random() * 2.6,
      phase: Math.random() * Math.PI * 2,
      depth: 0.4 + Math.random() * 0.6
    }));
  }

  hexToRgb(hex) {
    const h = (hex || '#0d2b45').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  lerpColor(hexA, hexB, t) {
    const a = this.hexToRgb(hexA);
    const b = this.hexToRgb(hexB);
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }

  drawFullScreen(ctx, viewW, viewH, biome, heightMeters, camY, elapsed, windDir = 0, theme = null) {
    const th = theme || BG_THEMES[0];
    let topCol = biome.skyTop;
    let botCol = biome.skyBottom;
    let glowCol = biome.horizonGlow;
    let particleMode = th.particle || 'auto';

    if (th.id !== 'classic') {
      topCol = th.skyTop;
      botCol = th.skyBottom;
      glowCol = th.horizonGlow;
    } else {
      // Yumuşak biyom renk geçişi (son 80 metrede sonraki biyoma erir)
      const idx = BIOMES.findIndex((b) => b.id === biome.id);
      const next = BIOMES[Math.min(BIOMES.length - 1, idx + 1)];
      if (next && next.id !== biome.id && biome.maxHeight < 9999) {
        const dist = biome.maxHeight - heightMeters;
        if (dist < 80) {
          const t = Math.max(0, Math.min(1, 1 - dist / 80));
          topCol = this.lerpColor(biome.skyTop, next.skyTop, t);
          botCol = this.lerpColor(biome.skyBottom, next.skyBottom, t);
          glowCol = this.lerpColor(biome.horizonGlow, next.horizonGlow, t);
        }
      }
    }

    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, topCol);
    grad.addColorStop(0.6, botCol);
    grad.addColorStop(1, glowCol);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Yıldızlar
    const starAlpha = (th.id === 'cosmic' || biome.id === 'space') ? 0.95 : (biome.id === 'ruins' || th.id === 'cyber' ? 0.78 : 0.48);
    this.stars.forEach((s) => {
      const sx = s.x * viewW;
      const sy = ((s.y * viewH - camY * 0.05) % viewH + viewH) % viewH;
      const blink = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 0.025 + s.twinkle));
      ctx.globalAlpha = starAlpha * blink;
      ctx.fillStyle = th.id === 'cosmic' ? '#fde047' : s.hue;
      ctx.fillRect(sx, sy, s.size, s.size);
    });
    ctx.globalAlpha = 1;

    // Göksel Cisim (Ay / Halkalı Gezegen / Güneş)
    const cx = viewW * 0.78;
    const cy = Math.max(92, viewH * 0.16) + Math.sin(elapsed * 0.008) * 4;
    ctx.save();
    const moonCol = th.id === 'sakura' ? '#ffcad4' : (th.id === 'lava' ? '#ff7043' : (th.id === 'cosmic' ? '#ffd700' : (th.id === 'cyber' ? '#00f5d4' : '#fef3c7')));
    const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 68);
    halo.addColorStop(0, moonCol + '55');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = moonCol;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    if (biome.id === 'space' || th.id === 'cosmic' || th.id === 'cyber') {
      ctx.strokeStyle = th.accent || '#4cc9f0';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 46, 10, -0.22, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Bulutlar
    const cloudRgb = th.id === 'sakura' ? '255, 182, 193' : (th.id === 'lava' ? '120, 40, 30' : (th.id === 'cyber' ? '0, 245, 212' : '226, 242, 255'));
    this.clouds.forEach((c) => {
      c.x = (c.x + c.speed) % 1.25;
      const x = (c.x - 0.12) * viewW;
      const y = ((c.y * viewH - camY * 0.12) % (viewH * 0.65) + viewH * 0.65) % (viewH * 0.65) + 30;
      ctx.fillStyle = `rgba(${cloudRgb}, ${c.alpha})`;
      ctx.fillRect(x, y, c.w, c.h);
      ctx.fillRect(x + c.w * 0.18, y - c.h * 0.45, c.w * 0.56, c.h * 0.5);
    });

    // Dağ / Şehir Silüeti (ekran genişliğine %100 uyum sağlar)
    const farCol = th.id !== 'classic' ? th.mtnFar : (biome.id === 'forest' ? '#13323e' : (biome.id === 'snow' ? '#1e4266' : '#1b1136'));
    const nearCol = th.id !== 'classic' ? th.mtnNear : (biome.id === 'forest' ? '#0c222a' : (biome.id === 'snow' ? '#132a45' : '#0d091f'));

    const farShift = ((camY * 0.03) % 30 + 30) % 30;
    ctx.fillStyle = farCol;
    ctx.beginPath();
    ctx.moveTo(0, viewH);
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const px = (i / steps) * viewW;
      const py = viewH * 0.62 + (i % 2 === 0 ? 55 : -25) + farShift * 0.4;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(viewW, viewH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = nearCol;
    if (th.id === 'cyber') {
      // Cyber Neon şehir gökdelen silüeti
      const bw = Math.max(34, viewW / 12);
      for (let bx = 0; bx < viewW + bw; bx += bw) {
        const bh = 90 + ((Math.sin(bx * 0.13) + 1) * 85);
        ctx.fillRect(bx, viewH - bh, bw - 6, bh);
        ctx.fillStyle = '#00f5d422';
        ctx.fillRect(bx + 6, viewH - bh + 12, 4, bh - 24);
        ctx.fillStyle = nearCol;
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(0, viewH);
      for (let i = 0; i <= steps; i++) {
        const px = (i / steps) * viewW;
        const py = viewH * 0.74 + (i % 2 === 0 ? 25 : -18);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(viewW, viewH);
      ctx.closePath();
      ctx.fill();
    }

    // Atmosfer & Tema Partikülleri
    ctx.save();
    this.ambientSpecks.forEach((sp) => {
      sp.phase += 0.045;
      if (particleMode === 'ember') {
        sp.y = (sp.y - sp.vy * 1.4 + 1) % 1;
        sp.x = (sp.x + Math.sin(sp.phase) * 0.002 + 1) % 1;
      } else {
        sp.x = (sp.x + sp.vx + windDir * 0.003 + 1) % 1;
        sp.y = (sp.y + sp.vy + 1) % 1;
      }
      const px = sp.x * viewW;
      const py = ((sp.y * viewH - camY * sp.depth * 0.4) % viewH + viewH) % viewH;

      if (particleMode === 'petal') {
        ctx.fillStyle = 'rgba(255, 166, 193, 0.85)';
        ctx.fillRect(px + Math.sin(sp.phase) * 8, py, 5, 3);
      } else if (particleMode === 'ember') {
        ctx.fillStyle = Math.random() < 0.5 ? '#ff5722' : '#ffca28';
        ctx.fillRect(px, py, 3.2, 3.2);
      } else if (particleMode === 'neon') {
        ctx.fillStyle = Math.sin(sp.phase) > 0 ? '#00f5d4' : '#f72585';
        ctx.fillRect(px, py, 3, 3);
      } else if (particleMode === 'goldstar') {
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(sp.phase));
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(px, py, 3, 3);
        ctx.globalAlpha = 1;
      } else if (biome.id === 'snow') {
        ctx.fillStyle = 'rgba(240, 249, 255, 0.78)';
        ctx.fillRect(px + Math.sin(sp.phase) * 4, py, sp.size * 0.8, sp.size * 0.8);
      } else if (biome.id === 'forest') {
        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(sp.phase));
        ctx.fillStyle = `rgba(185, 246, 202, ${0.8 * pulse})`;
        ctx.fillRect(px, py, 3, 3);
      } else {
        ctx.fillStyle = biome.accent || '#e0aaff';
        ctx.fillRect(px, py, 2.5, 2.5);
      }
    });
    ctx.restore();
  }

  drawRecordLine(ctx, camY, bestHeight, startY) {
    if (!bestHeight || bestHeight < 20) return;
    const worldY = startY - bestHeight * 10;
    const sy = worldY - camY;
    if (sy < -24 || sy > H + 24) return;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.82)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(W, sy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(10, 18, 32, 0.9)';
    ctx.fillRect(W - 172, sy - 20, 160, 18);
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffd700';
    ctx.textAlign = 'right';
    ctx.fillText(`REKOR: ${bestHeight}m`, W - 18, sy - 7);
    ctx.restore();
  }
}
