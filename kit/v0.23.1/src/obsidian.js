import{FIELD_HEAD as ce,PRINT_GLSL as se,STOPS as Q,STOPS_LINEAR as le,THEMES as C,fieldUniforms as me,hexLin as he,engine as ge,quad as pe,stopsFrom as ve,target as W,texture as ee,toSrgb as H}from"./field.js";const{takeContext:de,canvasBackground:be,easing:we,slowMachine:xe,sizeCanvas:Te,num:te,same:oe,defaulted:Ee,hook:Fe,frameClock:ke,gpuResources:Re,hosted:Se}=ge,re={density:.39,speed:.57,brightness:.88,fps:30},Ae=.8,ye=11,De=.5,Pe=.5,N={theme:"dark",colors:Q,scale:1,calm:.14,dim:1,clock:null,paused:!1,onFrame:null,onDrawn:null,adapt:!0},ie=`${ce}
uniform vec2 uGrow;
vec4 F(vec2 uv) {
vec4 w = fieldAt(uv);
return vec4(w.rgb, clamp(w.a * uInk, 0.0, 1.0));
}
`,z={height:`#define FIELD_INK_ONLY
${ie}
void main() {
float v = F((vUv - 0.5) * uGrow + 0.5).a * 65535.0, hi = floor(v / 256.0);
gl_FragColor = vec4(hi / 255.0, (v - hi * 256.0) / 255.0, 0.0, 1.0);
}`,colour:`${ie}
void main() { gl_FragColor = vec4(clamp(F(vUv).rgb, 0.0, 1.0), 1.0); }`},ue=Object.keys(z),ne=[...ue,"light"],Ue=`precision highp float;
varying vec2 vUv;
uniform sampler2D uHeight;
uniform sampler2D uColour;
uniform vec2 uHeightSize;
uniform vec2 uGrow;
uniform vec2 uAspect;
uniform vec3 uP;
uniform vec3 uTint;
uniform float uTintMix;
vec4 bs(float f) { float g = 1.0 - f; return vec4(g * g * g, 3.0 * f * f * f - 6.0 * f * f + 4.0, 3.0 * g * g * g - 6.0 * g * g + 4.0, f * f * f) / 6.0; }
float height(vec2 ij) { vec4 t = texture2D(uHeight, (ij + 0.5) / uHeightSize); return (t.r * 65280.0 + t.g * 255.0) / 65535.0; }
float high(vec2 uv) {
vec2 q = ((uv - 0.5) / uGrow + 0.5) * uHeightSize - 0.5, i = floor(q), f = q - i;
vec4 wx = bs(f.x), wy = bs(f.y);
float a = 0.0;
for (int m = 0; m < 4; m++) for (int n = 0; n < 4; n++) a += wx[m] * wy[n] * height(i + vec2(float(m), float(n)) - 1.0);
return a;
}
void main() {
float e = 0.004, a = high(vUv);
if (a <= 0.0) { gl_FragColor = vec4(0.0); return; }
vec2 g = vec2(high(vUv + vec2(e / uAspect.x, 0.0)) - a, high(vUv + vec2(0.0, e)) - a) / e * uP.x * 0.05;
vec3 n = normalize(vec3(-g, 1.0)), c = vec3(0.0);
for (int k = 0; k < 3; k++) {
vec3 H = normalize(normalize(vec3(-0.5 + (float(k) - 1.0) * uP.z * 0.3, 0.6, 0.6)) + vec3(0.0, 0.0, 1.0));
float s = max(pow(max(dot(n, H), 0.0), uP.y) - pow(H.z, uP.y), 0.0) * 2.5;
if (k == 0) c.r = s; else if (k == 1) c.g = s; else c.b = s;
}
c *= mix(vec3(1.0), texture2D(uColour, vUv).rgb * 1.5, 0.55) * smoothstep(0.0, 0.12, a);
c = mix(c, uTint / max(uTint.r, max(uTint.g, max(uTint.b, 1e-4))) * max(c.r, max(c.g, c.b)), min(1.0, uTintMix * 1.25));
float top = max(c.r, max(c.g, c.b));
gl_FragColor = vec4(clamp(c / max(top, 1e-4), 0.0, 1.0), pow(clamp(top, 0.0, 1.0), 1.0 / 2.2));
}`,Ie=`precision highp float;
varying vec2 vUv;
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uSamples;
uniform float uBright;
uniform float uCalm;
uniform float uDim;
uniform float uGain;
uniform float uLight;
uniform vec3 uPaper;
uniform vec3 uGround;
${se}
vec3 at(vec2 uv) {
vec4 t = texture2D(uScene, uv);
if (t.a == 0.0 && uLight < 0.5) return uGround;
vec3 c = t.rgb;
float calm = uCalm > 0.0 ? 1.0 - smoothstep(1.0 - uCalm, 1.0, uv.y) : 1.0;
float a = clamp(pow(t.a, 2.2) * uBright * calm, 0.0, 1.0);
vec3 col;
if (uLight > 0.5) {
col = printed(c, min(pow(clamp(a * uGain, 0.0, 1.0), 0.6) * uDim, 1.0), uPaper, 1.0);
} else {
col = min(min(c * uGain, vec3(1.0)) * a * pow(uDim, 2.2) + uPaper, vec3(1.0));
}
return toSrgb(col);
}
void main() {
if (uSamples < 0.5) { gl_FragColor = vec4(at(vUv), 1.0); return; }
vec2 q = vUv * uRes - 0.5, b = floor(q), f = q - b, lo = vec2(0.5), hi = uRes - 0.5;
vec3 c = mix(mix(at(clamp(b + 0.5, lo, hi) / uRes), at(clamp(b + vec2(1.5, 0.5), lo, hi) / uRes), f.x),
mix(at(clamp(b + vec2(0.5, 1.5), lo, hi) / uRes), at(clamp(b + 1.5, lo, hi) / uRes), f.x), f.y);
gl_FragColor = vec4(c, 1.0);
}`,Me=1.4,B=40,ae=[z.height,z.colour,Ue,Ie];function _e(w,R={}){R=R||{};const f=R[Se]||null;let u={...N},x=C.dark,D=le,T=he(x.background);const O=f?null:de(w,{antialias:!1,alpha:!1,depth:!1,powerPreference:"low-power"}),e=f?f.gl:O.gl,fe=f?f.paint:be(w),d=we(),{tint:s,dim:P}=d,S=f?f.slow:xe(e),q=([t,o,r,n])=>{const i={height:t,colour:o,light:r,screen:n,buffer:pe(e),max:e.getParameter(e.MAX_TEXTURE_SIZE),grow:1.02};for(const a of ne)Object.assign(i[a],{texture:ee(e,a!=="height"),fbo:e.createFramebuffer(),w:0,h:0,drawn:null,n:0});return f&&(i.out={texture:ee(e),fbo:e.createFramebuffer(),w:0,h:0}),i},X=t=>{for(const o of["height","colour","light","screen"])e.deleteProgram(t[o].p);for(const o of ne)e.deleteTexture(t[o].texture),e.deleteFramebuffer(t[o].fbo);t.out&&(e.deleteTexture(t.out.texture),e.deleteFramebuffer(t.out.fbo)),e.deleteBuffer(t.buffer)},l=f?f.adopt(ae,q,X,()=>E()):Re(w,O,"obsidian",q,X,()=>E(),()=>ae.map(t=>[t])),U=t=>te(u[t],0,re[t]);function j(t,o=!1){t=Ee(t,N);const r={...u,...t},n={scale:.01,dim:0,calm:0};for(const a in n)r[a]=te(r[a],n[a],N[a]);Number.isFinite(r.fps)?r.fps=Math.max(1,r.fps):delete r.fps;const i=a=>oe(r[a],u[a])&&(a!=="dim"||d.dimIs(u.dim));!o&&Object.keys(t).every(i)||(u=r,x=C[u.theme]||C.dark,(o||"background"in t||"theme"in t)&&(T=fe(u.background,x)),(o||"colors"in t)&&(D=ve(Array.isArray(u.colors)&&u.colors.length?u.colors:Q)),"dim"in t&&d.dimAt(u.dim),E())}let $={w:1,h:1};function Y(){const{dpr:t,w:o,h:r,changed:n}=f?f.size():Te(w,S.fine);$={w:o,h:r},n&&E();const i=l.gpu;if(!i)return;const a=f&&f.samples;if(i.out){const h=a?a.w:o,k=a?a.h:r;(i.out.w!==h||i.out.h!==k)&&(i.out.w=h,i.out.h=k,W(e,i.out.texture,i.out.fbo,h,k))}const F=Math.min(1,Math.max(.05,Pe*2*S.fine/t))*(a?.5:1),c=Math.max(2,Math.ceil(o*F)),v=Math.max(2,Math.ceil(r*F));I(i,i.light,c,v),I(i,i.height,c,v),I(i,i.colour,Math.ceil(c/12),Math.ceil(v/12))}function I(t,o,r,n){r=Math.max(2,Math.min(t.max,r)),n=Math.max(2,Math.min(t.max,n)),!(o.w===r&&o.h===n)&&(o.w=r,o.h=n,o.drawn=null,W(e,o.texture,o.fbo,r,n),E())}const K=(t,o)=>t.drawn&&oe(t.drawn,o)?!1:(t.drawn=o,t.n++,!0);let M=!1;function V(t){const o=l.gpu;if(!o)return;const{w:r,h:n}=$,i=f&&f.samples,a=i?i.uv:[1,1];if(e.bindBuffer(e.ARRAY_BUFFER,o.buffer),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),M=P.value===0,!M){const v={t,w:r,h:n,stops:D,tint:s,density:U("density"),scale:u.scale,ink:x.ink},h=o.grow,k={height:[t,r/n,v.density,u.scale,x.ink,h,o.height.w,o.height.h],colour:[t,r/n,D,s.rgb[0],s.rgb[1],s.rgb[2],s.mix,v.density,u.scale,o.colour.w,o.colour.h]};for(const J of ue){const b=o[J],G=b.u;K(b,k[J])&&(e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),e.viewport(0,0,b.w,b.h),e.useProgram(b.p),e.uniform2f(G.uUvScale,1,1),me(e,G,v),e.uniform2f(G.uGrow,h,h),e.drawArrays(e.TRIANGLE_STRIP,0,4))}const p=o.light,g=p.u;K(p,[o.height.n,o.colour.n,p.w,p.h,r/n,s.rgb[0],s.rgb[1],s.rgb[2],s.mix])&&(e.bindFramebuffer(e.FRAMEBUFFER,p.fbo),e.viewport(0,0,p.w,p.h),e.useProgram(p.p),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,o.colour.texture),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,o.height.texture),e.uniform1i(g.uHeight,0),e.uniform1i(g.uColour,1),e.uniform2f(g.uUvScale,1,1),e.uniform2f(g.uHeightSize,o.height.w,o.height.h),e.uniform2f(g.uGrow,h,h),e.uniform2f(g.uAspect,r/n,1),e.uniform3f(g.uP,Ae,ye,De),e.uniform3fv(g.uTint,s.rgb),e.uniform1f(g.uTintMix,s.mix),e.drawArrays(e.TRIANGLE_STRIP,0,4))}const F=o.screen,c=F.u;e.bindFramebuffer(e.FRAMEBUFFER,o.out?o.out.fbo:null),e.viewport(0,0,i?i.w:r,i?i.h:n),e.useProgram(F.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,o.light.texture),e.uniform1i(c.uScene,0),e.uniform2f(c.uUvScale,a[0],a[1]),e.uniform2f(c.uRes,r,n),e.uniform1f(c.uSamples,i?1:0),e.uniform1f(c.uBright,Math.pow(Math.min(1,U("brightness")),2.2)),e.uniform1f(c.uCalm,u.calm),e.uniform1f(c.uDim,P.value),e.uniform1f(c.uGain,Me),e.uniform1f(c.uLight,u.theme==="light"?1:0),e.uniform3fv(c.uPaper,T),e.uniform3f(c.uGround,H(T[0]),H(T[1]),H(T[2])),e.drawArrays(e.TRIANGLE_STRIP,0,4),typeof u.onDrawn=="function"&&Fe(u.onDrawn,y)}let A=B,L=-1/0,m=null;function E(){m&&m.touch()}j(R,!0),l.make();const Z={options:()=>u,slow:S,eased:d,resize:Y,render:V,api:null,start:B,speed:()=>U("speed"),moment(t,o){const r=u.fps||re.fps;return o-L>=900/r&&(L=o,A=t),A},still:()=>M&&P.value===0,onGpu:()=>!!l.gpu};let _=0;m=f?{touch(){},wake(){},draw(t){Y(),_=t,V(t)},seek(t){_=t},get last(){return _},flowed:B,stop(){}}:ke(w,Z);const y={set(t){j(t||{})},setTint(t,o){d.tintTo(t,o),m.wake()},setDim(t){const o=d.dimTo(t);o!==null&&(u.dim=o),m.wake()},frame(t){Number.isFinite(t)&&(l.ready(),m.draw(t))},get time(){return m.last||A},at(t){Number.isFinite(t)&&(A=t,L=performance.now(),m.seek(t))},get options(){return{...u}},get webgl(){return!!l.gpu},get quality(){return S.quality},stop(){m.stop(),l.stop()}};return Z.api=y,f&&Object.defineProperty(y,"picture",{get:()=>l.gpu?l.gpu.out.texture:null}),y}export{re as OBSIDIAN,_e as obsidian};
