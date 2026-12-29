// Hiệu ứng thời tiết ở khung đầu trang chủ: mưa, nắng, đêm. Vẽ bằng canvas, không dùng ảnh.
(function () {
  const cv = document.getElementById("hieu-ung");
  if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const loai = new URLSearchParams(location.search).get("hieu") || cv.dataset.loai;  // ?hieu=mua để xem thử
  if (!["mua", "nang", "dem"].includes(loai)) return;
  const ctx = cv.getContext("2d");
  const dt = innerWidth < 760;              // điện thoại: ít hạt hơn
  const tl = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, hat = [], chay = true, t0 = 0;
  const r = (a, b) => a + Math.random() * (b - a);

  function coDinh() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * tl; cv.height = H * tl; ctx.setTransform(tl, 0, 0, tl, 0, 0);
    const so = { mua: dt ? 70 : 160, nang: dt ? 22 : 45, dem: dt ? 18 : 36 }[loai];
    hat = Array.from({ length: so }, () => tao(true));
  }
  function tao(dau) {
    if (loai === "mua") return { x: r(-50, W + 50), y: dau ? r(-H, H) : r(-80, -10), d: r(10, 22), v: r(7, 12), a: r(.3, .55) };
    if (loai === "nang") return { x: r(0, W), y: r(0, H), s: r(1, 2.6), vx: r(.05, .3), vy: r(-.25, -.05), p: r(0, 6.3), a: r(.3, .7) };
    return { x: r(0, W), y: r(H * .25, H), s: r(1.4, 2.8), vx: r(-.3, .3), vy: r(-.25, .15), p: r(0, 6.3) };
  }

  function ve(t) {
    if (!chay) return;
    const k = Math.min((t - t0) / 16.7, 3); t0 = t;
    ctx.clearRect(0, 0, W, H);
    if (loai === "mua") {
      ctx.lineCap = "round"; ctx.lineWidth = 1.3;
      for (const h of hat) {
        h.y += h.v * k; h.x -= h.v * .18 * k;
        if (h.y > H) Object.assign(h, tao(false));
        ctx.strokeStyle = `rgba(70,95,115,${h.a})`;
        ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x + h.d * .18, h.y - h.d); ctx.stroke();
      }
    } else if (loai === "nang") {
      // tia nắng chéo, khẽ thở
      const g = .5 + .5 * Math.sin(t / 2600);
      for (let i = 0; i < 4; i++) {
        const x = W * (.12 + i * .2);
        const lg = ctx.createLinearGradient(x, 0, x + W * .25, H);
        lg.addColorStop(0, `rgba(255,214,120,${.16 + .08 * g})`); lg.addColorStop(1, "rgba(255,214,120,0)");
        ctx.fillStyle = lg; ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x + W * (.05 + i * .012), 0); ctx.lineTo(x + W * .32, H); ctx.lineTo(x + W * .2, H); ctx.fill();
      }
      for (const h of hat) {
        h.x += h.vx * k; h.y += h.vy * k; h.p += .02 * k;
        if (h.y < -5 || h.x > W + 5) Object.assign(h, tao(false), { y: H + 5 });
        ctx.fillStyle = `rgba(255,236,170,${h.a * (.5 + .5 * Math.sin(h.p))})`;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.s, 0, 6.3); ctx.fill();
      }
    } else {
      // đêm: phủ xanh tối nhẹ + đom đóm
      ctx.fillStyle = "rgba(20,30,60,.16)"; ctx.fillRect(0, 0, W, H);
      for (const h of hat) {
        h.p += .03 * k; h.x += (h.vx + Math.sin(h.p) * .25) * k; h.y += (h.vy + Math.cos(h.p * .7) * .2) * k;
        if (h.x < -10 || h.x > W + 10 || h.y < -10 || h.y > H + 10) Object.assign(h, tao(false));
        const a = .35 + .55 * Math.max(0, Math.sin(h.p * 1.3));
        const rg = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.s * 6);
        rg.addColorStop(0, `rgba(255,235,140,${a})`); rg.addColorStop(1, "rgba(255,235,140,0)");
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(h.x, h.y, h.s * 6, 0, 6.3); ctx.fill();
      }
    }
    requestAnimationFrame(ve);
  }
  function batDau() { if (!chay) { chay = true; t0 = performance.now(); requestAnimationFrame(ve); } }
  // Dừng khi khung đầu khuất màn hình hoặc tab bị ẩn để tiết kiệm pin
  let thay = true;
  new IntersectionObserver(e => { thay = e[0].isIntersecting; thay && !document.hidden ? batDau() : (chay = false); }).observe(cv);
  document.addEventListener("visibilitychange", () => (!document.hidden && thay ? batDau() : (chay = false)));
  addEventListener("resize", coDinh);
  coDinh(); t0 = performance.now(); requestAnimationFrame(ve);
})();
