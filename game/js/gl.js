/* واحدة ونص: a small WebGL sprite batcher and the living cloth behind the tiles. */
(function (G) {
'use strict';
const VS = 'attribute vec2 p;attribute vec2 t;attribute vec4 c;uniform vec2 r;varying vec2 v;varying vec4 k;void main(){v=t;k=c;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}';
const FS = 'precision mediump float;varying vec2 v;varying vec4 k;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,v)*k;}';
/* background: two light versions of the same stage, dissolved through a moving stitched wave, bulbs breathe with the drum */
const BV = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const BF = `precision mediump float;varying vec2 v;uniform sampler2D a,b;uniform vec4 cv;uniform float mx,beat,tm,dim,fev,warm;uniform vec3 ac;uniform vec2 px;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){
  vec2 q=(v-.5)*(1.-.010*beat-.02*fev)+.5;
  q.x+=sin(q.y*9.+tm*.7)*.0016+sin(q.y*23.-tm*1.1)*.0007; q.y+=sin(q.x*7.+tm*.6)*.0013;
  vec2 u=q*cv.xy+cv.zw;
  vec3 A=texture2D(a,u).rgb,B=texture2D(b,u).rgb;
  float w=smoothstep(0.,1.,(mx*1.5-.25)-( (1.-v.y)*.32-.16)+sin(v.x*6.+tm)*.03);
  vec3 c=mix(A,B,clamp(w,0.,1.));
  float l=dot(c,vec3(.35,.5,.15)),hi=smoothstep(.62,.95,l);
  c+=c*hi*(beat*.42+fev*.25)*smoothstep(.62,.40,v.y);
  c=mix(c,c*ac*1.35,fev*.32);
  c*=1.-dim*smoothstep(.12,.66,v.y)*.55;
  c*=1.-.32*smoothstep(.45,.98,length((v-vec2(.5,.52))*vec2(.95,1.)));
  c+=(h(v*px+tm)-.5)*.012;
  gl_FragColor=vec4(c,1.);
}`;
const MAX = 2600;
G.GL = class {
  constructor(cv) {
    this.cv = cv; const o = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false };
    this.gl = cv.getContext('webgl', o) || cv.getContext('experimental-webgl', o); if (!this.gl) throw new Error('no webgl');
    this.lost = false; this.bgs = [null, null]; this.src = {}; this.D = new ArrayBuffer(MAX * 4 * 20); this.F = new Float32Array(this.D); this.U = new Uint32Array(this.D); this.n = 0;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); cv.addEventListener('webglcontextrestored', () => { this.lost = false; this.setup(); if (this.src.atlas) this.atlas(this.src.atlas, this.map); this.src.bg && this.src.bg.forEach((im, i) => im && this.bg(i, im)); });
    this.setup();
  }
  prog(v, f) { const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; }
  setup() {
    const gl = this.gl; this.P = this.prog(VS, FS); this.B = this.prog(BV, BF); this.a = ['p', 't', 'c'].map(x => gl.getAttribLocation(this.P, x)); this.ur = gl.getUniformLocation(this.P, 'r'); this.us = gl.getUniformLocation(this.P, 's'); this.bp = gl.getAttribLocation(this.B, 'p');
    this.ub = {}; for (const k of ['a', 'b', 'cv', 'mx', 'beat', 'tm', 'dim', 'fev', 'warm', 'ac', 'px']) this.ub[k] = gl.getUniformLocation(this.B, k);
    this.vb = gl.createBuffer(); this.ib = gl.createBuffer(); this.qb = gl.createBuffer(); const ix = new Uint16Array(MAX * 6); for (let i = 0, j = 0; i < MAX; i++, j += 4) ix.set([j, j + 1, j + 2, j, j + 2, j + 3], i * 6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, this.D.byteLength, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.tex = null; this.bgs = [null, null]; this.tm = 0;
  }
  resize(w, h, d) { this.w = w; this.h = h; this.d = d; const W = Math.round(w * d), H = Math.round(h * d); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } }
  up(src, old, prem) { const gl = this.gl, t = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!prem); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  atlas(cv, map) { this.src.atlas = cv; this.map = map; this.aw = cv.width; this.ah = cv.height; this.tex = this.up(cv, this.tex, true); }
  bg(i, im) { this.src.bg = this.src.bg || []; this.src.bg[i] = im; this.bgs[i] = this.up(im, this.bgs[i], false); this.iw = im.naturalWidth || im.width; this.ih = im.naturalHeight || im.height; }
  begin() { const gl = this.gl; gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, this.cv.width, this.cv.height); this.n = 0; }
  stage(o) { // draw the place, cover fit, anchored a little above the middle
    const gl = this.gl; if (!this.bgs[0]) { gl.clearColor(.35, .04, .07, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    const sa = this.w / this.h, ia = this.iw / this.ih; let sx = 1, sy = 1; if (sa < ia) sx = sa / ia; else sy = ia / sa; const u = this.ub;
    gl.useProgram(this.B); gl.disable(gl.BLEND); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.enableVertexAttribArray(this.bp); gl.vertexAttribPointer(this.bp, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.bgs[1] || this.bgs[0]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.bgs[0]);
    gl.uniform1i(u.a, 0); gl.uniform1i(u.b, 1); gl.uniform4f(u.cv, sx, sy, (1 - sx) / 2, (1 - sy) * .18); gl.uniform1f(u.mx, o.mix || 0); gl.uniform1f(u.beat, o.beat || 0); gl.uniform1f(u.tm, (o.t || 0) % 600); gl.uniform1f(u.dim, o.dim == null ? .5 : o.dim); gl.uniform1f(u.fev, o.fever || 0); gl.uniform3fv(u.ac, o.ac || [1, .8, .4]); gl.uniform2f(u.px, this.w, this.h);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND);
  }
  col(r, g, b, a, add) { const A = Math.max(0, Math.min(1, a)); return ((add ? 0 : A * 255 & 255) << 24 | (b * A & 255) << 16 | (g * A & 255) << 8 | (r * A & 255)) >>> 0; }
  quad(x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, c0, c1) { // clockwise from top left; c0 top colour, c1 bottom colour
    if (this.n >= MAX) this.flush(); let i = this.n++ * 20; const F = this.F, U = this.U; if (c1 === undefined) c1 = c0;
    F[i] = x0; F[i + 1] = y0; F[i + 2] = u0; F[i + 3] = v0; U[i + 4] = c0; F[i + 5] = x1; F[i + 6] = y1; F[i + 7] = u1; F[i + 8] = v0; U[i + 9] = c0; F[i + 10] = x2; F[i + 11] = y2; F[i + 12] = u1; F[i + 13] = v1; U[i + 14] = c1; F[i + 15] = x3; F[i + 16] = y3; F[i + 17] = u0; F[i + 18] = v1; U[i + 19] = c1;
  }
  has(n) { return !!this.map[n]; }
  rect(x, y, w, h, c0, c1) { const m = this.map.white, u = (m.x + m.w / 2) / this.aw, v = (m.y + m.h / 2) / this.ah; this.quad(x, y, x + w, y, x + w, y + h, x, y + h, u, v, u, v, c0, c1); }
  spr(n, cx, cy, w, h, c, rot, sy0, sy1) { // centred sprite, optional rotation, optional source rows sy0..sy1 (0..1)
    const m = this.map[n]; if (!m) return; const u0 = m.x / this.aw, u1 = (m.x + m.w) / this.aw, v0 = (m.y + (sy0 || 0) * m.h) / this.ah, v1 = (m.y + (sy1 == null ? 1 : sy1) * m.h) / this.ah, a = w / 2, b = h / 2;
    if (!rot) { this.quad(cx - a, cy - b, cx + a, cy - b, cx + a, cy + b, cx - a, cy + b, u0, v0, u1, v1, c); return; }
    const s = Math.sin(rot), k = Math.cos(rot), ax = a * k, ay = a * s, bx = -b * s, by = b * k; this.quad(cx - ax - bx, cy - ay - by, cx + ax - bx, cy + ay - by, cx + ax + bx, cy + ay + by, cx - ax + bx, cy - ay + by, u0, v0, u1, v1, c);
  }
  part(n, x, y, w, h, s0, s1, c, c1) { // horizontal band s0..s1 of a sprite stretched into a box
    const m = this.map[n]; if (!m || h <= 0) return; this.quad(x, y, x + w, y, x + w, y + h, x, y + h, m.x / this.aw, (m.y + s0 * m.h) / this.ah, (m.x + m.w) / this.aw, (m.y + s1 * m.h) / this.ah, c, c1);
  }
  clip(x, y, w, h) { this.flush(); const gl = this.gl, d = this.d; if (w == null) { gl.disable(gl.SCISSOR_TEST); return; } gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(x * d), Math.round((this.h - y - h) * d), Math.round(w * d), Math.round(h * d)); }
  flush() {
    if (!this.n) return; const gl = this.gl; gl.useProgram(this.P); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(this.D, 0, this.n * 20)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
    for (const x of this.a) gl.enableVertexAttribArray(x); gl.vertexAttribPointer(this.a[0], 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(this.a[1], 2, gl.FLOAT, false, 20, 8); gl.vertexAttribPointer(this.a[2], 4, gl.UNSIGNED_BYTE, true, 20, 16);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(this.us, 0); gl.uniform2f(this.ur, this.w, this.h); gl.drawElements(gl.TRIANGLES, this.n * 6, gl.UNSIGNED_SHORT, 0); this.n = 0;
  }
};
G.rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
})(window.WN = window.WN || {});
