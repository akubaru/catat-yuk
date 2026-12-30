// Tiruan Google buat ngetes: jalanin Code.gs asli lawan sheet karangan di memori.
const vm=require('vm'),fs=require('fs'),https=require('https'),cp=require('child_process');
const POS=['Sewa','Uang istri','Orang tua','Cicilan utang','BPJS','Internet','Listrik','Air','YouTube Premium','Dapur & makan','Kebutuhan bayi','Transportasi','Kebutuhan rumah','Laundry','Jasa bersih-bersih','Hiburan & pribadi'];
const EPOK=Date.UTC(1899,11,30);const serial=s=>Math.round((Date.parse(s+'T00:00:00Z')-EPOK)/864e5);
// Rumus yang dipakai buatSheet aja. pemisah: tanda yang diterima sheet-nya, yang lain jadi #ERROR!.
const hitung=(f,pemisah=';')=>t=>{const kol=k=>k.charCodeAt(0)-65,ang=(k,b)=>+t.nilai(b-1,kol(k))||0;let m;
 if(m=/^=SUMIF\((\w)\$(\d+):\w([;,])(\w)(\d+)([;,])(\w)\$\d+:\w\)$/.exec(f)){if(m[3]!==pemisah||m[6]!==pemisah)return '#ERROR!';let n=0;const cari=t.nilai(m[5]-1,kol(m[4]));for(let y=+m[2];y<=t.g.length;y++)if(t.nilai(y-1,kol(m[1]))===cari)n+=ang(m[7],y);return n}
 if(m=/^=(\w)(\d+)-(\w)(\d+)$/.exec(f))return ang(m[1],m[2])-ang(m[3],m[4]);
 if(m=/^=SUM\((\w)(\d+):\w(\d+)\)$/.exec(f)){let n=0;for(let y=+m[2];y<=+m[3];y++)n+=ang(m[1],y);return n}throw Error('rumus asing '+f)};
class Lembar{constructor(n,b=60,k=26){this.n=n;this.g=Array.from({length:b},()=>Array(k).fill(''));this.f={};this.tulisan=[]}
 getName(){return this.n}setName(n){this.n=n}setColumnWidth(){}getMaxRows(){return this.g.length}deleteRow(r){this.sebelumHapus&&this.sebelumHapus(r);if(this.kunci===r)throw Error('dilindungi');this.dihapus=(this.dihapus||[]).concat([this.g[r-1].slice()]);this.g.splice(r-1,1)}insertRowsAfter(a,n){for(let i=0;i<n;i++)this.g.splice(a,0,Array(26).fill(''))}
 getLastRow(){for(let i=this.g.length;i>0;i--)if(this.g[i-1].some(x=>x!==''))return i;return 0}getLastColumn(){return Math.max(0,...this.g.map(r=>{let j=r.length;while(j&&r[j-1]==='')j--;return j}))}
 nilai(i,j){let v=this.g[i][j];if(typeof v==='function')v=v(this);return v&&v.hari!==undefined?new Date(EPOK+v.hari*864e5-7*36e5):v}
 getRange(r,c,n=1,m=1){const s=this;return{getValues:()=>Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>s.nilai(r-1+i,c-1+j))),isBlank:()=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(s.g[r-1+i][c-1+j]!=='')return false;return true},
  setValues(v){if(v.length!==n||v.some(x=>x.length!==m))throw Error('ukuran');s.tulisan.push([r,c,n,m]);if(s.gagal==='sebelum'){s.gagal='';throw Error('putus sebelum nulis')}v.forEach((x,i)=>x.forEach((y,j)=>{if(typeof y==='string'&&/^[=+]/.test(y))throw Error('RUMUS!');s.g[r-1+i][c-1+j]=j===1&&m===5&&typeof y==='number'?{hari:y}:y}));if(s.gagal==='sesudah'){s.gagal='';throw Error('putus sesudah nulis')}return this},setValue(v){return this.setValues([[v]])},setFormula(f){s.g[r-1][c-1]=hitung(f,s.pemisah);return this},setFontWeight(){return this},setFontSize(){return this},setBackground(){return this},
  getFormula:()=>{const v=s.g[r-1][c-1];return typeof v==='function'?'=x':''},getNumberFormat:()=>c%2?'':(c===2?'d mmm yyyy':'"Rp"#,##0'),setNumberFormat(){return this}}}}
