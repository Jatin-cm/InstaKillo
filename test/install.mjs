import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = file => readFileSync(new URL('../'+file, import.meta.url));
const manifest = JSON.parse(read('manifest.webmanifest'));
const site = 'https://jatin-cm.github.io/InstaKillo/';
for (const k of ['scope','id','start_url']) assert.equal(new URL(manifest[k],site).href,site);
assert.equal(manifest.display,'standalone');
for (const {src,sizes} of [...manifest.icons,{src:'icons/apple-touch-icon.png',sizes:'180x180'}]) {
  const png = read(src);
  assert.equal(png.toString('ascii',1,4),'PNG');
  assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),sizes);
}
const listeners = {}, notices = [];
let slot, hidden = false, count = 0;
const display = {matches:false, addEventListener:(_,fn)=>listeners.mode=fn};
const context = vm.createContext({
  window: {isSecureContext:true,addEventListener:(type,fn)=>listeners[type]=fn},
  document: {documentElement:{classList:{toggle:(name,on)=>{hidden=on}}},getElementById:()=>slot},
  matchMedia:()=>display, navigator:{userAgent:'Android Chrome',serviceWorker:{
    register:async (url,options)=>{listeners.registration=[url,options.scope]}
  }},
  B:(a,html)=>html,ico:()=>'',panel:()=>{slot={}},closePanel:()=>{slot=null},say:s=>notices.push(s)
});
const installer=vm.runInContext(read('install.js').toString()+'\ninstaller;',context);
assert.deepEqual(listeners.registration,['./sw.js','./']);
await installer.request();
assert.match(slot.innerHTML,/Add to Home screen/);
context.navigator.userAgent='iPhone';installer.guide();assert.match(slot.innerHTML,/Safari/);
context.navigator.userAgent='Desktop';installer.guide();assert.match(slot.innerHTML,/Install page as app/);
const issue=outcome=>listeners.beforeinstallprompt({
  preventDefault(){},prompt(){count++},userChoice:Promise.resolve({outcome})
});
issue('dismissed');assert.equal(slot.innerHTML,'Install InstaKillo');
await Promise.all([installer.request(),installer.request()]);assert.equal(count,1);
await installer.request();assert.equal(count,1);
issue('accepted');await installer.request();assert.equal(count,2);
listeners.appinstalled();assert.equal(installer.button(),'');assert.equal(hidden,true);
assert.equal(notices.at(-1),'InstaKillo installed');
const events={};
vm.runInNewContext(read('sw.js').toString(),{
 self:{registration:{scope:site},addEventListener:(k,fn)=>events[k]=fn},
 URL,Response,fetch:async()=>{throw Error('offline')}
});
let pending;
const probe=(url,mode='navigate')=>events.fetch({request:{url,method:'GET',mode},respondWith:p=>{pending=p}});
probe(site+'media/2385.mp4','cors');probe('https://instakillo-api.goingwhats.workers.dev/state','cors');probe(new URL('../Whatsgoing/',site).href);
assert.equal(pending,undefined);probe(site);
assert.match(await (await pending).text(),/offline/);
console.log('PASS: manifest, PNGs, platform guides, one-use prompt, retry, installed UI and offline scope');
