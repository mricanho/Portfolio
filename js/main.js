// Interactions for miguelricano.me. No dependencies.
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];

// Tabs: buttons use data-tab="group-index", panels use data-panel="group-index".
const show = (group, index) => {
  $$(`[data-tab^="${group}-"]`).forEach((b) => {
    const on = b.dataset.tab === `${group}-${index}`;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  });
  $$(`[data-panel^="${group}-"]`).forEach((p) => {
    p.hidden = p.dataset.panel !== `${group}-${index}`;
  });
};

// Hero: tangled threads that calm down as they reach the logo.
const hero = () => {
  const box = $('[data-hero]'),
    cv = $('canvas', box);
  const g = cv.getContext('2d'),
    marks = $$('[data-wave]', box),
    glow = $('[data-glow]', box);
  let flash = 0;

  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const LINES = 11,
    PER = 5,
    NODE = 0.56,
    SEG = 360;
  const ss = (a, b, v) => {
    v = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return v * v * v * (v * (v * 6 - 15) + 10);
  };
  const T = [];
  for (let i = 0; i < LINES * PER; i++)
    T.push({
      line: i % LINES,
      off: Math.floor(i / LINES) - (PER - 1) / 2,
      f: 2.2 + rnd() * 3,
      f2: 4 + rnd() * 4,
      p: rnd() * 6.28,
      p2: rnd() * 6.28,
      ax: 0.03 + rnd() * 0.06,
      ay: 0.07 + rnd() * 0.15,
      y: (rnd() + rnd() - 1) * 0.2,
      w: (rnd() < 0.5 ? -1 : 1) * (0.1 + rnd() * 0.16),
      z: rnd(),
    });
  const dots = [];
  for (let i = 0; i < 16; i++)
    dots.push({ k: Math.floor(rnd() * T.length), s: rnd() * 1.7 - 0.7, v: 0.05 + rnd() * 0.05 });
  let W = 0,
    H = 0,
    L = 0,
    calm = 0,
    want = 0,
    raf = 0,
    last = 0,
    clock = 0,
    seen = true;
  const at = (q, s, t) => {
    const c = (1 - ss(0.27, NODE - 0.015, s)) * (1 - 0.55 * calm);
    const o = ss(NODE + 0.01, 0.86, s);
    // Most chaotic at the left edge, easing continuously towards the logo.
    const s0 = -L / W,
      D = 0.52 - s0,
      x = s - s0,
      xc = Math.min(x, D),
      k = Math.min(1, 1 - xc / D);
    const u = 1.5 * xc - (1.04 * xc * xc) / (2 * D) + 0.46 * (x - xc),
      amp = 0.5 + 0.6 * k,
      jag = k * k;
    const cn = q.f2 * 2.3 * u * 6.283 + q.p * 1.7 + t * q.w * 1.8;
    const an = q.f * u * 6.283 * 1.7 + q.p + t * q.w,
      bn = q.f2 * u * 6.283 + q.p2 - t * q.w * 1.4;
    const gap = Math.min(40, H * 0.062);
    return [
      W * s +
        c *
          W *
          amp *
          (q.ax * Math.cos(an) + q.ax * 0.45 * Math.cos(bn) + q.ax * 0.4 * jag * Math.cos(cn)),
      H / 2 +
        c *
          H *
          (q.y * (0.6 + 0.7 * k) +
            amp *
              (q.ay * Math.sin(an) +
                q.ay * 0.4 * Math.sin(bn) +
                q.ay * 0.38 * jag * Math.sin(cn))) +
        o * (q.line - (LINES - 1) / 2) * gap +
        ((1 - o) * (q.line - (LINES - 1) / 2) * 3.3 + q.off * 0.7 * (1 - ss(0.7, 0.95, s))) *
          (1 - c),
    ];
  };
  const paint = (t, grow) => {
    const d = Math.min(2, window.devicePixelRatio || 1),
      w = box.clientWidth,
      h = box.clientHeight;
    L = box.offsetLeft;
    if (!w || !h) return;
    if (cv.width !== Math.round((w + L) * d) || cv.height !== Math.round(h * d)) {
      cv.width = Math.round((w + L) * d);
      cv.height = Math.round(h * d);
      cv.style.left = -L + 'px';
      cv.style.width = w + L + 'px';
    }
    W = w;
    H = h;
    g.setTransform(d, 0, 0, d, L * d, 0);
    g.clearRect(-L, 0, W + L, H);
    g.globalCompositeOperation = 'lighter';
    g.lineJoin = 'round';
    const halo = g.createRadialGradient(W * NODE, H / 2, 0, W * NODE, H / 2, H * 0.62);
    halo.addColorStop(0, 'rgba(0,250,171,0.17)');
    halo.addColorStop(0.45, 'rgba(0,250,171,0.05)');
    halo.addColorStop(1, 'rgba(0,250,171,0)');
    g.fillStyle = halo;
    g.fillRect(-L, 0, W + L, H);
    const S0 = -L / W,
      far = L > 80;
    const ink = (a, long) => {
      const k = g.createLinearGradient(-L, 0, W, 0);
      (far
        ? long
          ? [
              [S0, '90,150,140', 0.26],
              [S0 * 0.55, '95,175,160', 0.28],
              [0, '110,180,168', 0.34],
            ]
          : [
              [S0 * 0.45, '110,150,148', 0],
              [0, '115,155,152', 0.16],
            ]
        : [[0.17, '120,150,150', 0]]
      )
        .concat([
          [0.25, '120,155,153', far ? 0.36 : 0.14],
          [0.34, '125,165,162', 0.48],
          [0.46, '110,211,208', 0.5],
          [0.52, '70,190,160', 0.34],
          [NODE, '40,200,150', 0.3],
          [0.61, '40,220,165', 0.36],
          [0.72, '40,235,180', 0.6],
          [0.86, '0,250,171', 0.5],
          [1, '0,250,171', 0],
        ])
        .forEach((c) =>
          k.addColorStop(
            Math.min(1, Math.max(0, (c[0] - S0) / (1 - S0))),
            'rgba(' + c[1] + ',' + c[2] * a + ')',
          ),
        );
      return k;
    };
    const inks = [0.4, 0.65, 1].map((a) => ink(a, false)),
      longs = [0.4, 0.65, 1].map((a) => ink(a, true));
    T.forEach((q) => {
      const long = far && q.z > 0.42,
        from = long ? S0 - 0.16 : far ? S0 * 0.45 : 0,
        n = Math.max(2, Math.round(SEG * (1 - from) * grow));
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const p = at(q, from + i / SEG, t);
        if (i) g.lineTo(p[0], p[1]);
        else g.moveTo(p[0], p[1]);
      }
      g.strokeStyle = (long ? longs : inks)[q.z > 0.85 ? 2 : q.z > 0.45 ? 1 : 0];
      g.lineWidth = 0.6 + q.z * 0.8;
      g.stroke();
    });
    if (grow >= 1)
      dots.forEach((b) => {
        const p = at(T[b.k], b.s, t),
          r = b.s > NODE ? 9 : 6,
          a =
            (far && T[b.k].z > 0.42
              ? 0.35 * ss(S0, S0 * 0.7, b.s) + 0.65 * ss(0, 0.3, b.s)
              : far
                ? ss(0, 0.3, b.s)
                : ss(0.16, 0.3, b.s)) *
            (1 - ss(0.86, 1, b.s));
        const k = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
        k.addColorStop(0, 'rgba(235,255,248,' + a + ')');
        k.addColorStop(0.25, 'rgba(0,250,171,' + a * 0.6 + ')');
        k.addColorStop(1, 'rgba(0,250,171,0)');
        g.fillStyle = k;
        g.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
      });
  };
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!seen) return;
    clock += dt;
    calm += (want - calm) * Math.min(1, dt * 2.5);
    dots.forEach((b) => {
      const was = b.s;
      b.s += dt * b.v * (b.s > NODE ? 2.6 : 1);
      if (was < NODE && b.s >= NODE) flash = 1;
      if (b.s > 1) {
        b.s = L > 80 ? -L / W : 0.14;
        b.k = (b.k + 17) % T.length;
      }
    });
    const m = Math.sin(clock * 1.1) * 3.2,
      wv =
        'M0 ' +
        (58 - m) +
        'C16 ' +
        (30 + m * 1.4) +
        ' 34 ' +
        (32 + m) +
        ' 50 40S84 ' +
        (50 - m * 1.4) +
        ' 100 ' +
        (22 + m);
    marks.forEach((el) => el.setAttribute('d', el.dataset.wave === 'cap' ? wv + 'V-20H0Z' : wv));
    flash *= Math.exp(-dt * 2.2);
    if (glow) glow.style.opacity = (0.2 + 0.7 * flash).toFixed(3);
    const e = Math.min(1, clock / 2.4);
    paint(clock, 1 - Math.pow(1 - e, 3));
  };

  box.addEventListener('pointerenter', () => {
    want = 1;
  });
  box.addEventListener('pointerleave', () => {
    want = 0;
  });
  if (still) {
    new ResizeObserver(() => paint(4, 1)).observe(box);
    return;
  }
  raf = requestAnimationFrame(tick);
  new IntersectionObserver((r) => {
    seen = r[r.length - 1].isIntersecting;
  }).observe(box);
};

