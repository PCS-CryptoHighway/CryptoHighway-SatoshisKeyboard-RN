export const calculateMR = (timestamps: number[]) => {
  if (timestamps.length < 5) return 0;

  let maxCPS = 0;
  const K = 4;

  for (let i = K; i < timestamps.length; i++) {
    const timeStart = timestamps[i - K];
    const timeEnd = timestamps[i];

    const deltaT = timeEnd - timeStart;

    if (deltaT > 0) {
      const currentCPS = K / (deltaT / 1000);

      if (currentCPS > maxCPS) {
        maxCPS = currentCPS;
      }
    }
  }
  return parseFloat(maxCPS.toFixed(6));
};
