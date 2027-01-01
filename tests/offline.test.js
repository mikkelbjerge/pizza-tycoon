import { expect,it } from 'vitest';
import { runInNewContext } from 'node:vm';
import { serviceWorkerSource } from '../scripts/offline.js';

it('precaches the full build, removes only old app caches, and serves offline under a repository subpath',async()=>{
  const scope='https://example.test/pizza-tycoon/';
  const name='pizza-tycoon:'+scope+':new';
  const events={},stored=new Map(),deleted=[];
  const cache={
    async addAll(paths){for(const path of paths)stored.set(new URL(path,scope).href,{path});},
    async match(request){return stored.get(typeof request==='string'?request:request.url);}
  };
  let claimed=false;
  runInNewContext(serviceWorkerSource(['index.html','assets/main.js','assets/shader.js','icon-192.png'],'new'),{
    URL,self:{registration:{scope},clients:{async claim(){claimed=true;}},addEventListener:(type,fn)=>events[type]=fn},
    caches:{async open(id){expect(id).toBe(name);return cache;},async keys(){return [name,'pizza-tycoon:'+scope+':old','other-app'];},async delete(id){deleted.push(id);}},
    fetch:()=>{throw Error('Network unavailable');}
  });
  const trigger=(type,props={})=>new Promise((resolve,reject)=>{
    const waitUntil=p=>Promise.resolve(p).then(resolve,reject);
    events[type]({...props,waitUntil,respondWith:waitUntil});
  });
  await trigger('install');
  expect(stored.size).toBe(4);
  await trigger('activate');
  expect(deleted).toEqual(['pizza-tycoon:'+scope+':old']);
  expect(claimed).toBe(true);
  expect(await trigger('fetch',{request:{method:'GET',mode:'navigate',url:scope}})).toEqual({path:'./index.html'});
  expect(await trigger('fetch',{request:{method:'GET',mode:'cors',url:scope+'assets/shader.js'}})).toEqual({path:'./assets/shader.js'});
});
