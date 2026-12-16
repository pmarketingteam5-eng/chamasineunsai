/*
 * 잔 속 찻물
 *   pour.js 의 찻물 그리기와 같은 방식이다. S6에서 쓴다.
 *   캔버스는 찻잔 그림과 같게 원본 크기 220×160.
 */
window.CupLiquid = {
  // 고른 차 색으로 진한·기본·밝은·반짝임 4가지
  makePalette(hex) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    const mix = (t, k) => `rgb(${c.map((v) => Math.round(v * (1 - k) + t * k)).join(', ')})`;
    return { dark: mix(40, 0.35), base: mix(0, 0), light: mix(255, 0.4), shine: mix(255, 0.8) };
  },

  // fill: 0~maxFill. ripple 가 false 면 떨어지는 물결은 그리지 않는다.
  draw(ctx, fill, now, pal, inner, maxFill, ripple) {
    ctx.clearRect(0, 0, 220, 160);
    if (fill <= 0.01) return;
    const f = fill / maxFill;
    const cy = inner.cy + (1 - f) * inner.depth;
    const rx = inner.rx * (0.62 + 0.33 * f);
    const ry = inner.ry * (0.55 + 0.35 * f);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(inner.cx, inner.cy, inner.rx, inner.ry, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = pal.dark;
    ctx.beginPath();
    ctx.ellipse(inner.cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.base;
    ctx.beginPath();
    ctx.ellipse(inner.cx, cy + 1, rx - 2, ry - 2, 0, 0, Math.PI * 2);
    ctx.fill();
    const sway = Math.round(Math.sin(now / 600) * 2);
    ctx.fillStyle = pal.light;
    ctx.fillRect(Math.round(inner.cx - rx * 0.45) + sway, Math.round(cy - ry * 0.35), Math.round(rx * 0.35), 2);
    ctx.fillStyle = pal.shine;
    ctx.fillRect(Math.round(inner.cx - rx * 0.4) + sway, Math.round(cy - ry * 0.35), Math.round(rx * 0.12), 2);
    if (ripple) {
      const wave = (now % 400) / 400;
      ctx.strokeStyle = pal.light;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(inner.cx + window.GAME.pour.landOffset, cy, 4 + wave * 14, 1 + wave * 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    crisp(ctx);
  },
};

// 반투명 가장자리를 없애 픽셀처럼 또렷하게
function crisp(ctx) {
  const img = ctx.getImageData(0, 0, 220, 160);
  const d = img.data;
  let any = false;
  for (let q = 3; q < d.length; q += 4) {
    if (d[q] === 0) continue;
    any = true;
    d[q] = d[q] < 110 ? 0 : 255;
  }
  if (any) ctx.putImageData(img, 0, 0);
}
