import{obsidian as se}from"./obsidian.js";import{ascii as ue}from"./ascii.js";import{PRINT_GLSL as fe,RAMP as Z,THEMES as j,engine as ce,quad as pe,target as de,texture as ee}from"./field.js";const{takeContext:he,canvasBackground:me,easing:ge,slowMachine:ve,sizeCanvas:xe,cssBox:be,num:P,same:ye,defaulted:we,hook:Ee,frameLoop:Te,timeline:ke,gpuResources:Ae,hosted:te}=ce;function Fe(f,S,t){const g=[];return{gl:f,slow:S,paint:t,samples:null,samplesShader:(p,e)=>`${p}vec3 at(vec2 px) {
${e}  return toSrgb(col);
}
void main() {
vec2 q = vUv * uResolution - 0.5, b = floor(q), f = q - b, lo = vec2(0.5), hi = uResolution - 0.5;
gl_FragColor = vec4(mix(mix(at(clamp(b + 0.5, lo, hi)), at(clamp(b + vec2(1.5, 0.5), lo, hi)), f.x),
mix(at(clamp(b + vec2(0.5, 1.5), lo, hi)), at(clamp(b + 1.5, lo, hi)), f.x), f.y), 1.0);
}`,adopt(p,e,b,B=()=>{}){const v={sources:p,gpu:null,build:e,free:b,built:B};return g.push(v),{get gpu(){return v.gpu},get pending(){return!1},make(){},ready:()=>!!v.gpu,stop(){}}},shaders:()=>g.flatMap(p=>p.sources.map(e=>[e])),build(p){let e=0;for(const b of g)b.gpu=b.build(p.slice(e,e+=b.sources.length)),b.built(b.gpu)},free(){for(const p of g)p.gpu&&p.free(p.gpu),p.gpu=null},drop(){for(const p of g)p.gpu=null}}}const E={theme:"dark",cell:9,live:1,face:"glyphs",start:40,dim:1,paused:!1,clock:null,onFrame:null,background:void 0,field:!0,transparent:!1,adapt:!0,font:"JetBrains Mono"},Me={off:0,covering:1,revealing:2,covered:3},Re=["clock","onFrame","adapt","paused","transparent"],V={speed:.57,density:1,body:2.6,shine:1.5,low:.06,gain:1,vivid:0},Pe={speed:1.3,density:1.55,body:6,shine:1.5,low:.018,gain:1.45,vivid:1},oe={duration:1.4},Se=30,_e=50,re=f=>1-Math.pow(1-Math.min(1,Math.max(0,f)),2.2),ie=`precision highp float;
uniform vec2 uRes, uGrid;
uniform float uCell, uLight;
uniform vec3 uPaper;
${fe}
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float amount(vec3 c) { float p = lum(uPaper); return uLight > 0.5 ? clamp((p - lum(c)) / max(p, 1e-3), 0.0, 1.0) : max(c.r - uPaper.r, max(c.g - uPaper.g, max(c.b - uPaper.b, 0.0))); }
`,De=`${ie}
uniform sampler2D uStone, uForms, uPrev;
uniform float uKeep, uBody, uShine, uVivid, uSamples;
void main() {
vec2 base = floor(gl_FragCoord.xy) * uCell;
float sl = 0.0, ml = 0.0, sa = 0.0; vec3 cl = vec3(0.0), ca = vec3(0.0);
for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) {
vec2 ij = vec2(float(i), float(j)) + 0.5;
vec2 uv = uSamples > 0.5 ? (floor(gl_FragCoord.xy) * 4.0 + ij) / (uGrid * 4.0) : (base + ij * 0.25 * uCell) / uRes;
vec3 o = lin(texture2D(uStone, uv).rgb), s = lin(texture2D(uForms, uv).rgb);
float a = amount(o), b = amount(s);
if (uLight < 0.5) { o = max(o - uPaper, 0.0); s = max(s - uPaper, 0.0); }
sl += a; ml = max(ml, a); cl += o * a;
sa += b; ca += s * b;
}
float light = sl / 16.0 * 0.65 + ml * 0.35, body = sa / 16.0;
float L = clamp(body * uBody + light * uShine, 0.0, 1.0);
vec3 c = cl * mix(0.9, 0.3, uVivid) + ca * mix(1.6, 2.4, uVivid);
c = max(c - min(c.r, min(c.g, c.b)) * 0.75 * uVivid, 0.0);
vec3 hue = c / max(max(c.r, max(c.g, c.b)), 1e-4);
gl_FragColor = mix(vec4(sqrt(hue), L), texture2D(uPrev, gl_FragCoord.xy / uGrid), uKeep);
}`,Le=`${ie}
uniform sampler2D uCells, uStone, uGlyphs;
uniform float uMode, uProg, uInv, uLow, uGain, uDim, uField, uMaskMode, uOpaque, uProgress;
uniform vec2 uOrigin;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y); }
vec4 cellAt(vec2 c) { return texture2D(uCells, (c + 0.5) / uGrid); }
vec3 glyphAt(vec2 p, vec2 cell, vec2 f) {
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
vec3 paper = uPaper;
vec3 carved = uLight > 0.5 ? printed(hue, g * (0.28 + 0.67 * v), paper, 1.0) : paper + hue * g * (0.3 + 0.7 * v) * uGain;
vec3 col = toSrgb(carved);
if (uMode > 0.5 && k <= 0.0) col = texture2D(uStone, p / uRes).rgb * (1.0 - 0.9 * exp(k / 0.05));
return col;
}
void main() {
vec2 p = gl_FragCoord.xy, cell = floor(p / uCell), f = fract(p / uCell);
vec3 paper = toSrgb(uPaper), col = paper;
if (uMode > 1.5) col = texture2D(uStone, p / uRes).rgb;
else if (uField > 0.5) col = glyphAt(p, cell, f);
col = mix(paper, col, uDim);
float alpha = 1.0;
if (uMaskMode > 0.5) {
float d = hash(cell + 0.37);
float covered = uMaskMode < 1.5 ? step(d, uProgress) : uMaskMode < 2.5 ? step(uProgress, d) : 1.0;
if (uOpaque > 0.5) col = mix(paper, col, covered);
else { alpha = covered; col *= covered; }
}
gl_FragColor = vec4(col, alpha);
}`,ne="attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }",H=f=>{const S=f*f*(3-2*f),t={};for(const g in V)t[g]=V[g]+(Pe[g]-V[g])*S;return t},Ge=(f=1)=>H(f).speed;function Oe(f,S={}){const t={...E},g=o=>{Object.assign(t,we(o,E)),t.theme!=="light"&&(t.theme="dark"),t.cell=P(t.cell,3,E.cell),t.live=Math.min(1,P(t.live,0,E.live)),t.face!=="stone"&&(t.face="glyphs"),t.dim=P(t.dim,0,E.dim),t.field=t.field!==!1,t.adapt=t.adapt!==!1,(typeof t.font!="string"||!t.font)&&(t.font=E.font)};g(S);const p=he(f,{antialias:!1,alpha:!!t.transparent,depth:!1,stencil:!1,premultipliedAlpha:!0}),e=p.gl,b=!!t.transparent&&p.alpha;t.transparent&&!p.alpha&&console.warn("@atem-lab/kit: this canvas had a backdrop without `transparent` before; it stays opaque.");const B=me(f,b),v=ge(),T=ve(e);v.dimAt(t.dim);let N=B(t.background,j[t.theme]);const k={mode:0,progress:0},y=Fe(e,T,()=>N);let W={w:1,h:1,dpr:1,changed:!1},A=!1;y.size=()=>W;const _=se(null,{theme:t.theme,background:t.background,paused:!0,adapt:!1,[te]:y}),D=ue(null,{theme:t.theme,background:t.background,paused:!0,adapt:!1,[te]:y}),c=Ae(f,p,"carve",([o,r,...i])=>{const l={cells:o,show:r,buffer:pe(e),glyphs:ee(e),grid:[0,1].map(()=>({t:ee(e,!1),f:e.createFramebuffer()})),gw:0,gh:0,cur:0,fresh:!0};return y.build(i),l},o=>{for(const r of[o.cells,o.show])e.deleteProgram(r.p);e.deleteBuffer(o.buffer),e.deleteTexture(o.glyphs);for(const r of o.grid)e.deleteTexture(r.t),e.deleteFramebuffer(r.f);y.free()},()=>{$(),m=F=!0,M&&M.wake()},()=>[[De,ne],[Le,ne],...y.shaders()]);f.addEventListener("webglcontextlost",y.drop);function $(){const o=c.gpu;if(!o)return;const r=64,i=document.createElement("canvas");i.width=r*Z.length,i.height=r;const l=i.getContext("2d");l.fillStyle="#fff",l.font=`${K()} ${r*.78}px "${t.font}", monospace`,l.textAlign="center",l.textBaseline="middle",[...Z].forEach((a,n)=>l.fillText(a,n*r+r/2,r/2+2)),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.bindTexture(e.TEXTURE_2D,o.glyphs),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i)}const K=()=>t.theme==="light"?j.light.weight:600;function z(){if(!document.fonts)return;const o=t.font;document.fonts.load(`${K()} 40px "${o}"`).then(()=>{!A&&t.font===o&&($(),m=!0,C())},()=>{})}z();let u=null,G=0;function Y(o,r){W=xe(f,T.fine);const i=c.gpu;if(!i)return;const l=H(t.live),a=f.width,n=f.height,s=a/Math.max(1,be(f).w),d=Math.max(1,Math.round(t.cell*s)),h=Math.ceil(a/d),w=Math.ceil(n/d),q=U=>{e.uniform2f(U.uRes,a,n),e.uniform2f(U.uGrid,h,w),e.uniform1f(U.uCell,d),e.uniform1f(U.uLight,t.theme==="light"?1:0),e.uniform3fv(U.uPaper,N)},R=!u&&t.face==="glyphs";(t.field||t.face==="stone"||u)&&(r||o!==i.at||a!==i.w||n!==i.h||h!==i.gw||w!==i.gh||R!==i.samples)&&(i.at=o,i.w=a,i.h=n,i.samples=R,y.samples=R?{w:h*4,h:w*4,uv:[h*d/a,w*d/n]}:null,ae(i,o,l,h,w,q)),e.bindBuffer(e.ARRAY_BUFFER,i.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),le(i,l,a,n,q)}function ae(o,r,i,l,a,n){if(D.set({density:i.density}),_.frame(r),D.frame(r),l!==o.gw||a!==o.gh){o.gw=l,o.gh=a,o.fresh=!0;for(const w of o.grid)de(e,w.t,w.f,l,a)}e.bindBuffer(e.ARRAY_BUFFER,o.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const s=1-o.cur,d=o.cells,h=d.u;e.bindFramebuffer(e.FRAMEBUFFER,o.grid[s].f),e.viewport(0,0,l,a),e.useProgram(d.p),n(h),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,_.picture),e.uniform1i(h.uStone,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,D.picture),e.uniform1i(h.uForms,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,o.grid[o.cur].t),e.uniform1i(h.uPrev,2),e.uniform1f(h.uKeep,o.fresh?0:.8),e.uniform1f(h.uBody,i.body),e.uniform1f(h.uShine,i.shine),e.uniform1f(h.uVivid,i.vivid),e.uniform1f(h.uSamples,y.samples?1:0),e.drawArrays(e.TRIANGLE_STRIP,0,4),o.fresh=!1,o.cur=s}function le(o,r,i,l,a){const n=o.show,s=n.u,d=u?u.origin:[.5,.5];e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,i,l),e.useProgram(n.p),a(s),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,o.grid[o.cur].t),e.uniform1i(s.uCells,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,_.picture),e.uniform1i(s.uStone,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,o.glyphs),e.uniform1i(s.uGlyphs,2),e.uniform1f(s.uMode,u?1:t.face==="stone"?2:0),e.uniform1f(s.uProg,G),e.uniform1f(s.uInv,u&&u.to==="stone"?1:0),e.uniform2f(s.uOrigin,d[0],d[1]),e.uniform1f(s.uLow,r.low),e.uniform1f(s.uGain,r.gain),e.uniform1f(s.uDim,v.dim.value),e.uniform1f(s.uField,t.field?1:0),e.uniform1f(s.uMaskMode,k.mode),e.uniform1f(s.uProgress,k.progress),e.uniform1f(s.uOpaque,b?0:1),e.drawArrays(e.TRIANGLE_STRIP,0,4)}let L=P(t.start,0,E.start),J=-1/0,m=!0,F=!0,O=!1;const x=ke(L,L,()=>t,()=>H(t.live).speed,v,T),M=Te(f,o=>{if(A)return!1;I();const r=x.frame(o),i=Math.min(250,r);if(T.measure(r,t)&&(m=F=!0),typeof t.onFrame=="function"&&Ee(t.onFrame,Q,i),A)return!1;if(u&&!c.gpu&&!c.pending&&X(!0),u&&c.gpu){u.last!==null&&(u.gone+=Math.min(_e,o-u.last)),u.last=o;const d=Math.min(1,u.gone/1e3/u.duration);G=re(d),u.follow&&(t.live=u.from+(u.goal-u.from)*G),m=!0,d>=1?X():u.step(d)}v.step(o)&&(m=!0),t.paused||(x.flowed+=i/1e3*H(t.live).speed),o-J>=900/Se&&(J=o,L=x.flowed);const l=x.outside(t),a=t.paused?x.last:Number.isFinite(l)?l:L,n=v.dim.value===0;(m||a!==x.last&&!(O&&n))&&T.may(o)&&(O&&!n&&c.gpu&&(c.gpu.fresh=!0,F=!0),x.last=a,m=!1,O=n&&!!c.gpu,Y(a,F),F=!1,T.drawn(o,!!c.gpu));const{away:s}=M;return A||!s&&(u||m||v.moving||typeof t.onFrame=="function"||!(t.paused||O&&n||!c.gpu))?!0:x.rest(s)},()=>{m=!0,I()},()=>!!(u||t.onFrame));function I(){x.over(M.away)&&(m=!0,c.gpu&&(c.gpu.fresh=!0))}const C=()=>{I(),M.wake()};c.make();function X(o=!1){const r=u;r&&(u=null,t.face=r.to,o&&r.follow&&(t.live=r.goal),r.step(1),r.done())}const Q={set(o){const{fresh:r,...i}=o||{},l={...t};g(i);const a=Object.keys(i).filter(n=>n in E&&!ye(t[n],l[n]));if("start"in i&&(I(),x.flowed=L=x.last=P(t.start,0,E.start)),r&&c.gpu&&(c.gpu.fresh=!0),(t.font!==l.font||t.theme!==l.theme)&&($(),z()),a.includes("theme")||a.includes("background")){N=B(t.background,j[t.theme]);for(const n of[_,D])n.set({theme:t.theme,background:t.background})}"dim"in i&&!v.dimIs(t.dim)&&(v.dimAt(t.dim),m=!0),("start"in i||r||a.some(n=>n!=="dim"&&!Re.includes(n)))&&(m=F=!0),(a.length||m)&&C()},setMask(o,r=0){const i=Me[o]??0;r=Number.isFinite(r)?r:0,(i!==k.mode||r!==k.progress)&&(k.mode=i,k.progress=r,m=!0,C())},setDim(o){const r=v.dimTo(o);r!==null&&(t.dim=r),C()},frame(o){Number.isFinite(o)&&(c.ready(),x.last=o,m=!1,Y(o,!0))},sweep({x:o,y:r,to:i="glyphs",duration:l=oe.duration,follow:a=!0,step:n}={}){X();const s=typeof n=="function"?n:()=>{};i=i==="stone"?"stone":"glyphs";const d=Math.max(1,f.clientWidth),h=Math.max(1,f.clientHeight),w=Number.isFinite(o)?o:d/2,q=Number.isFinite(r)?r:h/2;return new Promise(R=>{if(!c.gpu&&!c.pending){t.face=i,a&&(t.live=i==="stone"?0:1),s(1),R();return}G=0,u={origin:[w/d,1-q/h],to:i,duration:P(l,.05,oe.duration),gone:0,last:null,follow:a,from:t.live,goal:i==="stone"?0:1,step:s,done:R},m=!0,C()})},front(o,r,i){const l=f.clientWidth,a=f.clientHeight,n=Math.max(Math.hypot(o,r),Math.hypot(l-o,r),Math.hypot(o,a-r),Math.hypot(l-o,a-r));return Math.max(0,(re(i)*1.32-.04+.03)*n)},get time(){return x.now},get options(){return{...t}},get webgl(){return!!c.gpu},get quality(){return T.quality},stop(){A||(A=!0,M.stop(),X(),f.removeEventListener("webglcontextlost",y.drop),c.stop(),_.stop(),D.stop())}};return Q}export{oe as SWEEP,Oe as carve,Ge as pace};
