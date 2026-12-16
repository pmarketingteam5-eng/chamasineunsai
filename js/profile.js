/*
 * 내 캐릭터 프로필 (왼쪽 위 동그란 나무 액자)
 *   - P3 옷장에서 고른 캐릭터·옷을 가슴까지 잘라 보여 줌
 *   - 장면이 바뀌어도 사라지지 않고 계속 떠 있음 (Stage.go 가 sceneChanged 를 부름)
 *   - 숨쉬기 + 눈 깜빡임 + 가끔 웃음·놀람 표정
 *   - 숨기는 곳: 장면이 { profile: false } 를 돌려줄 때 (프롤로그·P2·P3·S4 우림)
 *               할아버지 편지를 읽는 동안 (LetterReader 가 hold/release)
 *   - 다른 장면에서 Profile.react('smile' | 'surprised') 로 표정을 바꿀 수 있음
 */
window.Profile = (function () {
  const G = window.GAME;
  const P = G.profile;
  const T = G.timing;
  const { el, wait } = window.Stage;

  const root = el('div', 'profile');
  root.style.left = `${P.x}px`;
  root.style.top = `${P.y}px`;
  root.style.width = `${P.size}px`;
  root.style.height = `${P.size}px`;
  const win = el('div', 'profile-window');
  const view = el('div', 'profile-view');
  const breathe = el('div', 'char-breathe');
  const bodyImg = el('img', 'char-layer');
  const faceImg = el('img', 'char-layer char-face');
  bodyImg.alt = '';
  faceImg.alt = '';
  faceImg.style.visibility = 'hidden';
  breathe.append(bodyImg, faceImg);
  view.appendChild(breathe);
  win.appendChild(view);
  root.appendChild(win);
  window.Stage.stage.appendChild(root);

  let sceneAllows = false;   // 지금 장면이 프로필을 보여도 되는지
  const holds = new Set();   // 잠깐 숨기는 이유들 (편지 읽기 등)
  let visible = false;
  let gender = null;
  let faces = {};
  let expression = null;     // 지금 보이는 표정 (null = 기본)
  let expressionTimer = null;
  let blinkTimer = null;
  let idleTimer = null;

  // 창 크기에 맞춰 잘라 보일 부분 배치 (그림 원본 765×1461 기준)
  function layout() {
    const inner = win.clientWidth || (P.size - P.frame * 2);
    const k = inner / P.crop.size;
    Object.assign(view.style, {
      width: `${765 * k}px`,
      height: `${1461 * k}px`,
      left: `${-P.crop.x * k}px`,
      top: `${-P.crop.y * k}px`,
    });
  }

  // 저장된 캐릭터·옷으로 그림 바꾸기. 캐릭터를 아직 안 골랐으면 false
  function refresh() {
    const g = window.Save.get('character');
    if (!g || !G.assets.characters[g]) return false;
    const C = G.assets.characters[g];
    const n = window.Save.get('outfit') || 0;
    const src = n ? C.outfit.replace('{n}', String(n).padStart(2, '0')) : C.base;
    if (bodyImg.getAttribute('src') !== src) bodyImg.src = src;
    if (gender !== g) {
      gender = g;
      faces = C.face;
      Object.values(faces).forEach((f) => { const i = new Image(); i.src = f; });
    }
    return true;
  }

  function showFace(f) {
    if (f && faces[f]) {
      faceImg.src = faces[f];
      faceImg.style.visibility = 'visible';
    } else {
      faceImg.style.visibility = 'hidden';
    }
  }

  // 표정 바꾸기: 약 1.5초 뒤 기본으로. 여러 개를 주면 차례로 (예: ['surprised', 'smile'])
  function react(f) {
    if (!visible) return;
    const list = Array.isArray(f) ? f.slice() : [f];
    clearTimeout(expressionTimer);
    const next = () => {
      expression = list.shift() || null;
      showFace(expression);
      expressionTimer = setTimeout(list.length ? next : () => { expression = null; showFace(null); }, T.expressionHold);
    };
    next();
    scheduleIdle(); // 방금 표정을 지었으니 혼자 짓는 표정은 다시 기다렸다가
  }

  // 눈 깜빡임: 3~6초마다, 가끔 두 번 연달아
  function scheduleBlink() {
    clearTimeout(blinkTimer);
    const gap = T.blinkMin + Math.random() * (T.blinkMax - T.blinkMin);
    blinkTimer = setTimeout(async () => {
      if (!visible) return;
      const times = Math.random() < 0.2 ? 2 : 1;
      for (let i = 0; i < times; i++) {
        if (expression) break;
        showFace('blink');
        await wait(T.blinkMs);
        if (!expression) showFace(null);
        if (i < times - 1) await wait(T.blinkMs);
      }
      scheduleBlink();
    }, gap);
  }

  // 가끔 혼자 웃거나 놀라기
  function scheduleIdle() {
    clearTimeout(idleTimer);
    const gap = P.idleMin + Math.random() * (P.idleMax - P.idleMin);
    idleTimer = setTimeout(() => {
      if (!visible) return;
      if (!expression) react(Math.random() < P.smileChance ? 'smile' : 'surprised');
      scheduleIdle();
    }, gap);
  }

  function update() {
    const want = sceneAllows && holds.size === 0 && refresh();
    if (want === visible) return;
    visible = want;
    root.classList.toggle('visible', visible);
    if (visible) {
      layout();
      scheduleBlink();
      scheduleIdle();
    } else {
      clearTimeout(blinkTimer);
      clearTimeout(idleTimer);
      clearTimeout(expressionTimer);
      expression = null;
      showFace(null);
    }
  }

  // Stage.go 가 새 장면을 붙일 때 부름
  function sceneChanged(scene) {
    sceneAllows = !(scene && scene.profile === false);
    update();
  }

  function hold(reason) { holds.add(reason); update(); }
  function release(reason) { holds.delete(reason); update(); }

  return { sceneChanged, react, hold, release, refresh: () => { refresh(); update(); } };
})();
