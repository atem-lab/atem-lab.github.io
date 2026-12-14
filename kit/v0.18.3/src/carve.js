import{obsidian as fe}from"./obsidian.js";import{ascii as ce}from"./ascii.js";import{PRINT_GLSL as pe,RAMP as ee,THEMES as H,engine as he,quad as de,target as me,texture as te}from"./field.js";const{takeContext:ge,canvasBackground:ve,easing:xe,slowMachine:be,sizeCanvas:ye,cssBox:Ee,num:R,same:Te,defaulted:we,hook:Ae,frameLoop:Me,gpuResources:ke,hosted:oe}=he;function Fe(f){const b=[];return{gl:f,samples:null,samplesShader:(t,p)=>`${t}vec3 at(vec2 px) {
${p}return toSrgb(col);
}
void main() {
vec2 q = vUv * uResolution - 0.5, b = floor(q), f = q - b, lo = vec2(0.5), hi = uResolution - 0.5;
gl_FragColor = vec4(mix(mix(at(clamp(b + 0.5, lo, hi)), at(clamp(b + vec2(1.5, 0.5), lo, hi)), f.x),
mix(at(clamp(b + vec2(0.5, 1.5), lo, hi)), at(clamp(b + 1.5, lo, hi)), f.x), f.y), 1.0);
}`,adopt(t,p,g,e=()=>{}){const T={sources:t,gpu:null,build:p,free:g,built:e};return b.push(T),{get gpu(){return T.gpu},get pending(){return!1},make(){},ready:()=>!!T.gpu,stop(){}}},shaders:()=>b.flatMap(t=>t.sources.map(p=>[p])),build(t){let p=0;for(const g of b)g.gpu=g.build(t.slice(p,p+=g.sources.length)),g.built(g.gpu)},free(){for(const t of b)t.gpu&&t.free(t.gpu),t.gpu=null},drop(){for(const t of b)t.gpu=null}}}const y={theme:"dark",cell:9,live:1,face:"glyphs",start:40,dim:1,paused:!1,clock:null,onFrame:null,background:void 0,field:!0,transparent:!1,adapt:!0,font:"JetBrains Mono"},Re={off:0,covering:1,revealing:2,covered:3},Se=["clock","onFrame","adapt","paused","transparent"],$={speed:.57,density:1,body:2.6,shine:1.5,low:.06,gain:1,vivid:0},Pe={speed:1.3,density:1.55,body:6,shine:1.5,low:.018,gain:1.45,vivid:1},re={duration:1.4},_e=30,De=50,ie=f=>1-Math.pow(1-Math.min(1,Math.max(0,f)),2.2),ne=`precision highp float;
uniform vec2 uRes, uGrid;
uniform float uCell, uLight;
uniform vec3 uPaper;
${pe}float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float amount(vec3 c) { float p = lum(uPaper); return uLight > 0.5 ? clamp((p - lum(c)) / max(p, 1e-3), 0.0, 1.0) : max(c.r, max(c.g, c.b)); }
`,Le=`${ne}uniform sampler2D uStone, uForms, uPrev;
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
}`,Ce=`${ne}uniform sampler2D uCells, uStone, uGlyphs;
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
vec3 carved = uLight > 0.5 ? printed(hue, g * (0.28 + 0.67 * v), paper, 1.0) : hue * g * (0.3 + 0.7 * v) * uGain;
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
}`,ae="attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }",le=f=>{const b=f*f*(3-2*f),t={};for(const p in $)t[p]=$[p]+(Pe[p]-$[p])*b;return t};function Oe(f,b={}){const t={...y},p=o=>{Object.assign(t,we(o,y)),t.theme!=="light"&&(t.theme="dark"),t.cell=R(t.cell,3,y.cell),t.live=Math.min(1,R(t.live,0,y.live)),t.face!=="stone"&&(t.face="glyphs"),t.dim=R(t.dim,0,y.dim),t.field=t.field!==!1,t.adapt=t.adapt!==!1,(typeof t.font!="string"||!t.font)&&(t.font=y.font)};p(b);const g=ge(f,{antialias:!1,alpha:!!t.transparent,depth:!1,stencil:!1,premultipliedAlpha:!0}),e=g.gl,T=!!t.transparent&&g.alpha;t.transparent&&!g.alpha&&console.warn("@atem-lab/kit: this canvas had a backdrop without `transparent` before; it stays opaque.");const j=ve(f,T),E=xe(),w=be(e);E.dimAt(t.dim);let V=j(t.background,H[t.theme]);const A={mode:0,progress:0},v=Fe(e);let W={w:1,h:1,dpr:1,changed:!1},M=!1;v.size=()=>W;const S=fe(null,{theme:t.theme,paused:!0,adapt:!1,[oe]:v}),P=ce(null,{theme:t.theme,paused:!0,adapt:!1,[oe]:v}),h=ke(f,g,"carve",([o,r,...i])=>{const a={cells:o,show:r,buffer:de(e),glyphs:te(e),grid:[0,1].map(()=>({t:te(e,!1),f:e.createFramebuffer()})),gw:0,gh:0,cur:0,fresh:!0};return v.build(i),a},o=>{for(const r of[o.cells,o.show])e.deleteProgram(r.p);e.deleteBuffer(o.buffer),e.deleteTexture(o.glyphs);for(const r of o.grid)e.deleteTexture(r.t),e.deleteFramebuffer(r.f);v.free()},()=>{X(),d=D=!0,B&&B.wake()},()=>[[Le,ae],[Ce,ae],...v.shaders()]);f.addEventListener("webglcontextlost",v.drop);function X(){const o=h.gpu;if(!o)return;const r=64,i=document.createElement("canvas");i.width=r*ee.length,i.height=r;const a=i.getContext("2d");a.fillStyle="#fff",a.font=`${K()} ${r*.78}px "${t.font}", monospace`,a.textAlign="center",a.textBaseline="middle",[...ee].forEach((n,l)=>a.fillText(n,l*r+r/2,r/2+2)),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.bindTexture(e.TEXTURE_2D,o.glyphs),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i)}const K=()=>t.theme==="light"?H.light.weight:600;function z(){if(!document.fonts)return;const o=t.font;document.fonts.load(`${K()} 40px "${o}"`).then(()=>{!M&&t.font===o&&X()},()=>{})}z();let s=null,C=0;function Y(o,r){W=ye(f,w.fine);const i=h.gpu;if(!i)return;const a=le(t.live),n=f.width,l=f.height,u=n/Math.max(1,Ee(f).w),m=Math.max(1,Math.round(t.cell*u)),c=Math.ceil(n/m),x=Math.ceil(l/m),I=L=>{e.uniform2f(L.uRes,n,l),e.uniform2f(L.uGrid,c,x),e.uniform1f(L.uCell,m),e.uniform1f(L.uLight,t.theme==="light"?1:0),e.uniform3fv(L.uPaper,V)},F=!s&&t.face==="glyphs";(t.field||t.face==="stone"||s)&&(r||o!==i.at||n!==i.w||l!==i.h||c!==i.gw||x!==i.gh||F!==i.samples)&&(i.at=o,i.w=n,i.h=l,i.samples=F,v.samples=F?{w:c*4,h:x*4,uv:[c*m/n,x*m/l]}:null,se(i,o,a,c,x,I)),e.bindBuffer(e.ARRAY_BUFFER,i.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),ue(i,a,n,l,I)}function se(o,r,i,a,n,l){if(P.set({density:i.density}),S.frame(r),P.frame(r),a!==o.gw||n!==o.gh){o.gw=a,o.gh=n,o.fresh=!0;for(const x of o.grid)me(e,x.t,x.f,a,n)}e.bindBuffer(e.ARRAY_BUFFER,o.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const u=1-o.cur,m=o.cells,c=m.u;e.bindFramebuffer(e.FRAMEBUFFER,o.grid[u].f),e.viewport(0,0,a,n),e.useProgram(m.p),l(c),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,S.picture),e.uniform1i(c.uStone,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,P.picture),e.uniform1i(c.uForms,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,o.grid[o.cur].t),e.uniform1i(c.uPrev,2),e.uniform1f(c.uKeep,o.fresh?0:.8),e.uniform1f(c.uBody,i.body),e.uniform1f(c.uShine,i.shine),e.uniform1f(c.uVivid,i.vivid),e.uniform1f(c.uSamples,v.samples?1:0),e.drawArrays(e.TRIANGLE_STRIP,0,4),o.fresh=!1,o.cur=u}function ue(o,r,i,a,n){const l=o.show,u=l.u,m=s?s.origin:[.5,.5];e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,i,a),e.useProgram(l.p),n(u),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,o.grid[o.cur].t),e.uniform1i(u.uCells,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,S.picture),e.uniform1i(u.uStone,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,o.glyphs),e.uniform1i(u.uGlyphs,2),e.uniform1f(u.uMode,s?1:t.face==="stone"?2:0),e.uniform1f(u.uProg,C),e.uniform1f(u.uInv,s&&s.to==="stone"?1:0),e.uniform2f(u.uOrigin,m[0],m[1]),e.uniform1f(u.uLow,r.low),e.uniform1f(u.uGain,r.gain),e.uniform1f(u.uDim,E.dim.value),e.uniform1f(u.uField,t.field?1:0),e.uniform1f(u.uMaskMode,A.mode),e.uniform1f(u.uProgress,A.progress),e.uniform1f(u.uOpaque,T?0:1),e.drawArrays(e.TRIANGLE_STRIP,0,4)}let U=performance.now(),_=R(t.start,0,y.start),N=_,J=-1/0,k=_,d=!0,D=!0,q=!1;const B=Me(f,o=>{if(M)return!1;const r=o-U,i=Math.min(250,r);if(U=o,w.measure(r,t)&&(d=D=!0),typeof t.onFrame=="function"&&Ae(t.onFrame,Z,i),M)return!1;if(s&&!h.gpu&&!h.pending&&O(!0),s&&h.gpu){s.last!==null&&(s.gone+=Math.min(De,o-s.last)),s.last=o;const l=Math.min(1,s.gone/1e3/s.duration);C=ie(l),s.follow&&(t.live=s.from+(s.goal-s.from)*C),d=!0,l>=1?O():s.step(l)}E.step(o)&&(d=!0),t.paused||(_+=i/1e3*le(t.live).speed),o-J>=900/_e&&(J=o,N=_);const a=typeof t.clock=="function"?t.clock():NaN,n=t.paused?k:Number.isFinite(a)?a:N;return(d||n!==k)&&w.may(o)&&(k=n,d=!1,Y(n,D),D=!1,w.drawn(o,!!h.gpu)),M||s||d||E.moving||!t.paused||typeof t.onFrame=="function"?!0:(q=!0,!1)},()=>{d=!0,Q()});function Q(){q&&(q=!1,U=performance.now(),E.from(U),w.rested())}const G=()=>{Q(),B.wake()};h.make();function O(o=!1){const r=s;r&&(s=null,t.face=r.to,o&&r.follow&&(t.live=r.goal),r.step(1),r.done())}const Z={set(o){const{fresh:r,...i}=o||{},a={...t};p(i);const n=Object.keys(i).filter(l=>l in y&&!Te(t[l],a[l]));"start"in i&&(_=N=k=R(t.start,0,y.start)),r&&h.gpu&&(h.gpu.fresh=!0),t.theme!==a.theme&&(S.set({theme:t.theme}),P.set({theme:t.theme})),(t.font!==a.font||t.theme!==a.theme)&&(X(),z()),(n.includes("theme")||n.includes("background"))&&(V=j(t.background,H[t.theme])),"dim"in i&&!E.dimIs(t.dim)&&(E.dimAt(t.dim),d=!0),("start"in i||r||n.some(l=>l!=="dim"&&!Se.includes(l)))&&(d=D=!0),(n.length||d)&&G()},setMask(o,r=0){const i=Re[o]??0;r=Number.isFinite(r)?r:0,(i!==A.mode||r!==A.progress)&&(A.mode=i,A.progress=r,d=!0,G())},setDim(o){const r=E.dimTo(o);r!==null&&(t.dim=r),G()},frame(o){Number.isFinite(o)&&(h.ready(),k=o,d=!1,Y(o,!0))},sweep({x:o,y:r,to:i="glyphs",duration:a=re.duration,follow:n=!0,step:l}={}){O();const u=typeof l=="function"?l:()=>{};i=i==="stone"?"stone":"glyphs";const m=Math.max(1,f.clientWidth),c=Math.max(1,f.clientHeight),x=Number.isFinite(o)?o:m/2,I=Number.isFinite(r)?r:c/2;return new Promise(F=>{if(!h.gpu&&!h.pending){t.face=i,n&&(t.live=i==="stone"?0:1),u(1),F();return}C=0,s={origin:[x/m,1-I/c],to:i,duration:R(a,.05,re.duration),gone:0,last:null,follow:n,from:t.live,goal:i==="stone"?0:1,step:u,done:F},d=!0,G()})},front(o,r,i){const a=f.clientWidth,n=f.clientHeight,l=Math.max(Math.hypot(o,r),Math.hypot(a-o,r),Math.hypot(o,n-r),Math.hypot(a-o,n-r));return Math.max(0,(ie(i)*1.32-.04+.03)*l)},get time(){return k},get options(){return{...t}},get webgl(){return!!h.gpu},get quality(){return w.quality},stop(){M||(M=!0,B.stop(),O(),f.removeEventListener("webglcontextlost",v.drop),h.stop(),S.stop(),P.stop())}};return Z}export{re as SWEEP,Oe as carve};
