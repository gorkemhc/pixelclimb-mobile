// js/shop.js — Pixel Climb Mobile v2.0 (Karakterler, Arka Plan Temaları, Yükseltmeler, Rozetler)
class Shop {
  constructor() {
    this.activeTab = 'chars'; // 'chars' | 'themes' | 'upgrades' | 'badges'
    this.bound = false;
  }

  bind() {
    if (this.bound) return;
    this.bound = true;

    document.querySelectorAll('[data-shop-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.getAttribute('data-shop-tab') || 'chars';
        Sfx.button();
        this.render();
      });
    });

    const grid = document.getElementById('shop-grid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-shop-action]');
        if (!btn) return;
        const type = btn.getAttribute('data-shop-action');
        const id = btn.getAttribute('data-item-id');
        let res = null;

        if (type === 'char') {
          res = Storage.buyCharacter(id);
          if (res.ok) {
            const ch = characterFor(id);
            Sfx[res.equipped ? 'button' : 'powerup']();
            this.message(res.equipped ? `${ch.name} seçildi!` : `${ch.name} açıldı ve seçildi!`);
          }
        } else if (type === 'theme') {
          res = Storage.buyTheme(id);
          if (res.ok) {
            const th = themeFor(id);
            Sfx[res.equipped ? 'button' : 'powerup']();
            this.message(res.equipped ? `${th.name} teması aktif!` : `${th.name} teması açıldı!`);
          }
        } else if (type === 'style-hat') {
          res = Storage.buyHat(id, Storage.profile().selectedChar || 'char_01');
          if (res.ok) {
            Sfx[res.bought ? 'powerup' : 'button']();
            this.message(res.bought ? `${res.item.name} satın alındı ve takıldı!` : `${res.item.name} takıldı!`);
          }
        } else if (type === 'style-shirt') {
          res = Storage.buyShirt(id, Storage.profile().selectedChar || 'char_01');
          if (res.ok) {
            Sfx[res.bought ? 'powerup' : 'button']();
            this.message(res.bought ? `${res.item.name} rengi satın alındı ve giyildi!` : `${res.item.name} rengi seçildi!`);
          }
        } else if (type === 'upgrade') {
          res = Storage.buyUpgrade(id);
          if (res.ok) {
            const up = UPGRADES.find((u) => u.id === id);
            Sfx.powerup();
            this.message(`${up ? up.name : 'Yükseltme'} geliştirildi!`);
          }
        }

        if (res && !res.ok) {
          Sfx.hit();
          this.message(res.reason || 'Yetersiz jeton!');
        }

        if (window.game && window.game.player) {
          window.game.player.syncEquipment();
        }
        this.render();
      });
    }
  }

  open() {
    this.bind();
    const el = document.getElementById('screen-shop');
    if (el) el.classList.remove('hidden');
    this.message('10 karakter, 4 arka plan teması ve kalıcı güçlendirmeler!');
    this.render();
  }

  close() {
    const el = document.getElementById('screen-shop');
    if (el) el.classList.add('hidden');
  }

  message(text) {
    const msgEl = document.getElementById('shop-message');
    if (msgEl) msgEl.textContent = text;
  }

  renderPreview() {
    const canvas = document.getElementById('shop-preview-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(76, 201, 240, 0.25)';
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, canvas.height - 12, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (typeof Player === 'function') {
      const p = new Player(0, 0);
      p.scaleX = 1.08;
      p.scaleY = 1.08;
      p.drawSprite(ctx, canvas.width / 2, canvas.height / 2 + 4, 18, false);
    }
  }

  render() {
    const prof = Storage.profile();
    const coinsEl = document.getElementById('shop-coins-value');
    if (coinsEl) coinsEl.textContent = Number(prof.coins || 0).toLocaleString('tr-TR');

    document.querySelectorAll('[data-shop-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-shop-tab') === this.activeTab);
    });

    this.renderPreview();

    const grid = document.getElementById('shop-grid');
    if (!grid) return;

    if (this.activeTab === 'chars') {
      const selCharId = prof.selectedChar || 'char_01';
      const curStyle = (prof.charStyles && prof.charStyles[selCharId]) || { hat: 'default', shirt: 'default' };
      const ownedHats = prof.ownedHats || ['default', 'none'];
      const ownedShirts = prof.ownedShirts || ['default'];
      const stylePanel = `
        <div class="style-box">
          <div class="style-title">Stil Mağazası — Seçili Karaktere Özel</div>
          <div class="style-sub">Şapkalar</div>
          <div class="style-row">
            ${STYLE_HATS.map((h) => {
              const own = ownedHats.includes(h.id);
              const act = curStyle.hat === h.id;
              return `<button type="button" class="style-pill ${act ? 'active' : (own ? '' : 'locked')}" data-shop-action="style-hat" data-item-id="${h.id}">${h.name}${own ? '' : ` <small>${h.price}</small>`}</button>`;
            }).join('')}
          </div>
          <div class="style-sub">Tişört Renkleri</div>
          <div class="style-row">
            ${STYLE_SHIRTS.map((s) => {
              const own = ownedShirts.includes(s.id);
              const act = curStyle.shirt === s.id;
              return `<button type="button" class="style-swatch-wrap ${act ? 'active' : (own ? '' : 'locked')}" data-shop-action="style-shirt" data-item-id="${s.id}" title="${s.name}"><span class="style-swatch-dot" style="background:${s.color || 'linear-gradient(135deg,#ef4444,#38bdf8)'};">${s.color ? '' : '↺'}</span><small>${own ? (act ? '✓' : s.name) : s.price}</small></button>`;
            }).join('')}
          </div>
        </div>
      `;
      grid.innerHTML = stylePanel + CHARACTERS.map((ch) => {
        const owned = prof.ownedChars.includes(ch.id);
        const equipped = prof.selectedChar === ch.id;
        const btnLabel = equipped ? 'SEÇİLİ' : (owned ? 'SEÇ' : (ch.price === 0 ? 'ÜCRETSİZ AL' : `${ch.price.toLocaleString('tr-TR')} ALTIN`));
        const btnClass = equipped ? 'btn-equipped' : (owned ? 'btn-equip' : 'btn-buy');
        return `
          <div class="shop-card ${equipped ? 'equipped' : ''}">
            <div class="shop-card-header">
              <canvas class="char-thumb" data-char-id="${ch.id}" width="48" height="60"></canvas>
              <div class="shop-card-title-wrap">
                <div class="shop-item-name">#${ch.stage} ${ch.name}</div>
                <div class="shop-item-slot">${ch.price === 0 ? 'Ücretsiz' : 'Evrim Karakter'}</div>
              </div>
            </div>
            <div class="shop-item-perk">${ch.desc}</div>
            <button type="button" class="shop-action-btn ${btnClass}" data-shop-action="char" data-item-id="${ch.id}">
              ${btnLabel}
            </button>
          </div>
        `;
      }).join('');

      grid.querySelectorAll('.char-thumb').forEach((c) => {
        const id = c.getAttribute('data-char-id');
        if (typeof Player === 'function') {
          const p = new Player(0, 0);
          p.charId = id;
          p.char = characterFor(id);
          p.charStyle = (prof.charStyles && prof.charStyles[id]) || { hat: 'default', shirt: 'default' };
          p.hasAuraRingPerk = (p.char.stage || 1) >= 6;
          p.auraRingColor = p.char.aura || p.char.crown || '#38bdf8';
          p.auraShieldActive = p.hasAuraRingPerk;
          p.scaleX = 0.85;
          p.scaleY = 0.85;
          p.drawSprite(c.getContext('2d'), 24, 34, 10, false);
        }
      });
    } else if (this.activeTab === 'themes') {
      grid.innerHTML = BG_THEMES.map((th) => {
        const owned = prof.ownedThemes.includes(th.id);
        const equipped = prof.selectedTheme === th.id;
        const btnLabel = equipped ? 'AKTİF TEMA' : (owned ? 'KULLAN' : (th.price === 0 ? 'ÜCRETSİZ AL' : `${th.price.toLocaleString('tr-TR')} ALTIN`));
        const btnClass = equipped ? 'btn-equipped' : (owned ? 'btn-equip' : 'btn-buy');
        return `
          <div class="shop-card ${equipped ? 'equipped' : ''}">
            <canvas class="theme-scene-canvas" data-theme-id="${th.id}" width="160" height="64"></canvas>
            <div class="shop-item-name">${th.name}</div>
            <div class="shop-item-perk">${th.desc}</div>
            <button type="button" class="shop-action-btn ${btnClass}" data-shop-action="theme" data-item-id="${th.id}">
              ${btnLabel}
            </button>
          </div>
        `;
      }).join('');
      grid.querySelectorAll('.theme-scene-canvas').forEach((c) => {
        const th = themeFor(c.getAttribute('data-theme-id'));
        const tctx = c.getContext('2d');
        const cw = c.width, ch = c.height;
        const g = tctx.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, th.skyTop || '#0d2b45');
        g.addColorStop(1, th.horizonGlow || th.preview[1] || '#547e64');
        tctx.fillStyle = g;
        tctx.fillRect(0, 0, cw, ch);
        // Mini yıldızlar
        tctx.fillStyle = '#fff';
        for (let i = 0; i < 12; i++) {
          tctx.fillRect((i * 29 + 7) % cw, (i * 17 + 5) % (ch * 0.55), 2, 2);
        }
        // Mini ay / gezegen
        tctx.fillStyle = th.accent || '#fde047';
        tctx.beginPath();
        tctx.arc(cw * 0.78, ch * 0.28, 7, 0, Math.PI * 2);
        tctx.fill();
        // Mini dağ / şehir silüeti
        tctx.fillStyle = th.mtnNear || '#0c222a';
        if (th.id === 'cyber') {
          for (let bx = 0; bx < cw; bx += 18) {
            const bh = 16 + ((bx * 7) % 18);
            tctx.fillRect(bx, ch - bh, 14, bh);
          }
        } else {
          tctx.beginPath();
          tctx.moveTo(0, ch);
          tctx.lineTo(32, ch - 26);
          tctx.lineTo(68, ch - 12);
          tctx.lineTo(106, ch - 30);
          tctx.lineTo(cw, ch - 14);
          tctx.lineTo(cw, ch);
          tctx.closePath();
          tctx.fill();
        }
        // Mini çim/platform önizlemesi
        const pTop = th.platTop || '#5ab552';
        const pBody = th.platBody || '#6d4c41';
        tctx.fillStyle = pBody;
        tctx.fillRect(22, ch - 16, 46, 8);
        tctx.fillStyle = pTop;
        tctx.fillRect(22, ch - 18, 46, 4);
        tctx.fillStyle = pBody;
        tctx.fillRect(92, ch - 28, 42, 8);
        tctx.fillStyle = pTop;
        tctx.fillRect(92, ch - 30, 42, 4);
      });
    } else if (this.activeTab === 'upgrades') {
      grid.innerHTML = UPGRADES.map((up) => {
        const lvl = (prof.upgrades && prof.upgrades[up.id]) || 0;
        const isMax = lvl >= up.maxLevel;
        const cost = upgradeCost(up, lvl);
        return `
          <div class="shop-card ${isMax ? 'equipped' : ''}">
            <div class="shop-item-name">${up.name}</div>
            <div class="shop-item-slot">Seviye ${lvl} / ${up.maxLevel}</div>
            <div class="up-pips">${Array.from({ length: up.maxLevel }, (_, i) => `<span class="${i < lvl ? 'on' : ''}"></span>`).join('')}</div>
            <div class="shop-item-perk">${up.desc}</div>
            <button type="button" class="shop-action-btn ${isMax ? 'btn-equipped' : 'btn-buy'}" data-shop-action="upgrade" data-item-id="${up.id}" ${isMax ? 'disabled' : ''}>
              ${isMax ? 'MAKSİMUM' : (cost === 0 ? 'ÜCRETSİZ GELİŞTİR' : `${cost.toLocaleString('tr-TR')} ALTIN`)}
            </button>
          </div>
        `;
      }).join('');
    } else if (this.activeTab === 'badges') {
      grid.innerHTML = ACHIEVEMENTS.map((a) => {
        const unlocked = prof.achievements.includes(a.id);
        return `
          <div class="shop-card badge-card ${unlocked ? 'equipped' : 'locked'}">
            <div class="shop-item-name">${unlocked ? '★ ' : '🔒 '}${a.name}</div>
            <div class="shop-item-perk">${a.desc}</div>
          </div>
        `;
      }).join('');
    }
  }
}
