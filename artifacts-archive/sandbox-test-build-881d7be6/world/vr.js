/* The Pirates of Ybor in VR: stand on the deck of the warship as she circles Anchor Rock and runs the harbor gate.
   Works in a VR headset's browser through WebXR, and as a look-around 3D ride on phones and computers.
   The harbor is built from the ship's VRML models. © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
import {THREE, clamp} from './util.js';
import {loadVRML} from './vrml.js';
import {ship} from './opening.js';

const model = n => new URL('./models/' + n + '.wrl.txt', import.meta.url).href;
const $ = id => document.getElementById(id);
const stage = $('stage'), note = $('note'), vrBtn = $('vrBtn');

let renderer;
try { renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'}); }
catch (e) { note.textContent = 'This device could not start 3D graphics.'; throw e; }
renderer.setPixelRatio(Math.min(1.25, window.devicePixelRatio || 1)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
renderer.xr.enabled = true; stage.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05070d); scene.fog = new THREE.FogExp2(0x070b14, .009);
const cam = new THREE.PerspectiveCamera(70, 1, .1, 900), rig = new THREE.Group(); rig.add(cam); scene.add(rig); cam.position.set(0, 1.65, 0);
function fit() { if (renderer.xr.isPresenting) return; const w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
fit(); addEventListener('resize', fit);

const amb = new THREE.AmbientLight(0x56689a, .75); scene.add(amb);
const moon = new THREE.DirectionalLight(0x9fb4ff, 1.6); moon.position.set(-60, 90, -40); scene.add(moon);
const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(16, 20, 14), new THREE.MeshBasicMaterial({color: 0xdfe8ff, fog: false})); moonDisc.position.set(-150, 170, -420); scene.add(moonDisc);
const SEG = 48, seaGeo = new THREE.PlaneGeometry(800, 800, SEG, SEG); seaGeo.rotateX(-Math.PI / 2);
scene.add(new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({color: 0x0b2a3c, roughness: .35, metalness: .55, flatShading: true})));
const base = seaGeo.attributes.position.array.slice();
const wave = (x, z, t) => Math.sin(x * .06 + t * 1.1) * 1.1 + Math.sin(z * .045 + t * .8) * 1.3 + Math.sin((x + z) * .11 + t * 1.8) * .4;
const RN = 1100, rp = new Float32Array(RN * 3); for (let i = 0; i < RN; i++) { rp[i * 3] = (Math.random() - .5) * 160; rp[i * 3 + 1] = Math.random() * 70; rp[i * 3 + 2] = (Math.random() - .5) * 160; }
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({color: 0xa8c4e6, size: .35, transparent: true, opacity: .5})); scene.add(rain);
const rock = (x, z, r) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshStandardMaterial({color: 0x23262c, roughness: 1, flatShading: true})); m.position.set(x, -r * .25, z); m.scale.y = .55; scene.add(m); };
rock(-34, 20, 20); rock(34, 20, 20); rock(-60, 20, 16); rock(70, -50, 18); rock(-150, -60, 22);
const place = (name, x, y, z, s) => loadVRML(model(name)).then(g => { g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); }).catch(() => {});
place('arch', 0, 2, 20, 7.2); place('beacon', -34, 8.5, 20, 3.4); place('beacon', 34, 8.5, 20, 3.4); place('anchor', -60, 6.5, 20, 3.2); place('gazebo', 70, 7, -50, 2.6); place('fountain', -150, 9, -60, 1.6);
for (const x of [-34, 34]) { const l = new THREE.PointLight(0xff5a2a, 260, 110, 2); l.position.set(x, 30, 20); scene.add(l); }
const S = ship(); scene.add(S);
S.children.forEach(o => { if (o.isMesh && o.position.z === 9) o.visible = false; }); /* the bow lantern would sit right in your face */
/* The deck you stand on, so your feet have planks under them in the headset. */
const deck = new THREE.Mesh(new THREE.BoxGeometry(4.6, .1, 17.4), new THREE.MeshStandardMaterial({color: 0x4a301c, roughness: .9})); deck.position.set(0, 2.9, .6); S.add(deck);

