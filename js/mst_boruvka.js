
import { DSU } from './dsu.js';

export function mstBoruvka(graph) {
  const { n, edges } = graph;
  const dsu = new DSU(n);
  let components = n;
  const mst = []; let total = 0; const steps = [];
  const m = edges.length;

  while (components > 1) {
    const best = new Array(n).fill(-1);
    for (let i = 0; i < m; i++) {
      const e = edges[i];
      const a = dsu.find(e.u), b = dsu.find(e.v);
      if (a === b) continue;
      if (best[a] === -1 || edges[best[a]].w > e.w) best[a] = i;
      if (best[b] === -1 || edges[best[b]].w > e.w) best[b] = i;
    }

    const used = new Set();
    for (let c = 0; c < n; c++) {
      const idx = best[c];
      if (idx === -1) continue;
      if (used.has(idx)) continue;
      used.add(idx);
      const e = edges[idx];
      const a = dsu.find(e.u), b = dsu.find(e.v);
      steps.push({ type: 'consider', edge: { ...e, _idx: idx }, phase: true });
      if (a === b) { steps.push({ type: 'skip', edge: { ...e, _idx: idx }, phase: true }); continue; }
      if (dsu.union(a, b)) {
        mst.push({ ...e, _idx: idx }); total += e.w; components--;
        steps.push({ type: 'take', edge: { ...e, _idx: idx }, phase: true });
      } else {
        steps.push({ type: 'skip', edge: { ...e, _idx: idx }, phase: true });
      }
    }
    if (used.size === 0) break;
  }
  return { mstEdges: mst, weight: total, complete: mst.length === n - 1, steps };
}
