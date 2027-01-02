import { version } from '../../package.json';
import { paintPizza, paintIngredient } from './pizza-art.js';
import { doughs, sauces, toppings, upgrades, rules, vehicles, availableIngredients } from '../config/content.js';
const $=id=>document.getElementById(id);
const allIngredients=[...doughs,...sauces,...toppings];
const ingredient=id=>allIngredients.find(i=>i.id===id);
const meter=(value,max,label)=>'<progress max="'+max+'" value="'+Math.min(value,max)+'" aria-label="'+label+'"></progress>';
const status=(label,kind='')=>'<span class="status '+kind+'">'+label+'</span>';
export function createUI(game, onChange, onModal, settings, feedback, testing=null) {
  let open=false, mode=null, toastTimer;
  const panel=$('panel');
  const thumbnails=new Map();
  function icon(id){
    if(!thumbnails.has(id)){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
      const ctx=canvas.getContext('2d');
      if(!ctx)return ingredient(id).icon;
      paintIngredient(ctx,id);thumbnails.set(id,canvas.toDataURL('image/png'));
    }
    return '<img class="ingredient-art" src="'+thumbnails.get(id)+'" alt="" aria-hidden="true">';
  }
  const iconLabel=id=>icon(id)+ingredient(id).label;
  function show(title,contents,view='shop') {
    mode=view;
    panel.dataset.view=view;
    open=true; $('overlay').hidden=false; onModal(true);
    panel.innerHTML='<header class="panel-head"><h2 id="panelTitle">'+title+'</h2><button class="secondary" id="closePanel" aria-label="Close">✕</button></header>'+contents;
    panel.scrollTop=0;
    $('closePanel').onclick=close;
  }
  function close(){open=false;mode=null;$('overlay').hidden=true;onModal(false);}
  function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400);}
  function optionsPanel(){
    show('Options',
      '<label class="camera-option"><span>Invert horizontal camera<small>Reverse left and right</small></span><input type="checkbox" id="invertHorizontal"></label>'+
      '<label class="camera-option"><span>Invert vertical camera<small>Reverse up and down</small></span><input type="checkbox" id="invertVertical"></label>'+
      '<label class="camera-option"><span>Sound effects<small>Pizza, buttons and rewards</small></span><input type="checkbox" id="soundEnabled"></label>'+
      '<p class="note">Pinch apart or scroll up to zoom in all the way to first person. Pinch together or scroll down to zoom out.</p>'+
      (document.documentElement.dataset.offlineReady==='true'?'<p class="note">✓ Ready for offline play on this device.</p>':'')+
      (testing?'<section class="challenge"><h3>Upgrade testing</h3><p class="note">'+(testing.active?'Test progress is separate from your normal game. Reset to make all upgrades available for purchase again.':'Open a separate test profile at day 20 with all upgrades available and enough coins to buy them. Your normal saved progress stays unchanged.')+'</p><p class="note">Switching profiles restarts any unfinished order.</p><div class="foot"><button class="secondary" id="switchTest">'+(testing.active?'Return to normal game':'Enter test mode')+'</button>'+(testing.active?'<button class="secondary" id="resetTest">Reset test progress</button>':'')+'</div></section>':'')+
      '<p id="cameraSaveStatus" class="note" role="status"></p><div class="foot"><small class="note">Version '+version+'</small><button id="resume">Resume game</button></div>', 'options');
    for (const name of ['invertHorizontal', 'invertVertical']) {
      const toggle=$(name);
      toggle.checked=settings.values[name];
      toggle.onchange=()=>{
        $('cameraSaveStatus').textContent=settings.set(name,toggle.checked) ? '' : 'Settings will last until you reload.';
      };
    }
    $('soundEnabled').checked=feedback.enabled;
    $('soundEnabled').onchange=()=>feedback.set($('soundEnabled').checked);
    if(testing){
      $('switchTest').onclick=()=>testing.switchMode();
      if(testing.active)$('resetTest').onclick=()=>{
        if(window.confirm('Reset only test progress?')&&!testing.reset())$('cameraSaveStatus').textContent='Test progress could not be reset.';
      };
    }
    $('resume').onclick=close;
  }
  function dailyCard(){
    const d=game.dailyObjective,p=game.progress;
    return d?'<section class="challenge"><div class="card-heading"><h3>🎯 Daily challenge</h3>'+status(p.dailyClaimed?'✓ Rewarded':'🪙 '+d.coins,p.dailyClaimed?'complete':'reward')+'</div><p>'+d.name+'</p><div class="meter-row">'+meter(d.value(p),d.target,'Daily challenge progress')+'<span>'+Math.min(d.value(p),d.target)+' / '+d.target+'</span></div></section>':'';
  }
  function shopPanel(){
    const p=game.progress;
    show('🍕 Your pizza shop',
      '<div class="shop-summary"><div><small>Day</small><b>'+p.day+'</b></div><div><small>Coins</small><b>🪙 '+p.coins+'</b></div><div class="shop-goal"><small>Orders today</small><b>'+p.dailyOrders+' / '+rules.ordersPerDay+'</b>'+meter(p.dailyOrders,rules.ordersPerDay,'Daily order progress')+'</div></div>'+dailyCard()+
      '<div class="shop-actions"><button id="prepare"><span aria-hidden="true">🍕</span>'+(p.day>=4?'Order board':'Make pizza')+'</button><button id="upgrades" class="secondary"><span aria-hidden="true">🏪</span>Upgrades</button><button id="objectives" class="secondary"><span aria-hidden="true">🏆</span>Achievements</button></div>'+
      '<div class="foot shop-footer">'+
      (p.dailyOrders<rules.ordersPerDay?'<p class="note">'+(rules.ordersPerDay-p.dailyOrders)+' more '+(rules.ordersPerDay-p.dailyOrders===1?'order':'orders')+' to close today.</p>':'<p class="note">Daily goal complete! Keep delivering or close the day.</p>')+
      '<button id="endDay" class="secondary" '+(p.dailyOrders<rules.ordersPerDay||game.phase!=='ready'?'disabled':'')+'>Close day</button></div>');
    $('upgrades').onclick=()=>upgradePanel();
    $('objectives').onclick=objectivesPanel;
    $('prepare').onclick=()=>p.day>=4?orderBoard():pizzaPanel();
    $('endDay').onclick=()=>{if(game.closeDay()){
      onChange();
      const milestone=game.progress.day===20;
      show(milestone?'🎉 Day 20 — Pizza champion!':'🌅 Day '+game.progress.day,
        '<p class="note">Yesterday: '+p.dailyOrders+' orders · 🪙 '+p.dailyEarnings+' earned.</p>'+
        (milestone?'<p class="order-card">Your pizza business is established! All standard content is available. You earned a celebration decoration and 75 achievement coins! Keep playing and collecting upgrades.</p>':'')+
        '<div class="foot"><button id="startDay">Open shop</button></div>');
      $('startDay').onclick=shopPanel;
    }};
  }
  function upgradePanel(category='vehicle'){
    const p=game.progress;
    const tabs=[['vehicle','Vehicles'],['shop','Shop'],['ingredient','Premium ingredients']];
    show('Upgrades','<div class="balance">🪙 '+p.coins+' coins</div><div class="tabs" aria-label="Upgrade categories">'+tabs.map(([id,label])=>'<button class="secondary '+(category===id?'selected':'')+'" aria-pressed="'+(category===id)+'" data-category="'+id+'">'+label+'</button>').join('')+'</div>'+
      '<div class="upgrade-grid">'+upgrades.filter(u=>u.category===category).map(u=>{
        const owned=p.purchased.includes(u.id),unlocked=u.available(p);
        return '<article class="upgrade '+(owned?'owned':!unlocked?'locked':'')+'"><div class="card-heading"><div class="art" aria-hidden="true">'+u.icon+'</div>'+status(owned?'✓ Owned':!unlocked?'🔒 Locked':'🪙 '+u.price,owned?'complete':!unlocked?'':'reward')+'</div><h3>'+u.name+'</h3><p>'+u.description+'</p><p class="requirement">'+(!owned&&!unlocked?u.requirement:!owned&&p.coins<u.price?'Need '+(u.price-p.coins)+' more coins':'')+'</p><button data-buy="'+u.id+'" '+(owned||!unlocked||p.coins<u.price?'disabled':'')+'>'+(owned?'Purchased':!unlocked?'Locked':'Buy upgrade')+'</button></article>';
      }).join('')+'</div>'+
      (category==='vehicle'?'<h3>Choose your ride</h3><div class="ingredients">'+Object.entries(vehicles).filter(([id])=>id==='rusty'||p.purchased.includes(id)).map(([id,v])=>'<button class="secondary" data-vehicle="'+id+'" '+(p.vehicle===id?'disabled':'')+'>'+v.name+(p.vehicle===id?' ✓':'')+'</button>').join('')+'</div>':'')+
      '<div class="foot"><button id="backShop" class="secondary">Back</button></div>');
    panel.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>upgradePanel(b.dataset.category));
    panel.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{if(game.buy(b.dataset.buy)){feedback.play('upgrade');onChange();upgradePanel(category);toast('Upgrade purchased!');}});
    panel.querySelectorAll('[data-vehicle]').forEach(b=>b.onclick=()=>{if(game.selectVehicle(b.dataset.vehicle)){onChange();upgradePanel(category);}});
    $('backShop').onclick=shopPanel;
  }
  function objectivesPanel(){
    const p=game.progress;
    show('🏆 Achievements',dailyCard()+'<div class="objective-list">'+game.achievements.map(a=>{
      const done=p.completed.includes(a.id);
      return '<article class="objective-row '+(done?'complete':'')+'"><div class="card-heading"><strong>'+(done?'✓ ':'')+a.name+'</strong>'+status(a.unlock?'🔓 '+a.unlock:'🪙 '+a.coins,done?'complete':'reward')+'</div><p class="note">'+a.description+'</p><div class="meter-row">'+meter(a.value(p),a.target,a.name+' progress')+'<span>'+Math.min(a.value(p),a.target)+' / '+a.target+'</span></div></article>';
    }).join('')+'</div><div class="foot"><button id="backShop" class="secondary">Back</button></div>');
    $('backShop').onclick=shopPanel;
  }
  function orderBoard(){
    show('Choose an order','<div class="order-board">'+game.offers.map(o=>'<article class="order-card"><h3>'+o.customer.name+'</h3><div class="ingredients">'+[o.dough,o.sauce,...o.toppings].map(id=>'<span class="request">'+iconLabel(id)+'</span>').join('')+'</div><div class="foot"><span>🪙 '+o.base+' + bonuses</span><button data-order="'+o.id+'">Choose</button></div></article>').join('')+'</div><div class="foot"><button id="backShop" class="secondary">Back</button></div>');
    panel.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>{if(game.selectOrder(Number(b.dataset.order)))pizzaPanel();});
    $('backShop').onclick=shopPanel;
  }
  function pizzaPanel(){
    const replacing=game.phase==='replacing';
    const order=game.order, selection={dough:null,sauce:null,toppings:[]};
    const options=(label,items,field)=>'<div class="choice-group"><h3>'+label+'</h3><div class="ingredients">'+items.map(i=>'<button class="ingredient" data-field="'+field+'" data-id="'+i.id+'" aria-pressed="false">'+icon(i.id)+i.label+'</button>').join('')+'</div></div>';
    show(replacing?'Make a replacement pizza':'Make a pizza','<div class="order-card recipe"><h3>Order for '+order.customer.name+'</h3><div class="ingredients">'+[order.dough,order.sauce,...order.toppings].map(id=>'<span class="request">'+iconLabel(id)+'</span>').join('')+'</div></div>'+
      '<div class="pizza-layout"><canvas id="pizzaPreview" class="pizza-preview" width="640" height="640" role="img" aria-label="Pizza preview"></canvas><div>'+options('Dough',availableIngredients(doughs,game.progress),'dough')+options('Sauce',availableIngredients(sauces,game.progress),'sauce')+options('Toppings',availableIngredients(toppings,game.progress),'toppings')+'</div></div><div class="foot pizza-footer"><p id="pizzaFeedback" role="status" class="note">Match the customer’s order.</p><div class="footer-buttons"><button class="secondary" id="backShop">Back</button><button id="bake">Bake pizza 🍕</button></div></div>','pizza');
    function refresh(){
      panel.querySelectorAll('[data-field]').forEach(b=>{const value=selection[b.dataset.field];const active=Array.isArray(value)?value.includes(b.dataset.id):value===b.dataset.id;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});
      const preview=$('pizzaPreview');
      const ctx=preview.getContext('2d');if(ctx)paintPizza(ctx,selection);
      const selected=[selection.dough,selection.sauce,...selection.toppings].filter(Boolean).map(id=>ingredient(id).label);
      preview.setAttribute('aria-label',selected.length?'Pizza with '+selected.join(', '):'Empty pizza base');
    }
    panel.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{const {field,id}=b.dataset;if(field==='toppings')selection.toppings=selection.toppings.includes(id)?selection.toppings.filter(t=>t!==id):[...selection.toppings,id];else selection[field]=selection[field]===id?null:id; refresh();});
    refresh();
    $('backShop').onclick=replacing?close:game.progress.day>=4?orderBoard:shopPanel;
    $('bake').onclick=()=>{if(game.bake(selection)){feedback.play('bake');onChange();close();toast('Pizza ready! Deliver it to '+order.customer.name+'.');}else {$('pizzaFeedback').textContent='Not quite! Check the recipe and try again.';$('pizzaFeedback').classList.add('error');}};
  }
  function deliveryResult(result){
    show('🎉 Pizza delivered!','<p class="note">'+result.customer+' · '+Math.round(result.seconds)+' seconds · '+result.condition+'% pizza condition</p><div class="reward-grid"><div>Delivery<b>+'+result.base+'</b></div><div>Speed<b>+'+result.speed+'</b></div><div>Condition<b>+'+result.quality+'</b></div></div><div class="total"><small>Total earned</small><strong>🪙 +'+(result.total+result.bonus)+'</strong></div>'+result.events.map(e=>'<p class="note">🏆 '+e.name+(e.coins?' · +'+e.coins+' coins':' · Unlocked '+e.unlock)+'</p>').join('')+'<div class="foot"><button id="continue">Keep going</button></div>');
    $('continue').onclick=close;
  }
  const setText=(id,text)=>{const element=$(id);if(element.textContent!==text)element.textContent=text;};
  function update({ atShop, atCustomer, nearBike, mounted, bearing, atPizza }) {
    const p=game.progress, delivering=game.phase==='delivery', dropped=game.phase==='dropped', eating=game.phase==='dogEating', replacing=game.phase==='replacing';
    setText('day',(testing?.active?'TEST · ':'')+'Day '+p.day);setText('coins','🪙 '+p.coins);setText('orders',p.dailyOrders+' / '+rules.ordersPerDay+' orders');
    const ordersProgress=$('ordersProgress'),conditionProgress=$('conditionProgress');
    const orderValue=Math.min(p.dailyOrders,rules.ordersPerDay);
    if(ordersProgress.value!==orderValue)ordersProgress.value=orderValue;
    if(conditionProgress.value!==game.condition){conditionProgress.value=game.condition;conditionProgress.dataset.quality=game.condition>=75?'good':game.condition>=40?'fair':'poor';}
    setText('missionIcon',eating?'🐶':delivering||dropped?'📦':'🍕');
    setText('missionTitle',eating?'Oh no! The dog found your pizza':dropped?'Pick up your pizza':replacing?'Make a replacement pizza':delivering?'Deliver to '+game.order.customer.name:'Return to your shop');
    $('mission').classList.toggle('at-target',delivering?atCustomer:dropped?atPizza&&!mounted:!eating&&atShop&&!mounted);
    setText('missionDetail',eating?'Wait a moment…':dropped?(mounted?'Get off your vehicle first':atPizza?'Tap Pick up pizza':'Follow the arrow to your pizza'):replacing?(atShop?'Tap Make replacement':'Return to the shop — no extra cost'):delivering?(atCustomer?'Tap Deliver pizza':mounted?'Follow the arrow':'Ride your bike or walk'):(atShop?'Tap Open shop':'Follow the arrow to the counter'));
    $('arrow').style.transform='rotate('+bearing+'rad)';
    $('deliveryStats').hidden=!(delivering||dropped);
    if(delivering||dropped){setText('timer',Math.floor(game.seconds)+'s');setText('condition',game.condition+'%');}
    $('mount').hidden=!mounted&&!nearBike;setText('mount',mounted?'Get off':('Ride '+vehicles[p.vehicle].name));
    $('run').hidden=mounted;
    setText('action',eating?'Dog found pizza':dropped?'Pick up pizza':replacing?(atShop?'Make replacement':'Go to shop'):delivering?(atCustomer?'Deliver pizza':'Find customer'):(atShop?'Open shop':'Go to shop'));
    $('action').disabled=eating|| (dropped?!atPizza||mounted:delivering?!atCustomer:!atShop||mounted);
  }
  return {get open(){return open;},get mode(){return mode;},shopPanel,pizzaPanel,optionsPanel,deliveryResult,update,toast,close};
}
