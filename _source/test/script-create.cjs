// buatSheet: file baru buat periode hari ini langsung bisa dipakai, dan file yang udah ada gak disentuh.
const G=require('./fake/google.cjs');let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};const K='a'.repeat(64);
const jam=t=>class extends Date{constructor(...a){a.length?super(...a):super(t)}static now(){return +new Date(t)}static[Symbol.hasInstance](x){return Object.prototype.toString.call(x)==='[object Date]'}};
const uji=(t,files=[],o={})=>{const d=G.dunia(files,undefined,{Date:jam(t+'T10:00:00+07:00'),...o});d.files=files;return d};
for(const pemisah of [';',',']){
 const d=uji('2027-02-10',[],{pemisah});d.box.buatSheet();ok(d.files.length===1&&d.files[0].nama==='Keuangan Februari 2027 (1 Feb - 28 Feb)','dibikin: '+d.files[0].nama);
 let r=d.post({aksi:'pasang',kunci:K,hari:'2027-02-10',kode:d.kode()});ok(r.ok&&!r.lewat&&r.pos.length===11&&r.pos.every(p=>p.terpakai===0),'langsung bisa disambungin, pemisah '+pemisah);
 const b=(id,pos,jumlah,ket)=>({id:'tr'+id+'aaaa',tgl:'2027-02-10',pos,jumlah,ket,cat:''}),A=[b(1,'Air',5000,'a'),b(2,'Laundry',7000,'b'),b(3,'Air',2000,'c')];
 r=d.post({aksi:'kirim',kunci:K,baris:A});ok(r.hasil.every(x=>x.status==='terkirim'),'bisa dikirimin');const s=d.files[0].s,t=()=>[1,2,3].map(j=>s.nilai(15,j)).join();
 r=d.post({aksi:'lihat',kunci:K,hari:'2027-02-10'});ok(r.pos.find(p=>p.pos==='Air').terpakai===7000&&r.pos.find(p=>p.pos==='Air').sisa===-7000&&t()==='0,14000,-14000','rumusnya ngitung '+t());
 r=d.post({aksi:'hapus',kunci:K,baris:[A[0]]});ok(r.hasil[0].status==='dihapus'&&t()==='0,9000,-9000','hapus baris pertama: totalnya ikut '+JSON.stringify(r)+t());
 const n0=JSON.stringify(s.g.map(x=>x.map(String)));d.box.buatSheet();ok(d.files.length===1&&JSON.stringify(s.g.map(x=>x.map(String)))===n0&&d.log.pop().includes('Gak jadi'),'dijalanin lagi: gak bikin dobel, gak nyentuh isinya');
 // periode berikutnya ikut pos dan anggaran file terakhir
 s.g[4][1]=900000;const e=uji('2027-03-02',d.files,{pemisah});e.box.buatSheet();ok(e.files.length===2&&e.files[1].nama==='Keuangan Maret 2027 (1 Mar - 31 Mar)','bulan depan: '+e.files[1].nama);r=e.post({aksi:'pasang',kunci:K,hari:'2027-03-02',kode:e.kode()});ok(r.pos[0].anggaran===900000&&r.pos.every(p=>p.terpakai===0),'anggarannya kebawa, terpakainya nol');
}
// namanya selalu kebaca lagi, tanggalnya pas, dan nyambung tanpa bolong
const x=uji('2027-01-01').box;let jelek=[];for(const m of [1,2,10,25,28])for(let h=Date.UTC(2026,10,1);h<Date.UTC(2028,3,1);h+=864e5){const i=new Date(h).toISOString().slice(0,10),p=x.periodeBaru_(i,m),n=x.bacaNama_(p.nama);if(!n||n.a!==p.a||n.z!==p.z||!(p.a<=i&&i<=p.z)||+p.a.slice(8)!==m)jelek.push(i+' '+m+' '+p.nama)}ok(!jelek.length,'nama tiap hari selama 17 bulan bener '+jelek.slice(0,3));
ok(x.periodeBaru_('2026-12-27',25).nama==='Keuangan Januari 2027 (25 Des - 24 Jan)','polanya sama kayak contoh di halaman');
const l=uji('2027-01-25',[G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','Jan',[])]);l.box.buatSheet();ok(l.files.length===1,'tanggalnya nabrak file lama: gak jadi');
// ---------- diminta dari HP: file bulan yang kelewat dan anggaran ----------
{const jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','Jan',[]),asli=JSON.stringify(jan.s.g.map(x=>x.map(String))),d=uji('2027-04-10',[jan],{telat:true}),P=[['Dapur & makan',1500000],['Pos baru',0],['=JAHAT()',5],['Total',9],['Pos baru',7]],m=x=>d.post({kunci:K,...x});
 ok(m({aksi:'bikin',hari:'2027-02-01',pos:P}).kode==='kunci'&&d.files.length===1,'belum nyambung: gak bisa nyuruh bikin file');d.post({aksi:'pasang',kunci:K,hari:'2027-04-10',kode:d.kode()});
 let r=m({aksi:'lihat',hari:'2027-04-10',mulai:1});ok(r.lewat&&r.usul.nama==='Keuangan April 2027 (25 Mar - 24 Apr)','periodenya ikut file yang udah ada, bukan setelan HP: '+r.usul.nama);
 const b=(id,tgl)=>({id:'su'+id+'aaaa',tgl,pos:'Dapur & makan',jumlah:1000*id,ket:'n'+id,cat:''}),B=[b(1,'2027-01-30'),b(2,'2027-02-28'),b(3,'2027-04-01')];r=m({aksi:'cek',baris:B,mulai:1});ok(r.hasil.map(x=>x.status+x.usul.a).join()==='tanpa_sheet2027-01-25,tanpa_sheet2027-02-25,tanpa_sheet2027-03-25','yang belum ada filenya dikasih usul');
 for(const x of r.hasil)ok(m({aksi:'bikin',hari:x.usul.a,pos:P,mulai:1}).baru===true,'dibikin '+x.usul.nama);
 ok(d.files.length===4&&m({aksi:'bikin',hari:'2027-02-01',pos:P}).baru===false&&d.files.length===4,'Drive telat nampilin yang baru: tetep gak dibikin dobel');ok(d.files.slice(1).every(f=>/^Keuangan /.test(f.nama)),'namanya udah jadi');
 r=m({aksi:'kirim',baris:B});ok(r.hasil.every(x=>x.status==='terkirim'),'tiga bulan sekaligus masuk ke filenya masing-masing');ok(m({aksi:'kirim',baris:B}).hasil.every(x=>x.status==='sudah'),'dikirim ulang: gak dobel');
 r=m({aksi:'lihat',hari:'2027-04-10'});ok(!r.lewat&&JSON.stringify(r.pos.map(x=>[x.pos,x.anggaran]))===JSON.stringify([['Dapur & makan',1500000],['Pos baru',0],['JAHAT()',5]])&&r.pos[0].terpakai===3000,'posnya bersih, dan jumlahnya kehitung');
 ok(JSON.stringify(jan.s.g.map(x=>x.map(String)))===asli,'file lama gak kesentuh');
 for(const h of ['2099-01-01','2010-01-01','besok','2027-02-31x'])ok(m({aksi:'bikin',hari:h,pos:P}).kode==='salah','ditolak: '+h);ok(m({aksi:'bikin',hari:'2026-10-01',pos:[]}).kode==='salah'&&d.files.length===4,'tanpa pos: ditolak');
 // anggaran
 const s=d.files[3].s;s.g[5][1]=()=>77;r=m({aksi:'anggaran',hari:'2027-04-10',pos:[['Dapur & makan',2000000],['Pos baru',9],['Entah',1]]});ok(r.hasil.map(x=>x.status).join()==='diubah,rumus,pos_asing'&&s.nilai(4,1)===2000000&&s.nilai(5,1)===77,'anggaran: diganti, yang rumus dibiarin');
 ok(d.files[2].s.nilai(4,1)===1500000,'periode lain gak ikut keganti');ok(m({aksi:'anggaran',hari:'2028-04-10',pos:P}).kode==='kosong','periode yang gak ada: ditolak')}
{const d=uji('2027-02-10',[]);let r=d.post({aksi:'pasang',kunci:K,hari:'2027-02-10',kode:d.kode(),bikin:true,mulai:25});ok(r.ok&&r.lewat&&r.nama===''&&r.usul.nama==='Keuangan Februari 2027 (25 Jan - 24 Feb)','belum punya file sama sekali: bisa nyambung, periodenya ikut HP');
 const l=d.box.isiContoh_;d.box.isiContoh_=()=>{throw Error('putus')};r=d.post({aksi:'bikin',kunci:K,hari:'2027-02-10',mulai:25,pos:[['Air',1]]});ok(!r.ok&&d.post({aksi:'lihat',kunci:K,hari:'2027-02-10'}).kode==='kosong','gagal di tengah: yang setengah jadi gak dikira file periode');d.box.isiContoh_=l;
 ok(d.post({aksi:'bikin',kunci:K,hari:'2027-02-10',mulai:25,pos:[['Air',1]]}).baru,'dicoba lagi: jadi')}
{const j=G.berkas('jan','Keuangan Januari 2027 (1 Jan - 31 Jan)','Jan',[]),d=uji('2027-03-10',[j]);d.box.LINK_SHEET=['https://docs.google.com/spreadsheets/d/jan/edit'];d.post({aksi:'pasang',kunci:K,hari:'2027-03-10',kode:d.kode()});d.post({aksi:'bikin',kunci:K,hari:'2027-02-10',pos:[['Air',1]]});ok(d.post({aksi:'lihat',kunci:K,hari:'2027-02-10'}).lewat===false,'LINK_SHEET diisi: file yang baru dibikin ikut ketemu')}
console.log(g?g+' GAGAL':'semua lolos');
