// Sends the daily reminders readers asked for. Runs on a schedule from .github/workflows/reminders.yml.
// Logs are public, so this only ever prints counts.
import crypto from 'node:crypto';
import fs from 'node:fs';
const HOSTS=[/^fcm\.googleapis\.com$/,/\.push\.apple\.com$/,/^updates\.push\.services\.mozilla\.com$/,/\.notify\.windows\.com$/];
const b=x=>Buffer.from(x,'base64url');
export const open=(blob,key)=>{
 const [k,iv,c]=String(blob).split('.').map(b);
 const aes=crypto.privateDecrypt({key,padding:crypto.constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},k);
 const d=crypto.createDecipheriv('aes-256-gcm',aes,iv);d.setAuthTag(c.subarray(-16));
 return JSON.parse(Buffer.concat([d.update(c.subarray(0,-16)),d.final()]).toString());
};
const local=(t,tz)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(t)).map(x=>[x.type,x.value]));
 return{day:`${p.year}-${p.month}-${p.day}`,min:+p.hour*60+ +p.minute}};
// due when the chosen minute falls after the last run and up to now
export const due=(min,tz,last,now)=>{for(let t=Math.floor(now/6e4)*6e4;t>last;t-=6e4)if(local(t,tz).min===min)return true;return false};
export const message=(p,tz,now)=>{
 const today=local(now,tz).day,yest=local(now-864e5,tz).day;
 if(p.lastFull===today)return null;
 const s=p.lastFull===yest?Number(p.streak)||0:0;
 return{title:'Religion Daily',body:s>0?`Keep your ${s} day streak going. Today's reading is ready.`:"Today's reading is ready. It only takes a few minutes."};
};
export async function run({secret,profiles,push,last,now}){
 const key=crypto.createPrivateKey({key:secret.rsa,format:'jwk'});let sent=0,failed=0;const seen=new Set();
 for(const p of profiles)for(const blob of Object.values(p.rem||{}).slice(0,5)){
  try{
   const r=open(blob,key);
   if(r.uid!==p.id||!Number.isInteger(r.min)||seen.has(r.sub.endpoint))continue;
   const u=new URL(r.sub.endpoint);if(u.protocol!=='https:'||!HOSTS.some(h=>h.test(u.hostname)))continue;
   if(!due(r.min,r.tz,last,now))continue;
   const m=message(p,r.tz,now);if(!m)continue;
   seen.add(r.sub.endpoint);await push(r.sub,JSON.stringify(m));sent++;
  }catch{failed++}
 }
 return{sent,failed};
}
const val=v=>v.stringValue??(v.integerValue!==undefined?Number(v.integerValue):v.doubleValue??(v.mapValue?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,val(x)])):null));
async function readers(){
 const out=[];let token='';
 do{
  const r=await fetch(`https://firestore.googleapis.com/v1/projects/religion-daily/databases/(default)/documents/profiles?pageSize=300&mask.fieldPaths=rem&mask.fieldPaths=streak&mask.fieldPaths=lastFull${token?'&pageToken='+encodeURIComponent(token):''}`);
  if(!r.ok)throw new Error('Reader list returned '+r.status);
  const j=await r.json();for(const d of j.documents||[])out.push({id:d.name.split('/').pop(),...Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,val(v)]))});
  token=j.nextPageToken||'';
 }while(token);
 return out;
}
if(process.argv[2]==='run'){
 const secret=JSON.parse(process.env.REMINDER_SECRET),now=Date.now(),file=process.argv[3];
 let last=now-30*6e4;try{last=JSON.parse(fs.readFileSync(file)).at}catch{}
 last=Math.max(Math.min(last,now),now-3*36e5);
 const wp=(await import('web-push')).default;
 wp.setVapidDetails('https://bdoggzz.github.io/world-faiths-daily/',secret.vapidPublic,secret.vapidPrivate);
 const r=await run({secret,profiles:await readers(),push:(s,m)=>wp.sendNotification(s,m,{TTL:14400,urgency:'normal'}),last,now});
 fs.writeFileSync(file,JSON.stringify({at:now}));
 console.log(`Sent ${r.sent}, could not send ${r.failed}`);
}
