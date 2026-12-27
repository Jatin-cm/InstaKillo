'use strict';
const API="https://instakillo-api.goingwhats.workers.dev";
const $=s=>document.querySelector(s);
const icons={
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
 reels:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 9h18M8 3l3 6m3-6 3 6M10 12l5 3-5 3z"/>',
 explore:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 stories:'<circle cx="12" cy="12" r="9.6" stroke-dasharray="9.5 3" transform="rotate(11 12 12)"/><path d="M10 8.5l5.5 3.5-5.5 3.5Z"/>',
 inbox:'<path d="M21 11.5a9 9 0 0 1-12.6 8.4L3 21l1.2-5a9 9 0 1 1 16.8-4.5z"/><path d="m7.5 13 3.5-3 2.5 2 3-2"/>',
 friends:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-4h4a5 5 0 0 1 5 4v2m0-17a4 4 0 0 1 0 8m2 3a5 5 0 0 1 4 5v1"/>',
 saved:'<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5-7 5Z"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
 heart:'<path d="M20.5 5.6a5.6 5.6 0 0 0-8.5.6 5.6 5.6 0 0 0-8.5-.6c-4.5 5 1.1 10.2 8.5 15.1 7.4-4.9 13-10.1 8.5-15.1Z"/>',
 comment:'<path d="M21.4 11.7A9.4 9.4 0 1 0 16 20l5.5 1.4-1.5-5a9 9 0 0 0 1.4-4.7Z"/>',
 send:'<path d="M21.7 2.5 15 21l-4.7-7.6L2 9l19.7-6.5ZM10.3 13.4 21.7 2.5"/>',
 more:'<g fill="currentColor" stroke="none"><circle cx="4" cy="12" r="1.65"/><circle cx="12" cy="12" r="1.65"/><circle cx="20" cy="12" r="1.65"/></g>',
 up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 play:'<path fill="currentColor" d="M6 4v16l13-8Z"/>',pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 mute:'<path d="M11 4 6 9H3v6h3l5 5zM16 9l6 6m0-6-6 6"/>',volume:'<path d="M11 4 6 9H3v6h3l5 5zm4 5a4.5 4.5 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
 shuffle:'<path d="M3 6h3c5 0 6 12 11 12h4m-3-3 3 3-3 3M3 18h3c1.4 0 2.4-1 3.6-2.5m4.8-7C15.5 7 16 6 18 6h3m-3-3 3 3-3 3"/>',
 link:'<path d="m10 14 4-4m-5-2 3-3a5 5 0 0 1 7 7l-3 3m-1 1-3 3a5 5 0 1 1-7-7l3-3"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 6 0 0 1 16 0"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>',
 photo:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 4-5 5 6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>'
};
const ico=(key,size=23)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const B=(a,html,cl='',label='',key='')=>'<button type="button" data-action="'+a+'" data-id="'+esc(key)+'" class="'+cl+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+html+'</button>';
const curated=[
 ['2385','arjun.frames',7,'Chasing golden hour','Early mornings like this. ☀️','The hills'],
 ['4451','maya.jpg',2,'Tokyo after dark','Getting lost in the little streets of Tokyo.','Tokyo, Japan'],
 ['51500','oceanwithria',6,'A different kind of blue','Would stay here forever. 🌊','By the sea'],
 ['4132','kabir.trails',3,'Above the clouds','One more trail off the list.','The Alps'],
 ['4148','zoe.nights',4,'Under a million stars','No city lights for miles.','Milky Way'],
 ['4285','rahul.roams',1,'Across the dunes','The slow way through the desert.','Desert trails'],
 ['1170','tara.lens',8,'The last light','A little piece of summer.','Palm coast']
].map(([id,name,av,title,caption,place])=>({id,name,av,title,caption,place,owner:'demo'+id,sample:true,kind:'reel',mime:'video/mp4'}));
const store=(k,v)=>localStorage.setItem('ik1:'+k,JSON.stringify(v)), read=(k,v)=>JSON.parse(localStorage.getItem('ik1:'+k)??'null')??v;
const secret=read('device','')||Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
store('device',secret);
const pref=read('pref',{saved:[],following:[],seen:[],likes:[]});
function toggle(list,k,force){const has=list.includes(k);if(force===has)return;if(has)list.splice(list.indexOf(k),1);else list.push(k);store('pref',pref)}
const blank=()=>({people:[],posts:[],inbox:[],social:[],me:null});
let state=blank(),feed=curated.slice(),current=feed[0],mode='home',muted=true,offset=0,story=null,previewURL,wasPlaying=false,saveBusy=false;
const modal=$('#modal'),toast=$('#toast'),player=$('#player'),screenEl=$('#screen');
const all=()=>state.posts.filter(p=>p.kind==='reel').concat(curated), get=k=>all().find(p=>p.id===k);
const friends=()=>state.people.filter(p=>p.accepted),person=id=>[state.me,...state.people].find(p=>p?.id===id);
const name=p=>p.name||person(p.owner)?.name||'Member',title=p=>p.title||p.caption||name(p)+'’s reel';
const avatar=(p,size=38)=>p?.av?'<img class="avatar" style="--sz:'+size+'px" src="media/avatar'+p.av+'.jpg" alt="">':'<span class="avatar" style="--sz:'+size+'px">'+(p?esc(Array.from(name(p))[0].toUpperCase()):ico('user',21))+'</span>';
const textPair=(a,b)=>'<span class="stack"><b>'+esc(a)+'</b><small>'+esc(b)+'</small></span>';
const age=t=>{const s=(Date.now()+offset-t)/1000;return s<60?'now':s<3600?Math.floor(s/60)+'m':s<86400?Math.floor(s/3600)+'h':Math.floor(s/86400)+'d'};
const link=(k,v)=>location.origin+location.pathname+'#'+k+'='+v;
function say(msg){(modal.open?modal:document.body).append(toast);toast.textContent=msg;clearTimeout(say.t);say.t=setTimeout(()=>toast.textContent='',3500)}
async function api(path,data){
 const r=await fetch(API+'/'+path,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+secret},body:data instanceof FormData?data:JSON.stringify(data),signal:AbortSignal.timeout(180000)});
 if(!r.ok){const e=await r.json().catch(()=>({}));throw Error(e.error||'Connection failed. Try again.')}
 return r.headers.get('content-type')?.includes('json')?r.json():r.blob()
}
// Show transfer progress even on a slower phone connection.
function upload(form,submit){
 return new Promise((resolve,reject)=>{
  const req=new XMLHttpRequest();
  req.open('POST',API+'/upload');req.setRequestHeader('Authorization','Bearer '+secret);
  req.responseType='json';req.timeout=240000;
  req.onerror=req.ontimeout=()=>reject(Error('Connection interrupted. Check your profile before retrying.'));
  req.upload.onprogress=e=>{
   if(e.lengthComputable)submit.textContent='Uploading '+Math.floor(e.loaded*100/e.total)+'%';
  };
  req.upload.onload=()=>submit.textContent='Saving…';
  req.onload=()=>req.status===200&&req.response?.id?resolve(req.response):reject(Error(req.response?.error||'Could not upload. Please try again.'));
  req.send(form)
 })
}
const cache=new Map();
async function src(p,cover=false){
 if(p.sample)return 'media/'+p.id+(cover?'.jpg':'.mp4');
 const k=(cover?'cover':'media')+'?post='+p.id;
 if(!cache.has(k))cache.set(k,api(k).then(blob=>URL.createObjectURL(blob)).catch(e=>{cache.delete(k);throw e}));
 return cache.get(k)
}
function covers(){
 document.querySelectorAll('img[data-cover]').forEach(async el=>{
 const p=get(el.dataset.cover); if(!p)return;delete el.dataset.cover;
 try{el.src=await src(p,true)}catch{el.hidden=true}
 })
}
const cover=p=>'<img alt="" '+(p.sample?'src="media/'+p.id+'.jpg"':'data-cover="'+p.id+'"')+'>';
async function sync(redraw=false){
 if(!read('joined',false))return;
 const st=await api('state');state=st;offset=state.now-Date.now();
 for(const [k,v] of cache)if(!state.posts.some(p=>k.endsWith('='+p.id))) {v.then(url=>URL.revokeObjectURL(url)).catch(()=>{});cache.delete(k)}
 const items=all();
 feed=mode==='circle'?items.filter(p=>!p.sample||pref.following.includes(p.owner)):items;
 nav();tray();
 const active=feed.find(p=>p.id===current?.id);
 if(redraw||!active)show(feed[0]);else{current=active;rail();details();queue()}
}
function nav(){
 $('#install-slot').innerHTML=installer.button('side-install');
 const mail=state.inbox.some(m=>!m.seen),pending=state.people.some(f=>f.incoming&&!f.accepted);
 $('#nav').innerHTML=[['home','reels','Reels'],['explore','explore','Explore'],['stories','stories','Stories'],['create','plus','Create'],['inbox','inbox','Messages'],['friends','friends','Friends'],['saved','saved','Saved']].map(([a,i,t])=>B(a,ico(i,24)+t+((a==='friends'&&pending||a==='inbox'&&mail)?'<i class="badge"></i>':''),a==='home'?'active':a==='create'?'new':(['explore','friends','saved'].includes(a)?'desk':''),t)).join('');
 $('#user').innerHTML=avatar(state.me,39)+textPair(state.me?.name||'Your profile',state.me?'View profile':'Set up profile')+ico('more',20);$('#user').ariaLabel='Profile';
}
const stories=()=>state.posts.filter(p=>p.kind==='story'&&p.created>Date.now()+offset-86400000).concat(curated.slice(1),curated[0]);
function storyButtons(limit=150){
 const people=[...new Map(stories().map(p=>[p.owner,p])).keys()].map(id=>stories().find(p=>p.owner===id));
 return B('addStory','<span class="ring add">'+avatar(state.me,55)+'<b>'+ico('plus',14)+'</b></span><span>Your story</span>','story','Add story')+people.slice(0,limit).map(p=>B('story','<span class="ring '+(pref.seen.includes(p.id)?'seen':'')+'">'+avatar(p,54)+'</span><span>'+esc(name(p).split(/[. _]/)[0])+'</span>','story','Watch '+name(p),p.id)).join('')
}
function tray(){$('#tray').innerHTML=storyButtons(3)}
function queue(){
 const i=feed.findIndex(p=>p.id===current?.id),list=feed.slice(i+1).concat(feed.slice(0,Math.max(0,i))).filter(p=>p.id!==current?.id);
 $('#next').innerHTML=list.slice(0,5).map(p=>B('open','<span class="cover">'+cover(p)+(p.sample?'<i>0:0'+(p.id==='51500'?'6':'7')+'</i>':'')+'</span><span class="stack"><b>'+esc(title(p))+'</b><small class="by">'+avatar(p.sample?p:person(p.owner),19)+esc(name(p))+'</small></span>'+ico('right',16),'tile','Play '+title(p),p.id)).join('')||'<p class="muted">You’re all caught up.</p>';covers()
}
function rail(){
 const p=current;if(!p){$('#actions').innerHTML='';return}
 const stats=state.social.find(x=>x.post===p.id)||{},liked=state.me?stats.liked:pref.likes.includes(p.id),saved=pref.saved.includes(p.id);
 $('#actions').innerHTML=[['like','heart',stats.likes||(+!!liked||'Like'),liked],['comments','comment',stats.comments||'Comment'],['share','send','Share'],['save','saved',saved?'Saved':'Save',saved],['more','more','']].map(([a,i,t,on])=>B(a,ico(i,28)+t,on?'lit':'',a==='like'?(liked?'Unlike':'Like'):a==='save'?(saved?'Unsave':'Save'):a==='comments'?'Comments':a==='share'?'Share reel':'More options')).join('')
}
function details(){
 const p=current;
 $('#description').innerHTML=!p?'':'<div class="row">'+B('creator',avatar(p.sample?p:person(p.owner),40)+'<span>'+esc(name(p))+'</span>','creator')+(p.sample?B('follow',pref.following.includes(p.owner)?'Following':'Follow','follow'):'')+'</div>'+(p.caption?B('caption',esc(p.caption),'caption'):'')+'<div class="detail">'+ico(p.sample?'pin':'friends',15)+esc(p.place||'Friends · '+age(p.created))+'</div>'
}
function empty(icon,label,desc,cta=''){return '<div class="empty">'+ico(icon,34)+'<h2>'+esc(label)+'</h2><p>'+esc(desc)+'</p>'+cta+'</div>'}
const video=()=>$('#player video');
function feedback(key,stay=false){
 const el=$('#feedback');clearTimeout(feedback.t);el.innerHTML=key?'<span>'+ico(key,30)+'</span>':'';
 if(!stay)feedback.t=setTimeout(()=>el.innerHTML='',590)
}
function play(v=video()){if(v&&!modal.open&&!document.hidden)v.play().then(()=>{if(v===video())feedback('')}).catch(()=>{if(v===video())feedback('play',true)})}
function paused(){const v=video();if(!v)return;if(v.paused)play();else{v.pause();feedback('play',true)}}
function sound(){$('#sound').innerHTML=ico(muted?'mute':'volume',19);if(video())video().muted=muted}
function progress(n){$('#progress').value=n;$('#progress').style.setProperty('--p',n/10+'%')}
async function show(p,dir=0){
 video()?.pause();current=p;player.replaceChildren();feedback('');details();rail();queue();progress(0);
 $('#step').innerHTML=feed.length>1?B('prev',ico('up'),'round','Previous reel')+B('next',ico('down'),'round','Next reel'):'';
 $('#tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.action===mode));
 if(!p){player.innerHTML=empty('friends','Your friends’ feed','Add a friend or follow a featured creator to see their reels here.',B('friends','Find friends','primary'));return}
 const v=document.createElement('video');v.playsInline=true;v.loop=true;v.muted=muted;v.setAttribute('aria-label',title(p));player.append(v);sound();
 if(dir&&!matchMedia('(prefers-reduced-motion: reduce)').matches)player.animate([{transform:'translateY('+dir*55+'px)',opacity:.35},{transform:'none',opacity:1}],{duration:195});
 v.ontimeupdate=()=>{if(v===video()&&v.duration)progress(1000*v.currentTime/v.duration)};
 v.onerror=()=>{if(v===video())say('This video cannot play in this browser.')};
 try{v.poster=await src(p,true);if(video()!==v)return;if(!p.sample)v.classList.add('loading');
 const file=await src(p);if(video()!==v)return;v.src=file;play(v)}
 catch(e){if(video()===v)say(e.message)}finally{v.classList.remove('loading')}
}
function step(d){if(feed.length>1)show(feed[(feed.findIndex(p=>p.id===current?.id)+d+feed.length)%feed.length],d)}
function switchFeed(scope,key){
 mode=scope;feed=all().filter(p=>scope==='home'||!p.sample||pref.following.includes(p.owner));
 show(feed.find(p=>p.id===key)||feed[0])
}
function cleanup(){
 cancelAnimationFrame(story?.frame);story=null;$('#storyMedia video')?.pause();
 if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null}
 document.body.append(toast);toast.textContent='';
}
function panel(heading,body){
 if(!modal.open){wasPlaying=!!video()&&!video().paused;video()?.pause()}
 cleanup();modal.className='';modal.innerHTML='<header><h2 id="heading">'+esc(heading)+'</h2>'+B('close',ico('close',20),'round','Close')+'</header><div class="content">'+body+'</div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;covers()
}
function closePanel(){cleanup();modal.close();modal.innerHTML='';if(wasPlaying)play()}
function bind(fn){
 const form=$('#modal form');form.onsubmit=async e=>{
 e.preventDefault();const submit=form.querySelector('[type=submit]');if(submit.disabled)return;
 submit.disabled=true;const old=submit.innerHTML;submit.textContent='Working…';
 try{await fn(new FormData(form))}catch(err){say(err.message)}finally{submit.disabled=false;submit.innerHTML=old}
 }
}
function grid(items){
 return items.length?'<div class="grid">'+items.map(p=>B('open',cover(p)+'<span>'+esc(title(p))+'</span>','','Play '+title(p),p.id)).join('')+'</div>':'<p class="muted">No reels here yet.</p>'
}
function profileForm(next){
 panel(state.me?'Edit profile':'Create your profile','<form><label>Display name<input name="name" placeholder="What do friends call you?" value="'+esc(state.me?.name)+'" required minlength="2" maxlength="24" autocomplete="nickname"></label><small>Your private profile is linked to this browser. Clearing site data removes your access. Only accepted friends can see your posts.</small><button type="submit" class="primary">Continue</button></form>');
 bind(async f=>{
 state.me=await api('profile',{name:f.get('name')});store('joined',true);await sync();
 if(typeof next==='function')return next();
 closePanel();say('Profile saved')
 })
}
function auth(next){if(state.me)return next();profileForm(next)}
function profile(){
 panel('Your profile','<div class="row">'+avatar(state.me,58)+textPair(state.me?.name||'Guest',state.me?friends().length+' friends':'Create a profile to share reels')+B('edit',state.me?'Edit':'Set up','soft')+'</div><div class="actions">'+B('friends',ico('friends',18)+'Friends','soft')+B('saved',ico('saved',18)+'Saved','soft')+'</div>'+installer.button('profile-install')+'<h3>Your reels</h3>'+grid(all().filter(p=>p.owner===state.me?.id))+'<div class="actions">'+B('create',ico('plus',18)+'Create reel','primary')+B('addStory','Add story','soft')+'</div><h3>Following</h3>'+grid(curated.filter(p=>pref.following.includes(p.owner)))+(state.me?B('removeMe','Delete profile','link danger'):''))
}
function explore(){
 panel('Explore','<input type="search" placeholder="Search reels or creators" aria-label="Search reels"><div id="results">'+grid(all())+'</div>');
 $('#modal input').oninput=e=>{$('#results').innerHTML=grid(all().filter(p=>[name(p),title(p),p.caption,p.place].join(' ').toLowerCase().includes(e.target.value.toLowerCase())));covers()}
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);say('Link copied')}catch{panel('Copy link','<input readonly value="'+esc(value)+'">');$('#modal input').select()}
}
async function nativeShare(url){
 if(navigator.share){try{await navigator.share({title:'InstaKillo',url});return}catch(e){if(e.name==='AbortError')return}}
 return copy(url)
}
function friendPanel(code=''){
 const me=state.me;
 if(!me)return profileForm(()=>friendPanel(code));
 const list=state.people.map(p=>'<div class="item">'+avatar(p)+textPair(p.name,p.accepted?'Friends':p.incoming?'Sent you a request':'Request sent')+(!p.accepted&&p.incoming?B('accept','Accept','primary','Accept request',p.id):'')+B('unfriend',p.accepted?'Remove':p.incoming?'Decline':'Cancel','soft','',p.id)+'</div>').join('');
 panel('Friends','<p class="muted">Share your invite. Once you accept a request, you can see each other’s reels and stories.</p><div class="actions">'+B('invite',ico('send',18)+'Invite','primary')+B('copyInvite',ico('link',17)+'Copy link','soft')+'</div><h3>Your invite code</h3><input readonly value="'+me.id+'" aria-label="My invite code"><h3>Add a friend</h3><form class="inline"><input name="peer" placeholder="Invite link or code" aria-label="Friend invite" value="'+esc(code)+'" required><button class="primary" type="submit">Request</button></form><h3 class="row">Friends & requests<span class="spacer"></span>'+B('friends','Refresh','link')+'</h3>'+(list||'<small>Your friends and requests will appear here.</small>'));
 bind(async f=>{const peer=f.get('peer').trim().split('friend=').pop();if(!/^[a-f0-9]{24}$/.test(peer))return say('Enter a valid invite code');
 if(person(peer))return say('This person is already in your list.');
 await api('friend',{peer});await sync();friendPanel();say('Request sent')})
}
function confirmBox(label,note,fn){
 panel(label,'<p>'+esc(note)+'</p><form><button class="primary" type="submit">'+esc(label)+'</button></form>');bind(fn)
}
function messages(){
 const list=state.inbox.map(m=>{const p=get(m.post);return p?B('open',avatar({name:m.name})+textPair(m.name+' · '+age(m.created),m.note||'Sent you a reel')+(!m.seen?'<i class="badge"></i>':'')+'<span class="cover">'+cover(p)+'</span>','item','Reel from '+m.name,m.post):'<p class="muted">This reel is no longer available.</p>'}).join('');
 panel('Messages',B('inbox','Refresh inbox','link')+(list||empty('send','Your inbox','Reels your friends send you will appear here.',B('friends','Add friends','primary'))));
 if(state.inbox.some(m=>!m.seen))api('seen',{}).then(()=>{state.inbox.forEach(m=>m.seen=1);nav()}).catch(e=>say(e.message))
}
function share(){
 const p=current;
 panel('Share reel','<div class="row"><span class="cover">'+cover(p)+'</span>'+textPair(title(p),name(p))+'</div><div class="actions">'+B('copyReel',ico('link',19)+'Copy link','soft')+B('external',ico('send',18)+'Share via…','soft')+'</div>'+(p.sample?'':'<p class="muted">Only the creator and their friends can open this reel.</p>')+'<h3>Send to friends</h3>'+(friends().length?'<input id="note" placeholder="Add a message…" maxlength="140" aria-label="Optional message">'+friends().map(f=>'<div class="item">'+avatar(f)+textPair(f.name,'')+B('send','Send','primary','Send to '+f.name,f.id)+'</div>').join(''):B('friends',ico('friends')+'Add friends','soft')))
}
async function comments(){
 const p=current;panel('Comments','<p class="muted">Visible to friends who can view this reel.</p><div id="replies"></div><form class="inline"><input name="body" required maxlength="240" placeholder="Add a comment…" aria-label="Comment"><button type="submit" class="primary">Post</button></form>');
 const target=$('#replies');
 async function load(){const rows=await api('comments?post='+p.id);target.innerHTML=rows.map(r=>'<div class="item">'+avatar({name:r.name})+textPair(r.name+' · '+age(r.created),r.body)+'</div>').join('')||'<p>Start the conversation.</p>'}
 bind(async f=>{await api('comments',{post:p.id,body:f.get('body')});if(target.isConnected)$('#modal input').value='';await Promise.all([load(),sync()])});await load()
}
async function like(only=false){
 if(saveBusy||!current)return;
 const p=current;
 if(!state.me){toggle(pref.likes,p.id,only?true:undefined);rail();if(pref.likes.includes(p.id))feedback('heart');return}
 const liked=state.social.find(s=>s.post===p.id)?.liked;if(only&&liked)return;
 saveBusy=true;try{await api('like',{post:p.id,value:!liked});if(!liked)feedback('heart');await sync()}finally{saveBusy=false}
}
function create(kind='reel'){
 const reel=kind==='reel';
 panel('Create','<form><div class="split">'+B('create',ico('reels',18)+'Reel',reel?'active':'')+B('addStory',ico('stories',18)+'Story',reel?'':'active')+'</div><label id="preview" for="file" tabindex="0">'+ico('photo',34)+'Choose '+(reel?'a video':'a photo or video')+'<small>Up to 12 MB</small></label><input id="file" hidden type="file" accept="video/mp4,video/webm,video/quicktime'+(reel?'':',image/jpeg,image/png,image/webp')+'"><textarea name="caption" rows="2" maxlength="240" placeholder="Write a caption…" aria-label="Caption"></textarea><small>Friends only · '+(reel?'MP4 recommended':'Disappears after 24 hours')+'</small><button class="primary" disabled type="submit">Post '+kind+'</button></form>');
 const input=$('#file'),preview=$('#preview'),submit=$('dialog [type=submit]');
 let file,thumb;
 preview.onkeydown=e=>{if([' ','Enter'].includes(e.key))input.click()};
 input.onchange=()=>{
 file=input.files[0];submit.disabled=true;if(!file)return;
 if(file.size>12000000||!file.size){preview.textContent='Choose another file';say('Choose a file up to 12 MB');return}
 if(previewURL)URL.revokeObjectURL(previewURL);previewURL=URL.createObjectURL(file);
 const isVideo=file.type.startsWith('video/'),el=document.createElement(isVideo?'video':'img');
 el.onerror=()=>say('Try an MP4, JPG or PNG file');el.muted=true;el.playsInline=true;
 el[isVideo?'onloadeddata':'onload']=()=>{
 const c=document.createElement('canvas'),w=el.videoWidth||el.naturalWidth,h=el.videoHeight||el.naturalHeight;
 if(!w||!h)return;
 const scale=Math.min(320/w,420/h,1);c.width=w*scale;c.height=h*scale;
 c.getContext('2d').drawImage(el,0,0,c.width,c.height);
 c.toBlob(blob=>{if(el.isConnected&&blob){thumb=blob;submit.disabled=false}},'image/jpeg',.76);
 if(isVideo){el.loop=true;el.play().catch(()=>{})}
 };preview.replaceChildren(el);el.src=previewURL
 };
 bind(async f=>{
 f.set('media',file,'upload');f.set('cover',thumb,'cover.jpg');f.set('kind',kind);
 const {id}=await upload(f,submit);
 try{await sync()}catch{if(submit.isConnected)closePanel();say('Posted. Refresh to see your post.');return}
 if(!submit.isConnected){say('Post uploaded');return}
 closePanel();
 if(reel)switchFeed('home',id);else openStory(id);say(reel?'Reel posted':'Story posted')
 })
}
function storyList(){panel('Stories','<div class="stories">'+storyButtons()+'</div><p class="muted">Friends’ stories last 24 hours. Featured clips are always available.</p>')}
async function openStory(key){
 const list=stories(),i=list.findIndex(p=>p.id===key),p=list[i];if(!p){closePanel();return}
 panel('Story','');modal.className='viewer';
 const s=story={p,list,i,paused:false,start:0,elapsed:0,duration:6000};
 modal.innerHTML='<div class="timeline">'+list.map((_,j)=>'<i style="--pct:'+(i>j?100:0)+'%"></i>').join('')+'</div><header>'+avatar(p.sample?p:person(p.owner),34)+'<b id="heading">'+esc(name(p))+'</b><small>'+(p.sample?'Featured':age(p.created))+'</small>'+B('hold',ico('pause',16),'round','Pause story')+(p.mime.startsWith('video')?B('storySound',ico('mute',17),'round','Story sound'):'')+(p.owner===state.me?.id?B('deleteStory',ico('trash',17),'round','Delete story'):'')+B('close',ico('close',19),'round','Close')+'</header><div id="storyMedia"></div>'+B('storyPrev','','hit','Previous story')+B('storyNext','','hit right','Next story')+'<p id="storyNote">'+esc(p.caption)+'</p>';
 const isVideo=p.mime.startsWith('video'),el=document.createElement(isVideo?'video':'img');el.muted=true;el.playsInline=true;
 const line=modal.querySelectorAll('.timeline i')[i];
 function tick(t){
 if(story!==s)return;
 if(!s.paused&&!document.hidden){
 if(!isVideo)s.elapsed+=Math.max(0,t-s.start);
 let fraction=isVideo?el.currentTime/(el.duration||10):s.elapsed/s.duration;
 line.style.setProperty('--pct',fraction*100+'%');
 if(fraction>=1||el.ended){openStory(list[i+1]?.id);return}
 }
 s.start=t;s.frame=requestAnimationFrame(tick)
 }
 el[isVideo?'onloadeddata':'onload']=()=>{if(story!==s)return;s.start=performance.now();toggle(pref.seen,p.id,true);tray();
 if(isVideo&&!s.paused)el.play().catch(()=>{if(story===s&&!s.paused)hold()});s.frame=requestAnimationFrame(tick)};
 el.onerror=()=>say('Story could not load');$('#storyMedia').append(el);el.src=await src(p)
}
function hold(){
 if(!story)return;story.paused=!story.paused;
 const v=$('#storyMedia video');if(v)story.paused?v.pause():v.play().catch(()=>say('Tap to play'));
 const button=$('[data-action=hold]');button.innerHTML=ico(story.paused?'play':'pause',16);button.ariaLabel=story.paused?'Resume story':'Pause story'
}
function deletePost(p){confirmBox('Delete '+p.kind,'Your friends will lose access to this post.',async()=>{await api('delete',{post:p.id});await sync();closePanel();say('Post deleted')})}
async function action(a,k,button){
 switch(a){
 case 'close':return closePanel();
 case 'install':return installer.request();
 case 'copyApp':return copy(new URL('./',location.href).href);
 case 'menu':return panel('InstaKillo',installer.button()+[['explore','Explore'],['friends','Friends'],['saved','Saved'],['user','Profile']].map(([i,t])=>B(i==='user'?'profile':i,ico(i)+t,'item')).join(''));
 case 'open':if(modal.open)closePanel();return switchFeed('home',k);
 case 'home':case 'circle':switchFeed(a);if(state.me)await sync();return;
 case 'prev':return step(-1);
 case 'next':return step(1);
 case 'shuffle':{
 const list=feed.filter(p=>p!==current);
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[j],list[i]]=[list[i],list[j]]}
 feed=current?[current,...list]:list;queue();return}
 case 'sound':muted=!muted;sound();if(current?.sample&&!muted)say('This featured clip is silent');return;
 case 'like':return like();
 case 'save':toggle(pref.saved,current.id);rail();say(pref.saved.includes(current.id)?'Reel saved':'Removed from saved');return;
 case 'saved':return panel('Saved',pref.saved.some(get)?grid(pref.saved.map(get).filter(Boolean).reverse()):empty('saved','Save your favorites','Tap the bookmark on a reel to keep it here on this device.'));
 case 'follow':toggle(pref.following,current.owner);details();say(pref.following.includes(current.owner)?'Added to Friends feed':'Unfollowed');return;
 case 'creator':case 'caption':case 'more':{
 const p=current;
 return panel(name(p),'<p>'+esc(p.caption)+'</p><p class="muted">'+(p.sample?'Featured collection · Sample creator · Silent clip':'Friends · '+age(p.created))+'</p>'+B('share',ico('send',19)+'Share reel','item')+B('copyReel',ico('link',19)+'Copy link','item')+(p.owner===state.me?.id?B('deleteReel',ico('trash',19)+'Delete reel','item danger'):'')+grid(all().filter(r=>r.owner===p.owner)))}
 case 'share':return share();
 case 'copyReel':return copy(link('reel',current.id));
 case 'external':return nativeShare(link('reel',current.id));
 case 'invite':return nativeShare(link('friend',state.me.id));
 case 'copyInvite':return copy(link('friend',state.me.id));
 case 'send':button.disabled=true;try{await api('share',{peer:k,post:current.id,note:$('#note').value});button.textContent='Sent';say('Reel sent')}catch(e){button.disabled=false;throw e}return;
 case 'comments':return auth(comments);
 case 'friends':await sync();return friendPanel();
 case 'accept':await api('friend',{peer:k,action:'accept'});await sync();friendPanel();say('Friend added');return;
 case 'unfriend':return confirmBox('Remove connection','Remove '+person(k).name+' and any shared inbox history with them?',async()=>{await api('friend',{peer:k,action:'remove'});await sync();friendPanel()});
 case 'inbox':await sync();return messages();
 case 'profile':return profile();
 case 'edit':return profileForm(profile);
 case 'removeMe':return confirmBox('Delete profile','All your uploads, comments and connections will be permanently deleted.',async()=>{await api('close',{});for(const k of ['device','joined','pref'])localStorage.removeItem('ik1:'+k);location.reload()});
 case 'explore':return explore();
 case 'create':case 'addStory':return auth(()=>create(a==='create'?'reel':'story'));
 case 'deleteReel':return deletePost(current);
 case 'deleteStory':return deletePost(story.p);
 case 'stories':return storyList();
 case 'story':return openStory(k);
 case 'storyPrev':return openStory(story.list[Math.max(0,story.i-1)].id);
 case 'storyNext':return openStory(story.list[story.i+1]?.id);
 case 'hold':return hold();
 case 'storySound':{const v=$('#storyMedia video');if(v){v.muted=!v.muted;button.innerHTML=ico(v.muted?'mute':'volume',17);if(!v.muted&&story.p.sample)say('This featured clip is silent')}return}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');
 if(b){action(b.dataset.action,b.dataset.id,b).catch(err=>say(err.message));return}
 if(e.target===modal){const rect=modal.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closePanel()}
});
modal.oncancel=e=>{e.preventDefault();closePanel()};
let lastWheel=0,start=0,swiped=0,tap;
screenEl.addEventListener('wheel',e=>{if(Date.now()-lastWheel>460&&Math.abs(e.deltaY)>9){step(Math.sign(e.deltaY));lastWheel=Date.now()}},{passive:true});
screenEl.addEventListener('touchstart',e=>{start=e.target.closest('input,button')?null:e.touches[0].screenY},{passive:true});
screenEl.addEventListener('touchend',e=>{if(start===null)return;const d=start-e.changedTouches[0].screenY;if(Math.abs(d)>42){swiped=Date.now();step(Math.sign(d))}},{passive:true});
player.onclick=e=>{if(!video()||Date.now()-swiped<300||e.target.closest('button'))return;
 if(tap){clearTimeout(tap);tap=null;like(true).catch(err=>say(err.message));feedback('heart')}else tap=setTimeout(()=>{tap=null;paused()},225)};
