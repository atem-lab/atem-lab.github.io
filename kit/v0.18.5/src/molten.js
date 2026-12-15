import{PRINT_GLSL as E,STOPS_LINEAR as L,hexLin as z,program as F,quad as W,texture as I}from"./field.js";import{colors as P}from"./tokens.js";import{drawAgent as q}from"./agent.js";const B=`precision highp float;
uniform vec2 uRes;
uniform float uFlow, uSpin, uTime, uBlink, uThink, uTalk, uAmp, uGlad, uEat, uLight, uHasWorld;
uniform vec2 uLook;
uniform vec3 uPaper, uAccent, uWarm;
uniform vec3 uStops[6];
uniform sampler2D uWorld;
#define TILT 0.38
${E}float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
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
}`,C={dark:P.cyan,light:"#0095ad"},G={dark:"#ffd23f",light:"#e00070"},_={dark:"#000000",light:"#f3f3f3"},R=720;let v;function N(){if(v!==void 0)return v;v=null;const r=document.createElement("canvas");r.width=r.height=R;const o=r.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1});if(!o)return v;let n;try{n=F(o,B)}catch(i){return setTimeout(()=>{throw i}),v}W(o);const e=I(o);o.texImage2D(o.TEXTURE_2D,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));const c=new Map;return v={canvas:r,gl:o,P:n,tex:e,L:i=>c.get(i)||(c.set(i,new Float32Array(z(i))),c.get(i)),sent:{world:null,stamp:NaN}},v}function H(r=320,o=200){const n=document.createElement("canvas");n.width=r,n.height=o;const e=n.getContext("2d");let c=!1,t=null;const d={canvas:n,stamp:0,copy(i){e.clearRect(0,0,r,o);try{e.drawImage(i,0,0,r,o)}catch{return}d.stamp++},take(i){c||(c=!0,queueMicrotask(()=>{c=!1,t||(t=Object.assign(document.createElement("canvas"),{width:r,height:o}).getContext("2d",{willReadFrequently:!0})),t.clearRect(0,0,r,o);try{t.drawImage(i,0,0,r,o)}catch{return}const u=t.getImageData(0,0,r,o).data;let f=!1;for(let a=3;a<u.length;a+=64)if(u[a]&&(u[a-1]||u[a-2]||u[a-3])){f=!0;break}f&&(e.clearRect(0,0,r,o),e.drawImage(t.canvas,0,0),d.stamp++)}))}};return d}function D(r){const o=c=>.5+.5*Math.sin(c)*Math.sin(c*.73+1.3),n=Math.pow(Math.abs(Math.sin(r*9.5+1.7*Math.sin(r*2.3))),1.4),e=o(r*2.1)>.32?1:.08;return Math.min(1,n*e*(.55+.6*o(r*5.3)))}function X(r,o,n,e={}){const c=N();if(!c)return q(r,o,n,e);const{gl:t,P:d,tex:i,L:u,sent:f}=c,a=d.u,g=e.theme==="light"?"light":"dark",m=Math.max(16,Math.min(R,Math.round(o))),w=e.blink??(n%4.1<.12?.12:1-(e.think||0)*.45);t.viewport(0,0,m,m),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.useProgram(d.p),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,i);const h=e.world&&e.world.canvas instanceof HTMLCanvasElement&&"stamp"in e.world,l=(h?e.world.canvas:e.world)||null;if(h&&(e={...e,worldStamp:e.world.stamp}),l&&(l!==f.world||e.worldStamp===void 0||e.worldStamp!==f.stamp))try{t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,l),f.world=l,f.stamp=e.worldStamp}catch{f.world=null}const s=(x,p)=>a[x]&&t.uniform1f(a[x],p);t.uniform2f(a.uRes,m,m),s("uFlow",e.flow??n+40),s("uSpin",e.spin??n*.3),s("uTime",n),s("uBlink",w),s("uThink",e.think||0),s("uTalk",e.talk||0),s("uAmp",e.amp??D(n)),s("uGlad",e.glad?1:0),s("uEat",e.eat||0),s("uLight",g==="light"?1:0),s("uHasWorld",l&&f.world?1:0),a.uWorld&&t.uniform1i(a.uWorld,0),a.uLook&&t.uniform2f(a.uLook,e.look?.[0]||0,e.look?.[1]||0),a.uPaper&&t.uniform3fv(a.uPaper,u(_[g])),a.uAccent&&t.uniform3fv(a.uAccent,u(C[g])),a.uWarm&&t.uniform3fv(a.uWarm,u(G[g])),a.uStops&&t.uniform3fv(a.uStops,L),t.drawArrays(t.TRIANGLE_STRIP,0,4),r.clearRect(0,0,o,o),r.drawImage(c.canvas,0,R-m,m,m,0,0,o,o)}function K(r,o={}){let n={theme:"dark",fps:30,mood:"idle",...o};const e=r.getContext("2d"),c={think:0,talk:0};let t=0,d=-1,i=0,u=40,f=0,a=!1,g=0;const m=performance.now();function w(){if(a)return;const h=Number.isFinite(n.fps)?Math.max(1,n.fps):30,l=(performance.now()-m)/1e3,s=Math.floor(l*h);if(s!==d){d=s;const x=Math.min(Math.max(window.devicePixelRatio||1,1),2),p=Math.max(1,Math.round(r.clientWidth*x)),k=Math.max(1,Math.round(r.clientHeight*x));(r.width!==p||r.height!==k)&&(r.width=p,r.height=k);const T=Math.min(p,k),y=Math.min(1,l-i);i=l;const M=1-Math.pow(.88,y*30),A={think:n.mood==="thinking"?1:0,talk:n.mood==="talking"?1:0};for(const b in c)c[b]+=(A[b]-c[b])*M;u+=y*(1+c.think*2.5+c.talk*.6),f+=y*(.3+c.think*1.4);const S=n.look||[Math.sin(l*.7)*.12*(1-c.think),Math.cos(l*.5)*.05];e.setTransform(1,0,0,1,0,0),e.clearRect(0,0,p,k),e.translate(Math.round((p-T)/2),Math.round((k-T)/2)),X(e,T,l,{theme:n.theme,think:c.think,talk:c.talk,glad:n.mood==="glad",look:S,flow:u,spin:f,world:n.world,worldStamp:n.world&&"stamp"in n.world?void 0:n.world?++g:void 0}),e.setTransform(1,0,0,1,0,0)}t=requestAnimationFrame(w)}return t=requestAnimationFrame(w),{set(h){for(const l in h||{})(h[l]!==void 0||l==="world")&&(n[l]=h[l])},stop(){a=!0,cancelAnimationFrame(t)}}}export{X as drawMolten,H as mirror,K as molten,D as speech};
