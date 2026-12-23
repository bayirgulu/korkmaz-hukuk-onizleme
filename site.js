(() => {
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const kok = document.documentElement, ust = $(".ust"), nav = $(".ust nav"), menu = $(".menu");
  const sakin = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const fare = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const arada = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  /* Mobil menü */
  menu?.addEventListener("click", () => {
    const acik = nav.classList.toggle("acik");
    ust.classList.toggle("acik", acik);
    menu.setAttribute("aria-expanded", acik);
    menu.textContent = acik ? "Kapat" : "Menü";
  });
  addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("acik")) { menu.click(); menu.focus(); } });

  /* Adresi kopyala */
  $$("[data-kopyala]").forEach(b => {
    b.hidden = false;
    b.addEventListener("click", async () => {
      const durum = document.getElementById(b.getAttribute("aria-describedby"));
      try { await navigator.clipboard.writeText(b.dataset.kopyala); durum.textContent = "Adres kopyalandı. Harita uygulamanıza yapıştırabilirsiniz."; }
      catch { durum.textContent = "Tarayıcı kopyalamaya izin vermedi. Adresi seçip elle kopyalayın."; }
    });
  });

  /* Çalışma alanları panosu: üzerine gelinen alanın iş türlerini gösterir */
  const pano = $(".pano-ic"), satirlar = $$(".kat-listesi a");
  if (pano && satirlar.length) {
    let secili, sayac;
    const sec = a => {
      if (a === secili) return;
      const ilk = !secili;
      secili?.classList.remove("secili");
      (secili = a).classList.add("secili");
      if (ilk) return;
      pano.classList.add("degis");
      clearTimeout(sayac);
      sayac = setTimeout(() => {
        $(".pano-ad", pano).textContent = $("b", a).textContent;
        $("ul", pano).replaceChildren(...a.dataset.isler.split("|").map(i => Object.assign(document.createElement("li"), { textContent: i })));
        pano.classList.remove("degis");
      }, sakin ? 0 : 170);
    };
    if (fare) sec(satirlar[0]);
    satirlar.forEach(a => { if (fare) a.addEventListener("pointerenter", () => sec(a)); a.addEventListener("focus", () => sec(a)); });
  }

  /* Yazıda bulunulan bölüm */
  const baglar = $$(".icindekiler a"), bolumler = baglar.map(a => document.getElementById(a.hash.slice(1)));
  const yazi = $(".yazi-metin");
  if (yazi) ust.append(Object.assign(document.createElement("div"), { className: "okuma" }));

  /* Görünüme girince açılan başlıklar. Yalnızca ekranın altında kalanlar bekletilir. */
  if (!sakin && "IntersectionObserver" in window) {
    const goz = new IntersectionObserver(l => l.forEach(g => { if (g.isIntersecting) { g.target.classList.add("geldi"); goz.unobserve(g.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$("main h2, .sure-listesi .sure, .dizin .sure").forEach(h => { if (h.getBoundingClientRect().top > innerHeight) { h.classList.add("bekle"); goz.observe(h); } });
  }

  /* Kaydırmaya bağlı efektler */
  const kapi = $(".kapi"), sarmal = $(".sarmal img"), murekkep = $(".murekkep"), bant = $(".adres figure");
  // Merdivenin merkezi fotoğrafın %48, %72.2 noktasında. Kutunun kırpmasına göre yeri hesaplanır.
  const merkez = () => {
    const w = sarmal.clientWidth, h = sarmal.clientHeight, o = Math.max(w / 3, h / 2), rw = 3 * o, rh = 2 * o;
    return { w, h, x: .48 * rw - (rw - w) * .5, y: .722 * rh - (rh - h) * .7 };
  };
  // Verilen açıda köşelerin boş kalmaması için gereken en küçük büyütme
  const olcek = (m, aci) => {
    const c = Math.cos(aci), s = Math.sin(aci); let k = 1;
    for (const X of [-m.x, m.w - m.x]) for (const Y of [-m.y, m.h - m.y]) {
      const x = X * c + Y * s, y = -X * s + Y * c;
      k = Math.max(k, x < 0 ? x / -m.x : x / (m.w - m.x), y < 0 ? y / -m.y : y / (m.h - m.y));
    }
    return k;
  };
  // Üst bölüm, tabela altına girmeden önce koyu zemine geçer
  const esikOlc = () => kapi ? $(".kapi .on").offsetTop + parseFloat(getComputedStyle($(".kapi .on")).paddingTop) - ust.offsetHeight - 24 : 8;
  let m = sarmal && merkez(), esik = esikOlc(), bekliyor = false;
  const ciz = () => {
    bekliyor = false;
    const y = scrollY, H = innerHeight;
    ust.classList.toggle("kaydi", y > esik);
    if (yazi) {
      const r = yazi.getBoundingClientRect();
      ust.style.setProperty("--okuma", arada((H * .5 - r.top) / r.height).toFixed(4));
      let n = 0; bolumler.forEach((b, i) => { if (b && b.getBoundingClientRect().top < H * .35) n = i; });
      baglar.forEach((a, i) => a.classList.toggle("simdi", i === n));
    }
    if (sakin) return;
    if (sarmal && y < kapi.offsetHeight) {
      const p = arada(y / kapi.offsetHeight), aci = p * 20 * Math.PI / 180;
      sarmal.style.transformOrigin = `${m.x}px ${m.y}px`;
      sarmal.style.transform = `rotate(${aci}rad) scale(${Math.max(olcek(m, aci) + .004, 1 + p * .5)})`;
    }
    if (murekkep) { const r = murekkep.getBoundingClientRect(); murekkep.style.setProperty("--p", arada((H * .86 - r.top) / (H * .4 + r.height * .35)).toFixed(3)); }
    if (bant) { const r = bant.getBoundingClientRect(); if (r.top < H && r.bottom > 0) bant.style.setProperty("--kay", arada((r.top + r.height / 2 - H / 2) / H, -1).toFixed(3)); }
  };
  const iste = () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(ciz); } };
  addEventListener("scroll", iste, { passive: true });
  addEventListener("resize", () => { if (sarmal) m = merkez(); esik = esikOlc(); iste(); });
  ciz();

  /* Tabela ışığı fareyi izler */
  const levha = $(".kapi-levhasi");
  if (levha && fare && !sakin) {
    let hx = 0, hy = 0, x = 0, y = 0, calisiyor = false;
    const adim = () => {
      x += (hx - x) * .09; y += (hy - y) * .09;
      levha.style.setProperty("--ex", `${(x * 3.2).toFixed(2)}deg`);
      levha.style.setProperty("--ey", `${(-y * 2.6).toFixed(2)}deg`);
      levha.style.setProperty("--ix", `${(50 + x * 55).toFixed(1)}%`);
      levha.style.setProperty("--iy", `${(40 + y * 60).toFixed(1)}%`);
      if (Math.abs(hx - x) + Math.abs(hy - y) > .002) requestAnimationFrame(adim); else calisiyor = false;
    };
    kapi.addEventListener("pointermove", e => {
      const r = levha.getBoundingClientRect();
      hx = arada((e.clientX - r.left - r.width / 2) / r.width, -1); hy = arada((e.clientY - r.top - r.height / 2) / r.height, -1);
      if (!calisiyor) { calisiyor = true; requestAnimationFrame(adim); }
    });
  }
})();
