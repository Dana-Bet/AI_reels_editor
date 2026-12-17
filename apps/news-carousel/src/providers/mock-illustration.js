// MOCK illustration provider. Results are labeled mock and never count as a live integration.
export function createMockProvider({ costPerImage = 2, unit = 'credits', failSubmitAfterSend = false } = {}) {
  const jobs = new Map();
  let n = 0;
  return {
    name: 'mock-illustration', mock: true, unit,
    quote: () => costPerImage,
    async submit(req) {
      const id = `mock-job-${++n}`;
      jobs.set(id, { id, status: 'running', req, polls: 0 });
      if (failSubmitAfterSend) { const e = new Error('timeout after submit'); e.unknownOutcome = true; e.jobId = id; throw e; }
      return { id };
    },
    async status(id) {
      const j = jobs.get(id);
      if (!j) return { status: 'not_found' };
      if (++j.polls >= 2) j.status = 'succeeded';
      return { status: j.status, url: j.status === 'succeeded' ? `mock://image/${id}.png` : null, mock: true };
    },
    async findByClientRef(ref) { return [...jobs.values()].find(j => j.req.clientRef === ref) ?? null; },
    submittedCount: () => n,
  };
}

// Submit once, then resume. After an unknown-outcome submit, reconcile by clientRef instead of resubmitting.
export async function generateIllustration({ provider, store, budget, storyId, prompt }) {
  const clientRef = `${storyId}:illustration`;
  const existing = store.data.jobs[clientRef];
  if (existing?.status === 'succeeded') return { ...existing, resumed: true };
  let jobId = existing?.jobId;
  if (!jobId) {
    const quoted = provider.quote();
    const hold = budget.check(provider.unit, quoted);
    if (hold) return { status: 'held', reason: hold, fallback: 'template_only' };
    budget.record('quoted', { storyId, provider: provider.name, unit: provider.unit, amount: quoted });
    store.data.jobs[clientRef] = { status: 'submitting', provider: provider.name, mock: provider.mock };
    store.save();
    try {
      jobId = (await provider.submit({ prompt, clientRef })).id;
    } catch (e) {
      if (!e.unknownOutcome) throw e;
      const found = await provider.findByClientRef(clientRef);
      if (!found) { store.data.jobs[clientRef].status = 'needs_reconciliation'; store.save(); return { status: 'needs_reconciliation' }; }
      jobId = found.id;
    }
    Object.assign(store.data.jobs[clientRef], { jobId, status: 'running' });
    store.save();
  }
  for (let i = 0; i < 5; i++) {
    const s = await provider.status(jobId);
    if (s.status === 'succeeded') {
      Object.assign(store.data.jobs[clientRef], { status: 'succeeded', url: s.url });
      budget.record('actual', { storyId, provider: provider.name, unit: provider.unit, amount: provider.quote(), jobId });
      store.save();
      return { ...store.data.jobs[clientRef], resumed: !!existing };
    }
    await new Promise(r => setTimeout(r, 10 * 2 ** i));
  }
  return { status: 'running', jobId };
}
