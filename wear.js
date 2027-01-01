// What each runner wears and carries: real cloth patterns, hats and props, all built from code. cast.js says who they are; art.js draws the body.
const WEAR = (() => {
  const W = {};
  // Called by art.js while it builds a person. Returns hook(part, batch, group, side)
  function parts(k, kit) {
    const w = W[k.wear], off = k.off || {}, sets = w ? ['hair', 'clothes', 'hat', 'props'].filter(q => w[q] && !off[q]).map(q => w[q]) : [];
    const shared = new Set([...Object.values(kit.G), ...Object.values(kit.geo)]);
    const tool = (b, group, side) => {
      const t = { f: kit.f, d: kit.d, few: kit.few, k, side, T: kit.G, ...kit.geo, turn: kit.turn, group,
        add: (geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => b.add(geo, col, x, y, z, rx, ry, rz, sx, sy, sz),
        ring: (col, r, th, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, arc = 6.2832) => b.add(new THREE.TorusGeometry(r, th, kit.few ? 5 : 7, kit.few ? 12 : 20, arc), col, x, y, z, rx, ry, rz, sx, sy, sz),
        rod: (col, x0, y0, z0, x1, y1, z1, r, r1 = r) => { const a = new THREE.Vector3(x0, y0, -z0), c = new THREE.Vector3(x1, y1, -z1), v = c.clone().sub(a), g = new THREE.CylinderGeometry(r1, r, v.length(), kit.few ? 6 : 9), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())); return b.add(g, col, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, e.x, e.y, e.z); },
        rope: (col, pts, r) => { for (let i = 1; i < pts.length; i++) t.rod(col, ...pts[i - 1], ...pts[i], r); },
        paint: (geo, w0, h0, draw, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, opt = {}) => {
          const c = document.createElement('canvas'), q = kit.few ? .5 : 1; c.width = w0 * q; c.height = h0 * q; const g = c.getContext('2d'); g.scale(q, q); draw(g, w0, h0); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
          const m = new THREE.Mesh(geo, kit.matte({ map: tex, side: opt.both ? THREE.DoubleSide : THREE.FrontSide, transparent: !!opt.clear, alphaTest: opt.cut ? .5 : 0 })); m.position.set(x, y, -z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.castShadow = true; m.userData.ink = tex; if (!shared.has(geo)) geo.userData.own = true; group.add(m); return m; }
      }; return t; };
    const hook = (part, b, group, side) => { for (const s of sets) if (s[part]) s[part](tool(b, group, side)); };
    hook.has = part => sets.some(s => s[part]); hook.tailAt = (w && w.tailAt) || [0, 1.3, -.17]; return hook;
  }
  // Lolo Ambo, retired jeepney driver: hibiscus shirt, flat cap with a pin, striped towel, white moustache, a full jeepney signboard on his back, his old steering wheel in hand
  W.ambo = (() => {
    const YL = '#ffc93a', RD = '#e0262e', GN = '#1f8a4c', TQ = '#12a7a0', CR = '#fff6e0', CH = '#dde6ec', CD = '#9fb0bb', BR = '#5b3a24', NV = '#1c3f8f';
    const PR = [[.78, .212], [.86, .203], [.94, .194], [1.05, .187], [1.18, .197], [1.29, .214], [1.36, .199], [1.412, .124], [1.44, .08]];
    const R = y => { let i = 1; while (i < PR.length - 1 && PR[i][0] < y) i++; const [a, p] = PR[i - 1], [b, q] = PR[i]; return p + (q - p) * (y - a) / (b - a); };
    const wrap = (f, d, y0, y1, seg, rows) => { // left half of the picture = back, right half = front
      const P = [], N = [], U = [], I = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
        const h = i < seg / 2 ? 0 : 1, v = i === seg ? 1 : (i / seg * 2) % 1, a = -Math.PI / 2 + i / seg * Math.PI * 2, y = y0 + (y1 - y0) * j / rows, r = R(y), e = (R(y + .01) - R(y - .01)) / .02, l = v * 2 - 1, s = .8 * Math.sin(l * Math.PI / 2) + .2 * l;
        const n = new THREE.Vector3(Math.sin(a) / f, -e, Math.cos(a) / d).normalize(); P.push(Math.sin(a) * r * f, y, Math.cos(a) * r * d); N.push(n.x, n.y, n.z); U.push(i === seg ? 1 : (h + (s + 1) / 2) / 2, j / rows);
        if (i < seg && j < rows) { const q = j * (seg + 1) + i, w = q + seg + 1; I.push(q, q + 1, w + 1, q, w + 1, w); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
    };
    const tube = (t, col, pts, r, n = 18, m = 7) => t.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, -z))), t.few ? 8 : n, r, t.few ? 5 : m), col);
    const leaf = (g, x, y, a, l, w, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -w, l, 0); g.quadraticCurveTo(l * .5, w, 0, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(3, 0); g.lineTo(l * .85, 0); g.stroke(); g.restore(); };
    const gumamela = (g, x, y, r, a, c, c2) => { g.save(); g.translate(x, y); g.scale(.72, 1); g.rotate(a); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.2566); g.fillStyle = c; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .25, -r * .62, r * .8, -r * .66, r, -r * .12); g.bezierCurveTo(r * .98, r * .1, r * 1.02, r * .3, r * .8, r * .42); g.bezierCurveTo(r * .5, r * .48, r * .2, r * .25, 0, 0); g.fill(); g.stroke(); g.fillStyle = c2; g.beginPath(); g.ellipse(r * .25, 0, r * .25, r * .1, 0, 0, 7); g.fill(); g.restore(); } g.strokeStyle = '#ffe98a'; g.lineWidth = r * .11; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .35, -r * .25, r * .72, -r * .3); g.stroke(); g.fillStyle = '#ff9d1e'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(r * (.52 + i * .09), -r * (.34 - (i % 2) * .12), r * .07, 0, 7); g.fill(); } g.restore(); };
    return {
      look: { top: YL, bot: '#8a6a4a', trim: BR, kind: 'pants', sleeve: 1, shoes: 'own', mus: 0, face: { jaw: 1.02, nose: 1.3, brow: 1.9, browy: .012, browc: '#f4f1ea', tilt: -.12, smile: 1.25, cheek: '#c07a55' } },
      hair: { body(t) { // white walrus moustache, wire glasses, smile lines
        for (const s of [-1, 1]) { t.add(t.SMOOTH, '#fbf9f3', s * .03, 1.561, .168, 0, 0, s * .25, .037, .019, .02); t.add(t.BALL, '#fbf9f3', s * .064, 1.55, .155, 0, s * .5, s * .75, .024, .011, .012); t.add(t.LOWM, '#fbf9f3', s * .083, 1.56, .145, 0, 0, s * -.5, .012, .008, .009);
          t.ring('#3a2b24', .039, .0048, s * .057, 1.626, .172, 0, 0, 0, 1, .92, 1); t.rod('#3a2b24', s * .095, 1.634, .17, s * .155, 1.636, .02, .0042);
          t.add(t.BALL, '#f4f1ea', s * .15, 1.58, .03, 0, 0, 0, .014, .05, .03); }
        t.rod('#3a2b24', -.02, 1.632, .176, .02, 1.632, .176, .0042); } },
      clothes: {
        body(t) {
          const few = t.few, f = t.f;
          t.paint(wrap(f, t.d * 1.12, .78, 1.425, few ? 20 : 30, few ? 7 : 11), 512, 512, (g, w, h) => {
            g.fillStyle = YL; g.fillRect(0, 0, w, h); g.fillStyle = '#ffdb72'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 137) % 512, (i * 89) % 512, 9, 0, 7); g.fill(); }
            const F = [[60, 130, 52, 0], [196, 210, 56, .6], [84, 330, 60, 1.1], [214, 440, 54, .2], [128, 60, 40, .9], [0, 245, 46, .5], [512, 245, 46, .5], [256, 330, 48, .9], [256, 90, 44, .1], [318, 185, 54, .3], [450, 130, 50, 1], [326, 400, 58, .8], [452, 330, 58, 0], [40, 470, 46, .4], [420, 480, 46, 1.2], [140, 480, 34, 0], [512, 470, 40, .2], [0, 470, 40, .2]];
            F.forEach(([x, y, r], i) => { for (const a of [.5, 2.2, 4.1]) leaf(g, x, y, a + i, r * 1.55, r * .36, i % 2 ? GN : '#2fae6a'); }); F.forEach(([x, y, r, a], i) => gumamela(g, x, y, r, a, i % 3 === 1 ? '#ffffff' : i % 3 ? '#ff5a7a' : RD, i % 3 === 1 ? '#ff5a7a' : '#8f0f22'));
            g.fillStyle = '#fff'; g.beginPath(); g.moveTo(352, 0); g.lineTo(416, 0); g.lineTo(384, 128); g.fill(); // undershirt in the open neck
            g.strokeStyle = '#b57a10'; g.lineWidth = 4; g.beginPath(); g.moveTo(390, 126); g.lineTo(390, h); g.stroke(); g.fillStyle = CR; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(383, 160 + i * 72, 5.5, 8, 0, 0, 7); g.fill(); g.strokeStyle = BR; g.lineWidth = 2; g.stroke(); }
            g.fillStyle = 'rgba(160,90,0,.35)'; g.fillRect(0, h - 14, w, 4);
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          for (const s of [-1, 1]) { t.add(t.BOX, RD, s * .068, 1.372, .112, -.75, s * .35, s * .62, .07, .12, .012); t.add(t.BOX, CR, s * .068, 1.3695, .109, -.75, s * .35, s * .62, .08, .13, .006); } // camp collar
          t.add(t.turn([[.088, .0], [.1, .02], [.093, .05], [.084, .05]]), RD, 0, 1.395, -.012, .12, 0, 0, 1.05, 1, 1);
          t.add(t.BOX, '#ffb52e', .085, 1.2, .15 * f, -.03, -.25, 0, .085, .09, .008); t.rod(NV, .07, 1.2, .158 * f, .071, 1.262, .157 * f, .006); t.rod('#dfe7ec', .095, 1.2, .16 * f, .096, 1.258, .159 * f, .006); // pocket with pens
        },
        arm(t) { const s = t.side < 0 ? -1 : 1, S = (a, y, u, v, c, w, h, rz = 0) => { const k = .0925 - (y + v) * .05, q = a + u / k; t.add(t.LOW, c, Math.sin(q) * k, y + v, Math.cos(q) * k, 0, -q, rz, w, h, .0055); }, L = (a, y, r, c) => { for (const q of [-1, 1]) S(a, y, q * r * 1.15, -r * .8, GN, r * .6, r * .26, q * .6); for (let i = 0; i < 5; i++) { const b = i * 1.2566 + .3; S(a, y, Math.cos(b) * r * .62, Math.sin(b) * r * .62, c, r * .5, r * .5); } S(a, y, 0, 0, '#ffe98a', r * .28, r * .28); };
          t.add(t.turn([[.084, .01], [.091, -.06], [.1, -.165], [.085, -.168]]), YL, 0, 0, 0); t.add(t.T.band, RD, 0, -.158, 0, 0, 0, 0, .1015, .018, .1015);
          [[s * .6, -.03, .04, RD], [s * 1.75, -.075, .042, '#ffffff'], [s * 2.7, -.04, .04, '#ff5a7a'], [s * -.5, -.1, .036, '#ff5a7a'], [s * 3.5, -.11, .034, RD]].forEach((q, i) => { if (!t.few || i < 3) L(q[0], q[1], q[2], q[3]); }); }
      },
      hat: {
        body(t) { const few = t.few; // newsboy flat cap with a jeepney pin
          t.add(t.turn([[0, .1], [.09, .096], [.16, .07], [.196, .03], [.19, .0], [.165, -.018]], few ? 12 : 20), '#6b4a8c', 0, 1.752, -.012, -.06, 0, 0, 1, 1, 1.05);
          for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; tube(t, '#8b68b0', [[.02, .101], [.09, .099], [.162, .0725], [.198, .03]].map(([r, y]) => [Math.sin(a) * r, 1.7505 + y - Math.cos(a) * r * .06, Math.cos(a) * r * 1.05 - .012]), .004, 7, 4); }
          t.add(t.T.band, '#4d3468', 0, 1.735, -.008, 0, 0, 0, .173, .036, .186); t.add(t.LOW, YL, 0, 1.856, -.012, 0, 0, 0, .018, .009, .018);
          t.add(t.SMOOTH, '#6b4a8c', 0, 1.732, .17, -.3, 0, 0, .125, .014, .085); t.add(t.SMOOTH, '#4d3468', 0, 1.724, .17, -.3, 0, 0, .118, .011, .08);
          const px = .1, py = 1.768, pz = .176, sp = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? .0085 : .019; sp.lineTo(Math.cos(a) * q, Math.sin(a) * q); } t.add(t.BALL, '#ffc531', px, py, pz, 0, .5, 0, .03, .03, .009); t.add(t.BALL, TQ, px + .0025, py, pz + .004, 0, .5, 0, .0245, .0245, .009); t.add(new THREE.ExtrudeGeometry(sp, { depth: .004, bevelEnabled: false }), '#ffffff', px + .006, py, pz + .0115, 0, Math.PI + .5, 0);
        }
      },
      props: {
        body(t) {
          const few = t.few, f = t.f, Z = -.285, Y = 1.17;
          // the signboard, cut out with an arched top
          const W2 = .285, H2 = .165, sh = new THREE.Shape(); sh.moveTo(-W2, -H2); sh.lineTo(W2, -H2); sh.lineTo(W2, .1); sh.quadraticCurveTo(W2 - .05, .125, W2 - .1, .15); sh.quadraticCurveTo(0, .265, -W2 + .1, .15); sh.quadraticCurveTo(-W2 + .05, .125, -W2, .1); sh.closePath();
          const face = new THREE.ShapeGeometry(sh, few ? 5 : 9), uv = face.attributes.uv, ps = face.attributes.position, X = W2, LO = -H2, HI = .215; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + X) / (2 * X), (ps.getY(i) - LO) / (HI - LO));
          const back = new THREE.ExtrudeGeometry(sh, { depth: .022, bevelEnabled: false, curveSegments: few ? 5 : 9 }); t.add(back, NV, 0, Y, Z + .024);
          t.paint(face, 512, 342, (g, w, h) => {
            const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d2f86'); gr.addColorStop(.55, '#1657c4'); gr.addColorStop(1, '#12a7a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
            g.save(); g.translate(w / 2, h * .62); for (let i = 0; i < 26; i++) { g.rotate(Math.PI * 2 / 26); g.fillStyle = i % 2 ? 'rgba(255,211,63,.55)' : 'rgba(255,90,60,.5)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-20, -330); g.lineTo(20, -330); g.fill(); } g.restore(); // sunburst
            const scroll = (x, y, s, c, lw) => { g.save(); g.translate(x, y); g.scale(s, 1); g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(40, -46, 92, -30, 84, 6); g.bezierCurveTo(78, 32, 44, 26, 50, 4); g.moveTo(10, 4); g.bezierCurveTo(30, 34, 60, 46, 104, 34); g.stroke(); g.restore(); };
            for (const [x, s] of [[26, 1], [w - 26, -1]]) { scroll(x, 128, s, '#7a0f16', 17); scroll(x, 128, s, '#ff4b3e', 11); scroll(x, 125, s, '#ffd23f', 4); scroll(x, 268, s, '#0b4d2c', 17); scroll(x, 268, s, '#35c46f', 11); scroll(x, 265, s, '#eaffb8', 4); }
            const star = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.strokeStyle = '#7a0f16'; g.lineWidth = 3; g.stroke(); }; 
            g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const word = (s, y, size, max) => { g.font = `italic 900 ${size}px "Arial Black",Impact,sans-serif`; const k = Math.min(1, max / g.measureText(s).width); g.save(); g.translate(w / 2, y); g.scale(k, 1); g.strokeStyle = '#1a0b2e'; g.lineWidth = 30; g.strokeText(s, 5, 7); g.strokeStyle = '#ffffff'; g.lineWidth = 17; g.strokeText(s, 0, 0); g.strokeStyle = '#8f0f22'; g.lineWidth = 7; g.strokeText(s, 0, 0); const q = g.createLinearGradient(0, -size * .4, 0, size * .4); q.addColorStop(0, '#fff07a'); q.addColorStop(.48, '#ffc21e'); q.addColorStop(.52, '#ff5a1f'); q.addColorStop(1, '#e0162b'); g.fillStyle = q; g.fillText(s, 0, 0); g.restore(); };
            word('KAY', 92, 84, 210); word('LOLA', 196, 138, 420); star(128, 78, 20, '#ffffff'); star(w - 128, 78, 20, '#ffffff');
            g.fillStyle = RD; g.fillRect(0, h - 66, w, 42); g.fillStyle = '#ffffff'; g.font = '900 27px "Arial Black",sans-serif'; g.fillText('PALENGKE ★ PLAZA ★ BAHAY', w / 2, h - 44);
            for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#ffd23f' : '#e0262e'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h - 22); g.lineTo(x + 32, h); g.fill(); }
          }, 0, Y, Z - .0035);
          // chrome frame, studs, lamps
          const top = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = -W2 + .1 + (W2 * 2 - .2) * u; top.push([x, Y + .15 + .115 * 2 * u * (1 - u), Z]); }
          tube(t, CH, [[-W2, Y + .1, Z], [-W2 + .05, Y + .123, Z], ...top, [W2 - .05, Y + .123, Z], [W2, Y + .1, Z]], .011, 30, 6); t.rod(CH, -W2, Y - H2, Z, W2, Y - H2, Z, .012); for (const s of [-1, 1]) { t.rod(CH, s * W2, Y - H2, Z, s * W2, Y + .1, Z, .012); for (const y of [-H2, .1]) t.add(t.LOWM, CH, s * W2, Y + y, Z, 0, 0, 0, .02, .02, .02); for (const [y, c] of [[-.08, '#ff3b30'], [.03, '#ffb01e']]) { t.add(t.CYL, CH, s * (W2 - .004), Y + y, Z - .012, Math.PI / 2, 0, 0, .024, .014, .024); t.add(t.BALL, c, s * (W2 - .004), Y + y, Z - .02, 0, 0, 0, .018, .018, .012); } }
          // chrome star in the middle, a little horse on each side
          const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? .021 : .05; st.lineTo(Math.cos(a) * q, Math.sin(a) * q); } t.add(new THREE.ExtrudeGeometry(st, { depth: .012, bevelEnabled: false }), '#ffd23f', 0, Y + .262, Z + .006); t.add(t.LOWM, RD, 0, Y + .262, Z - .008, 0, 0, 0, .013, .013, .01);
          for (const s of [-1, 1]) { const K = 1.55, hx = s * .175, hy = Y + .245, p = (x, y) => [hx - s * x * K, hy + y * K, Z], o = (x, y, rx, ry, rz = 0, c = CH) => t.add(t.BALL, c, hx - s * x * K, hy + y * K, Z, 0, 0, s * rz, rx * K, ry * K, .02);
            o(0, 0, .037, .0165, .2); o(.03, .028, .012, .03, .55); o(.055, .05, .02, .0095, -.45); for (const q of [-1, 1]) t.add(t.CONE, CH, hx - s * .04 * K, hy + .066 * K, Z + q * .008, 0, 0, 0, .007, .024, .007);
            for (const [a, b, c, d, e, h] of [[.026, .0, .054, .004, .048, -.02], [.022, -.005, .042, -.018, .03, -.036], [-.03, -.006, -.018, -.028, -.03, -.05], [-.024, -.006, -.004, -.028, -.014, -.052]]) t.rope(CH, [p(a, b), p(c, d), p(e, h)], .0075);
            for (let i = 0; i < 5; i++) o(.034 - i * .0068, .06 - i * .0125, .0095, .008, .7, i % 2 ? YL : RD); tube(t, RD, [p(-.034, .004), p(-.056, .014), p(-.07, -.006), p(-.066, -.032)], .012, 6, 5); t.add(t.BOX, RD, hx, hy + .002, Z, 0, 0, s * .2, .032, .058, .044); t.add(t.BOX, YL, hx, hy + .004, Z, 0, 0, s * .2, .018, .06, .046); t.rod(CD, hx, hy - .14, Z + .012, hx, hy - .01, Z + .012, .007); }
          for (const [y, c] of [[-.1, RD], [-.05, YL], [0, TQ]]) t.add(t.BOX, c, 0, Y + y, Z + .026, 0, 0, 0, W2 * 2 - .04, .022, .008);
          // coloured tassels along the bottom
          const n = few ? 7 : 11; for (let i = 0; i < n; i++) { const x = -W2 + .02 + (W2 * 2 - .04) * i / (n - 1), c = [RD, YL, TQ, '#ff5a9a', '#45c46a'][i % 5], l = i % 2 ? .075 : .06; t.add(t.LOW, CR, x, Y - H2 - .018, Z, 0, 0, 0, .011, .011, .011); t.add(t.CONE, c, x, Y - H2 - .025 - l / 2, Z, 0, 0, 0, .02, l, .02); }
          // carrying straps
          for (const s of [-1, 1]) { tube(t, BR, [[s * .15, 1.27, Z + .03], [s * .15, 1.36, -.17], [s * .135, 1.432, -.06], [s * .135, 1.437, .03], [s * .145, 1.37, .13], [s * .155, 1.25, .157 * f], [s * .17, 1.12, .132 * f], [s * .212, 1.03, .02], [s * .2, 1.04, -.12], [s * .16, 1.06, Z + .03]], .0145, 26, 6); t.add(t.BOX, '#ffc531', s * .152, 1.245, .174 * f, -.04, 0, 0, .04, .032, .012); }
          // driver's towel on the free shoulder
          const C = ['#ffffff', '#37a7e8'], TP = [[1.19, .158], [1.235, .162], [1.28, .162], [1.325, .156], [1.37, .13], [1.408, .09], [1.431, .04], [1.436, -.01], [1.424, -.06], [1.394, -.104], [1.35, -.135], [1.305, -.152]]; for (let i = 1; i < TP.length; i++) { const [y0, z0] = TP[i - 1], [y1, z1] = TP[i], X = -.185 - .006 * Math.sin(i * 1.3); t.add(t.BOX, C[i % 2], X, (y0 + y1) / 2, (z0 + z1) / 2 * (Math.abs(z0) > .1 ? f : 1), -Math.atan2(z0 - z1, y1 - y0) * -1, 0, 0, .1, Math.hypot(y1 - y0, z1 - z0) + .009, .02); }
          for (const [y, z] of [[1.175, .158 * f], [1.29, -.153 * f]]) for (let i = 0; i < 6; i++) t.add(t.BOX, '#ffffff', -.23 + i * .0165, y, z, 0, 0, 0, .008, .03, .008);
        },
        fore(t) { if (t.side > 0) return; const few = t.few, sk = t.k.skin, Rr = .135, a0 = .72, cx = -Math.sin(a0) * Rr, cy = -.3 - Math.cos(a0) * Rr, at = (a, r = Rr) => [cx + Math.sin(a) * r, cy + Math.cos(a) * r];
          // the old steering wheel, held at the rim
          t.add(new THREE.TorusGeometry(Rr, .0155, few ? 6 : 8, few ? 20 : 32), '#1d1e24', cx, cy, 0); for (let i = 0; i < 4; i++) for (let j = 0; j < (few ? 2 : 4); j++) { const a = i * Math.PI / 2 + .1 + j * .19, [x, y] = at(a); t.add(t.CYL, [RD, YL, TQ, '#ff5a9a'][i], x, y, 0, 0, 0, Math.PI / 2 - a, .0185, few ? .045 : .022, .0185); }
          for (let i = 0; i < 3; i++) { const a = a0 + Math.PI + i * 2.094, [x, y] = at(a, .125), [x1, y1] = at(a, .03); t.rod(CH, x1, y1, .012, x, y, 0, .011, .008); t.rod(CD, x1, y1, -.012, x, y, 0, .006); }
          t.add(t.CYL, CH, cx, cy, .006, Math.PI / 2, 0, 0, .047, .03, .047); for (const s of [-1, 1]) { t.add(t.CYL, RD, cx, cy, .006 + s * .018, Math.PI / 2, 0, 0, .036, .012, .036); t.add(t.BALL, YL, cx, cy, .006 + s * .025, 0, 0, 0, .02, .02, .008); }
          for (let i = 0; i < 4; i++) t.add(t.LOWM, sk, -.019 + i * .013, -.302 - Math.abs(i - 1.5) * .003, .019, .2, 0, 0, .0085, .026, .011);
        },
        calf(t) { const few = t.few; // old leather lace-ups
          t.add(t.BALL, '#7a4526', 0, -.37, .05, 0, 0, 0, .064, .055, .138); t.add(t.BALL, '#96592f', 0, -.368, .125, 0, 0, 0, .055, .044, .066); t.add(t.turn([[.055, -.38], [.066, -.35], [.064, -.325], [.05, -.322]]), '#7a4526', 0, 0, -.008); t.add(t.BOX, '#2c1a12', 0, -.413, .07, 0, 0, 0, .112, .022, .2); t.add(t.BOX, '#2c1a12', 0, -.408, -.035, 0, 0, 0, .096, .034, .07); t.add(t.BALL, '#2c1a12', 0, -.413, .165, 0, 0, 0, .056, .0115, .032);
          for (let i = 0; i < 3; i++) t.add(t.BOX, CR, 0, -.325 - i * .009, .068 + i * .022, .4, 0, i % 2 ? .25 : -.25, .05, .008, .008);
          t.add(t.T.band, t.k.bot, 0, -.318, 0, 0, 0, 0, .0865, .034, .0865);
        }
      }
    };
  })();
  // Engineer Amira: violet hijab under a stickered hard hat with headlamp, long tunic with an okir-style border, hi-vis vest, tool belt, safety boots, blueprint tube and spirit level crossed on her back, crossing paddle
  W.amira = (() => {
    const surf = (fn, nu, nv, join) => { const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, q = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(q.getX(i), q.getY(i))); g.computeVertexNormals(); if (join) { const n = g.attributes.normal, v = new THREE.Vector3(); for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu; v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; }; // bent sheet; here +z is the BACK
    const soft = (w, h, d, r) => { const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], a = [0, 0, 0], e = [0, 0, 0]; for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)]; for (let k = 0; k < 3; k++) { a[k] = Math.sign(c[k]) * (H[k] - r); e[k] = Math.abs(c[k]) > .4 ? Math.sign(c[k]) : 0; } const L = Math.hypot(...e) || 1; p.setXYZ(i, ...a.map((v, k) => v + e[k] / L * r)); n.setXYZ(i, e[0] / L, e[1] / L, e[2] / L); } return g; }; // rounded box
    const belt = (pts, w, th, n = 10) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, -z))), T = new THREE.Vector3(), N = new THREE.Vector3(), A = new THREE.Vector3(), P = new THREE.Vector3(); return surf((u, v) => { c.getPoint(u, P); c.getTangent(u, T); N.set(P.x * .4, P.y - Math.min(1.2, P.y), P.z); N.addScaledVector(T, -N.dot(T)).normalize(); A.crossVectors(T, N); const a = v * 6.2832, k = Math.cos(a) * w / 2, q = Math.sin(a) * th / 2; return [P.x + A.x * k + N.x * q, P.y + A.y * k + N.y * q, P.z + A.z * k + N.z * q]; }, n, 6); }; // flat strap that hugs the body
    const foot = (w, h, L, n = 8) => { const s = new THREE.Shape(), q = L / 2 - w / 2; s.absarc(0, q, w * .43, 0, Math.PI, false); s.absarc(0, -q, w * .5, Math.PI, Math.PI * 2, false); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: n }); g.rotateX(Math.PI / 2); g.translate(0, h / 2, 0); return g; }; // flat shoe sole, toe to the front
    const twin = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.setIndex([...g.index.array].slice(24, 36)); g.clearGroups(); return g; }; // two faces of a card: reads right from both sides
    const half = (side, f, rows) => { const n = rows.length - 1, s = Math.sign(side), sheet = (fn, nu) => surf((u, v) => { const i = Math.min(n - 1, Math.floor((1 - v) * n)), e = (1 - v) * n - i, [y, a, b] = rows[i].map((q, k) => q + (rows[i + 1][k] - q) * e), [x, z] = fn(u, a * f, b * f); return [s * (x - .088 * f), y, s * z]; }, nu, n); return merge([sheet((u, a, b) => { const q = -.03 + u * 3.2016; return [Math.sin(q) * a, Math.cos(q) * b]; }, 16), 0, 0, .78, 1], [sheet((u, a, b) => [-.03 * Math.sin(u * 3.1416), -b * (1 - u * 2) * .985], 4), .78, 0, .22, 1]); }; // half a skirt that moves with its own leg; standing still the two halves make one. rows: [y, half width, half depth]
    const merge = (...L) => { const g = new THREE.BufferGeometry(), P = [], N = [], U = []; for (const [q0, u0, v0, uw, vh] of L) { const q = q0.toNonIndexed(), uv = q.attributes.uv.array; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < uv.length; i += 2) U.push(u0 + uv[i] * uw, v0 + uv[i + 1] * vh); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; }; // several sheets that share one drawing
    const HJ = '#7a35c4', HJ2 = '#9a5be0', CR = '#fff1d8', OR = '#ff7a1f', LIME = '#e6f53c', TAPE = '#f2f6f8', GOLD = '#ffc531', TEAL = '#0e9c98', LEA = '#8a4f2a', DARK = '#262a3c', TAU = Math.PI * 2;
    const V = [[.166, .93], [.16, 1.02], [.17, 1.1], [.187, 1.19], [.202, 1.28], [.187, 1.364], [.112, 1.42]];
    const shell = (R, a0, a1, y0, y1) => (u, v) => { const y = y0 + (y1 - y0) * v, n = R.length - 1; let i = 0; while (i < n - 1 && R[i + 1][1] < y) i++; const r = R[i][0] + (R[i + 1][0] - R[i][0]) * (y - R[i][1]) / (R[i + 1][1] - R[i][1]), a = a0 + (a1 - a0) * u; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
    // okir-style curls: tapering spirals with little leaf buds
    const curl = (g, x, y, R, way, rot, c) => { g.fillStyle = c; for (let i = 0; i <= 60; i++) { const q = i / 60, a = rot + way * q * 5.2, r = R * (1 - q * .8); g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, R * (.2 - q * .1) + (q > .94 ? R * .09 : 0), 0, 7); g.fill(); } };
    const leaf = (g, x, y, L, rot, c) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .5, -L * .5, L * .9, -L * .2, L * 1.1, L * .25); g.bezierCurveTo(L * .7, L * .1, L * .3, L * .3, 0, 0); g.fill(); g.restore(); };
    const okir = (g, w, y, h, n) => { g.fillStyle = HJ; g.fillRect(0, y, w, h); const s = w / n, m = y + h / 2; for (let i = 0; i < n; i++) { const x = (i + .5) * s, d = i % 2 ? 1 : -1; curl(g, x - s * .05, m + d * h * .04, h * .27, d, d > 0 ? 2.6 : -2.6, GOLD); leaf(g, x + s * .2, m + d * h * .3, h * .3, d * -.5, '#4fe0cf'); leaf(g, x - s * .44, m - d * h * .28, h * .26, d * .6 + .3, '#ff9bd0'); g.fillStyle = CR; g.beginPath(); g.arc(x + s * .42, m - d * h * .2, h * .055, 0, 7); g.fill(); } g.fillStyle = GOLD; g.fillRect(0, y, w, h * .05); g.fillRect(0, y + h * .95, w, h * .05); g.fillStyle = TEAL; g.fillRect(0, y - h * .14, w, h * .1); };
    const star = (R, q, n) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + Math.PI / 2, r = i % 2 ? R * q : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return s; };
    const heart = r => { const s = new THREE.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 1.9, r * .25, -r * .95, r * 1.35, 0, r * .45); s.bezierCurveTo(r * .95, r * 1.35, r * 1.9, r * .25, 0, -r); return s; };
    return {
      look: { top: CR, bot: '#2f3a66', trim: GOLD, kind: 'pants', sleeve: 2, shoes: 'own', hat: 'hijab', hatc: HJ, s: 1, face: { lash: 1, teeth: 1, brow: 1.15, browy: .01, tilt: .18, jaw: .95, nose: 1.02, smile: 1.3 } },
      clothes: {
        body(t) {
          t.add(surf((u, v) => { const R = [[.214, .785, .158], [.208, .86, .154], [.176, .96, .134], [.17, 1.05, .125], [.19, 1.18, .138], [.212, 1.28, .15], [.2, 1.36, .14]], n = 6, i = Math.min(5, Math.floor(v * n)), e = v * n - i, a = u * TAU, q = k => R[i][k] + (R[i + 1][k] - R[i][k]) * e; return [Math.sin(a) * q(0) * t.f, q(1), Math.cos(a) * q(2) * t.f]; }, t.few ? 16 : 26, 6, 1), CR);
          // hi-vis vest
          const g0 = .2, fx = t.f * 1.17, fz = t.d * 1.3, put = (y0, y1, c, e, a = Math.PI + g0, b = Math.PI * 3 - g0, nv = 1, nu = t.few ? 14 : 26) => t.add(surf(shell(V, a, b, y0, y1), nu, nv, 0), c, 0, 0, 0, 0, 0, 0, fx * (1 + e), 1, fz * (1 + e)); put(.93, 1.42, OR, 0, undefined, undefined, 7);
          for (const y of [.985, 1.12]) { put(y, y + .062, LIME, .012); put(y + .012, y + .05, TAPE, .022); } put(.93, .945, LIME, .012);
          for (const a of [Math.PI + .55, Math.PI - .55, .5, -.5]) { put(1.18, 1.4, LIME, .012, a - .17, a + .17, 5, 3); put(1.18, 1.4, TAPE, .022, a - .1, a + .1, 5, 2); }
          for (const s of [-1, 1]) t.add(belt(V.slice(0, 6).map(([r, y]) => [s * Math.sin(g0) * r * fx * 1.02, y, Math.cos(g0) * r * fz * 1.02]), .016, .008, 10), LIME); for (const y of [1.0, 1.15, 1.25]) t.add(t.BOX, DARK, 0, y, .165, 0, 0, 0, .07, .014, .012); // edges and clasps
          // tool belt: pouch, tape measure, hammer, pliers, gloves
          t.add(surf((u, v) => { const a = u * TAU; return [Math.sin(a) * .214 * t.f, .862 + v * .052, Math.cos(a) * .17 * t.f]; }, 24, 1, 1), LEA); t.add(soft(.06, .062, .014, .006), GOLD, 0, .888, .174); t.add(t.BOX, LEA, 0, .888, .18, 0, 0, 0, .034, .034, .01);
          t.add(soft(.085, .1, .05, .014), '#a9662f', .125, .835, .147, 0, -.5, 0); t.add(soft(.09, .03, .056, .01), '#6e3c1e', .125, .88, .147, 0, -.5, 0); t.rod('#d9342b', .1, .87, .16, .095, .95, .165, .008); t.rod('#2f6fd0', .125, .87, .155, .128, .94, .16, .008); t.rod('#eef2f5', .148, .87, .14, .155, .93, .145, .006);
          t.add(soft(.078, .078, .04, .016), GOLD, -.115, .84, .158, 0, .4, 0); t.add(t.CYL, DARK, -.123, .842, .178, Math.PI / 2, 0, .4, .024, .006, .024); t.add(t.BOX, '#ffffff', -.15, .8, .158, 0, .4, 0, .02, .05, .004); // tape measure
          t.rod('#d98a3d', .222, .68, -.03, .218, .9, -.03, .013, .016); t.rod('#d9342b', .2225, .68, -.03, .221, .76, -.03, .017); t.add(soft(.036, .04, .1, .008), '#8d99a6', .218, .915, -.01); t.add(t.CYL, '#b8c3cc', .218, .915, .05, Math.PI / 2, 0, 0, .025, .03, .025); t.add(t.BOX, '#8d99a6', .218, .91, -.078, -.35, 0, 0, .03, .014, .06); t.ring(LEA, .024, .007, .22, .865, -.03, Math.PI / 2, 0, 0); // hammer
          for (const s of [-1, 1]) t.add(soft(.05, .1, .022, .01), s > 0 ? '#ffffff' : '#e4e9ee', -.06 + s * .018, .825, -.175, .05, 0, s * .15); for (let i = 0; i < 3; i++) t.add(soft(.014, .05, .018, .006), '#ff5a4a', -.06 + i * .017, .765, -.18, .05, 0, .15); // gloves in the back of the belt
        },
        thigh(t) { t.paint(half(t.side, t.f, [[.03, .196, .14], [-.05, .212, .153], [-.12, .215, .162], [-.19, .22, .172], [-.25, .225, .179], [-.3, .23, .185], [-.315, .19, .15]]), 512, 256, (g, w, h) => { g.fillStyle = CR; g.fillRect(0, 0, w, h); okir(g, w, 130, 90, 8); g.fillStyle = CR; g.fillRect(0, 220, w, h); g.fillStyle = 'rgba(122,53,196,.5)'; for (let x = 0; x < w; x += 64) for (let j = 0; j < 2; j++) { g.save(); g.translate(x + j * 32, 34 + j * 42); g.rotate(.785); g.fillRect(-6, -6, 12, 12); g.restore(); } }, 0, 0, 0); },
        arm(t) { t.add(t.T.band, LIME, 0, -.15, 0, 0, 0, 0, .084, .05, .084); t.add(t.T.band, TAPE, 0, -.15, 0, 0, 0, 0, .086, .028, .086); },
        fore(t) { t.add(t.turn([[.054, -.222], [.056, -.215], [.06, -.15], [.06, -.06], [.05, .03]]), CR); t.add(t.T.band, HJ, 0, -.19, 0, 0, 0, 0, .0615, .062, .0615); for (const y of [-.162, -.22]) t.add(t.T.band, GOLD, 0, y, 0, 0, 0, 0, .063, .012, .063); if (!t.few) { const g = new THREE.ShapeGeometry(star(.017, .5, 4)); for (let i = 0; i < 7; i++) { const a = i * .8976; t.add(g, i % 2 ? '#4fe0cf' : GOLD, Math.sin(a) * .0635, -.191, -Math.cos(a) * .0635, 0, a, 0); } } }
      },
      hat: {
        body(t) {
          const z = -.022, D = [[0, .112], [.07, .106], [.13, .078], [.17, .036], [.186, 0], [.19, -.006], [.184, -.014]], Y = 1.765; t.add(t.turn(D), GOLD, 0, Y, z, 0, 0, 0, 1, 1, 1.07);
          const rib = (x, k) => belt([[x * 1.1, Y + .006, z + .195 * k], [x, Y + .06, z + .158 * k], [x, Y + .1 * k + .002, z + .08], [x, Y + .111 * k, z], [x, Y + .1 * k + .002, z - .08], [x, Y + .06, z - .158 * k], [x * 1.1, Y + .006, z - .195 * k]], .024, .014, 14); t.add(rib(0, 1), '#ffb000'); for (const s of [-1, 1]) t.add(rib(s * .062, .955), '#ffb000');
          t.add(surf((u, v) => { const a = Math.PI + (u - .5) * 2.1, r = .18 + v * .055 * Math.cos((u - .5) * 2.6); return [Math.sin(a) * r, .0 - v * .018, Math.cos(a) * r * 1.08]; }, 12, 2), '#ffb000', 0, Y - .004, z); t.add(surf((u, v) => { const a = Math.PI - (u - .5) * 2.1, r = .18 + v * .055 * Math.cos((u - .5) * 2.6); return [Math.sin(a) * r, .0 - v * .018, Math.cos(a) * r * 1.08]; }, 12, 2), '#d98f00', 0, Y - .01, z); // peak
          t.add(t.T.band, DARK, 0, Y + .03, z, 0, 0, 0, .181, .024, .194); t.add(soft(.085, .052, .04, .012), DARK, 0, Y + .034, z + .212); t.add(t.CYL, '#eef2f5', 0, Y + .034, z + .234, Math.PI / 2, 0, 0, .023, .016, .023); t.add(t.CYL, '#fff7b8', 0, Y + .034, z + .241, Math.PI / 2, 0, 0, .018, .012, .018); t.add(t.LOW, '#ff5a4a', .032, Y + .034, z + .233, 0, 0, 0, .006); // headlamp
          const stick = (shape, c, a, e) => { const g = new THREE.ShapeGeometry(shape, 4); g.rotateX(-.72); g.translate(0, .068, .1555 + e); g.rotateY(a); t.add(g, c, 0, Y, z, 0, 0, 0, 1, 1, 1.07); }, disc = r => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU); return s; };
          for (const [s, c, a] of [[heart(.026), '#ff4f6e', .42], [star(.032, .45, 5), '#2f8fe0', -.42], [star(.032, .62, 6), '#ff9bd0', 1.25], [disc(.026), '#33c27a', -1.25], [heart(.024), '#7a35c4', 2.35], [star(.03, .5, 8), '#ff6f4f', -2.35]]) { stick(s, c, a, .006); } stick(disc(.01), GOLD, 1.25, .009); stick(star(.014, .4, 4), '#ffffff', -1.25, .009); stick(disc(.01), '#ffffff', -2.35, .009);
        }
      },
      props: {
        body(t) {
          // the hijab drapes over the shoulders in soft folds, closed with a pin
          t.add(surf((u, v) => { const a = u * TAU, R = [[.25, 1.262, .203], [.246, 1.3, .2], [.226, 1.365, .18], [.15, 1.43, .132], [.122, 1.5, .115]], i = Math.min(3, Math.floor(v * 4)), e = v * 4 - i, q = k => R[i][k] + (R[i + 1][k] - R[i][k]) * e, w = (1 - v) * .006 * Math.sin(a * 11); return [Math.sin(a) * (q(0) + w), q(1) - (v < .01 ? .028 * Math.abs(Math.cos(a)) ** 3 : 0), Math.cos(a) * (q(2) + w)]; }, t.few ? 22 : 44, 4, 1), HJ); for (const s of [-1, 1]) t.add(t.SMOOTH, HJ, s * .147, 1.6, .008, 0, 0, 0, .034, .1, .066);
          for (const [a, c] of [[0, HJ2], [1, '#6a2bb0']]) t.add(belt([[.125, 1.56 - a * .02, .1], [.1, 1.462 - a * .03, .135 + a * .004], [.0, 1.408 - a * .035, .15 + a * .006], [-.1, 1.392 - a * .04, .142 + a * .01], [-.172, 1.385 - a * .035, .08], [-.19, 1.37 - a * .03, -.02]], .05, .016, 14), c); t.add(new THREE.ExtrudeGeometry(star(.024, .6, 6), { depth: .008, bevelEnabled: false }), GOLD, .085, 1.452, .15, -.3, Math.PI - .4, 0); t.add(t.LOW, '#ff9bd0', .088, 1.455, .162, 0, 0, 0, .008);
          // harness
          const z = -.19 * Math.max(1, t.f); for (const s of [-1, 1]) t.add(belt([[s * .085, 1.3, z + .01], [s * .115, 1.418, -.11], [s * .13, 1.41, .03], [s * .135, 1.3, .135], [s * .14, 1.23, .162], [s * .155, 1.12, .155], [s * .205, 1.01, .03], [s * .12, 1.0, z + .02]], .036, .016, 18), LEA); t.add(soft(.2, .34, .03, .012), LEA, 0, 1.16, z); t.add(soft(.16, .3, .02, .008), '#a9662f', 0, 1.16, z - .012);
          // blueprint tube (lower right to upper left)
          const A = [.235, .87], B = [-.235, 1.52], zt = z - .075, L = Math.hypot(A[0] - B[0], B[1] - A[1]), an = Math.atan2(A[0] - B[0], B[1] - A[1]), at = q => [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q];
          t.paint(new THREE.CylinderGeometry(.058, .058, L * .8, t.few ? 10 : 16, 1, true), 256, 512, (g, w, h) => { g.fillStyle = '#1e5fc4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(190,225,255,.3)'; g.lineWidth = 1.5; for (let i = 0; i < w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } for (let i = 0; i < h; i += 16) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
            g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (const X of [0, w]) { g.save(); g.translate(X, h / 2); g.rotate(-Math.PI / 2); g.lineWidth = 7; g.beginPath(); g.moveTo(-210, 30); g.lineTo(210, 30); g.stroke(); g.lineWidth = 6; for (const q of [-95, 95]) { g.beginPath(); g.moveTo(q, 50); g.lineTo(q, -48); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.moveTo(-205, 28); g.lineTo(-95, -46); g.quadraticCurveTo(0, 62, 95, -46); g.lineTo(205, 28); g.stroke(); g.lineWidth = 2.5; for (let i = -6; i <= 6; i++) { const x = i * 13, y = -46 + 54 * (1 - (x / 95) ** 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x, 30); g.stroke(); } g.restore(); } }, ...at(.5), zt, 0, 0, an);
          for (const [q, c] of [[.06, HJ], [.94, HJ]]) t.add(t.CYL, c, ...at(q), zt, 0, 0, an, .066, .085, .066); for (const q of [.115, .885]) t.add(t.T.band, GOLD, ...at(q), zt, 0, 0, an, .068, .02, .068); for (const q of [-.0, 1.0]) t.add(t.CYL, GOLD, ...at(q), zt, 0, 0, an, .045, .02, .045);
          // spirit level (lower left to upper right)
          const C = [-.25, .9], E = [.2, 1.56], zl = zt - .08, al = -Math.atan2(E[0] - C[0], E[1] - C[1]), lv = q => [C[0] + (E[0] - C[0]) * q, C[1] + (E[1] - C[1]) * q], LL = Math.hypot(E[0] - C[0], E[1] - C[1]); t.add(soft(.086, LL, .034, .008), '#ffd400', ...lv(.5), zl, 0, 0, al); t.add(soft(.05, LL - .07, .04, .006), '#f0b400', ...lv(.5), zl, 0, 0, al); for (const q of [.0, 1]) t.add(soft(.094, .034, .044, .01), DARK, ...lv(q), zl, 0, 0, al);
          for (const [q, r] of [[.17, 1.57], [.5, 0], [.83, 1.57]]) { t.add(soft(.066, .09, .046, .01), DARK, ...lv(q), zl, 0, 0, al); t.add(new THREE.CapsuleGeometry(.0155, .045, 3, 8), '#9dff3a', ...lv(q), zl - .018, 0, 0, al + r); t.add(t.LOW, '#efffd8', ...lv(q), zl - .031, 0, 0, al + r, .008, .012, .005); }
          for (const q of [.34, .66]) { t.add(soft(.1, .03, .05, .006), LEA, ...lv(q), zl, 0, 0, al); } t.add(t.T.band, LEA, ...at(.32), zt, 0, 0, an, .064, .032, .064); t.add(t.T.band, LEA, ...at(.68), zt, 0, 0, an, .064, .032, .064);
        },
        calf(t) { // safety boots
          const B = '#c97b2e'; t.add(t.turn([[.09, -.19], [.101, -.2], [.1, -.225], [.094, -.235], [.09, -.3], [.082, -.36]]), B, 0, 0, 0); t.add(t.T.band, '#7a4319', 0, -.207, 0, 0, 0, 0, .104, .036, .104); t.add(soft(.13, .09, .2, .04), B, 0, -.36, .03); t.add(soft(.132, .082, .14, .038), '#dfe6ea', 0, -.366, .125); t.add(soft(.134, .05, .03, .012), '#7a4319', 0, -.352, .066);
          t.add(foot(.15, .038, .3), DARK, 0, -.4, .05); t.add(foot(.153, .01, .303), OR, 0, -.384, .05); for (let i = 0; i < (t.few ? 2 : 4); i++) t.add(t.BOX, LIME, 0, -.25 - i * .026, .088 - i * .001 + (i > 2 ? .012 : 0), 0, 0, i % 2 ? .2 : -.2, .075, .011, .012); t.add(soft(.03, .05, .012, .005), '#7a4319', 0, -.2, -.103);
        },
        hang(t) { // crossing paddle, always held upright
          const d = [-.26, .93, .26], p = q => d.map(v => v * q); for (let i = 0; i < 6; i++) t.rod(i % 2 ? DARK : GOLD, ...p(-.16 + i * .055), ...p(-.105 + i * .055), .0125); const c = p(.3);
          t.add(t.CYL, '#ffffff', c[0], c[1], c[2], Math.PI / 2, 0, 0, .135, .014, .135); t.ring('#ffffff', .136, .0085, c[0], c[1], c[2]); t.paint(twin(.268, .268, .0185), 256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = '#12a150'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); g.fillStyle = '#ffffff'; g.font = 'bold 60px sans-serif'; g.textAlign = 'center'; g.fillText('TAWID', 128, 128, 180); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(62, 176); g.lineTo(194, 176); g.stroke(); g.lineWidth = 7; g.beginPath(); g.arc(128, 196, 44, 3.6, 5.82); g.stroke(); }, c[0], c[1], c[2], 0, 0, 0, 1, 1, 1, { cut: 1 });
        }
      }
    };
  })();
  // Bea, Grade 11 and almost late: sailor uniform, pleated plaid skirt, twin tails, pandesal still in her mouth, and a school bag with the whole project sticking out
  W.bea = (() => {
    const P = Math.PI, NAVY = '#1f3f86', RED = '#e2323c', CREAM = '#fff8ea', BAG = '#ff6fa3', BAG2 = '#c2397a', HAIR = '#3b1d14';
    // soft stuffed box
    const puff = (w, h, d, k = .45) => { const g = new THREE.BoxGeometry(1, 1, 1, 4, 4, 3), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = v.clone().normalize().multiplyScalar(.62); v.lerp(s, k); p.setXYZ(i, v.x * w, v.y * h, v.z * d); } g.computeVertexNormals(); return g; };
    // smooth lock of hair through points [x, y, z, radius]
    const lock = (pts, n, m) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], -p[2]))), v = [], ix = []; for (let i = 0; i <= n; i++) { const u = i / n * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(u)), f = u - a, q = c.getPoint(i / n), T = c.getTangent(i / n), A = new THREE.Vector3(0, 0, 1).cross(T).normalize(), B = T.clone().cross(A), R = pts[a][3] * (1 - f) + pts[a + 1][3] * f; for (let j = 0; j < m; j++) { const t = j / m * 2 * P, k = R * (j % 2 ? .93 : 1.05); v.push(q.x + (A.x * Math.cos(t) + B.x * Math.sin(t)) * k, q.y + (A.y * Math.cos(t) + B.y * Math.sin(t)) * k, q.z + (A.z * Math.cos(t) + B.z * Math.sin(t)) * k); if (i < n) { const a0 = i * m + j, a1 = i * m + (j + 1) % m; ix.push(a0, a1, a0 + m, a1, a1 + m, a0 + m); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    const bow = (t, c, c2, x, y, z, rz, s) => { const C = Math.cos(rz), S = Math.sin(rz), at = (u, v) => [x + (u * C - v * S) * s, y + (u * S + v * C) * s]; for (const q of [-1, 1]) { let [X, Y] = at(q * .62, .1); t.add(t.BALL, c, X, Y, z, 0, 0, rz + q * .3, .58 * s, .4 * s, .26 * s); [X, Y] = at(q * .6, .1); t.add(t.LOWM, c2, X, Y, z + (z < 0 ? -.17 : .17) * s, 0, 0, rz + q * .3, .34 * s, .17 * s, .12 * s); [X, Y] = at(q * .36, -.72); t.add(t.BOX, c, X, Y, z - .02 * s, 0, 0, rz + q * .35, .34 * s, 1.15 * s, .09 * s); } t.add(t.LOWM, c2, x, y, z + (z < 0 ? -.1 : .1) * s, 0, 0, 0, .2 * s, .24 * s, .24 * s); };
    return {
      look: { top: '#fbf8f0', bot: NAVY, trim: NAVY, kind: 'skirt', sleeve: 1, shoes: 'own', hs: 'short', hair: HAIR, s: .96, fat: .95, face: { tilt: .2, browy: .008, smile: .8, cheek: '#f0907c', nose: .82, jaw: .93, brow: .9 } },
      hair: {
        body(t) {
          for (const s of [-1, 1]) { t.add(t.BOX, '#1d1216', s * .055, 1.6475, .154, 0, -s * .3, 0, .04, .007, .01); t.add(t.BOX, '#1d1216', s * .081, 1.6425, .147, 0, -s * .6, -s * .55, .022, .007, .01); t.add(t.BOX, '#1d1216', s * .094, 1.644, .139, 0, -s * .6, s * .75, .018, .006, .008); } // lashes
          t.add(t.SMOOTH, HAIR, 0, 1.6, -.08, 0, 0, 0, .145, .12, .1);
          for (let i = 0; i < 7; i++) { const q = i - 3; t.add(t.BALL, HAIR, q * .031, 1.73 - Math.abs(q) * .004, .137 - q * q * .0062, .15, q * .2, q * -.04, .031, .04, .02); } // blunt fringe
          for (const s of [-1, 1]) {
            t.add(t.BALL, HAIR, s * .148, 1.63, .045, 0, 0, s * .06, .016, .1, .024);
            const z = s > 0 ? -.15 : -.115;
            const L = (pts, n = 12, m = 12) => t.add(lock(pts.map(([x, y, zz, r]) => [s * x, y, z + zz, r]), t.few ? 8 : n, t.few ? 8 : m), HAIR, 0, 0, 0);
            L([[.13, 1.735, .02, .03], [.19, 1.72, 0, .05], [.245, 1.64, -.005, .066], [.262, 1.53, -.01, .066], [.245, 1.42, -.015, .054], [.222, 1.345, -.02, .034], [.25, 1.295, -.01, .018], [.292, 1.315, 0, .002]], 18);
            L([[.215, 1.66, -.045, .02], [.222, 1.53, -.065, .034], [.2, 1.43, -.06, .024], [.175, 1.385, -.05, .002]], 8, 8);
            bow(t, RED, '#ff6b6b', s * .162, 1.755, z - .045, s * -.5, .062);
          }
          t.rod('#ffc62e', -.168, 1.7, .1, -.182, 1.645, -.06, .0095); t.add(t.CONE, '#f3d9b0', -.166, 1.7065, .118, -1.25, 0, 0, .0095, .03, .0095); t.add(t.LOWM, '#ff8fb0', -.183, 1.642, -.068, 0, 0, 0, .0115); // pencil behind the ear
        }
      },
      clothes: {
        body(t) {
          // pleated plaid skirt
          const N = t.few ? 20 : 26, g0 = new THREE.CylinderGeometry(.178, .298, .4, N * 3, 2, true), p = g0.attributes.position;
          for (let i = 0; i < p.count; i++) { const col = i % (N * 3 + 1) % 3, y = p.getY(i), q = [0, .055, .075][col] * (.45 + (.2 - y) * 1.6); p.setX(i, p.getX(i) * (1 + q - .03)); p.setZ(i, p.getZ(i) * (1 + q - .03)); }
          const g = g0.toNonIndexed(); g.computeVertexNormals();
          t.paint(g, 512, 256, (c, w, h) => {
            c.fillStyle = '#23489c'; c.fillRect(0, 0, w, h); const n = 13, s = w / n;
            for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(12,24,66,.55)'; c.fillRect(i * s, 0, s * .42, h); c.fillStyle = '#e2323c'; c.fillRect(i * s + s * .64, 0, s * .1, h); c.fillStyle = '#ffd23f'; c.fillRect(i * s + s * .84, 0, s * .05, h); }
            for (let y = 10; y < h; y += 62) { c.fillStyle = 'rgba(12,24,66,.55)'; c.fillRect(0, y, w, 24); c.fillStyle = '#e2323c'; c.fillRect(0, y + 36, w, 6); c.fillStyle = '#ffd23f'; c.fillRect(0, y + 50, w, 3); }
            c.fillStyle = CREAM; c.fillRect(0, h - 20, w, 7);
          }, 0, .79, 0, 0, 0, 0, t.f, 1, t.f * .87, { both: 1 });
          t.add(t.T.band, '#16306b', 0, .985, 0, 0, 0, 0, .183 * t.f, .05, .131 * t.f); t.add(t.BOX, '#ffd23f', .0, .985, .134 * t.f, 0, 0, 0, .04, .036, .01);
          // sailor collar, drawn flat on the shoulders: square behind, pointed in front
          const col = t.turn([.165, .178, .19, .204, .205, .172, .078].map((r, i) => [r, 1.1 + i * .0567]), t.few ? 16 : 28);
          t.paint(col, 512, 256, (c, w, h) => {
            const Y = y => (1.44 - y) / .34 * h, half = (pts, sx) => { c.beginPath(); pts.forEach(([u, y], i) => c[i ? 'lineTo' : 'moveTo'](w * (sx > 0 ? u : 1 - u), Y(y))); };
            for (const s of [1, -1]) {
              half([[0, 1.44], [.43, 1.44], [.465, 1.34], [.5, 1.215], [.5, 1.145], [.4, 1.235], [.29, 1.3], [.19, 1.3], [.165, 1.16], [0, 1.16]], s); c.closePath(); c.fillStyle = NAVY; c.fill();
              half([[0, 1.18], [.155, 1.18], [.178, 1.318], [.29, 1.318], [.4, 1.258], [.492, 1.175]], s); c.strokeStyle = CREAM; c.lineWidth = 6; c.stroke();
              half([[0, 1.2], [.145, 1.2], [.168, 1.336], [.29, 1.336], [.4, 1.28], [.485, 1.215]], s); c.lineWidth = 3; c.stroke();
            }
          }, 0, 0, 0, 0, 0, 0, t.f * 1.1, 1, t.d * 1.15, { cut: 1 });
          bow(t, RED, '#ff6b6b', 0, 1.185, .158 * t.f, 0, .072);
          for (let i = 0; i < 2; i++) t.add(t.LOW, NAVY, 0, 1.09 - i * .055, .128 * t.f, 0, 0, 0, .009, .009, .005);
          t.add(t.BOX, '#ffffff', -.1 * t.f, 1.165, .1365 * t.f, -.1, .35, 0, .062, .062, .006); t.rod('#2c7be5', -.112, 1.16, .136, -.114, 1.215, .139, .005); t.rod(RED, -.095, 1.16, .139, -.095, 1.21, .142, .005);
        },
        arm(t) { t.add(t.BALL, '#fbf8f0', 0, -.035, 0, 0, 0, 0, .096, .1, .096); t.add(t.T.band, NAVY, 0, -.142, 0, 0, 0, 0, .0905, .046, .0905); t.add(t.T.band, CREAM, 0, -.142, 0, 0, 0, 0, .0925, .01, .0925); }
      },
      props: {
        calf(t) {
          t.add(t.T.calf, '#fffdf6', 0, -.002, 0, 0, 0, 0, 1.1, 1, 1.1); for (const [y, w, c] of [[-.03, .034, '#fffdf6'], [-.072, .014, NAVY], [-.098, .014, RED]]) t.add(t.T.band, c, 0, y, 0, 0, 0, 0, .0835, w, .0835);
          const K = '#1b1b26'; t.add(t.BALL, K, 0, -.376, .05, 0, 0, 0, .064, .042, .136); t.add(t.CYL, K, 0, -.345, -.025, 0, 0, 0, .05, .035, .052); t.add(t.BOX, '#3a2a30', 0, -.409, -.04, 0, 0, 0, .1, .024, .085); t.add(t.BALL, '#3a2a30', 0, -.405, .06, 0, 0, 0, .067, .015, .138);
          t.add(t.BALL, '#fffdf6', 0, -.355, .035, .25, 0, 0, .044, .035, .06); t.add(t.BOX, K, 0, -.333, .04, .5, 0, 0, .104, .01, .024); t.add(t.LOW, '#ffd23f', Math.sign(t.side) * .052, -.338, .042, 0, 0, 0, .009); t.add(t.LOWM, '#6a6a82', -.018, -.35, .125, .5, 0, 0, .015, .004, .02);
        },
        fore(t) { if (t.side < 0) { t.add(t.T.band, '#23489c', 0, -.19, 0, 0, 0, 0, .042, .024, .042); t.add(t.CYL, '#ffffff', -.04, -.19, 0, 0, 0, P / 2, .024, .012, .024); t.add(t.CYL, '#ffd23f', -.038, -.19, 0, 0, 0, P / 2, .029, .01, .029); } },
        body(t) {
          // breakfast on the run
          t.add(t.BALL, '#e39a3e', .004, 1.527, .186, .1, 0, .06, .046, .027, .036); t.add(t.BALL, '#fff0cf', .004, 1.518, .19, .1, 0, .06, .044, .018, .035); if (!t.few) for (const [x, y] of [[-.018, 1.552], [.006, 1.556], [.026, 1.55]]) t.add(t.LOW, '#fff3d6', x, y, .196, 0, 0, 0, .004);
          // school ID on a lace
          const f = t.f; for (const s of [-1, 1]) t.rope('#2fb457', [[s * .075, 1.43, .05], [s * .082, 1.392, .118], [s * .086, 1.345, .153 * f], [s * .05 + .02, 1.2, .156 * f], [.055, 1.05, .15 * f]], .0062);
          t.add(t.BOX, '#ffffff', .055, .985, .157 * f, 0, 0, .08, .082, .112, .008); t.add(t.BOX, '#2fb457', .057, 1.027, .1625 * f, 0, 0, .08, .078, .022, .004); t.add(t.BOX, '#9cd4f5', .056, .985, .1625 * f, 0, 0, .08, .044, .046, .004); t.add(t.LOW, '#cf9666', .056, .986, .166 * f, 0, 0, 0, .011, .014, .005); t.add(t.LOW, HAIR, .056, .996, .166 * f, 0, 0, 0, .014, .009, .006); t.add(t.BOX, '#55607a', .054, .949, .1625 * f, 0, 0, .08, .054, .007, .004);
          // the bag that will not close
          const z = -.275; t.add(puff(.38, .42, .22), BAG, 0, 1.1, z); t.add(puff(.31, .2, .13), '#ff95bd', 0, 1.01, z - .1); t.add(t.BOX, BAG2, 0, 1.1, z - .142, .1, 0, 0, .25, .012, .014); t.add(t.BOX, '#ffd23f', .09, 1.082, z - .155, 0, 0, .1, .014, .036, .008);
          t.add(new THREE.TorusGeometry(.13, .016, 5, 16), BAG2, 0, 1.318, z, P / 2 - .12, 0, 0, 1.18, .62, 1); t.add(t.BALL, '#5c1f43', 0, 1.305, z, 0, 0, 0, .145, .025, .075);
          for (const s of [-1, 1]) { t.rope(BAG2, [[s * .11, 1.3, z + .08], [s * .125, 1.4, -.09], [s * .128, 1.405, .015], [s * .135, 1.33, .125], [s * .155, 1.12, .128], [s * .185, 1.0, .03], [s * .16, .96, z + .08]], .0165); }
          // smiling patch on the pocket
          t.add(t.CYL, '#ffd23f', -.07, 1.005, z - .169, P / 2, 0, 0, .036, .01, .036); for (const s of [-1, 1]) t.add(t.LOW, '#3a1d12', -.07 + s * .012, 1.014, z - .176, 0, 0, 0, .005, .007, .004); t.ring('#3a1d12', .018, .0032, -.07, 1.003, z - .176, 0, 0, P, 1, 1, 1, P);
          // test papers flying out
          const sheet = (c, w, h) => { c.fillStyle = '#fffef6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8fb8e8'; c.lineWidth = 2; for (let y = 78; y < h; y += 20) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10, y); c.stroke(); } c.fillStyle = '#39435e'; for (let y = 84; y < h; y += 20) c.fillRect(22, y - 12, 110 + (y * 37 % 90), 5); c.strokeStyle = c.fillStyle = RED; c.lineWidth = 7; c.font = 'bold 62px sans-serif'; c.textAlign = 'center'; c.fillText('100', 180, 62); c.beginPath(); c.ellipse(180, 42, 66, 36, -.1, 0, 7); c.stroke(); };
          t.paint(new THREE.BoxGeometry(.2, .26, .004), 256, 320, sheet, -.005, 1.41, z - .045, -.12, 0, -.1); t.add(t.BOX, '#fff1c9', .035, 1.395, z - .02, .05, 0, -.3, .19, .25, .004); t.add(t.BOX, '#bfe3ff', -.045, 1.39, z + .005, 0, 0, .25, .18, .24, .004);
          // rolled cartolina
          for (const [c, c2, x0, x1, y1, zz, r] of [['#ffd23f', '#c99a14', -.09, -.215, 1.71, -.035, .032], ['#3fc1f0', '#1c84ad', -.045, -.125, 1.64, .02, .03], ['#64c956', '#358a2c', -.13, -.27, 1.56, .025, .027]]) { t.rod(c, x0, 1.2, z + zz, x1, y1, z + zz - .02, r); const q = Math.atan2(x0 - x1, y1 - 1.2), C = Math.sin(q), S = Math.cos(q); t.add(t.CYL, c2, x1 - C * .001, y1 + S * .002, z + zz - .02, 0, 0, q, r * .72, .006, r * .72); t.add(t.CYL, RED, x1 + C * .14, y1 - S * .14, z + zz - .018, 0, 0, q, r * 1.1, .012, r * 1.1); }
          // wooden T-square
          t.rod('#e3aa5c', .07, 1.15, z, .145, 1.77, z - .03, .001); const a = -.12; t.add(t.BOX, '#e9b366', .108, 1.46, z - .015, 0, 0, a, .042, .64, .01); t.add(t.BOX, '#b4733a', .146, 1.775, z - .024, 0, 0, a, .25, .05, .022); for (let i = 0; i < (t.few ? 6 : 12); i++) t.add(t.BOX, '#6b3d1c', .114 + i * .0032, 1.43 + i * .027, z - .0215, 0, 0, a, i % 3 ? .012 : .022, .004, .003); for (const s of [-1, 1]) t.add(t.LOW, '#ffe0a8', .146 + s * .05, 1.775 - s * .006, z - .036, 0, 0, 0, .007, .007, .003);
          // tumbler in the side pocket
          t.add(t.CYL, '#3fc1f0', .215, 1.06, z - .01, 0, 0, -.06, .04, .2, .04); t.add(t.CYL, '#ffffff', .222, 1.175, z - .01, 0, 0, -.06, .03, .04, .03); t.add(t.BALL, BAG2, .205, .99, z - .01, 0, 0, 0, .052, .07, .055);
          // keychains
          const k = (x, y, c) => { t.rod('#dfe5ea', -.165, 1.16, z - .09, x, y, z - .125, .004); return [x, y - .03, z - .128]; }; let q = k(-.2, 1.04); t.add(t.BALL, '#a06be8', ...q, 0, 0, 0, .04); q = k(-.15, .965); t.add(t.BALL, '#ffb02e', ...q, 0, 0, 0, .03, .034, .018); for (const s of [-1, 1]) { t.add(t.CONE, '#ffb02e', q[0] + s * .018, q[1] + .034, q[2], 0, 0, 0, .011, .022, .009); t.add(t.LOW, '#3a1d12', q[0] + s * .01, q[1] + .005, q[2] - .018, 0, 0, 0, .004); } q = k(-.225, .935); t.add(t.BALL, '#4cc98a', ...q, 0, 0, .3, .02, .03, .016);
        },
        hang(t) { // folded umbrella hooked over the fingers
          t.ring('#8a4b22', .024, .008, .024, -.012, 0, 0, 0, 0, 1, 1, 1, P); t.rod('#8a4b22', 0, -.012, 0, 0, -.12, 0, .008); t.rod('#d5dbe0', 0, -.1, 0, 0, -.45, 0, .005);
          const g = new THREE.CylinderGeometry(.076, .012, .3, 24, 3, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const c = i % 25 % 3, y = p.getY(i), r = (c === 0 ? 1.16 : c === 1 ? .86 : .96) * (1 + .22 * Math.sin((y + .15) * 9)); p.setX(i, p.getX(i) * r); p.setZ(i, p.getZ(i) * r); } g.computeVertexNormals();
          t.add(g, RED, 0, -.27, 0); t.add(t.CYL, '#8e1a26', 0, -.122, 0, 0, 0, 0, .072, .004, .072); for (let i = 0; i < 14; i++) { const a = i * 2.4, y = -.15 - i * .0155, r = .092 - i * .0046; t.add(t.LOW, '#fff8ea', Math.sin(a) * r, y, Math.cos(a) * r, 0, a, 0, .012, .012, .006); } t.add(t.T.band, '#ffd23f', 0, -.255, 0, 0, 0, 0, .076, .018, .076); t.add(t.LOWM, '#ffd23f', 0, -.255, .078, 0, 0, 0, .012);
        }
      }
    };
  })();
  // Oragon Ben, the sili farmer: ribbed salakot, flame-hem shirt, open vest, chili necklace, gum boots, a tall basket of chilies on his back and one giant chili in hand
  W.ben = (() => {
    const RED = '#e02a1f', HOT = '#ff8a1e', SUN = '#ffd23f', DARK = '#2b2436', BOOT = '#2e9b4a', GREEN = '#3fae49', CANE = '#d9a253';
    const even = g => { const p = g.attributes.position, u = g.attributes.uv; let a = 9, b = -9; for (let i = 0; i < p.count; i++) { a = Math.min(a, p.getY(i)); b = Math.max(b, p.getY(i)); } for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) - a) / (b - a)); return g; };
    const notch = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = -p.getZ(i), r = Math.hypot(x, z); if (r < .16) continue; const w = Math.exp(-(((Math.atan2(z, x) - .5) / .4) ** 2)), n = r - (r - .158) * w; p.setX(i, x / r * n); p.setZ(i, -z / r * n); p.setY(i, p.getY(i) + (r - n) * .25); } g.computeVertexNormals(); return g; };
    const hoop = (t, col, R, th, x, y, z, s = 1) => t.add(new THREE.TorusGeometry(R, th, 5, t.few ? 10 : 16), col, x, y, z, Math.PI / 2, 0, 0, 1, 1, s);
    // a curved chili: stem end at the origin, length L towards -y before turning; a tapered bent tube
    const chili = (L, R, seg, ring, bend) => { const g = new THREE.CylinderGeometry(1, 1, 1, ring, seg, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = .5 - p.getY(i), r = R * (v < .12 ? .72 + .28 * Math.sin(v / .12 * 1.57) : Math.pow(Math.max(0, 1 - ((v - .12) / .88) ** 2.1), .8) * 1); p.setXYZ(i, p.getX(i) * r + bend * L * v * v, -v * L, p.getZ(i) * r); } g.computeVertexNormals(); return g; };
    const flame = (c, w, h, y, size, n) => { for (const [col, k] of [[HOT, 1], [SUN, .5]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let i = 0; i < n; i++) { const a = i * w / n, d = w / n, t = y + size * (1 - k) + (i % 2) * size * .3; c.quadraticCurveTo(a + d * .05, t + size * .5, a + d * .55, t); c.quadraticCurveTo(a + d * .55, t + size * .45, a + d, y + size * (1.35 - k * .3)); } c.lineTo(w, h); c.fill(); } };
    return {
      look: { top: RED, bot: DARK, trim: '#e8b33a', kind: 'pants', sleeve: 1, shoes: 'own', hs: 'short', mus: 1, beard: 0, face: { tilt: -.36, brow: 2, browy: -.006, jaw: 1.13, nose: 1.3, smile: 1.1, teeth: 1 } },
      clothes: {
        body(t) {
          t.paint(even(t.turn([[.224, .765], [.214, .84], [.194, .93], [.176, 1.05], [.191, 1.18], [.217, 1.29], [.203, 1.36], [.124, 1.418], [.072, 1.445]], t.few ? 12 : 20)), 512, 256, (c, w, h) => {
            c.fillStyle = RED; c.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { c.save(); c.translate(i * 57 + (j % 2) * 28, 30 + j * 38); c.rotate((i + j) % 2 ? .6 : -.5); c.fillStyle = (i + j) % 3 ? '#ffb02e' : '#ffe9a1'; c.beginPath(); c.moveTo(-5, -9); c.quadraticCurveTo(10, 0, 4, 15); c.quadraticCurveTo(-4, 5, -7, -4); c.fill(); c.fillStyle = '#1f7a35'; c.fillRect(-9, -14, 5, 7); c.restore(); }
            flame(c, w, h, 128, 96, 12); c.fillStyle = t.k.skin; c.beginPath(); c.moveTo(w / 2 - 30, 0); c.lineTo(w / 2 + 30, 0); c.lineTo(w / 2, 104); c.fill(); c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.beginPath(); c.moveTo(w / 2 - 31, 0); c.lineTo(w / 2, 106); c.lineTo(w / 2 + 31, 0); c.moveTo(w / 2, 106); c.lineTo(w / 2, h); c.stroke();
          }, 0, 0, 0, 0, 0, 0, t.f, 1, t.d * 1.08);
          // open vest: a shell with the front left out
          const V = [[.196, .9], [.186, 1.05], [.2, 1.18], [.226, 1.29], [.211, 1.365], [.13, 1.424]], lathe = (pts, a, b) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), t.few ? 9 : 16, a, b - a);
          t.add(lathe(V, -2.42, 2.42), '#4a3a7a', 0, 0, 0, 0, 0, 0, t.f * 1.055, 1, t.d * 1.19); t.add(lathe([[.2, .895], [.2015, .935]], -2.42, 2.42), SUN, 0, 0, 0, 0, 0, 0, t.f * 1.055, 1, t.d * 1.19);
          for (const s of [-1, 1]) { const P = V.map(([r, y]) => [s * Math.sin(2.42) * r * t.f * 1.055, y, -Math.cos(2.42) * r * t.d * 1.19]); t.rope(SUN, P, .009); t.add(t.BOX, '#6a55a8', s * .168 * t.f, 1.02, .108, 0, s * -.75, 0, .075, .07, .02); t.add(t.BOX, SUN, s * .17 * t.f, 1.05, .111, 0, s * -.75, 0, .078, .014, .022); }
          // necklace of chilies
          const n = t.few ? 9 : 15, at = a => { const c = (1 + Math.cos(a * 1.25)) / 2; return [Math.sin(a) * .128, 1.418 - .145 * c ** 1.3, (.0 + .188 * c ** .55) * t.d / .7128]; }, cord = [];
          for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 3.3, [x, y, z] = at(a), k = Math.cos(a * .6); cord.push([x, y, z]); t.add(chili(.085 + .05 * k, .019, 3, 6, .22 * Math.sign(a)), i % 4 === 3 ? '#4cc24a' : i % 2 ? '#ff3b22' : '#d01a10', x, y, z + .006, -.05, 0, a * .3); t.add(t.LOWM, '#fff0b8', x, y + .006, z + .01, 0, 0, 0, .014); }
          t.rope('#f5e6a8', cord, .006);
        },
        arm(t) {
          t.add(t.turn([[.05, .078], [.073, .05], [.086, -.03], [.093, -.155], [.08, -.155]]), RED, 0, 0, 0); const n = 8; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; for (const [c, k, r] of [[HOT, 1, .0925], [SUN, .6, .0955]]) t.add(t.CONE, c, Math.sin(a) * r * .98, -.155 + .045 * k, Math.cos(a) * r * .98, 0, 0, 0, .034 * k, .09 * k, .012); } hoop(t, SUN, .09, .01, 0, -.155, 0);
        }
      },
      hat: {
        body(t) { // salakot with ribs
          const n = t.few ? 16 : 32, pts = [[0, .122], [.05, .112], [.12, .084], [.2, .046], [.28, .0], [.335, -.04], [.335, -.052], [.25, -.014], [.14, .02]];
          t.paint(notch(t.turn(pts, n)), 512, 256, (c, w, h) => {
            const y = i => i / 8 * h; c.fillStyle = '#9c4f1e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 48; i++) { c.fillStyle = i % 2 ? '#b8652a' : '#8a4116'; c.fillRect(i * w / 48, 0, w / 48, y(5)); } c.fillStyle = 'rgba(60,20,5,.4)'; for (let j = 0; j < 20; j++) c.fillRect(0, j * 8, w, 2);
            c.fillStyle = SUN; c.fillRect(0, y(.7), w, y(.35)); c.fillRect(0, y(2.6), w, y(.18)); c.fillRect(0, y(3.35), w, y(.18)); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? RED : '#2fa04a'; c.beginPath(); c.moveTo(i * 32, y(3.35)); c.lineTo(i * 32 + 16, y(2.78)); c.lineTo(i * 32 + 32, y(3.35)); c.fill(); } c.fillStyle = SUN; c.fillRect(0, y(4.65), w, y(.5)); c.fillStyle = '#d9a253'; c.fillRect(0, y(5.9), w, h);
          }, 0, 1.752, -.018, .05, 0, 0, 1, 1, 1.06);
          for (const s of [-1, 1]) t.rope('#f5e6a8', [[s * .156, 1.73, .02], [s * .156, 1.6, .05], [s * .14, 1.5, .055], [s * .07, 1.42, .05]], .006); // chin cord
        }
      },
      hair: { // a proper beard, with the mouth left free
        body(t) {
          const c = t.k.hair; t.add(t.SMOOTH, c, 0, 1.487, .03, .1, 0, 0, .12, .072, .124);
          for (const s of [-1, 1]) { t.add(t.BALL, c, s * .13, 1.56, .03, 0, 0, s * .1, .019, .066, .04); t.add(t.BALL, c, s * .096, 1.505, .07, 0, s * .6, s * -.15, .034, .056, .056); t.add(t.BALL, c, s * .03, 1.563, .158, 0, 0, s * -.35, .036, .0125, .014); t.add(t.LOWM, c, s * .066, 1.557, .147, 0, 0, s * .5, .018, .008, .011); }
          for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; t.add(t.turn([[0, .05], [.036, .03], [.034, -.01], [0, -.075 + Math.abs(i - 2) * .018]], 7), c, Math.sin(a) * .092, 1.447 + Math.abs(i - 2) * .012, .03 + Math.cos(a) * .1, -.18 * Math.cos(a), 0, a * .5); }
        }
      },
      props: {
        body(t) {
          // tall woven basket on shoulder straps
          const X = -.015, Z = -.345, y0 = .8, y1 = 1.44, k = .86;
          t.paint(even(t.turn([[0, y0], [.125, y0], [.14, y0 + .05], [.165, 1.1], [.2, y1], [.188, y1]], t.few ? 12 : 20)), 512, 384, (c, w, h) => {
            c.fillStyle = '#8a5524'; c.fillRect(0, 0, w, h); const a = 32, b = 24; for (let j = 0; j < h / b; j++) for (let i = 0; i < w / a; i++) { const o = (i + j) % 2; c.fillStyle = o ? '#efc27a' : '#cf9344'; if (o) c.fillRect(i * a + 1, j * b + 2, a + 6, b - 5); else c.fillRect(i * a + 6, j * b - 1, a - 10, b + 2); }
            for (const [y, d] of [[h * .3, 40], [h * .72, 30]]) { c.fillStyle = RED; c.fillRect(0, y, w, d); c.fillStyle = SUN; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, y + d - 5); c.lineTo(i * 32 + 16, y + 5); c.lineTo(i * 32 + 32, y + d - 5); c.fill(); } }
          }, X, 0, Z, 0, 0, 0, 1, 1, k);
          t.add(new THREE.TorusGeometry(.198, .02, 6, t.few ? 12 : 20), '#a5672c', X, y1, Z, Math.PI / 2, 0, 0, 1, k, 1); t.add(new THREE.TorusGeometry(.137, .016, 5, t.few ? 12 : 18), '#a5672c', X, y0 + .02, Z, Math.PI / 2, 0, 0, 1, k, 1);
          for (const s of [-1, 1]) { t.rope('#6b3f1c', [[s * .1, 1.36, -.19], [s * .13, 1.425, -.08], [s * .138, 1.415, .05], [s * .15, 1.3, .16], [s * .165, 1.12, .15], [s * .208, 1.0, .03], [s * .17, .95, -.15], [s * .08, .93, -.25]].map(([x, y, z]) => [x * t.f, y, z]), .016); }
          // heap of chilies
          t.add(t.BALL, '#a8160e', X, y1, Z, 0, 0, 0, .18, .12, .18 * k); const big = chili(.21, .027, t.few ? 4 : 6, t.few ? 5 : 7, .28), cap = t.turn([[.008, .03], [.01, .008], [.025, -.012], [0, -.014]], 5), N = t.few ? 20 : 38;
          for (let i = 0; i < N; i++) { const a = i * 2.4, u = Math.sqrt((i + .5) / N), r = u * .19, y = y1 + .155 * (1 - u * u) + .045, c = i % 5 === 1 || i % 7 === 3 ? (i % 2 ? '#58bf3c' : '#2f9a3e') : ['#ff3322', '#e01f14', '#ff5a1f'][i % 3], x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r * k, rz = Math.cos(a) * (.5 + u * 1.0), rx = Math.sin(a) * (.5 + u * 1.0);
            t.add(big, c, x, y, z, rx, 0, rz); t.add(cap, c[1] === 'f' || c[1] === 'e' ? '#2f8f3a' : '#9ad04a', x, y, z, rx, 0, rz); }
          for (let i = 0; i < 7; i++) { const a = i * .9 + .2; t.add(big, i % 3 ? '#ff3322' : '#58bf3c', X + Math.cos(a) * .205, y1 + .035, Z + Math.sin(a) * .2 * k, Math.sin(a) * -.22, a, Math.cos(a) * -.22); } // spilling over the rim
        },
        fore(t) { // one giant chili in the fist
          if (t.side > 0) return; const q = .7071, on = d => [0, -.292 + q * d, q * d], g = chili(.5, .066, t.few ? 8 : 14, t.few ? 8 : 14, -.3);
          t.add(g, '#f02418', ...on(-.13), 2.356, 0, 0); t.add(t.LOWM, '#ffb3a0', -.03, -.155, .2, 2.356, 0, -.1, .01, .07, .007);
          t.add(t.turn([[0, .03], [.03, .026], [.06, -.004], [.068, -.03], [.05, -.02]], 9), '#2f9a3e', ...on(-.135), 2.356, 0, 0); t.rope('#4fb648', [on(-.15), on(-.2), [.03, -.45, -.15]], .013);
          for (let i = 0; i < 4; i++) t.add(new THREE.TorusGeometry(.066, .0145, 5, t.few ? 9 : 14), t.k.skin, ...on(-.045 + i * .027), -2.356, 0, 0); t.add(t.LOWM, t.k.skin, .0, -.262, .0, 0, 0, 0, .034, .04, .03);
        },
        calf(t) { // rubber boots
          t.add(t.turn([[.09, -.05], [.108, -.045], [.11, -.08], [.101, -.2], [.093, -.33], [.072, -.38], [0, -.4]]), BOOT, 0, 0, 0); hoop(t, '#8fe05a', .107, .014, 0, -.056, 0); t.add(t.SMOOTH, BOOT, 0, -.36, .06, 0, 0, 0, .076, .062, .15); t.add(t.BALL, '#ffd23f', 0, -.402, .058, 0, 0, 0, .08, .026, .162); t.add(t.LOWM, '#8fe05a', 0, -.35, .14, .3, 0, 0, .058, .036, .066); t.add(t.LOWM, '#d5ffb0', -.035, -.18, .094, 0, 0, 0, .009, .05, .006);
        }
      }
    };
  })();
  // Super Bulilit, hero of Purok 3: cardboard box armour, bedsheet cape, colander helmet, trunks over his leggings, rubber boots two sizes too big and a walis tambo for a sword
  W.bulilit = (() => {
    const P = Math.PI, CARD = '#d39a55', CARD2 = '#b27a3c', RED = '#e5322d', YEL = '#ffd02e', BLUE = '#2f74e6', INK = '#22315f';
    const star = (g, x, y, r, rot = 0, wob = 0) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * P / 5 - P / 2, q = (i % 2 ? r * .47 : r) * (1 + wob * Math.sin(i * 5.3)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
    const solidStar = (r, d) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * P / 5 + P / 2, q = i % 2 ? r * .48 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
    return {
      look: { top: BLUE, bot: BLUE, trim: YEL, kind: 'tights', sleeve: 2, shoes: 'own', hs: 'short', s: .78, fat: 1.06, face: { smile: 1.3, teeth: 1, browy: .032, brow: 1.5, tilt: -.22, cheek: '#e0765c', nose: .85, jaw: 1.08 } },
      tailAt: [0, 1.395, -.205],
      hat: {
        body(t) { // the colander
          const y = 1.718, c = '#d3dee4'; t.add(t.turn([[0, .144], [.07, .141], [.135, .115], [.178, .06], [.194, 0], [.222, 0], [.222, -.012], [.192, -.012]]), c, 0, y, -.01, .05, 0, 0, 1, 1, 1.05);
          for (const [n, r, h, a] of t.few ? [[10, .184, .04, 1.2], [7, .15, .1, .8]] : [[18, .1885, .03, 1.35], [15, .17, .074, 1.05], [11, .136, .114, .65], [6, .08, .138, .25]]) for (let i = 0; i < n; i++) { const q = (i + (n % 2) * .5) / n * 2 * P; t.add(t.LOW, '#46586a', Math.sin(q) * r, y + h - Math.cos(q) * r * .05, Math.cos(q) * r * 1.05 - .01, 0, 0, 0, .0095); }
          for (const s of [-1, 1]) t.add(new THREE.TorusGeometry(.055, .011, 5, 10), RED, s * .172, y - .004, -s * .165 - .01, P / 2, 0, s * -.0, 1, 1, 1);
          t.add(solidStar(.064, .012), YEL, 0, 1.765, .215, .32, 0, .08); t.add(solidStar(.04, .012), RED, 0, 1.766, .2215, .32, 0, .08);
        }
      },
      hair: {
        body(t) {
          t.add(t.SMOOTH, '#1d1216', 0, 1.6, -.075, 0, 0, 0, .145, .1, .1); for (const s of [-1, 1]) t.add(t.BALL, '#1d1216', s * .145, 1.63, .03, 0, 0, 0, .016, .06, .03);
          // eye mask cut from felt, tied at the back
          t.paint(new THREE.SphereGeometry(1, t.few ? 14 : 24, 5, 1.5 * P - 1.16, 2.32, 1.23, .6), 384, 96, (c, w, h) => { c.fillStyle = RED; c.beginPath(); c.moveTo(0, h * .3); c.quadraticCurveTo(w * .22, -h * .1, w * .42, h * .08); c.quadraticCurveTo(w * .5, h * .22, w * .58, h * .08); c.quadraticCurveTo(w * .78, -h * .1, w, h * .3); c.lineTo(w, h * .66); c.quadraticCurveTo(w * .7, h * 1.12, w * .56, h * .84); c.quadraticCurveTo(w * .5, h * .6, w * .44, h * .84); c.quadraticCurveTo(w * .3, h * 1.12, 0, h * .66); c.closePath(); c.fill();
            for (const s of [-1, 1]) { c.globalCompositeOperation = 'source-over'; c.strokeStyle = YEL; c.lineWidth = 7; c.beginPath(); c.ellipse(w * (.5 + s * .16), h * .575, 37, 23, 0, 0, 7); c.stroke(); c.globalCompositeOperation = 'destination-out'; c.fill(); } }, 0, 1.63, 0, 0, 0, 0, .157, .191, .177, { cut: 1 });
          t.rope(RED, [[-.147, 1.645, .062], [-.172, 1.65, -.02], [-.16, 1.65, -.11], [-.09, 1.645, -.185], [0, 1.64, -.212], [.09, 1.645, -.185], [.16, 1.65, -.11], [.172, 1.65, -.02], [.147, 1.645, .062]], .0125);
          t.add(t.LOWM, RED, 0, 1.64, -.222, 0, 0, 0, .026, .024, .018); for (const s of [-1, 1]) t.add(t.BOX, RED, s * .038, 1.592, -.236, .2, 0, s * .6, .03, .1, .008);
        }
      },
      clothes: {
        thigh(t) { t.add(t.turn([[.1, .03], [.121, -.03], [.126, -.1], [.1, -.1]]), RED, 0, 0, 0, 0, 0, 0, t.f); t.add(t.T.band, '#ffffff', 0, -.096, 0, 0, 0, 0, .129 * t.f, .018, .129 * t.f); },
        arm(t) { for (let i = 0; i < 3; i++) t.add(t.T.band, '#ffffff', 0, -.1 - i * .055, 0, 0, 0, 0, [.083, .074, .066][i], .014, [.083, .074, .066][i]); },
        body(t) {
          t.add(t.T.hip, RED, 0, 0, 0, 0, 0, 0, t.f * 1.14, 1, t.d * 1.28); t.add(t.T.band, '#ffffff', 0, .9, 0, 0, 0, 0, .2 * t.f, .03, .15 * t.f);
          // the box: front, back and plain sides each get their own corner of one drawing
          const X = .222 * t.f, Z = .168 * t.f, g = new THREE.BoxGeometry(X * 2, .46, Z * 2), uv = g.attributes.uv, at = [[.5, .0, 1, .4], [.5, .0, 1, .4], [.5, 0, 1, .2], [.5, 0, 1, .2], [.5, .4, 1, 1], [0, 0, .5, 1]];
          for (let f = 0; f < 6; f++) for (let j = 0; j < 4; j++) { const i = f * 4 + j, [a, b, c, d] = at[f]; uv.setXY(i, a + uv.getX(i) * (c - a), b + uv.getY(i) * (d - b)); }
          t.paint(g, 1024, 512, (c, w, h) => {
            c.fillStyle = CARD; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,70,20,.10)'; for (let x = 0; x < w; x += 12) c.fillRect(x, 0, 5, h);
            c.fillStyle = 'rgba(255,240,200,.75)'; c.fillRect(0, 0, 512, 30); c.fillRect(0, h - 46, 512, 46); // tape
            c.lineJoin = c.lineCap = 'round'; c.textAlign = 'center';
            star(c, 256, 236, 168, -.06, .06); c.fillStyle = YEL; c.fill(); c.strokeStyle = INK; c.lineWidth = 13; c.stroke(); star(c, 259, 240, 138, -.04, .05); c.strokeStyle = RED; c.lineWidth = 6; c.stroke();
            c.save(); c.translate(256, 262); c.rotate(-.07); c.font = '900 84px "Comic Sans MS","Arial Black",sans-serif'; c.fillStyle = INK; c.fillText('SB', 0, 14); c.restore();
            c.strokeStyle = BLUE; c.lineWidth = 9; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 215, 62); c.lineTo(256 + s * 172, 128); c.lineTo(256 + s * 208, 132); c.lineTo(256 + s * 160, 200); c.stroke(); } // lightning
            c.save(); c.translate(256, 438); c.rotate(.02); c.font = '900 50px "Comic Sans MS","Arial Black",sans-serif'; c.fillStyle = INK; c.fillText('SUPER BULILIT', 0, 0); c.restore();
            c.fillStyle = 'rgba(190,40,30,.85)'; c.font = '900 54px "Arial Black",sans-serif'; c.fillText('BABASAGIN', 768, 92); c.fillText('↑  ↑', 768, 170); c.fillStyle = '#6b4320'; c.font = 'bold 34px sans-serif'; c.fillText('ITLOG  ·  30 PIRASO', 768, 228); // FRAGILE, eggs
            c.fillStyle = 'rgba(255,240,200,.7)'; c.fillRect(512, 286, 512, 20);
            c.fillStyle = '#6b4320'; for (let i = 0; i < 22; i++) c.fillRect(880 + i * 5, 340, i % 3 ? 2 : 4, 56); c.strokeStyle = BLUE; c.lineWidth = 9; c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(540 + i * 42, i % 2 ? 350 : 400); c.stroke();
          }, 0, 1.15, 0);
          // flaps folded out below and above, showing the corrugated edge
          const flap = (x, y, z, rx, rz, w, l, d) => { t.add(t.BOX, CARD2, x, y, z, rx, 0, rz, w, l, d); };
          for (const s of [-1, 1]) { flap(0, .892, s * (Z + .044), -s * -1.02 * 1, 0, X * 1.9, .105, .012); flap(s * (X + .044), .892, 0, 0, s * 1.02, .012, .105, Z * 1.85); }
          for (const s of [-1, 1]) { t.add(t.BOX, '#e9c48c', 0, .8655, s * (Z + .0885), s * 1.02, 0, 0, X * 1.9, .006, .014); t.add(t.BOX, '#e9c48c', s * (X + .0885), .8655, 0, 0, 0, s * 1.02, .014, .006, Z * 1.85); }
          for (const s of [-1, 1]) { t.add(t.BOX, '#b9c2c9', s * .12, 1.385, Z * .5, 0, 0, 0, .05, .008, Z); t.add(t.BOX, '#b9c2c9', s * .12, 1.35, Z + .004, 0, 0, 0, .05, .07, .008); } // silver tape over the shoulders
        }
      },
      props: {
        thigh(t) { t.add(t.T.thigh, t.k.bot, 0, 0, 0, 0, 0, 0, 1.13, 1, 1.13); },
        calf(t) {
          t.add(t.T.calf, t.k.bot, 0, 0, 0, 0, 0, 0, 1.13, 1, 1.13); const s = Math.sign(t.side);
          if (s > 0) { t.add(t.BOX, YEL, .004, -.02, .078, 0, 0, .15, .07, .07, .008); if (!t.few) for (const [x, y] of [[-.032, .01], [.036, .016], [-.028, -.056], [.04, -.05]]) t.add(t.BOX, RED, x, y, .0835, 0, 0, .8, .018, .005, .004); }
          // boots for a much bigger boy
          const B = '#ffc71f', S = '#c9302a'; t.add(t.turn([[.07, -.09], [.108, -.085], [.112, -.1], [.1, -.2], [.096, -.32], [.1, -.36]]), B, 0, 0, 0); t.add(t.CYL, '#7a5410', 0, -.094, 0, 0, 0, 0, .1, .006, .1); t.add(t.T.band, S, 0, -.108, 0, 0, 0, 0, .115, .03, .115);
          t.add(t.SMOOTH, B, 0, -.35, .07, 0, 0, 0, .096, .068, .17); t.add(t.BALL, B, 0, -.352, .155, 0, 0, 0, .098, .07, .1); t.add(t.CYL, S, 0, -.4, .0, 0, 0, 0, .102, .04, .11); t.add(t.CYL, S, 0, -.4, .145, 0, 0, 0, .106, .04, .118); t.add(t.BOX, S, 0, -.4, .07, 0, 0, 0, .2, .04, .15);
          t.add(solidStar(.045, .01), '#ffffff', s * .1, -.215, 0, 0, P / 2, 0); t.add(t.BALL, '#fff3b8', -.035, -.3, .17, .6, 0, .3, .018, .006, .03);
        },
        fore(t) {
          // bracers from cardboard tubes
          t.add(t.turn([[.05, -.06], [.062, -.06], [.058, -.2], [.046, -.2]]), CARD, 0, 0, 0); t.add(t.T.band, BLUE, 0, -.085, 0, 0, 0, 0, .0635, .016, .0635); t.add(t.T.band, RED, 0, -.175, 0, 0, 0, 0, .0615, .016, .0615); for (const q of [0, P]) t.add(solidStar(.024, .006), YEL, 0, -.13, q ? -.061 : .061, 0, 0, 0);
          if (t.side > 0) return;
          // walis tambo, mightiest of swords
          // it leans outwards so the bristles show beside him while he runs
          const y = -.288, A = .62, S = Math.sin(A), C = Math.cos(A), at = (u, v, h = 0) => [-S * u + C * v, y + h, C * u + S * v], rod = (c, u0, v0, u1, v1, r, r1, h = 0) => t.rod(c, ...at(u0, v0, h), ...at(u1, v1, h), r, r1), fan = (c, r0, r1, u, l, thin) => { const g = new THREE.CylinderGeometry(r1, r0, l, 12); g.rotateX(-P / 2); g.scale(1, thin, 1); g.rotateY(A); t.add(g, c, ...at(u, 0)); };
          rod('#c8873a', -.15, 0, .15, 0, .0135); for (let i = 0; i < 4; i++) rod(i % 2 ? YEL : RED, -.148 + i * .02, 0, -.13 + i * .02, 0, .0155);
          fan('#b9702c', .022, .06, .155, .09, .6); [RED, YEL, '#2fa35c'].forEach((c, i) => fan(c, .034 + i * .013, .038 + i * .013, .135 + i * .028, .014, .62));
          fan('#e6b652', .05, .15, .285, .18, .3); const n = t.few ? 8 : 15; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2; rod(['#ffe49a', '#cf9440', '#f4cf6f'][i % 3], .2, a * .05, .405 - a * a * .05 + (i % 2) * .012, a * .175, .012, .015, i % 2 ? .018 : -.018); }
        },
        body(t) {
          // cape knotted under the chin, held with clothes pegs
          t.add(new THREE.TorusGeometry(.098, .03, 6, t.few ? 10 : 16), RED, 0, 1.415, -.012, P / 2 - .22, 0, 0, 1.15, 1.1, .9); t.add(t.BALL, RED, .0, 1.395, .115, 0, 0, 0, .036, .032, .028); for (const s of [-1, 1]) { t.add(t.BALL, RED, s * .055, 1.375, .125, 0, 0, s * .6, .05, .024, .016); t.add(t.LOWM, YEL, s * .086, 1.353, .128, 0, 0, s * .6, .02, .018, .014); }
          for (const s of [-1, 1]) { for (const q of [-1, 1]) t.add(t.BOX, '#eac07a', s * .15 + q * .009, 1.425, -.19, -.15, 0, q * .07, .014, .085, .02); t.add(t.CYL, '#8d979e', s * .15, 1.42, -.19, 0, 0, P / 2, .009, .036, .009); }
        },
        tail(t) { // the good bedsheet
          const nx = t.few ? 10 : 18, ny = t.few ? 7 : 12, g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position;
          for (let i = 0; i < p.count; i++) { const u = p.getX(i), d = .5 - p.getY(i), W_ = .36 + .34 * Math.sqrt(d), x = u * W_; p.setXYZ(i, x, -d * .88 + .035 * Math.cos(u * 6.28) * d, .012 + d * .2 + Math.cos(u * 15.7) * (.012 + .034 * d) - Math.abs(u) * .07 * (1 - d) ); } g.computeVertexNormals();
          t.paint(g, 512, 512, (c, w, h) => {
            c.fillStyle = '#e8392f'; c.fillRect(0, 0, w, h); const fl = (x, y, r, a, b) => { c.fillStyle = '#2f8f4e'; for (const q of [.6, 2.6, 4.4]) { c.beginPath(); c.ellipse(x + Math.cos(q) * r * 1.25, y + Math.sin(q) * r * 1.25, r * .5, r * .22, q, 0, 7); c.fill(); } c.fillStyle = a; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.257) * r * .62, y + Math.sin(i * 1.257) * r * .62, r * .46, 0, 7); c.fill(); } c.fillStyle = b; c.beginPath(); c.arc(x, y, r * .34, 0, 7); c.fill(); };
            for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) fl(i * 96 + (j % 2) * 48 - 6, j * 84 + 28, 27, (i + j) % 2 ? '#fff3dc' : '#ffb7c9', (i + j) % 2 ? '#ffb02e' : '#b3203a');
            c.fillStyle = '#2f74e6'; c.fillRect(20, 378, 92, 84); c.strokeStyle = '#fff'; c.lineWidth = 4; c.setLineDash([10, 8]); c.strokeRect(27, 385, 78, 70); c.setLineDash([]); // mended with a patch
            star(c, 256, 235, 142, 0); c.fillStyle = YEL; c.fill(); c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke(); star(c, 256, 237, 120, 0); c.strokeStyle = '#c9302a'; c.lineWidth = 5; c.setLineDash([14, 9]); c.stroke(); c.setLineDash([]); c.fillStyle = INK; c.font = '900 96px "Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('B', 256, 276);
            c.fillStyle = YEL; c.fillRect(0, h - 26, w, 26); c.fillStyle = '#fff'; c.fillRect(0, h - 32, w, 6);
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
        }
      }
    };
  })();
  // Dodong, the relaxed neighbourhood guy: hibiscus bucket hat, sando rolled up over a round belly, low basketball shorts over a printed garter, farmer tan, two different slippers; a stickered guitar on his back and a bag of orange soda
  W.dodong = (() => {
    const WHITE = '#ffffff', TEAL = '#0c9d97', SUN = '#ffc72e', CORAL = '#ff6a4d', PINK = '#ff5f9e', BLUE = '#2f6fe0', INK = '#23202a', PALER = '#b87d50', P = Math.PI;
    const ball = t => t.few ? t.LOWM : t.BALL, big = t => t.few ? t.BALL : t.SMOOTH;
    const inside = geo => { const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 9) for (let j = 0; j < 3; j++) { let q = p[i + j]; p[i + j] = p[i + 3 + j]; p[i + 3 + j] = q; q = n[i + j]; n[i + j] = n[i + 3 + j]; n[i + 3 + j] = q; } for (let i = 0; i < n.length; i++) n[i] = -n[i]; return g; };
    const curve = (pts, n) => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))).getPoints(n).map(v => [v.x, v.y, v.z]);
    return {
      look: { top: PALER, bot: TEAL, trim: SUN, kind: 'shorts', sleeve: 0, shoes: 'own', hat: null, ex: null, face: { jaw: 1.1, nose: 1.25, brow: 1.15, browy: .012, tilt: -.1, smile: 1.25, cheek: '#a9583a', lid: '#8a5230' } },
      hair: { body(t) { const B = ball(t), h = t.k.hair; for (const s of [-1, 1]) t.add(B, h, s * .03, 1.564, .1605, 0, 0, s * -.15, .022, .0055, .009); for (let i = 0; i < 3; i++) t.add(t.LOW, h, (i - 1) * .016, 1.462 + (i % 2) * -.006, .122, .5, 0, 0, .012, .018, .01); t.rod('#f4d9a0', .05, 1.545, .15, .115, 1.522, .222, .0038); } }, // thin moustache, chin hairs, toothpick
      hat: {
        body(t) { const flower = (g, x, y, r, c) => { g.save(); g.translate(x, y); g.rotate(x * .7); g.fillStyle = c; for (let i = 0; i < 5; i++) { g.rotate(P * 2 / 5); g.beginPath(); g.ellipse(0, -r * .62, r * .42, r * .6, 0, 0, 7); g.fill(); } g.fillStyle = SUN; g.beginPath(); g.arc(0, 0, r * .24, 0, 7); g.fill(); g.strokeStyle = SUN; g.lineWidth = r * .12; g.beginPath(); g.moveTo(0, 0); g.lineTo(r * .5, -r * .6); g.stroke(); g.restore(); }, leaf = (g, x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#1f9c58'; g.beginPath(); g.ellipse(0, 0, r, r * .32, 0, 0, 7); g.fill(); g.restore(); };
          t.paint(t.turn([[.158, -.03], [.246, -.068], [.252, -.06], [.212, -.024], [.176, .01], [.166, .05], [.154, .09], [.13, .114], [0, .122]]), 512, 256, (g, w, h) => { g.fillStyle = '#fff3cf'; g.fillRect(0, 0, w, h); for (let i = -1; i < 7; i++) { const x = i * w / 6; leaf(g, x + 26, 152, 30, .6); leaf(g, x - 22, 112, 28, -.5); leaf(g, x + 60, 74, 24, .2); flower(g, x, 132, 33, i % 2 ? PINK : CORAL); flower(g, x + 44, 92, 20, i % 2 ? CORAL : PINK); flower(g, x + 42, 184, 22, i % 2 ? SUN : PINK); } g.fillStyle = TEAL; g.fillRect(0, 120, w, 9); g.fillRect(0, 196, w, 9); g.fillRect(0, 222, w, 40); }, 0, 1.742, -.012, 0, 0, 0, 1, 1, 1.05, { both: 1 }); }
      },
      clothes: {
        body(t) { const B = ball(t), S = big(t), f = t.f, d = t.d;
          t.add(S, PALER, 0, 1.035, .055 * f, 0, 0, 0, .18 * f, .145, .168 * f); t.add(t.LOWM, '#7d4828', 0, 1.01, .2205 * f, 0, 0, 0, .014, .011, .006); t.add(t.LOW, '#4b2818', 0, 1.012, .2245 * f, 0, 0, 0, .008, .006, .004); // belly and navel
          // sando rolled up to the chest
          const pts = [[.186, 1.075], [.189, 1.125], [.196, 1.175], [.204, 1.225], [.204, 1.265], [.194, 1.305]], g = t.turn(pts), p = g.attributes.position, out = y => 1 + .62 * Math.max(0, (1.235 - y) / .16); for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) p.setZ(i, p.getZ(i) * (1 + (out(p.getY(i)) - 1) * -p.getZ(i) / Math.hypot(p.getX(i), p.getZ(i)))); g.computeVertexNormals();
          t.paint(g, 512, 128, (g, w, h) => { g.fillStyle = WHITE; g.fillRect(0, 0, w, h); g.fillStyle = '#dfe3e6'; for (let x = 0; x < w; x += 9) g.fillRect(x, 0, 2.5, h); g.fillStyle = 'rgba(190,140,70,.4)'; g.beginPath(); g.ellipse(w * .57, 62, 11, 8, .4, 0, 7); g.fill(); g.beginPath(); g.arc(w * .6, 46, 4, 0, 7); g.fill(); g.fillStyle = PALER; g.beginPath(); g.arc(w * .93, 50, 5, 0, 7); g.fill(); }, 0, 0, 0, 0, 0, 0, f * 1.04, 1, d * 1.09); // ribbed, with an old stain and a small hole
          for (const a of [0, P]) for (const [y0, y1, r0, r1, w] of [[1.3, 1.325, .1955, .193, .74], [1.322, 1.345, .1935, .188, .58]]) t.add(new THREE.LatheGeometry([new THREE.Vector2(r0, y0), new THREE.Vector2(r1, y1)], t.few ? 5 : 10, a - w, w * 2), WHITE, 0, 0, 0, 0, 0, 0, f * 1.04, 1, d * 1.09); // round neckline
          for (const s of [-1, 1]) t.add(new THREE.TorusGeometry(.099, .029, 6, t.few ? 12 : 18), WHITE, s * .112 * f, 1.315, 0, 0, P / 2, 0, .92, 1.02, 1.3);
          for (const [y, r, q] of [[1.066, .186, .019], [1.092, .191, .0215], [1.118, .1905, .015]]) { const u = new THREE.TorusGeometry(1, q / .2, 6, t.few ? 14 : 26); u.rotateX(P / 2); const v = u.attributes.position; for (let i = 0; i < v.count; i++) v.setXYZ(i, v.getX(i) * r * f * 1.03, v.getY(i) * .2 + Math.sin(v.getX(i) * 7 + y * 50) * .003, v.getZ(i) * r * d * 1.1 * (v.getZ(i) < 0 ? 1 + (out(y) - 1) * -v.getZ(i) : 1)); u.computeVertexNormals(); t.add(u, y < 1.08 ? '#e6e3d8' : WHITE, 0, y, 0); } // the roll
          t.add(t.T.hip, PALER, 0, .012, 0, 0, 0, 0, f * 1.02, 1, d * 1.13); // above the shorts
          const G = t.turn([[.178, -.04], [.186, -.034], [.186, .034], [.178, .04]]); t.paint(G, 512, 64, (g, w, h) => { g.fillStyle = WHITE; g.fillRect(0, 0, w, h); g.fillStyle = PINK; g.fillRect(0, 0, w, 11); g.fillRect(0, h - 11, w, 11); g.fillStyle = BLUE; g.font = '900 30px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i <= 4; i++) { const x = i * w / 4; g.fillStyle = BLUE; g.fillText('KANTO', x, h / 2 + 2, 92); g.fillStyle = SUN; g.beginPath(); g.arc(x + w / 8, h / 2, 9, 0, 7); g.fill(); } }, 0, .9, .004, 0, 0, 0, f * 1.035, 1, d * 1.28); // printed garter
          t.add(t.turn([[.182, -.02], [.193, -.014], [.193, .014], [.182, .02]]), SUN, 0, .846, .004, 0, 0, 0, f * 1.13, 1, d * 1.24); t.add(t.T.hip, TEAL, 0, -.078, 0, 0, 0, 0, f * 1.08, 1, d * 1.19); for (const s of [-1, 1]) t.rope(WHITE, curve([[s * .008, .845, .168 * f], [s * .03, .81, .18 * f], [s * .026, .745, .178 * f]], 4), .0065); }, // low waistband, drawstring
        thigh(t) { const f = t.f, s = Math.sign(t.side), L = t.turn([[.11, .02], [.13, -.05], [.14, -.2], [.155, -.375], [.14, -.378]]); t.add(L, TEAL, 0, 0, 0, 0, 0, 0, f, 1, f); t.add(inside(L), '#07605f', 0, .002, 0, 0, 0, 0, f * .975, 1, f * .975); t.add(t.T.band, SUN, 0, -.362, 0, 0, 0, 0, .1575 * f, .032, .1575 * f); t.add(t.T.band, WHITE, 0, -.336, 0, 0, 0, 0, .1545 * f, .012, .1545 * f);
          for (const [o, w, c, e] of [[0, .62, SUN, .003], [0, .4, CORAL, .0055]]) t.add(new THREE.LatheGeometry([[.155, -.345], [.14, -.2], [.13, -.05]].map(([r, y]) => new THREE.Vector2(r + e, y)), 4, s * P / 2 - w / 2 + o, w), c, 0, 0, 0, 0, 0, 0, f, 1, f); }, // side panels
        arm(t) { t.add(t.T.arm, PALER, 0, 0, 0, 0, 0, 0, 1.03, .45, 1.03); } // farmer tan: paler where the T-shirt sleeve sits
      },
      props: {
        calf(t) { const B = ball(t), S = big(t), sk = t.k.skin, L = t.side < 0, sole = L ? BLUE : PINK, top = L ? '#a9d2ff' : '#ffe1ec', strap = L ? SUN : '#6b3fc4'; // one slipper blue, the other pink
          t.add(S, sk, 0, -.375, .05, 0, 0, 0, .052, .038, .125); for (let i = 0; i < 4; i++) t.add(t.LOW, '#d79d72', -.032 + i * .021, -.376, .16 - i * .008, 0, 0, 0, .0125, .013, .019);
          t.add(S, sole, 0, -.41, .05, 0, 0, 0, .069, .016, .155); t.add(S, top, 0, -.402, .05, 0, 0, 0, .062, .013, .147); for (const s of [-1, 1]) t.rope(strap, [[s * .056, -.395, .01], [s * .046, -.35, .05], [0, -.345, .11]], .0095); t.rod(strap, 0, -.345, .11, 0, -.39, .135, .008); if (!L) { for (let i = 0; i < 5; i++) t.add(t.LOW, WHITE, Math.cos(i * 1.257) * .013, -.337 + Math.sin(i * 1.257) * .009, .113 + Math.sin(i * 1.257) * .009, 0, 0, 0, .009, .006, .009); t.add(t.LOW, SUN, 0, -.331, .115, 0, 0, 0, .007, .006, .007); } },
        body(t) { const B = ball(t), f = t.f, A = .56, cA = Math.cos(A), sA = Math.sin(A), ox = .085, oy = .885, w0 = -.172 * f; // guitar frame: v runs up the neck, u to its right, w sticks out to the back
          const at = (u, v, w) => [ox + u * cA - v * sA, oy + u * sA + v * cA, w0 - w], put = (geo, col, u, v, w, r = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0) => t.add(geo, col, ...at(u, v, w), rx, ry, A + r, sx, sy, sz);
          const half = new THREE.CatmullRomCurve3([[0, 0], [.1, .006], [.162, .075], [.15, .16], [.103, .232], [.124, .31], [.1, .376], [.04, .394], [0, .395]].map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(t.few ? 12 : 20), shape = k => new THREE.Shape([...half.map(p => new THREE.Vector2(p.x * k, (p.y - .19) * k + .19)), ...half.slice(1, -1).reverse().map(p => new THREE.Vector2(-p.x * k, (p.y - .19) * k + .19))]), ex = (k, depth) => new THREE.ExtrudeGeometry(shape(k), { depth, bevelEnabled: false });
          const disc = (r, h = .006) => new THREE.CylinderGeometry(r, r, h, t.few ? 10 : 18), flat = (r, col, u, v, w) => t.add(disc(r), col, ...at(u, v, w), P / 2, 0, 0);
          put(ex(1, .078), '#8c3f14', 0, 0, .0); put(ex(1.03, .01), '#fff0c8', 0, 0, .072); put(ex(.97, .008), '#f59a23', 0, 0, .0785); // body, binding, front
          flat(.05, '#fff0c8', 0, .262, .085); flat(.043, TEAL, 0, .262, .0865); flat(.036, '#3a1a0c', 0, .262, .088); put(t.BOX, '#5a2810', 0, .1, .092, 0, .115, .024, .014); put(t.BOX, '#fff0c8', 0, .106, .099, 0, .08, .006, .006); // rosette, hole, bridge
          put(t.BOX, '#5a2810', 0, .5, .083, 0, .048, .42, .022); for (let i = 0; i < (t.few ? 4 : 8); i++) put(t.BOX, '#e9dfc6', 0, .395 + i * .04 - i * i * .0012, .0945, 0, .047, .004, .003); put(t.BOX, '#8c3f14', 0, .5, .066, 0, .04, .42, .026); // neck and frets
          put(t.BOX, '#8c3f14', 0, .752, .078, 0, .072, .11, .022); put(t.BOX, CORAL, 0, .775, .0905, 0, .04, .03, .004); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { put(t.BOX, '#dfe5ec', s * .043, .72 + i * .032, .078, 0, .022, .007, .007); put(t.LOW, WHITE, s * .058, .72 + i * .032, .078, 0, .01, .012, .009); } // headstock and pegs
          for (let i = 0; i < (t.few ? 3 : 6); i++) { const u = (i - (t.few ? 1 : 2.5)) * (t.few ? .014 : .0062); t.rod('#fdf8e8', ...at(u * 1.25, .1, .103), ...at(u, .71, .0985), .0013); } // strings
          // stickers: flower, smile, heart, bread, star
          for (let i = 0; i < 5; i++) flat(.0155, WHITE, -.085 + Math.cos(i * 1.257) * .02, .1 + Math.sin(i * 1.257) * .02, .088); flat(.012, PINK, -.085, .1, .0895); flat(.03, SUN, .092, .135, .088); for (const s of [-1, 1]) flat(.0042, INK, .092 + s * .01, .143, .09); t.add(new THREE.TorusGeometry(.014, .003, 4, 8, P), INK, ...at(.092, .134, .0905), 0, 0, A + P); for (const s of [-1, 1]) put(B, '#f0342c', .076 + s * .0095, .322, .0875, -s * .65, .0125, .02, .004); put(B, '#c9721f', -.075, .32, .088, .3, .027, .018, .005); put(t.BOX, '#ffe0a0', -.075, .322, .0925, .3, .03, .004, .003);
          { const q = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .013 : .03, a = i * P / 5; q[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } put(new THREE.ExtrudeGeometry(q, { depth: .004, bevelEnabled: false }), '#35c4f0', .012, .045, .086, .2); }
          // woven strap over the free shoulder
          const shop = t.k.off && t.k.off.clothes, z = shop ? .78 : 1, S = curve([at(0, .5, .05), [-.19 * f, 1.405, -.1], [-.17 * f, 1.442, 0], [-.135 * f, 1.36, .128 * f], [-.07 * f, 1.25, .18 * f * z], [.03 * f, 1.16, .212 * f * z], [.125 * f, 1.085, .188 * f * z], [.196 * f, 1.03, .06 * f], [.17 * f, .97, -.1], at(.02, .01, .04)], t.few ? 14 : 26); for (let i = 1; i < S.length; i++) t.rod(i % 2 ? CORAL : SUN, ...S[i - 1], ...S[i], .0135); },
        fore(t) { const y = -.215; if (t.side > 0) { t.add(t.T.band, INK, 0, y, 0, 0, 0, 0, .037, .02, .037); return; } t.add(t.T.band, INK, 0, y + .005, 0, 0, 0, 0, .038, .024, .038); t.add(new THREE.CylinderGeometry(.021, .021, .012, 10), SUN, 0, y + .005, -.038, P / 2, 0, 0); t.add(t.T.band, CORAL, 0, y + .035, 0, 0, 0, 0, .0395, .01, .0395); }, // watch and string bracelet
        hang(t) { const B = ball(t), S = big(t); // orange soda in a plastic bag, with a straw
          t.add(t.turn([[0, -.335], [.06, -.33], [.082, -.29], [.084, -.22], [.07, -.165], [0, -.16]]), '#ff5d00', 0, 0, 0, 0, 0, 0, 1, 1, .72); t.add(t.CYL, '#ffb04a', 0, -.161, 0, 0, 0, 0, .068, .006, .049); for (let i = 0; i < 4; i++) t.add(t.BOX, '#fff0d6', -.036 + i * .024, -.17 - (i % 2) * .012, .012 - (i % 2) * .024, .3 * i, .5 * i, .4, .03, .03, .03);
          t.paint(t.turn([[0, -.348], [.066, -.342], [.092, -.295], [.094, -.215], [.07, -.13], [.022, -.055], [.014, -.035], [.034, -.005], [.046, .01]]), 128, 128, (g, w, h) => { g.fillStyle = 'rgba(235,248,255,.16)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; for (const x of [12, 44, 76, 108]) g.fillRect(x, 20, 5, 84); g.fillRect(0, 0, w, 8); }, 0, 0, 0, 0, 0, 0, 1, 1, .74, { both: 1, clear: 1 });
          t.ring('#e0342c', .017, .006, 0, -.04, 0, P / 2, 0, 0); t.rod(PINK, .012, -.29, .01, -.02, .0, .012, .0075); t.rod(WHITE, -.02, .0, .012, -.03, .05, .016, .0078); t.rod(PINK, -.03, .05, .016, -.075, .085, .03, .0075); for (const [x, y, z] of [[.03, -.25, .058], [-.035, -.21, .056], [-.01, -.28, .06], [.025, -.27, -.06], [-.03, -.23, -.058]]) t.add(t.LOW, '#ffd9a8', x, y, z, 0, 0, 0, .006, .006, .004); }
      }
    };
  })();
  // Tita Glo, drama queen of the barangay: emerald sequin gown with a slit, violet feather boa, silk turban, giant shades, opera gloves, and her own Best Actress trophy
  W.glo = (() => {
    const G = '#0c9a6c', G2 = '#06694c', GOLD = '#ffc531', GOLD2 = '#d8920f', V = '#8a35c9', V2 = '#c98bf2', V3 = '#5d1b94', CREAM = '#fff3dc', PI = Math.PI;
    const rnd = n => { const v = Math.sin(n * 91.7 + 1.3) * 4375.85; return v - Math.floor(v); };
    // a surface from p(u, v) -> [x, y, z]; u runs round the body (0 back, .25 right, .5 front), v runs up
    const sheet = (nu, nv, p) => { const P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = p(i / nu, j / nv); P.push(q[0], q[1], -q[2]); U.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b + 1, a, b + 1, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const cut = (pts, d) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q))), { depth: d, bevelEnabled: false });
    const star = (r, d) => cut(Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, q = i % 2 ? r * .45 : r; return [Math.sin(a) * q, Math.cos(a) * q]; }), d);
    const at = (rows, y) => { for (let i = 1; i < rows.length; i++) if (y >= rows[i][0]) { const a = rows[i - 1], b = rows[i], k = Math.min(1, (y - b[0]) / (a[0] - b[0])); return [1, 2].map(n => b[n] + (a[n] - b[n]) * k); } return rows[rows.length - 1].slice(1); };
    const CUTLINE = [[1.33, .195, .134], [1.27, .214, .152], [1.18, .192, .142], [1.05, .168, .122], [.98, .17, .124], [.9, .194, .15], [.8, .212, .182], [.66, .222, .205], [.5, .25, .245], [.3, .32, .33], [.12, .4, .43]];
    const tuft = () => { const N = 9, P = [0, 0, .55, 0, 0, -.55], I = []; for (let i = 0; i < 2 * N; i++) { const a = i * PI / N, r = i % 2 ? .62 : .92 + rnd(i) * .3; P.push(Math.cos(a) * r, Math.sin(a) * r, (i % 2 ? .05 : -.3) + rnd(i + 5) * .25); I.push(0, 2 + i, 2 + (i + 1) % (2 * N), 1, 2 + (i + 1) % (2 * N), 2 + i); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const fluff = (t, pts, r, seed) => { // ostrich boa: many ragged feather ruffles threaded on a line
      const c = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], -q[2]))), n = Math.round(c.getLength() / (t.few ? .036 : .021)), g = tuft();
      for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), d = c.getTangentAt(i / n), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), i * 1.1 + seed))), R = r * (i > n - 3 ? .75 : .85 + rnd(i + seed) * .35); t.add(g, [V, '#a04be0', V3, V, V2][i % 5], q.x, q.y, -q.z, e.x, e.y, e.z, R, R, R * 1.1); } };
    return {
      look: { top: G, bot: G, trim: GOLD, kind: 'gown', sleeve: 0, shoes: 'own', hs: 'bald', hair: '#6b2f22', fat: 1.13, face: { jaw: 1.06, lash: 1, lid: '#2fc79a', lip: '#d3123f', cheek: '#e0705e', brow: .8, browy: .014, tilt: .2, browc: '#4a1f16', smile: 1.05 } },
      tailAt: [0, 1.36, -.17],
      hair: { body(t) { const h = t.k.hair; if (t.k.off && t.k.off.hat) t.add(t.H, h, 0, 1.672, -.03, 0, 0, 0, .163, .168, .172); t.add(t.BALL, h, 0, 1.6, -.085, 0, 0, 0, .152, .13, .105); t.add(t.BALL, h, 0, 1.525, -.08, 0, 0, 0, .165, .085, .105); for (const s of [-1, 1]) { t.add(t.BALL, h, s * .15, 1.64, .015, 0, 0, s * .06, .03, .085, .06); t.add(t.BALL, h, s * .157, 1.54, .012, 0, 0, s * .1, .036, .075, .066); if (t.k.off && t.k.off.hat) t.add(t.BALL, h, s * .07, 1.768, .075, .5, 0, -s * .5, .075, .03, .07); }
        if (t.k.off) { t.add(t.T.mini, t.k.bot, 0, 0, 0, 0, 0, 0, t.f, 1, t.f * .88); t.add(t.T.band, GOLD, 0, .6, 0, 0, 0, 0, .258 * t.f, .022, .227 * t.f); t.add(t.T.band, GOLD, 0, .9, 0, 0, 0, 0, .196 * t.f, .036, .158 * t.f); } } },
      clothes: {
        body(t) {
          const f = t.f, slit = 2.42;
          const g = sheet(t.few ? 30 : 44, t.few ? 11 : 17, (u, v) => {
            const a = u * 2 * PI, front = (1 - Math.cos(a)) / 2, near = Math.max(0, 1 - Math.abs(a - slit) / .5), hem = Math.min(.74, .13 + .2 * front + .6 * Math.pow(near, .75)), y = v > .55 ? .9 + (v - .55) / .45 * .42 : hem + (.9 - hem) * v / .55;
            const [rx, rz] = at(CUTLINE, y), low = Math.max(0, Math.min(1, (.72 - y) / .5)), w = 1 + low * .06 * Math.sin(a * 9), back = a < PI / 2 || a > PI * 1.5 ? 1 + low * .16 * Math.cos(a) : 1, heart = v > .97 ? .022 * Math.cos((a - PI) * 6) * (Math.abs(a - PI) < .8 ? -1 : 0) : 0;
            return [Math.sin(a) * rx * f * w, y + heart, -Math.cos(a) * rz * f * w * back]; });
          t.paint(g, 512, 512, (c, w, h) => {
            const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#18c48a'); q.addColorStop(.42, '#0a8a60'); q.addColorStop(1, '#0cb07a'); c.fillStyle = q; c.fillRect(0, 0, w, h);
            for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const n = rnd(x * 3.1 + y * 17.3), X = x * 8 + (y % 2) * 4, Y = y * 8 + 4; c.fillStyle = n > .93 ? '#d8ffe9' : n > .78 ? '#4fe3b0' : n > .4 ? '#0fa574' : '#067a55'; c.beginPath(); c.arc(X, Y, 3.3, 0, 7); c.fill(); }
            c.strokeStyle = '#ffd75e'; c.lineWidth = 3.5; for (const X of [0, w / 2, w]) for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(X + i * 5, h * .47); c.quadraticCurveTo(X + i * 16, h * .62, X + i * 25, h * (.9 - Math.abs(i) * .045)); c.stroke(); c.beginPath(); c.moveTo(X + i * 5, h * .4); c.lineTo(X + i * 14, h * (.1 + Math.abs(i) * .04)); c.stroke(); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(X + i * 25, h * (.91 - Math.abs(i) * .045), 5, 0, 7); c.fill(); }
            c.fillStyle = '#ffc531'; c.fillRect(0, h * .965, w, h); c.fillRect(0, 0, w, 11); c.fillStyle = '#fff3dc'; for (let x = 0; x < w; x += 12) { c.beginPath(); c.arc(x + 6, h * .962, 3.5, 0, 7); c.fill(); }
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          // jewelled belt
          t.add(t.T.band, GOLD, 0, 1.0, 0, 0, 0, 0, .18 * f, .045, .133 * f); t.add(t.BALL, '#ff3d6e', 0, 1.0, .135 * f, 0, 0, 0, .026, .03, .016); t.ring('#fff0a8', .032, .007, 0, 1.0, .138 * f);
        }
      },
      hat: { body(t) { // silk turban
        t.add(t.turn([[0, .165], [.07, .16], [.135, .125], [.172, .06], [.178, 0], [.165, -.03]]), V, 0, 1.7, -.02, -.06, 0, 0, 1, 1, 1.08);
        for (let i = 0; i < 4; i++) for (const s of [-1, 1]) t.ring(i % 2 ? V : '#a452e0', .158 - i * .012, .03 - i * .002, 0, 1.726 + i * .024, -.015 - i * .006, PI / 2 + .1 + i * .05, s * (.2 + i * .05), 0, 1.04, 1.1, .8);
        t.add(t.BALL, V3, 0, 1.752, .165, 0, 0, 0, .042, .062, .034); // knot
        t.add(t.BALL, '#ff3d6e', 0, 1.755, .2, 0, 0, 0, .021, .026, .012); t.ring(GOLD, .029, .008, 0, 1.755, .197, 0, 0, 0, 1, 1.2, 1); if (!t.few) for (let i = 0; i < 8; i++) t.add(t.LOW, CREAM, Math.sin(i * .785) * .04, 1.755 + Math.cos(i * .785) * .047, .193, 0, 0, 0, .007);
        for (let i = 0; i < 3; i++) t.add(t.turn([[0, 0], [.014, .03], [.03, .1], [.028, .16], [0, .2]], 6), i === 1 ? '#25c48c' : CREAM, -.06 - i * .025, 1.79 - i * .02, .12 - i * .06, 1.15, .5, .25 + i * .22, 1, 1, .3); // plumes lying back
      } },
      props: {
        body(t) {
          const f = t.f;
          // giant gold cat-eye shades
          for (const s of [-1, 1]) { t.add(t.BALL, '#2a1038', s * .07, 1.632, .158, 0, -s * .32, 0, .06, .05, .022); t.ring(GOLD, .055, .0095, s * .07, 1.634, .166, 0, -s * .32, 0, 1.13, .94, 1); t.add(t.CONE, GOLD, s * .135, 1.682, .138, 0, 0, -s * .95, .016, .06, .014); t.add(t.BOX, GOLD, s * .147, 1.65, .06, 0, s * .1, 0, .009, .02, .17); t.add(t.LOW, '#ffffff', s * .052, 1.652, .1805, 0, 0, s * .5, .018, .007, .004); if (!t.few) for (let i = 0; i < 3; i++) t.add(t.LOW, '#ffffff', s * (.1 + i * .014), 1.677 + i * .003, .163 - i * .012, 0, 0, 0, .006); }
          t.add(t.BOX, GOLD, 0, 1.642, .185, 0, 0, 0, .04, .011, .008); t.add(t.LOW, '#2a1038', .062, 1.56, .137, 0, 0, 0, .0065); // beauty mark
          for (const s of [-1, 1]) { t.ring(GOLD, .027, .006, s * .165, 1.535, .0, 0, PI / 2 - s * .5, 0); t.add(t.LOW, '#25c48c', s * .164, 1.57, .004, 0, 0, 0, .012); t.add(t.LOW, CREAM, s * .166, 1.497, 0, 0, 0, 0, .011); } // earrings
          for (let q = 0; q < 2; q++) { const n = t.few ? 9 : 15 + q * 4; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 3, c = Math.cos(a); t.add(t.LOW, q ? '#ffe9c9' : CREAM, Math.sin(a) * (.088 + q * .03), 1.425 - c * (.035 + q * .05), (t.k.off ? .03 : .012) + c * (.08 + q * .055), 0, 0, 0, t.few ? .018 : .0135); } } // pearls
          // boa: a low swag across the front, over both shoulders; the ends stream behind (tail)
          fluff(t, [[-.16 * f, 1.36, -.15], [-.19 * f, 1.42, -.03], [-.17 * f, 1.35, .12], [-.08, 1.22, .2], [.04, 1.19, .21], [.13 * f, 1.28, .17], [.165 * f, 1.4, .05], [.17 * f, 1.4, -.07], [.19 * f, 1.3, -.17], [.215 * f, 1.16, -.17]], .07, 3);
          // big golden bow
          const y = .98, z = -.185 * f;
          for (const s of [-1, 1]) { const L = t.turn([[.02, 0], [.06, .06], [.115, .17], [.135, .26], [.115, .32], [.06, .315], [0, .25]], t.few ? 9 : 14); t.add(L, GOLD, s * .01, y, z - .015, 0, 0, -s * 1.28, 1, 1, .42); t.add(t.BALL, GOLD2, s * .228, y + .068, z - .063, 0, 0, -s * 1.28, .07, .058, .012); t.rod('#fff0a8', s * .04, y + .008, z - .05, s * .13, y + .036, z - .078, .011, .004);
            t.add(cut([[-.035, 0], [.035, 0], [.085, -.42], [0, -.35], [-.085, -.42]], .014), s < 0 ? GOLD : '#f5b21e', s * .02, y - .02, z - .03, .3, 0, s * .3); }
          t.add(t.BALL, '#ffe08a', 0, y, z - .035, 0, 0, 0, .05, .062, .045); t.add(t.BALL, '#ff3d6e', 0, y, z - .077, 0, 0, 0, .022, .027, .012);
          // folded clapperboard on a gold chain
          const cz = -.165 * f; t.add(t.BOX, '#20242c', .01, 1.215, cz, .06, 0, .1, .27, .19, .018); t.add(t.BOX, '#20242c', .0, 1.343, cz + .008, .06, 0, .2, .28, .042, .02); for (let i = 0; i < 5; i++) t.add(t.BOX, CREAM, -.108 + i * .054, 1.343 + (i - 2) * .0108, cz - .0005, .06, 0, .55, .022, .043, .008);
          t.paint(new THREE.PlaneGeometry(.262, .182), 256, 180, (c, w, h) => { c.fillStyle = '#20242c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff3dc'; c.lineWidth = 5; c.strokeRect(7, 7, w - 14, h - 14); c.fillStyle = '#ffd23f'; c.font = '900 82px "Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('CUT!', w / 2, 104); c.fillStyle = '#fff3dc'; c.font = 'bold 24px sans-serif'; c.fillText('TAKE 99  IYAK PA', w / 2, 150); }, .01, 1.215, cz - .0135, .06, 0, .1);
          t.rope(GOLD, [[-.12, 1.33, cz], [-.14, 1.42, -.07]], .007); t.rope(GOLD, [[.125, 1.3, cz], [.14, 1.41, -.07]], .007);
        },
        calf(t) { // gold heels
          t.add(t.BALL, t.k.skin, 0, -.365, .035, -.5, 0, 0, .042, .034, .085); t.add(t.BALL, GOLD, 0, -.396, .1, -.08, 0, 0, .05, .026, .07); t.add(t.BALL, GOLD, 0, -.355, -.015, 0, 0, 0, .046, .042, .05); t.add(t.BOX, GOLD2, 0, -.392, .04, -.52, 0, 0, .06, .012, .13); t.rod(GOLD, 0, -.35, -.035, 0, -.42, -.045, .018, .009); t.add(t.T.band, GOLD, 0, -.3, 0, 0, 0, 0, .046, .018, .046); t.add(t.LOW, '#ff3d6e', 0, -.376, .135, 0, 0, 0, .016, .014, .012);
        },
        arm(t) { t.add(t.turn([[.055, -.15], [.06, -.155], [.054, -.22], [.049, -.27], [0, -.31]], 10), CREAM, 0, 0, 0); t.add(t.T.band, GOLD, 0, -.155, 0, 0, 0, 0, .0605, .016, .0605); },
        fore(t) {
          t.add(t.T.fore, CREAM, 0, 0, 0, 0, 0, 0, 1.13, 1.01, 1.13); t.add(t.BALL, CREAM, 0, -.262, 0, 0, 0, 0, .038, .052, .028); t.add(t.BALL, CREAM, t.side > 0 ? -.027 : .027, -.25, .02, .4, 0, 0, .017, .036, .017); for (let i = 0; i < 4; i++) t.add(t.PIPE, CREAM, -.021 + i * .014, -.316, 0, 0, 0, 0, .0112, .064, .0125);
          t.add(t.T.band, GOLD, 0, -.2, 0, 0, 0, 0, .042, .026, .042); t.add(t.LOW, '#25c48c', 0, -.2, .042, 0, 0, 0, .014, .016, .008);
        },
        hang(t) { // trophy, carried by one of its big handles so that it always stands upright
          const X = -.13; t.add(t.turn([[0, -.24], [.075, -.24], [.075, -.2], [.055, -.195], [.055, -.165], [0, -.165]], 8), '#5b2a22', X, 0, 0); t.add(t.T.band, GOLD, X, -.212, 0, 0, 0, 0, .0765, .022, .0765);
          t.add(t.turn([[.05, -.165], [.022, -.14], [.018, -.1], [.034, -.085], [.022, -.07], [.06, -.045], [.088, .01], [.1, .09], [.107, .095], [.095, .088], [.08, .02], [0, -.02]], 14), GOLD, X, 0, 0);
          for (const s of [-1, 1]) t.ring(GOLD, .05, .012, X + s * .112, .022, 0, 0, 0, 0, .95, 1.15, 1); t.rod(GOLD2, X, -.02, 0, X, .13, 0, .012); t.add(star(.085, .03), '#ffe27a', X, .18, .015); for (const s of [0, PI]) t.add(star(.042, .012), '#ffffff', X, .03, s ? .096 : -.096, 0, s);
        },
tail(t) { fluff(t, [[-.17 * t.f, .02, .03], [-.21 * t.f, -.1, -.05], [-.26, -.3, -.13], [-.26, -.52, -.13], [-.31, -.72, -.05], [-.3, -.9, -.07]], .078, 9); }
      }
    };
  })();
  // Ate Grace, nurse just off duty: heart-print scrubs, cropped knitted cardigan, clogs, pens in her bun, first-aid backpack with bandage rolls, giant water jug
  W.grace = (() => {
    const surf = (fn, nu, nv, join) => { const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, q = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(q.getX(i), q.getY(i))); g.computeVertexNormals(); if (join) { const n = g.attributes.normal, v = new THREE.Vector3(); for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu; v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; }; // bent sheet; here +z is the BACK
    const soft = (w, h, d, r) => { const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], a = [0, 0, 0], e = [0, 0, 0]; for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)]; for (let k = 0; k < 3; k++) { a[k] = Math.sign(c[k]) * (H[k] - r); e[k] = Math.abs(c[k]) > .4 ? Math.sign(c[k]) : 0; } const L = Math.hypot(...e) || 1; p.setXYZ(i, ...a.map((v, k) => v + e[k] / L * r)); n.setXYZ(i, e[0] / L, e[1] / L, e[2] / L); } return g; }; // rounded box
    const belt = (pts, w, th, n = 10) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, -z))), T = new THREE.Vector3(), N = new THREE.Vector3(), A = new THREE.Vector3(), P = new THREE.Vector3(); return surf((u, v) => { c.getPoint(u, P); c.getTangent(u, T); N.set(P.x * .4, P.y - Math.min(1.2, P.y), P.z); N.addScaledVector(T, -N.dot(T)).normalize(); A.crossVectors(T, N); const a = v * 6.2832, k = Math.cos(a) * w / 2, q = Math.sin(a) * th / 2; return [P.x + A.x * k + N.x * q, P.y + A.y * k + N.y * q, P.z + A.z * k + N.z * q]; }, n, 6); }; // flat strap that hugs the body
    const foot = (w, h, L, n = 8) => { const s = new THREE.Shape(), q = L / 2 - w / 2; s.absarc(0, q, w * .43, 0, Math.PI, false); s.absarc(0, -q, w * .5, Math.PI, Math.PI * 2, false); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: n }); g.rotateX(Math.PI / 2); g.translate(0, h / 2, 0); return g; }; // flat shoe sole, toe to the front
    const twin = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.setIndex([...g.index.array].slice(24, 36)); g.clearGroups(); return g; }; // two faces of a card: reads right from both sides
    const half = (side, f, rows) => { const n = rows.length - 1, s = Math.sign(side), sheet = (fn, nu) => surf((u, v) => { const i = Math.min(n - 1, Math.floor((1 - v) * n)), e = (1 - v) * n - i, [y, a, b] = rows[i].map((q, k) => q + (rows[i + 1][k] - q) * e), [x, z] = fn(u, a * f, b * f); return [s * (x - .088 * f), y, s * z]; }, nu, n); return merge([sheet((u, a, b) => { const q = -.03 + u * 3.2016; return [Math.sin(q) * a, Math.cos(q) * b]; }, 16), 0, 0, .78, 1], [sheet((u, a, b) => [-.03 * Math.sin(u * 3.1416), -b * (1 - u * 2) * .985], 4), .78, 0, .22, 1]); }; // half a skirt that moves with its own leg; standing still the two halves make one. rows: [y, half width, half depth]
    const merge = (...L) => { const g = new THREE.BufferGeometry(), P = [], N = [], U = []; for (const [q0, u0, v0, uw, vh] of L) { const q = q0.toNonIndexed(), uv = q.attributes.uv.array; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < uv.length; i += 2) U.push(u0 + uv[i] * uw, v0 + uv[i + 1] * vh); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; }; // several sheets that share one drawing
    const SC = '#1fb5b8', CO = '#ff8273', WH = '#fffaf2', PACK = '#2f9e55', GOLD = '#ffd23f', PK = '#ff9fc0', TAU = Math.PI * 2;
    const heart = r => { const s = new THREE.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 1.9, r * .25, -r * .95, r * 1.35, 0, r * .45); s.bezierCurveTo(r * .95, r * 1.35, r * 1.9, r * .25, 0, -r); return s; };
    const ink = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.9, y - r * .25, x - r * .95, y - r * 1.35, x, y - r * .45); g.bezierCurveTo(x + r * .95, y - r * 1.35, x + r * 1.9, y - r * .25, x, y + r); g.fill(); };
    const shell = (R, a0, a1, wob = 0) => (u, v) => { const n = R.length - 1, i = Math.min(n - 1, Math.floor(v * n)), e = v * n - i, a = a0 + (a1 - a0) * u, r = R[i][0] + (R[i + 1][0] - R[i][0]) * e + wob * Math.sin(a * 8) * Math.max(0, 1 - v * 2.5); return [Math.sin(a) * r, R[i][1] + (R[i + 1][1] - R[i][1]) * e, Math.cos(a) * r]; };
    const prints = (t, pts) => { const g = new THREE.ShapeGeometry(heart(.02), 3); pts.forEach(([a, y, r], i) => t.add(g, i % 3 ? '#ffffff' : GOLD, Math.sin(a) * r, y, -Math.cos(a) * r, 0, a, (i % 2 ? .3 : -.25))); };
    return {
      look: { top: SC, bot: SC, trim: '#14888c', kind: 'pants', sleeve: 1, shoes: 'own', hs: 'bun', s: .99, face: { lash: 1, lip: '#c93a4c', jaw: 1.06, nose: .92, smile: 1.15, browy: .008, brow: .85, tilt: .13 } },
      tailAt: [.135, 1.345, -.375],
      hair: { body(t) { const h = t.k.hair;
        t.add(t.SMOOTH, h, 0, 1.765, -.185, 0, 0, 0, .1, .088, .085); for (let i = 0; i < 6; i++) { const a = i * 1.05; t.add(t.LOW, h, Math.cos(a) * .065, 1.775 + Math.sin(a) * .052, -.215, 0, 0, a, .05, .034, .045); } t.add(t.turn([[.08, -.02], [.1, 0], [.08, .02]]), GOLD, 0, 1.745, -.135, 1.0, 0, 0); // big bun and scrunchie
        for (const [x0, y0, x1, y1, c, d] of [[.1, 1.7, -.15, 1.852, '#2f5fd0', '#ffffff'], [-.1, 1.705, .15, 1.848, '#e8472f', GOLD]]) { const z = c === '#2f5fd0' ? -.19 : -.215; t.rod(c, x0, y0, z, x1, y1, z, .0115); t.rod(d, x0, y0, z, x0 + (x0 - x1) * .1, y0 + (y0 - y1) * .1, z, .009, .003); t.rod(d, x1 * .93, y1 - .008, z - .01, x1 * .6, y1 - .055, z - .015, .004); } // pens
        for (const s of [-1, 1]) t.add(belt([[s * .135, 1.71, .07], [s * .152, 1.65, .07], [s * .15, 1.6, .066], [s * .156, 1.56, .078]], .014, .01, 6), h); } }, // loose strands
      clothes: {
        body(t) {
          t.paint(surf(shell([[.19, .825], [.172, .93], [.158, 1.04], [.18, 1.17], [.2, 1.28], [.185, 1.362], [.112, 1.418], [.062, 1.446]], 0, TAU, .003), t.few ? 16 : 28, 7, 1), 512, 512, (g, w, h) => { g.fillStyle = SC; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 11; x++) { const X = (x + (y % 2) * .5) * w / 11, Y = 150 + y * 46; ink(g, X, Y, 12, ['#ffffff', GOLD, '#ffb3cc'][(x + y * 2) % 3]); }
            g.fillStyle = '#14888c'; g.fillRect(0, h - 20, w, 20); const c = w / 2; g.beginPath(); g.moveTo(c - 92, 0); g.lineTo(c, 218); g.lineTo(c + 92, 0); g.closePath(); g.fillStyle = WH; g.fill(); g.lineWidth = 17; g.strokeStyle = '#14888c'; g.stroke(); }, 0, 0, 0, 0, 0, 0, t.f * 1.1, 1, t.d * 1.19, { both: 1 });
          // knitted cardigan, cropped and open
          const K = [[.166, .945], [.172, .965], [.168, 1.05], [.186, 1.17], [.203, 1.28], [.188, 1.366], [.12, 1.42], [.085, 1.45]], g0 = .5;
          t.paint(surf(shell(K, Math.PI + g0, Math.PI * 3 - g0), t.few ? 16 : 28, 7), 512, 512, (g, w, h) => { g.fillStyle = CO; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,20,30,.28)'; g.lineWidth = 3; for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 14) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 9); g.lineTo(x + 16, y); g.stroke(); }
            g.fillStyle = WH; g.fillRect(0, 168, w, 62); g.fillStyle = GOLD; g.fillRect(0, 158, w, 9); g.fillRect(0, 231, w, 9); for (let x = 20; x < w; x += 43) ink(g, x, 200, 15, CO); g.fillStyle = '#ef5a50'; g.fillRect(0, h - 78, w, 78); g.fillStyle = CO; for (let x = 0; x < w; x += 14) g.fillRect(x, h - 78, 7, 78); }, 0, 0, 0, 0, 0, 0, t.f * 1.17, 1, t.d * 1.34, { both: 1 });
          for (const s of [-1, 1]) { const P = K.map(([r, y]) => [s * Math.sin(g0) * r * t.f * 1.175, y, Math.cos(g0) * r * t.d * 1.36 + .002]); t.add(belt(P, .034, .014, 12), '#ef5a50'); if (s < 0) for (let i = 0; i < 4; i++) { const q = P[i + (i > 0 ? 1 : 0)]; if (q) t.add(t.SMOOTH, GOLD, q[0], q[1], q[2] + .009, 0, 0, 0, .013, .013, .006); } }
          // pockets on the scrubs, lollipop
          for (const s of [-1, 1]) t.add(soft(.085, .075, .01, .004), '#14888c', s * .1, .885, .136, -.1, s * -.45, 0); t.rod('#ffffff', .1, .9, .145, .108, .965, .156, .004); t.add(t.SMOOTH, '#ff4f8b', .11, .98, .158, 0, 0, 0, .024, .024, .01); t.ring('#ffffff', .012, .003, .11, .98, .168);
        },
        arm(t) { t.add(t.turn([[.072, -.288], [.084, -.24], [.094, -.14], [.09, -.03], [.07, .052], [0, .084]]), CO); t.add(t.T.band, WH, 0, -.13, 0, 0, 0, 0, .0965, .05, .0965); t.add(t.T.band, GOLD, 0, -.165, 0, 0, 0, 0, .0955, .014, .0955); t.add(t.T.band, GOLD, 0, -.095, 0, 0, 0, 0, .096, .014, .096); if (!t.few) { const g = new THREE.ShapeGeometry(heart(.014), 3); for (let i = 0; i < 9; i++) { const a = i * .698; t.add(g, CO, Math.sin(a) * .0985, -.13, -Math.cos(a) * .0985, 0, a, 0); } } },
        fore(t) { t.add(t.turn([[.058, -.1], [.066, -.07], [.073, -.01], [.06, .05]]), CO); for (let i = 0; i < 3; i++) t.add(t.T.band, i % 2 ? CO : '#ef5a50', 0, -.1 - i * .018, 0, 0, 0, 0, .061 - i * .001, .02, .061 - i * .001); },
        thigh(t) { const P = []; for (let i = 0; i < 9; i++) { const y = -.07 - i * .038; P.push([i * 2.4 + t.side * 3, y, (.1165 + (y + .04) * .045) * t.f + .003]); } prints(t, P); },
        calf(t) { const P = []; for (let i = 0; i < 6; i++) P.push([i * 2.4 + t.side * 5 + 1, -.04 - i * .042, .0925]); prints(t, P); t.add(t.T.band, '#14888c', 0, -.325, 0, 0, 0, 0, .0855, .034, .0855); }
      },
      props: {
        calf(t) { // clogs and striped socks
          for (let i = 0; i < 3; i++) t.add(t.T.band, i % 2 ? WH : '#b58cff', 0, -.325 - i * .02, -.004, 0, 0, 0, .052, .022, .056);
          t.add(foot(.15, .036, .29), WH, 0, -.4, .05); t.add(foot(.153, .01, .293), '#ffb000', 0, -.417, .05); const up = surf((u, v) => { const a = (u - .5) * Math.PI * 1.02, k = Math.sqrt(1 - v * v * .96); return [-Math.sin(a) * .073 * k, v * .09, -Math.cos(a) * .15 * (k * .75 + .25)]; }, 12, 5); t.add(up, GOLD, 0, -.387, .04); t.add(up, '#e0a800', 0, -.3905, .041, 0, 0, 0, .97, .97, .97);
          t.add(belt([[-.07, -.355, .05], [-.066, -.34, -.03], [0, -.335, -.088], [.066, -.34, -.03], [.07, -.355, .05]].map(([x, y, z]) => [x, y, z]), .022, .01, 10), '#ffb000'); for (const s of [-1, 1]) t.add(t.LOW, WH, s * .071, -.352, .045, 0, 0, 0, .008, .012, .012);
          t.add(new THREE.ExtrudeGeometry(heart(.022), { depth: .006, bevelEnabled: false, curveSegments: 4 }), CO, 0, -.318, .138, 2.25, Math.PI, 0); if (!t.few) for (let i = 0; i < 4; i++) t.add(t.LOW, '#b87f00', (i % 2 ? 1 : -1) * .032, -.325 - (i > 1 ? .014 : 0), .11 + (i > 1 ? .035 : 0), 0, 0, 0, .008, .007, .008); },
        body(t) {
          // face mask pulled under the chin
          const mask = (e, y0, y1, n) => surf((u, v) => { const q = (u - .5) * 2.7, Y = y0 + (y1 - y0) * v + Math.pow(Math.abs(u - .5) * 2, 2) * .022, c = Math.sqrt(Math.max(.05, 1 - Math.pow((Y - 1.545) / .112, 2))); return [-Math.sin(q) * (.124 + e) * c, Y, -.022 - Math.cos(q) * (.142 + e) * c]; }, 14, n); t.add(mask(.004, 1.45, 1.51, 4), '#8fd8f2'); for (const y of [1.468, 1.484, 1.5]) t.add(mask(.0075, y, y + .006, 1), '#d8f4ff'); for (const s of [-1, 1]) t.rope('#ffffff', [[s * .112, 1.518, .05], [s * .14, 1.55, .03], [s * .158, 1.585, -.01]], .004);
          for (const s of [-1, 1]) { t.add(t.LOW, GOLD, s * .162, 1.562, .004, 0, 0, 0, .012, .012, .012); } t.add(t.LOW, '#4a2418', -.05, 1.552, .147, 0, 0, 0, .005); // earrings, beauty mark
          // stethoscope
          const S = '#6a4fd0'; t.add(belt([[-.068, 1.2, .18], [-.1, 1.3, .176], [-.112, 1.4, .1], [-.095, 1.452, 0], [0, 1.462, -.085], [.095, 1.452, 0], [.112, 1.4, .1], [.098, 1.3, .176], [.062, 1.18, .18], [.075, 1.09, .172]], .021, .019, t.few ? 18 : 30), S);
          t.add(t.CYL, '#dfe6ea', .077, 1.07, .176, Math.PI / 2 + .1, 0, 0, .034, .02, .034); t.add(t.CYL, S, .077, 1.07, .188, Math.PI / 2 + .1, 0, 0, .023, .008, .023); for (const s of [-1, 1]) { t.rope('#dfe6ea', [[-.068, 1.205, .18], [-.068 + s * .03, 1.16, .182], [-.068 + s * .024, 1.11, .178]], .0055); t.add(t.LOW, '#2b2f38', -.068 + s * .024, 1.102, .178, 0, 0, 0, .01); }
          // watch pinned on upside down
          t.add(soft(.05, .018, .01, .004), GOLD, -.135, 1.262, .146, 0, .55, 0); t.add(t.BOX, GOLD, -.135, 1.238, .148, 0, .55, 0, .012, .035, .004); t.add(t.CYL, GOLD, -.135, 1.2, .151, Math.PI / 2, 0, .55, .03, .012, .03); t.add(t.CYL, '#ffffff', -.138, 1.2, .156, Math.PI / 2, 0, .55, .024, .01, .024); t.add(t.BOX, '#2b2f38', -.141, 1.208, .1625, 0, .55, 0, .004, .018, .002); t.add(t.BOX, '#2b2f38', -.147, 1.2, .1595, 0, .55, 0, .014, .004, .002);
          // first-aid backpack
          const z = -.165 * Math.max(1, t.f); for (const s of [-1, 1]) t.add(belt([[s * .115, 1.33, z - .02], [s * .122, 1.432, -.08], [s * .128, 1.432, .05], [s * .15, 1.31, .158], [s * .162, 1.15, .15], [s * .212, 1.03, .04], [s * .18, 1.0, z - .03]], .046, .018, 18), '#1d7a3e');
          t.add(soft(.39, .36, .17, .06), PACK, 0, 1.14, z - .1); t.add(soft(.33, .3, .03, .014), '#48bd70', 0, 1.14, z - .186); t.add(t.BOX, WH, 0, 1.14, z - .1, 0, 0, 0, .393, .012, .174); for (const s of [-1, 1]) { t.add(soft(.03, .06, .035, .008), GOLD, s * .187, 1.14, z - .145); t.add(soft(.05, .2, .11, .02), '#1d7a3e', s * .2, 1.06, z - .08); }
          t.add(new THREE.ExtrudeGeometry(heart(.1), { depth: .016, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1, curveSegments: 10 }), '#ffffff', 0, 1.13, z - .198);
          for (let i = 0; i < 3; i++) { const x = (i - 1) * .118, r = i === 1 ? .062 : .053, y = 1.322 + r; t.add(t.CYL, WH, x, y, z - .1, Math.PI / 2, 0, 0, r, .13, r); [.86, .74, .54, .42, .22, .1].forEach((q, j) => t.add(t.CYL, j % 2 ? WH : '#dcb98c', x, y, z - .165 - j * .0015, Math.PI / 2, 0, 0, r * q, .003, r * q)); t.add(t.T.band, i === 1 ? PK : '#8fd6ea', x, y, z - .1, Math.PI / 2, 0, 0, r + .003, .035, r + .003); } // rolled bandages
          t.rod('#f4f7f8', -.212, 1.05, z - .08, -.235, 1.33, z - .08, .017); t.rod(CO, -.216, 1.1, z - .099, -.232, 1.28, z - .099, .005); t.add(t.SMOOTH, CO, -.236, 1.345, z - .08, 0, 0, 0, .024, .026, .024); // thermometer
          t.rod('#c9d4da', .205, 1.1, z - .07, .215, 1.27, z - .07, .008); t.rod('#c9d4da', .218, 1.1, z - .1, .2, 1.27, z - .1, .008); for (const q of [0, 1]) t.ring('#ff4f8b', .024, .008, .215 - q * .016, 1.297, z - .07 - q * .03, 0, .5, 0); // scissors
        },
        tail(t) { for (const m of [-1, 1]) t.add(surf((u, v) => [(u - .5) * .062 * m + Math.sin(v * 6) * .012, -v * .36, .006 + m * -.002 + Math.pow(Math.sin(v * 7), 2) * .03 + v * .02], 1, 10), m < 0 ? WH : '#f0e2cc'); }, // a bandage that came loose
        hang(t) { // giant insulated jug
          const x = -.07, y = -.235; t.rope('#7b3fd0', [[0, -.005, 0], [x - .07, -.005, 0]], .016); t.rope('#7b3fd0', [[0.005, 0, 0], [.012, -.06, 0], [.01, -.11, 0]], .013); t.rope('#7b3fd0', [[x - .07, 0, 0], [x - .082, -.06, 0], [x - .08, -.11, 0]], .013);
          t.paint(new THREE.CylinderGeometry(.102, .096, .25, t.few ? 12 : 20, 1, true), 512, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ff5d9a'); q.addColorStop(.55, '#ff9fc0'); q.addColorStop(1, '#b58cff'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.textAlign = 'center'; for (const X of [0, w / 2, w]) { g.fillStyle = '#ffffff'; g.font = 'bold 54px sans-serif'; g.fillText('TUBIG', X, 92, 150); g.fillText('MUNA', X, 148, 150); for (let i = 0; i < 5; i++) g.fillRect(X + 92, 50 + i * 36, i % 2 ? 18 : 32, 6); ink(g, X, 196, 24, '#ffffff'); } }, x, y, 0);
          t.add(t.turn([[0, -.03], [.088, -.03], [.1, -.005], [.096, 0]]), '#7b3fd0', x, y - .125, 0); t.add(t.turn([[0, .075], [.05, .07], [.056, .03], [.098, .022], [.106, 0], [.102, -.012]]), '#7b3fd0', x, y + .125, 0); t.add(t.CYL, WH, x, y + .196, 0, 0, 0, 0, .03, .03, .03);
          for (const s of [-1, 1]) t.add(t.SMOOTH, GOLD, x + s * .088, y + .122, 0, 0, 0, 0, .014, .022, .026); t.rod('#ffffff', x - .01, y + .2, .03, x - .03, y + .29, .06, .008);
        }
      }
    };
  })();
  // Inday, the mango grower: plaid patadyong, yellow puff-sleeve blouse, green headscarf with a flower, a bamboo basket of mangoes and a picking pole on her back, a bunch of mangoes in hand
  W.inday = (() => {
    const YEL = '#ffd32e', PINK = '#c81e74', PLUM = '#6a1a6e', GREEN = '#1f9d4f', LEAF = '#2c8f3a', LEAF2 = '#58b947', CANE = '#e3b465', STRAP = '#8a4f24';
    const even = g => { const p = g.attributes.position, u = g.attributes.uv; let a = 9, b = -9; for (let i = 0; i < p.count; i++) { a = Math.min(a, p.getY(i)); b = Math.max(b, p.getY(i)); } for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) - a) / (b - a)); return g; };
    const wedge = (t, pts, n, cols, ...at) => { const P = (pts[0][1] > pts[pts.length - 1][1] ? pts.slice().reverse() : pts).map(([r, y]) => new THREE.Vector2(r, y)); for (let i = 0; i < n; i++) t.add(new THREE.LatheGeometry(P, 1, i / n * 6.2832, 6.2832 / n), cols[i % cols.length], ...at); };
    const hoop = (t, col, R, th, x, y, z, s = 1, rx = 0, rz = 0) => t.add(new THREE.TorusGeometry(R, th, 5, t.few ? 10 : 18), col, x, y, z, Math.PI / 2 + rx, rz, 0, 1, s, 1);
    const mango = (t, x, y, z, rx, rz, k, i) => { const c = ['#ffc21a', '#ffad14', '#ffd23a', '#a9cf3c'][i % 4]; t.add(t.few ? t.LOWM : t.BALL, c, x, y, z, rx, 0, rz, .052 * k, .07 * k, .046 * k); if (!t.few && i % 4 !== 2) t.add(t.LOWM, i % 4 === 3 ? '#7fb52f' : '#ff7a2a', x + Math.sin(-rz) * .03 * k + .012 * k, y + Math.cos(rz) * Math.cos(rx) * .024 * k, z - .006, rx, 0, rz, .0435 * k, .05 * k, .0425 * k); };
    const leaf = (t, x, y, z, rx, ry, rz, L, i) => t.add(t.few ? t.LOW : t.LOWM, i % 2 ? LEAF : LEAF2, x, y, z, rx, ry, rz, L * .21, L * .5, .007);
    return {
      tailAt: [0, 1.585, -.2],
      look: { top: YEL, bot: PINK, trim: YEL, kind: 'shorts', sleeve: 1, shoes: 'own', hs: 'bald', face: { browc: '#241512', tilt: .07, teeth: 1, nose: .92, jaw: .92, brow: .85, browy: .005, smile: 1.25 } },
      hair: { body(t) { // thick braid over the left shoulder
        const c = t.k.hair, P = [[-.06, 1.53, -.12, .062], [-.115, 1.47, -.07, .046], [-.15, 1.425, .01, .042], [-.158, 1.375, .085, .042], [-.15, 1.315, .14, .041], [-.14, 1.25, .165, .039], [-.132, 1.185, .168, .035], [-.126, 1.13, .162, .029]]; t.add(t.SMOOTH, c, 0, 1.672, -.03, 0, 0, 0, .163, .17, .172); t.add(t.BALL, c, 0, 1.55, -.09, 0, 0, 0, .13, .09, .085); for (const s of [-1, 1]) { t.add(t.BALL, c, s * .056, 1.738, .1, .35, s * .35, s * -.38, .07, .022, .036); t.add(t.BOX, '#1d1216', s * .061, 1.6475, .1525, 0, -s * .3, s * -.06, .056, .0075, .012); t.add(t.BOX, '#1d1216', s * .092, 1.65, .139, 0, -s * .5, s * .55, .022, .006, .008); t.add(t.BALL, c, s * .143, 1.655, .03, 0, 0, s * .05, .018, .066, .034); }
        P.forEach(([x, y, z, r], i) => { t.add(t.BALL, c, x * t.f, y, z, 0, 0, i % 2 ? .55 : -.55, r * 1.05, r * .92, r * .85); }); t.add(t.T.band, '#ff4f9a', -.124 * t.f, 1.098, .158, 0, 0, 0, .023, .022, .023); t.add(t.BALL, c, -.122 * t.f, 1.06, .155, 0, 0, 0, .024, .042, .02);
      } },
      clothes: {
        body(t) {
          t.paint(even(t.turn([[.186, .9], [.184, .95], [.171, 1.05], [.19, 1.18], [.217, 1.29], [.203, 1.36], [.124, 1.418], [.072, 1.445]], t.few ? 12 : 20)), 512, 256, (c, w, h) => {
            c.fillStyle = YEL; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe477'; for (let i = 0; i < 32; i++) c.fillRect(i * 16, 0, 4, h);
            c.fillStyle = t.k.skin; c.beginPath(); c.ellipse(w / 2, 0, 74, 62, 0, 0, 7); c.fill(); for (let i = 0; i <= 15; i++) { const a = i / 15 * Math.PI; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2 + Math.cos(a) * 78, Math.sin(a) * 66, 10, 0, 7); c.fill(); c.fillStyle = '#ffd9e8'; c.beginPath(); c.arc(w / 2 + Math.cos(a) * 78, Math.sin(a) * 66, 4, 0, 7); c.fill(); }
            const bloom = (x, y, s, col) => { c.fillStyle = col; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.257) * s, y + Math.sin(i * 1.257) * s, s * .72, 0, 7); c.fill(); } c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, s * .5, 0, 7); c.fill(); };
            for (const x0 of [0, w / 2, w]) { c.strokeStyle = GREEN; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 - 92, 122); c.quadraticCurveTo(x0 - 40, 178, x0, 150); c.quadraticCurveTo(x0 + 40, 122, x0 + 92, 166); c.stroke(); c.fillStyle = GREEN; for (const [x, y, r] of [[-66, 132, .6], [-34, 176, -.5], [32, 124, .5], [72, 168, -.4]]) { c.beginPath(); c.ellipse(x0 + x, y, 13, 6, r, 0, 7); c.fill(); } bloom(x0, 150, 12, '#e8307f'); bloom(x0 - 52, 156, 9, '#ff7a2a'); bloom(x0 + 52, 140, 9, '#ff7a2a'); }
          }, 0, 0, 0, 0, 0, 0, t.f, 1, t.d * 1.06);
          // patadyong: woven checks, wrapped and knotted at the side
          const S = t.turn([[.188, .965], [.196, .9], [.224, .78], [.243, .64], [.25, .465], [.24, .465]], t.few ? 14 : 24);
          t.paint(even(S), 512, 512, (c, w, h) => {
            c.fillStyle = PINK; c.fillRect(0, 0, w, h); const line = (o, d, col, al) => { c.globalAlpha = al; c.fillStyle = col; for (let i = 0; i < 8; i++) { c.fillRect(i * 64 + o, 0, d, h); c.fillRect(0, i * 64 + o, w, d); } c.globalAlpha = 1; };
            line(0, 24, PLUM, .62); line(32, 6, '#ffd32e', .95); line(44, 12, '#18a6a0', .8); line(10, 3, '#ffffff', .9); line(27, 2, '#ffffff', .6); c.globalAlpha = .14; c.fillStyle = '#000'; for (let i = 0; i < 128; i++) c.fillRect(0, i * 4, w, 1); c.globalAlpha = 1;
            c.strokeStyle = 'rgba(50,5,50,.55)'; c.lineWidth = 9; c.beginPath(); c.moveTo(w * .62, 0); c.quadraticCurveTo(w * .6, h * .6, w * .47, h); c.stroke(); c.strokeStyle = '#ffd32e'; c.lineWidth = 6; c.beginPath(); c.moveTo(w * .608, 0); c.quadraticCurveTo(w * .588, h * .6, w * .458, h); c.stroke();
            c.fillStyle = '#ffd32e'; c.fillRect(0, h - 22, w, 8); c.fillStyle = PLUM; c.fillRect(0, h - 14, w, 14);
          }, 0, 0, 0, 0, 0, 0, t.f, 1, t.f * .8, { both: 1 });
          t.add(t.T.band, PLUM, 0, .962, 0, 0, 0, 0, .193 * t.f, .036, .158 * t.f); t.add(t.T.band, '#ffd32e', 0, .945, 0, 0, 0, 0, .196 * t.f, .01, .161 * t.f);
          t.add(t.BALL, PINK, -.125, .958, .125, 0, .6, 0, .036, .032, .026); for (const [s, L] of [[-1, .17], [1, .13]]) { t.add(t.turn([[.008, 0], [.03, -L * .7], [.036, -L], [0, -L - .008]], 6), s < 0 ? PINK : PLUM, -.13 + s * .012, .955, .145, .14, .5, s * -.2, 1, 1, .35); t.add(t.T.band, '#ffd32e', -.13 + s * .012 + s * L * .17, .955 - L * .86, .145 + L * .11, .14, .5, s * -.2, .035, .012, .014); }
        },
        arm(t) { // puff sleeve with gathers and lace
          wedge(t, [[.045, .088], [.084, .07], [.11, .01], [.108, -.06], [.072, -.118]], t.few ? 10 : 18, [YEL, '#ffdf66', '#f5b91c'], 0, 0, 0); hoop(t, '#ffffff', .07, .012, 0, -.12, 0); const n = t.few ? 8 : 12; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; t.add(t.LOW, '#ffffff', Math.cos(a) * .076, -.136, Math.sin(a) * .076, 0, 0, 0, .021, .018, .021); }
        },
        thigh(t) { for (const [y, c, d] of [[-.14, PLUM, .03], [-.18, YEL, .008], [-.22, '#18a6a0', .014], [-.265, PLUM, .03]]) t.add(t.T.band, c, 0, y, 0, 0, 0, 0, (.1275 + (-y - .14) * .042) * t.f, d, (.1275 + (-y - .14) * .042) * t.f); }
      },
      hat: {
        body(t) {
          const g = new THREE.SphereGeometry(1, t.few ? 14 : 24, t.few ? 7 : 11, 0, 6.2832, 0, 1.62);
          t.paint(g, 512, 256, (c, w, h) => { c.fillStyle = GREEN; c.fillRect(0, 0, w, h); for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) { const x = i * 43 + (j % 2) * 21, y = 50 + j * 40; c.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 6, 4.5, 0, 7); c.fill(); } c.fillStyle = YEL; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } c.fillStyle = YEL; c.fillRect(0, h - 26, w, 9); c.fillStyle = '#14713a'; c.fillRect(0, h - 17, w, 17); }, 0, 1.682, -.022, .36, 0, 0, .1725, .181, .194, { both: 1 });
          t.add(t.BALL, GREEN, 0, 1.6, -.2, 0, 0, 0, .04, .034, .03);
          // gumamela over the ear
          const X = -.158, Y = 1.725, Z = .035; for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; t.add(t.BALL, i % 2 ? '#ff4f9a' : '#ff6fb0', X - .014, Y + Math.sin(a) * .036, Z + Math.cos(a) * .036, -a, 0, 0, .012, .026, .032); } t.add(t.LOWM, '#b3124f', X - .025, Y, Z, 0, 0, 0, .012, .016, .016); t.rod('#ffd32e', X - .02, Y, Z, X - .062, Y + .022, Z + .012, .005, .008); for (const s of [-1, 1]) leaf(t, X - .004, Y - .03, Z - .02 + s * .045, s * .9, 1.5708, 0, .085, s + 1);
        },
        tail(t) { for (const [s, L] of [[-1, .23], [1, .19]]) { t.add(t.turn([[.01, 0], [.034, -L * .55], [.046, -L * .85], [0, -L]], 6), GREEN, s * .008, .01, -.012, .1, 0, s * -.36, 1, 1, .22); t.add(t.T.band, YEL, s * (.008 + L * .29), .01 - L * .75, -.012 - L * .075, .1, 0, s * -.36, .044, .012, .0115); } }
      },
      props: {
        body(t) {
          for (const s of [-1, 1]) { t.add(t.LOWM, '#ffc21a', s * .163, 1.535, -.002, 0, 0, s * .12, .019, .027, .017); t.add(t.LOW, LEAF2, s * .168, 1.563, .004, .6, 0, s * .8, .007, .016, .004); } // mango earrings
          // bamboo harvest basket
          const Z = -.372, k = .86, top = 1.235;
          t.paint(even(t.turn([[0, .86], [.12, .862], [.155, .9], [.2, 1.02], [.228, 1.14], [.238, top], [.226, top]], t.few ? 14 : 24)), 512, 256, (c, w, h) => {
            c.fillStyle = '#7a4518'; c.fillRect(0, 0, w, h); c.lineCap = 'butt'; for (const [d, col, hi] of [[1, '#c98d3c', '#e0aa58'], [-1, '#ecc07a', '#ffe0a0']]) for (let i = -6; i < 18; i++) { const x = i * 42.67; c.strokeStyle = col; c.lineWidth = 19; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + d * 192, h); c.stroke(); c.strokeStyle = hi; c.lineWidth = 5; c.stroke(); }
            for (const y of [16, 120, 222]) { c.fillStyle = '#9a5c22'; c.fillRect(0, y - 3, w, 24); c.fillStyle = '#f5cf8c'; c.fillRect(0, y, w, 15); c.fillStyle = '#c98d3c'; for (let i = 0; i < 32; i++) c.fillRect(i * 16, y, 3, 15); }
          }, 0, 0, Z, 0, 0, 0, 1, 1, k);
          t.add(new THREE.TorusGeometry(.234, .021, 6, t.few ? 14 : 24), CANE, 0, top, Z, Math.PI / 2, 0, 0, 1, k, 1); for (let i = 0; i < 12; i++) { const a = i * .5236; t.add(t.PIPE, GREEN, Math.cos(a) * .234, top, Z + Math.sin(a) * .234 * k, 1.5708, 0, a + 1.5708, .024, .026, .024); }
          for (const s of [-1, 1]) t.rope(STRAP, [[s * .1, 1.22, -.19], [s * .125, 1.36, -.15], [s * .135, 1.425, -.06], [s * .142, 1.41, .055], [s * .155, 1.3, .145], [s * .168, 1.14, .135], [s * .196, 1.02, .03], [s * .165, .98, -.13], [s * .1, .97, -.24]].map(([x, y, z]) => [x * t.f, y, z]), .0155);
          // heap of mangoes
          t.add(t.BALL, '#3c7a2c', 0, top, Z, 0, 0, 0, .215, .09, .215 * k); let n = 0; for (const [r, y, m, o] of [[.178, .045, 10, 0], [.105, .105, 6, .4], [.03, .16, 2, .9]]) for (let i = 0; i < m; i++) { const a = i / m * 6.2832 + o; mango(t, Math.cos(a) * r, top + y, Z + Math.sin(a) * r * k, Math.sin(a) * .9 + (i % 2) * .4, Math.cos(a) * -.9 + (i % 3 - 1) * .4, 1.12, n++); }
          for (let i = 0; i < (t.few ? 9 : 16); i++) { const a = i * 2.4 + .5, r = i < 11 ? .2 : .08, y = top + (i < 11 ? .07 : .2); leaf(t, Math.cos(a) * (r + .03), y, Z + Math.sin(a) * (r + .03) * k, Math.sin(a) * 1.15, 0, Math.cos(a) * -1.15, .17, i); }
          // picking pole with its net, stuck in the basket
          const A = [-.02, 1.1, -.4], B = [.37, 1.66, -.44], L = Math.hypot(.39, .56), at = (d, o = 0) => [A[0] + .39 * d / L + o, A[1] + .56 * d / L, A[2] - .04 * d / L]; for (let i = 0; i < 4; i++) { t.rod(i % 2 ? '#e0b45c' : '#cfa047', ...at(i * L / 4), ...at((i + 1) * L / 4), .0165); t.rod('#8f6526', ...at((i + 1) * L / 4 - .008), ...at((i + 1) * L / 4 + .008), .021); }
          const C = [.455, 1.735, -.45]; t.add(new THREE.TorusGeometry(.098, .0125, 6, t.few ? 12 : 20), '#e23a30', ...C, Math.PI / 2, .35, 0); const q = t.turn([[.097, 0], [.092, -.07], [.066, -.145], [0, -.18]], 8); { const e = new THREE.EdgesGeometry(q, 1).attributes.position, b = []; for (let i = 0; i < e.count; i += 2) b.push([e.getX(i), e.getY(i), -e.getZ(i), e.getX(i + 1), e.getY(i + 1), -e.getZ(i + 1)]); for (const [x0, y0, z0, x1, y1, z1] of b) if (y0 || y1) t.rod('#fff6e0', C[0] + x0 - y0 * .12, C[1] + y0 - x0 * .36, C[2] + z0, C[0] + x1 - y1 * .12, C[1] + y1 - x1 * .36, C[2] + z1, .0045); } mango(t, C[0] + .01, C[1] - .09, C[2], .3, .9, 1.0, 1); mango(t, C[0] - .025, C[1] - .035, C[2] + .02, .2, -.5, .95, 0);
          t.rod('#e23a30', ...at(L - .02), C[0] - .075, C[1] - .03, C[2] + .005, .019);
        },
        fore(t) { if (t.side > 0) return; for (let i = 0; i < 10; i++) { const a = i * .6283; t.add(t.LOW, i % 2 ? '#e8307f' : '#ffffff', Math.cos(a) * .039, -.205, Math.sin(a) * .039, 0, 0, 0, .012); } },
        calf(t) { // abaca sandals
          t.add(t.BALL, t.k.skin, 0, -.37, .05, 0, 0, 0, .05, .039, .124); for (let i = 0; i < 4; i++) t.add(t.LOW, '#ff5c93', -.032 + i * .021, -.368, .158 - i * .008, 0, 0, 0, .014, .014, .02); t.add(t.BALL, '#a8692f', 0, -.408, .05, 0, 0, 0, .065, .02, .15); t.add(t.BALL, CANE, 0, -.395, .05, 0, 0, 0, .062, .011, .146);
          for (const s of [-1, 1]) t.add(t.T.band, '#18a6a0', 0, -.366, .085, .1, s * .5, 0, .055, .024, .042); t.add(t.T.band, '#18a6a0', 0, -.3, 0, .15, 0, 0, .05, .02, .053); t.add(t.LOWM, YEL, 0, -.335, .105, 0, 0, 0, .018, .014, .014);
        },
        hang(t) { // a bunch of mangoes on its branch
          t.rope('#7a5a2a', [[0, .035, 0], [0, -.06, 0], [.01, -.15, 0]], .011); const P = [[-.066, -.17, .02, .3], [.066, -.19, .01, -.3], [0, -.24, .05, .05], [-.035, -.29, -.035, .2], [.045, -.3, -.02, -.15], [.0, -.17, -.05, 0]]; P.forEach(([x, y, z, rz], i) => { t.rod('#5f8a2e', .004, -.075, 0, x * .8, y + .06, z * .8, .0055); mango(t, x, y, z, z * 2, rz, 1.12, i + (i === 4 ? 3 : 0)); });
          for (const [x, y, z, rx, rz, i] of [[-.085, -.075, 0, .2, -1.05, 0], [.085, -.07, .01, -.2, 1.05, 1], [-.05, -.1, .07, .9, -.5, 1], [.05, -.1, -.07, -.9, .5, 0]]) leaf(t, x, y, z, rx, 0, -rz * -1, .17, i);
        }
      }
    };
  })();
  // Jeff, night shift call-centre worker: shirt half untucked, tie thrown over the shoulder, headset, backpack with travel pillow and blanket roll, giant coffee
  W.jeff = (() => {
    const surf = (fn, nu, nv, join) => { const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, q = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(q.getX(i), q.getY(i))); g.computeVertexNormals(); if (join) { const n = g.attributes.normal, v = new THREE.Vector3(); for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu; v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; }; // bent sheet; here +z is the BACK
    const soft = (w, h, d, r) => { const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], a = [0, 0, 0], e = [0, 0, 0]; for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)]; for (let k = 0; k < 3; k++) { a[k] = Math.sign(c[k]) * (H[k] - r); e[k] = Math.abs(c[k]) > .4 ? Math.sign(c[k]) : 0; } const L = Math.hypot(...e) || 1; p.setXYZ(i, ...a.map((v, k) => v + e[k] / L * r)); n.setXYZ(i, e[0] / L, e[1] / L, e[2] / L); } return g; }; // rounded box
    const belt = (pts, w, th, n = 10) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, -z))), T = new THREE.Vector3(), N = new THREE.Vector3(), A = new THREE.Vector3(), P = new THREE.Vector3(); return surf((u, v) => { c.getPoint(u, P); c.getTangent(u, T); N.set(P.x * .4, P.y - Math.min(1.2, P.y), P.z); N.addScaledVector(T, -N.dot(T)).normalize(); A.crossVectors(T, N); const a = v * 6.2832, k = Math.cos(a) * w / 2, q = Math.sin(a) * th / 2; return [P.x + A.x * k + N.x * q, P.y + A.y * k + N.y * q, P.z + A.z * k + N.z * q]; }, n, 6); }; // flat strap that hugs the body
    const foot = (w, h, L, n = 8) => { const s = new THREE.Shape(), q = L / 2 - w / 2; s.absarc(0, q, w * .43, 0, Math.PI, false); s.absarc(0, -q, w * .5, Math.PI, Math.PI * 2, false); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: n }); g.rotateX(Math.PI / 2); g.translate(0, h / 2, 0); return g; }; // flat shoe sole, toe to the front
    const twin = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.setIndex([...g.index.array].slice(24, 36)); g.clearGroups(); return g; }; // two faces of a card: reads right from both sides
    const half = (side, f, rows) => { const n = rows.length - 1, s = Math.sign(side), sheet = (fn, nu) => surf((u, v) => { const i = Math.min(n - 1, Math.floor((1 - v) * n)), e = (1 - v) * n - i, [y, a, b] = rows[i].map((q, k) => q + (rows[i + 1][k] - q) * e), [x, z] = fn(u, a * f, b * f); return [s * (x - .088 * f), y, s * z]; }, nu, n); return merge([sheet((u, a, b) => { const q = -.03 + u * 3.2016; return [Math.sin(q) * a, Math.cos(q) * b]; }, 16), 0, 0, .78, 1], [sheet((u, a, b) => [-.03 * Math.sin(u * 3.1416), -b * (1 - u * 2) * .985], 4), .78, 0, .22, 1]); }; // half a skirt that moves with its own leg; standing still the two halves make one. rows: [y, half width, half depth]
    const merge = (...L) => { const g = new THREE.BufferGeometry(), P = [], N = [], U = []; for (const [q0, u0, v0, uw, vh] of L) { const q = q0.toNonIndexed(), uv = q.attributes.uv.array; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < uv.length; i += 2) U.push(u0 + uv[i] * uw, v0 + uv[i + 1] * vh); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; }; // several sheets that share one drawing
    const SH = '#f3f7ff', ST = '#4d8fe0', TIE = '#e8472f', GOLD = '#ffc531', PACK = '#5a3fb0', DARK = '#1f2030', TAU = Math.PI * 2;
    const sleeve = (t, pts, n = 12) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, L = TAU / n; t.add(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 1, a, L * .68), SH); t.add(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 1, a + L * .68, L * .32), ST); } };
    const moon = R => { const s = new THREE.Shape(); s.absarc(0, 0, R, .9, 5.38, false); s.absarc(R * .5, 0, R * .8, 4.95, 1.33, true); return new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false, curveSegments: 10 }); };
    return {
      look: { top: SH, bot: '#2b3350', trim: '#8a4f2a', kind: 'pants', sleeve: 1, shoes: 'own', s: 1.04, fat: .96, face: { lid: '#8a5d5a', tilt: .2, brow: 1.25, browy: .004, jaw: .94, nose: 1.1, smile: .85 } },
      tailAt: [-.165, 1.345, -.325],
      hair: { body(t) { // bed hair: tufts that stick out every way
        const h = t.k.hair, lock = (x, y, z, a, b, L, w) => t.add(t.turn([[0, 0], [.8, .12], [1, .35], [.7, .68], [0, 1]], 7), h, x, y, z, -a, 0, b, w, L, w * .6); // root, lean back, lean to x-, length
        for (const q of [[-.1, 1.775, -.05, .1, .95, .13, .05], [-.14, 1.7, -.08, .3, 1.5, .11, .05], [.11, 1.77, -.06, .2, -1.0, .12, .05], [.14, 1.68, -.1, .5, -1.6, .1, .05], [.02, 1.79, -.1, 1.1, -.15, .15, .055], [-.05, 1.72, -.17, 1.5, .5, .1, .055], [.06, 1.66, -.17, 1.9, -.4, .1, .055], [-.07, 1.6, -.15, 2.3, .4, .1, .05], [.03, 1.56, -.14, 2.5, -.2, .1, .05], [-.02, 1.79, .04, -.75, .55, .13, .045], [.05, 1.785, .05, -.8, -.5, .12, .045]]) lock(...q);
        t.add(t.SMOOTH, h, -.05, 1.775, .125, .9, 0, .7, .035, .028, .07); } },
      clothes: {
        body(t) {
          // the shirt: tucked in on his right, hanging out on his left
          const hang = a => { const q = Math.sin(a) * -1 * .6 - Math.cos(a) * .25 + .25; return Math.max(0, Math.min(1, q * 1.5)); };
          const R = [[.175, .915], [.158, 1.0], [.166, 1.09], [.184, 1.18], [.2, 1.27], [.193, 1.345], [.118, 1.412], [.064, 1.446]];
          const cloth = (g, w, h) => { g.fillStyle = SH; g.fillRect(0, 0, w, h); for (let i = 0; i < 34; i++) { g.fillStyle = ST; g.fillRect(i / 34 * w, 0, w / 34 * .34, h); } g.fillStyle = 'rgba(60,80,150,.16)'; for (const [x, y, r] of [[90, 380, .5], [170, 420, -.4], [330, 400, .5], [420, 360, -.5], [300, 190, .7]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillRect(-7, -70, 13, 130); g.restore(); }
            g.fillStyle = SH; g.fillRect(w / 2 - 17, 0, 34, h); g.fillStyle = '#b7cdf0'; g.fillRect(w / 2 + 17, 0, 4, h); g.fillStyle = '#26407a'; for (let y = 120; y < h; y += 78) { g.beginPath(); g.arc(w / 2, y, 7, 0, 7); g.fill(); }
            g.fillStyle = '#e3edff'; g.strokeStyle = '#3a6fc0'; g.lineWidth = 4; g.beginPath(); g.moveTo(308, 190); g.lineTo(372, 190); g.lineTo(372, 262); g.lineTo(340, 280); g.lineTo(308, 262); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d9342b'; g.fillRect(318, 160, 8, 50); g.fillStyle = '#1f2030'; g.fillRect(334, 166, 8, 44); // pocket and pens
            g.fillStyle = 'rgba(122,72,30,.55)'; for (const [x, y, r] of [[205, 300, 11], [216, 330, 7], [200, 345, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }; // last night's coffee
          t.paint(surf((u, v) => { const a = u * TAU, k = v * 7, i = Math.min(6, Math.floor(k)), e = k - i, hg = hang(a) * Math.max(0, 1 - k); const r = R[i][0] + (R[i + 1][0] - R[i][0]) * e + hg * (.042 + .006 * Math.sin(a * 9)), y = R[i][1] + (R[i + 1][1] - R[i][1]) * e - hg * .135; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, t.few ? 18 : 30, 7, 1), 512, 512, cloth, 0, 0, 0, 0, 0, 0, t.f * 1.11, 1, t.d * 1.2, { both: 1 });
          t.add(surf((u, v) => { const a = (u - .5) * 5.3, r = .074 + (1 - v) * .045, tip = Math.pow(Math.abs(u - .5) * 2, 8); return [Math.sin(a) * r, 1.475 - (1 - v) * (.05 + tip * .035), Math.cos(a) * r * (1 + tip * .2)]; }, 18, 2), '#ffffff'); t.add(surf((u, v) => { const a = (.5 - u) * 5.3; return [Math.sin(a) * .073, 1.42 + v * .055, Math.cos(a) * .073]; }, 14, 1), '#d5e4ff'); // collar
          // tie: loosened knot, then up and over the left shoulder
          t.add(soft(.05, .05, .034, .012), '#b92f1d', .004, 1.342, .158, -.1, 0, .25); t.add(belt([[.0, 1.345, .163], [-.05, 1.385, .148], [-.1, 1.437, .07], [-.135, 1.45, -.03], [-.15, 1.42, -.13], [-.16, 1.375, -.25], [-.165, 1.34, -.325]], .064, .012, 16), TIE); for (const [x, y, z, r] of [[-.035, 1.375, .165, .3], [-.07, 1.412, .125, .6]]) t.add(t.LOW, GOLD, x, y, z, r, 0, 0, .009, .009, .009);
          // belt buckle, back pockets
          t.add(t.BOX, GOLD, .03, .9, .136, 0, 0, 0, .05, .042, .012); t.add(t.BOX, '#8a4f2a', .03, .9, .14, 0, 0, 0, .03, .024, .012); for (const s of [-1, 1]) t.add(soft(.085, .085, .012, .005), '#3a4468', s * .075, .835, -.127, -.16, 0, 0);
        },
        tail(t) { t.add(surf((u, v) => { const y = -v * .34, w = .031 + v * .022, a = (u - .5) * 2, tip = v > .99 ? (1 - Math.abs(a)) * -.04 : 0; return [a * -w, y + tip, .012 + Math.sin(v * 5) * .008]; }, 2, 7), TIE); t.add(surf((u, v) => { const y = -v * .34, w = .031 + v * .022, a = (u - .5) * 2, tip = v > .99 ? (1 - Math.abs(a)) * -.04 : 0; return [a * w, y + tip, .006 + Math.sin(v * 5) * .008]; }, 2, 7), '#b92f1d'); for (let i = 0; i < 9; i++) { const v = .06 + i * .1; t.add(t.LOW, GOLD, (i % 2 ? 1 : -1) * .017, -v * .34, -(.014 + Math.sin(v * 5) * .008), 0, 0, 0, .011, .011, .003); } },
        arm(t) { sleeve(t, [[.074, -.285], [.086, -.24], [.093, -.14], [.088, -.03], [.066, .055], [0, .082]], t.few ? 8 : 12); },
        fore(t) { if (t.side > 0) { sleeve(t, [[.056, -.2], [.066, -.14], [.074, 0], [.06, .05]], t.few ? 8 : 12); t.add(t.T.band, '#ffffff', 0, -.205, 0, 0, 0, 0, .058, .04, .058); t.add(t.LOW, '#26407a', .0, -.205, .058, 0, 0, 0, .008); }
          else { t.add(t.T.band, '#ffffff', 0, -.035, 0, .08, 0, .06, .084, .05, .084); t.add(t.T.band, '#cfe0fb', 0, -.074, 0, .05, 0, -.06, .077, .04, .077); } },
        calf(t) { if (t.side < 0) { t.add(t.turn([[.098, -.13], [.104, -.17], [.088, -.215]]), t.k.bot); } }
      },
      props: {
        calf(t) {
          if (t.side < 0) { const C = [GOLD, '#ffffff', GOLD, '#ff6f4f', GOLD]; C.forEach((c, i) => t.add(t.T.band, c, 0, -.2 - i * .034, 0, 0, 0, 0, .094 - i * .003, .036, .094 - i * .003)); } // trouser leg tucked in the sock
          const L = '#a5602f'; t.add(soft(.118, .09, .25, .04), L, 0, -.368, .045); t.add(soft(.112, .06, .13, .028), '#bd7640', 0, -.375, .118); t.add(foot(.14, .03, .285), '#f4ead8', 0, -.403, .05); t.add(foot(.143, .008, .289), '#4a2a18', 0, -.419, .05); if (!t.few) for (let i = 0; i < 3; i++) t.add(t.BOX, '#fff6e0', 0, -.326 - i * .008, .035 + i * .03, .2, 0, i % 2 ? .2 : -.2, .06, .01, .01); t.rope('#fff6e0', [[-.02, -.328, .05], [-.055, -.34, .09], [-.073, -.395, .1]], .005); },
        body(t) {
          // headset
          t.ring(DARK, .176, .014, 0, 1.672, -.02, 0, 0, 0, 1, 1.02, 1.3, Math.PI); t.ring(GOLD, .188, .006, 0, 1.672, -.02, 0, 0, 0, 1, 1.02, 2.2, Math.PI);
          for (const s of [-1, 1]) { t.add(t.SMOOTH, '#3a3c52', s * .168, 1.625, -.005, 0, 0, 0, .028, .056, .05); t.add(t.CYL, GOLD, s * .19, 1.625, -.005, 0, 0, Math.PI / 2, .034, .014, .034); t.add(t.CYL, DARK, s * .199, 1.625, -.005, 0, 0, Math.PI / 2, .018, .008, .018); }
          t.rope(DARK, [[-.185, 1.6, .01], [-.165, 1.55, .09], [-.095, 1.512, .165], [-.06, 1.512, .182]], .006); t.add(t.SMOOTH, DARK, -.052, 1.513, .184, 0, .5, 0, .022, .015, .015); t.add(t.LOW, '#6dff8a', -.19, 1.66, .035, 0, 0, 0, .007);
          for (const s of [-1, 1]) t.add(t.SMOOTH, '#8a5d5a', s * .057, 1.6035, .1415, .25, 0, s * .1, .027, .008, .014); // eye bags
          // lanyard and ID
          for (const s of [-1, 1]) t.add(belt([[s * .075, 1.435, .03], [s * .078, 1.37, .135], [s * .05, 1.26, .172], [.02 + s * .012, 1.16, .165]], .017, .006, 8), '#33c27a'); t.add(t.BOX, '#c8d0da', .02, 1.15, .168, 0, 0, 0, .022, .03, .012);
          t.paint(new THREE.PlaneGeometry(.125, .1625), 128, 168, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#33c27a'; g.fillRect(0, 0, w, 36); g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('PUYAT', w / 2, 26); g.fillStyle = '#b9dcff'; g.fillRect(34, 46, 60, 62); g.fillStyle = '#1d1216'; g.beginPath(); g.arc(64, 70, 19, 0, 7); g.fill(); g.fillStyle = '#c98a5a'; g.beginPath(); g.arc(64, 78, 15, 0, 7); g.fill(); g.fillStyle = '#5a3fb0'; g.fillRect(40, 96, 48, 12); g.fillStyle = '#1f2030'; g.font = 'bold 26px sans-serif'; g.fillText('JEFF', w / 2, 136); g.fillStyle = '#9aa3b5'; g.fillRect(24, 146, 80, 8); }, .02, 1.06, .1775, .05, Math.PI, .07);
          t.add(soft(.135, .172, .008, .003), '#33c27a', .02, 1.06, .171, -.05, 0, -.07);
          // laptop backpack
          const z = -.16 * Math.max(1, t.f); for (const s of [-1, 1]) t.add(belt([[s * .1, 1.33, z - .02], [s * .108, 1.425, -.07], [s * .112, 1.42, .05], [s * .122, 1.3, .156], [s * .135, 1.14, .15], [s * .195, 1.0, .05], [s * .17, .97, z - .03]], .046, .018, 18), '#3b2a80');
          t.add(soft(.32, .42, .15, .05), PACK, 0, 1.13, z - .09); t.add(soft(.33, .2, .09, .035), '#4a3398', 0, 1.02, z - .165); t.add(soft(.25, .15, .03, .012), '#6b4fc8', 0, 1.02, z - .212); t.add(t.BOX, GOLD, 0, 1.065, z - .229, 0, 0, 0, .2, .009, .004); t.add(t.BOX, GOLD, .09, 1.05, z - .231, 0, 0, 0, .008, .03, .004);
          t.add(soft(.26, .24, .022, .009), '#cfd7e2', .015, 1.375, z - .075, 0, 0, -.1); t.add(t.CYL, GOLD, .09, 1.455, z - .088, Math.PI / 2, 0, 0, .022, .004, .022); t.add(t.BOX, '#ff6f4f', .02, 1.468, z - .088, 0, 0, -.1, .06, .024, .004); t.add(t.BOX, '#33c27a', -.045, 1.465, z - .088, 0, 0, .2, .03, .03, .004); t.add(moon(.034), GOLD, .0, .985, z - .228, 0, 0, .3); // laptop sticking out, moon patch
          for (const s of [-1, 1]) { t.add(soft(.05, .13, .1, .018), '#3b2a80', s * .17, 1.0, z - .09); } t.rod('#ff6f4f', .172, 1.0, z - .09, .172, 1.2, z - .09, .024); t.rod(DARK, .172, 1.2, z - .09, .172, 1.27, z - .09, .01); t.ring(DARK, .02, .007, .172, 1.285, z - .09, 0, Math.PI / 2, 0); // umbrella
          // travel pillow buckled round the top
          t.add(new THREE.TorusGeometry(.095, .047, t.few ? 6 : 9, t.few ? 12 : 20, 4.7), '#ffb52e', 0, 1.27, z - .215, .12, 0, Math.PI * 1.5 - 2.35 + Math.PI); for (const s of [-1, 1]) { t.add(t.SMOOTH, '#ffb52e', s * .067, 1.205, z - .207, 0, 0, 0, .047, .047, .047); t.ring('#e08a12', .0475, .005, s * .094, 1.28, z - .216, Math.PI / 2, 0, 0, 1, 1, 1); }
          t.add(t.BOX, DARK, 0, 1.36, z - .215, .1, 0, 0, .03, .1, .104);
          // blanket roll
          t.paint(new THREE.CylinderGeometry(.068, .068, .4, 14, 1, true), 256, 256, (g, w, h) => { g.fillStyle = '#d9342b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(20,24,60,.55)'; g.fillRect(i * 64 + 8, 0, 24, h); g.fillRect(0, i * 64 + 8, w, 24); g.fillStyle = 'rgba(255,240,180,.9)'; g.fillRect(i * 64 + 46, 0, 5, h); g.fillRect(0, i * 64 + 46, w, 5); } }, 0, .868, z - .11, 0, 0, Math.PI / 2, 1, 1, 1);
          for (const s of [-1, 1]) { t.add(t.CYL, '#a81f1c', s * .196, .868, z - .11, 0, 0, Math.PI / 2, .0665, .012, .0665); t.ring('#f6d9a8', .047, .005, s * .203, .868, z - .11, 0, Math.PI / 2, 0); t.ring('#f6d9a8', .022, .005, s * .203, .868, z - .11, 0, Math.PI / 2, 0); t.add(t.T.band, DARK, s * .11, .868, z - .11, 0, 0, Math.PI / 2, .073, .03, .073); t.add(t.BOX, DARK, s * .11, .93, z - .11, 0, 0, 0, .028, .06, .05); }
        },
        hang(t) { // the giant tumbler, held by its handle
          const x = -.135, c = '#12a39a'; t.ring('#0c716b', .062, .013, -.03, -.03, 0, 0, 0, 0, .85, 1.35, 1);
          t.paint(new THREE.CylinderGeometry(.088, .07, .33, t.few ? 12 : 18, 1, true), 512, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(0, 196, w, 14); g.fillStyle = GOLD; g.fillRect(0, 214, w, 8); g.font = 'bold 74px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6e0'; for (const X of [0, w / 2, w]) { g.fillText('GISING', X, 84, 146); g.fillStyle = '#fff6e0'; g.fillRect(X - 26, 128, 52, 44); g.beginPath(); g.arc(X + 30, 148, 13, 0, 7); g.lineWidth = 7; g.strokeStyle = '#fff6e0'; g.stroke(); } }, x, -.06, 0);
          t.add(t.CYL, '#0c716b', x, -.232, 0, 0, 0, 0, .072, .02, .072); t.add(t.turn([[0, .05], [.06, .045], [.094, .025], [.094, 0], [.08, -.005]]), '#fff6e0', x, .105, 0); t.rod('#ff6f4f', x + .01, .13, .01, x - .035, .31, .03, .0105); t.rod('#ff6f4f', x - .035, .31, .03, x - .075, .345, .05, .0105); t.ring(GOLD, .09, .006, x, .1, 0, Math.PI / 2, 0, 0);
        }
      }
    };
  })();
  // Kian, para sprinter: two-tone racing suit with lightning, number 08, curved carbon running blade, one spike shoe, gold medal, relay baton, and a bolt-shaped water pack
  W.kian = (() => {
    const HOT = '#ff5a1f', NIGHT = '#1a2050', VOLT = '#ffe01f', MINT = '#18d3c0', WHITE = '#ffffff', P = Math.PI;
    const ball = t => t.few ? t.BALL : t.SMOOTH;
    const BOLT = [[.28, 1], [.95, 1], [.66, .6], [1, .6], [.2, -.06], [.42, .42], [.06, .42]]; // unit lightning, x 0..1, y 0..1
    const flash = (w, h, depth, bevel = 0) => { const s = new THREE.Shape(); BOLT.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo']((x - .53) * w, (y - .47) * h)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1 }); };
    // the same lightning laid on a round limb of radius R(y), at angle turn (0 = back, towards x+)
    const decal = (w, h, R, turn) => { const p = [], span = [[1, .28, .95], [.8, .204, .805], [.6, .128, .66], [.6, .128, 1], [.42, .06, .782], [.42, .42, .782], [.18, .31, .491], [-.06, .2, .2]], at = (x, y) => { const Y = (y - .47) * h, r = R(Y), a = (x - .53) * w / r + turn; return [Math.sin(a) * r, Y, Math.cos(a) * r]; }; for (const i of [0, 1, 3, 5, 6]) { const [y1, a1, b1] = span[i], [y0, a0, b0] = span[i + 1]; for (let k = 0; k < 4; k++) { const A = at(a1 + (b1 - a1) * k / 4, y1), B = at(a1 + (b1 - a1) * (k + 1) / 4, y1), C = at(a0 + (b0 - a0) * k / 4, y0), D = at(a0 + (b0 - a0) * (k + 1) / 4, y0); p.push(...A, ...C, ...D, ...A, ...D, ...B); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
    // a strip of carbon bent along a side view curve [[z front, y], ...]
    const spring = (pts, w0, w1, th, n) => { const c = new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(0, y, -z))), g = new THREE.BoxGeometry(1, 1, 1, 1, n, 1).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = .5 - p.getY(i), a = c.getPoint(u), d = c.getTangent(u), q = p.getZ(i) * th; p.setXYZ(i, p.getX(i) * (w0 + (w1 - w0) * u), a.y + d.z * q, a.z - d.y * q); } g.computeVertexNormals(); return g; };
    const TIGHT = [[.097, .03], [.103, -.02], [.106, -.09], [.099, -.18], [.0935, -.27], [.08, -.275]];
    const thigh = (add, t, x) => { // the racing tights of one leg
      const off = t.k.off && t.k.off.clothes, s = Math.sign(x), G = new THREE.LatheGeometry(TIGHT.slice().reverse().map(([r, y]) => new THREE.Vector2(r, y)), t.few ? 10 : 18); add(G, off ? t.k.bot : x < 0 ? HOT : NIGHT, 0, 0, 0); add(t.T.band, off ? t.k.trim : VOLT, 0, -.262, 0, 0, 0, 0, .1005, .024, .1005);
      if (!off) { const R = e => { const y = e - .125; return .1065 + (y < -.09 ? (y + .09) * .0725 : 0) + .002; }; for (const a of [s * P / 2, 0, P]) { add(decal(.125, .225, R, a), x < 0 ? NIGHT : HOT, 0, -.125, 0); add(decal(.08, .175, e => R(e) + .0025, a), VOLT, 0, -.125, 0); } } };
    return {
      look: { top: HOT, bot: NIGHT, trim: VOLT, kind: 'tights', sleeve: 0, shoes: 'own', hs: 'bald', hat: null, ex: ['blade'], face: { jaw: .96, nose: 1.1, brow: 1.3, tilt: .12, smile: 1.3, teeth: 1, browc: '#1d1216' } },
      tailAt: [0, 1.712, -.19],
      hair: {
        body(t) { const B = ball(t), K = '#1d1216', H = t.T.head; // short sides, twists on top with bright tips
          t.add(H, K, 0, 1.668, -.022, 0, 0, 0, .156, .152, .165); t.add(H, K, 0, 1.748, .004, 0, 0, 0, .137, .082, .152); for (const s of [-1, 1]) t.add(B, K, s * .143, 1.665, .03, 0, 0, 0, .012, .045, .026);
          const n = t.few ? 16 : 30; for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / n), x = Math.cos(a) * r * .125, z = Math.sin(a) * r * .145 - .01, y = (t.few ? 1.812 : 1.8) - r * r * .05; t.add(t.few ? t.LOW : t.LOWM, K, x, y, z, Math.sin(a) * -.5 * r, 0, -x * 4, .025, .045, .025); t.add(t.LOW, i % 3 ? HOT : VOLT, x * 1.1, y + .04, z * 1.1, 0, 0, 0, .0165, .018, .0165); } }
      },
      hat: {
        body(t) { const B = ball(t);
          t.add(t.T.band, VOLT, 0, 1.722, -.006, 0, 0, 0, .1655, .05, .184); t.add(t.T.band, NIGHT, 0, 1.722, -.006, 0, 0, 0, .1675, .014, .186); // sweatband
          for (const s of [-1, 1]) { t.add(B, '#1b1f2b', s * .061, 1.783, .135, .5, -s * .42, -s * .08, .066, .037, .018); t.add(B, MINT, s * .061, 1.785, .1415, .5, -s * .42, -s * .08, .057, .029, .018); t.add(t.BOX, '#d5fff8', s * .061 - .018, 1.797, .152, .5, -s * .42, .5, .009, .026, .006); } t.add(t.BOX, '#1b1f2b', 0, 1.784, .158, .5, 0, 0, .03, .012, .012); // sport shades pushed up
          for (const s of [-1, 1]) t.rod('#1b1f2b', s * .12, 1.782, .105, s * .157, 1.735, -.04, .0065); t.add(B, VOLT, 0, 1.722, -.19, 0, 0, 0, .03, .026, .02); },
        tail(t) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) t.add(t.BOX, i === 3 ? HOT : VOLT, s * (.03 + i * .034 + (i > 1 ? .012 : 0)), -.03 - i * .05, -.014 - (i % 2) * .012, i % 2 ? .25 : -.2, 0, s * (i % 2 ? .75 : .5), .04 + i * .005, .068, .007); } // band ends flying
      },
      clothes: {
        body(t) { const E = [], n = 12, S = [[.172, .84], [.174, .94], [.166, 1.05], [.187, 1.18], [.205, 1.26], [.192, 1.305], [.155, 1.315]]; for (let i = 0; i <= n; i++) { const y = .84 + .475 * i / n; let j = 0; while (j < S.length - 2 && S[j + 1][1] < y) j++; const [a, b] = [S[j], S[j + 1]]; E.push([a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y]); }
          t.paint(t.turn(E), 1024, 440, (g, w, h) => { const bolt = (x, y, W, H, c) => { g.fillStyle = c; g.beginPath(); BOLT.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + (a - .5) * W, y + (.5 - b) * H)); g.closePath(); g.fill(); };
            g.fillStyle = HOT; g.fillRect(0, 0, w, h); const edge = (x, d) => [[x + d * 60, 0], [x - d * 34, h * .3], [x + d * 26, h * .36], [x - d * 60, h * .68], [x + 0, h * .74], [x - d * 70, h]]; const L = edge(w * .5, 1), M = edge(w, -1);
            g.beginPath(); L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.lineTo(w, h); g.lineTo(w, 0); g.closePath(); g.fillStyle = NIGHT; g.fill(); // night half
            g.beginPath(); edge(0, -1).forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.lineTo(-90, h); g.lineTo(-90, 0); g.closePath(); g.fill(); g.beginPath(); M.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.lineTo(w + 90, h); g.lineTo(w + 90, 0); g.closePath(); g.fillStyle = HOT; g.beginPath(); M.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.lineTo(w + 99, h); g.lineTo(w + 99, 0); g.fill();
            g.strokeStyle = VOLT; g.lineWidth = 17; g.lineJoin = 'miter'; for (const e of [L, M, edge(0, -1)]) { g.beginPath(); e.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); }
            bolt(w * .25, h * .5, 100, 300, NIGHT); bolt(w * .25, h * .5, 60, 230, VOLT); bolt(w * .75, h * .5, 100, 300, HOT); bolt(w * .75, h * .5, 60, 230, VOLT);
            const x = w / 2 - 84, y = h * .42; g.fillStyle = WHITE; g.fillRect(x, y, 168, 150); g.fillStyle = MINT; g.fillRect(x, y, 168, 32); g.fillStyle = NIGHT; g.font = '900 24px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TAKBO', w / 2, y + 18); g.font = '900 104px "Arial Black", Arial, sans-serif'; g.fillText('08', w / 2, y + 94, 150); g.fillStyle = '#9aa3b5'; for (const q of [8, 160]) for (const e of [8, 142]) { g.beginPath(); g.arc(x + q, y + e, 5, 0, 7); g.fill(); }
          }, 0, 0, 0, 0, 0, 0, t.f * 1.045, 1, t.d * 1.1);
          for (const s of [-1, 1]) t.add(new THREE.TorusGeometry(.099, .0225, 6, t.few ? 12 : 18), s < 0 ? HOT : NIGHT, s * .1 * t.f, 1.319, 0, 0, P / 2, 0, .92, 1.02, 1.37); for (const s of [0, 1]) t.add(new THREE.LatheGeometry([[0, .74], [.12, .755], [.172, .83], [.17, .92]].map(([r, y]) => new THREE.Vector2(r, y)), t.few ? 6 : 10, s * P, P), s ? HOT : NIGHT, 0, 0, 0, 0, 0, 0, t.f * 1.055, 1, t.d * 1.16); t.add(t.T.band, VOLT, 0, .9, 0, 0, 0, 0, .1885 * t.f, .03, .14 * t.f); }
      },
      props: {
        thigh(t) { if (t.side < 0) thigh(t.add, t, t.side); },
        calf(t) { if (t.side > 0) return; const B = ball(t); // the racing spike, with a tall sock
          t.add(t.turn([[.0785, -.085], [.081, -.1], [.076, -.16], [.063, -.25], [.046, -.36]]), WHITE, 0, 0, 0); for (const [y, r] of [[-.115, .082], [-.15, .0795]]) t.add(t.T.band, y < -.13 ? HOT : MINT, 0, y, 0, 0, 0, 0, r, .018, r);
          t.add(B, VOLT, 0, -.368, .055, 0, 0, 0, .058, .05, .138); t.add(B, HOT, 0, -.36, -.03, 0, 0, 0, .056, .052, .056); t.add(B, HOT, 0, -.38, .13, 0, 0, 0, .05, .032, .066); t.add(B, NIGHT, 0, -.4, .06, .03, 0, 0, .06, .017, .145); for (const s of [-1, 1]) t.add(flash(.045, .075, .004), NIGHT, s * .057, -.365, .05, 0, s * P / 2, 0); for (let i = 0; i < 3; i++) t.add(t.BOX, WHITE, 0, -.322 - i * .011, .07 + i * .022, -.55, 0, 0, .05, .007, .008);
          if (!t.few) for (let i = 0; i < 6; i++) t.add(t.CONE, '#dfe5ee', (i % 2 - .5) * .06, -.42, .08 + (i >> 1) * .04, P, 0, 0, .007, .02, .007); },
        body(t) { const B = ball(t), zb = -.165;
          // the blade leg is not passed to these functions, so dress it from here
          const leg = t.group.children.find(q => q.isGroup && q.position.x > 0 && Math.abs(q.position.y - .84) < .02); if (leg) { const knee = leg.children.find(q => q.isGroup), stock = leg.children.find(q => q.isMesh), hide = knee.children.find(q => q.isMesh); if (hide) hide.visible = false;
            const join = (to, draw) => { const p = [], n = [], c = []; draw((geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(), k = new THREE.Color(col); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, -z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))); const a = g.attributes.position.array, b = g.attributes.normal.array; for (let i = 0; i < a.length; i++) { p.push(a[i]); n.push(b[i]); } for (let i = 0; i < a.length; i += 3) c.push(k.r, k.g, k.b); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.userData.own = true; const m = new THREE.Mesh(g, stock.material); m.castShadow = stock.castShadow; to.add(m); };
            join(leg, add => thigh(add, t, 1));
            join(knee, add => { const C = [[-.02, -.1], [-.068, -.17], [-.085, -.25], [-.052, -.335], [.02, -.392], [.1, -.405], [.165, -.392]], k = t.few ? 9 : 18;
              add(t.turn([[.06, .05], [.084, .03], [.088, -.03], [.078, -.1], [.052, -.145], [0, -.15]]), NIGHT); add(t.T.band, VOLT, 0, .03, 0, 0, 0, 0, .09, .022, .09); add(t.T.band, HOT, 0, -.095, 0, 0, 0, 0, .084, .02, .084); for (const a of [0, P / 2, P]) add(decal(.06, .085, () => .0895, a), VOLT, 0, -.035, 0); // moulded socket
              add(t.BOX, '#aeb8c6', 0, -.15, -.045, .5, 0, 0, .05, .05, .05); for (const s of [-1, 1]) add(t.CYL, '#f4f6fa', s * .026, -.15, -.045, 0, 0, P / 2, .012, .008, .012);
              add(spring(C, .062, .078, .02, k), '#2b3040'); add(spring(C, .03, .04, .026, k), HOT); add(spring(C, .07, .086, .008, k), VOLT); add(t.BOX, '#14161d', 0, -.415, .09, .04, 0, 0, .08, .012, .13); }); } // carbon running blade
          // bolt-shaped water pack with his number
          t.add(flash(.36, .56, .05, .014), NIGHT, 0, 1.16, zb + .022); t.add(flash(.32, .5, .05, .012), VOLT, 0, 1.16, zb - .004); t.paint(new THREE.CircleGeometry(.088, t.few ? 14 : 26), 128, 128, (g, w, h) => { g.fillStyle = HOT; g.fillRect(0, 0, w, h); g.fillStyle = WHITE; g.beginPath(); g.arc(64, 64, 55, 0, 7); g.fill(); g.fillStyle = NIGHT; g.font = '900 66px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('08', 64, 69, 92); }, 0, 1.18, zb - .073);
          for (const s of [-1, 1]) t.rope(WHITE, [[s * .09, 1.3, zb], [s * .105, 1.385, -.1], [s * .108, 1.428, -.01], [s * .12, 1.35, .1], [s * .145, 1.22, .124], [s * .173, 1.09, .06], [s * .165, 1.05, -.05], [s * .1, 1.04, -.125], [s * .03, 1.04, zb]], .0105); // straps
          // gold medal
          for (const s of [-1, 1]) t.rope(MINT, [[s * .07, 1.415, .05], [s * .06, 1.33, .137], [s * .012, 1.245, .152]], .0125); const C = new THREE.CylinderGeometry(1, 1, 1, t.few ? 12 : 24); t.add(C, '#f2a81d', 0, 1.2, .158, P / 2, 0, 0, .052, .016, .052); t.add(C, '#ffd23f', 0, 1.2, .1625, P / 2, 0, 0, .043, .016, .043); t.add(flash(.034, .058, .004), '#fff4b8', 0, 1.2, .175); },
        fore(t) { t.add(t.T.band, VOLT, 0, -.19, 0, 0, 0, 0, .047, .055, .047); t.add(t.T.band, NIGHT, 0, -.19, 0, 0, 0, 0, .049, .014, .049); if (t.side > 0) return; const z = .05; // relay baton in the fist
          t.rod(HOT, 0, -.292, z - .17, 0, -.292, z + .17, .0225); for (const q of [-.1, .1]) t.rod(WHITE, 0, -.292, z + q - .03, 0, -.292, z + q + .03, .0245); for (const q of [-.17, .17]) t.rod('#ffd23f', 0, -.292, z + q - .012, 0, -.292, z + q + .012, .027); t.add(ball(t), t.k.skin, 0, -.318, .0, 0, 0, 0, .034, .02, .03); }
      }
    };
  })();
  // Mang Kiko, the old fisherman: patched salt-faded shirt, floppy canvas hat with a neck flap, wet rolled trousers, paddle and net on his back, a silver bangus in hand
  W.kiko = (() => {
    const BLUE = '#7fb3d6', WET = '#1d4058', DRY = '#3f7ea3', HAT = '#2c4f94', UNDER = '#f4b43a', NET = '#17a08a', NET2 = '#0c6f66', FLOAT = '#ff6a2b', WOOD = '#c9843e', ROPE = '#dcc08a';
    const even = g => { const p = g.attributes.position, u = g.attributes.uv; let a = 9, b = -9; for (let i = 0; i < p.count; i++) { a = Math.min(a, p.getY(i)); b = Math.max(b, p.getY(i)); } for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) - a) / (b - a)); return g; };
    // soft brim: droops in waves, folds up where the raised arm passes
    const floppy = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = -p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x); if (r < .165) continue; const w = Math.exp(-(((a - .5) / .42) ** 2)), n = r - (r - .158) * w, e = (r - .165) / .15; p.setX(i, x / r * n); p.setZ(i, -z / r * n); p.setY(i, p.getY(i) + (r - n) * .5 + e * .022 * Math.sin(a * 3 + .6) + e * .062 * Math.max(0, Math.sin(a))); } g.computeVertexNormals(); return g; };
    const tube = (t, pts, r, col, seg, closed) => t.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, -z)), !!closed), seg, r, 5, !!closed), col, 0, 0, 0);
    const hoop = (t, col, R, th, x, y, z, s = 1) => t.add(new THREE.TorusGeometry(R, th, 5, t.few ? 10 : 16), col, x, y, z, Math.PI / 2, 0, 0, 1, 1, s);
    const buoy = (t, x, y, z, rz = 0, k = 1) => { t.add(t.few ? t.LOWM : t.BALL, FLOAT, x, y, z, 0, 0, rz, .036 * k, .044 * k, .036 * k); t.add(t.T.band, '#fff6e0', x, y, z, 0, 0, rz, .0375 * k, .014 * k, .0375 * k); };
    return {
      tailAt: [0, 1.72, -.206],
      look: { top: BLUE, bot: DRY, trim: DRY, kind: 'shorts', sleeve: 2, shoes: 'own', old: 1, mus: '#d9d4cc', hair: '#a9a29a', face: { browc: '#d9d4cc', brow: 1.7, tilt: .14, nose: 1.4, smile: 1.1, lid: '#6d4026', jaw: .96 } },
      clothes: {
        body(t) {
          t.paint(even(t.turn([[.186, .875], [.2, .915], [.19, .97], [.178, 1.06], [.19, 1.18], [.217, 1.29], [.203, 1.36], [.124, 1.418], [.072, 1.445]], t.few ? 12 : 20)), 512, 256, (c, w, h) => {
            const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fc0df'); g.addColorStop(.35, '#7fb3d6'); g.addColorStop(1, '#4d8ab5'); c.fillStyle = g; c.fillRect(0, 0, w, h);
            c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, h - 26 - i * 5 + Math.sin(x * .04 + i) * 7 * (i % 2)); if (i < 2) c.stroke(); } // dried salt
            const patch = (x, y, s, rot, a, b, kind) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = a; c.fillRect(-s, -s, 2 * s, 2 * s); c.fillStyle = b; if (kind) for (let i = 0; i < 4; i++) { c.globalAlpha = .6; c.fillRect(-s + i * s / 2, -s, s / 4, 2 * s); c.fillRect(-s, -s + i * s / 2, 2 * s, s / 4); } else for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((i % 3 - 1) * s * .62, (Math.floor(i / 3) - 1) * s * .62, s * .16, 0, 7); c.fill(); } c.globalAlpha = 1; c.strokeStyle = '#1d4058'; c.lineWidth = 3; c.setLineDash([7, 5]); c.strokeRect(-s + 3, -s + 3, 2 * s - 6, 2 * s - 6); c.restore(); };
            patch(w / 2 - 62, 196, 25, .15, '#e8543f', '#fff0d8', 1); patch(w / 2 + 62, 104, 22, -.2, '#ffd257', '#d9342b', 0); patch(44, 200, 27, -.14, '#ffd257', '#2f8f4e', 1); patch(w - 62, 110, 22, .2, '#e8543f', '#fff0d8', 0);
            c.fillStyle = t.k.skin; c.beginPath(); c.moveTo(w / 2 - 25, 0); c.lineTo(w / 2 + 25, 0); c.lineTo(w / 2, 86); c.fill(); c.strokeStyle = '#4f86a8'; c.lineWidth = 6; c.beginPath(); c.moveTo(w / 2 - 27, 0); c.lineTo(w / 2, 88); c.lineTo(w / 2 + 27, 0); c.moveTo(w / 2, 88); c.lineTo(w / 2, 140); c.stroke();
            c.fillStyle = '#4b6b7d'; for (const y of [104, 126]) { c.beginPath(); c.arc(w / 2 + 7, y, 4, 0, 7); c.fill(); }
          }, 0, 0, 0, 0, 0, 0, t.f, 1, t.d * 1.05);
          t.add(t.T.band, ROPE, 0, .9, 0, 0, 0, 0, .204 * t.f, .028, .212 * t.d * 1.06); t.add(t.T.band, '#b8975a', 0, .884, 0, 0, 0, 0, .2 * t.f, .02, .208 * t.d * 1.06); // rope belt
          t.add(t.LOWM, ROPE, -.06, .892, .147, 0, 0, 0, .03, .025, .02); t.rope(ROPE, [[-.055, .89, .155], [-.07, .82, .16], [-.06, .75, .155]], .009); t.rope(ROPE, [[-.065, .89, .155], [-.1, .84, .155], [-.11, .79, .15]], .009); t.add(t.LOWM, '#b8975a', -.06, .745, .155, 0, 0, 0, .014); t.add(t.LOWM, '#b8975a', -.11, .785, .15, 0, 0, 0, .014);
        },
        arm(t) {
          t.add(t.turn([[.04, .078], [.07, .05], [.078, -.04], [.074, -.17], [.066, -.28], [0, -.31]]), BLUE, 0, 0, 0);
          if (t.side < 0) { t.add(t.BOX, '#e8543f', -.072, -.13, 0, 0, 0, -.06, .016, .08, .075); for (const q of [-.024, .008]) t.add(t.BOX, '#fff0d8', -.0745, -.13, q + .006, 0, 0, -.06, .016, .08, .012); } else t.add(t.BOX, '#ffd257', .0715, -.15, 0, 0, 0, .06, .016, .08, .07);
        },
        fore(t) { t.add(t.turn([[0, .05], [.062, .02], [.064, -.08], [.058, -.13], [.05, -.13]]), BLUE, 0, 0, 0); hoop(t, '#d3e6ee', .056, .014, 0, -.13, 0); hoop(t, '#6fa3c4', .058, .011, 0, -.106, 0); },
        thigh(t) { // dry on top, soaked below, with a wavy water line
          t.add(t.turn([[.11, .03], [.13, -.05], [.1385, -.2], [.1445, -.315], [.13, -.37], [.108, -.45], [0, -.48]]), DRY, 0, 0, 0);
          t.add(t.turn([[.1425, -.235], [.148, -.315], [.134, -.37], [.112, -.45], [0, -.485]]), WET, 0, 0, 0); for (let i = 0; i < 9; i++) { const a = i * .698; t.add(t.LOWM, WET, Math.cos(a) * .124, -.235, Math.sin(a) * .124, 0, a, 0, .022, .024 + (i % 3) * .014, .05); }
        },
        calf(t) {
          const b = t.side < 0 ? -.1 : -.19; t.add(t.turn([[0, .08], [.1, .05], [.106, -.02], [.1, b], [.085, b]]), WET, 0, 0, 0); hoop(t, DRY, .095, .019, 0, b, 0, 1.4); hoop(t, '#2b5c7c', .098, .012, 0, b + .032, 0);
          if (!t.few) for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4; t.add(t.LOWM, '#c8f1ff', Math.cos(a) * .097, b - .026, Math.sin(a) * .097 * 1, 0, 0, 0, .009, .018, .009); } // drips
        }
      },
      hat: {
        body(t) {
          t.paint(floppy(t.turn([[0, .111], [.065, .106], [.118, .088], [.151, .042], [.163, 0], [.2, -.01], [.25, -.034], [.295, -.068], [.312, -.09], [.3, -.094], [.24, -.044], [.15, -.014]], t.few ? 16 : 30)), 512, 220, (c, w, h) => {
            const y = i => i / 11 * h; c.fillStyle = HAT; c.fillRect(0, 0, w, h); c.fillStyle = '#3c66b4'; c.fillRect(0, 0, w, y(2)); c.fillStyle = '#1d3768'; for (let i = 0; i < 6; i++) c.fillRect(i * w / 6, 0, 4, y(3)); c.fillStyle = '#fff0cf'; c.fillRect(0, y(3), w, y(1)); c.fillStyle = '#e23a30'; c.fillRect(0, y(3.4), w, 5);
            c.strokeStyle = '#9db8ea'; c.lineWidth = 2; c.setLineDash([8, 5]); for (const q of [4.5, 5.1, 5.7, 6.3, 6.9, 7.5]) { c.beginPath(); c.moveTo(0, y(q)); c.lineTo(w, y(q)); c.stroke(); } c.setLineDash([]); c.fillStyle = '#fff0cf'; c.fillRect(0, y(7.6), w, y(.7)); c.fillStyle = UNDER; c.fillRect(0, y(8.3), w, h);
          }, 0, 1.756, -.016, .04, 0, 0, 1, 1, 1.12);
          t.add(t.LOWM, '#ff4f5e', -.09, 1.772, .145, 0, .5, .5, .03, .013, .01); t.add(t.LOWM, '#ffffff', -.118, 1.786, .125, 0, .6, .9, .022, .008, .008); t.add(t.LOWM, '#22c1b0', -.1, 1.79, .14, 0, .5, 1.1, .024, .008, .008); t.ring('#e9f1f4', .012, .003, -.062, 1.757, .168, 0, .4, 0); // fishing lure
        },
        tail(t) { // neck flap that flies behind
          const c = (col, R, h, y, a) => t.add(new THREE.CylinderGeometry(R, R * 1.12, h, 10, 1, true, -a, 2 * a), col, 0, y, .17, 0, 0, 0, 1, 1, .95), d = (col, R, h, y, a) => { const g = new THREE.CylinderGeometry(R * .985, R * 1.105, h, 10, 1, true, -a, 2 * a); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] *= -1; t.add(g, col, 0, y, .17, 0, 0, 0, 1, 1, .95); };
          c(HAT, .185, .25, -.115, 1.15); d(UNDER, .185, .25, -.115, 1.15); c('#fff0cf', .2085, .03, -.215, 1.13);
        }
      },
      props: {
        body(t) {
          // red scarf with white dots
          t.add(new THREE.TorusGeometry(.088, .032, t.few ? 5 : 8, t.few ? 12 : 18), '#e23a30', 0, 1.425, 0, Math.PI / 2 - .2, 0, 0, 1.05, 1.0, 1.1); t.add(t.BALL, '#b82822', 0, 1.385, .125, 0, 0, 0, .032, .028, .024); for (const s of [-1, 1]) t.add(t.turn([[.006, 0], [.03, -.09], [.036, -.12], [0, -.13]], 6), '#e23a30', s * .012, 1.385, .145, -.12, 0, s * -.35, 1, 1, .45);
          if (!t.few) for (let i = 0; i < 12; i++) { const a = i * .5236; t.add(t.LOW, '#ffffff', Math.cos(a) * .118, 1.43 + Math.sin(a) * -.02, Math.sin(a) * .118, 0, 0, 0, .0085); }
          // the net, hung over the back like a cape
          const nx = t.few ? 8 : 12, g = new THREE.PlaneGeometry(1, 1, nx, 8), p = g.attributes.position, f = t.f, hem = u => .8 + .05 * Math.abs(Math.sin(u * 4.7)) + u * .05, at = (u, v) => { const y = 1.405 + (hem(u) - 1.405) * v - .05 * u * u * (1 - v), bulge = Math.sin(Math.min(1, v * 1.6) * 1.57); return [u * (.205 + .06 * v) * f, y, -(.095 + .085 * bulge + .018 * Math.cos(u * 14) * v - .06 * u * u * (1 - .4 * v))]; };
          for (let i = 0; i < p.count; i++) { const [x, y, z] = at(p.getX(i) * 2, .5 - p.getY(i)); p.setXYZ(i, x, y, -z); } g.computeVertexNormals();
          t.paint(g, 512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = NET; c.lineWidth = 9; for (let i = -12; i < 26; i++) { c.beginPath(); c.moveTo(i * 42, 0); c.lineTo(i * 42 + h, h); c.moveTo(i * 42, 0); c.lineTo(i * 42 - h, h); c.stroke(); } c.fillStyle = '#7be0c8'; for (let j = 0; j < 25; j++) for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(i * 42 + (j % 2) * 21, j * 21, 7, 0, 7); c.fill(); } c.strokeStyle = NET2; c.lineWidth = 22; c.strokeRect(0, 0, w, h); }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1, cut: 1 });
          const edge = []; for (let i = 0; i <= 12; i++) { const [x, y, z] = at(i / 6 - 1, 1); edge.push([x, y, z - .004]); } tube(t, edge, .009, ROPE, 22); for (let i = 0; i < 7; i++) { const [x, y, z] = at(i / 3 - 1, 1); buoy(t, x, y - .016, z - .012, 1.57, 1); }
          // twisted roll of net across the chest, strung with floats
          const ring = new THREE.CatmullRomCurve3([[-.135, 1.425, -.01], [-.1, 1.33, .142], [.02, 1.16, .152], [.13, 1.0, .132], [.212, .92, .01], [.13, .98, -.165], [.0, 1.16, -.196], [-.1, 1.34, -.168]].map(([x, y, z]) => new THREE.Vector3(x * f, y, -z)), true), N = t.few ? 28 : 40;
          for (const q of [0, 1, 2]) { const P = []; for (let i = 0; i < N; i++) { const o = ring.getPointAt(i / N), a = i / N * 6.2832 * 9 + q * 2.094; P.push([o.x + Math.cos(a) * .017, o.y + Math.sin(a) * .012, -o.z + Math.sin(a) * .014]); } tube(t, P, .0165, [NET, NET2, '#5fd0b6'][q], t.few ? 40 : 80, true); }
          for (const u of [.12, .25, .36]) { const o = ring.getPointAt(u); buoy(t, o.x + .01, o.y - .005, -o.z + .034, .7, .95); }
          // paddle
          const Z = -.262, A = [.27, .8], B = [-.5, 1.72], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, rz = Math.atan2(-ux, uy), on = d => [A[0] + ux * d, A[1] + uy * d, Z];
          t.rod(WOOD, ...on(0), ...on(.78), .0185); t.rod('#8a5224', A[0] - uy * .055, A[1] + ux * .055, Z, A[0] + uy * .055, A[1] - ux * .055, Z, .019);
          const blade = (pts, col) => t.add(t.turn(pts, t.few ? 8 : 14), col, ...on(.72), 0, 0, rz, 1, 1, .2); blade([[.016, 0], [.05, .05], [.083, .13], [.092, .2]], '#e09a4e'); blade([[.092, .2], [.0935, .25]], '#fff6e0'); blade([[.0935, .25], [.092, .31]], '#0f8fa8'); blade([[.092, .31], [.088, .35]], '#fff6e0'); blade([[.088, .35], [.068, .42], [.035, .455], [0, .465]], '#e23a30');
          for (const d of [.3, .34, .38]) t.add(t.T.band, ROPE, ...on(d), 0, 0, rz, .027, .026, .03);
        },
        calf(t) { // bare foot in a rope sandal
          t.add(t.SMOOTH, t.k.skin, 0, -.37, .05, 0, 0, 0, .052, .04, .128); for (let i = 0; i < 4; i++) t.add(t.LOW, '#e8b48e', -.033 + i * .022, -.368, .162 - i * .008, 0, 0, 0, .014, .014, .02);
          t.add(t.BALL, '#7a4a25', 0, -.408, .05, 0, 0, 0, .066, .018, .15); t.add(t.BALL, ROPE, 0, -.397, .05, 0, 0, 0, .063, .01, .146); for (const s of [-1, 1]) t.add(t.T.band, '#8a5224', 0, -.37, .085, 0, s * .45, 0, .056, .022, .044); t.add(t.T.band, '#8a5224', 0, -.31, .0, .25, 0, 0, .052, .02, .056);
        },
        hang(t) { // one big silver bangus on a loop of rope
          t.rope(ROPE, [[0, .01, .0], [.02, -.04, .012], [.0, -.085, .02]], .006); t.rope(ROPE, [[0, .01, 0], [-.02, -.04, -.012], [0, -.085, -.02]], .006);
          t.paint(even(t.turn([[0, -.035], [.02, -.045], [.046, -.085], [.068, -.15], [.071, -.2], [.058, -.28], [.03, -.36], [.016, -.395], [0, -.4]], t.few ? 10 : 18)), 256, 256, (c, w, h) => {
            const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#dfeef4'); g.addColorStop(.25, '#ffffff'); g.addColorStop(.5, '#dfeef4'); g.addColorStop(.62, '#8fb2c4'); g.addColorStop(.75, '#2f566e'); g.addColorStop(.88, '#8fb2c4'); g.addColorStop(1, '#dfeef4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
            c.strokeStyle = 'rgba(70,110,130,.5)'; c.lineWidth = 2; for (let j = 0; j < 15; j++) for (let i = 0; i < 22; i++) { c.beginPath(); c.arc(i * 12 + (j % 2) * 6, 74 + j * 12, 7, .2, 2.94); c.stroke(); } c.strokeStyle = '#4f7c93'; c.lineWidth = 5; for (const x of [0, w / 2, w]) { c.beginPath(); c.arc(x, 20, 48, .5, 2.64); c.stroke(); }
          }, 0, 0, 0, 0, 0, 0, 1.35, 1, .58);
          for (const s of [-1, 1]) { t.add(t.BALL, '#ffffff', -.004, -.082, s * .0238, 0, 0, 0, .0125, .0125, .007); t.add(t.LOWM, '#10222c', -.004, -.082, s * .0295, 0, 0, 0, .007, .007, .005); t.add(t.LOWM, '#b9ced9', .02, -.165, s * .0395, 0, 0, .5, .012, .034, .005); t.add(t.LOWM, '#7fa3b6', s * .046, -.425, 0, 0, 0, s * .62, .021, .064, .006); }
          t.add(t.LOWM, '#5d8499', -.098, -.19, 0, 0, 0, -.45, .02, .05, .005); t.add(t.LOWM, '#b9ced9', .08, -.28, 0, 0, 0, .5, .014, .034, .005);
        }
      }
    };
  })();
  // Manang Luz, strawberry farmer from the cool mountains of Benguet: knitted bonnet, strawberry cardigan, striped woven wrap skirt, yellow rubber boots; a rattan pack full of strawberries and a punnet in hand
  W.lakay = (() => {
    // cloth helpers: sheet = any curved sheet from a function (u to the viewer's right, v up); round = a garment all round a body; wrap = a strip that hugs that garment (metres across, seen from outside)
    const sheet = (fn, nu, nv, both, loop) => { const p = [], uv = [], ix = [], W1 = nu + 1, put = flip => { const o = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); p.push(q[0], q[1], -q[2]); uv.push(i / nu, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * W1 + i, b = a + 1, c = b + W1, d = a + W1; flip ? ix.push(a, c, b, a, d, c) : ix.push(a, b, c, a, c, d); } }; put(0); if (both) put(1);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); if (loop) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * W1, b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; };
    const val = (q, v) => typeof q === 'function' ? q(v) : q, rad = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * Math.max(0, (y - a[1]) / (b[1] - a[1])); } return P[P.length - 1][0]; };
    const round = (P, sx, sz, nu, nv, bump) => { const y0 = P[0][1], y1 = P[P.length - 1][1]; return sheet((u, v) => { const y = y0 + (y1 - y0) * v, a = u * 6.28319, R = rad(P, y) + (bump ? bump(a, y) : 0); return [R * Math.sin(a) * sx, y, -R * Math.cos(a) * sz]; }, nu, nv, 0, 1); };
    const wrap = (P, sx, sz, s0, s1, y0, y1, off, back, nu, nv, bump) => sheet((u, v) => { const y = y0 + (y1 - y0) * v, a = val(s0, v), b = val(s1, v), r = rad(P, y), th = (back ? 0 : Math.PI) + (a + (b - a) * u) / r, R = r + off + (bump ? bump(th, y) : 0); return [R * Math.sin(th) * sx, y, -R * Math.cos(th) * sz]; }, nu || 3, nv || 6);
    const red = '#e02f3c', green = '#1f8a5b', deep = '#14603f', cream = '#fff1d2', must = '#ffc02e', blk = '#22181f';
    const P = [[.227, .855], [.217, .92], [.19, 1.01], [.186, 1.08], [.2, 1.18], [.222, 1.27], [.224, 1.32], [.206, 1.375], [.13, 1.425], [.085, 1.45]], Z = .74, S = [[.283, .5], [.262, .62], [.228, .78], [.178, .865], [.165, .99]];
    const berry = t => t.few ? t.turn([[0, -1], [.62, -.45], [.95, .35], [0, .95]], 6) : t.turn([[0, -1], [.42, -.72], [.82, -.1], [.95, .4], [.62, .85], [0, .95]], 9);
    const straw = (t, B, x, y, z, s, rx, ry, rz, i) => { t.add(B, i % 3 ? red : '#f2504f', x, y, z, rx, ry, rz, s, s * 1.1, s); const e = new THREE.Euler(rx, ry, rz), at = (a, b, c) => { const v = new THREE.Vector3(a, b, -c).multiplyScalar(s).applyEuler(e); return [x + v.x, y + v.y, z - v.z]; };
      t.add(t.CONE, '#4fbf4a', ...at(0, 1.02, 0), rx, ry, rz, s * .95, s * .42, s * .95); if (!t.few) for (let k = 0; k < 4; k++) { const a = k * 2.4 + i, u = -.35 + k * .22, r = .86 - Math.max(0, -u) * .45; t.add(t.PIPE, '#ffe28a', ...at(Math.sin(a) * r, u, Math.cos(a) * r), rx, ry, rz, s * .09, s * .17, s * .09); } };
    const knit = (g, w, h, c) => { g.strokeStyle = c; g.lineWidth = 1.6; for (let y = 2; y < h; y += 8) for (let x = 0; x < w; x += 10) { g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 5, y + 5); g.lineTo(x + 9, y); g.stroke(); } };
    const mini = (g, x, y, k) => { g.fillStyle = red; g.beginPath(); g.moveTo(x, y + 15 * k); g.quadraticCurveTo(x - 17 * k, y - 2 * k, x - 9 * k, y - 9 * k); g.lineTo(x + 9 * k, y - 9 * k); g.quadraticCurveTo(x + 17 * k, y - 2 * k, x, y + 15 * k); g.fill(); g.fillStyle = '#9be05a'; for (const q of [-1, 0, 1]) { g.beginPath(); g.ellipse(x + q * 6 * k, y - 10 * k, 6 * k, 3 * k, q * .7, 0, 7); g.fill(); } g.fillStyle = '#ffe9a8'; for (const [a, b] of [[-5, -3], [5, -3], [0, 3]]) g.fillRect(x + a * k - 1, y + b * k - 1, 2.5, 3); };
    return {
    look: { top: green, bot: '#a5202c', trim: blk, kind: 'shorts', sleeve: 2, shoes: 'own', hs: 'bald', face: { jaw: 1.04, nose: 1.1, tilt: .12, browy: -.004, brow: .9, browc: '#4a3a34', smile: 1.2, teeth: 1 } },
    hair: { body(t) { // two long plaits over the shoulders, a little grey in them
      const a = t.k.hair, b = '#6d5a50', B = t.few ? t.LOWM : t.BALL; t.add(t.H, a, 0, 1.655, -.032, 0, 0, 0, .16, .158, .166); for (const s of [-1, 1]) { t.add(t.BALL, a, s * .055, 1.755, .108, .5, 0, s * -.3, .062, .026, .04); t.add(t.BALL, a, s * .145, 1.64, .03, 0, 0, s * .04, .022, .085, .04);
        for (let i = 0; i < 8; i++) { const u = i / 7; t.add(B, i % 2 ? b : a, s * (.15 + Math.sin(u * 2.6) * .012 - u * .035), 1.55 - i * .037, .03 + Math.min(1, u * 1.7) * .115 + (i % 2 ? .008 : -.004), .3, 0, s * (i % 2 ? .5 : -.5), .027 - u * .005, .028, .025 - u * .004); } t.ring(must, .018, .007, s * .121, 1.268, .148, Math.PI / 2); t.add(t.CONE, a, s * .12, 1.243, .148, Math.PI, 0, 0, .02, .05, .02); } } },
    clothes: {
      body(t) {
        const f = t.f, few = t.few, w = (col, a, b, y0, y1, off, back, nu, nv) => t.add(wrap(P, f, Z * f, a, b, y0, y1, off, back, nu, nv), col);
        // wrap skirt: woven bands, drawn thread by thread
        t.paint(round(S, f, f * .87, few ? 14 : 26, few ? 4 : 7), 1024, 512, (g, w, h) => { const R = [[34, blk], [7, must], [30, '#c3222f'], [7, cream], [44, blk, 'd'], [7, cream], [46, '#c3222f'], [7, must], [30, blk], [9, cream], [56, '#c3222f', 'z'], [9, cream], [30, blk], [7, must], [46, '#c3222f'], [7, cream], [44, blk, 'd'], [7, cream], [30, '#c3222f'], [9, must], [60, blk]]; let y = 0; for (const [q, c, m] of R) { g.fillStyle = c; g.fillRect(0, y, w, q); g.fillStyle = m === 'z' ? blk : cream; if (m === 'd') for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x + 2, y + q / 2); g.lineTo(x + 16, y + 6); g.lineTo(x + 30, y + q / 2); g.lineTo(x + 16, y + q - 6); g.fill(); g.fillStyle = '#c3222f'; g.fillRect(x + 12, y + q / 2 - 4, 8, 8); g.fillStyle = cream; } if (m === 'z') { g.strokeStyle = cream; g.lineWidth = 7; for (const o of [12, 30]) { g.beginPath(); for (let x = 0, i = 0; x <= w; x += 16, i++) g.lineTo(x, y + o + (i % 2 ? 14 : 0)); g.stroke(); } } y += q; }
          g.fillStyle = 'rgba(255,255,255,.07)'; for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1.5, h); g.fillStyle = 'rgba(0,0,0,.13)'; for (let i = 0; i < h; i += 4) g.fillRect(0, i, w, 1); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(w * .6, 0, 5, h); g.fillStyle = cream; g.fillRect(w * .6 + 5, 0, 5, h); }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
        for (let i = 0; i < (few ? 5 : 13); i++) { const y = .5 + i * (few ? .05 : .027), a = -.62 - (i % 2) * .02, r = rad(S, y); t.add(t.BOX, i % 2 ? must : red, Math.sin(a) * (r + .004) * f, y, Math.cos(a) * (r + .004) * f * .87, 0, a * -1, 0, .022, .011, .008); } // fringe down the wrap edge
        // chunky cardigan
        t.paint(round(P, f, Z * f, few ? 14 : 26, few ? 9 : 15), 1024, 512, (g, w, h) => { g.fillStyle = green; g.fillRect(0, 0, w, h); const Y = y => h - (y - .86) / .59 * h; knit(g, w, h, 'rgba(10,60,36,.5)'); g.fillStyle = cream; g.fillRect(0, Y(1.325), w, 74); knit(g, 0, 0, cream); g.fillStyle = deep; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, Y(1.325)); g.lineTo(x + 16, Y(1.325) + 13); g.lineTo(x + 32, Y(1.325)); g.fill(); g.beginPath(); g.moveTo(x, Y(1.325) + 74); g.lineTo(x + 16, Y(1.325) + 61); g.lineTo(x + 32, Y(1.325) + 74); g.fill(); } for (let x = 32; x < w + 1; x += 64) mini(g, x, Y(1.325) + 37, 1.25); for (const y0 of [1.03]) { g.strokeStyle = cream; g.lineWidth = 8; g.beginPath(); for (let x = 0, i = 0; x <= w; x += 32, i++) g.lineTo(x, Y(y0) + (i % 2 ? 26 : 0)); g.stroke(); g.strokeStyle = must; g.lineWidth = 5; g.beginPath(); for (let x = 0, i = 0; x <= w; x += 32, i++) g.lineTo(x, Y(y0) + 17 + (i % 2 ? 26 : 0)); g.stroke(); }
          g.fillStyle = deep; g.fillRect(0, h - 48, w, 48); g.fillStyle = green; for (let x = 0; x < w; x += 14) g.fillRect(x, h - 48, 7, 48); }, 0, 0, 0, 0, 0, 0);
        t.ring(deep, .219 * f, .011, 0, .862, 0, Math.PI / 2, 0, 0, 1, Z, 1); w(deep, -.024, .024, .86, 1.41, .011, 0, 2, 9); for (let i = 0; i < 5; i++) { const y = .9 + i * .088; t.add(t.BALL, '#c98646', 0, y, (rad(P, y) + .014) * Z * f, 0, 0, 0, .0165, .0165, .009); t.add(t.LOW, '#6b3a1c', 0, y, (rad(P, y) + .0245) * Z * f, 0, 0, 0, .005, .005, .003); }
        for (const s of [-1, 1]) { w(deep, Math.min(s * .065, s * .145), Math.max(s * .065, s * .145), .91, .985, .011, 0, 3, 2); w(cream, Math.min(s * .062, s * .148), Math.max(s * .062, s * .148), .982, 1.0, .015, 0, 3, 1); }
      },
      thigh(t) { t.add(t.T.short, '#a5202c', 0, .0, 0, 0, 0, 0, 1.07, .84, 1.07); for (const [y, c, h] of [[-.25, blk, .035], [-.215, cream, .014], [-.19, must, .01], [-.15, blk, .03]]) t.add(t.T.band, c, 0, y, 0, 0, 0, 0, .1385, h, .1385); t.add(t.T.thigh, '#6b4b66', 0, 0, 0, 0, 0, 0, 1.24, 1, 1.24); },
      calf(t) { t.add(t.turn([[0, .05], [.086, .01], [.088, -.05], [.08, -.14], [0, -.15]]), '#6b4b66'); t.add(t.T.band, cream, 0, -.095, 0, 0, 0, 0, .097, .055, .097); for (let i = 0; i < (t.few ? 0 : 10); i++) { const a = i * .628; t.add(t.BOX, '#e6cf9f', Math.sin(a) * .0965, -.095, Math.cos(a) * .0965, 0, -a, 0, .006, .05, .005); } },
      arm(t) { t.add(t.turn([[0, .088], [.07, .048], [.088, -.015], [.09, -.1], [.088, -.17], [.08, -.24], [.071, -.29], [0, -.31]]), green); t.add(t.T.band, cream, 0, -.12, 0, 0, 0, 0, .0935, .042, .0935); for (let i = 0; i < (t.few ? 5 : 8); i++) { const a = i * 6.283 / (t.few ? 5 : 8); t.add(t.LOW, red, Math.sin(a) * .093, -.12, Math.cos(a) * .093, 0, 0, 0, .012, .014, .012); } },
      fore(t) { t.add(t.turn([[0, .05], [.069, .02], [.073, -.06], [.066, -.16], [.055, -.165]]), green); t.add(t.T.band, deep, 0, -.185, 0, 0, 0, 0, .062, .06, .062); t.add(t.T.band, cream, 0, -.15, 0, 0, 0, 0, .07, .014, .07); for (let i = 0; i < (t.few ? 0 : 9); i++) { const a = i * .698; t.add(t.BOX, green, Math.sin(a) * .0615, -.185, Math.cos(a) * .0615, 0, -a, 0, .012, .05, .006); } }
    },
    hat: { body(t) { // hand-knitted bonnet with ear flaps, tassels and a pompom that flops back
      const few = t.few, H = [[.172, 1.7], [.179, 1.74], [.17, 1.785], [.138, 1.828], [.08, 1.852], [0, 1.86]]; t.paint(round(H, 1, 1.07, few ? 12 : 22, few ? 7 : 10), 512, 128, (g, w, h) => { g.fillStyle = red; g.fillRect(0, 0, w, h); knit(g, w, h, 'rgba(110,10,25,.45)'); g.strokeStyle = cream; g.lineWidth = 7; g.beginPath(); for (let x = 0, i = 0; x <= w; x += 16, i++) g.lineTo(x, 62 + (i % 2 ? 18 : 0)); g.stroke(); g.fillStyle = cream; for (let x = 0; x < w; x += 32) { g.fillRect(x + 4, 92, 8, 8); g.fillRect(x + 20, 92, 8, 8); } }, 0, 0, -.012);
      t.add(t.T.band, cream, 0, 1.712, -.012, 0, 0, 0, few ? .193 : .186, .052, few ? .206 : .198); for (let i = 0; i < (few ? 0 : 22); i++) { const a = i * .2856; t.add(t.BOX, '#e9cf9c', Math.sin(a) * .184, 1.712, -.012 + Math.cos(a) * .196, 0, -a, 0, .01, .046, .006); }
      for (const s of [-1, 1]) { t.add(t.BALL, red, s * .166, 1.645, -.025, 0, 0, s * .1, .019, .07, .066); t.rope(cream, [[s * .172, 1.585, -.03], [s * .185, 1.5, -.05], [s * .165, 1.45, -.07]], .007); t.add(t.BALL, must, s * .165, 1.44, -.072, 0, 0, 0, .022, .024, .022); t.add(t.CONE, must, s * .165, 1.412, -.072, 0, 0, 0, .022, .05, .022); }
      const c = [0, 1.79, -.2]; t.add(t.BALL, cream, ...c, 0, 0, 0, .062); for (let i = 0; i < (few ? 8 : 20); i++) { const u = 1 - 2 * (i + .5) / (few ? 8 : 20), r = Math.sqrt(1 - u * u), a = i * 2.4; t.add(t.LOW, i % 3 ? cream : must, c[0] + Math.cos(a) * r * .056, c[1] + u * .05, c[2] + Math.sin(a) * r * .056, 0, 0, 0, .021); } } },
    props: {
      calf(t) { const y = '#ffc02e', d = '#e09a12'; t.add(t.turn([[.066, -.385], [.07, -.33], [.076, -.25], [.092, -.14], [.096, -.115], [.088, -.113], [.08, -.16]]), y); t.add(t.T.band, d, 0, -.13, 0, 0, 0, 0, .0975, .022, .0975); t.add(t.few ? t.BALL : t.SMOOTH, y, 0, -.365, .055, 0, 0, 0, .07, .06, .135); t.add(t.BALL, d, 0, -.376, .13, 0, 0, 0, .063, .044, .068); t.add(t.BALL, '#8a4a1a', 0, -.404, .055, 0, 0, 0, .075, .018, .146); t.add(t.BOX, '#8a4a1a', 0, -.4, -.03, 0, 0, 0, .1, .04, .075); t.add(t.LOW, '#fff3c0', .03, -.325, .11, .5, 0, .3, .01, .005, .03); t.add(t.LOW, '#7a4a2a', -.05, -.37, .1, 0, 0, 0, .02, .013, .022); t.add(t.LOW, '#7a4a2a', .055, -.375, .0, 0, 0, 0, .017, .016, .024); },
      body(t) {
        const f = t.f, few = t.few; for (const s of [-1, 1]) t.add(t.BALL, '#dc7658', s * .079, 1.588, .1345, 0, -s * .62, 0, .03, .02, .0075); // mountain-air cheeks
        // mustard scarf
        t.ring(must, .096, .033, 0, 1.432, 0, Math.PI / 2 + .12, 0, .3, 1, 1.02, 1.1); t.ring('#e89a14', .1, .009, 0, 1.452, .002, Math.PI / 2 + .12, 0, 0, 1, 1.02, 1); t.add(t.BALL, must, -.04, 1.405, .125, 0, 0, .3, .036, .032, .026); t.add(sheet((u, v) => [-.045 - (1 - v) * .03 + (u - .5) * .07, 1.4 - (1 - v) * .2, .153 * f + .012 - Math.pow(v, 3) * .026], 2, 5, 1), must); for (const k of [.02, .05, .15]) t.add(t.BOX, k > .1 ? '#e0603a' : red, -.072 + k * .15, 1.2 + k, .157 * f + .012, 0, 0, 0, .07, .014, .007); for (let i = 0; i < 5; i++) t.add(t.BOX, must, -.101 + i * .0135, 1.186, .155 * f + .012, 0, 0, 0, .007, .04, .006);
        // rattan pack
        const z = -.325, K = [[.118, .9], [.13, .94], [.15, 1.08], [.166, 1.2], [.176, 1.3]], bx = 1.12, bz = .92;
        t.paint(round(K, bx, bz, few ? 12 : 20, few ? 4 : 6), 512, 256, (g, w, h) => { g.fillStyle = '#8a5524'; g.fillRect(0, 0, w, h); for (let y = 0, j = 0; y < h; y += 16, j++) for (let x = -16, i = 0; x < w + 16; x += 32, i++) { const X = x + (j % 2) * 16; g.fillStyle = (i * 7 + j * 5) % 4 ? '#d79a4a' : '#e8b465'; g.beginPath(); g.ellipse(X + 8, y + 8, 14.5, 6.6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,190,.5)'; g.fillRect(X, y + 4, 15, 2.5); } for (const y of [88, 150]) { g.fillStyle = '#b3272f'; g.fillRect(0, y, w, 16); g.fillStyle = cream; for (let x = 0; x < w; x += 16) g.fillRect(x + 4, y + 5, 8, 6); } }, 0, 0, z);
        t.add(t.CYL, '#6b3d18', 0, .905, z, 0, 0, 0, .125 * bx, .02, .125 * bz); t.add(t.CYL, '#5a1d1c', 0, 1.285, z, 0, 0, 0, .165 * bx, .02, .165 * bz); t.ring('#a8692c', .176, .015, 0, 1.3, z, Math.PI / 2, 0, 0, bx, bz, 1); t.ring('#c98a3c', .123, .012, 0, .92, z, Math.PI / 2, 0, 0, bx, bz, 1); for (const a of [.75, 2.35, -.75, -2.35]) t.rod('#a8692c', Math.sin(a) * .125 * bx, .9, z + Math.cos(a) * .125 * bz, Math.sin(a) * .182 * bx, 1.315, z + Math.cos(a) * .182 * bz, .0125);
        for (const s of [-1, 1]) { t.add(wrap(P, f, Z * f, s * .14 - .018, s * .14 + .018, 1.0, 1.395, .013, 0, 2, 9), '#8a4a22'); t.add(wrap(P, f, Z * f, s * .125 - .018, s * .125 + .018, 1.0, 1.395, .013, 1, 2, 7), '#8a4a22'); t.add(wrap(P, f, Z * f, s * .14 - .007, s * .14 + .007, 1.01, 1.38, .018, 0, 1, 8), must); }
        const B = berry(t), L = few ? 9 : 17; for (let i = 0; i < L; i++) { const u = Math.sqrt((i + .5) / L), a = i * 2.4 + .5, r = .145 * u; straw(t, B, Math.sin(a) * r * bx, 1.385 - u * u * .065 + (i % 2) * .008, z + Math.cos(a) * r * bz, few ? .054 : .046, -1.95 + Math.sin(i * 3) * .45, 0, Math.cos(i * 5) * .8, i); }
        straw(t, B, .07, 1.255, z - .185, .038, -.15, .3, .15, 1); straw(t, B, .118, 1.215, z - .172, .032, -.15, -.5, -.2, 2); t.rope('#3f9c3a', [[.03, 1.345, z - .13], [.07, 1.33, z - .18], [.07, 1.3, z - .187]], .005); t.rope('#3f9c3a', [[.07, 1.33, z - .18], [.11, 1.3, z - .182], [.118, 1.255, z - .176]], .005);
        for (const [x, y, q, r] of [[-.07, 1.325, -.17, .5], [-.12, 1.335, -.125, -.3], [.145, 1.34, -.1, .8], [-.02, 1.34, -.165, -.2]]) t.add(t.LOWM, '#3fae47', x, y, z + q, .9, r, r, .043, .009, .034); for (const [x, y, q] of [[-.1, 1.365, -.14], [.02, 1.35, -.185]]) { for (let i = 0; i < 5; i++) t.add(t.LOW, '#ffffff', x + Math.cos(i * 1.257) * .016, y + Math.sin(i * 1.257) * .016, z + q, 0, 0, 0, .012, .012, .006); t.add(t.LOW, must, x, y, z + q - .006, 0, 0, 0, .009, .009, .006); }
      },
      hang(t) { // punnet with a hoop handle
        const X = -.02, d = -.19; t.ring('#a8692c', .088, .009, X, d + .025, 0, 0, 0, 0, 1, 1.85, 1, Math.PI); t.add(t.turn([[0, -.1], [.075, -.1], [.094, 0], [.084, 0], [.07, -.03], [0, -.03]], t.few ? 9 : 14), '#dfa553', X, d, 0, 0, 0, 0, 1.08, 1, 1.02); for (const y of [-.075, -.045, -.015]) t.ring(y === -.045 ? red : '#b87932', .0805 + (y + .1) * .175, .0068, X, d + y, 0, Math.PI / 2, 0, 0, 1.08, 1.02, 1); t.ring('#a8692c', .09, .01, X, d + .002, 0, Math.PI / 2, 0, 0, 1.08, 1.02, 1);
        const B = berry(t); for (let i = 0; i < 7; i++) { const a = i * 1.047, r = i < 6 ? .052 : 0; straw(t, B, X + Math.sin(a) * r, d + (i < 6 ? .018 : .052), Math.cos(a) * r, .034, Math.PI + Math.sin(i * 2) * .6, 0, Math.cos(i * 2.6) * .6, i); } t.add(t.LOWM, '#3fae47', X + .07, d + .018, .06, .5, .6, 0, .032, .007, .025); t.add(t.LOWM, '#3fae47', X - .06, d + .02, -.066, -.5, .3, 0, .032, .007, .025);
      }
    } };
  })();
  // Lara, festival dancer from Cebu: red, gold and green beaded costume, petal-fringe skirt, feather headdress, bells on wrists and ankles, a great fan of feathers on her back and a ribboned tambourine
  W.lara = (() => {
    const PI = Math.PI, R = '#e0252f', R2 = '#a5121f', G = '#ffc22e', G2 = '#e08a14', N = '#18a05a', N2 = '#0b6b3c', W0 = '#fff6e0', O = '#ff7a1f', T0 = '#19b8c4', H = '#1d1216';
    const petals = (n, y0, y1, tip, rx0, rx1, k) => { // a ring of cloth that ends in hanging points
      const P = [], I = [], m = n * 2; for (let i = 0; i <= m; i++) { const a = i / m * 2 * PI, s = Math.sin(a), c = Math.cos(a), low = i % 2 ? tip : 0, r1 = rx1 + (i % 2 ? .012 : -.004); P.push(s * rx0, y0, c * rx0 * k, s * r1, y1 - low, c * r1 * k); if (i < m) { const q = i * 2; I.push(q, q + 1, q + 3, q, q + 3, q + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const at = (t, o, n) => { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(n[0], n[1], -n[2]).normalize()); // build in a tilted frame; local z is the axis n
      return (geo, col, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { const v = new THREE.Vector3(x, y, z).applyQuaternion(q), e = new THREE.Euler().setFromQuaternion(q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)))); t.add(geo, col, o[0] + v.x, o[1] + v.y, o[2] - v.z, e.x, e.y, e.z, sx, sy, sz); }; };
    const feather = t => t.turn([[0, 0], [.1, .03], [.16, .2], [.42, .42], [.5, .66], [.38, .87], [0, 1]], t.few ? 5 : 6);
    const bells = (t, n, r, y, s) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; t.add(t.LOW, G, Math.sin(a) * r, y, Math.cos(a) * r, 0, 0, 0, s); if (!t.few) t.add(t.LOW, '#6b3a08', Math.sin(a) * r * 1.03, y - s * .45, Math.cos(a) * r * 1.03, 0, 0, 0, s * .8, s * .25, s * .8); } };
    return {
      look: { top: R, bot: R2, trim: G, kind: 'skirt', sleeve: 0, shoes: 'own', hs: 'bald', hair: H, hat: null, ex: null, face: { jaw: .94, nose: .92, cheek: '#e0604c', teeth: 1, smile: 1.28, brow: .95, browy: .019, tilt: -.06, browc: H } },
      hair: { body(t) { // centre part, and one thick braid over the left shoulder tied with gold
        t.add(t.H, H, 0, 1.672, -.03, 0, 0, 0, .163, .168, .172); t.add(t.BALL, H, 0, 1.58, -.09, 0, 0, 0, .145, .125, .095); for (const s of [-1, 1]) { t.add(t.BALL, H, s * .075, 1.752, .085, .5, 0, -s * .55, .082, .034, .066); t.add(t.BALL, H, s * .145, 1.655, .03, 0, 0, s * .05, .024, .08, .045); }
        const B = [[-.1, 1.5, -.1, .05], [-.155, 1.465, -.055, .05], [-.175, 1.42, .0, .05], [-.172, 1.37, .06, .047], [-.155, 1.315, .115, .045], [-.145, 1.255, .15, .042], [-.14, 1.195, .163, .039], [-.135, 1.14, .165, .035], [-.13, 1.065, .165, .03]]; B.forEach(([x, y, z, r], i) => { t.add(t.BALL, i % 2 ? '#33211f' : H, x * t.f, y, z, 0, 0, i % 2 ? .5 : -.5, r, r * .85, r * .9); if (i === 4 || i === 7) t.add(t.T.band, G, x * t.f, y - .028, z, 0, 0, 0, r * .95, .016, r * .95); }); t.add(t.BALL, H, -.128, 1.01, .163, 0, 0, 0, .022, .05, .02); } },
      clothes: {
        body(t) {
          const f = t.f, d = t.d;
          t.paint(t.T.sando, 512, 512, (g, w, h) => { // beadwork
            g.fillStyle = R; g.fillRect(0, 0, w, h); const zig = (y, c, a, lw, n = 16) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= n * 2; i++) g.lineTo(i * w / n / 2, y + (i % 2 ? a : -a)); g.stroke(); };
            for (const y of [60, 150, 250, 350, 440]) { g.fillStyle = y % 100 ? N2 : '#7d0d18'; zig(y, G, 22, 13); zig(y + 20, N, 22, 10); zig(y - 18, W0, 22, 5); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? T0 : G; g.beginPath(); g.arc((i + .5) * 32, y + 34, 6, 0, 7); g.fill(); g.fillStyle = W0; g.beginPath(); g.arc(i * 32, y - 38, 5, 0, 7); g.fill(); } }
            for (const X of [0, w / 2, w]) { g.fillStyle = G; g.beginPath(); g.moveTo(X, 70); g.lineTo(X + 52, 240); g.lineTo(X, 440); g.lineTo(X - 52, 240); g.fill(); g.fillStyle = N2; g.beginPath(); g.moveTo(X, 110); g.lineTo(X + 36, 240); g.lineTo(X, 395); g.lineTo(X - 36, 240); g.fill(); for (let i = 0; i < 5; i++) { g.fillStyle = [W0, O, G, O, W0][i]; g.beginPath(); g.arc(X, 160 + i * 42, i === 2 ? 17 : 10, 0, 7); g.fill(); } }
          }, 0, .0, 0, 0, 0, 0, f * 1.07, 1, d * 1.13);
          // petal skirt: each layer has a gold edge peeping out below
          const L = [[.72, .56, .1, N], [.82, .67, .09, G], [.9, .77, .085, R], [.97, .87, .07, N]], r = y => .172 + (.96 - y) * .28; L.forEach(([a, b, tip, c], i) => { const u = .013 + i * .004, o = .012 + i * .016; t.add(petals(t.few ? 12 : 17, a, b - .02, tip, r(a) + u - .006, r(b) + o + .01, .86), c === G ? R2 : G, 0, 0, 0, 0, i * .18, 0, f, 1, f); t.add(petals(t.few ? 12 : 17, a + .002, b, tip, r(a) + u, r(b) + o + .018, .86), c, 0, 0, 0, 0, i * .18, 0, f, 1, f); });
          const n = t.few ? 10 : 17; for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI + .18, y = .575, q = (r(.57) + .034) * f; t.add(t.LOW, i % 2 ? W0 : O, Math.sin(a) * q, y, Math.cos(a) * q * .86, 0, 0, 0, .013); }
          t.add(t.T.band, G, 0, .985, 0, 0, 0, 0, .187 * f, .062, .142 * f); t.add(t.T.band, R, 0, .985, 0, 0, 0, 0, .19 * f, .022, .145 * f); for (let i = 0; i < (t.few ? 9 : 16); i++) { const a = i / (t.few ? 9 : 16) * 2 * PI; t.add(t.LOW, i % 2 ? T0 : W0, Math.sin(a) * .19 * f, .985, Math.cos(a) * .145 * f, 0, 0, 0, .012); } t.add(t.BALL, G, 0, .985, .145 * f, 0, 0, 0, .042, .046, .016); t.add(t.BALL, N, 0, .985, .157 * f, 0, 0, 0, .022, .026, .012);
        }
      },
      hat: { body(t) { // headdress: beaded crown band and feathers lying back
        t.add(t.turn([[.166, -.03], [.172, -.025], [.176, .035], [.168, .04]]), G, 0, 1.745, -.01, -.05, 0, 0, 1, 1, 1.07); t.add(t.T.band, R, 0, 1.746, -.01, -.05, 0, 0, .1775, .026, .1905); const n = t.few ? 9 : 17; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 3.4; t.add(t.LOW, [W0, T0, W0, N][i % 4], Math.sin(a) * .177, 1.748, -.01 + Math.cos(a) * .19, 0, 0, 0, .0105); }
        t.add(petals(9, .04, 0, .03, .0, .05, 1), G, 0, 1.765, .185, -PI / 2 - .05, 0, 0, 1, .2, 1); t.add(t.BALL, R, 0, 1.765, .19, 0, 0, 0, .026, .026, .014); t.add(t.LOW, W0, 0, 1.765, .204, 0, 0, 0, .009);
        const F = feather(t); for (let i = 0; i < 9; i++) { const q = (i - 4) / 4; t.add(F, [R, G, N, O, T0, O, N, G, R][i], q * .13, 1.765 - Math.abs(q) * .01, -.02 - (1 - q * q) * .13, 1.12 - Math.abs(q) * .25, -q * .5, -q * 1.1, .09, .22 - Math.abs(q) * .02, .02); }
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) t.add(t.LOW, [G, R, G, N][i], s * .172, 1.69 - i * .024, .065, 0, 0, 0, .0115); // strings of beads by the temples
      } },
      props: {
        body(t) {
          const f = t.f, F = feather(t), y0 = 1.1, z0 = -.2 * f;
          for (const s of [-1, 1]) { t.add(t.BALL, '#f0a01c', s * .06, 1.656, .1375, 0, -s * .3, -s * .1, .031, .0125, .017); t.rope(H, [[s * .031, 1.643, .1565], [s * .052, 1.6485, .1585], [s * .08, 1.643, .149], [s * .098, 1.654, .139]], .0035); for (let i = 0; i < 3; i++) t.add(t.LOW, [W0, G, W0][i], s * (.085 + i * .011), 1.598 + i * .012, .134 - i * .008, 0, 0, 0, .0052); } // festival make-up
          if (t.k.off) { t.add(t.T.band, G, 0, .9, 0, 0, 0, 0, .197 * f, .04, .16 * f); t.add(t.T.band, R, 0, .9, 0, 0, 0, 0, .2 * f, .016, .163 * f); }
          // beaded collar
          [[.075, 1.452, .11, 1.432, G], [.108, 1.436, .145, 1.412, N], [.142, 1.416, .178, 1.383, W0], [.175, 1.388, .208, 1.345, R]].forEach(([a, b, c, e, k], i) => t.add(t.turn([[a, b], [c, e], [c - .006, e - .014]]), k, 0, .004, .004, 0, 0, 0, f, 1, (.72 + i * .0) * f)); const n = t.few ? 12 : 22; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; t.add(t.LOW, i % 2 ? G : O, Math.sin(a) * .206 * f, 1.335, .004 + Math.cos(a) * .206 * .72 * f, 0, 0, 0, .012, .022, .01); }
          for (const s of [-1, 1]) { t.add(t.LOW, G, s * .164, 1.565, .005, 0, 0, 0, .016); t.add(F, R, s * .166, 1.56, .005, PI, 0, 0, .045, .1, .016); t.add(F, G, s * .17, 1.56, -.01, PI, 0, s * .25, .035, .08, .014); } // feather earrings
          // the great fan, leaning backwards
          const fan = (n, span, len, w, cols, lean, z, eye) => { for (let i = 0; i < n; i++) { const q = n > 1 ? i / (n - 1) * 2 - 1 : 0, a = q * span, L = len(Math.abs(q)), e = new THREE.Euler(lean, -q * .4, -a), v = new THREE.Vector3(0, 1, 0).applyEuler(e), b = .07, c = cols[i % cols.length]; t.add(F, c, v.x * b, y0 + v.y * b, z - v.z * b, e.x, e.y, e.z, w, L, .02);
            if (eye) { const k = b + L * .74; for (const [r, col, o] of [[.37, eye[i % eye.length], .006], [.19, W0, .012], [.1, R2, .016]]) t.add(t.LOW, col, v.x * k, y0 + v.y * k, z - v.z * k, e.x, e.y, e.z, w * r, w * r * 1.35, .012 + o); } else if (!t.few) t.rod(W0, v.x * b, y0 + v.y * b, z - v.z * b - .009, v.x * (b + L * .8), y0 + v.y * (b + L * .8), z - v.z * (b + L * .8) - .009, .004, .002); } };
          fan(15, 1.62, q => .55 + .24 * Math.sin(Math.min(1, q * 1.7) * PI / 2) - q * .05, .165, [R, G, N, O], .42, z0 - .02, [T0, R, G, N]);
          fan(12, 1.5, q => .4 + .12 * q, .125, [G, N, W0, R], .5, z0 - .045);
          fan(9, 1.45, () => .27, .1, [R, O, T0], .58, z0 - .07);
          t.add(t.BALL, G, 0, y0, z0 - .055, 0, 0, 0, .1, .1, .05); t.add(t.BALL, R, 0, y0, z0 - .09, 0, 0, 0, .066, .066, .034); t.add(t.BALL, G, 0, y0, z0 - .115, 0, 0, 0, .03, .03, .02); for (let i = 0; i < 10; i++) t.add(t.LOW, W0, Math.sin(i * .628) * .083, y0 + Math.cos(i * .628) * .083, z0 - .085, 0, 0, 0, .012);
          for (const s of [-1, 1]) t.rope(G, [[s * .05, y0 + .02, z0], [s * .15 * f, 1.3, -.145 * f], [s * .155 * f, 1.405, -.02], [s * .15 * f, 1.3, (t.k.off ? .158 : .15) * f], [s * .12 * f, 1.1, (t.k.off ? .15 : .135) * f], [s * .165 * f, 1.03, .0], [s * .05, y0 - .03, z0]], .009); // harness
        },
        arm(t) { t.add(t.T.band, G, 0, -.15, 0, 0, 0, 0, .061, .04, .061); t.add(t.T.band, R, 0, -.15, 0, 0, 0, 0, .0625, .014, .0625); const F = feather(t); for (let i = 0; i < 5; i++) { const a = (t.side < 0 ? -1 : 1) * (PI / 2 + (i - 2) * .5); t.add(F, [R, G, N, G, R][i], Math.sin(a) * .058, -.155, Math.cos(a) * .058, PI + Math.cos(a) * .35, 0, -Math.sin(a) * .35, .05, .1, .018); } },
        fore(t) {
          t.add(t.turn([[.046, -.2], [.05, -.195], [.056, -.11], [.05, -.105]], 10), R, 0, 0, 0); for (const y of [-.108, -.195]) t.add(t.T.band, G, 0, y, 0, 0, 0, 0, .0555 - (y < -.15 ? .004 : 0), .018, .0555 - (y < -.15 ? .004 : 0)); t.add(t.T.band, N, 0, -.15, 0, 0, 0, 0, .0555, .024, .0555); bells(t, t.few ? 5 : 8, .057, -.217, .0135);
          if (t.side > 0) return;
          // tambourine, held by the rim
          const r = .135, n = new THREE.Vector3(-.3, .66, .68).normalize(), d = new THREE.Vector3(-.25, -.62, .5); d.addScaledVector(n, -d.dot(n)).normalize(); const o = [d.x * r, -.292 + d.y * r, d.z * r], A = at(t, o, [n.x, n.y, n.z]), C = t.few ? 12 : 22;
          A(new THREE.CylinderGeometry(r, r, .046, C, 1, true), '#c96a24', 0, 0, 0, PI / 2); A(new THREE.CylinderGeometry(r - .012, r - .012, .046, C, 1, true), '#8a4314', 0, 0, 0, PI / 2); for (const z of [-.02, .02]) A(new THREE.TorusGeometry(r, .008, 5, C), R, 0, 0, z); A(new THREE.CylinderGeometry(r - .004, r - .004, .03, C), W0, 0, 0, 0, PI / 2);
          for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const a = i * PI / 4; A(t.LOW, i % 2 ? R : N, Math.sin(a) * .058, Math.cos(a) * .058, s * .0155, 0, 0, -a, .02, .036, .004); } A(t.LOW, G, 0, 0, s * .0165, 0, 0, 0, .03, .03, .006); }
          for (let i = 0; i < 7; i++) { const a = (i + .5) * PI / 4 * 1.0; const q = new THREE.Vector3(Math.sin(a), Math.cos(a), 0); for (const s of [-1, 1]) A(t.CYL, G, q.x * (r + .004), q.y * (r + .004), s * .006, PI / 2, 0, 0, .024, .005, .024); }
        },
        hang(t) { // ribbons
          [[R, -.03, .0, .4], [G, .0, .022, .44], [N, .028, .0, .37], [W0, -.004, -.024, .33]].forEach(([c, x, z, L], i) => { let px = x * .3, py = .005, pz = z * .3; const n = t.few ? 3 : 6; for (let k = 1; k <= n; k++) { const u = k / n, qx = x * (.5 + u * 2) + Math.sin(u * 6 + i * 1.7) * .02, qy = -u * L, qz = z * (.5 + u) + Math.cos(u * 7 + i * 2) * .016, dx = qx - px, dy = qy - py, dz = qz - pz, l = Math.hypot(dx, dy, dz); t.add(t.BOX, c, (px + qx) / 2, (py + qy) / 2, (pz + qz) / 2, Math.asin(Math.max(-1, Math.min(1, dz / l))), 0, Math.atan2(dx, -dy), .026, l * 1.06, .005); px = qx; py = qy; pz = qz; } });
        },
        calf(t) { // gold sandals and belled, feathered ankle cuffs
          t.add(t.BALL, t.k.skin, 0, -.378, .05, 0, 0, 0, .05, .036, .122); t.add(t.BALL, G2, 0, -.408, .052, 0, 0, 0, .06, .014, .14); t.add(t.BOX, R, 0, -.35, .085, .32, 0, 0, .088, .012, .03); t.add(t.LOW, G, 0, -.34, .09, 0, 0, 0, .017); t.add(t.T.band, G, 0, -.325, 0, 0, 0, 0, .05, .016, .05);
          const k = t.few ? 8 : 11; t.add(petals(k, -.16, -.24, .055, .07, .1, 1), N, 0, 0, 0); t.add(petals(k, -.155, -.215, .05, .073, .095, 1), G, 0, 0, 0, 0, .28); t.add(petals(k, -.15, -.19, .045, .075, .09, 1), R, 0, 0, 0); t.add(t.T.band, G, 0, -.15, 0, 0, 0, 0, .0765, .034, .0765); bells(t, t.few ? 6 : 9, .078, -.15, .013);
        }
      }
    };
  })();
  // Teacher Liza, Grade 4 adviser: Filipiniana top with crisp butterfly sleeves, pencil skirt with a ruler hem, cat-eye glasses, a tote with a giant pencil, rolled visual aids, an apple and an A-BA-KA-DA scroll, a little chalkboard
  W.liza = (() => {
    const surf = (fn, nu, nv, join) => { const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, q = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(q.getX(i), q.getY(i))); g.computeVertexNormals(); if (join) { const n = g.attributes.normal, v = new THREE.Vector3(); for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu; v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; }; // bent sheet; here +z is the BACK
    const soft = (w, h, d, r) => { const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], a = [0, 0, 0], e = [0, 0, 0]; for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)]; for (let k = 0; k < 3; k++) { a[k] = Math.sign(c[k]) * (H[k] - r); e[k] = Math.abs(c[k]) > .4 ? Math.sign(c[k]) : 0; } const L = Math.hypot(...e) || 1; p.setXYZ(i, ...a.map((v, k) => v + e[k] / L * r)); n.setXYZ(i, e[0] / L, e[1] / L, e[2] / L); } return g; }; // rounded box
    const belt = (pts, w, th, n = 10) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, -z))), T = new THREE.Vector3(), N = new THREE.Vector3(), A = new THREE.Vector3(), P = new THREE.Vector3(); return surf((u, v) => { c.getPoint(u, P); c.getTangent(u, T); N.set(P.x * .4, P.y - Math.min(1.2, P.y), P.z); N.addScaledVector(T, -N.dot(T)).normalize(); A.crossVectors(T, N); const a = v * 6.2832, k = Math.cos(a) * w / 2, q = Math.sin(a) * th / 2; return [P.x + A.x * k + N.x * q, P.y + A.y * k + N.y * q, P.z + A.z * k + N.z * q]; }, n, 6); }; // flat strap that hugs the body
    const foot = (w, h, L, n = 8) => { const s = new THREE.Shape(), q = L / 2 - w / 2; s.absarc(0, q, w * .43, 0, Math.PI, false); s.absarc(0, -q, w * .5, Math.PI, Math.PI * 2, false); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: n }); g.rotateX(Math.PI / 2); g.translate(0, h / 2, 0); return g; }; // flat shoe sole, toe to the front
    const twin = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.setIndex([...g.index.array].slice(24, 36)); g.clearGroups(); return g; }; // two faces of a card: reads right from both sides
    const half = (side, f, rows) => { const n = rows.length - 1, s = Math.sign(side), sheet = (fn, nu) => surf((u, v) => { const i = Math.min(n - 1, Math.floor((1 - v) * n)), e = (1 - v) * n - i, [y, a, b] = rows[i].map((q, k) => q + (rows[i + 1][k] - q) * e), [x, z] = fn(u, a * f, b * f); return [s * (x - .088 * f), y, s * z]; }, nu, n); return merge([sheet((u, a, b) => { const q = -.03 + u * 3.2016; return [Math.sin(q) * a, Math.cos(q) * b]; }, 16), 0, 0, .78, 1], [sheet((u, a, b) => [-.03 * Math.sin(u * 3.1416), -b * (1 - u * 2) * .985], 4), .78, 0, .22, 1]); }; // half a skirt that moves with its own leg; standing still the two halves make one. rows: [y, half width, half depth]
    const merge = (...L) => { const g = new THREE.BufferGeometry(), P = [], N = [], U = []; for (const [q0, u0, v0, uw, vh] of L) { const q = q0.toNonIndexed(), uv = q.attributes.uv.array; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < uv.length; i += 2) U.push(u0 + uv[i] * uw, v0 + uv[i + 1] * vh); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; }; // several sheets that share one drawing
    const CR = '#fff3dc', PK = '#ff6fa8', BE = '#a5174b', YE = '#ffcf24', BL = '#1c9fd0', INK = '#2b1b26', GR = '#3aa45a', GO = '#f2b632', TAU = Math.PI * 2;
    const star = (R, q = .45, n = 5) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + Math.PI / 2, r = i % 2 ? R * q : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return s; };
    const bloom = (g, x, y, r, c, m = YE) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .5, r * .36, a, 0, 7); g.fill(); } g.fillStyle = m; g.beginPath(); g.arc(x, y, r * .26, 0, 7); g.fill(); };
    const sprig = (g, x, y, L, rot, c) => { g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = g.fillStyle = c; g.lineWidth = L * .05; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, -L * .2, L, 0); g.stroke(); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(L * i * .22, -L * .12 + Math.abs(i - 2.3) * L * .035 + s * L * .09, L * .1, L * .045, s * .7, 0, 7); g.fill(); } g.restore(); };
    const HEM = -.415, SK = [[.035, .176, .136], [-.04, .2, .15], [-.13, .207, .156], [-.24, .2, .15], [-.34, .186, .14], [HEM, .176, .134], [HEM - .004, .155, .115]];
    return {
      look: { top: CR, bot: BE, trim: CR, kind: 'pencil', sleeve: 1, shoes: 'own', hs: 'long', s: .99, face: { lash: 1, lid: '#d9799a', lip: '#c2185b', brow: .8, browy: .012, tilt: .15, jaw: .97, nose: .9, smile: 1.15 } },
      tailAt: [.135, 1.155, -.35],
      hair: { body(t) { const h = t.k.hair;
        for (const [x, y, z, r] of [[-.11, 1.25, -.12, .05], [-.04, 1.215, -.13, .052], [.04, 1.22, -.13, .05], [.11, 1.25, -.12, .05]]) t.add(t.LOW, h, x, y, z, 0, 0, 0, r, .06, .045); // soft curls at the ends
        t.add(belt([[.08, 1.8, .03], [.02, 1.79, .125], [-.08, 1.745, .14], [-.15, 1.66, .075], [-.158, 1.56, .03]], .07, .03, 12), h); t.add(belt([[.06, 1.8, .05], [.1, 1.765, .115], [.145, 1.69, .075], [.155, 1.6, .03]], .05, .028, 9), h); } }, // side-swept front
      clothes: {
        body(t) {
          // bodice and both butterfly sleeves share one embroidered drawing
          const B = [[.166, .93], [.156, 1.02], [.172, 1.13], [.192, 1.22], [.204, 1.29], [.188, 1.364], [.114, 1.418], [.078, 1.438]], bod = surf((u, v) => { const n = 7, i = Math.min(6, Math.floor(v * n)), e = v * n - i, a = u * TAU, r = B[i][0] + (B[i + 1][0] - B[i][0]) * e; return [Math.sin(a) * r * t.f * 1.1, B[i][1] + (B[i + 1][1] - B[i][1]) * e, Math.cos(a) * r * t.d * 1.2]; }, t.few ? 16 : 28, 7, 1);
          const S = [[.138, 1.39, .1, .1], [.16, 1.475, .125, .15], [.205, 1.54, .145, .165], [.265, 1.565, .158, .165], [.328, 1.55, .168, .155], [.375, 1.495, .174, .14], [.4, 1.405, .174, .115]], fly = s => surf((u, v) => { const n = 6, i = Math.min(5, Math.floor(v * n)), e = v * n - i, q = k => S[i][k] + (S[i + 1][k] - S[i][k]) * e, w = (u - .5) * 2, w3 = Math.pow(Math.abs(w), 2.6), pl = Math.cos(u * TAU * 7) * .007 * v; return [s * (q(0) * (1 - w * w * .1 * v) + pl), q(1) - q(3) * w3 + pl, s * w * q(2)].map((c, k) => k === 2 ? -c : c); }, t.few ? 14 : 42, 6);
          t.paint(merge([bod, 0, .5, 1, .5], [fly(1), 0, 0, .5, .5], [fly(-1), .5, 0, .5, .5]), 1024, 1024, (g, w) => { g.fillStyle = CR; g.fillRect(0, 0, w, w); const c = w / 2;
            g.fillStyle = t.k.skin; g.beginPath(); g.moveTo(c - 150, 0); g.lineTo(c - 112, 150); g.quadraticCurveTo(c, 190, c + 112, 150); g.lineTo(c + 150, 0); g.fill(); g.strokeStyle = GO; g.lineWidth = 9; g.stroke(); g.strokeStyle = 'rgba(214,168,90,.35)'; g.lineWidth = 2; for (let x = 0; x < w; x += 18) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 512); g.stroke(); }
            for (const s of [-1, 1]) { sprig(g, c + s * 30, 400, 120, s > 0 ? -.9 : Math.PI + .9, GR); sprig(g, c + s * 40, 290, 90, s > 0 ? -.3 : Math.PI + .3, GR); bloom(g, c + s * 74, 320, 40, PK); bloom(g, c + s * 46, 420, 30, '#ff9a3c'); bloom(g, c + s * 130, 260, 26, BL); } for (let y = 215; y < 500; y += 58) { g.fillStyle = GO; g.beginPath(); g.arc(c, y, 9, 0, 7); g.fill(); }
            for (const x of [90, 190, 834, 934]) { bloom(g, x, 300, 28, PK); sprig(g, x, 330, 90, 1.4, GR); }
            for (const X of [0, 512]) { g.save(); g.beginPath(); g.rect(X, 512, 512, 512); g.clip(); for (let i = 0; i < 15; i++) { g.fillStyle = i % 2 ? 'rgba(214,160,80,.28)' : 'rgba(255,255,255,.5)'; g.fillRect(X + i * 36.6, 512, 9, 512); } g.fillStyle = PK; g.fillRect(X, 512, 512, 26); g.fillStyle = GO; g.fillRect(X, 540, 512, 8); for (let i = 0; i < 12; i++) { g.fillStyle = PK; g.beginPath(); g.arc(X + 21 + i * 43, 538, 17, 0, 7); g.fill(); }
              bloom(g, X + 256, 690, 62, PK); bloom(g, X + 120, 650, 42, '#ff9a3c'); bloom(g, X + 392, 650, 42, '#ff9a3c'); sprig(g, X + 300, 720, 130, .5, GR); sprig(g, X + 212, 720, 130, Math.PI - .5, GR); bloom(g, X + 50, 740, 30, BL); bloom(g, X + 462, 740, 30, BL); bloom(g, X + 256, 850, 34, BL); sprig(g, X + 256, 800, 90, -1.57, GR); g.restore(); } }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          // sash
          t.add(t.T.band, GO, 0, .9, 0, 0, 0, 0, .195 * t.f, .04, .149 * t.f);           t.add(t.T.band, PK, 0, .955, 0, 0, 0, 0, .192 * t.f, .08, .146 * t.f); t.add(t.T.band, GO, 0, .993, 0, 0, 0, 0, .191 * t.f, .012, .145 * t.f);
        }
      },
      props: {
        thigh(t) { // pencil skirt: each half moves with its leg
          const c = t.k.bot, f = t.f, s = Math.sign(t.side); t.add(half(t.side, f, SK), c); t.add(half(t.side, f, [[HEM + .066, .1885, .1425], [HEM + .03, .1845, .14], [HEM - .002, .1805, .138], [HEM - .006, .158, .117]]), YE); t.add(half(t.side, f, [[HEM + .078, .1905, .1445], [HEM + .064, .19, .144]]), INK);
          const at = (q, y) => { let i = 0; while (i < SK.length - 2 && SK[i + 1][0] > y) i++; const e = (SK[i][0] - y) / (SK[i][0] - SK[i + 1][0]), a = (SK[i][1] + (SK[i + 1][1] - SK[i][1]) * e) * f, b = (SK[i][2] + (SK[i + 1][2] - SK[i][2]) * e) * f; return [s * Math.sin(q) * a - s * .088 * f, Math.cos(q) * b, Math.atan2(s * Math.sin(q) / a, -Math.cos(q) / b)]; }; // q from 0 = front to PI = back
          const n = t.few ? 12 : 24; for (let i = 0; i < n; i++) { const [x, z, a] = at((i + .5) / n * Math.PI, HEM + .03), L = i % 4 === 2 ? .046 : i % 2 ? .02 : .03, o = .0075; t.add(t.BOX, INK, x + Math.sin(a) * o, HEM + .063 - L / 2, z - Math.cos(a) * o, 0, a, 0, .0058, L, .004); }
          const g = new THREE.ShapeGeometry(star(.021)); [[.5, -.1], [1.2, -.2], [.35, -.27], [1.9, -.11], [2.6, -.22], [1.55, -.29], [2.85, -.06], [.95, -.05]].forEach(([q, y], i) => { const [x, z, a] = at(q, y); t.add(g, i % 2 ? YE : '#ff9cc4', x + Math.sin(a) * .005, y, z - Math.cos(a) * .005, 0, a, i * .4); });
        },
        calf(t) { // strapped heels and folded white socks
          const P = '#ff4f8b'; t.add(t.T.band, '#ffffff', 0, -.305, 0, 0, 0, 0, .058, .05, .06); t.add(t.turn([[.06, -.262], [.071, -.27], [.072, -.295], [.06, -.302]]), '#ffffff', 0, 0, 0); t.add(t.T.band, PK, 0, -.291, 0, 0, 0, 0, .0735, .008, .0735); t.add(t.SMOOTH, '#ffffff', 0, -.36, .045, 0, 0, 0, .05, .032, .1);
          t.add(surf((u, v) => { const a = (u - .5) * Math.PI * 1.05, k = Math.sqrt(1 - v * v * .95); return [-Math.sin(a) * .063 * k, v * .062, -Math.cos(a) * .12 * (k * .8 + .2)]; }, 12, 4), P, 0, -.395, .07); t.add(surf((u, v) => { const a = (u - .5) * Math.PI * 1.15, k = 1 - v * .12; return [Math.sin(a) * .062 * k, v * .075, Math.cos(a) * .07 * k]; }, 10, 2), P, 0, -.395, .0); for (const s of [-1, 1]) t.add(t.BOX, P, s * .0605, -.375, .035, 0, 0, s * .04, .006, .04, .075);
          t.add(foot(.13, .018, .272), '#8e1244', 0, -.4, .06); t.add(soft(.08, .03, .07, .01), '#8e1244', 0, -.405, -.035); t.add(belt([[-.064, -.372, .03], [-.05, -.338, .05], [0, -.318, .056], [.05, -.338, .05], [.064, -.372, .03]], .022, .01, 8), P); t.add(soft(.022, .024, .012, .004), GO, t.side < 0 ? -.05 : .05, -.342, .056, 0, t.side < 0 ? .6 : -.6, 0);
        },
        body(t) {
          t.add(surf((u, v) => { const a = u * TAU, r = .204 - v * .03, d = .15 - v * .022; return [Math.sin(a) * r * t.f, .79 + v * .15, Math.cos(a) * d * t.f]; }, 24, 2, 1), t.k.bot); // top of the skirt
          // cat-eye glasses
          for (const s of [-1, 1]) { const F = '#c2185b'; t.ring(F, .037, .0062, s * .0585, 1.626, .171, 0, -s * .12, s * -.14, 1.14, .88, 1); t.add(t.CONE, F, s * .106, 1.659, .162, 0, 0, s * -1.0, .017, .062, .009); t.add(t.LOW, YE, s * .104, 1.657, .171, 0, 0, 0, .0065); t.rod(F, s * .1, 1.642, .16, s * .158, 1.628, .01, .0045); } t.add(t.BOX, '#c2185b', 0, 1.63, .178, 0, 0, 0, .034, .009, .007);
          // gumamela over the ear, pearl earrings and beads
          const fl = [-.165, 1.715, -.02]; for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; t.add(t.BALL, i % 2 ? '#ff3b5c' : '#ff5470', fl[0] - .012, fl[1] + Math.sin(a) * .047, fl[2] + Math.cos(a) * .047, a, 0, 0, .014, .03, .042); } t.rod(YE, fl[0], fl[1], fl[2], fl[0] - .065, fl[1] + .018, fl[2], .007); for (const q of [0, 1, 2]) t.add(t.LOW, YE, fl[0] - .06 - q * .004, fl[1] + .018 + (q - 1) * .012, fl[2] + (q - 1) * .008, 0, 0, 0, .008); for (const s of [-1, 1]) t.add(t.LOW, GR, fl[0] + .004, fl[1] - .05, fl[2] + s * .045, s * .8, 0, 0, .008, .022, .04);
          for (const s of [-1, 1]) t.add(t.LOW, CR, s * .166, 1.56, .012, 0, 0, 0, .013); for (let i = 0; i < (t.few ? 9 : 15); i++) { const q = (i / (t.few ? 8 : 14) - .5) * 3.4; t.add(t.LOW, CR, Math.sin(q) * .088, 1.43 - Math.cos(q) * .035 - .0, .01 + Math.cos(q) * .105, 0, 0, 0, .0115); }
          // the tote
          const z = -.175 * Math.max(1, t.f), zt = z - .085; t.add(belt([[.14, 1.1, zt + .02], [.03, 1.28, z - .005], [-.08, 1.428, -.09], [-.1, 1.452, .01], [-.088, 1.395, .125], [-.055, 1.31, .172], [.025, 1.17, .166], [.12, 1.03, .142], [.2, .97, .0], [.17, .95, zt + .03]], .042, .014, 26), BL); [[-.04, 1.28, .164, '#ff6f4f'], [.045, 1.14, .164, YE]].forEach(([x, y, q, c]) => t.add(new THREE.ExtrudeGeometry(star(.03, .55), { depth: .008, bevelEnabled: false }), c, x, y, q, 0, Math.PI, .2));
          t.add(soft(.36, .28, .14, .045), BL, 0, 1.0, zt); t.add(soft(.368, .05, .148, .02), '#ffffff', 0, 1.128, zt); t.add(soft(.364, .05, .144, .02), '#0f78a8', 0, .885, zt); t.add(t.BOX, '#173a4a', 0, 1.15, zt, 0, 0, 0, .3, .01, .09); t.add(t.BOX, CR, -.07, 1.02, zt - .071, 0, 0, 0, .15, .13, .006); t.add(new THREE.ExtrudeGeometry(star(.06, .5), { depth: .008, bevelEnabled: false }), YE, -.07, 1.017, zt - .074); for (const s of [-1, 1]) t.add(t.LOW, GO, -.07 + s * .065, 1.075, zt - .075, 0, 0, 0, .006);
          // giant pencil
          const p = q => [-.055 - q * .225, 1.0 + q * .73, zt + .005], R = .05, seg = (c, a, b, r, r1) => { const A = p(a), D = p(b), an = Math.atan2(A[0] - D[0], D[1] - A[1]), L = Math.hypot(D[0] - A[0], D[1] - A[1]); t.add(new THREE.CylinderGeometry(r1 ?? r, r, L, 6), c, (A[0] + D[0]) / 2, (A[1] + D[1]) / 2, zt + .005, 0, 0, an); }; seg(YE, 0, .76, R); seg('#f7dcae', .76, .93, R, .016); seg(INK, .925, .995, .0165, .002); seg('#ffffff', .7, .73, R + .002); seg(BE, .25, .69, .0505); for (const q of [.2, .64]) seg(GO, q, q + .05, R + .003); seg(YE, .29, .61, R + .002); seg(BE, .74, .765, R + .002);
          // rolled visual aids, pointer, apple
          [[.06, 1.05, .1, 1.42, '#ffe2a8', PK, .03], [.115, 1.05, .2, 1.47, '#ffffff', GR, .032], [.15, 1.05, .255, 1.34, '#9ee3ff', '#ff6f4f', .027]].forEach(([x0, y0, x1, y1, c, d, r], i) => { const q = zt + (i % 2 ? .018 : -.022), a = Math.atan2(x0 - x1, y1 - y0); t.rod(c, x0, y0, q, x1, y1, q, r); t.add(t.CYL, INK, x1, y1, q, 0, 0, a, r * .66, .008, r * .66);  t.add(t.T.band, d, x0 + (x1 - x0) * .62, y0 + (y1 - y0) * .62, q, 0, 0, a, r + .004, .024, r + .004); });
          const ap = [.0, 1.205, zt - .025]; t.add(t.turn([[0, -.048], [.03, -.052], [.055, -.02], [.06, .015], [.045, .045], [.018, .05], [0, .036]]), '#e3262e', ...ap); t.rod('#6e3c1e', ap[0], ap[1] + .035, ap[2], ap[0] + .01, ap[1] + .078, ap[2], .005); t.add(t.SMOOTH, '#5cc04a', ap[0] + .035, ap[1] + .07, ap[2], 0, 0, .4, .028, .008, .014); t.add(t.LOW, '#ffb3ab', ap[0] - .025, ap[1] + .018, ap[2] - .05, 0, 0, 0, .01, .014, .006);
        },
        tail(t) { // manila paper scroll: a ba ka da
          t.paint(surf((u, v) => [(u - .5) * .15, -(1 - v) * .36, Math.sin((1 - v) * 7) * .012 + .006], 1, 8), 160, 384, (g, w, h) => { g.fillStyle = '#ffe2a8'; g.fillRect(0, 0, w, h); g.strokeStyle = PK; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.font = 'bold 70px sans-serif'; g.textAlign = 'center'; ['A', 'BA', 'KA', 'DA'].forEach((s, i) => { g.fillStyle = ['#d9342b', '#1b62b8', '#2b8a47', '#8a2ab0'][i]; g.fillText(s, w / 2, 82 + i * 86); }); }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          t.rod(BE, -.09, 0, -.002, .09, 0, -.002, .012); t.rod(BE, -.088, -.362, -.012, .088, -.362, -.012, .012); for (const s of [-1, 1]) { t.add(t.LOW, YE, s * .094, 0, -.002, 0, 0, 0, .016); t.add(t.LOW, YE, s * .094, -.362, -.012, 0, 0, 0, .016); }
        },
        hang(t) { // little chalkboard on a cord
          const x = -.105, y = -.235; for (const s of [-1, 1]) t.rope('#ffffff', [[0, .0, 0], [x + s * .11, y + .1, 0]], .006); t.paint(twin(.27, .2, .02), 320, 240, (g, w, h) => { g.fillStyle = '#1f6b4d'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(30, 120, 200, 46); g.fillStyle = '#ffffff'; g.font = 'bold 66px sans-serif'; g.textAlign = 'center'; g.fillText('VERY', w / 2, 96); g.fillStyle = '#ffe14a'; g.fillText('GOOD!', w / 2, 164); g.strokeStyle = '#ff9cc4'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, 190); g.quadraticCurveTo(160, 210, 250, 186); g.stroke(); }, x, y, 0);
          for (const s of [-1, 1]) { t.add(soft(.3, .026, .034, .008), '#c98240', x, y + s * .104, 0); t.add(soft(.026, .23, .034, .008), '#c98240', x + s * .14, y, 0); } t.add(soft(.07, .022, .05, .006), YE, x + .05, y - .104, .028); t.rod('#ffffff', x - .09, y - .088, .025, x - .04, y - .088, .025, .007);
        }
      }
    };
  })();
  // Lola Ising: hand-painted plum duster, crocheted shawl, big silver bun, glasses on a beaded chain, a warning tsinelas and a bayong full of gulay
  W.lola = (() => {
    // cloth(fn, nu, nv): a surface from fn(u, v) -> [x, y, z]; seen from outside u runs left to right and v runs up
    const cloth = (fn, nu, nv, shut) => { const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); p.push(q[0], q[1], -q[2]); uv.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); if (shut) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; };
    // at(t, place): same add and rod, but inside a turned frame
    const at = (t, x, y, z, rx = 0, ry = 0, rz = 0) => { const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, -z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)); return { M, add(geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { const g = geo.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, -z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))).applyMatrix4(M); t.add(g, col); } }; };
    const mix = (T, y) => { for (let i = 1; i < T.length; i++) if (y >= T[i][0]) { const a = T[i - 1], b = T[i], k = Math.min(1, (y - b[0]) / (a[0] - b[0])); return [b[1] + (a[1] - b[1]) * k, b[2] + (a[2] - b[2]) * k]; } return T[T.length - 1].slice(1); };
    const GOWN = [[1.43, .09, .08], [1.38, .175, .115], [1.3, .222, .15], [1.18, .204, .152], [1.05, .196, .158], [.95, .208, .176], [.85, .228, .202], [.7, .262, .236], [.55, .294, .262], [.38, .322, .284]];
    const SHAWL = [[1.45, .084, .08], [1.4, .175, .118], [1.35, .25, .15], [1.27, .283, .176], [1.1, .28, .192], [.9, .27, .215]];
    const INK = { plum: '#8a3a96', deep: '#6a2a7c', cream: '#fff3dc', mint: '#8fd6bd', rose: '#ff8fb0', buri: '#e6c583' };
    const bloom = (g, x, y, r, a, b, n = 6, turn = 0) => { for (const [k, c] of [[1, a], [.66, b]]) for (let i = 0; i < n; i++) { const q = turn + i * 6.283 / n + (k < 1 ? .5 : 0); g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(q) * r * .52 * k, y + Math.sin(q) * r * .52 * k, r * .5 * k, r * .36 * k, q, 0, 7); g.fill(); } g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill(); g.fillStyle = '#e0672f'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.26) * r * .11, y + Math.sin(i * 1.26) * r * .11, r * .035, 0, 7); g.fill(); } };
    const leaf = (g, x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#3aa564'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .5, -r * .42, r, 0); g.quadraticCurveTo(r * .5, r * .42, 0, 0); g.fill(); g.strokeStyle = '#a5e08a'; g.lineWidth = r * .06; g.beginPath(); g.moveTo(r * .1, 0); g.lineTo(r * .85, 0); g.stroke(); g.restore(); };
    return {
      look: { top: INK.plum, bot: INK.plum, trim: INK.cream, kind: 'skirt', sleeve: 1, shoes: 'own', hs: 'short', hair: '#dedbd8', face: { jaw: .97, nose: 1.15, brow: 1.1, tilt: -.1, browc: '#b9b4b0', cheek: '#f0937f', teeth: 1, smile: 1.1 } },
      hair: {
        body(t) { // soft waves swept into a big coiled bun, held by a tortoiseshell pin
          const h = '#dedbd8', h2 = '#c4c0bd'; t.add(t.SMOOTH, h, 0, 1.6, -.085, 0, 0, 0, .145, .12, .1);
          for (const s of [-1, 1]) for (let i = 0; i < 3; i++) t.add(t.BALL, i % 2 ? h2 : h, s * (.06 + i * .045), 1.775 - i * .034, .08 - i * .035, .3, 0, s * (-.7 - i * .2), .05, .026, .07);
          t.add(t.SMOOTH, h, 0, 1.73, -.235, 0, 0, 0, .092, .09, .07); for (const [r, z, c] of [[.084, -.235, h2], [.062, -.275, h], [.034, -.3, h2]]) t.ring(c, r, .021, 0, 1.73, z, 0, 0, 0, 1, 1, 1);
          t.rod('#7a3b1e', -.16, 1.655, -.262, .16, 1.805, -.262, .0095, .0075); t.add(t.BALL, '#ffc531', -.168, 1.651, -.262, 0, 0, 0, .026, .026, .026); t.add(t.BALL, '#e8503f', .158, 1.805, -.262, 0, 0, 0, .013, .013, .013);
          for (let i = 0; i < 5; i++) t.add(t.LOWM, '#ffffff', -.096 + Math.cos(i * 1.257) * .026, 1.79 + Math.sin(i * 1.257) * .026, -.232, 0, 0, 0, .019, .019, .012); t.add(t.LOW, '#ffd23f', -.096, 1.79, -.245, 0, 0, 0, .013, .013, .01);
        }
      },
      clothes: {
        body(t) {
          const f = t.f, n = t.few ? 20 : 40, m = t.few ? 9 : 15;
          const gown = cloth((u, v) => { const a = u * 6.2832, y = .4 + v * 1.03, [x, z] = mix(GOWN, y), k = f * (1 + Math.max(0, .95 - y) * .085 * Math.sin(a * 11)); return [Math.sin(a) * x * k, y, -Math.cos(a) * z * k]; }, n, m, 1);
          t.paint(gown, 512, 512, (g, w, h) => {
            const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#a84fb0'); q.addColorStop(.5, INK.plum); q.addColorStop(1, INK.deep); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,214,240,.5)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc((i * 73) % w, (i * 131) % h, 2.4, 0, 7); g.fill(); }
            const P = [['#ff6f61', '#ffb09a'], ['#ffc2d9', '#ff7fae'], ['#fff3dc', '#ffcf6b']], F = [[64, 70, 30], [190, 46, 26], [330, 84, 29], [450, 40, 27], [130, 165, 33], [392, 170, 34], [20, 210, 32], [262, 232, 30], [84, 300, 42], [200, 330, 38], [330, 300, 43], [452, 322, 42], [20, 400, 38], [140, 412, 46], [268, 420, 45], [396, 410, 46]];
            F.forEach(([x, y, r], i) => { for (const X of [x - w, x, x + w]) { leaf(g, X + r * .3, y + r * .4, r * 1.35, .5 + i); leaf(g, X - r * .3, y, r * 1.3, 2.9 + i); bloom(g, X, y, r, ...P[i % 3], 6, i); } });
            g.fillStyle = INK.cream; g.fillRect(0, h - 26, w, 26); g.fillStyle = INK.rose; for (let x = 8; x < w; x += 16) { g.beginPath(); g.arc(x, h - 13, 4.4, 0, 7); g.fill(); }
            g.fillStyle = INK.cream; g.fillRect(w / 2 - 9, 0, 18, h * .55); g.fillStyle = '#ffc531'; for (let y = 40; y < h * .55; y += 46) { g.beginPath(); g.arc(w / 2, y, 6, 0, 7); g.fill(); }
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          for (const s of [-1, 1]) { const o = at(t, s * .115 * f, .8, .2 * f, -.24, -s * .42, 0); o.add(t.BOX, INK.cream, 0, 0, 0, 0, 0, 0, .125, .13, .012); o.add(t.BOX, INK.mint, 0, .058, .004, 0, 0, 0, .133, .022, .014); if (!t.few) o.add(t.LOWM, INK.rose, 0, -.01, .009, 0, 0, 0, .026, .026, .006); if (s > 0) { o.add(t.CONE, '#8fd6bd', -.02, .09, -.002, 0, 0, .25, .03, .06, .008); o.add(t.CONE, '#ffffff', .022, .088, -.002, 0, 0, -.2, .03, .06, .008); } }
          // crocheted shawl: rows of little holes, scalloped edge, tied in front
          const shawl = cloth((u, v) => { const a = (u - .5) * 2, p = a * 2.86, b = Math.abs(a), edge = b < .5 ? 1.2 - .2 * Math.cos(b * Math.PI) ** 1 : 1.2 + .03 - .17 * Math.max(0, (b - .62) / .38), y = edge + (1.452 - edge) * v, [x, z] = mix(SHAWL, y); return [Math.sin(p) * x * f, y, -Math.cos(p) * z * f]; }, t.few ? 22 : 40, t.few ? 5 : 9);
          t.paint(shawl, 512, 256, (g, w, h) => {
            const R = [INK.cream, INK.cream, INK.mint, INK.cream, INK.rose, INK.cream, INK.mint, INK.mint]; g.clearRect(0, 0, w, h); R.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 29, w, 30); g.fillStyle = 'rgba(120,70,60,.16)'; g.fillRect(0, i * 29 + 27, w, 3); }); for (let x = 16; x < w + 16; x += 32) { g.fillStyle = INK.mint; g.beginPath(); g.arc(x, 231, 15.5, 0, 7); g.fill(); g.fillStyle = INK.cream; g.beginPath(); g.arc(x, 241, 7, 0, 7); g.fill(); }
            g.globalCompositeOperation = 'destination-out'; for (let i = 2; i < 8; i++) for (let x = i % 2 ? 8 : 16; x < w; x += 16) { g.beginPath(); g.ellipse(x, i * 29 + 13, 4.2, 7, 0, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over';
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1, cut: 1 });
          t.add(t.BALL, INK.mint, 0, 1.13, .205 * f, 0, 0, 0, .032, .028, .022); for (const s of [-1, 1]) { t.rod(INK.cream, s * .008, 1.12, .212 * f, s * .035, 1.0, .208 * f, .01, .008); t.add(t.LOWM, INK.rose, s * .037, .985, .208 * f, 0, 0, 0, .021, .026, .021); }
        },
        thigh(t) { t.add(t.T.short, INK.plum, 0, .01, 0, 0, 0, 0, t.f * .96, 1.12, t.f * .96); },
        arm(t) { // puffed sleeve with a lace cuff
          t.add(t.turn([[0, .085], [.07, .06], [.098, 0], [.109, -.06], [.107, -.135], [.09, -.158]]), INK.plum); t.ring(INK.cream, .09, .013, 0, -.152, 0, Math.PI / 2); if (t.few) return;
          for (let i = 0; i < 12; i++) t.add(t.LOWM, INK.cream, Math.cos(i * .5236) * .097, -.163, Math.sin(i * .5236) * .097, 0, 0, 0, .019, .013, .019);
          for (const [a, y, c] of [[-.5, -.05, '#ffc2d9'], [1.5, -.07, '#ff6f61'], [3.4, -.05, '#fff3dc'], [4.9, -.075, '#ffc2d9']]) { const o = at(t, Math.cos(a) * .108, y, Math.sin(a) * .108, 0, a - Math.PI / 2, 0); for (let i = 0; i < 5; i++) o.add(t.LOW, c, Math.cos(i * 1.257) * .019, Math.sin(i * 1.257) * .021, .004, 0, 0, 0, .016, .016, .006); o.add(t.LOW, '#ffd23f', 0, 0, .007, 0, 0, 0, .01, .01, .006); }
        }
      },
      props: {
        body(t) {
          // reading glasses, low on the nose, on a beaded chain
          for (const s of [-1, 1]) { t.ring('#c03a4b', .037, .0062, s * .055, 1.617, .176, 0, -s * .12, 0, 1.06, .92, 1); t.rod('#c03a4b', s * .094, 1.622, .168, s * .156, 1.63, .0, .0045); } t.rod('#c03a4b', -.018, 1.62, .183, .018, 1.62, .183, .0045);
          const C = ['#ffc531', '#2fb7b0', '#ff6f61', '#fff3dc']; for (const s of [-1, 1]) { const L = [[.158, 1.625, .02], [.174, 1.55, .035], [.17, 1.48, .06], [.135, 1.445, .075], [.1, 1.455, .0], [.06, 1.47, -.07]]; t.rope('#ffc531', L.map(([x, y, z]) => [s * x, y, z]), .004); const N = t.few ? 5 : 11; for (let i = 0; i < N; i++) { const q = i / N * 3.4, k = Math.floor(q), e = q - k, a = L[k], b = L[k + 1]; t.add(t.LOW, C[i % 4], s * (a[0] + (b[0] - a[0]) * e), a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, 0, 0, 0, .0125, .0125, .0125); } }
          // the bayong: woven buri, strap across the chest
          const o = at(t, -.05, .955, -.3 * t.f, 0, 0, -.1), W2 = (y) => .165 + y * .1, D2 = y => .062 + y * .05;
          const bag = cloth((u, v) => { const a = u * 6.2832, c = Math.cos(a), s = Math.sin(a), e = .45, y = -.15 + v * .3; return [Math.sign(s) * Math.abs(s) ** e * W2(y), y, -Math.sign(c) * Math.abs(c) ** e * D2(y)]; }, t.few ? 16 : 28, 2, 1).applyMatrix4(o.M);
          t.paint(bag, 512, 128, (g, w, h) => { g.fillStyle = INK.buri; g.fillRect(0, 0, w, h); const n = 32, a = w / n; for (let j = 0; j * a < h; j++) for (let i = 0; i < n; i++) { const d = (i + j) % 8, e = (i - j + 64) % 8, c = d === 0 || e === 0 ? '#d6336c' : d === 4 || e === 4 ? '#1f9e6b' : (i + j) % 2 ? '#f1d79b' : '#dab56c'; g.fillStyle = c; g.fillRect(i * a + .6, j * a + .6, a - 1.2, a - 1.2); g.fillStyle = 'rgba(90,50,20,.22)'; if ((i + j) % 2) g.fillRect(i * a, j * a, 2, a); else g.fillRect(i * a, j * a, a, 2); } g.fillStyle = '#8f2450'; g.fillRect(0, 0, w, 12); }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          o.add(t.BOX, '#c69a52', 0, -.148, 0, 0, 0, 0, .29, .012, .1); o.add(t.BOX, '#5a3a22', 0, .1, 0, 0, 0, 0, .31, .01, .11);
          for (const s of [-1, 1]) o.add(new THREE.TorusGeometry(.085, .0095, 5, t.few ? 8 : 14, Math.PI), '#8f2450', .0, .14, s * .066, s * .25, 0, 0, 1, .95, 1);
          for (const [x, z, a, l] of [[-.13, 0, .3, .3], [-.085, .02, .16, .34], [-.1, -.03, .44, .3]]) { const q = at(t, -.05 + x, 1.05, -.3 * t.f + z, .06, 0, a); q.add(t.CYL, '#f4f8e2', 0, .07, 0, 0, 0, 0, .02, .2, .02); q.add(t.CYL, '#b5dd7c', 0, .2, 0, 0, 0, 0, .0205, .09, .0205); for (let i = -1; i < 2; i++) { q.add(t.LOWM, i ? '#3f9d4c' : '#5fbf56', i * .03, .22 + l * .42, i * .004, 0, 0, -i * .24, .021, l * .5, .007); } }
          for (const [x, z, a] of [[.07, .0, -.14], [.135, -.01, -.42]]) { const q = at(t, -.05 + x, 1.08, -.3 * t.f + z, .05, 0, a); q.add(t.BALL, '#6b2c91', 0, .07, 0, 0, 0, 0, .034, .13, .034); q.add(t.BALL, '#7d3aa6', .008, .15, 0, 0, 0, -.1, .03, .075, .03); q.add(t.CONE, '#5fa83f', .016, .225, 0, 0, 0, -.1, .032, .04, .032); q.add(t.CYL, '#4a8a33', .02, .252, 0, 0, 0, -.3, .007, .05, .007); }
          t.add(t.BALL, '#e8452f', -.03, 1.1, -.31 * t.f, 0, 0, 0, .046, .042, .046); t.add(t.CONE, '#3f9d4c', -.03, 1.143, -.31 * t.f, 0, .4, 0, .022, .012, .022);
          const shop = t.k.off && t.k.off.clothes, strap = [[.1, 1.05, -.27], [.16, 1.25, -.215], [.15, 1.4, -.125], [.13, 1.452, .0], [.115, 1.4, .108], [.07, 1.325, .16], [.0, 1.25, .182], [-.07, 1.17, .182], [-.14, 1.09, .15], [-.198, 1.03, .06], [-.205, 1.02, -.06], [-.2, 1.03, -.2], [-.2, 1.06, -.27]].map(([x, y, z]) => [x * t.f, y, z * t.f * (shop && Math.abs(z) < .19 ? .8 : 1)]); t.rope('#8f2450', strap, .0125); if (!t.few) for (const q of strap.slice(1, -1)) t.add(t.LOWM, '#8f2450', ...q, 0, 0, 0, .0128, .0128, .0128);
        },
        calf(t) { // plush house slippers
          const s = t.BALL; t.add(s, t.k.skin, 0, -.372, .03, 0, 0, 0, .047, .04, .11); t.add(s, '#c9487b', 0, -.405, .05, 0, 0, 0, .066, .017, .152); t.add(t.SMOOTH, '#ff8fb0', 0, -.368, .11, .12, 0, 0, .064, .05, .09); t.ring('#fff3dc', .05, .016, 0, -.352, .05, 1.1, 0, 0, 1, .8, 1); t.add(s, '#fff3dc', 0, -.322, .125, 0, 0, 0, .024, .022, .024);
        },
        fore(t) { // one rubber tsinelas, raised as a warning
          if (t.side > 0) return; const o = at(t, 0, -.285, .03, -2.65, .15, .42); o.M.scale(new THREE.Vector3(1.18, 1.18, 1.18)); // y runs along the slipper, sole to the front
          const sole = () => new THREE.CylinderGeometry(1, 1, 1, t.few ? 10 : 18); for (const [c, z, k] of [['#1e7fd0', -.011, 1], ['#ffffff', .0, .985], ['#1e7fd0', .009, 1]]) { o.add(sole(), c, 0, .2, z, Math.PI / 2, 0, 0, .058 * k, .0105, .078 * k); o.add(sole(), c, 0, .045, z, Math.PI / 2, 0, 0, .046 * k, .0105, .085 * k); o.add(t.BOX, c, 0, .12, z, 0, 0, 0, .096 * k, .12, .0104); }
          for (const s of [-1, 1]) { const P = [[0, .238, -.01], [s * .012, .212, -.036], [s * .032, .17, -.045], [s * .048, .125, -.038], [s * .05, .088, -.008]], g = cloth((u, v) => { const p = P[Math.round(v * 4)], a = u * 6.2832; return [p[0] + Math.sin(a) * .0095, p[1], p[2] - Math.cos(a) * .0085]; }, 6, 4, 1); t.add(g.applyMatrix4(o.M), '#ffd23f'); }
          for (let i = 0; i < 4; i++) o.add(t.LOWM, t.k.skin, -.05 + .0, -.01 + i * .013, -.008 + 0, 0, 0, 0, .012, .009, .022);
        }
      }
    };
  })();
  // Lolo, who waves at the finish when Lola runs: sando and red suspenders, plaid boxers, tweed newsboy cap, the day's paper in his back pocket, his cane hooked on his waist
  W.lolo = (() => {
    // cloth(fn, nu, nv): a surface from fn(u, v) -> [x, y, z]; seen from outside u runs left to right and v runs up
    const cloth = (fn, nu, nv, shut) => { const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); p.push(q[0], q[1], -q[2]); uv.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); if (shut) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; };
    // at(t, place): same add and rod, but inside a turned frame
    const at = (t, x, y, z, rx = 0, ry = 0, rz = 0) => { const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, -z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)); return { M, add(geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { const g = geo.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, -z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))).applyMatrix4(M); t.add(g, col); } }; };
    // quilt: the same surface in coloured squares (plaid, stripes) without a texture. us and vs are the lines, ink(i, j) the colour of a square
    const quilt = (t, fn, us, vs, ink, shut, M) => { const nu = us.length - 1, nv = vs.length - 1, g = cloth((u, v) => fn(us[Math.round(u * nu)], vs[Math.round(v * nv)]), nu, nv, shut), by = {}; if (M) g.applyMatrix4(M); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; (by[ink(i, j)] = by[ink(i, j)] || []).push(a, a + 1, b, a + 1, b + 1, b); } for (const c in by) { const q = g.clone(); q.setIndex(by[c]); t.add(q, c); } };
    const lines = (n, ...w) => { const L = [0], s = w.reduce((a, b) => a + b) * n; for (let i = 0; i < n * w.length; i++) L.push(L[i] + w[i % w.length] / s); return L; };
    // tape: a flat strap w wide and h thick along points
    const tape = (pts, w, h, n = 6) => cloth((u, v) => { const m = pts.length - 1, i = Math.round(v * m), a = new THREE.Vector3(...pts[Math.max(0, i - 1)]), c = new THREE.Vector3(...pts[Math.min(m, i + 1)]), T = c.sub(a).normalize(), X = new THREE.Vector3(1, 0, 0), W = X.sub(T.clone().multiplyScalar(X.dot(T))).normalize(), N = T.clone().cross(W), q = u * 6.2832, p = pts[i]; return [0, 1, 2].map(k => p[k] + W.getComponent(k) * Math.sin(q) * w / 2 + N.getComponent(k) * Math.cos(q) * h / 2); }, n, pts.length - 1, 1);
    const mix = (T, y) => { for (let i = 1; i < T.length; i++) if (y >= T[i][0]) { const a = T[i - 1], b = T[i], k = Math.min(1, (y - b[0]) / (a[0] - b[0])); return [b[1] + (a[1] - b[1]) * k, b[2] + (a[2] - b[2]) * k]; } return T[T.length - 1].slice(1); };

    const plaid = (i, j) => { const a = [0, 1, 2, 1][i % 4], b = j % 2; return b ? (a === 2 ? '#fff3dc' : a ? '#d93a2f' : '#7fb0e6') : a === 2 ? '#7fb0e6' : a ? '#b92f3c' : '#274b8f'; };
    const INK = { navy: '#274b8f', sky: '#5f94d6', cream: '#fff3dc', red: '#d93a2f', wood: '#8a4f2a', gold: '#ffc531' };
    return {
      look: { top: '#fffdf4', bot: INK.navy, trim: INK.cream, kind: 'shorts', sleeve: 0, shoes: 'own', hs: 'short', hair: '#dcdad6', ex: null, hat: null, mus: '#f4f1ec', s: .98, fat: 1.06, old: 1, face: { jaw: 1.08, nose: 1.4, brow: 2, tilt: -.16, browy: .008, browc: '#f4f1ec', cheek: '#d9775a', teeth: 1, smile: 1.25 } },
      clothes: {
        body(t) {
          const f = t.f, S = t.SMOOTH; t.add(S, '#fffdf4', 0, 1.06, .045, 0, 0, 0, .168 * f, .15, .112 * f); // the merienda belly
          
          const us = lines(t.few ? 6 : 9, 3, 1, 1.4, 1), vs = [0, .3, .62, 1], rt = [.196, .196, .192, .186];
          quilt(t, (u, v) => { const a = u * 6.2832, r = rt[vs.indexOf(v)] * f; return [Math.sin(a) * r, .825 + v * .12, -Math.cos(a) * r * .8]; }, us, vs, (i, j) => plaid(i, j + 1), 1);
          const TR = [[1.43, .09, .066], [1.39, .165, .104], [1.36, .187, .126], [1.29, .2, .138], [1.2, .18, .13]]; for (const q of [-1, 1]) t.add(cloth((u, v) => { const x = (u - .5) * 2, y = 1.24 + v * (.075 + .085 * Math.abs(x) ** 2.4), [rx, rz] = mix(TR, y), X = x * .1 * f; return [-q * X, y, q * (rz * Math.sqrt(1 - (X / rx / f) ** 2) * f + .008)]; }, 12, 4), '#fffdf4'); // scooped neck
          t.add(t.T.band, INK.cream, 0, .95, 0, 0, 0, 0, .2 * f, .036, .156 * f); for (let i = 0; i < 3; i++) t.add(t.T.band, '#e0cfae', 0, .941 + i * .009, 0, 0, 0, 0, .2015 * f, .0035, .1575 * f);
          for (const s of [-1, 1]) { t.rod(INK.cream, s * .008, .95, .162 * f, s * .035, .87, .168 * f, .006); t.add(t.LOW, INK.red, s * .036, .865, .168 * f, 0, 0, 0, .011, .014, .011); }
          // suspenders, crossed at the back
          for (const s of [-1, 1]) {
            const L = [[s * .1, .955, .158], [s * .105, 1.05, .168], [s * .112, 1.15, .156], [s * .115, 1.27, .138], [s * .115, 1.36, .088], [s * .115, 1.397, .02], [s * .108, 1.375, -.06], [s * .085, 1.29, -.13], [s * .04, 1.18, -.137], [-s * .01, 1.1, -.128], [-s * .06, 1.02, -.124], [-s * .1, .955, -.142]].map(([x, y, z]) => [x * f, y, z * f * (y > 1.0 && z < 0 ? 1.0 : 1)]); t.add(tape(L, .036, .01), INK.red);
            for (const [x, z] of [[s * .1, .164], [-s * .1, -.15]]) { t.add(t.BOX, INK.gold, x * f, .985, z * f, 0, 0, 0, .042, .026, .016); t.add(t.BOX, '#2a2428', x * f, .955, z * f, 0, 0, 0, .026, .04, .014); }
          }
          t.add(t.CYL, '#8a4f2a', 0, 1.112, -.14 * f, Math.PI / 2, 0, 0, .03, .01, .03);
        },
        thigh(t) { // roomy plaid boxers down to the knee
          const f = t.f, R = [[-.37, .151], [-.31, .149], [-.2, .142], [-.1, .136], [0, .127], [.04, .11]], us = lines(t.few ? 3 : 5, 3, 1, 1.4, 1), vs = [0, .06, .22, .3, .42, .5, .68, .76, .88, 1];
          const fn = k => (u, v) => { const a = u * 6.2832, y = -.37 + v * .41; let i = 1; while (i < R.length - 1 && R[i][0] < y) i++; const q = (y - R[i - 1][0]) / (R[i][0] - R[i - 1][0]), r = (R[i - 1][1] + (R[i][1] - R[i - 1][1]) * q) * f * k; return [Math.sin(a) * r, y, -Math.cos(a) * r * (1 + .12 * v)]; };
          quilt(t, fn(1), us, vs, (i, j) => j ? plaid(i, j) : INK.cream, 1); t.add(t.T.cuff, '#16305f', 0, -.14, 0, 0, 0, 0, .9, .6, .9);
        }
      },
      hat: {
        body(t) { // tweed newsboy cap, puffed out over a short peak
          const P = [[.158, 1.725], [.2, 1.745], [.222, 1.778], [.205, 1.818], [.15, 1.846], [.07, 1.859], [.005, 1.862]];
          const cap = cloth((u, v) => { const a = u * 6.2832, p = P[Math.round(v * 6)], k = 1 + .03 * Math.cos(a * 8), c = -Math.cos(a), d = v > .05 && v < .9 ? 1 : 0; return [Math.sin(a) * p[0] * k, p[1] - c * .012 * d, -.014 + c * p[0] * k * 1.06 + .012 * d]; }, t.few ? 16 : 32, 6, 1);
          t.paint(cap, 256, 128, (g, w, h) => { g.fillStyle = '#9a6b42'; g.fillRect(0, 0, w, h); g.lineWidth = 2; for (let x = 0; x < w; x += 8) for (let y = -8; y < h; y += 5) { g.strokeStyle = (y / 5 | 0) % 2 ? '#c79a66' : '#7a4f2e'; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + 4, y); g.lineTo(x + 8, y + 4); g.stroke(); } g.fillStyle = 'rgba(40,110,90,.6)'; for (let x = 12; x < w; x += 32) g.fillRect(x, 0, 4, h); for (let y = 20; y < h; y += 34) g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,225,150,.55)'; for (let x = 24; x < w; x += 32) g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(60,32,16,.7)'; for (let i = 0; i < 8; i++) g.fillRect(i * w / 8 - 1, 0, 2.5, h); }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          t.add(t.T.band, '#6b4226', 0, 1.722, -.008, 0, 0, 0, .171, .032, .187); t.add(t.SMOOTH, '#6b4226', 0, 1.865, -.002, 0, 0, 0, .022, .012, .022);
          t.add(t.SMOOTH, '#7d5231', 0, 1.732, .178, .2, 0, 0, .128, .014, .088);
        }
      },
      props: {
        body(t) {
          const f = t.f; // thick reading glasses
          for (const s of [-1, 1]) { t.ring('#2e2226', .037, .0078, s * .056, 1.624, .174, 0, -s * .14, 0, 1.08, .9, 1); t.rod('#2e2226', s * .096, 1.63, .166, s * .156, 1.636, .0, .0055); } t.rod('#2e2226', -.018, 1.63, .182, .018, 1.63, .182, .0055);
          // the paper, folded into the back pocket
          const o = at(t, .098 * f, .895, -.158 * f, -.1, 0, -.16); t.add(t.BOX, '#1d3a73', .096 * f, .835, -.166 * f, -.02, 0, 0, .15, .13, .034); t.add(t.BOX, INK.cream, .096 * f, .895, -.166 * f, -.02, 0, 0, .154, .014, .038); t.add(t.LOWM, INK.gold, .096 * f, .862, -.184 * f, 0, 0, 0, .012, .012, .008);
          for (let i = 0; i < 3; i++) o.add(t.BOX, i % 2 ? '#d8cfba' : '#f4ecd9', 0, .07, -.012 + i * .011, 0, 0, 0, .128 - i * .003, .22, .0095); const pg = new THREE.PlaneGeometry(.124, .216); pg.applyMatrix4(new THREE.Matrix4().makeTranslation(0, .07, .0175)).applyMatrix4(o.M);
          t.paint(pg, 128, 224, (g, w, h) => { g.fillStyle = '#fbf4e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8342b'; g.fillRect(0, 6, w, 40); g.fillStyle = '#fff'; g.font = 'bold 29px sans-serif'; g.textAlign = 'center'; g.fillText('BALITA', w / 2, 37); g.fillStyle = '#2a2428'; g.font = 'bold 17px serif'; g.fillText('MAINIT PA!', w / 2, 64); g.fillStyle = '#e9a050'; g.fillRect(8, 72, 64, 46); g.fillStyle = '#b5652b'; g.beginPath(); g.ellipse(40, 98, 22, 13, 0, 0, 7); g.fill(); g.fillStyle = '#6a625c'; for (let y = 76; y < 118; y += 8) g.fillRect(78, y, 42, 3); for (let y = 126; y < 220; y += 8) { g.fillRect(8, y, 50, 3); g.fillRect(68, y, 52, 3); } });
          // cane hooked over the waistband
          const c = at(t, -.268 * f, .96, .0, 0, 0, 0); c.add(new THREE.TorusGeometry(.05, .0135, 7, t.few ? 9 : 16, Math.PI * 1.12), INK.wood, .05, .0, 0, 0, 0, -.38); t.rod(INK.wood, -.268 * f, .965, 0, -.315 * f, .07, .03, .0135, .012); t.rod('#2a2428', -.313 * f, .1, .029, -.317 * f, .03, .031, .0165, .019); t.rod(INK.gold, -.27 * f, .93, .001, -.271 * f, .9, .002, .0165);
          for (const y of [.72, .5, .3]) t.add(t.LOWM, '#6b3a1c', (-.268 - (.965 - y) * .0525) * f, y, .01, 0, 0, 0, .016, .01, .016);
          // pocket radio on the other hip
          t.add(t.BOX, '#1f9e8c', .222 * f, .9, .03, 0, 0, 0, .05, .12, .085); t.add(t.BOX, INK.cream, .25 * f, .915, .03, 0, 0, 0, .008, .06, .066); t.add(t.CYL, '#2a2428', .254 * f, .915, .03, 0, 0, Math.PI / 2, .022, .008, .022); t.add(t.CYL, INK.red, .25 * f, .86, .045, 0, 0, Math.PI / 2, .011, .014, .011); t.rod('#cfd6da', .225 * f, .955, -.0, .27 * f, 1.17, -.05, .004); t.add(t.LOW, '#cfd6da', .27 * f, 1.172, -.05, 0, 0, 0, .008, .008, .008);
          // face towel tucked in at the nape
          const B = [[1.43, -.075], [1.395, -.118], [1.34, -.15], [1.26, -.168], [1.18, -.166], [1.13, -.168]]; quilt(t, (u, v) => { const k = (1 - v) * 5, i = Math.min(4, Math.floor(k)), e = k - i, a = B[i], b = B[i + 1], x = (u - .5) * (.13 + .035 * (1 - v)); return [x, a[0] + (b[0] - a[0]) * e, (a[1] + (b[1] - a[1]) * e) * f - .004 * Math.cos(u * 12.6)]; }, lines(8, 1), [0, .05, .1, .15, .22, .28, .4, .6, .8, 1], (i, j) => j === 1 || j === 3 || j === 5 ? '#3a8fd0' : '#ffffff');
        },
        calf(t) { // socks pulled up, leather sandals
          const s = t.BALL; t.add(t.T.calf, '#f4efe2', 0, -.015, 0, 0, 0, 0, 1.13, .95, 1.13); t.ring('#f4efe2', .068, .012, 0, -.07, 0, Math.PI / 2); for (const [y, c] of [[-.1, INK.red], [-.13, INK.navy]]) t.add(t.T.band, c, 0, y, 0, 0, 0, 0, .0855, .014, .0855);
          t.add(t.SMOOTH, '#f4efe2', 0, -.368, .05, 0, 0, 0, .055, .044, .13); t.add(s, '#5a3320', 0, -.408, .052, 0, 0, 0, .07, .018, .155); t.add(t.BOX, '#5a3320', 0, -.405, -.04, 0, 0, 0, .075, .025, .05);
          for (const [z, r, a] of [[.12, .058, .25], [.05, .061, .1]]) { t.ring('#8a4f2a', r, .011, 0, -.378, z, a, 0, 0, 1, .86, 1.9); } t.ring('#8a4f2a', .056, .009, 0, -.335, -.005, 1.3, 0, 0, 1, 1.15, 1); t.add(t.BOX, INK.gold, t.side < 0 ? -.056 : .056, -.345, .05, 0, 0, 0, .012, .02, .022);
        },
        fore(t) { if (t.side > 0) return; t.ring('#2a2428', .0365, .008, 0, -.2, 0, Math.PI / 2, 0, 0, 1, 1, 1); t.add(t.CYL, INK.gold, -.038, -.2, 0, 0, 0, Math.PI / 2, .02, .012, .02); t.add(t.CYL, '#ffffff', -.043, -.2, 0, 0, 0, Math.PI / 2, .015, .008, .015); }
      }
    };
  })();
  // Kuya Mac, delivery rider: armoured teal jacket, flip-up helmet, knee pads, tall boots, arm phone, a big MAINIT PA thermal box and a striped food parcel
  W.mac = (() => {
    const TE = '#0fa3a8', DT = '#0a6c78', DK = '#22252e', RE = '#e5301f', YE = '#ffd23f', RF = '#f3f7ee', GR = '#59606e';
    const PR = [[.8, .206], [.86, .2], [.94, .191], [1.05, .174], [1.18, .191], [1.29, .214], [1.36, .2], [1.412, .124], [1.44, .08]];
    const R = y => { let i = 1; while (i < PR.length - 1 && PR[i][0] < y) i++; const [a, p] = PR[i - 1], [b, q] = PR[i]; return p + (q - p) * (y - a) / (b - a); };
    const wrap = (f, d, y0, y1, seg, rows) => { // left half of the picture = back, right half = front
      const P = [], N = [], U = [], I = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
        const h = i < seg / 2 ? 0 : 1, v = i === seg ? 1 : (i / seg * 2) % 1, a = -Math.PI / 2 + i / seg * Math.PI * 2, y = y0 + (y1 - y0) * j / rows, r = R(y), e = (R(y + .01) - R(y - .01)) / .02, l = v * 2 - 1, s = .8 * Math.sin(l * Math.PI / 2) + .2 * l;
        const n = new THREE.Vector3(Math.sin(a) / f, -e, Math.cos(a) / d).normalize(); P.push(Math.sin(a) * r * f, y, Math.cos(a) * r * d); N.push(n.x, n.y, n.z); U.push(i === seg ? 1 : (h + (s + 1) / 2) / 2, j / rows);
        if (i < seg && j < rows) { const q = j * (seg + 1) + i, w = q + seg + 1; I.push(q, q + 1, w + 1, q, w + 1, w); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
    };
    // part of a ball: a0..a1 sideways (0 = back, PI = face), h0..h1 up from the middle
    const bowl = (a0, a1, h0, h1, n, m) => new THREE.SphereGeometry(1, n, m, a0 + Math.PI / 2, a1 - a0, Math.PI / 2 - h1, h1 - h0);
    const tube = (t, col, pts, r, n = 18, m = 7) => t.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, -z))), t.few ? 8 : n, r, t.few ? 5 : m), col);
    return {
      look: { top: TE, bot: '#4b5675', trim: YE, kind: 'pants', sleeve: 2, shoes: 'own', face: { jaw: .96, nose: .95, brow: 1.2, tilt: -.04, browy: .008, smile: 1.2, teeth: 1, lid: '#a9683f' } },
      clothes: {
        body(t) {
          const few = t.few, f = t.f;
          t.paint(wrap(f, t.d * 1.14, .8, 1.43, few ? 20 : 30, few ? 6 : 11), 512, 512, (g, w, h) => {
            const S = h / .63, Y = y => (1.43 - y) * S; g.fillStyle = TE; g.fillRect(0, 0, w, h);
            g.fillStyle = DK; for (const x of [0, 256, 512]) { g.beginPath(); g.moveTo(x - 46, h); g.lineTo(x - 30, Y(1.1)); g.lineTo(x - 52, Y(1.3)); g.lineTo(x, 0); g.lineTo(x + 52, Y(1.3)); g.lineTo(x + 30, Y(1.1)); g.lineTo(x + 46, h); g.fill(); }
            g.fillRect(0, h - 44, w, 44); g.fillRect(0, 0, w, 34);
            for (const c of [128, 384]) for (let i = 0; i < 3; i++) { const y = Y(1.16) + i * 52; g.lineJoin = 'miter'; for (const [lw, col] of [[34, DT], [24, i === 1 ? YE : RF]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(c - 92, y - 40); g.lineTo(c, y + 24); g.lineTo(c + 92, y - 40); g.stroke(); } }
            g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3; g.setLineDash([7, 5]); for (const x of [70, 186, 326, 442]) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, h - 46); g.stroke(); } g.setLineDash([]);
            g.fillStyle = DK; g.fillRect(376, 0, 16, h); g.fillStyle = '#cfd6da'; for (let y = 0; y < h; y += 9) g.fillRect(380, y, 8, 5);
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1);
          t.add(t.turn([[.1, 0], [.108, .03], [.1, .066], [.088, .068]]), DK, 0, 1.4, .004, -.12, 0, 0, 1.02, 1, .95); t.ring(YE, .1, .005, 0, 1.455, .013, Math.PI / 2 - .12, 0, 0, 1, .93, 1); // stand collar
          for (const s of [-1, 1]) { // chest armour and pockets
            t.add(t.BOX, DK, s * .098 * f, 1.295, .142 * f, -.14, -s * .3, s * .08, .125, .075, .02); t.add(t.BOX, GR, s * .098 * f, 1.297, .153 * f, -.14, -s * .3, s * .08, .095, .045, .012);
            t.add(t.BOX, DT, s * .105 * f, .93, .143 * f, .06, -s * .35, s * .12, .085, .012, .016); }
          t.add(t.BOX, RF, 0, 1.375, .125, -.7, 0, 0, .02, .04, .012);
        },
        arm(t) { const s = t.side < 0 ? -1 : 1;
          t.add(t.few ? t.BALL : t.SMOOTH, DT, s * .014, .01, 0, 0, 0, s * .15, .094, .074, .1); t.add(t.BOX, DK, s * .072, .045, 0, 0, 0, s * -.75, .07, .02, .07); t.add(t.BOX, RF, s * .079, .053, 0, 0, 0, s * -.75, .04, .012, .04); t.add(t.T.band, YE, 0, -.055, 0, 0, 0, 0, .088, .02, .088);
          for (const y of [-.115, -.15]) t.add(t.T.band, y < -.12 ? DT : RF, 0, y, 0, 0, 0, 0, .085, .024, .085);
          for (let i = 0; i < 2; i++) for (const q of [-1, 1]) t.add(t.BOX, RF, s * .062, -.2 - i * .028, q * .014, q * .7, 0, 0, .012, .012, .044);
        },
        fore(t) { const few = t.few;
          t.add(t.BALL, DK, 0, -.005, -.026, 0, 0, 0, .056, .072, .05); t.add(t.BOX, GR, 0, -.005, -.07, 0, 0, 0, .05, .07, .016);
          t.add(t.turn([[.044, -.25], [.056, -.22], [.06, -.17], [.052, -.165]]), DK, 0, 0, 0); t.add(t.T.band, YE, 0, -.178, 0, 0, 0, 0, .0625, .014, .0625); // gauntlet gloves
          t.add(t.SMOOTH, DK, 0, -.264, 0, 0, 0, 0, .041, .052, .031); for (let i = 0; i < 4; i++) { t.add(t.CYL, DK, -.022 + i * .0147, -.305, 0, 0, 0, 0, .0095, .05, .012); t.add(t.LOW, GR, -.022 + i * .0147, -.287, -.022, 0, 0, 0, .009, .01, .01); } t.add(t.BALL, DK, t.side > 0 ? -.033 : .033, -.25, .018, .4, 0, 0, .017, .036, .017);
        },
        thigh(t) { const s = t.side < 0 ? -1 : 1, f = t.f; t.add(t.BOX, TE, s * .112 * f, -.2, 0, 0, 0, s * .04, .012, .3, .06); t.add(t.BOX, YE, s * .118 * f, -.2, 0, 0, 0, s * .04, .01, .3, .012); t.add(t.BOX, '#38415a', s * .1 * f, -.2, -.055, 0, s * .5, 0, .03, .12, .07); }
      },
      hat: {
        body(t) {
          const few = t.few, n = few ? 14 : 26, O = [0, 1.672, -.022], S = [.186, .194, .2], P = Math.PI, A = .98;
          const at = (a, h, k = 1) => [Math.sin(a) * Math.cos(h) * S[0] * k, O[1] + Math.sin(h) * S[1] * k, O[2] - Math.cos(a) * Math.cos(h) * S[2] * k];
          t.add(bowl(-P + A, P - A, -.95, .3, n, few ? 6 : 10), TE, ...O, 0, 0, 0, ...S); t.add(bowl(0, P * 2, .298, P / 2, n, few ? 5 : 8), TE, ...O, 0, 0, 0, ...S); // shell, open at the face
          const hi = .3, lo = -.9, edge = []; for (let i = 0; i <= 8; i++) edge.push(at(P - A, lo + (hi - lo) * i / 8, 1.005)); for (let i = 1; i <= 10; i++) edge.push(at(P - A + 2 * A * i / 10, hi, 1.005)); for (let i = 1; i <= 8; i++) edge.push(at(P + A, hi - (hi - lo) * i / 8, 1.005)); tube(t, DK, edge, .0095, 34, 5);
          const chin = []; for (let i = 0; i <= 12; i++) { const a = P - A - .15 + (2 * A + .3) * i / 12; chin.push([Math.sin(a) * .158, 1.487, -Math.cos(a) * .192 - .01]); } tube(t, DT, chin, .03, 18, 8); tube(t, YE, chin.map(([x, y, z]) => [x * 1.01, y + .026, z * 1.01]), .008, 16, 5); for (let i = -1; i < 2; i++) t.add(t.BOX, DK, i * .034, 1.48, .207 - Math.abs(i) * .005, 0, -i * .2, 0, .022, .018, .012);
          for (const s of [-1, 1]) { t.add(t.BALL, TE, s * .164, 1.608, -.008, 0, 0, 0, .032, .066, .056); t.add(t.CYL, DK, s * .182, 1.69, .03, 0, 0, P / 2, .034, .022, .034); t.add(t.CYL, YE, s * .194, 1.69, .03, 0, 0, P / 2, .018, .01, .018); } // hinges
          t.add(bowl(P - 1.12, P + 1.12, .36, 1.02, few ? 10 : 18, few ? 3 : 5), '#22303f', O[0], O[1] - .008, O[2] + .018, 0, 0, 0, .2, .2, .214); t.add(bowl(P - .8, P - .15, .6, .78, 6, 1), '#9fd6ea', O[0], O[1] - .006, O[2] + .02, 0, 0, 0, .2015, .2015, .2155); // visor pushed up
          const v = []; for (let i = 0; i <= 10; i++) { const a = P - 1.12 + 2.24 * i / 10; v.push([Math.sin(a) * Math.cos(.36) * .2, O[1] - .008 + Math.sin(.36) * .2, O[2] + .018 - Math.cos(a) * Math.cos(.36) * .214]); } tube(t, '#101820', v, .007, 14, 5);
          for (const s of [-1, 1]) for (const o of [0, .2]) { const q = []; for (let i = 0; i <= 5; i++) q.push(at(s * (.2 + o + i * .12), .75 - o * 1.4 - i * .09 - Math.abs(i - 2) * .03, 1.006)); tube(t, o ? YE : RF, q, .008, 10, 5); } // stripes swept round the back
          t.add(t.BOX, RE, 0, 1.6, -.212, .18, 0, 0, .1, .035, .014); t.add(t.BOX, RF, 0, 1.6, -.2205, .18, 0, 0, .07, .012, .004);
          t.add(t.turn([[.15, 0], [.16, -.02], [.14, -.03], [.12, -.02]]), DK, 0, 1.535, -.02, 0, 0, 0, 1, 1, 1.05);
        }
      },
      props: {
        body(t) {
          const few = t.few, f = t.f, Z = -.37, Y0 = .88, H = .5, WD = .4, D = .34;
          // one picture for all sides of the box
          t.paint(new THREE.BoxGeometry(WD, H, D), 512, 512, (g, w, h) => {
            g.fillStyle = RE; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,0,0,.16)'; for (let i = -w; i < w; i += 64) { g.save(); g.translate(i, 0); g.beginPath(); g.moveTo(0, h); g.lineTo(h, 0); g.lineTo(h + 26, 0); g.lineTo(26, h); g.fill(); g.restore(); }
            const tape = y => { g.fillStyle = RF; g.fillRect(0, y, w, 46); g.fillStyle = YE; for (let x = -40; x < w; x += 76) { g.beginPath(); g.moveTo(x, y + 46); g.lineTo(x + 40, y); g.lineTo(x + 76, y); g.lineTo(x + 36, y + 46); g.fill(); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y + 46, w, 5); g.fillRect(0, y - 3, w, 3); }; tape(92); tape(438);
            g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const word = (s, y, size) => { g.font = `900 ${size}px "Arial Black",Impact,sans-serif`; const k = Math.min(1, 440 / g.measureText(s).width); g.save(); g.translate(w / 2, y); g.scale(k, 1); g.strokeStyle = '#7a0f08'; g.lineWidth = 26; g.strokeText(s, 0, 7); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.strokeText(s, 0, 0); g.fillStyle = YE; g.fillText(s, 0, 0); g.restore(); };
            word('MAINIT', 218, 124); word('PA', 348, 142);
            g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = 13; for (const c of [84, 428]) for (let i = 0; i < 3; i++) { const x = c - 30 + i * 30; g.beginPath(); g.moveTo(x, 398); g.bezierCurveTo(x - 24, 370, x + 24, 342, x, 308); g.stroke(); } // steam
          }, 0, Y0 + H / 2, Z);
          t.add(t.BOX, '#a81a10', 0, Y0 + H + .012, Z, 0, 0, 0, WD + .022, .036, D + .022); t.add(t.BOX, RE, 0, Y0 + H + .036, Z, 0, 0, 0, WD - .03, .02, D - .03); t.add(t.BOX, DK, 0, Y0 - .008, Z, 0, 0, 0, WD + .014, .03, D + .014); // lid and base
          for (const s of [-1, 1]) for (const q of [-1, 1]) t.add(t.BOX, '#a81a10', s * WD / 2, Y0 + H / 2, Z + q * D / 2, 0, 0, 0, .02, H, .02);
          t.rope(DK, [[-.07, Y0 + H + .04, Z], [-.06, Y0 + H + .078, Z], [.06, Y0 + H + .078, Z], [.07, Y0 + H + .04, Z]], .01); t.add(t.BOX, '#cfd6da', 0, Y0 + H + .004, Z - D / 2 - .016, 0, 0, 0, .05, .05, .012); // grip and clasp
          for (const s of [-1, 1]) t.add(t.BOX, '#ff3b30', s * .15, Y0 + .005, Z - D / 2 - .012, 0, 0, 0, .05, .026, .014);
          for (const s of [-1, 1]) { tube(t, DK, [[s * .14, 1.33, -.2], [s * .142, 1.41, -.1], [s * .14, 1.437, 0], [s * .142, 1.395, .1], [s * .15, 1.31, .158], [s * .155, 1.18, .145], [s * .175, 1.06, .1], [s * .205, .98, -.03], [s * .16, .95, -.2]], .018, 24, 7); t.add(t.BOX, YE, s * .153, 1.215, .165, -.06, 0, 0, .046, .03, .014); } // shoulder straps
          t.rod(DK, -.153, 1.19, .156, .153, 1.19, .156, .011); t.add(t.BOX, '#cfd6da', 0, 1.19, .17, 0, 0, 0, .05, .036, .016);
        },
        arm(t) { if (t.side > 0) return; // phone in an arm holder, turned to the front
          const g = new THREE.PlaneGeometry(.068, .125); t.add(t.T.band, DK, 0, -.19, 0, 0, 0, 0, .077, .05, .077); t.add(t.BOX, '#11141a', -.045, -.185, .072, 0, .55, 0, .084, .15, .018);
          t.paint(g, 128, 256, (g, w, h) => { g.fillStyle = '#dff1e4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 16; for (const [a, b, c, d] of [[0, 70, 128, 110], [30, 0, 50, 256], [0, 190, 128, 160], [100, 0, 90, 256]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.strokeStyle = '#2b6fd6'; g.lineWidth = 11; g.lineJoin = 'round'; g.beginPath(); g.moveTo(46, 215); g.lineTo(44, 178); g.lineTo(93, 168); g.lineTo(96, 84); g.stroke(); g.fillStyle = RE; g.beginPath(); g.arc(96, 62, 19, 0, 7); g.fill(); g.beginPath(); g.moveTo(80, 72); g.lineTo(112, 72); g.lineTo(96, 100); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(96, 62, 7, 0, 7); g.fill(); g.fillStyle = TE; g.fillRect(0, 0, w, 24); g.fillRect(0, h - 26, w, 26); }, -.0505, -.185, .0818, 0, Math.PI + .55, 0);
        },
        calf(t) { const few = t.few, s = t.side < 0 ? -1 : 1; // knee pad and tall riding boot
          t.add(t.BALL, DK, 0, .0, .05, 0, 0, 0, .088, .1, .075); t.add(t.BALL, GR, 0, .005, .085, 0, 0, 0, .062, .075, .055); t.add(t.BOX, YE, 0, .005, .139, 0, 0, 0, .05, .016, .01); for (const y of [.05, -.055]) t.add(t.T.band, DK, 0, y, 0, 0, 0, 0, .102, .022, .102);
          t.add(t.turn([[.05, -.39], [.08, -.37], [.087, -.33], [.091, -.28], [.099, -.16], [.104, -.125], [.088, -.122]], few ? 9 : 14), '#2b2f3a', 0, 0, 0); t.add(t.T.band, TE, 0, -.14, 0, 0, 0, 0, .108, .03, .108);
          t.add(t.BOX, GR, 0, -.235, .092, .07, 0, 0, .07, .13, .018); t.add(t.BOX, TE, 0, -.235, .1025, .07, 0, 0, .04, .1, .01);
          for (const y of [-.2, -.275]) { t.add(t.T.band, '#14161c', 0, y, 0, 0, 0, 0, y < -.25 ? .0945 : .1, .018, y < -.25 ? .0945 : .1); t.add(t.BOX, '#cfd6da', s * (y < -.25 ? .095 : .1), y, .01, 0, 0, 0, .012, .028, .03); }
          t.add(t.SMOOTH, '#2b2f3a', 0, -.37, .055, 0, 0, 0, .068, .06, .145); t.add(t.BALL, GR, 0, -.372, .135, 0, 0, 0, .058, .046, .07); t.add(t.BOX, '#14161c', 0, -.416, .075, 0, 0, 0, .118, .026, .2); t.add(t.BOX, '#14161c', 0, -.41, -.04, 0, 0, 0, .1, .04, .07); t.add(t.T.band, RF, 0, -.335, 0, 0, 0, 0, .09, .014, .09);
        },
        hang(t) { // striped paper parcel, handles on top, order slip stapled on
          const few = t.few, w = .19, h = .22, d = .125, y = -.215;
          t.add(t.BOX, '#fff6e0', 0, y, 0, 0, 0, 0, w, h, d); for (const x of [-.072, -.024, .024, .072]) t.add(t.BOX, RE, x, y, 0, 0, 0, 0, .022, h - .002, d + .006);
          t.add(t.BOX, '#fff6e0', 0, y + h / 2 + .006, 0, 0, 0, 0, w + .006, .022, d + .008);
          for (const s of [-1, 1]) t.rope('#a9713a', [[-.05, y + h / 2, s * .05], [-.045, -.045, s * .03], [-.02, -.008, s * .008], [.02, -.008, s * .008], [.045, -.045, s * .03], [.05, y + h / 2, s * .05]], .006);
          for (const s of [-1, 1]) { t.add(t.CYL, YE, 0, y - .01, s * (d / 2 + .005), Math.PI / 2, 0, 0, .05, .006, .05); for (const q of [-1, 1]) t.add(t.LOWM, RE, q * .013, y, s * (d / 2 + .009), 0, 0, 0, .017, .017, .005); t.add(t.BOX, RE, 0, y - .016, s * (d / 2 + .009), 0, 0, Math.PI / 4, .027, .027, .006); }
          t.add(t.BOX, '#ffffff', .06, y + .03, d / 2 + .012, .08, 0, -.1, .05, .14, .004); for (let i = 0; i < 4; i++) t.add(t.BOX, '#8a929c', .06 + i * .002, y + .075 - i * .024, d / 2 + .0155 + i * .002, .08, 0, -.1, i % 2 ? .024 : .036, .006, .002);
        }
      }
    };
  })();
  // Chef Migs, king of the lechon: wide puffed chef hat, white double-breasted jacket with red piping, neckerchief, saucy apron, checkered trousers, clogs; a whole roast lechon tied to a bamboo pole on his back and a giant ladle
  W.migs = (() => {
    const WHITE = '#ffffff', RED = '#e3271f', INK = '#23262f', MANGO = '#ffb41f', P = Math.PI;
    const ball = t => t.few ? t.LOWM : t.BALL, big = t => t.few ? t.BALL : t.SMOOTH;
    // every second square of a lathe shape: a checkered cloth without a texture
    const checks = (pts, seg, odd = 1) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), ix = g.index.array, n = pts.length - 1, out = []; for (let i = 0; i < ix.length; i += 6) { const q = i / 6, row = q % n, col = Math.floor(q / n); if ((row + col) % 2 === odd) for (let j = 0; j < 6; j++) out.push(ix[i + j]); } g.setIndex(out); return g.toNonIndexed(); };
    const grid = (pts, n) => { const o = []; for (let i = 0; i <= n; i++) { const y = pts[0][1] + (pts[pts.length - 1][1] - pts[0][1]) * i / n; let j = 0; while (j < pts.length - 2 && pts[j + 1][1] < y) j++; const [a, b] = [pts[j], pts[j + 1]]; o.push([a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + .0035, y]); } return o; };
    const plump = y => 1 + .34 * Math.exp(-(((y - 1.0) / .17) ** 2)); // the belly of a happy cook: only the front grows
    const belly = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) { const k = -p.getZ(i) / Math.hypot(p.getX(i), p.getZ(i)); p.setZ(i, p.getZ(i) * (1 + (plump(p.getY(i)) - 1) * k)); } g.computeVertexNormals(); return g; };
    const JACKET = [[.2, .8], [.186, .88], [.178, .96], [.176, 1.05], [.186, 1.18], [.208, 1.28], [.196, 1.355], [.13, 1.41], [.085, 1.435]];
    const front = (y, f, d) => { let j = 0; while (j < JACKET.length - 2 && JACKET[j + 1][1] < y) j++; const [a, b] = [JACKET[j], JACKET[j + 1]]; return (a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + .0035) * d * 1.13 * plump(y); };
    const THIGH = [[.092, -.45], [.103, -.36], [.11, -.25], [.12, -.04], [.104, .03]], CALF = [[.098, -.335], [.1, -.32], [.094, -.12], [.097, 0], [.08, .05]];
    return {
      look: { top: WHITE, bot: '#f6f4ee', trim: RED, kind: 'pants', sleeve: 2, shoes: 'own', hs: 'short', mus: 0, hat: null, ex: null, face: { jaw: 1.15, nose: 1.3, brow: 1.7, browy: .006, smile: 1.3, teeth: 1, cheek: '#ee8a68' } },
      hair: { body(t) { const B = ball(t), h = t.k.hair; for (const s of [-1, 1]) { t.add(B, h, s * .027, 1.561, .166, 0, 0, s * .1, .034, .013, .017); t.add(B, h, s * .063, 1.572, .153, 0, s * .5, s * .8, .02, .009, .011); t.add(B, h, s * .14, 1.585, .035, 0, 0, 0, .017, .055, .026); } t.add(B, h, 0, 1.478, .137, .3, 0, 0, .024, .03, .018); } }, // curled moustache, side burns, goatee
      hat: {
        body(t) { const B = ball(t), n = t.few ? 9 : 12, cx = -.035; t.add(t.turn([[.158, -.03], [.166, -.028], [.172, .045], [.16, .05]]), WHITE, 0, 1.735, -.018, 0, 0, 0, 1, 1, 1.12); t.add(t.T.band, RED, 0, 1.716, -.02, 0, 0, 0, .171, .018, .195); // band
          for (let i = 0; i < n; i++) { const a = i / n * P * 2, c = Math.cos(a), s = Math.sin(a), sag = .012 * Math.sin(i * 2.3) - (c < 0 ? .016 : 0); t.add(B, i % 2 ? WHITE : '#eef0f4', cx + c * .135, 1.806 + sag, s * .14 - .02, 0, a, 0, .078, .049, .043); } t.add(B, WHITE, cx + .01, 1.815, -.015, 0, 0, 0, .17, .051, .178); // the puff, sagging to one side
          if (!t.few) for (let i = 0; i < 16; i++) { const a = i / 16 * P * 2; t.add(t.BOX, '#dfe3ea', Math.cos(a) * .17, 1.752, Math.sin(a) * .189 - .018, 0, a, 0, .006, .045, .006); } }
      },
      clothes: {
        body(t) { const f = t.f, B = ball(t), d = t.d; // jacket
          t.paint(belly(t.turn(grid(JACKET, 14))), 512, 320, (g, w, h) => { const Y = y => h * (1.4385 - y) / .635; g.fillStyle = WHITE; g.fillRect(0, 0, w, h); g.fillStyle = '#eceff4'; g.fillRect(w * .58, Y(1.36), 4, h); g.strokeStyle = RED; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w / 2 - 26, Y(1.42)); g.lineTo(w / 2 + 52, Y(1.3)); g.lineTo(w / 2 + 46, Y(.8)); g.stroke(); g.beginPath(); g.moveTo(w / 2 - 56, Y(1.3)); g.lineTo(w / 2 - 50, Y(.8)); g.stroke(); g.fillStyle = RED; g.fillRect(0, h - 9, w, 9);
            g.lineWidth = 5; for (const x of [0, w]) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 46, Y(1.37)); g.quadraticCurveTo(x + s * 38, Y(1.1), x + s * 34, Y(.8)); g.stroke(); } }, 0, 0, 0, 0, 0, 0, f * 1.06, 1, d * 1.13);
          for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 1.305 - i * .082, z = front(y, f, d) * .965 + .002; t.add(t.LOWM, RED, s * .05, y, z, 0, 0, 0, .0165, .0165, .01); if (!t.few) t.add(t.LOW, '#ff8a7a', s * .05 - .004, y + .005, z + .0085, 0, 0, 0, .0045, .0045, .003); }
          t.ring(WHITE, .083, .024, 0, 1.415, -.006, P / 2 - .12, 0, 0, 1.1, 1, 1); // stand collar
          t.ring(RED, .097, .022, 0, 1.392, .008, P / 2 - .28, 0, 0, 1.15, 1.02, 1); for (const s of [-1, 1]) t.add(B, RED, s * .034, 1.315, .147 * f, .1, 0, s * .5, .026, .052, .012); t.add(B, '#f4493f', 0, 1.355, .137 * f, 0, 0, 0, .024, .021, .019); // neckerchief, knotted
          t.add(new THREE.LatheGeometry([[0, .1], [.1, .03], [.145, 0]].reverse().map(([r, y]) => new THREE.Vector2(r, y)), t.few ? 3 : 6, -.9, 1.8), RED, 0, 1.345, -.03, .2, 0, 0, f, .9, d * 1.25); // its point at the back
          // waist apron
          const A = (r0, r1, hh, a) => new THREE.CylinderGeometry(r0, r1, hh, t.few ? 10 : 18, 1, true, P - a, a * 2);
          t.paint(A(.2, .245, .36, 1.5), 512, 256, (g, w, h) => { g.fillStyle = MANGO; g.fillRect(0, 0, w, h); g.strokeStyle = RED; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#9c3412'; const drip = (x, y, r, l) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillRect(x - r * .35, y, r * .7, l); g.beginPath(); g.arc(x, y + l, r * .42, 0, 7); g.fill(); g.beginPath(); g.arc(x + r * 1.5, y - r, r * .3, 0, 7); g.fill(); }; drip(100, 66, 23, 54); drip(128, 76, 13, 26); drip(408, 130, 21, 40); drip(384, 52, 11, 22); drip(160, 196, 12, 10);
            g.fillStyle = '#fff3d6'; g.beginPath(); g.ellipse(256, 138, 74, 62, 0, 0, 7); g.fill(); g.fillStyle = '#f48a78'; g.beginPath(); g.ellipse(256, 146, 46, 39, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 18, 112); g.lineTo(256 + s * 46, 96); g.lineTo(256 + s * 42, 130); g.fill(); } g.fillStyle = '#d95a4c'; g.beginPath(); g.ellipse(256, 156, 20, 14, 0, 0, 7); g.fill(); g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(256 + s * 7, 156, 4, 0, 7); g.fill(); g.beginPath(); g.arc(256 + s * 20, 136, 5, 0, 7); g.fill(); } g.fillStyle = RED; g.beginPath(); g.moveTo(230, 106); for (const [x, y] of [[226, 76], [243, 92], [256, 70], [269, 92], [286, 76], [282, 106]]) g.lineTo(x, y); g.fill(); }, 0, .83, .008, 0, 0, 0, f * 1.02, 1, f * .95, { both: 1 });
          t.add(t.turn([[.185, -.022], [.196, -.018], [.196, .018], [.185, .022]]), RED, 0, 1.005, .008, 0, 0, 0, f * 1.02, 1, f * .945); for (const s of [-1, 1]) { t.add(B, RED, s * .05, .985, -.19 * f, 0, 0, s * .4, .05, .024, .016); t.add(t.BOX, RED, s * .035, .89, -.2 * f, .06, 0, s * .17, .026, .18, .008); } // tied behind
          t.add(t.BOX, WHITE, .16 * f, .82, -.135 * f, .08, -.5, 0, .1, .2, .016); for (const y of [.76, .78]) t.add(t.BOX, RED, .16 * f, y, -.144 * f, .08, -.5, 0, .102, .01, .008); }, // kitchen towel tucked in the strings
        arm(t) { if (!t.few) t.add(t.T.band, RED, 0, .0, 0, 0, 0, 0, .0665, .01, .0665); },
        fore(t) { t.add(t.turn([[.048, -.225], [.062, -.222], [.066, -.145], [.06, -.14]]), WHITE, 0, 0, 0); t.add(t.T.band, RED, 0, -.15, 0, 0, 0, 0, .0685, .014, .0685); }, // turned cuffs
        thigh(t) { for (const o of [0, 1]) t.add(checks(grid(THIGH, t.few ? 6 : 9), t.few ? 10 : 14, o), o ? INK : '#fffdf6', 0, 0, 0, 0, 0, 0, t.f * 1.005, 1, t.f * 1.005); },
        calf(t) { for (const o of [0, 1]) t.add(checks(grid(CALF, t.few ? 5 : 7), t.few ? 10 : 14, o), o ? INK : '#fffdf6', 0, 0, 0, 0, 0, 0, 1.06, 1, 1.06); }
      },
      props: {
        calf(t) { const B = ball(t); t.add(t.CYL, WHITE, 0, -.345, 0, 0, 0, 0, .05, .07, .052); t.add(B, WHITE, 0, -.372, -.02, 0, 0, 0, .05, .035, .06); // clogs
          t.add(big(t), RED, 0, -.372, .085, 0, 0, 0, .07, .054, .098); t.add(t.BOX, RED, 0, -.392, .02, 0, 0, 0, .118, .03, .17); t.add(B, '#7a4a25', 0, -.408, .045, 0, 0, 0, .072, .022, .148); t.add(t.turn([[.058, -.01], [.069, -.008], [.069, .008], [.058, .01]]), '#b31a15', 0, -.36, -.012, .2, 0, 0, 1, 1, 1.05); if (!t.few) for (let i = 0; i < 6; i++) t.add(t.LOW, '#ffd9c9', (i % 3 - 1) * .026, -.326 - (i > 2 ? .012 : 0), .085 + (i > 2 ? .035 : 0), 0, 0, 0, .006, .005, .006); },
        body(t) { const B = ball(t), S = big(t), f = t.f, A = -.68, cA = Math.cos(A), sA = Math.sin(A), cx = -.01, cy = 1.17, w0 = -.315 - (f - 1) * .1; // pole frame: u runs along the pole (snout at minus u), v is up from it, w sticks out to the back
          const at = (u, v, w) => [cx + u * cA - v * sA, cy + u * sA + v * cA, w0 - w], put = (geo, col, u, v, w, r, sx, sy, sz, rx = 0, ry = 0) => t.add(geo, col, ...at(u, v, w), rx, ry, A + r, sx, sy, sz), rod = (col, a, b, r, r1) => t.rod(col, ...at(...a), ...at(...b), r, r1);
          const SKIN = '#c2591b', DARK = '#93380f', SHINE = '#f0913a', LEAF = '#3fa53a';
          rod('#d9b45a', [-.66, .035, -.085], [.6, .035, -.085], .023); for (const u of [-.56, -.42, .38, .52]) rod('#b98d38', [u - .007, .035, -.085], [u + .007, .035, -.085], .0265); for (const u of [-.66, .6]) rod('#8a6424', [u - .004, .035, -.085], [u + .004, .035, -.085], .018); // bamboo
          put(S, LEAF, .03, -.045, -.05, .06, .4, .17, .014); rod('#a8d860', [-.35, -.07, -.033], [.42, -.022, -.033], .008); if (!t.few) for (let i = -3; i < 5; i++) for (const s of [-1, 1]) put(t.BOX, '#2f8a30', .03 + i * .078 + .02, -.045 + s * .09, -.036, s * 1.05, .15 * Math.sqrt(1 - ((i * .078 + .02) / .4) ** 2) - .02, .006, .006); // banana leaf
          put(S, SKIN, .02, -.01, .02, 0, .255, .122, .108); put(B, DARK, .02, -.066, .02, 0, .215, .074, .094); put(S, SKIN, .17, .0, .022, 0, .125, .125, .112); put(S, SKIN, -.13, .0, .022, 0, .125, .118, .11); // body
          for (const u of [-.13, .17]) { put(B, SHINE, u, .056, .112, 0, .062, .021, .012, -.5); put(t.LOWM, '#ffd9a0', u - .02, .064, .116, 0, .026, .008, .008, -.5); } // glaze
          put(S, SKIN, -.29, .012, .04, 0, .108, .1, .096); put(t.CYL, '#d9722c', -.395, -.012, .045, P / 2, .052, .07, .048); put(t.CYL, '#e88a45', -.432, -.012, .045, P / 2, .056, .014, .052); for (const s of [-1, 1]) put(t.LOW, DARK, -.441, -.005, .045 + s * .02, 0, .006, .013, .009); // head and snout
          put(S, RED, -.4, -.066, .07, 0, .04, .038, .04); put(t.BOX, '#5a3415', -.405, -.033, .075, .3, .007, .03, .007); put(B, LEAF, -.39, -.026, .085, .6, .022, .009, .006); // apple
          put(B, DARK, -.245, .09, .085, -.55, .034, .07, .016, -.5); put(B, '#e08040', -.247, .088, .095, -.55, .02, .046, .012, -.5); put(B, DARK, -.235, .11, .0, -.5, .03, .06, .016); // ears
          t.add(new THREE.TorusGeometry(.021, .0052, 5, t.few ? 7 : 12, P), INK, ...at(-.325, .022, .128), 0, -.25, A); put(B, '#e8703a', -.3, -.025, .125, 0, .02, .013, .008); rod(DARK, [-.375, -.045, .088], [-.335, -.05, .112], .0055); // sleeping smile
          for (const [u, k] of [[-.17, -.13], [.17, .13]]) { for (const q of [0, 1]) { const w = q ? .075 : -.02; rod(q ? SKIN : DARK, [u, -.07, w], [u + k, -.145, w + .012], .04, .026); rod(INK, [u + k, -.145, w + .012], [u + k * 1.28, -.166, w + .014], .027, .022); } } // legs
          t.add(new THREE.TorusGeometry(.03, .0095, 6, t.few ? 9 : 16, 5), SKIN, ...at(.298, .045, .03), 0, .5, A); // curly tail
          for (const u of [-.19, .05, .245]) { const r = [.122, .127, .118][u < -.1 ? 0 : u < .1 ? 1 : 2]; for (const e of t.few ? [0] : [-.013, .013]) { const g = new THREE.TorusGeometry(1, .065, 5, t.few ? 10 : 18); g.rotateY(P / 2); g.scale(r * .9, r + .003, .118); t.add(g, '#f6e3b4', ...at(u + e, .0, .008), 0, 0, A); } } // twine round pig and pole
          const shop = t.k.off && t.k.off.clothes, Z = y => (shop ? .186 * t.d * 1.1 : front(y, f, t.d)), M = [[-.15, 1.425, .05], [-.125, 1.37, .11], [-.1, 1.31, 0], [-.06, 1.24, 0], [-.015, 1.17, 0], [.035, 1.1, 0], [.085, 1.05, 0]].map(([x, y, z]) => [x * f, y, z || Z(y) * Math.sqrt(1 - (x / .21) ** 2) + .012]);
          t.rope('#8a5630', [at(-.36, .035, -.07), [-.18 * f, 1.42, -.1], [-.165 * f, 1.445, -.02], ...M, [.15 * f, 1.0, .15 * f], [.198 * f, .97, .04 * f], [.19 * f, .96, -.08 * f], at(.33, .035, -.07)], .013); }, // carrying rope across the chest
        fore(t) { if (t.side > 0) return; const B = ball(t), y = -.292; // giant ladle, bowl forward
          const o = (p, h = 0) => [-.64 * p, y + h, .768 * p], H = o(.325);
          t.rod('#9a5a2c', ...o(-.15), ...o(.09), .0165, .0145); t.rod('#dfe5ec', ...o(.08), ...o(.25, -.01), .0105); t.add(B, RED, ...o(-.155), 0, 0, 0, .021, .021, .02);
          t.add(t.turn([[0, -.07], [.045, -.06], [.078, -.025], [.088, .012], [.093, .014], [.088, .02], [.08, .012], [.068, -.01], [0, -.012]]), '#cfd7e0', ...H); t.add(t.CYL, '#b5451a', ...H, 0, 0, 0, .079, .014, .079); t.add(t.LOWM, '#e8812e', H[0] + .02, y + .008, H[2], 0, 0, 0, .03, .005, .02); t.add(t.LOWM, '#b5451a', H[0] - .06, y - .045, H[2] + .045, 0, 0, 0, .012, .03, .012); // adobo sauce, one drip
          t.add(B, t.k.skin, 0, -.316, 0, 0, 0, 0, .034, .02, .03); }
      }
    };
  })();
  // Captain Mika, airline pilot: navy captain jacket with gold braid, peaked cap, aviators, silk scarf; a riveted toy aeroplane on her back, a stickered cabin suitcase in hand
  W.mika = (() => {
    // cloth helpers: sheet = any curved sheet from a function (u to the viewer's right, v up); round = a garment all round a body; wrap = a strip that hugs that garment (metres across, seen from outside)
    const sheet = (fn, nu, nv, both, loop) => { const p = [], uv = [], ix = [], W1 = nu + 1, put = flip => { const o = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); p.push(q[0], q[1], -q[2]); uv.push(i / nu, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * W1 + i, b = a + 1, c = b + W1, d = a + W1; flip ? ix.push(a, c, b, a, d, c) : ix.push(a, b, c, a, c, d); } }; put(0); if (both) put(1);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); if (loop) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * W1, b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; };
    const val = (q, v) => typeof q === 'function' ? q(v) : q, rad = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * Math.max(0, (y - a[1]) / (b[1] - a[1])); } return P[P.length - 1][0]; };
    const round = (P, sx, sz, nu, nv, bump) => { const y0 = P[0][1], y1 = P[P.length - 1][1]; return sheet((u, v) => { const y = y0 + (y1 - y0) * v, a = u * 6.28319, R = rad(P, y) + (bump ? bump(a, y) : 0); return [R * Math.sin(a) * sx, y, -R * Math.cos(a) * sz]; }, nu, nv, 0, 1); };
    const wrap = (P, sx, sz, s0, s1, y0, y1, off, back, nu, nv, bump) => sheet((u, v) => { const y = y0 + (y1 - y0) * v, a = val(s0, v), b = val(s1, v), r = rad(P, y), th = (back ? 0 : Math.PI) + (a + (b - a) * u) / r, R = r + off + (bump ? bump(th, y) : 0); return [R * Math.sin(th) * sx, y, -R * Math.cos(th) * sz]; }, nu || 3, nv || 6);
    const navy = '#22387c', dark = '#16224f', gold = '#ffc531', cream = '#fff3da', red = '#e03a2f', P = [[.222, .745], [.216, .82], [.184, .94], [.172, 1.04], [.19, 1.16], [.217, 1.26], [.221, 1.31], [.204, 1.37], [.13, 1.42], [.08, 1.45]], Z = .735;
    return {
    look: { top: navy, bot: '#f6ead0', trim: '#f6ead0', kind: 'pants', sleeve: 2, shoes: 'own', hs: 'bald', face: { jaw: .95, nose: .9, lip: '#c93a4a', browc: '#1d1216', brow: 1.1, tilt: -.05, browy: .012, smile: 1.1 } },
    tailAt: [-.13, 1.425, -.1],
    hair: { body(t) { // low pilot's bun with a gold pin
      const h = t.k.hair; t.add(t.H, h, 0, 1.655, -.032, 0, 0, 0, .162, .165, .168); for (const s of [-1, 1]) { t.add(t.SMOOTH, h, s * .143, 1.66, .035, 0, 0, s * .06, .019, .07, .034); t.add(t.BALL, h, s * .085, 1.735, .115, .5, 0, s * .5, .07, .03, .05); t.add(t.LOW, gold, s * .172, 1.567, .005, 0, 0, 0, .012, .015, .012); }
      t.add(t.SMOOTH, h, 0, 1.555, -.17, 0, 0, 0, .066, .056, .052); t.add(t.BALL, h, 0, 1.56, -.12, 0, 0, 0, .1, .07, .08); t.ring(gold, .045, .007, 0, 1.56, -.165, .3, 0, 0, 1.25, 1, 1); } },
    clothes: {
      body(t) {
        const f = t.f, w = (col, a, b, y0, y1, off, back, nu, nv) => t.add(wrap(P, f, Z * f, a, b, y0, y1, off, back, nu, nv), col);
        t.add(round(P, f, Z * f, t.few ? 12 : 22, t.few ? 9 : 14), navy);
        t.ring(dark, .221 * f, .008, 0, .748, 0, Math.PI / 2, 0, 0, 1, Z, 1);
        // shirt, tie, wide crossed lapels
        w(cream, v => -.008 - v * .062, v => .008 + v * .062, 1.13, 1.425, .007, 0, 3, 9); w(red, v => -.012 - .008 * (1 - v), v => .012 + .008 * (1 - v), 1.14, 1.425, .017, 0, 2, 9); t.add(t.BALL, red, 0, 1.408, .099 * f, -.3, 0, 0, .021, .018, .014);
        for (const s of [-1, 1]) { const a = v => s * (.012 + v * .052), b = v => s * (.03 + Math.min(1, v * 1.45) * .085 - Math.max(0, v - .74) * .2); s > 0 ? w('#3350a8', a, b, 1.13, 1.425, .014, 0, 2, 9) : w('#3350a8', b, a, 1.13, 1.425, .014, 0, 2, 9);
          t.add(t.BOX, cream, s * .038, 1.43, .078 * f, -.55, s * -.25, s * .75, .062, .03, .009); // collar wings
          for (let i = 0; i < 3; i++) { const y = 1.1 - i * .085; t.add(t.BALL, gold, s * (.062 - i * .006) * f, y, (rad(P, y) * Math.cos(.35) * Z + .006) * f, 0, 0, 0, .0135, .0135, .008); }
          const e = s * .105, q = s * .165, k = [Math.min(e, q), Math.max(e, q)]; w('#3350a8', k[0], k[1], .865, .9, .013, 0, 2, 1); w(gold, k[0], k[1], .862, .868, .015, 0, 2, 1); }
        w(dark, .068, .074, .76, 1.12, .006, 0, 1, 8); // overlap edge
        // wing badge over the heart
        t.add(t.BALL, gold, -.1 * f, 1.25, .142 * f, 0, 0, 0, .014, .014, .009); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) t.add(t.LOW, gold, (-.1 + s * (.024 + i * .007)) * f, 1.256 - i * .008, (.139 - s * i * -.0022) * f, 0, -s * .35, s * (.1 + i * .12), .024 - i * .004, .0052, .005);
        // epaulettes: four gold bars
        for (const s of [-1, 1]) { t.add(t.BOX, dark, s * .155 * f, 1.404, 0, 0, 0, -s * .52, .115, .014, .066); for (let i = 0; i < 4; i++) t.add(t.BOX, gold, s * (.19 - i * .019) * f, 1.389 + i * .0107, 0, 0, 0, -s * .52, .009, .021, .068); }
        // tail vent and half belt behind
        w(dark, -.003, .003, .76, .98, .006, 1, 1, 6); w('#3350a8', -.1, .1, .99, 1.035, .011, 1, 5, 2); for (const s of [-1, 1]) t.add(t.BALL, gold, s * .084 * f, 1.012, -.123 * f, 0, 0, 0, .013, .013, .008);
      },
      thigh(t) { t.rod('#fffaf0', 0, -.03, .114, 0, -.42, .091, .0045); t.rod(navy, t.side * 1.3, -.06, 0, t.side * 1.04, -.43, 0, .0115); },
      calf(t) { t.rod('#fffaf0', 0, -.01, .088, 0, -.32, .08, .0045); t.rod(navy, t.side * 1, 0, 0, t.side * .9, -.33, 0, .0115); },
      arm(t) { t.add(t.turn([[0, .085], [.066, .046], [.084, -.015], [.085, -.1], [.083, -.15], [.075, -.21], [.065, -.285], [0, -.31]]), navy); },
      fore(t) { t.add(t.turn([[0, .05], [.062, .02], [.066, -.06], [.06, -.205], [.045, -.21]]), navy); for (let i = 0; i < 4; i++) t.add(t.T.band, gold, 0, -.128 - i * .024, 0, 0, 0, 0, .0672 - i * .0012, .011, .0672 - i * .0012); t.add(t.T.band, cream, 0, -.216, 0, 0, 0, 0, .053, .024, .053); }
    },
    hat: { body(t) {
      t.add(t.turn([[.158, 1.715], [.172, 1.72], [.17, 1.768], [.16, 1.775]], t.few ? 12 : 22), dark, 0, 0, -.01, 0, 0, 0, 1, 1, 1.07); t.add(t.turn([[.17, 1.77], [.208, 1.806], [.21, 1.822], [.18, 1.846], [.1, 1.862], [0, 1.866]], t.few ? 12 : 22), '#f9f2e2', 0, 0, -.012, 0, 0, 0, 1, 1, 1.07); t.ring(gold, .173, .005, 0, 1.771, -.01, Math.PI / 2, 0, 0, 1, 1.07, 1);
      t.add(sheet((u, v) => { const a = (u - .5) * 2.5, r = .166 + (1 - v) * .085 * Math.pow(Math.cos(a * .62), .6); return [-Math.sin(a) * r, 1.732 - (1 - v) * .045 * Math.cos(a * .5), Math.cos(a) * r * 1.07 - .01]; }, 12, 2, 1), '#14182c');
      t.ring(gold, .174, .006, 0, 1.737, -.008, Math.PI / 2, 0, Math.PI + .35, 1, 1.07, 1, 2.45);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = s * (.2 + i * .2), r = .214; t.add(t.LOW, gold, Math.sin(a) * r, 1.72, Math.cos(a) * r * 1.07 - .012, .35, s * (1 - i * .1), 0, .02, .005, .009); if (i < 3) t.add(t.LOW, gold, s * (.034 + i * .024), 1.764 + i * .007, (.186 - i * .01), 0, -s * .3, s * (.7), .021, .0075, .006); }
      t.add(t.BALL, gold, 0, 1.776, .182, 0, 0, 0, .021, .025, .011); t.add(t.LOW, red, 0, 1.777, .192, 0, 0, 0, .011, .013, .006); for (const s of [-1, 1]) t.add(t.LOW, gold, s * .172, 1.737, .03, 0, 0, 0, .009, .011, .011); } },
    props: {
      calf(t) { const c = '#6b2219';
        t.add(t.SMOOTH, c, 0, -.372, .055, 0, 0, 0, .058, .05, .13); t.add(t.SMOOTH, '#8a3224', 0, -.376, .125, 0, 0, 0, .052, .042, .066); t.add(t.LOW, '#ffe9dc', .016, -.342, .14, .3, 0, .3, .012, .005, .02); t.add(t.SMOOTH, '#2a1512', 0, -.407, .055, 0, 0, 0, .063, .014, .138); t.add(t.BOX, '#2a1512', 0, -.402, -.03, 0, 0, 0, .075, .036, .06); t.add(t.BOX, gold, 0, -.332, .1, .5, 0, 0, .035, .006, .012); },
      body(t) {
        const f = t.f; // aviator glasses
        for (const s of [-1, 1]) { t.add(t.SMOOTH, '#1f5560', s * .058, 1.625, .163, 0, s * -.22, 0, .04, .03, .01); t.add(t.BALL, '#1f5560', s * .066, 1.607, .161, 0, s * -.22, 0, .03, .027, .009); t.add(t.LOW, '#bfeef0', s * .058 - .012, 1.637, .1725, 0, 0, .7, .013, .004, .002); t.ring(gold, .037, .0042, s * .059, 1.62, .164, 0, s * -.22, 0, 1.12, .98, 1); t.rod(gold, s * .1, 1.636, .15, s * .152, 1.64, .02, .0038); } t.rod(gold, -.022, 1.64, .174, .022, 1.64, .174, .0036); t.rod(gold, -.018, 1.626, .175, .018, 1.626, .175, .003);
        // scarf knot round the neck
        t.ring('#fffaf0', .088, .026, 0, 1.437, -.004, Math.PI / 2 + .1, 0, 0, 1, 1.05, 1.1);
        // harness that carries the plane
        for (const s of [-1, 1]) { t.add(wrap(P, f, Z * f, s * .135 - .014, s * .135 + .014, .97, 1.385, .012, 0, 2, 8), '#a5562a'); t.add(wrap(P, f, Z * f, s * .11 - .014, s * .11 + .014, .97, 1.385, .012, 1, 2, 8), '#a5562a'); t.add(t.BOX, gold, -s * .129 * f, 1.16, .124 * f, 0, s * -.7, 0, .036, .028, .007); } t.add(t.BOX, '#a5562a', 0, 1.2, -.175, 0, 0, 0, .15, .2, .07);
        // toy aeroplane, nose up, top side towards the camera
        const z = -.285, sh = (pts, th) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) pts[i].length > 2 ? s.quadraticCurveTo(...pts[i]) : s.lineTo(...pts[i]); return new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: !t.few, bevelSize: .006, bevelThickness: .005, bevelSegments: 1, curveSegments: 5 }); };
        const wing = (L, a, b) => sh([[-L * .8, -b], [0, -a * 1.05], [L * .8, -b], [L, -b, L, 0], [L, b, L * .8, b], [0, a], [-L * .8, b], [-L, b, -L, 0], [-L, -b, -L * .8, -b]], .016);
        t.add(wing(.47, .1, .072), red, 0, 1.235, z + .008); t.add(wing(.19, .055, .04), red, 0, .885, z + .008); t.add(sh([[0, 0], [.1, -.015], [.1, .03, .075, .045], [0, .13]], .012), gold, -.006, .85, z - .03, 0, Math.PI / 2 * -1, 0);
        t.add(t.turn([[0, .83], [.026, .835], [.052, 1], [.07, 1.16], [.074, 1.3], [.07, 1.38]], t.few ? 10 : 16), red, 0, 0, z); t.add(t.turn([[.073, 1.375], [.077, 1.39], [.072, 1.43], [.045, 1.455], [0, 1.46]], t.few ? 10 : 16), gold, 0, 0, z); t.add(t.BALL, '#d8dfe6', 0, 1.478, z, 0, 0, 0, .024, .034, .024);
        for (const s of [-1, 1]) t.add(t.SMOOTH, '#fff3da', s * .082, 1.487, z - s * .016, s * .5, .2, 0, .08, .018, .007); for (const s of [-1, 1]) t.add(t.LOW, red, s * .145, 1.487, z - s * .029, s * .5, .2, 0, .02, .0135, .008);
        t.add(t.SMOOTH, '#9fe3f2', 0, 1.285, z - .06, 0, 0, 0, .036, .058, .03); t.add(t.LOW, '#ffffff', -.012, 1.31, z - .086, 0, 0, .4, .006, .016, .004); t.ring(cream, .037, .006, 0, 1.28, z - .058, .05, 0, 0, 1, 1.5, 1);
        for (const s of [-1, 1]) { t.add(t.BOX, gold, s * .375, 1.235, z, 0, 0, 0, .034, .166, .036); t.add(t.BOX, cream, s * .342, 1.235, z, 0, 0, 0, .014, .172, .035); t.add(t.CYL, cream, s * .205, 1.235, z - .018, Math.PI / 2, 0, 0, .055, .008, .055); t.add(t.CYL, navy, s * .205, 1.235, z - .021, Math.PI / 2, 0, 0, .038, .008, .038); t.add(t.LOW, gold, s * .205, 1.235, z - .026, 0, 0, 0, .017, .017, .006); t.add(t.BOX, gold, s * .13, .885, z, 0, 0, 0, .022, .098, .03); if (!t.few) for (let i = 0; i < 9; i++) for (const q of [-1, 1]) t.add(t.LOW, '#ffd9c9', s * (.1 + i * .04), 1.235 + q * (.082 - i * .0027), z - .0155, 0, 0, 0, .005, .005, .004); }
        t.add(t.turn([[.0655, 1.1], [.069, 1.105], [.0715, 1.14], [.068, 1.145]], 12), cream, 0, 0, z); for (let i = 0; i < (t.few ? 0 : 7); i++) { const a = (i - 3) * .42; t.add(t.LOW, '#ffd9c9', Math.sin(a) * .074, 1.355, z - Math.cos(a) * .074, 0, 0, 0, .005, .005, .005); }
      },
      hang(t) { // cabin suitcase on wheels, held by its pull handle
        const X = -.035, c = '#16a394', cd = '#0d766c'; for (const s of [-1, 1]) t.rod('#c9d3d8', X + s * .05, -.14, 0, X * .6 + s * .045, .0, 0, .0065); t.add(t.BOX, '#2a2f45', X * .6, .004, 0, 0, 0, 0, .115, .024, .026);
        t.add(t.BOX, c, X, -.265, 0, 0, 0, 0, .2, .25, .1); for (const s of [-1, 1]) { t.add(t.CYL, c, X + s * .1, -.265, 0, 0, 0, 0, .05, .25, .05); t.add(t.BOX, cd, X + s * .05, -.265, 0, 0, 0, 0, .012, .256, .112); t.add(t.BALL, '#2a2f45', X + s * .09, -.405, 0, 0, 0, 0, .016, .028, .028); for (const y of [-.145, -.385]) t.add(t.BOX, gold, X + s * .115, y, 0, 0, 0, 0, .05, .026, .09); } t.add(t.BOX, '#2a2f45', X, -.135, 0, 0, 0, 0, .09, .014, .04);
        for (const q of [-1, 1]) { const Q = q * .0565, r = q > 0 ? Math.PI : 0; t.add(t.CYL, '#ffd23f', X - .062, -.215, Q, Math.PI / 2, 0, 0, .037, .006, .037); t.add(t.CYL, '#f0743a', X - .062, -.215, Q * 1.05, Math.PI / 2, 0, 0, .022, .006, .022); t.add(t.BOX, '#ffffff', X + .05, -.2, Q * 1.08, 0, 0, .2, .07, .05, .006); t.add(t.BOX, '#4aa3e0', X + .05, -.2, Q * 1.13, 0, 0, .2, .058, .038, .006); t.add(t.CONE, '#2f8f4e', X + .045, -.203, Q * 1.19, 0, 0, .2, .02, .028, .003);
          for (const s of [-1, 1]) t.add(t.BALL, '#f0508a', X - .045 + s * .013, -.318, Q, 0, 0, 0, .0185, .0185, .008); t.add(t.BOX, '#f0508a', X - .045, -.329, Q, 0, 0, Math.PI / 4, .032, .032, .0125); t.add(t.BOX, red, X + .045, -.315, Q * 1.08, 0, 0, -.25, .085, .034, .006); for (let i = 0; i < 3; i++) t.add(t.LOW, '#ffffff', X + .02 + i * .025, -.309 - i * .0064 * 1, Q * 1.15, 0, 0, 0, .0075, .0075, .004); }
      },
      tail(t) { // long silk scarf, two ends
        for (const s of [0, 1]) { const L = s ? .33 : .5, x0 = s ? .05 : -.02, fn = (u, v) => { const q = 1 - v, w = .07 + q * .05; return [x0 + (s ? .01 : -.09) * q + (u - .5) * w + Math.sin(q * 5 + s) * .012, -q * L, -.02 - Math.min(1, q * 3.2) * .205 - Math.sin(q * 7 + u * 2 + s) * .02]; }; t.add(sheet(fn, 3, t.few ? 6 : 12, 1), s ? '#f3e3bd' : '#fffaf0');
          for (const k of [.09, .15]) t.add(sheet((u, v) => { const r = fn(u, k + v * .03); return [r[0], r[1], r[2] - .004]; }, 3, 1), gold); for (let i = 0; i < 5; i++) { const r = fn(i / 4, 0); t.add(t.BOX, gold, r[0], r[1] - .018, r[2], 0, 0, 0, .009, .045, .006); } }
      }
    } };
  })();
  // Aling Nena: the whole sari-sari store on her back, a pocket full of coins and sweets, a pencil in her bun and the dreaded LISTAHAN in hand
  W.nena = (() => {
    // cloth(fn, nu, nv): a surface from fn(u, v) -> [x, y, z]; seen from outside u runs left to right and v runs up
    const cloth = (fn, nu, nv, shut) => { const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); p.push(q[0], q[1], -q[2]); uv.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); if (shut) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; };
    // at(t, place): same add and rod, but inside a turned frame
    const at = (t, x, y, z, rx = 0, ry = 0, rz = 0) => { const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, -z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)); return { M, add(geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { const g = geo.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, -z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))).applyMatrix4(M); t.add(g, col); } }; };
    // quilt: the same surface in coloured squares (plaid, stripes) without a texture. us and vs are the lines, ink(i, j) the colour of a square
    const quilt = (t, fn, us, vs, ink, shut, M) => { const nu = us.length - 1, nv = vs.length - 1, g = cloth((u, v) => fn(us[Math.round(u * nu)], vs[Math.round(v * nv)]), nu, nv, shut), by = {}; if (M) g.applyMatrix4(M); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; (by[ink(i, j)] = by[ink(i, j)] || []).push(a, a + 1, b, a + 1, b + 1, b); } for (const c in by) { const q = g.clone(); q.setIndex(by[c]); t.add(q, c); } };
    const lines = (n, ...w) => { const L = [0], s = w.reduce((a, b) => a + b) * n; for (let i = 0; i < n * w.length; i++) L.push(L[i] + w[i % w.length] / s); return L; };
    // tape: a flat strap w wide and h thick along points
    const tape = (pts, w, h, n = 6) => cloth((u, v) => { const m = pts.length - 1, i = Math.round(v * m), a = new THREE.Vector3(...pts[Math.max(0, i - 1)]), c = new THREE.Vector3(...pts[Math.min(m, i + 1)]), T = c.sub(a).normalize(), X = new THREE.Vector3(1, 0, 0), W = X.sub(T.clone().multiplyScalar(X.dot(T))).normalize(), N = T.clone().cross(W), q = u * 6.2832, p = pts[i]; return [0, 1, 2].map(k => p[k] + W.getComponent(k) * Math.sin(q) * w / 2 + N.getComponent(k) * Math.cos(q) * h / 2); }, n, pts.length - 1, 1);
    const mix = (T, y) => { for (let i = 1; i < T.length; i++) if (y >= T[i][0]) { const a = T[i - 1], b = T[i], k = Math.min(1, (y - b[0]) / (a[0] - b[0])); return [b[1] + (a[1] - b[1]) * k, b[2] + (a[2] - b[2]) * k]; } return T[T.length - 1].slice(1); };

    const TOP = [[1.43, .09, .08], [1.38, .185, .115], [1.3, .226, .15], [1.18, .208, .152], [1.05, .196, .152], [.97, .2, .16], [.88, .218, .182], [.78, .238, .202], [.7, .25, .214]];
    const INK = { sun: '#ffcb3d', leaf: '#178a55', dark: '#0e5f3c', cream: '#fff6df', red: '#dd3b2f', wood: '#b87a42', wood2: '#8a5530', gold: '#ffc531', berry: '#a32c4b' };
    const gingham = (i, j) => i % 2 && j % 2 ? '#f08a1f' : i % 2 || j % 2 ? '#ffc94a' : '#fff6df';
    const even = n => Array.from({ length: n + 1 }, (_, i) => i / n);
    return {
      look: { top: INK.sun, bot: INK.berry, trim: INK.cream, kind: 'pants', sleeve: 1, shoes: 'own', hs: 'short', hair: '#8c8580', ex: null, face: { jaw: 1.12, nose: 1.25, brow: 1.5, tilt: .1, browy: .004, browc: '#5d5652', lip: '#d2323f', lid: '#a8703f', smile: 1.25 } },
      hair: {
        body(t) { // high bun with a yellow pencil through it
          const h = '#8c8580', h2 = '#a39c96'; t.add(t.SMOOTH, h, 0, 1.6, -.085, 0, 0, 0, .146, .125, .1); t.add(t.SMOOTH, h, 0, 1.775, -.155, .5, 0, 0, .088, .07, .082); t.ring(h2, .056, .022, 0, 1.79, -.178, .75, 0, .3, 1, 1, 1); t.ring(INK.red, .066, .017, 0, 1.745, -.112, .95, 0, 0, 1.1, 1, 1);
          for (let i = 0; i < 5; i++) t.add(t.BALL, i % 2 ? h2 : h, -.1 + i * .05, 1.768 - Math.abs(i - 2) * .016, .105 - Math.abs(i - 2) * .016, .4, 0, (i - 2) * .3, .034, .032, .036);
          const o = at(t, 0, 1.782, -.19, 0, 0, -1.08); o.add(t.CYL, '#ffb81f', 0, 0, 0, 0, 0, 0, .0115, .25, .0115); o.add(t.CYL, '#cfd6da', 0, -.134, 0, 0, 0, 0, .0125, .022, .0125); o.add(t.CYL, '#ff7f95', 0, -.156, 0, 0, 0, 0, .012, .024, .012); o.add(t.CONE, '#f4d3a0', 0, .143, 0, 0, 0, 0, .0115, .036, .0115); o.add(t.LOW, '#2a2428', 0, .16, 0, 0, 0, 0, .005, .008, .005);
          t.add(t.LOW, '#3a2018', -.07, 1.556, .135, 0, 0, 0, .008, .008, .005); for (const s of [-1, 1]) t.add(t.BALL, INK.gold, s * .162, 1.562, .0, 0, 0, 0, .016, .02, .014);
        }
      },
      clothes: {
        body(t) {
          const f = t.f, n = t.few ? 24 : 38, m = t.few ? 12 : 19;
          const fn = (u, v) => { const a = u * 6.2832, y = .7 + v * .73, [x, z] = mix(TOP, y), k = f * (1 + Math.max(0, .95 - y) * .12 * Math.sin(a * 9)); return [Math.sin(a) * x * k, y, -Math.cos(a) * z * k]; }; quilt(t, fn, even(n), even(m), gingham, 1); t.add(cloth((u, v) => { const p = fn(u, 0); return [p[0] * (1.02 - v * .02), .682 + v * .024, p[2] * (1.02 - v * .02)]; }, n, 1, 1), INK.cream);
          for (const s of [-1, 1]) t.add(t.BALL, INK.cream, s * .062, 1.405, .082 * f, -.55, s * .5, s * .5, .068, .03, .016); // collar
          // apron: bib and skirt in one piece, hugging the front
          const W1 = y => y > 1.06 ? .105 + (1.3 - y) * .06 : y > .96 ? .12 + (1.06 - y) * .8 : .2 + (.96 - y) * .06;
          const apron = cloth((u, v) => { const y = .6 + v * .71, [x, z] = mix(TOP, y), X = (.5 - u) * 2 * W1(y) * f, q = Math.min(1, Math.abs(X) / (x * f * 1.05)); return [X, y, z * f * 1.05 * Math.sqrt(1 - q * q * .985) + .012]; }, t.few ? 10 : 16, t.few ? 8 : 13);
          t.paint(apron, 256, 384, (g, w, h) => { g.fillStyle = INK.leaf; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(190,240,170,.55)'; for (let y = 8; y < h; y += 22) for (let x = (y / 22 | 0) % 2 ? 6 : 18; x < w; x += 24) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } g.strokeStyle = INK.cream; g.lineWidth = 13; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = INK.red; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.arc(x, h, 17, 0, 7); g.fill(); } g.fillStyle = INK.cream; g.beginPath(); g.ellipse(w / 2, 82, 66, 44, 0, 0, 7); g.fill(); g.strokeStyle = INK.red; g.lineWidth = 5; g.stroke(); g.fillStyle = INK.red; g.font = 'bold 46px sans-serif'; g.textAlign = 'center'; g.fillText('SUKI', w / 2, 99, 104); }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          t.add(t.T.band, INK.dark, 0, .985, 0, 0, 0, 0, .208 * f, .034, .168 * f); for (const s of [-1, 1]) t.add(tape([[s * .1, 1.29, .158], [s * .105, 1.37, .115], [s * .09, 1.425, .05], [s * .075, 1.44, -.02], [s * .04, 1.425, -.085]].map(([x, y, z]) => [x * f, y, z * f]), .03, .008), INK.dark);
          // the big pocket, bulging with coins and sweets
          const pk = (k, c, y0, y1) => t.add(cloth((u, v) => { const a = (u - .5) * 2, e = Math.sqrt(Math.max(0, 1 - a * a)), y = y0 + (y1 - y0) * v; return [-a * (.165 + v * .01) * k * f, y, (.175 * f + e * (.05 + .03 * Math.sin(v * 2.6)) * k - a * a * .03)]; }, 12, 4), c); pk(1, '#3fb476', .73, .895); pk(1.03, INK.cream, .885, .91); pk(1.02, INK.red, .8, .812);
          const Z = .2 * f; t.add(t.SMOOTH, '#7a4a20', 0, .875, Z - .01, 0, 0, 0, .15, .022, .045);
          for (let i = 0; i < 11; i++) t.add(t.CYL, i % 3 ? INK.gold : '#dfe4e6', -.13 + i * .026, .908 + (i * 7 % 4) * .009, Z + .012 + (i % 2) * .012, 1.1 + (i % 3) * .25, 0, (i % 5 - 2) * .35, .022, .007, .022);
          const sweet = (x, y, z, c, a) => { const o = at(t, x, y, z, 0, 0, a); o.add(t.BALL, c, 0, 0, 0, 0, 0, 0, .025, .02, .02); for (const s of [-1, 1]) o.add(t.CONE, c, s * .033, 0, 0, 0, 0, s * 1.57, .017, .024, .012); }; for (const q of [[-.11, .945, Z, '#ff4f8b', .5], [-.035, .95, Z + .008, '#36b9e8', -.4], [.115, .94, Z, '#8a4fd0', .7], [.075, .935, Z + .02, '#ff7a2f', -.2]]) sweet(...q);
          for (const [x, a, c] of [[.03, -.15, INK.red], [-.075, .25, '#36c26b']]) { const o = at(t, x, .93, Z - .012, 0, 0, a); o.add(t.CYL, '#ffffff', 0, .03, 0, 0, 0, 0, .004, .09, .004); o.add(t.BALL, c, 0, .088, 0, 0, 0, 0, .03, .03, .013); o.add(t.BALL, '#ffffff', 0, .088, .005, 0, 0, 0, .015, .015, .012); }
        },
        calf(t) { t.add(t.T.band, INK.sun, 0, -.315, 0, 0, 0, 0, .073, .036, .073); t.add(t.T.band, '#f08a1f', 0, -.285, 0, 0, 0, 0, .0845, .012, .0845); },
        arm(t) { const R = [[-.16, .088], [-.13, .108], [-.05, .112], [.02, .096], [.065, .068], [.09, .0]]; quilt(t, (u, v) => { const a = u * 6.2832, [y, r] = R[Math.round(v * 5)]; return [Math.sin(a) * r, y, -Math.cos(a) * r]; }, even(t.few ? 10 : 16), even(5), gingham, 1); t.ring(INK.cream, .09, .012, 0, -.16, 0, Math.PI / 2); }
      },
      props: {
        body(t) {
          const f = t.f, Zb = -.2 * f - .02, S = t.k.off && t.k.off.clothes ? .9 : 1; // straps lie closer on a shop shirt
          // calculator clipped to the shoulder strap
          const c = at(t, -.17 * f, 1.14, .137 * f * S + .012, 0, .4, .05); c.add(t.BOX, '#31405c', 0, 0, 0, 0, 0, 0, .1, .15, .026); c.add(t.BOX, '#c6e6b0', 0, .045, .014, 0, 0, 0, .078, .034, .004); c.add(t.BOX, '#5b6b88', 0, .09, -.004, 0, 0, 0, .04, .05, .014); for (let i = 0; i < 12; i++) c.add(t.BOX, i === 11 ? INK.red : i % 4 === 3 ? INK.gold : '#f4f1ea', -.029 + (i % 4) * .0195, .012 - (i / 4 | 0) * .025, .0145, 0, 0, 0, .014, .017, .008);
          // the store: a wooden rack with an awning
          for (const s of [-1, 1]) { for (const z of [Zb, Zb - .14]) t.add(t.BOX, INK.wood, s * .29, 1.1, z, 0, 0, 0, .03, .66, .03); for (const y of [.79, 1.15, 1.4]) t.add(t.BOX, INK.wood2, s * .29, y, Zb - .07, 0, 0, 0, .024, .026, .14); }
          for (const [y, z, c] of [[1.41, Zb, INK.wood], [1.41, Zb - .14, INK.wood], [1.1, Zb, INK.wood2], [.79, Zb, INK.wood]]) t.add(t.BOX, c, 0, y, z, 0, 0, 0, .6, .03, .028); t.add(t.BOX, '#e0b377', 0, 1.13, Zb - .002, 0, 0, 0, .56, .56, .008); t.add(t.BOX, INK.wood, 0, .8, Zb - .075, 0, 0, 0, .61, .02, .17);
          const a = at(t, 0, 1.455, Zb - .09, .0 - .36, 0, 0); for (let i = 0; i < 9; i++) { const c = i % 2 ? '#ffffff' : INK.red, x = -.308 + i * .077; a.add(t.BOX, c, x, 0, 0, 0, 0, 0, .077, .016, .29); a.add(t.CYL, c, x, -.004, -.145, Math.PI / 2 - .36, 0, 0, .0385, .014, .045); }
          // strips of sachets, like her store window
          const P = [], U = [], N = [], X = 5, G = ['#e23b6d', '#1e9bd7', '#2fa84f', '#f28c1c', '#7b46c2', '#e8c21a', '#12a59a', '#d9342b'], T_ = ['SABON', 'KAPE', 'TOYO', 'SUKA', 'GATAS', 'ASIN', 'MANI', 'PATIS', 'ASUKAL', 'POLVO'];
          for (let i = 0; i < X; i++) { const s = cloth((u, v) => [-.215 + i * .1075 + (u - .5) * .1, .93 + v * .45, Zb - .158 - Math.abs(Math.sin(v * 5 * Math.PI)) * .016 * Math.sin(u * Math.PI) - .012 * Math.sin(i * 2 + v * 3)], 2, t.few ? 5 : 15).toNonIndexed(), q = s.attributes; P.push(...q.position.array); N.push(...q.normal.array); for (let k = 0; k < q.uv.count; k++) U.push((i + q.uv.getX(k)) / X, q.uv.getY(k)); }
          const g9 = new THREE.BufferGeometry(); g9.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g9.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g9.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
          t.paint(g9, 512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const a = w / X, b = h / 5; for (let i = 0; i < X; i++) for (let j = 0; j < 5; j++) { const c = G[(i * 3 + 1) % 8], d = G[(i * 3 + 4) % 8], x = i * a + 3, y = j * b; if (j === 4 && i % 3 === 1) continue; g.fillStyle = c; g.fillRect(x, y + 2, a - 6, b - 4); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y + 2, a - 6, 9); g.fillRect(x, y + b - 11, a - 6, 9); g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 4; k < a - 8; k += 7) { g.fillRect(x + k, y + 2, 2, 9); g.fillRect(x + k, y + b - 11, 2, 9); } g.fillStyle = '#fffdf0'; g.beginPath(); g.ellipse(x + a / 2 - 3, y + b * .42, a * .43, b * .2, -.12, 0, 7); g.fill(); g.fillStyle = c; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(T_[(i * 2 + (i > 2 ? 3 : 0)) % 10], x + a / 2 - 3, y + b * .42 + 8, a - 20); g.fillStyle = d; g.beginPath(); g.arc(x + a * .68, y + b * .74, 9, 0, 7); g.fill(); g.fillStyle = '#ffe27a'; g.fillRect(x + 12, y + b * .7, 32, 7); } }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1, cut: 1 });
          t.rod('#cfd6da', -.3, 1.385, Zb - .155, .3, 1.385, Zb - .155, .006);
          // puffy bags of chips on the shelf, two more hanging at the sides
          const chips = (x, y, z, c, d, rz, ry = 0, k = 1) => { const o = at(t, x, y, z, 0, ry, rz); o.M.scale(new THREE.Vector3(k, k, k)); o.add(t.BALL, c, 0, 0, 0, 0, 0, 0, .066, .088, .038); for (const s of [-1, 1]) o.add(t.BOX, d, 0, s * .083, 0, 0, 0, 0, .115, .02, .008); o.add(t.LOWM, '#fffdf0', 0, .01, -.026, 0, 0, 0, .04, .034, .018); o.add(t.LOWM, d, .0, .006, -.036, 0, 0, 0, .024, .018, .012); };
          for (const [i, c, d] of [[0, '#ff8a1f', '#d9342b'], [1, '#36b04f', '#ffd23f'], [2, '#e23b6d', '#7b46c2'], [3, '#1e9bd7', '#ffd23f']]) chips(-.205 + i * .137, .905, Zb - .09, c, d, (i % 2 - .5) * .14, 0, .92);
          for (const s of [-1, 1]) { t.rod('#cfd6da', s * .305, 1.385, Zb - .07, s * .352, 1.345, Zb - .07, .005); t.rod('#fff6df', s * .35, 1.35, Zb - .07, s * .352, 1.24, Zb - .07, .003); chips(s * .353, 1.15, Zb - .07, s > 0 ? '#ffd23f' : '#d9342b', s > 0 ? '#d9342b' : '#ffd23f', s * .06, -s * 1.1, 1.05); chips(s * .345, .965, Zb - .075, s > 0 ? '#36b04f' : '#7b46c2', s > 0 ? '#fff6df' : '#ffc531', -s * .05, -s * 1.1, .95); }
          const sg = new THREE.PlaneGeometry(.52, .125); t.add(t.BOX, INK.wood2, 0, .795, Zb - .168, 0, 0, 0, .55, .15, .014); t.paint(sg, 512, 128, (g, w, h) => { g.fillStyle = '#fff6df'; g.fillRect(0, 0, w, h); g.strokeStyle = INK.red; g.lineWidth = 8; g.strokeRect(7, 7, w - 14, h - 14); g.textAlign = 'center'; g.fillStyle = INK.red; g.font = 'bold 60px sans-serif'; g.fillText('UTANG?', 134, 85, 212); g.fillStyle = '#14406e'; g.fillText('BUKAS NA!', 376, 85, 236); }, 0, .795, Zb - .1775, 0, 0, 0);
          // shoulder straps
          for (const s of [-1, 1]) t.add(tape([[s * .15, 1.39, -.21], [s * .155, 1.43, -.09], [s * .155, 1.424, .0], [s * .158, 1.38, .09], [s * .162, 1.3, .135], [s * .17, 1.18, .125], [s * .18, 1.09, .1], [s * .2, 1.01, .02], [s * .2, .98, -.1], [s * .2, .96, -.21]].map(([x, y, z]) => [x * f * (y < 1.15 ? S : 1), y, z * f * (Math.abs(z) < .14 ? S : 1)]), .036, .012), '#7a4425');
        },
        calf(t) { // chunky rubber clogs
          const s = t.BALL; t.ring(INK.sun, .064, .01, 0, -.3, 0, Math.PI / 2); t.add(s, t.k.skin, 0, -.365, .0, 0, 0, 0, .046, .05, .075); t.add(s, '#1aa6a0', 0, -.4, .05, 0, 0, 0, .072, .027, .155); t.add(t.SMOOTH, '#25c4ba', 0, -.368, .1, .1, 0, 0, .068, .054, .1); t.ring('#25c4ba', .06, .013, 0, -.36, .015, 1.2, 0, 0, 1, 1.25, 1); if (!t.few) for (let i = 0; i < 5; i++) t.add(t.LOW, '#0c6f6b', (i % 3 - 1) * .026 + (i > 2 ? .013 : 0), -.318 - (i > 2 ? .012 : 0), .1 + (i > 2 ? .034 : 0), 0, 0, 0, .007, .006, .007); t.add(t.LOWM, INK.sun, t.side < 0 ? -.058 : .058, -.362, .02, 0, 0, 0, .012, .014, .014);
        },
        hang(t) { // the credit notebook
          const ox = -.055; t.add(t.BOX, '#fffaf0', ox, -.135, 0, 0, 0, 0, .19, .25, .024); t.add(t.BOX, '#8f1f22', ox - .099, -.135, 0, 0, 0, 0, .014, .262, .034); for (const s of [-1, 1]) t.add(t.BOX, INK.red, ox, -.135, s * .0135, 0, 0, 0, .202, .262, .005);
          const P = [], U = [], N = []; for (const s of [-1, 1]) { const q = new THREE.PlaneGeometry(.196, .256).toNonIndexed(); if (s > 0) q.rotateY(Math.PI); q.translate(ox, -.135, -s * .0172); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); U.push(...q.attributes.uv.array); }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
          t.paint(g, 256, 334, (g, w, h) => { g.fillStyle = INK.red; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,10,20,.35)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 67) % w, (i * 101) % h, 6, 0, 7); g.fill(); } g.fillStyle = '#fffaf0'; g.fillRect(14, 84, w - 28, 120); g.strokeStyle = '#14406e'; g.lineWidth = 5; g.strokeRect(21, 91, w - 42, 106); g.textAlign = 'center'; g.fillStyle = '#14203a'; g.font = 'bold 42px sans-serif'; g.fillText('LISTAHAN', w / 2, 146, w - 56); g.fillStyle = INK.red; g.font = 'bold 28px sans-serif'; g.fillText('ng utang', w / 2, 182); g.strokeStyle = '#ffc531'; g.lineWidth = 7; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#ffc531'; g.font = 'bold 70px sans-serif'; g.fillText('₱', w / 2, 284); });
          t.rope('#fff6df', [[.035, -.02, .0], [.066, -.1, .012], [.072, -.19, .012]], .003); t.rod('#1e6fd0', .072, -.19, .012, .078, -.3, .014, .0075); t.rod('#ffffff', .078, -.3, .014, .079, -.325, .0145, .006, .002);
        }
      }
    };
  })();
  // Neneng, champion of every street game: big star tee knotted at the side, cycling shorts, odd socks, a frog backpack with jump rope and pinwheel, and the tumbang-preso can on a string
  W.neneng = (() => {
    const P = Math.PI, SUN = '#ffd42e', PINK = '#ff3f8e', TEAL = '#12b5b0', PLUM = '#6a35b8', FROG = '#4cb944', FROG2 = '#c9ef8a';
    // flat piece of paper seen from both sides; pts are triangles
    const sheet = pts => { const a = []; for (const [p, q, r] of pts) a.push(...p, ...q, ...r, ...p, ...r, ...q); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; };
    const star = (g, x, y, r, c, rot = 0) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * P / 5 - P / 2, q = i % 2 ? r * .46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
    const solidStar = r => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * P / 5 + P / 2, q = i % 2 ? r * .46 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: .008, bevelEnabled: false }); };
    const butterfly = (t, c, c2, x, y, z, ry, rz, s) => { const g = [Math.cos(rz), Math.sin(rz)], cy = Math.cos(ry), sy = Math.sin(ry); for (const q of [-1, 1]) for (const [u, v, a, b, col] of [[.55, .32, .55, .42, c], [.42, -.34, .38, .32, c2]]) { const X = (q * u * g[0] - v * g[1]) * s, Y = (q * u * g[1] + v * g[0]) * s; t.add(t.LOWM, col, x + X * cy, y + Y, z + X * sy, 0, ry, rz + q * .5, a * s, b * s, .13 * s); } t.add(t.LOW, '#3a1d4a', x, y, z + (Math.abs(ry) > 2 ? -1 : 1) * .004, 0, ry, rz, .1 * s, .55 * s, .2 * s); };
    return {
      look: { top: SUN, bot: PLUM, trim: PINK, kind: 'bike', sleeve: 1, shoes: 'own', hs: 'short', hair: '#2a1712', s: .9, face: { smile: 1.25, teeth: 1, cheek: '#f08a7a', brow: .8, browy: .012, tilt: .06, jaw: .94, nose: .85 } },
      hair: {
        body(t) {
          const H = '#2a1712';
          for (const s of [-1, 1]) { t.add(t.BOX, '#1d1216', s * .055, 1.6475, .154, 0, -s * .3, 0, .04, .007, .01); t.add(t.BOX, '#1d1216', s * .081, 1.6425, .147, 0, -s * .6, -s * .55, .022, .007, .01); t.add(t.BOX, '#1d1216', s * .094, 1.644, .139, 0, -s * .6, s * .75, .018, .006, .008); } // lashes
          t.add(t.SMOOTH, H, 0, 1.6, -.08, 0, 0, 0, .143, .12, .1);
          for (const s of [-1, 1]) t.add(t.BALL, H, s * .143, 1.6, .035, 0, 0, s * .1, .017, .085, .03);
          // fountain of a ponytail, high on the left
          t.add(t.BALL, H, -.1, 1.785, -.07, 0, 0, .7, .07, .06, .07);
          for (let i = 0; i < 9; i++) { const a = i * .698; t.add(t.LOWM, i % 2 ? '#ff7db4' : PINK, -.137 - Math.sin(a) * .03, 1.8 + Math.sin(a) * .03, -.075 + Math.cos(a) * .046, 0, 0, 0, .025); }
          for (const [x, y, z, r, l, q] of [[-.19, 1.805, -.08, .05, .062, 1.3], [-.25, 1.775, -.085, .056, .07, .9], [-.3, 1.715, -.09, .058, .075, .4], [-.325, 1.64, -.09, .053, .075, .1], [-.33, 1.565, -.085, .042, .07, -.1], [-.318, 1.5, -.08, .027, .06, -.3]]) t.add(t.BALL, H, x, y, z, 0, 0, q, r * 1.04, l, r * 1.04);
          t.add(t.BALL, TEAL, -.322, 1.528, -.08, 0, 0, -.25, .039, .018, .039);
          t.add(t.BALL, H, -.375, 1.63, -.08, 0, 0, .5, .018, .075, .02); t.add(t.BALL, H, -.28, 1.5, -.1, 0, 0, -.5, .016, .06, .018);
          // butterfly clips
          butterfly(t, '#5ad1ff', '#d7f4ff', .105, 1.755, .115, .5, -.5, .05); butterfly(t, '#ff8fc0', '#ffe0ee', -.118, 1.72, .105, -.55, .5, .046);
          butterfly(t, '#ffd42e', '#ff8a2e', .07, 1.73, -.2, P, .2, .055); butterfly(t, '#5ad1ff', '#d7f4ff', -.04, 1.66, -.206, P, -.25, .045);
        }
      },
      clothes: {
        body(t) {
          // the big tee: hem climbs to a knot on the left hip
          const ys = [.235, .228, .22, .213, .208, .208, .212, .216, .213, .138], g = t.turn(ys.map((r, i) => [r, .8 + i * .0689]), t.few ? 14 : 24), p = g.attributes.position;
          for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = Math.max(0, (1.06 - y) / .26); p.setY(i, y - w * (x / .23) * .075); if (x < 0) p.setX(i, x * (1 - w * .1)); } g.computeVertexNormals();
          t.paint(g, 512, 512, (c, w, h) => {
            c.fillStyle = SUN; c.fillRect(0, 0, w, h);
            c.fillStyle = TEAL; c.fillRect(0, 0, w, 40); c.fillStyle = '#fff'; c.fillRect(0, 40, w, 8);
            c.fillStyle = '#fff'; c.fillRect(0, 316, w, 84); c.fillStyle = PINK; c.fillRect(0, 326, w, 26); c.fillStyle = TEAL; c.fillRect(0, 364, w, 26); c.fillStyle = PINK; c.fillRect(0, 486, w, 26);
            for (let i = 0; i < 16; i++) star(c, (i * 64 + (i % 2) * 20) % w, [90, 150, 215, 275][(i * 3) % 4], 15, [PINK, '#fff', TEAL][i % 3], i);
            for (let i = 0; i < 9; i++) star(c, i * 57 + 20, 442, 18, [PINK, '#fff', TEAL][i % 3], i * .6);
            c.fillStyle = SUN; c.beginPath(); c.arc(w / 2, 200, 84, 0, 7); c.fill(); star(c, w / 2, 200, 88, '#fff'); star(c, w / 2, 200, 74, PINK);
          }, 0, 0, 0, 0, 0, 0, t.f, 1, t.f * .73, { both: 1 });
          const k = -.198 * t.f; // the knot and its two ears
          t.add(t.BALL, PINK, k, .9, .07, 0, 0, .3, .036, .034, .036);
          for (const [x, y, z, a, b] of [[-.03, -.062, .02, -.35, 0], [-.052, -.038, -.045, -.8, .4]]) { t.add(t.BALL, SUN, k + x, .9 + y, .07 + z, b, 0, a, .024, .062, .034); t.add(t.BALL, PINK, k + x * 1.75, .9 + y * 1.75, .07 + z * 1.6, b, 0, a, .024, .016, .034); }
          if (!t.few) for (const a of [.3, .9, 1.4]) t.rod('#e0a912', k + .01, .9 + .02, .08, k + .06 + .05 * a, .96 + .02 * a, .15 - a * .01, .004, .001);
          // medal made of a bottle cap
          for (const s of [-1, 1]) t.rod(s < 0 ? TEAL : PLUM, s * .085, 1.4, .088, s * .012, 1.255, .168, .0095);
          t.add(t.CYL, '#f0a81c', 0, 1.215, .17, P / 2, 0, 0, .052, .014, .052); t.add(t.CYL, '#ffe27a', 0, 1.215, .176, P / 2, 0, 0, .04, .012, .04); t.add(solidStar(.032), '#e8332f', 0, 1.215, .182, 0, 0, 0);
        },
        arm(t) { t.add(t.T.slv, SUN, 0, .004, 0, 0, 0, 0, 1.28, 1.42, 1.28); t.add(t.T.band, '#ffffff', 0, -.165, 0, 0, 0, 0, .112, .014, .112); t.add(t.T.band, PINK, 0, -.19, 0, 0, 0, 0, .113, .034, .113); }
      },
      props: {
        thigh(t) { t.add(t.T.thigh, t.k.bot, 0, 0, 0, 0, 0, 0, 1.12, .8, 1.14); t.add(t.T.band, PINK, 0, -.325, 0, 0, 0, 0, .0885, .03, .09); const s = Math.sign(t.side); t.add(t.BOX, '#fff6e0', s * .1, -.16, 0, 0, 0, s * .05, .012, .28, .022); },
        calf(t) {
          const L = t.side < 0, A = L ? '#ffffff' : TEAL, B = L ? PINK : SUN;
          // one long striped sock, one short dotted one
          if (L) { t.add(t.T.calf, A, 0, -.012, 0, 0, 0, 0, 1.13, .96, 1.13); for (let i = 0; i < 5; i++) { const y = -.07 - i * .056, r = [.083, .084, .08, .0715, .063][i]; t.add(t.T.band, B, 0, y, 0, 0, 0, 0, r, .028, r); } }
          else { t.add(t.turn([[.056, -.36], [.058, -.27], [.071, -.215], [.079, -.19], [.07, -.18]]), A, 0, 0, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = -.2 - i * .008; t.add(t.LOW, B, Math.sin(a) * .07, y, Math.cos(a) * .07, 0, 0, 0, .013); } t.add(t.T.band, B, 0, -.188, 0, 0, 0, 0, .08, .016, .08); }
          // plaster on the knee
          if (!L) { for (const s of [-1, 1]) t.add(t.BOX, '#ffe2c4', 0, -.03, .0685, .05, 0, s * .7, .024, .084, .01); t.add(t.BOX, PINK, 0, -.03, .0755, .05, 0, .7, .022, .024, .006); }
          // canvas sneakers
          const S = L ? '#e8332f' : '#2c7be5';
          t.add(t.BALL, S, 0, -.365, .045, 0, 0, 0, .067, .05, .136); t.add(t.CYL, S, 0, -.325, -.008, 0, 0, 0, .062, .07, .066); t.add(t.BALL, '#ffffff', 0, -.378, .128, 0, 0, 0, .058, .038, .062); t.add(t.BALL, '#eadfc6', 0, -.402, .048, 0, 0, 0, .075, .02, .151);
          for (let i = 0; i < 3; i++) t.add(t.BOX, '#ffffff', 0, -.314 - i * .014, .062 + i * .02, .6, 0, 0, .058, .01, .01); t.add(t.BALL, '#ffffff', 0, -.34, -.072, 0, 0, 0, .02, .022, .008);
        },
        fore(t) { const c = t.side < 0 ? [PINK, TEAL, SUN, '#fff6e0'] : [TEAL, '#ff8a2e']; c.forEach((q, i) => t.add(t.T.band, q, 0, -.168 - i * .0165, 0, 0, 0, 0, .0455 - i * .0012, .0135, .0455 - i * .0012)); },
        body(t) {
          t.add(t.T.hip, t.k.bot, 0, 0, 0, 0, 0, 0, t.f * 1.07, 1, t.d * 1.18);
          // the frog backpack
          const z = -.235; for (const s of [-1, 1]) { t.rope(PINK, [[s * .1, 1.3, z + .05], [s * .125, 1.402, -.075], [s * .13, 1.41, .02], [s * .145, 1.33, .135], [s * .165, 1.13, .14], [s * .195, 1.02, .05], [s * .15, .99, z + .07]], .017); t.add(t.BOX, SUN, s * .156, 1.2, .156, 0, 0, s * .1, .05, .03, .012); }
          t.add(t.SMOOTH, FROG, 0, 1.14, z, 0, 0, 0, .168, .175, .1); t.add(t.SMOOTH, FROG2, 0, 1.075, z - .03, 0, 0, 0, .135, .1, .1); t.add(t.BOX, '#2e8a34', 0, 1.0, z, 0, 0, 0, .2, .02, .1);
          for (const s of [-1, 1]) { t.add(t.BALL, FROG, s * .085, 1.3, z, 0, 0, 0, .06, .062, .058); t.add(t.BALL, '#ffffff', s * .088, 1.308, z - .03, 0, 0, 0, .044, .046, .038); t.add(t.BALL, '#241318', s * .084, 1.305, z - .058, 0, 0, 0, .024, .028, .014); t.add(t.LOW, '#ffffff', s * .084 + .009, 1.317, z - .071, 0, 0, 0, .008); t.add(t.BALL, '#ff8fb0', s * .115, 1.165, z - .073, 0, s * .5, 0, .026, .018, .012); t.add(t.BALL, FROG, s * .15, 1.0, z - .03, 0, 0, s * .6, .035, .05, .04); }
          t.ring('#1f5a2a', .085, .009, 0, 1.235, z - .09, .22, 0, P + .45, 1, .9, 1, P - .9); for (const s of [-1, 1]) t.add(t.LOW, '#1f5a2a', s * .016, 1.225, z - .101, 0, 0, 0, .006);
          // jump rope coiled on its side
          for (let i = 0; i < 3; i++) t.ring(i % 2 ? '#ffffff' : '#e8332f', .085 + i * .006, .0115, -.165 - i * .004, 1.0 - i * .012, z - .07 - i * .016, 0, .25, .1 - i * .12, .82, 1.15, 1);
          t.add(t.BOX, PINK, -.15, 1.095, z - .085, 0, 0, .15, .03, .05, .07);
          for (const [x, r] of [[-.125, .2], [-.215, -.15]]) { t.rod('#e8332f', x, .9, z - .1, x + r * .1, .83, z - .1, .01); t.rod('#f0b45a', x + r * .1, .84, z - .1, x + r * .28, .745, z - .1, .017, .021); t.add(t.LOWM, SUN, x + r * .28, .745, z - .1, 0, 0, 0, .023); }
          // paper pinwheel
          const X = .2, Y = 1.56, Z = z - .075, R = .15; t.rod('#fff6e0', .1, 1.14, z - .03, X, Y, Z + .018, .0085); t.rod('#e8332f', .135, 1.28, z - .04, .15, 1.345, z - .045, .0098);
          for (let i = 0; i < 4; i++) { const c = [[PINK, '#ffb3d2'], [SUN, '#fff3b0'], [TEAL, '#b0efe8'], ['#ff7a2e', '#ffd0ac']][i], a = i * P / 2 + .25; t.add(sheet([[[0, 0, .004], [R * .95, 0, 0], [R * .62, R * .62, .03]], [[0, 0, .004], [R * .62, R * .62, .03], [R * .3, R * .34, .05]]]), c[0], X, Y, Z, 0, 0, a); t.add(sheet([[[0, 0, .03], [R * .62, R * .62, .032], [R * .12, R * .6, .035]]]), c[1], X, Y, Z, 0, 0, a); }
          t.add(t.BALL, '#e8332f', X, Y, Z - .034, 0, 0, 0, .02, .02, .014);
        },
        hang(t) { // the can everybody throws slippers at
          t.ring('#fff6e0', .02, .005, 0, -.005, 0, 0, P / 2, 0); for (const s of [-1, 1]) t.rod('#fff6e0', 0, -.02, 0, s * .068, -.19, 0, .005);
          t.add(t.CYL, '#c8d2d6', 0, -.285, 0, 0, 0, 0, .078, .19, .078); t.add(t.CYL, '#e8332f', 0, -.285, 0, 0, 0, 0, .0815, .115, .0815); for (const y of [-.34, -.23]) t.add(t.CYL, SUN, 0, y, 0, 0, 0, 0, .083, .014, .083);
          for (const y of [-.376, -.192]) t.ring('#eef3f4', .077, .007, 0, y, 0, P / 2, 0, 0); t.add(t.CYL, '#4a5358', 0, -.189, 0, 0, 0, 0, .068, .004, .068);
          t.add(t.CYL, '#dfe7ea', 0, -.155, -.075, 1.15, 0, 0, .066, .006, .066);
          for (const a of [0, P]) { const s = a ? 1 : -1; t.add(t.BALL, '#ffffff', 0, -.285, s * .078, 0, 0, 0, .046, .036, .01); t.add(t.BALL, '#2c7be5', -.006, -.285, s * .085, 0, 0, 0, .026, .015, .007); t.add(t.CONE, '#2c7be5', .03, -.285, s * .085, 0, 0, P / 2, .014, .02, .005); }
        }
      }
    };
  })();
  // Paolo, computer shop champion: black hoodie with a glowing circuit print, spiky two-tone hair, big headset, baggy cargo pants, a rainbow keyboard on his back and a controller swinging by its cord
  W.paolo = (() => {
    const P = Math.PI, INK = '#15131d', NEON = '#25f0e0', MAG = '#ff3bc8', BLUE = '#2f8dff', CARGO = '#5a60a6', CARGO2 = '#3c4079', SOLE = '#d6d3ea', HAIR = '#17131c';
    const glow = (m, k) => { m.material.emissive.set('#ffffff'); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = k; return m; };
    const hue = h => '#' + new THREE.Color().setHSL(h, 1, .56).getHexString();
    return {
      look: { top: INK, bot: CARGO, trim: NEON, kind: 'pants', sleeve: 2, shoes: 'own', hs: 'short', hair: HAIR, s: 1.02, fat: .95, face: { lid: '#a5704a', brow: 1.3, browy: -.006, tilt: -.05, smile: .85, nose: .95, jaw: .97 } },
      tailAt: [.235, .97, -.235],
      hair: {
        body(t) {
          // tired, but the hair is awake
          const sp = (x, y, z, dx, dy, dz, l, r, c) => { const k = l / Math.hypot(dx, dy, dz); if (t.k.hat && Math.max(y, y + dy * k) > 1.72) return; const a = [x, y, z], m = [x + dx * k * .36, Math.min(1.84, y + dy * k * .36), z + dz * k * .36], e = [x + dx * k, Math.min(1.868, y + dy * k), z + dz * k]; t.rod(HAIR, ...a, ...m, r, r * .75); t.rod(c, ...m, ...e, r * .76, .002); };
          for (const q of [-1, 1]) { t.add(t.BALL, '#a5704a', q * .057, 1.6385, .1395, 0, 0, 0, .031, .0135, .0195); t.add(t.BALL, '#b27c5c', q * .057, 1.604, .145, 0, q * -.3, q * .1, .026, .006, .008); } // heavy lids, bags under the eyes
          t.add(t.SMOOTH, HAIR, 0, 1.61, -.075, 0, 0, 0, .148, .11, .1); t.add(t.BALL, HAIR, 0, 1.7, -.11, 0, 0, 0, .15, .13, .11);
          // blue on top in layers, cut short and black below
          const fan = (n, c, R, l, z, dz, r, y0, col) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) * 2 - 1) * c, x = Math.sin(a), y = Math.cos(a); sp(x * R, y0 + y * R * .9, z, x * 1.2, y * .62 + .06, dz - .3 * Math.max(0, y), l * (i % 2 ? .84 : 1.08), r, col); } };
          fan(t.few ? 7 : 9, 1.8, .1, .215, -.05, -.22, .06, 1.7, BLUE); fan(t.few ? 5 : 6, 1.55, .085, .19, -.12, -.3, .058, 1.68, '#66bcff'); fan(5, 1.5, .07, .15, -.165, -.45, .05, 1.655, BLUE);
          for (const [x, y, z, dx, dy, dz, l] of [[-.08, 1.79, .06, -.9, .5, .7, .14], [-.03, 1.8, .07, -.35, .35, 1, .15], [.03, 1.8, .07, .35, .4, 1, .14], [.08, 1.78, .06, .8, .25, .9, .13], [-.045, 1.77, .11, -.35, -.55, .6, .1], [.03, 1.775, .115, .1, -.6, .55, .105], [.095, 1.75, .09, .5, -.7, .5, .09], [-.1, 1.75, .085, -.5, -.7, .45, .09]]) sp(x, y, z, dx, dy, dz, l, .043, BLUE);
        }
      },
      clothes: {
        body(t) {
          const g = t.turn([.186, .212, .219, .217, .217, .219, .221, .221, .213, .135].map((r, i) => [r, .84 + i * .0644]), t.few ? 14 : 24);
          glow(t.paint(g, 1024, 512, (c, w, h) => {
            c.fillStyle = INK; c.fillRect(0, 0, w, h); c.fillStyle = '#262233'; c.fillRect(0, h - 44, w, 44); c.fillStyle = INK; for (let x = 0; x < w; x += 12) c.fillRect(x, h - 44, 4, 44);
            // circuit traces with solder dots
            const tr = (pts, col, lw = 7) => { c.lineJoin = 'round'; for (const [l, a] of [[lw + 9, .22], [lw, 1]]) { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = l; c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); } c.globalAlpha = 1; const [x, y] = pts[pts.length - 1]; c.fillStyle = INK; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); };
            for (const s of [-1, 1]) for (const o of [0, w]) { const X = x => o + s * x; tr([[X(20), 90], [X(20), 180], [X(60), 220], [X(60), 400]], NEON); tr([[X(50), 90], [X(50), 150], [X(110), 210], [X(110), 330]], MAG); tr([[X(85), 90], [X(85), 130], [X(160), 205], [X(160), 430]], NEON); tr([[X(200), 448], [X(200), 300], [X(240), 260], [X(240), 180]], MAG); tr([[X(290), 448], [X(290), 370], [X(262), 340], [X(262), 300]], NEON, 5); tr([[X(310), 90], [X(310), 190], [X(286), 214], [X(286), 250]], NEON, 5); }
            const M = w / 2; c.strokeStyle = '#4a4463'; c.lineWidth = 6; c.beginPath(); c.moveTo(M - 74, 336); c.lineTo(M + 74, 336); c.lineTo(M + 122, 452); c.lineTo(M - 122, 452); c.closePath(); c.fillStyle = '#1e1a2a'; c.fill(); c.stroke(); // pouch pocket
            for (const s of [-1, 1]) tr([[M + s * 76, 338], [M + s * 120, 446]], MAG, 5);
            c.textAlign = 'center'; c.font = '900 96px "Arial Black",Impact,sans-serif'; for (const [dx, col] of [[-5, MAG], [5, NEON], [0, '#ffffff']]) { c.fillStyle = col; c.fillText('GG', M - 84, 196 + dx * .4); if (dx) c.fillText('GG', M - 84 + dx, 196); }
            c.font = 'bold 24px "Courier New",monospace'; c.fillStyle = NEON; c.fillText('ISA PA, BOSS!', M, 408);
            ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'].forEach((q, j) => [...q].forEach((v, i) => { if (+v) { c.fillStyle = j < 2 && i < 3 ? '#ffb0ea' : MAG; c.fillRect(M + 62 + i * 9, 262 + j * 9, 9, 9); } })); // last life
          }, 0, 0, 0, 0, 0, 0, t.f, 1, t.f * .745, { both: 1 }), .75);
          // the hood lies open behind his neck
          t.add(new THREE.TorusGeometry(.118, .042, 7, t.few ? 12 : 20), '#1f1b2b', 0, 1.405, -.022, P / 2 - .25, 0, 0, 1.12, 1, 1); t.add(t.SMOOTH, '#1f1b2b', 0, 1.385, -.14, .5, 0, 0, .15, .088, .062); t.add(t.BALL, NEON, 0, 1.43, -.112, .35, 0, 0, .1, .03, .05);
          for (const s of [-1, 1]) { t.rod(NEON, s * .05, 1.372, .128, s * .058, 1.245, .163, .0065); t.rod('#ffffff', s * .058, 1.245, .163, s * .059, 1.22, .164, .0085); }
        },
        arm(t) { t.add(t.turn([[0, .078], [.07, .045], [.087, -.04], [.086, -.2], [.08, -.28], [0, -.32]]), INK, 0, 0, 0); const s = Math.sign(t.side); for (const [y, c] of [[-.1, MAG], [-.135, NEON]]) t.add(t.T.band, c, 0, y, 0, 0, 0, 0, .0895, .014, .0895); t.add(t.BOX, NEON, s * .0855, -.215, 0, 0, 0, 0, .008, .12, .016); },
        fore(t) { t.add(t.turn([[0, .04], [.078, 0], [.083, -.08], [.078, -.16], [.05, -.185]]), INK, 0, 0, 0); t.add(t.T.band, '#2c2740', 0, -.186, 0, 0, 0, 0, .053, .03, .053); t.add(t.BOX, NEON, Math.sign(t.side) * .081, -.07, 0, 0, 0, 0, .008, .13, .016); },
        thigh(t) {
          const s = Math.sign(t.side), f = t.f; t.add(t.turn([[.1, .05], [.13, -.03], [.137, -.18], [.132, -.33], [.126, -.43], [0, -.47]]), CARGO, 0, 0, 0, 0, 0, 0, f, 1, f);
          t.add(t.BOX, MAG, s * .131 * f, -.17, .035, 0, 0, s * .01, .012, .36, .022); // glowing seam
          t.add(t.BOX, CARGO2, s * .125 * f, -.25, -.035, 0, 0, 0, .05, .15, .12); t.add(t.BOX, CARGO, s * .13 * f, -.185, -.035, 0, 0, 0, .052, .042, .13); t.add(t.BOX, NEON, s * .158 * f, -.192, -.035, 0, 0, 0, .005, .016, .03);
        },
        calf(t) { const s = Math.sign(t.side); t.add(t.turn([[0, .06], [.126, .0], [.132, -.1], [.124, -.2], [.098, -.27], [.07, -.3], [.06, -.3]]), CARGO, 0, 0, 0); t.add(t.T.band, CARGO2, 0, -.285, 0, 0, 0, 0, .083, .034, .083); t.add(t.BOX, MAG, s * .129, -.1, .02, 0, 0, s * -.03, .012, .19, .022); for (const y of [-.03, -.2]) t.add(t.T.band, CARGO2, 0, y, 0, y > -.1 ? .1 : -.08, 0, 0, y > -.1 ? .1315 : .1265, .01, y > -.1 ? .1315 : .1265); }
      },
      props: {
        calf(t) { // chunky sneakers
          const s = Math.sign(t.side), K = '#f4f4fb'; t.add(t.CYL, '#2a2640', 0, -.315, -.005, 0, 0, 0, .066, .06, .07); t.add(t.SMOOTH, K, 0, -.352, .05, 0, 0, 0, .08, .058, .145); t.add(t.BALL, INK, 0, -.345, -.035, 0, 0, 0, .083, .05, .07); t.add(t.BALL, NEON, 0, -.3, .035, .55, 0, 0, .04, .04, .06);
          t.add(t.CYL, SOLE, 0, -.397, -.03, 0, 0, 0, .09, .046, .085); t.add(t.CYL, SOLE, 0, -.397, .12, 0, 0, 0, .09, .046, .09); t.add(t.BOX, SOLE, 0, -.397, .045, 0, 0, 0, .172, .046, .15); for (const [z, r] of [[-.03, .0925], [.12, .0925]]) t.add(t.CYL, MAG, 0, -.398, z, 0, 0, 0, r, .013, r * .98); t.add(t.BOX, MAG, 0, -.398, .045, 0, 0, 0, .1775, .013, .15);
          for (let i = 0; i < 3; i++) t.add(t.BOX, MAG, 0, -.298 - i * .011, .075 + i * .022, .5, 0, 0, .062, .009, .01); t.add(t.BOX, NEON, s * .077, -.35, .045, 0, s * .0, .5, .014, .022, .075);
        },
        fore(t) { // fingerless gloves
          t.add(t.BALL, '#3b2a63', 0, -.256, 0, 0, 0, 0, .0405, .045, .031); t.add(t.T.band, MAG, 0, -.218, 0, 0, 0, 0, .0425, .026, .0425); if (!t.few) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) t.add(t.LOW, NEON, -.018 + i * .018, -.272, q * .028, 0, 0, 0, .006, .009, .005);
        },
        body(t) {
          // headset
          t.add(new THREE.TorusGeometry(.183, .0185, 7, t.few ? 12 : 20, P), '#2b2740', 0, 1.662, -.012, 0, 0, 0, 1, 1, 1.7); t.add(new THREE.TorusGeometry(.198, .006, 4, t.few ? 12 : 20, P * .8), NEON, 0, 1.662, -.012, 0, 0, P * .1, 1, 1, 1.2);
          for (const s of [-1, 1]) { t.add(t.CYL, '#2b2740', s * .168, 1.622, -.008, 0, 0, P / 2, .07, .05, .062); t.add(t.CYL, NEON, s * .194, 1.622, -.008, 0, 0, P / 2, .056, .012, .05); t.add(t.CYL, '#2b2740', s * .199, 1.622, -.008, 0, 0, P / 2, .038, .012, .034); t.add(t.CYL, MAG, s * .204, 1.622, -.008, 0, 0, P / 2, .018, .01, .016); }
          t.rope('#2b2740', [[-.185, 1.585, .03], [-.16, 1.525, .115], [-.1, 1.497, .172], [-.045, 1.497, .196]], .0075); t.add(t.BALL, MAG, -.036, 1.499, .2, 0, 0, 0, .021, .017, .016);
          // the champion's keyboard, strapped on corner to corner
          const A = -.6, C = Math.cos(A), S = Math.sin(A), cx = -.01, cy = 1.13, z = -.225, at = (u, v) => [cx + u * C - v * S, cy + u * S + v * C], put = (c, u, v, zz, w, h, d) => t.add(t.BOX, c, ...at(u, v), zz, 0, 0, A, w, h, d);
          t.add(t.BOX, '#2b2740', 0, 1.15, z + .05, 0, 0, A, .34, .16, .07); put('#0f0d16', 0, 0, z, .74, .262, .034); put(NEON, 0, 0, z + .006, .756, .278, .012); put('#332e4a', 0, 0, z - .0175, .72, .244, .006);
          const U = .0472, rows = [[15, 0], [15, 0], [15, 0], [15, 0]]; rows.forEach((r, j) => { for (let i = 0; i < r[0]; i++) { const k = [0, 0, 1, 2][j], wide = i === 14 && j; if (i === 0 && k) { if (i < 1) put(hue(.0 + j * .02), (-7 + .0) * U, .088 - j * .0455, z - .028, U * .86, .036, .02); continue; } put(hue(((i + j * .7) / 16) % 1), (i - 7) * U, .088 - j * .0455, z - .028, U * (wide ? .86 : .8), .036, .02); } });
          for (const [u, w, h] of [[-7, .86, .98], [-5.9, .9, .06], [-4.8, .9, .12], [-1, 5.9, .5], [2.8, .9, .66], [4, .86, .74], [5, .86, .8], [6, .86, .86], [7, .86, .92]]) put(hue(h), u * U, .088 - 4 * .0455, z - .028, U * w, .036, .02);
          for (const u of [-.3, .3]) put(MAG, u - Math.sign(u) * .0, 0, z - .0, .036, .3, .046); // straps round it
          t.rope(MAG, [[...at(-.3, .14), -.2], [-.165, 1.425, -.07], [-.12, 1.425, .06], [-.045, 1.3, .168], [.07, 1.14, .174], [.165, .98, .13], [.215, .915, 0], [...at(.3, -.14), -.2]], .0145); t.add(t.BOX, '#ffffff', .012, 1.222, .178, 0, 0, -.95, .05, .04, .012);
        },
        tail(t) { // its cable trails behind him
          const q = []; for (let i = 0; i <= (t.few ? 7 : 14); i++) { const u = i / (t.few ? 7 : 14); q.push([Math.sin(u * 9) * .03 * u, -u * .36, -Math.cos(u * 9) * .012 * u]); } t.rope(NEON, q, .0085); const [x, y, z] = q[q.length - 1]; t.add(t.BOX, '#2b2740', x, y - .025, z, 0, 0, 0, .036, .055, .022); t.add(t.BOX, '#dfe5ee', x, y - .068, z, 0, 0, 0, .026, .034, .013);
        },
        hang(t) { // controller on its cord
          const B = '#f6f3ff', y = -.27; t.rope(NEON, [[0, .01, 0], [.014, -.04, .01], [-.012, -.09, -.008], [.012, -.14, .006], [0, -.19, 0], [0, -.225, 0]], .0075); t.ring(NEON, .03, .0065, .012, -.022, 0, .2, .5, 0);
          t.add(t.BALL, B, 0, y, 0, 0, 0, 0, .09, .05, .034); for (const s of [-1, 1]) { t.add(t.SMOOTH, B, s * .083, y - .004, 0, 0, 0, 0, .054, .054, .036); t.add(t.BALL, B, s * .112, y - .066, 0, 0, 0, s * .32, .033, .07, .032); t.add(t.BOX, MAG, s * .085, y + .049, 0, 0, 0, s * -.15, .062, .018, .036); }
          for (const q of [-1, 1]) { const z = q * .034; t.add(t.BOX, '#2b2740', q * -.083, y + .004, z * 1.05, 0, 0, 0, .046, .015, .012); t.add(t.BOX, '#2b2740', q * -.083, y + .004, z * 1.05, 0, 0, 0, .015, .046, .012); [[0, 1, '#ffd02e'], [1, 0, '#ff4d4d'], [0, -1, '#37d67a'], [-1, 0, BLUE]].forEach(([a, b, c]) => t.add(t.LOWM, c, q * .083 + a * .02, y + .004 + b * .02, z * 1.02, 0, 0, 0, .011, .011, .008)); for (const s of [-1, 1]) t.add(t.CYL, '#2b2740', s * .036, y - .026, z * .9, P / 2, 0, 0, .019, .022, .019); t.add(t.BOX, NEON, 0, y + .02, z, 0, 0, 0, .04, .01, .01); }
        }
      }
    };
  })();
  // Ria, star of the beauty parlor: huge magenta hair with a yellow streak, sequin crop jacket, star flares, platform boots, tiara, BB. PARLOR sash, butterfly wings, a belt of brushes and a hair dryer
  W.ria = (() => {
    const PI = Math.PI, M = '#e02a8f', M2 = '#b81a72', M3 = '#ff62b4', Y = '#ffd633', GOLD = '#ffc531', CY = '#39c4e6', rnd = n => { const v = Math.sin(n * 91.7 + 1.3) * 4375.85; return v - Math.floor(v); };
    const sheet = (nu, nv, p) => { const P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = p(i / nu, j / nv); P.push(q[0], q[1], -q[2]); U.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b + 1, a, b + 1, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const cut = (pts, d) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q))), { depth: d, bevelEnabled: false });
    const star = (r, d) => cut(Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, q = i % 2 ? r * .45 : r; return [Math.sin(a) * q, Math.cos(a) * q]; }), d);
    const lock = (t, col, pts, r, flat = .7) => { // one thick curl of hair: fat in the middle, pointed at the end
      const c = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], -q[2]))), n = t.few ? 6 : 11, m = t.few ? 5 : 7, P = [], I = []; for (let i = 0; i <= n; i++) { const k = i / n, o = c.getPoint(k), T = c.getTangent(k), out = new THREE.Vector3(o.x, 0, o.z || .01).normalize(), A = new THREE.Vector3().crossVectors(T, out).normalize(), B = new THREE.Vector3().crossVectors(A, T).normalize(), R = r * Math.max(.04, Math.pow(Math.sin(PI * (.16 + k * .84)), .7)); for (let j = 0; j < m; j++) { const a = j / m * 2 * PI, u = Math.cos(a) * R, v = Math.sin(a) * R * flat; P.push(o.x + A.x * u + B.x * v, o.y + A.y * u + B.y * v, o.z + A.z * u + B.z * v); if (i < n) { const a0 = i * m + j, a1 = i * m + (j + 1) % m; I.push(a0, a1 + m, a1, a0, a0 + m, a1 + m); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); t.add(g, col); };
    return {
      look: { top: '#ffcf3d', bot: '#5b2bb0', trim: GOLD, kind: 'pants', sleeve: 0, shoes: 'own', hs: 'bald', hair: M, ex: null, streak: null, face: { jaw: 1.04, nose: 1.05, lip: '#e0186f', cheek: '#ee6f86', brow: .8, browy: .018, tilt: .06, browc: '#5a1a3e', smile: 1.2 } },
      hair: { body(t) {
        t.add(t.H, M2, 0, 1.675, -.032, 0, 0, 0, .17, .172, .176); t.add(t.BALL, M2, 0, 1.52, -.11, 0, 0, 0, .15, .2, .09);
        // back curtain of waves, falling over the roots of the wings
        for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, e = Math.abs(q), x = q * .17, w = i % 2 ? .025 : -.025; lock(t, [M, M3, M2][(i * 2) % 3], [[x * .35, 1.81 - e * .03, -.06], [x * 1.1, 1.7, -.19 + e * .07], [x * 1.3 + w, 1.53, -.24 + e * .07], [x * 1.3 - w, 1.36, -.25 + e * .05], [x * 1.55 + w, 1.2 + (i % 3) * .035, -.28 + e * .03]], .064); }
        // sides: the left one is the big sweep, the right one stays clear of the raised arm
        for (const [s, d, c] of [[-1, 0, M], [-1, .055, M3], [-1, .11, M2], [1, 0, M], [1, .055, M3], [1, .11, M2]]) { const o = s < 0 ? 1.22 : 1; lock(t, c, [[s * .05, 1.8, .05 - d], [s * .145, 1.76, .05 - d], [s * .18 * o, 1.64, .03 - d], [s * .17 * o, 1.5, .015 - d], [s * .195 * o, 1.38, -.01 - d], [s * .15 * o, 1.27, -.01 - d]], .052); }
        // rolled quiff and the yellow streak
        lock(t, M3, [[.11, 1.755, .1], [.05, 1.815, .1], [-.03, 1.83, .1], [-.11, 1.79, .1], [-.165, 1.7, .085], [-.18, 1.6, .05]], .046); lock(t, M, [[.0, 1.8, .06], [.08, 1.81, .075], [.14, 1.75, .075], [.168, 1.66, .05], [.17, 1.57, .03]], .042);
        lock(t, Y, [[.02, 1.83, .05], [-.06, 1.845, .055], [-.15, 1.8, .065], [-.215, 1.69, .06], [-.21, 1.55, .05], [-.25, 1.42, .05], [-.215, 1.29, .075]], .04, .8); lock(t, Y, [[-.03, 1.83, -.06], [-.07, 1.73, -.2], [-.045, 1.55, -.28], [-.1, 1.38, -.275], [-.055, 1.16, -.325]], .046);
      } },
      clothes: {
        body(t) {
          const f = t.f, sk = t.k.skin;
          t.add(t.turn([[.172, .94], [.1685, 1.05], [.18, 1.12], [.19, 1.17]]), sk, 0, 0, 0, 0, 0, 0, f * 1.05, 1, t.d * 1.1); // bare middle
          t.add(t.turn([[.18, .88], [.177, .97], [.175, 1.02], [.165, 1.021]]), t.k.bot, 0, 0, 0, 0, 0, 0, f * 1.06, 1, t.d * 1.14); t.add(t.T.band, GOLD, 0, 1.015, 0, 0, 0, 0, .187 * f, .018, .1335 * f);
          // sequin crop jacket, open at the front, with wide lapels and a stand-up collar
          const R = [[1.1, .2, .15], [1.18, .205, .153], [1.27, .222, .158], [1.34, .212, .14], [1.4, .15, .1], [1.44, .1, .085], [1.5, .115, .105]];
          t.paint(sheet(t.few ? 16 : 26, 6, (u, v) => { const [y, x, z] = R[Math.round(v * 6)], gap = .34 + v * .22, a = (u * (2 * PI - 2 * gap)) + PI + gap; return [Math.sin(a) * x * f, y, -Math.cos(a) * z * f]; }), 256, 256, (g, w, h) => {
            g.fillStyle = '#1d9cc9'; g.fillRect(0, 0, w, h); for (let y = 0; y < 34; y++) for (let x = 0; x < 34; x++) { const n = rnd(x * 5.3 + y * 31.7); g.fillStyle = n > .9 ? '#ffffff' : n > .74 ? '#ffb5ee' : n > .55 ? '#b7a2ff' : n > .25 ? '#55dcf5' : '#1785bd'; g.beginPath(); g.arc(x * 7.7 + (y % 2) * 3.8, y * 7.7 + 3, 3.5, 0, 7); g.fill(); }
            g.fillStyle = GOLD; g.fillRect(0, h - 12, w, 12); g.fillRect(0, 0, 9, h); g.fillRect(w - 9, 0, 9, h); g.fillRect(0, 0, w, 7); }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          for (const s of [-1, 1]) t.add(cut([[0, 0], [-s * .075, .1], [-s * .052, .122], [-s * .07, .19], [-s * .02, .2]], .01), M3, s * .062 * f, 1.16, .153 * f, .1, PI, 0);
          t.add(star(.03, .01), M3, 0, 1.2, .139 * f, 0, PI);
        },
        arm(t) { // puffed sleeves
          t.add(t.turn([[0, .085], [.07, .07], [.1, .01], [.108, -.06], [.09, -.13], [.066, -.16], [.058, -.165]], t.few ? 9 : 14), CY, 0, 0, 0); t.add(t.T.band, GOLD, 0, -.165, 0, 0, 0, 0, .068, .026, .068);
          for (let i = 0; i < (t.few ? 10 : 34); i++) { const a = i * 2.4, k = (i + .5) / 34 * (t.few ? 3.4 : 1), y = .06 - k * .18, r = y > 0 ? .1 - y * .55 : .108 - Math.pow(Math.max(0, -y - .06) * 3.6, 2) * .35; t.add(t.LOW, ['#ffffff', '#ffb5ee', '#b7a2ff', '#1785bd'][i % 4], Math.sin(a) * r, y, Math.cos(a) * r, 0, a + PI, 0, .0105, .0105, .006); }
        }
      },
      hat: { body(t) { // tiara
        t.ring(GOLD, .15, .011, 0, 1.768, .0, -PI / 2 - .05, 0, 0, 1, 1.05, 1, PI); const n = [.035, .06, .085, .06, .035]; n.forEach((h, i) => { const a = (i - 2) * .36, x = Math.sin(a) * .15, z = Math.cos(a) * .158; t.rod(GOLD, x, 1.785, z, x * 1.04, 1.785 + h * .8, z, .012, .004); t.add(t.LOW, i % 2 ? '#7df0ff' : '#ffffff', x * 1.04, 1.79 + h * .8, z, 0, 0, 0, .0125); t.add(t.LOW, i % 2 ? M3 : '#7df0ff', x, 1.795, z + .012, 0, 0, 0, .014, .016, .008); });
      } },
      props: {
        body(t) {
          const f = t.f;
          for (const s of [-1, 1]) for (let i = 0; i < 3; i++) t.rod('#1d1216', s * (.078 + i * .006), 1.643 - i * .002, .15 - i * .004, s * (.096 + i * .006), 1.662 - i * .009, .15 - i * .006, .0035, .001); // lashes
          for (const s of [-1, 1]) { t.add(t.BALL, '#a05cff', s * .06, 1.655, .1375, 0, -s * .3, -s * .1, .031, .0125, .017); t.rope('#1d1216', [[s * .031, 1.643, .1565], [s * .052, 1.6485, .1585], [s * .08, 1.643, .149]], .0035); }
          for (const s of [-1, 1]) { t.add(star(.032, .008), GOLD, s * .165, 1.5, .035, 0, PI + s * .5); t.rod(GOLD, s * .158, 1.57, .02, s * .165, 1.53, .035, .004); } // star earrings
          // butterfly wings
          t.paint(sheet(12, 1, (u, v) => { const x = (u - .5) * 1.36; return [x, .825 + v * 1.02, -.185 - Math.pow(Math.abs(x), 1.2) * .3]; }), 512, 414, (g, w, h) => {
            const wing = (pts, c) => { for (const s of [-1, 1]) { g.save(); g.translate(w / 2, h * .5); g.scale(s, 1); const q = g.createRadialGradient(0, 0, 20, 0, 0, 260); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); g.beginPath(); g.moveTo(3, 0); for (let i = 0; i < pts.length; i += 3) g.bezierCurveTo(...pts[i], ...pts[i + 1], ...pts[i + 2]); g.closePath(); g.fillStyle = q; g.fill(); g.lineWidth = 11; g.strokeStyle = '#d63fa4'; g.lineJoin = 'round'; g.save(); g.clip(); g.lineWidth = 22; g.stroke();
              g.restore(); g.restore(); } };
            const up = [[20, -90], [90, -200], [190, -198], [235, -196], [252, -160], [240, -125], [255, -95], [235, -60], [215, -45], [190, -8], [80, 10], [3, 12]], lo = [[60, 10], [150, 15], [180, 62], [200, 100], [175, 130], [150, 128], [150, 165], [125, 200], [102, 194], [70, 180], [30, 90], [3, 12]];
            wing(lo, ['#ffe98a', '#ffb98f', '#ff9ccd', '#c7a1ff']); wing(up, ['#fff0a0', '#9ff0d2', '#7fd6ff', '#b79bff', '#ff9fe0']);
            for (const s of [-1, 1]) { g.save(); g.translate(w / 2, h * .5); g.scale(s, 1); g.strokeStyle = '#ffffff'; g.lineWidth = 4.5; g.lineCap = 'round'; for (const [a, b, c, d] of [[70, -90, 180, -165], [90, -70, 215, -120], [90, -35, 200, -62], [70, 40, 158, 72], [55, 60, 125, 125], [40, 70, 100, 168]]) { g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(a, b, c, d); g.stroke(); g.beginPath(); g.fillStyle = '#ffd633'; g.arc(c, d, 9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(c, d, 4, 0, 7); g.fill(); }
              for (const [x, y, r] of [[130, -118, 24], [112, 92, 17]]) { g.fillStyle = '#d63fa4'; g.beginPath(); g.ellipse(x, y, r, r * .8, -.6, 0, 7); g.fill(); g.fillStyle = '#ffe56b'; g.beginPath(); g.ellipse(x, y, r * .66, r * .52, -.6, 0, 7); g.fill(); g.fillStyle = '#39c4e6'; g.beginPath(); g.arc(x, y, r * .28, 0, 7); g.fill(); } g.restore(); }
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1, cut: 1 });
          t.add(t.BALL, GOLD, 0, 1.27, -.19, 0, 0, 0, .03, .17, .03); // the wings' clasp, strapped on
          for (const s of [-1, 1]) t.rope(GOLD, [[0, 1.34, -.18], [s * .11 * f, 1.41, -.1], [s * .125 * f, 1.42, .0], ...(s > 0 ? [[.12 * f, 1.36, .12 * f]] : [])], .009);
          // pageant sash, left shoulder to right hip, lettered front and back
          t.paint(sheet(t.few ? 24 : 40, 1, (u, v) => { const a = u * 2 * PI, s = Math.sin(a), c = -Math.cos(a), o = (v - .5) * .092, y = 1.195 - .225 * s + o * .6, x = (.02 + .168 * s + (s < 0 ? -s * .012 : 0)) * f + o * .82, k = Math.min(1, Math.max(0, (y - .95) / .22)), q = Math.max(0, (y - 1.3) / .14), D = (.15 + k * .022 - q * q * .075) * f; return [x, y, Math.sign(c) * Math.pow(Math.abs(c), .6) * D]; }), 1024, 72, (g, w, h) => {
            g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0186f'; g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7); g.fillStyle = GOLD; g.fillRect(0, 9, w, 3); g.fillRect(0, h - 12, w, 3); g.fillStyle = '#c4126a'; g.font = '900 44px "Arial Black",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const x of [-12, w / 2 - 22, w - 12]) g.fillText('BB. PARLOR', x, h / 2 + 3, 300); }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          t.add(star(.045, .012), GOLD, .19 * f, .985, .02, 0, PI / 2); // rosette at the hip
          // tool belt with holsters on both hips, towards the back
          t.add(t.T.band, '#2b1740', 0, .925, 0, 0, 0, 0, .193 * f, .036, .152 * f); t.add(t.BOX, GOLD, 0, .925, .152 * f, 0, 0, 0, .055, .05, .014);
          for (const s of [-1, 1]) { const X = s * .155 * f, Z = -.13 * f, ry = s * .65; t.add(t.turn([[0, -.1], [.04, -.095], [.062, -.06], [.07, .07], [.06, .07], [0, .03]], 8), s > 0 ? '#ff5fae' : '#2bb7c9', X, .87, Z, 0, ry, 0, 1, 1, .62); t.add(t.T.band, GOLD, X, .935, Z, 0, ry, 0, .073, .016, .047); t.add(star(.025, .006), GOLD, X + s * .012, .865, Z - .05, 0, s * .4);
            if (s > 0) { // round brush and make-up brushes
              t.rod('#7a3fd0', X - .03, .9, Z, X - .045, 1.02, Z - .02, .012); t.add(t.BALL, '#2b1740', X - .05, 1.06, Z - .025, 0, 0, .12, .03, .055, .03); t.rod(GOLD, X + .01, .9, Z, X + .015, 1.03, Z - .01, .008); t.add(t.BALL, '#ff9fe0', X + .016, 1.055, Z - .01, 0, 0, 0, .02, .034, .018); t.rod('#ffffff', X + .035, .9, Z + .01, X + .05, .99, Z + .01, .008); t.add(t.BALL, '#e0186f', X + .053, 1.01, Z + .01, 0, 0, -.2, .014, .026, .014);
            } else { // comb and scissors
              t.add(t.BOX, '#ffd633', X + .03, .985, Z - .01, 0, 0, -.12, .014, .15, .012); for (let i = 0; i < 7; i++) t.add(t.BOX, '#ffd633', X + .05 + i * .002, .94 + i * .018, Z - .01, 0, 0, -.12, .034, .007, .008);
              for (const q of [-1, 1]) { t.ring('#e0186f', .022, .007, X - .028 + q * .023, 1.0, Z, 0, 0, 0); t.rod('#dfe7ee', X - .028 + q * .018, .98, Z, X - .028 - q * .012, .9, Z, .007); } } }
        },
        calf(t) { // star flares and platform boots
          const b = t.k.bot; t.add(t.turn([[.09, .02], [.088, -.06], [.1, -.17], [.135, -.28], [.172, -.375], [.16, -.37]], t.few ? 10 : 16), b, 0, 0, 0, 0, 0, 0, 1, 1, 1); t.add(t.T.band, GOLD, 0, -.365, 0, 0, 0, 0, .1735, .024, .1735); t.add(t.CYL, '#35186f', 0, -.35, 0, 0, 0, 0, .15, .01, .15);
          const P = [[0, -.29, .032], [1.05, -.25, .022], [2.1, -.3, .03], [3.14, -.27, .034], [4.2, -.3, .03], [5.25, -.25, .022], [.5, -.13, .024], [2.6, -.15, .022], [3.7, -.12, .02], [5.6, -.14, .022]]; for (const [a, y, r] of P) { const R = y < -.17 ? .1 + (-.17 - y) * .33 : .1 - (.17 + y) * .1; t.add(star(r, .004), r > .03 ? '#ffffff' : GOLD, Math.sin(a) * (R + .004), y, Math.cos(a) * (R + .004), y < -.17 ? .33 * Math.cos(a) : 0, PI - a, 0); }
          t.add(t.BALL, '#ff5fae', 0, -.35, .055, 0, 0, 0, .058, .05, .125); t.add(t.BOX, GOLD, 0, -.392, .1, 0, 0, 0, .112, .05, .13); t.add(t.CYL, GOLD, 0, -.392, .165, 0, 0, 0, .056, .05, .03); t.add(t.BOX, GOLD, 0, -.38, -.02, 0, 0, 0, .085, .075, .075); t.add(t.BOX, '#e0186f', 0, -.392, .1, 0, 0, 0, .1135, .012, .1315);
        },
        thigh(t) { const P = [[0.3, -.14, .024], [3.4, -.2, .026], [1.7, -.27, .022], [4.6, -.3, .024], [3, -.36, .02], [5.6, -.36, .018]]; for (const [a, y, r] of P) { const R = y > -.25 ? .114 - (-.04 - y) * .05 : .104 - (-.25 - y) * .06; t.add(star(r, .004), r > .023 ? '#ffffff' : GOLD, Math.sin(a) * R * t.f, y, Math.cos(a) * R * t.f, 0, PI - a, 0); } },
        fore(t) {
          for (let i = 0; i < 3; i++) t.add(t.T.band, [GOLD, '#ffffff', M3][i], 0, -.165 - i * .02, 0, 0, 0, 0, .047 - i * .002, .013, .047 - i * .002);
          for (let i = 0; i < 4; i++) t.add(t.LOW, M, -.021 + i * .014, -.344, .002, 0, 0, 0, .008, .014, .009); if (t.side > 0) return;
          // hair dryer: pistol grip, blows where the arm points
          t.rod(Y, 0, -.29, -.085, 0, -.285, .1, .026, .03); t.add(t.BALL, Y, 0, -.29, -.085, 0, 0, 0, .027); t.add(t.BOX, '#e0186f', 0, -.322, .05, 0, 0, 0, .02, .012, .03);
          t.add(t.turn([[0, .13], [.04, .125], [.066, .09], [.075, .03], [.066, -.05], [.05, -.1], [.05, -.11]], t.few ? 9 : 14), Y, 0, -.29, .15); t.add(t.T.band, '#ffffff', 0, -.265, .15, 0, 0, 0, .0765, .02, .0765);
          t.add(t.turn([[.072, -.24], [.066, -.24], [.045, -.15], [.054, -.11], [.05, -.09]].reverse(), t.few ? 9 : 14), '#e0186f', 0, -.29, .15, 0, 0, 0, 1, 1, .8); t.add(t.CYL, '#40102e', 0, -.522, .15, 0, 0, 0, .066, .012, .052); t.add(t.CYL, '#40102e', 0, -.165, .15, 0, 0, 0, .038, .01, .038); for (let i = -1; i < 2; i++) t.add(t.BOX, '#ffffff', i * .018, -.158, .15, 0, 0, 0, .006, .006, .06);
        },
        hang(t) { // curly cord and plug
          const n = 8, L = .34; class H extends THREE.Curve { getPoint(k, o = new THREE.Vector3()) { const a = k * n * 2 * PI, r = .026 * Math.min(1, k * 8, (1 - k) * 10); return o.set(Math.cos(a) * r, -.02 - k * L, .03 + Math.sin(a) * r); } }
          t.add(new THREE.TubeGeometry(new H(), t.few ? 44 : 96, .0075, t.few ? 3 : 5), '#40204e', 0, 0, 0); t.add(t.BOX, '#40204e', 0, -L - .04, -.03, 0, 0, 0, .034, .045, .024); for (const s of [-1, 1]) t.add(t.BOX, '#e6e6ee', s * .009, -L - .072, -.03, 0, 0, 0, .004, .025, .008);
        }
      }
    };
  })();
  // Senador Satsat: sheer embroidered barong, slick silver hair, a folding lectern on his back with a pandesal crest, a microphone, and a speech that never ends
  W.satsat = (() => {
    // cloth helpers: sheet = any curved sheet from a function (u to the viewer's right, v up); round = a garment all round a body; wrap = a strip that hugs that garment (metres across, seen from outside)
    const sheet = (fn, nu, nv, both, loop) => { const p = [], uv = [], ix = [], W1 = nu + 1, put = flip => { const o = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); p.push(q[0], q[1], -q[2]); uv.push(i / nu, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * W1 + i, b = a + 1, c = b + W1, d = a + W1; flip ? ix.push(a, c, b, a, d, c) : ix.push(a, b, c, a, c, d); } }; put(0); if (both) put(1);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); if (loop) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * W1, b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; };
    const val = (q, v) => typeof q === 'function' ? q(v) : q, rad = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * Math.max(0, (y - a[1]) / (b[1] - a[1])); } return P[P.length - 1][0]; };
    const round = (P, sx, sz, nu, nv, bump) => { const y0 = P[0][1], y1 = P[P.length - 1][1]; return sheet((u, v) => { const y = y0 + (y1 - y0) * v, a = u * 6.28319, R = rad(P, y) + (bump ? bump(a, y) : 0); return [R * Math.sin(a) * sx, y, -R * Math.cos(a) * sz]; }, nu, nv, 0, 1); };
    const wrap = (P, sx, sz, s0, s1, y0, y1, off, back, nu, nv, bump) => sheet((u, v) => { const y = y0 + (y1 - y0) * v, a = val(s0, v), b = val(s1, v), r = rad(P, y), th = (back ? 0 : Math.PI) + (a + (b - a) * u) / r, R = r + off + (bump ? bump(th, y) : 0); return [R * Math.sin(th) * sx, y, -R * Math.cos(th) * sz]; }, nu || 3, nv || 6);
    const gold = '#e0a92e', wood = '#8a4a26', blue = '#2459b0', dark = '#2b2140', silver = '#c9ccd2';
    const P = [[.236, .7], [.222, .8], [.205, .92], [.196, 1.03], [.198, 1.14], [.214, 1.25], [.219, 1.31], [.203, 1.37], [.128, 1.42], [.088, 1.445]], Z = .735;
    const belly = k => (a, y) => { const c = -Math.cos(a); return c < 0 ? 0 : k * Math.pow(c, 1.3) * Math.exp(-Math.pow((y - .99) / .17, 2)); }; // the famous tummy
    return {
    look: { top: '#ffffff', bot: '#2b2140', trim: '#2b2140', kind: 'pants', sleeve: 0, shoes: 'own', hs: 'bald', hair: '#9a948e', old: 1, face: { jaw: 1.13, nose: 1.3, brow: 1.9, tilt: .15, browy: .014, browc: '#8d8a90', teeth: 1, smile: 1.25 } },
    tailAt: [0, .965, -.285],
    hair: { body(t) { // combed back with a deep side part and plenty of pomade
      const a = '#aeb1b8', b = '#d5d8dd', c = '#8d9098'; t.add(t.H, a, 0, 1.668, -.03, 0, 0, 0, .164, .166, .172); t.add(t.SMOOTH, c, 0, 1.6, -.07, 0, 0, 0, .158, .1, .115);
      t.add(t.SMOOTH, a, -.018, 1.775, .055, .16, 0, .1, .128, .05, .1); t.add(t.SMOOTH, b, -.03, 1.782, .108, .25, 0, .14, .096, .036, .05); // the wave in front
      for (let i = 0; i < 7; i++) { const x0 = -.125 + i * .042 - (i > 5 ? .012 : 0), k = Math.sqrt(1 - Math.pow(x0 / .17, 2)); t.add(sheet((u, v) => { const q = .35 + (1 - v) * 1.85; return [(x0 + (u - .5) * .015) * (.75 + v * .25), 1.668 + Math.cos(q) * .17 * k, -.03 - Math.sin(q) * .1765 * k]; }, 1, 9), i % 2 ? '#7f838c' : '#eceef2'); } // comb lines
      for (const s of [-1, 1]) { t.add(t.BALL, c, s * .147, 1.65, .03, 0, 0, 0, .016, .062, .034); t.add(t.LOW, b, s * .15, 1.69, .0, .9, 0, 0, .014, .014, .09); } } },
    clothes: {
      body(t) {
        const f = t.f, few = t.few, B = belly(.085), B0 = belly(.078);
        t.add(round(P.map(([r, y]) => [r * .945, y]).filter(q => q[1] < 1.3 && q[1] > .79), f, Z * f, few ? 12 : 20, 9, B0), '#ffffff'); // undershirt
        // the barong: see-through cloth, opaque thread
        const ink = (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(250,232,188,.42)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(214,178,104,.28)'; g.lineWidth = 1; for (let x = 0; x < w; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
          const Y = y => h - (y - .7) / .745 * h, leaf = (x, y, a, L, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(L / 2, 0, L / 2, L * .2, 0, 0, 7); g.fill(); g.restore(); }, flower = (x, y, r) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fffdf2' : '#fff6d8'; g.beginPath(); g.arc(x + Math.cos(i * 1.047) * r, y + Math.sin(i * 1.047) * r, r * .62, 0, 7); g.fill(); g.strokeStyle = '#c98f2a'; g.lineWidth = 1.5; g.stroke(); } g.fillStyle = '#d99a25'; g.beginPath(); g.arc(x, y, r * .5, 0, 7); g.fill(); };
          const vine = (x, y0, y1, s) => { g.strokeStyle = '#b57e1f'; g.lineWidth = 3; g.beginPath(); for (let y = y0, i = 0; y <= y1; y += 6, i++) { const q = x + Math.sin((y - y0) / 15) * 7 * s; i ? g.lineTo(q, y) : g.moveTo(q, y); } g.stroke(); for (let y = y0 + 8, i = 0; y < y1; y += 15, i++) { const d = i % 2 ? 1 : -1; leaf(x, y, d > 0 ? -.5 : Math.PI + .5, 19, i % 3 ? '#c98f2a' : '#fff4cf'); } for (let y = y0 + 22; y < y1; y += 58) flower(x, y, 8); };
          const top = Y(1.41), low = Y(.84); g.fillStyle = 'rgba(255,246,218,.6)'; g.fillRect(w / 2 - 74, top, 148, low - top); g.strokeStyle = '#b57e1f'; g.lineWidth = 3; g.strokeRect(w / 2 - 74, top - 9, 148, low - top + 9); g.lineWidth = 1.5; g.strokeRect(w / 2 - 67, top - 9, 134, low - top + 2); vine(w / 2 - 40, top + 4, low - 8, 1); vine(w / 2 + 40, top + 4, low - 8, -1);
          g.fillStyle = '#fff7dd'; g.fillRect(w / 2 - 12, top - 8, 24, low - top + 8); g.strokeStyle = '#cf9a35'; g.lineWidth = 1.5; g.strokeRect(w / 2 - 12, top - 8, 24, low - top + 8);
          for (const x of [0, w]) { vine(x - 82, Y(1.36), Y(.84), 1); vine(x + 82, Y(1.36), Y(.84), -1); g.strokeStyle = '#cf9a35'; g.lineWidth = 2; for (const q of [-112, -52, 52, 112]) { g.beginPath(); g.moveTo(x + q, Y(1.38)); g.lineTo(x + q, Y(.8)); g.stroke(); } }
          g.fillStyle = 'rgba(255,246,218,.95)'; g.fillRect(0, h - 20, w, 20); g.fillStyle = '#c98f2a'; g.fillRect(0, h - 23, w, 3); for (let x = 8; x < w; x += 21) flower(x, h - 10, 4.4); };
        const m = t.paint(round(P, f, Z * f, few ? 14 : 26, few ? 10 : 18, B), 1024, 512, ink, 0, 0, 0, 0, 0, 0, 1, 1, 1, { clear: 1 }); m.castShadow = false;
        // collar, buttons
        t.add(t.turn([[.094, 1.405], [.088, 1.452], [.083, 1.452], [.088, 1.41]]), '#fff2cf', 0, 0, 0, 0, 0, 0, 1, 1, 1); for (const s of [-1, 1]) { t.add(t.BOX, '#fff2cf', s * .04, 1.424, .1, -.5, s * -.3, s * .62, .075, .036, .01); t.add(t.BOX, gold, s * .043, 1.412, .108, -.5, s * -.3, s * .62, .072, .005, .008); }
        for (let i = 0; i < 5; i++) { const y = 1.31 - i * .088; t.add(t.LOW, '#fffdf4', 0, y, (rad(P, y) + B(Math.PI, y) + .004) * Z * f, 0, 0, 0, .0115, .0115, .008); }
        t.add(t.T.band, '#171226', 0, .905, 0, 0, 0, 0, .19 * f, .035, .142 * f);
        // name pin with a ribbon
        const y = 1.235, a = .52, px = -Math.sin(a) * (rad(P, y) + .018) * f, pz = Math.cos(a) * (rad(P, y) + .018) * Z * f + .008; for (const s of [-1, 1]) t.add(t.BOX, s > 0 ? '#e03a2f' : '#2459b0', px + s * .012, y - .055, pz + .002, 0, a, s * .16, .022, .07, .004);
        t.paint(new THREE.PlaneGeometry(.105, .046), 256, 112, (g, w, h) => { g.fillStyle = '#ffc531'; g.fillRect(0, 0, w, h); g.fillStyle = '#c42f28'; g.fillRect(7, 7, w - 14, h - 14); g.fillStyle = '#fff8e2'; g.font = '900 58px "Arial Black",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SATSAT', w / 2, h / 2 + 4, w - 30); }, px, y, pz + .008, 0, Math.PI + a * 1.15, 0);
      },
      arm(t) { const c = '#e9c995'; t.add(t.turn([[0, .085], [.07, .046], [.088, -.015], [.09, -.1], [.088, -.17], [.08, -.24], [.07, -.29], [0, -.31]]), c); for (let i = 0; i < 5; i++) { const y = -.03 - i * .046; t.add(t.LOW, '#fff7dd', t.side * .36, y, 0, 0, 0, 0, .01, .013, .013); for (const q of [-1, 1]) t.add(t.LOW, '#c98f2a', t.side * .36, y - .02, q * .018, q * .7, 0, 0, .007, .018, .007); } },
      fore(t) { t.add(t.turn([[0, .05], [.067, .02], [.07, -.07], [.062, -.17], [.05, -.175]]), '#e9c995'); t.add(t.T.band, '#fff7dd', 0, -.19, 0, 0, 0, 0, .058, .052, .058); for (const y of [-.168, -.212]) t.ring('#c98f2a', .057, .0035, 0, y, 0, Math.PI / 2); for (let i = 0; i < (t.few ? 4 : 8); i++) { const a = i * (t.few ? 1.57 : .785); t.add(t.LOW, i % 2 ? '#c98f2a' : '#e5b64c', Math.sin(a) * .057, -.19, Math.cos(a) * .057, 0, 0, 0, .0095, .0095, .0095); } if (t.side < 0) { t.ring('#ffc531', .05, .007, 0, -.226, 0, Math.PI / 2); t.add(t.CYL, '#fff8e2', -.05, -.226, 0, 0, 0, Math.PI / 2, .018, .012, .018); } },
      thigh(t) { t.rod('#463a66', 0, -.03, .114 * t.f, 0, -.42, .091 * t.f, .005); },
      calf(t) { t.add(t.turn([[0, .06], [.106, .02], [.108, -.06], [.1, -.2], [.094, -.345], [.07, -.35]]), dark); t.rod('#463a66', 0, .0, .104, 0, -.34, .093, .005); }
    },
    props: {
      calf(t) { const c = '#3a1d16'; t.add(t.SMOOTH, c, 0, -.372, .055, 0, 0, 0, .06, .05, .135); t.add(t.BALL, '#5a2c1e', 0, -.372, .135, 0, 0, 0, .05, .04, .07); t.add(t.LOW, '#fff1e2', .018, -.338, .145, .3, 0, .3, .013, .005, .024); t.add(t.LOW, '#fff1e2', -.03, -.345, .07, .1, 0, .7, .005, .004, .04); t.add(t.SMOOTH, '#170d0c', 0, -.407, .055, 0, 0, 0, .065, .014, .142); t.add(t.BOX, '#170d0c', 0, -.402, -.035, 0, 0, 0, .08, .036, .065); for (let i = 0; i < 2; i++) t.add(t.BOX, '#170d0c', 0, -.333 - i * .006, .07 + i * .025, .3, 0, 0, .04, .006, .008); },
      body(t) { // the folding lectern, worn like a backpack
        const f = t.f, z = -.262, W2 = .36; for (const s of [-1, 1]) { t.add(wrap(P, f, Z * f, s * .135 - .017, s * .135 + .017, .98, 1.39, .012, 0, 2, 9, belly(.085)), '#6b3219'); t.add(wrap(P, f, Z * f, s * .12 - .017, s * .12 + .017, .98, 1.39, .012, 1, 2, 7), '#6b3219'); t.add(t.BOX, gold, s * .137 * f, 1.25, .121 * f, 0, s * .68, 0, .042, .03, .008); }
        t.add(t.BOX, wood, 0, 1.17, z + .03, 0, 0, 0, W2, .4, .1); for (const s of [-1, 1]) { t.add(t.BOX, '#b56a35', s * W2 * .5, 1.17, z + .025, 0, 0, 0, .034, .44, .125); t.add(t.BOX, gold, s * W2 * .5, .955, z + .025, 0, 0, 0, .042, .03, .133); t.add(t.BOX, gold, s * W2 * .5, 1.37, z + .025, 0, 0, 0, .042, .022, .133); t.add(t.BALL, gold, s * W2 * .5, .93, z + .025, 0, 0, 0, .02, .016, .02); }
        t.add(t.BOX, '#b56a35', 0, 1.395, z - .005, -.38, 0, 0, W2 + .09, .026, .2); t.add(t.BOX, '#d98a45', 0, 1.41, z - .003, -.38, 0, 0, W2 + .05, .012, .165); t.add(t.BOX, '#fffdf4', .03, 1.424, z + .0, -.38, .1, 0, .15, .012, .12); t.add(t.BOX, gold, 0, 1.366, z - .104, -.38, 0, 0, W2 + .09, .03, .012);
        t.paint(new THREE.PlaneGeometry(W2 - .035, .385), 256, 300, (g, w, h) => { g.fillStyle = blue; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffc531'; g.lineWidth = 7; g.strokeRect(8, 8, w - 16, h - 16); const cx = w / 2, cy = 128; g.fillStyle = '#ffc531'; for (let i = 0; i < 24; i++) { g.save(); g.translate(cx, cy); g.rotate(i * Math.PI / 12); g.beginPath(); g.moveTo(-10, -80); g.lineTo(0, -101); g.lineTo(10, -80); g.fill(); g.restore(); } g.beginPath(); g.arc(cx, cy, 86, 0, 7); g.fill(); g.fillStyle = '#fff8e2'; g.beginPath(); g.arc(cx, cy, 75, 0, 7); g.fill(); g.strokeStyle = '#c42f28'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 67, 0, 7); g.stroke();
          for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = Math.PI / 2 - s * (.35 + i * .3); g.save(); g.translate(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54); g.rotate(a + Math.PI / 2 - s * .5); g.fillStyle = '#2f8f4e'; g.beginPath(); g.ellipse(0, 0, 13, 5, 0, 0, 7); g.fill(); g.restore(); }
          g.fillStyle = '#b8651f'; g.beginPath(); g.ellipse(cx, cy + 4, 42, 30, 0, 0, 7); g.fill(); g.fillStyle = '#eba046'; g.beginPath(); g.ellipse(cx, cy - 1, 40, 27, 0, 0, 7); g.fill(); g.strokeStyle = '#a4551a'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 30, cy + 2); g.quadraticCurveTo(cx, cy - 14, cx + 30, cy + 2); g.stroke(); g.fillStyle = '#fff3d4'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(cx - 28 + (i * 37 % 57), cy - 15 + (i * 23 % 27), 2, 0, 7); g.fill(); }
          g.fillStyle = '#fff8e2'; g.textAlign = 'center'; g.font = '900 33px "Arial Black",sans-serif'; g.fillText('TALUMPATI', cx, 262, w - 40); g.fillStyle = '#ffc531'; g.font = 'bold 15px sans-serif'; g.fillText('pahina 1 ng 9,999', cx, 283); }, 0, 1.165, z - .0245 - .0, 0, 0, 0);
        // the roll that feeds out the speech
        t.add(t.CYL, '#fff8e2', 0, .965, z - .035, 0, 0, Math.PI / 2, .042, .23, .042); t.add(t.CYL, gold, 0, .965, z - .035, 0, 0, Math.PI / 2, .014, .31, .014); for (const s of [-1, 1]) { t.add(t.BALL, '#c42f28', s * .155, .965, z - .035, 0, 0, 0, .022, .022, .022); t.add(t.BOX, gold, s * .135, .97, z - .015, 0, 0, 0, .01, .05, .06); }
      },
      fore(t) { if (t.side > 0) return; // chunky old-school microphone, gripped
        const y = -.3; t.rod('#2a2540', -.0, y, -.13, 0, y, .07, .02, .027); t.rod('#e03a2f', 0, y, .055, 0, y, .085, .0345); t.rod(gold, 0, y, .085, 0, y, .1, .037, .043); t.add(t.SMOOTH, '#cfd6e0', 0, y, .145, 0, 0, 0, .056, .056, .062); t.ring('#8d97a8', .0565, .005, 0, y, .145, 0, 0, 0); if (!t.few) { t.ring('#8d97a8', .057, .003, 0, y, .145, Math.PI / 2, 0, 0, 1, 1.1, 1); t.ring('#8d97a8', .057, .003, 0, y, .145, 0, Math.PI / 2, 0, 1.1, 1, 1); } t.add(t.LOW, '#ffffff', .026, y + .026, .18, 0, 0, 0, .012, .012, .008); t.add(t.BOX, '#ffc531', 0, y + .024, .03, 0, 0, 0, .012, .01, .026); t.add(t.BALL, '#171226', 0, y, -.14, 0, 0, 0, .018, .018, .022); },
      hang(t) { // spare cord in loops, plug swinging at the end
        const c = '#e03a2f'; for (let i = 0; i < 3; i++) t.ring(c, .062 + i * .008, .0085, -.03 + i * .01, -.12 - i * .012, -.012 + i * .014, 0, i * .22 - .2, 0, .85, 1.35, 1); t.rope(c, [[0, 0, -.1], [-.01, -.05, -.06], [-.02, -.05, 0]], .0085); t.add(t.BOX, '#ffc531', -.02, -.045, 0, 0, 0, 0, .03, .022, .05); t.rope(c, [[.03, -.2, .01], [.045, -.27, .01], [.03, -.32, .01]], .0085); t.add(t.CYL, '#2a2540', .03, -.345, .01, 0, 0, 0, .018, .05, .018); for (const s of [-1, 1]) t.add(t.BOX, gold, .03 + s * .009, -.38, .01, 0, 0, 0, .004, .03, .01); },
      tail(t) { // the speech: pages and pages of it
        const H = .78, T1 = 1.5, w = .225, path = q => { const s = q * T1; if (s < H) return [-s, -.045 - .05 * Math.min(1, s * 6) - Math.sin(s * 8) * .022]; const e = s - H, c = Math.min(e, .2) / .2 * 1.45, R = .138; return e < .2 ? [-H - Math.sin(c) * R * .9, -.1 - (1 - Math.cos(c)) * R * 1.2] : [-H - .125 + Math.sin((e - .2) * 9) * .04, -.25 - (e - .2)]; };
        const fn = (u, v) => { const q = 1 - v, [y, z] = path(q); return [(u - .5) * w + Math.sin(q * 9) * .035 * q, y, z]; };
        t.paint(sheet(fn, 2, t.few ? 18 : 34, 0), 256, 1024, (g, W, H2) => { g.fillStyle = '#fffaea'; g.fillRect(0, 0, W, H2); g.fillStyle = '#e03a2f'; g.fillRect(12, 0, 4, H2); g.fillRect(W - 16, 0, 4, H2); g.fillStyle = '#c42f28'; g.textAlign = 'center'; g.font = '900 34px "Arial Black",sans-serif'; const head = ['Mga kababayan!', 'At isa pa...', 'Bilang pagtatapos', '...pero bago iyan', 'Huling punto na!', 'Ika-87 na punto'];
          let y = 46; for (let p = 0; p < 6; p++) { g.fillStyle = p % 2 ? '#2459b0' : '#c42f28'; g.fillText(head[p], W / 2, y, W - 48); y += 24; g.strokeStyle = '#3a3350'; g.lineWidth = 6; for (let l = 0; l < 6; l++) { g.beginPath(); const e = l === 5 ? W * .55 : W - 34 - (l * 29 % 30); for (let x = 32; x < e; x += 7) { const q = y + Math.sin(x * .55 + l * 3) * 3.4; x > 32 && (x * 7 + l) % 9 ? g.lineTo(x, q) : g.moveTo(x, q); } g.stroke(); y += 18; } y += 40; } }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
        const e = path(1); t.add(t.CYL, '#fff3d2', Math.sin(9) * .035, e[0] + .024, e[1], 0, 0, Math.PI / 2, .026, w, .026); }
    } };
  })();
  // Mang Bert, the taho vendor: bamboo pole with two shiny buckets, striped polo, face towel, buri hat, a cup of taho in hand
  W.taho = (() => {
    const TEAL = '#14958f', CREAM = '#fff3d6', PANTS = '#7b4a2a', ROLL = '#c08a56', STRAW = '#f0d292', ROPE = '#a87b45';
    // even out a lathe's texture so a pixel is the same height everywhere
    const even = g => { const p = g.attributes.position, u = g.attributes.uv; let a = 9, b = -9; for (let i = 0; i < p.count; i++) { a = Math.min(a, p.getY(i)); b = Math.max(b, p.getY(i)); } for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) - a) / (b - a)); return g; };
    // fold the brim up where the raised arm passes
    const notch = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = -p.getZ(i), r = Math.hypot(x, z); if (r < .158) continue; const w = Math.exp(-(((Math.atan2(z, x) - .5) / .42) ** 2)), n = r - (r - .156) * w; p.setX(i, x / r * n); p.setZ(i, -z / r * n); p.setY(i, p.getY(i) + (r - n) * .5); } g.computeVertexNormals(); return g; };
    // lathe cut in wedges of different colours: stripes without a texture
    const wedge = (t, pts, n, cols, ...at) => { const P = (pts[0][1] > pts[pts.length - 1][1] ? pts.slice().reverse() : pts).map(([r, y]) => new THREE.Vector2(r, y)); for (let i = 0; i < n; i++) t.add(new THREE.LatheGeometry(P, 1, i / n * 6.2832, 6.2832 / n), cols[i % cols.length], ...at); };
    const hoop = (t, col, R, th, x, y, z, s = 1) => t.add(new THREE.TorusGeometry(R, th, 5, t.few ? 10 : 16), col, x, y, z, Math.PI / 2, 0, 0, 1, 1, s);
    return {
      look: { top: CREAM, bot: PANTS, trim: PANTS, kind: 'shorts', sleeve: 1, shoes: 'slippers', mus: 1, face: { nose: 1.25, smile: 1.25, teeth: 1, jaw: 1.06, brow: 1.3, tilt: .1 } },
      clothes: {
        body(t) {
          const g = even(t.turn([[.19, .885], [.19, .93], [.174, 1.05], [.19, 1.18], [.217, 1.29], [.203, 1.36], [.124, 1.418], [.075, 1.44]], t.few ? 12 : 20));
          t.paint(g, 512, 256, (c, w, h) => {
            c.fillStyle = CREAM; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = TEAL; c.fillRect(i * 32 + 6, 0, 15, h); c.fillStyle = '#f08a2c'; c.fillRect(i * 32 + 25, 0, 3, h); }
            c.fillStyle = '#0d6f6b'; c.fillRect(0, h - 9, w, 9); c.fillStyle = CREAM; c.fillRect(w / 2 - 11, 0, 22, h); c.strokeStyle = '#cdb78c'; c.lineWidth = 2; c.strokeRect(w / 2 - 11, -4, 22, h + 8);
            c.fillStyle = '#7b4a2a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(w / 2, 62 + i * 42, 5, 0, 7); c.fill(); }
            c.fillStyle = CREAM; c.strokeStyle = TEAL; c.lineWidth = 3; c.fillRect(w / 2 + 32, 88, 46, 48); c.strokeRect(w / 2 + 32, 88, 46, 48); c.fillStyle = TEAL; c.fillRect(w / 2 + 32, 88, 46, 11); // chest pocket
          }, 0, 0, 0, 0, 0, 0, t.f, 1, t.d * 1.05);
          for (const s of [-1, 1]) t.add(t.BOX, CREAM, s * .062, 1.398, .085, -.75, 0, s * .55, .085, .05, .014); // collar
          // belt bag
          t.add(t.T.band, '#3b2a22', 0, .905, 0, 0, 0, 0, .199 * t.f, .042, .206 * t.d * 1.06);
          t.add(t.SMOOTH, '#ef6a2e', .07, .9, .152, 0, .25, 0, .088, .062, .042); t.add(t.SMOOTH, '#c94a1a', .07, .92, .162, .2, .25, 0, .082, .034, .04); t.add(t.BOX, '#ffd23f', .072, .905, .2, 0, .25, 0, .1, .007, .006); t.add(t.BOX, '#ffd23f', .03, .89, .199, 0, .25, 0, .01, .03, .006);
        },
        arm(t) {
          wedge(t, [[.05, .078], [.073, .05], [.086, -.03], [.092, -.13]], 14, [CREAM, TEAL]);
          hoop(t, CREAM, .082, .016, 0, -.135, 0, 1.3); hoop(t, '#e9d6a8', .084, .012, 0, -.112, 0);
        },
        thigh(t) { t.add(t.turn([[.11, .03], [.13, -.05], [.138, -.2], [.1445, -.31], [.134, -.37], [.112, -.45], [0, -.48]]), PANTS, 0, 0, 0, 0, 0, 0, t.f * 1.01, 1, t.f * 1.01); if (t.side < 0) { t.add(t.BOX, '#e8b04a', -.02, -.2, -.139, -.06, .1, .08, .09, .1, .016); if (!t.few) for (let i = 0; i < 4; i++) t.add(t.BOX, CREAM, -.058 + i * .026, -.158, -.146, -.06, .1, .08, .012, .006, .006); } },
        calf(t) { t.add(t.turn([[0, .08], [.1, .05], [.108, -.03], [.103, -.15], [.09, -.155]]), PANTS, 0, 0, 0); hoop(t, ROLL, .096, .018, 0, -.15, 0, 1.5); hoop(t, '#a87242', .099, .012, 0, -.118, 0); }
      },
      hat: {
        body(t) {
          const g = notch(t.turn([[0, .119], [.07, .114], [.122, .092], [.151, .05], [.158, .004], [.21, .004], [.27, -.014], [.298, -.034], [.275, -.032], [.15, -.012]], t.few ? 14 : 28));
          t.paint(g, 512, 180, (c, w, h) => {
            c.fillStyle = STRAW; c.fillRect(0, 0, w, h); for (let j = 0; j < 30; j++) for (let i = 0; i < 64; i++) if ((i + j) % 2) { c.fillStyle = j % 5 ? '#d2a65c' : '#b98740'; c.fillRect(i * 8, j * 6, 8, 6); }
            c.fillStyle = '#d9342b'; c.fillRect(0, h * 3.1 / 9, w, h * .95 / 9); c.fillStyle = '#ffd23f'; c.fillRect(0, h * 3.5 / 9, w, 3); c.fillStyle = '#b07c38'; c.fillRect(0, h * 6.1 / 9, w, h * 1.2 / 9);
          }, 0, 1.748, -.018, .05, 0, 0, 1, 1, 1.13);
        }
      },
      props: {
        body(t) {
          // face towel, which is also the cushion for the pole
          t.ring('#ffffff', .1, .03, 0, 1.418, -.012, Math.PI / 2 - .12, 0, 0, 1.08, .95, 1.1);
          for (const s of [-1, 1]) { const y = s > 0 ? 1.25 : 1.28; t.add(t.BOX, '#ffffff', s * .1, y, .151, -.02, -s * .12, s * .03, .072, .28, .018); for (const q of [0, 1]) t.add(t.BOX, '#e23a30', s * .1, y - .1 + q * .022, .154, -.02, -s * .12, s * .03, .0735, .01, .018); if (!t.few) for (let i = 0; i < 5; i++) t.add(t.BOX, '#ffffff', s * .1 - .028 + i * .014, y - .15, .152, 0, 0, 0, .006, .03, .006); }
          const nape = (c, y, h, k = 1) => t.add(new THREE.CylinderGeometry(.212 * k, .226 * k, h, 8, 1, true, -.5, 1), c, 0, y, 0, 0, 0, 0, t.f, 1, t.d * 1.13); nape('#ffffff', 1.325, .17); nape('#e23a30', 1.268, .012, 1.02); nape('#e23a30', 1.29, .012, 1.015);
          // bamboo pole, bent by the weight
          const Z = -.108, P = [[-.74, 1.385], [-.5, 1.425], [-.25, 1.447], [0, 1.452], [.25, 1.447], [.5, 1.425], [.74, 1.385]];
          for (let i = 1; i < 7; i++) { t.rod(i % 2 ? '#e0b45c' : '#d3a348', P[i - 1][0], P[i - 1][1], Z, P[i][0], P[i][1], Z, .0235); t.rod('#9a6c2a', P[i - 1][0] - .008, P[i - 1][1], Z, P[i - 1][0] + .008, P[i - 1][1] + .001, Z, .028); } t.rod('#9a6c2a', .735, 1.386, Z, .752, 1.383, Z, .028);
          for (const s of [-1, 1]) {
            const X = s * .665, y0 = .575, y1 = .915;
            for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; t.rod(ROPE, X, 1.385, Z, X + Math.cos(a) * .165, y1 - .01, Z + Math.sin(a) * .165, .0075); } for (const q of [-.014, 0, .014]) t.rod(ROPE, X + q - .006, 1.4, Z, X + q + .006, 1.4, Z, .031);
            t.paint(even(t.turn([[.14, y0], [.146, y0 + .01], [.163, y1 - .012], [.166, y1]], t.few ? 14 : 24)), 512, 256, (c, w, h) => {
              const g = c.createLinearGradient(0, 0, w, 0), L = ['#8fa3ae', '#f4fbff', '#ffffff', '#b9c8d0', '#73858f', '#c9d6dc', '#ffffff', '#9fb1ba']; for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, L[i % 8]); c.fillStyle = g; c.fillRect(0, 0, w, h);
              for (const y of [22, 34, 206, 218]) { c.fillStyle = 'rgba(60,78,90,.55)'; c.fillRect(0, y, w, 4); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(0, y + 4, w, 3); }
              c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = '900 82px "Arial Black",sans-serif'; for (const x of [0, w / 2, w]) { c.strokeStyle = '#ffffff'; c.lineWidth = 13; c.strokeText('TAHO', x, 124, 168); c.fillStyle = '#d9342b'; c.fillText('TAHO', x, 124, 168); }
            }, X, 0, Z);
            hoop(t, '#f7fcff', .164, .011, X, y1, Z); hoop(t, '#8798a2', .143, .01, X, y0 + .006, Z);
            wedge(t, [[0, .032], [.05, .03], [.12, .02], [.158, .006]], 16, ['#ffffff', '#dfe9ee', '#a9bac3', '#eef5f8'], X, y1 + .004, Z); // lid
            for (const q of [-1, 1]) t.ring('#8798a2', .03, .007, X + q * .172, y1 - .07, Z, 0, 0, 0, .7, 1, 1);
            if (s < 0) for (let i = 0; i < 7; i++) t.add(t.turn([[.036, 0], [.05, .085], [.055, .087], [.055, .095], [.036, .09]], 10), i % 2 ? '#39b8b0' : '#ffffff', X + i * .003, y1 + .03 + i * .022, Z); // stack of cups
            else { t.add(t.CYL, '#8a3a12', X - .01, y1 + .1, Z, 0, 0, 0, .05, .12, .05); t.add(t.CYL, '#fff3d6', X - .01, y1 + .1, Z, 0, 0, 0, .0515, .05, .0515); t.add(t.CYL, '#d9342b', X - .01, y1 + .172, Z, 0, 0, 0, .04, .03, .04); // jar of arnibal
              const lx = X + .2; t.rod('#eef5f8', lx, .71, Z - .05, lx + .012, 1.02, Z - .05, .0085); t.ring('#eef5f8', .02, .0075, lx - .008, 1.02, Z - .05, 0, 0, 0, 1, 1, 1, 3.3); t.add(t.turn([[0, -.045], [.034, -.036], [.05, 0], [.052, .004], [.046, 0], [.03, -.03], [0, -.038]], 10), '#dbe6eb', lx, .7, Z - .05); } // ladle
          }
        },
        hang(t) { // cup of taho, wrapped by the fingers
          const z = .062; t.add(t.turn([[0, -.1], [.043, -.1], [.05, -.045]]), '#fff6e6', 0, 0, z); t.add(t.turn([[.05, -.045], [.053, -.02], [.055, .0]]), '#a2481a', 0, 0, z); t.add(t.turn([[.055, 0], [.06, .05]]), '#fffaf0', 0, 0, z); hoop(t, '#dff4f6', .061, .006, 0, .052, z);
          t.add(t.SMOOTH, '#fffaf0', 0, .05, z, 0, 0, 0, .056, .03, .056); t.add(t.SMOOTH, '#a2481a', .008, .066, z + .01, 0, 0, 0, .038, .018, .036);
          for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .012 + i * .0042; t.add(t.few ? t.LOW : t.LOWM, i % 3 ? '#ff7fa6' : '#ff4f86', Math.cos(a) * r, .088 - r * r * 9, z + Math.sin(a) * r, 0, 0, 0, .0135); }
          t.rod('#d9342b', .02, .05, z, .05, .16, z - .02, .006);
          for (const s of [-1, 1]) for (let i = 0; i < (s < 0 ? 3 : 1); i++) t.add(t.LOWM, t.k.skin, s * .046, .012 - i * .022, z + .012, 0, s * -.5, 0, .016, .0125, .036);
        }
      }
    };
  })();
  // DJ Tala, plays every fiesta: blue-tipped curls, giant headphones, wrap shades, neon 90s windbreaker, odd tights, high-tops, a boombox with glowing bars on her back and a record in her hand
  W.tala = (() => {
    const PI = Math.PI, L = '#c8f52a', B = '#2447e0', O = '#ff6a1a', K = '#17151f', W0 = '#ffffff', T0 = '#1fd3e6', H = '#24110e', rnd = n => { const v = Math.sin(n * 91.7 + 1.3) * 4375.85; return v - Math.floor(v); };
    const sheet = (nu, nv, p) => { const P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = p(i / nu, j / nv); P.push(q[0], q[1], -q[2]); U.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b + 1, a, b + 1, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const frame = (o, n) => { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(n[0], n[1], -n[2]).normalize()); return (x, y, z, rx = 0, ry = 0, rz = 0) => { const v = new THREE.Vector3(x, y, z).applyQuaternion(q), e = new THREE.Euler().setFromQuaternion(q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)))); return [o[0] + v.x, o[1] + v.y, o[2] - v.z, e.x, e.y, e.z]; }; };
    return {
      look: { top: K, bot: B, trim: O, kind: 'shorts', sleeve: 0, shoes: 'own', hs: 'bald', hair: H, ex: null, face: { jaw: .97, nose: 1.1, lip: '#a8324a', brow: 1.3, tilt: .12, browy: .012, browc: H, smile: 1.1 } },
      hair: { body(t) { // a cloud of curls with electric blue tips
        t.add(t.H, H, 0, 1.668, -.035, 0, 0, 0, .165, .158, .175); t.add(t.BALL, H, 0, 1.6, -.11, 0, 0, 0, .2, .17, .12);
        const n = t.few ? 46 : 104; for (let i = 0; i < n; i++) { const a = i * 2.39996, u = (i + .5) / n, y = 1.395 + u * (t.k.off && t.k.off.hat ? .32 : .385), k = (y - 1.56) / .25, rr = .245 * Math.sqrt(Math.max(.16, 1 - k * k)); let x = Math.sin(a) * rr * 1.06, z = -.055 + Math.cos(a) * rr * .88; if (z > .02 && y < 1.725) continue; if (z > -.1) x = Math.max(-.165, Math.min(.15, x)); if (z > .085) z = .085; const q = y + rnd(i) * .07 - .035, c = q < 1.455 ? T0 : q < 1.52 ? '#2f7bff' : q < 1.57 ? '#3a35b0' : rnd(i + 9) > .5 ? H : '#3f2019', s = (t.few ? .07 : .05) * (.85 + rnd(i + 2) * .35); t.add(t.few || i % 2 ? t.LOWM : t.BALL, c, x, y, z, 0, i, 0, s, s * .92, s); }
        if (!(t.k.off && t.k.off.hat)) for (let i = 0; i < (t.few ? 7 : 11); i++) { const q = t.few ? i / 6 : i / 10, x = (q - .5) * .27, k = i % 2; t.add(t.LOWM, k ? H : '#3f2019', x, 1.785 - x * x * 1.9 - k * .012, .075 + k * .03 - x * x * 1.5, 0, i, 0, .042); t.add(t.LOWM, k ? '#3f2019' : H, x * .9, 1.792 - x * x * 1.5, .0 - k * .03, 0, i, 0, .045); }
        if (!t.few) for (let i = 0; i < 12; i++) { const a = PI + (i - 5.5) * .34, x = Math.sin(a) * .25, z = -.05 + Math.cos(a) * .21; t.add(t.LOWM, i % 2 ? T0 : '#7df3ff', x, 1.375 + (i % 3) * .02, z, 0, 0, 0, .034); } } },
      clothes: {
        body(t) {
          const f = t.f, Q = [[.86, .18, .135], [.885, .198, .152], [.92, .208, .16], [1.05, .21, .158], [1.2, .222, .164], [1.3, .224, .158], [1.37, .2, .135], [1.415, .13, .105], [1.44, .105, .092], [1.5, .118, .104]];
          t.paint(sheet(t.few ? 20 : 32, Q.length - 1, (u, v) => { const [y, x, z] = Q[Math.round(v * (Q.length - 1))], a = u * 2 * PI, V = Math.max(0, 1 - Math.abs(a - PI) / .5) * (y > 1.38 ? .07 : 0); return [Math.sin(a) * x * f, y - V, -Math.cos(a) * z * f]; }), 512, 512, (g, w, h) => {
            const poly = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(q => g.lineTo(...q)); g.fill(); }, squig = (c, x, y, s, n = 4, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = c; g.lineWidth = 8; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(i * s, i % 2 ? -s * .8 : s * .3); g.stroke(); g.restore(); };
            g.fillStyle = L; g.fillRect(0, 0, w, h); poly(B, [[0, 60], [w / 2, 215], [w, 60], [w, 0], [0, 0]]); for (const X of [0, w]) { poly(B, [[X - 128, 62], [X + 128, 62], [X + 128, 120], [X, 250], [X - 128, 120]]); poly(O, [[X - 128, 120], [X, 250], [X + 128, 120], [X + 128, 175], [X, 305], [X - 128, 175]]); poly(W0, [[X - 128, 175], [X, 305], [X + 128, 175], [X + 128, 190], [X, 320], [X - 128, 190]]); }
            poly(O, [[128, 120], [w / 2, 215], [384, 120], [384, 170], [w / 2, 268], [128, 170]]); poly(W0, [[128, 170], [w / 2, 268], [384, 170], [384, 186], [w / 2, 284], [128, 186]]); poly(K, [[150, 300], [205, 320], [160, 365]]); poly(T0, [[330, 300], [385, 290], [365, 350]]); poly('#ff3fa0', [[190, 380], [235, 425], [180, 440]]); poly(B, [[290, 380], [335, 415], [290, 440]]);
            squig(K, 300, 340, 15, 5, .2); squig(B, 140, 405, 14, 4, -.3); squig(K, 340, 430, 13, 4, .1); squig(K, 30, 380, 15, 5, .1); squig('#ff3fa0', w - 110, 370, 15, 5, -.2); poly(T0, [[60, 420], [105, 410], [88, 455]]); squig(L, 190, 110, 15, 3); squig(L, 285, 105, 15, 3); g.fillStyle = K; for (const [x, y] of [[230, 320], [245, 335], [300, 300], [110, 330], [125, 345], [420, 430], [435, 415], [400, 330], [20, 440], [490, 440]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
            g.fillStyle = K; g.fillRect(w / 2 - 6, 40, 12, h - 84); g.fillStyle = '#d9dde4'; for (let y = 44; y < h - 50; y += 10) g.fillRect(w / 2 - 3, y, 6, 5); g.fillStyle = K; g.fillRect(0, h - 42, w, 42); g.fillStyle = O; g.fillRect(0, h - 28, w, 9); g.fillStyle = O; g.fillRect(0, 0, w, 12);
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          for (const s of [-1, 1]) { t.rod(W0, s * .03, 1.36, .145 * f, s * .035, 1.22, .172 * f, .005); t.add(t.LOW, O, s * .035, 1.21, .173 * f, 0, 0, 0, .01, .018, .01); }
        },
        arm(t) { const P = [[O, .07, [[0, .085], [.066, .06], [.085, 0], [.087, -.07], [.085, -.072]]], [W0, 0, [[.085, -.07], [.091, -.075], [.091, -.092], [.085, -.097]]], [B, 0, [[.083, -.095], [.086, -.1], [.082, -.2], [.074, -.27], [0, -.315]]]]; for (const [c, , q] of P) t.add(t.turn(q, t.few ? 8 : 12), c, 0, 0, 0); if (!t.few) for (let i = 0; i < 5; i++) { const a = i * 1.256; t.add(t.BOX, L, Math.sin(a) * .082, -.165 + (i % 2) * .03, Math.cos(a) * .082, 0, PI - a, .8, .036, .012, .008); t.add(t.BOX, L, Math.sin(a + .3) * .082, -.165 + (i % 2) * .03, Math.cos(a + .3) * .082, 0, PI - a - .3, -.8, .036, .012, .008); } },
        thigh(t) { const a = t.side < 0 ? -PI / 2 : PI / 2; for (const [c, w, o] of [[W0, 1.15, .003], [O, .8, .006], [L, .36, .009]]) t.add(new THREE.LatheGeometry([[.13, -.3], [.124, -.2], [.118, -.04], [.104, .01]].map(q => new THREE.Vector2(q[0] * t.f + o, q[1])), 4, a - w / 2, w), c, 0, 0, 0); },
        fore(t) { t.add(t.turn([[0, .05], [.07, .03], [.073, -.04], [.07, -.13], [.061, -.185], [.05, -.195]], t.few ? 8 : 12), L, 0, 0, 0); t.add(t.T.band, K, 0, -.205, 0, 0, 0, 0, .05, .036, .05); t.add(t.T.band, O, 0, -.1, 0, 0, 0, 0, .0735, .024, .0735); }
      },
      props: {
        body(t) {
          const f = t.f;
          // headphones
          if (t.k.off && t.k.off.hat) t.ring(O, .215, .016, 0, 1.6, -.02, PI / 2 - .2, 0, 0, .96, 1.2, 1, PI); // worn behind the neck under a big hat
          else { t.ring(K, .2, .016, 0, 1.645, -.03, 0, 0, 0, .99, 1, 1.7, PI); t.ring(O, .209, .009, 0, 1.645, -.03, 0, 0, 0, .99, 1, 2.3, PI); }
          for (const s of [-1, 1]) { const C = new THREE.CylinderGeometry(1, 1, 1, t.few ? 10 : 18); t.add(C, K, s * .178, 1.625, -.015, 0, 0, PI / 2, .072, .045, .068); t.add(C, O, s * .212, 1.625, -.015, 0, 0, PI / 2, .078, .032, .072); t.add(C, W0, s * .2285, 1.625, -.015, 0, 0, PI / 2, .05, .006, .046); t.add(C, B, s * .231, 1.625, -.015, 0, 0, PI / 2, .038, .007, .035); t.add(t.LOW, L, s * .234, 1.625, -.015, 0, 0, 0, .006, .016, .015); }
          // wrap shades
          const vis = (y0, y1, x, z, a) => sheet(t.few ? 10 : 16, 1, (u, v) => { const q = (u - .5) * 2 * a + PI, drop = v ? 0 : Math.pow(Math.abs(Math.cos(q)), 30) * .016; return [Math.sin(q) * x, y0 + (y1 - y0) * v + drop, -Math.cos(q) * z]; }); t.add(vis(1.594, 1.666, .163, .19, 1.15), O, 0, 0, 0); t.add(vis(1.628, 1.664, .164, .1915, 1.12), '#ffb22e', 0, 0, 0); t.add(vis(1.66, 1.674, .1645, .193, 1.5), K, 0, 0, 0); for (let i = 0; i < 2; i++) t.add(t.BOX, '#fff3c4', -.075 + i * .022, 1.636, .1755 + i * .006, 0, .35, -.4, .008 - i * .003, .042, .003);
          // boombox on a padded carrier
          const y = 1.115, z = -.275 * f, w = .47, h = .29, D = .115, back = z - D / 2; t.add(t.BOX, K, 0, 1.13, -.185 * f, 0, 0, 0, .24, .24, .06); t.add(t.BOX, '#f2f4f8', 0, y, z, 0, 0, 0, w, h, D); t.add(t.BOX, K, 0, y, back - .002, 0, 0, 0, w - .028, h - .028, .012); t.add(t.BOX, O, 0, y + h / 2 + .012, z, 0, 0, 0, w - .05, .026, D - .03); for (let i = 0; i < 6; i++) t.add(t.BOX, [L, T0, W0, '#ff3fa0', L, B][i], -.15 + i * .06, y + h / 2 + .03, z, 0, 0, 0, .036, .016, .04);
          for (const s of [-1, 1]) { const X = s * .143, C = new THREE.CylinderGeometry(1, 1, 1, t.few ? 12 : 22), Y = y - .012; for (const [c, r, d] of [[L, .088, .02], ['#2b2938', .077, .024], ['#6a6a7d', .062, .027], ['#3c3a4c', .05, .03]]) t.add(C, c, X, Y, back - d / 2 - .004, PI / 2, 0, 0, r, d, r); t.add(t.BALL, O, X, Y, back - .03, 0, 0, 0, .026, .026, .018); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) t.add(t.LOW, '#d9dde4', s * (w / 2 - .022) * (a > 0 ? 1 : .17), y + b * (h / 2 - .022), back - .009, 0, 0, 0, .007); t.add(t.BOX, '#f2f4f8', s * .17, y + h / 2 + .045, z - .01, 0, 0, 0, .024, .07, .03); }
          t.rod(B, -.18, y + h / 2 + .08, z - .01, .18, y + h / 2 + .08, z - .01, .016); t.rod('#d9dde4', -.2, y + h / 2, z + .02, -.34, 1.68, z - .03, .006, .003); t.add(t.LOW, O, -.34, 1.685, z - .03, 0, 0, 0, .014);
          const eq = t.paint(new THREE.PlaneGeometry(.118, .225), 128, 244, (g, w, h) => { g.fillStyle = '#0a0812'; g.fillRect(0, 0, w, h); const H = [5, 8, 6, 9, 4]; for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) { g.fillStyle = k < H[i] ? (k > 6 ? '#ff3b3b' : k > 4 ? '#ffb020' : '#5dff4a') : '#23202f'; g.fillRect(8 + i * 23, 142 - k * 15, 19, 11); } g.fillStyle = '#1b2b8a'; g.fillRect(8, 164, 112, 72); g.fillStyle = '#ffd23f'; g.font = '900 25px "Arial Black",sans-serif'; g.textAlign = 'center'; g.fillText('FIESTA', w / 2, 194, 104); g.fillStyle = '#5df2ff'; g.fillText('LIVE', w / 2, 225, 90); }, 0, y, back - .0095); eq.material.emissive = new THREE.Color('#ffffff'); eq.material.emissiveMap = eq.material.map; eq.material.emissiveIntensity = .75;
          for (const s of [-1, 1]) t.rope(K, [[s * .1, 1.25, -.17 * f], [s * .15 * f, 1.4, -.1], [s * .158 * f, 1.425, -.01], [s * .155 * f, 1.37, .11 * f], [s * .15 * f, 1.22, .16 * f], [s * .17 * f, 1.06, .115 * f], [s * .19 * f, 1.02, -.04], [s * .1, 1.03, -.17 * f]], .013);
        },
        thigh(t) { // odd tights: stripes on one leg, checks on the other
          const q = [[.0965, -.08], [.0885, -.19], [.0815, -.27], [.0785, -.3], [.0755, -.33], [.0725, -.36], [.07, -.39], [.0675, -.42]], r = y => { for (let i = 1; i < q.length; i++) if (y >= q[i][1]) { const k = (y - q[i][1]) / (q[i - 1][1] - q[i][1]); return q[i][0] + (q[i - 1][0] - q[i][0]) * k; } return .067; };
          for (let i = 0; i < 6; i++) { const a = -.28 - i * .03, b = a - .03; t.add(t.turn([[r(a) + .003, a], [r(b) + .003, b]], 10), t.side < 0 ? (i % 2 ? W0 : K) : O, 0, 0, 0); if (t.side > 0) for (let k = 0; k < 5; k++) { const c = (k + (i % 2) * .5) * 1.2566; t.add(t.BOX, K, Math.sin(c) * r(a - .015) * 1.0, a - .015, Math.cos(c) * r(a - .015), 0, PI - c, 0, .042, .029, .012); } } },
        calf(t) {
          const q = [[.07, .04], [.0685, 0], [.0745, -.06], [.0775, -.1], [.0735, -.16], [.066, -.21], [.06, -.25], [.055, -.28]], r = y => { for (let i = 1; i < q.length; i++) if (y >= q[i][1]) { const k = (y - q[i][1]) / (q[i - 1][1] - q[i][1]); return q[i][0] + (q[i - 1][0] - q[i][0]) * k; } return .055; };
          for (let i = 0; i < 9; i++) { const a = .025 - i * .03, b = a - .03; t.add(t.turn([[r(a) + .002, a], [r(b) + .002, b]], 10), t.side < 0 ? (i % 2 ? W0 : K) : O, 0, 0, 0); if (t.side > 0) for (let k = 0; k < 5; k++) { const c = (k + (i % 2) * .5) * 1.2566; t.add(t.BOX, K, Math.sin(c) * r(a - .015), a - .015, Math.cos(c) * r(a - .015), 0, PI - c, 0, .038, .029, .012); } }
          // high-top sneakers
          const c = t.side < 0 ? L : T0; t.add(t.turn([[.05, -.235], [.062, -.24], [.064, -.3], [.06, -.38], [0, -.39]], 10), c, 0, 0, -.005, 0, 0, 0, 1, 1, 1.12); t.add(t.BALL, c, 0, -.365, .06, 0, 0, 0, .062, .052, .125); t.add(t.BALL, W0, 0, -.378, .135, 0, 0, 0, .053, .034, .056); t.add(t.BALL, W0, 0, -.395, .055, 0, 0, 0, .068, .026, .147); t.add(t.BALL, O, 0, -.408, .055, 0, 0, 0, .07, .014, .15); t.add(t.T.band, K, 0, -.245, -.004, 0, 0, 0, .066, .02, .072); t.add(t.BOX, W0, 0, -.3, .06, -.25, 0, 0, .034, .11, .014); for (let i = 0; i < 4; i++) t.add(t.BOX, O, 0, -.268 - i * .024, .067 + i * .009, 0, 0, 0, .05, .009, .012); for (const s of [-1, 1]) t.add(t.CYL, O, s * .064, -.3, -.004, 0, 0, PI / 2, .019, .008, .019);
        },
        fore(t) {
          if (t.side > 0) { for (let i = 0; i < 2; i++) t.add(t.T.band, i ? T0 : O, 0, -.222 - i * .012, 0, 0, 0, 0, .04, .01, .04); return; }
          // vinyl record, pinched at the rim
          const r = .165, n = new THREE.Vector3(-.35, .6, .72).normalize(), d = new THREE.Vector3(-.25, -.62, .5); d.addScaledVector(n, -d.dot(n)).normalize(); const o = [d.x * (r - .02), -.3 + d.y * (r - .02), d.z * (r - .02)], F = frame(o, [n.x, n.y, n.z]), C = s => new THREE.CylinderGeometry(1, 1, 1, s), A = (g, c, p, sx, sy, sz) => t.add(g, c, ...p, sx, sy, sz);
          A(C(t.few ? 16 : 30), K, F(0, 0, 0, PI / 2), r, .009, r); for (const s of [-1, 1]) { for (const q of [.145, .118, .09]) A(new THREE.TorusGeometry(q, .0022, 3, t.few ? 14 : 28), '#4a4760', F(0, 0, s * .004), 1, 1, 1); for (const a of [.6, .6 + PI]) A(new THREE.CircleGeometry(r * .95, 3, a, .32), '#5d5a78', F(0, 0, s * .0052, 0, s < 0 ? PI : 0), 1, 1, 1); }
          t.paint(new THREE.CylinderGeometry(.064, .064, .015, 20), 256, 256, (g, w, h) => { g.fillStyle = O; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(w / 2, h / 2, 96, 0, 7); g.fill(); g.fillStyle = B; g.font = '900 50px "Arial Black",sans-serif'; g.textAlign = 'center'; g.fillText('FIESTA', w / 2, 100, 170); g.fillText('MIX', w / 2, 196, 120); g.fillStyle = K; g.beginPath(); g.arc(w / 2, h / 2, 13, 0, 7); g.fill(); }, ...F(0, 0, 0, PI / 2));
        }
      }
    };
  })();
  // Tanod Rey, barangay watchman: navy uniform, loud vest with BARANGAY TANOD on the back, shoulder radio, whistle, batuta, a HINTO paddle and a big flashlight
  W.tanod = (() => {
    const NV = '#253a73', DN = '#172447', LM = '#d6f21d', RF = '#f4f8f2', GY = '#b9c4cc', BK = '#1a1c23', GO = '#ffc531', RD = '#e0201f', WD = '#b06a32';
    const PR = [[.8, .222], [.9, .213], [1.05, .205], [1.18, .213], [1.29, .226], [1.35, .215], [1.392, .168], [1.425, .12]];
    const R = y => { let i = 1; while (i < PR.length - 1 && PR[i][0] < y) i++; const [a, p] = PR[i - 1], [b, q] = PR[i]; return p + (q - p) * (y - a) / (b - a); };
    const wrap = (f, d, y0, y1, seg, rows) => { // left half of the picture = back, right half = front
      const P = [], N = [], U = [], I = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
        const h = i < seg / 2 ? 0 : 1, v = i === seg ? 1 : (i / seg * 2) % 1, a = -Math.PI / 2 + i / seg * Math.PI * 2, y = y0 + (y1 - y0) * j / rows, r = R(y), e = (R(y + .01) - R(y - .01)) / .02, l = v * 2 - 1, s = .8 * Math.sin(l * Math.PI / 2) + .2 * l;
        const n = new THREE.Vector3(Math.sin(a) / f, -e, Math.cos(a) / d).normalize(); P.push(Math.sin(a) * r * f, y, Math.cos(a) * r * d); N.push(n.x, n.y, n.z); U.push(i === seg ? 1 : (h + (s + 1) / 2) / 2, j / rows);
        if (i < seg && j < rows) { const q = j * (seg + 1) + i, w = q + seg + 1; I.push(q, q + 1, w + 1, q, w + 1, w); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
    };
    const tube = (t, col, pts, r, n = 18, m = 7) => t.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, -z))), t.few ? Math.ceil(n * .45) : n, r, t.few ? 4 : m), col);
    return {
      look: { top: NV, bot: '#2c3a66', trim: BK, kind: 'pants', sleeve: 1, shoes: 'own', mus: 0, face: { jaw: 1.14, nose: 1.2, brow: 1.9, tilt: .2, browy: -.004, smile: .95, lid: '#7a4a30' } },
      hair: { body(t) { t.add(t.BALL, t.k.hair, 0, 1.482, .13, .5, 0, 0, .034, .028, .022); t.add(t.BALL, t.k.hair, 0, 1.505, .146, .2, 0, 0, .016, .022, .011); } }, // goatee
      clothes: {
        body(t) {
          const few = t.few, f = t.f;
          t.paint(wrap(f, t.d * 1.13, .83, 1.42, few ? 20 : 32, few ? 7 : 12), 512, 512, (g, w, h) => {
            const S = h / .59, Y = y => (1.42 - y) * S; g.fillStyle = LM; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,150,0,.22)'; for (let y = 0; y < h; y += 9) for (let x = (y / 9 | 0) % 2 * 4; x < w; x += 8) g.fillRect(x, y, 2, 3);
            const band = (x, y, a, b) => { g.fillStyle = '#ff7a1a'; g.fillRect(x - 5, y - 7, a + 10, b + 14); g.fillStyle = RF; g.fillRect(x, y, a, b); g.fillStyle = 'rgba(120,140,150,.35)'; if (a > b) for (let i = x; i < x + a; i += 10) g.fillRect(i, y, 4, b); else for (let i = y; i < y + b; i += 10) g.fillRect(x, i, a, 4); };
            band(0, Y(.985), w, 42); for (const x of [318, 436]) band(x, 0, 18, Y(.985)); 
            g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const word = (s, y, size, max, tall) => { g.save(); g.font = `900 ${size}px "Arial Black",Impact,sans-serif`; const k = max / g.measureText(s).width; g.translate(128, y); g.scale(k, tall); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeText(s, 0, 0); g.fillStyle = '#101a3c'; g.fillText(s, 0, 0); g.restore(); };
            word('BARANGAY', Y(1.268), 50, 158, 1.45); word('TANOD', Y(1.128), 100, 188, 1.5);
            g.fillStyle = '#101a3c'; g.fillRect(379, 0, 10, h); g.fillStyle = GY; for (let y = 0; y < h; y += 10) g.fillRect(381, y, 6, 5); // zip
            g.fillStyle = 'rgba(90,120,0,.5)'; for (const x of [296, 412]) { g.fillRect(x, Y(.9), 62, 5); }
            g.globalCompositeOperation = 'destination-out'; for (const x of [0, 256, 512]) { g.beginPath(); g.ellipse(x, Y(1.34), 44, 128, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(348, -4); g.lineTo(420, -4); g.lineTo(384, 112); g.fill(); g.globalCompositeOperation = 'source-over';
            g.strokeStyle = '#ff7a1a'; g.lineWidth = 11; for (const x of [0, 256, 512]) { g.beginPath(); g.ellipse(x, Y(1.34), 47, 131, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(345, -4); g.lineTo(384, 118); g.lineTo(423, -4); g.stroke(); g.fillStyle = '#ff7a1a'; g.fillRect(0, h - 15, w, 15);
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { cut: 1, both: 1 });
          t.add(t.turn([[.098, 0], [.108, .022], [.098, .05], [.088, .05]]), DN, 0, 1.402, .004, -.1, 0, 0, 1.05, 1, 1); for (const s of [-1, 1]) t.add(t.BOX, DN, s * .045, 1.392, .112, -.7, s * .3, s * .6, .075, .07, .012); // collar
          t.add(t.CYL, GO, .125, 1.2, .17 * f, Math.PI / 2 - .05, -.25, 0, .026, .008, .026); t.add(t.LOWM, '#ffffff', .125, 1.2, .176 * f, 0, 0, 0, .012, .012, .006);
        },
        arm(t) { const s = t.side < 0 ? -1 : 1; t.add(t.turn([[.0, .088], [.05, .072], [.082, .02], [.09, -.05], [.094, -.15], [.082, -.152]]), NV, 0, -.004, 0); t.add(t.T.band, DN, 0, -.142, 0, 0, 0, 0, .097, .036, .097); t.add(t.T.band, LM, 0, -.118, 0, 0, 0, 0, .0955, .01, .0955);
          t.add(t.CYL, GO, s * .0875, -.055, 0, 0, 0, Math.PI / 2, .029, .01, .029); t.add(t.CYL, '#2f8f4e', s * .0905, -.055, 0, 0, 0, Math.PI / 2, .022, .01, .022); t.add(t.BOX, '#ffffff', s * .0945, -.055, 0, 0, 0, 0, .006, .026, .009); t.add(t.BOX, '#ffffff', s * .0945, -.046, 0, 0, 0, 0, .006, .009, .026); },
        thigh(t) { const s = t.side < 0 ? -1 : 1, f = t.f; t.add(t.BOX, LM, s * .112 * f, -.11, .012, 0, 0, s * -.02, .012, .18, .016); t.add(t.BOX, '#223058', s * .106 * f, -.27, 0, 0, 0, s * .1, .036, .15, .125); t.add(t.BOX, DN, s * .111 * f, -.205, 0, 0, 0, s * .1, .038, .04, .132); t.add(t.LOW, GO, s * .134 * f, -.212, 0, 0, 0, 0, .006, .009, .009); },
        fore(t) { if (t.side < 0) return; t.add(t.T.band, BK, 0, -.2, 0, 0, 0, 0, .042, .03, .042); t.add(t.CYL, GO, .034, -.2, 0, 0, 0, Math.PI / 2, .024, .014, .024); t.add(t.CYL, '#e9fbff', .039, -.2, 0, 0, 0, Math.PI / 2, .018, .012, .018); }
      },
      hat: {
        body(t) { const few = t.few; // watchman's cap: tall front, loud piping, gold shield
          t.add(t.turn([[0, .142], [.07, .138], [.128, .118], [.164, .07], [.176, .01], [.177, -.022], [.166, -.024]], few ? 10 : 18), DN, 0, 1.722, -.008, 0, 0, 0, 1, 1, 1.07);
          t.add(t.T.band, LM, 0, 1.716, -.008, 0, 0, 0, .1805, .03, .1935); t.add(t.T.band, RF, 0, 1.716, -.008, 0, 0, 0, .182, .01, .195);
          t.add(t.SMOOTH, LM, 0, 1.7, .215, -.2, 0, 0, .134, .013, .115); t.add(t.SMOOTH, DN, 0, 1.706, .212, -.2, 0, 0, .127, .015, .109); t.add(t.LOW, LM, 0, 1.864, -.008, 0, 0, 0, .017, .008, .017);
          const sh = new THREE.Shape(); sh.moveTo(0, -.04); sh.quadraticCurveTo(.036, -.018, .034, .024); sh.quadraticCurveTo(.015, .024, 0, .036); sh.quadraticCurveTo(-.015, .024, -.034, .024); sh.quadraticCurveTo(-.036, -.018, 0, -.04); t.add(new THREE.ExtrudeGeometry(sh, { depth: .01, bevelEnabled: false, curveSegments: 4 }), GO, 0, 1.782, .176, .28, Math.PI, 0);
          for (let i = 0; i < 5; i++) t.add(t.LOW, '#ffffff', Math.sin(i * 1.257) * .0095, 1.787 + Math.cos(i * 1.257) * .0095, .19, 0, 0, 0, .006, .006, .004);
          t.add(t.BALL, '#14161d', 0, 1.735, -.188, -.28, 0, 0, .046, .034, .014); t.add(t.BOX, LM, 0, 1.716, -.203, 0, 0, 0, .034, .022, .008);
        }
      },
      props: {
        body(t) {
          const few = t.few, f = t.f;
          // belt with pouches, keys, batuta and a coil of rope
          t.add(t.T.band, BK, 0, .905, 0, 0, 0, 0, (few ? .238 : .228) * f, .05, (few ? .268 : .256) * t.d); t.add(t.BOX, GY, 0, .905, .258 * t.d, 0, 0, 0, .07, .046, .016); t.add(t.BOX, BK, 0, .905, .258 * t.d + .006, 0, 0, 0, .04, .022, .01);
          for (const s of [-1, 1]) { t.add(t.BOX, '#2b2e39', s * .12 * f, .9, .152 * f, 0, -s * .55, 0, .07, .085, .04); t.add(t.BOX, '#3b3f4d', s * .123 * f, .927, .159 * f, 0, -s * .55, 0, .074, .034, .042); }
          t.rod(WD, .262, .97, .02, .285, .565, -.055, .019, .023); t.add(t.LOWM, WD, .286, .557, -.056, 0, 0, 0, .025, .018, .025); t.add(t.LOWM, WD, .2615, 1.0, .0255, 0, 0, 0, .023, .02, .023); t.rod('#7a431c', .2615, .985, .023, .2625, .955, .017, .0235); for (const y of [.63, .66]) { const u = (.97 - y) / .405; t.add(t.CYL, '#7a431c', .262 + .023 * u, y, .02 - .075 * u, -.18, 0, .05, .0245, .009, .0245); }
          t.ring(BK, .031, .009, .2605, .915, .008, Math.PI / 2, 0, 0); t.add(t.BOX, BK, .238, .9, .004, 0, 0, 0, .016, .07, .04);
          for (let i = 0; i < 3; i++) t.ring(i % 2 ? '#d98a1f' : '#f2a73a', .068 - i * .004, .0125, -.115, .855, -.178 - i * .018, .1, .1, .0, 1, 1.12, 1); t.add(t.BOX, '#c9761a', -.115, .925, -.195, .1, 0, 0, .03, .045, .064); t.add(t.BOX, BK, -.115, .9, -.172, 0, 0, 0, .03, .06, .03);
          t.ring(GY, .022, .004, -.235, .865, .05, 0, Math.PI / 2, 0); for (let i = 0; i < 3; i++) { t.add(t.BOX, [GO, GY, GO][i], -.237, .815, .035 + i * .015, (i - 1) * .3, 0, 0, .004, .05, .009); }
          // HINTO paddle tucked behind the shoulder
          const sx = .335, sy = 1.6, sz = -.25, a = Math.atan2(sx - .215, sy - .9); t.rod('#f4f1ea', .215, .86, -.205, sx - .02, sy - .1, sz, .0145); t.rod(RD, .215, .86, -.205, .227, .935, -.21, .019);
          t.paint(new THREE.CylinderGeometry(.118, .118, .016, 8), 256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = RD; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4; g.lineTo(128 + Math.cos(q) * 112, 128 + Math.sin(q) * 112); } g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 68px "Arial Black",Impact,sans-serif'; const k = 190 / g.measureText('HINTO').width; g.translate(128, 128); g.rotate(-Math.PI / 2); g.scale(k, 1.25); g.fillText('HINTO', 0, 0); }, sx, sy, sz, Math.PI / 2, 0, 0);
          t.add(t.BOX, GY, sx - .016, sy - .09, sz - .011, 0, 0, -a, .03, .05, .01);
          // sling that carries the paddle, and the whistle cord
          tube(t, BK, [[.25, 1.13, -.225], [.2, 1.25, -.19], [.17, 1.375, -.11], [.165, 1.418, -.01], [.15, 1.37, .12], [.07, 1.25, .182 * f], [-.06, 1.1, .176 * f], [-.17, .98, .14], [-.222 * f, .925, .03]], .0125, 28, 6); t.ring(BK, .022, .008, .256, 1.13, -.224, Math.PI / 2, 0, 0);
          tube(t, RD, [[-.065, 1.43, .08], [-.055, 1.35, .158], [-.015, 1.25, .186 * f], [.02, 1.16, .193 * f], [.042, 1.1, .183 * f], [.062, 1.16, .194 * f], [.07, 1.28, .183 * f], [.065, 1.43, .08]], .0055, 22, 5);
          t.add(t.CYL, GO, .042, 1.052, .19 * f, 0, 0, Math.PI / 2, .027, .034, .027); t.add(t.BOX, GO, .042, 1.07, .19 * f + .03, 0, 0, 0, .03, .016, .056); t.ring(GY, .012, .003, .043, 1.086, .182 * f, 0, Math.PI / 2, 0); t.add(t.LOW, BK, .042, 1.0785, .19 * f + .008, 0, 0, 0, .012, .006, .01);
          // shoulder radio with a curly cord
          const rx = -.15, ry = 1.345, rz = .142 * f; t.add(t.BOX, BK, rx, ry, rz, -.18, .2, 0, .072, .125, .046); for (let i = 0; i < 4; i++) t.add(t.BOX, '#5b6170', rx - .002, ry - .004 - i * .012, rz + .024 + i * .002, -.18, .2, 0, .046, .005, .008); t.add(t.BOX, '#7dffb0', rx - .001, ry + .036, rz + .018, -.18, .2, 0, .042, .024, .008); t.add(t.LOWM, RD, rx + .024, ry + .068, rz - .012, 0, 0, 0, .009, .01, .009); t.rod(BK, rx - .024, ry + .055, rz - .015, rx - .034, 1.575, rz - .055, .0085, .0055); t.add(t.LOWM, LM, rx - .034, 1.58, rz - .056, 0, 0, 0, .01, .012, .01);
          const c = [], n = few ? 16 : 44; for (let i = 0; i <= n; i++) { const u = i / n, q = u * 6.2832 * (few ? 4 : 9); c.push([rx - .01 - .05 * u + Math.cos(q) * .0085, ry - .065 - u * .33, .158 * f - u * .01 + .014 * Math.sin(u * 3.14) + Math.sin(q) * .0085]); } tube(t, '#2b2e39', c, .0035, few ? 36 : 90, 4);
        },
        fore(t) { if (t.side > 0) return; const few = t.few, sk = t.k.skin, A = -2.42, c = Math.cos(A), s = -Math.sin(A), p = l => [0, -.292 + c * l, s * l], cyl = (col, l0, l1, r0, r1) => t.rod(col, ...p(l0), ...p(l1), r0, r1);
          cyl(BK, -.115, .085, .0225); for (const l of [-.1, -.082, -.064, .04, .058]) cyl('#3b3f4d', l - .005, l + .005, .0255); cyl(LM, -.128, -.114, .025); cyl(LM, .078, .092, .028); cyl(BK, .09, .135, .028, .058); cyl('#2b2e39', .135, .185, .063, .065); cyl(LM, .166, .182, .068); cyl('#fff3b8', .182, .189, .058); t.add(t.BOX, RD, 0, p(.02)[1] + .018, p(.02)[2] + .019, A, 0, 0, .014, .03, .012);
          const m = t.paint(new THREE.CylinderGeometry(.175, .058, .42, few ? 10 : 18, 1, true), 32, 128, (g, w, h) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, 'rgba(255,232,150,.62)'); q.addColorStop(.45, 'rgba(255,222,120,.26)'); q.addColorStop(1, 'rgba(255,214,100,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }, ...p(.399), A, 0, 0, 1, 1, 1, { clear: 1, both: 1 }); m.castShadow = false; m.material.depthWrite = false; m.material.emissive.set('#ffdf8a'); m.material.emissiveIntensity = .55;
          for (let i = 0; i < 4; i++) { const q = p(-.03 + i * .0165); t.add(t.LOWM, sk, .012, q[1] + .012, q[2] + .019, A, 0, 0, .021, .0085, .012); }
        },
        calf(t) { const few = t.few; // trousers tucked into laced boots
          t.add(t.BALL, t.k.bot, 0, -.155, 0, 0, 0, 0, .1, .045, .1); t.add(t.turn([[.05, -.39], [.078, -.37], [.088, -.33], [.092, -.26], [.097, -.175], [.084, -.172]], few ? 9 : 14), BK, 0, 0, 0); t.add(t.T.band, '#3b3f4d', 0, -.182, 0, 0, 0, 0, .1, .02, .1);
          t.add(few ? t.BALL : t.SMOOTH, BK, 0, -.368, .055, 0, 0, 0, .07, .062, .145); t.add(t.BALL, '#3b3f4d', 0, -.365, .135, 0, 0, 0, .058, .05, .068); t.add(t.BOX, '#4a4438', 0, -.416, .075, 0, 0, 0, .122, .026, .2); t.add(t.BOX, '#4a4438', 0, -.41, -.04, 0, 0, 0, .104, .04, .07); for (let i = 0; i < (few ? 3 : 5); i++) t.add(t.BOX, LM, 0, -.205 - i * .026, .0955 - i * .0018, 0, 0, i % 2 ? .35 : -.35, .05, .008, .012);
        }
      }
    };
  })();
  // Aling Tess: a headful of pink curlers, a loud leopard duster with flounces, a towel at her waist, a megaphone, and a fan the size of her news
  W.tess = (() => {
    // cloth(fn, nu, nv): a surface from fn(u, v) -> [x, y, z]; seen from outside u runs left to right and v runs up
    const cloth = (fn, nu, nv, shut) => { const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); p.push(q[0], q[1], -q[2]); uv.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); if (shut) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; };
    // at(t, place): same add and rod, but inside a turned frame
    const at = (t, x, y, z, rx = 0, ry = 0, rz = 0) => { const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, -z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)); return { M, add(geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { const g = geo.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, -z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))).applyMatrix4(M); t.add(g, col); } }; };
    // quilt: the same surface in coloured squares (plaid, stripes) without a texture. us and vs are the lines, ink(i, j) the colour of a square
    const quilt = (t, fn, us, vs, ink, shut, M) => { const nu = us.length - 1, nv = vs.length - 1, g = cloth((u, v) => fn(us[Math.round(u * nu)], vs[Math.round(v * nv)]), nu, nv, shut), by = {}; if (M) g.applyMatrix4(M); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; (by[ink(i, j)] = by[ink(i, j)] || []).push(a, a + 1, b, a + 1, b + 1, b); } for (const c in by) { const q = g.clone(); q.setIndex(by[c]); t.add(q, c); } };
    const lines = (n, ...w) => { const L = [0], s = w.reduce((a, b) => a + b) * n; for (let i = 0; i < n * w.length; i++) L.push(L[i] + w[i % w.length] / s); return L; };
    // tape: a flat strap w wide and h thick along points
    const tape = (pts, w, h, n = 6) => cloth((u, v) => { const m = pts.length - 1, i = Math.round(v * m), a = new THREE.Vector3(...pts[Math.max(0, i - 1)]), c = new THREE.Vector3(...pts[Math.min(m, i + 1)]), T = c.sub(a).normalize(), X = new THREE.Vector3(1, 0, 0), W = X.sub(T.clone().multiplyScalar(X.dot(T))).normalize(), N = T.clone().cross(W), q = u * 6.2832, p = pts[i]; return [0, 1, 2].map(k => p[k] + W.getComponent(k) * Math.sin(q) * w / 2 + N.getComponent(k) * Math.cos(q) * h / 2); }, n, pts.length - 1, 1);
    const mix = (T, y) => { for (let i = 1; i < T.length; i++) if (y >= T[i][0]) { const a = T[i - 1], b = T[i], k = Math.min(1, (y - b[0]) / (a[0] - b[0])); return [b[1] + (a[1] - b[1]) * k, b[2] + (a[2] - b[2]) * k]; } return T[T.length - 1].slice(1); };

    const GOWN = [[1.43, .09, .08], [1.38, .178, .115], [1.3, .216, .15], [1.18, .2, .15], [1.03, .184, .148], [.92, .204, .176], [.78, .236, .206], [.64, .262, .23], [.5, .28, .246]];
    const INK = { sea: '#12b3ac', deep: '#0b8f92', pink: '#ff3f8e', hot: '#d91f6e', orange: '#ff8a1f', lime: '#b9e02f', sun: '#ffd23f', plum: '#4a1746', cream: '#fff4dc', gold: '#ffc531' };
    const even = n => Array.from({ length: n + 1 }, (_, i) => i / n);
    return {
      look: { top: INK.sea, bot: INK.sea, trim: INK.sun, kind: 'skirt', sleeve: 1, shoes: 'own', hs: 'bald', hair: '#3a1f16', ex: null, face: { jaw: .96, nose: .95, brow: .4, tilt: 0, browc: '#cf9666', lash: 1, lid: '#2f9fe0', cheek: '#ef6f7f', lip: '#e0245e', smile: 1.2 } },
      hair: {
        body(t) {
          const h = '#3a1f16'; t.add(t.H, h, 0, 1.668, -.032, 0, 0, 0, .161, .158, .168); t.add(t.BALL, h, 0, 1.59, -.085, 0, 0, 0, .14, .115, .09); for (const s of [-1, 1]) t.add(t.BALL, h, s * .14, 1.66, .035, 0, 0, 0, .018, .055, .032);
          // rollers: [x, y, z, rx, ry, rz, length]
          const roll = (x, y, z, rx, ry, rz, l, c = INK.pink) => { const o = at(t, x, y, z, rx, ry, rz); o.add(t.CYL, c, 0, 0, 0, 0, 0, 0, .0335, l, .0335); o.add(t.CYL, h, 0, 0, 0, 0, 0, 0, .0365, l * .36, .0365); for (const s of [-1, 1]) { o.add(t.CYL, '#ff8fbd', 0, s * l * .47, 0, 0, 0, 0, .037, .01, .037); o.add(t.CYL, INK.plum, 0, s * l * .502, 0, 0, 0, 0, .022, .004, .022); if (!t.few) o.add(t.CYL, '#ff8fbd', 0, s * l * .3, 0, 0, 0, 0, .0352, .007, .0352); } o.add(t.BOX, '#fff4dc', 0, 0, -.036, 0, 0, 0, .007, l * .62, .006); };
          const Q = Math.PI / 2; roll(0, 1.787, .098, 0, 0, Q, .15); roll(0, 1.822, .024, 0, 0, Q, .165); roll(0, 1.82, -.056, 0, 0, Q, .165, INK.lime); roll(0, 1.782, -.13, 0, 0, Q, .165); roll(0, 1.715, -.182, 0, 0, Q, .165); roll(0, 1.637, -.196, 0, 0, Q, .165); roll(0, 1.56, -.175, 0, 0, Q, .15, INK.lime);
          for (const s of [-1, 1]) { roll(s * .135, 1.755, .045, .5, 0, -s * -.62, .1); roll(s * .157, 1.73, -.045, .1, 0, s * .5, .11); roll(s * .142, 1.718, -.13, -.3, 0, s * .45, .11); roll(s * .168, 1.625, -.075, 0, 0, s * .05, .1); roll(s * .135, 1.6, -.155, -.1, 0, s * .08, .105); }
          // one brow knows everything
          for (const [s, y, a, b] of [[1, 1.672, .1, -.16], [-1, 1.699, .5, -.34]]) { t.add(t.BOX, h, s * .038, y, .156, 0, -s * .2, s * a, .036, .0115, .012); t.add(t.BOX, h, s * .07, y + (s < 0 ? .002 : -.001), .148, 0, -s * .42, s * b, .038, .0095, .012); }
          t.add(t.LOW, '#3a1f16', .05, 1.557, .149, 0, 0, 0, .008, .008, .005);
        }
      },
      clothes: {
        body(t) {
          const f = t.f, n = t.few ? 20 : 34, fr = t.few ? 36 : 64;
          const gown = cloth((u, v) => { const a = u * 6.2832, y = .56 + v * .87, [x, z] = mix(GOWN, y); return [Math.sin(a) * x * f, y, -Math.cos(a) * z * f]; }, n, t.few ? 9 : 14, 1);
          t.paint(gown, 512, 384, (g, w, h) => { // leopard, but make it fiesta
            g.fillStyle = INK.sea; g.fillRect(0, 0, w, h); g.fillStyle = INK.deep; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 64 - 20, 0); g.lineTo(i * 64 + 6, 0); g.lineTo(i * 64 - 30, h); g.lineTo(i * 64 - 56, h); g.fill(); }
            let k = 0; for (let y = 22; y < h + 20; y += 46) for (let x = (y / 46 | 0) % 2 ? 0 : 26; x < w + 26; x += 52) { k++; const q = x % w, c = k % 3 ? INK.pink : INK.orange, r = 15 + (k * 7 % 5), a = k * 1.9; for (const X of [q - w, q, q + w]) { g.fillStyle = c; g.beginPath(); g.ellipse(X, y, r, r * .8, a, 0, 7); g.fill(); g.strokeStyle = INK.plum; g.lineCap = 'round'; g.lineWidth = 8; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(X, y, r + 1, r * .8 + 1, a, i * 2.1, i * 2.1 + 1.35); g.stroke(); } } g.fillStyle = INK.lime; g.beginPath(); g.arc((q + 26) % w, y + 20, 4.5, 0, 7); g.fill(); }
            g.fillStyle = INK.sun; g.fillRect(0, h - 10, w, 10);
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          // flounces at the hem and round the shoulders
          const frill = (y0, y1, x0, x1, dz, amp, k, ink, e = 1) => quilt(t, (u, v) => { const a = u * 6.2832, q = 1 - v, r = (x0 + (x1 - x0) * q ** e) * f * (1 + amp * q * Math.sin(a * k)); return [Math.sin(a) * r, y1 + (y0 - y1) * q + q * .012 * Math.cos(a * k), -Math.cos(a) * r * dz]; }, even(fr), [0, .14, .55, 1], ink, 1);
          frill(.42, .6, .268, .345, .9, .07, 16, (i, j) => j ? INK.orange : INK.sun); frill(.54, .72, .248, .315, .89, .07, 14, (i, j) => j ? INK.pink : INK.sun);
          frill(1.27, 1.425, .09, .262, .74, .06, 13, (i, j) => j ? INK.pink : INK.sun, .62);
          // striped towel knotted at the waist
          const B = ['#fff6df', INK.sun, '#fff6df', INK.orange]; quilt(t, (u, v) => { const a = u * 6.2832, y = .935 + v * .1, [x, z] = mix(GOWN, y), r = 1.07 + .05 * Math.sin(v * Math.PI); return [Math.sin(a) * x * r * f, y + .014 * Math.sin(a + .6), -Math.cos(a) * z * r * f]; }, even(t.few ? 16 : 26), even(5), (i, j) => j === 1 ? INK.orange : j === 3 ? INK.sun : '#fff6df', 1);
          const K = at(t, .185 * f, .985, .1 * f, 0, -.75, 0); K.add(t.BALL, '#fff6df', 0, 0, .01, 0, 0, .2, .045, .04, .03); for (const [x, a, l] of [[-.035, -.16, .26], [.04, .2, .32]]) { const o = at(t, .185 * f, .975, .1 * f, -.12, -.75, a); for (const s of [0, 1]) quilt(t, (u, v) => [(s ? .5 - u : u - .5) * -(.05 + .05 * (1 - v)), -l + v * l, .035 + (s ? 0 : -.004) + .01 * Math.cos(u * 9) * (1 - v)], even(4), [0, .06, .14, .2, .28, .34, 1], (i, j) => j === 1 || j === 3 ? INK.orange : j === 4 ? INK.sun : '#fff6df', 0, o.M); }
          for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; t.add(t.BALL, [INK.lime, INK.sun, '#36c9f0'][i % 3], Math.sin(a) * .105 * f, 1.365 + Math.abs(i - 4) * .0135, .065 + Math.cos(a) * .1 * f, 0, 0, 0, .019, .019, .019); } // loud beads
        },
        thigh(t) { t.add(t.T.short, INK.pink, 0, .0, 0, 0, 0, 0, t.f * .91, 1.05, t.f * .91); },
        arm(t) { // flared sleeves
          const q = t.few ? 24 : 40, fr = (y0, y1, r0, r1, c, c2) => quilt(t, (u, v) => { const a = u * 6.2832, k = 1 - v, r = (r0 + (r1 - r0) * k) * (1 + .08 * k * Math.sin(a * 8)); return [Math.sin(a) * r, y1 + (y0 - y1) * k, -Math.cos(a) * r]; }, even(q), [0, .18, 1], (i, j) => j ? c : c2, 1);
          t.add(t.turn([[0, .088], [.045, .078], [.076, .046], [.087, 0], [.084, -.07], [.08, -.12]]), INK.sea); fr(-.19, -.07, .086, .128, INK.orange, INK.sun); fr(-.13, .0, .093, .124, INK.pink, INK.sun);
        }
      },
      props: {
        body(t) {
          const f = t.f; for (const s of [-1, 1]) { t.ring(INK.gold, .047, .0075, s * .168, 1.522, .002, 0, .5 * s, 0); t.add(t.LOW, INK.gold, s * .166, 1.572, .002, 0, 0, 0, .011, .011, .011); }
          // the fan: woven buri, as wide as the news is long
          const o = at(t, 0, 1.19, -.255 * f, .06, 0, -.1), edge = a => { const c = Math.cos(a), s = Math.sin(a), q = c < 0 ? 1 - .42 * Math.abs(c) ** 1.6 : 1 + .05 * s * s; return [Math.sign(s) * Math.abs(s) ** .78 * .42 * q, c * (c < 0 ? .33 : .29)]; }, dish = x => -.06 * (x / .43) ** 2;
          const nf = t.few ? 24 : 42, leaf = cloth((u, v) => { const [x, y] = edge(u * 6.2832); return [x * (1 - v), y * (1 - v), dish(x * (1 - v))]; }, nf, 4); { const p = leaf.attributes.position, q = leaf.attributes.uv; for (let i = 0; i < p.count; i++) q.setXY(i, .5 + p.getX(i) / .9, .5 + p.getY(i) / .68); const ix = leaf.index.array; for (let i = 0; i < ix.length; i += 3) { const a = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = a; } leaf.computeVertexNormals(); } leaf.applyMatrix4(o.M);
          quilt(t, (u, v) => { const [x, y] = edge(u * 6.2832); return [x * (1 - v), y * (1 - v), dish(x * (1 - v)) + .005]; }, even(nf), even(5), (i, j) => j ? ((i >> 1) + j) % 2 ? '#f4d594' : '#e0b366' : INK.orange, 0, o.M); // plain side
          t.paint(leaf, 512, 384, (g, w, h) => {
            const a = 16, C = [INK.hot, '#f4d594', '#f4d594', '#2a9d5c', '#f4d594', '#f4d594', INK.orange, '#f4d594']; for (let j = 0; j < h / a; j++) for (let i = 0; i < w / a; i++) { const d = Math.abs(i - 15.5) + Math.abs(j - 11.5) | 0, c = C[d % 8]; g.fillStyle = c; g.fillRect(i * a, j * a, a, a); g.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,.28)' : 'rgba(90,40,10,.16)'; g.fillRect(i * a, j * a, a, a); g.fillStyle = 'rgba(80,35,10,.3)'; if ((i + j) % 2) g.fillRect(i * a, j * a, 1.5, a); else g.fillRect(i * a, j * a, a, 1.5); }
            g.save(); g.translate(w / 2, h * .46); g.fillStyle = INK.plum; g.fillRect(-212, -62, 424, 124); g.fillStyle = INK.cream; g.fillRect(-212, -54, 424, 108); g.textAlign = 'center'; g.font = 'bold 104px sans-serif'; g.fillStyle = INK.sun; g.fillText('CHIKA!', 4, 41, 384); g.fillStyle = INK.hot; g.fillText('CHIKA!', -1, 36, 384); g.restore();
          });
          for (const s of [1, -1]) quilt(t, (u, v) => { const a = (s > 0 ? 1 - u : u) * 6.2832, [x, y] = edge(a), i = Math.round(u * nf * 2) % 2, k = .985 + (1 - v) * (i ? .17 : .1); return [x * k, y * k, dish(x * k) + s * .004]; }, even(nf * 2), [0, 1], i => [INK.pink, INK.pink, INK.lime, INK.lime][i % 4], 0, o.M);
          const R = [], E = t.few ? 18 : 30; for (let i = 0; i <= E; i++) { const [x, y] = edge(i / E * 6.2832); R.push([x * .99, y * .99, dish(x) - .002]); } const rim = cloth((u, v) => { const i = Math.round(v * E), [x, y, z] = R[i], a = u * 6.2832, k = 1 + .028 * Math.sin(a); return [x * k, y * k, z + .012 * Math.cos(a)]; }, 5, E); rim.applyMatrix4(o.M); t.add(rim, INK.plum); 
          o.add(t.CYL, '#8a4f2a', 0, -.33, -.004, 0, 0, 0, .019, .2, .019); o.add(t.CYL, INK.hot, 0, -.3, -.004, 0, 0, 0, .025, .05, .025); for (const s of [-1, 1]) { o.add(t.BALL, INK.hot, s * .045, -.3, -.022, 0, 0, s * .4, .042, .022, .012); o.add(t.BOX, INK.hot, s * .024, -.36, -.022, 0, 0, s * .25, .018, .09, .006); }
          for (const s of [-1, 1]) t.rod('#8a4f2a', s * .02, 1.0, -.24 * f, s * .09, 1.4, -.13 * f, .009); // tied on behind the shoulders
          // a rolled tabloid tucked into the towel
          t.add(t.T.band, INK.hot, 0, .985, 0, 0, 0, 0, .186 * f, .036, .152 * f); const r = at(t, -.092 * f, 1.03, .166 * f * (t.k.off && t.k.off.clothes ? .92 : 1), -.06, .3, .3); r.add(t.CYL, '#e6dcc4', 0, 0, 0, 0, 0, 0, .0385, .3, .0385); for (const s of [-1, 1]) { r.add(t.CYL, '#b9ac90', 0, s * .1505, 0, 0, 0, 0, .027, .003, .027); r.add(t.CYL, '#f8f0dc', 0, s * .1515, 0, 0, 0, 0, .017, .004, .017); }
          const roll = new THREE.CylinderGeometry(.0405, .0405, .296, t.few ? 9 : 14, 1, true).applyMatrix4(r.M); t.paint(roll, 256, 256, (g, w, h) => { g.fillStyle = '#fbf4e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a625c'; for (let y = 96; y < h; y += 9) for (let x = 6; x < w; x += 44) if ((x + y) % 5) g.fillRect(x, y, 36, 3.5); g.fillStyle = INK.hot; g.fillRect(0, 14, w, 58); g.fillStyle = '#fff'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; for (const x of [0, 128, 256]) g.fillText('TSISMIS', x, 57, 104); });
        },
        calf(t) { // platform slippers
          const s = t.BALL; t.add(s, t.k.skin, 0, -.345, .03, .1, 0, 0, .047, .04, .11); for (let i = 0; i < 4; i++) t.add(t.LOW, INK.hot, -.03 + i * .02, -.345, .138 - i * .007, 0, 0, 0, .012, .012, .016); for (const [y, c, k] of [[-.403, INK.plum, 1], [-.388, INK.orange, 1.02], [-.372, INK.sun, .98]]) t.add(t.CYL, c, 0, y, .04, 0, 0, 0, .066 * k, .018, .14 * k); t.ring(INK.pink, .053, .026, 0, -.352, .075, .25, 0, 0, 1, .95, 1.5); t.add(s, INK.lime, 0, -.285, .078, 0, 0, 0, .024, .02, .024);
        },
        fore(t) { // megaphone: the grip is in the fist, the horn points where the arm points
          if (t.side > 0) return; const o = at(t, -.035, -.3, .115, -2.5, 0, 0), horn = [[.034, -.1], [.04, -.02], [.06, .07], [.088, .14], [.122, .185]], n = t.few ? 12 : 20;
          const bell = (k, c, M) => { const g = cloth((u, v) => { const a = (k < 0 ? 1 - u : u) * 6.2832, [r, y] = horn[Math.round(v * 4)], q = r - (k < 0 ? .005 : 0); return [Math.sin(a) * q, y, -Math.cos(a) * q]; }, n, 4, 1); g.applyMatrix4(o.M); t.add(g, c); }; bell(1, '#fffaf0'); bell(-1, '#ffb03a'); const rim = new THREE.TorusGeometry(.122, .009, 5, n); rim.rotateX(Math.PI / 2); o.add(rim, INK.hot, 0, .185, 0);
          o.add(t.CYL, INK.hot, 0, -.075, 0, 0, 0, 0, .046, .1, .046); o.add(t.CYL, INK.plum, 0, -.13, 0, 0, 0, 0, .038, .016, .038); o.add(t.CYL, INK.sun, 0, -.02, 0, 0, 0, 0, .0455, .016, .0455); o.add(t.CYL, '#7a4a2a', 0, .1, 0, 0, 0, 0, .03, .06, .03); o.add(t.BALL, INK.plum, 0, .135, 0, 0, 0, 0, .03, .02, .03);
          t.rod(INK.plum, -.004, -.292, -.045, -.022, -.3, .085, .0165, .019); t.add(t.BOX, INK.sun, -.012, -.318, .052, 0, 0, 0, .012, .02, .02); for (let i = 0; i < 4; i++) t.add(t.LOWM, t.k.skin, -.026, -.288, -.026 + i * .017, 0, 0, 0, .012, .019, .0095);
        }
      }
    };
  })();
  // Coach Tonyo, boxing gym coach: open satin robe with COACH on the back, high-waist trunks, tall laced boots, towel, whistle and stopwatch; focus mitt on the hand, red gloves hung over his back by the laces
  W.tonyo = (() => {
    const BLUE = '#2346d6', DEEP = '#1a2f9c', GOLD = '#ffc531', RED = '#e0261f', PALE = '#fff6e0', P = Math.PI;
    const ball = t => t.few ? t.BALL : t.SMOOTH;
    // part of a lathe, open at the front by gap radians on each side; its texture middle is the back
    const open = (t, pts, gap, seg = t.few ? 10 : 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, P + gap, 2 * P - 2 * gap);
    const slice = (pts, a, len, seg = 3) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, a, len);
    const inside = geo => { const g = geo.toNonIndexed(), p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 9) for (let j = 0; j < 3; j++) { let q = p[i + j]; p[i + j] = p[i + 3 + j]; p[i + 3 + j] = q; q = n[i + j]; n[i + j] = n[i + 3 + j]; n[i + 3 + j] = q; } for (let i = 0; i < n.length; i++) n[i] = -n[i]; return g; };
    const ROBE = [[.176, .97], [.172, 1.05], [.186, 1.16], [.204, 1.27], [.198, 1.35], [.17, 1.407], [.112, 1.45]], SKIRT = [[.285, -.45], [.277, -.44], [.246, -.25], [.208, -.08], [.18, .03]];
    // a hanging boxing glove: cuff up, fist down. s is the side of the thumb
    const glove = (t, x, y, z, s, rz) => { const B = ball(t), c = Math.cos(rz), q = Math.sin(rz), at = (u, v) => [x + u * c - v * q, y + u * q + v * c];
      t.add(B, RED, ...at(0, -.085), z, 0, 0, rz, .084, .09, .074); t.add(B, RED, ...at(0, -.03), z, 0, 0, rz, .068, .07, .062); t.add(B, '#c01a17', ...at(s * .07, -.05), z - .016, 0, 0, rz + s * .3, .032, .058, .036); t.add(B, '#ff6a58', ...at(-s * .03, -.085), z - .06, 0, 0, rz, .026, .04, .014);
      t.add(t.CYL, RED, ...at(0, .035), z, 0, 0, rz, .056, .07, .052); t.add(t.CYL, '#ffffff', ...at(0, .066), z, 0, 0, rz, .06, .03, .056); if (!t.few) for (let i = 0; i < 3; i++) t.add(t.BOX, '#ffffff', ...at(0, .045 - i * .022), z - .055, 0, 0, rz + .35 * (i % 2 ? 1 : -1), .05, .007, .008); };
    return {
      look: { top: '#eef1f5', bot: RED, trim: GOLD, kind: 'shorts', sleeve: 0, shoes: 'own', hs: 'bald', mus: 0, hat: null, ex: null, face: { jaw: 1.14, nose: 1.4, brow: 1.9, tilt: .1, smile: 1.25, teeth: 1, browc: '#2a2428' } },
      hair: {
        body(t) { const B = ball(t), m = '#2a2428';
          for (const s of [-1, 1]) { t.add(B, m, s * .03, 1.561, .168, 0, 0, -s * .18, .038, .0165, .019); t.add(B, m, s * .066, 1.55, .152, 0, s * .5, -s * .75, .027, .0125, .014); // big moustache
            t.add(B, t.k.skin, s * .163, 1.635, -.01, 0, 0, s * .2, .022, .026, .027); t.add(B, t.k.skin, s * .161, 1.595, -.002, 0, 0, 0, .019, .023, .024); } // cauliflower ears
          t.add(t.BOX, '#f0c9a0', -.062, 1.706, .148, -.28, .32, .5, .062, .02, .008); t.add(t.BOX, '#fff1da', -.062, 1.706, .1515, -.28, .32, .5, .02, .018, .006); } // plaster over the eyebrow
      },
      clothes: {
        body(t) { const f = t.f * 1.1, d = t.d * 1.2, B = ball(t), shell = open(t, ROBE, .56);
          t.add(shell, BLUE, 0, 0, 0, 0, 0, 0, f, 1, d); t.add(inside(shell), DEEP, 0, 0, 0, 0, 0, 0, f * .985, 1, d * .985);
          for (const s of [-1, 1]) { const L = ROBE.slice(0, 6).map(([r, y], i) => [r + .007, y]); t.add(slice(L, s < 0 ? P + .5 : P - .5 - .36, .36, 4), GOLD, 0, 0, 0, 0, 0, 0, f, 1, d); // lapels
            t.rod(GOLD, s * .165 * t.f, 1.0, .125, s * .18 * t.f, .74, .215, .012); t.add(B, GOLD, s * .18 * t.f, .73, .217, 0, 0, 0, .022, .03, .022); } // loose belt ends with tassels
          t.ring(GOLD, .1, .034, 0, 1.415, -.018, P / 2 - .28, 0, 0, 1.12, 1, .9); // rolled collar
          t.add(open(t, [[.184, .965], [.19, .975], [.19, 1.015], [.184, 1.025]], .6), GOLD, 0, 0, 0, 0, 0, 0, f, 1, d); // belt
          const BACK = [1.13, 1.18, 1.23, 1.28, 1.33, 1.38].map(y => { let i = 0; while (i < ROBE.length - 2 && ROBE[i + 1][1] < y) i++; const [a, b] = [ROBE[i], ROBE[i + 1]]; return [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + .007, y]; });
          t.paint(slice(BACK, -1, 2, 14), 512, 288, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; [...'COACH'].forEach((c, i) => { const k = i - 2; g.save(); g.translate(w / 2 + k * 70, h * .5 + k * k * 9); g.rotate(k * .1); g.font = '900 98px "Arial Black", Arial, sans-serif'; g.strokeStyle = RED; g.lineWidth = 20; g.strokeText(c, 0, 0); g.fillStyle = '#ffd95a'; g.fillText(c, 0, 0); g.restore(); }); }, 0, 0, 0, 0, 0, 0, f, 1, d, { cut: 1 });
          // high waistband of the trunks
          const G = t.turn([[.176, .9], [.18, .93], [.18, 1.03], [.174, 1.045]]); t.paint(G, 512, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = RED; g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7); g.font = '900 27px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CHAMP', w / 2, h / 2 + 2); }, 0, 0, 0, 0, 0, 0, t.f * 1.03, 1, t.d * 1.16); },
        tail(t) { const f = t.f * 1.06, d = t.d * 1.36, shell = open(t, SKIRT, .8); t.add(shell, BLUE, 0, 0, .1, 0, 0, 0, f, 1, d); t.add(inside(shell), DEEP, 0, 0, .1, 0, 0, 0, f * .985, 1, d * .985); const h = [[.294, -.455], [.286, -.395], [.28, -.39]]; t.add(open(t, h, .8), GOLD, 0, 0, .1, 0, 0, 0, f, 1, d); if (!t.few) for (let i = -3; i < 4; i++) { const a = i * .5; t.rod(DEEP, Math.sin(a) * .2 * f, -.06, .1 - Math.cos(a) * .2 * d, Math.sin(a) * .276 * f, -.39, .1 - Math.cos(a) * .276 * d, .007); } }, // satin folds
        arm(t) { t.add(t.turn([[0, .075], [.055, .06], [.085, .02], [.092, -.08], [.096, -.28], [.07, -.3]]), BLUE, 0, 0, 0); if (!t.few) t.add(t.T.band, GOLD, 0, -.06, 0, 0, 0, 0, .094, .018, .094); },
        fore(t) { t.add(t.turn([[0, .08], [.07, .07], [.094, .02], [.1, -.06], [.108, -.13], [.09, -.13]]), BLUE, 0, 0, 0); t.add(t.T.band, GOLD, 0, -.12, 0, 0, 0, 0, .114, .034, .114); t.add(t.CYL, DEEP, 0, -.137, 0, 0, 0, 0, .1, .006, .1); },
        thigh(t) { const s = Math.sign(t.side), f = t.f; const L = t.turn([[.1, .03], [.124, -.04], [.134, -.2], [.146, -.32], [.13, -.32]]); t.add(L, RED, 0, 0, 0, 0, 0, 0, f, 1, f); t.add(inside(L), '#8f1512', 0, .002, 0, 0, 0, 0, f * .975, 1, f * .975); t.add(t.T.band, GOLD, 0, -.305, 0, 0, 0, 0, .15 * f, .032, .15 * f); for (const o of [-1, 1]) t.add(slice([[.151, -.29], [.139, -.2], [.129, -.04]], s * P / 2 + o * .2 - .09, .18, 2), '#ffffff', 0, 0, 0, 0, 0, 0, f, 1, f); } // satin side stripes
      },
      props: {
        calf(t) { const B = ball(t); // tall boxing boots
          t.add(t.turn([[.079, -.05], [.084, -.08], [.082, -.14], [.066, -.26], [.058, -.34], [.06, -.39]]), '#ffffff', 0, 0, 0); t.add(t.T.band, RED, 0, -.065, 0, 0, 0, 0, .089, .036, .089); t.add(B, '#ffffff', 0, -.366, .05, 0, 0, 0, .062, .05, .13); t.add(B, RED, 0, -.366, .125, 0, 0, 0, .05, .042, .062); t.add(B, RED, 0, -.366, -.045, 0, 0, 0, .052, .05, .046); t.add(B, '#20242c', 0, -.404, .05, 0, 0, 0, .067, .02, .14);
          t.add(t.BOX, '#e7ebf2', 0, -.2, .068, -.08, 0, 0, .03, .26, .012); for (let i = 0; i < (t.few ? 3 : 6); i++) { const y = -.105 - i * .042, z = .083 - i * .0055; for (const r of [-1, 1]) t.add(t.BOX, RED, 0, y, z, -.08, 0, r * .5, .062, .009, .007); } t.add(B, RED, -.02, -.085, .094, 0, 0, .5, .022, .01, .008); t.add(B, RED, .02, -.085, .094, 0, 0, -.5, .022, .01, .008); },
        body(t) { const B = ball(t), f = t.f, zb = -.2 * f;
          // gloves on his back, hung by long laces over both shoulders
          glove(t, -.088, 1.045, zb - .07, -1, .12); glove(t, .088, 1.045, zb - .07, 1, -.12);
          for (const s of [-1, 1]) t.rope('#ffffff', [[s * .07, 1.1, zb - .06], [s * .168 * f, 1.24, zb - .008], [s * .172 * f, 1.35, -.125 * f], [s * .15 * f, 1.425, -.02], [s * .105 * f, 1.405, .075], [0, 1.372, .152]], .008);
          // towel on the free shoulder
          const T = [[1.155, .178], [1.27, .176], [1.37, .135], [1.425, .05], [1.43, -.04], [1.385, -.125], [1.29, -.178]].map(([y, z]) => [y, z * f]); for (let i = 1; i < T.length; i++) { const [a, b] = [T[i - 1], T[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); t.add(t.BOX, '#ffffff', -.158 * f, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]) , 0, 0, .1, L + .02, .03); }
          for (const y of [1.175, 1.2]) t.add(t.BOX, RED, -.158 * f, y, .179 * f, 0, 0, 0, .102, .012, .033); t.add(t.BOX, RED, -.158 * f, 1.315, -.1665 * f, -.42, 0, 0, .102, .014, .034); if (!t.few) for (let i = 0; i < 6; i++) t.add(t.BOX, '#ffffff', -.158 * f - .042 + i * .017, 1.145, .178 * f, 0, 0, 0, .007, .03, .012);
          // whistle and stopwatch on cords round his neck
          const z = .155 * f; for (const s of [-1, 1]) { t.rope('#20242c', [[s * .065, 1.415, .07], [s * .05, 1.33, .168], [-.005, 1.235, z]], .0055); t.rope(RED, [[s * .08, 1.415, .06], [s * .075, 1.33, .165], [.035, 1.17, z]], .0055); }
          t.add(t.CYL, GOLD, -.008, 1.21, z + .004, 0, 0, P / 2, .023, .03, .023); t.add(t.BOX, GOLD, -.01, 1.226, z + .026, 0, 0, 0, .024, .014, .036); t.add(t.BOX, '#20242c', -.01, 1.235, z + .01, 0, 0, 0, .012, .006, .012);
          t.add(new THREE.CylinderGeometry(.045, .045, .02, t.few ? 10 : 18), '#aeb8c2', .038, 1.11, z + .002, P / 2, 0, 0); t.add(new THREE.CylinderGeometry(.037, .037, .02, t.few ? 10 : 18), '#ffffff', .038, 1.11, z + .006, P / 2, 0, 0); t.add(t.BOX, RED, .038, 1.122, z + .0175, 0, 0, 0, .006, .03, .004); t.add(t.BOX, '#20242c', .047, 1.11, z + .0175, 0, 0, 0, .022, .006, .004); t.add(t.CYL, '#aeb8c2', .038, 1.163, z, 0, 0, 0, .01, .018, .01); },
        fore(t) { if (t.side > 0) return; const B = ball(t), C = (r, h) => new THREE.CylinderGeometry(r, r * .96, h, t.few ? 12 : 22); // focus mitt: the pad faces back while the arm hangs, so it shows from behind
          t.add(t.CYL, '#20242c', 0, -.205, 0, 0, 0, 0, .046, .05, .046); t.add(B, '#20242c', 0, -.3, .012, 0, 0, 0, .088, .105, .04); t.add(C(.125, .05), RED, 0, -.305, -.04, -P / 2, 0, 0); t.ring('#c01a17', .122, .013, 0, -.305, -.062, 0, 0, 0); t.add(C(.096, .01), '#ffffff', 0, -.305, -.069, -P / 2, 0, 0); t.add(C(.066, .01), RED, 0, -.305, -.073, -P / 2, 0, 0); t.add(C(.034, .01), GOLD, 0, -.305, -.077, -P / 2, 0, 0); t.add(t.BOX, GOLD, 0, -.3, .054, 0, 0, 0, .13, .035, .01); }
      },
      tailAt: [0, 1.0, -.1]
    };
  })();
  // Totoy, the baker's son: folded paper baker's hat, striped sando, split baker's apron with floury hand prints, patched shorts; rolling pin in a leather sling, a striped kitchen towel at his hip and a warm bag of pandesal
  W.totoy = (() => {
    // cloth helpers: sheet = any curved sheet from a function (u to the viewer's right, v up); round = a garment all round a body; wrap = a strip that hugs that garment (metres across, seen from outside)
    const sheet = (fn, nu, nv, both, loop) => { const p = [], uv = [], ix = [], W1 = nu + 1, put = flip => { const o = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv); p.push(q[0], q[1], -q[2]); uv.push(i / nu, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * W1 + i, b = a + 1, c = b + W1, d = a + W1; flip ? ix.push(a, c, b, a, d, c) : ix.push(a, b, c, a, c, d); } }; put(0); if (both) put(1);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); if (loop) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * W1, b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } } return g; };
    const val = (q, v) => typeof q === 'function' ? q(v) : q, rad = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * Math.max(0, (y - a[1]) / (b[1] - a[1])); } return P[P.length - 1][0]; };
    const round = (P, sx, sz, nu, nv, bump) => { const y0 = P[0][1], y1 = P[P.length - 1][1]; return sheet((u, v) => { const y = y0 + (y1 - y0) * v, a = u * 6.28319, R = rad(P, y) + (bump ? bump(a, y) : 0); return [R * Math.sin(a) * sx, y, -R * Math.cos(a) * sz]; }, nu, nv, 0, 1); };
    const wrap = (P, sx, sz, s0, s1, y0, y1, off, back, nu, nv, bump) => sheet((u, v) => { const y = y0 + (y1 - y0) * v, a = val(s0, v), b = val(s1, v), r = rad(P, y), th = (back ? 0 : Math.PI) + (a + (b - a) * u) / r, R = r + off + (bump ? bump(th, y) : 0); return [R * Math.sin(th) * sx, y, -R * Math.cos(th) * sz]; }, nu || 3, nv || 6);
    const red = '#e23a30', dr = '#b3261f', yel = '#ffc933', cream = '#fff6e0', blue = '#2f78c4', db = '#1f5796', lea = '#9a5228', fl = '#fffdf6';
    const P = [[.184, .85], [.184, .94], [.178, 1.05], [.199, 1.18], [.221, 1.26], [.211, 1.314], [.172, 1.335]], Z = .735, A = [[.2, .8], [.196, .92], [.191, 1.03], [.209, 1.18], [.229, 1.26], [.217, 1.322], [.165, 1.37], [.11, 1.43]];
    const hand = (g, x, y, k, r, a) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.fillStyle = a || 'rgba(255,253,246,.92)'; g.beginPath(); g.ellipse(0, 0, 17, 18, 0, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-16 + i * 11, -28 + Math.abs(i - 1.4) * 4, 5, 14, (i - 1.5) * .16, 0, 7); g.fill(); } g.beginPath(); g.ellipse(22, -4, 5, 13, .9, 0, 7); g.fill(); g.restore(); };
    return {
    look: { top: cream, bot: blue, trim: '#8fc3ee', kind: 'shorts', sleeve: 0, shoes: 'slippers', hs: 'bald', face: { smile: 1.25, teeth: 1, browy: .012, browc: '#1d1216', tilt: .14, brow: 1.25, nose: .95 } },
    tailAt: [-.125, .955, -.145],
    hair: { body(t) { // fresh crop with a stubborn cowlick
      const h = t.k.hair; t.add(t.H, h, 0, 1.662, -.03, 0, 0, 0, .16, .166, .17); for (const s of [-1, 1]) { t.add(t.BALL, h, s * .142, 1.655, .03, 0, 0, 0, .018, .058, .032); t.add(t.LOWM, h, s * .148, 1.6, -.03, .2, 0, 0, .014, .04, .024); } for (let i = 0; i < 5; i++) t.add(t.BALL, h, -.1 + i * .046, 1.716 - Math.abs(i - 2) * .004, .128 - Math.abs(i - 2) * .016, .5, 0, .5 - i * .1, .03, .019, .034); for (let i = 0; i < 4; i++) t.add(t.BALL, h, -.075 + i * .05, 1.757, .112, .5, 0, .3 - i * .2, .042, .03, .045); for (let i = 0; i < 5; i++) t.add(t.LOWM, h, -.084 + i * .042, 1.535 + Math.abs(i - 2) * .008, -.142 + Math.abs(i - 2) * .012, .35, 0, (i - 2) * -.2, .022, .04, .02); } },
    clothes: {
      body(t) {
        const f = t.f, few = t.few, w = (col, a, b, y0, y1, off, back, nu, nv) => t.add(wrap(A, f, Z * f, a, b, y0, y1, off, back, nu, nv), col);
        // striped sando
        t.paint(round(P, f, Z * f, few ? 12 : 22, few ? 7 : 11), 256, 256, (g, w, h) => { g.fillStyle = cream; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 34) { g.fillStyle = '#2aa79a'; g.fillRect(0, y, w, 15); } g.fillStyle = 'rgba(0,0,0,.05)'; for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); g.fillStyle = '#1d7d74'; g.fillRect(0, h - 8, w, 8); hand(g, 196, 120, .55, .3); hand(g, 76, 76, .5, -.5); }, 0, 0, 0, 0, 0, 0);
        // bib
        const bib = [v => -.118 + Math.max(0, v - .25) * .045, v => .118 - Math.max(0, v - .25) * .045, .9, 1.285]; t.paint(wrap(A, f, Z * f, bib[0], bib[1], bib[2], bib[3], .004, 0, 10, 10), 512, 768, (g, w, h) => { g.fillStyle = red; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,10,10,.14)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); g.fillStyle = yel; g.fillRect(0, 0, w, 26); g.fillRect(0, 0, 24, h); g.fillRect(w - 24, 0, 24, h); g.setLineDash([14, 10]); g.strokeStyle = cream; g.lineWidth = 4; g.strokeRect(38, 40, w - 76, h); g.setLineDash([]);
          g.save(); g.translate(w / 2, 240); g.fillStyle = cream; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill(); g.strokeStyle = yel; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 106, 0, 7); g.stroke(); g.fillStyle = '#b8651f'; g.beginPath(); g.ellipse(0, 22, 74, 50, 0, 0, 7); g.fill(); g.fillStyle = '#eda449'; g.beginPath(); g.ellipse(0, 14, 71, 46, 0, 0, 7); g.fill(); g.fillStyle = '#3a1d12'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 24, 8, 7, 10, 0, 0, 7); g.fill(); } g.strokeStyle = '#3a1d12'; g.lineWidth = 6; g.beginPath(); g.arc(0, 14, 18, .3, 2.84); g.stroke(); g.fillStyle = '#f2705a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 46, 26, 11, 7, 0, 0, 7); g.fill(); } g.strokeStyle = '#d98f43'; g.lineWidth = 7; g.lineCap = 'round'; for (const q of [-34, 0, 34]) { g.beginPath(); g.moveTo(q, -44); g.bezierCurveTo(q - 14, -58, q + 14, -66, q, -84); g.stroke(); } g.restore();
          g.textAlign = 'center'; g.fillStyle = yel; g.font = '900 62px "Arial Black",sans-serif'; g.fillText('PANADERYA', w / 2, 448, w - 104); g.fillStyle = cream; g.font = 'bold 40px sans-serif'; g.fillText('ni Tatay', w / 2, 500); hand(g, 130, 640, 1.9, -.25); hand(g, 392, 600, 1.7, .3); g.fillStyle = 'rgba(255,253,246,.7)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(50 + (i * 97 % 410), 520 + (i * 53 % 230), 2 + i % 5, 0, 7); g.fill(); } }, 0, 0, 0, 0, 0, 0);
        w(red, -.118, .118, .795, .902, .004, 0, 8, 2);
        for (const s of [-1, 1]) { const o = s * .088; w(yel, v => o - .011 + s * v * -.012, v => o + .011 + s * v * -.012, 1.27, 1.43, .011, 0, 1, 6); t.add(t.BALL, '#c98646', s * .083 * f, 1.266, .139 * f, 0, 0, 0, .016, .016, .009); w(red, Math.min(s * .115, s * .33), Math.max(s * .115, s * .33), .9, 1.02, .004, 0, 6, 3); w(yel, v => s > 0 ? o - .0 : o - .011, v => s > 0 ? o + .011 : o, 1.33, 1.43, .012, 1, 1, 4); }
        t.ring(yel, .092, .0115, 0, 1.428, -.004, Math.PI / 2 - .1, 0, 0, 1, 1, 1); // loop round the neck
        t.ring(yel, .192 * f, .0135, 0, .985, 0, Math.PI / 2, 0, 0, 1, Z * 1.02, 1.4); // tie
        for (const s of [-1, 1]) { t.ring(yel, .042, .0125, s * .052, .99, -.162 * f, 0, s * .2, s * .35, 1.25, .72, 1); t.add(sheet((u, v) => [s * (.012 + (1 - v) * .05) + (u - .5) * (.024 + .02 * (1 - v)), .98 - (1 - v) * .19, -.158 * f - Math.sin((1 - v) * 3) * .02], 1, 5, 1), yel); } t.add(t.BALL, '#f0a91c', 0, .988, -.166 * f, 0, 0, 0, .02, .022, .016);
      },
      thigh(t) { // the apron skirt is split like a real baker's, so each half rides on its own leg
        const s = Math.sign(t.side), R = [[.153, -.25], [.147, -.14], [.138, -.02], [.124, .075]], sh = (a, b, y0, y1, off, nu, nv) => sheet((u, v) => { const y = y0 + (y1 - y0) * v, r = rad(R, y) + off, q = Math.PI + a + (b - a) * u; return [r * Math.sin(q), y, -r * Math.cos(q)]; }, nu, nv, 1);
        const q = s > 0 ? [-2.35, .68] : [-.68, 2.35]; t.add(sh(q[0], q[1], -.235, .07, 0, t.few ? 8 : 14, 5), red); t.add(sh(q[0], q[1], -.25, -.222, .003, t.few ? 8 : 14, 1), yel); const e = s > 0 ? q[0] : q[1]; t.add(sh(Math.min(e, e + s * .1), Math.max(e, e + s * .1), -.235, .06, .003, 1, 4), yel);
        const print = (a, y, r, k, tl) => { const o = (da, dy, rz, w, h) => { const q = a + da * k / r, x = Math.sin(q) * r, z = Math.cos(q) * r; t.add(t.LOWM, fl, x, y + dy * k, z, 0, -q, rz, w * k, h * k, .0045); }; o(0, 0, 0, .021, .021); for (let i = 0; i < 4; i++) o(-.019 + i * .0127, .035 - Math.abs(i - 1.5) * .003, -(i - 1.5) * -.14, .0055, .017); o(.026, .006, .9, .0055, .015); }; // a floury hand
        if (s > 0) print(Math.PI + .35, -.085, .1325, 1.15, .1);
        // pocket: whisk on one side, flour on the other
        const c = -s * .55; t.add(sh(c - .36, c + .36, -.17, -.05, .0065, 5, 2), dr); t.add(sh(c - .37, c + .37, -.064, -.045, .009, 5, 1), yel); const at = (a, r) => [-Math.sin(a) * r, Math.cos(a) * r];
        if (s > 0) { const [x, z] = at(c, .152); t.rod('#c98646', x, -.08, z, x, .0, z + .004, .011); for (let i = 0; i < 3; i++) t.ring('#dfe6ea', .021, .0032, x, .034, z + .004, 0, i * 1.05, 0, 1, 1.6, 1); } else { print(-c, -.17 + .05, .1565, .8, .2); }
        // patches and turn-ups
        t.add(t.T.band, '#8fc3ee', 0, -.3, 0, 0, 0, 0, .1385, .05, .1385); t.add(t.T.band, db, 0, -.272, 0, 0, 0, 0, .1365, .008, .1365);
        const pt = (a, y, c1, c2) => { const r = .1305, k = (da, dy, w, h, col, o) => { const A1 = a + da; t.add(t.BOX, col, Math.sin(A1) * (r + o), y + dy, Math.cos(A1) * (r + o), 0, -A1, 0, w, h, .008); }; k(0, 0, .085, .08, c1, .0); k(-.2, 0, .011, .08, c2, .004); k(.2, 0, .011, .08, c2, .004); k(0, .02, .085, .01, c2, .002); k(0, -.02, .085, .01, c2, .002); if (!t.few) for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { k(-.24 + i * .16, q * .041, .012, .006, cream, .003); k(q * .345, -.03 + i * .02, .006, .01, cream, -.001); } };
        s < 0 ? pt(Math.PI + .25, -.13, yel, '#f0842c') : pt(Math.PI - .5, -.2, '#3fae6a', cream);
      },
      calf(t) { if (t.side > 0) { t.add(t.BOX, '#f0b483', .0, -.012, .0655, 0, 0, .5, .062, .024, .012); t.add(t.BOX, '#fff1de', 0, -.012, .0675, 0, 0, .5, .022, .022, .012); } }
    },
    hat: { body(t) { // folded from baking paper: a little boat
      const B = .172, L = (u, v, o) => { const a = u * 6.28319, k = 1 - Math.pow(v, 2.7); return [Math.sin(a) * (B + o) * (k * .97 + .05), 1.722 + v * .136 + Math.abs(Math.cos(a)) * .012 * v, -Math.cos(a) * (B + o + .012) * (1.02 + v * .1) * (k * .1 + .9) - .008]; };
      t.add(sheet((u, v) => L(u, v, 0), t.few ? 14 : 24, 5, 0, 1), fl); t.add(sheet((u, v) => { const q = L(u, v * .36, .008 + .007 * (1 - v)); return [q[0], q[1] - .004, q[2]]; }, t.few ? 14 : 24, 2, 1, 1), '#f3e6c6'); t.add(sheet((u, v) => { const q = L(u, .12 + v * .12, .0155 - .002 * v); return [q[0], q[1] - .002, q[2]]; }, t.few ? 14 : 24, 1, 0, 1), red);
      for (const s of [-1, 1]) t.rod('#e3d3ac', 0, 1.786, s * .184 - .008, 0, 1.862, s * .184 - .008, .0045); for (const o of [0, .5]) for (const s of [-1, 1]) t.rope('#dccaa0', [0, 1, 2, 3, 4].map(i => L(o + s * (.005 + (1 - i / 4) * .11), .32 + i * .165, .002)), .003); } },
    props: {
      body(t) {
        const f = t.f, few = t.few, w = (col, a, b, y0, y1, off, back, nu, nv) => t.add(wrap(A, f, Z * f, a, b, y0, y1, off, back, nu, nv), col);
        // leather sling: over the right shoulder, across the chest, under the left arm
        w(lea, v => .17 - v * .255 - .015, v => .17 - v * .255 + .015, 1.06, 1.405, .016, 0, 2, 12); w(lea, v => -.21 + v * .31 - .015, v => -.21 + v * .31 + .015, 1.06, 1.405, .012, 1, 2, 12);
        // rolling pin in two buckled loops
        const a = [-.15, .99, -.218 * f], b = [.135, 1.335, -.218 * f], m = q => a.map((v, i) => v + (b[i] - v) * q); t.rod('#edbd78', ...a, ...b, .056); for (const q of [0, 1]) { const e = m(q ? 1.02 : -.02), g = m(q ? 1.07 : -.07), h = m(q ? 1.27 : -.27); t.rod('#d99c50', ...m(q), ...e, .056, .05); t.rod('#8a4a22', ...e, ...h, .019, .023); t.add(t.BALL, red, ...h, 0, 0, 0, .027, .027, .027); t.rod(red, ...e, ...g, .026, .024); } for (const q of [.24, .76]) { t.rod(lea, ...m(q - .045), ...m(q + .045), .0605); const c = m(q); t.add(t.BOX, yel, c[0], c[1], c[2] - .062, 0, 0, -.69, .038, .034, .008); t.add(t.BOX, lea, c[0], c[1], c[2] - .064, 0, 0, -.69, .02, .018, .008); t.add(t.BOX, lea, c[0], c[1], c[2] + .05, 0, 0, -.69, .05, .05, .06); } for (const [q, x, k] of [[.42, .02, .02], [.56, -.018, .015], [.5, .03, .01]]) { const c = m(q); t.add(t.BALL, fl, c[0] + x, c[1], c[2] - .05, 0, 0, 0, k * 1.2, k, .008); }
        // flour on his nose and cheek
        t.add(t.BALL, fl, -.085, 1.588, .1305, 0, .62, .3, .027, .015, .0075);
      },
      hang(t) { // warm paper bag, pandesal peeping out
        const X = -.03; t.add(t.BOX, '#c9935a', X, -.19, 0, 0, 0, 0, .18, .2, .115); t.add(t.BOX, '#7a4a26', X, -.086, 0, 0, 0, 0, .165, .01, .1); for (let i = 0; i < 9; i++) for (const q of [-1, 1]) t.add(t.CONE, '#c9935a', X - .08 + i * .02, -.084, q * .0545, 0, Math.PI / 2, 0, .0125, .022, .0125); for (const q of [-1, 1]) { t.ring(lea, .042, .0055, X * .6, -.05, q * .04, 0, 0, 0, 1, 1.25, 1, Math.PI); t.add(t.BOX, '#a8743f', X + q * .0905, -.19, 0, 0, 0, 0, .004, .2, .012); }
        for (const [x, y, z, c, r] of [[-.05, -.07, .02, '#eba855', .2], [.045, -.068, .016, '#d98f43', -.3], [0, -.05, -.018, '#f0b25e', .1], [-.055, -.078, -.03, '#d98f43', .4], [.058, -.08, -.03, '#eba855', 0]]) { t.add(t.few ? t.BALL : t.SMOOTH, c, X + x, y, z, r, 0, r, .045, .033, .038); }
        for (const q of [0, 1]) { t.paint(new THREE.PlaneGeometry(.15, .13), 256, 222, (g, w, h) => { g.fillStyle = cream; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); g.strokeStyle = red; g.lineWidth = 9; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 13, h / 2 - 13, 0, 0, 7); g.stroke(); g.fillStyle = red; g.textAlign = 'center'; g.font = '900 52px "Arial Black",sans-serif'; g.fillText('MAINIT', w / 2, 106, 190); g.fillText('PA!', w / 2, 160); g.strokeStyle = '#f0842c'; g.lineWidth = 7; g.lineCap = 'round'; for (const d of [-26, 0, 26]) { g.beginPath(); g.moveTo(w / 2 + d, 56); g.bezierCurveTo(w / 2 + d - 9, 46, w / 2 + d + 9, 40, w / 2 + d, 28); g.stroke(); } }, X, -.19, q ? -.062 : .062, 0, q ? 0 : Math.PI, 0, 1, 1, 1, { cut: 1 }); }
      },
      tail(t) { // kitchen towel tucked into the apron tie
        const L = .36, W1 = .14, fn = (u, v) => { const q = 1 - v; return [(u - .5) * (.05 + Math.min(1, q * 3) * (W1 - .05)) - q * .03, -q * L + .02, -.012 - Math.min(1, q * 3) * .035 - Math.sin(u * 9) * .008 - Math.sin(q * 6) * .014]; }; t.add(sheet(fn, t.few ? 4 : 8, t.few ? 5 : 8, 1), '#ffffff');
        for (const [a, b] of [[.06, .12], [.15, .18], [.21, .27]]) for (const o of [-.004, .004]) t.add(sheet((u, v) => { const p = fn(u, a + (b - a) * v); return [p[0], p[1], p[2] + o]; }, t.few ? 4 : 8, 1, 1), '#2aa79a'); for (let i = 0; i < 7; i++) { const p = fn(i / 6, 0); t.add(t.BOX, '#ffffff', p[0], p[1] - .012, p[2], 0, 0, 0, .008, .03, .005); }
      }
    } };
  })();
  // Kuya Jun, tricycle driver: orange league jersey JUN 8, arm sleeve, backwards cap, face towel, coin belt bag, a spare wheel on his back, a bulb horn in hand
  W.trike = (() => {
    const OR = '#ff7a1a', BL = '#1746a8', CR = '#fff6e0', DK = '#23242c', CH = '#dfe7ec', YE = '#ffd23f';
    const PR = [[.79, .204], [.94, .194], [1.05, .177], [1.18, .195], [1.26, .211], [1.32, .202], [1.37, .176], [1.412, .124]];
    const R = y => { let i = 1; while (i < PR.length - 1 && PR[i][0] < y) i++; const [a, p] = PR[i - 1], [b, q] = PR[i]; return p + (q - p) * (y - a) / (b - a); };
    // tube of cloth round the trunk; left half of the picture = the back, right half = the front, both undistorted
    const wrap = (f, d, y0, y1, seg, rows) => {
      const P = [], N = [], U = [], I = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
        const h = i < seg / 2 ? 0 : 1, v = i === seg ? 1 : (i / seg * 2) % 1, a = -Math.PI / 2 + i / seg * Math.PI * 2, y = y0 + (y1 - y0) * j / rows, r = R(y), e = (R(y + .01) - R(y - .01)) / .02, l = v * 2 - 1, s = .8 * Math.sin(l * Math.PI / 2) + .2 * l;
        const n = new THREE.Vector3(Math.sin(a) / f, -e, Math.cos(a) / d).normalize(); P.push(Math.sin(a) * r * f, y, Math.cos(a) * r * d); N.push(n.x, n.y, n.z); U.push(i === seg ? 1 : (h + (s + 1) / 2) / 2, j / rows);
        if (i < seg && j < rows) { const q = j * (seg + 1) + i, w = q + seg + 1; I.push(q, q + 1, w + 1, q, w + 1, w); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
    };
    const SX = 256 / .45, SY = 512 / .62; // pixels per metre
    const word = (g, s, x, y, size, fill, edge, lw = 12, tall = 1) => { g.save(); g.translate(x, y); g.scale(SX / SY, tall); g.font = `900 ${size}px "Arial Black",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = edge; g.strokeText(s, 0, 0); g.fillStyle = fill; g.fillText(s, 0, 0); g.restore(); };
    return {
      look: { top: OR, bot: BL, trim: YE, kind: 'shorts', sleeve: 0, shoes: 'own', mus: 1, face: { jaw: 1.08, nose: 1.15, brow: 1.5, browy: .004, tilt: .06, teeth: 1, smile: 1.25 } },
      clothes: {
        body(t) {
          const Y = y => (1.41 - y) * SY;
          t.paint(wrap(t.f, t.d * 1.13, .79, 1.41, t.few ? 20 : 32, t.few ? 7 : 12), 512, 512, (g, w, h) => {
            g.fillStyle = OR; g.fillRect(0, 0, w, h);
            g.fillStyle = 'rgba(190,60,0,.28)'; for (let y = 6; y < h; y += 11) for (let x = (y / 11 | 0) % 2 * 4; x < w; x += 8) g.fillRect(x, y, 2.5, 4); // mesh cloth
            for (const x of [0, 256, 512]) { g.fillStyle = BL; g.beginPath(); g.moveTo(x - 30, h); g.quadraticCurveTo(x - 16, h * .6, x - 40, Y(1.2)); g.lineTo(x + 40, Y(1.2)); g.quadraticCurveTo(x + 16, h * .6, x + 30, h); g.fill(); g.strokeStyle = CR; g.lineWidth = 5; g.stroke(); }
            g.fillStyle = BL; g.fillRect(0, h - 26, w, 26); g.fillStyle = YE; g.fillRect(0, h - 36, w, 9);
            word(g, 'JUN 8', 128, Y(1.283), 82, CR, BL, 18, 1.5);
            word(g, 'TODA', 384, Y(1.142), 64, CR, BL, 16); word(g, '8', 384, Y(1.03), 128, CR, BL, 22);
            g.globalCompositeOperation = 'destination-out'; for (const x of [0, 256, 512]) { g.beginPath(); g.ellipse(x, Y(1.36), 52, 110, 0, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over';
            g.strokeStyle = YE; g.lineWidth = 9; for (const x of [0, 256, 512]) { g.beginPath(); g.ellipse(x, Y(1.36), 54, 113, 0, 0, 7); g.stroke(); }
          }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { cut: 1, both: 1 });
        },
        thigh(t) { const s = t.side < 0 ? -1 : 1, f = t.f; // longer, wider shorts with a side stripe and a split hem
          t.add(t.turn([[.1, .0], [.122, -.06], [.131, -.2], [.139, -.385], [.118, -.388]]), BL, 0, 0, 0, 0, 0, 0, f, 1, f);
          t.add(t.T.band, OR, 0, -.37, 0, 0, 0, 0, .1445 * f, .03, .1445 * f); t.add(t.T.band, CR, 0, -.342, 0, 0, 0, 0, .1415 * f, .012, .1415 * f);
          t.add(t.BOX, CR, s * .1265 * f, -.2, 0, 0, 0, s * .05, .016, .27, .07); t.add(t.BOX, OR, s * .131 * f, -.2, 0, 0, 0, s * .05, .016, .27, .036);
        }
      },
      hat: {
        body(t) {
          t.add(t.turn([[0, .145], [.06, .14], [.115, .119], [.155, .078], [.176, .02], [.177, -.012], [.165, -.014]], t.few ? 10 : 18), BL, 0, 1.715, -.008, 0, 0, 0, 1, 1, 1.07);
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .52, p = [[.03, 1.859], [.06, 1.856], [.116, 1.835], [.157, 1.793], [.178, 1.737], [.179, 1.706]].map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r * 1.07 - .008]); t.rope(CR, p, .0035); }
          t.add(t.T.band, OR, 0, 1.714, -.008, 0, 0, 0, .181, .026, .194); t.add(t.LOW, OR, 0, 1.861, -.008, 0, 0, 0, .018, .01, .018);
          t.add(t.SMOOTH, OR, 0, 1.705, -.225, .22, 0, 0, .128, .014, .115); t.add(t.SMOOTH, BL, 0, 1.694, -.222, .22, 0, 0, .12, .012, .107); // brim at the back
          t.add(t.SMOOTH, '#1b1312', 0, 1.738, .155, .3, 0, 0, .054, .04, .026); t.ring(CR, .052, .006, 0, 1.727, .177, .32, 0, 0, 1, 1, 1, Math.PI); t.add(t.T.band, CR, 0, 1.713, -.006, 0, 0, 0, .184, .013, .1985); // strap gap at the brow
        }
      },
      props: {
        body(t) {
          const few = t.few, f = t.f;
          // good-morning towel round the neck
          const roll = t.T.band; t.add(new THREE.TorusGeometry(.098, .034, few ? 6 : 9, few ? 12 : 22), CR, 0, 1.425, .002, Math.PI / 2 - .16, 0, 0, 1.06, 1, 1);
          const V = [], N = [], U = [], I = []; for (const [s, y1, u0] of [[1, 1.2, 0], [-1, 1.185, .5]]) { const b = V.length / 3; for (let j = 0; j <= 5; j++) for (const k of [0, 1]) { const y = 1.43 + (y1 - 1.43) * j / 5, x = s * (.1 + .012 * Math.sin(j)) + (.5 - k) * .078, z = [.085, .142, .17, .171, .166, .162][j]; V.push(x, y, -z * f / 1.06); N.push(0, .1, -1); U.push(u0 + k * .5, 1 - j / 5); } for (let j = 0; j < 5; j++) { const q = b + j * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
          const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g0.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g0.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g0.setIndex(I);
          t.paint(g0, 256, 256, (g, w, h) => { g.fillStyle = CR; g.fillRect(0, 0, w, h); g.fillStyle = '#e9dcc0'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2); for (const x of [0, 128]) { g.fillStyle = '#2b6fd6'; for (const y of [h - 34, h - 22]) g.fillRect(x, y, 128, 6); g.fillStyle = '#d9342b'; g.fillRect(x, h - 12, 128, 7); } g.textAlign = 'center'; g.fillStyle = '#d9342b'; for (const [s, x] of [['GOOD', 64], ['MORNING', 192]]) { g.save(); g.translate(x, 135); g.scale(1.55, 1); g.font = `900 ${s.length > 4 ? 25 : 40}px sans-serif`; const q = s.length > 4 ? 23 : 39; s.split('').forEach((c, i) => g.fillText(c, 0, (i - (s.length - 1) / 2) * q + 12)); g.restore(); } }, 0, 0, 0, 0, 0, 0, 1, 1, 1, { both: 1 });
          // belt bag full of fares
          t.add(t.T.band, DK, 0, .93, 0, 0, 0, 0, .213 * f, .036, .238 * t.d);
          t.add(t.SMOOTH, '#d9342b', .035, .905, .185, 0, .12, 0, .1, .062, .05); t.add(t.BOX, '#a81f1c', .035, .893, .228, 0, .12, 0, .12, .06, .02); t.add(t.BOX, YE, .035, .94, .222, .2, .12, 0, .13, .01, .02); t.add(t.BOX, CH, -.03, .935, .236, 0, 0, .2, .008, .035, .006);
          for (let i = 0; i < (few ? 4 : 8); i++) t.add(t.CYL, i % 3 ? '#ffc531' : CH, -.03 + (i % 4) * .04, .958 + (i % 3) * .007, .192 + (i % 2) * .022, 1.1 + (i % 3) * .3, 0, (i % 5) * .25 - .5, .019, .006, .019);
          // spare tricycle wheel
          const y = .985, z = -.262, T = (r, th, a, b) => new THREE.TorusGeometry(r, th, few ? 6 : a, few ? 20 : b);
          t.add(T(.178, .04, 8, 28), DK, 0, y, z, 0, 0, 0, 1, 1, 1.05); t.add(T(.186, .0165, 5, 28), CR, 0, y, z - .029, 0, 0, 0, 1, 1, .9); t.add(T(.14, .0125, 6, 26), CH, 0, y, z, 0, 0, 0, 1, 1, 2);
          const n = few ? 16 : 30; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; t.add(t.BOX, '#14151a', Math.sin(a) * .216, y + Math.cos(a) * .216, z, 0, 0, -a, .017, .014, .066, 0); }
          const m = few ? 10 : 18; for (let i = 0; i < m; i++) { const a = i / m * 6.2832, q = a + (i % 2 ? .5 : -.5), e = i % 2 ? .02 : -.02; t.rod(CH, Math.sin(q) * .035, y + Math.cos(q) * .035, z + e, Math.sin(a) * .136, y + Math.cos(a) * .136, z, .0035); if (i % 3 === 0) t.add(t.LOW, [OR, YE, '#37c0e8'][i / 3 % 3], Math.sin(a) * .1 + Math.sin(q) * .01, y + Math.cos(a) * .1 + Math.cos(q) * .01, z + e * .4, 0, 0, 0, .014, .014, .014); }
          t.add(t.CYL, CH, 0, y, z, Math.PI / 2, 0, 0, .04, .09, .04); t.add(t.CYL, '#aab6be', 0, y, z - .045, Math.PI / 2, 0, 0, .052, .012, .052); t.add(t.SMOOTH, '#d9342b', 0, y, z - .054, 0, 0, 0, .03, .03, .018); t.add(t.LOW, '#ffffff', .01, y + .011, z - .069, 0, 0, 0, .006, .006, .004);
          // two webbing straps: round the tyre, over the shoulders, buckled in front
          for (const s of [-1, 1]) { const x = s * .165;
            t.rope('#d9342b', [[x, y + .06, z - .047], [x, y + .1, z - .046], [x, y + .15, z - .005], [x, y + .17, z + .06], [s * .172, 1.26, -.14 * f], [s * .165, 1.36, -.1], [s * .15, 1.415, -.03], [s * .135, 1.418, .04], [s * .145, 1.36, .115], [s * .155, 1.28, .135], [s * .165, 1.15, .118], [s * .172, 1.05, .1], [s * .2, .97, .03], [s * .18, .9, -.13], [s * .12, .86, -.2]], .012);
            t.add(t.BOX, CH, s * .162, 1.19, .132, 0, s * -.3, s * .1, .036, .03, .012); }
          t.rope('#d9342b', [[-.165, y + .06, z - .05], [0, y + .075, z - .066], [.165, y + .06, z - .05]], .01); t.add(t.BOX, CH, 0, y + .075, z - .073, 0, 0, 0, .04, .03, .014);
        },
        arm(t) { if (t.side > 0) return; t.add(t.turn([[.058, -.09], [.064, -.095], [.061, -.16], [.053, -.25], [.045, -.29]]), '#f4f4f0', 0, 0, 0); t.add(t.T.band, BL, 0, -.108, 0, 0, 0, 0, .0665, .026, .0665); t.add(t.T.band, OR, 0, -.134, 0, 0, 0, 0, .065, .014, .065); },
        fore(t) {
          const sk = t.k.skin;
          if (t.side > 0) { t.add(t.T.band, OR, 0, -.19, 0, 0, 0, 0, .045, .055, .045); t.add(t.T.band, CR, 0, -.19, 0, 0, 0, 0, .0465, .014, .0465); return; }
          t.add(t.T.sleeve, '#f4f4f0', 0, 0, 0, 0, 0, 0, .9, .95, .9); t.add(t.T.band, BL, 0, -.19, 0, 0, 0, 0, .0485, .03, .0485);
          // squeeze-bulb horn
          const y = -.3, few = t.few; t.add(t.SMOOTH, '#c81e1e', 0, y, -.065, 0, 0, 0, .05, .05, .066); t.add(t.CYL, DK, 0, y, 0, Math.PI / 2, 0, 0, .026, .03, .026);
          t.rod('#ffc531', 0, y, 0, 0, y, .13, .015, .018); t.ring('#e9a41f', .034, .013, 0, y + .03, .1, 0, Math.PI / 2, 0); t.rod('#ffc531', 0, y, .13, 0, y, .19, .018, .028);
          t.add(t.turn([[.026, 0], [.036, .04], [.06, .075], [.096, .096], [.1, .1], [.09, .099], [.05, .07], [.0, .03]], few ? 10 : 18), '#ffc531', 0, y, .18, -Math.PI / 2, 0, 0); t.ring('#ffe48a', .098, .007, 0, y, .28);
          for (let i = 0; i < 4; i++) t.add(t.LOWM, sk, -.02, y - .012 + (i % 2) * .002, -.028 + i * .019 - .01, 0, 0, .5, .012, .03, .0095);
        },
        calf(t) { const few = t.few; // ribbed socks and two-strap sandals
          t.add(t.turn([[.03, -.37], [.056, -.34], [.059, -.25], [.068, -.18], [.072, -.165], [.06, -.162]]), CR, 0, 0, 0); t.add(t.T.band, OR, 0, -.2, 0, 0, 0, 0, .069, .016, .069); t.add(t.T.band, BL, 0, -.225, 0, 0, 0, 0, .0655, .016, .0655);
          t.add(t.SMOOTH, CR, 0, -.37, .05, 0, 0, 0, .056, .042, .13); t.add(t.BALL, CR, 0, -.36, -.01, 0, 0, 0, .05, .05, .06);
          t.add(t.BALL, '#5a3420', 0, -.406, .05, 0, 0, 0, .07, .019, .158); t.add(t.BALL, DK, 0, -.418, .05, 0, 0, 0, .072, .015, .161);
          for (const [z, r] of [[.115, 0], [.045, .1]]) { t.add(t.T.band, '#8a4f28', 0, -.372, z, Math.PI / 2, 0, 0, .0635, .042, .046 + r * .05); t.add(t.BOX, YE, t.side < 0 ? -.061 : .061, -.37, z, 0, 0, 0, .012, .02, .024); } t.ring('#8a4f28', .055, .009, 0, -.335, -.005, Math.PI / 2 - .2, 0, 0);
        }
      }
    };
  })();
  for (const c of CAST.list) if (W[c.id]) c.look = { skin: c.look.skin, hair: c.look.hair, hs: c.look.hs, s: c.look.s, fat: c.look.fat, mus: c.look.mus, beard: c.look.beard, old: c.look.old, ...W[c.id].look, wear: c.id };
  if (W.lolo) Object.assign(CAST.LOLO, { ex: null, hat: null }, W.lolo.look, { wear: 'lolo' });
  return { parts, W };
})();
