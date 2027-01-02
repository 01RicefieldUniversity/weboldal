// Panelpolis – mentés a böngészőben (térképenként külön) és fájlba.
import { serialize, deserialize } from './sim/sim.js';

const K = { save: m => `panelpolis.save.${m}`, settings: 'panelpolis.settings', progress: 'panelpolis.progress' };
function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

export const Store = {
  saveGame(state) { return set(K.save(state.map), serialize(state)); },
  loadGame(map) { const j = get(K.save(map)); if (!j) return null; try { return deserialize(j); } catch (e) { return null; } },
  peek(map) { const j = get(K.save(map)); if (!j) return null; try { const o = JSON.parse(j); return { day: o.day }; } catch (e) { return null; } },
  saveYear(state) { return set(`panelpolis.year.${state.map}`, serialize(state)); },
  loadYear(map) { const j = get(`panelpolis.year.${map}`); if (!j) return null; try { return deserialize(j); } catch (e) { return null; } },
  clear(map) { try { localStorage.removeItem(K.save(map)); } catch (e) { /* nincs tároló */ } },
  settings() { try { return JSON.parse(get(K.settings)) || {}; } catch (e) { return {}; } },
  setSettings(o) { set(K.settings, JSON.stringify(o)); },
  progress() { try { return JSON.parse(get(K.progress)) || {}; } catch (e) { return {}; } },
  setProgress(o) { set(K.progress, JSON.stringify(o)); },
  download(state, year) {
    const blob = new Blob([serialize(state)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `panelpolis-${state.map}-${year}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  async readFile(file) { return deserialize(await file.text()); },
};
