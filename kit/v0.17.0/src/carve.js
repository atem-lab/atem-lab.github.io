import{obsidian as ie}from"./obsidian.js";import{ascii as ne}from"./ascii.js";import{PRINT_GLSL as le,RAMP as z,THEMES as H,engine as ae,quad as se,target as ue,texture as K}from"./field.js";const{takeContext:fe,canvasBackground:ce,easing:me,sizeCanvas:he,cssBox:pe,num:A,defaulted:de,frameLoop:ge,gpuResources:ve,hosted:Y}=ae;function xe(a){const b=[];return{gl:a,samples:null,samplesShader:(r,m)=>`${r}vec3 at(vec2 px) {
${m}return toSrgb(col);
}
void main() {
vec2 q = vUv * uResolution - 0.5, b = floor(q), f = q - b, lo = vec2(0.5), hi = uResolution - 0.5;
gl_FragColor = vec4(mix(mix(at(clamp(b + 0.5, lo, hi)), at(clamp(b + vec2(1.5, 0.5), lo, hi)), f.x),
mix(at(clamp(b + vec2(0.5, 1.5), lo, hi)), at(clamp(b + 1.5, lo, hi)), f.x), f.y), 1.0);
}`,adopt(r,m,d,e=()=>{}){const y={sources:r,gpu:null,build:m,free:d,built:e};return b.push(y),{get gpu(){return y.gpu},get pending(){return!1},make(){},ready:()=>!!y.gpu,stop(){}}},shaders:()=>b.flatMap(r=>r.sources.map(m=>[m])),build(r){let m=0;for(const d of b)d.gpu=d.build(r.slice(m,m+=d.sources.length)),d.built(d.gpu)},free(){for(const r of b)r.gpu&&r.free(r.gpu),r.gpu=null},drop(){for(const r of b)r.gpu=null}}}const E={theme:"dark",cell:9,live:1,face:"glyphs",start:40,dim:1,paused:!1},N={speed:.57,density:1,body:2.6,shine:1.5,low:.06,gain:1,vivid:0},be={speed:1.3,density:1.55,body:6,shine:1.5,low:.018,gain:1.45,vivid:1},J={duration:1.4},Te=30,Ee=50,Q=a=>1-Math.pow(1-Math.min(1,Math.max(0,a)),2.2),Z=`precision highp float;
uniform vec2 uRes, uGrid;
uniform float uCell, uLight;
uniform vec3 uPaper;
${le}float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float amount(vec3 c) { float p = lum(lin(uPaper)); return uLight > 0.5 ? clamp((p - lum(c)) / max(p, 1e-3), 0.0, 1.0) : max(c.r, max(c.g, c.b)); }
`,ye=`${Z}uniform sampler2D uStone, uForms, uPrev;
uniform float uKeep, uBody, uShine, uVivid, uSamples;
void main() {
vec2 base = floor(gl_FragCoord.xy) * uCell;
float sl = 0.0, ml = 0.0, sa = 0.0; vec3 cl = vec3(0.0), ca = vec3(0.0);
for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) {
vec2 ij = vec2(float(i), float(j)) + 0.5;
vec2 uv = uSamples > 0.5 ? (floor(gl_FragCoord.xy) * 4.0 + ij) / (uGrid * 4.0) : (base + ij * 0.25 * uCell) / uRes;
vec3 o = lin(texture2D(uStone, uv).rgb), s = lin(texture2D(uForms, uv).rgb);
float a = amount(o), b = amount(s);
sl += a; ml = max(ml, a); cl += o * a;
sa += b; ca += s * b;
}
float light = sl / 16.0 * 0.65 + ml * 0.35, body = sa / 16.0;
float L = clamp(body * uBody + light * uShine, 0.0, 1.0);
vec3 c = cl * mix(0.9, 0.3, uVivid) + ca * mix(1.6, 2.4, uVivid);
c = max(c - min(c.r, min(c.g, c.b)) * 0.75 * uVivid, 0.0);
vec3 hue = c / max(max(c.r, max(c.g, c.b)), 1e-4);
gl_FragColor = mix(vec4(sqrt(hue), L), texture2D(uPrev, gl_FragCoord.xy / uGrid), uKeep);
}`,we=`${Z}uniform sampler2D uCells, uStone, uGlyphs;
uniform float uMode, uProg, uInv, uLow, uGain, uDim;
uniform vec2 uOrigin;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y); }
vec4 cellAt(vec2 c) { return texture2D(uCells, (c + 0.5) / uGrid); }
void main() {
vec2 p = gl_FragCoord.xy, cell = floor(p / uCell), f = fract(p / uCell);
if (uMode > 1.5) { gl_FragColor = vec4(mix(toSrgb(lin(uPaper)), texture2D(uStone, p / uRes).rgb, uDim), 1.0); return; }
vec4 c0 = cellAt(cell);
float s = c0.a * 4.0;
s += (cellAt(cell + vec2(1.0, 0.0)).a + cellAt(cell - vec2(1.0, 0.0)).a + cellAt(cell + vec2(0.0, 1.0)).a + cellAt(cell - vec2(0.0, 1.0)).a) * 2.0;
s += cellAt(cell + vec2(1.0, 1.0)).a + cellAt(cell - vec2(1.0, 1.0)).a + cellAt(cell + vec2(1.0, -1.0)).a + cellAt(cell + vec2(-1.0, 1.0)).a;
float v = smoothstep(uLow, 0.75, s / 16.0);
vec3 hue = c0.rgb * c0.rgb;
float k = 1.0;
if (uMode > 0.5) {
vec2 cc = (cell + 0.5) * uCell / uRes, asp = vec2(uRes.x / uRes.y, 1.0), d = (cc - uOrigin) * asp;
float far = max(max(length(uOrigin * asp), length((vec2(1.0, 0.0) - uOrigin) * asp)), max(length((vec2(0.0, 1.0) - uOrigin) * asp), length((vec2(1.0) - uOrigin) * asp)));
float th = length(d) / far;
th += (vn(vec2(atan(d.y, d.x) * 2.2, 3.0)) - 0.5) * 0.05 * smoothstep(0.0, 0.2, th);
th += (vn(cc * asp * 9.0) - 0.5) * 0.035;
k = uProg * 1.32 - (th + 0.04);
if (uInv > 0.5) k = -k;
}
float idx = v < 0.015 ? 0.0 : 1.0 + floor(pow(v, 0.85) * 7.99);
float g = idx < 0.5 ? 0.0 : texture2D(uGlyphs, vec2((idx + f.x) / 11.0, 1.0 - f.y)).a;
vec3 paper = lin(uPaper);
vec3 carved = uLight > 0.5 ? printed(hue, g * (0.28 + 0.67 * v), paper, 1.0) : hue * g * (0.3 + 0.7 * v) * uGain;
vec3 col = toSrgb(carved);
if (uMode > 0.5 && k <= 0.0) col = texture2D(uStone, p / uRes).rgb * (1.0 - 0.9 * exp(k / 0.05));
gl_FragColor = vec4(mix(toSrgb(paper), col, uDim), 1.0);
}`,ee="attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }",te=a=>{const b=a*a*(3-2*a),r={};for(const m in N)r[m]=N[m]+(be[m]-N[m])*b;return r};function Me(a,b={}){const r={...E},m=t=>{Object.assign(r,de(t,E)),r.theme!=="light"&&(r.theme="dark"),r.cell=A(r.cell,3,E.cell),r.live=Math.min(1,A(r.live,0,E.live)),r.face!=="stone"&&(r.face="glyphs"),r.dim=A(r.dim,0,E.dim)};m(b);const d=fe(a,{antialias:!1,alpha:!1,depth:!1,stencil:!1,premultipliedAlpha:!1}),e=d.gl,y=ce(a),T=me();T.dimAt(r.dim);let V=y(null,H[r.theme]);const g=xe(e);let j={w:1,h:1,dpr:1,changed:!1},S=!1;g.size=()=>j;const F=ie(null,{theme:r.theme,paused:!0,adapt:!1,[Y]:g}),M=ne(null,{theme:r.theme,paused:!0,adapt:!1,[Y]:g}),p=ve(a,d,"carve",([t,i,...o])=>{const n={cells:t,show:i,buffer:se(e),glyphs:K(e),grid:[0,1].map(()=>({t:K(e,!1),f:e.createFramebuffer()})),gw:0,gh:0,cur:0,fresh:!0};return g.build(o),n},t=>{for(const i of[t.cells,t.show])e.deleteProgram(i.p);e.deleteBuffer(t.buffer),e.deleteTexture(t.glyphs);for(const i of t.grid)e.deleteTexture(i.t),e.deleteFramebuffer(i.f);g.free()},()=>{G(),v=L=!0,C&&C.wake()},()=>[[ye,ee],[we,ee],...g.shaders()]);a.addEventListener("webglcontextlost",g.drop);function G(){const t=p.gpu;if(!t)return;const i=64,o=document.createElement("canvas");o.width=i*z.length,o.height=i;const n=o.getContext("2d");n.fillStyle="#fff",n.font=`${r.theme==="light"?H.light.weight:600} ${i*.78}px "JetBrains Mono", monospace`,n.textAlign="center",n.textBaseline="middle",[...z].forEach((s,f)=>n.fillText(s,f*i+i/2,i/2+2)),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.bindTexture(e.TEXTURE_2D,t.glyphs),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,o)}document.fonts&&document.fonts.load('600 40px "JetBrains Mono"').then(()=>{S||G()},()=>{});let l=null,_=0;function W(t,i){j=he(a,1);const o=p.gpu;if(!o)return;const n=te(r.live),s=a.width,f=a.height,u=s/Math.max(1,pe(a).w),h=r.cell*u,c=Math.ceil(s/h),x=Math.ceil(f/h),B=k=>{e.uniform2f(k.uRes,s,f),e.uniform2f(k.uGrid,c,x),e.uniform1f(k.uCell,h),e.uniform1f(k.uLight,r.theme==="light"?1:0),e.uniform3fv(k.uPaper,V)},R=!l&&r.face==="glyphs";(i||t!==o.at||s!==o.w||f!==o.h||c!==o.gw||x!==o.gh||R!==o.samples)&&(o.at=t,o.w=s,o.h=f,o.samples=R,g.samples=R?{w:c*4,h:x*4,uv:[c*h/s,x*h/f]}:null,re(o,t,n,c,x,B)),e.bindBuffer(e.ARRAY_BUFFER,o.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),oe(o,n,s,f,B)}function re(t,i,o,n,s,f){if(M.set({density:o.density}),F.frame(i),M.frame(i),n!==t.gw||s!==t.gh){t.gw=n,t.gh=s,t.fresh=!0;for(const x of t.grid)ue(e,x.t,x.f,n,s)}e.bindBuffer(e.ARRAY_BUFFER,t.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const u=1-t.cur,h=t.cells,c=h.u;e.bindFramebuffer(e.FRAMEBUFFER,t.grid[u].f),e.viewport(0,0,n,s),e.useProgram(h.p),f(c),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,F.picture),e.uniform1i(c.uStone,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,M.picture),e.uniform1i(c.uForms,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,t.grid[t.cur].t),e.uniform1i(c.uPrev,2),e.uniform1f(c.uKeep,t.fresh?0:.8),e.uniform1f(c.uBody,o.body),e.uniform1f(c.uShine,o.shine),e.uniform1f(c.uVivid,o.vivid),e.uniform1f(c.uSamples,g.samples?1:0),e.drawArrays(e.TRIANGLE_STRIP,0,4),t.fresh=!1,t.cur=u}function oe(t,i,o,n,s){const f=t.show,u=f.u,h=l?l.origin:[.5,.5];e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,o,n),e.useProgram(f.p),s(u),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t.grid[t.cur].t),e.uniform1i(u.uCells,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,F.picture),e.uniform1i(u.uStone,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,t.glyphs),e.uniform1i(u.uGlyphs,2),e.uniform1f(u.uMode,l?1:r.face==="stone"?2:0),e.uniform1f(u.uProg,_),e.uniform1f(u.uInv,l&&l.to==="stone"?1:0),e.uniform2f(u.uOrigin,h[0],h[1]),e.uniform1f(u.uLow,i.low),e.uniform1f(u.uGain,i.gain),e.uniform1f(u.uDim,T.dim.value),e.drawArrays(e.TRIANGLE_STRIP,0,4)}let D=performance.now(),P=A(r.start,0,E.start),I=P,$=-1/0,w=P,v=!0,L=!0,X=!1;const C=ge(a,t=>{if(S)return!1;const i=Math.min(250,t-D);if(D=t,l&&!p.gpu&&!p.pending&&U(!0),l&&p.gpu){l.last!==null&&(l.gone+=Math.min(Ee,t-l.last)),l.last=t;const n=Math.min(1,l.gone/1e3/l.duration);_=Q(n),l.follow&&(r.live=l.from+(l.goal-l.from)*_),v=!0,n>=1?U():l.step(n)}T.step(t)&&(v=!0),r.paused||(P+=i/1e3*te(r.live).speed),t-$>=900/Te&&($=t,I=P);const o=r.paused?w:I;return(v||o!==w)&&(w=o,v=!1,W(o,L),L=!1),S||l||v||T.moving||!r.paused?!0:(X=!0,!1)},()=>{v=!0,q()});function q(){X&&(X=!1,D=performance.now(),T.from(D))}const O=()=>{q(),C.wake()};p.make();function U(t=!1){const i=l;i&&(l=null,r.face=i.to,t&&i.follow&&(r.live=i.goal),i.step(1),i.done())}return{set(t){const{fresh:i,...o}=t||{},n=r.theme;m(o),"start"in o&&(P=I=w=A(r.start,0,E.start)),i&&p.gpu&&(p.gpu.fresh=!0),r.theme!==n&&(V=y(null,H[r.theme]),F.set({theme:r.theme}),M.set({theme:r.theme}),G()),"dim"in o&&T.dimAt(r.dim),v=L=!0,O()},setDim(t){const i=T.dimTo(t);i!==null&&(r.dim=i),O()},frame(t){Number.isFinite(t)&&(p.ready(),w=t,v=!1,W(t,!0))},sweep({x:t,y:i,to:o="glyphs",duration:n=J.duration,follow:s=!0,step:f}={}){U();const u=typeof f=="function"?f:()=>{};o=o==="stone"?"stone":"glyphs";const h=Math.max(1,a.clientWidth),c=Math.max(1,a.clientHeight),x=Number.isFinite(t)?t:h/2,B=Number.isFinite(i)?i:c/2;return new Promise(R=>{if(!p.gpu&&!p.pending){r.face=o,s&&(r.live=o==="stone"?0:1),u(1),R();return}_=0,l={origin:[x/h,1-B/c],to:o,duration:A(n,.05,J.duration),gone:0,last:null,follow:s,from:r.live,goal:o==="stone"?0:1,step:u,done:R},v=!0,O()})},front(t,i,o){const n=a.clientWidth,s=a.clientHeight,f=Math.max(Math.hypot(t,i),Math.hypot(n-t,i),Math.hypot(t,s-i),Math.hypot(n-t,s-i));return Math.max(0,(Q(o)*1.32-.04+.03)*f)},get time(){return w},get options(){return{...r}},get webgl(){return!!p.gpu},stop(){S||(S=!0,C.stop(),U(),a.removeEventListener("webglcontextlost",g.drop),p.stop(),F.stop(),M.stop())}}}export{J as SWEEP,Me as carve};
