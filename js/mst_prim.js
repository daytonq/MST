
import { MinHeap } from './heap.js';

export function mstPrim(graph) {
  const { n, edges } = graph;
  const adj = Array.from({ length: n }, () => []);
  edges.forEach((e, i) => {
    adj[e.u].push({ to: e.v,w: e.w, _idx: i
    });
    adj[e.v].push({ to: e.u,w: e.w, _idx: i});
  });
  const inMST = Array(n).fill(false); 
  const heap = new MinHeap();
  let start = 0; 
  inMST[start] = true; 
  adj[start].forEach((
    { to, w, _idx }) => heap.push(
      { key: w, u: start,v: to, _idx })
  );
  const mst = []; 
  let taken = 1, total = 0; 
  const steps = [];
  while (heap.size && taken < n) {
    const { key, u, v, _idx } = heap.pop();
    steps.push({type: 'consider', edge: { u, v, w: key, _idx } 
        });
    if (inMST[v]) { 
      steps.push({
         type: 'skip', 
         edge: { u, v, w: key, _idx } 
      }); 
      continue; 
    }
    inMST[v] = true; 
    mst.push({ 
      u, 
      v, 
      w: key, 
      _idx }); 
      total += key; 
      taken++;
    steps.push({ 
      type: 'take', 
      edge: { u, v, w: key, _idx } });
    adj[v].forEach(({ to, w, _idx }) => { 
      if (!inMST[to]) 
        heap.push({ 
          key: w, 
          u: v, 
          v: to, 
          _idx }); 
    });
  }
  return { 
    mstEdges: mst, 
    weight: total, 
    complete: taken === n, 
    steps };
}
