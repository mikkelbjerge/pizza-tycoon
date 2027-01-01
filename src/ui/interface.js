import { doughs, sauces, toppings, upgrades, rules, vehicles } from '../config/content.js';
const $=id=>document.getElementById(id);
const allIngredients=[...doughs,...sauces,...toppings];
const ingredient=id=>allIngredients.find(i=>i.id===id);
export function createUI(game, onChange, onModal, settings) {
  let open=false, mode=null, toastTimer;
  const panel=$('panel');
  const iconLabel=id=>{const i=ingredient(id);return i.icon+' '+i.label;};
  function show(title,contents,view='shop') {
    mode=view;
    open=true; $('overlay').hidden=false; onModal(true);
    panel.innerHTML='<header class="panel-head"><h2 id="panelTitle">'+title+'</h2><button class="secondary" id="closePanel" aria-label="Close">✕</button></header>'+contents;
    $('closePanel').onclick=close;
  }
  function close(){open=false;mode=null;$('overlay').hidden=true;onModal(false);}
  function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400);}
  function optionsPanel(){
    show('Camera options',
      '<label class="camera-option"><span>Invert horizontal camera<small>Reverse left and right</small></span><input type="checkbox" id="invertHorizontal"></label>'+
      '<label class="camera-option"><span>Invert vertical camera<small>Reverse up and down</small></span><input type="checkbox" id="invertVertical"></label>'+
      '<p class="note">Pinch apart or scroll up to zoom in all the way to first person. Pinch together or scroll down to zoom out.</p>'+
      '<p id="cameraSaveStatus" class="note" role="status"></p><div class="foot"><button id="resume">Resume game</button></div>', 'options');
    for (const name of ['invertHorizontal', 'invertVertical']) {
      const toggle=$(name);
      toggle.checked=settings.values[name];
      toggle.onchange=()=>{
        $('cameraSaveStatus').textContent=settings.set(name,toggle.checked) ? '' : 'Settings will last until you reload.';
      };
    }
    $('resume').onclick=close;
  }
  function shopPanel(){
    const p=game.progress;
    show('🍕 Your pizza shop',
      '<p class="note">Day '+p.day+' · 🪙 '+p.coins+' · '+p.dailyOrders+' orders delivered</p>'+
      '<div class="upgrade-grid">'+upgrades.map(u=>{
        const owned=p.purchased.includes(u.id), unlocked=u.available(p);
        return '<article class="upgrade"><div class="art">'+u.icon+'</div><h3>'+u.name+'</h3><p>'+u.description+'</p><p>'+(!unlocked?'🔒 '+u.requirement:owned?'✓ Owned':'🪙 '+u.price)+'</p><button data-buy="'+u.id+'" '+(owned||!unlocked||p.coins<u.price?'disabled':'')+'>'+(owned?'Owned':!unlocked?'Locked':'Buy upgrade')+'</button></article>';
      }).join('')+'</div>'+(p.purchased.includes('sport')?'<div class="ingredients"><button class="secondary" data-vehicle="rusty" '+(p.vehicle==='rusty'?'disabled':'')+'>Rusty bike</button><button class="secondary" data-vehicle="sport" '+(p.vehicle==='sport'?'disabled':'')+'>Sport bike</button></div>':'')+'<div class="foot"><button id="endDay" class="secondary" '+(p.dailyOrders<rules.ordersPerDay||game.phase!=='ready'?'disabled':'')+'>Close day</button><button id="prepare" '+(game.phase!=='ready'?'disabled':'')+'>Make pizza 🍕</button></div>'+
      (p.dailyOrders<rules.ordersPerDay?'<p class="note">Complete '+(rules.ordersPerDay-p.dailyOrders)+' more order(s) to close today.</p>':'<p class="note">You can close the day or keep delivering!</p>'));
    panel.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{if(game.buy(b.dataset.buy)){onChange();shopPanel();toast('Upgrade purchased!');}});
    panel.querySelectorAll('[data-vehicle]').forEach(b=>b.onclick=()=>{if(game.selectVehicle(b.dataset.vehicle)){onChange();shopPanel();}});
    $('prepare').onclick=pizzaPanel;
    $('endDay').onclick=()=>{if(game.closeDay()){onChange();show('🌅 Day '+game.progress.day,'<p class="note">Yesterday: '+p.dailyOrders+' orders · 🪙 '+p.dailyEarnings+' earned. Your progress is saved.</p><div class="foot"><button id="startDay">Open shop</button></div>');$('startDay').onclick=shopPanel;}};
  }
  function pizzaPanel(){
    const order=game.order, selection={dough:null,sauce:null,toppings:[]};
    const options=(label,items,field)=>'<div class="choice-group"><h3>'+label+'</h3><div class="ingredients">'+items.map(i=>'<button class="ingredient" data-field="'+field+'" data-id="'+i.id+'" aria-pressed="false"><b>'+i.icon+'</b>'+i.label+'</button>').join('')+'</div></div>';
    show('Make a pizza','<div class="order-card"><h3>Order for '+order.customer.name+'</h3><div class="ingredients">'+[order.dough,order.sauce,...order.toppings].map(id=>'<span class="request">'+iconLabel(id)+'</span>').join('')+'</div></div>'+
      '<div class="pizza-layout"><div id="pizzaPreview" class="pizza-preview" aria-label="Pizza preview"></div><div>'+options('Dough',doughs,'dough')+options('Sauce',sauces,'sauce')+options('Toppings',toppings,'toppings')+'</div></div><p id="pizzaFeedback" class="note">Match the customer’s order.</p><div class="foot"><button class="secondary" id="backShop">Back</button><button id="bake">Bake pizza 🍕</button></div>','pizza');
    function refresh(){
      panel.querySelectorAll('[data-field]').forEach(b=>{const value=selection[b.dataset.field];const active=Array.isArray(value)?value.includes(b.dataset.id):value===b.dataset.id;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});
      const preview=$('pizzaPreview');preview.classList.toggle('sauced',!!selection.sauce);preview.classList.toggle('thin',selection.dough==='thin');
      preview.innerHTML=selection.toppings.map((id,i)=>'<span style="left:'+(i===0?22:i===1?52:35)+'%;top:'+(i===2?55:25)+'%">'+ingredient(id).icon+'</span>').join('');
    }
    panel.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{const {field,id}=b.dataset;if(field==='toppings')selection.toppings=selection.toppings.includes(id)?selection.toppings.filter(t=>t!==id):[...selection.toppings,id];else selection[field]=selection[field]===id?null:id; refresh();});
    $('backShop').onclick=shopPanel;
    $('bake').onclick=()=>{if(game.bake(selection)){onChange();close();toast('Pizza ready! Deliver it to '+order.customer.name+'.');}else $('pizzaFeedback').textContent='Not quite! Check the recipe and try again.';};
  }
  function deliveryResult(result){
    show('🎉 Pizza delivered!','<p class="note">'+result.customer+' · '+Math.round(result.seconds)+' seconds · '+result.condition+'% pizza condition</p><div class="reward-grid"><div>Delivery<b>+'+result.base+'</b></div><div>Speed<b>+'+result.speed+'</b></div><div>Condition<b>+'+result.quality+'</b></div></div><div class="total">🪙 +'+result.total+'</div><div class="foot"><button id="continue">Keep going</button></div>');
    $('continue').onclick=close;
  }
  function update({ atShop, atCustomer, nearBike, mounted, bearing }) {
    const p=game.progress, delivering=game.phase==='delivery';
    $('day').textContent='Day '+p.day;$('coins').textContent='🪙 '+p.coins;$('orders').textContent=p.dailyOrders+' / '+rules.ordersPerDay+' orders';
    $('missionIcon').textContent=delivering?'📦':'🍕';
    $('missionTitle').textContent=delivering?'Deliver to '+game.order.customer.name:'Return to your shop';
    $('missionDetail').textContent=delivering?(atCustomer?'Tap Deliver pizza':mounted?'Follow the arrow':'Ride your bike or walk'):(atShop?'Tap Open shop':'Follow the arrow to the counter');
    $('arrow').style.transform='rotate('+bearing+'rad)';
    $('deliveryStats').hidden=!delivering;
    if(delivering){$('timer').textContent=Math.floor(game.seconds)+'s';$('condition').textContent=game.condition+'%';}
    $('mount').hidden=!mounted&&!nearBike;$('mount').textContent=mounted?'Get off':('Ride '+vehicles[p.vehicle].name);
    $('run').hidden=mounted;
    $('action').textContent=delivering?(atCustomer?'Deliver pizza':'Find customer'):(atShop?'Open shop':'Go to shop');
    $('action').disabled=delivering?!atCustomer:!atShop||mounted;
  }
  return {get open(){return open;},get mode(){return mode;},shopPanel,optionsPanel,deliveryResult,update,toast,close};
}
