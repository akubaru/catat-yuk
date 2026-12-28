const T=require('../src/categorize.js'),d=require('./'+(process.argv[2]||'test-names.json'));const h={};
for(const x of d){const r=T.tebak(x.nama);const o=h[x.jenis]=h[x.jenis]||{n:0,bener:0,salah:0,kosong:0,salahKuat:0};o.n++;if(!r.pos){o.kosong++;if(!x.pos.length)o.bener++}else if(x.pos.includes(r.pos))o.bener++;else{o.salah++;if(!r.lemah)o.salahKuat++}
 if(process.argv[3]&&!(x.pos.length?x.pos.includes(r.pos):!r.pos))console.log(x.jenis,x.nama,x.pos.join('/'),'=>',r.pos,r.lemah)}
console.table(h);
