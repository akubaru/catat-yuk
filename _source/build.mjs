import fs from 'fs';import zlib from 'zlib';import crypto from 'crypto';import {fileURLToPath} from 'url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const nm='node_modules/',r=f=>fs.readFileSync(f,'utf8');
const sha=s=>"'sha256-"+crypto.createHash('sha256').update(s).digest('base64')+"'";
// Pegas (massa 1) jadi linear(): nilai redaman dan kekakuan dari skema gerak ekspresif Material 3.
function pegas(){const P={cepat:[.6,800],biasa:[.8,380],pelan:[.7,200],efek:[1,1600]};return Object.entries(P).map(([n,[z,k]])=>{const w=Math.sqrt(k),x=t=>z<1?1-Math.exp(-z*w*t)*(Math.cos(w*Math.sqrt(1-z*z)*t)+z/Math.sqrt(1-z*z)*Math.sin(w*Math.sqrt(1-z*z)*t)):1-Math.exp(-w*t)*(1+w*t);let T=.05;while(T<2&&[0,.01,.02,.04,.08].some(d=>Math.abs(x(T+d)-1)>.004))T+=.01;const N=32,v=[];for(let i=0;i<=N;i++)v.push(i==N?1:+x(T*i/N).toFixed(3));return `--pegas-${n}:linear(${v.join(',')});--lama-${n}:${Math.round(T*1000)}ms`}).join(';')}
// Bentuk yang berubah-ubah buat penanda memuat.
function bentuk(){const S=[t=>1-.13*Math.cos(9*t),t=>1-.2*Math.cos(4*t),t=>{const a=((t+Math.PI/5)%(2*Math.PI/5)+2*Math.PI/5)%(2*Math.PI/5)-Math.PI/5;return Math.min(1,.86/Math.cos(a))},t=>1/Math.hypot(Math.cos(t),Math.sin(t)/.62),t=>1-.09*Math.cos(12*t),t=>1-.16*Math.cos(6*t)];const poly=(f,rot)=>{const p=[];let m=0;for(let i=0;i<72;i++)m=Math.max(m,f(i/72*2*Math.PI));for(let i=0;i<72;i++){const t=i/72*2*Math.PI,r=f(t)/m*50;p.push((50+r*Math.cos(t+rot)).toFixed(1)+'% '+(50+r*Math.sin(t+rot)).toFixed(1)+'%')}return 'polygon('+p.join(',')+')'};const n=S.length;let k='';for(let i=0;i<=n;i++)k+=(i/n*100).toFixed(2)+'%{clip-path:'+poly(S[i%n],0)+';rotate:'+i*(720/n)+'deg}';return '@keyframes bentuk{'+k+'}.bentuk{clip-path:'+poly(S[0],0)+'}'}
// Warna gelap ditulis sekali di style.css, terus digandain: buat yang ikut HP, dan buat yang milih gelap sendiri.
function tema(s){const T='@media (prefers-color-scheme:dark){';for(let i;(i=s.indexOf(T))>=0;){let d=1,j=i+T.length;while(d)d+={'{':1,'}':-1}[s[j++]]||0;const isi=s.slice(i+T.length,j-1).trim(),beri=p=>isi.startsWith(':root{')?':root'+p+isi.slice(5):':root'+p+' '+isi;s=s.slice(0,i)+'@media (prefers-color-scheme: dark){'+beri(':not([data-tema=terang])')+'}'+beri('[data-tema=gelap]')+s.slice(j)}return s+'\n:root[data-tema=gelap]{color-scheme:dark}:root[data-tema=terang]{color-scheme:light}'}
const awal="try{var t=localStorage.getItem('catat-tema');if(t)document.documentElement.dataset.tema=t}catch(e){}";
const inti=r(nm+'tesseract.js-core/tesseract-core-simd-lstm.js'),mesin=r('src/worker.js'),app=['i18n','prep','reader','parse','categorize','sheet','encryption','excel','folder','guide','app'].map(f=>r(`src/${f}.js`)).join('\n').replace('%VERSI%',r('version.txt').trim()),gaya=tema(r('src/style.css')).replace('/*PEGAS*/',pegas()).replace('/*BENTUK*/',bentuk());
for(const s of [inti,mesin,app]) if(/<\/script|<!--/i.test(s)) throw 'isi skrip nabrak tag';
const csp=`default-src 'none'; script-src ${sha(inti)} ${sha(mesin)} ${sha(app)} ${sha(awal)} 'wasm-unsafe-eval'; worker-src blob: 'self'; manifest-src 'self'; style-src ${sha(gaya)}; img-src blob: data: 'self'; connect-src https://script.google.com https://script.googleusercontent.com; form-action 'none'; base-uri 'none'`;
const isi={AWAL:awal,CSP:csp,GAYA:gaya,WASM:zlib.gzipSync(fs.readFileSync(nm+'tesseract.js-core/tesseract-core-simd-lstm.wasm'),{level:9}).toString('base64'),IND:fs.readFileSync(nm+'@tesseract.js-data/ind/4.0.0_best_int/ind.traineddata.gz').toString('base64'),INTI:inti,MESIN:mesin,SKRIP:r('apps-script/Code.gs'),IZIN:r('apps-script/appsscript.json'),APP:app};
const ver=crypto.createHash('sha256').update(JSON.stringify([app,gaya,awal,mesin,inti,isi.SKRIP,r('src/page.html')])).digest('hex').slice(0,12);isi.RILIS=ver;
const h=r('src/page.html').replace(/%([A-Z]+)%/g,(m,k)=>k in isi?isi[k]:m);fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/catatan-pengeluaran.html',h);console.log((h.length/1e6).toFixed(2)+' MB');

// Versi APK: halaman yang sama, tapi gak boleh nyambung ke mana-mana. 'self' itu isi APK-nya sendiri.
fs.mkdirSync('dist/apk',{recursive:true});fs.writeFileSync('dist/apk/index.html',h.replace(csp,csp.replace(/connect-src [^;]*/,"connect-src 'self'")));
// Versi APK Cloud: isi APK-nya sendiri, ditambah skrip di Google kayak di web. Selain itu tetep ditolak.
fs.mkdirSync('dist/cloud',{recursive:true});fs.writeFileSync('dist/cloud/index.html',h.replace(csp,csp.replace(/connect-src /,"connect-src 'self' ")));
// Versi PWA: halaman yang sama plus sw.js. Manifest dan ikonnya diambil dari akar repo.
fs.mkdirSync('dist/pwa',{recursive:true});fs.writeFileSync('dist/pwa/index.html',h);
fs.writeFileSync('dist/pwa/sw.js',r('pwa/sw.js').replace('%VER%',ver));
for(const f of ['manifest.webmanifest','ikon-192.png','ikon-512.png','ikon-maskable.png'])fs.copyFileSync('../'+f,'dist/pwa/'+f);
