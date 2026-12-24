// js/particles.js — Parçacık, Hayalet İzi (Afterimage), Şok Dalgası ve Uçan Metin Sistemleri
class Particle {
  constructor(x, y, vx, vy, color, size = 5, life = 28, shape = 'square') {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color || '#ffffff';
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.shape = shape; // 'square' | 'star' | 'flame' | 'ice'
    this.gravity = shape === 'flame' ? -0.05 : 0.14;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.vx *= 0.96;
    this.life--;
  }

  draw(ctx, camY) {
    if (this.life <= 0) return;
    const alpha = Math.max(0, this.life / this.maxLife);
    const sy = this.y - camY;
    if (sy < -40 || sy > H + 40) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;

    if (this.shape === 'star') {
      const s = this.size * (0.6 + alpha * 0.6);
      ctx.fillRect(this.x - s * 0.5, sy - s * 1.4, s, s * 2.8);
      ctx.fillRect(this.x - s * 1.4, sy - s * 0.5, s * 2.8, s);
    } else if (this.shape === 'ice') {
      ctx.translate(this.x, sy);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    } else {
      ctx.fillRect(this.x - this.size / 2, sy - this.size / 2, this.size, this.size);
    }
    ctx.restore();
  }
}

class JumpTrail {
  constructor(x, y, w = 39, h = 51, color = '#00e5ff', angle = 0, scaleX = 1, scaleY = 1) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.color = color;
    this.angle = angle;
    this.scaleX = scaleX;
    this.scaleY = scaleY;
    this.life = 14;
    this.maxLife = 14;
  }

  update() {
    this.life--;
  }

  draw(ctx, camY) {
    if (this.life <= 0) return;
    const sy = this.y - camY;
    if (sy < -80 || sy > H + 80) return;

    ctx.save();
    ctx.globalAlpha = (this.life / this.maxLife) * 0.42;
    ctx.translate(this.x + this.w / 2, sy + this.h / 2);
    ctx.rotate(this.angle);
    ctx.scale(this.scaleX, this.scaleY);
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    ctx.restore();
  }
}

class ShockwaveRing {
  constructor(x, y, color = '#ffd54f', maxRadius = 68) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.radius = 8;
    this.maxRadius = maxRadius;
    this.life = 16;
    this.maxLife = 16;
  }

  update() {
    this.radius += (this.maxRadius - this.radius) * 0.25;
    this.life--;
  }

  draw(ctx, camY) {
    if (this.life <= 0) return;
    const sy = this.y - camY;
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(this.x, sy, this.radius, this.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

class FloatingText {
  constructor(x, y, text, color = '#ffd700') {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = 46;
    this.maxLife = 46;
    this.vy = -1.35;
  }

  update() {
    this.y += this.vy;
    this.vy *= 0.96;
    this.life--;
  }

  draw(ctx, camY) {
    if (this.life <= 0) return;
    const sy = this.y - camY;
    if (sy < -40 || sy > H + 40) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
    ctx.font = 'bold 11px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000000';
    ctx.fillText(this.text, this.x + 2, sy + 2);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, this.x, sy);
    ctx.restore();
  }
}
