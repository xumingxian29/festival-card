/* ============================================================
   音乐模块 · 小程序移植版（源自 H5 v0.9.0 Web Audio 现场合成）
   零音频文件：《铃儿响叮当》按音符序列现场合成，循环播放。
   wx.createWebAudioContext 需基础库 2.19.0+；不支持时静默降级。
   ============================================================ */

const NOTES = {
  'C4':261.63,'D4':293.66,'E4':329.63,'F4':349.23,'G4':392.00,'A4':440.00,'B4':493.88,
  'C5':523.25,'D5':587.33,'E5':659.25,'F5':698.46,'G5':783.99,
  'C6':1046.5,'E6':1318.5,'G6':1568.0
};

const SONGS = {
  bell: { bpm:150, seq:[['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],
        ['E5',1],['G5',1],['C5',1.5],['D5',0.5],['E5',4],
        ['F5',1],['F5',1],['F5',1.5],['F5',0.5],
        ['F5',1],['E5',1],['E5',1],['E5',0.5],['E5',0.5],
        ['E5',1],['D5',1],['D5',1],['E5',1],['D5',2],['G5',2]] }
};

let ac = null;
let musicTimer = null;
let musicOn = true;
let resumed = false;

function tone(freq, at, dur) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = 'triangle';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(0.11, at + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  o.connect(g);
  g.connect(ac.destination);
  o.start(at);
  o.stop(at + dur + 0.1);
}

function playMusic() {
  if (!ac) return;
  const s = SONGS.bell, beat = 60 / s.bpm;
  let t = ac.currentTime + 0.05;
  s.seq.forEach(n => { tone(NOTES[n[0]], t, n[1] * beat * 0.92); t += n[1] * beat; });
  musicTimer = setTimeout(() => { playMusic(); }, (t - ac.currentTime + 0.6) * 1000);
}

function stopMusic() {
  if (musicTimer) { clearTimeout(musicTimer); musicTimer = null; }
  if (ac) { try { ac.close(); } catch (e) {} ac = null; }
}

function startMusic() {
  if (!musicOn) return;
  stopMusic();
  try {
    if (wx.createWebAudioContext) {
      ac = wx.createWebAudioContext();
      playMusic();
    }
  } catch (e) { /* 静默降级：无音乐不影响功能 */ }
}

function toggleMusic() {
  musicOn = !musicOn;
  if (musicOn) startMusic();
  else stopMusic();
  return musicOn;
}

/* iOS 首次手势后恢复（防自动播放被拦） */
function resumeMusicOnce() {
  if (resumed || !musicOn) return;
  resumed = true;
  if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
  if (!ac) startMusic();
}

/* 出金音效（独立短音） */
function playChime(r) {
  try {
    if (!wx.createWebAudioContext) return;
    const c = wx.createWebAudioContext();
    const notes = r === 5 ? ['C6','E6','G6'] : ['E5','G5'];
    const t = c.currentTime + 0.02;
    notes.forEach((n, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.value = NOTES[n];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g);
      g.connect(c.destination);
      o.start(t + i * 0.09);
      o.stop(t + i * 0.09 + 0.6);
    });
    setTimeout(() => { try { c.close(); } catch (e) {} }, 1500);
  } catch (e) {}
}

module.exports = { startMusic, stopMusic, toggleMusic, resumeMusicOnce, playChime, isOn: () => musicOn };
