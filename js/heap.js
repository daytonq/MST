
export class MinHeap {
  constructor() { this.a = []; }
  push(x) { 
    this.a.push(x); 
    this._up(this.a.length - 1); 
  }
  pop() { 
    if (!this.a.length) 
      return undefined; 
    const r = this.a[0]; 
    const x = this.a.pop(); 
    if (this.a.length) { 
      this.a[0] = x; 
      this._down(0); 
    } 
    return r; 
  }
  _up(i) { 
    const a = this.a; 
    while (i > 0) { 
      const p = (i - 1 >> 1); 
      if (a[p].key <= a[i].key) 
        break;
      [a[p], a[i]] = [a[i], a[p]]; 
      i = p; } }
  _down(i) { 
    const a = this.a; 
    while (true) {
      let l = i * 2 + 1, r = i * 2 + 2, m = i; 
      if (l < a.length && a[l].key < a[m].key) 
        m = l; 
      if (r < a.length && a[r].key < a[m].key) 
        m = r; 
      if (m === i) 
        break;
      [a[m], a[i]] = [a[i], a[m]]; 
      i = m; } }
  get size() { 
    return this.a.length; 
  }
}
