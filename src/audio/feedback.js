// Short, original procedural sound effects. No music, downloads or external services.
export function createFeedback(storage) {
  const key='pizza-tycoon-sound-v1';
  let enabled=true,context;
  try { enabled=storage?.getItem(key)!=='off'; } catch {}
  function unlock() {
    if(!enabled)return;
    try {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio&&!context)context=new Audio();
      if(context?.state==='suspended')context.resume().catch(()=>{});
    } catch {}
  }
  function play(kind) {
    if(!enabled||!context||context.state!=='running')return;
    const profiles={
      tap:[290,120,.055,.07,'sine'],
      bake:[420,780,.23,.09,'triangle'],
      reward:[1350,880,.19,.12,'sine'],
      bump:[125,55,.13,.12,'triangle'],
      upgrade:[680,1200,.25,.10,'triangle'],
      pickup:[480,740,.18,.07,'sine'],
      dog:[260,110,.18,.065,'triangle'],
      distantDog:[240,130,.12,.018,'triangle'],
      bird:[1600,2300,.10,.018,'sine']
    };
    const [start,end,length,volume,type]=profiles[kind]||profiles.tap;
    const now=context.currentTime,osc=context.createOscillator(),gain=context.createGain();
    osc.type=type;osc.frequency.setValueAtTime(start,now);osc.frequency.exponentialRampToValueAtTime(end,now+length);
    gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(volume,now+.012);
    gain.gain.exponentialRampToValueAtTime(.001,now+length);
    osc.connect(gain);gain.connect(context.destination);osc.start(now);osc.stop(now+length);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  return {get enabled(){return enabled;},unlock,play,set(value){
    enabled=!!value;
    try { storage?.setItem(key,enabled?'on':'off'); } catch {}
    if(enabled)unlock();
  }};
}
