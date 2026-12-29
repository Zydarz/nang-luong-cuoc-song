// Thư viện truyện: tìm kiếm, lọc, sắp xếp, xem thêm — chạy hoàn toàn trên trình duyệt
(() => {
  const DS = window.DANH_MUC || [];
  const MOI_LAN = 24;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const khongDau = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  const tenSeri = {};
  $$('input[data-nhom="r"]').forEach(i => tenSeri[i.value] = i.nextElementSibling.textContent);

  const chon = { q: "", r: new Set(), m: new Set(), c: new Set(), p: "", y: false, sap: "moi", kieu: "luoi" };
  let hien = MOI_LAN;

  // Đọc tham số từ đường dẫn: ?q=...&chude=...&mien=...&seri=...
  const ts = new URLSearchParams(location.search);
  if (ts.get("q")) chon.q = ts.get("q");
  if (ts.get("chude")) chon.c.add(ts.get("chude"));
  if (ts.get("mien")) chon.m.add(ts.get("mien"));
  if (ts.get("seri")) chon.r.add(ts.get("seri"));
  $("#q").value = chon.q;

  // ---- So khớp ----
  // Gõ có dấu: so có dấu (chỉ bỏ hoa/thường). Gõ không dấu: so không dấu.
  // Đổi từng ký tự một để vị trí trong bản đã chuẩn hóa khớp với bản gốc (dùng cho trích đoạn, tô sáng).
  const coDau = q => khongDau(q) !== q.toLowerCase();
  const chuan = (s, d) => [...s.normalize("NFC")].map(ch => d ? (ch.toLowerCase().charAt(0) || ch) : (khongDau(ch).charAt(0) || ch)).join("");
  const laChu = ch => !!ch && /[\p{L}\p{N}]/u.test(ch);
  // Các vị trí khớp NGUYÊN TỪ của cụm `c` trong chuỗi `n`
  function viTri(n, c) {
    const ra = []; if (!c) return ra;
    let k = n.indexOf(c);
    while (k >= 0) { if (!laChu(n[k - 1]) && !laChu(n[k + c.length])) ra.push([k, k + c.length]); k = n.indexOf(c, k + 1); }
    return ra;
  }
  function boTim() {
    const q = chon.q.trim().replace(/\s+/g, " ");
    const d = coDau(q);
    const cum = chuan(q, d);
    return { q, d, cum, tu: cum.split(" ").filter(Boolean) };
  }

  // ---- Toàn văn: tải noi-dung.js khi cần ----
  let ND = null, dangTai = false;
  function taiNoiDung() {
    if (ND || dangTai) return;
    dangTai = true;
    const s = document.createElement("script");
    s.src = "noi-dung.js";
    s.onload = () => {
      ND = {};
      for (const [u, g0] of Object.entries(window.NOI_DUNG || {})) { const g = g0.normalize("NFC"); ND[u] = { g, n: chuan(g, false), l: chuan(g, true) }; }
      dangTai = false; ve();
    };
    s.onerror = () => { dangTai = false; };
    document.head.appendChild(s);
  }
  function trichDoan(u, b) {
    const d = ND && ND[u]; if (!d) return "";
    const ban = b.d ? d.l : d.n;
    const dau = viTri(ban, b.cum)[0]; if (!dau) return "";
    let a = Math.max(0, dau[0] - 70), z = Math.min(d.g.length, dau[1] + 140);
    while (a > 0 && d.g[a - 1] !== " ") a--;
    while (z < d.g.length && d.g[z] !== " ") z++;
    const g = d.g.slice(a, z);
    let ra = "", p = 0;
    for (const [x, y] of viTri(ban.slice(a, z), b.cum)) { ra += esc(g.slice(p, x)) + "<mark>" + esc(g.slice(x, y)) + "</mark>"; p = y; }
    ra += esc(g.slice(p));
    return (a > 0 ? "…" : "") + ra + (z < d.g.length ? "…" : "");
  }

  function loc() {
    const b = boTim();
    if (b.tu.length) taiNoiDung();
    let kq = DS.filter(t => {
      if (b.tu.length) {
        const meta = chuan([t.t, t.n, t.h, t.m, t.c.join(" ")].join(" "), b.d);
        t._ten = b.tu.every(w => viTri(meta, w).length > 0);
        t._van = !t._ten && !!ND && !!ND[t.u] && viTri(b.d ? ND[t.u].l : ND[t.u].n, b.cum).length > 0;
      } else { t._ten = true; t._van = false; }
      return (t._ten || t._van) &&
      (!chon.r.size || chon.r.has(t.r)) &&
      (!chon.m.size || chon.m.has(t.m)) &&
      (!chon.c.size || t.c.some(c => chon.c.has(c))) &&
      (!chon.y || t.y) &&
      (!chon.p || (() => { const [a, z] = chon.p.split("-").map(Number); return t.p >= a && t.p < z; })());
    });
    const so = { moi: (a, z) => z.s - a.s, cu: (a, z) => a.s - z.s, az: (a, z) => a.t.localeCompare(z.t, "vi"), ngan: (a, z) => a.p - z.p };
    // Khớp tên, giới thiệu xếp trước; khớp trong nội dung xếp sau
    return kq.sort((a, z) => (z._ten - a._ten) || so[chon.sap](a, z));
  }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const the = (t, i) => {
    const b = boTim();
    const trich = b.tu.length && ND ? trichDoan(t.u, b) : "";
    const neo = trich ? "#tim=" + encodeURIComponent(b.q) : "";
    return `<a class="the${trich ? " co-trich" : ""}" href="../tap/${t.u}.html${neo}" style="--nghieng:${[-1, 1, -.5, .5][i % 4]}deg">
  <span class="the-anh"><img src="../anh/${t.a}-nho.jpg" alt="" loading="lazy" width="720" height="405"><b class="the-so">Tập ${String(t.s).padStart(2, "0")}</b></span>
  <span class="the-than"><span class="the-seri">${esc(tenSeri[t.r] || "")}</span><strong>${esc(t.t)}</strong>
  <span class="the-noi">📍 ${esc(t.n)}</span>${trich ? `<span class="the-trich"><small>Trong truyện:</small> ${trich}</span>` : `<span class="the-mo">${esc(t.h)}</span>`}
  <span class="the-chan"><span class="chip">${esc(t.m)}</span><span>⏱ ${t.p} phút</span>${t.y ? '<span class="co-yt">▶ Nghe</span>' : ""}</span></span></a>`;
  };

  function ve() {
    const kq = loc();
    $("#luoi").innerHTML = kq.slice(0, hien).map(the).join("");
    $("#luoi").classList.toggle("dang-hang", chon.kieu === "hang");
    $("#trong").hidden = kq.length > 0 || dangTai;
    $("#dang-tim").hidden = !dangTai;
    $("#dem").innerHTML = kq.length ? `Đang xem <b>1–${Math.min(hien, kq.length)}</b> / ${kq.length}` : "";
    $("#them").hidden = hien >= kq.length;
    $("#them").textContent = `Xem thêm ${Math.min(MOI_LAN, kq.length - hien)} truyện`;
    // Chip đang lọc
    const chips = [];
    if (chon.q) chips.push(["q", "", `“${chon.q}”`]);
    chon.r.forEach(v => chips.push(["r", v, tenSeri[v] || v]));
    chon.m.forEach(v => chips.push(["m", v, v]));
    chon.c.forEach(v => chips.push(["c", v, v]));
    if (chon.p) chips.push(["p", "", $(`input[name=p][value="${chon.p}"]`).nextElementSibling.textContent]);
    if (chon.y) chips.push(["y", "", "Có bản nghe"]);
    $("#dang-loc").innerHTML = chips.length ? "Đang lọc: " + chips.map(([n, v, t]) => `<button type="button" class="chip" data-bo="${n}" data-gt="${esc(v)}">${esc(t)} ✕</button>`).join("") : "";
    // Đồng bộ ô chọn
    $$('input[data-nhom]').forEach(i => i.checked = chon[i.dataset.nhom].has(i.value));
    $$('button[data-nhom="c"]').forEach(b => b.classList.toggle("dang-chon", chon.c.has(b.dataset.gt)));
    $$("[data-nhanh]").forEach(b => b.classList.toggle("dang", b.dataset.nhanh ? chon.m.size === 1 && chon.m.has(b.dataset.nhanh) : !chon.m.size));
    $(`input[name=p][value="${chon.p}"]`).checked = true;
    $("#chi-yt").checked = chon.y;
    // Cập nhật đường dẫn để chia sẻ được
    const u = new URLSearchParams();
    if (chon.q) u.set("q", chon.q);
    if (chon.c.size === 1) u.set("chude", [...chon.c][0]);
    if (chon.m.size === 1) u.set("mien", [...chon.m][0]);
    history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : ""));
  }
  const doi = () => { hien = MOI_LAN; ve(); };

  let hen;
  $("#q").addEventListener("input", e => { clearTimeout(hen); hen = setTimeout(() => { chon.q = e.target.value; doi(); }, 150); });
  $$('input[data-nhom]').forEach(i => i.addEventListener("change", () => { const s = chon[i.dataset.nhom]; i.checked ? s.add(i.value) : s.delete(i.value); doi(); }));
  $$('button[data-nhom="c"]').forEach(b => b.addEventListener("click", () => { chon.c.has(b.dataset.gt) ? chon.c.delete(b.dataset.gt) : chon.c.add(b.dataset.gt); doi(); }));
  $$("input[name=p]").forEach(i => i.addEventListener("change", () => { chon.p = i.value; doi(); }));
  $("#chi-yt").addEventListener("change", e => { chon.y = e.target.checked; doi(); });
  $("#sap").addEventListener("change", e => { chon.sap = e.target.value; doi(); });
  $$("[data-kieu]").forEach(b => b.addEventListener("click", () => { chon.kieu = b.dataset.kieu; $$("[data-kieu]").forEach(x => x.classList.toggle("dang", x === b)); ve(); }));
  $$("[data-nhanh]").forEach(b => b.addEventListener("click", () => { chon.m.clear(); if (b.dataset.nhanh) chon.m.add(b.dataset.nhanh); doi(); }));
  $("#them").addEventListener("click", () => { hien += MOI_LAN; ve(); });
  $("#dang-loc").addEventListener("click", e => {
    const b = e.target.closest("[data-bo]"); if (!b) return;
    const n = b.dataset.bo;
    if (n === "q") { chon.q = ""; $("#q").value = ""; } else if (n === "p") chon.p = ""; else if (n === "y") chon.y = false; else chon[n].delete(b.dataset.gt);
    doi();
  });
  $("#xoa-loc").addEventListener("click", () => { chon.q = ""; $("#q").value = ""; chon.r.clear(); chon.m.clear(); chon.c.clear(); chon.p = ""; chon.y = false; doi(); });
  // Bộ lọc dạng tấm trượt trên điện thoại
  const boLoc = $("#bo-loc");
  $("#mo-loc").addEventListener("click", () => boLoc.classList.add("mo"));
  $("#dong-loc").addEventListener("click", () => boLoc.classList.remove("mo"));
  $("#ap-dung").addEventListener("click", () => boLoc.classList.remove("mo"));
  if (location.hash === "#tim") setTimeout(() => $("#q").focus(), 100);
  ve();
})();
