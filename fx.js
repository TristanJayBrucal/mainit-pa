// Surface shading, water, post-processing and loose objects. Nothing here affects the run itself.
const FX = (() => {
  const T = { value: 0 }, fine = { value: 1 }, foam = { value: null };
  const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
  // kind: 'world' plaster, concrete and grime; 'wind' sways; 'body' soft rim light on characters
  function surface(mat, kind) {
    mat.userData.kind = kind; mat.onBeforeCompile = sh => {
      sh.uniforms.uT = T; sh.uniforms.uQ = fine;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLP;varying vec3 vLN;uniform float uT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLP=position;vLN=normal;' + (kind === 'wind' ? 'float w0=uT*2.1+position.x*.5+position.z*.3;transformed.z+=sin(w0)*.13+sin(w0*2.3)*.05;transformed.y+=cos(w0*1.4)*.05;' : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLP;varying vec3 vLN;uniform float uQ;' + NOISE);
      if (kind === 'world') sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if(uQ>.5){vec3 an=abs(vLN);float up=step(.6,an.y);vec2 q=an.y>.6?vLP.xz:(an.x>.6?vLP.zy:vLP.xy);
        float far=smoothstep(70.,25.,vViewPosition.z);
        diffuseColor.rgb*=.86+.26*fbm(q*.8);                                   // faded, uneven paint
        if(far>.01)diffuseColor.rgb*=1.+far*(.16*vn(q*17.)-.08);                          // grain
        float wall=1.-up;if(wall>.5)diffuseColor.rgb*=1.-smoothstep(.55,.95,vn(vec2(q.x*2.6,q.y*.22)))*.2;                                   // rain stains
        if(wall>.5&&vLP.y<1.3)diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.68,.72,.64),smoothstep(1.3,-.5,vLP.y+vn(q*1.7)*.8)); // damp at the foot of walls
        if(up>.5&&far>.01&&vLP.y<.03)diffuseColor.rgb*=1.-smoothstep(.035,.0,abs(vn(q*.9+4.)-.5))*far*.13;}`);
      if (kind === 'world' && !matchMedia('(pointer:coarse)').matches) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(uQ>1.5&&vViewPosition.z<34.){vec3 an=abs(vLN);vec2 q=an.y>.6?vLP.xz:(an.x>.6?vLP.zy:vLP.xy);float hb=fbm(q*5.)+.45*vn(q*24.)+.9*smoothstep(.06,.0,abs(vn(q*.9+4.)-.5))*step(.6,an.y)*-1.; // rough plaster and worn concrete catch the light
        vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(hb)*r1+dFdy(hb)*r2);normal=normalize(abs(dt)*normal-.03*smoothstep(34.,12.,vViewPosition.z)*gr);}`);
      if (kind === 'cloth') sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if(uQ>.5){float fo=fbm(vec2(vLP.x*9.+vLP.z*5.,vLP.y*6.));diffuseColor.rgb*=.86+.24*fo;diffuseColor.rgb*=.97+.06*vn(vLP.xy*90.);}`);
      if (kind === 'body' || kind === 'cloth') sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
        float rim=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.6);gl_FragColor.rgb+=vec3(1.,.78,.5)*rim*.24;`);
    };
    mat.customProgramCacheKey = () => kind; return mat;
  }
  // a whole runner in one mesh: each corner follows its own joint (uB). 'runner' has cloth grain and the rim light, 'ghost' and 'plain' only move
  function jointed(mat, kind, B) {
    const look = kind === 'runner'; mat.onBeforeCompile = sh => {
      sh.uniforms.uB = B; if (look) { sh.uniforms.uQ = fine; }
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aB;uniform mat4 uB[24];' + (look ? 'varying vec3 vLP;varying float vK;varying float vE;' : ''))
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=mat3(uB[int(aB.x+.5)])*objectNormal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (look ? 'vLP=position;vK=aB.y;vE=aB.z;' : '') + 'transformed=(uB[int(aB.x+.5)]*vec4(transformed,1.)).xyz;');
      if (look) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLP;varying float vK;varying float vE;uniform float uQ;' + NOISE)
        .replace('#include <color_fragment>', `#include <color_fragment>
        if(uQ>.5&&vK<.5){float fo=fbm(vec2(vLP.x*9.+vLP.z*5.,vLP.y*6.));diffuseColor.rgb*=.86+.24*fo;diffuseColor.rgb*=.97+.06*vn(vLP.xy*90.);}`)
        .replace('#include <opaque_fragment>', `outgoingLight=vE<-.5?diffuseColor.rgb:outgoingLight+diffuseColor.rgb*vE; // things that glow by themselves
#include <opaque_fragment>
        if(vE>-.5){float rim=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.6);gl_FragColor.rgb+=vec3(1.,.78,.5)*rim*.24;}`);
    };
    mat.customProgramCacheKey = () => 'joint-' + kind; return mat;
  }
  // flood water: lit and shadowed like everything else, plus ripples, sky reflection, sun glitter and foam where it meets things
  const reach = { value: 550 }, tones = { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, tide = l => l.forEach((c, i) => tones.value[i].set(...c));
  function shore(feet, len) { // where things stand in the water, for the foam
    const k = document.createElement('canvas'), sx = 256 / 64, sz = 4; reach.value = len; k.width = 256; k.height = Math.round(len * sz); const c = k.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 256, k.height);
    for (let r = 6; r >= 0; r--) { const v = Math.round(255 * (1 - r / 7)); c.fillStyle = `rgb(${v},${v},${v})`; const e = r * .15; for (const [x0, x1, z0, z1] of feet) c.fillRect((x0 - e + 32) * sx, (z0 - e + 20) * sz, (x1 - x0 + 2 * e) * sx, (z1 - z0 + 2 * e) * sz); }
    if (foam.value) foam.value.dispose(); foam.value = new THREE.CanvasTexture(k); foam.value.flipY = false;
  }
  function water() {
    const mat = new THREE.MeshLambertMaterial({ color: '#17848a' });
    mat.onBeforeCompile = sh => { sh.uniforms.uT = T; sh.uniforms.uQ = fine; sh.uniforms.uFoam = foam; sh.uniforms.uLen = reach; sh.uniforms.uW = tones;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float uT;uniform float uQ;uniform sampler2D uFoam;uniform float uLen;uniform vec3 uW[4];${NOISE}
float wave(vec2 p){if(uQ<.5)return vn(p*.8+vec2(uT*.4,uT*.3));return vn(p*.55+vec2(uT*.35,uT*.2))*.6+vn(p*1.5-vec2(uT*.5,uT*.1))*.3+vn(p*3.7+vec2(0.,uT*.9))*.12;}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float hh=wave(vW.xz);diffuseColor.rgb=mix(uW[0],uW[1],hh);
        float fm=texture2D(uFoam,vec2((vW.x+32.)/64.,(-vW.z+20.)/uLen)).r*step(abs(vW.x),31.);
        float edge=smoothstep(.1,.75,fm+(vn(vW.xz*2.4+uT*.6)-.5)*.5+.09*sin(fm*11.-uT*2.2));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.9,.82),edge*.75);`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        vec2 e2=vec2(.12,0.);float d=length(vW-cameraPosition);float calm=1./(1.+d*.02);
        vec3 N=normalize(vec3((hh-wave(vW.xz+e2.xy))*2.*calm,.42,(hh-wave(vW.xz+e2.yx))*2.*calm));
        vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(N,V),0.),4.);vec3 Rf=reflect(-V,N);
        vec3 sk=mix(uW[2],uW[3],smoothstep(.0,.5,Rf.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,sk,fr*.75*(1.-edge));
        vec3 S=normalize(vec3(.2,.2,-1.));gl_FragColor.rgb+=vec3(1.,.8,.5)*pow(max(dot(Rf,S),0.),90.)*1.6;`); };
    return mat;
  }
  // ---- glow, colour and vignette
  let main, a, b, scn, qcam, quad, mBright, mBlur, mOut, on = true, able = true;
  function post(R) {
    if (!R.capabilities.isWebGL2) { able = false; return; }
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }; main = new THREE.WebGLRenderTarget(4, 4, { ...opt, samples: 4 }); a = new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false }); b = a.clone();
    qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); scn = new THREE.Scene(); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; scn.add(quad);
    const m = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;' + f });
    mBright = m({ t: { value: null } }, 'void main(){vec3 c=min(texture2D(t,u).rgb,vec3(3.));float l=dot(c,vec3(.3,.6,.1));gl_FragColor=vec4(c*smoothstep(.72,1.25,l),1.);}');
    mBlur = m({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
    mOut = m({ t: { value: null }, g: { value: null }, rush: { value: 0 } }, `uniform sampler2D g;uniform float rush;void main(){vec2 k=u-.5;vec3 c=texture2D(t,u).rgb;
      if(rush>.01){vec3 s=c;for(int i=1;i<6;i++)s+=texture2D(t,u-k*dot(k,k)*rush*float(i)*.022).rgb;c=s/6.;}
      c+=texture2D(g,u).rgb*.55;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c*vec3(.93,.98,1.08),c*vec3(1.05,1.,.94),smoothstep(.05,.6,l));c*=1.-dot(k,k)*.3;
      c=c/(1.+max(c-.8,0.)*.45);gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(.41667))-.055,step(.0031308,c)),1.);}`);
  }
  const warm = v => { if (!main) return; for (const t of [main, a, b]) { t.scissorTest = v; t.scissor.set(0, 0, 1, 1); if (!v) t.scissor.set(0, 0, t.width, t.height); } };
  function size(w, h) { if (!main) return; if (!on) w = h = 4; main.setSize(w, h); const x = Math.max(2, w >> 2), y = Math.max(2, h >> 2); a.setSize(x, y); b.setSize(x, y); }
  function render(R, scene, cam, rush) {
    if (!on || !able || !main) { R.setRenderTarget(null); R.render(scene, cam); return; }
    const pass = (m, tex, to) => { quad.material = m; m.uniforms.t.value = tex; R.setRenderTarget(to); R.render(scn, qcam); }, sh = R.shadowMap.autoUpdate;
    R.setRenderTarget(main); R.render(scene, cam); R.shadowMap.autoUpdate = false; pass(mBright, main.texture, a);
    for (let i = 1; i < 4; i++) { mBlur.uniforms.d.value.set(i * .9 / a.width, 0); pass(mBlur, a.texture, b); mBlur.uniforms.d.value.set(0, i * .9 / a.height); pass(mBlur, b.texture, a); }
    mOut.uniforms.g.value = a.texture; mOut.uniforms.rush.value = rush; pass(mOut, main.texture, null); R.shadowMap.autoUpdate = sh;
  }
  // ---- loose objects: balls, pails, chairs and spilled bread. Simple rigid spheres with spin.
  const bodies = [];
  function body(mesh, x, y, z, r, o = {}) { const q = { mesh, r, bounce: .5, home: [x, y, z], on: false, live: true, ...o }; bodies.push(q); home(q); return q; }
  function home(q) { [q.x, q.y, q.z] = q.home; q.vx = q.vy = q.vz = q.sx = q.sz = 0; q.on = false; q.live = !q.pool; q.mesh.visible = q.live; q.mesh.rotation.set(0, q.yaw || 0, 0); q.mesh.position.set(q.x, q.y + q.r, -q.z); }
  const clear = () => { bodies.length = 0; };
  const resetBodies = () => bodies.forEach(home);
  function throwBody(q, x, y, z, vx, vy, vz) { Object.assign(q, { x, y, z, vx, vy, vz, on: true, live: true, sx: Math.random() * 14 - 7, sz: Math.random() * 14 - 7 }); q.mesh.visible = true; }
  function bodyStep(dt, s, t, splash, hit) {
    if (!dt) return; const n = Math.ceil(dt / .017), h = dt / n;
    for (const q of bodies) { if (!q.live || Math.abs(q.z - s.z) > 60) continue;
      if (!q.pool && !s.dead) { const dx = q.x - s.x, dz = q.z - s.z, d = Math.hypot(dx, dz), v = Math.hypot(s.vx, s.vz); if (d < q.r + .5 && s.y < q.y + q.r * 2 && s.y + 1.7 > q.y && v > 2 && !(q.cool > t)) { const k = 1 / (d || 1); q.on = true; q.cool = t + 12; q.vx = s.vx * .7 + dx * k * v * .45; q.vz = s.vz * 1.05 + dz * k * v * .3; q.vy = 2.5 + v * .22; q.sx = -v * 1.1; q.sz = dx * 9; hit(q, v); } }
      if (!q.on) continue;
      for (let i = 0; i < n; i++) {
        q.vy -= 22 * h; q.x += q.vx * h; q.z += q.vz * h; const y0 = q.y; q.y += q.vy * h;
        const g = SIM.under(q.x, Math.max(y0, q.y) + .3, q.z, t);
        if (q.y <= g && g > -9) { q.y = g; if (q.vy < -1.2) { q.vy *= -q.bounce; q.vx *= .8; q.vz *= .8; } else q.vy = 0; const f = Math.exp(-h * (q.drag || 1.6)); q.vx *= f; q.vz *= f; q.sx = -q.vz / q.r; q.sz = -q.vx / q.r; if (Math.hypot(q.vx, q.vz) < .15 && !q.vy) { q.on = false; break; } }
        for (const o of SIM.solids) if (q.z + q.r > o.z0 && q.z - q.r < o.z1 && q.x + q.r > o.x0 && q.x - q.r < o.x1 && q.y + .35 < SIM.topAt(o, q.z) && q.y + q.r > o.bot && !o.m) { const a = [q.x + q.r - o.x0, o.x1 - q.x + q.r, q.z + q.r - o.z0, o.z1 - q.z + q.r], m = Math.min(...a), w = a.indexOf(m); if (w < 2) { q.x += w ? m : -m; q.vx = Math.abs(q.vx) * (w ? .55 : -.55); } else { q.z += w > 2 ? m : -m; q.vz = Math.abs(q.vz) * (w > 2 ? .55 : -.55); } }
        if (q.y < -.75) { splash(q.x, q.z, .5); q.live = q.on = false; q.mesh.visible = false; break; }
      }
      q.mesh.rotation.x += q.sx * dt; q.mesh.rotation.z += q.sz * dt; q.mesh.position.set(q.x, q.y + q.r, -q.z);
    }
  }
  return { T, clear, tide, foam: shore, surface, jointed, water, post, size, warm, render, body, bodies, resetBodies, throwBody, bodyStep, fine, glow: v => { on = v; } };
})();
