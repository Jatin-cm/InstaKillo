// InstaKillo • private friend circles. Bind D1 as DB. No secret in the client bundle.
const ORIGIN = "https://jatin-cm.github.io";
const clips = ["2385","4451","51500","4132","4148","4285","1170"];
function pack(buffer) {
 const data = new Uint8Array(buffer);
 if(data.toBase64)return data.toBase64();
 let raw='';
 for(let i=0;i<data.length;i+=16384)raw+=String.fromCharCode(...data.subarray(i,i+16384));
 return btoa(raw);
}
function unpack(text) {
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text);
 const raw=atob(text), data=new Uint8Array(raw.length);
 for(let i=0;i<data.length;i++)data[i]=raw.charCodeAt(i);
 return data;
}
const day = 86400000;
const schema = [
 "CREATE TABLE IF NOT EXISTS people(id TEXT PRIMARY KEY,auth TEXT UNIQUE,name TEXT,created INTEGER)",
 "CREATE TABLE IF NOT EXISTS links(a TEXT,b TEXT,accepted INTEGER,PRIMARY KEY(a,b))",
 "CREATE INDEX IF NOT EXISTS incoming ON links(b)",
 "CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY,owner TEXT,kind TEXT,caption TEXT,mime TEXT,bytes INTEGER,created INTEGER)",
 "CREATE INDEX IF NOT EXISTS byowner ON posts(owner,created)",
 "CREATE TABLE IF NOT EXISTS parts(id TEXT REFERENCES posts(id) ON DELETE CASCADE,n INTEGER,data TEXT,PRIMARY KEY(id,n))",
 "CREATE TABLE IF NOT EXISTS mail(id TEXT PRIMARY KEY,sender TEXT,recipient TEXT,post TEXT,note TEXT,created INTEGER,seen INTEGER)",
 "CREATE INDEX IF NOT EXISTS delivery ON mail(recipient,created)",
 "CREATE TABLE IF NOT EXISTS likes(post TEXT,who TEXT,PRIMARY KEY(post,who))",
 "CREATE TABLE IF NOT EXISTS replies(id TEXT PRIMARY KEY,post TEXT,who TEXT,body TEXT,created INTEGER)",
 "CREATE INDEX IF NOT EXISTS thread ON replies(post,created)"
];
let ready;
function check(ok,message,status=400){if(!ok)throw Object.assign(new Error(message),{status})}
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
const uid=()=>hex(crypto.getRandomValues(new Uint8Array(12)));
const clean=(v,n=240)=>String(v??'').trim().slice(0,n);
const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,POST,OPTIONS',
 'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'86400',
 'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"};
