function normalize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[.,!?;:()"'’“”\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a, b) {
  a = normalize(a);
  b = normalize(b);
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = new Array(n + 1);
  for (let j = 0; j <= n; j++) dp[j] = j;

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = Math.min(prev + 1, dp[j] + 1, dp[j - 1] + 1);
      }
      prev = tmp;
    }
  }
  return dp[n];
}

export function similarityPercent(referenceText, hypothesisText) {
  const a = normalize(referenceText);
  const b = normalize(hypothesisText);
  if (!a && !b) return 100;
  const distance = levenshtein(a, b);
  const maxLen = Math.max(a.length, b.length) || 1;
  const similarity = 1 - distance / maxLen;
  return Math.max(0, Math.min(1, similarity)) * 100;
}

export default {
  levenshtein,
  similarityPercent,
};







