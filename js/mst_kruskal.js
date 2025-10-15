
import { DSU } from './dsu.js';

export function mstKruskal(graph) {
  const { n, edges } = graph;
  const sorted = [...edges].map((e, i) => ({ ...e, _idx: i })).sort((a, b) => a.w - b.w);
  const dsu = new DSU(n);
  const mst = []; let total = 0;
  const steps = [];
  for (const e of sorted) {
    steps.push({ type: 'consider', edge: e });
    if (dsu.find(e.u) !== dsu.find(e.v)) {
      dsu.union(e.u, e.v);
      mst.push(e);
      total += e.w;
      steps.push({ type: 'take', edge: e });
      if (mst.length === n - 1) break;
    } else {
      steps.push({ type: 'skip', edge: e });
    }
  }
  return { mstEdges: mst, weight: total, complete: mst.length === n - 1, steps };
}
