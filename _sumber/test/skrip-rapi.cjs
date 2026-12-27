// Skrip versi 2: ngapus dan ganti keterangan baris kirimannya sendiri, dan gak nyentuh yang lain.
const G=require('./palsu/google.cjs');let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const K='a'.repeat(64),jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','Jan',[['Ketikan sendiri','2026-12-26','Laundry',20000,'jangan disentuh'],['Kopi','2026-12-27','Air',5000]]),des=G.berkas('des','Keuangan Desember 2026 (25 Nov - 24 Des)','Des',[]),d=G.dunia([des,jan]);
const b=(id,tgl,pos,jumlah,ket,x)=>({id:'tr'+id+'aaaa',tgl,pos,jumlah,ket,cat:'',...x}),post=(aksi,a)=>d.post({aksi,kunci:K,baris:a}),st=r=>r.hasil?r.hasil.map(x=>x.status).join():JSON.stringify(r),nama=s=>s.s.g.slice(34).filter(r=>r[0]!=='').map(r=>r[0]).join(),isi=()=>JSON.stringify([jan.s.g,des.s.g].map(g=>g.map(r=>r.map(x=>typeof x==='function'?'f':x)).filter(r=>r.some(x=>x!==''))));
ok(d.post({aksi:'pasang',kunci:K,hari:'2026-12-27',kode:d.kode()}).versi===3&&d.post({aksi:'lihat',kunci:K,hari:'2026-12-27'}).versi===3,'bilang versinya');ok(G.dunia([jan],'Kode-1.gs').post({aksi:'pasang',kunci:K,hari:'2026-12-27'}).versi===undefined,'yang lama nggak');
const A=[b(1,'2026-12-27','Laundry',45000,'Satu'),b(2,'2026-12-24','Air',12000,'Bulan lalu'),b(3,'2026-12-28','Air',7000,'Tiga',{cat:'awal'}),b(4,'2026-12-28','Listrik',9000,'Empat'),b(5,'2026-12-29','Air',1000,'Kembar'),b(6,'2026-12-29','Air',1000,'Kembar'),b(7,'2026-12-30','Air',1000,'Beda A'),b(8,'2026-12-30','Air',1000,'Beda B'),b(9,'2026-12-31','Air',100,'=Rumus')];ok(st(post('kirim',A)).split(',').every(x=>x=='terkirim'),'kekirim');
ok(d.post({aksi:'hapus',kunci:'b'.repeat(64),baris:[A[0]]}).kode==='kunci','kunci salah ditolak');ok(post('hapus',[]).kode==='isi'&&post('hapus',Array(101).fill(A[0])).kode==='isi','jumlah aneh ditolak');
// yang gak boleh disentuh
let a0=isi();ok(st(post('hapus',[b(77,'2026-12-26','Laundry',20000,'Ketikan sendiri'),b(78,'2026-12-27','Air',5000,'Kopi')]))=='asing,asing','ketikan sendiri: dibiarin');
ok(st(post('hapus',[A[4],{...A[0],ket:'Lain'},{...A[2],jumlah:7001},{...A[3],pos:'Gak ada'},{...A[1],tgl:'2025-01-01'},{...A[8],tgl:'x'}]))=='kembar,beda,hilang,pos_asing,tanpa_sheet,salah','kembar, beda, hilang, dan lainnya');ok(isi()===a0,'gak ada yang berubah');
const no=n=>jan.s.g.findIndex(r=>r[0]===n);jan.s.g[no('Empat')][8]='punyaku';a0=isi();ok(st(post('hapus',[A[3]]))=='ada_lain'&&isi()===a0,'ada isi lain di barisnya: dibiarin');jan.s.g[no('Empat')][8]='';
// hapus beberapa sekaligus, dua file
ok(st(post('hapus',[A[0],A[1],A[3],A[7],A[8]]))=='dihapus,dihapus,dihapus,dihapus,dihapus','hapus lima, termasuk yang tanggalnya sama tapi namanya beda');ok(nama(jan)=='Ketikan sendiri,Kopi,Tiga,Kembar,Kembar,Beda A'&&nama(des)=='','sisanya bener: '+nama(jan));ok(jan.s.dihapus.map(r=>r[0]).sort().join()=='Beda B,Empat,Rumus,Satu','yang kehapus persis itu');
ok(st(post('hapus',[A[0],A[1]]))=='hilang,hilang','diulang: gak ngapus yang lain');
let l=d.post({aksi:'lihat',kunci:K,hari:'2026-12-27'});ok(l.pos.find(x=>x.pos=='Laundry').terpakai===20000&&l.pos.find(x=>x.pos=='Listrik').terpakai===0,'totalnya ikut turun');
ok(st(post('kirim',[b(20,'2026-12-31','Laundry',3000,'Baru')]))=='terkirim'&&nama(jan).endsWith('Beda A,Baru'),'habis itu tetep bisa nambah di bawah');
// lagi diedit orang pas mau dihapus
{const s=jan.s,asli=s.getRange.bind(s);let sekali=1;s.getRange=(r,c,n,m)=>{if(sekali&&n===1&&m===5){sekali=0;s.g[r-1][3]=999}return asli(r,c,n,m)};ok(st(post('hapus',[b(20,'2026-12-31','Laundry',3000,'Baru')]))=='beda'&&s.g[no('Baru')][3]===999,'keburu diubah di sheet: gak jadi dihapus');s.getRange=asli;s.g[no('Baru')][3]=3000}
jan.s.kunci=no('Baru')+1;ok(st(post('hapus',[b(20,'2026-12-31','Laundry',3000,'Baru'),A[6]]))=='gagal,dihapus','baris dilindungi: yang lain tetep jalan');jan.s.kunci=0;
// ganti keterangan
const U={...A[2],ketBaru:'=Tiga baru',catBaru:'akhir'};ok(st(post('ubah',[U]))=='diubah','ganti keterangan');let r=jan.s.g[no('Tiga baru')];ok(r&&r[4]==='akhir'&&r[3]===7000&&r[2]==='Air','cuma keterangan dan catatannya, awalan rumus dibuang');ok(st(post('ubah',[U]))=='diubah'&&nama(jan)=='Ketikan sendiri,Kopi,Tiga baru,Kembar,Kembar,Baru','diulang: aman');
r[4]='catatanku';ok(st(post('ubah',[{...U,ket:'Tiga baru',cat:'akhir',ketBaru:'Tiga lagi',catBaru:'timpa'}]))=='diubah'&&jan.s.g[no('Tiga lagi')][4]==='catatanku','catatan yang diisi di sheet gak ditimpa');ok(st(post('ubah',[{...A[4],ketBaru:'x'},{...b(77,'2026-12-26','Laundry',20000,'Ketikan sendiri'),ketBaru:'x'}]))=='kembar,asing','kembar dan ketikan sendiri: dibiarin');
// kiriman putus, terus barisnya dihapus
jan.s.gagal='sesudah';post('kirim',[b(30,'2027-01-02','Air',4000,'Putus')]);ok(st(post('hapus',[b(30,'2027-01-02','Air',4000,'Putus')]))=='dihapus'&&no('Putus')<0,'kiriman yang jawabannya putus tetep dikenalin');
ok(jan.s.g[34][0]==='Ketikan sendiri'&&jan.s.g[34][4]==='jangan disentuh','baris ketikan sendiri utuh');console.log(g?g+' GAGAL':'semua lolos');
