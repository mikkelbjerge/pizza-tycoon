import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function files(dir,prefix=''){
  const paths=await readdir(dir,{withFileTypes:true});
  return (await Promise.all(paths.map(p=>p.isDirectory()
    ?files(join(dir,p.name),prefix+p.name+'/')
    :prefix+p.name))).flat().sort();
}

// Cache the entire production build, including lazy-loaded Babylon shader chunks.
export function offlineBuild(){
  let out;
  return {name:'pizza-offline',apply:'build',configResolved(config){out=join(config.root,config.build.outDir);},
    async closeBundle(){
      const paths=(await files(out)).filter(path=>path!=='sw.js');
      const hash=createHash('sha256');
      for(const path of paths)hash.update(path).update(await readFile(join(out,path)));
      const version=hash.digest('hex').slice(0,16);
      await writeFile(join(out,'sw.js'),serviceWorkerSource(paths,version));
    }};
}

export function serviceWorkerSource(paths,version){return `const prefix='pizza-tycoon:'+self.registration.scope+':';
const cacheName=prefix+'${version}';
const assets=${JSON.stringify(paths.map(p=>'./'+p))};
const shell=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    if(request.mode==='navigate')return (await cache.match(shell))||fetch(request);
    return (await cache.match(request))||fetch(request);
  })());
});`;}
