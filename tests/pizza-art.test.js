import {describe,expect,it} from 'vitest';
import {toppings,doughs,sauces} from '../src/config/content.js';
import {paintIngredient,paintPizza,toppingLayout,pizzaLayout} from '../src/ui/pizza-art.js';

describe('pizza artwork',()=>{
  it('spreads every topping across the edible disk, leaving the crust clear',()=>{
    for(const {id} of toppings){
      const points=toppingLayout(id,130);
      expect(points.length).toBeGreaterThanOrEqual(10);
      expect(points).toEqual(toppingLayout(id,130));
      const quadrants=new Set();
      for(const {x,y,size} of points){
        expect(Math.hypot(x,y)+size).toBeLessThan(130);
        quadrants.add((x>=0?1:0)+(y>=0?2:0));
      }
      expect(quadrants.size).toBe(4);
      expect(points.some(p=>Math.hypot(p.x,p.y)>90)).toBe(true);
      expect(points.some(p=>Math.hypot(p.x,p.y)<45)).toBe(true);
    }
  });
  it('layers only selected toppings, with cheese beneath other pieces regardless of tap order',()=>{
    const chosen=['olives','pepperoni','cheese','mushroom'];
    const layers=pizzaLayout(chosen,130);
    expect(layers[0].id).toBe('cheese');
    expect(layers.map(l=>l.id).sort()).toEqual([...chosen].sort());
    expect(layers).toEqual(pizzaLayout([...chosen].reverse(),130));
    expect(pizzaLayout([],130)).toEqual([]);
    expect(pizzaLayout(['ham'],130).map(l=>l.id)).toEqual(['ham']);
    for(const {points} of layers)for(const p of points)expect(Math.hypot(p.x,p.y)+p.size).toBeLessThan(130);
  });
  it('renders every dough, sauce, and topping through the browser canvas API',()=>{
    let fills=0;
    const methods=['clearRect','save','restore','scale','translate','rotate','beginPath','ellipse','moveTo','lineTo','closePath','quadraticCurveTo','bezierCurveTo','arc','clip'];
    const context={canvas:{width:640,height:640},fill:()=>fills++,stroke:()=>fills++,createRadialGradient:()=>({addColorStop(){}})};
    for(const name of methods)context[name]=()=>{};
    for(const {id} of [...doughs,...sauces,...toppings]){const before=fills;paintIngredient(context,id);expect(fills).toBeGreaterThan(before);}
    for(const dough of doughs)for(const sauce of sauces){
      const before=fills;
      paintPizza(context,{dough:dough.id,sauce:sauce.id,toppings:toppings.map(t=>t.id)});
      expect(fills).toBeGreaterThan(before);
    }
  });
});
