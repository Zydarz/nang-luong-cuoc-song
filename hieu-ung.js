// Hiệu ứng thời tiết ở khung đầu trang chủ: mưa, nắng, đêm. Vẽ bằng canvas, không dùng ảnh.
(function () {
  const cv = document.getElementById("hieu-ung");
  if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const loai = new URLSearchParams(location.search).get("hieu") || cv.dataset.loai;  // ?hieu=mua để xem thử
  if (!["mua", "nang", "dem"].includes(loai)) return;
  const ctx = cv.getContext("2d");
  cv.closest(".mo-man")?.classList.add("co-hieu-ung", "hu-" + loai);
  const may = Array.from({ length: 3 }, (_, i) => ({ x: i / 3, y: .25 + i * .22, r: .35 + i * .08, v: .00012 + i * .00004 }));
  const dt = innerWidth < 760;              // điện thoại: ít hạt hơn
  const tl = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, hat = [], chay = true, t0 = 0;
  const r = (a, b) => a + Math.random() * (b - a);

  function coDinh() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * tl; cv.height = H * tl; ctx.setTransform(tl, 0, 0, tl, 0, 0);
    const so = { mua: dt ? 70 : 160, nang: dt ? 35 : 70, dem: dt ? 18 : 36 }[loai];
    hat = Array.from({ length: so }, () => tao(true));
  }
  function tao(dau) {
    if (loai === "mua") return { x: r(-50, W + 50), y: dau ? r(-H, H) : r(-80, -10), d: r(10, 22), v: r(7, 12), a: r(.3, .55) };
    if (loai === "nang") return { x: r(0, W), y: r(0, H), s: r(1.5, 3.4), vx: r(.2, .7), vy: r(-.6, -.15), p: r(0, 6.3), a: r(.55, .95) };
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
      // quầng mặt trời góc trên phải + tia nắng toả xuống, khẽ thở
      const g = .5 + .5 * Math.sin(t / 2200);
      const mx = W * .86, my = -H * .06;
      // phủ sắc vàng cam ấm để nắng nổi trên nền kem
      ctx.globalCompositeOperation = "multiply";
      const am = ctx.createLinearGradient(W, 0, 0, H);
      am.addColorStop(0, "rgba(255,190,90,.38)"); am.addColorStop(1, "rgba(255,215,150,.12)");
      ctx.fillStyle = am; ctx.fillRect(0, 0, W, H);
      for (const m of may) {
        m.x += m.v * k; if (m.x > 1.4) m.x = -.4;
        const cx = m.x * W, cy = m.y * H, R = m.r * Math.max(W, H);
        const bm = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        bm.addColorStop(0, "rgba(120,80,40,.22)"); bm.addColorStop(1, "rgba(120,80,40,0)");
        ctx.fillStyle = bm; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * .45, 0, 0, 6.3); ctx.fill();
      }
      ctx.globalCompositeOperation = "lighter";
      const q = ctx.createRadialGradient(mx, my, 0, mx, my, Math.max(W, H) * .55);
      q.addColorStop(0, `rgba(255,236,170,${.55 + .15 * g})`); q.addColorStop(.35, "rgba(255,200,90,.18)"); q.addColorStop(1, "rgba(255,200,90,0)");
      ctx.fillStyle = q; ctx.fillRect(0, 0, W, H);
      const L = Math.hypot(W, H) * 1.1;
      for (let i = 0; i < 7; i++) {
        const goc = Math.PI * (.58 + i * .075) + Math.sin(t / 3000) * .07 + Math.sin(t / 1700 + i) * .015;
        const rong = .035 + (i % 3) * .015;
        const lg = ctx.createLinearGradient(mx, my, mx + Math.cos(goc) * L, my + Math.sin(goc) * L);
        const do_ = (.3 + .22 * Math.sin(t / 1400 + i * 1.7)) * (i % 2 ? .7 : 1);
        lg.addColorStop(0, `rgba(255,226,140,${do_})`); lg.addColorStop(.9, "rgba(255,226,140,0)");
        ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(mx, my);
        ctx.lineTo(mx + Math.cos(goc - rong) * L, my + Math.sin(goc - rong) * L);
        ctx.lineTo(mx + Math.cos(goc + rong) * L, my + Math.sin(goc + rong) * L); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      for (const h of hat) {
        h.x += h.vx * k; h.y += h.vy * k; h.p += .02 * k;
        if (h.y < -5 || h.x > W + 5) Object.assign(h, tao(false), { y: H + 5 });
        ctx.fillStyle = `rgba(255,248,210,${h.a * (.4 + .6 * Math.sin(h.p))})`; ctx.shadowColor = "rgba(255,220,120,.9)"; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.s, 0, 6.3); ctx.fill();
      }
      ctx.shadowBlur = 0;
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
