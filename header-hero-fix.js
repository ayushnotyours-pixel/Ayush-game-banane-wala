    // jersey
    ctx.fillStyle = C.kit; ink(); rr(cx - 24, sh - 2, 48, torso + 4, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.kitDeep; ctx.fillRect(cx - 24, sh + 10, 48, 6);
    // arms: long sleeves, bent elbows, gloves
    [-1, 1].forEach(function (s) {
      var sx0 = cx + s * 22, sy0 = sh + 8, isNear = s === sb;
      var rx = cx + s * 31, ry = sh + 54 - sway * s;
      var gx = isNear ? clamp(bx, cx - 56, cx + 56) : cx + s * 40;
      var gy = isNear ? clamp(yb, 30, sh + 70) : sh + 72 + sway * s;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = C.ink; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(rx, ry); ctx.lineTo(gx, gy); ctx.stroke();
      ctx.strokeStyle = C.kit; ctx.lineWidth = 10; ctx.stroke();
      ctx.fillStyle = C.chalk; ink(); circ(gx, gy, 9); ctx.fill(); ctx.stroke();
    });
    // head
    ctx.fillStyle = C.skinKeeper; ink(); ctx.fillRect(cx - 6, sh - 8, 12, 10);
    circ(cx, 19, 17); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.hair; ctx.beginPath(); ctx.arc(cx, 17, 17, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill();
    [-1, 1].forEach(function (s) {
      ctx.fillStyle = C.chalk; circ(cx + s * 7, 21, 4.5); ctx.fill();
      ctx.fillStyle = C.ink; circ(cx + s * 7 + sb * 1.8, 21 + (yb > 40 ? 1 : -1), 2.2); ctx.fill();
    });
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(cx, 30, 4, 1.5 + 3 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawPipes() {
    pipes.forEach(function (p) {
      var ge = p.top + p.gap;
      ctx.save(); ctx.translate(0, p.top); ctx.scale(1, -1);
      drawKeeper(p.x, p.top, t, false, bird.x, p.top - bird.y);
      ctx.restore();
      ctx.save(); ctx.translate(0, ge);
      drawKeeper(p.x, H - GROUND - ge, t, true, bird.x, bird.y - ge);
      ctx.restore();
    });
  }

  function drawBall() {
    var b = bird, i, a;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot + (state === 'play' ? t * 3 : 0));
    if (flapT > 0) ctx.scale(1 + flapT * 0.4, 1 - flapT * 0.4);
    ctx.fillStyle = C.chalk; ink(); circ(0, 0, b.r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath();
    for (i = 0; i < 5; i++) { a = i * Math.PI * 2 / 5 - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 7, Math.sin(a) * 7); }
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 2; ctx.beginPath();
    for (i = 0; i < 5; i++) { a = i * Math.PI * 2 / 5 - Math.PI / 2; ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); ctx.lineTo(Math.cos(a) * b.r, Math.sin(a) * b.r); }
    ctx.stroke();
    ctx.restore();
  }

  function txt(s, x, y, size, col) {
    ctx.font = size + 'px ' + C.display; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = size / 6; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y);
    ctx.fillStyle = col || C.chalk; ctx.fillText(s, x, y);
  }

  function draw() {
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    ctx.save();
    if (shake > 0) ctx.translate(rand(-1, 1) * shake * 14, rand(-1, 1) * shake * 14);
    drawBackground(); drawGround(); drawPipes(); drawBall();
    particles.forEach(function (q) {
      ctx.globalAlpha = clamp(q.life * 2, 0, 1); ctx.fillStyle = q.c; ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
    if (state === 'play') txt(String(score), W / 2, 90, 54);
    if (state === 'ready') txt('TAP TO FLAP', W / 2, 380, 28, C.kit);
    if (state === 'over') {
      ctx.fillStyle = 'rgba(13,26,43,.55)'; ctx.fillRect(0, 0, W, H);
      txt('GAME OVER', W / 2, 230, 44, C.accent);
      txt('Score ' + score, W / 2, 285, 30);
      txt((newBest ? 'New best ' : 'Best ') + best, W / 2, 325, 22, C.kit);
      if (t - overAt > 0.5) txt('TAP TO RETRY', W / 2, 390, 24);
    }
  }

  // ---- loop
  var last = 0;
  function frame(ms) {
    var dt = Math.min((ms - last) / 1000 || 0, 0.033); last = ms; t += dt;
    update(dt); draw(); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---- screens + input
  var screen = 'splash';
  var splash = document.getElementById('splash'), menu = document.getElementById('menu'), flashEl = document.getElementById('flash');
  var mbest = document.getElementById('mbest'), howText = document.getElementById('howText');
  mbest.textContent = best;

  function showMenu() { screen = 'menu'; mbest.textContent = best; menu.classList.remove('off'); }
  function shoot() {
    if (screen !== 'splash') return;
    screen = 'shooting'; splash.classList.add('shot'); flashEl.classList.add('go'); startAudio();
    setTimeout(function () { splash.classList.add('off'); showMenu(); }, 650);
  }
  splash.addEventListener('click', shoot);
  splash.addEventListener('keydown', function (e) { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); shoot(); } });

  document.getElementById('play').addEventListener('click', function () {
    menu.classList.add('off'); reset(); state = 'ready'; screen = 'game'; cv.focus();
  });
  document.getElementById('how').addEventListener('click', function () {
    var open = howText.hasAttribute('hidden');
    if (open) howText.removeAttribute('hidden'); else howText.setAttribute('hidden', '');
    this.setAttribute('aria-expanded', String(open));
  });
  document.getElementById('menuBtn').addEventListener('click', showMenu);

  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); if (screen === 'game') { cv.focus(); flap(); } });
  window.addEventListener('keydown', function (e) {
    if (screen === 'game' && (e.code === 'Space' || e.code === 'ArrowUp')) { e.preventDefault(); flap(); }
  });

  // ---- music (tiny WebAudio arpeggio)
  var ac, musicOn = true, mStep = 0, mTimer = 0;
  function startAudio() {
    if (!musicOn || mTimer) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); } catch (e) { return; }
    var notes = [261.6, 329.6, 392, 329.6, 293.7, 349.2, 440, 349.2];
    mTimer = setInterval(function () {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = notes[mStep++ % 8];
      g.gain.setValueAtTime(0.04, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.28);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.3);
    }, 300);
  }
  function stopAudio() { clearInterval(mTimer); mTimer = 0; }
  document.getElementById('musicBtn').addEventListener('click', function () {
    musicOn = !musicOn; this.setAttribute('aria-pressed', String(musicOn)); this.textContent = musicOn ? '♪ On' : '♪ Off';
    if (musicOn) startAudio(); else stopAudio();
  });
})();
</script>
</body></html>
