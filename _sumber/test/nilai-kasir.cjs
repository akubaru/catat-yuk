const U=require('../src/parse.js'),fs=require('fs'),D=process.argv[2]||'kasir',k={};for(const f of fs.readdirSync('uji'))if(f.startsWith('kata-'+D+'-'))Object.assign(k,JSON.parse(fs.readFileSync('uji/'+f)));
const t=JSON.parse(fs.readFileSync('uji/'+D+'/truth.json')),S=[0,1,2].map(()=>({n:0,jml:0,tgl:0,nama:0,jenis:0,salahDiam:0}));
for(const f in t){const x=t[f],u=U.urai(k[f],{kini:new Date(2026,11,25,21),jenis:process.argv[3]}),q=u.item[0]||{},s=S[x.m],a=q.jumlah===x.n,b=q.tanggal===x.tgl,c=String(q.nama||'').toLowerCase()===x.nama.toLowerCase();s.n++;s.jml+=a&&u.item.length===1;s.tgl+=b;s.nama+=c;s.jenis+=u.jenis==='kasir';if(!a&&q.jumlah&&!(q.yakin<80))s.salahDiam++;
 if(!(a&&b&&c))console.log(f,JSON.stringify([x.n,x.tgl,x.nama]),'=>',u.jenis,u.item.length,q.jumlah,q.tanggal,q.nama,Math.round(q.yakin))}
S.forEach((s,i)=>console.log(['rapi','biasa','jelek'][i],JSON.stringify(s)));
