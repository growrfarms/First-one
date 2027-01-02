'use strict';
/* Cielo horneado, agua, espuma y partículas. Requiere THREE. */
function crearMar(R, scene, U, forma) {
const { ctrl, evalP } = forma, rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
let sd = 7; const rs = () => { sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e37 | 0; return (sd >>> 8 & 0xffff) / 65536; };
const maxA = R.capabilities.getMaxAnisotropy();
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer), mf = x => { f32[0] = x; const v = u32[0], e = (v >> 23 & 255) - 112; return e <= 0 ? 0 : v >> 16 & 0x8000 | e << 10 | v >> 13 & 1023; };
const dt = (d, n, ty = THREE.UnsignedByteType) => { const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, ty); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, maxA); t.needsUpdate = true; return t; };
/* Oleaje menudo: suma de ondas enteras, repetible. xy = pendiente, z = altura */
function texOndas() {
  const N = 512, LT = 4096, sn = new Float32Array(LT), W = []; for (let i = 0; i < LT; i++) sn[i] = Math.sin(i / LT * 6.28318);
  for (let i = 0; i < 64; i++) { const m = 2 + 46 * Math.pow(rs(), 1.7), a = (rs() + rs() + rs() - 1.5) * 1.5 + 1.2, kx = Math.round(Math.cos(a) * m), ky = Math.round(Math.sin(a) * m), k = Math.hypot(kx, ky) || 1; W.push([kx, ky, Math.pow(k, -1.35), rs() * LT | 0]); }
  const h = new Float32Array(N * N), gx = new Float32Array(N * N), gy = new Float32Array(N * N); let sg = 0, sh = 0;
  for (const [kx, ky, a, ph] of W) for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const p = (kx * x + ky * y) * 8 + ph, s = sn[p & 4095], c = sn[p + 1024 & 4095]; h[i] += a * s; gx[i] += a * kx * c; gy[i] += a * ky * c; }
  for (let i = 0; i < N * N; i++) { sg += gx[i] ** 2 + gy[i] ** 2; sh += h[i] ** 2; } sg = Math.sqrt(sg / N / N / 2); sh = Math.sqrt(sh / N / N);
  const d = new Uint16Array(N * N * 4), q = x => mf(clamp(x * .5 + .5, 0, 1)); for (let i = 0; i < N * N; i++) { d[i * 4] = q(gx[i] / sg / 3); d[i * 4 + 1] = q(gy[i] / sg / 3); d[i * 4 + 2] = q(h[i] / sh / 3); d[i * 4 + 3] = mf(1); } return dt(d, N, THREE.HalfFloatType);
}
/* Espuma: r = encaje, g = burbujas, b = nubes, a = grano */
function texEspuma() {
  const N = 512, d = new Uint8Array(N * N * 4), grid = n => Array.from({ length: n * n }, rs);
  const oct = [4, 8, 16, 32, 64, 128].map(n => [n, grid(n)]), vn = ([n, g], x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const G = (u, v) => g[((v % n + n) % n) * n + (u % n + n) % n]; return (G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b; };
  const cel = n => ({ n, p: Array.from({ length: n * n }, () => [rs(), rs()]) }), wor = ({ n, p }, x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const c = p[((j + v) % n + n) % n * n + ((i + u) % n + n) % n], dx = i + u + c[0] - x, dy = j + v + c[1] - y, q = dx * dx + dy * dy; if (q < a) { b = a; a = q; } else if (q < b) b = q; } return [Math.sqrt(a), Math.sqrt(b)]; };
  const C1 = cel(9), C2 = cel(23), C3 = cel(60);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) {
    const u = x / N, v = y / N, n0 = vn(oct[0], u, v), n1 = vn(oct[1], u, v), n2 = vn(oct[2], u, v), n3 = vn(oct[3], u, v), n4 = vn(oct[4], u, v), n5 = vn(oct[5], u, v), wx = u + (n1 - .5) * .09 + (n3 - .5) * .025, wy = v + (n2 - .5) * .07 + (n4 - .5) * .014;
    const a = wor(C1, wx, wy), b = wor(C2, wx, wy), c = wor(C3, u + (n4 - .5) * .01, v), e1 = 1 - Math.min(1, (a[1] - a[0]) * 2.6), e2 = 1 - Math.min(1, (b[1] - b[0]) * 2.2);
    const cl = n0 * .42 + n1 * .28 + n2 * .16 + n3 * .09 + n4 * .05;
    d[i] = 255 * clamp(e1 * e1 * .75 + e2 * e2 * .45 * (.4 + n1) + (n4 - .5) * .12, 0, 1); d[i + 1] = 255 * clamp(1 - c[0] * 1.15, 0, 1); d[i + 2] = 255 * clamp((cl - .5) * 1.9 + .5, 0, 1); d[i + 3] = 255 * (n3 * .4 + n4 * .35 + n5 * .25);
  } return dt(d, N);
}
U.car = { value: new THREE.Vector4(.35, .36, 0, 0) }; U.mr = { value: new THREE.Vector4(.3, .08, 0, 0) }; U.cor = { value: new THREE.Vector2() };
U.wt = { value: texOndas() }; U.ft = { value: texEspuma() };
const blanco = dt(new Uint8Array([255, 255, 255, 255]), 1); U.shm = { value: blanco }; U.shM = { value: new THREE.Matrix4() };

