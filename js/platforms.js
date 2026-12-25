// js/platforms.js — 7 Farklı Fiziksel Platform Türü ve 2.5D Derinlikli Çizim
const PLAT_NORMAL = 1;
const PLAT_MOVING = 2;
const PLAT_CRUMBLE = 3;
const PLAT_ICE = 4;
const PLAT_SPRING = 5;
const PLAT_CONVEYOR = 6; // Yatay itmeli konveyör bant platformu
const PLAT_PHASE = 7;    // Periyodik görünür/kaybolur hayalet faz platformu

class Platform {
  constructor(x, y, w = 96, type = PLAT_NORMAL) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = 18;
    this.type = type;
    this.scored = false;

    this.vx = type === PLAT_MOVING ? (Math.random() < 0.5 ? 2.1 : -2.1) : 0;

    this.crumbling = false;
    this.crumbleTimer = 38;
    this.broken = false;

    this.springOffset = 0;

    this.conveyorDir = Math.random() < 0.5 ? 1 : -1;
    this.conveyorSpeed = 2.35 * this.conveyorDir;
    this.conveyorTick = 0;

    this.phaseTick = Math.floor(Math.random() * 120);
    this.phaseSolid = true;
    this.phaseAlpha = 1.0;

    this.bumpY = 0;
  }

  triggerLandBump() {
    this.bumpY = 5;
    if (this.type === PLAT_SPRING) {
      this.springOffset = 8;
    }
    if (this.type === PLAT_CRUMBLE && !this.crumbling) {
      this.crumbling = true;
    }
  }

  update() {
    if (this.broken) return;

    if (this.bumpY > 0) {
      this.bumpY *= 0.72;
      if (this.bumpY < 0.2) this.bumpY = 0;
    }
    if (this.springOffset > 0) {
      this.springOffset *= 0.8;
    }

    if (this.type === PLAT_MOVING) {
      this.x += this.vx;
      if (this.x < 16) {
        this.x = 16;
        this.vx = Math.abs(this.vx);
      } else if (this.x + this.w > W - 16) {
        this.x = W - 16 - this.w;
        this.vx = -Math.abs(this.vx);
      }
    } else if (this.type === PLAT_CRUMBLE && this.crumbling) {
      this.crumbleTimer--;
      if (this.crumbleTimer <= 0) {
        this.broken = true;
      }
    } else if (this.type === PLAT_CONVEYOR) {
      this.conveyorTick = (this.conveyorTick + 1) % 36;
    } else if (this.type === PLAT_PHASE) {
      this.phaseTick = (this.phaseTick + 1) % 180;
      this.phaseSolid = this.phaseTick < 125;
      if (this.phaseTick < 100) {
        this.phaseAlpha = 1.0;
      } else if (this.phaseTick < 125) {
        this.phaseAlpha = (this.phaseTick % 6 < 3) ? 0.85 : 0.35;
      } else {
        this.phaseAlpha = 0.20;
      }
    }
  }

  draw(ctx, camY, currentBiome) {
    if (this.broken) return;
    const sy = Math.round(this.y - camY + this.bumpY);
    if (sy < -40 || sy > H + 40) return;

    let shakeX = 0;
    if (this.type === PLAT_CRUMBLE && this.crumbling) {
      shakeX = (Math.random() - 0.5) * 5;
    }
    const sx = Math.round(this.x + shakeX);

    ctx.save();
    if (this.type === PLAT_PHASE) {
      ctx.globalAlpha = this.phaseAlpha;
    }

    let topColor = currentBiome ? currentBiome.platTop : '#5ab552';
    let bodyColor = currentBiome ? currentBiome.platBody : '#6d4c41';
    let shadowColor = currentBiome ? currentBiome.platShadow : '#3e2723';

    if (this.type === PLAT_MOVING) {
      topColor = '#4fc3f7';
      bodyColor = '#0277bd';
      shadowColor = '#01579b';
    } else if (this.type === PLAT_CRUMBLE) {
      topColor = '#ffb74d';
      bodyColor = '#bf360c';
      shadowColor = '#4e342e';
    } else if (this.type === PLAT_ICE) {
      topColor = '#e0f7fa';
      bodyColor = '#4dd0e1';
      shadowColor = '#00838f';
    } else if (this.type === PLAT_CONVEYOR) {
      topColor = '#ffd54f';
      bodyColor = '#37474f';
      shadowColor = '#263238';
    } else if (this.type === PLAT_PHASE) {
      topColor = '#ea80fc';
      bodyColor = '#6a1b9a';
      shadowColor = '#38006b';
    }

    // 3D Alt kalınlık / perspektif taban yüzeyi
    ctx.fillStyle = shadowColor;
    ctx.fillRect(sx + 3, sy + this.h - 1, this.w - 2, 7);
    ctx.fillRect(sx + this.w - 3, sy + 4, 5, this.h + 1);

    // Ana 3D gövde
    ctx.fillStyle = bodyColor;
    ctx.fillRect(sx, sy + 3, this.w, this.h - 2);

    // Gerçekçi piksel tuğla / toprak doku detayları
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let bx = 10; bx < this.w - 10; bx += 22) {
      ctx.fillRect(sx + bx, sy + 9, 2, 8);
      ctx.fillRect(sx + bx + 8, sy + 13, 6, 2);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    for (let bx = 4; bx < this.w - 12; bx += 22) {
      ctx.fillRect(sx + bx, sy + 7, 10, 2);
    }

    // Üst çim / zemin yüzeyi + katmanlı dişler
    ctx.fillStyle = topColor;
    ctx.fillRect(sx, sy, this.w, 6);
    for (let gx = 4; gx < this.w - 6; gx += 12) {
      ctx.fillRect(sx + gx, sy + 6, 5, (gx % 24 === 4) ? 3 : 2);
    }

    // Sol üst 3D parlama kenarı
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.fillRect(sx + 2, sy + 1, this.w - 4, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(sx, sy + 1, 2, this.h - 1);

    if (this.type === PLAT_ICE) {
      ctx.fillStyle = '#ffffff';
      for (let i = 10; i < this.w - 10; i += 22) {
        ctx.fillRect(sx + i, sy + 6, 4, 5);
      }
    } else if (this.type === PLAT_CRUMBLE) {
      ctx.fillStyle = '#212121';
      ctx.fillRect(sx + this.w * 0.3, sy + 2, 2, 10);
      ctx.fillRect(sx + this.w * 0.3 + 2, sy + 8, 6, 2);
      ctx.fillRect(sx + this.w * 0.68, sy + 3, 2, 11);
    } else if (this.type === PLAT_CONVEYOR) {
      ctx.fillStyle = '#ffab00';
      const step = 18;
      // Doğru yönlü modulo hesabı (sıfır sıçrama)
      const offset = ((this.conveyorTick * 0.6 * this.conveyorDir) % step + step) % step;
      for (let i = 6; i < this.w - 12; i += step) {
        const cx = sx + i + offset * 0.5;
        if (cx + 6 <= sx + this.w - 2) {
          ctx.fillRect(cx, sy + 7, 5, 3);
          ctx.fillRect(cx + (this.conveyorDir > 0 ? 3 : -3), sy + 10, 5, 3);
        }
      }
    } else if (this.type === PLAT_PHASE) {
      ctx.fillStyle = '#ffffff';
      for (let i = 14; i < this.w - 10; i += 20) {
        ctx.fillRect(sx + i, sy + 8, 4, 4);
      }
    }

    if (this.type === PLAT_SPRING) {
      const spX = sx + this.w / 2 - 12;
      const spH = Math.max(5, 11 - this.springOffset);
      const spY = sy - spH;
      ctx.fillStyle = '#9e9e9e';
      ctx.fillRect(spX + 4, spY + 3, 16, spH - 3);
      ctx.fillStyle = '#ffeb3b';
      ctx.fillRect(spX, spY, 24, 5);
      ctx.fillStyle = '#f44336';
      ctx.fillRect(spX + 2, spY + 1, 20, 3);
    }

    ctx.restore();
  }
}
