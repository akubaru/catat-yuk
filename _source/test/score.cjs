const U=require('../src/parse.js'),fs=require('fs');const D=process.argv[2]||'shots';const k={};for(const f of fs.readdirSync('tmp'))if(f.startsWith('kata-'+D+'-'))Object.assign(k,JSON.parse(fs.readFileSync('tmp/'+f)));
const t=JSON.parse(fs.readFileSync('tmp/'+D+'/truth.json'));
const S={n:0,jml:0,tgl:0,nama:0,arah:0,semua:0,lebih:0,rendah:0,salahJumlahTakDitandai:0};const nm=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'');
for(const n in t){const h=U.urai(k[n],{kini:new Date(2026,11,25,21)}).item;S.lebih+=Math.max(0,h.length-t[n].items.length);const sisa=[...h];
 t[n].items.forEach((x,i)=>{S.n++;let j=sisa.findIndex(q=>q.jumlah===x.amt&&nm(q.nama)===nm(x.name));if(j<0)j=sisa.findIndex(q=>q.jumlah===x.amt);if(j<0)j=sisa.findIndex(q=>nm(q.nama)===nm(x.name));const q=j<0?{}:sisa.splice(j,1)[0];
  const a=q.jumlah===x.amt,b=q.tanggal===x.date,c=nm(q.nama||'')===nm(x.name),d=!!q.masuk===x.cr;S.jml+=a;S.tgl+=b;S.nama+=c;S.arah+=d;S.semua+=a&&b&&c&&d;if(q.yakin<80)S.rendah++;if(!a&&!(q.yakin<80))S.salahJumlahTakDitandai++;
  if(!(a&&b&&c&&d))console.log(n,i,JSON.stringify(x),'=>',q.nama,q.tanggal,q.jumlah,q.masuk,q.yakin)});}
console.log(JSON.stringify(S));
