import { describe, expect, it } from 'vitest';
import { createGame } from '../src/game/game.js';
import { initialProgress } from '../src/progression/progress.js';
import { deliveryReward } from '../src/delivery/rewards.js';
import { loadProgress, saveProgress } from '../src/persistence/save.js';

describe('core gameplay', () => {
  const setup = () => createGame(initialProgress(), () => {});
  const deliver = game => { expect(game.bake(game.order)).toBe(true); return game.deliver(); };
  it('requires an accurate pizza and rewards each delivery once', () => {
    const game = setup();
    expect(game.bake({ dough: 'wrong', sauce: 'tomato', toppings: [] })).toBe(false);
    expect(deliver(game).total).toBe(40);
    expect(game.deliver()).toBe(null);
    expect(game.progress.coins).toBe(50); // includes first-delivery achievement
    expect(game.progress.dailyOrders).toBe(1);
  });
  it('always grants base reward and reduces bonus for damage or delay', () => {
    expect(deliveryReward(120, 0).total).toBe(20);
    const game = setup();
    game.bake(game.order); game.tick(120);
    for (let i = 0; i < 10; i++) game.collision();
    expect(game.condition).toBe(0);
    expect(game.deliver().total).toBe(20);
  });
  it('allows extra orders, day threshold and independent unlock paths', () => {
    const game = setup();
    expect(game.closeDay()).toBe(false);
    deliver(game); deliver(game);
    expect(game.buy('sport')).toBe(false);
    expect(game.buy('sign')).toBe(false);
    deliver(game); deliver(game);
    expect(game.buy('sign')).toBe(true);
    expect(game.buy('sign')).toBe(false);
    expect(game.closeDay()).toBe(true);
    expect(game.progress.day).toBe(2);
    expect(game.progress.dailyOrders).toBe(0);
    expect(game.buy('sport')).toBe(true);
    expect(game.progress.vehicle).toBe('sport');
    expect(game.selectVehicle('rusty')).toBe(true);
    expect(game.progress.vehicle).toBe('rusty');
    expect(game.selectVehicle('sport')).toBe(true);
  });
  it('does not close the day during active delivery', () => {
    const game = setup();
    deliver(game); deliver(game); deliver(game);
    game.bake(game.order);
    expect(game.closeDay()).toBe(false);
  });
  it('saves and restores progress, not an interrupted delivery', () => {
    const storage = { value: null, getItem() { return this.value; }, setItem(k, v) { this.value = v; } };
    const game = createGame(loadProgress(storage), p => saveProgress(storage, p));
    deliver(game); game.bake(game.order);
    const restored = createGame(loadProgress(storage), () => {});
    expect(restored.progress.coins).toBe(50);
    expect(restored.phase).toBe('ready');
    storage.value = 'invalid';
    expect(loadProgress(storage)).toEqual(initialProgress());
  });
});
