/*
 * 다섯 잔 도장판 (공용 부품) — S7 도장 찍기, D 도장판, E 엔딩에서 함께 씀
 *   const board = StampBoard.create({ scale, onTap });
 *   board.el                     → 화면에 붙일 요소 (stamp_board.png 를 scale 배로)
 *   board.set(teaId, date)       → 도장을 바로 찍힌 상태로
 *   await board.stampIn(teaId, date) → '쿵' 찍히는 연출
 */
window.StampBoard = (function () {
  function create(opts = {}) {
    const G = window.GAME;
    const { el, hasImage } = window.Stage;
    const SB = G.stampBoard;
    const s = opts.scale || 1.3;

    const root = el('div', 'stamp-board');
    Object.assign(root.style, { width: `${960 * s}px`, height: `${540 * s}px` });
    hasImage(G.assets.stampBoard).then((ok) => {
      if (ok) root.style.backgroundImage = `url("${G.assets.stampBoard}")`;
      else root.classList.add('placeholder-sprite');
    });

    const title = el('div', 'stamp-board-title', G.text.stampBoardTitle);
    Object.assign(title.style, { left: `${SB.title.x * s}px`, top: `${SB.title.y * s}px` });
    root.appendChild(title);

    const slots = {};
    SB.slots.forEach((slot) => {
      const tea = G.teas.find((t) => t.id === slot.teaId);
      const idx = G.teas.indexOf(tea);
      const size = slot.d * SB.stampFit * s;

      const btn = el('button', 'stamp-slot');
      btn.type = 'button';
      btn.disabled = true;
      Object.assign(btn.style, {
        left: `${slot.cx * s - size / 2}px`,
        top: `${slot.cy * s - size / 2}px`,
        width: `${size}px`,
        height: `${size}px`,
      });
      const stamp = el('div', 'stamp-mark');
      stamp.style.backgroundImage = `url("${G.assets.stamps[idx]}")`;
      btn.appendChild(stamp);
      root.appendChild(btn);

      const name = el('div', 'stamp-name', tea.name);
      Object.assign(name.style, { left: `${slot.tx * s}px`, top: `${(slot.ty - SB.nameAbove) * s}px` });
      root.appendChild(name);

      const date = el('div', 'stamp-date', '');
      Object.assign(date.style, { left: `${slot.tx * s}px`, top: `${(slot.ty + SB.dateBelow) * s}px` });
      root.appendChild(date);

      btn.addEventListener('pointerup', () => {
        if (!btn.disabled && opts.onTap) opts.onTap(tea.id);
      });
      slots[tea.id] = { btn, stamp, name, date };
    });

    function set(teaId, dateText) {
      const sl = slots[teaId];
      if (!sl) return;
      sl.stamp.classList.add('on');
      sl.name.classList.add('on');
      sl.date.textContent = dateText || '';
      sl.date.classList.add('on');
      sl.btn.disabled = !opts.onTap;
    }

    async function stampIn(teaId, dateText) {
      const sl = slots[teaId];
      if (!sl) return;
      const T = G.timing;
      sl.stamp.animate(
        [
          { opacity: 0, transform: 'scale(2.2) rotate(-14deg)' },
          { opacity: 1, transform: 'scale(0.9) rotate(2deg)', offset: 0.75 },
          { opacity: 1, transform: 'scale(1) rotate(0deg)' },
        ],
        { duration: T.stampDrop, easing: 'cubic-bezier(0.5, 0, 0.75, 0.4)', fill: 'forwards' }
      );
      await window.Stage.wait(T.stampDrop * 0.75);
      if (window.Sfx) window.Sfx.play('stamp');
      // 찍히는 순간: 도장판이 살짝 눌리고 붉은 잉크 고리가 퍼짐
      root.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(4px)' }, { transform: 'translateY(0)' }],
        { duration: 160, easing: 'ease-out' }
      );
      const ring = el('div', 'stamp-ring');
      sl.btn.appendChild(ring);
      setTimeout(() => ring.remove(), 700);
      await window.Stage.wait(T.stampDrop * 0.25);
      set(teaId, dateText);
      sl.date.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'forwards' });
    }

    return { el: root, set, stampIn };
  }

  // 저장된 날짜 (처음 마신 날)
  function dates() {
    const d = window.Save.get('stampDates');
    return d && typeof d === 'object' ? d : {};
  }

  function today() {
    const n = new Date();
    const p = (v) => String(v).padStart(2, '0');
    return `${n.getFullYear()}.${p(n.getMonth() + 1)}.${p(n.getDate())}`;
  }

  return { create, dates, today };
})();
