import { rules } from '../config/content.js';
export function deliveryReward(seconds, condition, base = rules.baseReward) {
  const speed = Math.round(rules.speedBonus * Math.max(0, Math.min(1, (rules.fastSeconds * 2 - seconds) / rules.fastSeconds)));
  const quality = Math.round(rules.conditionBonus * Math.max(0, Math.min(100, condition)) / 100);
  return { base, speed, quality, total: base + speed + quality };
}
