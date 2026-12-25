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

    // Yumuşak Aurora / Nebula ışığı (arka planı canlandırır)
    if (th.id === 'classic' && (biome.id === 'forest' || biome.id === 'snow')) {
      ctx.save();
      const waveA = elapsed * 0.012;
      const ag = ctx.createLinearGradient(0, viewH * 0.05, viewW, viewH * 0.3);
      ag.addColorStop(0, 'rgba(76, 201, 240, 0)');
      ag.addColorStop(0.5, biome.id === 'snow' ? 'rgba(56, 239, 175, 0.14)' : 'rgba(84, 214, 165, 0.09)');
      ag.addColorStop(1, 'rgba(76, 201, 240, 0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(0, viewH * 0.2);
      for (let ax = 0; ax <= viewW; ax += 60) {
        ctx.lineTo(ax, viewH * 0.14 + Math.sin(ax * 0.008 + waveA) * 24 + Math.cos(ax * 0.014 - waveA * 0.7) * 12);
      }
      ctx.lineTo(viewW, viewH * 0.32);
      ctx.lineTo(0, viewH * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Doğal, farklı yükseklikte katmanlı sıradağlar
    const farCol = th.id !== 'classic' ? th.mtnFar : (biome.id === 'forest' ? '#13323e' : (biome.id === 'snow' ? '#1e4266' : (biome.id === 'mountains' ? '#2d1e42' : '#1b1136')));
    const nearCol = th.id !== 'classic' ? th.mtnNear : (biome.id === 'forest' ? '#0c222a' : (biome.id === 'snow' ? '#132a45' : (biome.id === 'mountains' ? '#1c152b' : '#0d091f')));

    const farShift = ((camY * 0.03) % 30 + 30) % 30;
    const farProfile = [0.66, 0.56, 0.63, 0.50, 0.60, 0.53, 0.64, 0.49, 0.61, 0.57, 0.65];
    ctx.fillStyle = farCol;
    ctx.beginPath();
    ctx.moveTo(0, viewH);
    farProfile.forEach((fy, idx) => {
      const px = (idx / (farProfile.length - 1)) * viewW;
      ctx.lineTo(px, viewH * fy + farShift * 0.35);
    });
    ctx.lineTo(viewW, viewH);
    ctx.closePath();
    ctx.fill();

    // Karlı zirveler (Dağlar, Kar Zirvesi ve Kozmik için ince zirve parıltısı)
    if (biome.id === 'snow' || biome.id === 'mountains' || th.id === 'lava') {
      ctx.fillStyle = th.id === 'lava' ? 'rgba(255, 87, 34, 0.32)' : (biome.id === 'snow' ? 'rgba(224, 242, 254, 0.45)' : 'rgba(253, 186, 116, 0.25)');
      [3, 7].forEach((pi) => {
        const px = (pi / (farProfile.length - 1)) * viewW;
        const py = viewH * farProfile[pi] + farShift * 0.35;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + 28, py + 32);
        ctx.lineTo(px + 5, py + 24);
        ctx.lineTo(px - 22, py + 32);
        ctx.closePath();
        ctx.fill();
      });
    }

    // Ara sis katmanı (derinlik hissi için)
    const mist = ctx.createLinearGradient(0, viewH * 0.62, 0, viewH);
    mist.addColorStop(0, 'rgba(255,255,255,0)');
    mist.addColorStop(1, th.id === 'lava' ? 'rgba(255, 87, 34, 0.16)' : (th.id === 'sakura' ? 'rgba(255, 143, 171, 0.16)' : 'rgba(148, 210, 210, 0.15)'));
    ctx.fillStyle = mist;
    ctx.fillRect(0, viewH * 0.62, viewW, viewH * 0.38);

    // Yakın tepe / şehir / çam ağaçları silüeti
    ctx.fillStyle = nearCol;
    if (th.id === 'cyber') {
      const bw = Math.max(36, viewW / 14);
      for (let bx = 0; bx < viewW + bw; bx += bw) {
        const bh = 95 + ((Math.sin(bx * 0.17) + 1) * 90);
        ctx.fillRect(bx, viewH - bh, bw - 6, bh);
        ctx.fillStyle = 'rgba(0, 245, 212, 0.16)';
        ctx.fillRect(bx + 7, viewH - bh + 14, 4, bh - 28);
        ctx.fillRect(bx + bw - 16, viewH - bh + 22, 3, bh - 42);
        ctx.fillStyle = nearCol;
      }
    } else {
      const nearProfile = [0.78, 0.72, 0.76, 0.69, 0.77, 0.71, 0.79, 0.73, 0.78];
      ctx.beginPath();
      ctx.moveTo(0, viewH);
      nearProfile.forEach((ny, idx) => {
        const px = (idx / (nearProfile.length - 1)) * viewW;
        ctx.lineTo(px, viewH * ny);
      });
      ctx.lineTo(viewW, viewH);
      ctx.closePath();
      ctx.fill();

      // Çam ağaçları silüeti (image_e47076.png atmosferi!)
      const treeSpacing = 88;
      for (let tx = 36; tx < viewW; tx += treeSpacing) {
        const jitter = Math.sin(tx * 0.11) * 14;
        const baseX = tx + jitter;
        const normX = baseX / viewW;
        const seg = Math.min(nearProfile.length - 2, Math.floor(normX * (nearProfile.length - 1)));
        const t = normX * (nearProfile.length - 1) - seg;
        const groundY = viewH * (nearProfile[seg] + (nearProfile[seg + 1] - nearProfile[seg]) * t);
        const thH = 42 + ((Math.abs(Math.sin(tx * 0.23)) * 28));
        ctx.fillStyle = nearCol;
        ctx.beginPath();
        ctx.moveTo(baseX, groundY - thH);
        ctx.lineTo(baseX - thH * 0.36, groundY + 4);
        ctx.lineTo(baseX + thH * 0.36, groundY + 4);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(baseX, groundY - thH * 0.62);
        ctx.lineTo(baseX - thH * 0.46, groundY + 12);
        ctx.lineTo(baseX + thH * 0.46, groundY + 12);
        ctx.closePath();
        ctx.fill();
      }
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
        const pulse = 0.4 + 0.6 * Math.abs(Math.sin(sp.phase));
        const fx = px + Math.sin(sp.phase) * 5;
        ctx.fillStyle = `rgba(185, 246, 202, ${0.22 * pulse})`;
        ctx.beginPath();
        ctx.arc(fx, py, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(217, 255, 196, ${0.9 * pulse})`;
        ctx.fillRect(fx - 1.5, py - 1.5, 3, 3);
      } else {
        ctx.fillStyle = biome.accent || '#e0aaff';
        ctx.fillRect(px, py, 2.5, 2.5);
      }
    });
    ctx.restore();
  }

  drawSideWalls(ctx, camY, accentColor = '#38bdf8') {
    const wallW = 10;
    const brickH = 34;
    const offset = ((camY * 0.85) % brickH + brickH) % brickH;
    ctx.save();
    // Sol & Sağ kenar duvarlar (geçiş aktif, görsel sınır)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(0, 0, wallW, H);
    ctx.fillRect(W - wallW, 0, wallW, H);

    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(wallW - 2, 0, 2, H);
    ctx.fillRect(W - wallW, 0, 2, H);

    ctx.globalAlpha = 0.25;
    for (let y = -offset; y < H; y += brickH) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, y, wallW, 2);
      ctx.fillRect(W - wallW, y, wallW, 2);
    }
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