// Numbers count up the first time they are seen.
const stats = () => {
  if (still) return;
  const b = $('[data-stats]'),
    n = $$('[data-n]', b),
    end = n.map((x) => +x.dataset.n);
  b.classList.add('arm');
  const io = new IntersectionObserver(
    (r) => {
      if (!r.some((x) => x.isIntersecting)) return;
      io.disconnect();
      b.classList.add('on');
      let t0 = 0;
      const go = (t) => {
        t0 = t0 || t;
        const k = Math.min(1, (t - t0) / 1500),
          z = 1 - Math.pow(1 - k, 3);
        n.forEach((x, i) => {
          x.textContent = Math.round(end[i] * z);
        });
        if (k < 1) requestAnimationFrame(go);
      };
      requestAnimationFrame(go);
    },
    { threshold: 0.35 },
  );
  io.observe(b);
};

// Case studies: draggable before/after line.
const cases = () => {
  const box = $('[data-compare]'),
    range = $('.rg', box);
  let raf = 0,
    current = 0;
  // Where the line rests in each case, in units of the 1240 x 474 drawing.
  const REST = [488, 700, 490, 620];
  const set = (v) => {
    box.style.setProperty('--p', v + '%');
    range.value = v;
  };
  const sweep = () => {
    cancelAnimationFrame(raf);
    const W = box.clientWidth,
      H = box.clientHeight,
      z = Math.max(W / 1240, H / 474);
    const end = Math.max(12, Math.min(88, 50 + (((REST[current] - 620) * z) / W) * 100));
    if (still) {
      set(end);
      return;
    }
    let t0 = 0;
    const go = (t) => {
      t0 = t0 || t;
      const k = Math.min(1, Math.max(0, (t - t0 - 500) / 1500));
      set(94 - (94 - end) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(go);
    };
    set(94);
    raf = requestAnimationFrame(go);
  };
  const io = new IntersectionObserver(
    (r) => {
      if (r.some((x) => x.isIntersecting)) {
        io.disconnect();
        sweep();
      }
    },
    { threshold: 0.45 },
  );
  io.observe(box);
  range.addEventListener('input', () => {
    io.disconnect();
    cancelAnimationFrame(raf);
    box.style.setProperty('--p', range.value + '%');
  });
  $$('[data-tab^="case-"]').forEach((b, i) =>
    b.addEventListener('click', () => {
      io.disconnect();
      current = i;
      show('case', i);
      sweep();
    }),
  );
};

// Plain words: advances on its own while visible, stops once someone picks a sentence.
const words = () => {
  const tabs = $$('[data-tab^="word-"]');
  let timer = 0,
    at = 0,
    picked = false;
  tabs.forEach((b, i) =>
    b.addEventListener('click', () => {
      picked = true;
      clearInterval(timer);
      show('word', i);
    }),
  );
  if (still) return;
  new IntersectionObserver(
    (r) => {
      clearInterval(timer);
      if (r[r.length - 1].isIntersecting && !picked)
        timer = setInterval(() => {
          at = (at + 1) % tabs.length;
          show('word', at);
        }, 4200);
    },
    { threshold: 0.3 },
  ).observe($('[data-words]'));
};

// Process: the threads untangle as the visitor scrolls, lighting each stage.
const process = () => {
  const w = $('[data-process]');
  const cv = w.querySelector('.pth'),
    g = cv.getContext('2d'),
    st = [...w.querySelectorAll('.pst')],
    nd = st.map((x) => x.querySelector('.nd'));

  let sd = 7;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const T = Array.from({ length: 24 }, (_, i) => ({
    i,
    c: ['#8FA09A', '#00D797', '#00FAAB'][i % 3],
    a: Array.from({ length: 5 }, () => [
      0.5 + rnd() * 2.6,
      rnd() * 6.3,
      0.35 + rnd() * 0.65,
      0.6 + rnd() * 2.2,
      rnd() * 6.3,
    ]),
    v: 0.05 + rnd() * 0.05,
    o: rnd(),
  }));
  let raf = 0,
    p = 0,
    last = 0,
    seen = false;
  if (!still) w.classList.add('arm');
  const goal = () => {
    const b = w.getBoundingClientRect(),
      h = window.innerHeight;
    if (h > 1800) return 1;
    const tall = cv.clientHeight > 400,
      span = tall ? b.height * 0.85 : h * 0.55;
    return Math.max(0, Math.min(1, (h * 0.86 - b.top - (tall ? 0 : 60)) / span));
  };
  const draw = (t) => {
    const W = cv.clientWidth,
      H = cv.clientHeight,
      d = Math.min(2, window.devicePixelRatio || 1);
    if (!W || !H) return;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) {
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
    }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, W, H);
    const up = H > 400,
      L = up ? H : W,
      mid = up ? 46 : H / 2,
      amp = up ? 30 : 104,
      gap = up ? 0.9 : 1.7,
      along = up ? 34 : 62,
      n = Math.ceil(L / 11);
    const mess = (u) => Math.pow(Math.max(0, Math.min(1, 1 - (u - (1 - p) * 1.05) / 0.68)), 1.25);
    const at = (k, u) => {
      const c = mess(u);
      let y = 0,
        x = 0;
      if (c > 0)
        k.a.forEach((q, j) => {
          const f = q[0] * (up ? 6 : 10) * (0.5 + j * 0.3);
          y += Math.sin(u * f + q[1] + t * 0.00016 * q[3]) * q[2];
          x += Math.cos(u * f * 0.9 + q[4] - t * 0.00012 * q[3]) * q[2];
        });
      const m = mid + (k.i - 11.5) * gap * (1 + c) + y * amp * 0.5 * c,
        l = u * (L + 120) - 60 + x * along * c;
      return up ? [m, l] : [l, m];
    };
    g.lineWidth = 1.3;
    T.forEach((k) => {
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const q = at(k, i / n);
        i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]);
      }
      g.strokeStyle = k.c;
      g.globalAlpha = 0.55;
      g.stroke();
    });
    if (!still)
      T.forEach((k) => {
        if (k.i % 3) return;
        const u = (k.o + t * 0.001 * k.v) % 1,
          q = at(k, u);
        g.globalAlpha = 0.95 * (1 - mess(u));
        g.fillStyle = '#E4FFF6';
        g.beginPath();
        g.arc(q[0], q[1], 2.6, 0, 6.3);
        g.fill();
      });
    g.globalAlpha = 1;
    const o = cv.getBoundingClientRect(),
      z = (up ? o.height / H : o.width / W) || 1;
    nd.forEach((x, i) => {
      const b = x.getBoundingClientRect(),
        u = (up ? b.top + b.height / 2 - o.top : b.left + b.width / 2 - o.left) / z / L;
      if (still || p >= Math.min(0.97, 0.12 + u * 0.95)) st[i].classList.add('on');
    });
  };
  const tick = (t) => {
    const k = Math.min(60, t - (last || t));
    last = t;
    const e = goal();
    p += Math.max(-0.0009 * k, Math.min(0.00045 * k, (e - p) * 0.006 * k));
    draw(t);
    raf = seen ? requestAnimationFrame(tick) : 0;
  };
  if (still) {
    p = 1;
    draw(0);
  }
  const io = new IntersectionObserver((r) => {
    seen = r[r.length - 1].isIntersecting;
    if (seen && !raf && !still) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  });
  io.observe(w);
  const ro = new ResizeObserver(() => {
    if (still || !raf) draw(0);
  });
  ro.observe(w);
};

