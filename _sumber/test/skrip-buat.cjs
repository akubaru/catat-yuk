// buatSheet: file baru buat periode hari ini langsung bisa dipakai, dan file yang udah ada gak disentuh.
const G=require('./palsu/google.cjs');let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};const K='a'.repeat(64);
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
console.log(g?g+' GAGAL':'semua lolos');
