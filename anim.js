// Animated encounter view for the simulator. Illustrative: straight path, not to scale in time.
(() => {
  const box = document.getElementById('pass');
  box.innerHTML = `<svg viewBox="-200 -125 400 220" style="width:100%;max-height:300px;display:block;margin-top:12px" role="img" aria-label="Debris passing Meghna-Sat 1">
    <line id="track" x1="-190" x2="190" stroke="#ffbd45" stroke-dasharray="5 5"/>
    <circle id="zone" fill="#ff667a22" stroke="#ff667a" stroke-dasharray="4 3"/>
    <line id="gap" x1="0" y1="0" stroke="#c2c5e1" stroke-width="2"/>
    <circle r="6" fill="#3ee0f5"/><text y="20" text-anchor="middle" font-size="10" fill="#3ee0f5">Meghna-Sat 1</text>
    <circle id="deb" r="6" fill="#ff667a"/><text id="debName" text-anchor="middle" font-size="10" fill="#ff9aa6">SL-16 DEB</text></svg>
    <p id="sep" style="text-align:center;margin:8px 0" aria-live="off"></p>
    <label style="display:block;font-size:12px">Scrub through the pass<input id="scrub" type="range" min="0" max="1" step="0.001" value="0.5" style="width:100%;accent-color:#3ee0f5"></label>
    <button type="button" class="secondary-btn" id="play">▶ Test pass</button>`;
  const $ = id => document.getElementById(id);
  const set = (id, attrs) => { for (const k in attrs) $(id).setAttribute(k, attrs[k]); };
  let frame = 0;

  function draw() {
    const miss = Number($('miss').value), unc = Number($('unc').value);
    const k = 55 / Math.max(miss, unc, 1);       // metres to drawing units
    const x = (Number($('scrub').value) - 0.5) * 340, y = -miss * k;
    set('track', { y1: y, y2: y });
    set('zone', { cx: x, cy: y, r: unc * k });
    set('deb', { cx: x, cy: y });
    set('debName', { x, y: y - 10 });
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