/* ---------- Cielo: se calcula una vez por sesión en un cubo HDR ---------- */
const NOISE = `
float hs(vec2 p){p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<7;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
const bake = new THREE.Scene(), bm = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, toneMapped: false,
  vertexShader: 'varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 D;uniform vec3 sun,top,hor,land,deep,sunC;uniform float nub,nie,sem;${NOISE}
  float cerro(vec2 p,int o){float r=length(p),a=.5,s=0.,w=1.,m=1.-.6*smoothstep(.3,.95,p.x/r);vec2 q=p*.2+vec2(3.7,8.1);for(int i=0;i<9;i++){if(i>=o)break;float n=1.-abs(ns(q)*2.-1.);n*=n;s+=n*a*w;w=clamp(n*1.9,0.,1.);q=mat2(1.6,1.2,-1.2,1.6)*q+7.3;a*=.5;}float h=(-2.+4.7*s*(.55+.9*ns(p*.09+4.)))*m-4.6*(1.-smoothstep(2.6,7.6,r))-1.3*(1.-m);return h-max(h-1.2,0.)*.45;}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=i.xy+i.z*vec2(37.,17.),b=a+vec2(37.,17.),e=vec2(1.,0.);return mix(mix(mix(hs(a),hs(a+e),f.x),mix(hs(a+e.yx),hs(a+1.),f.x),f.y),mix(mix(hs(b),hs(b+e),f.x),mix(hs(b+e.yx),hs(b+1.),f.x),f.y),f.z);}
  float den(vec3 p,float fi){float y=(p.y-1.)/.95,pr=smoothstep(0.,.1,y)*smoothstep(1.,.25,y);if(pr<=0.)return 0.;vec3 q=p*vec3(1.05,1.5,1.05)+vec3(31.+sem,0.,17.+sem*.6);float b=.54*n3(q)+.25*n3(q*2.3+7.);if(fi>.5)b+=.12*n3(q*5.1)+.06*n3(q*11.3)+.03*n3(q*23.);else b+=.105;return clamp((b-mix(.66,.38,nub)-(1.-pr)*.2)*5.5,0.,1.)*pr;}
  void main(){vec3 d=normalize(D);float h=max(d.y,0.),s=max(dot(d,sun),0.);
    vec3 c=mix(hor,top,1.-exp(-h*4.2));c+=sunC*(pow(s,6.)*.10+pow(s,48.)*.3+pow(s,500.)*1.6);
    if(d.y>.012){float ci=smoothstep(.45,.95,fb(d.xz/(d.y+.25)*vec2(.7,2.6)+9.+sem));c=mix(c,hor*.6+sunC*.35,ci*.3*smoothstep(.05,.3,d.y));
      float t0=1./(d.y+.045),t1=1.95/(d.y+.045),st=(t1-t0)/26.,tr=1.;vec3 ac=vec3(0.);float ph=.55+.9*pow(s,8.)+.25*pow(s,2.);vec3 sl=normalize(sun+vec3(0.,.12,0.));float di=hs(gl_FragCoord.xy);vec3 nz=mix(top,hor,.35)*.62+hor*.1;
      for(int i=0;i<26;i++){if(tr<.03)break;vec3 p=d*(t0+st*(float(i)+di));p.y=1.+.95*(float(i)+di)/26.;float k=den(p,1.);if(k>.004){float o=den(p+sl*.12,1.)*.12+den(p+sl*.32,0.)*.22+den(p+sl*.7,0.)*.4;float lz=exp(-o*9.)+.22*exp(-o*2.2),al=1.-exp(-k*min(st,.16)*26.);vec3 cc=sunC*.4*lz*ph*(1.-.55*exp(-k*5.))+nz*(.55+.55*(p.y-1.));ac+=tr*al*cc;tr*=1.-al;}}
      float fh=smoothstep(.012,.16,d.y);c=mix(c,c*tr+ac,fh*.97);}
    float a=atan(d.z,d.x);a=a<-2.?a+6.2832:a;float w=smoothstep(-.42,.05,a)*smoothstep(3.5,2.9,a)*(1.-nie);
    for(int j=0;j<3;j++){float f=float(j),x=a*(3.+f*2.)+f*17.;float r=(.105-f*.034)*w*(.25+1.15*fb(vec2(x,f*3.)))*smoothstep(-.42+f*.2,.2+f*.25,a);
      if(r>.0012&&d.y<r){vec3 c0=c;vec2 q=vec2(a*26.,d.y*150.);float rg=abs(fb(vec2(a*(30.+f*20.)+d.y*22.*sin(a*40.+f),d.y*60.))-.5)*2.,g=fb(q*(1.+f));
        vec3 lc=land*(.35+.75*rg)*(.55+.6*g)*(1.+f*.1);lc+=sunC*land*.35*smoothstep(.35,.7,rg);float fg=.74-f*.25;fg=mix(1.,fg,smoothstep(-.002,.02+f*.004,d.y));c=mix(lc,hor*.92,clamp(fg,0.,1.));
        c=mix(c0,c,smoothstep(.001,.014,r));}}
    if(nie>.5){vec3 azul=mix(top,hor,.42);
      if(d.y<.05){vec2 p=d.xz/(max(-d.y,0.)+.05);float m=fb(p*.34+2.),m2=fb(p*1.2+m*2.4),k=smoothstep(.28,.72,m*.6+m2*.4);vec3 mn=mix(azul*.62+hor*.1,hor*.55+sunC*.17+vec3(.1),k);c=mix(c,mix(mn,hor*.95,exp(-max(-d.y,0.)*7.)),smoothstep(.02,-.015,d.y));}
      // cordillera: relieve recorrido por el rayo, con sol, sombra, roca y nieve. Distancias en km
      if(d.y>-.32&&d.y<.34){float g=max(length(d.xz),.2),t=2.6,h=0.,y=0.;vec2 q=d.xz/g;float yy=d.y/g;bool toca=false;
        for(int i=0;i<84;i++){y=yy*t;h=cerro(q*t,5);if(y<h){toca=true;break;}if(y>2.9||t>46.)break;t+=max(.018*t,(y-h)*.5);}
        if(toca){float a=t-max(.03*t,.09),b=t;for(int i=0;i<7;i++){float m=(a+b)*.5;if(yy*m<cerro(q*m,7))b=m;else a=m;}t=b;vec2 p=q*t;y=yy*t;float e=.0016*t+.004;
          vec3 n=normalize(vec3(cerro(p-vec2(e,0.),9)-cerro(p+vec2(e,0.),9),2.*e,cerro(p-vec2(0.,e),9)-cerro(p+vec2(0.,e),9)));
          float sm=1.;for(int i=1;i<13;i++){float u=.05*float(i)*float(i)*.6+.04;vec3 o=vec3(p.x,y,p.y)+sun*u;sm=min(sm,.5+(o.y-cerro(o.xz,5))*5./u*.4);}sm=clamp(sm,0.,1.);
          float ru=fb(p*7.+3.),nv=smoothstep(.41,.6,n.y+(ru-.5)*.42+clamp(y*.05,-.05,.08)),df=max(dot(n,sun),0.)*sm;
          vec3 al=mix((land*.42+vec3(.035))*(.55+.9*fb(p*vec2(16.,23.)+y*9.)),vec3(.86,.89,.94),nv),lz=sunC*df*.36+azul*(.3+.32*n.y)+hor*.12+sunC*.03*nv;
          float aire=1.-exp(-t*.042);vec3 k=mix(al*lz,mix(hor,azul,.3)*.95+sunC*.05*pow(s,6.),aire);c=mix(c,k,smoothstep(-1.02,-.62,y+(fb(p*1.3)-.5)*.5)*(nie>1.5?smoothstep(.3,-.25,d.z/g):1.));}}
    }else if(d.y<0.)c=mix(c,deep*.8+hor*.06,smoothstep(0.,-.12,d.y));gl_FragColor=vec4(min(c,vec3(24.)),1.);}` });
