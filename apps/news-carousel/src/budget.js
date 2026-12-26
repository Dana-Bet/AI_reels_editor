// Spending ledger. Units are never mixed: credits stay credits, USD stays USD.
export class Budget {
  constructor(store, limits) { this.store = store; this.limits = limits; }
  spent(unit, sinceMs) {
    return this.store.data.ledger
      .filter(e => e.unit === unit && e.kind === 'actual' && Date.parse(e.at) >= sinceMs)
      .reduce((a, e) => a + e.amount, 0);
  }
  // Returns null if allowed, else the reason to hold.
  check(unit, quoted) {
    if (quoted == null || Number.isNaN(quoted)) return 'cost unknown: holding paid generation';
    const now = Date.now();
    const cap = (k) => this.limits?.[k]?.[unit] ?? 0;
    if (quoted > cap('per_item')) return `per-item cap ${cap('per_item')} ${unit} < quote ${quoted}`;
    if (this.spent(unit, now - 864e5) + quoted > cap('daily')) return `daily cap ${cap('daily')} ${unit} reached`;
    if (this.spent(unit, now - 30 * 864e5) + quoted > cap('monthly')) return `monthly cap ${cap('monthly')} ${unit} reached`;
    return null;
  }
  record(kind, { storyId, provider, unit, amount, jobId }) {
    this.store.data.ledger.push({ at: new Date().toISOString(), kind, storyId, provider, unit, amount, jobId });
  }
}
