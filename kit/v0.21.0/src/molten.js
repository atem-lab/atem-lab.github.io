import{PRINT_GLSL as A,STOPS_LINEAR as z,hexLin as W,program as F,quad as I,texture as C}from"./field.js";import{colors as P}from"./tokens.js";import{drawAgent as B,whileSeen as q}from"./agent.js";const G=`precision highp float;
uniform vec2 uRes;
uniform float uFlow, uSpin, uTime, uBlink, uThink, uTalk, uAmp, uGlad, uEat, uLight, uHasWorld;
uniform vec2 uLook;
uniform vec3 uPaper, uAccent, uWarm;
uniform vec3 uStops[6];
uniform sampler2D uWorld;
#define TILT 0.38
${A}float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 x) {
vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
vec3 ribbon(float x) {
x = fract(x) * 5.0; float k = floor(x), f = x - k;
vec3 a = uStops[0], b = uStops[1];
for (int i = 1; i < 5; i++) if (float(i) <= k) { a = uStops[i]; b = uStops[i + 1]; }
return mix(a, b, f);
}
vec3 toObj(vec3 s) {
float ct = cos(TILT), st = sin(TILT);
float y = s.y * ct + s.z * st, z1 = -s.y * st + s.z * ct;
float cs = cos(uSpin), sn = sin(uSpin);
return vec3(s.x * cs - z1 * sn, y, s.x * sn + z1 * cs);
}
vec2 Q() { return (gl_FragCoord.xy - 0.5 * uRes) / (uRes.x * 0.3952); }
float PX() { return 1.0 / (uRes.x * 0.3952); }
float sdBox(vec2 p, vec2 b, float r) { vec2 d = abs(p) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
float eyes(vec2 q) {
float d = 1e9;
for (int s = 0; s < 2; s++) {
float sg = s == 0 ? -1.0 : 1.0;
vec2 c = vec2(sg * 0.3 + uLook.x, -uLook.y + 0.049);
float rx = 0.125, ry = 0.215 * (1.0 + uEat * 0.12);
vec2 p = q - c;
float h = ry * max(uBlink, 0.05);
float open = sdBox(p, vec2(rx, h), min(rx, h) * 0.64);
float glad = min(sdSeg(p, vec2(-1.05 * rx, -0.35 * ry), vec2(0.0, 0.45 * ry)), sdSeg(p, vec2(0.0, 0.45 * ry), vec2(1.05 * rx, -0.35 * ry))) - 0.0375;
d = min(d, mix(open, glad, step(0.5, uGlad)));
}
return d;
}
vec3 studio(vec3 r) {
vec3 K = normalize(vec3(-0.55, 0.55, 0.63)), X = normalize(cross(vec3(0.0, 1.0, 0.0), K)), Y = cross(K, X);
float kd = dot(r, K);
vec2 w = vec2(dot(r, X), dot(r, Y)) / max(kd, 0.05);
float box = kd > 0.0 ? 1.0 - smoothstep(-0.06, 0.06, sdBox(w, vec2(0.36, 0.24), 0.12)) : 0.0;
float kick = smoothstep(0.988, 0.995, dot(r, normalize(vec3(0.7, 0.18, 0.69))));
float sky = smoothstep(-0.35, 1.0, r.y);
if (uLight > 0.5) return uPaper * (0.42 + 0.5 * sky) + vec3(2.6) * box + vec3(0.8) * kick;
return vec3(0.003) + vec3(0.06) * sky * sky + vec3(7.0) * box + vec3(2.0) * kick + vec3(0.05) * smoothstep(0.22, 0.0, abs(r.y + 0.08));
}
vec3 world(vec3 r) {
vec3 st = studio(r);
if (uHasWorld < 0.5) return st * 0.42;
float k = 2.0 * sqrt(r.x * r.x + r.y * r.y + (r.z + 1.0) * (r.z + 1.0));
vec2 uv = r.xy / k + 0.5;
vec3 b = texture2D(uWorld, vec2(uv.x, 1.0 - uv.y)).rgb;
return st * 0.16 + b * b * 2.6;
}
float bands(vec3 o, out float hue) {
vec3 W = vec3(n3(o * 1.1 + vec3(0.0, uFlow * 0.05, 0.0)), n3(o * 1.1 + vec3(5.2, -uFlow * 0.04, 1.3)), n3(o * 1.1 + vec3(2.1, 4.4, uFlow * 0.045))) - 0.5;
vec3 w = o + W * 1.2;
hue = W.x * 1.8 + W.z * 1.1 + uFlow * 0.01;
return 0.5 + 0.35 * sin(w.y * 13.0 + (W.x + W.z) * 7.0 + uFlow * 0.25) + 0.15 * sin(w.x * 3.0 - w.z * 2.0 + W.y * 3.0 - uFlow * 0.18);
}
float hgt(vec3 d) {
float hue, h = bands(toObj(d), hue) * (1.0 + 0.4 * uThink);
h += uTalk * uAmp * 1.4 * pow(max(0.0, sin(length(d.xy - vec2(uLook.x, -uLook.y)) * 7.0 - uTime * 6.0)), 2.0) * max(d.z, 0.0);
h += uEat * 0.8 * sin(length(d.xy) * 11.0 + uTime * 7.0);
return h;
}
vec3 shade(vec3 n0) {
vec3 T1 = normalize(cross(n0, vec3(0.0, 1.0, 0.001))), T2 = cross(n0, T1);
float e = 0.012;
float g1 = (hgt(normalize(n0 + T1 * e)) - hgt(normalize(n0 - T1 * e))) / (2.0 * e);
float g2 = (hgt(normalize(n0 + T2 * e)) - hgt(normalize(n0 - T2 * e))) / (2.0 * e);
vec3 n = normalize(n0 - (g1 * T1 + g2 * T2) * 0.03);
float ndv = max(n0.z, 0.0);
float F = 0.04 + 0.96 * pow(1.0 - max(n.z, 0.0), 5.0);
vec3 col = vec3(0.003) + (0.05 + F) * world(reflect(vec3(0.0, 0.0, -1.0), n));
col += vec3(0.010, 0.012, 0.018) * smoothstep(0.1, -0.9, n0.y) * (1.0 - ndv * 0.6);
float hue, h = bands(toObj(n0), hue);
vec3 tint = mix(ribbon(hue), uAccent, uThink * 0.7);
tint = mix(tint, uWarm, uGlad * 0.45);
col += tint * pow(1.0 - ndv, 5.0) * (uLight > 0.5 ? 0.12 : 0.2);
vec3 g = vec3(0.0);
for (int k = 0; k < 3; k++) {
vec3 H = normalize(normalize(vec3(-0.5 + (float(k) - 1.0) * 0.14, 0.6, 0.6)) + vec3(0.0, 0.0, 1.0));
float s = pow(max(dot(n, H), 0.0), 90.0) * 1.8;
if (k == 0) g.r = s; else if (k == 1) g.g = s; else g.b = s;
}
return col + g;
}
vec4 over(vec4 top, vec4 under) { return top + under * (1.0 - top.a); }
void main() {
vec2 q = Q(); float px = PX();
float shA = uLight > 0.5 ? 0.30 * exp(-pow(length((q - vec2(0.05, -1.1)) / vec2(0.82, 0.1)), 2.0) * 1.6) : 0.0;
vec4 sh = vec4(0.0, 0.0, 0.0, shA);
float R = 1.0 + 0.012 * sin(uTime * 1.8) + uTalk * uAmp * 0.02 + uEat * 0.02 * sin(uTime * 5.0);
vec2 u = q / R; float r = length(u);
float a = clamp((1.0 - r) * R / px + 0.5, 0.0, 1.0);
vec3 col = vec3(0.0);
if (a > 0.0) { vec2 uc = r > 0.999 ? u / r * 0.999 : u; col = shade(vec3(uc, sqrt(max(0.0, 1.0 - dot(uc, uc))))); }
float de = eyes(q);
col += vec3(1.0) * exp(-max(de, 0.0) / 0.05) * 0.12 * a;
float ea = clamp(0.5 - de / px, 0.0, 1.0);
col = mix(col, vec3(1.05), ea); a = max(a, ea);
gl_FragColor = over(vec4(toSrgb(col) * a, a), sh);
}`,_={dark:P.cyan,light:"#0095ad"},D={dark:"#ffd23f",light:"#e00070"},N={dark:"#000000",light:"#f3f3f3"},y=720;let m;function X(){if(m===void 0){const e=document.createElement("canvas");e.width=e.height=y;const r=e.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1}),t=m=r&&{canvas:e,gl:r,held:null};e.addEventListener("webglcontextlost",o=>{o.preventDefault(),t.held=null})}if(!m||m.gl.isContextLost())return null;if(!m.held){const{gl:e}=m;try{const r=F(e,G);I(e);const t=C(e);e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),m.held={P:r,tex:t,sent:{world:null,stamp:NaN}}}catch(r){return e.isContextLost()||(m=null,setTimeout(()=>{throw r})),null}}return m}const b=new Map,R=e=>b.get(e)||(b.set(e,new Float32Array(W(e))),b.get(e));function Y(e=320,r=200){const t=document.createElement("canvas");t.width=e,t.height=r;const o=t.getContext("2d");let a=!1,n=null;const d={canvas:t,stamp:0,copy(h){o.clearRect(0,0,e,r);try{o.drawImage(h,0,0,e,r)}catch{return}d.stamp++},take(h){a||(a=!0,queueMicrotask(()=>{a=!1,n||(n=Object.assign(document.createElement("canvas"),{width:e,height:r}).getContext("2d",{willReadFrequently:!0})),n.clearRect(0,0,e,r);try{n.drawImage(h,0,0,e,r)}catch{return}const c=n.getImageData(0,0,e,r).data;let l=!1;for(let i=3;i<c.length;i+=64)if(c[i]&&(c[i-1]||c[i-2]||c[i-3])){l=!0;break}l&&(o.clearRect(0,0,e,r),o.drawImage(n.canvas,0,0),d.stamp++)}))}};return d}function j(e){const r=a=>.5+.5*Math.sin(a)*Math.sin(a*.73+1.3),t=Math.pow(Math.abs(Math.sin(e*9.5+1.7*Math.sin(e*2.3))),1.4),o=r(e*2.1)>.32?1:.08;return Math.min(1,t*o*(.55+.6*r(e*5.3)))}const M=(e,r,t,o)=>B(e,r,t,t&&o.spin!=null?{...o,spin:o.spin/t-(o.think||0)*1.4}:o);function O(e,r,t,o={}){const a=X();if(!a)return M(e,r,t,o);const{gl:n,held:{P:d,tex:h,sent:c}}=a,l=d.u,i=o.theme==="light"?"light":"dark",f=Math.max(16,Math.min(y,Math.round(r))),g=o.blink??(t%4.1<.12?.12:1-(o.think||0)*.45);n.viewport(0,0,f,f),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.useProgram(d.p),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,h);const s=o.world&&o.world.canvas instanceof HTMLCanvasElement&&"stamp"in o.world,p=(s?o.world.canvas:o.world)||null;if(s&&(o={...o,worldStamp:o.world.stamp}),p&&(p!==c.world||o.worldStamp===void 0||o.worldStamp!==c.stamp))try{n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,p),c.world=p,c.stamp=o.worldStamp}catch{c.world=null}const u=(v,x)=>l[v]&&n.uniform1f(l[v],x);if(n.uniform2f(l.uRes,f,f),u("uFlow",o.flow??t+40),u("uSpin",o.spin??t*.3),u("uTime",t),u("uBlink",g),u("uThink",o.think||0),u("uTalk",o.talk||0),u("uAmp",o.amp??j(t)),u("uGlad",o.glad?1:0),u("uEat",o.eat||0),u("uLight",i==="light"?1:0),u("uHasWorld",p&&c.world?1:0),l.uWorld&&n.uniform1i(l.uWorld,0),l.uLook&&n.uniform2f(l.uLook,o.look?.[0]||0,o.look?.[1]||0),l.uPaper&&n.uniform3fv(l.uPaper,R(N[i])),l.uAccent&&n.uniform3fv(l.uAccent,R(_[i])),l.uWarm&&n.uniform3fv(l.uWarm,R(D[i])),l.uStops&&n.uniform3fv(l.uStops,z),n.drawArrays(n.TRIANGLE_STRIP,0,4),n.isContextLost())return M(e,r,t,o);e.clearRect(0,0,r,r),e.drawImage(a.canvas,0,y-f,f,f,0,0,r,r)}function Q(e,r={}){let t={theme:"dark",fps:30,mood:"idle",...r};const o=e.getContext("2d"),a={think:0,talk:0};let n=-1,d=0,h=40,c=0,l=0;const i=performance.now(),f=q(e,()=>{const g=Number.isFinite(t.fps)?Math.max(1,t.fps):30,s=(performance.now()-i)/1e3,p=Math.floor(s*g);if(p!==n){n=p;const u=Math.min(Math.max(window.devicePixelRatio||1,1),2),v=Math.max(1,Math.round(e.clientWidth*u)),x=Math.max(1,Math.round(e.clientHeight*u));(e.width!==v||e.height!==x)&&(e.width=v,e.height=x);const k=Math.min(v,x),w=Math.min(1,s-d);d=s;const S=1-Math.pow(.88,w*30),E={think:t.mood==="thinking"?1:0,talk:t.mood==="talking"?1:0};for(const T in a)a[T]+=(E[T]-a[T])*S;h+=w*(1+a.think*2.5+a.talk*.6),c+=w*(.3+a.think*1.4);const L=t.look||[Math.sin(s*.7)*.12*(1-a.think),Math.cos(s*.5)*.05];o.setTransform(1,0,0,1,0,0),o.clearRect(0,0,v,x),o.translate(Math.round((v-k)/2),Math.round((x-k)/2)),O(o,k,s,{theme:t.theme,think:a.think,talk:a.talk,glad:t.mood==="glad",look:L,flow:h,spin:c,world:t.world,worldStamp:t.world&&"stamp"in t.world?void 0:t.world?++l:void 0}),o.setTransform(1,0,0,1,0,0)}});return{set(g){for(const s in g||{})(g[s]!==void 0||s==="world")&&(t[s]=g[s])},stop:f}}export{O as drawMolten,Y as mirror,Q as molten,j as speech};