bake.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), bm));
const rt = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }), cc = new THREE.CubeCamera(.1, 100, rt), pm = new THREE.PMREMGenerator(R);
U.env = { value: rt.texture }; let pmo = null;
function cielo() { const tm = R.toneMapping, oe = R.outputEncoding; R.toneMapping = THREE.NoToneMapping; R.outputEncoding = THREE.LinearEncoding; cc.update(R, bake); if (pmo) pmo.dispose(); pmo = pm.fromCubemap(rt.texture); R.toneMapping = tm; R.outputEncoding = oe; scene.environment = pmo.texture; return pmo.texture; }
const FIN = '\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n';
const skyMat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 D;uniform samplerCube env;uniform vec3 sun,sunC;void main(){vec3 d=normalize(D);vec3 c=textureCube(env,d).rgb;c+=sunC*30.*smoothstep(.99972,.9999,dot(d,sun))*step(.0,d.y);gl_FragColor=vec4(c,1.);${FIN}}` });
const sky = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 20), skyMat); sky.renderOrder = -2; sky.frustumCulled = false; scene.add(sky);

/* ---------- Agua ---------- */
const COMUN = 'uniform float t,H,xc,vie,ft0,fk;uniform sampler2D wt,ft;uniform samplerCube env;uniform vec3 sun,sunC,deep,mid,glow,hor;uniform sampler2D cz;uniform vec4 car,mr;uniform vec2 cor;';
const seaMat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, extensions: { derivatives: true },
  vertexShader: `attribute vec2 a;attribute vec3 pB,nB;varying vec3 P,N;varying vec2 A;varying float Q,W;${COMUN}
  void main(){vec4 w=modelMatrix*vec4(position.x,mix(position.yz,pB.xy,fk),1.);Q=position.x;A=vec2(a.x,mix(a.y,pB.z,fk));float v=a.x;vec3 n=normalize(mix(normal,nB,fk));if(cor.y<-.5)n.x=-n.x;vec2 u=vec2(w.x,A.y-t*6.);
    float far=smoothstep(1.,.75,v)+smoothstep(15.25,15.6,v);vec2 g=vec2(0.);float y=0.;
    for(int i=0;i<4;i++){float f=float(i),k=.11+f*.085;vec2 d=vec2(sin(f*2.1+.4),cos(f*2.1+.4));float ph=dot(d,w.xz)*k+t*sqrt(9.8*k)+f*3.;float am=(.3-f*.055)*(.6+.7*vie);y+=am*sin(ph);g+=d*k*am*cos(ph);}
    // líneas de mar de fondo que llegan detrás de la ola
    float ld=smoothstep(15.05,15.35,v)*smoothstep(1400.,500.,abs(w.z)),lf=(w.z+w.x*mr.z)*mr.y-t*.9+.5*sin(w.x*.006),ls=.5+.5*sin(lf);y*=mix(.55,1.5,car.x);w.y+=ld*mr.x*ls*ls*ls;g.y+=ld*mr.x*mr.y*3.*ls*ls*.5*cos(lf);
    w.y+=y*far;n=normalize(n-vec3(g.x,0.,g.y)*far);
    float ww=max(smoothstep(1.2,2.2,v)*(1.-smoothstep(12.8,14.6,v))*smoothstep(-14.-ft0,-22.-ft0,Q),smoothstep(1.3,1.9,v)*(1.-smoothstep(2.9,3.4,v))*smoothstep(-2.,-7.,Q)*.55);
    float lp=smoothstep(8.2,9.8,v)*(1.-smoothstep(11.2,13.,v))*smoothstep(7.,-2.,Q);
    float b=texture2D(ft,vec2(w.x*.055,A.y*.075-t*.32)).b-.42,b2=texture2D(ft,vec2(w.x*.15+t*.06,A.y*.17-t*.55)).b-.42;
    float h=texture2D(wt,u*vec2(.05,.035)).z-.5;
    w.xyz+=n*(h*.16*(1.-far)*(.5+vie)+ww*H*((.3*b+.1*b2)*(1.-.6*lp)+.03)+lp*H*(.05*b+.035*b2));
    w.y=max(w.y,ww>.5?.02:-9.);W=ww;P=w.xyz;N=n;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `precision highp float;varying vec3 P,N;varying vec2 A;varying float Q,W;uniform sampler2D shm;uniform mat4 shM;${COMUN}
  #include <packing>
  float sha(){vec4 s=shM*vec4(P,1.);s.xyz/=s.w;if(s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 1.;float r=0.;for(int i=0;i<9;i++){vec2 o=vec2(mod(float(i),3.)-1.,floor(float(i)/3.)-1.)*.0016;r+=step(s.z-.0012,unpackRGBAToDepth(texture2D(shm,s.xy+o)));}return r/9.;}
  void main(){
    if((P.x-cor.x)*cor.y<0.)discard;
    float v=A.x;vec3 toC=cameraPosition-P;float dist=length(toC);vec3 V=toC/dist,n=normalize(N);bool bk=dot(n,V)<0.;if(bk)n=-n;
    vec2 u=vec2(P.x,A.y-t*6.);float fl=smoothstep(1.2,.9,v)+smoothstep(15.,15.4,v),cara=smoothstep(2.6,4.,v)*(1.-smoothstep(12.,14.,v));if(fl>.5)u=P.xz+vec2(0.,-t*1.2);
    vec2 g=(texture2D(wt,u*vec2(.041,.029)).xy-.5)*.75+(texture2D(wt,mat2(.8,.6,-.6,.8)*u*vec2(.13,.1)+t*.012).xy-.5)*.8;
    float cer=1./(1.+dist*.05);g+=(texture2D(wt,mat2(.6,-.8,.8,.6)*u*vec2(.47,.33)-t*.03).xy-.5)*.62*cer+(texture2D(wt,u*vec2(1.7,1.2)+t*.05).xy-.5)*.34*cer*cer;
    float dentro=smoothstep(1.,-6.,Q)*smoothstep(2.6,3.4,v)*(1.-smoothstep(9.8,10.6,v));
    float fino0=smoothstep(5.,8.,v)*(1.-smoothstep(11.8,13.4,v))*smoothstep(12.,-2.,Q);
    // estrías verticales del agua estirada
    float lam=texture2D(ft,vec2(u.x*.21,u.y*.018)).b,lam2=texture2D(ft,vec2(u.x*.83+lam*.25,u.y*.045)).b,est=lam*.6+lam2*.4;
    vec3 T=vec3(1,0,0),B=normalize(cross(n,T)+1e-5);float fz=(.3+.42*vie)*mix(.42,1.+.9*cer,car.x)*mix(1.,.6,cara)/(1.+dist*.012);
    g.x+=(texture2D(ft,vec2(u.x*.83+lam*.25+.012,u.y*.045)).b-lam2)*(5.+5.*fino0)*mix(.1,1.,dentro)*cara*cer;
    // interior del tubo: hilos finos que suben por la pared y pasan por el techo
    vec2 h1=vec2(u.x*1.9+lam*.35,u.y*.075),h2=vec2(u.x*4.7+lam2*.5,u.y*.16);float f1=texture2D(ft,h1).b,f2=texture2D(ft,h2).b,hil2=f1*.5+f2*.28+lam2*.22,adn=dentro*cer;
    g.x+=((texture2D(ft,h1+vec2(.014,0.)).b-f1)*4.6+(texture2D(ft,h2+vec2(.014,0.)).b-f2)*2.6)*adn;g.y+=((texture2D(ft,h1+vec2(0.,.014)).b-f1)*2.2)*adn;
    vec3 m=normalize(n-(T*g.x+B*g.y)*fz*1.15);float nv=clamp(dot(m,V),0.02,1.);
    float up=clamp(P.y/H,0.,1.2),sh=sha();
    // color del agua: dispersión y luz que atraviesa la cresta
    vec3 col=mix(deep,mid,smoothstep(.0,.85,up)*.62+.1*est);
    float fino=smoothstep(4.6,8.6,v)*(1.-smoothstep(11.8,13.4,v))*smoothstep(80.,6.,Q);
    float tras=pow(clamp(dot(-V,normalize(sun*vec3(1.,.5,1.)))*.5+.5,0.,1.),2.2);
    float ner=mix(.42,smoothstep(.3,.72,est),mix(.45,1.,dentro)*mix(.35,1.,cer));col+=glow*fino*(.14+.8*tras)*(.16+1.05*ner)*mix(1.,.5,dentro)*(.55+.45*sh);
    col+=mid*max(dot(m,sun),0.)*.2*sh;col*=mix(.72+.28*sh,1.,.2);
    float hon=smoothstep(-3.,-22.-ft0,Q),del=smoothstep(4.6,9.2,v);
    vec3 tin=mix(deep*.75+mid*.05,mix(deep,mid,.8),del*.9)*(1.-.45*hon)+glow*del*del*(.05+.62*pow(smoothstep(.3,.72,hil2),1.7))*(.3+.7*tras)*(1.-.7*hon);
    tin*=.72+.5*smoothstep(.25,.75,hil2);col=mix(col,tin,dentro*.92);
    // aguas bajas junto a la orilla
    float ci=P.x/2400.*1024.-.0,c0=floor(ci),orz=mix(texture2D(cz,vec2((c0+.5)/1024.,.5)).r,texture2D(cz,vec2((c0+1.5)/1024.,.5)).r,ci-c0),ds=mix(999.,orz-P.z,fl*step(20.,P.z)),baj=smoothstep(95.,4.,ds);
    float fon=texture2D(ft,P.xz*.013).b;col=mix(col,mid*1.15+glow*.2,baj*.75);col*=1.-.45*baj*smoothstep(.5,.68,fon)*smoothstep(8.,30.,ds);
    // fondo de piedra y algas que se ven desde arriba
    float pla=smoothstep(3.4,1.,v)*smoothstep(-8.,2.,Q)*step(-20.,P.z)*smoothstep(160.,50.,P.z);if(car.z>.01){float pi=texture2D(ft,P.xz*.021).b*.6+texture2D(ft,P.xz*.067+.3).b*.4,ro=smoothstep(.44,.6,pi);col=mix(col,mix(mid*1.1+glow*.28,deep*.38,ro),car.z*pla*.8);}
    if(car.w>.01){float ag=texture2D(ft,vec2(P.x*.011,P.z*.034)).b,a2=texture2D(ft,vec2(P.x*.09,P.z*.22)).r;col=mix(col,vec3(.05,.034,.008)*(.5+a2),car.w*smoothstep(.56,.7,ag+.12*a2)*max(pla,fl*smoothstep(260.,120.,abs(P.z)))*.85);}
    // reflejo
    vec3 r=reflect(-V,m);r.y=abs(r.y)+.035*fl;float ro=clamp(dist*.012,0.,3.);vec3 cie=textureCubeLodEXT(env,r,2.1+ro).rgb;float bajo=smoothstep(1.,-6.,Q)*smoothstep(1.,2.5,v)*(1.-smoothstep(9.8,10.6,v)),cerca=smoothstep(18.,3.,dist)*bajo;{float sal=smoothstep(.3,.96,r.x);vec3 boca=textureCubeLodEXT(env,normalize(vec3(1.,.1+.25*r.y,r.z*.7)),2.).rgb*mix(vec3(1.),glow/max(glow.r,max(glow.g,glow.b)),.55);cie=mix(cie,mix(col*.8+mid*.22+glow*.05,boca,sal),bajo);}
    float fr=.02+.98*pow(1.-nv,5.);fr=min(fr,mix(.75,mix(.5,.8,dentro),cara));fr=mix(fr,max(fr,.05+.16*smoothstep(.55,.98,r.x)),dentro);fr*=1.-.35*cerca;col=mix(col,cie,fr);
    vec3 hv=normalize(V+sun);float nh=max(dot(m,hv),0.),rg=.0022+dist*.00016;float D=rg/(3.1416*pow(nh*nh*(rg-1.)+1.,2.));col+=sunC*min(D*.02,3.)*(1.-dentro)*sh*step(.0,dot(m,sun)+.3);
    // cobertura de espuma
    float f=mix(.03,.5,car.y)+.1*up*cara+.1*vie;if(mr.w>.01){float bd=mix(9.6,4.2,clamp((9.-Q)/15.,0.,1.)*mr.w)+(texture2D(ft,vec2(u.x*.16,t*.11)).b-.5)*2.6;f=max(f,smoothstep(bd-.5,bd+.9,v)*(1.-smoothstep(11.,13.,v))*smoothstep(11.,5.,Q)*(.6+.3*mr.w));}
    f=max(f,smoothstep(8.6,10.1,v)*(1.-smoothstep(10.9,12.8,v))*smoothstep(7.,-2.,Q)*mix(.74,.9,dentro));
    f=max(f,smoothstep(1.2,2.1,v)*(1.-smoothstep(2.9,3.7,v))*smoothstep(-1.5,-8.,Q)*.93);
    f=max(f,W);f=max(f,smoothstep(9.4,10.2,v)*(1.-smoothstep(10.2,12.,v))*smoothstep(1.,-6.,Q)*(.56+.45*lam2));
    f=max(f,smoothstep(3.,3.8,v)*(1.-smoothstep(4.,6.4,v))*smoothstep(-4.,-13.,Q)*.55);
    f=max(f,smoothstep(11.,12.2,v)*(1.-smoothstep(13.,15.2,v))*smoothstep(1.,-10.,Q)*.68);
    f=max(f,smoothstep(.96,1.5,v)*(1.-smoothstep(2.5,3.,v))*smoothstep(-5.,-32.,Q)*.72);
    f=max(f,smoothstep(.55,1.,v)*(1.-smoothstep(1.,1.5,v))*smoothstep(-20.,-60.,Q)*.5);
    if(ds<90.){float on=texture2D(ft,vec2(P.x*.004,.2+t*.003)).b*9.+texture2D(ft,P.xz*.02).b*2.,ph=ds*.115+t*.5+on,cr=pow(.5+.5*sin(ph),7.),es0=pow(.5+.5*sin(ph-.9),3.);f=max(f,cr*.92*smoothstep(62.,30.,ds));f=max(f,es0*.55*smoothstep(48.,14.,ds));f=max(f,smoothstep(9.,0.,ds)*.8);}
    vec2 w2=u*vec2(.105,mix(.105,.05,cara))+(g*.035);vec4 e1=texture2D(ft,w2),e2=texture2D(ft,u*vec2(.31,mix(.31,.17,cara))+.37+g*.03),e3=texture2D(ft,u*vec2(1.1,.8)+.11);
    float enc=e1.r*.62+e2.r*.38,nub=e1.b*.55+e2.b*.45;float pat=mix(enc*.72+nub*.42,nub*.62+e2.r*.18+e3.a*.3,smoothstep(.5,.9,f));pat+=((e3.r-.25)*.3+(e3.b-.5)*.25)*cer;
    float es=smoothstep(1.-f,1.-f+mix(.3,.42,f),pat+f*.16);es*=mix(.55+.45*e3.g,1.,smoothstep(.45,.95,f*es));es*=mix(.5,1.,smoothstep(.3,.5,f));
    // cortina del labio: agua que cae en hilos
    float cur=smoothstep(9.7,10.5,v)*(1.-smoothstep(12.4,13.4,v))*smoothstep(3.,-4.,Q);float hil=texture2D(ft,vec2(u.x*.34+lam*.1,u.y*.05)).b*.55+texture2D(ft,vec2(u.x*1.25,u.y*.085+.4)).b*.45;
    es=mix(es,.1+.88*smoothstep(.3,.62,hil+.16*smoothstep(0.,-14.,Q)-.1*(1.-cer)),cur);
    // relieve de la espuma
    vec3 dx=dFdx(P),dy=dFdy(P);vec3 gn=normalize(cross(dx,dy));if(dot(gn,V)<0.)gn=-gn;vec3 fn=normalize(mix(n,gn,.22*W));
    vec4 k1=texture2D(ft,w2*1.9+vec2(.013,.02)),k2=texture2D(ft,u*vec2(.31,.24)+.37+vec2(.012,.016));float rel=(k1.b-texture2D(ft,w2*1.9).b)*2.2+(k2.b-texture2D(ft,u*vec2(.31,.24)+.37).b)*1.6;
    rel*=1.-.85*cur;float luz=clamp(dot(fn,normalize(sun+vec3(0.,.55,.35)))*.5+.5+rel*mix(.6,1.25,W),0.1,1.2);
    vec3 amb=textureCubeLodEXT(env,normalize(fn+vec3(0.,.5,0.)),7.).rgb;float la=dot(amb,vec3(.3,.5,.2)),ls=dot(sunC,vec3(.3,.5,.2));amb=mix(amb,vec3(la)*vec3(.93,1.02,1.07),.55);vec3 sf=mix(sunC,vec3(ls),.62);
    vec3 fc=(amb*.62+la*.16)*(.7+.3*clamp(luz,0.,1.))+sf*.46*luz*luz*(.35+.65*sh)*mix(1.,.45,dentro);fc=mix(fc,fc*.6+mid*.55,.4*(1.-es));fc*=1.12+(.2*e3.a+.08*e3.g)*(1.-cur);
    col=mix(col,fc,clamp(es,0.,1.)*.97);
    // vapor que escupe el fondo del tubo
    col=mix(col,vec3(la)*.8+mid*.1,dentro*.6*smoothstep(-9.-ft0*.7,-20.-ft0,Q)*smoothstep(7.,26.,dist));
    // bruma hacia el horizonte
    vec3 hz=textureCubeLodEXT(env,normalize(vec3(-V.x,.012,-V.z)),2.5).rgb;col=mix(col,hz,1.-exp(-pow(dist*.0019,1.6)));
    gl_FragColor=vec4(max(col,0.),1.);${FIN}}` });
