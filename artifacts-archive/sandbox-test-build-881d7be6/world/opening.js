/* The Pirates of Ybor: the 3D storm opening. A warship runs the harbor gate at night, rendered live
   from the ship's own VRML models (arch, beacon, anchor, gazebo, fountain) with thunder, a riser and a title drop.
   Bluetooth controllers work through the browser: any button skips. Sound is mixed in stereo for headphones.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
import {THREE, clamp, lerp, smooth} from './util.js';
import {loadVRML} from './vrml.js';

const model = n => new URL('./models/' + n + '.wrl.txt', import.meta.url).href;
const LEN = 15.5;

export function ship() {
  const g = new THREE.Group(), M = (c, e) => new THREE.MeshStandardMaterial({color: c, roughness: .8, metalness: .1, emissive: e || 0x000000});
  const iron = M(0x1c1a1c), wood = M(0x3a2414), brass = M(0xc9a24a), red = new THREE.MeshStandardMaterial({color: 0x8e1b1b, roughness: .9, side: THREE.DoubleSide, emissive: 0x2a0606});
  const add = (geo, mat, x, y, z, rx, ry, rz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m; };
  add(new THREE.BoxGeometry(5, 2.6, 16), iron, 0, 1.3, 0);
  add(new THREE.BoxGeometry(4.2, 1.6, 4), iron, 0, 3.2, -6.2);
  add(new THREE.ConeGeometry(2.6, 6, 4), iron, 0, 1.5, 10.6, Math.PI / 2, Math.PI / 4, 0);
  add(new THREE.BoxGeometry(5.3, .3, 16.2), wood, 0, 2.7, 0);
  add(new THREE.BoxGeometry(5.4, .35, 16.3), brass, 0, 1.9, 0);
  [[-4, 13], [1.5, 16], [6.5, 11]].forEach(([z, h], i) => {
    add(new THREE.CylinderGeometry(.22, .3, h, 8), wood, 0, 2.7 + h / 2, z);
    for (let k = 0; k < (i === 1 ? 3 : 2); k++) { const w = 7 - k * 1.4, hh = 3.6 - k * .5; add(new THREE.PlaneGeometry(w, hh, 6, 2), red, 0, 5.4 + k * 4.2, z + .35).userData.sail = 1; add(new THREE.BoxGeometry(w + .6, .18, .18), wood, 0, 7.3 + k * 4.2, z); }
    add(new THREE.BoxGeometry(.05, .9, 1.5), M(0x0a0a0a), 0, 2.7 + h + .3, z + .7);
  });
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) add(new THREE.CylinderGeometry(.2, .24, 1.6, 8), brass, s * 2.9, 2.2, -4 + k * 2.6, 0, 0, Math.PI / 2);
  const chest = add(new THREE.BoxGeometry(1.4, .9, 1), new THREE.MeshStandardMaterial({color: 0xd9a944, emissive: 0xd98a1a, emissiveIntensity: 1.2, roughness: .4, metalness: .6}), 0, 3.3, 3.4);
  const glow = new THREE.PointLight(0xffb040, 60, 26, 2); glow.position.set(0, 4.4, 3.4); g.add(glow);
  for (const z of [-7.6, 9]) { const l = new THREE.PointLight(0xff8a3a, 22, 16, 2); l.position.set(0, 4.6, z); g.add(l); add(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshBasicMaterial({color: 0xffc070}), 0, 4.6, z); }
  g.userData = {chest, glow};
  return g;
}

export function play(opts) {
  opts = opts || {};
  return new Promise(resolve => {
    let over = false, raf = 0, renderer = null, actx = null;
    const el = document.createElement('div'); el.id = 'py3d'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'The Pirates of Ybor 3D opening');
    el.style.cssText = 'position:fixed;inset:0;z-index:700;background:#000;overflow:hidden;font-family:Georgia,serif;color:#f3ead7;opacity:1;transition:opacity .7s';
    el.innerHTML = '<style>#py3d canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#py3d .bar{position:absolute;left:0;right:0;height:10%;background:#000;z-index:3}#py3d .bar.b{bottom:0}#py3d .bar.t{top:0}' +
      '#py3d .cap{position:absolute;left:0;right:0;bottom:15%;z-index:4;text-align:center;padding:0 18px;font:600 clamp(.85rem,2.6vw,1.15rem) Georgia,serif;letter-spacing:.3em;text-transform:uppercase;text-shadow:0 2px 3px #000,0 0 24px #000;opacity:0;transition:opacity .7s}' +
      '#py3d .ttl{position:absolute;inset:0;z-index:4;display:grid;place-items:center;text-align:center;padding:0 14px;pointer-events:none;font:700 clamp(2.5rem,10vw,6rem)/1 Georgia,serif;color:#f6d67a;text-shadow:0 5px 0 #2a1a06,0 0 46px rgba(0,0,0,.95),0 0 22px rgba(142,27,27,.9);opacity:0;transform:scale(1.7);transition:opacity .25s,transform .45s cubic-bezier(.2,1.4,.4,1)}' +
      '#py3d .ttl.on{opacity:1;transform:none}#py3d .fl{position:absolute;inset:0;z-index:2;background:#dfe9ff;opacity:0;pointer-events:none}' +
      '#py3d .skip{position:absolute;right:14px;top:calc(10% + 10px);z-index:6;background:rgba(0,0,0,.55);color:#f3ead7;border:1px solid #6b4b12;border-radius:8px;padding:10px 14px;font:600 .95rem Georgia,serif;min-height:44px;cursor:pointer}' +
      '#py3d .pad{position:absolute;left:14px;top:calc(10% + 10px);z-index:6;background:rgba(0,0,0,.55);border:1px solid #6b4b12;border-radius:8px;padding:8px 12px;font:.85rem Georgia,serif}' +
      '#py3d .wm{position:absolute;left:0;right:0;bottom:calc(10% + 6px);z-index:5;text-align:center;font:10px Georgia,serif;opacity:.7}</style>' +
      '<div class="bar t"></div><div class="bar b"></div><div class="fl"></div><div class="cap"></div><div class="ttl">THE PIRATES<br>OF YBOR</div>' +
      '<div class="pad" hidden>🎮 Controller connected · any button skips</div><button type="button" class="skip">Skip ▸</button>' +
      '<div class="wm">© 2026 Adam Kornreich / R.A. Consulting ❤ Pops &amp; Pippy · Live 3D from the ship\'s VRML models</div>';
    const q = s => el.querySelector(s);
    function finish(skipped) { if (over) return; over = true; skipped = skipped === true; cancelAnimationFrame(raf); el.style.opacity = '0';
      window.removeEventListener('resize', fit); document.removeEventListener('keydown', key);
      try { if (actx) actx.close(); } catch (e) {}
      setTimeout(() => { try { if (renderer) { renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss(); } } catch (e) {} el.remove(); resolve({skipped}); }, 720); }
    function key(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(true); }

    try { renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'}); } catch (e) { resolve({skipped: false, failed: true}); return; }
    document.body.appendChild(el); el.insertBefore(renderer.domElement, el.firstChild);
    q('.skip').addEventListener('click', () => finish(true)); document.addEventListener('keydown', key);
    renderer.setPixelRatio(Math.min(1.25, window.devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05070d); scene.fog = new THREE.FogExp2(0x070b14, .0105);
    const cam = new THREE.PerspectiveCamera(58, 1, .5, 900);
    function fit() { const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 56; cam.updateProjectionMatrix(); }
    fit(); window.addEventListener('resize', fit);

    const amb = new THREE.AmbientLight(0x4a5a80, .55); scene.add(amb);
    const moon = new THREE.DirectionalLight(0x9fb4ff, 1.5); moon.position.set(-60, 90, -40); scene.add(moon);
    const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(16, 20, 14), new THREE.MeshBasicMaterial({color: 0xdfe8ff, fog: false})); moonDisc.position.set(-150, 150, -420); scene.add(moonDisc);
    const SEG = 56, seaGeo = new THREE.PlaneGeometry(700, 700, SEG, SEG); seaGeo.rotateX(-Math.PI / 2);
    const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({color: 0x0b2a3c, roughness: .35, metalness: .55, flatShading: true})); scene.add(sea);
    const base = seaGeo.attributes.position.array.slice();
    const wave = (x, z, t) => Math.sin(x * .06 + t * 1.3) * 1.3 + Math.sin(z * .045 + t * .9) * 1.6 + Math.sin((x + z) * .11 + t * 2.1) * .5;
    const RN = 1400, rp = new Float32Array(RN * 3); for (let i = 0; i < RN; i++) { rp[i * 3] = (Math.random() - .5) * 220; rp[i * 3 + 1] = Math.random() * 90; rp[i * 3 + 2] = (Math.random() - .5) * 220; }
    const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
    const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({color: 0xa8c4e6, size: .5, transparent: true, opacity: .55})); scene.add(rain);
    const SN = 160, sp = new Float32Array(SN * 3), sv = []; for (let i = 0; i < SN; i++) sv.push([0, 0, 0, 0]);
    const sparkGeo = new THREE.BufferGeometry(); sparkGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({color: 0xffd070, size: .45, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false})); scene.add(sparks);
    const S = ship(); scene.add(S);
    const rock = (x, z, r) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshStandardMaterial({color: 0x23262c, roughness: 1, flatShading: true})); m.position.set(x, -r * .25, z); m.scale.y = .55; scene.add(m); };
    rock(-34, 20, 22); rock(34, 20, 22); rock(-70, -40, 16); rock(64, -70, 18);
    /* The harbor gate and its furniture come straight from the ship's VRML files. */
    const place = (name, x, y, z, s, ry) => loadVRML(model(name)).then(g => { g.position.set(x, y, z); g.scale.setScalar(s); if (ry) g.rotation.y = ry; scene.add(g); return g; }).catch(() => null);
    place('arch', 0, 2, 20, 7.2); place('beacon', -34, 9, 20, 3.4); place('beacon', 34, 9, 20, 3.4); place('anchor', -70, 6, -40, 3); place('gazebo', 64, 7, -70, 2.6); place('fountain', -30, 9.5, 30, 1.2);
    for (const x of [-34, 34]) { const l = new THREE.PointLight(0xff5a2a, 260, 110, 2); l.position.set(x, 30, 20); scene.add(l); }

    /* Sound: thunder and the riser come from the site's beat engine; the ship's pass is panned left to right for headphones. */
    const B = opts.sound ? window.PoyBeats : null, fx = n => { try { B && B.fx(n); } catch (e) {} };
    function whoosh() { if (!opts.sound) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const t = actx.currentTime, n = actx.createBuffer(1, actx.sampleRate * 3, actx.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length); const s = actx.createBufferSource(), f = actx.createBiquadFilter(), v = actx.createGain(); s.buffer = n; f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1800, t + 1.5); f.frequency.exponentialRampToValueAtTime(260, t + 3); v.gain.value = .28;
      s.connect(f); f.connect(v); if (actx.createStereoPanner) { const p = actx.createStereoPanner(); p.pan.setValueAtTime(-1, t); p.pan.linearRampToValueAtTime(1, t + 3); v.connect(p); p.connect(actx.destination); } else v.connect(actx.destination); s.start(t); } catch (e) {} }
    const cues = [[.3, () => { cap('Gaspar\'s Grotto presents'); fx('thunder'); bolt(1); }], [3.6, () => cap('A Pops & Pippy adventure')], [5.2, () => { fx('thunder'); bolt(.9); whoosh(); }], [7.4, () => { cap(''); fx('riser'); }],
      [9.6, () => { bolt(1); fx('crash'); fx('hit'); q('.ttl').classList.add('on'); try { navigator.vibrate && navigator.vibrate([60, 40, 120]); } catch (e) {} }], [11.2, () => cap('Seventh Avenue · Ybor City')], [13.2, () => { fx('thunder'); bolt(.7); }], [14.3, () => { q('.ttl').classList.remove('on'); cap(''); }]];
    function cap(t) { const c = q('.cap'); if (!t) { c.style.opacity = '0'; return; } c.style.opacity = '0'; setTimeout(() => { c.textContent = t; c.style.opacity = '1'; }, 260); }
    let flash = 0; function bolt(v) { flash = v; }

    const P = (x, y, z) => new THREE.Vector3(x, y, z), look = P(0, 6, 0), pos = P(0, 0, 0);
    let t0 = performance.now(), last = t0, ci = 0, padSeen = false;
    function frame(now) { if (over) return; raf = requestAnimationFrame(frame);
      const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
      while (ci < cues.length && t >= cues[ci][0]) cues[ci++][1]();
      /* Bluetooth and wired controllers: any button skips. */
      try { const pads = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of pads) { if (!p) continue; if (!padSeen) { padSeen = true; q('.pad').hidden = false; } if (t > .8 && p.buttons.some(b => b.pressed)) return finish(true); } } catch (e) {}
      /* sea */
      const a = seaGeo.attributes.position.array; for (let i = 0; i < a.length; i += 3) a[i + 1] = wave(base[i], base[i + 2], t); seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();
      /* ship: runs up the channel and through the gate */
      const sz = lerp(-150, 46, smooth(2.5, 11, t)) + Math.max(0, t - 11) * 3; S.position.set(Math.sin(t * .5) * 1.2, wave(0, sz, t) * .55 - .3, sz); S.rotation.set(Math.sin(t * 1.1) * .05, 0, Math.sin(t * .8) * .07);
      S.traverse(o => { if (o.userData.sail) o.scale.z = 1; }); S.userData.glow.intensity = 60 + Math.sin(t * 9) * 14 + (t > 9.6 ? 90 : 0);
      /* camera: a crane down out of the storm, a skim across the swell, then an orbit around the ship on the drop */
      if (t < 4.2) { const k = smooth(0, 4.2, t); pos.set(lerp(60, 26, k), lerp(120, 22, k), lerp(150, 96, k)); look.set(0, lerp(30, 12, k), 20); }
      else if (t < 9.6) { const k = smooth(4.2, 9.6, t); pos.set(lerp(26, -9, k), lerp(22, 4.2, k) + Math.sin(t * 2) * .4, lerp(96, 62, k)); look.set(S.position.x, 9, lerp(20, S.position.z, k)); }
      else { const k = t - 9.6, an = -.5 + k * .42, r = 30 - Math.min(8, k * 2); pos.set(S.position.x + Math.sin(an) * r, 7 + k * 1.1, S.position.z + Math.cos(an) * r); look.set(S.position.x, 9, S.position.z); }
      const shake = flash * .5 + (t > 9.6 && t < 10.3 ? .6 : 0); cam.position.set(pos.x + (Math.random() - .5) * shake, pos.y + (Math.random() - .5) * shake, pos.z); cam.lookAt(look);
      /* rain follows the camera */
      for (let i = 0; i < RN; i++) { rp[i * 3 + 1] -= 70 * dt; rp[i * 3] -= 12 * dt; if (rp[i * 3 + 1] < 0) { rp[i * 3 + 1] = 90; rp[i * 3] = (Math.random() - .5) * 220; } } rainGeo.attributes.position.needsUpdate = true; rain.position.set(cam.position.x, 0, cam.position.z);
      /* gold rises from the chest after the drop */
      if (t > 9.6) { sparks.material.opacity = clamp((t - 9.6) * 2); for (let i = 0; i < SN; i++) { const v = sv[i]; if (v[3] <= 0) { v[0] = (Math.random() - .5) * 3; v[1] = 4 + Math.random() * 7; v[2] = (Math.random() - .5) * 3; v[3] = .6 + Math.random() * 1.4; sp[i * 3] = S.position.x; sp[i * 3 + 1] = S.position.y + 3.6; sp[i * 3 + 2] = S.position.z + 3.4; }
          sp[i * 3] += v[0] * dt; sp[i * 3 + 1] += v[1] * dt; sp[i * 3 + 2] += v[2] * dt; v[3] -= dt; } sparkGeo.attributes.position.needsUpdate = true; }
      /* lightning */
      flash = Math.max(0, flash - dt * 2.2); amb.intensity = .55 + flash * 5; q('.fl').style.opacity = String(flash * .42);
      renderer.render(scene, cam);
      if (t >= LEN) finish(); }
    raf = requestAnimationFrame(frame);
  });
}