/* Sound, made in the browser: wind, thunder and the cannon. Starts on the first tap. */
let ac = null, windGain = null;
function audio() { if (ac) { if (ac.state !== 'running') ac.resume(); return ac; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); windGain = ac.createGain(); s.buffer = n; s.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .6; windGain.gain.value = .07; s.connect(f); f.connect(windGain); windGain.connect(ac.destination); s.start(); } catch (e) { ac = null; } return ac; }
function boom(freq, len, vol, cut) { const a = audio(); if (!a || muted) return; const t = a.currentTime, n = a.createBuffer(1, a.sampleRate * len, a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), o = a.createOscillator(), ov = a.createGain(); s.buffer = n; f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(60, t + len); v.gain.value = vol; s.connect(f); f.connect(v); v.connect(a.destination); s.start(t);
  o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(30, t + len * .6); ov.gain.setValueAtTime(vol, t); ov.gain.exponentialRampToValueAtTime(.001, t + len * .7); o.connect(ov); ov.connect(a.destination); o.start(t); o.stop(t + len); }
let muted = false;
$('muteBtn').addEventListener('click', () => { muted = !muted; $('muteBtn').textContent = muted ? '🔇 Sound off' : '🔊 Sound on'; audio(); if (windGain) windGain.gain.value = muted ? 0 : .07; });
addEventListener('pointerdown', () => audio(), {once: true});

/* Cannons: the trigger, the Fire button, the space bar or a controller button. */
const balls = [], ballGeo = new THREE.SphereGeometry(.28, 10, 8), ballMat = new THREE.MeshStandardMaterial({color: 0x111111, metalness: .6, roughness: .4});
const muzzle = new THREE.PointLight(0xffb060, 0, 40, 2); scene.add(muzzle); let lastFire = 0, score = 0;
function fire() { const now = performance.now(); if (now - lastFire < 600) return; lastFire = now; const dir = new THREE.Vector3(); cam.getWorldDirection(dir); dir.y = Math.max(dir.y, -.05) + .22; dir.normalize();
  const p = new THREE.Vector3(); cam.getWorldPosition(p); const m = new THREE.Mesh(ballGeo, ballMat); m.position.copy(p).addScaledVector(dir, 1.6); scene.add(m); balls.push({m, v: dir.multiplyScalar(46)});
  muzzle.position.copy(m.position); muzzle.intensity = 400; boom(90, .9, .5, 900); try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} }
$('fireBtn').addEventListener('click', fire); addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); fire(); } });
/* Floating barrels to shoot at. */
const barrels = []; for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.8, 10), new THREE.MeshStandardMaterial({color: 0x7a4a22, roughness: .8, emissive: 0x2a1204})); const a = i / 14 * Math.PI * 2, r = 60 + (i % 2 ? 16 : -18); b.userData = {x: -60 + Math.cos(a) * r, z: 20 + Math.sin(a) * r, hit: 0}; scene.add(b); barrels.push(b); }

