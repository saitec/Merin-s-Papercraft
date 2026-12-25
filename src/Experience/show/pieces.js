import * as THREE from "three";
import { view } from "../realism/view";
import { C, at, blob, card, cut, disc, ease, entrance, group, hinge, label, poly, slab, spring, star } from "./cut";

// The paper moments, one per stop. Every number is in widths of the card it plays beside:
// x right, y up, z out into the room, from the middle of the card. Each returns what to do t
// seconds after the camera lands. They only tell what Merin's own story says.

const TAU = Math.PI * 2;
// true on the one frame where t passes `when`
const passes = (o, key, t, when) => {
  const was = o[key] ?? 0;
  o[key] = t;
  return t >= when && was < when && t - was < 0.5;
};

const car = (paint, trim) => {
  const wheel = () => group(cut(disc(0.026), C.ink, -0.012, 0.024), cut(disc(0.013), C.silver, 0.012, 0.003), cut(slab(0.02, 0.004, 0.001), C.ink, 0.015, 0.002));
  const wheels = [-0.075, 0.08].flatMap((x) => [at(wheel(), x, 0.026, 0.034), at(wheel(), x, 0.026, -0.034)]);
  const g = group(
    cut(poly([[-0.12, 0.018], [0.135, 0.014], [0.16, 0.022], [0.05, 0.05], [0.0, 0.058], [-0.05, 0.075], [-0.115, 0.05]]), paint, -0.018, 0.036),
    cut(poly([[-0.08, 0.02], [0.04, 0.018], [0.03, 0.04], [-0.07, 0.046]]), trim, 0.018, 0.012),
    cut(poly([[-0.14, 0.085], [-0.095, 0.082], [-0.095, 0.092], [-0.14, 0.095]]), trim, -0.034, 0.068),
    cut(slab(0.006, 0.05, 0.001, -0.12, 0.062), trim, -0.03, 0.004),
    cut(slab(0.006, 0.05, 0.001, -0.12, 0.062), trim, 0.026, 0.004),
    cut(slab(0.044, 0.006, 0.001, 0.16, 0.014), trim, -0.044, 0.088),
    cut(disc(0.014, -0.004, 0.066), C.cream, -0.008, 0.016),
    ...wheels,
  );
  g.userData.wheels = wheels;
  return g;
};
const spin = (c, a) => c.userData.wheels.forEach((w) => (w.rotation.z = -a));

const rocket = () => {
  const body = () => blob([[0, 0.3], [0.022, 0.24], [0.026, 0.16], [0.026, 0.02], [0, 0.014], [-0.026, 0.02], [-0.026, 0.16], [-0.022, 0.24]], 0.4);
  const face = (r) => {
    const g = group(cut(body(), C.cream, -0.005, 0.01), cut(poly([[-0.0215, 0.236], [0.0215, 0.236], [0, 0.296]]), C.red, 0.005, 0.003), cut(slab(0.052, 0.014, 0.001, 0, 0.17), C.red, 0.005, 0.003), cut(slab(0.052, 0.014, 0.001, 0, 0.06), C.navy, 0.005, 0.003));
    g.rotation.y = r;
    return g;
  };
  const fin = (s) => cut(poly([[s * 0.024, 0.09], [s * 0.062, 0.02], [s * 0.062, -0.004], [s * 0.024, 0.02]]), C.red, -0.004, 0.008);
  const flame = group(cut(blob([[0, -0.11], [0.022, -0.03], [0.013, 0.01], [-0.013, 0.01], [-0.022, -0.03]]), C.orange, -0.004, 0.008, { glow: 1 }), cut(blob([[0, -0.07], [0.012, -0.02], [0.006, 0.01], [-0.006, 0.01], [-0.012, -0.02]]), C.gold, 0.004, 0.005, { glow: 1.4 }));
  const g = group(face(0), face(Math.PI / 2), fin(1), fin(-1), flame);
  g.userData.flame = flame;
  return g;
};

