/*
 * 처음 한 번 불러오기 (로딩 화면)
 *   게임 시작 전에 config.js 에 적힌 그림을 모두 받아 두고(진행 바), 다 받으면 게임을 시작합니다.
 *   그래서 장면이 바뀔 때 그림이 하나씩 늦게 뜨지 않습니다.
 *   소리는 뒤에서 함께 받습니다 (폰은 화면을 누르기 전엔 소리를 미리 안 받는 경우가 있어 기다리지 않음).
 *   await Preload.run()
 */
window.Preload = (function () {
  const kept = []; // 받은 그림을 붙잡아 둬서 브라우저가 버리지 않게

  // config 안의 그림 주소를 모두 모음 ({n} 은 옷 번호 01~08 로 펼침)
  function imageList() {
    const G = window.GAME;
    const out = new Set();
    const nums = (G.outfits || []).map((o) => String(o.n).padStart(2, '0'));
    (function walk(v) {
      if (typeof v === 'string') {
        if (!/\.(webp|png|jpe?g|gif)$/i.test(v)) return;
        if (v.includes('{n}')) nums.forEach((n) => out.add(v.replace('{n}', n)));
        else out.add(v);
      } else if (v && typeof v === 'object') {
        Object.values(v).forEach(walk);
      }
    })(G.assets);
    return [...out];
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      img.onload = () => {
        kept.push(img);
        // 미리 풀어 두면 처음 그릴 때 덜 버벅임
        if (img.decode) img.decode().then(finish, finish);
        else finish();
      };
      img.onerror = finish; // 없는 그림(선택 사항)은 건너뜀
      img.src = src;
    });
  }

  function makeScreen() {
    const wrap = document.createElement('div');
    wrap.id = 'preload';
    wrap.innerHTML =
      '<div class="pl-box">' +
      '<div class="pl-title">차 마시는 사이</div>' +
      '<div class="pl-bar"><div class="pl-fill"></div></div>' +
      '<div class="pl-text">찻자리를 준비하고 있어요… 0%</div>' +
      '</div>';
    document.body.appendChild(wrap);
    return {
      set(k) {
        const pct = Math.round(k * 100);
        wrap.querySelector('.pl-fill').style.width = `${pct}%`;
        wrap.querySelector('.pl-text').textContent = `찻자리를 준비하고 있어요… ${pct}%`;
      },
      async close() {
        wrap.classList.add('done');
        await new Promise((r) => setTimeout(r, 500));
        wrap.remove();
      },
    };
  }

  async function run() {
    const list = imageList();
    const screen = makeScreen();
    let n = 0;
    screen.set(0);
    // 소리는 기다리지 않고 함께 받기 시작 (Sfx 가 이미 preload 중)
    const all = Promise.all(
      list.map((src) => loadImage(src).then(() => { n += 1; screen.set(n / list.length); }))
    );
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve();
    // 너무 오래 걸리면(아주 느린 인터넷) 40초 뒤엔 그냥 시작
    const limit = new Promise((r) => setTimeout(r, 40000));
    await Promise.race([Promise.all([all, fonts]), limit]);
    screen.set(1);
    await screen.close();
  }

  // 로딩 화면 없이 뒤에서 조용히 미리 받기
  function warm() {
    imageList().forEach((src) => { loadImage(src); });
  }

  return { run, warm, imageList };
})();
