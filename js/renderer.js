
export class Renderer {
  constructor(app, graph) {
  this.app = app; this.graph = graph;
  this.baseLayer = new PIXI.Container();
  this.mstLayer  = new PIXI.Container();
  this.nodeLayer = new PIXI.Container();
  this.labelLayer= new PIXI.Container();

  this.stepOverlay = new PIXI.Graphics();

  app.stage.addChild(this.baseLayer, this.mstLayer, this.nodeLayer, this.labelLayer, this.stepOverlay);

  this.showWeights = false;
}

  drawBase() {
  this.baseLayer.removeChildren();
  this.labelLayer.removeChildren();

  for (const e of this.graph.edges) {
    const g = new PIXI.Graphics();
    g.lineStyle(1.2, 0x39465e, 0.9);
    const a = this.graph.nodes[e.u], b = this.graph.nodes[e.v];
    g.moveTo(a.x, a.y).lineTo(b.x, b.y);
    this.baseLayer.addChild(g);

    if (this.showWeights) {
      const tx = new PIXI.Text(String(e.w), {
        fontFamily: 'ui-sans-serif',
        fontSize: 11,
        fill: 0x94a3b8
      });
      tx.x = (a.x + b.x) / 2;
      tx.y = (a.y + b.y) / 2;
      tx.alpha = .9;
      this.labelLayer.addChild(tx);
    }
  }

  if (this.nodeLayer.children.length === 0) {
    for (const v of this.graph.nodes) {
      const c = new PIXI.Graphics();
      c.beginFill(0x0ea5e9, 1)
        .lineStyle(1, 0x1f2937, 1)
        .drawCircle(0, 0, 6.5)
        .endFill();
      c.x = v.x; 
      c.y = v.y; 
      c.interactive = true; 
      c.cursor = 'pointer';

      c.on('pointerover', () => { c.scale.set(1.25); });
      c.on('pointerout', () => { c.scale.set(1); });

      c.on('pointerdown', (e) => {
        c.dragging = true;
        c.data = e.data;
        c.alpha = 0.6;
      });

      c.on('pointerup', () => {
        c.dragging = false;
        c.data = null;
        c.alpha = 1;
        v.x = c.x; v.y = c.y;
        this.drawBase();
        this.drawMSTEdges(this.currentMST || []);
      });
      c.on('pointerupoutside', () => c.emit('pointerup'));

      c.on('pointermove', () => {
        if (c.dragging) {
          const pos = c.data.getLocalPosition(c.parent);
          c.x = pos.x;
          c.y = pos.y;
          v.x = c.x; v.y = c.y;
        }
      });

      this.nodeLayer.addChild(c);

      const t = new PIXI.Text(String(v.id), { fontSize: 11, fill: 0xd1d5db });
      t.x = v.x + 8; 
      t.y = v.y - 6; 
      this.labelLayer.addChild(t);
    }
  }
}

  resetMST() {
    this.mstLayer.removeChildren();
    if (this.currentEdgeGraphic) { this.app.stage.removeChild(this.currentEdgeGraphic); this.currentEdgeGraphic = null; }
  }
  drawMSTEdges(mstEdges) {
    this.mstLayer.removeChildren();
    for (const e of mstEdges) {
      const g = new PIXI.Graphics();
      g.lineStyle(3.5, 0x5eead4, 1);
      const a = this.graph.nodes[e.u], b = this.graph.nodes[e.v];
      g.moveTo(a.x, a.y).lineTo(b.x, b.y); g.alpha = 0.95;
      this.mstLayer.addChild(g);
    }
  }
  highlightEdge(edge) {
    if (this.currentEdgeGraphic) { this.app.stage.removeChild(this.currentEdgeGraphic); this.currentEdgeGraphic = null; }
    if (!edge) return;
    const g = new PIXI.Graphics();
    g.lineStyle(5, 0xa3e635, 1);
    const a = this.graph.nodes[edge.u], b = this.graph.nodes[edge.v];
    g.moveTo(a.x, a.y).lineTo(b.x, b.y); g.alpha = 0.9;
    this.currentEdgeGraphic = g; this.app.stage.addChild(g);
  }
    setStepEdge(s) {
    this.stepOverlay.clear();
    if (!s || !s.edge) return;

    const {u, v} = s.edge;
    const a = this.graph.nodes[u], b = this.graph.nodes[v];

    const color = s.type === 'take' ? 0x5eead4 : (s.type === 'skip' ? 0xef4444 : 0xfacc15);
    const width = s.type === 'take' ? 4 : 3;
    const alpha = s.type === 'skip' ? 0.8 : 0.9;

    this.stepOverlay.lineStyle(width, color, alpha);
    this.stepOverlay.moveTo(a.x, a.y).lineTo(b.x, b.y);
  }

  clearStepEdge() {
    this.stepOverlay.clear();
  }
}
