export type AspectMean = {
  [aspect: string]: number | null;
}

// Calculates the average aspect scores for a feature based on an array of ratings and a list of keys relevant to the feature type.
export function aspectMeans(ratings: Record<string, number | null>[], aspectKeys: string[]) {
  const meanScores: AspectMean = {};
  
  aspectKeys.forEach(key => {
    const ratingScores = ratings
      .map(rating => rating[key])
      .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
    meanScores[key] = ratingScores.length > 0 ? ratingScores.reduce((acc, value) => acc + value, 0) / ratingScores.length : null;
  })

  return meanScores;
}

// Calculates the overall AccessScore for a feature based on provided mean scores, which can be calculated by aspectMeans, and the weights for each aspect.
export function accessScore(meanScores: AspectMean, aspects: {aspectKey: string, weight: number}[]) {
  let sum = 0;
  let currentWeight = 0;
  
  for (const {aspectKey, weight} of aspects) {
    const mean = meanScores[aspectKey];
    if (typeof mean === 'number' && Number.isFinite(mean)) {
      sum += weight * mean;
      currentWeight += weight;
    }
  }

  if (currentWeight === 0) return null;

  return Math.round((sum / currentWeight) * 10) / 10;
}