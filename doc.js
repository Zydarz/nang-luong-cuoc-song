// Trang đọc truyện: thanh tiến độ, cỡ chữ, chế độ đọc, nhảy đoạn video, chia sẻ
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const goc = document.documentElement;

  const thanh = $("#tien-do");
  addEventListener("scroll", () => {
    const h = goc.scrollHeight - goc.clientHeight;
    thanh.style.width = (h > 0 ? goc.scrollTop / h * 100 : 0) + "%";
  }, { passive: true });

  const luu = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  let co = parseFloat(getComputedStyle(goc).getPropertyValue("--co-chu")) || 1.18;
  $$("[data-co]").forEach(b => b.addEventListener("click", () => {
    co = Math.min(1.6, Math.max(.95, co + (b.dataset.co === "+" ? .08 : -.08)));
    goc.style.setProperty("--co-chu", co.toFixed(2) + "rem"); luu("co-chu", co.toFixed(2));
  }));
  const datChe = c => { goc.dataset.che = c; luu("che-do", c); $$("[data-che]").forEach(b => b.classList.toggle("dang", b.dataset.che === c)); };
  $$("[data-che]").forEach(b => b.addEventListener("click", () => datChe(b.dataset.che)));
  datChe(goc.dataset.che || "");

  // Bấm tên đoạn: video nhảy tới đúng giây và phát
  const video = $("#video");
  $$("[data-giay]").forEach(b => b.addEventListener("click", () => {
    if (!video) return;
    const u = new URL(video.src);
    u.searchParams.set("start", b.dataset.giay);
    u.searchParams.set("autoplay", "1");
    video.src = u.toString();
    $("#nghe").scrollIntoView({ behavior: "smooth", block: "center" });
  }));

  // Đến từ kết quả tìm kiếm (#tim=...): tô sáng từ khóa và cuộn tới chỗ đầu tiên
  if (location.hash.startsWith("#tim=")) {
    const khongDau = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    const q = decodeURIComponent(location.hash.slice(5)).trim().replace(/\s+/g, " ");
    const d = khongDau(q) !== q.toLowerCase();
    const chuan = s => [...s.normalize("NFC")].map(ch => d ? (ch.toLowerCase().charAt(0) || ch) : (khongDau(ch).charAt(0) || ch)).join("");
    const laChu = ch => !!ch && /[\p{L}\p{N}]/u.test(ch);
    const cum = chuan(q);
    const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    if (cum) $$(".truyen p").forEach(p => {
      const g = p.textContent.normalize("NFC"), n = chuan(g), vung = [];
      let k = n.indexOf(cum);
      while (k >= 0) { if (!laChu(n[k - 1]) && !laChu(n[k + cum.length])) vung.push([k, k + cum.length]); k = n.indexOf(cum, k + 1); }
      if (!vung.length) return;
      let ra = "", c = 0;
      for (const [x, y] of vung) { ra += esc(g.slice(c, x)) + "<mark>" + esc(g.slice(x, y)) + "</mark>"; c = y; }
      p.innerHTML = ra + esc(g.slice(c));
    });
    const dau = $(".truyen mark");
    if (dau) setTimeout(() => dau.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
  }

  const link = location.href.split("#")[0];
  $("#chia-fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(link);
  $("#chep").addEventListener("click", async e => {
    try { await navigator.clipboard.writeText(link); e.target.textContent = "✓ Đã chép link"; }
    catch (_) { prompt("Chép link truyện:", link); }
  });
})();
