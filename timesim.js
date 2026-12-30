// One editable mission time drives the simulator, radar request and views. Illustrative.
(() => {
  const el = id => document.getElementById(id);
  const used = new Set(); // 5 hour windows already scanned
  let applied = null;
  window.simTime = 0;
  const win = () => Math.floor(window.simTime / 5);
  window.radarReady = () => win() >= 1 && !used.has(win());
  window.nextScan = () => window.radarReady() ? 0 : Math.max(5, (win() + 1) * 5) - window.simTime;
  window.useWindow = () => used.add(win());
  window.applyWindow = () => { applied = win(); };

  const control = '<div style="display:flex;flex-wrap:wrap;gap:24px"><div><small>Time to closest approach</small><div class="cTca" style="font:700 28px monospace"></div></div><div><small>Burn upload window</small><div class="cUp" style="font:700 28px monospace"></div></div></div><input class="simTimeInput" type="range" min="0" max="26" step="0.01" value="0" style="width:100%" aria-label="Mission time, hours after the alert"><button type="button" class="secondary-btn clockPause">Pause</button> <label>Speed <select class="clockSpeed"><option value="1">Real time</option><option value="60">1 s = 1 min</option><option value="600" selected>1 s = 10 min</option></select></label><p class="simTimeText" style="margin:8px 0 0"></p>';
  const boxes = ['page-simulator', 'page-radar'].map(id => {
    const box = document.createElement('article');
    box.className = 'panel'; box.style.marginBottom = '16px'; box.innerHTML = control;
    el(id).querySelector('.page-heading').after(box);
    return box;
  });
  let running = true, speed = 600, last = Date.now(), pushed = -1;
  const all = (q, f) => document.querySelectorAll(q).forEach(f);
  const clock = hours => hours > 0 ? [hours, hours * 60 % 60, hours * 3600 % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':') : 'CLOSED';

  const checks = document.createElement('div');
  document.querySelector('.sim-result').appendChild(checks);
  function quick() {
    const gap = el('unc').value - el('miss').value;
    checks.innerHTML = `<p class="tiny">Uncertainty overlaps miss distance? <b>${gap >= 0 ? 'YES' : 'NO'}</b><br>Fuel: <b>${el('fuel').value}%</b>, a burn costs about ${COMMON_CASE.burnCost} months</p>`;
  }

  // Countdowns update on every tick; the decision inputs update once per simulated hour.
  function setTime(value, force = true) {
    const t = window.simTime = Math.min(26, Math.max(0, Number(value) || 0));
    const h = Math.floor(t);
    all('.simTimeInput', i => i.value = t);
    all('.cTca', d => d.textContent = clock(26 - t));
    all('.cUp', d => d.textContent = clock(14 - t));
    all('.simTimeText', d => d.textContent = `T+${t.toFixed(1)} h · ${window.radarReady() ? 'radar request available now' : 'next radar request at T+' + Math.max(5, (win() + 1) * 5) + ' h'}${win() >= 5 && used.has(win()) ? ' (none left)' : ''}`);
    if (force || h !== pushed) {
      pushed = h;
      el('deadline').value = Math.max(0, 14 - h);
      el('radar').value = Math.ceil(window.nextScan() - 0.001);
      el('fresh').checked = applied === win();
      el('radar').dispatchEvent(new Event('input'));
    }
    window.dispatchEvent(new Event('simtime'));
  }
  window.refreshTime = () => setTime(window.simTime);

  setInterval(() => {
    const now = Date.now();
    if (running && window.simTime < 26) setTime(window.simTime + (now - last) * speed / 3600000, false);
    last = now;
  }, 100);
  boxes.forEach(b => {
    b.addEventListener('input', e => { if (e.target.type === 'range') setTime(e.target.value); });
    b.addEventListener('change', e => { if (e.target.tagName === 'SELECT') { speed = Number(e.target.value); all('.clockSpeed', s => s.value = speed); } });
    b.addEventListener('click', e => { if (e.target.tagName === 'BUTTON') { running = !running; all('.clockPause', x => x.textContent = running ? 'Pause' : 'Run'); } });
  });
  ['miss', 'unc', 'fuel'].forEach(id => el(id).addEventListener('input', quick));
  el('reset').addEventListener('click', () => { used.clear(); applied = null; setTime(0); quick(); });
  // Fuel comes from Mission overview. It does not change with time because no burn is simulated.
  el('fuel').value = parseInt(el('overviewFuel').textContent, 10);
  quick(); setTime(0);
})();
