// Makes the drawing cheap without changing how it looks: many small meshes become one, and things too far to see are left out.
const LEAN = (() => {
  const MAX = 24, v = new THREE.Vector3(), I = new THREE.Matrix4(), M = new THREE.Matrix4(), N = new THREE.Matrix3();
  const clearOf = m => m.transparent ? 2 : m.alphaTest || m.side === THREE.DoubleSide ? 1 : 0;
  // ---- one picture that holds all the painted cloth of a runner, with a white corner for everything that has no picture
  function atlas(list) {
    const P = 8, pics = [...new Set(list)].sort((a, b) => b.height - a.height), area = pics.reduce((s, c) => s + (c.width + 2 * P) * (c.height + 2 * P), 1600), widest = Math.max(...pics.map(c => c.width + 2 * P)); let W = 256; while (W < widest || W * W < area) W *= 2;
    const at = new Map(); let x = 40, y = 0, row = 40; for (const c of pics) { const w = c.width + 2 * P, h = c.height + 2 * P; if (x + w > W) { x = 0; y += row; row = 0; } at.set(c, [x + P, y + P]); x += w; row = Math.max(row, h); }
    let H = 128; while (H < y + row) H *= 2; if (H > 2048 || W > 2048) return null;
    const k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 40, 40); for (const [c, [X, Y]] of at) { g.drawImage(c, X - P, Y - P, c.width + 2 * P, c.height + 2 * P); g.clearRect(X, Y, c.width, c.height); g.drawImage(c, X, Y); }
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, W, H, at };
  }
  // ---- a jointed figure as one mesh. Every part keeps moving with the group it was in; the graphics chip does the moving.
  // kind: 'runner' people, 'ghost' see-through rivals, or a ready material (for birds)
  function bake(root, kind, loose = []) {
    const parts = []; (function walk(o) { for (const c of o.children) { if (c.visible === false && !loose.includes(c)) continue; if (c.isMesh) parts.push(c); walk(c); } })(root); const own = new Set(loose), bones = [...new Set(parts.map(m => own.has(m) ? m : m.parent))]; if (!parts.length || bones.length > MAX) return null;
    const maps = parts.filter(m => m.material.map).map(m => m.material.map.image), A = maps.length ? atlas(maps) : null; if (maps.length && !A) return null;
    const B = { value: new Float32Array(MAX * 16) }, sets = [0, 1, 2].map(() => ({ p: [], n: [], c: [], u: [], b: [], i: [] }));
    for (const m of parts) {
      const q = m.material, s = sets[clearOf(q)], g = m.geometry, P = g.attributes.position, Q = g.attributes.normal, C = q.vertexColors && g.attributes.color, U = g.attributes.uv, k = q.color, bone = own.has(m), b = bones.indexOf(bone ? m : m.parent), base = s.p.length / 3, pic = q.map && A.at.get(q.map.image), cloth = q.userData.kind === 'cloth' ? 0 : 1, lit = q.isMeshBasicMaterial ? -1 : q.emissive && q.emissive.getHex() ? q.emissiveIntensity : 0;
      if (bone) { I.identity(); N.set(1 / m.scale.x ** 2, 0, 0, 0, 1 / m.scale.y ** 2, 0, 0, 0, 1 / m.scale.z ** 2); } else { m.updateMatrix(); I.copy(m.matrix); N.getNormalMatrix(I); } const flip = I.determinant() < 0;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(I); s.p.push(v.x, v.y, v.z); if (Q) { v.fromBufferAttribute(Q, i).applyMatrix3(N); if (!bone) v.normalize(); s.n.push(v.x, v.y, v.z); } else s.n.push(0, 1, 0);
        if (C) s.c.push(C.getX(i) * k.r, C.getY(i) * k.g, C.getZ(i) * k.b); else s.c.push(k.r, k.g, k.b);
        if (pic) s.u.push((pic[0] + U.getX(i) * q.map.image.width) / A.W, 1 - (pic[1] + (1 - U.getY(i)) * q.map.image.height) / A.H); else if (A) s.u.push(16 / A.W, 1 - 16 / A.H); s.b.push(b, cloth, lit);
      }
      const n = g.index ? g.index.count : P.count, at = i => base + (g.index ? g.index.getX(i) : i); for (let i = 0; i < n; i += 3) flip ? s.i.push(at(i), at(i + 2), at(i + 1)) : s.i.push(at(i), at(i + 1), at(i + 2));
    }
    const shade = parts.some(m => m.castShadow), out = [];
    sets.forEach((s, j) => { if (!s.p.length) return; const g = new THREE.BufferGeometry(); for (const [k, a, z] of [['position', s.p, 3], ['normal', s.n, 3], ['color', s.c, 3], ['uv', s.u, 2], ['aB', s.b, 3]]) if (a.length) g.setAttribute(k, new THREE.Float32BufferAttribute(a, z)); g.setIndex(s.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(s.i, 1) : new THREE.Uint16BufferAttribute(s.i, 1)); g.userData.own = true;
      const o = { vertexColors: true, map: A && A.t, side: j === 1 || j === 2 && parts.some(m => m.material.transparent && m.material.side === THREE.DoubleSide) ? THREE.DoubleSide : THREE.FrontSide, alphaTest: j === 1 && A ? .5 : 0, transparent: j === 2, opacity: kind === 'ghost' ? .5 : 1 }, mat = kind.isMaterial ? FX.jointed(kind, 'plain', B) : FX.jointed(new THREE.MeshLambertMaterial(o), kind, B), m = new THREE.Mesh(g, mat);
      if (j === 2) mat.depthWrite = kind === 'ghost' || parts.every(m => clearOf(m.material) < 2 || m.material.depthWrite); m.frustumCulled = false; m.castShadow = shade && j < 2; if (m.castShadow) m.customDepthMaterial = FX.jointed(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'plain', B); m.userData.baked = true; out.push(m); });
    for (const m of parts) { if (m.geometry.userData.own) m.geometry.dispose(); if (m.userData.ink) { m.userData.ink.dispose(); m.material.dispose(); } if (own.has(m)) { m.isMesh = false; m.layers.disableAll(); } else m.parent.remove(m); }
    for (const m of out) root.add(m);
    const inv = new THREE.Matrix4(), f = { root, out, ink: A && A.t, move() { root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); for (let i = 0; i < bones.length; i++) { if (bones[i].visible) M.multiplyMatrices(inv, bones[i].matrixWorld); else M.makeScale(0, 0, 0); M.toArray(B.value, i * 16); } },
      drop() { for (const m of out) { root.remove(m); m.geometry.dispose(); m.material.dispose(); if (m.customDepthMaterial) m.customDepthMaterial.dispose(); } if (A) A.t.dispose(); } }; f.move(); return f;
  }
  // ---- still things that never move apart: one mesh
  function merge(list, mat, tint) {
    const p = [], n = [], c = [], ix = [], from = []; for (const m of list) { const g = m.geometry, P = g.attributes.position, Q = g.attributes.normal, base = p.length / 3, k = m.material.color; m.updateMatrix(); N.getNormalMatrix(m.matrix); from.push([base, P.count]); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrix); p.push(v.x, v.y, v.z); v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); n.push(v.x, v.y, v.z); c.push(k.r, k.g, k.b); } for (let i = 0; i < g.index.count; i++) ix.push(base + g.index.getX(i)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); if (tint) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); const q = new THREE.Mesh(g, mat); q.userData.from = from; for (const m of list) m.parent.remove(m); return q;
  }
  // ---- what is too far to see. Sizes in metres: small things leave first, and wall details leave when the fog has covered them
  const SIZES = [.45, 1.2, 2.7], sizeOf = e => e < SIZES[0] ? 0 : e < SIZES[1] ? 1 : e < SIZES[2] ? 2 : 3;
  const reach = (k, fog, fine) => k === 3 ? 1e9 : k === 2 ? fog + 4 : k === 1 ? Math.min(fog, 140 * fine) : Math.min(fog, 72 * fine);
  let far = []; const box = new THREE.Box3();
  function watch(course) { // call once a course is built
    far = []; course.updateMatrixWorld(true); for (const o of [...course.children]) { if (o.userData.size === 3) continue; let z0, z1, k = o.userData.size;
      if (k === undefined) { const seen = []; o.traverse(q => { if (q.visible === false) { seen.push(q); q.visible = true; } }); box.setFromObject(o); for (const q of seen) q.visible = false; if (box.isEmpty()) continue; box.getSize(v); const e = Math.max(v.x, v.y, v.z); if (e > 30) continue; k = -e; }
      else { o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox); }
      z0 = box.min.z - o.position.z; z1 = box.max.z - o.position.z; const w = new THREE.Group(); course.remove(o); w.add(o); course.add(w); far.push({ w, o, z0, z1, k }); } }
  function cull(z, fog, fine) { for (const q of far) { const a = q.o.position.z + q.z0, b = q.o.position.z + q.z1, d = z > b ? z - b : z < a ? a - z : 0; q.w.visible = d < (q.k >= 0 ? reach(q.k, fog, fine) : Math.min(fog + 4, (70 + -q.k * 40) * fine)); } }
  return { bake, merge, watch, cull, sizeOf, reach, forget: () => { far = []; } };
})();
