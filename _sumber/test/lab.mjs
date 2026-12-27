// Lab: jalankan mesin di Chromium, simpan kata hasil OCR per gambar supaya parser bisa diuji cepat.
import { CHROME } from './alat.mjs';
import { chromium } from 'playwright'; import fs from 'fs'; import zlib from 'zlib';
const lang=process.argv[2]||'ind', psm=process.argv[3]||'11',D='uji/'+(process.argv[4]||'shots'),[SH,SN]=(process.argv[5]||'0/1').split('/').map(Number);
const nm='node_modules/'; const gz=f=>zlib.gzipSync(fs.readFileSync(f)).toString('base64');
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});const p=await b.newPage();p.on('console',m=>console.log('>',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
const data=fs.readFileSync(nm+'@tesseract.js-data/ind/4.0.0_best_int/ind.traineddata.gz').toString('base64');
await p.setContent(`<body><script type=t id=d-wasm>${gz(nm+'tesseract.js-core/tesseract-core-simd-lstm.wasm')}</script><script type=t id=d-ind>${data}</script><script id=inti></script><script id=mesin></script>`);
await p.evaluate(([a,m,r,q,u])=>{document.getElementById('inti').textContent=a;document.getElementById('mesin').textContent=m;const s=document.createElement('script');s.textContent=a+'\n'+m+'\n'+r+'\n'+q+'\n'+u+';window.UJI=[];window.Pembaca=Pembaca;';document.body.append(s)},[fs.readFileSync(nm+'tesseract.js-core/tesseract-core-simd-lstm.js','utf8'),fs.readFileSync('src/mesin.js','utf8'),fs.readFileSync('src/prep.js','utf8'),fs.readFileSync('src/pembaca.js','utf8'),fs.readFileSync('src/parse.js','utf8')]);
const out={};let T=0;for(const f of fs.readdirSync(D).filter(f=>/png|jpg/.test(f)).filter((_,i)=>i%SN==SH)){const b64=fs.readFileSync(D+'/'+f).toString('base64');const t=Date.now();
 out[f]=await p.evaluate(async([d,psm,foto])=>{Pembaca.psm=psm;const u=Uint8Array.from(atob(d),c=>c.charCodeAt(0));if(foto){UJI.length=0;const h=await Pembaca.struk(new Blob([u]));return{mutu:[...new Set([...h.sebab,...h.item.flatMap(x=>x.mutu||[])])],ukur:UJI.find(b=>b.m),kata:h.kata,item:h.item,bacaan:UJI.filter(b=>Array.isArray(b[0])&&typeof b[0][0]==='object')}}const h=await Pembaca.baca(new Blob([u]));return h.kata.map(k=>({...k}))},[b64,psm,/kasir/.test(D)]);T+=Date.now()-t}
console.log('ulang',JSON.stringify(await p.evaluate(()=>UJI)));console.log('cara',await p.evaluate(()=>Pembaca.cara()),'ms',T);fs.writeFileSync(`uji/kata-${D.split('/').pop()}-${SH}.json`,JSON.stringify(out));await b.close();
