import { version } from '../package.json';
import { afterEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createUI } from '../src/ui/interface.js';
import { createGame } from '../src/game/game.js';
import { initialProgress } from '../src/progression/progress.js';

// Minimal DOM adapter: exercise actual UI event handlers and markup against real
// gameplay state without adding a browser framework to the small game.
function setup(progress=initialProgress(),testing=null){
  const elements=new Map(),nodes=[];
  const make=(attrs={})=>{
    const classes=new Set((attrs.class||'').split(' '));
    return {attrs,dataset:Object.fromEntries(Object.entries(attrs).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5),v])),
      style:{},hidden:'hidden' in attrs,disabled:'disabled' in attrs,value:Number(attrs.value||0),textContent:'',
      classList:{toggle:(name,on)=>on?classes.add(name):classes.delete(name),add:name=>classes.add(name),contains:name=>classes.has(name)},
      setAttribute:(name,value)=>attrs[name]=value,getContext:()=>null};
  };
  function parse(html,target){
    for(const [,attributes] of html.matchAll(/<(?:button|div|span|input|progress|canvas|p|section|h2|strong|small|b)\b([^>]*)>/g)){
      const attrs={};
      for(const [,key,value] of attributes.matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[key]=value??'';
      const el=make(attrs);if(attrs.id)elements.set(attrs.id,el);target.push(el);
    }
  }
  parse(readFileSync(new URL('../index.html',import.meta.url),'utf8'),[]);
  const panel=elements.get('panel');
  let markup='';
  Object.defineProperty(panel,'innerHTML',{get:()=>markup,set:value=>{
    for(const el of nodes)if(el.attrs.id)elements.delete(el.attrs.id);
    nodes.length=0;markup=value;parse(value,nodes);
  }});
  panel.querySelectorAll=selector=>nodes.filter(el=>selector.slice(1,-1) in el.attrs);
  vi.stubGlobal('document',{getElementById:id=>elements.get(id),createElement:()=>make(),documentElement:{dataset:{}}});
  const settings={values:{invertHorizontal:false,invertVertical:false},set:vi.fn(()=>true)};
  const feedback={enabled:true,set:vi.fn(),play:vi.fn()};
  const game=createGame(progress,vi.fn()),onChange=vi.fn(),onModal=vi.fn();
  const ui=createUI(game,onChange,onModal,settings,feedback,testing);
  return {game,ui,panel,get:id=>elements.get(id),settings,feedback,onChange,onModal};
}
afterEach(()=>{vi.clearAllTimers();vi.useRealTimers();vi.unstubAllGlobals();});

it('shows daily and delivery progress and preserves the pizza preparation and reward flow',()=>{
  vi.useFakeTimers();
  const {game,ui,panel,get,onChange}=setup();
  const context={atShop:true,atCustomer:false,nearBike:true,mounted:false,bearing:0};
  ui.update(context);
  expect(get('ordersProgress').value).toBe(0);
  expect(get('action').disabled).toBe(false);
  ui.shopPanel();expect(get('endDay').disabled).toBe(true);
  get('prepare').onclick();expect(panel.dataset.view).toBe('pizza');
  get('bake').onclick();expect(game.phase).toBe('ready');
  expect(get('pizzaFeedback').classList.contains('error')).toBe(true);
  for(const node of panel.querySelectorAll('[data-field]')){
    const picked=[game.order.dough,game.order.sauce,...game.order.toppings].includes(node.dataset.id);
    if(picked){node.onclick();expect(node.attrs['aria-pressed']).toBe('true');}
  }
  get('bake').onclick();expect(game.phase).toBe('delivery');expect(ui.open).toBe(false);
  game.tick(5);game.collision();ui.update({...context,atShop:false,atCustomer:true});
  expect(get('conditionProgress').value).toBe(85);
  expect(get('timer').textContent).toBe('5s');
  expect(get('action').disabled).toBe(false);
  ui.deliveryResult(game.deliver());expect(panel.innerHTML).toContain('Total earned');
  get('continue').onclick();ui.update(context);
  expect(get('ordersProgress').value).toBe(1);expect(onChange).toHaveBeenCalled();
});

