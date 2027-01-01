import { initialProgress } from '../progression/progress.js';
const key = 'pizza-tycoon-save-v1';

export function loadProgress(storage) {
  try {
    const saved = JSON.parse(storage.getItem(key));
    if (saved?.version !== 1) return initialProgress();
    const p = saved.progress;
    const counters = ['coins', 'day', 'dailyOrders', 'dailyEarnings', 'totalOrders', 'perfectDeliveries'];
    if (!p || !counters.every(k => Number.isSafeInteger(p[k]) && p[k] >= 0)
      || p.day < 1 || p.dailyOrders > p.totalOrders || p.perfectDeliveries > p.totalOrders
      || !Array.isArray(p.purchased) || !p.purchased.every(id => ['sport', 'sign'].includes(id))
      || !['rusty', 'sport'].includes(p.vehicle) || (p.vehicle === 'sport' && !p.purchased.includes('sport'))) return initialProgress();
    return p;
  } catch { return initialProgress(); }
}

export function saveProgress(storage, progress) {
  try { storage.setItem(key, JSON.stringify({ version: 1, progress })); return true; }
  catch { return false; }
}