const about = () => {
  const r = rocket();
  const puffs = Array.from({ length: 14 }, (_, i) => cut(disc(0.03 + (i % 4) * 0.008), i % 3 ? C.cream : C.silver, 0, 0.007));
  const pad = cut(slab(0.16, 0.018), C.brown, -0.03, 0.06);
  const g = group(r, pad, ...puffs);
  at(g, 0.475, -0.345, 0.1);
  return {
    g,
    spark: [0.475, -0.3, 0.2],
    run(t) {
      const back = t > 6.2; // the launch is over: it flies home and lands beside the text
      const T = back ? 0 : t;
      at(g, back ? 0.475 : 0.3, back ? -0.345 : -0.46, back ? 0.1 : 0.16).scale.setScalar(back ? 1 : 2.3);
      hinge(pad, back ? 1 : spring(t));
      const f = r.userData.flame;
      if (back) {
        r.visible = true;
        r.rotation.x = 0;
        const k = Math.min(1, (t - 6.2) / 1.7);
        r.position.set(0, 0.012 + 1.05 * (1 - k) ** 2, 0);
        f.visible = k < 1;
        f.scale.y = 0.8 + 0.25 * Math.sin(t * 43);
      } else {
        const up = Math.max(0, T - 1.7);
        hinge(r, spring(T - 0.1));
        r.position.y = 0.012 + 0.2 * up * up;
        r.position.x = T > 1 && T < 2.4 ? Math.sin(T * 70) * 0.002 : 0;
        r.visible &&= r.position.y < 0.9;
        f.visible = T > 1;
        f.scale.y = (0.8 + 0.35 * Math.sin(t * 43)) * Math.min(1, (T - 1) * 2);
        if (T > 1 && T < 3) view.shake = Math.max(view.shake, 0.5);
      }
      puffs.forEach((p, i) => {
        const a = T - 1.15 - i * 0.07;
        const k = ease(a / 0.9) * (1 - ease((a - 1.5) / 1.4));
        p.visible = a > 0 && k > 0.01;
        const s = i % 2 ? 1 : -1;
        p.scale.setScalar(k);
        const up2 = i > 8 ? (i - 8) * 0.05 : 0;
        p.position.set(s * (0.03 + (i % 5) * 0.028) * ease(a) * (up2 ? 0.4 : 1.3), 0.02 + up2 + (i % 3) * 0.016, 0.03 + (i % 4) * 0.012);
        p.rotation.z = i + a * 0.4;
      });
      this.glow = (T > 1 && T < 4) || (back && t < 7.9) ? 1 : 0;
      return t < 8.4;
    },
  };
};

// hills, noodles, sneakers, a chequered flag, a spy's sunglasses
const sneaker = (main, sole = C.cream) =>
  group(
    cut(blob([[-0.1, 0.0], [0.09, 0.0], [0.115, 0.012], [0.1, 0.024], [-0.1, 0.024], [-0.112, 0.012]], 0.3), sole, -0.02, 0.04),
    cut(blob([[-0.1, 0.022], [0.1, 0.022], [0.098, 0.044], [0.05, 0.06], [0.005, 0.098], [-0.035, 0.098], [-0.06, 0.082], [-0.1, 0.1], [-0.106, 0.06]], 0.35), main, -0.014, 0.028),
    cut(blob([[-0.1, 0.024], [-0.05, 0.024], [-0.05, 0.05], [-0.1, 0.062]], 0.3), C.ink, 0.014, 0.004),
    ...[0, 1, 2, 3].map((i) => {
      const l = cut(slab(0.026, 0.006, 0.002), C.cream, 0.014, 0.005);
      l.position.set(0.012 + i * 0.013, 0.084 - i * 0.0095, 0);
      l.rotation.z = 0.9;
      return l;
    }),
  );
