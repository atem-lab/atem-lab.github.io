import{obsidian as le}from"./obsidian.js";import{ascii as se}from"./ascii.js";import{PRINT_GLSL as ue,RAMP as Q,THEMES as H,engine as fe,quad as ce,target as pe,texture as Z}from"./field.js";const{takeContext:de,canvasBackground:he,easing:me,slowMachine:ge,sizeCanvas:ve,cssBox:xe,num:S,same:be,defaulted:ye,hook:we,frameLoop:Ee,timeline:Te,gpuResources:Ae,hosted:ee}=fe;function Fe(f){const y=[];return{gl:f,samples:null,samplesShader:(t,p)=>`${t}vec3 at(vec2 px) {
${p}return toSrgb(col);
}
void main() {
vec2 q = vUv * uResolution - 0.5, b = floor(q), f = q - b, lo = vec2(0.5), hi = uResolution - 0.5;
gl_FragColor = vec4(mix(mix(at(clamp(b + 0.5, lo, hi)), at(clamp(b + vec2(1.5, 0.5), lo, hi)), f.x),
mix(at(clamp(b + vec2(0.5, 1.5), lo, hi)), at(clamp(b + 1.5, lo, hi)), f.x), f.y), 1.0);
}`,adopt(t,p,v,e=()=>{}){const T={sources:t,gpu:null,build:p,free:v,built:e};return y.push(T),{get gpu(){return T.gpu},get pending(){return!1},make(){},ready:()=>!!T.gpu,stop(){}}},shaders:()=>y.flatMap(t=>t.sources.map(p=>[p])),build(t){let p=0;for(const v of y)v.gpu=v.build(t.slice(p,p+=v.sources.length)),v.built(v.gpu)},free(){for(const t of y)t.gpu&&t.free(t.gpu),t.gpu=null},drop(){for(const t of y)t.gpu=null}}}const w={theme:"dark",cell:9,live:1,face:"glyphs",start:40,dim:1,paused:!1,clock:null,onFrame:null,background:void 0,field:!0,transparent:!1,adapt:!0,font:"JetBrains Mono"},Me={off:0,covering:1,revealing:2,covered:3},Re=["clock","onFrame","adapt","paused","transparent"],N={speed:.57,density:1,body:2.6,shine:1.5,low:.06,gain:1,vivid:0},ke={speed:1.3,density:1.55,body:6,shine:1.5,low:.018,gain:1.45,vivid:1},te={duration:1.4},Se=30,Pe=50,oe=f=>1-Math.pow(1-Math.min(1,Math.max(0,f)),2.2),re=`precision highp float;
uniform vec2 uRes, uGrid;
uniform float uCell, uLight;
uniform vec3 uPaper;
${ue}float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float amount(vec3 c) { float p = lum(uPaper); return uLight > 0.5 ? clamp((p - lum(c)) / max(p, 1e-3), 0.0, 1.0) : max(c.r, max(c.g, c.b)); }
`,_e=`${re}uniform sampler2D uStone, uForms, uPrev;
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
}`,De=`${re}uniform sampler2D uCells, uStone, uGlyphs;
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
}`,ie="attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }",X=f=>{const y=f*f*(3-2*f),t={};for(const p in N)t[p]=N[p]+(ke[p]-N[p])*y;return t},Be=(f=1)=>X(f).speed;function Ge(f,y={}){const t={...w},p=o=>{Object.assign(t,ye(o,w)),t.theme!=="light"&&(t.theme="dark"),t.cell=S(t.cell,3,w.cell),t.live=Math.min(1,S(t.live,0,w.live)),t.face!=="stone"&&(t.face="glyphs"),t.dim=S(t.dim,0,w.dim),t.field=t.field!==!1,t.adapt=t.adapt!==!1,(typeof t.font!="string"||!t.font)&&(t.font=w.font)};p(y);const v=de(f,{antialias:!1,alpha:!!t.transparent,depth:!1,stencil:!1,premultipliedAlpha:!0}),e=v.gl,T=!!t.transparent&&v.alpha;t.transparent&&!v.alpha&&console.warn("@atem-lab/kit: this canvas had a backdrop without `transparent` before; it stays opaque.");const $=he(f,T),E=me(),A=ge(e);E.dimAt(t.dim);let j=$(t.background,H[t.theme]);const F={mode:0,progress:0},x=Fe(e);let V={w:1,h:1,dpr:1,changed:!1},M=!1;x.size=()=>V;const P=le(null,{theme:t.theme,paused:!0,adapt:!1,[ee]:x}),_=se(null,{theme:t.theme,paused:!0,adapt:!1,[ee]:x}),d=Ae(f,v,"carve",([o,r,...i])=>{const a={cells:o,show:r,buffer:ce(e),glyphs:Z(e),grid:[0,1].map(()=>({t:Z(e,!1),f:e.createFramebuffer()})),gw:0,gh:0,cur:0,fresh:!0};return x.build(i),a},o=>{for(const r of[o.cells,o.show])e.deleteProgram(r.p);e.deleteBuffer(o.buffer),e.deleteTexture(o.glyphs);for(const r of o.grid)e.deleteTexture(r.t),e.deleteFramebuffer(r.f);x.free()},()=>{q(),h=L=!0,R&&R.wake()},()=>[[_e,ie],[De,ie],...x.shaders()]);f.addEventListener("webglcontextlost",x.drop);function q(){const o=d.gpu;if(!o)return;const r=64,i=document.createElement("canvas");i.width=r*Q.length,i.height=r;const a=i.getContext("2d");a.fillStyle="#fff",a.font=`${W()} ${r*.78}px "${t.font}", monospace`,a.textAlign="center",a.textBaseline="middle",[...Q].forEach((n,l)=>a.fillText(n,l*r+r/2,r/2+2)),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.bindTexture(e.TEXTURE_2D,o.glyphs),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i)}const W=()=>t.theme==="light"?H.light.weight:600;function K(){if(!document.fonts)return;const o=t.font;document.fonts.load(`${W()} 40px "${o}"`).then(()=>{!M&&t.font===o&&q()},()=>{})}K();let u=null,U=0;function z(o,r){V=ve(f,A.fine);const i=d.gpu;if(!i)return;const a=X(t.live),n=f.width,l=f.height,s=n/Math.max(1,xe(f).w),m=Math.max(1,Math.round(t.cell*s)),c=Math.ceil(n/m),b=Math.ceil(l/m),I=C=>{e.uniform2f(C.uRes,n,l),e.uniform2f(C.uGrid,c,b),e.uniform1f(C.uCell,m),e.uniform1f(C.uLight,t.theme==="light"?1:0),e.uniform3fv(C.uPaper,j)},k=!u&&t.face==="glyphs";(t.field||t.face==="stone"||u)&&(r||o!==i.at||n!==i.w||l!==i.h||c!==i.gw||b!==i.gh||k!==i.samples)&&(i.at=o,i.w=n,i.h=l,i.samples=k,x.samples=k?{w:c*4,h:b*4,uv:[c*m/n,b*m/l]}:null,ne(i,o,a,c,b,I)),e.bindBuffer(e.ARRAY_BUFFER,i.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),ae(i,a,n,l,I)}function ne(o,r,i,a,n,l){if(_.set({density:i.density}),P.frame(r),_.frame(r),a!==o.gw||n!==o.gh){o.gw=a,o.gh=n,o.fresh=!0;for(const b of o.grid)pe(e,b.t,b.f,a,n)}e.bindBuffer(e.ARRAY_BUFFER,o.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const s=1-o.cur,m=o.cells,c=m.u;e.bindFramebuffer(e.FRAMEBUFFER,o.grid[s].f),e.viewport(0,0,a,n),e.useProgram(m.p),l(c),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,P.picture),e.uniform1i(c.uStone,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,_.picture),e.uniform1i(c.uForms,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,o.grid[o.cur].t),e.uniform1i(c.uPrev,2),e.uniform1f(c.uKeep,o.fresh?0:.8),e.uniform1f(c.uBody,i.body),e.uniform1f(c.uShine,i.shine),e.uniform1f(c.uVivid,i.vivid),e.uniform1f(c.uSamples,x.samples?1:0),e.drawArrays(e.TRIANGLE_STRIP,0,4),o.fresh=!1,o.cur=s}function ae(o,r,i,a,n){const l=o.show,s=l.u,m=u?u.origin:[.5,.5];e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,i,a),e.useProgram(l.p),n(s),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,o.grid[o.cur].t),e.uniform1i(s.uCells,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,P.picture),e.uniform1i(s.uStone,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,o.glyphs),e.uniform1i(s.uGlyphs,2),e.uniform1f(s.uMode,u?1:t.face==="stone"?2:0),e.uniform1f(s.uProg,U),e.uniform1f(s.uInv,u&&u.to==="stone"?1:0),e.uniform2f(s.uOrigin,m[0],m[1]),e.uniform1f(s.uLow,r.low),e.uniform1f(s.uGain,r.gain),e.uniform1f(s.uDim,E.dim.value),e.uniform1f(s.uField,t.field?1:0),e.uniform1f(s.uMaskMode,F.mode),e.uniform1f(s.uProgress,F.progress),e.uniform1f(s.uOpaque,T?0:1),e.drawArrays(e.TRIANGLE_STRIP,0,4)}let D=S(t.start,0,w.start),Y=-1/0,h=!0,L=!0;const g=Te(D,D,()=>t,()=>X(t.live).speed,E,A),R=Ee(f,o=>{if(M)return!1;B();const r=g.frame(o),i=Math.min(250,r);if(A.measure(r,t)&&(h=L=!0),typeof t.onFrame=="function"&&we(t.onFrame,J,i),M)return!1;if(u&&!d.gpu&&!d.pending&&O(!0),u&&d.gpu){u.last!==null&&(u.gone+=Math.min(Pe,o-u.last)),u.last=o;const s=Math.min(1,u.gone/1e3/u.duration);U=oe(s),u.follow&&(t.live=u.from+(u.goal-u.from)*U),h=!0,s>=1?O():u.step(s)}E.step(o)&&(h=!0),t.paused||(g.flowed+=i/1e3*X(t.live).speed),o-Y>=900/Se&&(Y=o,D=g.flowed);const a=g.outside(t),n=t.paused?g.last:Number.isFinite(a)?a:D;(h||n!==g.last)&&A.may(o)&&(g.last=n,h=!1,z(n,L),L=!1,A.drawn(o,!!d.gpu));const{away:l}=R;return M||!l&&(u||h||E.moving||!t.paused||typeof t.onFrame=="function")?!0:g.rest(l)},()=>{h=!0,B()},()=>!!(u||t.onFrame));function B(){g.over(R.away)&&(h=!0,d.gpu&&(d.gpu.fresh=!0))}const G=()=>{B(),R.wake()};d.make();function O(o=!1){const r=u;r&&(u=null,t.face=r.to,o&&r.follow&&(t.live=r.goal),r.step(1),r.done())}const J={set(o){const{fresh:r,...i}=o||{},a={...t};p(i);const n=Object.keys(i).filter(l=>l in w&&!be(t[l],a[l]));"start"in i&&(B(),g.flowed=D=g.last=S(t.start,0,w.start)),r&&d.gpu&&(d.gpu.fresh=!0),t.theme!==a.theme&&(P.set({theme:t.theme}),_.set({theme:t.theme})),(t.font!==a.font||t.theme!==a.theme)&&(q(),K()),(n.includes("theme")||n.includes("background"))&&(j=$(t.background,H[t.theme])),"dim"in i&&!E.dimIs(t.dim)&&(E.dimAt(t.dim),h=!0),("start"in i||r||n.some(l=>l!=="dim"&&!Re.includes(l)))&&(h=L=!0),(n.length||h)&&G()},setMask(o,r=0){const i=Me[o]??0;r=Number.isFinite(r)?r:0,(i!==F.mode||r!==F.progress)&&(F.mode=i,F.progress=r,h=!0,G())},setDim(o){const r=E.dimTo(o);r!==null&&(t.dim=r),G()},frame(o){Number.isFinite(o)&&(d.ready(),g.last=o,h=!1,z(o,!0))},sweep({x:o,y:r,to:i="glyphs",duration:a=te.duration,follow:n=!0,step:l}={}){O();const s=typeof l=="function"?l:()=>{};i=i==="stone"?"stone":"glyphs";const m=Math.max(1,f.clientWidth),c=Math.max(1,f.clientHeight),b=Number.isFinite(o)?o:m/2,I=Number.isFinite(r)?r:c/2;return new Promise(k=>{if(!d.gpu&&!d.pending){t.face=i,n&&(t.live=i==="stone"?0:1),s(1),k();return}U=0,u={origin:[b/m,1-I/c],to:i,duration:S(a,.05,te.duration),gone:0,last:null,follow:n,from:t.live,goal:i==="stone"?0:1,step:s,done:k},h=!0,G()})},front(o,r,i){const a=f.clientWidth,n=f.clientHeight,l=Math.max(Math.hypot(o,r),Math.hypot(a-o,r),Math.hypot(o,n-r),Math.hypot(a-o,n-r));return Math.max(0,(oe(i)*1.32-.04+.03)*l)},get time(){return g.now},get options(){return{...t}},get webgl(){return!!d.gpu},get quality(){return A.quality},stop(){M||(M=!0,R.stop(),O(),f.removeEventListener("webglcontextlost",x.drop),d.stop(),P.stop(),_.stop())}};return J}export{te as SWEEP,Ge as carve,Be as pace};
