import {DatabaseSync} from "node:sqlite";
import assert from "node:assert/strict";
import worker from "../worker.mjs";
import {readFileSync} from 'node:fs';
const sqlite=new DatabaseSync(':memory:');
const DB={
 prepare(query){
  if(query.startsWith("CREATE"))return {run:()=>sqlite.exec(query)};
  const statement=sqlite.prepare(query);
  let args=[];
  return {
   bind(...values){
    const formatted=values.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v);
    args=query.includes('?1')?[Object.fromEntries(formatted.map((v,i)=>['?'+(i+1),v]))]:formatted;
    return this
   },
   run(){return statement.run(...args)}, first(){return statement.get(...args)},
   all(){return {results:statement.all(...args)}},raw(){statement.setReturnArrays(true);return statement.all(...args)}
  }
 },async batch(qs){return qs.map(s=>s.run())}
}
const base=process.env.API||'https://demo.test';
const people=[];
function client(){
 const auth='Bearer '+crypto.getRandomValues(new Uint8Array(32)).reduce((a,v)=>a+v.toString(16).padStart(2,'0'),'');
 async function request(path,data,status=200){
  const req=new Request(base+'/'+path,{headers:{Authorization:auth,Origin:'https://jatin-cm.github.io'},method:data?'POST':'GET',body:!data?undefined:data instanceof FormData?data:JSON.stringify(data)});
  const r=process.env.API?await fetch(req):await worker.fetch(req,{DB});
  if(r.status!==status)throw Error(path+' '+r.status+' '+(await r.text()).slice(0,140));
  return r.headers.get('Content-Type').includes('json')?r.json():Buffer.from(await r.arrayBuffer());
 }
 people.push(request);
 return request
}
const a=client(),b=client(),c=client();
try{
const [A,B,C]=await Promise.all(people.map((p,i)=>p('profile',{name:'QA sample '+i})));
const data=readFileSync(new URL('../media/2385.mp4',import.meta.url));
const form=new FormData();
form.append('kind','reel');form.append('media',new Blob([data],{type:'video/mp4'}),'sample.mp4');
form.append('cover',new Blob([readFileSync(new URL('../media/2385.jpg',import.meta.url))],{type:'image/jpeg'}),'cover.jpg');
const {id:post}=await a('upload',form);
await a('friend',{peer:B.id});await a('friend',{action:'accept',peer:B.id});
await b('media?post='+post,null,404);
await b('friend',{action:'accept',peer:A.id});
await a('share',{peer:B.id,post,note:'sample'});await b('like',{post,value:true});await b('comments',{post,body:'Sample reply'});
const state=await b('state');
assert.equal(state.inbox[0].post,post);assert.equal(state.social[0].likes,1);
assert.equal((await a('comments?post='+post))[0].body,'Sample reply');
assert.deepEqual(await b('media?post='+post),data);
await c('media?post='+post,null,404);await c('cover?post='+post,null,404);
await c('delete',{post},403);await c('comments?post='+post,null,404);
await b('seen',{});assert.equal((await b('state')).inbox[0].seen,1);
await b('friend',{peer:C.id});await c('friend',{peer:B.id,action:'accept'});await b('share',{post,peer:C.id},403);
form.set('kind','story'); const story=(await a('upload',form)).id;
assert.equal((await b('state')).posts[0].kind,'story');
if(!process.env.API){
 sqlite.exec("UPDATE posts SET created=1 WHERE kind='story'");
 await b('media?post='+story,null,404);assert.equal((await b('state')).posts.length,1);
}
await a('delete',{post}); await b('media?post='+post,null,404);
await a('share',{peer:B.id,post:'2385'});await a('friend',{peer:B.id,action:'remove'});assert.equal((await b('state')).inbox.length,0);
console.log('PASS: profiles, friendship, private reels, stories, inbox, likes, comments, revocation and delete');
}finally{
 for(const p of people)await p('close',{}).catch(e=>console.warn('Cleanup',e.message));
 if(!process.env.API)assert.equal(sqlite.prepare('SELECT count(*) AS n FROM parts').get().n,0)
}
