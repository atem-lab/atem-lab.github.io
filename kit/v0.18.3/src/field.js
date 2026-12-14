const we=" .\xB7:-=+*#%@",_=["#2de2e6","#3d7bff","#ff3d9a","#ff3d9a","#ffd23f","#2de2e6"],Ee={dark:{background:"#000000",ink:1.4,weight:500},light:{background:"#f3f3f3",ink:1.55,weight:700}},M=21600,N=30;function $(e){if(!(e>=M))return{time:e,prev:0,fade:0};const t=e%M;return t<N?{time:t,prev:t+M,fade:1-t/N}:{time:t,prev:0,fade:0}}const y=16;function ve(e=_){if(e===_||e.length===_.length&&e.every((r,o)=>typeof r=="string"&&r.toLowerCase()===_[o]))return G;const t=[...e].map(L).filter(Boolean);if(!t.length)return G;if(t.push(t[0]),t.length<=y)return new Float32Array(t.flat());const n=[];for(let r=0;r<y;r++){const o=r/(y-1)*(t.length-1),i=Math.min(t.length-2,Math.floor(o)),s=o-i;for(let a=0;a<3;a++)n.push(t[i][a]+(t[i+1][a]-t[i][a])*s)}return new Float32Array(n)}const K=`#ifndef FIELD_DENSITY
#define FIELD_DENSITY 1.0
#endif
#ifndef FIELD_STOPS
#define FIELD_STOPS 6
#endif
#ifndef FIELD_STOP_COUNT
#define FIELD_STOP_COUNT float(FIELD_STOPS)
#endif
const float FIELD_PI = 3.14159265;
const float FIELD_LIFE = 9.0;
float fieldHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 fieldWrap(vec2 i) { return i - 32768.0 * floor((i + 16384.0) / 32768.0); }
float fieldNoise(vec2 p) {
vec2 i = floor(p), f = fract(p);
vec2 u = f * f * (3.0 - 2.0 * f);
vec2 a = fieldWrap(i), b = fieldWrap(i + 1.0);
return mix(mix(fieldHash(a), fieldHash(vec2(b.x, a.y)), u.x), mix(fieldHash(vec2(a.x, b.y)), fieldHash(b), u.x), u.y);
}
const mat2 FIELD_ROT = mat2(0.8, -0.6, 0.6, 0.8);
float fieldFbm(vec2 p) {
float v = 0.0, a = 0.5;
for (int i = 0; i < 4; i++) { v += a * fieldNoise(p); p = FIELD_ROT * p * 2.03; a *= 0.5; }
return v;
}
float fieldGeneration(vec2 p, vec2 r, float seed, float age) {
seed = mod(seed, 32.0);
vec2 dir = normalize(vec2(fieldHash(vec2(seed, 1.3)) - 0.5, fieldHash(vec2(seed, 7.9)) - 0.5) + 1e-3);
vec2 off = vec2(seed * 17.31, seed * 9.17) + dir * age * 0.35;
vec2 w = FIELD_ROT * p + (r - 0.5) * 1.8 + off;
float env = smoothstep(0.0, 0.55, age) * (1.0 - smoothstep(1.25, 2.0, age));
float spread = (FIELD_DENSITY - 1.0) * 0.12;
float body = smoothstep(0.4 - spread, 0.7 - spread, fieldFbm(w * vec2(0.6, 1.8) + 2.0 * r));
if (env <= 0.0 || body <= 0.0) return 0.0;
float strands = fieldFbm(vec2(w.x * 0.7 + age * 0.4, w.y * 8.0));
float shape = smoothstep(0.38 - spread, 0.78 - spread, strands) * body;
float swell = 0.55 + 0.75 * sin(FIELD_PI * clamp(age / 2.0, 0.0, 1.0));
return shape * env * swell;
}
vec3 fieldRibbon(float x) {
x = fract(x) * (FIELD_STOP_COUNT - 1.0);
float k = floor(x), f = x - k;
vec3 a = uStops[0], b = uStops[1];
for (int i = 1; i < FIELD_STOPS - 1; i++) if (float(i) <= k) { a = uStops[i]; b = uStops[i + 1]; }
return mix(a, b, f);
}
vec4 fieldFlow(vec2 p, float time) {
float t = time * 0.09;
vec2 q = vec2(fieldFbm(p * 1.2 + vec2(0.0, t)), fieldFbm(p * 1.2 + vec2(5.2, -t * 0.8)));
vec2 r = vec2(fieldFbm(p * 1.1 + 3.0 * q + vec2(1.7 + t * 0.6, 9.2)), fieldFbm(p * 1.1 + 3.0 * q + vec2(8.3, 2.8 - t * 0.5)));
float gen = time / FIELD_LIFE;
float g = floor(gen);
float ph = fract(gen);
float older = fieldGeneration(p, r, g, ph + 1.0);
float younger = fieldGeneration(p, r, g + 1.0, ph);
float lum = clamp(max(older, younger), 0.0, 1.0);
#ifdef FIELD_INK_ONLY
if (lum <= 0.0) return vec4(0.0);
#endif
vec3 hue = fieldRibbon(0.18 + q.x * 1.1 + r.y * 0.9 + lum * 0.35 - t * 0.25);
float whiteOlder = step(fieldHash(vec2(mod(g, 32.0), 3.7)), 0.3) * step(2.0, g);
float whiteYounger = step(fieldHash(vec2(mod(g + 1.0, 32.0), 3.7)), 0.3) * step(2.0, g + 1.0);
float white = (whiteOlder * older + whiteYounger * younger) / (older + younger + 1e-4);
white = max(white, smoothstep(0.7, 0.78, fieldFbm(p * 1.6 + r * 2.0 + vec2(7.0, 3.0) + t * 0.3)));
hue = mix(hue, vec3(1.0), white);
hue = mix(hue, uTint, uTintMix);
return vec4(hue * (0.6 + 0.4 * lum), lum * mix(1.0, 0.8, white));
}
vec4 flow(vec2 p) { return fieldFlow(p, uTime); }`,xe=`precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uTimePrev;
uniform float uFade;
uniform vec2 uAspect;
uniform vec3 uStops[${y}];
uniform float uStopCount;
uniform vec3 uTint;
uniform float uTintMix;
uniform float uDensity;
uniform float uScale;
uniform float uInk;
#define FIELD_DENSITY uDensity
#define FIELD_STOPS${y}
#define FIELD_STOP_COUNT uStopCount
${K}vec4 fieldAt(vec2 uv) {
vec2 p = (uv - 0.5) * uAspect / uScale;
vec4 w = fieldFlow(p, uTime);
if (uFade > 0.0) w = mix(w, fieldFlow(p, uTimePrev), uFade);
return w;
}`;function Te(e,t,{t:n,w:r,h:o,stops:i,tint:s,density:a,scale:f,ink:u}){const c=$(n);e.uniform1f(t.uTime,c.time),e.uniform1f(t.uTimePrev,c.prev),e.uniform1f(t.uFade,c.fade),e.uniform2f(t.uAspect,r/o,1),e.uniform3fv(t.uStops,i),e.uniform1f(t.uStopCount,i.length/3),e.uniform3fv(t.uTint,s.rgb),e.uniform1f(t.uTintMix,s.mix),e.uniform1f(t.uDensity,a),e.uniform1f(t.uScale,f),e.uniform1f(t.uInk,u)}const O=`attribute vec2 aPos;
varying vec2 vUv;
uniform vec2 uUvScale;
void main() { vUv = (aPos * 0.5 + 0.5) * uUvScale; gl_Position = vec4(aPos, 0.0, 1.0); }`,j=e=>e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4);function L(e){const t=V(e);return t?t.map(n=>j(n/255)):(console.warn(`@atem-lab/kit: not a colour: ${e}`),null)}let S;function V(e){if(typeof e!="string")return null;if(e=e.trim(),/^#[0-9a-f]{3}$/i.test(e)&&(e="#"+[...e.slice(1)].map(o=>o+o).join("")),/^#[0-9a-f]{6}$/i.test(e))return[1,3,5].map(o=>parseInt(e.slice(o,o+2),16));if(typeof document>"u"||typeof CSS<"u"&&CSS.supports&&!CSS.supports("color",e)||(S||(S=Object.assign(document.createElement("canvas"),{width:1,height:1}).getContext("2d",{willReadFrequently:!0})),!S))return null;const t=o=>(S.clearRect(0,0,1,1),S.fillStyle=o,S.fillStyle=e,S.fillRect(0,0,1,1),[...S.getImageData(0,0,1,1).data]),n=t("#000000"),r=t("#ffffff");return n.some((o,i)=>o!==r[i])?null:n[3]?n.slice(0,3):[0,0,0]}const Se=e=>(e=Math.min(1,Math.max(0,e)),e<=.0031308?e*12.92:1.055*Math.pow(e,1/2.4)-.055),G=new Float32Array(_.flatMap(L));function H(e,t,n=O){const r=e.createProgram();try{for(const[o,i]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,t]]){const s=e.createShader(o);try{if(e.shaderSource(s,i),e.compileShader(s),!e.getShaderParameter(s,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(s)||"the shader did not compile (is the WebGL context lost?)");e.attachShader(r,s)}finally{e.deleteShader(s)}}if(e.bindAttribLocation(r,0,"aPos"),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(r)||"the program did not link")}catch(o){throw e.deleteProgram(r),o}return{p:r,u:W(e,r)}}function ge(e,t,n=O){const r=[];try{for(const o of t)r.push(H(e,o,n))}catch(o){for(const i of r)e.deleteProgram(i.p);throw o}return r}function W(e,t){const n={},r=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<r;o++){const i=e.getActiveUniform(t,o).name.replace(/\[0\]$/,"");n[i]=e.getUniformLocation(t,i)}return n}function Q(e,t,n){const r=t.map(([s,a=O])=>{const f=e.createProgram(),u=[];for(const[c,d]of[[e.VERTEX_SHADER,a],[e.FRAGMENT_SHADER,s]]){const m=e.createShader(c);e.shaderSource(m,d),e.compileShader(m),e.attachShader(f,m),u.push(m)}return e.bindAttribLocation(f,0,"aPos"),e.linkProgram(f),{p:f,shaders:u}});let o=!1;const i=s=>{if(!o){o=!0;for(const a of r){for(const f of a.shaders)e.deleteShader(f);s&&e.deleteProgram(a.p)}}};return{done:()=>r.every(s=>e.getProgramParameter(s.p,n.COMPLETION_STATUS_KHR)),finish(){let s=null;try{return s=r.map(({p:a,shaders:f})=>{for(const u of f)if(!e.getShaderParameter(u,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(u)||"the shader did not compile (is the WebGL context lost?)");if(!e.getProgramParameter(a,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(a)||"the program did not link");return{p:a,u:W(e,a)}}),s}finally{i(!s)}},cancel(){const s=()=>{o||e.isContextLost()||(r.every(a=>e.getProgramParameter(a.p,n.COMPLETION_STATUS_KHR))?i(!0):requestAnimationFrame(s))};s()}}}function be(e,t=!0){const n=e.createTexture(),r=t?e.LINEAR:e.NEAREST;return e.bindTexture(e.TEXTURE_2D,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),n}function Fe(e,t,n,r,o){e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,r,o,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,n),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),e.bindFramebuffer(e.FRAMEBUFFER,null)}function _e(e){const t=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,t),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),t}const ye=`vec3 display(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
vec3 toSrgb(vec3 c) {
c = clamp(c, 0.0, 1.0);
return mix(c * 12.92, 1.055 * pow(c, vec3(0.41666)) - 0.055, step(vec3(0.0031308), c));
}
vec3 printed(vec3 c, float cover, vec3 paper, float saturation) {
float peak = max(c.r, max(c.g, c.b));
float chroma = peak > 1e-3 ? (peak - min(c.r, min(c.g, c.b))) / peak : 0.0;
vec3 ink = mix(vec3(0.015), c / max(peak, 1e-3) * 0.95, chroma * saturation);
return pow(mix(display(paper), display(ink), display(vec3(cover)).r), vec3(2.2));
}`,k=new WeakMap,A=new WeakMap,C=new WeakMap;function B(e){e.want=!0,e.lost&&!e.asked&&(e.asked=!0,e.ext.restoreContext())}const D=new Map;let g=null;function J(e,t){D.set(e,t),!(g||typeof MutationObserver>"u")&&(g=new MutationObserver(()=>{for(const n of[...D.values()])n()}),g.observe(document,{childList:!0,subtree:!0}))}function U(e){D.delete(e),!D.size&&g&&(g.disconnect(),g=null)}function Z(e,t){const n=A.get(e),r=e.getContext("webgl",t),o=n?n.alpha:r?!!(r.getContextAttributes()||{alpha:!0}).alpha:!0;U(e);let i=null;n&&(A.delete(e),r&&r.isContextLost()&&(i=n,B(n)));const s={gl:r,alpha:o,restored(){i=null},release(){k.get(e)===s&&k.delete(e);const a=()=>{if(k.has(e)||A.has(e)||!r)return U(e);if(e.isConnected)return J(e,a);if(U(e),r.isContextLost()){i&&!i.asked?(i.want=!1,A.set(e,i)):e.addEventListener("webglcontextrestored",a,{once:!0});return}const f=r.getExtension("WEBGL_lose_context");if(!f)return;const u={ext:f,alpha:o,lost:!1,want:!1,asked:!1};e.addEventListener("webglcontextlost",c=>{c.preventDefault(),u.lost=!0,u.want&&setTimeout(()=>{u.want&&B(u)})},{once:!0}),A.set(e,u),f.loseContext()};a()}};return k.set(e,s),s}function ee(e,t=!1){const n=e.style.background,r=!!n&&n===C.get(e);t&&r&&(e.style.background="",C.delete(e));const o=!t&&(!n||r);return(i,s)=>{const a=i&&L(i)?i:s.background;return o&&(e.style.background=a,C.set(e,e.style.background)),L(a)}}function te(){const e={rgb:[1,1,1],to:[1,1,1],mix:0,target:0},t={value:1,target:1};let n=performance.now();return{tint:e,dim:t,step(r){const o=1-Math.exp(-(r-n)/160),i=e.rgb,s=e.to;n=r;let a=!1;if(e.mix!==e.target||i[0]!==s[0]||i[1]!==s[1]||i[2]!==s[2]){e.mix+=(e.target-e.mix)*o;for(let f=0;f<3;f++)i[f]+=(s[f]-i[f])*o;if(Math.abs(e.mix-e.target)<.002&&(e.mix=e.target),i.every((f,u)=>Math.abs(f-s[u])<.002))for(let f=0;f<3;f++)i[f]=s[f];a=!0}return t.value!==t.target&&(t.value+=(t.target-t.value)*o,Math.abs(t.value-t.target)<.002&&(t.value=t.target),a=!0),a},tintTo(r,o){const i=r?L(r):null;i&&(e.to=i),e.target=Number.isFinite(o)?o:i?1:0},dimTo(r){return Number.isFinite(r)?(t.target=Math.max(0,r),t.target):null},dimAt(r){t.target=t.value=r},dimIs(r){return t.value===r&&t.target===r},get moving(){const r=e.rgb,o=e.to;return e.mix!==e.target||r[0]!==o[0]||r[1]!==o[1]||r[2]!==o[2]||t.value!==t.target},from(r){n=r}}}const re=50,ne=20,X=2e3,oe=1e4,ie=12,ae=/swiftshader|llvmpipe|softpipe|software|basic render/i;function se(e){if(!e)return!1;const t=e.getExtension("WEBGL_debug_renderer_info");return ae.test(String(e.getParameter(t?t.UNMASKED_RENDERER_WEBGL:e.RENDERER)))}function fe(e){const t=se(e);let n=t?1:0,r=!1,o=0,i=0,s=0,a=0,f=t;return{get fine(){return n?.5:1},get quality(){return n===2?.25:n?.5:1},measure(u,c){const d=r&&u<1e3&&!document.hidden&&c.adapt&&!c.paused;r=!1;let m=!1;if(!c.adapt&&(n||i)&&(m=!!n,n=0,i=s=a=0,f=!1),!d)return m;if(i+=u,s++,i<X)return!1;const w=i/s;if(i=s=0,w>re){if(a=0,n<2)return n++,!0}else if(w<ne&&n&&!f){if(a+=X,a>=oe)return f=!0,a=0,n--,!0}else a=0;return!1},may(u){return n<2||u-o>=1e3/ie},drawn(u,c){r=c,o=u},rested(){r=!1}}}const R=new WeakMap;function q(e){return R.get(e)||{w:e.clientWidth,h:e.clientHeight}}function ue(e,t){const n=q(e),r=n.dh>0&&n.dw/n.w,o=r>=1&&r<=2,i=(o?r:Math.min(Math.max(window.devicePixelRatio||1,1),2))*t,s=Math.max(1,Math.round(o?n.dw*t:n.w*i)),a=Math.max(1,Math.round(o?n.dh*t:n.h*i)),f=e.width!==s||e.height!==a;return f&&(e.width=s,e.height=a),{dpr:i,w:s,h:a,changed:f}}const ce=(e,t,n)=>Number.isFinite(e)?Math.max(t,e):n,le=(e,t)=>e===t||Array.isArray(e)&&Array.isArray(t)&&e.length===t.length&&e.every((n,r)=>n===t[r]);function de(e,t){e={...e};for(const n in e)e[n]===void 0&&n in t&&(e[n]=t[n]);return e}function z(e,...t){try{e(...t)}catch(n){setTimeout(()=>{throw n})}}function Y(e,t,n=()=>{}){let r=0,o=!1,i=null,s=null;const a=()=>{r=0,!o&&t(performance.now())&&!r&&!o&&(r=requestAnimationFrame(a))},f=()=>{!r&&!o&&(r=requestAnimationFrame(a))},u=d=>{if(o)return;const m=R.get(e),w=d&&d[0],E=w&&w.contentRect,l=w&&w.devicePixelContentBoxSize;(w||i&&!m)&&R.set(e,E?{w:E.width,h:E.height,dw:l?l[0].inlineSize:0,dh:l?l[0].blockSize:0}:{w:e.clientWidth,h:e.clientHeight});const v=R.get(e);n(),r&&(!m||!v||m.w!==v.w||m.h!==v.h)&&(cancelAnimationFrame(r),r=0),r||a()},c=()=>{s&&s.removeEventListener("change",c),!(o||typeof matchMedia>"u")&&(s&&u(),s=matchMedia(`(resolution: ${window.devicePixelRatio||1}dppx)`),s.addEventListener("change",c))};if(typeof ResizeObserver<"u"){i=new ResizeObserver(u);try{i.observe(e,{box:"device-pixel-content-box"})}catch{i.observe(e)}}return addEventListener("resize",u),c(),r=requestAnimationFrame(a),{wake:f,get waiting(){return!!r},stop(){o=!0,cancelAnimationFrame(r),r=0,i&&i.disconnect(),R.delete(e),removeEventListener("resize",u),s&&s.removeEventListener("change",c)}}}function me(e,t){const{slow:n,eased:r}=t;let o=performance.now(),i=t.start,s=0,a=!0,f=!1,u=null;const c=()=>{if(!u)return;const l=performance.now();u.paused&&(o=l),r.from(l),n.rested(),u=null};let d=!1;const m=Y(e,l=>{d=!0;try{return w(l)}finally{d=!1}},c);function w(l){if(f)return!1;const v=l-o;o=l;let h=t.options();if(n.measure(v,h)&&(a=!0),t.resize(),typeof h.onFrame=="function"&&z(h.onFrame,t.api,v),f)return!1;h=t.options(),r.step(l)&&(a=!0),h.paused||(i+=v/1e3*t.speed());const b=typeof h.clock=="function"?h.clock():NaN,P=t.moment(i,l),p=h.paused?s:Number.isFinite(b)?b:P;return(a||p!==s&&!t.still())&&n.may(l)&&(s=p,a=!1,n.drawn(l,t.onGpu()),t.render(p)),a||r.moving||typeof h.onFrame=="function"||!(h.paused||t.still()||!t.onGpu())?!0:(u={paused:!!h.paused},!1)}const E=()=>{c(),m.wake()};return{touch(){a=!0,d||E()},wake:E,draw(l){t.resize(),s=l,a=!1,t.render(l)},seek(l){i=s=l,a=!0,d||E()},get last(){return s},get flowed(){return i},set flowed(l){i=l},get waiting(){return m.waiting},stop(){f=!0,m.stop()}}}function pe(e,t,n,r,o,i=()=>{},s=null){const a=t.gl;let f=null,u=!1,c=null,d=0;const m=p=>{f=null,console.warn(`@atem-lab/kit: ${n} could not draw, the background shows instead.`,p)},w=()=>{d&&cancelAnimationFrame(d),d=0,c&&!a.isContextLost()&&c.cancel(),c=null},E=p=>{try{f=r(p)}catch(x){if(p&&!a.isContextLost())for(const T of p)a.deleteProgram(T.p);return m(x)}i(f)},l=()=>{if(d=0,!(!c||u||a.isContextLost())){if(!c.done()){d=requestAnimationFrame(l);return}v()}};function v(){if(!c)return!!f;const p=c;c=null,d&&cancelAnimationFrame(d),d=0;let x;try{x=p.finish()}catch(T){return m(T),!1}return E(x),!!f}const h=()=>{if(w(),f=null,!a||a.isContextLost()||u)return;const p=s?s():null,x=p&&p.length?a.getExtension("KHR_parallel_shader_compile"):null;if(x){try{c=Q(a,p,x)}catch(F){return c=null,m(F)}d=requestAnimationFrame(l);return}let T;if(p){T=[];try{for(const[F,I]of p)T.push(H(a,F,I))}catch(F){for(const I of T)a.deleteProgram(I.p);return m(F)}}E(T)},b=p=>{p.preventDefault(),f=null,c=null,d&&cancelAnimationFrame(d),d=0},P=()=>{t.restored(),h()};return e.addEventListener("webglcontextlost",b),e.addEventListener("webglcontextrestored",P),{get gpu(){return f},get pending(){return!!c},make:h,ready:v,stop(){u||(u=!0,e.removeEventListener("webglcontextlost",b),e.removeEventListener("webglcontextrestored",P),w(),f&&!a.isContextLost()&&o(f),f=null,t.release())}}}const he=Symbol("hosted"),Le={takeContext:Z,canvasBackground:ee,easing:te,slowMachine:fe,sizeCanvas:ue,cssBox:q,num:ce,same:le,defaulted:de,hook:z,frameLoop:Y,frameClock:me,gpuResources:pe,hosted:he};export{N as FADE,K as FIELD_GLSL,xe as FIELD_HEAD,y as MAX_STOPS,ye as PRINT_GLSL,O as QUAD_VS,we as RAMP,M as RESTART,_ as STOPS,G as STOPS_LINEAR,Ee as THEMES,Le as engine,$ as fieldClock,Te as fieldUniforms,L as hexLin,j as lin,H as program,ge as programs,_e as quad,ve as stopsFrom,Fe as target,be as texture,Se as toSrgb};