const flag = () => {
  const sq = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) sq.push(cut(slab(0.0202, 0.0202, 0.0001, 0.012 + i * 0.02, 0.09 + j * 0.02), (i + j) % 2 ? C.ink : C.cream, 0, 0.005));
  return group(cut(slab(0.006, 0.17, 0.002, 0, 0.085), C.brown, -0.002, 0.009), ...sq);
};
const favs = () => {
  const hills = group(cut(blob([[-0.1, 0], [-0.05, 0.085], [0.0, 0.04], [0.05, 0.1], [0.1, 0]], 0.4), C.sky, 0), cut(blob([[-0.1, 0], [-0.03, 0.05], [0.03, 0.03], [0.07, 0.055], [0.1, 0]], 0.4), C.green, 0.014), cut(disc(0.018, 0.0, 0.105), C.gold, -0.006, 0.005));
  const bowl = group(
    ...[-0.03, 0, 0.03].map((x) => cut(blob([[x - 0.024, 0.045], [x, 0.082], [x + 0.024, 0.045]]), C.gold, 0)),
    cut(new THREE.Shape().absarc(0, 0.055, 0.06, Math.PI, TAU), C.red, 0.01),
    ...[0.1, 0.2].map((r, i) => {
      const s = cut(slab(0.15, 0.005, 0.001), C.brown, 0.02 + i * 0.006, 0.005);
      s.position.set(0.03, 0.088, 0);
      s.rotation.z = 0.5 + r;
      return s;
    }),
  );
  const shades = group(cut(blob([[-0.075, 0.03], [-0.012, 0.03], [-0.02, -0.01], [-0.062, -0.012]], 0.35), C.ink, 0), cut(blob([[0.075, 0.03], [0.012, 0.03], [0.02, -0.01], [0.062, -0.012]], 0.35), C.ink, 0), cut(slab(0.03, 0.008, 0.002, 0, 0.026), C.ink, 0));
  shades.position.y = 0.02;
  const all = [flag(), hills, bowl, sneaker(C.pink), group(shades)];
  // beside the five lines they belong to
  all.forEach((o, i) => at(o, 0.46 - (i ? 0 : 0.03), 0.078 - i * 0.076, 0.05).scale.setScalar(i ? 0.66 : 0.44));
  return {
    g: group(...all),
    run(t) {
      all.forEach((o, i) => {
        hinge(o, spring(t - 0.2 - i * 0.22));
        o.rotation.z = Math.sin(t * 1.1 + i) * 0.03;
      });
      return t < 2.4;
    },
  };
};

// thirteen years, thirteen flags
const years = () => {
  const cols = [C.red, C.gold, C.teal, C.pink, C.navy];
  const y = (x) => 0.33 + 0.5 * (x + 0.11) ** 2;
  const flags = Array.from({ length: 13 }, (_, i) => {
    const x = -0.42 + i * 0.058;
    const tag = label(String(i + 1), 0.036, 0.036, { bg: cols[i % 5], ink: C.cream, size: 0.8 });
    const f = group(cut(poly([[-0.034, 0], [0.034, 0], [0, -0.085]]), cols[i % 5], 0), at(tag, 0, -0.024, 0.004));
    f.scale.setScalar(0.78);
    return at(f, x, y(x), 0.06 + x * x * 0.5);
  });
  const line = new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) => -0.478 + i * 0.058).map((x) => new THREE.Vector3(x, y(x), 0.06 + x * x * 0.5)));
  const string = new THREE.Mesh(new THREE.TubeGeometry(line, 60, 0.0025, 6), card(C.cream));
  return {
    g: group(string, ...flags),
    run(t) {
      flags.forEach((f, i) => {
        const k = spring(t - 0.15 - i * 0.09);
        f.visible = k > 0.02;
        f.rotation.x = -(1 - k) * 2.2 + Math.sin(t * 1.6 + i * 0.7) * 0.07;
      });
      return t < 2.4;
    },
  };
};

const loop = () => {
  const cars = [car(C.red, C.cream), car(C.silver, C.teal), car(C.navy, C.red), car(C.cream, C.navy)];
  cars.forEach((c) => c.scale.setScalar(1.45));
  const g = group(...cars);
  at(g, 0, -0.31, 0.22);
  return {
    g,
    run(t) {
      cars.forEach((c, i) => {
        // they swap places every lap
        const T = t * 0.42 - i * 0.2 + Math.sin(t * 0.7 + i * 2.1) * 0.07;
        const x = ((((T % 1.9) + 1.9) % 1.9) - 0.95) * 1.0;
        c.visible = T > 0;
        c.position.set(x, Math.abs(Math.sin(t * 21 + i)) * 0.002, (i % 2) * 0.1);
        c.rotation.z = Math.sin(t * 17 + i) * 0.006;
        spin(c, x / 0.038);
      });
      return true;
    },
  };
};

