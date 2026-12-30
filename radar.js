// 3D radar view. Illustrative simulation: sizes, speeds and distances are not to scale.
(() => {
  const box = document.getElementById('radar3d'), status = document.getElementById('radarStatus');
  if (!window.THREE) { box.textContent = '3D view needs an internet connection to load.'; return; }
  const T = THREE, scene = new T.Scene(), world = new T.Group();
  const camera = new T.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 1.6, 4.2); camera.lookAt(0, 0, 0);
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x05071a);
  box.appendChild(renderer.domElement);
  scene.add(world, new T.AmbientLight(0x8899bb, 0.6));
  const sun = new T.DirectionalLight(0xffffff, 0.9); sun.position.set(3, 2, 4); scene.add(sun);
  const mesh = (geo, color, extra = {}) => new T.Mesh(geo, new T.MeshLambertMaterial({ color, ...extra }));

  // Space: stars
  const stars = [];
  for (let i = 0; i < 900; i++) {
    const v = new T.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(15 + Math.random() * 20);
    stars.push(v.x, v.y, v.z);
  }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(stars, 3));
  scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 0.07 })));

  // Earth: painted on a canvas, so no image file is needed (land shapes are decorative)
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d'); x.fillStyle = '#14499c'; x.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 14; k++) {
    let px = Math.random() * 1024, py = 80 + Math.random() * 350;
    x.fillStyle = k % 3 ? '#2f8a57' : '#8a8f4e';
    for (let i = 0; i < 60; i++) {
      x.beginPath(); x.arc(px, py, 6 + Math.random() * 18, 0, 7); x.fill();
      px += (Math.random() - 0.5) * 30; py += (Math.random() - 0.5) * 24;
    }
  }
  x.fillStyle = '#eef6ff'; x.fillRect(0, 0, 1024, 22); x.fillRect(0, 490, 1024, 22);
  const earth = mesh(new T.SphereGeometry(1, 48, 48), 0xffffff, { map: new T.CanvasTexture(c) });
  world.add(earth, mesh(new T.SphereGeometry(1.04, 48, 48), 0x55aaff, { transparent: true, opacity: 0.12 }));

  // Satellite
  const sat = new T.Group();
  sat.add(mesh(new T.BoxGeometry(0.09, 0.09, 0.12), 0xe8ebfa));
  [-0.13, 0.13].forEach(px => { const p = mesh(new T.BoxGeometry(0.15, 0.008, 0.08), 0x4466ff); p.position.x = px; sat.add(p); });
  world.add(sat);

  // Debris: the tracked object plus illustrative background pieces
  const rock = (size, color) => mesh(new T.DodecahedronGeometry(size), color);
  const target = rock(0.045, 0xff667a); world.add(target);
  const bubble = mesh(new T.SphereGeometry(1, 20, 20), 0xff667a, { wireframe: true, transparent: true, opacity: 0.3 });
  world.add(bubble);
  const others = Array.from({ length: 45 }, () => {
    const d = { m: rock(0.012 + Math.random() * 0.012, 0x777f99), r: 1.2 + Math.random() * 0.5,
      tilt: (Math.random() - 0.5) * 1.6, a: Math.random() * 6.28, s: 0.1 + Math.random() * 0.25 };
    world.add(d.m); return d;
  });

  const orbit = (a, r, tilt) => new T.Vector3(Math.cos(a) * r, Math.sin(a) * r * Math.sin(tilt), -Math.sin(a) * r * Math.cos(tilt));
  const ring = (r, tilt, color) => world.add(new T.Line(
    new T.BufferGeometry().setFromPoints(Array.from({ length: 129 }, (_, i) => orbit(i / 128 * Math.PI * 2, r, tilt))),
    new T.LineBasicMaterial({ color, transparent: true, opacity: 0.55 })));
  ring(1.4, 0.35, 0x3ee0f5); ring(1.4, -0.5, 0xffbd45);

  // Radar: a fan-shaped sweep from a station at the top of the globe
  const fan = [];
  const edge = i => new T.Vector3(Math.sin(i / 24 * 2.6) * 1.75, Math.cos(i / 24 * 2.6) * 1.75, 0);
  for (let i = 0; i < 24; i++) { fan.push(new T.Vector3(0, 1, 0), edge(i), edge(i + 1)); }
  const beam = new T.Mesh(new T.BufferGeometry().setFromPoints(fan),
    new T.MeshBasicMaterial({ color: 0x41e0a2, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false }));
  const station = mesh(new T.ConeGeometry(0.05, 0.1, 12), 0x41e0a2); station.position.y = 1.02;
  world.add(beam, station);

  let drag = null, t = 0, last = 0, seen = -10, running = true;
  const el = renderer.domElement; el.style.touchAction = 'none'; el.style.cursor = 'grab';
  el.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointerup', () => drag = null);
  el.addEventListener('pointercancel', () => drag = null);
  el.addEventListener('pointermove', e => {
    if (!drag) return;
    world.rotation.y += (e.clientX - drag[0]) * 0.008;
    world.rotation.x = Math.max(-1, Math.min(1, world.rotation.x + (e.clientY - drag[1]) * 0.008));
    drag = [e.clientX, e.clientY];
  });
  document.getElementById('radarPause').addEventListener('click', e => {
    running = !running; e.target.textContent = running ? 'Pause' : 'Play';
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const w = box.clientWidth, h = box.clientHeight;
    if (!w) return; // page is hidden
    if (el.width !== Math.floor(w * renderer.getPixelRatio())) { renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    if (running) t += dt;

    const miss = Number(document.getElementById('miss').value), unc = Number(document.getElementById('unc').value);
    const a = t * 0.45 - 1.2;
    sat.position.copy(orbit(a, 1.4, 0.35)); sat.lookAt(world.localToWorld(new T.Vector3()));
    target.position.copy(orbit(a, 1.4 + Math.min(miss / 3500, 0.3), -0.5));
    target.rotation.set(t, t * 1.3, 0);
    bubble.position.copy(target.position); bubble.scale.setScalar(Math.min(unc / 3500, 0.35));
    others.forEach(d => d.m.position.copy(orbit(d.a + t * d.s, d.r, d.tilt)));
    earth.rotation.y = t * 0.04;

    beam.rotation.y = t * 1.6;
    const az = p => Math.atan2(-p.z, p.x);
    const hit = p => Math.abs(Math.atan2(Math.sin(az(p) - beam.rotation.y), Math.cos(az(p) - beam.rotation.y))) < 0.15;
    others.forEach(d => d.m.material.color.setHex(hit(d.m.position) ? 0x41e0a2 : 0x777f99));
    if (hit(target.position)) seen = t;
    const lit = t - seen < 0.6;
    target.material.emissive.setHex(lit ? 0xaa2233 : 0); target.scale.setScalar(lit ? 1.6 : 1);
    const text = (lit ? (window.debrisName || 'SL-16 DEB') + ' detected' : 'Scanning') + ` · alert values: miss ${miss} m, uncertainty ±${unc} m`;
    if (status.textContent !== text) status.textContent = text;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
})();
