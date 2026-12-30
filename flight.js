// Curved tracks with scattered radar fixes. Real orbits are smooth; the scatter is measurement error.
(() => {
  const box = document.getElementById('pass');
  const $ = id => document.getElementById(id);
  const noise = i => Math.sin(i * 127.1) * Math.sin(i * 311.7);
  const curve = (a, c, b, f) => [0, 1].map(i => (1 - f) ** 2 * a[i] + 2 * f * (1 - f) * c[i] + f * f * b[i]);
  const sat = f => curve([25, 190], [200, 40], [375, 140], f);
  let preview = null, frame = 0;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'secondary-btn'; button.textContent = '▶ Test pass';
  box.after(button);
  function draw() {
    const t = preview ?? window.simTime, f = t / 26, miss = Number($('miss').value), unc = Number($('unc').value);
    const gap = 8 + miss / 2000 * 50, spread = unc / 1500 * 36;
    const deb = q => { const end = sat(1); return curve([60, 20], [330, 30], [end[0], end[1] - gap], q); };
    const path = fn => Array.from({ length: 81 }, (_, i) => fn(i / 80).join(',')).join(' ');
    const fixes = Array.from({ length: Math.floor(t * 2) + 1 }, (_, i) => {
      const [x, y] = deb(i / 52);
      return `<circle cx="${x + noise(i + 1) * spread}" cy="${y + noise(i + 90) * spread}" r="1.8" fill="#41e0a2"/>`;
    }).join('');
    const [sx, sy] = sat(f), [dx, dy] = deb(f);
    box.innerHTML = `<svg viewBox="0 0 400 230" style="width:100%;margin-top:12px;background:#05071a;border-radius:12px" role="img" aria-label="Satellite and debris positions at the chosen time">
      <polyline points="${path(sat)}" fill="none" stroke="#3ee0f5" stroke-width="1.5"/><polyline points="${path(deb)}" fill="none" stroke="#ffbd45" stroke-width="1.5" stroke-dasharray="4 4"/>${fixes}
      <circle cx="${dx}" cy="${dy}" r="${spread}" fill="#ff667a22" stroke="#ff667a"/><circle cx="${dx}" cy="${dy}" r="5" fill="#ff667a"/>
      <rect x="${sx - 14}" y="${sy - 3}" width="28" height="6" fill="#4466ff"/><rect x="${sx - 4}" y="${sy - 5}" width="8" height="10" fill="#fff"/>
      <text x="10" y="218" fill="#c2c5e1" font-size="11">Blue: Meghna-Sat 1 · Red: ${window.debrisName || 'SL-16 DEB'} · Green: radar fixes</text></svg>
      <p class="tiny muted">Predicted miss at closest approach: ${miss} m, ±${unc} m. Picture is not to scale.</p>`;
  }
  const stop = () => { cancelAnimationFrame(frame); preview = null; frame = 0; button.textContent = '▶ Test pass'; draw(); };
  button.addEventListener('click', () => { // replay only: the mission clock is not changed
    if (frame) return stop();
    let start;
    button.textContent = '■ Stop';
    const step = now => {
      start ??= now;
      preview = Math.min((now - start) / 6000, 1) * 26;
      draw();
      if (preview < 26) frame = requestAnimationFrame(step); else stop();
    };
    frame = requestAnimationFrame(step);
  });
  window.addEventListener('simtime', draw);
  ['miss', 'unc'].forEach(id => $(id).addEventListener('input', draw));
  draw();
})();