const propah = () => {
  const cup = group(
    cut(slab(0.09, 0.022, 0.003, 0, 0.011), C.ink, -0.02, 0.04),
    cut(slab(0.018, 0.05, 0.002, 0, 0.042), C.gold, -0.008, 0.016),
    cut(new THREE.Shape([...Array(9)].map((_, i) => new THREE.Vector2(Math.cos((i / 8) * Math.PI) * 0.055, 0.12 - Math.sin((i / 8) * Math.PI) * 0.062))), C.gold, -0.012, 0.024),
    cut(slab(0.124, 0.014, 0.004, 0, 0.125), C.gold, -0.015, 0.03),
    ...[1, -1].map((s) => {
      const ring = disc(0.024, s * 0.062, 0.1);
      ring.holes.push(disc(0.014, s * 0.062, 0.1));
      return cut(ring, C.gold, -0.004, 0.008);
    }),
  );
  const s = cut(star(0.022), C.cream, 0.014, 0.005);
  s.position.y = 0.096;
  cup.add(s);
  const stars = Array.from({ length: 9 }, (_, i) => cut(star(0.014 + (i % 3) * 0.004), [C.gold, C.pink, C.cream][i % 3], 0, 0.005));
  return {
    g: group(cup, ...stars),
    run(t) {
      entrance(cup, t - 0.1, [-0.02, -0.26, 3.3], [0.27, -0.21, 1.4]);
      if (passes(this, "a", t, 0.35)) this.hit = [-0.02, 0.05, 0.2, 34];
      stars.forEach((q, i) => {
        const a = t - 0.75;
        const th = (i / 9) * Math.PI * 1.2 - 0.3;
        const d = 0.17 * (1 - Math.exp(-4 * Math.max(0, a)));
        q.visible = a > 0 && a < 3;
        q.position.set(0.27 + Math.cos(th) * d, -0.09 + Math.sin(th) * d - 0.05 * a * a, 0.07);
        q.rotation.z = i + a * 3;
        q.rotation.y = a * 4;
      });
      return t < 4;
    },
  };
};
const gully = () => {
  const splats = [C.gold, C.teal, C.pink].map((c, i) => cut(blob(Array.from({ length: 11 }, (_, k) => [Math.cos((k / 11) * TAU) * (0.05 + ((k * 7 + i * 3) % 5) * 0.011), Math.sin((k / 11) * TAU) * (0.05 + ((k * 5 + i) % 4) * 0.012)])), c, 0, 0.004));
  splats.forEach((s, i) => at(s, 0.2 + i * 0.09, -0.1 + (i % 2) * 0.06, 0.008 + i * 0.005));
  const shoe = sneaker(C.navy);
  shoe.scale.setScalar(1.25);
  return {
    g: group(shoe, ...splats),
    run(t) {
      // it lands on the card like it means it, then hops aside
      const fall = Math.min(1, t / 0.32);
      if (fall < 1) {
        shoe.visible = t > 0;
        at(shoe, -0.02, -0.2 + 1.1 * (1 - fall * fall), 0.12).scale.setScalar(4);
        shoe.rotation.z = 0.5 * (1 - fall);
        shoe.rotation.x = 0;
      } else {
        if (passes(this, "a", t, 0.32)) {
          view.shake = 1.6;
          this.hit = [-0.02, -0.18, 0.2, 40];
        }
        const k = ease((t - 1.1) / 0.6);
        shoe.visible = true;
        shoe.rotation.x = 0;
        const squash = Math.exp(-(t - 0.32) * 7) * Math.cos((t - 0.32) * 22) * 0.28;
        at(shoe, -0.02 + 0.29 * k, -0.2 + 0.02 * k + Math.sin(k * Math.PI) * 0.14, 0.12 - 0.05 * k);
        shoe.scale.setScalar(4 - 2.6 * k);
        shoe.scale.y *= 1 - squash;
        shoe.rotation.z = -Math.sin(k * Math.PI) * 0.5;
      }
      splats.forEach((s, i) => s.scale.setScalar(Math.max(0.001, spring(t - 1.6 - i * 0.16))));
      return t < 3;
    },
  };
};
// average daily sales units, before and after: drawn to scale, 1 to 1.52
const enpointe = () => {
  const sheets = (n, col, x) => Array.from({ length: n }, (_, i) => at(cut(slab(0.085, 0.0092, 0.001), i % 2 ? col : C.cream, -0.03, 0.06), x + Math.sin(i * 5) * 0.002, -0.21 + i * 0.01, 0.05));
  const a = sheets(13, C.sky, 0.18);
  const b = sheets(20, C.red, 0.31);
  const tag = label("+52%", 0.11, 0.046, { bg: C.gold, size: 0.74 });
  at(tag, 0.31, -0.21 + 20 * 0.01 + 0.03, 0.08);
  const all = group(...a, ...b, tag);
  at(all, -0.08, 0.02).scale.setScalar(1.3);
  return {
    g: all,
    run(t) {
      [a, b].forEach((q, k) =>
        q.forEach((s, i) => {
          const u = t - 0.25 - k * 0.45 - i * 0.045;
          s.visible = u > 0;
          s.position.y = -0.21 + i * 0.01 + 0.28 * Math.max(0, 1 - u * 5) ** 2;
          s.rotation.z = 0.5 * Math.max(0, 1 - u * 4);
        }),
      );
      tag.scale.setScalar(Math.max(0.001, spring(t - 1.75)) * (1 + 2.2 * (1 - ease((t - 2.5) / 0.5))));
      tag.position.x = 0.31 - 0.27 * (1 - ease((t - 2.5) / 0.5));
      if (passes(this, "a", t, 1.85)) this.hit = [0.3, 0.1, 0.2, 30];
      return t < 3.4;
    },
  };
};