it('shows upgrade availability, objective meters and daily closure without changing rules',()=>{
  vi.useFakeTimers();
  const {game,ui,panel,get}=setup({...initialProgress(),day:4,coins:100,dailyOrders:3});
  ui.shopPanel();expect(panel.innerHTML).toContain('Daily challenge');
  expect(get('endDay').disabled).toBe(false);
  get('upgrades').onclick();
  const buy=id=>panel.querySelectorAll('[data-buy]').find(el=>el.dataset.buy===id);
  expect(buy('sport').disabled).toBe(false);
  expect(buy('electric').disabled).toBe(true);
  expect(panel.innerHTML).toContain('Need 100 more coins');
  expect(buy('car').disabled).toBe(true);
  buy('sport').onclick();expect(game.progress.purchased).toContain('sport');
  expect(buy('sport').disabled).toBe(true);
  get('backShop').onclick();get('objectives').onclick();
  expect(panel.innerHTML).toContain('First delivery progress');
  get('backShop').onclick();get('prepare').onclick();
  expect(panel.querySelectorAll('[data-order]')).toHaveLength(3);
  get('backShop').onclick();get('endDay').onclick();expect(game.progress.day).toBe(5);
  get('startDay').onclick();expect(get('endDay').disabled).toBe(true);
});

it('retains independently adjustable camera and sound options',()=>{
  const {ui,panel,get,settings,feedback,onModal}=setup();
  ui.optionsPanel();
  expect(panel.innerHTML).toContain('Version '+version);
  get('invertHorizontal').checked=true;get('invertHorizontal').onchange();
  get('invertVertical').checked=true;get('invertVertical').onchange();
  get('soundEnabled').checked=false;get('soundEnabled').onchange();
  expect(settings.set.mock.calls).toEqual([['invertHorizontal',true],['invertVertical',true]]);
  expect(feedback.set).toHaveBeenCalledWith(false);
  get('resume').onclick();expect(ui.open).toBe(false);expect(onModal).toHaveBeenLastCalledWith(false);
});

it('guides dismount and pickup, then opens the same replacement recipe after a dog eats the pizza',()=>{
  vi.useFakeTimers();
  const {game,ui,panel,get}=setup();
  const order=game.order,point={x:1,z:2};
  game.bake(order);game.dropPizza(point);
  const ctx={atShop:false,atCustomer:true,nearBike:true,mounted:true,bearing:0,atPizza:true};
  ui.update(ctx);expect(get('action').textContent).toBe('Pick up pizza');expect(get('action').disabled).toBe(true);
  ui.update({...ctx,mounted:false});expect(get('action').disabled).toBe(false);
  game.pickupPizza(point,false);game.dropPizza(point,true);
  ui.update(ctx);expect(get('action').disabled).toBe(true);
  game.pizzaEaten();
  ui.update({...ctx,atShop:true,mounted:false});
  expect(get('action').textContent).toBe('Make replacement');
  expect(get('action').disabled).toBe(false);
  ui.pizzaPanel();expect(panel.innerHTML).toContain('Make a replacement pizza');
  get('backShop').onclick();expect(ui.open).toBe(false);expect(game.order).toBe(order);
});

it('exposes test mode as an explicit separate profile and labels its HUD',()=>{
  const testing={active:false,switchMode:vi.fn(),reset:vi.fn(()=>true)};
  const normal=setup(initialProgress(),testing);
  normal.ui.optionsPanel();
  expect(normal.panel.innerHTML).toContain('Your normal saved progress stays unchanged');
  expect(normal.get('resetTest')).toBeUndefined();
  normal.get('switchTest').onclick();
  expect(testing.switchMode).toHaveBeenCalledOnce();
  testing.active=true;
  const test=setup(initialProgress(),testing);
  test.ui.optionsPanel();
  expect(test.panel.innerHTML).toContain('Return to normal game');
  vi.stubGlobal('window',{confirm:vi.fn(()=>false)});
  test.get('resetTest').onclick();
  expect(testing.reset).not.toHaveBeenCalled();
  window.confirm.mockReturnValue(true);
  test.get('resetTest').onclick();
  expect(testing.reset).toHaveBeenCalledOnce();
  test.ui.update({atShop:true,atCustomer:false,nearBike:true,mounted:false,bearing:0});
  expect(test.get('day').textContent).toBe('TEST · Day 1');
});
