// Salt Meridian: the picture after the picture. Scene -> feedback buffer -> composite, all on the graphics chip.
// Every solid thing writes a tag into alpha: 1 nothing, .75 machine or body, .5 the same but flipped, .25 ground, flipped.
const POST = {
  env: 0, amb: 0, fin: 0, puls: 0, kind: 0, heat: 0, mode: 0, rnd: 0, on: true,
  init() {
    const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', H = 'float h1(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}\n';
    this.U = { S: { value: null }, P: { value: null }, F: { value: null }, R: { value: new THREE.Vector2(1, 1) }, t: { value: 0 }, env: { value: 0 }, amb: { value: 0 }, kind: { value: 0 }, heat: { value: 0 }, rnd: { value: 0 }, gl: { value: new THREE.Vector3(1, 1, 1) }, gh: { value: new THREE.Vector3(1, 1, 1) }, gs: { value: 0 }, gg: { value: 1 }, fin: { value: 0 }, puls: { value: 0 }, mv: { value: new THREE.Vector4(1, 0, 0, 0) }, nk: { value: new THREE.Vector4(.5, .5, 0, 0) } };
    const M = f => new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: V, fragmentShader: 'precision highp float;varying vec2 u;uniform sampler2D S,P,F;uniform vec2 R;uniform float t,env,heat,rnd,amb,kind,fin,puls,gs,gg;uniform vec3 gl,gh;uniform vec4 mv,nk;float nz(vec2 u){if(nk.w<=0.)return 0.;vec2 d=(u-nk.xy)*vec2(R.x/R.y,1.55);return nk.w*(1.-smoothstep(nk.z*.62,nk.z*1.04,length(d)));}\n' + H + f, depthTest: false, depthWrite: false, toneMapped: false });
    // what stays behind: bodies and machines during an echo, and fire. Skipped altogether when nothing is happening
    this.fb = M(`void main(){float ee=max(max(env*.8,amb*.4),fin*.92),as=R.x/R.y;vec2 c=u-.5;c.x*=as;float a=mv.y;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*c*mv.x+mv.zw;
float Z=nz(u);if(Z>0.){vec2 d=u-nk.xy;float b=h1(vec2(floor(u.y*46.),floor(t*7.)));q-=Z*(d*.018+vec2(-d.y,d.x)*.03*sin(t*.5));vec2 np=u*vec2(3.1,4.7)+vec2(t*.05,-t*.09);q+=Z*(vec2(vn(np*2.+7.),vn(np*2.+31.))+.6*vec2(vn(np*5.+3.),vn(np*5.+19.))-.8)*.02;q.x+=Z*(b-.5)*step(.9,b)*.05;ee=max(ee,Z);}q+=vec2(sin(u.y*31.+t*1.9+rnd*9.),cos(u.x*27.-t*1.4))*.0022*ee;q.x/=as;
vec4 p=texture2D(P,q+.5),s=texture2D(S,u);float fog=smoothstep(.5,.85,s.r)*smoothstep(.08,.3,s.r-s.b)*smoothstep(.02,.12,s.r-s.g);float hull=step(.4,s.a)*step(s.a,.62),fire=smoothstep(.8,1.,s.r)*smoothstep(.1,.34,s.r-s.b)*smoothstep(.02,.12,s.r-s.g);
vec3 k=mix(p.rgb,p.gbr,.035*ee);float al=max(0.,p.a*mix(.82,.975,ee)-.004),st=max(max(hull*max(max(env,fin),.6),fire*step(.86,s.a)*min(.4,amb*.5)),fog*fin*.85);if(Z>0.){st=mix(st,.055+.1*smoothstep(.35,.7,lu(s.rgb)),Z);al=max(al,Z*.98);k=mix(k,k.brg*vec3(1.02,.96,.97),Z*.35);}gl_FragColor=vec4(mix(k,s.rgb,st),max(al,st));}`);
    this.co = M(`void main(){vec2 v=u;
vec4 f=texture2D(F,u);float Z=nz(u),loc=max(smoothstep(.12,.7,f.a),Z);if(Z>0.){float b=h1(vec2(floor(u.y*90.),floor(t*8.)));v.x+=(b-.5)*step(.86,b)*.08*Z;v+=(vec2(vn(u*9.+t*.4),vn(u*9.+40.-t*.3))-.5)*.02*Z;} // everything that breaks, breaks where a shot has been
vec4 s=texture2D(S,v);float bl=floor(u.y*34.),k0=kind<.5?env:0.,k1=kind>.5&&kind<1.5?env:0.,k2=kind>1.5&&kind<2.5?env:0.;k0=max(k0,puls)*loc;k1=max(k1,puls*fin*.6)*loc;k2*=loc;v.x+=(h1(vec2(bl,floor(t*6.)))-.5)*step(.7,h1(vec2(bl+3.,floor(t*6.))))*.075*k1;s=texture2D(S,v);vec2 cd=(u-.5)*.004+vec2(.011,.002)*k0;vec3 c=vec3(texture2D(S,v+cd).r,s.g,texture2D(S,v-cd).b);c=pow(max(c-.012,0.),vec3(gg));
float l=lu(c),sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),red=clamp((c.r-max(c.g,c.b))*2.2,0.,1.);
vec3 iron=mix(mix(gl,gh,smoothstep(.02,.7,l))*pow(l,1.16)*1.08,c,gs);vec3 o=mix(iron,c*vec3(1.04,.94,.95),max(max(smoothstep(.16,.46,sa)*.92,red),smoothstep(.05,.16,c.r-c.g)*smoothstep(.45,.8,l)));o=mix(o,o*vec3(1.12,.62,.4),smoothstep(.04,.16,c.r-c.g)*smoothstep(.5,.85,c.r)*.75);o=mix(o,c*vec3(1.,1.04,.8),smoothstep(.12,.3,min(c.r,c.g)-c.b)*.9);
float hn=step(.4,s.a)*step(s.a,.62),gn=step(s.a,.38);
o=mix(o,clamp(vec3(pow(1.-l,1.5))*1.08+(c-l)*1.5,0.,1.),hn);o=mix(o,vec3(.93,.91,.86)*smoothstep(0.,.8,1.-l*1.35),gn);
o=mix(o,vec3(lu(o)*.42)+vec3(red*.95,0.,0.),k2*.85);o=mix(o,clamp(vec3(1.04,1.,.95)-o*1.1,0.,1.),smoothstep(.25,.8,f.a)*smoothstep(.3,1.,fin)*.94);float clear=1.-step(.4,s.a)*step(s.a,.85);o=mix(o,abs(o-f.rgb*1.3),f.a*max(max(env,amb*.95),max(fin*.8,.5*step(.01,puls)))*clear);
if(Z>0.){vec3 w=abs(o*.55-f.rgb*1.45),y=clamp(vec3(1.02,.97,.9)-w*1.25,0.,1.);float m=lu(f.rgb),b=smoothstep(.2,.34,m*.7+.42*vn(u*vec2(4.,6.5)+vec2(t*.11,-t*.17)+m*1.6)*vn(u*vec2(11.,15.)-t*.13)+.04);o=mix(o,mix(w,y,b),Z*.95);o=mix(o,vec3(lu(o))*vec3(1.1,.93,.86),Z*.6);o=mix(o,o*vec3(1.5,.16,.1),Z*smoothstep(.02,.0,abs(b-.5)-.32)*.75);}
vec2 e=u-.5;float vg=dot(e,e);o*=1.-vg*(.45+heat*.45);o.r+=vg*heat*.12;o+=(h1(u*R+fract(t)*91.)-.5)*(.045+.03*heat);
o=mix(o,(o-.5)*1.1+.5,smoothstep(0.,.35,lu(o)));gl_FragColor=vec4(o,1.);}`);
    this.sc = new THREE.Scene(); this.cm = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.co); this.q.frustumCulled = false; this.sc.add(this.q);
  },
  look(k) { const U = this.U; U.gl.value.set(...k.lo); U.gh.value.set(...k.hi); U.gs.value = k.sat; U.gg.value = k.lift || .92; },
  size() {
    const v = R3.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(2, v.x | 0), h = Math.max(2, v.y | 0); if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.rest = 0; for (const r of [this.s, this.a, this.b]) r?.dispose();
    const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, generateMipmaps: false }; this.s = R3.capabilities.isWebGL2 && THREE.WebGLMultisampleRenderTarget ? new THREE.WebGLMultisampleRenderTarget(w, h, o) : new THREE.WebGLRenderTarget(w, h, o); if (this.s.samples) this.s.samples = 4; this.s.texture.encoding = THREE.sRGBEncoding;
    const H = () => new THREE.WebGLRenderTarget(Math.max(2, w >> 1), Math.max(2, h >> 1), { ...o, depthBuffer: false }); this.a = H(); this.b = H(); this.U.R.value.set(w, h);
  },
  render(sc, cam, t) {
    this.size(); const U = this.U; R3.setRenderTarget(this.s); R3.render(sc, cam); const V = [[.984, 0, 0, 0], [.997, 0, .0006, -.0034], [.99, .014, 0, 0], [1.017, -.011, 0, 0], [.993, .003, .0004, -.0042]][this.mode]; // zoom, rise, turn, sink, slide
    U.S.value = this.s.texture; U.P.value = this.a.texture; U.t.value = t % 600; U.env.value = this.env; U.amb.value = this.amb; U.kind.value = this.kind; U.heat.value = this.heat; U.rnd.value = this.rnd; U.fin.value = this.fin; U.puls.value = this.puls; U.mv.value.set(...V); const sh = R3.shadowMap.autoUpdate; R3.shadowMap.autoUpdate = false;
    this.rest = U.nk.value.w > 0 || this.env > 0 || this.amb > .01 || this.fin > 0 || this.puls > .01 ? 0 : (this.rest || 0) + 1; if (this.rest < 40) { this.q.material = this.fb; R3.setRenderTarget(this.b); R3.render(this.sc, this.cm); [this.a, this.b] = [this.b, this.a]; } U.F.value = this.a.texture; this.q.material = this.co; R3.setRenderTarget(null); R3.render(this.sc, this.cm); R3.shadowMap.autoUpdate = sh;
  },
};
