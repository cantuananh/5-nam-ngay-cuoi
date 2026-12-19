/* Pháo hoa + pháo tim chúc mừng khi mở phong thư */
window.Fireworks = (() => {
  let cv, ctx, W, H, DPR, rockets = [], parts = [], running = false, endAt = 0, nextLaunch = 0, raf;
  const COLORS = ["#c0392b", "#e0566b", "#ff8fa3", "#f4b942", "#d4a24c", "#b23a5a", "#ff6f91", "#f7c6d0", "#e8a33d"];
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const small = () => innerWidth < 760;

  function setup() {
    if (cv) return;
    cv = document.createElement("canvas");
    cv.id = "fx";
    cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    ctx = cv.getContext("2d");
    resize();
    addEventListener("resize", resize);
  }
  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1);
    W = cv.width = innerWidth * DPR;
    H = cv.height = innerHeight * DPR;
  }

  function heartPath(c, x, y, s) {
    c.beginPath();
    c.moveTo(x, y + s * 0.3);
    c.bezierCurveTo(x, y, x - s * 0.5, y - s * 0.1, x - s * 0.5, y + s * 0.3);
    c.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
    c.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
    c.bezierCurveTo(x + s * 0.5, y - s * 0.1, x, y, x, y + s * 0.3);
    c.fill();
  }

  function launch(x, type) {
    const tx = x ?? W * (0.15 + Math.random() * 0.7);
    rockets.push({
      x: tx + (Math.random() - 0.5) * 60 * DPR, y: H + 10 * DPR,
      vx: (Math.random() - 0.5) * 1.2 * DPR,
      vy: -(H / DPR > 700 ? 13.5 + Math.random() * 3 : 10.5 + Math.random() * 2.5) * DPR,
      color: pick(COLORS),
      type: type || (Math.random() < 0.4 ? "heart" : Math.random() < 0.5 ? "ring" : "peony")
    });
  }

  function explode(r) {
    const n = small() ? 46 : 70;
    const c2 = pick(COLORS);
    if (r.type === "heart") {
      const sc = (small() ? 0.26 : 0.42) * DPR;
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        parts.push(p(r.x, r.y, hx * sc, -hy * sc, i % 3 ? r.color : c2, 0.012, false));
      }
    } else {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (r.type === "ring" ? (small() ? 5.2 : 7) : 1 + Math.random() * (small() ? 5 : 7)) * DPR;
        parts.push(p(r.x, r.y, Math.cos(a) * sp, Math.sin(a) * sp, Math.random() < 0.7 ? r.color : c2, 0.014 + Math.random() * 0.01, Math.random() < 0.18));
      }
    }
    // tia lấp lánh ở tâm
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2, sp = Math.random() * 2 * DPR;
      parts.push(p(r.x, r.y, Math.cos(a) * sp, Math.sin(a) * sp, "#fff4d6", 0.03, false));
    }
  }

  function p(x, y, vx, vy, color, decay, heart) {
    return { x, y, vx, vy, color, a: 1, decay, heart, size: (heart ? 7 + Math.random() * 5 : 2.4 + Math.random() * 2) * DPR, g: 0.06 * DPR, f: 0.975 };
  }

  /* những trái tim bay lên từ phong thư */
  function heartFountain(cx, cy, n) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const sp = (4 + Math.random() * 7) * DPR;
      const q = p(cx, cy, Math.cos(a) * sp, Math.sin(a) * sp, pick(COLORS), 0.007 + Math.random() * 0.006, true);
      q.g = 0.09 * DPR; q.f = 0.985; q.size = (8 + Math.random() * 12) * DPR; q.rot = (Math.random() - 0.5) * 0.8;
      parts.push(q);
    }
  }

  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    if (now < endAt && now > nextLaunch) {
      launch();
      if (Math.random() < 0.35) launch();
      nextLaunch = now + 380 + Math.random() * 420;
    }
    rockets = rockets.filter((r) => {
      r.x += r.vx; r.y += r.vy; r.vy += 0.16 * DPR;
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#f4b942";
      ctx.beginPath(); ctx.arc(r.x, r.y, 2.4 * DPR, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.fillRect(r.x - 1 * DPR, r.y, 2 * DPR, 18 * DPR);
      if (r.vy >= -1.2 * DPR) { explode(r); return false; }
      return true;
    });
    parts = parts.filter((q) => {
      q.vx *= q.f; q.vy = q.vy * q.f + q.g; q.x += q.vx; q.y += q.vy; q.a -= q.decay;
      if (q.a <= 0) return false;
      ctx.globalAlpha = Math.max(0, q.a);
      ctx.fillStyle = q.color;
      if (q.heart) {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot || 0);
        heartPath(ctx, 0, -q.size / 2, q.size); ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (0.5 + q.a / 2), 0, Math.PI * 2); ctx.fill();
      }
      return true;
    });
    ctx.globalAlpha = 1;
    if (now < endAt || rockets.length || parts.length) raf = requestAnimationFrame(frame);
    else { running = false; cv.style.display = "none"; }
  }

  return {
    start(duration = 6000, origin) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setup();
      cv.style.display = "block";
      const now = performance.now();
      endAt = Math.max(endAt, now + duration);
      nextLaunch = Math.max(nextLaunch, now + 700);
      const o = origin || { x: innerWidth / 2, y: innerHeight / 2 };
      heartFountain(o.x * DPR, o.y * DPR, small() ? 26 : 40);
      // loạt pháo đầu tiên: tim ở giữa, hai bên là pháo tròn
      setTimeout(() => { launch(W * 0.5, "heart"); }, 150);
      setTimeout(() => { launch(W * 0.22, "ring"); launch(W * 0.78, "peony"); }, 450);
      if (!running) { running = true; raf = requestAnimationFrame(frame); }
    },
    /* bắn tim: chùm tim bay lên từ một điểm + vài pháo tim nổ trên trời */
    hearts(origin, n, shells = 2) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setup();
      cv.style.display = "block";
      const o = origin || { x: innerWidth / 2, y: innerHeight / 2 };
      heartFountain(o.x * DPR, o.y * DPR, n || (small() ? 24 : 36));
      for (let i = 0; i < shells; i++) {
        const x = shells === 1 ? 0.5 : 0.2 + (0.6 * i) / (shells - 1);
        setTimeout(() => launch(W * x, "heart"), 200 + i * 280);
      }
      if (!running) { running = true; raf = requestAnimationFrame(frame); }
    }
  };
})();
