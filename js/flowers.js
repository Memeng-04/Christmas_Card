// Tulips and lilies as plain geometry. Nothing here draws; stitch.js does that.
// grow (0 to 1) raises the stem, open (0 to 1) unfolds the petals.
(() => {
  const Card = (globalThis.Card = globalThis.Card || {});
  const { PI, sin, cos, atan2, hypot, min, max } = Math;
  const UP = -PI / 2;
  const STEPS = 26;
  const mix = (a, b, t) => a + (b - a) * t;

  // A petal or leaf: a curved spine with an outline on each side of it.
  function petal(x, y, angle, length, width, bend, role, opts = {}) {
    const { peak = 1, round = 0.8, base = 0, side = 0, map = (p) => p } = opts;
    const spine = [], left = [], right = [];
    let cx = 0, cy = 0;
    for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS;
      const a = angle + bend * t;
      const w = width * (max(0, sin(PI * t ** peak)) + 1e-6) ** round + base * (1 - t);
      const nx = -sin(a), ny = cos(a);
      spine.push([cx, cy]);
      left.push([cx + nx * w, cy + ny * w]);
      right.push([cx - nx * w, cy - ny * w]);
      cx += (cos(a) * length) / STEPS;
      cy += (sin(a) * length) / STEPS;
    }
    const place = (p) => { const q = map(p); return [q[0] + x, q[1] + y]; };
    return { role, side, spine: spine.map(place), left: left.map(place), right: right.map(place) };
  }

  // Position and direction along the finished stem, t from root (0) to flower (1).
  function stemPoint(p, t) {
    const mx = (p.rootX + p.x) / 2 + p.curve, my = (p.rootY + p.y) / 2, u = 1 - t;
    const dx = 2 * u * (mx - p.rootX) + 2 * t * (p.x - mx);
    const dy = 2 * u * (my - p.rootY) + 2 * t * (p.y - my);
    return {
      x: u * u * p.rootX + 2 * u * t * mx + t * t * p.x,
      y: u * u * p.rootY + 2 * u * t * my + t * t * p.y,
      angle: atan2(dy, dx),
    };
  }

  function stem(p, grow) {
    const w = (p.type === 'tulip' ? 4 : 3.4) * min(p.scale, 1.2);
    const spine = [], left = [], right = [];
    for (let i = 0; i <= 30; i++) {
      const q = stemPoint(p, (i / 30) * grow);
      const nx = -sin(q.angle) * w, ny = cos(q.angle) * w;
      spine.push([q.x, q.y]);
      left.push([q.x + nx, q.y + ny]);
      right.push([q.x - nx, q.y - ny]);
    }
    return { role: 'stem', side: 0, spine, left, right };
  }

  function leaves(p, grow) {
    const spots = p.type === 'tulip'
      ? [[3, -1, 190, 17], [6, 1, 160, 15]]
      : [4, 8, 12, 16, 20].map((i) => [i, i % 8 ? 1 : -1, 72, 10]);
    return spots.flatMap(([i, side, length, width]) => {
      const size = min(1, (grow * 30 - i) / 10) * p.scale;
      if (size <= 0) return [];
      const q = stemPoint(p, i / 30);
      return [petal(q.x, q.y, UP + side * 0.55, length * size, width * size, side * 0.5, 'leaf', { peak: 0.75, side })];
    });
  }

  function tulip(x, y, s, angle, open) {
    const spread = mix(0.3, 1, open), wide = mix(0.55, 1, open), tall = mix(0.8, 1, open);
    const part = (turn, length, width, bend, role, opts) =>
      petal(x, y, angle + turn * spread, length * s * tall, width * s * wide, bend * spread, role, opts);
    return [
      part(-0.2, 102, 20, 0.1, 'tb', { peak: 1.2 }),
      part(0.2, 102, 20, -0.1, 'tb', { peak: 1.2 }),
      part(-0.78, 112, 25, 1, 'ts', { peak: 0.85, side: -1 }),
      part(0.78, 112, 25, -1, 'ts', { peak: 0.85, side: 1 }),
      part(0, 94, 31, 0, 'tf', { peak: 0.78, round: 0.7 }),
    ];
  }

  function lily(x, y, s, rot, stemAngle, open) {
    const c = cos(rot), n = sin(rot), squash = mix(1, 0.82, open);
    const map = ([u, v]) => [u * c - v * squash * n, u * n + v * squash * c];
    const shut = stemAngle - rot;
    const wide = mix(0.35, 1, open);
    const part = (k, length, width, bend, role, base) => {
      const final = (k * PI) / 3 - PI / 6 + 0.2;
      const turn = atan2(sin(final - shut), cos(final - shut));
      // Petals swinging past the viewer look shorter half way round.
      const near = 1 - 0.35 * sin(PI * open) * (Math.abs(turn) / PI);
      return petal(x, y, shut + turn * open, length * s * mix(0.8, 1, open) * near, width * s * wide, bend * open, role,
        { map, peak: 0.9, base: base * s * wide });
    };
    const out = [
      ...[1, 3, 5].map((k) => part(k, 104, 15, -0.35, 'lb', 3)),
      ...[0, 2, 4].map((k) => part(k, 106, 24, 0.4, 'lf', 4)),
    ];
    const reach = (open - 0.6) / 0.4;
    if (reach > 0)
      for (let k = 0; k < 6; k++) {
        const a = -1.9 + k * 0.42;
        const thread = petal(x, y, a, (46 + (k % 2) * 9) * s * reach, 1.3 * s, 0.45, 'st', { round: 0.2 });
        const [tx, ty] = thread.spine[STEPS];
        out.push(thread, petal(tx - 7 * s * cos(a + 1.6), ty - 7 * s * sin(a + 1.6), a + 1.6, 15 * s, 3.6 * s, 0.2, 'an'));
      }
    return out;
  }

  const bud = (x, y, s, angle) => [
    petal(x, y, angle - 0.12, 74 * s, 12 * s, 0.1, 'lb', { peak: 0.8 }),
    petal(x, y, angle + 0.05, 78 * s, 11 * s, 0.05, 'lf', { peak: 0.85 }),
  ];

  Card.plant = (p, grow, open) => {
    if (grow <= 0) return [];
    const tip = stemPoint(p, grow);
    const s = p.scale * mix(0.35, 1, grow);
    const head = p.type === 'tulip' ? tulip(tip.x, tip.y, s, tip.angle + p.rot, open)
      : p.type === 'lily' ? lily(tip.x, tip.y, s, p.rot, tip.angle, open)
      : bud(tip.x, tip.y, s, tip.angle + p.rot);
    return [...leaves(p, grow), stem(p, grow), ...head];
  };
})();