const json=(value,status=200)=>Response.json(value,{status,headers:cors});
export default {
 async fetch(request,env){
  try{
   if(request.method==='OPTIONS')return new Response(null,{headers:cors});
   check(!request.headers.has('Origin')||request.headers.get('Origin')===ORIGIN,'Origin not allowed',403);
   check(env.DB,'Storage is not connected',503);
   if(!ready)ready=env.DB.batch(schema.map(q=>env.DB.prepare(q))).catch(e=>{ready=null;throw e});
   await ready;
   return await handle(request, env.DB);
  }catch(e){return json({error:e.status?e.message:'Storage unavailable. Please try again.'},e.status||500)}
 }
};
async function handle(req,db){
 const q=(sql,...p)=>p.length?db.prepare(sql).bind(...p):db.prepare(sql);
 const one=(...args)=>q(...args).first(), all=async(...args)=>(await q(...args).all()).results;
 const url=new URL(req.url),path=url.pathname,now=Date.now();
 if(path==='/health')return json({app:'InstaKillo',ok:true});
 const auth=req.headers.get('Authorization')||'';
 check(/^Bearer [0-9a-f]{64}$/.test(auth),'Device key required',401);
 const hash=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(auth)));
 const me=await one('SELECT id,name FROM people WHERE auth=?',hash);
 const post=req.method==='POST',size=Number(req.headers.get('content-length'));
 check(size<=(path==='/upload'?12600000:4096),'File or message is too large',413);
 const b=post&&path!=='/upload'?await req.json().catch(()=>({})):Object.fromEntries(url.searchParams);
 if(path==='/profile'&&post){
  const name=clean(b.name,24);
  check(name.length>=2&&!/[<>\u0000-\u001f]/.test(name),'Choose a name with 2–24 characters');
  if(!me)check((await one('SELECT count(*) AS n FROM people')).n<1000,'Profile limit reached');
  await q('INSERT INTO people VALUES(?,?,?,?) ON CONFLICT(auth) DO UPDATE SET name=excluded.name',uid(),hash,name,now).run();
  return json(await one('SELECT id,name FROM people WHERE auth=?',hash));
 }
 check(me,'Set up your profile first',401);
 check(b && typeof b==="object","Invalid input");
 const id=me.id, peer=clean(b.peer,24), key=clean(b.post,24);
 const friends="SELECT CASE WHEN a=?1 THEN b ELSE a END FROM links WHERE (a=?1 OR b=?1) AND accepted=1";
 const linked=async p=>!!(await one('SELECT 1 AS ok FROM links WHERE ((a=? AND b=?) OR (a=? AND b=?)) AND accepted=1',id,p,p,id));
 const canSee=async k=>{
  if(clips.includes(k))return {kind:'reel',owner:null};
  const item=await one("SELECT * FROM posts WHERE id=? AND (kind='reel' OR created>?)",k,now-day);
  check(item&&(item.owner===id||await linked(item.owner)),'This post is private or expired',404);
  return item;
 };
 if(path==='/state'){
  const people=await all('SELECT p.id,p.name,l.accepted,l.b=? AS incoming FROM links l JOIN people p ON p.id=CASE WHEN l.a=? THEN l.b ELSE l.a END WHERE l.a=? OR l.b=?',id,id,id,id);
  const posts=await all("SELECT id,owner,caption,kind,mime,created FROM posts WHERE (owner=?1 OR owner IN ("+friends+")) AND (kind='reel' OR created>?2) ORDER BY created DESC LIMIT 150",id,now-day);
  const inbox=await all('SELECT m.*,p.name FROM mail m JOIN people p ON p.id=m.sender WHERE recipient=?1 AND sender IN ('+friends+') ORDER BY m.created DESC LIMIT 75',id);
  const social=await all('WITH circle AS (SELECT ?1 AS member UNION '+friends+'), r AS (SELECT post,who,1 AS heart,0 AS reply FROM likes UNION ALL SELECT post,who,0,1 FROM replies) SELECT post,sum(heart) AS likes,max(who=?1 AND heart) AS liked,sum(reply) AS comments FROM r WHERE who IN (SELECT member FROM circle) GROUP BY post',id);
  return json({me,people,posts,inbox,social,now});
 }
 if(path==='/media'||path==='/cover'){
  const item=await canSee(key);check(item.mime,'Unknown media',404);
  const cover=path==='/cover', n=cover?1:Math.ceil(item.bytes/750000);
  const buffers=[];
  for(let i=0;i<n;i++){
   const res=await q('SELECT data FROM parts WHERE id=? AND n=?',key,cover?-1:i).raw();
   check(res.length,'File unavailable',404);
   buffers.push(unpack(res[0][0]));
  }
  return new Response(new Blob(buffers),{headers:{...cors,'Content-Type':cover?'image/jpeg':item.mime}});
 }
 if(path==='/comments'&&!post){
  await canSee(key);
  return json(await all('SELECT r.*,p.name FROM replies r JOIN people p ON p.id=r.who WHERE post=?2 AND (who=?1 OR who IN ('+friends+')) ORDER BY created DESC LIMIT 80',id,key));
 }
 check(post,'Unknown route',404);
 if(path==='/friend'){
  check(peer!==id&&await one('SELECT id FROM people WHERE id=?',peer),'Check your friend’s invite code');
  if(b.action==='remove'){
   await db.batch([q('DELETE FROM links WHERE (a=? AND b=?) OR (a=? AND b=?)',id,peer,peer,id),
   q('DELETE FROM mail WHERE (sender=? AND recipient=?) OR (sender=? AND recipient=?)',id,peer,peer,id)]);
  }else if(b.action==='accept'){
   await q('UPDATE links SET accepted=1 WHERE a=? AND b=?',peer,id).run();
  }else{
   await q('INSERT OR IGNORE INTO links SELECT ?,?,0 WHERE NOT EXISTS (SELECT 1 FROM links WHERE a=? AND b=?)',id,peer,peer,id).run();
  }
 }else if(path==='/upload'){
  const form=await req.formData(), file=form.get('media'),cover=form.get('cover'), kind=form.get('kind'), k=uid();
  check(['story','reel'].includes(kind)&&file?.size>0&&file.size<=12000000&&cover?.size>0&&cover.size<=100000,'Choose a file up to 12 MB');
  check(['video/mp4','video/webm','video/quicktime'].includes(file.type)||(kind==='story'&&['image/jpeg','image/webp','image/png'].includes(file.type)),'Unsupported format');
  await q("DELETE FROM posts WHERE kind='story' AND created<=?",now-day).run();
  const usage=await one('SELECT coalesce(sum(bytes+100000),0) AS used,coalesce(sum(CASE WHEN owner=? THEN bytes+100000 ELSE 0 END),0) AS mine FROM posts',id);
  check(usage.used+file.size<280000000&&usage.mine+file.size<60000000,'Storage full. Delete an older post and try again.',413);
  const parts=[q('INSERT INTO posts VALUES(?,?,?,?,?,?,?)',k,id,kind,clean(form.get('caption')),file.type,file.size,now),
    q('INSERT INTO parts VALUES(?,?,?)',k,-1,pack(await cover.arrayBuffer()))];
  const data=await file.arrayBuffer();
  for(let i=0;i<data.byteLength;i+=750000)parts.push(q('INSERT INTO parts VALUES(?,?,?)',k,i/750000,pack(data.slice(i,i+750000))));
  await db.batch(parts);
  return json({id:k});
 }else if(path==='/delete'){
  check(await one('SELECT id FROM posts WHERE id=? AND owner=?',key,id),'Only the creator can delete this',403);
  await db.batch([q('DELETE FROM posts WHERE id=? AND owner=?',key,id),...['mail','replies','likes'].map(t=>q('DELETE FROM '+t+' WHERE post=?',key))]);
 }else if(path==='/seen'){
  await q('UPDATE mail SET seen=1 WHERE recipient=? AND seen=0',id).run();
 }else if(path==='/close'){
  const mine='SELECT id FROM posts WHERE owner=?';
  await db.batch([q('DELETE FROM mail WHERE sender=? OR recipient=? OR post IN ('+mine+')',id,id,id),
   ...['likes','replies'].map(t=>q('DELETE FROM '+t+' WHERE who=? OR post IN ('+mine+')',id,id)),
   q('DELETE FROM posts WHERE owner=?',id),q('DELETE FROM links WHERE a=? OR b=?',id,id),q('DELETE FROM people WHERE id=?',id)]);
 }else{
  const item=await canSee(key);
  check(item.kind==='reel','Choose a reel');
  if(path==='/share'){
   check(await linked(peer),'Add this friend first',403);
   check(!item.owner||item.owner===peer||item.owner===id||await one('SELECT 1 AS ok FROM links WHERE ((a=? AND b=?) OR (a=? AND b=?)) AND accepted=1',peer,item.owner,item.owner,peer),'Your friend needs to be friends with the creator too',403);
   check((await one('SELECT count(*) AS n FROM mail WHERE sender=? AND created>?',id,now-60000)).n<20,'Please wait a minute');
   await q('INSERT INTO mail VALUES(?,?,?,?,?,?,0)',uid(),id,peer,key,clean(b.note,140),now).run();
  }else if(path==='/like'){
   await q(b.value?'INSERT OR IGNORE INTO likes VALUES(?,?)':'DELETE FROM likes WHERE post=? AND who=?',key,id).run();
  }else if(path==='/comments'){
   const body=clean(b.body);check(body,'Write a comment');
   check((await one('SELECT count(*) AS n FROM replies WHERE who=? AND created>?',id,now-60000)).n<15,'Please wait a minute');
   await q('INSERT INTO replies VALUES(?,?,?,?,?)',uid(),key,id,body,now).run();
  }else check(false,'Unknown route',404);
 }
 return json({ok:true});
}
