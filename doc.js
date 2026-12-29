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

  const link = location.href.split("#")[0];
  $("#chia-fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(link);
  $("#chep").addEventListener("click", async e => {
    try { await navigator.clipboard.writeText(link); e.target.textContent = "✓ Đã chép link"; }
    catch (_) { prompt("Chép link truyện:", link); }
  });
})();
