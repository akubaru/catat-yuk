// Gambar ulang ikon ke dist/. Yang dipakai situs ada di akar repo.
// Manifest gak bisa beda ikon buat mode terang dan gelap, jadi warnanya terang terus.
import fs from 'fs';import { chromium } from 'playwright';import { CHROME } from '../test/helpers.mjs';
fs.mkdirSync('dist',{recursive:true});
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']}),DASAR='#d9f7e8',STRUK='#006b4a';
const g=(n,rx,k)=>`<style>*{margin:0}</style><svg width="${n}" height="${n}" viewBox="0 0 100 100" style="display:block"><rect width="100" height="100" rx="${rx}" fill="${DASAR}"/><g transform="translate(50 50) scale(${k}) translate(-12 -12)" fill="none" stroke="${STRUK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path fill="${STRUK}" d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path stroke="${DASAR}" d="M9.2 8h5.6M9.2 12h5.6"/></g></svg>`;
for(const [f,n,rx,k] of [['ikon-192',192,24,2.7],['ikon-512',512,24,2.7],['ikon-maskable',512,0,2.2]]){const p=await b.newPage({viewport:{width:n,height:n}});await p.setContent(g(n,rx,k));await p.screenshot({path:`dist/${f}.png`,omitBackground:true})}
await b.close();
