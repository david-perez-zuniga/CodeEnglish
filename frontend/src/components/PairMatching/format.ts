export const formatPairMatchingTime = (elapsedMs: number): string => {
  const safeMs = Number.isFinite(elapsedMs) && elapsedMs > 0 ? elapsedMs : 0;
  const seconds = (safeMs / 1000).toFixed(1);
  return `${seconds.padStart(4, '0')}s`;
};
