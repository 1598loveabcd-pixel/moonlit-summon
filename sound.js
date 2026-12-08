(() => {
  const track = document.getElementById('courtyard-audio');
  const toggle = document.getElementById('sound-toggle');
  const slider = document.getElementById('sound-volume');
  const label = document.getElementById('sound-level');
  const status = document.getElementById('sound-status');
  const storageKey = 'moonlit-courtyard-volume-v1';
  let waiting = false;
  let value = 35;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null && Number.isFinite(Number(saved))) value = Math.max(0, Math.min(100, Number(saved)));
  } catch {}
  function volume(v) {
    track.volume = v / 100;
    slider.value = String(v);
    slider.setAttribute('aria-valuetext', v + '%');
    label.textContent = v + '%';
  }
  function sync() {
    const active = !track.paused;
    toggle.setAttribute('aria-pressed', String(active));
    toggle.textContent = active ? '暂停庭院声' : '开启庭院声';
    toggle.classList.toggle('sound-active', active);
    status.textContent = active ? (track.volume === 0 ? '已静音' : '循环播放中') : '点击开启';
  }
  volume(value);
  slider.addEventListener('input', () => {
    volume(Number(slider.value));
    try { localStorage.setItem(storageKey, slider.value); } catch {}
    sync();
  });
  toggle.addEventListener('click', async () => {
    if (waiting) return;
    if (!track.paused) { track.pause(); sync(); return; }
    waiting = true;
    toggle.disabled = true;
    status.textContent = '正在载入声景…';
    try { await track.play(); sync(); }
    catch {
      track.pause(); sync();
      status.textContent = '声音未能播放，请点击重试';
    } finally { waiting = false; toggle.disabled = false; }
  });
  track.addEventListener('play', sync);
  track.addEventListener('pause', sync);
  track.addEventListener('error', () => {
    track.pause(); sync();
    status.textContent = '声音载入失败，请检查网络后重试';
  });
  window.addEventListener('pagehide', () => track.pause());
  sync();
})();
