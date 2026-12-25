// What a snack can be made to admit. Built straight from the label, never by the model.
const number = (value) => {
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 10) / 10 : null;
};

function split(list) {
  const parts = [];
  let depth = 0, part = '';
  for (const c of list) {
    if ('([{'.includes(c)) depth++;
    if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
    if (c === ',' && !depth) { parts.push(part); part = ''; } else part += c;
  }
  return [...parts, part].map((p) => p.trim().replace(/\.$/, '')).filter(Boolean);
}

export function secretsOf(label) {
  if (!label || typeof label !== 'object') return [];
  const secrets = [];
  const list = String(label.ingredients || '').slice(0, 1500);
  const first = split(list.replace(/^\s*(ingredients|noodles)\s*:/i, ''))
    .slice(0, 3).map((p) => p.replace(/\s*[([{].*$/s, '').toLowerCase().slice(0, 50)).filter(Boolean);
  if (first.length === 3) {
    secrets.push({
      id: 'ingredients', topic: 'what it is made of, its main ingredients', ask: /ingredient|made of|made from|what.?s in you|inside you/i,
      proof: first[0], fact: `My first three ingredients are ${first[0]}, ${first[1]} and ${first[2]}.`,
    });
  }
  const amount = (id, value, unit, thing, topic, ask) => {
    const n = number(value);
    if (n === null) return;
    secrets.push({ id, topic, ask, proof: String(n), fact: `I have ${n} ${unit} of ${thing} per 100 grams.` });
  };
  amount('sugar', label.sugar_g, 'grams', 'sugar', 'its sugar', /sugar|sweet/i);
  amount('fat', label.saturated_fat_g, 'grams', 'saturated fat', 'its fat or oil', /\bfat|oil|greas/i);
  amount('salt', label.sodium_mg, 'milligrams', 'sodium', 'its salt or sodium', /salt|sodium/i);
  const codes = [...new Set((list.match(/(?<![\d.])[1-9]\d{2,3}[a-e]?(?![\d.%a-z])/g) || []))];
  if (codes.length) {
    secrets.push({
      id: 'additives', topic: 'its additives, chemicals, colours, preservatives or number codes', ask: /additive|chemical|preserv|colou?r|\bnumbers?\b|code|artificial/i,
      proof: codes[0], fact: `I have ${codes.length} additive ${codes.length === 1 ? 'code' : 'codes'} on my label: ${codes.slice(0, 5).join(', ')}${codes.length > 5 ? ' and more' : ''}.`,
    });
  }
  return secrets;
}
