// Animated encounter view for the simulator. Illustrative: straight path, not to scale in time.
(() => {
  const box = document.getElementById('pass');
  box.innerHTML = `<svg viewBox="-200 -125 400 220" style="width:100%;max-height:300px;display:block;margin-top:12px" role="img" aria-label="Debris passing Meghna-Sat 1">
    <line id="track" x1="-190" x2="190" stroke="#ffbd45" stroke-dasharray="5 5"/>
    <circle id="zone" fill="#ff667a22" stroke="#ff667a" stroke-dasharray="4 3"/>
    <line id="gap" x1="0" y1="0" stroke="#c2c5e1" stroke-width="2"/>
    <defs><linearGradient id="pv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b7cff"/><stop offset="1" stop-color="#1b2470"/></linearGradient>
    <radialGradient id="lens" cx=".35" cy=".35"><stop offset="0" stop-color="#bff6ff"/><stop offset="1" stop-color="#0b3f66"/></radialGradient></defs>
    <g id="sat"><path d="M-30 2 L30 -5" stroke="#aab3d6" stroke-width="2"/><g transform="translate(-27,0)"><path d="M-12 -6 L10 -10 L12 5 L-10 9Z" fill="url(#pv)" stroke="#9db4ff" stroke-width=".8"/><path d="M-4.7 -7.3 L-2.7 7.7 M2.7 -8.7 L4.7 6.3 M-11 1.5 L11 -2.5" stroke="#9db4ff" stroke-width=".5" fill="none"/><path d="M-10 9 L12 5 L12 7 L-10 11Z" fill="#17205c"/></g><g transform="translate(27,0)"><path d="M-12 -6 L10 -10 L12 5 L-10 9Z" fill="url(#pv)" stroke="#9db4ff" stroke-width=".8"/><path d="M-4.7 -7.3 L-2.7 7.7 M2.7 -8.7 L4.7 6.3 M-11 1.5 L11 -2.5" stroke="#9db4ff" stroke-width=".5" fill="none"/><path d="M-10 9 L12 5 L12 7 L-10 11Z" fill="#17205c"/></g>
    <path d="M-9 -8 L5 -11 L5 9 L-9 12Z" fill="#dfe4ff"/><path d="M5 -11 L11 -7 L11 12 L5 9Z" fill="#7f88b8"/><path d="M-9 -8 L-3 -5 L11 -7 L5 -11Z" fill="#f7f9ff"/>
    <path d="M-9 -8 L-3 -5 L-3 15 L-9 12Z" fill="#b4bbe0"/><path d="M-3 -5 L11 -7 L11 12 L-3 15Z" fill="#cfd5f7"/><circle cx="4" cy="5" r="4.5" fill="url(#lens)" stroke="#525a8c"/>
    <path d="M1 -9 V-17" stroke="#aab3d6"/><ellipse cx="1" cy="-18" rx="6" ry="2.6" fill="#eef1ff" stroke="#7f88b8"/></g>
    <text y="28" text-anchor="middle" font-size="10" fill="#3ee0f5">Meghna-Sat 1</text>
    <g id="deb"></g><text id="debName" text-anchor="middle" font-size="10" fill="#ff9aa6">SL-16 DEB</text></svg>
    <p style="text-align:center;font-size:11px;margin:4px 0;opacity:.7">The alert tracks one object of about 0.4 m. The extra pieces are illustrative.</p>
    <p id="sep" style="text-align:center;margin:8px 0" aria-live="off"></p>
    <label style="display:block;font-size:12px">Scrub through the pass<input id="scrub" type="range" min="0" max="1" step="0.001" value="0.5" style="width:100%;accent-color:#3ee0f5"></label>
    <button type="button" class="secondary-btn" id="play">▶ Test pass</button>`;
  const $ = id => document.getElementById(id);
  const set = (id, attrs) => { for (const k in attrs) $(id).setAttribute(k, attrs[k]); };
  let frame = 0;

  // Seven pieces: [x, y, size]. The first, larger one stands for the tracked object.
  const PIECES = [[0,0,8],[-13,-6,3.5],[12,-8,3],[14,6,4],[-11,9,3],[2,13,2.5],[-2,-13,2.5]];
  const NS = 'http://www.w3.org/2000/svg';
  const shards = PIECES.map(([px, py, r]) => {
    const g = document.createElementNS(NS, 'g');
    const face = (points, fill) => { const p = document.createElementNS(NS, 'polygon'); p.setAttribute('points', points.map(q => q.map(v => v * r).join(',')).join(' ')); p.setAttribute('fill', fill); g.appendChild(p); };
    face([[-1,-.3],[-.1,-1],[.2,0]], '#ffc2c9');       // lit face
    face([[-.1,-1],[1,-.2],[.2,0]], '#ff7d8e');
    face([[1,-.2],[.4,.9],[.2,0]], '#c43d57');         // shaded faces
    face([[.4,.9],[-.8,.6],[-1,-.3],[.2,0]], '#8f2743');
    document.getElementById('deb').appendChild(g);
    return g;
  });

  function draw() {
    const miss = Number($('miss').value), unc = Number($('unc').value);
    const k = 55 / Math.max(miss, unc, 1);       // metres to drawing units
    const x = (Number($('scrub').value) - 0.5) * 340, y = -miss * k;
    set('track', { y1: y, y2: y });
    set('zone', { cx: x, cy: y, r: unc * k });
    set('deb', { transform: `translate(${x} ${y})` });
    const turn = Number($('scrub').value) * 540;   // pieces tumble as the pass plays
    shards.forEach((g, i) => { const [px, py] = PIECES[i]; g.setAttribute('transform', `translate(${px} ${py}) rotate(${turn * (i % 2 ? 1 : -1) * (i ? 1 : 0.3) + i * 50})`); });
    set('debName', { x, y: y - 24 });
    set('gap', { x2: x, y2: y });
    const now = Math.round(Math.hypot(x / k, miss));
    const atClosest = Math.abs(x) < 1;
    $('sep').textContent = `${atClosest ? 'Closest approach' : 'Separation'}: ${now.toLocaleString('en-US')} m · uncertainty ±${unc} m` +
      (now <= unc ? ' · OVERLAP: collision cannot be ruled out' : '');
    $('sep').style.color = now <= unc ? '#ff9aa6' : '#c2c5e1';
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; $('play').textContent = '▶ Test pass'; }
  function play() {
    if (frame) return stop();
    let start;
    $('play').textContent = '■ Stop';
    const step = time => {
      start ??= time;
      const t = Math.min((time - start) / 6000, 1);   // one pass takes 6 seconds
      $('scrub').value = t;
      draw();
      if (t < 1) frame = requestAnimationFrame(step);
      else { $('scrub').value = 0.5; draw(); stop(); }  // finish on closest approach
    };
    frame = requestAnimationFrame(step);
  }
  $('play').addEventListener('click', play);
  $('scrub').addEventListener('input', () => { stop(); draw(); });
  ['miss', 'unc'].forEach(id => $(id).addEventListener('input', draw));
  $('reset').addEventListener('click', () => { stop(); $('scrub').value = 0.5; draw(); });
  draw();
})();
