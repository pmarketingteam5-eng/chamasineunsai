/*
 * P2 캐릭터 고르기 (첫 실행, 배경 선택 다음 · 옷장 전)
 *   - 배경 선택과 같은 어두운 화면에 "캐릭터의 성별을 골라 주세요"
 *   - 나무 버튼 2개: ♂ 남자 / ♀ 여자 (캐릭터 그림 없이 버튼만)
 *   - 버튼을 누르면 바로 결정 (확인 버튼 없음) → 옷장(P3)으로
 */
window.Scenes = window.Scenes || {};

window.Scenes.characterSelect = function () {
  const G = window.GAME;
  const L = G.characterSelect;
  const { el, wait } = window.Stage;

  const root = el('div', 'character-scene');
  const title = el('h1', 'character-title', G.text.characterTitle);
  // 제목 아래 장식선 ─◇─
  const rule = el('div', 'character-rule');
  rule.append(el('span', 'character-rule-line'), el('span', 'character-rule-gem'), el('span', 'character-rule-line'));
  const row = el('div', 'character-row');
  row.style.gap = `${L.gap}px`;
  root.append(title, rule, row);

  const symbols = { male: '♂', female: '♀' };
  let chosen = false;

  L.order.forEach((gender) => {
    const btn = el('button', 'gender-btn');
    btn.type = 'button';
    btn.style.width = `${L.button.w}px`;
    btn.style.height = `${L.button.h}px`;
    btn.setAttribute('aria-label', G.text.characterNames[gender]);
    btn.append(
      el('span', 'gender-symbol', symbols[gender]),
      el('span', 'gender-bar'),
      el('span', 'gender-label', G.text.characterNames[gender])
    );
    row.appendChild(btn);

    // 그 캐릭터의 그림을 미리 불러 둠 (옷장에서 바로 보이도록)
    const C = G.assets.characters[gender];
    [C.base, ...Object.values(C.face)].forEach((src) => { const i = new Image(); i.src = src; });

    btn.addEventListener('click', async () => {
      if (chosen) return;
      chosen = true;
      window.Save.set('character', gender);
      btn.classList.add('chosen');
      row.classList.add('decided');
      await wait(L.chooseDelay);
      window.Stage.go(() => window.Scenes.wardrobe());
    });
  });

  function start() {
    root.classList.add('visible');
  }

  return { el: root, start, destroy() {}, profile: false, bgm: false }; // 배경음악은 배경 고르기부터
};
