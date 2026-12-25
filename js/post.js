// Shared picture finish: HDR render, contact shadows, glow, colour grade and vignette. Falls back to a plain render.
import * as THREE from 'three';
import { TOUCH } from './touch.js';
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const mat = (fs, uniforms, o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;\n' + fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...o });
const U = v => ({ value: v });
export function picture(R, { glow = .55, from = 1.12, ao = .75, radius = .55, vig = .28, sat = 1.08, con = 1.05 } = {}) {
  const gl = R.getContext(), full = !!gl.getExtension('EXT_color_buffer_float'), can = full || !!gl.getExtension('EXT_color_buffer_half_float'), F = full ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat } : { type: THREE.HalfFloatType }; // 32 bits a pixel where possible: half the memory traffic
   R.info.autoReset = false;
  if (!can) return { render(s, c) { R.info.reset(); R.render(s, c); }, set() {} };
  const N = 5, H = { ...F, depthBuffer: false }, rt = new THREE.WebGLRenderTarget(4, 4, { ...F, samples: TOUCH ? 4 : 2 }), down = Array.from({ length: N }, () => new THREE.WebGLRenderTarget(4, 4, H)), up = Array.from({ length: N - 1 }, () => new THREE.WebGLRenderTarget(4, 4, H)), useAO = !TOUCH && ao > 0;
  let aoA, aoB; if (useAO) { rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); aoA = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); aoB = aoA.clone(); }
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); quad.frustumCulled = false; sc.add(quad);
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(sc, cam); };
  // 13 taps keep small lights from flickering
  const mDown = mat(`uniform sampler2D t; uniform vec2 px; uniform float from; vec3 S(float x, float y){ return min(texture2D(t, u + px * vec2(x, y)).rgb, vec3(12.)); }
    void main(){ vec3 c = S(0.,0.)*.125 + (S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.125 + (S(-2.,0.)+S(2.,0.)+S(0.,2.)+S(0.,-2.))*.0625 + (S(-2.,-2.)+S(2.,-2.)+S(-2.,2.)+S(2.,2.))*.03125;
      if (from > 0.) { float l = max(c.r, max(c.g, c.b)), k = clamp(l - from + .15, 0., .3); c *= max(l - from, k * k / .6) / max(l, 1e-4); } gl_FragColor = vec4(c, 1.); }`, { t: U(null), px: U(new THREE.Vector2()), from: U(from) });
  const mUp = mat(`uniform sampler2D t, b; uniform vec2 px; vec3 S(float x, float y){ return texture2D(t, u + px * vec2(x, y)).rgb; } void main(){ gl_FragColor = vec4(texture2D(b, u).rgb + (S(0.,0.)*4. + (S(1.,0.)+S(-1.,0.)+S(0.,1.)+S(0.,-1.))*2. + S(1.,1.)+S(-1.,1.)+S(1.,-1.)+S(-1.,-1.)) / 16., 1.); }`, { t: U(null), b: U(null), px: U(new THREE.Vector2()) });
  const mAO = useAO && mat(`uniform sampler2D d; uniform mat4 pi; uniform vec2 px; uniform float r, pj; 
    vec3 P(vec2 q){ vec4 v = pi * vec4(q * 2. - 1., texture2D(d, q).x * 2. - 1., 1.); return v.xyz / v.w; }
    void main(){ if (texture2D(d, u).x > .99999) { gl_FragColor = vec4(1.); return; } vec3 p = P(u), a = P(u + vec2(px.x, 0.)) - p, b = p - P(u - vec2(px.x, 0.)), c = P(u + vec2(0., px.y)) - p, e = p - P(u - vec2(0., px.y)); vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(e.z) ? c : e));
      float o = 0., h = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, s = min(r * pj / -p.z, .12); for (int i = 0; i < 8; i++) { float f = (float(i) + .5) / 8., an = h + float(i) * 2.39996; vec2 q = u + vec2(cos(an), sin(an) * px.y / px.x) * s * sqrt(f); vec3 v = P(q) - p; float l = length(v); o += max(dot(v, n) / max(l, 1e-4) - .12, 0.) * smoothstep(r * 1.6, r * .3, l); }
      gl_FragColor = vec4(vec3(clamp(1. - o / 3.35, 0., 1.)), 1.); }`, { d: U(rt.depthTexture), pi: U(new THREE.Matrix4()), px: U(new THREE.Vector2()), r: U(radius), pj: U(1) });
  const mBlur = useAO && mat(`uniform sampler2D t; uniform vec2 px; void main(){ float s = 0.; for (int x = -2; x < 2; x++) for (int y = -2; y < 2; y++) s += texture2D(t, u + (vec2(float(x), float(y)) + .5) * px).r; gl_FragColor = vec4(vec3(s / 16.), 1.); }`, { t: U(null), px: U(new THREE.Vector2()) });
  const mOut = mat(`uniform sampler2D t, g, o; uniform float glow, ao, vig, sat, con, ex, asp, hurt; uniform vec3 tint;
    vec3 neutral(vec3 c){ c *= ex; float x = min(c.r, min(c.g, c.b)), f = x < .08 ? x - 6.25 * x * x : .04; c -= f; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float d = .24, n = 1. - d * d / (p + d - .76); c *= n / p; return mix(c, vec3(n), 1. - 1. / (.15 * (p - n) + 1.)); }
    void main(){ vec3 c = max(texture2D(t, u).rgb, 0.); float l = max(c.r, max(c.g, c.b)); ${useAO ? 'c *= mix(1., mix(1., texture2D(o, u).r, ao), smoothstep(1.4, .7, l));' : ''} c += texture2D(g, u).rgb * glow; c = neutral(c); vec3 s = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
      float y = dot(s, vec3(.2126, .7152, .0722)); s = mix(vec3(y), s, sat); s = (s - .5) * con + .5; vec2 q = (u - .5) * vec2(min(asp, 1.3), 1.); float v = smoothstep(.35, 1.05, length(q)); s *= 1. - v * vig * 1.6; s = mix(s, tint, hurt * v); s += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(s, 1.); }`, { t: U(rt.texture), g: U(up[0].texture), o: U(aoB?.texture), glow: U(glow / N * 2.2), ao: U(ao), vig: U(vig), sat: U(sat), con: U(con), ex: U(1), asp: U(1), hurt: U(0), tint: U(new THREE.Color('#b30d1a')) });
  const z = new THREE.Vector2(); let W = 0, Hh = 0;
  const size = () => { R.getDrawingBufferSize(z); if (z.x === W && z.y === Hh) return; W = z.x; Hh = z.y; rt.setSize(W, Hh); let a = W, b = Hh; if (useAO) { a = Math.max(2, W >> 1); b = Math.max(2, Hh >> 1); aoA.setSize(a, b); aoB.setSize(a, b); a = W; b = Hh; } for (let i = 0; i < N; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); down[i].setSize(a, b); up[i]?.setSize(a, b); } mOut.uniforms.asp.value = W / Hh; };
  return { set(o) { for (const k in o) k === 'glow' ? mOut.uniforms.glow.value = o[k] / N * 2.2 : k === 'from' ? from = o[k] : mOut.uniforms[k].value = o[k]; },
    render(scene, camera) {
      R.info.reset(); size(); const sm = R.shadowMap.autoUpdate; R.setRenderTarget(rt); R.render(scene, camera); R.shadowMap.autoUpdate = false; mOut.uniforms.ex.value = R.toneMappingExposure;
      if (useAO) { const q = mAO.uniforms; q.pi.value.copy(camera.projectionMatrixInverse); q.px.value.set(1 / W, 1 / Hh); q.pj.value = camera.projectionMatrix.elements[0] / 2; pass(mAO, aoA); mBlur.uniforms.t.value = aoA.texture; mBlur.uniforms.px.value.set(1 / aoA.width, 1 / aoA.height); pass(mBlur, aoB); }
      let s = rt; for (let i = 0; i < N; i++) { const q = mDown.uniforms; q.t.value = s.texture; q.px.value.set(1 / s.width, 1 / s.height); q.from.value = i ? 0 : from; pass(mDown, down[i]); s = down[i]; }
      for (let i = N - 2; i >= 0; i--) { const q = mUp.uniforms; q.t.value = s.texture; q.b.value = down[i].texture; q.px.value.set(1 / s.width, 1 / s.height); pass(mUp, up[i]); s = up[i]; }
      pass(mOut, null); R.shadowMap.autoUpdate = sm;
    } };
}
// a soft light on the edges of a character, so that it stands out from the background
export const rim = (m, k = .5, col = '#cfe8ff') => { const c = new THREE.Color(col).multiplyScalar(k); m.onBeforeCompile = s => { s.uniforms.rimC = { value: c }; s.fragmentShader = 'uniform vec3 rimC;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += rimC * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.) * (.35 + .65 * clamp(normal.y * .5 + .5, 0., 1.));\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'rim'; return m; };
