// 合言葉を変える: OLD_PASS で sites/ を全部復号し、NEW_PASS で暗号化し直す
const fs=require('fs'),path=require('path'),{webcrypto:wc}=require('crypto');const dir=path.join(__dirname,'..','sites');
const key=async(pass,salt)=>wc.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},await wc.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const dec=async(b,p)=>Buffer.from(await wc.subtle.decrypt({name:'AES-GCM',iv:b.subarray(20,32)},await key(p,b.subarray(4,20)),b.subarray(32)));
const enc=async(d,p)=>{const s=wc.getRandomValues(new Uint8Array(16)),iv=wc.getRandomValues(new Uint8Array(12));return Buffer.concat([Buffer.from('MRS1'),s,iv,new Uint8Array(await wc.subtle.encrypt({name:'AES-GCM',iv},await key(p,s),d))])};
(async()=>{const o=process.env.OLD_PASS,n=process.env.NEW_PASS;if(!o||!n)throw new Error('OLD_PASS/NEW_PASS');
  for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.bin'))){const p=path.join(dir,f);fs.writeFileSync(p,await enc(await dec(fs.readFileSync(p),o),n));console.log('ok',f)}})().catch(e=>{console.error(e.message);process.exit(1)});
