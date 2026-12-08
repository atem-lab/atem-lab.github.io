const pe=" .\xB7:-=+*#%@",F=["#2de2e6","#3d7bff","#ff3d9a","#ff3d9a","#ffd23f","#2de2e6"],he={dark:{background:"#000000",ink:1.4,weight:500},light:{background:"#f3f3f3",ink:1.55,weight:700}},M=21600,N=30;function $(e){if(!(e>=M))return{time:e,prev:0,fade:0};const t=e%M;return t<N?{time:t,prev:t+M,fade:1-t/N}:{time:t,prev:0,fade:0}}const y=16;function we(e=F){if(e===F||e.length===F.length&&e.every((r,n)=>typeof r=="string"&&r.toLowerCase()===F[n]))return H;const t=[...e].map(_).filter(Boolean);if(!t.length)return H;if(t.push(t[0]),t.length<=y)return new Float32Array(t.flat());const i=[];for(let r=0;r<y;r++){const n=r/(y-1)*(t.length-1),o=Math.min(t.length-2,Math.floor(n)),f=n-o;for(let a=0;a<3;a++)i.push(t[o][a]+(t[o+1][a]-t[o][a])*f)}return new Float32Array(i)}const j=`#ifndef FIELD_DENSITY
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
vec4 flow(vec2 p) { return fieldFlow(p, uTime); }`,Ee=`precision highp float;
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
${j}vec4 fieldAt(vec2 uv) {
vec2 p = (uv - 0.5) * uAspect / uScale;
vec4 w = fieldFlow(p, uTime);
if (uFade > 0.0) w = mix(w, fieldFlow(p, uTimePrev), uFade);
return w;
}`;function ve(e,t,{t:i,w:r,h:n,stops:o,tint:f,density:a,scale:s,ink:u}){const c=$(i);e.uniform1f(t.uTime,c.time),e.uniform1f(t.uTimePrev,c.prev),e.uniform1f(t.uFade,c.fade),e.uniform2f(t.uAspect,r/n,1),e.uniform3fv(t.uStops,o),e.uniform1f(t.uStopCount,o.length/3),e.uniform3fv(t.uTint,f.rgb),e.uniform1f(t.uTintMix,f.mix),e.uniform1f(t.uDensity,a),e.uniform1f(t.uScale,s),e.uniform1f(t.uInk,u)}const O=`attribute vec2 aPos;
varying vec2 vUv;
uniform vec2 uUvScale;
void main() { vUv = (aPos * 0.5 + 0.5) * uUvScale; gl_Position = vec4(aPos, 0.0, 1.0); }`,K=e=>e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4);function _(e){const t=V(e);return t?t.map(i=>K(i/255)):(console.warn(`@atem-lab/kit: not a colour: ${e}`),null)}let v;function V(e){if(typeof e!="string")return null;if(e=e.trim(),/^#[0-9a-f]{3}$/i.test(e)&&(e="#"+[...e.slice(1)].map(n=>n+n).join("")),/^#[0-9a-f]{6}$/i.test(e))return[1,3,5].map(n=>parseInt(e.slice(n,n+2),16));if(typeof document>"u"||typeof CSS<"u"&&CSS.supports&&!CSS.supports("color",e)||(v||(v=Object.assign(document.createElement("canvas"),{width:1,height:1}).getContext("2d",{willReadFrequently:!0})),!v))return null;const t=n=>(v.clearRect(0,0,1,1),v.fillStyle=n,v.fillStyle=e,v.fillRect(0,0,1,1),[...v.getImageData(0,0,1,1).data]),i=t("#000000"),r=t("#ffffff");return i.some((n,o)=>n!==r[o])?null:i[3]?i.slice(0,3):[0,0,0]}const xe=e=>(e=Math.min(1,Math.max(0,e)),e<=.0031308?e*12.92:1.055*Math.pow(e,1/2.4)-.055),H=new Float32Array(F.flatMap(_));function G(e,t,i=O){const r=e.createProgram();try{for(const[n,o]of[[e.VERTEX_SHADER,i],[e.FRAGMENT_SHADER,t]]){const f=e.createShader(n);try{if(e.shaderSource(f,o),e.compileShader(f),!e.getShaderParameter(f,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(f)||"the shader did not compile (is the WebGL context lost?)");e.attachShader(r,f)}finally{e.deleteShader(f)}}if(e.bindAttribLocation(r,0,"aPos"),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(r)||"the program did not link")}catch(n){throw e.deleteProgram(r),n}return{p:r,u:W(e,r)}}function Te(e,t,i=O){const r=[];try{for(const n of t)r.push(G(e,n,i))}catch(n){for(const o of r)e.deleteProgram(o.p);throw n}return r}function W(e,t){const i={},r=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let n=0;n<r;n++){const o=e.getActiveUniform(t,n).name.replace(/\[0\]$/,"");i[o]=e.getUniformLocation(t,o)}return i}function Q(e,t,i){const r=t.map(([f,a=O])=>{const s=e.createProgram(),u=[];for(const[c,l]of[[e.VERTEX_SHADER,a],[e.FRAGMENT_SHADER,f]]){const p=e.createShader(c);e.shaderSource(p,l),e.compileShader(p),e.attachShader(s,p),u.push(p)}return e.bindAttribLocation(s,0,"aPos"),e.linkProgram(s),{p:s,shaders:u}});let n=!1;const o=f=>{if(!n){n=!0;for(const a of r){for(const s of a.shaders)e.deleteShader(s);f&&e.deleteProgram(a.p)}}};return{done:()=>r.every(f=>e.getProgramParameter(f.p,i.COMPLETION_STATUS_KHR)),finish(){let f=null;try{return f=r.map(({p:a,shaders:s})=>{for(const u of s)if(!e.getShaderParameter(u,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(u)||"the shader did not compile (is the WebGL context lost?)");if(!e.getProgramParameter(a,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(a)||"the program did not link");return{p:a,u:W(e,a)}}),f}finally{o(!f)}},cancel:()=>o(!0)}}function Se(e,t=!0){const i=e.createTexture(),r=t?e.LINEAR:e.NEAREST;return e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),i}function ge(e,t,i,r,n){e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,r,n,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),e.bindFramebuffer(e.FRAMEBUFFER,null)}function be(e){const t=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,t),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),t}const Fe=`vec3 display(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
vec3 toSrgb(vec3 c) {
c = clamp(c, 0.0, 1.0);
return mix(c * 12.92, 1.055 * pow(c, vec3(0.41666)) - 0.055, step(vec3(0.0031308), c));
}
vec3 printed(vec3 c, float cover, vec3 paper, float saturation) {
float peak = max(c.r, max(c.g, c.b));
float chroma = peak > 1e-3 ? (peak - min(c.r, min(c.g, c.b))) / peak : 0.0;
vec3 ink = mix(vec3(0.015), c / max(peak, 1e-3) * 0.95, chroma * saturation);
return pow(mix(display(paper), display(ink), display(vec3(cover)).r), vec3(2.2));
}`,R=new WeakMap,L=new WeakMap,C=new WeakMap;function X(e){e.want=!0,e.lost&&!e.asked&&(e.asked=!0,e.ext.restoreContext())}const I=new Map;let S=null;function J(e,t){I.set(e,t),!(S||typeof MutationObserver>"u")&&(S=new MutationObserver(()=>{for(const i of[...I.values()])i()}),S.observe(document,{childList:!0,subtree:!0}))}function U(e){I.delete(e),!I.size&&S&&(S.disconnect(),S=null)}function Z(e,t){const i=L.get(e),r=e.getContext("webgl",t),n=i?i.alpha:r?!!(r.getContextAttributes()||{alpha:!0}).alpha:!0;U(e);let o=null;i&&(L.delete(e),r&&r.isContextLost()&&(o=i,X(i)));const f={gl:r,alpha:n,restored(){o=null},release(){R.get(e)===f&&R.delete(e);const a=()=>{if(R.has(e)||L.has(e)||!r)return U(e);if(e.isConnected)return J(e,a);if(U(e),r.isContextLost()){o&&!o.asked?(o.want=!1,L.set(e,o)):e.addEventListener("webglcontextrestored",a,{once:!0});return}const s=r.getExtension("WEBGL_lose_context");if(!s)return;const u={ext:s,alpha:n,lost:!1,want:!1,asked:!1};e.addEventListener("webglcontextlost",c=>{c.preventDefault(),u.lost=!0,u.want&&setTimeout(()=>{u.want&&X(u)})},{once:!0}),L.set(e,u),s.loseContext()};a()}};return R.set(e,f),f}function ee(e,t=!1){const i=e.style.background,r=!!i&&i===C.get(e);t&&r&&(e.style.background="",C.delete(e));const n=!t&&(!i||r);return(o,f)=>{const a=o&&_(o)?o:f.background;return n&&(e.style.background=a,C.set(e,e.style.background)),_(a)}}function te(){const e={rgb:[1,1,1],to:[1,1,1],mix:0,target:0},t={value:1,target:1};let i=performance.now();return{tint:e,dim:t,step(r){const n=1-Math.exp(-(r-i)/160),o=e.rgb,f=e.to;i=r;let a=!1;if(e.mix!==e.target||o[0]!==f[0]||o[1]!==f[1]||o[2]!==f[2]){e.mix+=(e.target-e.mix)*n;for(let s=0;s<3;s++)o[s]+=(f[s]-o[s])*n;if(Math.abs(e.mix-e.target)<.002&&(e.mix=e.target),o.every((s,u)=>Math.abs(s-f[u])<.002))for(let s=0;s<3;s++)o[s]=f[s];a=!0}return t.value!==t.target&&(t.value+=(t.target-t.value)*n,Math.abs(t.value-t.target)<.002&&(t.value=t.target),a=!0),a},tintTo(r,n){const o=r?_(r):null;o&&(e.to=o),e.target=Number.isFinite(n)?n:o?1:0},dimTo(r){return Number.isFinite(r)?(t.target=Math.max(0,r),t.target):null},dimAt(r){t.target=t.value=r},dimIs(r){return t.value===r&&t.target===r},get moving(){const r=e.rgb,n=e.to;return e.mix!==e.target||r[0]!==n[0]||r[1]!==n[1]||r[2]!==n[2]||t.value!==t.target},from(r){i=r}}}const re=50,ne=20,B=2e3,oe=1e4,ie=12;function ae(){let e=0,t=!1,i=0,r=0,n=0,o=0,f=!1;return{get fine(){return e?.5:1},get quality(){return e===2?.25:e?.5:1},measure(a,s){const u=t&&a<1e3&&!document.hidden&&s.adapt&&!s.paused;t=!1;let c=!1;if(!s.adapt&&(e||r)&&(c=!!e,e=0,r=n=o=0,f=!1),!u)return c;if(r+=a,n++,r<B)return!1;const l=r/n;if(r=n=0,l>re){if(o=0,e<2)return e++,!0}else if(l<ne&&e&&!f){if(o+=B,o>=oe)return f=!0,o=0,e--,!0}else o=0;return!1},may(a){return e<2||a-i>=1e3/ie},drawn(a,s){t=s,i=a},rested(){t=!1}}}const A=new WeakMap;function q(e){return A.get(e)||{w:e.clientWidth,h:e.clientHeight}}function fe(e,t){const i=Math.min(Math.max(window.devicePixelRatio||1,1),2)*t,r=q(e),n=Math.max(1,Math.round(r.w*i)),o=Math.max(1,Math.round(r.h*i)),f=e.width!==n||e.height!==o;return f&&(e.width=n,e.height=o),{dpr:i,w:n,h:o,changed:f}}const se=(e,t,i)=>Number.isFinite(e)?Math.max(t,e):i,ue=(e,t)=>e===t||Array.isArray(e)&&Array.isArray(t)&&e.length===t.length&&e.every((i,r)=>i===t[r]);function ce(e,t){e={...e};for(const i in e)e[i]===void 0&&i in t&&(e[i]=t[i]);return e}function z(e,...t){try{e(...t)}catch(i){setTimeout(()=>{throw i})}}function Y(e,t,i=()=>{}){let r=0,n=!1,o=null,f=null;const a=()=>{r=0,!n&&t(performance.now())&&!r&&!n&&(r=requestAnimationFrame(a))},s=()=>{!r&&!n&&(r=requestAnimationFrame(a))},u=()=>{if(n)return;const l=A.get(e);o&&A.set(e,{w:e.clientWidth,h:e.clientHeight});const p=A.get(e);i(),r&&(!l||!p||l.w!==p.w||l.h!==p.h)&&(cancelAnimationFrame(r),r=0),r||a()},c=()=>{f&&f.removeEventListener("change",c),!(n||typeof matchMedia>"u")&&(f&&u(),f=matchMedia(`(resolution: ${window.devicePixelRatio||1}dppx)`),f.addEventListener("change",c))};if(typeof ResizeObserver<"u"){o=new ResizeObserver(u);try{o.observe(e,{box:"device-pixel-content-box"})}catch{o.observe(e)}}return addEventListener("resize",u),c(),r=requestAnimationFrame(a),{wake:s,get waiting(){return!!r},stop(){n=!0,cancelAnimationFrame(r),r=0,o&&o.disconnect(),A.delete(e),removeEventListener("resize",u),f&&f.removeEventListener("change",c)}}}function le(e,t){const{slow:i,eased:r}=t;let n=performance.now(),o=t.start,f=0,a=!0,s=!1,u=null;const c=()=>{if(!u)return;const d=performance.now();u.paused&&(n=d),r.from(d),i.rested(),u=null};let l=!1;const p=Y(e,d=>{l=!0;try{return k(d)}finally{l=!1}},c);function k(d){if(s)return!1;const T=d-n;n=d;let h=t.options();if(i.measure(T,h)&&(a=!0),t.resize(),typeof h.onFrame=="function"&&z(h.onFrame,t.api,T),s)return!1;h=t.options(),r.step(d)&&(a=!0),h.paused||(o+=T/1e3*t.speed());const g=typeof h.clock=="function"?h.clock():NaN,P=t.moment(o,d),m=h.paused?f:Number.isFinite(g)?g:P;return(a||m!==f&&!t.still())&&i.may(d)&&(f=m,a=!1,i.drawn(d,t.onGpu()),t.render(m)),a||r.moving||typeof h.onFrame=="function"||!(h.paused||t.still()||!t.onGpu())?!0:(u={paused:!!h.paused},!1)}const x=()=>{c(),p.wake()};return{touch(){a=!0,l||x()},wake:x,draw(d){t.resize(),f=d,a=!1,t.render(d)},seek(d){o=f=d,a=!0,l||x()},get last(){return f},get flowed(){return o},set flowed(d){o=d},get waiting(){return p.waiting},stop(){s=!0,p.stop()}}}function de(e,t,i,r,n,o=()=>{},f=null){const a=t.gl;let s=null,u=!1,c=null,l=0;const p=m=>{s=null,console.warn(`@atem-lab/kit: ${i} could not draw, the background shows instead.`,m)},k=()=>{l&&cancelAnimationFrame(l),l=0,c&&!a.isContextLost()&&c.cancel(),c=null},x=m=>{try{s=r(m)}catch(w){if(m&&!a.isContextLost())for(const E of m)a.deleteProgram(E.p);return p(w)}o(s)},d=()=>{if(l=0,!(!c||u||a.isContextLost())){if(!c.done()){l=requestAnimationFrame(d);return}T()}};function T(){if(!c)return!!s;const m=c;c=null,l&&cancelAnimationFrame(l),l=0;let w;try{w=m.finish()}catch(E){return p(E),!1}return x(w),!!s}const h=()=>{if(k(),s=null,!a||a.isContextLost()||u)return;const m=f?f():null,w=m&&m.length?a.getExtension("KHR_parallel_shader_compile"):null;if(w){try{c=Q(a,m,w)}catch(b){return c=null,p(b)}l=requestAnimationFrame(d);return}let E;if(m){E=[];try{for(const[b,D]of m)E.push(G(a,b,D))}catch(b){for(const D of E)a.deleteProgram(D.p);return p(b)}}x(E)},g=m=>{m.preventDefault(),s=null,c=null,l&&cancelAnimationFrame(l),l=0},P=()=>{t.restored(),h()};return e.addEventListener("webglcontextlost",g),e.addEventListener("webglcontextrestored",P),{get gpu(){return s},get pending(){return!!c},make:h,ready:T,stop(){u||(u=!0,e.removeEventListener("webglcontextlost",g),e.removeEventListener("webglcontextrestored",P),k(),s&&!a.isContextLost()&&n(s),s=null,t.release())}}}const me=Symbol("hosted"),ye={takeContext:Z,canvasBackground:ee,easing:te,slowMachine:ae,sizeCanvas:fe,cssBox:q,num:se,same:ue,defaulted:ce,hook:z,frameLoop:Y,frameClock:le,gpuResources:de,hosted:me};export{N as FADE,j as FIELD_GLSL,Ee as FIELD_HEAD,y as MAX_STOPS,Fe as PRINT_GLSL,O as QUAD_VS,pe as RAMP,M as RESTART,F as STOPS,H as STOPS_LINEAR,he as THEMES,ye as engine,$ as fieldClock,ve as fieldUniforms,_ as hexLin,K as lin,G as program,Te as programs,be as quad,we as stopsFrom,ge as target,Se as texture,xe as toSrgb};
