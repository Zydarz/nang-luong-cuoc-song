// Hiệu ứng ở khung đầu trang chủ, vẽ bằng canvas, không dùng ảnh.
// Loại: mua (mưa), nang (nắng), dem (đêm, đom đóm), suong (sương, mây), khoi (khói, hơi nước),
//       den (đèn, lửa), nuoc (mặt nước), gio (gió, lá bay). Ghi vào "hieu_ung" trong tap.json.
(function () {
  const cv = document.getElementById("hieu-ung");
  if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const loai = new URLSearchParams(location.search).get("hieu") || cv.dataset.loai;  // ?hieu=mua để xem thử
  if (!["mua", "nang", "dem", "suong", "khoi", "den", "nuoc", "gio"].includes(loai)) return;
  const ctx = cv.getContext("2d");
  cv.closest(".mo-man")?.classList.add("co-hieu-ung", "hu-" + loai);
  const may = Array.from({ length: 3 }, (_, i) => ({ x: i / 3, y: .25 + i * .22, r: .35 + i * .08, v: .00012 + i * .00004 }));
  const dt = innerWidth < 760;              // điện thoại: ít hạt hơn
  const tl = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, hat = [], chay = true, t0 = 0;
  const r = (a, b) => a + Math.random() * (b - a);
  // Một đốm mềm vẽ sẵn để dùng lại cho sương, khói (nhanh hơn tạo gradient mỗi khung hình)
  const dom = document.createElement("canvas"); dom.width = dom.height = 128;
  { const c = dom.getContext("2d"), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.5, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  const domXam = document.createElement("canvas"); domXam.width = domXam.height = 128;
  { const c = domXam.getContext("2d"), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(150,142,134,1)"); g.addColorStop(.45, "rgba(170,162,152,.55)"); g.addColorStop(1, "rgba(190,184,176,0)");
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  const mauLa = ["#7FA650", "#A8B84A", "#E0A23A", "#C9702E", "#5E8C46"];

  function coDinh() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * tl; cv.height = H * tl; ctx.setTransform(tl, 0, 0, tl, 0, 0);
    const so = { mua: dt ? 70 : 160, nang: dt ? 35 : 70, dem: dt ? 18 : 36, suong: dt ? 9 : 16, khoi: dt ? 18 : 34, den: dt ? 16 : 32, nuoc: dt ? 40 : 80, gio: dt ? 12 : 22 }[loai];
    hat = Array.from({ length: so }, () => tao(true));
  }
  function tao(dau) {
    if (loai === "mua") return { x: r(-50, W + 50), y: dau ? r(-H, H) : r(-80, -10), d: r(10, 22), v: r(7, 12), a: r(.3, .55) };
    if (loai === "nang") return { x: r(0, W), y: r(0, H), s: r(1.5, 3.4), vx: r(.2, .7), vy: r(-.6, -.15), p: r(0, 6.3), a: r(.55, .95) };
    if (loai === "suong") return { x: dau ? r(-.3, 1.1) * W : -W * .45, y: r(.3, 1) * H, w: r(.4, .8) * W, v: r(.2, .5), a: r(.5, .8) };
    if (loai === "khoi") { const nguon = [.18, .5, .82][Math.floor(r(0, 3))];
      return { x: nguon * W + r(-30, 30), y: dau ? r(.2, 1.05) * H : H + 30, s: r(40, 75), v: r(.45, .85), p: r(0, 6.3), a: r(.7, .95) }; }
    if (loai === "den") return { x: r(.1, .9) * W, y: dau ? r(.3, 1) * H : H + 5, s: r(1.8, 3.6), v: r(.5, 1.3), p: r(0, 6.3) };
    if (loai === "nuoc") return { x: r(0, W), y: r(.58, 1) * H, w: r(14, 50), p: r(0, 6.3), v: r(.15, .45) };
    if (loai === "gio") return { x: dau ? r(-.1, 1) * W : -20, y: r(0, .9) * H, s: r(8, 14), vx: r(1.4, 3), p: r(0, 6.3), q: r(0, 6.3), vq: r(.02, .06), c: mauLa[Math.floor(r(0, mauLa.length))] };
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
    } else if (loai === "suong") {
      // sương: lớp mờ trắng + những dải sương trôi ngang
      ctx.fillStyle = "rgba(245,245,240,.22)"; ctx.fillRect(0, 0, W, H);
      for (const h of hat) {
        h.x += h.v * k; if (h.x > W * 1.15) Object.assign(h, tao(false));
        ctx.globalAlpha = h.a; ctx.drawImage(dom, h.x, h.y - h.w * .2, h.w, h.w * .4);
      }
      ctx.globalAlpha = 1;
    } else if (loai === "khoi") {
      // khói, hơi nước: cuộn lên từ ba chỗ dưới khung, nở dần và tan
      for (const h of hat) {
        h.y -= h.v * k; h.p += .015 * k; h.x += Math.sin(h.p) * .35 * k;
        const tien = 1 - h.y / H;                       // 0 ở đáy, 1 ở đỉnh
        if (h.y < -h.s * 2) Object.assign(h, tao(false));
        const s2 = h.s * (1 + tien * 2.2);
        ctx.globalAlpha = Math.max(0, h.a * (1 - tien * .75));
        ctx.drawImage(domXam, h.x - s2, h.y - s2, s2 * 2, s2 * 2);
      }
      ctx.globalAlpha = 1;
    } else if (loai === "den") {
      // đèn, lửa: ánh ấm phập phồng ở dưới khung + tàn lửa bay lên
      const lay = .75 + .12 * Math.sin(t / 130) + .08 * Math.sin(t / 47) + .05 * Math.sin(t / 310);
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = "rgba(255,190,120,.22)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const q = ctx.createRadialGradient(W * .5, H * 1.05, 0, W * .5, H * 1.05, Math.max(W, H) * .75);
      q.addColorStop(0, `rgba(255,170,70,${.42 * lay})`); q.addColorStop(.5, `rgba(255,150,60,${.14 * lay})`); q.addColorStop(1, "rgba(255,150,60,0)");
      ctx.fillStyle = q; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      for (const h of hat) {
        h.y -= h.v * k; h.p += .05 * k; h.x += Math.sin(h.p) * .6 * k;
        if (h.y < H * .15) Object.assign(h, tao(false));
        const a = Math.min(1, (h.y - H * .15) / (H * .4)) * (.6 + .4 * Math.sin(h.p * 3));
        ctx.fillStyle = `rgba(255,${150 + Math.round(60 * Math.sin(h.p))},60,${a})`;
        ctx.shadowColor = "rgba(255,140,40,1)"; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.s, 0, 6.3); ctx.fill();
      }
      ctx.shadowBlur = 0;
    } else if (loai === "nuoc") {
      // mặt nước: vệt sáng lóng lánh ở nửa dưới + vòng gợn nước loang dần
      ctx.lineCap = "round";
      for (const h of hat) {
        h.p += .04 * k; h.x += h.v * k; if (h.x > W + 40) h.x = -40;
        const a = Math.max(0, Math.sin(h.p)) * (.55 + .45 * (h.y - H * .58) / (H * .42));
        ctx.strokeStyle = `rgba(255,255,245,${a})`; ctx.lineWidth = 2.4; ctx.shadowColor = "rgba(255,255,255,.9)"; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x + h.w, h.y); ctx.stroke();
      }
      ctx.shadowBlur = 0;
      if (!ve.gon) ve.gon = [];
      if (Math.random() < .012 * k && ve.gon.length < 4) ve.gon.push({ x: r(.1, .9) * W, y: r(.65, .95) * H, r: 2 });
      ve.gon = ve.gon.filter(g => (g.r += .5 * k) < 90);
      for (const g of ve.gon) {
        ctx.strokeStyle = `rgba(255,255,245,${.8 * (1 - g.r / 90)})`; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r, g.r * .3, 0, 0, 6.3); ctx.stroke();
        if (g.r > 25) { ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r - 22, (g.r - 22) * .3, 0, 0, 6.3); ctx.stroke(); }
      }
    } else if (loai === "gio") {
      // gió: vệt gió mảnh lướt ngang + lá bay chao lượn
      const vet = (t / 6) % (W + 400);
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const y = H * (.25 + i * .2), x = (vet + i * 260) % (W + 400) - 200;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 60, y - 12, x + 120, y + 12, x + 190, y - 4); ctx.stroke();
      }
      for (const h of hat) {
        h.p += .03 * k; h.q += h.vq * k;
        h.x += h.vx * k; h.y += Math.sin(h.p) * 1.1 * k + .25 * k;
        if (h.x > W + 20 || h.y > H + 20) Object.assign(h, tao(false));
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.q); ctx.scale(1, Math.abs(Math.cos(h.q * 1.7)) * .8 + .2);
        ctx.fillStyle = h.c; ctx.globalAlpha = .9;
        ctx.beginPath(); ctx.ellipse(0, 0, h.s, h.s * .45, 0, 0, 6.3); ctx.fill();
        ctx.strokeStyle = "rgba(60,40,20,.35)"; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-h.s, 0); ctx.lineTo(h.s, 0); ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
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
