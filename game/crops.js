// The five crops: their costs, growth times, payoffs and season fits. Every crop has
// its own palette and fruit shape, so it stays recognisable at every growth stage.
// Season fit: 'best' grows faster and yields one extra, 'ok' is normal, 'poor'
// grows at half speed. The choice of what to plant is the choice of what the
// current season rewards.

export const CROP_IDS = ['sunberry', 'moonmelon', 'emberchili', 'frostpea', 'starcarrot'];

export const CROPS = {
  sunberry: {
    id: 'sunberry', name: 'Sunberry', seedCost: 6, daysToGrow: 2, yield: 2, sellPrice: 7,
    leaf: '#3e8e3a', fruit: '#e8483f', accent: '#ffb03a',
    fit: { Spring: 'ok', Summer: 'best', Autumn: 'ok', Winter: 'poor' },
    blurb: 'Fast, sunny, sweet',
  },
  moonmelon: {
    id: 'moonmelon', name: 'Moonmelon', seedCost: 12, daysToGrow: 4, yield: 2, sellPrice: 16,
    leaf: '#2f7d4f', fruit: '#7fd08a', accent: '#e8f7c8',
    fit: { Spring: 'poor', Summer: 'best', Autumn: 'ok', Winter: 'poor' },
    blurb: 'Slow, big, valuable',
  },
  emberchili: {
    id: 'emberchili', name: 'Ember Chili', seedCost: 8, daysToGrow: 3, yield: 3, sellPrice: 9,
    leaf: '#357a33', fruit: '#d9381e', accent: '#ff7a3c',
    fit: { Spring: 'ok', Summer: 'best', Autumn: 'ok', Winter: 'poor' },
    blurb: 'Hot harvest, 3 pods',
  },
  frostpea: {
    id: 'frostpea', name: 'Frost Pea', seedCost: 5, daysToGrow: 2, yield: 3, sellPrice: 5,
    leaf: '#4a9e6b', fruit: '#6fd68f', accent: '#dff5e3',
    fit: { Spring: 'best', Summer: 'poor', Autumn: 'best', Winter: 'ok' },
    blurb: 'Loves the cold seasons',
  },
  starcarrot: {
    id: 'starcarrot', name: 'Star Carrot', seedCost: 4, daysToGrow: 3, yield: 2, sellPrice: 6,
    leaf: '#3f9142', fruit: '#f5821f', accent: '#ffd23e',
    fit: { Spring: 'ok', Summer: 'ok', Autumn: 'best', Winter: 'poor' },
    blurb: 'Cheap, steady, autumn star',
  },
};

export const START_SEEDS = { sunberry: 3, moonmelon: 1, emberchili: 2, frostpea: 3, starcarrot: 3 };

/** Growth stage 0..3 from progress 0..1: seed mound, sprout, growing bush, ripe. */
export function growthStage(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.3) return 1;
  return 0;
}

export function isRipe(progress) {
  return progress >= 1;
}

/** How much progress one watered day adds, given the crop and the season. */
export function dailyGrowth(crop, seasonName) {
  const fit = crop.fit[seasonName] ?? 'ok';
  if (fit === 'best') return 0.34 * 1.5;
  if (fit === 'poor') return 0.34 * 0.5;
  return 0.34;
}

/** Yield when harvested, including the in-season bonus fruit. */
export function harvestYield(crop, seasonName) {
  const fit = crop.fit[seasonName] ?? 'ok';
  return crop.yield + (fit === 'best' ? 1 : 0);
}

export function seasonFitLabel(crop, seasonName) {
  const fit = crop.fit[seasonName] ?? 'ok';
  if (fit === 'best') return 'IN SEASON +1';
  if (fit === 'poor') return 'OUT OF SEASON';
  return 'in season';
}

/** Short fit tag for the seed row, sized to fit beside the BUY button. */
export function seasonFitTag(crop, seasonName) {
  const fit = crop.fit[seasonName] ?? 'ok';
  if (fit === 'best') return '★ BEST';
  if (fit === 'poor') return 'POOR';
  return '';
}
