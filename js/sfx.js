/*
 * 효과음 (assets/sounds)
 *   Sfx.play('tear')               : 한 번 재생 (겹쳐 울려도 됨)
 *   const h = Sfx.play('water')    : h.stop(페이드ms) 로 도중에 멈춤
 *   Sfx.play('teaPour', { loop: true, focus: true })
 *                                  : focus 면 울리는 동안 다른 소리(새소리·배경음악 등)를 작게 줄임
 *   await Sfx.tap(host, 'tear')    : 화면 누름을 기다렸다가 딸깍 대신 그 소리를 냄 (편지 뜯기·넘기기)
 *   소리 목록·크기는 config.js 의 GAME.sounds
 *   화면 어디든 누르면 'click' 이 납니다 (GAME.sounds.clickEverywhere)
 */
window.Sfx = (function () {
  const G = window.GAME;
  const S = G.sounds || {};
  const files = S.files || {};
  const vols = S.volume || {};
  const cache = {};
  const master = () => (S.master == null ? 1 : S.master);
  const clamp = (v) => Math.max(0, Math.min(1, v));

  // 미리 불러 두기 (처음 누를 때 늦게 나지 않도록)
  Object.keys(files).forEach((k) => {
    const a = new Audio(files[k]);
    a.preload = 'auto';
    cache[k] = a;
  });

  // ----- 다른 소리 줄이기 (focus 소리가 울리는 동안) -----
  const playing = new Set();   // 지금 울리는 소리들
  let focusCount = 0;
  const duck = () => (focusCount > 0 ? (S.duckTo == null ? 0.25 : S.duckTo) : 1);
  function applyDuck() {
    playing.forEach((h) => h.refresh());
    if (bgmEl) bgmEl.volume = clamp(bgmBase() * duck());
  }

  function play(name, opts = {}) {
    const src = cache[name];
    const none = { stop() {} };
    if (!src || S.muted) return none;
    const a = src.cloneNode(true);
    if (opts.loop) a.loop = true;
    const base = (vols[name] == null ? 1 : vols[name]) * master();
    let fade = 1;          // 멈출 때 서서히 0 으로
    let fadeTimer = null;
    let ended = false;
    const h = {
      el: a,
      refresh() { a.volume = clamp(base * fade * (opts.focus ? 1 : duck())); },
      stop(ms = 300) {
        if (fadeTimer || ended) return;
        const t0 = performance.now();
        fadeTimer = setInterval(() => {
          const k = Math.min(1, (performance.now() - t0) / Math.max(1, ms));
          fade = 1 - k;
          h.refresh();
          if (k >= 1) { clearInterval(fadeTimer); a.pause(); finish(); }
        }, 30);
      },
    };
    function finish() {
      if (ended) return;
      ended = true;
      playing.delete(h);
      if (opts.focus) { focusCount = Math.max(0, focusCount - 1); applyDuck(); }
    }
    a.addEventListener('ended', finish);
    playing.add(h);
    if (opts.focus) { focusCount += 1; applyDuck(); }
    h.refresh();
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
    return h;
  }

  // ----- 화면을 누를 때마다 딸깍 (편지 뜯기·넘기기처럼 제 소리가 있을 땐 쉼) -----
  let clickOff = 0;
  let sceneClick = true;   // 장면이 { click: false } 면 그 장면에선 딸깍 없음
  if (S.clickEverywhere !== false) {
    window.addEventListener('pointerdown', (e) => {
      if (e.button != null && e.button !== 0) return;
      if (clickOff > 0 || !sceneClick) return;
      play('click');
    }, true);
  }

  // 화면 누름을 기다렸다가 딸깍 대신 name 소리
  async function tap(host, name) {
    clickOff += 1;
    try {
      await window.Stage.waitForTap(host);
      play(name);
    } finally {
      // 누른 손을 뗀 뒤에 딸깍을 다시 켬 (같은 누름에 딸깍이 섞이지 않도록)
      setTimeout(() => { clickOff = Math.max(0, clickOff - 1); }, 50);
    }
  }

  // ----- 배경음악 (한 곡을 계속 반복) -----
  const B = S.bgm || {};
  const bgmBase = () => (B.volume == null ? 0.3 : B.volume) * master();
  let bgmEl = null;
  let bgmWanted = false;
  function bgmStart() {
    if (!B.src || S.muted) return;
    bgmWanted = true;
    if (!bgmEl) {
      bgmEl = new Audio(B.src);
      bgmEl.loop = true;
      bgmEl.volume = clamp(bgmBase() * duck());
    }
    if (!bgmEl.paused) return;
    const p = bgmEl.play();
    if (p && p.catch) p.catch(() => {}); // 아직 화면을 누르기 전이면 막힘 → 첫 누름 때 다시 시도
  }
  function bgmStop() {
    bgmWanted = false;
    if (bgmEl) bgmEl.pause();
  }
  // 브라우저는 화면을 한 번 누르기 전엔 소리를 막으므로, 누를 때 다시 시도
  window.addEventListener('pointerdown', () => { if (bgmWanted) bgmStart(); }, true);
  window.addEventListener('keydown', () => { if (bgmWanted) bgmStart(); }, true);

  // 장면이 바뀌면: 그 장면의 딸깍 켜기/끄기, 이전 장면에서 기다리던 '편지 소리 누름'은 풀기
  function setSceneClick(on) { sceneClick = !!on; clickOff = 0; }

  return { play, tap, setSceneClick, bgm: { start: bgmStart, stop: bgmStop } };
})();
