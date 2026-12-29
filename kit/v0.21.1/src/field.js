const ve=" .\xB7:-=+*#%@",_=["#2de2e6","#3d7bff","#ff3d9a","#ff3d9a","#ffd23f","#2de2e6"],xe={dark:{background:"#000000",ink:1.4,weight:500},light:{background:"#f3f3f3",ink:1.55,weight:700}},M=21600,U=30;function j(e){if(!(e>=M))return{time:e,prev:0,fade:0};const t=e%M;return t<U?{time:t,prev:t+M,fade:1-t/U}:{time:t,prev:0,fade:0}}const L=16;function Te(e=_){if(e===_||e.length===_.length&&e.every((n,r)=>typeof n=="string"&&n.toLowerCase()===_[r]))return G;const t=[...e].map(A).filter(Boolean);if(!t.length)return G;if(t.push(t[0]),t.length<=L)return new Float32Array(t.flat());const o=[];for(let n=0;n<L;n++){const r=n/(L-1)*(t.length-1),a=Math.min(t.length-2,Math.floor(r)),f=r-a;for(let i=0;i<3;i++)o.push(t[a][i]+(t[a+1][i]-t[a][i])*f)}return new Float32Array(o)}const V=`#ifndef FIELD_DENSITY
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
vec4 flow(vec2 p) { return fieldFlow(p, uTime); }`,Se=`precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uTimePrev;
uniform float uFade;
uniform vec2 uAspect;
uniform vec3 uStops[${L}];
uniform float uStopCount;
uniform vec3 uTint;
uniform float uTintMix;
uniform float uDensity;
uniform float uScale;
uniform float uInk;
#define FIELD_DENSITY uDensity
#define FIELD_STOPS${L}
#define FIELD_STOP_COUNT uStopCount
${V}vec4 fieldAt(vec2 uv) {
vec2 p = (uv - 0.5) * uAspect / uScale;
vec4 w = fieldFlow(p, uTime);
if (uFade > 0.0) w = mix(w, fieldFlow(p, uTimePrev), uFade);
return w;
}`;function ge(e,t,{t:o,w:n,h:r,stops:a,tint:f,density:i,scale:s,ink:u}){const c=j(o);e.uniform1f(t.uTime,c.time),e.uniform1f(t.uTimePrev,c.prev),e.uniform1f(t.uFade,c.fade),e.uniform2f(t.uAspect,n/r,1),e.uniform3fv(t.uStops,a),e.uniform1f(t.uStopCount,a.length/3),e.uniform3fv(t.uTint,f.rgb),e.uniform1f(t.uTintMix,f.mix),e.uniform1f(t.uDensity,i),e.uniform1f(t.uScale,s),e.uniform1f(t.uInk,u)}const O=`attribute vec2 aPos;
varying vec2 vUv;
uniform vec2 uUvScale;
void main() { vUv = (aPos * 0.5 + 0.5) * uUvScale; gl_Position = vec4(aPos, 0.0, 1.0); }`,Q=e=>e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4);function A(e){const t=J(e);return t?t.map(o=>Q(o/255)):(console.warn(`@atem-lab/kit: not a colour: ${e}`),null)}let b;function J(e){if(typeof e!="string")return null;if(e=e.trim(),/^#[0-9a-f]{3}$/i.test(e)&&(e="#"+[...e.slice(1)].map(r=>r+r).join("")),/^#[0-9a-f]{6}$/i.test(e))return[1,3,5].map(r=>parseInt(e.slice(r,r+2),16));if(typeof document>"u"||typeof CSS<"u"&&CSS.supports&&!CSS.supports("color",e)||(b||(b=Object.assign(document.createElement("canvas"),{width:1,height:1}).getContext("2d",{willReadFrequently:!0})),!b))return null;const t=r=>(b.clearRect(0,0,1,1),b.fillStyle=r,b.fillStyle=e,b.fillRect(0,0,1,1),[...b.getImageData(0,0,1,1).data]),o=t("#000000"),n=t("#ffffff");return o.some((r,a)=>r!==n[a])?null:o[3]?o.slice(0,3):[0,0,0]}const be=e=>(e=Math.min(1,Math.max(0,e)),e<=.0031308?e*12.92:1.055*Math.pow(e,1/2.4)-.055),G=new Float32Array(_.flatMap(A));function H(e,t,o=O){const n=e.createProgram();try{for(const[r,a]of[[e.VERTEX_SHADER,o],[e.FRAGMENT_SHADER,t]]){const f=e.createShader(r);try{if(e.shaderSource(f,a),e.compileShader(f),!e.getShaderParameter(f,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(f)||"the shader did not compile (is the WebGL context lost?)");e.attachShader(n,f)}finally{e.deleteShader(f)}}if(e.bindAttribLocation(n,0,"aPos"),e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(n)||"the program did not link")}catch(r){throw e.deleteProgram(n),r}return{p:n,u:W(e,n)}}function Fe(e,t,o=O){const n=[];try{for(const r of t)n.push(H(e,r,o))}catch(r){for(const a of n)e.deleteProgram(a.p);throw r}return n}function W(e,t){const o={},n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;r++){const a=e.getActiveUniform(t,r).name.replace(/\[0\]$/,"");o[a]=e.getUniformLocation(t,a)}return o}function Z(e,t,o){const n=t.map(([f,i=O])=>{const s=e.createProgram(),u=[];for(const[c,d]of[[e.VERTEX_SHADER,i],[e.FRAGMENT_SHADER,f]]){const l=e.createShader(c);e.shaderSource(l,d),e.compileShader(l),e.attachShader(s,l),u.push(l)}return e.bindAttribLocation(s,0,"aPos"),e.linkProgram(s),{p:s,shaders:u}});let r=!1;const a=f=>{if(!r){r=!0;for(const i of n){for(const s of i.shaders)e.deleteShader(s);f&&e.deleteProgram(i.p)}}};return{done:()=>n.every(f=>e.getProgramParameter(f.p,o.COMPLETION_STATUS_KHR)),finish(){let f=null;try{return f=n.map(({p:i,shaders:s})=>{for(const u of s)if(!e.getShaderParameter(u,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(u)||"the shader did not compile (is the WebGL context lost?)");if(!e.getProgramParameter(i,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(i)||"the program did not link");return{p:i,u:W(e,i)}}),f}finally{a(!f)}},cancel(){const f=()=>{r||e.isContextLost()||(n.every(i=>e.getProgramParameter(i.p,o.COMPLETION_STATUS_KHR))?a(!0):requestAnimationFrame(f))};f()}}}function ye(e,t=!0){const o=e.createTexture(),n=t?e.LINEAR:e.NEAREST;return e.bindTexture(e.TEXTURE_2D,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),o}function _e(e,t,o,n,r){e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),e.bindFramebuffer(e.FRAMEBUFFER,null)}function Le(e){const t=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,t),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),t}const Ae=`vec3 display(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
vec3 toSrgb(vec3 c) {
c = clamp(c, 0.0, 1.0);
return mix(c * 12.92, 1.055 * pow(c, vec3(0.41666)) - 0.055, step(vec3(0.0031308), c));
}
vec3 printed(vec3 c, float cover, vec3 paper, float saturation) {
float peak = max(c.r, max(c.g, c.b));
float chroma = peak > 1e-3 ? (peak - min(c.r, min(c.g, c.b))) / peak : 0.0;
vec3 ink = mix(vec3(0.015), c / max(peak, 1e-3) * 0.95, chroma * saturation);
return pow(mix(display(paper), display(ink), display(vec3(cover)).r), vec3(2.2));
}`,P=new WeakMap,R=new WeakMap,C=new WeakMap;function B(e){e.want=!0,e.lost&&!e.asked&&(e.asked=!0,e.ext.restoreContext())}const I=new Map;let F=null;function ee(e,t){I.set(e,t),!(F||typeof MutationObserver>"u")&&(F=new MutationObserver(()=>{for(const o of[...I.values()])o()}),F.observe(document,{childList:!0,subtree:!0}))}function N(e){I.delete(e),!I.size&&F&&(F.disconnect(),F=null)}function te(e,t){const o=R.get(e),n=e.getContext("webgl",t),r=o?o.alpha:n?!!(n.getContextAttributes()||{alpha:!0}).alpha:!0;N(e);let a=null;o&&(R.delete(e),n&&n.isContextLost()&&(a=o,B(o)));const f={gl:n,alpha:r,restored(){a=null},release(){P.get(e)===f&&P.delete(e);const i=()=>{if(P.has(e)||R.has(e)||!n)return N(e);if(e.isConnected)return ee(e,i);if(N(e),n.isContextLost()){a&&!a.asked?(a.want=!1,R.set(e,a)):e.addEventListener("webglcontextrestored",i,{once:!0});return}const s=n.getExtension("WEBGL_lose_context");if(!s)return;const u={ext:s,alpha:r,lost:!1,want:!1,asked:!1};e.addEventListener("webglcontextlost",c=>{c.preventDefault(),u.lost=!0,u.want&&setTimeout(()=>{u.want&&B(u)})},{once:!0}),R.set(e,u),s.loseContext()};i()}};return P.set(e,f),f}function re(e,t=!1){const o=e.style.background,n=!!o&&o===C.get(e);t&&n&&(e.style.background="",C.delete(e));const r=!t&&(!o||n);return(a,f)=>{const i=a&&A(a)?a:f.background;return r&&(e.style.background=i,C.set(e,e.style.background)),A(i)}}function ne(){const e={rgb:[1,1,1],to:[1,1,1],mix:0,target:0},t={value:1,target:1};let o=performance.now();return{tint:e,dim:t,step(n){const r=1-Math.exp(-(n-o)/160),a=e.rgb,f=e.to;o=n;let i=!1;if(e.mix!==e.target||a[0]!==f[0]||a[1]!==f[1]||a[2]!==f[2]){e.mix+=(e.target-e.mix)*r;for(let s=0;s<3;s++)a[s]+=(f[s]-a[s])*r;if(Math.abs(e.mix-e.target)<.002&&(e.mix=e.target),a.every((s,u)=>Math.abs(s-f[u])<.002))for(let s=0;s<3;s++)a[s]=f[s];i=!0}return t.value!==t.target&&(t.value+=(t.target-t.value)*r,Math.abs(t.value-t.target)<.002&&(t.value=t.target),i=!0),i},tintTo(n,r){const a=n?A(n):null;a&&(e.to=a),e.target=Number.isFinite(r)?r:a?1:0},dimTo(n){return Number.isFinite(n)?(t.target=Math.max(0,n),t.target):null},dimAt(n){t.target=t.value=n},dimIs(n){return t.value===n&&t.target===n},get moving(){const n=e.rgb,r=e.to;return e.mix!==e.target||n[0]!==r[0]||n[1]!==r[1]||n[2]!==r[2]||t.value!==t.target},from(n){o=n}}}const oe=50,ie=20,X=2e3,ae=1e4,se=12,fe=/swiftshader|llvmpipe|softpipe|software|basic render/i;function ue(e){if(!e)return!1;const t=e.getExtension("WEBGL_debug_renderer_info");return fe.test(String(e.getParameter(t?t.UNMASKED_RENDERER_WEBGL:e.RENDERER)))}function ce(e){const t=ue(e);let o=t?1:0,n=!1,r=0,a=0,f=0,i=0,s=t;return{get fine(){return o?.5:1},get quality(){return o===2?.25:o?.5:1},measure(u,c){const d=n&&u<1e3&&!document.hidden&&c.adapt&&!c.paused;n=!1;let l=!1;if(!c.adapt&&(o||a)&&(l=!!o,o=0,a=f=i=0,s=!1),!d)return l;if(a+=u,f++,a<X)return!1;const h=a/f;if(a=f=0,h>oe){if(i=0,o<2)return o++,!0}else if(h<ie&&o&&!s){if(i+=X,i>=ae)return s=!0,i=0,o--,!0}else i=0;return!1},may(u){return o<2||u-r>=1e3/se},drawn(u,c){n=c,r=u},rested(){n=!1}}}const k=new WeakMap;function z(e){return k.get(e)||{w:e.clientWidth,h:e.clientHeight}}function le(e,t){const o=z(e),n=o.dh>0&&o.dw/o.w,r=n>=1&&n<=2,a=(r?n:Math.min(Math.max(window.devicePixelRatio||1,1),2))*t,f=Math.max(1,Math.round(r?o.dw*t:o.w*a)),i=Math.max(1,Math.round(r?o.dh*t:o.h*a)),s=e.width!==f||e.height!==i;return s&&(e.width=f,e.height=i),{dpr:a,w:f,h:i,changed:s}}const de=(e,t,o)=>Number.isFinite(e)?Math.max(t,e):o,me=(e,t)=>e===t||Array.isArray(e)&&Array.isArray(t)&&e.length===t.length&&e.every((o,n)=>o===t[n]);function pe(e,t){e={...e};for(const o in e)e[o]===void 0&&o in t&&(e[o]=t[o]);return e}function q(e,...t){try{e(...t)}catch(o){setTimeout(()=>{throw o})}}const Y="300px";function $(e,t,o=()=>{},n=()=>!1){let r=0,a=!1,f=null,i=null,s=null,u=!1;const c=()=>u&&e.isConnected&&!n(),d=()=>{!r&&!a&&!c()&&(r=requestAnimationFrame(l))},l=()=>{r=0,!a&&t(performance.now())&&d()},h=()=>{u=!1,s.disconnect(),s.observe(e)},p=x=>{if(a)return;const w=k.get(e),T=x&&x[0],S=T&&T.contentRect,m=T&&T.devicePixelContentBoxSize;(T||f&&!w)&&k.set(e,S?{w:S.width,h:S.height,dw:m?m[0].inlineSize:0,dh:m?m[0].blockSize:0}:{w:e.clientWidth,h:e.clientHeight});const E=k.get(e);o(),u&&!(w&&w.w&&w.h)&&h(),!c()&&(r&&(!w||!E||w.w!==E.w||w.h!==E.h)&&(cancelAnimationFrame(r),r=0),r||l())},v=()=>{i&&i.removeEventListener("change",v),!(a||typeof matchMedia>"u")&&(i&&p(),i=matchMedia(`(resolution: ${window.devicePixelRatio||1}dppx)`),i.addEventListener("change",v))};if(typeof ResizeObserver<"u"){f=new ResizeObserver(p);try{f.observe(e,{box:"device-pixel-content-box"})}catch{f.observe(e)}}return typeof IntersectionObserver<"u"&&(s=new IntersectionObserver(x=>{u=!x[x.length-1].isIntersecting,u||d()},{rootMargin:Y,scrollMargin:Y}),h()),addEventListener("resize",p),v(),r=requestAnimationFrame(l),{wake:d,get waiting(){return!!r},get away(){return c()},stop(){a=!0,cancelAnimationFrame(r),r=0,f&&f.disconnect(),s&&s.disconnect(),k.delete(e),removeEventListener("resize",p),i&&i.removeEventListener("change",v)}}}function K(e,t,o,n,r,a){let f=performance.now(),i=null;const s={flowed:e,last:t,outside:u=>typeof u.clock=="function"?u.clock():NaN,get now(){if(!i||i.paused)return s.last;const u=s.outside(i);return Number.isFinite(u)?u:s.flowed+(performance.now()-f)/1e3*i.speed},frame(u){const c=u-f;return f=u,c},rest(u){const{paused:c,clock:d}=o();return i={paused:c,clock:d,speed:n(),away:u},a.rested(),!1},over(u){if(!i)return!1;const c=i,d=s.now,l=d!==s.last,h=s.frame(performance.now());return c.paused||(s.flowed+=h/1e3*c.speed),u?(s.last=d,s.rest(u)):(c.away||r.from(f),i=null),l&&c.away}};return s}function he(e,t){const{slow:o,eased:n}=t,r=K(t.start,0,t.options,t.speed,n,o);let a=!0,f=!1,i=!1;const s=()=>{r.over(u.away)&&(a=!0)},u=$(e,l=>{i=!0;try{return c(l)}finally{i=!1}},s,()=>{const l=t.options();return!!(l.onFrame||l.onDrawn)});function c(l){if(f)return!1;s();const h=r.frame(l);let p=t.options();if(o.measure(h,p)&&(a=!0),t.resize(),typeof p.onFrame=="function"&&q(p.onFrame,t.api,h),f)return!1;p=t.options(),n.step(l)&&(a=!0),p.paused||(r.flowed+=h/1e3*t.speed());const v=r.outside(p),x=t.moment(r.flowed,l),w=p.paused?r.last:Number.isFinite(v)?v:x;(a||w!==r.last&&!t.still())&&o.may(l)&&(r.last=w,a=!1,o.drawn(l,t.onGpu()),t.render(w));const{away:S}=u;return!S&&(a||n.moving||typeof p.onFrame=="function"||!(p.paused||t.still()||!t.onGpu()))?!0:r.rest(S)}const d=()=>{s(),u.wake()};return{touch(){a=!0,i||d()},wake:d,draw(l){t.resize(),r.last=l,a=!1,t.render(l)},seek(l){s(),r.flowed=r.last=l,a=!0,i||d()},get last(){return r.now},get flowed(){return r.flowed},set flowed(l){r.flowed=l},get waiting(){return u.waiting},stop(){f=!0,u.stop()}}}function we(e,t,o,n,r,a=()=>{},f=null){const i=t.gl;let s=null,u=!1,c=null,d=0;const l=m=>{s=null,console.warn(`@atem-lab/kit: ${o} could not draw, the background shows instead.`,m)},h=()=>{d&&cancelAnimationFrame(d),d=0,c&&!i.isContextLost()&&c.cancel(),c=null},p=m=>{try{s=n(m)}catch(E){if(m&&!i.isContextLost())for(const g of m)i.deleteProgram(g.p);return l(E)}a(s)},v=()=>{if(d=0,!(!c||u||i.isContextLost())){if(!c.done()){d=requestAnimationFrame(v);return}x()}};function x(){if(!c)return!!s;const m=c;c=null,d&&cancelAnimationFrame(d),d=0;let E;try{E=m.finish()}catch(g){return l(g),!1}return p(E),!!s}const w=()=>{if(h(),s=null,!i||i.isContextLost()||u)return;const m=f?f():null,E=m&&m.length?i.getExtension("KHR_parallel_shader_compile"):null;if(E){try{c=Z(i,m,E)}catch(y){return c=null,l(y)}d=requestAnimationFrame(v);return}let g;if(m){g=[];try{for(const[y,D]of m)g.push(H(i,y,D))}catch(y){for(const D of g)i.deleteProgram(D.p);return l(y)}}p(g)},T=m=>{m.preventDefault(),s=null,c=null,d&&cancelAnimationFrame(d),d=0},S=()=>{t.restored(),w()};return e.addEventListener("webglcontextlost",T),e.addEventListener("webglcontextrestored",S),{get gpu(){return s},get pending(){return!!c},make:w,ready:x,stop(){u||(u=!0,e.removeEventListener("webglcontextlost",T),e.removeEventListener("webglcontextrestored",S),h(),s&&!i.isContextLost()&&r(s),s=null,t.release())}}}const Ee=Symbol("hosted"),Re={takeContext:te,canvasBackground:re,easing:ne,slowMachine:ce,sizeCanvas:le,cssBox:z,num:de,same:me,defaulted:pe,hook:q,frameLoop:$,timeline:K,frameClock:he,gpuResources:we,hosted:Ee};export{U as FADE,V as FIELD_GLSL,Se as FIELD_HEAD,L as MAX_STOPS,Ae as PRINT_GLSL,O as QUAD_VS,ve as RAMP,M as RESTART,_ as STOPS,G as STOPS_LINEAR,xe as THEMES,Re as engine,j as fieldClock,ge as fieldUniforms,A as hexLin,Q as lin,H as program,Fe as programs,Le as quad,Te as stopsFrom,_e as target,ye as texture,be as toSrgb};
