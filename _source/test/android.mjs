// APK-nya dicoba di Android beneran (emulator atau HP yang nyambung lewat adb). Dijalanin GitHub Actions, lihat .github/workflows/apk-test.yml.
// Pakai: node test/android.mjs  sesudah gradle assembleDebug. Semua datanya karangan.
import { execFileSync } from 'child_process';import fs from 'fs';import { fileURLToPath } from 'url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));fs.mkdirSync('tmp/android',{recursive:true});
const ADB=process.env.ANDROID_HOME?process.env.ANDROID_HOME+'/platform-tools/adb':'adb',PKT='io.github.akubaru.catatyuk.uji',K='catatan-pengeluaran-v1',U='/sdcard/Documents/catat-yuk-cadangan.json';
let g=0;const ok=(c,m)=>{if(!c)g++;console.log((c?'ok   ':'GAGAL ')+m)},adb=(...a)=>execFileSync(ADB,a,{encoding:'utf8',maxBuffer:1e8}),sh=s=>{try{return adb('shell',s).trim()}catch(e){return (e.stdout||'').trim()}},jeda=n=>new Promise(o=>setTimeout(o,n)),foto=n=>fs.writeFileSync(`tmp/android/${n}.png`,execFileSync(ADB,['exec-out','screencap','-p'],{maxBuffer:1e8}));
let w,no=0,tunggu={},galat=[];
async function sambung(){
  for(let i=0;i<60;i++){try{const pid=sh('pidof '+PKT);if(pid){adb('forward','tcp:9333','localabstract:webview_devtools_remote_'+pid);const l=await(await fetch('http://127.0.0.1:9333/json')).json(),h=l.find(x=>/Catat/i.test(x.title));if(h){w=new WebSocket(h.webSocketDebuggerUrl);await new Promise((o,n)=>{w.onopen=o;w.onerror=n});w.onmessage=m=>{const d=JSON.parse(m.data);if(tunggu[d.id]){tunggu[d.id](d);delete tunggu[d.id]}else if(d.method==='Runtime.exceptionThrown')galat.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text)};await kirim('Runtime.enable');if(await js("document.readyState==='complete'&&!!document.querySelector('.tab.aktif .tb.besar')"))return}}}catch(e){}await jeda(1000)}
  throw Error('halamannya gak kebuka');
}
const kirim=(method,params={})=>new Promise((o,n)=>{const id=++no;tunggu[id]=o;w.send(JSON.stringify({id,method,params}));setTimeout(()=>n(Error('gak dijawab: '+method)),20000).unref()}),js=async s=>{const r=(await kirim('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true,userGesture:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
const sampai=async(s,m,n=20)=>{for(let i=0;i<n*4;i++){if(await js(s))return true;await jeda(250)}ok(false,'nunggu: '+m);return false};
const mulai=async()=>{sh(`am start -W -n ${PKT}/io.github.akubaru.catatyuk.Utama`);await sambung();await jeda(800)},matiin=async()=>{try{w.close()}catch(e){}sh('am force-stop '+PKT);await jeda(700)};
// Pencet beneran lewat layar, bukan lewat JS.
const pencet=async s=>{const l=(await(await fetch('http://127.0.0.1:9333/json')).json()).find(x=>/Catat/i.test(x.title)),d=JSON.parse(l.description),[x,y]=await js(`(()=>{const r=document.querySelector(${JSON.stringify(s)}).getBoundingClientRect();return[(r.x+r.width/2)*devicePixelRatio,(r.y+r.height/2)*devicePixelRatio]})()`);sh(`input tap ${Math.round(d.screenX+x)} ${Math.round(d.screenY+y)}`);await jeda(600)};
const layar=()=>{sh('uiautomator dump /sdcard/u.xml');return sh('cat /sdcard/u.xml')},pencetTeks=async(re,n=20)=>{for(let i=0;i<n;i++){const m=[...layar().matchAll(/<node [^>]*>/g)].map(x=>x[0]).find(x=>re.test((/ text="([^"]*)"/.exec(x)||[])[1]||'')||re.test((/content-desc="([^"]*)"/.exec(x)||[])[1]||''));if(m){const b=/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(m).slice(1).map(Number);sh(`input tap ${(b[0]+b[2])>>1} ${(b[1]+b[3])>>1}`);await jeda(1000);return true}await jeda(700)}return false};
const catat=async t=>{await js(`(()=>{const c=document.querySelector('#cepat');c.value=${JSON.stringify(t)};c.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#kirim').click()})()`);await sampai("!!document.querySelector('#lembar .kartu')",'lembar cek');await js("document.querySelector('#lembar .kaki button').click()");await sampai("document.querySelector('#lembar').hidden",'lembar ketutup')},nama=async()=>js(`(JSON.parse(HP.ambil('${K}')||'{"trx":[]}').trx.map(t=>t.nama).join())`),berkas=()=>{try{return JSON.parse(sh('cat '+U)).trx.map(t=>t.nama).join()}catch(e){return ''}};
try{
  sh('settings put global window_animation_scale 0;settings put global transition_animation_scale 0;rm -f /sdcard/Documents/catat-yuk-* /sdcard/Download/cadangan-*;cmd uimode night no');try{adb('uninstall',PKT)}catch(e){}adb('install','-r','android/app/build/outputs/apk/debug/app-debug.apk');
  console.log('Android '+sh('getprop ro.build.version.release')+', '+sh('dumpsys webviewupdate | grep "Current WebView"'));
  await mulai();await sampai("!!document.querySelector('#tempat')",'pilihan tempat');await jeda(600);foto('1-tempat');ok(await js("document.querySelectorAll('#tempat button').length")===2,'pertama buka: ditanya mau disimpan di mana');
  ok(!/INTERNET/.test(sh(`dumpsys package ${PKT} | grep permission.`))&&await js('HP.internet()')===false,'gak punya izin internet');
  ok(await js("fetch('https://script.google.com/').then(()=>false,()=>true)")&&await js("new Promise(o=>{const i=new Image;i.onload=()=>o(false);i.onerror=()=>o(true);i.src='https://www.google.com/favicon.ico'})"),'nyoba keluar: ditolak');
  await js("document.querySelector('#tempat button').click()");await sampai("document.querySelector('#lembar').hidden",'pilihan ketutup');
  await catat('kopi 10rb');await matiin();await mulai();ok(await nama()==='Kopi'&&await js("document.querySelectorAll('.trx').length")===1,'langsung dimatiin habis nyatet: catatannya selamat');ok(!await js("!!document.querySelector('#tempat')"),'gak ditanya lagi');foto('2-catat');
  // tombol kembali
  await js("document.querySelector('.trx').click()");await sampai("!document.querySelector('#lembar').hidden",'ubah catatan kebuka');await jeda(700);sh('input keyevent BACK');await sampai("document.querySelector('#lembar').hidden",'tombol kembali nutup lembar');ok(new RegExp(PKT.replaceAll('.','\\.')).test(sh('dumpsys window | grep mCurrentFocus')),'tombol kembali: lembarnya ketutup, app tetep kebuka');
  // keyboard
  const t0=await js('innerHeight');await pencet('#cepat');await jeda(2500);const t1=await js('innerHeight'),bw=await js("document.querySelector('#ketik').getBoundingClientRect().bottom");foto('3-keyboard');ok(t1<t0-100&&bw<=t1+1,`keyboard: halamannya ngecil dan kolomnya kelihatan (${t0} jadi ${t1}, bawah kolom ${Math.round(bw)})`);sh('input keyevent BACK');await jeda(1000);
  // gelap terang
  await js('window.tanda=1');sh('cmd uimode night yes');await jeda(2500);ok(await js("matchMedia('(prefers-color-scheme: dark)').matches")&&await js('window.tanda')===1,'mode gelap ikut HP tanpa muat ulang');foto('4-gelap');sh('cmd uimode night no');await jeda(1500);
  // simpan ke Download dan ke tempat pilihan
  await js("HP.unduh('cadangan-uji.json','{\"a\":1}','application/json')");ok(sh('cat /sdcard/Download/cadangan-uji.json')==='{"a":1}','berkas masuk folder Download');
  await js("window.hasil='';mintaHP('simpan','cadangan-pilihan.json','{\"b\":2}').then(()=>hasil='jadi',e=>hasil=e.name),0");await jeda(2500);foto('5-simpan-ke');ok(await pencetTeks(/^save$/i)&&await sampai("window.hasil==='jadi'",'simpan ke')&&/"b":2/.test(sh('cat $(find /sdcard -name "cadangan-pilihan*" 2>/dev/null | head -1)')),'simpan ke tempat pilihan');
  // folder: dipilih sekali, habis app dimatiin tetep bisa nulis
  await js("pilihFolderUji=Folder.pilih().then(r=>window.f=r.h.name,e=>window.f='!'+e.message),0");await jeda(2500);foto('6-folder');await pencetTeks(/use this folder|^allow access/i);await jeda(800);await pencetTeks(/^allow$/i);await sampai('!!window.f','folder dipilih',30);ok(await js('window.f')==='Documents','folder kepilih: '+await js('window.f'));
  await matiin();await mulai();ok(await js("Folder.izin()")===true,'app dimatiin: izin foldernya awet');await catat('sate 20rb');await jeda(2500);ok(berkas()==='Kopi,Sate','habis nyatet: berkas di folder ikut diperbarui ('+berkas()+')');
  // bagikan gambar
  adb('push','test/samples/06-qrisB.png','/sdcard/Pictures/uji-qris.png');sh('content call --uri content://media --method scan_volume --arg external_primary');await jeda(2000);const no_=(/_id=(\d+)/.exec(sh("content query --uri content://media/external/images/media --projection _id:_display_name | grep uji-qris"))||[])[1],kirimGambar=u=>sh(`am start -a android.intent.action.SEND -t image/png --eu android.intent.extra.STREAM ${u} --grant-read-uri-permission -n ${PKT}/io.github.akubaru.catatyuk.Utama`);
  kirimGambar(`content://${PKT}.foto/struk.jpg`);await jeda(1500);ok(await js('HP.titipan()')==='0,0','berkas app sendiri yang dibagikan: ditolak');
  kirimGambar('content://media/external/images/media/'+no_);const baca=await sampai("/Cek dulu/.test(document.querySelector('#lembar h1')?.textContent)",'gambar kebaca',90);await jeda(800);foto('7-bagikan');ok(baca&&await js("!!document.querySelector('#lembar .kartu')"),'bagikan dari galeri: gambarnya kebaca di HP');await js("window.confirm=()=>true;document.querySelector('#lembar [aria-label=Tutup]').click()");await jeda(800);
  // dialog konfirmasi punya Android
  await js("window.k=0;setTimeout(()=>{k=confirm('Tanya uji?')?1:2},300),0");await jeda(1500);const ld=layar();ok(/Tanya uji\?/.test(ld)&&!/appassets/.test(ld),'pertanyaan tampil sebagai dialog Android');await pencetTeks(/^ok$/i);ok(await js('window.k')===1,'jawabannya sampai ke halaman');
  // kamera
  await matiin();await mulai();await pencet('#tambah');await jeda(500);await pencet('label:has(#kamera)');await jeda(4000);foto('8-kamera');const fk=sh('dumpsys window | grep mCurrentFocus');ok(/camera/i.test(fk),'kamera HP kebuka: '+fk.slice(-70));
  ok(!galat.length,'gak ada error di halaman: '+galat.join(' | ').slice(0,300));
}catch(e){ok(false,e.stack);try{foto('gagal')}catch(x){}}
const mati=sh('logcat -d -b crash | grep -A12 '+PKT).slice(0,1500);ok(!mati,'app gak pernah crash '+mati);
console.log(g?g+' GAGAL':'semua lolos');process.exit(g?1:0);