$('#progress').oninput=e=>{const v=video();if(v?.duration){v.currentTime=v.duration*e.target.value/1000;progress(e.target.value)}};
document.onkeydown=e=>{
 if(e.target.matches('input,textarea'))return;
 if(story){if(e.key==='ArrowRight'||e.key==='ArrowLeft')action(e.key==='ArrowRight'?'storyNext':'storyPrev');return}
 if(modal.open)return;
 if(e.key==='ArrowUp'||e.key==='ArrowDown')step(e.key==='ArrowDown'?1:-1);
 if(e.key===' '&&!e.target.closest('button')){e.preventDefault();paused()}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){video()?.pause();if(story&&!story.paused)hold()}else if(!modal.open)play()});
async function deepLink(){
 if(location.hash==='#install'){
  history.replaceState(null,'',location.pathname+location.search);
  installer.guide();wasPlaying=true;return
 }
 const query=new URLSearchParams(location.hash.slice(1)),reel=query.get('reel'),peer=query.get('friend');
 if(peer||reel)history.replaceState(null,'',location.pathname);
 if(peer&&/^[a-f0-9]{24}$/.test(peer))return friendPanel(peer);
 if(reel){if(get(reel))switchFeed('home',reel);else say('Private reel unavailable. Open this link in your connected browser.')}
}
window.addEventListener('hashchange',deepLink);
$('#queue header button').innerHTML=ico('shuffle',20);
nav();tray();show(current);
if(location.hash==='#install')deepLink();
sync(true).catch(()=>say('Unable to sync. Showing featured reels.')).finally(deepLink);
setInterval(async()=>{if(document.hidden||modal.open||!state.me)return;try{await sync()}catch{}},45000);
