/*
 * P3 옷장 (첫 실행, 배경 선택 다음)
 *   1. 배경 선택과 같은 어두운 화면. 왼쪽에 닫힌 옷장, 오른쪽에 내 캐릭터
 *   2. 옷장을 누르면 문이 양쪽으로 열리고, 옷 8벌이 2칸 × 4줄로 하나씩 채워짐 (2줄만 보이고 스크롤)
 *   3. 옷 칸을 누를 때마다 캐릭터 옷이 바뀌고, 웃는 표정 + 캐릭터 아래에 상품명 (밝아지는 효과 없음)
 *   4. '이 옷으로 할게요' → 고른 창밖 풍경이 화면 가득 커지며 카페 창가(S0)로
 *   캐릭터는 늘 숨 쉬듯 움직이고 3~6초마다 눈을 깜빡임
 */
window.Scenes = window.Scenes || {};

window.Scenes.wardrobe = function () {
  const G = window.GAME;
  const W = G.wardrobe;
  const T = G.timing;
  const { el, wait, paintBackground } = window.Stage;

  const gender = window.Save.get('character') || W.defaultCharacter;
  const C = G.assets.characters[gender];
  const num = (n) => String(n).padStart(2, '0');
  const outfitSrc = (n) => (n ? C.outfit.replace('{n}', num(n)) : C.base);

  const root = el('div', 'wardrobe-scene');
  // 배경: 한옥 방 (옷장 열기 전·후 모두)
  root.style.backgroundImage = `url("${G.assets.wardrobeRoom}")`;
  const title = el('h1', 'wardrobe-title', G.text.wardrobeTitle);

  // ----- 옷장 -----
  const s = W.box.h / W.image.height;               // 원본 → 화면 배율
  const boxW = W.image.width * s;
  // 안에 옷 칸 버튼이 들어가므로 옷장 자체는 button 대신 div
  const box = el('div', 'wardrobe-box');
  box.setAttribute('role', 'button');
  box.setAttribute('aria-label', G.text.wardrobeTitle);
  Object.assign(box.style, { left: `${W.box.x}px`, top: `${W.box.y}px`, width: `${boxW}px`, height: `${W.box.h}px` });

  const body = el('div', 'wardrobe-body');
  body.style.backgroundImage = `url("${G.assets.wardrobe}")`;

  // 문 안쪽 공간 (옷 칸이 채워지는 곳)
  const d = W.doors;
  const doorRect = { left: d.x * s, top: d.y * s, width: d.w * s, height: d.h * s };
  const inner = el('div', 'wardrobe-inner');
  Object.assign(inner.style, px(doorRect));
  const grid = el('div', 'wardrobe-grid');
  inner.appendChild(grid);

  // 문 두 짝: 옷장 그림의 문 부분을 반씩 잘라 덮음 → 열릴 때 양쪽으로 돌아감
  const half = doorRect.width / 2;
  const doors = ['left', 'right'].map((side, i) => {
    const door = el('div', `wardrobe-door ${side}`);
    Object.assign(door.style, px({ left: doorRect.left + half * i, top: doorRect.top, width: half, height: doorRect.height }));
    door.style.backgroundImage = `url("${G.assets.wardrobe}")`;
    door.style.backgroundSize = `${boxW}px ${W.box.h}px`;
    door.style.backgroundPosition = `${-(doorRect.left + half * i)}px ${-doorRect.top}px`;
    return door;
  });

  box.append(body, inner, ...doors);

  const confirm = el('button', 'paper-button wardrobe-confirm', G.text.wardrobeConfirm);
  confirm.type = 'button';
  confirm.style.left = `${W.box.x + boxW / 2}px`;
  confirm.style.top = `${W.box.y + W.confirm.y}px`;

  // ----- 내 캐릭터 -----
  const ch = W.character;
  const charW = 765 * (ch.h / 1461);
  const charBox = el('div', 'wardrobe-char');
  Object.assign(charBox.style, { left: `${ch.x}px`, top: `${ch.y}px`, width: `${charW}px`, height: `${ch.h}px` });
  const breathe = el('div', 'char-breathe');
  const bodyImg = el('img', 'char-layer');
  const faceImg = el('img', 'char-layer char-face');
  bodyImg.alt = '';
  faceImg.alt = '';
  bodyImg.src = outfitSrc(0);
  breathe.append(bodyImg, faceImg);
  charBox.appendChild(breathe);

  // 상품명: 고른 옷 칸 안 아래쪽에 뜨는 작은 나무 팻말
  const nameTag = el('div', 'outfit-name', '');

  root.append(title, box, confirm, charBox);

  // 그림 미리 불러오기 (옷을 바꿀 때 깜빡이지 않게)
  [C.base, ...G.outfits.map((o) => outfitSrc(o.n)), ...Object.values(C.face)].forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  // ----- 표정 -----
  let expression = null;      // 'smile' | 'surprised' | null
  let expressionTimer = null;
  let blinkTimer = null;
  let alive = true;

  function showFace(name) {
    if (name) {
      faceImg.src = C.face[name];
      faceImg.style.visibility = 'visible';
    } else {
      faceImg.style.visibility = 'hidden';
    }
  }
  showFace(null);

  function setExpression(name) {
    expression = name;
    showFace(name);
    clearTimeout(expressionTimer);
    expressionTimer = setTimeout(() => {
      expression = null;
      showFace(null);
    }, T.expressionHold);
  }

  function scheduleBlink() {
    const gap = T.blinkMin + Math.random() * (T.blinkMax - T.blinkMin);
    blinkTimer = setTimeout(async () => {
      if (!alive) return;
      const times = Math.random() < 0.2 ? 2 : 1;  // 다섯 번에 한 번은 두 번 연달아
      for (let i = 0; i < times; i++) {
        if (expression || !alive) break;
        showFace('blink');
        await wait(T.blinkMs);
        if (!expression) showFace(null);
        if (i < times - 1) await wait(T.blinkMs);
      }
      if (alive) scheduleBlink();
    }, gap);
  }

  // ----- 옷 바꾸기 -----
  let chosen = 0;
  const cells = [];

  function wear(n) {
    chosen = n;
    bodyImg.src = outfitSrc(n);
    // 옷을 고를 때마다 웃던 표정은 뺐음 (정신없어서). 깜빡임은 그대로
    cells.forEach((c) => c.classList.toggle('selected', Number(c.dataset.n) === n));

    const outfit = G.outfits.find((o) => o.n === n);
    // 누르는 순간 그 칸 안 아래쪽에 상품명 팻말이 톡 튀어나옴
    nameTag.textContent = outfit ? outfit.name : '';
    nameTag.classList.remove('visible');
    const cell = cells.find((c) => Number(c.dataset.n) === n);
    if (cell) cell.appendChild(nameTag);
    void nameTag.offsetWidth; // 다시 튀어나오는 애니메이션
    if (outfit) nameTag.classList.add('visible');
  }

  G.outfits.forEach((o) => {
    const cell = el('button', 'wardrobe-cell');
    cell.type = 'button';
    cell.dataset.n = o.n;
    cell.setAttribute('aria-label', o.name);
    const icon = el('img', 'wardrobe-icon');
    icon.alt = '';
    icon.src = G.assets.outfitIcon.replace('{n}', num(o.n));
    cell.appendChild(icon);
    cell.addEventListener('click', () => {
      if (dragged) return;
      wear(o.n);
    });
    grid.appendChild(cell);
    cells.push(cell);
  });

  // 마우스로 끌어서도 위아래로 넘길 수 있게 (휠, 손가락 끌기는 기본으로 됨)
  let dragStart = null;
  let dragged = false;
  grid.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    dragStart = { y: e.clientY, top: grid.scrollTop };
    dragged = false;
  });
  window.addEventListener('pointermove', onDrag);
  window.addEventListener('pointerup', onDragEnd);
  function onDrag(e) {
    if (!dragStart) return;
    const scale = window.Stage.stage.getBoundingClientRect().width / G.width;
    const dy = (e.clientY - dragStart.y) / scale;
    if (Math.abs(dy) > 6) dragged = true;
    if (dragged) grid.scrollTop = dragStart.top - dy;
  }
  function onDragEnd() {
    dragStart = null;
    setTimeout(() => { dragged = false; }, 0);  // 끌고 난 직후의 click 은 무시
  }

  // ----- 옷장 열기 -----
  let opened = false;
  box.addEventListener('click', async () => {
    if (opened) return;
    opened = true;
    window.Sfx.play('wardrobe');
    box.classList.add('open');
    title.classList.add('fade');
    setTimeout(() => {
      title.textContent = G.text.wardrobeTitleOpen;
      title.classList.remove('fade');
    }, 400);
    setExpression('surprised');

    await wait(T.doorOpen * 0.55);
    cells.forEach((cell, i) => {
      setTimeout(() => cell.classList.add('in'), i * T.itemStagger);
    });
    await wait(cells.length * T.itemStagger + T.itemPop);
    confirm.classList.add('visible');
  });

  // ----- 확정 → 창밖 풍경으로 -----
  let leaving = false;
  confirm.addEventListener('click', async () => {
    if (leaving || !opened) return;
    leaving = true;
    window.Save.set('character', gender);
    window.Save.set('outfit', chosen);

    // 옷장 문 닫기
    box.classList.remove('open');
    await wait(T.doorOpen * 0.6);

    // 옷을 다 골랐으면 배경 고르기(P1)로 (어두운 화면). 다탁으로는 배경을 고른 뒤 넘어감
    window.Stage.go(() => window.Scenes.prologue({ chooseOnly: true }), { fade: T.wardrobeToChoose });
  });

  function start() {
    root.classList.add('visible');
    scheduleBlink();
  }

  function destroy() {
    alive = false;
    clearTimeout(blinkTimer);
    clearTimeout(expressionTimer);
    window.removeEventListener('pointermove', onDrag);
    window.removeEventListener('pointerup', onDragEnd);
  }

  function px(r) {
    return { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` };
  }

  return { el: root, start, destroy, profile: false, bgm: false }; // 배경음악은 배경 고르기부터
};
