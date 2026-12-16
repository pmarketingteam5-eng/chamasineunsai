/*
 * 화면(stage) 크기 맞추기, 장면 전환, 공용 도우미 함수.
 */
window.Stage = (function () {
  const stage = document.getElementById('stage');
  let current = null; // 지금 보이는 장면 { el, destroy }

  // 1920×1008 화면을 창 크기에 맞게 통째로 확대·축소하고 가운데 정렬
  function fit() {
    const { width, height } = window.GAME;
    // 폰에서도 실제로 보이는 화면 크기 기준으로 맞춤
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const scale = Math.min(vw / width, vh / height);
    stage.style.transform = `scale(${scale})`;
    stage.style.left = `${(vw - width * scale) / 2}px`;
    stage.style.top = `${(vh - height * scale) / 2}px`;
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 300)); // 폰을 돌렸을 때
  fit();

  // 요소 만들기: el('div', 'class-name', '텍스트')
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // 이미지가 있으면 true, 없으면 false (없을 때 임시 그림을 쓰기 위해)
  const imageCache = {};
  function hasImage(src) {
    if (src in imageCache) return imageCache[src];
    imageCache[src] = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
    return imageCache[src];
  }

  // 배경 그림 칠하기. 파일이 없으면 이름표가 붙은 임시 색 배경.
  async function paintBackground(node, bgId) {
    const src = window.GAME.assets.bg[bgId];
    const ok = await hasImage(src);
    if (ok) {
      node.style.backgroundImage = `url("${src}")`;
      node.classList.remove('placeholder-bg');
      // 창밖 풍경을 살아 움직이게 (js/liveBg.js). 층 그림이 없으면 정지 배경 그대로
      if (window.LiveBg) window.LiveBg.attach(node, bgId);
    } else {
      node.classList.add('placeholder-bg', `placeholder-${bgId}`);
      node.dataset.label = `${src} (없음)`;
    }
  }

  // 화면을 탭하거나 Space/Enter를 누를 때까지 기다리기
  function waitForTap(target) {
    return new Promise((resolve) => {
      const done = (e) => {
        if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return;
        target.removeEventListener('pointerup', done);
        window.removeEventListener('keydown', done);
        resolve();
      };
      target.addEventListener('pointerup', done);
      window.addEventListener('keydown', done);
    });
  }

  // 문장을 한 줄씩 천천히 보여 주기
  //   lines 의 항목이 배열이면 그 줄들을 한꺼번에 보여 줌 (한 문장이 두 칸에 걸칠 때)
  async function showLines(container, lines, className, opts = {}) {
    const lineFade = opts.fade ?? window.GAME.timing.lineFade;
    const lineGap = opts.gap ?? window.GAME.timing.lineGap;
    for (const item of lines) {
      const group = Array.isArray(item) ? item : [item];
      const ps = group.map((line) => {
        const p = el('p', className, line);
        p.style.transition = `opacity ${lineFade}ms ease`;
        container.appendChild(p);
        return p;
      });
      // 다음 프레임에 opacity를 올려야 페이드가 보입니다
      await wait(30);
      ps.forEach((p) => p.classList.add('visible'));
      // perChar 를 주면 글자 수에 맞춰 읽을 시간을 줍니다 (공백·문장부호 제외)
      const chars = group.join('').replace(/[\s.,!?·…'"]/g, '').length;
      const readMs = opts.perChar ? Math.max(opts.minGap ?? 0, chars * opts.perChar - (opts.cut ?? 0)) : lineGap;
      await wait(lineFade + readMs);
    }
  }

  // 편지 줄 묶기: 문장부호(. , ! ?)로 끝나지 않는 줄은 다음 줄과 이어진 한 문장으로 보고 한 묶음으로
  //   ['편지를 한 통씩', '열어 보렴.'] → [['편지를 한 통씩', '열어 보렴.']]
  function groupLines(lines) {
    const groups = [];
    let cur = [];
    lines.forEach((line) => {
      cur.push(line);
      if (/[.,!?…]['"]?$/.test(line.trim())) {
        groups.push(cur);
        cur = [];
      }
    });
    if (cur.length) groups.push(cur);
    return groups;
  }


  // 장면 바꾸기. 새 장면 함수는 { el, destroy? } 를 돌려줍니다.
  async function go(sceneFn, options = {}) {
    const fade = options.fade ?? window.GAME.timing.sceneFade;
    const next = sceneFn();
    next.el.classList.add('scene');
    next.el.style.opacity = '0';
    next.el.style.transition = `opacity ${fade}ms ease`;
    stage.appendChild(next.el);
    // 왼쪽 위 프로필: 장면이 { profile: false } 면 숨김 (js/profile.js)
    if (window.Profile) window.Profile.sceneChanged(next);
    // 배경음악: 장면이 { bgm: false } 가 아니면 흐르기 시작 (프롤로그 편지만 조용히)
    if (window.Sfx && next.bgm !== false) window.Sfx.bgm.start();
    // 딸깍 소리: 찻잎 넣기·따르기·마시기처럼 { click: false } 인 장면에선 끔
    if (window.Sfx) window.Sfx.setSceneClick(next.click !== false);
    await wait(30);
    next.el.style.opacity = '1';

    const prev = current;
    current = next;
    if (prev) {
      prev.el.style.transition = `opacity ${fade}ms ease`;
      prev.el.style.opacity = '0';
      await wait(fade);
      if (prev.destroy) prev.destroy();
      prev.el.remove();
    } else {
      await wait(fade);
    }
    if (next.start) next.start();
  }

  // 화면 아래에 잠깐 뜨는 안내
  function toast(message) {
    const t = el('div', 'toast', message);
    stage.appendChild(t);
    requestAnimationFrame(() => t.classList.add('visible'));
    setTimeout(() => {
      t.classList.remove('visible');
      setTimeout(() => t.remove(), 600);
    }, 2200);
  }

  return { stage, el, wait, hasImage, paintBackground, waitForTap, showLines, groupLines, go, toast };
})();
