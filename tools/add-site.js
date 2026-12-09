// 図面PDFを合言葉で暗号化して sites/ に追加する（合言葉は環境変数 SITE_PASS で渡す。リポジトリには残さない）
// 使い方: SITE_PASS=... node tools/add-site.js <pdfのパス> <現場名>
const fs=require('fs'),path=require('path'),{webcrypto:wc}=require('crypto');
const dir=path.join(__dirname,'..','sites');const pass=process.env.SITE_PASS;if(!pass)throw new Error('SITE_PASS がありません');
async function key(salt){const k=await wc.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
  return wc.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function enc(bytes){const salt=wc.getRandomValues(new Uint8Array(16)),iv=wc.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await wc.subtle.encrypt({name:'AES-GCM',iv},await key(salt),bytes));
  return Buffer.concat([Buffer.from('MRS1'),salt,iv,ct])}
async function dec(buf){const salt=buf.subarray(4,20),iv=buf.subarray(20,32);return Buffer.from(await wc.subtle.decrypt({name:'AES-GCM',iv},await key(salt),buf.subarray(32)))}
(async()=>{const [pdf,name]=process.argv.slice(2);if(!pdf||!name)throw new Error('引数: <pdf> <現場名>');fs.mkdirSync(dir,{recursive:true});
  const ip=path.join(dir,'index.bin');let list=[];if(fs.existsSync(ip))list=JSON.parse((await dec(fs.readFileSync(ip))).toString());
  const id=Buffer.from(wc.getRandomValues(new Uint8Array(9))).toString('hex');fs.writeFileSync(path.join(dir,id+'.bin'),await enc(fs.readFileSync(pdf)));
  list.push({id,name,file:path.basename(pdf),added:new Date().toISOString().slice(0,10)});fs.writeFileSync(ip,await enc(Buffer.from(JSON.stringify(list))));
  console.log('追加しました',id,name,'計',list.length,'件')})().catch(e=>{console.error(e.message);process.exit(1)});
