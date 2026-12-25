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
      grid.innerHTML = CHARACTERS.map((ch) => {
        const owned = prof.ownedChars.includes(ch.id);
        const equipped = prof.selectedChar === ch.id;
        const btnLabel = equipped ? 'SEÇİLİ' : (owned ? 'SEÇ' : `${ch.price.toLocaleString('tr-TR')} ALTIN`);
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
          p.scaleX = 0.85;
          p.scaleY = 0.85;
          p.drawSprite(c.getContext('2d'), 24, 34, 10, false);
        }
      });
    } else if (this.activeTab === 'themes') {
      grid.innerHTML = BG_THEMES.map((th) => {
        const owned = prof.ownedThemes.includes(th.id);
        const equipped = prof.selectedTheme === th.id;
        const btnLabel = equipped ? 'AKTİF TEMA' : (owned ? 'KULLAN' : `${th.price.toLocaleString('tr-TR')} ALTIN`);
        const btnClass = equipped ? 'btn-equipped' : (owned ? 'btn-equip' : 'btn-buy');
        return `
          <div class="shop-card ${equipped ? 'equipped' : ''}">
            <div class="theme-preview-bar" style="background: linear-gradient(135deg, ${th.preview[0]}, ${th.preview[1]});"></div>
            <div class="shop-item-name">${th.name}</div>
            <div class="shop-item-perk">${th.desc}</div>
            <button type="button" class="shop-action-btn ${btnClass}" data-shop-action="theme" data-item-id="${th.id}">
              ${btnLabel}
            </button>
          </div>
        `;
      }).join('');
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
              ${isMax ? 'MAKSİMUM' : `${cost.toLocaleString('tr-TR')} ALTIN`}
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
