import{FIELD_HEAD as se,PRINT_GLSL as fe,RAMP as L,STOPS as V,STOPS_LINEAR as ce,THEMES as F,fieldUniforms as me,hexLin as Q,engine as pe,quad as de,stopsFrom as he,target as Z,texture as I}from"./field.js";const{takeContext:ge,canvasBackground:ve,easing:we,slowMachine:be,sizeCanvas:xe,num:ee,same:ye,defaulted:Ee,hook:Se,frameClock:Te,gpuResources:Ae,hosted:ke}=pe,Fe=9,T={theme:"dark",colors:V,density:1,gain:1.4,saturation:1,speed:1,scale:1,cell:Fe,calm:.14,dim:1,ramp:L,font:"JetBrains Mono",fps:30,clock:null,paused:!1,field:!0,transparent:!1,onFrame:null,onDrawn:null,adapt:!0},Pe={off:0,covering:1,revealing:2,covered:3},te=`${se}uniform float uCalm;
void main() {
vec4 wave = fieldAt(vUv);
float calm = uCalm > 0.0 ? 1.0 - smoothstep(1.0 - uCalm, 1.0, vUv.y) : 1.0;
gl_FragColor = vec4(wave.rgb * calm, clamp(wave.a * calm * uInk, 0.0, 1.0));
}`,oe=`precision highp float;
varying vec2 vUv;
uniform sampler2D uScene;
uniform vec2 uGrid;
uniform vec2 uResolution;
uniform sampler2D uGlyphs;
uniform float uCount;
uniform float uCell;
uniform float uSaturation;
uniform float uGain;
uniform float uDim;
uniform float uLight;
uniform vec3 uPaper;
uniform float uMaskMode;
uniform float uOpaque;
uniform float uProgress;
${fe}float hash12(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
`,ae=`vec2 cell = floor(px / uCell);
vec4 texel = texture2D(uScene, (cell + 0.5) / uGrid);
vec3 c = texel.rgb;
float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
float w = texel.a;
float idx = floor(clamp(w * uGain, 0.0, 0.999) * uCount);
vec2 local = fract(px / uCell);
float glyph = texture2D(uGlyphs, vec2((idx + local.x) / uCount, local.y)).r;
vec3 col = min(mix(vec3(l), c, uSaturation) * uGain * glyph, vec3(1.0)) * pow(uDim, 2.2);
if (uLight > 0.5) {
col = printed(c, min(pow(clamp(w * uGain, 0.0, 1.0) * glyph, 0.6) * uDim, 1.0), uPaper, uSaturation);
} else {
col = min(col + uPaper, vec3(1.0));
}
`,re=`${oe}void main() {
vec2 px = vUv * uResolution;
${ae}float alpha = 1.0;
if (uMaskMode > 0.5) {
float d = hash12(cell);
float covered = uMaskMode < 1.5 ? step(d, uProgress) : uMaskMode < 2.5 ? step(uProgress, d) : 1.0;
if (uOpaque > 0.5) col = mix(uPaper, col, covered);
else { alpha = covered; col *= covered; }
}
gl_FragColor = vec4(toSrgb(col), alpha);
}`;function Ce(E,m={}){m=m||{};const u=m[ke]||null;let o={...T},g=F.dark,G=ce,M=Q(g.background),v=g.weight,P=!1,p=null;const w=()=>{p&&p.touch()},U=u?null:ge(E,{antialias:!1,alpha:!!m.transparent,premultipliedAlpha:!0,depth:!1,powerPreference:"low-power"}),{gl:e,alpha:B}=u?{gl:u.gl,alpha:!1}:U,N=!!m.transparent&&B;m.transparent&&!B&&console.warn("@atem-lab/kit: this canvas had an ASCII backdrop without `transparent` before; it stays opaque.");const ne=u?(t,a)=>Q(a.background):ve(E,N),b=we(),{tint:le,dim:R}=b,A=be(e),S=document.createElement("canvas");function z(){S.width=64*o.ramp.length,S.height=64;const a=S.getContext("2d");a.fillStyle="#000",a.fillRect(0,0,S.width,64),a.fillStyle="#fff",a.font=`${v} ${64*.8}px "${o.font}", monospace`,a.textAlign="center",a.textBaseline="middle";for(let n=0;n<o.ramp.length;n++)a.fillText(o.ramp[n],n*64+64/2,64/2+64*.04);O()}function O(){const t=f&&f.gpu;t&&(e.bindTexture(e.TEXTURE_2D,t.atlas),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,S),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),w())}function ie(){if(!document.fonts)return;const t=o.font,a=v;document.fonts.load(`${a} 48px "${t}"`).then(()=>{!P&&o.font===t&&v===a&&z()},()=>{})}let f=null;const $=([t,a,n])=>{const i={field:t,glyphs:a,samples:n,buffer:de(e),atlas:I(e),target:I(e,!1),fbo:e.createFramebuffer()};return u&&(i.out={texture:I(e),fbo:e.createFramebuffer(),w:0,h:0}),i},q=t=>{e.deleteProgram(t.field.p),e.deleteProgram(t.glyphs.p),t.samples&&e.deleteProgram(t.samples.p),e.deleteBuffer(t.buffer),e.deleteTexture(t.atlas),e.deleteTexture(t.target),e.deleteFramebuffer(t.fbo),t.out&&(e.deleteTexture(t.out.texture),e.deleteFramebuffer(t.out.fbo))},H=()=>{d=h=x=0,O(),w()},X=u?[te,re,u.samplesShader(oe,ae)]:[te,re];f=u?u.adopt(X,$,q,H):Ae(E,U,"the ASCII backdrop",$,q,H,()=>X.map(t=>[t]));function Y(t,a=!1){t=Ee(t,T);const n={fps:1,scale:.01,cell:2,speed:0,density:0,dim:0,gain:0,saturation:0,calm:0},i=r=>ye(r in n?ee(t[r],n[r],T[r]):t[r],o[r])&&(r!=="dim"||b.dimIs(o.dim));if(!a&&Object.keys(t).every(i))return;const s=o;o={...o,...t};for(const r in n)o[r]=ee(o[r],n[r],T[r]);o.ink!=null&&!Number.isFinite(o.ink)&&(o.ink=void 0),o.weight!=null&&!Number.isFinite(o.weight)&&(o.weight=void 0),(typeof o.ramp!="string"||!o.ramp.length)&&(o.ramp=L),(typeof o.font!="string"||!o.font)&&(o.font=T.font),g=F[o.theme]||F.dark,(a||"background"in t||"theme"in t)&&(M=ne(o.background,g)),(a||"colors"in t)&&(G=he(Array.isArray(o.colors)&&o.colors.length?o.colors:V));const c=o.weight||g.weight;if(a||c!==v||o.ramp!==s.ramp||o.font!==s.font){const r=a||c!==v||o.font!==s.font;v=c,z(),r&&ie()}"dim"in t&&b.dimAt(o.dim),w()}let d=0,h=0,x=0,K={w:1,h:1};const ue=()=>Math.max(1,o.cell*A.fine);function j(){const{w:t,h:a,changed:n}=u?u.size():xe(E,A.fine);K={w:t,h:a},n&&w();const i=f.gpu;if(!i)return;if(i.out){const l=u.samples,_=l?l.w:t,D=l?l.h:a;(i.out.w!==_||i.out.h!==D)&&(i.out.w=_,i.out.h=D,Z(e,i.out.texture,i.out.fbo,_,D))}const s=ue(),c=Math.ceil(t/s),r=Math.ceil(a/s);(c!==d||r!==h||s!==x)&&(d=c,h=r,x=s,Z(e,i.target,i.fbo,d,h),w())}const y={mode:0,progress:0};let C=!1;function W(t){const a=f.gpu;if(!a)return;const{field:n}=a,{w:i,h:s}=K,c=o.theme==="light";e.bindBuffer(e.ARRAY_BUFFER,a.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),C=R.value===0,C||(e.bindFramebuffer(e.FRAMEBUFFER,a.fbo),e.viewport(0,0,d,h),e.useProgram(n.p),e.uniform2f(n.u.uUvScale,d*x/i,h*x/s),me(e,n.u,{t,w:i,h:s,stops:G,tint:le,density:o.density,scale:o.scale,ink:o.ink??g.ink}),e.uniform1f(n.u.uCalm,o.calm),o.field?e.drawArrays(e.TRIANGLE_STRIP,0,4):(e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT))),e.bindFramebuffer(e.FRAMEBUFFER,a.out?a.out.fbo:null);const r=u&&u.samples,l=r?a.samples:a.glyphs;e.viewport(0,0,r?r.w:i,r?r.h:s),e.useProgram(l.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,a.target),e.uniform1i(l.u.uScene,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,a.atlas),e.uniform1i(l.u.uGlyphs,1),e.uniform2f(l.u.uUvScale,r?r.uv[0]:1,r?r.uv[1]:1),e.uniform2f(l.u.uGrid,d,h),e.uniform2f(l.u.uResolution,i,s),e.uniform1f(l.u.uCount,o.ramp.length),e.uniform1f(l.u.uCell,x),e.uniform1f(l.u.uSaturation,o.saturation),e.uniform1f(l.u.uGain,o.gain),e.uniform1f(l.u.uDim,R.value),e.uniform1f(l.u.uLight,c?1:0),e.uniform3fv(l.u.uPaper,M),e.uniform1f(l.u.uMaskMode,y.mode),e.uniform1f(l.u.uOpaque,N?0:1),e.uniform1f(l.u.uProgress,y.progress),e.drawArrays(e.TRIANGLE_STRIP,0,4),typeof o.onDrawn=="function"&&Se(o.onDrawn,k)}Y(m,!0),f.make();const J={options:()=>o,slow:A,eased:b,resize:j,render:W,api:null,start:0,speed:()=>o.speed,moment:t=>Math.floor(t*o.fps)/o.fps,still:()=>C&&R.value===0,onGpu:()=>!!f.gpu};p=u?{touch(){},wake(){},draw(t){j(),W(t)},last:0,flowed:0,stop(){}}:Te(E,J);const k={set(t){Y(t||{})},setTint(t,a){b.tintTo(t,a),p.wake()},setDim(t){const a=b.dimTo(t);a!==null&&(o.dim=a),p.wake()},frame(t){Number.isFinite(t)&&(f.ready(),p.draw(t))},setMask(t,a=0){const n=Pe[t]??0;a=Number.isFinite(a)?a:0,(n!==y.mode||a!==y.progress)&&(y.mode=n,y.progress=a,w())},get options(){return{...o}},get webgl(){return!!f.gpu},get quality(){return A.quality},stop(){P||(P=!0,p.stop(),f.stop())}};return J.api=k,u&&Object.defineProperty(k,"picture",{get:()=>f.gpu?f.gpu.out.texture:null}),k}export{Fe as CELL,T as DEFAULTS,Pe as MASK_MODES,L as RAMP,F as THEMES,Ce as ascii};