/* Looking around without a headset: drag, arrow keys or a controller's right stick. */
let yaw = 0, pitch = 0, userTurn = 0, drag = null;
stage.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; });
addEventListener('pointermove', e => { if (!drag || renderer.xr.isPresenting) return; yaw -= (e.clientX - drag[0]) * .005; pitch = clamp(pitch - (e.clientY - drag[1]) * .004, -1.2, 1.2); drag = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => { drag = null; });
const keys = {}; addEventListener('keydown', e => keys[e.code] = 1); addEventListener('keyup', e => keys[e.code] = 0);

/* Enter VR. Needs a VR headset's browser (or a phone or computer with one attached) and a secure https page. */
let session = null;
function vrState(txt, ok) { vrBtn.textContent = txt; vrBtn.disabled = !ok; }
if (navigator.xr && navigator.xr.isSessionSupported) { navigator.xr.isSessionSupported('immersive-vr').then(ok => { if (ok) { vrState('🥽 Enter VR', true); note.textContent = 'Headset found. Tap Enter VR, then look around. Trigger fires the cannons, thumbstick turns you.'; } else { vrState('🥽 No VR headset found', false); note.textContent = 'No VR headset on this device, so this is the look-around version: drag to look, tap Fire. For VR, open this page in your headset\'s browser.'; } }).catch(() => { vrState('🥽 VR not available here', false); }); }
else { vrState('🥽 VR not available here', false); note.textContent = 'This browser has no VR support, so this is the look-around version: drag to look, tap Fire. For VR, open this page in a headset\'s browser such as Meta Quest.'; }
vrBtn.addEventListener('click', () => { if (session) { session.end(); return; } audio();
  navigator.xr.requestSession('immersive-vr', {optionalFeatures: ['local-floor', 'bounded-floor']}).then(s => { session = s; renderer.xr.setReferenceSpaceType('local-floor'); return renderer.xr.setSession(s).then(() => { cam.position.set(0, 0, 0); cam.rotation.set(0, 0, 0); document.body.classList.add('invr'); vrState('✕ Exit VR', true);
      s.addEventListener('end', () => { session = null; document.body.classList.remove('invr'); cam.position.set(0, 1.65, 0); vrState('🥽 Enter VR', true); fit(); });
      s.addEventListener('selectstart', fire); }); }).catch(() => { note.textContent = 'The headset did not start VR. Check that the page is open in the headset\'s own browser and try again.'; }); });

const clock = new THREE.Clock(); let t = 0, flash = 0, nextBolt = 4, snap = 0;
renderer.setAnimationLoop(() => { const dt = Math.min(.05, clock.getDelta()); t += dt;
  const a = seaGeo.attributes.position.array; for (let i = 0; i < a.length; i += 3) a[i + 1] = wave(base[i], base[i + 2], t); seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();
  /* The ship circles Anchor Rock and passes under the harbor gate once a lap. */
  const ang = t * .075, sx = -60 + Math.cos(ang) * 60, sz = 20 + Math.sin(ang) * 60, heading = -ang;
  S.position.set(sx, wave(sx, sz, t) * .4 - .3, sz); S.rotation.set(Math.sin(t * .9) * .03, heading, Math.sin(t * .7) * .04);
  /* Controllers: regular gamepads when not in VR, the headset's own controllers when in VR. */
  let turn = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0), btn = false;
  try { for (const p of (navigator.getGamepads ? navigator.getGamepads() : [])) { if (!p) continue; const ax = p.axes[2] !== undefined ? p.axes[2] : p.axes[0]; if (Math.abs(ax) > .25) turn -= ax; if (p.axes[3] !== undefined && Math.abs(p.axes[3]) > .25) pitch = clamp(pitch - p.axes[3] * dt * 1.4, -1.2, 1.2); if (p.buttons[0] && p.buttons[0].pressed || p.buttons[7] && p.buttons[7].pressed) btn = true; } } catch (e) {}
  if (session) { try { for (const src of session.inputSources) { const g = src.gamepad; if (!g) continue; const ax = g.axes.length > 2 ? g.axes[2] : g.axes[0]; if (Math.abs(ax) > .6) { if (!snap) { userTurn -= Math.sign(ax) * Math.PI / 6; snap = 1; } } else if (src.handedness !== 'left') snap = 0; } } catch (e) {} }
  else { yaw += turn * dt * 1.6; if (btn) fire(); }
  /* You ride the ship's position and heading, but not her roll, so the horizon stays steady in the headset. */
  rig.position.set(sx, S.position.y + 2.95, sz).add(new THREE.Vector3(0, 0, 8.3).applyAxisAngle(new THREE.Vector3(0, 1, 0), heading)); rig.rotation.set(0, heading + Math.PI + userTurn, 0);
  if (!renderer.xr.isPresenting) { cam.rotation.order = 'YXZ'; cam.rotation.set(pitch, yaw, 0); }
  for (let i = 0; i < RN; i++) { rp[i * 3 + 1] -= 60 * dt; if (rp[i * 3 + 1] < 0) rp[i * 3 + 1] = 70; } rainGeo.attributes.position.needsUpdate = true; rain.position.set(rig.position.x, 0, rig.position.z);
  for (const b of barrels) { const u = b.userData; if (u.hit > 0) { u.hit -= dt; b.visible = u.hit <= 0; if (b.visible) { const an = Math.random() * 6.28, r = 40 + Math.random() * 40; u.x = -60 + Math.cos(an) * r; u.z = 20 + Math.sin(an) * r; } } b.position.set(u.x, wave(u.x, u.z, t) + .3, u.z); b.rotation.z = Math.sin(t + u.x) * .2; }
  for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.v.y -= 22 * dt; b.m.position.addScaledVector(b.v, dt); let gone = b.m.position.y < wave(b.m.position.x, b.m.position.z, t) - .5;
    for (const k of barrels) if (k.visible && k.position.distanceTo(b.m.position) < 2.2) { k.visible = false; k.userData.hit = 4; gone = true; score++; $('score').textContent = '🛢 ' + score; boom(140, .4, .35, 1400); }
    if (gone) { scene.remove(b.m); balls.splice(i, 1); } }
  muzzle.intensity = Math.max(0, muzzle.intensity - dt * 1600);
  nextBolt -= dt; if (nextBolt <= 0) { nextBolt = 7 + Math.random() * 8; flash = 1; boom(48, 2.6, .45, 420); } flash = Math.max(0, flash - dt * 2); amb.intensity = .75 + flash * 5;
  renderer.render(scene, cam); });