// the eight launch partners named in the story, flipping up like a departures board
const ai = () => {
  const names = ["Cursor", "Cognition", "Cline", "Vercel", "OpenRouter", "OpenCode", "fal", "Cloudflare"];
  const cols = [C.cream, C.sky, C.gold, C.pink];
  const tags = names.map((n, i) => {
    const pivot = group(at(label(n, 0.2, 0.062, { bg: cols[(i + (i >> 2)) % 4], size: 0.6 }), 0, 0.031));
    return at(pivot, -0.345 + (i % 4) * 0.23, -0.27 - (i >> 2) * 0.074, 0.16);
  });
  return {
    g: group(...tags),
    run(t) {
      tags.forEach((o, i) => hinge(o, spring(t - 0.3 - i * 0.12)));
      return t < 2.6;
    },
  };
};

// steep decline, then double-digit growth
const client = () => {
  const strip = (x0, y0, x1, y1, col, head) => {
    const L = Math.hypot(x1 - x0, y1 - y0);
    const pts = head ? [[0, -0.022], [L - 0.08, -0.022], [L - 0.08, -0.06], [L, 0], [L - 0.08, 0.06], [L - 0.08, 0.022], [0, 0.022]] : [[0, -0.022], [L, -0.022], [L, 0.022], [0, 0.022]];
    const g = group(cut(poly(pts), col, 0));
    g.position.set(x0, y0, head ? 0.06 : 0.05);
    g.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    return g;
  };
  const down = strip(-0.18, -0.12, 0.08, -0.24, C.red);
  const up = strip(0.075, -0.245, 0.47, -0.02, C.green, true);
  return {
    g: group(down, up),
    run(t) {
      down.scale.x = Math.max(0.001, ease((t - 0.3) / 0.5));
      up.scale.x = Math.max(0.001, spring((t - 0.95) * 0.9));
      return t < 2.6;
    },
  };
};

