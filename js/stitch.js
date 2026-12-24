// Turns drawings into a grid of threads, and paints that grid as cross-stitch.
// A grid cell holds a thread number, -1 for bare cloth, or SNOW.
(() => {
  const Card = (globalThis.Card = globalThis.Card || {});
  const CELL = 4.7; // size of one stitch in drawing units
  const SAMPLE = 4; // hidden-canvas pixels per stitch
  const SYMBOL_MS = 260;
  const SNOW = 14;
  const THREADS = ['#f9f7ee', '#dfe7e2', '#b8cfd0', '#d3dd9a', '#f3bdaa', '#ee7f74', '#d63c48',
    '#a81f36', '#6f1129', '#9cc06a', '#5d9a52', '#2f7548', '#f2bf45', '#d98324'];
  const SYMBOLS = '·○/◇v+x■▲:=#$%';
  const RGB = THREADS.map((h) => [1, 3, 5].map((n) => parseInt(h.slice(n, n + 2), 16)));

  const FILL = {
    stem: ['#2f7548', '#5d9a52'],
    leafA: ['#5d9a52', '#5d9a52', '#9cc06a'],
    leafB: ['#2f7548', '#2f7548', '#5d9a52'],
    tb: ['#6f1129', '#6f1129'],
    ts: ['#a81f36', '#d63c48'],
    tf: ['#d63c48', '#ee7f74', '#f3bdaa'],
    lb: ['#b8cfd0', '#b8cfd0'],
    lf: ['#d3dd9a', '#f9f7ee', '#f9f7ee', '#f9f7ee'],
    an: ['#d98324', '#d98324'],
  };
  const EDGE = { leaf: '#2f7548', lf: '#b8cfd0', lb: '#8fb0b5', tf: '#a81f36', ts: '#6f1129', tb: '#6f1129' };

  const known = new Map();
  function nearestThread(r, g, b) {
    const key = (r << 16) | (g << 8) | b;
    if (known.has(key)) return known.get(key);
    let best = 0, least = Infinity;
    RGB.forEach(([x, y, z], i) => {
      const d = (x - r) ** 2 + (y - g) ** 2 + (z - b) ** 2;
      if (d < least) { least = d; best = i; }
    });
    known.set(key, best);
    return best;
  }

  const cellState = (age) => (age < SYMBOL_MS ? 'symbol' : 'thread');

  function drawShapes(ctx, shapes) {
    ctx.lineJoin = 'round';
    for (const s of shapes) {
      if (s.role === 'st') {
        ctx.beginPath();
        s.spine.forEach((p) => ctx.lineTo(...p));
        ctx.strokeStyle = '#f2bf45';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        continue;
      }
      ctx.beginPath();
      s.left.forEach((p) => ctx.lineTo(...p));
      for (let i = s.right.length - 1; i >= 0; i--) ctx.lineTo(...s.right[i]);
      ctx.closePath();
      const colours = FILL[s.role === 'leaf' ? (s.side > 0 ? 'leafB' : 'leafA') : s.role];
      const blend = ctx.createLinearGradient(...s.spine[0], ...s.spine[s.spine.length - 1]);
      colours.forEach((c, i) => blend.addColorStop(i / (colours.length - 1), c));
      ctx.fillStyle = blend;
      ctx.fill();
      if (EDGE[s.role]) {
        ctx.strokeStyle = EDGE[s.role];
        ctx.lineWidth = 3.6;
        ctx.stroke();
      }
    }
  }

  let hidden;
  function sample(drawFn, cols, rows) {
    hidden = hidden || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const w = cols * SAMPLE, h = rows * SAMPLE;
    hidden.canvas.width = w; // also clears it
    hidden.canvas.height = h;
    hidden.scale(SAMPLE / CELL, SAMPLE / CELL);
    drawFn(hidden);
    const { data } = hidden.getImageData(0, 0, w, h);
    const grid = new Int8Array(cols * rows);
    const half = SAMPLE >> 1;
    for (let r = 0, i = 0; r < rows; r++)
      for (let c = 0; c < cols; c++, i++) {
        const o = ((r * SAMPLE + half) * w + c * SAMPLE + half) * 4;
        grid[i] = data[o + 3] < 140 ? -1 : nearestThread(data[o], data[o + 1], data[o + 2]);
      }
    return grid;
  }

  // Each kind of cell is drawn once, then copied.
  function tile(size, paint) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    paint(c.getContext('2d'), size);
    return c;
  }

  const clothTile = (light) => (x, n) => {
    x.fillStyle = '#1f5144';
    x.fillRect(0, 0, n, n);
    x.fillStyle = `rgba(255,255,255,${light})`;
    x.fillRect(n * 0.13, n * 0.13, n * 0.74, n * 0.74);
    x.fillStyle = '#0d2c25';
    const hole = n * 0.13;
    for (const a of [0, n - hole]) for (const b of [0, n - hole]) x.fillRect(a, b, hole, hole);
  };

  const threadTile = (colour) => (x, n) => {
    const a = n * 0.16, b = n * 0.84;
    x.lineCap = 'round';
    for (const [y1, y2, shine] of [[b, a, '#00000030'], [a, b, '#ffffff38']]) {
      const strand = (dy, style, width) => {
        x.strokeStyle = style;
        x.lineWidth = n * width;
        x.beginPath();
        x.moveTo(a, y1 + dy);
        x.lineTo(b, y2 + dy);
        x.stroke();
      };
      strand(n * 0.1, '#0006', 0.4);
      strand(0, colour, 0.38);
      strand(0, shine, 0.13);
    }
  };

  const symbolTile = (i) => (x, n) => {
    x.fillStyle = THREADS[i];
    x.globalAlpha = 0.28;
    x.fillRect(n * 0.06, n * 0.06, n * 0.88, n * 0.88);
    x.globalAlpha = 1;
    x.font = `700 ${n * 0.95}px monospace`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(SYMBOLS[i], n / 2, n * 0.54);
  };

  class Cloth {
    constructor(canvas, { cloth = true } = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hasCloth = cloth;
    }

    resize(cols, rows, cellPx) {
      this.cols = cols;
      this.rows = rows;
      this.px = cellPx;
      this.canvas.width = cols * cellPx;
      this.canvas.height = rows * cellPx;
      this.now = new Int8Array(cols * rows).fill(-1);
      this.born = new Float64Array(cols * rows).fill(-1); // -1: nothing pending
      this.clothTiles = [0.03, 0.045, 0.06, 0.075].map((l) => tile(cellPx, clothTile(l)));
      this.threads = [...THREADS, THREADS[0]].map((c) => tile(cellPx, threadTile(c)));
      this.symbols = THREADS.map((_, i) => tile(cellPx, symbolTile(i)));
      for (let i = 0; i < this.now.length; i++) this.paint(i, null);
    }

    paint(i, picture) {
      const x = (i % this.cols) * this.px, y = Math.floor(i / this.cols) * this.px;
      if (this.hasCloth) this.ctx.drawImage(this.clothTiles[((i * 7919) >> 3) & 3], x, y);
      else this.ctx.clearRect(x, y, this.px, this.px);
      if (picture) this.ctx.drawImage(picture, x, y);
    }

    show(grid, time) {
      for (let i = 0; i < grid.length; i++) {
        const next = grid[i], was = this.now[i];
        if (next !== was) {
          this.now[i] = next;
          const fresh = next >= 0 && next !== SNOW && (was < 0 || was === SNOW);
          if (fresh) this.born[i] = time;
          else if (next < 0 || next === SNOW) this.born[i] = -1;
          this.paint(i, next < 0 ? null : this.born[i] >= 0 ? this.symbols[next] : this.threads[next]);
        } else if (this.born[i] >= 0 && cellState(time - this.born[i]) === 'thread') {
          this.born[i] = -1;
          this.paint(i, this.threads[next]);
        }
      }
    }

    finish(grid) {
      for (let i = 0; i < grid.length; i++)
        if (grid[i] !== this.now[i] || this.born[i] >= 0) {
          this.now[i] = grid[i];
          this.born[i] = -1;
          this.paint(i, grid[i] < 0 ? null : this.threads[grid[i]]);
        }
    }
  }

  Object.assign(Card, { CELL, SNOW, THREADS, nearestThread, cellState, drawShapes, sample, Cloth });
})();
