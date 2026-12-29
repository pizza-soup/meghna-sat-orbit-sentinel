// Animated encounter view for the simulator. Illustrative: straight path, not to scale in time.
(() => {
  const box = document.getElementById('pass');
  box.innerHTML = `<svg viewBox="-200 -125 400 220" style="width:100%;max-height:300px;display:block;margin-top:12px" role="img" aria-label="Debris passing Meghna-Sat 1">
    <line id="track" x1="-190" x2="190" stroke="#ffbd45" stroke-dasharray="5 5"/>
    <circle id="zone" fill="#ff667a22" stroke="#ff667a" stroke-dasharray="4 3"/>
    <line id="gap" x1="0" y1="0" stroke="#c2c5e1" stroke-width="2"/>
    <defs><linearGradient id="pv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b7cff"/><stop offset="1" stop-color="#1b2470"/></linearGradient>
    <radialGradient id="lens" cx=".35" cy=".35"><stop offset="0" stop-color="#bff6ff"/><stop offset="1" stop-color="#0b3f66"/></radialGradient></defs>
    <g id="sat">
    <g transform="matrix(1 .5 0 1 0 0)"><path d="M-18 0 H18" stroke="#aab3d6" stroke-width="2.5"/><rect x="-45" y="-11" width="28" height="22" fill="url(#pv)" stroke="#c9d6ff" stroke-width="1"/><path d="M-38 -11 V11 M-31 -11 V11 M-24 -11 V11 M-45 0 H-17" stroke="#8fd8e8" stroke-width=".5" fill="none"/><rect x="17" y="-11" width="28" height="22" fill="url(#pv)" stroke="#c9d6ff" stroke-width="1"/><path d="M24 -11 V11 M31 -11 V11 M38 -11 V11 M17 0 H45" stroke="#8fd8e8" stroke-width=".5" fill="none"/></g>
    <path d="M6 1 L18 7" stroke="#d99a1e" stroke-width="13" stroke-linecap="round"/><path d="M6 -2.5 L18 3.5" stroke="#ffd766" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-16 -7 L-4 -1 V13 L-16 7Z" fill="#e8ebfa"/><path d="M-4 -1 L8 -7 V7 L-4 13Z" fill="#9aa2c8"/><path d="M-16 -7 L-4 -13 L8 -7 L-4 -1Z" fill="#fff"/>
    <path d="M-12 -7 L-4 -11 L4 -7 L-4 -3Z" fill="#232849"/>
    <path d="M11 1 L14 -12 M-9 10 L-13 18" stroke="#c9cfee" stroke-width="1.5"/>
    <ellipse cx="15" cy="-15" rx="8.5" ry="5" transform="rotate(-28 15 -15)" fill="#f4f6ff" stroke="#8b93bd"/><circle cx="16" cy="-17" r="1.5" fill="#525a8c"/>
    <ellipse cx="-14" cy="20" rx="10" ry="4" fill="#e8ebfa" stroke="#8b93bd"/><ellipse cx="-14" cy="19" rx="4" ry="1.5" fill="#9aa2c8"/></g>
    <text y="36" text-anchor="middle" font-size="10" fill="#3ee0f5">Meghna-Sat 1</text>
    <g id="deb"></g><text id="debName" text-anchor="middle" font-size="10" fill="#ff9aa6">SL-16 DEB</text></svg>
    <p style="text-align:center;font-size:11px;margin:4px 0;opacity:.7">The alert tracks one object of about 0.4 m. The extra pieces are illustrative.</p>
    <p id="sep" style="text-align:center;margin:8px 0" aria-live="off"></p>
    <label style="display:block;font-size:12px">Scrub through the pass<input id="scrub" type="range" min="0" max="1" step="0.001" value="0.5" style="width:100%;accent-color:#3ee0f5"></label>
    <button type="button" class="secondary-btn" id="play">▶ Test pass</button>`;
  const $ = id => document.getElementById(id);
  const set = (id, attrs) => { for (const k in attrs) $(id).setAttribute(k, attrs[k]); };
  let frame = 0;

  // Six small fragments from a broken satellite: panel, bus, antenna and strut pieces.
  const PIECES = [
    [-3, 0, 3.8], [-17, -5, 3.1], [-29, 3, 2.8],
    [-40, -4, 3.2], [-51, 4, 2.6], [-62, -2, 2.4]
  ];
  const NS = 'http://www.w3.org/2000/svg';
  const shards = PIECES.map(([px, py, r], i) => {
    const g = document.createElementNS(NS, 'g');
    const add = (tag, attrs) => {
      const node = document.createElementNS(NS, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      g.appendChild(node); return node;
    };
    const poly = (points, fill, stroke = '#ffd0d5') => add('polygon', {
      points: points.map(q => q.map(v => v * r).join(',')).join(' '),
      fill, stroke, 'stroke-width': Math.max(0.12, r * 0.035), 'stroke-linejoin': 'round'
    });
    if (i === 0 || i === 2 || i === 5) {
      // Torn blue solar-panel pieces with visible cell lines.
      poly([[-1,-.55],[.55,-1],[1,.35],[-.35,1]], '#294d9b', '#9bd9f5');
      add('path', { d: 'M '+(-.45*r)+' '+(-.45*r)+' L '+(.35*r)+' '+(.35*r)+' M '+(.15*r)+' '+(-.75*r)+' L '+(-.55*r)+' '+(.55*r), stroke: '#8bdcf5', 'stroke-width': Math.max(.35, r*.09), fill: 'none' });
      poly([[-1,-.55],[-.35,1],[-.68,.72]], '#182e68', '#6c9cdb');
    } else if (i === 1) {
      // A broken corner of the satellite body.
      poly([[-1,-.35],[-.2,-1],[1,-.25],[.25,1]], '#dce4f8', '#ffffff');
      poly([[-1,-.35],[.25,1],[-.8,.7]], '#8995bd', '#cbd5f5');
      poly([[-.2,-1],[1,-.25],[.35,-.5]], '#f5f6ff', '#ffffff');
    } else if (i === 3) {
      // Snapped antenna/dish assembly.
      add('path', { d: 'M '+(-.8*r)+' '+(.8*r)+' L '+(.15*r)+' '+(-.25*r)+' L '+(.75*r)+' '+(-.75*r), stroke: '#d7def7', 'stroke-width': Math.max(.5, r*.16), fill: 'none' });
      add('path', { d: 'M '+(-.25*r)+' '+(-.45*r)+' Q '+(.25*r)+' '+(-1.15*r)+' '+(.85*r)+' '+(-.55*r), stroke: '#9edff4', 'stroke-width': Math.max(.5, r*.14), fill: 'none' });
      add('circle', { cx: .85*r, cy: -.55*r, r: .24*r, fill: '#eaf8ff', stroke: '#9edff4', 'stroke-width': .3 });
    } else {
      // Small jagged strut / equipment fragment.
      poly([[-1,-.2],[-.25,-.8],[.15,-.25],[1,-.1],[.35,.85],[-.35,.45]], '#aeb8d6', '#eef2ff');
      poly([[-.25,-.8],[.15,-.25],[1,-.1]], '#f4f6ff', '#ffffff');
    }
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
