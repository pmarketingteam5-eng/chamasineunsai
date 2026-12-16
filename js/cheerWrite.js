/*
 * 응원의 한마디 쓰기 창 (공용 부품) — S7 과 B 응원 보드 '쪽지 남기기'에서 함께 씀
 *   const posted = await CheerWrite.open(host, { teaId, prompt, skipLabel });
 *     → 남겼으면 true, '다음에'/'닫기'면 false
 *   - 입력(최대 40자) + 남기기 / 다음에
 *   - CheerFilter 자동 검사 (금칙어, 연락처, 링크, 도배, 위기 표현)
 *   - 너무 빨리 연달아 남기지 않도록 짧은 쉬는 시간(cheer.cooldownSec)
 *   - 이 브라우저(myCheers) + 서버(켜져 있으면)에 저장
 */
window.CheerWrite = (function () {
  function open(host, opts = {}) {
    const G = window.GAME;
    const { el, wait } = window.Stage;
    const T = G.timing;
    const C = G.cheer;
    const teaId = opts.teaId || 'green';

    return new Promise((resolve) => {
      const shade = el('div', 'cheer-shade');
      const card = el('div', 'frame cheer-card');
      const prompt = el('p', 'cheer-prompt', opts.prompt || G.text.cheerPrompt);
      const note = el('p', 'cheer-sub', G.text.cheerNote);
      const box = el('div', 'cheer-box');
      const input = document.createElement('textarea');
      input.className = 'cheer-input';
      input.maxLength = C.maxLength;
      input.rows = 2;
      input.placeholder = G.text.cheerPlaceholder;
      const count = el('span', 'cheer-count', `0/${C.maxLength}`);
      box.append(input, count);
      const msg = el('p', 'cheer-msg', '');
      const row = el('div', 'letter-end-row');
      const submit = el('button', 'paper-button', G.text.cheerSubmit);
      const skip = el('button', 'paper-button', opts.skipLabel || G.text.cheerSkip);
      submit.type = skip.type = 'button';
      submit.disabled = true;
      row.append(submit, skip);
      card.append(prompt, note, box, msg, row);
      host.append(shade, card);
      requestAnimationFrame(() => {
        shade.classList.add('visible');
        card.classList.add('visible');
      });
      setTimeout(() => input.focus(), 600);

      input.addEventListener('input', () => {
        // 줄바꿈 없이 한 줄 글로
        if (input.value.includes('\n')) input.value = input.value.replace(/\n/g, ' ');
        count.textContent = `${input.value.length}/${C.maxLength}`;
        submit.disabled = !input.value.trim();
        msg.textContent = '';
        msg.classList.remove('crisis');
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          if (!submit.disabled) post();
        }
      });

      let done = false;
      async function finish(posted, sending) {
        if (done) return;
        done = true;
        input.blur();
        if (posted) {
          card.classList.add('posted');
          msg.classList.remove('crisis');
          msg.textContent = G.text.cheerPosted;
          await Promise.all([wait(T.cheerPostedHold), sending]);
        }
        card.classList.remove('visible');
        shade.classList.remove('visible');
        await wait(600);
        card.remove();
        shade.remove();
        resolve(posted);
      }

      function post() {
        const mine = window.Save.get('myCheers');
        const list = Array.isArray(mine) ? mine : [];
        const lastEntry = list.length ? list[list.length - 1] : null;
        // 연달아 도배하지 않도록 쉬는 시간
        const lastAt = window.Save.get('lastCheerAt') || 0;
        const waitSec = Math.ceil((lastAt + C.cooldownSec * 1000 - Date.now()) / 1000);
        if (waitSec > 0) {
          msg.textContent = G.text.cheerCooldown.replace('{s}', String(waitSec));
          return;
        }
        const result = window.CheerFilter.check(input.value, lastEntry ? lastEntry.text : '');
        if (!result.ok) {
          if (result.reason === 'crisis') {
            msg.textContent = G.text.cheerCrisis;
            msg.classList.add('crisis');
          } else if (result.reason === 'rejected') {
            msg.textContent = G.text.cheerRejected;
          }
          return;
        }
        const entry = { text: input.value.trim(), teaId, date: window.StampBoard.today() };
        list.push(entry);
        window.Save.set('myCheers', list);
        window.Save.set('lastCheerAt', Date.now());
        submit.disabled = true;
        skip.disabled = true;
        // 서버가 켜져 있으면 모두의 응원 보드에도 올림 (안 되면 이 브라우저에만 남음)
        const sending = window.CheerServer ? window.CheerServer.post(entry.text, entry.teaId) : Promise.resolve(null);
        sending.then((id) => {
          if (id) {
            entry.serverId = id;
            window.Save.set('myCheers', list);
          }
        });
        finish(true, sending);
      }

      submit.addEventListener('pointerup', () => { if (!submit.disabled) post(); });
      skip.addEventListener('pointerup', () => finish(false));
    });
  }

  return { open };
})();
