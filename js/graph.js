
export class Graph {
  constructor(n=6, density=0.4) {
    this.n = n;
    this.density = density;

    const width = window.innerWidth - 280;
    const height = window.innerHeight - 100;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) / 2 - 60;

    this.nodes = Array.from({ length: n }, (_, i) => {
      const angle = 2 * Math.PI * i / n;
      return {
        id: i,
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle)
      };
    });

    const pairs = [];
    for (let i = 0; i < n; i++) 
      for (let j = i + 1; j < n; j++) 
        pairs.push([i, j]);
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
        [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    const target = Math.max(n - 1, Math.round(pairs.length * density));
    const chosen = pairs.slice(0, target);

    this.edges = chosen.map(([u, v]) => {
      const w = (Math.random() * 1000); 
      return { u, v, w: Math.max(1, Math.round(w)) };
    });
  }
}
