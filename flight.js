// Crossing tracks with radar fixes. Closest approach (26 h) is mid picture. Illustrative, not to scale.
(() => {
  const box = document.getElementById('pass');
  const $ = id => document.getElementById(id);
  const noise = i => Math.sin(i * 127.1) * Math.sin(i * 311.7);
  const curve = (a, c, b, s) => [0, 1].map(i => (1 - s) ** 2 * a[i] + 2 * s * (1 - s) * c[i] + s * s * b[i]);
  const HIT_METRES = 10;
  let preview = null, frame = 0, played = false;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'secondary-btn'; button.textContent = '▶ Test pass';
  box.after(button);

  // A hit needs a near-zero miss AND a probability above the monitor-only threshold.
  const isHit = () => Number($('miss').value) <= HIT_METRES && Math.pow(10, Number($('prob').value)) >= PC_THRESHOLD;

  function draw() {
    const t = preview ?? window.simTime, s = t / 52, miss = Number($('miss').value), unc = Number($('unc').value);
    const hit = isHit(), blown = hit && t >= 26, gap = hit ? 0 : 24 + miss / 2000 * 46, spread = unc / 1500 * 36;
    const sat = q => curve([20, 140], [200, 80], [380, 140], q);      // at (200, 110) at 26 h
    // Debris = satellite + an offset whose shortest length is exactly "gap", reached at 26 h (q = 0.5).
    const deb = q => { const [x, y] = sat(q), r = q - 0.5; return [x - 0.928 * gap - 60 * r, y - 0.371 * gap + 150 * r]; };
    const path = fn => Array.from({ length: 81 }, (_, i) => fn(i / 80).join(',')).join(' ');
    const fixes = Array.from({ length: Math.floor(Math.min(t, 26) * 2) + 1 }, (_, i) => {
      const [x, y] = deb(i / 104);
      return `<circle cx="${x + noise(i + 1) * spread}" cy="${y + noise(i + 90) * spread}" r="1.8" fill="#41e0a2"/>`;
    }).join('');
    const [sx, sy] = sat(s), [dx, dy] = deb(s);
    let objects = `<circle cx="${dx}" cy="${dy}" r="${spread}" fill="#ff667a22" stroke="#ff667a"/><circle cx="${dx}" cy="${dy}" r="5" fill="#ff667a"/>
      <rect x="${sx - 14}" y="${sy - 3}" width="28" height="6" fill="#4466ff"/><rect x="${sx - 4}" y="${sy - 5}" width="8" height="10" fill="#fff"/>`;
    if (blown) {
      const age = preview === null ? 6 : preview - 26, fade = Math.max(0.25, 1 - age / 30);
      objects = `<g opacity="${fade}"><circle cx="200" cy="105" r="${8 + age * 2.2}" fill="#ff7a1a"/><circle cx="200" cy="105" r="${4 + age * 1.2}" fill="#ffe066"/></g>` +
        Array.from({ length: 24 }, (_, i) => {
          const a = i * 0.262, r = 10 + age * (2 + Math.abs(noise(i + 7)) * 3);
          return `<rect x="${200 + Math.cos(a) * r}" y="${105 + Math.sin(a) * r}" width="4" height="4" fill="${i % 2 ? '#ff667a' : '#e8ebfa'}"/>`;
        }).join('') + '<text x="200" y="24" text-anchor="middle" fill="#ff9aa6" font-size="16" font-weight="700">SATELLITE HIT</text>';
    }
    box.innerHTML = `<svg viewBox="0 0 400 230" style="width:100%;margin-top:12px;background:#05071a;border-radius:12px" role="img" aria-label="${blown ? 'Collision: satellite hit' : 'Satellite and debris crossing paths'}">
      <polyline points="${path(sat)}" fill="none" stroke="#3ee0f5" stroke-width="1.5"/><polyline points="${path(deb)}" fill="none" stroke="#ffbd45" stroke-width="1.5" stroke-dasharray="4 4"/>${fixes}${objects}
      <text x="10" y="224" fill="#c2c5e1" font-size="10">Blue: Meghna-Sat 1 · Red: ${window.debrisName || 'SL-16 DEB'} · Green: radar fixes</text></svg>
      <p class="tiny muted">Predicted miss: ${miss} m, ±${unc} m. A blast needs a miss of ${HIT_METRES} m or less and risk above monitor only. Not to scale.</p>`;
  }
  function stop() { cancelAnimationFrame(frame); preview = null; frame = 0; button.textContent = '▶ Test pass'; draw(); }
  function play(from) { // replay only: the mission clock is not changed
    if (frame) stop();
    let start;
    button.textContent = '■ Stop';
    const step = now => {
      start ??= now;
      preview = Math.min(from + (now - start) / 8000 * 52, 52);
      draw();
      if (preview < 52) frame = requestAnimationFrame(step); else stop();
    };
    frame = requestAnimationFrame(step);
  }
  button.addEventListener('click', () => frame ? stop() : play(0));
  window.addEventListener('simtime', () => {
    if (window.simTime < 26) played = false;
    else if (!played && isHit()) { played = true; play(26); }
    if (!frame) draw();
  });
  ['prob', 'miss', 'unc'].forEach(id => $(id).addEventListener('input', draw));
  draw();
})();