// Contact: remembers the chosen problem and sends the brief through Formspree.
const contact = () => {
  const form = $('[data-contact]'),
    needs = $$('[data-need]', form),
    picked = $('[data-picked]', form);
  let said = '';
  const choose = (need) =>
    needs.forEach((b) => {
      const on = b.dataset.need === need;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  needs.forEach((b) => b.addEventListener('click', () => choose(b.dataset.need)));
  $$('[data-pick]').forEach((a) =>
    a.addEventListener('click', () => {
      said = a.dataset.said;
      choose(a.dataset.pick);
      $('[data-picked-text]', picked).textContent = said;
      picked.hidden = false;
    }),
  );
  const status = $('[data-status]', form),
    button = $('[type="submit"]', form),
    label = button.textContent;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    const data = new FormData(form),
      need = $('.need.on', form).dataset.need;
    data.set('need', need);
    if (said) data.set('problem', said);
    data.set('_subject', `Project brief: ${need}`);
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = '';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`Form service answered ${res.status}`);
      form.reset();
      said = '';
      picked.hidden = true;
      choose(needs[0].dataset.need);
      status.textContent = 'Got it, thank you. I’ll reply in less than 12 hours.';
    } catch {
      status.textContent =
        'That didn’t send. Please try again, or write to mricanho@gmail.com. Your text is still here.';
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
};

// Footer: keeps the copyright year current.
$('[data-year]').textContent = new Date().getFullYear();
$$('[data-tab^="pain-"]').forEach((b, i) => b.addEventListener('click', () => show('pain', i)));
[hero, stats, cases, words, process, contact].forEach((start) => start());
