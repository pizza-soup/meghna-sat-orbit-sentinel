// Simulated radar data request. No real radar is connected; scan numbers are made up.
(() => {
  const el = id => document.getElementById(id);
  const ask = el('askRadar'), apply = el('applyRadar'), out = el('radarData');
  const canvas = el('miniRadar'), g = canvas.getContext('2d');
  const R2 = 884.8; // fitted so that 420 m and ±650 m give the alert's 8.5e-4
  const NAME = el('objectName').textContent.trim(); // from Conjunction monitor
  const HOME = { name: NAME, miss: 420, unc: 650, angle: -0.7 };
  const between = (lo, hi) => lo + Math.random() * (hi - lo);
  let blip = HOME, data = null, timer = 0;
  window.debrisName = NAME;

  ask.addEventListener('click', () => {
    ask.disabled = true; apply.hidden = true; blip = null; window.useWindow(); window.refreshTime(); out.textContent = 'Request sent. Radar is scanning…';
    timer = setTimeout(() => {
      const miss = Math.round(between(50, 2000) / 10) * 10;
      const unc = Math.round(between(100, 800) / 10) * 10;
      const pc = Math.max(1e-6, Math.min(1e-2, R2 * between(0.5, 2) / (2 * unc * unc) * Math.exp(-(miss * miss) / (2 * unc * unc))));
      data = blip = { name: NAME, miss, unc, pc, angle: between(0, 2 * Math.PI) };
      const shownPc = pc <= 1e-6 ? '1 in 1,000,000 or lower' : `${pc.toExponential(1)} (about 1 in ${Math.round(1 / pc).toLocaleString('en')})`;
      out.textContent = `${data.name}: miss ${miss} m, uncertainty ±${unc} m, collision probability ${shownPc}.`;
      apply.hidden = false;
    }, 2000);
  });

  apply.addEventListener('click', () => {
    const set = (id, value) => { el(id).value = value; el(id).dispatchEvent(new Event('input')); };
    set('miss', data.miss); set('unc', data.unc); set('prob', Math.log10(data.pc));
    window.applyWindow(); window.refreshTime();
    apply.hidden = true; out.textContent += ' Applied to the simulator.';
  });

  el('reset').addEventListener('click', () => {
    clearTimeout(timer); data = null; blip = HOME; 
    apply.hidden = true; out.textContent = 'No request sent yet.';
  });

  function circle(x, y, r, color, fill) {
    g.beginPath(); g.arc(x, y, r, 0, 7); g[fill ? 'fillStyle' : 'strokeStyle'] = color; g[fill ? 'fill' : 'stroke']();
  }
  function draw(now) {
    requestAnimationFrame(draw);
    if (!canvas.offsetParent) return;
    g.clearRect(0, 0, 200, 200);
    circle(100, 100, 96, '#05140f', true);
    [32, 64, 96].forEach(r => circle(100, 100, r, '#1f6b4c'));
    const sweep = (now / 600) % (2 * Math.PI);
    for (let i = 0; i < 20; i++) {
      g.beginPath(); g.moveTo(100, 100); g.arc(100, 100, 96, sweep - (i + 1) * 0.05, sweep - i * 0.05);
      g.fillStyle = `rgba(65,224,162,${0.45 * (1 - i / 20)})`; g.fill();
    }
    circle(100, 100, 4, '#3ee0f5', true); // Meghna-Sat 1
    if (!blip) return;
    const x = 100 + ((window.simTime || 0) - 26) * 2.8, y = 100 - (10 + blip.miss / 2000 * 50);
    circle(x, y, blip.unc / 2000 * 75, 'rgba(255,102,122,.6)');
    circle(x, y, 5, '#ff667a', true);
    g.fillStyle = '#e8ebfa'; g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText(blip.name, 100, 190);
  }
  window.addEventListener('simtime', () => { ask.disabled = !window.radarReady(); });
  ask.disabled = true;
  requestAnimationFrame(draw);
})();