function berkas(id,nama,tab,baris){const at=new Lembar('Aturan'),s=new Lembar(tab),l=new Lembar('Transfer contoh');at.g[0][0]='Aturan karangan';l.g[2]=['Pos','Jumlah','Catatan',...Array(23).fill('')];
 s.g[0][0]='Anggaran contoh';['Pos','Anggaran','Terpakai','Sisa','% terpakai','Catatan'].forEach((x,j)=>s.g[6][j]=x);
 POS.forEach((p,i)=>{const r=7+i;s.g[r][0]=p;s.g[r][1]=(i+2)*50000;s.g[r][2]=t=>{let n=0;for(let y=34;y<t.g.length;y++)if(t.g[y][2]===p)n+=+t.g[y][3]||0;return n};s.g[r][3]=t=>t.g[r][1]-t.g[r][2](t)});s.g[23][0]='Total';s.g[25][0]='Tabungan';
 s.g[32][0]='Catatan transaksi';['Keterangan','Tanggal','Pos','Jumlah','Catatan'].forEach((x,j)=>s.g[33][j]=x);baris.forEach((b,i)=>{s.g[34+i].splice(0,5,b[0],{hari:serial(b[1])},b[2],b[3],b[4]||'')});
 return{id,nama,s,ss:{getSheets:()=>[at,s,l],getSpreadsheetTimeZone:()=>'Asia/Jakarta',getUrl:()=>'https://docs.google.com/spreadsheets/d/'+id+'/edit',getName:()=>nama}}}
function dunia(files,skrip='../../apps-script/Code.gs',o={}){const prop=o.prop||{};const log=[];
 const box={console,JSON,Date:o.Date||Date,Session:{getScriptTimeZone:()=>'Asia/Jakarta'},Math,Object,String,Number,Array,Error,RegExp,Logger:{log:x=>log.push(x)},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>k in prop?prop[k]:null,setProperty:(k,v)=>{if(v.length>9000)throw Error('properti kepanjangan');prop[k]=String(v)},deleteProperty:k=>delete prop[k]})},
 LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},Utilities:{getUuid:()=>require('crypto').randomUUID(),DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(a,s,c)=>Array.from(new Int8Array(require('crypto').createHash(a).update(s,c).digest())),formatDate:(d,z,f)=>new Date(+d+7*36e5).toISOString().slice(0,10)},
 ContentService:{MimeType:{JSON:'application/json'},createTextOutput:t=>({t,setMimeType(){return this}})},
 Drive:{Files:{list:()=>({files:files.filter(f=>!(o.telat&&/^baru/.test(f.id))).map(f=>({id:f.id,name:f.nama}))})}},SpreadsheetApp:{openById:i=>files.find(f=>f.id===i).ss,flush(){},create:nama=>{const s=new Lembar('Sheet1',1000),id='baru'+files.length;s.pemisah=o.pemisah;const ss={getSheets:()=>[s],getSpreadsheetTimeZone:()=>'Asia/Jakarta',getUrl:()=>'https://docs.google.com/spreadsheets/d/'+id+'/edit',getName:()=>f.nama,getId:()=>id,rename:n=>{f.nama=n},setSpreadsheetLocale(){},setSpreadsheetTimeZone(){}};const f={id,nama,s,ss};files.push(f);return ss}}};
 vm.createContext(box);vm.runInContext(o.isi||fs.readFileSync(__dirname+'/'+skrip,'utf8'),box);
 return{prop,log,box,kode:()=>{box.kodeSambung();return /: (\S+)/.exec(log[log.length-1])[1]},post:b=>JSON.parse(box.doPost({postData:{contents:typeof b==='string'?b:JSON.stringify(b)}}).t)}}
// Server: dua alamat Google ditiru, termasuk lompatan 302 dan header CORS.
function server(d,port,o={}){const D='/tmp/sert';if(!fs.existsSync(D+'/k')){fs.mkdirSync(D,{recursive:true});cp.execSync(`openssl req -x509 -newkey rsa:2048 -nodes -keyout ${D}/k -out ${D}/c -days 2 -subj /CN=tiruan 2>/dev/null`)}
 const simpan={};let no=0;const cat=[];const s=https.createServer({key:fs.readFileSync(D+'/k'),cert:fs.readFileSync(D+'/c')},(q,r)=>{let b='';q.on('data',x=>b+=x);q.on('end',()=>{const h=q.headers.host.split(':')[0];cat.push({h,m:q.method,u:q.url,origin:q.headers.origin,ref:q.headers.referer,ck:q.headers.cookie,b});const C={'Access-Control-Allow-Origin':'*'};
  if(q.method==='OPTIONS'){r.writeHead(405);return r.end()}
  if(h==='script.google.com'&&/^\/macros\/s\/[\w-]+\/exec$/.test(q.url)){if(o.login){r.writeHead(302,{Location:'https://accounts.google.com/masuk'});return r.end()}const j=q.method==='POST'?JSON.stringify(d.post(b,q.url)):d.box.doGet().t;const k=++no;simpan[k]=j;if(o.putus){o.putus=false;return q.socket.destroy()}r.writeHead(302,{...C,Location:'https://script.googleusercontent.com/macros/echo?user_content_key='+k});return r.end()}
  if(h==='script.googleusercontent.com'){if(o.rusak){o.rusak=false;r.writeHead(500,C);return r.end('<html>error')}r.writeHead(200,{...C,'Content-Type':'application/json'});return r.end(simpan[+q.url.split('=')[1]])}
  r.writeHead(404);r.end()})});return new Promise(ok=>s.listen(port,()=>ok({s,cat,o})))}
module.exports={berkas,dunia,server,serial,POS};
