// js/world.js — Gelişmiş Çok Katmanlı Prosedürel Parallax Arka Plan, Aurora, Nebula & Biyom Atmosferi
class IcicleHazard {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vy = 0;
    this.warnTimer = 45;
    this.active = true;
  }

  update() {
    if (this.warnTimer > 0) {
      this.warnTimer--;
    } else {
      this.vy += 0.24;
      this.y += this.vy;
    }
  }

  draw(ctx, camY) {
    if (!this.active) return;
    const sy = this.y - camY;
    if (sy < -40 || sy > H + 40) return;

    const shake = this.warnTimer > 0 ? (Math.random() - 0.5) * 3 : 0;
    ctx.save();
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
    this.shootingStars = [];
    this.initLayers();
  }

  initLayers() {
    this.stars = [];
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: Math.random() < 0.22 ? 3 : (Math.random() < 0.6 ? 2 : 1.5),
        twinkle: Math.random() * 100,
        hue: Math.random() < 0.2 ? '#a5f3fc' : (Math.random() < 0.15 ? '#fde68a' : '#ffffff')
      });
    }

    this.clouds = [];
    for (let i = 0; i < 7; i++) {
      this.clouds.push({
        x: Math.random() * W,
        y: 55 + i * 52,
        w: 96 + Math.random() * 75,
        h: 22 + Math.random() * 14,
        speed: 0.12 + Math.random() * 0.26,
        alpha: 0.08 + Math.random() * 0.1
      });
    }

    this.ambientSpecks = [];
    for (let i = 0; i < 42; i++) {
      this.ambientSpecks.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.85,
        vy: 0.35 + Math.random() * 1.15,
        size: 1.8 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        depth: 0.4 + Math.random() * 0.6
      });
    }
  }

  draw(ctx, biome, camY, elapsed, windDir = 0) {
    this.drawSkyAndCelestials(ctx, biome, camY, elapsed);
    this.drawClouds(ctx, biome, camY);
    this.drawMountainHorizons(ctx, biome, camY);
    this.drawForegroundAtmosphere(ctx, biome, camY, windDir);
  }

  drawSkyAndCelestials(ctx, biome, camY, elapsed) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (biome.id === 'forest') {
      grad.addColorStop(0, '#071426');
      grad.addColorStop(0.45, '#0f2940');
      grad.addColorStop(0.78, '#1e4b52');
      grad.addColorStop(1, '#3b7a6c');
    } else if (biome.id === 'mountains') {
      grad.addColorStop(0, '#12132e');
      grad.addColorStop(0.45, '#2b244d');
      grad.addColorStop(0.8, '#663c5e');
      grad.addColorStop(1, '#c46d5e');
    } else if (biome.id === 'snow') {
      grad.addColorStop(0, '#07152b');
      grad.addColorStop(0.5, '#133154');
      grad.addColorStop(0.85, '#2d6285');
      grad.addColorStop(1, '#79b7cf');
    } else if (biome.id === 'ruins') {
      grad.addColorStop(0, '#0e061d');
      grad.addColorStop(0.5, '#230d40');
      grad.addColorStop(0.85, '#4b1f6f');
      grad.addColorStop(1, '#8c3f9e');
    } else {
      grad.addColorStop(0, '#02030a');
      grad.addColorStop(0.5, '#090e26');
      grad.addColorStop(0.85, '#181442');
      grad.addColorStop(1, '#311b63');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Nebula veya Aurora Işıkları (biyoma göre atmosfer)
    if (biome.id === 'snow' || biome.id === 'forest') {
      ctx.save();
      const waveA = elapsed * 0.012;
      const auroraGrad = ctx.createLinearGradient(0, 40, W, 190);
      if (biome.id === 'snow') {
        auroraGrad.addColorStop(0, 'rgba(0, 255, 195, 0)');
        auroraGrad.addColorStop(0.35, 'rgba(56, 239, 175, 0.14)');
        auroraGrad.addColorStop(0.65, 'rgba(76, 201, 240, 0.16)');
        auroraGrad.addColorStop(1, 'rgba(138, 92, 246, 0)');
      } else {
        auroraGrad.addColorStop(0, 'rgba(76, 201, 240, 0)');
        auroraGrad.addColorStop(0.5, 'rgba(84, 214, 165, 0.09)');
        auroraGrad.addColorStop(1, 'rgba(76, 201, 240, 0)');
      }
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, 120);
      for (let x = 0; x <= W; x += 64) {
        const y = 95 + Math.sin(x * 0.008 + waveA) * 28 + Math.cos(x * 0.015 - waveA * 0.7) * 14;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, 210);
      ctx.lineTo(0, 210);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (biome.id === 'space' || biome.id === 'ruins') {
      const neb1 = ctx.createRadialGradient(W * 0.25, H * 0.32, 10, W * 0.25, H * 0.32, 220);
      neb1.addColorStop(0, biome.id === 'space' ? 'rgba(247, 37, 133, 0.18)' : 'rgba(199, 125, 255, 0.16)');
      neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, W, H);

      const neb2 = ctx.createRadialGradient(W * 0.78, H * 0.55, 10, W * 0.78, H * 0.55, 240);
      neb2.addColorStop(0, 'rgba(76, 201, 240, 0.14)');
      neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, W, H);
    }

    // Yıldızlar (yumuşak yanıp sönen çok boyutlu)
    const starAlpha = biome.id === 'space' ? 0.96 : (biome.id === 'ruins' ? 0.78 : (biome.id === 'snow' ? 0.65 : 0.45));
    this.stars.forEach((s) => {
      const sy = ((s.y - camY * 0.05) % H + H) % H;
      const blink = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 0.025 + s.twinkle));
      ctx.globalAlpha = starAlpha * blink;
      ctx.fillStyle = s.hue;
      ctx.fillRect(s.x, sy, s.size, s.size);
    });
    ctx.globalAlpha = 1;

    // Kayan yıldızlar (yüksek biyomlarda)
    if ((biome.id === 'space' || biome.id === 'snow' || biome.id === 'ruins') && elapsed % 220 === 0) {
      this.shootingStars.push({
        x: Math.random() * W * 0.7,
        y: Math.random() * H * 0.35,
        vx: 7.5 + Math.random() * 3,
        vy: 3.2 + Math.random() * 1.5,
        life: 24
      });
    }
    this.shootingStars.forEach((st) => {
      st.x += st.vx;
      st.y += st.vy;
      st.life--;
      ctx.save();
      ctx.globalAlpha = Math.max(0, st.life / 24);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * 3.5, st.y - st.vy * 3.5);
      ctx.stroke();
      ctx.restore();
    });
    this.shootingStars = this.shootingStars.filter((st) => st.life > 0);

    // Göksel Cisim (Ay / Halkalı Gezegen) — HUD'un arkasında kalmaması için sol-orta üstten dengeli yerleşim
    const moonX = W * 0.72;
    const moonY = 122 + Math.sin(elapsed * 0.008) * 4;
    ctx.save();
    if (biome.id === 'space') {
      const halo = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 72);
      halo.addColorStop(0, 'rgba(247, 37, 133, 0.35)');
      halo.addColorStop(1, 'rgba(247, 37, 133, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 72, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5b21b6';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(196, 181, 253, 0.3)';
      ctx.beginPath();
      ctx.arc(moonX - 7, moonY - 7, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4cc9f0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(moonX, moonY, 54, 12, -0.22, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const moonHalo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 64);
      moonHalo.addColorStop(0, biome.id === 'ruins' ? 'rgba(224, 170, 255, 0.38)' : 'rgba(255, 243, 176, 0.32)');
      moonHalo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 64, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = biome.id === 'ruins' ? '#e9d5ff' : '#fef3c7';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
      ctx.fill();
      // Hilal gölgesi
      ctx.fillStyle = biome.id === 'forest' ? '#122f47' : (biome.id === 'mountains' ? '#2c254e' : (biome.id === 'snow' ? '#143357' : '#261045'));
      ctx.beginPath();
      ctx.arc(moonX + 8, moonY - 4, 20, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawPill(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
  }

  drawClouds(ctx, biome, camY) {
    const cloudRgb = biome.id === 'ruins' ? '216, 180, 254' : (biome.id === 'mountains' ? '253, 186, 116' : '226, 242, 255');
    this.clouds.forEach((c) => {
      c.x = (c.x + c.speed) % (W + 200);
      const cy = ((c.y - camY * 0.14) % (H * 0.72) + H * 0.72) % (H * 0.72) + 20;
      const cx = c.x - 100;

      ctx.save();
      ctx.fillStyle = `rgba(${cloudRgb}, ${c.alpha})`;
      ctx.beginPath();
      this.drawPill(ctx, cx, cy, c.w, c.h, 12);
      this.drawPill(ctx, cx + c.w * 0.16, cy - c.h * 0.45, c.w * 0.48, c.h * 0.9, 12);
      this.drawPill(ctx, cx + c.w * 0.42, cy - c.h * 0.3, c.w * 0.38, c.h * 0.75, 10);
      ctx.fill();
      ctx.restore();
    });
  }

  drawMountainHorizons(ctx, biome, camY) {
    // 1) Uzak Sıradağlar (zemin tabanlı, asla havada yüzmez)
    const farShift = ((camY * 0.04) % 40 + 40) % 40;
    const farCol = biome.id === 'forest' ? '#13323e' :
      (biome.id === 'mountains' ? '#2d1e42' :
        (biome.id === 'snow' ? '#1e4266' :
          (biome.id === 'ruins' ? '#24113d' : '#110f30')));

    ctx.fillStyle = farCol;
    ctx.beginPath();
    ctx.moveTo(0, H);
    const farPts = [
      [0, 385], [90, 315], [175, 365], [270, 275], [380, 350],
      [485, 290], [585, 360], [690, 265], [800, 345], [W, 310]
    ];
    farPts.forEach(([x, y]) => ctx.lineTo(x, y + farShift * 0.5));
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Kar Zirvesi ve Dağlar için zirve ışıkları
    if (biome.id === 'snow' || biome.id === 'mountains') {
      ctx.fillStyle = biome.id === 'snow' ? 'rgba(224, 242, 254, 0.5)' : 'rgba(253, 186, 116, 0.28)';
      [[270, 275], [485, 290], [690, 265]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.moveTo(px, py + farShift * 0.5);
        ctx.lineTo(px + 28, py + 34 + farShift * 0.5);
        ctx.lineTo(px + 6, py + 28 + farShift * 0.5);
        ctx.lineTo(px - 22, py + 34 + farShift * 0.5);
        ctx.closePath();
        ctx.fill();
      });
    }

    // 2) Ara Sis Katmanı (derinlik hissi için)
    const mist = ctx.createLinearGradient(0, H - 180, 0, H);
    mist.addColorStop(0, 'rgba(255, 255, 255, 0)');
    mist.addColorStop(1, biome.id === 'ruins' ? 'rgba(168, 85, 247, 0.16)' : 'rgba(148, 210, 210, 0.16)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, H - 180, W, 180);

    // 3) Yakın Tepe & Ağaç / Sütun Silüetleri (Sadece alt ufukta, sabit zeminli)
    const nearCol = biome.id === 'forest' ? '#0c222a' :
      (biome.id === 'mountains' ? '#1c152b' :
        (biome.id === 'snow' ? '#132a45' :
          (biome.id === 'ruins' ? '#160929' : '#09081c')));
    ctx.fillStyle = nearCol;
    ctx.beginPath();
    ctx.moveTo(0, H);
    const nearPts = [
      [0, 445], [110, 405], [220, 435], [340, 390], [455, 430],
      [575, 395], [690, 438], [805, 400], [W, 435]
    ];
    nearPts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Ufka oturan çam ağaçları (Orman) veya antik sütunlar (Harabeler)
    if (biome.id === 'forest') {
      const trees = [
        [45, 432, 34], [85, 418, 42], [140, 412, 36], [260, 424, 38],
        [315, 402, 46], [360, 404, 36], [510, 418, 40], [565, 400, 48],
        [612, 410, 36], [740, 422, 38], [790, 406, 46], [855, 425, 34]
      ];
      trees.forEach(([tx, ty, th]) => {
        ctx.beginPath();
        ctx.moveTo(tx, ty - th);
        ctx.lineTo(tx - th * 0.4, ty);
        ctx.lineTo(tx + th * 0.4, ty);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx, ty - th * 0.65);
        ctx.lineTo(tx - th * 0.52, ty + 6);
        ctx.lineTo(tx + th * 0.52, ty + 6);
        ctx.closePath();
        ctx.fill();
      });
    } else if (biome.id === 'ruins') {
      [75, 290, 560, 770].forEach((rx) => {
        ctx.fillStyle = nearCol;
        ctx.fillRect(rx, 378, 22, 95);
        ctx.fillRect(rx - 5, 372, 32, 8);
        ctx.fillStyle = 'rgba(216, 180, 254, 0.45)';
        ctx.fillRect(rx + 8, 396, 6, 18);
        ctx.fillRect(rx + 8, 422, 6, 10);
      });
    }
  }

  drawForegroundAtmosphere(ctx, biome, camY, windDir) {
    ctx.save();
    this.ambientSpecks.forEach((sp) => {
      sp.phase += 0.045;
      sp.x = (sp.x + sp.vx + windDir * 2.4 + W) % W;
      sp.y = (sp.y + sp.vy + H) % H;
      const sy = ((sp.y - camY * sp.depth * 0.5) % H + H) % H;

      if (biome.id === 'forest') {
        const pulse = 0.4 + 0.6 * Math.abs(Math.sin(sp.phase));
        const fx = sp.x + Math.sin(sp.phase) * 5;
        ctx.fillStyle = `rgba(185, 246, 202, ${0.2 * pulse})`;
        ctx.beginPath();
        ctx.arc(fx, sy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(217, 255, 196, ${0.85 * pulse})`;
        ctx.fillRect(fx - 1.5, sy - 1.5, 3, 3);
      } else if (biome.id === 'mountains' && windDir !== 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.fillRect(sp.x, sy, 32, 2);
      } else if (biome.id === 'snow') {
        ctx.fillStyle = `rgba(240, 249, 255, ${0.45 + sp.depth * 0.4})`;
        ctx.beginPath();
        ctx.arc(sp.x + Math.sin(sp.phase) * 4, sy, sp.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome.id === 'ruins' || biome.id === 'space') {
        ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(sp.phase));
        ctx.fillStyle = biome.accent;
        ctx.fillRect(sp.x, sy, 2.5, 2.5);
        ctx.globalAlpha = 1;
      }
    });
    ctx.restore();
  }

  drawRecordLine(ctx, camY, bestHeight, startY) {
    if (!bestHeight || bestHeight < 20) return;
    const worldY = startY - bestHeight * 10;
    const sy = worldY - camY;
    if (sy < -20 || sy > H + 20) return;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.78)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(W, sy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(10, 18, 32, 0.88)';
    ctx.fillRect(W - 180, sy - 20, 168, 18);
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffd700';
    ctx.textAlign = 'right';
    ctx.fillText(`REKOR: ${bestHeight}m`, W - 18, sy - 7);
    ctx.restore();
  }
}
