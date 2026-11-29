/* Calculates the background color for the AccessScore pill based on its value (gradient from red to green) */

interface ColorStop {
  score: number;
  hue: number;
  saturation: number;
  lightness: number;
}

const COLOR_STOPS: ColorStop[] = [
  { score: 1, hue: 0, saturation: 70, lightness: 46 }, // #C72323
  { score: 6, hue: 32, saturation: 92, lightness: 33 }, // #A25907
  { score: 7, hue: 62, saturation: 65, lightness: 26 }, // #6B6D17
  { score: 8, hue: 135, saturation: 65, lightness: 30 }, // #1B7E34
  { score: 10, hue: 150, saturation: 75, lightness: 27 } // #117845
];

const accessScoreColor = (score: number): string => {
    if (score === 10) return `hsl(150, 75%, 27%)`

    let resultColor = "transparent";

    COLOR_STOPS.forEach((stop, index) => {
        const nextStop = COLOR_STOPS[index + 1];

        if (score >= stop.score && score <= nextStop.score) {
            const score_norm = (score - stop.score) / (nextStop.score - stop.score);

            const hue = Math.round(stop.hue + score_norm * (nextStop.hue - stop.hue));
            const saturation = Math.round(stop.saturation + score_norm * (nextStop.saturation - stop.saturation));
            const lightness = Math.round(stop.lightness + score_norm * (nextStop.lightness - stop.lightness));

            resultColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
        }
    })

    return resultColor;
}

export default accessScoreColor;