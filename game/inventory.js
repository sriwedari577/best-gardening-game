// Coins, seed stocks and the harvest basket: buying seeds, banking produce, and
// the running score. Selling converts the whole harvest basket to coins at once;
// coinsEarned is the goal score and only ever grows.

import { CROPS, START_SEEDS } from './crops.js';
import { TUNING } from './config.js';

export function createInventory() {
  return {
    coins: TUNING.startCoins,
    coinsEarned: 0,
    harvests: 0,
    seeds: { ...START_SEEDS },
    produce: { sunberry: 0, moonmelon: 0, emberchili: 0, frostpea: 0, starcarrot: 0 },
  };
}

/** Buy one seed of a crop when the coins cover it. */
export function buySeed(inventory, cropId) {
  const crop = CROPS[cropId];
  if (inventory.coins < crop.seedCost) return { ok: false, reason: 'Not enough coins — harvest and sell first' };
  inventory.coins -= crop.seedCost;
  inventory.seeds[cropId] += 1;
  return { ok: true, reason: `Bought 1 ${crop.name} seed` };
}

/** Bank a harvest: produce goes to the basket, counted for the score later. */
export function bankHarvest(inventory, cropId, count) {
  inventory.produce[cropId] += count;
  inventory.harvests += 1;
}

/** Value of everything currently in the harvest basket, in coins. */
export function basketValue(inventory) {
  let total = 0;
  for (const [id, count] of Object.entries(inventory.produce)) total += count * CROPS[id].sellPrice;
  return total;
}

/** Sell the whole basket: coins and the goal score both rise by its value. */
export function sellBasket(inventory) {
  const value = basketValue(inventory);
  if (value <= 0) return { ok: false, reason: 'Basket is empty — harvest something first', value: 0 };
  for (const id of Object.keys(inventory.produce)) inventory.produce[id] = 0;
  inventory.coins += value;
  inventory.coinsEarned += value;
  return { ok: true, reason: `Sold harvest for ${value} coins`, value };
}

export function totalSeeds(inventory) {
  return Object.values(inventory.seeds).reduce((a, b) => a + b, 0);
}

export function totalProduce(inventory) {
  return Object.values(inventory.produce).reduce((a, b) => a + b, 0);
}

export function goalReached(inventory) {
  return inventory.coinsEarned >= TUNING.goalCoins;
}
