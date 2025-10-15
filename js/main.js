
import { Graph } from './graph.js';
import { Renderer } from './renderer.js';
import { mstKruskal } from './mst_kruskal.js';
import { mstPrim } from './mst_prim.js';
import { mstBoruvka } from './mst_boruvka.js';
import { Animator } from './animator.js';

const stageEl = document.getElementById('stage');
const app = new PIXI.Application();
stageEl.appendChild(app.view);

function resize() {
  const w = window.innerWidth - 280;
  const h = window.innerHeight - document.querySelector('header').offsetHeight;
  app.renderer.resize(w, h);
  app.view.style.width = w + 'px';
  app.view.style.height = h + 'px';
}
window.addEventListener('resize', resize);

let graph = new Graph();
let renderer = new Renderer(app, graph);
let currentAlgo = 'kruskal';
let currentResult = { mstEdges: [], weight: 0, complete: false, steps: [] };
let showWeights = false;

const animator = new Animator({
  onApply: (s) => {
    currentResult.mstEdges.push(s.edge);
    renderer.drawMSTEdges(currentResult.mstEdges);
    updateStats();
  },
  onHighlight: (s) => {
    renderer.setStepEdge(s);
    logStep(s)
  },
  onFinish: () => {
    renderer.clearStepEdge();
  }
});


const algoSel = document.getElementById('algo');
const countRange = document.getElementById('count');
const densityRange = document.getElementById('density');
const countVal = document.getElementById('countVal');
const densityVal = document.getElementById('densityVal');
const regenBtn = document.getElementById('regen');
const toggleWeightsBtn = document.getElementById('toggleWeights');

const statNodes = document.getElementById('stat-nodes');
const statEdges = document.getElementById('stat-edges');
const statMST = document.getElementById('stat-mst');
const stepInfo = document.getElementById('stepInfo');

const resetBtn = document.getElementById('reset');
const stepBtn = document.getElementById('step');
const playBtn = document.getElementById('play');
const speedRange = document.getElementById('speed');
const historyEl = document.getElementById('history');

function recompute(){
  animator.stop();
  currentResult = runAlgo();

  currentResult.mstEdges = [];

  renderer.drawBase();
  renderer.resetMST();
  renderer.drawMSTEdges([]);
  renderer.clearStepEdge?.();

  animator.setSteps(currentResult.steps);
  updateStats();
}


function runAlgo() {
  if (currentAlgo === 'kruskal') return mstKruskal(graph);
  if (currentAlgo === 'prim') return mstPrim(graph);
  return mstBoruvka(graph);
}

function regenerate(){
  animator.stop();
  app.stage.removeChildren();
  graph = new Graph(parseInt(countRange.value,10), parseFloat(densityRange.value));
  renderer = new Renderer(app, graph);
  currentResult = { mstEdges:[], weight:0, complete:false, steps:[] };
  recompute();
}

function updateStats() {
  statNodes.textContent = `Вершины: ${graph.n}`;
  statEdges.textContent = `Ребра: ${graph.edges.length}`;
  const suffix = currentResult.complete ? '' : ' (граф может быть несвязным)';

  const w = currentResult.mstEdges.reduce((s, e) => s + e.w, 0);
  statMST.textContent = `Вес MST: ${w}${suffix}`;
}

function explainStep(s) {
  if (!s) return '';
  const { u, v, w } = s.edge;
  if (s.type === 'consider') return `Ребро (${u},${v}), вес=${w}`;
  if (s.type === 'take')     return `Ребро (${u},${v}), вес=${w} — соединяет разные компоненты`;
  if (s.type === 'skip')     return `Пропускаем ребро (${u},${v}) - цикл`;
  return '';
}

let pendingDiv = null;
let stepCounter = 0; 

function formatEdge(u,v,w){
  return `<span class="edge">(${u},${v})</span><span class="weight">w=${w}</span>`;
}

function logStep(s){
  const {u,v,w} = s.edge;

  if (s.type === 'consider') {
    pendingDiv = document.createElement('div');
    pendingDiv.className = 'history-item consider';
    pendingDiv.innerHTML = `
      <span class="badge consider">👁</span>
      ${formatEdge(u,v,w)}
      <span class="result">оцениваем</span>
    `;
    historyEl.appendChild(pendingDiv);
  } else if (s.type === 'take' || s.type === 'skip') {
    const cls   = (s.type === 'take') ? 'take' : 'skip';
    const icon  = (s.type === 'take') ? '✔' : '✖';
    const label = (s.type === 'take') ? 'взято' : 'цикл';

    if (pendingDiv) {
      pendingDiv.className = `history-item ${cls}`;
      pendingDiv.innerHTML = `
        <span class="badge ${cls}">${icon}</span>
        ${formatEdge(u,v,w)}
        <span class="result">${label}</span>
      `;
      pendingDiv = null;
    } else {
      const div = document.createElement('div');
      div.className = `history-item ${cls}`;
      div.innerHTML = `
        <span class="badge ${cls}">${icon}</span>
        ${formatEdge(u,v,w)}
        <span class="result">${label}</span>
      `;
      historyEl.appendChild(div);
    }
  }

  historyEl.scrollTop = historyEl.scrollHeight;
  if (historyEl.children.length > 400) {
    for (let i=0;i<50;i++) {
      if (historyEl.firstChild) historyEl.removeChild(historyEl.firstChild);
    }
  }
}

function clearHistory(){
  historyEl.innerHTML = '';
  pendingDiv = null;
  stepCounter = 0;
}


algoSel.addEventListener('change', () => { currentAlgo = algoSel.value; recompute(); });
countRange.addEventListener('input', () => { countVal.textContent = countRange.value; });
densityRange.addEventListener('input', () => { densityVal.textContent = densityRange.value; });
regenBtn.addEventListener('click', regenerate);
toggleWeightsBtn.addEventListener('click', () => { renderer.showWeights = !renderer.showWeights; recompute(); });

resetBtn.addEventListener('click', () => {
  animator.stop();
  renderer.clearStepEdge();
  clearHistory();
  currentResult = runAlgo();
  currentResult.mstEdges = [];
  renderer.resetMST();
  renderer.drawMSTEdges([]);
  animator.setSteps(currentResult.steps);
  updateStats();
});

playBtn.addEventListener('click', () => {
  if (animator.timer) {
    animator.stop();
    renderer.clearStepEdge();
    playBtn.textContent = '▶';
  } else {
    playBtn.textContent = '⏸';
    animator.play();
  }
});

stepBtn.addEventListener('click', () => animator.step());

speedRange.addEventListener('input', () => animator.setSpeed(speedRange.value));

resize();
recompute();