let sea = null;
/* Una sola malla con las dos formas de la ola (fa y fb): el sombreador pasa de una a otra con fk */
function malla(L, fa, fb) {
  if (sea) { scene.remove(sea); scene.remove(par); sea.geometry.dispose(); }
  const qs = [-1500, -800, -400, -200]; for (let q = -112; q < -44; q += 1.6) qs.push(q); for (let q = -44; q < 24; q += .34) qs.push(q); for (let q = 24; q < 60; q += 1) qs.push(q); for (let q = 60; q < 160; q += 4) qs.push(q); qs.push(200, 300, 500, 900, 1500);
  const vs = []; for (let i = 0; i <= 26; i++) vs.push(1 - Math.pow(1 - i / 26, 1.6)); for (let v = 1.1; v < 14.95; v += .1) vs.push(v); for (let i = 0; i <= 64; i++) vs.push(15 + .999 * Math.pow(i / 64, 1.3));
  const m = vs.length, ix = []; let j4 = vs.findIndex(v => v >= 4); for (let i = 1; i < qs.length; i++) for (let j = 1; j < m; j++) { const a = i * m + j; ix.push(a, a - 1, a - m, a - 1, a - m - 1, a - m); }
  const cara = f => { const pos = [], arc = []; for (const q of qs) { const c = ctrl(q, f), row = []; let s = 0, pr = null; for (let j = 0; j < m; j++) { const p = evalP(c, Math.min(15.999, vs[j]), L.H); if (pr) s += Math.hypot(p.z - pr.z, p.y - pr.y); pr = p; row.push(s); pos.push(q, p.y, j === 0 ? 900 : j === m - 1 ? -1400 : p.z); } for (const x of row) arc.push(x - row[j4]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return { g, pos, arc }; };
  const A = cara(fa), B = fb === fa ? A : cara(fb), g = A.g, n = qs.length * m, at = new Float32Array(n * 2), pB = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { at[i * 2] = Math.min(15.999, vs[i % m]); at[i * 2 + 1] = A.arc[i]; pB[i * 3] = B.pos[i * 3 + 1]; pB[i * 3 + 1] = B.pos[i * 3 + 2]; pB[i * 3 + 2] = B.arc[i]; }
  g.setAttribute('a', new THREE.BufferAttribute(at, 2)); g.setAttribute('pB', new THREE.BufferAttribute(pB, 3)); g.setAttribute('nB', B.g.attributes.normal);
  sea = new THREE.Mesh(g, seaMat); sea.frustumCulled = false; sea.visible = wake ? wake.visible : true; scene.add(sea);
  if (!parM) { parM = seaMat.clone(); parM.uniforms = { ...U, cor: corB }; } par = new THREE.Mesh(g, parM); par.scale.x = -1; par.frustumCulled = false; par.visible = false; scene.add(par);
}
/* Pico: la misma ola rompe también hacia el otro lado; las dos mitades nacen juntas en x0 y se separan */
let par = null, parM = null; const corB = { value: new THREE.Vector2() };
function pico(xc, hay) { const on = hay && xc < 170 && sea.visible; par.visible = on; U.cor.value.set(-13, on ? 1 : 0); corB.value.set(-13, -1); par.position.x = -26 - xc; }
let wake = null;

/* ---------- Partículas ---------- */
function texGota() { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); for (let k = 0; k < 4; k++) { const ox = (k % 2) * 256 + 128, oy = (k >> 1) * 256 + 128; for (let i = 0; i < (k === 3 ? 46 : 210); i++) { const a = rs() * 6.283, r = Math.pow(rs(), .75) * (k === 3 ? 100 : 78), z = k === 3 ? 2 + rs() * 7 : (8 + rs() * 34) * (1 - r / 115), x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r, q = g.createRadialGradient(x, y, 0, x, y, z), o = k === 3 ? .95 : .1 + rs() * .17; q.addColorStop(0, `rgba(255,255,255,${o})`); q.addColorStop(k === 3 ? .55 : .3, `rgba(255,255,255,${o * .65})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - z, y - z, z * 2, z * 2); } } const t = new THREE.CanvasTexture(c); return t; }
const NP = 7000, pp = new Float32Array(NP * 3), pa = new Float32Array(NP * 4), pd = Array.from({ length: NP }, () => ({ l: 0, m: 1, x: 0, y: 0, z: 0, s: 1, g: 9, o: 1 })); let pi = 0;
const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('a', new THREE.BufferAttribute(pa, 4)); U.gt = { value: texGota() }; U.pn = { value: 0 };
const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
  vertexShader: 'attribute vec4 a;varying float o;varying vec3 k;uniform float px,pn;void main(){k=vec3(a.z,a.w,0.);vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(a.x*px/max(.4,-m.z),px*.34);o=a.y*smoothstep(a.x>.3&&pn<.5?1.6:.4,a.x>.3&&pn<.5?8.5:2.6,-m.z);if(a.y<=0.)gl_PointSize=0.;gl_Position=projectionMatrix*m;}',
  fragmentShader: `varying float o;varying vec3 k;uniform sampler2D gt;uniform samplerCube env;uniform float pn;uniform vec3 sunC,hor,sun;void main(){vec2 p=gl_PointCoord-.5;float c=cos(k.x),s=sin(k.x);vec2 r=mat2(c,s,-s,c)*p;if(max(abs(r.x),abs(r.y))>.49)discard;vec4 g=texture2D(gt,(r+.5)*.5+vec2(mod(k.y,2.),floor(k.y/2.))*.5);float al=g.a*o;if(al<.012)discard;vec3 am=textureCubeLodEXT(env,vec3(0.,1.,.2),7.).rgb;gl_FragColor=vec4(mix(am*.7+sunC*.32*(.62-p.y*.75),vec3(dot(am*.7+sunC*.32*(.62-p.y*.75),vec3(.3,.5,.2))),.5),al);if(pn>.5)gl_FragColor.rgb=mix(vec3(dot(am,vec3(.3,.5,.2)))*vec3(.86,.98,1.16),am,.4)*.95+sunC*.62*(.72-p.y*.6);${FIN}}` }));
pts.frustumCulled = false; pts.renderOrder = 3; scene.add(pts);
function emit(x, y, z, vx, vy, vz, size, life, g = 9, op = .75) { const i = pi = (pi + 1) % NP, d = pd[i]; pp[i * 3] = x; pp[i * 3 + 1] = y; pp[i * 3 + 2] = z; d.x = vx; d.y = vy; d.z = vz; d.s = size; d.l = d.m = life; d.g = g; d.o = op; pa[i * 4 + 2] = Math.random() * 6.28; pa[i * 4 + 3] = size < .3 ? 3 : i % 3; }
function parts(dt) { for (let i = 0; i < NP; i++) { const d = pd[i]; if (d.l <= 0) { pa[i * 4 + 1] = 0; continue; } d.l -= dt; d.y -= d.g * dt; const dr = 1 - dt * (d.s > .3 ? 1.1 : .2); d.x *= dr; d.z *= dr; pp[i * 3] += d.x * dt; pp[i * 3 + 1] += d.y * dt; pp[i * 3 + 2] += d.z * dt; const k = clamp(d.l / d.m, 0, 1); pa[i * 4] = d.s * (d.s > .3 ? 2.3 - 1.3 * k : 1.6); pa[i * 4 + 1] = Math.min(1, (1 - k) * 9) * k * d.o; } pg.attributes.position.needsUpdate = pg.attributes.a.needsUpdate = true; }

/* ---------- Estela ---------- */
const NT = 90, tg = new THREE.BufferGeometry(), tp = new Float32Array(NT * 6), ta = new Float32Array(NT * 2), tu = new Float32Array(NT * 4);
{ const ix = []; for (let i = 0; i < NT - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setAttribute('o', new THREE.BufferAttribute(ta, 1)); tg.setAttribute('uv', new THREE.BufferAttribute(tu, 2)); tg.setIndex(ix); }
wake = new THREE.Mesh(tg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  vertexShader: 'attribute float o;varying float k;varying vec2 w;void main(){k=o;w=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying float k;varying vec2 w;uniform sampler2D ft;uniform samplerCube env;uniform vec3 sunC,hor;void main(){float e=abs(w.x);vec4 a=texture2D(ft,vec2(w.y*.16,w.x*.16)),b=texture2D(ft,vec2(w.y*.6,w.x*.33+.3));float f=smoothstep(1.02-k,1.42-k,a.r*.55+b.b*.4+b.a*.35-smoothstep(.35,1.,e)*.7+.12*smoothstep(.2,.7,e))*smoothstep(0.,.12,k);if(f<.01)discard;vec3 am=textureCubeLodEXT(env,vec3(0.,1.,.2),7.).rgb;gl_FragColor=vec4(mix(am*.72+sunC*.25,vec3(dot(am*.72+sunC*.25,vec3(.3,.5,.2))),.5)*(.8+.3*b.a),f*.92);${FIN}}` }));
wake.frustumCulled = false; wake.renderOrder = 1; scene.add(wake);
return { cielo, malla, pico, ver(b) { wake.visible = b; if (sea) sea.visible = b; U.pn.value = b ? 0 : 1; }, emit, parts, NT, tp, ta, tu, get sea() { return sea; }, sky, skyMat, envTex: () => pmo && pmo.texture,
  estela() { tg.attributes.position.needsUpdate = tg.attributes.o.needsUpdate = tg.attributes.uv.needsUpdate = true; },
  limpiar() { for (const d of pd) d.l = 0; }, sombra(l) { if (l.shadow.map) { U.shm.value = l.shadow.map.texture; U.shM.value = l.shadow.matrix; } } };
}
