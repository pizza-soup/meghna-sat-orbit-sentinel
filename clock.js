// Presentation clock and quick checks under the simulator. Counts down from the entered hours; not live tracking.
(() => {
  const panel = document.createElement('div');
  const row = (q, id) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;margin:10px 0;font-size:13px"><span>${q}</span><b id="${id}" style="text-align:right"></b></div>`;
  const time = (name, id) => `<div><small>${name}</small><div id="${id}" style="font:700 24px monospace"></div></div>`;
  const line = 'border-top:1px solid #ffffff22;margin-top:16px;padding-top:12px';
  panel.innerHTML = `<div style="${line};display:grid;grid-template-columns:1fr 1fr;gap:12px">${time('Time to closest approach', 'cTca')}${time('Burn upload window', 'cUp')}</div>
    <p class="tiny muted">Presentation clock from the alert values, not live tracking.</p>
    <button type="button" class="secondary-btn" id="freeze">Ⅱ Freeze</button> <button type="button" class="secondary-btn" id="restart">↺ Restart clock</button>
    <div style="${line}">${row('Uncertainty overlaps miss distance?', 'qOver')}${row('Radar arrives in time for the upload deadline?', 'qRadar')}${row('Fuel and cost of a burn', 'qFuel')}</div>`;
  document.querySelector('.sim-result').appendChild(panel);

  const $ = id => document.getElementById(id);
  const val = id => Number($(id).value);
  let elapsed = 0, last = Date.now(), frozen = false;

  const clock = hours => {
    const s = Math.max(0, Math.ceil(hours * 3600 - elapsed));
    return s ? [s / 3600, s % 3600 / 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':') : 'CLOSED';
  };
  const answer = (id, text, color) => { $(id).textContent = text; $(id).style.color = color; };

  function draw() {
    const now = Date.now();
    if (!frozen) elapsed += (now - last) / 1000;
    last = now;
    $('cTca').textContent = clock(COMMON_CASE.tca);
    $('cUp').textContent = clock(val('deadline'));
    const gap = val('unc') - val('miss');
    answer('qOver', gap >= 0 ? `YES (by ${gap} m)` : `NO (${-gap} m clear)`, gap >= 0 ? '#ff9aa6' : '#41e0a2');
    const spare = val('deadline') - val('radar');
    if ($('fresh').checked) answer('qRadar', 'RECEIVED', '#41e0a2');
    else answer('qRadar', spare >= RADAR_BUFFER ? `YES (${spare} h spare)` : spare > 0 ? `TOO TIGHT (${spare} h)` : 'NO', spare >= RADAR_BUFFER ? '#41e0a2' : '#ff9aa6');
    answer('qFuel', `${val('fuel')}% left · burn costs ~${COMMON_CASE.burnCost} months`, '#ffbd45');
  }
  function restart() { elapsed = 0; last = Date.now(); draw(); }
  $('freeze').addEventListener('click', () => { draw(); frozen = !frozen; $('freeze').textContent = frozen ? '▶ Resume' : 'Ⅱ Freeze'; });
  $('restart').addEventListener('click', restart);
  $('reset').addEventListener('click', restart);
  ['miss', 'unc', 'fuel', 'radar', 'deadline', 'fresh'].forEach(id => $(id).addEventListener('input', draw));
  setInterval(draw, 500);
  draw();
})();