// one lantern for each of the 19 partners that went live on day one
const launches = () => {
  const cols = [C.red, C.gold, C.orange, C.pink];
  const all = Array.from({ length: 19 }, (_, i) => {
    const g = group(
      cut(blob([[0, 0.034], [0.028, 0.022], [0.031, 0], [0.028, -0.022], [0, -0.034], [-0.028, -0.022], [-0.031, 0], [-0.028, 0.022]], 0.4), cols[i % 4], -0.012, 0.024, { glow: 0.8 }),
      cut(slab(0.034, 0.007, 0.001, 0, 0.035), C.ink, -0.01, 0.02),
      cut(slab(0.034, 0.007, 0.001, 0, -0.035), C.ink, -0.01, 0.02),
      ...[-0.014, 0, 0.014].map((x) => cut(slab(0.002, 0.056, 0.0005, x, 0), C.cream, 0.012, 0.002)),
    );
    g.scale.setScalar(0.84);
    g.userData.home = [0.1 + (i % 5) * 0.068 + (Math.floor(i / 5) % 2) * 0.034, 0.17 + Math.floor(i / 5) * 0.067 + ((i * 37) % 5) * 0.004];
    return g;
  });
  return {
    g: group(...all),
    spark: [0.25, 0.3, 0.3],
    glow: 0.7,
    run(t) {
      all.forEach((o, i) => {
        const u = t - 0.2 - i * 0.13;
        const k = ease(u / 2.6);
        const [hx, hy] = o.userData.home;
        o.visible = u > 0;
        o.position.set(hx + Math.sin(u * 1.3 + i) * 0.05 * (1 - k) + Math.sin(t * 0.5 + i) * 0.004, -0.55 + (hy + 0.55) * k + Math.sin(t * 0.8 + i * 1.7) * 0.005, 0.1 + (1 - k) * 0.5);
        o.scale.setScalar(0.84 + (1 - k) * 1.5);
        o.rotation.z = Math.sin(t * 0.9 + i) * 0.06;
      });
      // and a round of paper fireworks for the launch
      [[-0.3, 3.3], [0.12, 3.9], [-0.08, 3.6], [0.32, 3.4], [-0.36, 3.9]].forEach((r, i) => passes(this, `r${i}`, t, 2.2 + i * 0.42) && (this.rockets = [...(this.rockets || []), r]));
      return t < 5.4;
    },
  };
};

const schumi = () => {
  const c = car(C.red, C.cream);
  c.scale.setScalar(2.1);
  const f = flag();
  f.scale.setScalar(1.5);
  at(f, 0.44, -0.4, 0.06);
  return {
    g: group(c, f),
    run(t) {
      const a = t * 1.5 + Math.PI;
      c.position.set(Math.cos(a) * 0.42, -0.36, 0.3 + Math.sin(a) * 0.2);
      c.rotation.y = Math.atan2(-Math.cos(a) * 0.2, -Math.sin(a) * 0.5);
      spin(c, t * 40);
      hinge(f, spring(t - 0.3));
      f.rotation.z = Math.sin(t * 5) * 0.12;
      return true;
    },
  };
};

const idea = () => {
  const bulb = group(
    cut(slab(0.003, 0.9, 0.0005, 0, 0.52), C.ink, -0.0015, 0.003),
    cut(slab(0.036, 0.036, 0.004, 0, 0.052), C.silver, -0.012, 0.024),
    cut(blob([[-0.018, 0.034], [0.018, 0.034], [0.05, -0.02], [0.034, -0.062], [0, -0.076], [-0.034, -0.062], [-0.05, -0.02]], 0.45), C.gold, -0.009, 0.018, { glow: 1.5 }),
    ...[-0.009, 0.009].map((x) => cut(slab(0.003, 0.034, 0.001, x, 0.018), C.orange, 0.009, 0.003)),
    cut(star(0.017, 8, 0.6), C.cream, 0.009, 0.004, { glow: 2 }).translateY(-0.012),
  );
  const g = group(bulb);
  at(g, 0.42, 0.3, 0.12);
  bulb.position.y = -0.0;
  return {
    g,
    spark: [0.42, 0.27, 0.24],
    glow: 0,
    run(t) {
      entrance(g, t, [-0.02, 0.14, 3.2], [0.42, 0.3, 1.25], 1.7, 0.12);
      g.rotation.x = 0;
      if (passes(this, "a", t, 1.5)) this.hit = [-0.02, 0.05, 0.25, 26];
      g.rotation.z = Math.sin(t * 2.1) * 0.16 * Math.exp(-t * 0.25);
      this.glow = t < 0.9 ? 0 : t < 1.5 ? (Math.sin(t * 60) > 0 ? 1 : 0.1) : 1;
      return t < 6;
    },
  };
};

export const PIECES = { about, favs, years, loop, propah, gully, enpointe, ai, client, launches, schumi, classifieds: idea };
