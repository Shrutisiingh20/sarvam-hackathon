/** 0 to 1: how alike two lines sound once spelling differences are ignored. */
export function alike(a: string, b: string) {
  const f = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{M}\d]/gu, '').replace(/aa/g, 'a').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/(.)h/g, '$1').replace(/(.)\1/g, '$1'), x = f(a), y = f(b);
  let row = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) { const next = [i]; for (let j = 1; j <= y.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); row = next; }
  return 1 - row[y.length] / Math.max(x.length, y.length, 1);
}
