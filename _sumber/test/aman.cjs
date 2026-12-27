// Penjaga skrip: siapa yang boleh nyambung, dan apa yang terjadi waktu orang lain tau alamatnya.
const G=require('./palsu/google.cjs'),fs=require('fs'),vm=require('vm');let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const K='a'.repeat(64),B='b'.repeat(64),H='2026-12-27',jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','x',[['Contoh lama','2026-12-25','Dapur & makan',30000]]);
const pasang=(d,kunci,kode)=>d.post({aksi:'pasang',kunci,hari:H,kode}),lihat=(d,kunci)=>d.post({aksi:'lihat',kunci,hari:H}),AKSI=['pasang','lihat','cek','kirim','hapus','ubah','aneh'];
const br=[{id:'tr0001aaaa',tgl:'2026-12-27',pos:'Laundry',jumlah:1000,ket:'x'}],asal=JSON.stringify(jan.s.g);
// Orang luar: semua aksi ditolak, gak ada isi sheet yang ikut kejawab, dan sheet-nya gak kebuka.
for(const [nama,siap] of [['belum pernah dipasang',()=>{}],['udah nyambung',d=>pasang(d,K,d.kode())],['habis resetKunci',d=>{pasang(d,K,d.kode());d.box.resetKunci()}],['kode lagi aktif',d=>d.kode()]]){
 const d=G.dunia([jan]);siap(d);let buka=0;const o=d.box.SpreadsheetApp.openById;d.box.SpreadsheetApp.openById=i=>{buka++;return o(i)};
 const j=[];for(const kunci of [B,'','ditutup',null,undefined,{},[B],'A'.repeat(64),'__proto__'])for(const aksi of AKSI)j.push(d.post({aksi,kunci,hari:H,baris:br}));
 ok(j.every(r=>r.ok===false&&['kunci','sambung'].includes(r.kode)&&!/Keuangan|docs\.google|Contoh/.test(JSON.stringify(r)))&&!buka,nama+': '+j.length+' kiriman orang luar ditolak');
}
ok(JSON.stringify(jan.s.g)===asal,'isi sheet gak berubah');ok(!/Keuangan J|docs\.google|Contoh/.test(G.dunia([jan]).box.doGet().t),'doGet gak bocorin data');
// Kode sambung
let d=G.dunia([jan]),k=d.kode();ok(/^([A-HJ-NP-Z2-9]{4}-){2}[A-HJ-NP-Z2-9]{4}$/.test(k)&&!JSON.stringify(d.prop).includes(k.replace(/-/g,'')),'kode kebaca di log, yang disimpan cuma sidiknya');
ok(pasang(d,K,' '+k.toLowerCase().replace(/-/g,' ')).ok,'huruf kecil dan spasi gak masalah');ok(!JSON.stringify(d.prop).includes(K)&&d.prop.kunci==='ditutup','kunci HP gak pernah disimpan utuh');
ok(pasang(d,B,k).kode==='sambung','kode cuma sekali pakai');ok(pasang(d,K,'').ok&&lihat(d,K).ok,'HP yang sama nyoba lagi habis jawabannya putus: tetep bisa');
k=d.kode();ok(lihat(d,K).ok,'kode baru dibikin: HP lama tetep jalan');ok(pasang(d,B,k).ok&&lihat(d,B).ok&&lihat(d,K).kode==='kunci','HP baru masuk, kunci lama mati');
k=d.kode();{const j=JSON.parse(d.prop.sambung);j.habis=Date.now()-1;d.prop.sambung=JSON.stringify(j)}ok(pasang(d,K,k).kode==='sambung'&&lihat(d,K).kode==='kunci'&&lihat(d,B).ok,'lewat 10 menit: hangus');
k=d.kode();for(let i=0;i<4;i++)pasang(d,K,'SALAHXX'+i);ok(d.prop.sambung&&lihat(d,B).ok,'4 kali salah: masih bisa');for(let i=0;i<9;i++)pasang(d,K,'');ok(!!d.prop.sambung,'kode kosong gak kehitung salah');pasang(d,K,'SALAH');ok(!d.prop.sambung&&pasang(d,K,k).kode==='sambung','5 kali salah: kode bener pun hangus');ok(lihat(d,B).ok,'HP yang udah nyambung gak ikut kekunci');
{const a=new Set();for(let i=0;i<300;i++)a.add(d.kode());ok(a.size===300,'kodenya acak')}
// Kunci dicek sebelum ngantre
d=G.dunia([jan]);pasang(d,K,d.kode());let antre=0;d.box.LockService.getScriptLock=()=>({tryLock:()=>{antre++;return true},releaseLock(){}});lihat(d,B);ok(antre===0,'kiriman kunci salah gak ikut ngantre');lihat(d,K);ok(antre===1,'kiriman sah tetep ngantre');
// Aksi pasang dari kunci asing juga ditolak sebelum ngantre, selama gak ada kode sambung yang masih berlaku.
{const hitung=siap=>{const d=G.dunia([jan]);siap(d);let n=0;const P=d.prop;d.box.LockService.getScriptLock=()=>({tryLock:()=>{n++;return true},releaseLock(){}});return{d,P,n:()=>n}},basi=d=>{d.kode();const j=JSON.parse(d.prop.sambung);j.habis=Date.now()-1;d.prop.sambung=JSON.stringify(j)};
for(const [nama,siap] of [['belum ada kode',()=>{}],['kodenya basi',basi],['habis resetKunci',d=>{pasang(d,K,d.kode());d.kode();d.box.resetKunci()}],['udah nyambung',d=>pasang(d,K,d.kode())]]){const h=hitung(siap),a=JSON.stringify(h.P);for(const kode of ['','NGAWUR','ABCD-2345-EFGH',null,{}])ok(pasang(h.d,B,kode).kode==='sambung'&&h.n()===0,nama+', pasang pakai kode '+JSON.stringify(kode)+': gak ngambil lock');ok(JSON.stringify(h.P)===a,nama+': propertinya gak berubah')}
{let kd;const h=hitung(d=>{kd=d.kode()});ok(pasang(h.d,B,'').kode==='sambung'&&h.n()===0,'kode aktif tapi dikosongin: gak ngambil lock');ok(pasang(h.d,B,'SALAH').kode==='sambung'&&h.n()===1&&JSON.parse(h.P.sambung).salah===1,'kode aktif, tebakan salah: kehitung di dalam lock');ok(pasang(h.d,K,kd).ok,'kode yang bener tetep bisa')}
// Kodenya keburu dipakai HP lain atau hangus waktu masih ngantre: dicek ulang di dalam lock.
{const d=G.dunia([jan]),kd=d.kode(),P=d.prop;d.box.LockService.getScriptLock=()=>({tryLock:()=>{delete P.sambung;return true},releaseLock(){}});ok(pasang(d,B,kd).kode==='sambung'&&!P.sidik,'kode hangus waktu ngantre: tetep ditolak')}
{const d=G.dunia([jan]);pasang(d,K,d.kode());ok(pasang(d,K,'').ok,'HP yang udah nyambung tetep bisa pasang tanpa kode')}}
// Kuncinya diputus atau diganti waktu kiriman sah masih ngantre: gak jadi ditulis.
for(const aksi of ['kirim','hapus','ubah','lihat','pasang']){d=G.dunia([jan]);pasang(d,K,d.kode());const P=d.prop;d.box.LockService.getScriptLock=()=>({tryLock:()=>{P.kunci='ditutup';delete P.sidik;return true},releaseLock(){}});const r=d.post({aksi,kunci:K,hari:H,baris:br});ok(!r.ok&&['kunci','sambung'].includes(r.kode)&&JSON.stringify(jan.s.g)===asal,'diputus waktu ngantre, '+aksi+' ditolak')}
// Kode sambung cuma muncul di log sekali, waktu dibikin.
d=G.dunia([jan]);k=d.kode();pasang(d,B,'SALAH');pasang(d,K,k);lihat(d,K);d.box.resetKunci();ok(d.log.filter(x=>x.includes(k)).length===1&&!d.log.some(x=>x.includes(K)||x.includes('SALAH')),'log cuma nyebut kodenya waktu ditampilin');
// Pindah dari skrip lama. Deployment lama dan baru berbagi properti yang sama.
for(const [nama,isi] of [['versi 1',fs.readFileSync(__dirname+'/palsu/Kode-1.gs','utf8')]]){
 const lama=G.dunia([jan],'',{isi}),baru=G.dunia([jan]);for(const x of [lama,baru]){const P={getProperty:q=>q in lama.prop?lama.prop[q]:null,setProperty:(q,v)=>{lama.prop[q]=String(v)},deleteProperty:q=>{delete lama.prop[q]}};x.box.PropertiesService.getScriptProperties=()=>P}
 pasang(lama,K);const c=baru.kode();ok(lihat(lama,K).ok,nama+': alamat lama tetep jalan sampai HP pindah');ok(pasang(baru,B,c).ok&&lihat(baru,B).ok,nama+': HP pindah ke alamat baru');
 ok([K,B,'c'.repeat(64)].every(q=>['pasang','lihat','kirim'].every(aksi=>lama.post({aksi,kunci:q,hari:H,baris:br}).kode==='kunci')),nama+': alamat lama mati total, gak bisa diklaim');
 baru.box.resetKunci();ok(pasang(lama,'c'.repeat(64)).kode==='kunci',nama+': resetKunci gak ngebuka alamat lama');
 delete lama.prop.kunci;delete lama.prop.sidik;baru.kode();ok(pasang(lama,'c'.repeat(64)).kode==='kunci',nama+': kunci yang kosong ditutup begitu kodeSambung jalan');
}
d=G.dunia([jan]);d.prop.kunci=K;ok(lihat(d,K).kode==='kunci'&&pasang(d,K).kode==='sambung'&&!d.prop.sidik,'kunci dari skrip lama gak laku tanpa kode');ok(pasang(d,K,d.kode()).ok&&!JSON.stringify(d.prop).includes(K),'pakai kode baru bisa, kunci lamanya kehapus dari properti');
console.log(g?g+' GAGAL':'semua lolos');
