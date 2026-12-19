(() => {
  const C = window.CONTENT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const groups = {}; // nhóm ảnh cho lightbox

  /* ---------- tạo ô ảnh ---------- */
  function photo(src, cap, group, eager) {
    const g = (groups[group] = groups[group] || []);
    const idx = g.push({ src, cap: cap || "" }) - 1;
    const d = document.createElement("div");
    d.className = "ph";
    d.dataset.group = group;
    d.dataset.idx = idx;
    const img = new Image();
    img.loading = eager ? "eager" : "lazy";
    img.decoding = "async";
    img.alt = cap || "Kỷ niệm của nhà mình";
    img.src = src;
    const done = () => img.classList.add("loaded");
    img.complete && img.naturalWidth ? done() : img.addEventListener("load", done, { once: true });
    d.appendChild(img);
    return d;
  }
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  /* ---------- CHƯƠNG I: album ---------- */
  const album = $("#weddingAlbum");
  C.weddingSpreads.forEach((s) => {
    const sp = el("div", `spread spread--${s.layout} reveal`);
    s.photos.forEach((p) => {
      const f = el("figure");
      f.appendChild(photo(p.src, p.cap, "cuoi"));
      if (p.cap) f.appendChild(el("figcaption", null, p.cap));
      sp.appendChild(f);
    });
    album.appendChild(sp);
  });

  /* ---------- dải ảnh ngang ---------- */
  const track = $("#filmTrack");
  C.filmStrip.forEach((p) => {
    const f = el("figure", "film");
    f.appendChild(photo(p.src, p.cap, "film", true));
    f.appendChild(el("figcaption", null, p.cap || ""));
    track.appendChild(f);
  });

  /* ---------- CHƯƠNG II: timeline ---------- */
  const tl = $("#timeline");
  C.gaoTimeline.forEach((t) => {
    const item = el("div", "tl reveal");
    const text = el("div", "tl__text");
    text.innerHTML = `<p class="tl__date">${t.date}</p><h3 class="tl__title">${t.title}</h3><p class="tl__desc">${t.text}</p>`;
    const polas = el("div", `polas polas--${t.photos.length}`);
    t.photos.forEach((src) => {
      const p = el("div", "pola");
      p.appendChild(photo(src, `${t.title} · ${t.date}`, "gao"));
      polas.appendChild(p);
    });
    item.append(text, polas);
    tl.appendChild(item);
  });

  /* ---------- CHƯƠNG III: chuyến đi ---------- */
  const trips = $("#trips");
  C.trips.forEach((t, i) => {
    const sec = el("div", "trip");
    const head = el("div", "trip__head reveal");
    head.innerHTML = `<div><p class="trip__kicker">${t.kicker}</p><h3 class="trip__title">${t.title}</h3></div><p class="trip__text">${t.text}</p>`;
    const m = el("div", `mosaic ${t.photos.length <= 3 ? "mosaic--3" : ""} reveal`);
    t.photos.forEach((src) => m.appendChild(photo(src, t.title, "trip" + i)));
    sec.append(head, m);
    trips.appendChild(sec);
  });

  /* video */
  const vrow = $("#videoRow");
  C.videos.forEach((v) => {
    const f = el("figure", "phone" + (v.wide ? " phone--wide" : ""));
    f.innerHTML = `<div class="phone__frame"><video src="${v.src}" poster="${v.poster}" playsinline preload="none" loop></video><button class="phone__play" aria-label="Phát video"><span>▶</span></button></div><figcaption>${v.cap}<small>${v.date || ""}</small></figcaption>`;
    const video = $("video", f);
    const toggle = () => {
      if (video.paused) {
        $$("video").forEach((o) => o !== video && o.pause());
        video.play();
      } else video.pause();
    };
    $(".phone__play", f).addEventListener("click", toggle);
    video.addEventListener("click", toggle);
    video.addEventListener("play", () => { f.classList.add("playing"); window.__duckMusic && window.__duckMusic(true); });
    video.addEventListener("pause", () => { f.classList.remove("playing"); window.__duckMusic && window.__duckMusic(false); });
    vrow.appendChild(f);
  });

  /* ---------- CHƯƠNG V: hôm nay ---------- */
  const today = $("#todayGrid");
  C.today.forEach((t) => today.appendChild(photo(t.src, t.cap, "today")));

  /* ---------- CHƯƠNG IV: masonry ---------- */
  const grow = $("#growing");
  C.growing.forEach((g) => {
    const f = el("figure", "m-item reveal");
    f.appendChild(photo(g.src, `${g.cap} · ${g.date}`, "grow"));
    f.appendChild(el("figcaption", null, `<b>${g.cap}</b><small>${g.date}</small>`));
    grow.appendChild(f);
  });

  /* ---------- reveal khi cuộn ---------- */
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  $$(".reveal").forEach((r) => io.observe(r));

  /* ---------- đồng hồ đếm ---------- */
  const start = new Date(C.weddingDate).getTime();
  const cD = $("#cDays"), cH = $("#cHours"), cM = $("#cMins"), cS = $("#cSecs");
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    let s = Math.max(0, Math.floor((Date.now() - start) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    cD.textContent = d.toLocaleString("vi-VN");
    cH.textContent = pad(h); cM.textContent = pad(m); cS.textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- con số đếm lên ---------- */
  const numIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const b = e.target, target = +b.dataset.count, t0 = performance.now(), dur = 1800;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
        b.textContent = v.toLocaleString("vi-VN");
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      numIO.unobserve(b);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((b) => numIO.observe(b));

  /* ---------- cuộn ngang ---------- */
  const hs = $("#hscroll"), intro = $(".hscroll__intro"), prog = $("#filmProgress");
  const isMobile = () => innerWidth <= 760;
  function sizeH() {
    if (isMobile()) { hs.style.height = ""; track.style.transform = ""; intro.style.opacity = ""; return; }
    const dist = track.scrollWidth - innerWidth;
    hs.style.height = innerHeight + Math.max(0, dist) + "px";
    onScroll();
  }
  function onScroll() {
    if (isMobile()) return;
    const r = hs.getBoundingClientRect();
    const dist = track.scrollWidth - innerWidth;
    const p = Math.min(1, Math.max(0, -r.top / (hs.offsetHeight - innerHeight || 1)));
    track.style.transform = `translate3d(${-p * dist}px,0,0)`;
    prog.style.width = p * 100 + "%";
    intro.style.opacity = Math.max(0, 1 - p * 5);
  }
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  addEventListener("resize", sizeH);
  addEventListener("load", sizeH);
  sizeH();

  /* ---------- parallax hero ---------- */
  const heroBg = $(".hero__bg");
  addEventListener("scroll", () => {
    if (reduceMotion || scrollY > innerHeight) return;
    heroBg.style.transform = `translate3d(0,${scrollY * 0.25}px,0)`;
  }, { passive: true });

  /* ---------- chấm mục lục ---------- */
  const dots = $$(".dots a");
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) dots.forEach((d) => d.classList.toggle("active", d.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  dots.forEach((d) => secIO.observe($(d.getAttribute("href"))));

  /* ---------- lá thư ---------- */
  const stage = $("#letterStage");
  /* ---------- thư nhỏ hiện ra: bắn tim ---------- */
  const centerOf = (node, fy = 0.35) => {
    const r = node.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: Math.min(innerHeight * 0.85, Math.max(innerHeight * 0.2, r.top + r.height * fy)) };
  };
  const noteIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting || !window.Fireworks) return;
      noteIO.unobserve(e.target);
      setTimeout(() => Fireworks.hearts(centerOf(e.target), null, 2), 400);
    });
  }, { threshold: 0.45 });
  $$(".note, .finale__love").forEach((n) => noteIO.observe(n));

  $("#openLetter").addEventListener("click", (ev) => {
    const btn = ev.currentTarget;
    if (btn.classList.contains("open")) return;
    btn.classList.add("open");
    window.Fireworks && Fireworks.hearts(centerOf(btn, 0.4), innerWidth < 760 ? 30 : 46, 3);
    setTimeout(() => {
      stage.classList.add("opened");
      $("#paper").setAttribute("aria-hidden", "false");
      const ps = $$("#paperBody p");
      ps.forEach((p, i) => setTimeout(() => p.classList.add("show"), 500 + i * (reduceMotion ? 0 : 1100)));
      setTimeout(() => { $(".paper__sign").classList.add("show"); burst(innerWidth < 760 ? 25 : 45);
        window.Fireworks && Fireworks.start(4500, centerOf($(".paper__sign"), 0.5)); }, 600 + ps.length * (reduceMotion ? 0 : 1100));
    }, 900);
  });

  /* ---------- lightbox ---------- */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap"), lbCount = $("#lbCount");
  let cur = { g: null, i: 0 };
  function show(g, i) {
    const list = groups[g];
    i = (i + list.length) % list.length;
    cur = { g, i };
    lbImg.style.opacity = 0;
    const im = new Image();
    im.onload = () => { lbImg.src = list[i].src; lbImg.style.opacity = 1; };
    im.src = list[i].src;
    lbCap.textContent = list[i].cap;
    lbCount.textContent = `${i + 1} / ${list.length}`;
  }
  document.addEventListener("click", (e) => {
    const ph = e.target.closest(".ph");
    if (!ph) return;
    show(ph.dataset.group, +ph.dataset.idx);
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
  });
  const closeLb = () => { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); };
  $(".lb__close").addEventListener("click", closeLb);
  $(".lb__prev").addEventListener("click", () => show(cur.g, cur.i - 1));
  $(".lb__next").addEventListener("click", () => show(cur.g, cur.i + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(cur.g, cur.i - 1);
    if (e.key === "ArrowRight") show(cur.g, cur.i + 1);
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) show(cur.g, cur.i + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* ---------- nhạc nền (nếu có file audio/nhac.mp3) ---------- */
  const bgm = $("#bgm"), mBtn = $("#music");
  bgm.addEventListener("canplay", () => { mBtn.hidden = false; }, { once: true });
  bgm.addEventListener("play", () => mBtn.classList.add("on"));
  bgm.addEventListener("pause", () => mBtn.classList.remove("on"));
  mBtn.addEventListener("click", () => (bgm.paused ? bgm.play() : bgm.pause()));
  let userPaused = false, ducked = false;
  mBtn.addEventListener("click", () => { userPaused = !bgm.paused; });
  function fadeTo(target, ms = 2500) {
    const from = bgm.volume, t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      bgm.volume = from + (target - from) * p;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // video đang phát thì tạm dừng nhạc, xem xong phát lại
  window.__duckMusic = (on) => {
    if (on && !bgm.paused) { ducked = true; bgm.pause(); }
    else if (!on && ducked && !userPaused) { ducked = false; bgm.play().catch(() => {}); }
  };
  function tryMusic() {
    bgm.volume = 0;
    bgm.load();
    bgm.play().then(() => fadeTo(0.55, 4000)).catch(() => {});
  }

  /* ---------- cánh hoa rơi ---------- */
  const cv = $("#petals"), ctx = cv.getContext("2d");
  let W, H, petals = [], running = !reduceMotion;
  const DPR = Math.min(2, devicePixelRatio || 1);
  const colors = ["#e9b8b8", "#f2cfc9", "#dca1a5", "#f6dcd3", "#d9c39b"];
  function resize() { W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR; }
  resize();
  addEventListener("resize", resize);
  function mk(y) {
    return {
      x: Math.random() * W, y: y ?? -20 * DPR,
      r: (5 + Math.random() * 7) * DPR,
      vy: (0.35 + Math.random() * 0.7) * DPR, vx: (Math.random() - 0.5) * 0.5 * DPR,
      a: Math.random() * Math.PI * 2, va: (Math.random() - 0.5) * 0.03,
      sw: Math.random() * Math.PI * 2, c: colors[(Math.random() * colors.length) | 0],
      o: 0.35 + Math.random() * 0.35
    };
  }
  const base = innerWidth < 760 ? 7 : 14;
  function burst(n) { if (running) for (let i = 0; i < n; i++) petals.push(mk(Math.random() * -H * 0.6)); }
  function loop() {
    ctx.clearRect(0, 0, W, H);
    if (petals.length < base && Math.random() < 0.03) petals.push(mk());
    petals = petals.filter((p) => p.y < H + 30 * DPR);
    for (const p of petals) {
      p.sw += 0.02; p.y += p.vy; p.x += p.vx + Math.sin(p.sw) * 0.4 * DPR; p.a += p.va;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = p.o; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (running) requestAnimationFrame(loop);
  }
  document.addEventListener("visibilitychange", () => {
    if (reduceMotion) return;
    running = !document.hidden;
    if (running) requestAnimationFrame(loop);
  });

  /* ---------- mở phong thư đầu trang ---------- */
  $("#openGate").addEventListener("click", (e) => {
    const env = e.currentTarget;
    if (env.classList.contains("open")) return;
    env.classList.add("open");
    $("#gate").classList.add("opened");
    tryMusic();
    const r = env.getBoundingClientRect();
    setTimeout(() => window.Fireworks && Fireworks.start(7000, { x: r.left + r.width / 2, y: r.top + r.height * 0.2 }), 500);
    setTimeout(() => {
      $("#gate").classList.add("gone");
      document.body.classList.remove("locked");
      document.body.classList.add("ready");
      if (running) { burst(innerWidth < 760 ? 18 : 30); requestAnimationFrame(loop); }
      sizeH();
    }, 4200);
    setTimeout(() => $("#gate").remove(), 5600);
  });

  $("#toTop").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
})();
