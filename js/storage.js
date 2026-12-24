// js/storage.js — Güvenli LocalStorage Yönetimi (pixel_climb_profile_v2)
const Storage = (() => {
  const PROFILE_KEY = 'pixel_climb_mobile_profile_v1';
  const SETTINGS_KEY = 'pixel_climb_mobile_settings_v1';

  let memoryProfile = null;
  let memorySettings = null;

  function defaultProfile() {
    return {
      coins: 50,
      bestScore: 0,
      bestHeight: 0,
      bestCombo: 0,
      totalRuns: 0,
      bossesDefeated: 0,
      owned: [],
      equipped: {
        hat: null,
        top: null,
        bottom: null,
        shoes: null
      }
    };
  }

  function defaultSettings() {
    return {
      musicVol: 0.6,
      sfxVol: 0.8,
      muted: false,
      crtEnabled: true,
      shakeEnabled: true,
      controlMode: 'buttons', // 'buttons' | 'swipe' | 'hybrid'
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
    } catch (e) {
      // Canvas iframe kum havuzunda bellek içi (in-memory) yedekleme kullanılır
    }
  }

  function profile() {
    const stored = safeGet(PROFILE_KEY);
    if (stored) {
      memoryProfile = Object.assign(defaultProfile(), stored, {
        equipped: Object.assign(defaultProfile().equipped, stored.equipped || {}),
        owned: Array.isArray(stored.owned) ? stored.owned : []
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

  function completeRun({ coins = 0, score = 0, height = 0, maxCombo = 0, bossesDefeated = 0 }) {
    const p = profile();
    p.coins = Math.max(0, (p.coins || 0) + Math.floor(coins));
    p.bestScore = Math.max(p.bestScore || 0, Math.floor(score));
    p.bestHeight = Math.max(p.bestHeight || 0, Math.floor(height));
    p.bestCombo = Math.max(p.bestCombo || 0, Math.floor(maxCombo));
    p.totalRuns = (p.totalRuns || 0) + 1;
    p.bossesDefeated = (p.bossesDefeated || 0) + Math.max(0, Math.floor(bossesDefeated));
    return saveProfile(p);
  }

  function purchase(id, price) {
    const p = profile();
    if (p.owned.includes(id)) {
      return { ok: true, alreadyOwned: true, profile: p };
    }
    if ((p.coins || 0) < price) {
      return { ok: false, reason: 'Yetersiz altın!', profile: p };
    }
    p.coins -= price;
    p.owned.push(id);
    saveProfile(p);
    return { ok: true, profile: p };
  }

  function equip(slot, id) {
    const p = profile();
    if (!p.equipped) p.equipped = {};
    if (p.equipped[slot] === id) {
      p.equipped[slot] = null;
    } else if (!id || p.owned.includes(id)) {
      p.equipped[slot] = id;
    }
    return saveProfile(p);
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

  function resetAll() {
    memoryProfile = defaultProfile();
    safeSet(PROFILE_KEY, memoryProfile);
    return memoryProfile;
  }

  return {
    profile,
    saveProfile,
    completeRun,
    purchase,
    equip,
    settings,
    saveSettings,
    resetAll
  };
})();
