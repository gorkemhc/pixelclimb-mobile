// js/storage.js — Pixel Climb Mobile v2.0 Güvenli Kayıt Yönetimi
const Storage = (() => {
  const PROFILE_KEY = 'pixel_climb_mobile_v2_profile';
  const SETTINGS_KEY = 'pixel_climb_mobile_v2_settings';

  let memoryProfile = null;
  let memorySettings = null;

  function defaultProfile() {
    return {
      coins: 100,
      bestScore: 0,
      bestHeight: 0,
      bestCombo: 0,
      totalRuns: 0,
      bossesDefeated: 0,
      enemiesSmashed: 0,
      cratesBroken: 0,
      feverCount: 0,
      finalBeaten: false,
      ownedChars: ['char_01'],
      selectedChar: 'char_01',
      charStyles: {},
      ownedHats: ['default', 'none'],
      ownedShirts: ['default'],
      ownedThemes: ['classic'],
      selectedTheme: 'classic',
      upgrades: { jetpack: 0, magnet: 0, crate: 0 },
      achievements: [],
      missions: rollMissions()
    };
  }

  function defaultSettings() {
    return {
      musicVol: 0.55,
      sfxVol: 0.85,
      muted: false,
      crtEnabled: true,
      shakeEnabled: true,
      fixedButtons: true, // true = alt sabit tuşlar, false = görünmez dokunmatik + ripple
      leftHanded: false,
      hapticsEnabled: true
    };
  }

  function safeGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function profile() {
    const stored = safeGet(PROFILE_KEY);
    if (stored) {
      const def = defaultProfile();
      memoryProfile = Object.assign(def, stored, {
        ownedChars: Array.isArray(stored.ownedChars) && stored.ownedChars.length ? stored.ownedChars : ['char_01'],
        ownedThemes: Array.isArray(stored.ownedThemes) && stored.ownedThemes.length ? stored.ownedThemes : ['classic'],
        upgrades: Object.assign(def.upgrades, stored.upgrades || {}),
        achievements: Array.isArray(stored.achievements) ? stored.achievements : [],
        charStyles: stored.charStyles && typeof stored.charStyles === 'object' ? stored.charStyles : {},
        ownedHats: Array.isArray(stored.ownedHats) && stored.ownedHats.length ? stored.ownedHats : ['default', 'none'],
        ownedShirts: Array.isArray(stored.ownedShirts) && stored.ownedShirts.length ? stored.ownedShirts : ['default'],
        missions: Array.isArray(stored.missions) && stored.missions.length ? stored.missions : rollMissions()
      });
    } else if (!memoryProfile) {
      memoryProfile = defaultProfile();
    }
    return memoryProfile;
  }

  function saveProfile(p) {
    memoryProfile = p;
    safeSet(PROFILE_KEY, p);
    return memoryProfile;
  }

  function checkAchievements(p) {
    const newly = [];
    ACHIEVEMENTS.forEach((a) => {
      if (!p.achievements.includes(a.id) && a.check(p)) {
        p.achievements.push(a.id);
        newly.push(a);
      }
    });
    return newly;
  }

  function completeRun({ coins = 0, score = 0, height = 0, maxCombo = 0, bossesDefeated = 0, enemies = 0, crates = 0, fevers = 0, finalBeaten = false }) {
    const p = profile();
    p.coins = Math.max(0, (p.coins || 0) + Math.floor(coins));
    p.bestScore = Math.max(p.bestScore || 0, Math.floor(score));
    p.bestHeight = Math.max(p.bestHeight || 0, Math.floor(height));
    p.bestCombo = Math.max(p.bestCombo || 0, Math.floor(maxCombo));
    p.totalRuns = (p.totalRuns || 0) + 1;
    p.bossesDefeated = (p.bossesDefeated || 0) + Math.max(0, Math.floor(bossesDefeated));
    p.enemiesSmashed = (p.enemiesSmashed || 0) + Math.max(0, Math.floor(enemies));
    p.cratesBroken = (p.cratesBroken || 0) + Math.max(0, Math.floor(crates));
    p.feverCount = (p.feverCount || 0) + Math.max(0, Math.floor(fevers));
    if (finalBeaten) p.finalBeaten = true;

    const unlocked = checkAchievements(p);
    saveProfile(p);
    return { profile: p, unlocked };
  }

  function buyCharacter(id) {
    const p = profile();
    const ch = characterFor(id);
    if (!ch) return { ok: false, reason: 'Karakter bulunamadı!' };
    if (p.ownedChars.includes(id)) {
      p.selectedChar = id;
      saveProfile(p);
      return { ok: true, equipped: true, profile: p };
    }
    if ((p.coins || 0) < ch.price) return { ok: false, reason: 'Yetersiz jeton!', profile: p };
    p.coins -= ch.price;
    p.ownedChars.push(id);
    p.selectedChar = id;
    checkAchievements(p);
    saveProfile(p);
    return { ok: true, profile: p };
  }

  function buyTheme(id) {
    const p = profile();
    const th = themeFor(id);
    if (!th) return { ok: false, reason: 'Tema bulunamadı!' };
    if (p.ownedThemes.includes(id)) {
      p.selectedTheme = id;
      saveProfile(p);
      return { ok: true, equipped: true, profile: p };
    }
    if ((p.coins || 0) < th.price) return { ok: false, reason: 'Yetersiz jeton!', profile: p };
    p.coins -= th.price;
    p.ownedThemes.push(id);
    p.selectedTheme = id;
    saveProfile(p);
    return { ok: true, profile: p };
  }

  function buyUpgrade(id) {
    const p = profile();
    const up = UPGRADES.find((u) => u.id === id);
    if (!up) return { ok: false, reason: 'Yükseltme bulunamadı!' };
    const lvl = p.upgrades[id] || 0;
    if (lvl >= up.maxLevel) return { ok: false, reason: 'Maksimum seviye!', profile: p };
    const cost = upgradeCost(up, lvl);
    if ((p.coins || 0) < cost) return { ok: false, reason: 'Yetersiz jeton!', profile: p };
    p.coins -= cost;
    p.upgrades[id] = lvl + 1;
    saveProfile(p);
    return { ok: true, profile: p };
  }

  function settings() {
    const stored = safeGet(SETTINGS_KEY);
    if (stored) {
      memorySettings = Object.assign(defaultSettings(), stored);
    } else if (!memorySettings) {
      memorySettings = defaultSettings();
    }
    return memorySettings;
  }

  function saveSettings(s) {
    memorySettings = Object.assign(settings(), s);
    safeSet(SETTINGS_KEY, memorySettings);
    return memorySettings;
  }


  function setCharStyle(charId, patch) {
    const p = profile();
    p.charStyles = p.charStyles || {};
    p.charStyles[charId] = Object.assign({ hat: 'default', shirt: 'default' }, p.charStyles[charId] || {}, patch);
    saveProfile(p);
    return p.charStyles[charId];
  }


  function buyHat(hatId, charId) {
    const p = profile();
    const hat = STYLE_HATS.find((h) => h.id === hatId);
    if (!hat) return { ok: false, reason: 'Şapka bulunamadı!' };
    p.ownedHats = p.ownedHats || ['default', 'none'];
    if (!p.ownedHats.includes(hatId)) {
      if ((p.coins || 0) < hat.price) return { ok: false, reason: `Yetersiz jeton! (${hat.price.toLocaleString('tr-TR')})` };
      p.coins -= hat.price;
      p.ownedHats.push(hatId);
      saveProfile(p);
      setCharStyle(charId, { hat: hatId });
      return { ok: true, bought: true, item: hat };
    }
    setCharStyle(charId, { hat: hatId });
    return { ok: true, equipped: true, item: hat };
  }

  function buyShirt(shirtId, charId) {
    const p = profile();
    const sh = STYLE_SHIRTS.find((s) => s.id === shirtId);
    if (!sh) return { ok: false, reason: 'Renk bulunamadı!' };
    p.ownedShirts = p.ownedShirts || ['default'];
    if (!p.ownedShirts.includes(shirtId)) {
      if ((p.coins || 0) < sh.price) return { ok: false, reason: `Yetersiz jeton! (${sh.price.toLocaleString('tr-TR')})` };
      p.coins -= sh.price;
      p.ownedShirts.push(shirtId);
      saveProfile(p);
      setCharStyle(charId, { shirt: shirtId });
      return { ok: true, bought: true, item: sh };
    }
    setCharStyle(charId, { shirt: shirtId });
    return { ok: true, equipped: true, item: sh };
  }

  function resetAll() {
    memoryProfile = defaultProfile();
    safeSet(PROFILE_KEY, memoryProfile);
    return memoryProfile;
  }

  return {
    profile,
    saveProfile,
    completeRun,
    buyCharacter,
    buyTheme,
    buyUpgrade,
    checkAchievements,
    settings,
    saveSettings,
    setCharStyle,
    buyHat,
    buyShirt,
    resetAll
  };
})();
