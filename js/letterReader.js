/*
 * 편지 읽기 (공용 부품) — S7 편지, D 도장판에서 다시 읽기, E 마지막 쪽지
 *   await LetterReader.read(host, { lines, label, envelope, caption })
 *     host     : 탭을 받을 장면 요소 (보통 장면 root)
 *     lines    : 편지 줄 목록 (세로 한 칸 = 한 줄, 7칸이 차면 '다음 장')
 *     label    : 봉투 이름표에 쓸 글 (envelope: true 일 때)
 *     envelope : true 면 봉투 → 열기 → 편지지, false 면 편지지만 바로
 *     caption  : 봉투 위 문구
 */
window.LetterReader = (function () {
  // 편지를 읽는 동안에는 왼쪽 위 프로필을 숨김
  async function read(host, opts) {
    if (window.Profile) window.Profile.hold('letter');
    try {
      return await readLetter(host, opts);
    } finally {
      if (window.Profile) window.Profile.release('letter');
    }
  }

  async function readLetter(host, opts) {
    const G = window.GAME;
    const { el, wait, hasImage, showLines, waitForTap } = window.Stage;
    const T = G.timing;
    const LP = G.letterPaper;

    const panel = el('div', 'panel letter-panel');
    host.appendChild(panel);

    let hint;
    let envelope = null;
    if (opts.envelope) {
      envelope = el('div', 'envelope');
      setSprite(envelope, G.assets.envelopeClosed);
      const label = el('div', 'envelope-name', opts.label || '');
      envelope.appendChild(label);
      const lines = el('div', 'caption-lines');
      panel.append(envelope, lines);

      await wait(300);
      envelope.classList.add('visible');
      await wait(900);
      await showLines(lines, [opts.caption || G.text.letterArrived], 'caption');
      hint = addHint(panel, G.text.tapToOpen, G.timing.hintDelay);
      await window.Sfx.tap(host, 'tear'); // 봉투 뜯는 소리 (딸깍 대신)
      hint.remove();
      lines.style.transition = 'opacity 500ms ease';
      lines.style.opacity = '0';

      label.style.transition = 'opacity 300ms ease';
      label.style.opacity = '0';
      envelope.classList.add('bounce');
      await wait(T.envelopeOpen / 2);
      setSprite(envelope, G.assets.envelopeOpen);
      await wait(T.envelopeOpen / 2);
    }

    const s = LP.displayHeight / LP.height;
    const paper = el('div', 'letter-paper');
    setSprite(paper, G.assets.letterPaper);
    Object.assign(paper.style, { width: `${LP.width * s}px`, height: `${LP.height * s}px` });
    const colW = (LP.guideRight - LP.guideLeft) / LP.columns;
    const text = el('div', 'letter-text');
    Object.assign(text.style, {
      top: `${LP.guideTop * s}px`,
      height: `${(LP.guideBottom - LP.guideTop) * s}px`,
      right: `${(LP.width - LP.guideRight) * s}px`,
      width: `${(LP.guideRight - LP.guideLeft) * s}px`,
      lineHeight: `${colW * s}px`,
    });
    paper.appendChild(text);
    panel.appendChild(paper);

    await wait(30);
    if (envelope) envelope.classList.add('away');
    paper.classList.add('visible');
    await wait(T.paperRise + 200);

    const pace = { fade: T.letterLineFade, perChar: T.letterCharMs, minGap: T.letterLineMin, cut: T.letterGapCut };
    // 한 문장이 두 칸에 걸치면 함께 나타나도록 묶음 단위로 보여 줌
    const groups = window.Stage.groupLines(opts.lines).map((g) => ({ lines: g, cls: 'letter-line' }));
    groups.push({ lines: [G.text.firstNoteSign], cls: 'letter-line letter-sign' });
    const pages = paginate(groups, LP.columns);
    for (let pi = 0; pi < pages.length; pi++) {
      if (!host.isConnected) return;
      if (pi > 0) {
        hint = addHint(panel, G.text.tapNextPage, T.letterHintDelay);
        await window.Sfx.tap(host, 'page'); // 다음 장 넘기는 소리 (딸깍 대신)
        hint.remove();
        text.style.transition = 'opacity 500ms ease';
        text.style.opacity = '0';
        await wait(500);
        text.innerHTML = '';
        text.style.opacity = '1';
      }
      for (const item of pages[pi]) {
        if (!host.isConnected) return;
        await showLines(text, [item.lines], item.cls, pace);
      }
    }

    hint = addHint(panel, G.text.tapToClose, T.letterHintDelay);
    await window.Sfx.tap(host, 'page'); // 다 읽고 넘길 때도 종이 소리
    hint.remove();

    paper.style.transition = 'opacity 700ms ease, transform 900ms ease';
    paper.classList.remove('visible');
    await wait(900);
    panel.remove();

    // 묶음을 편지지 장(7칸)으로 나누기. 마지막 장이 너무 비면(서명만 남는 등) 앞 장의 묶음을 넘겨 옴
    function paginate(items, cols) {
      const out = [[]];
      let used = 0;
      items.forEach((it) => {
        const n = it.lines.length;
        if (used + n > cols && out[out.length - 1].length) {
          out.push([]);
          used = 0;
        }
        out[out.length - 1].push(it);
        used += n;
      });
      const size = (pg) => pg.reduce((a, it) => a + it.lines.length, 0);
      while (out.length > 1) {
        const last = out[out.length - 1];
        const prev = out[out.length - 2];
        if (size(last) >= 3 || prev.length < 2) break;
        const moved = prev[prev.length - 1];
        if (size(last) + moved.lines.length > cols) break;
        last.unshift(prev.pop());
      }
      return out;
    }

    function addHint(parent, textValue, delay) {
      const h = el('div', 'tap-hint', textValue);
      parent.appendChild(h);
      setTimeout(() => h.classList.add('visible'), delay);
      return h;
    }

    function setSprite(node, src) {
      hasImage(src).then((ok) => {
        if (ok) {
          node.style.backgroundImage = `url("${src}")`;
          node.classList.remove('placeholder-sprite');
        } else {
          node.classList.add('placeholder-sprite');
        }
      });
    }
  }

  return { read };
})();
