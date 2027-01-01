// Original top-down food illustrations, drawn locally at the display's resolution.
const TAU=Math.PI*2;
const doughStyles={
  classic:{rim:21,edge:'#bd773b',crust:'#edb56c',inner:'#f6d69d'},
  thin:{rim:12,edge:'#b7753c',crust:'#e6b16c',inner:'#f3d09a'},
  thick:{rim:30,edge:'#b97136',crust:'#edb46e',inner:'#f5d6a0'},
  sourdough:{rim:25,edge:'#9f6136',crust:'#dfa563',inner:'#f5d4a0'}
};
const sauceStyles={
  tomato:['#e57946','#bd482c','#a63526'],
  bbq:['#b77543','#8a452b','#673623'],
  garlic:['#fff4d1','#e9c78e','#c3a06b']
};
const toppingStyles={
  cheese:{count:64,size:10}, ham:{count:15,size:12}, mushroom:{count:13,size:15},
  pepperoni:{count:13,size:15}, pineapple:{count:15,size:12}, bacon:{count:15,size:12},
  chicken:{count:15,size:12}, onion:{count:13,size:15}, pepper:{count:14,size:15}, olives:{count:18,size:10}
};
const seedOf=id=>[...id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),11)>>>0;
function random(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function ellipse(ctx,x,y,rx,ry,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();
}
function polygon(ctx,points,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fill();
}
function stroke(ctx,color,width,draw){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();draw();ctx.stroke();
}
function gradient(ctx,x,y,r,colors){
  const g=ctx.createRadialGradient(x-r*.28,y-r*.35,0,x,y,r);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
}

// Each ingredient covers the full edible disk, with small seeded variations.
// Radius is measured from the pizza centre; the crust is never used for toppings.
export function toppingLayout(id,radius){
  const style=toppingStyles[id];if(!style)return [];
  const rand=random(seedOf(id)),phase=rand()*TAU;
  return Array.from({length:style.count},(_,i)=>{
    const angle=phase+i*2.39996323+(rand()-.5)*.24;
    const size=style.size*(.83+rand()*.28);
    const distance=Math.sqrt((i+.53)/style.count)*(radius-size*1.25);
    return {x:Math.cos(angle)*distance,y:Math.sin(angle)*distance,size,rotation:rand()*TAU};
  });
}
// Rotate each ingredient's spread as a group to keep pieces readable when
// several toppings are selected. Small overlaps are normal on a real pizza.
export function pizzaLayout(selected,radius){
  const layers=[],occupied=[];
  for(const id of Object.keys(toppingStyles)){
    if(!selected.includes(id))continue;
    const points=toppingLayout(id,radius);
    let best=points,bestScore=Infinity;
    if(id!=='cheese'&&occupied.length){
      for(let i=0;i<16;i++){
        const angle=i*TAU/16,c=Math.cos(angle),s=Math.sin(angle);
        const candidate=points.map(p=>({...p,x:p.x*c-p.y*s,y:p.x*s+p.y*c,rotation:p.rotation+angle}));
        let score=0;
        for(const p of candidate)for(const q of occupied){
          const overlap=(p.size+q.size)*.86-Math.hypot(p.x-q.x,p.y-q.y);
          if(overlap>0)score+=overlap**2;
        }
        if(score<bestScore){bestScore=score;best=candidate;}
      }
    }
    layers.push({id,points:best});
    if(id!=='cheese')occupied.push(...best);
  }
  return layers;
}
function topping(ctx,id){
  // Each artwork uses a ~30 unit wide local coordinate system.
  switch(id){
    case 'cheese': // short irregular strips of mozzarella
      polygon(ctx,[[-12,-5],[-4,-4],[7,-7],[13,-4],[8,4],[-5,7],[-13,3]],'#d69a49');
      polygon(ctx,[[-12,-7],[-4,-6],[7,-9],[13,-6],[8,2],[-5,5],[-13,1]],'#ffe6a2');
      polygon(ctx,[[-10,-6],[6,-8],[10,-5],[-6,-2]],'#fff4cf');break;
    case 'ham':
      polygon(ctx,[[-14,-9],[4,-13],[14,-7],[12,7],[1,13],[-12,8]],'#ad6059');
      polygon(ctx,[[-14,-11],[4,-15],[14,-9],[12,5],[1,11],[-12,6]],'#e69a9b');
      polygon(ctx,[[-14,-11],[4,-15],[6,-11],[-10,-5]],'#ffd4c5');
      polygon(ctx,[[1,11],[4,2],[12,5]],'#c87e7a');break;
    case 'mushroom':
      ctx.fillStyle='#ddc5a5';ctx.beginPath();ctx.moveTo(-5,1);ctx.lineTo(-5,13);ctx.quadraticCurveTo(0,16,6,12);ctx.lineTo(5,1);ctx.fill();
      ctx.fillStyle='#8c6954';ctx.beginPath();ctx.moveTo(-14,1);ctx.bezierCurveTo(-16,-18,16,-18,14,1);ctx.quadraticCurveTo(0,8,-14,1);ctx.fill();
      ctx.fillStyle='#c6a687';ctx.beginPath();ctx.moveTo(-13,-1);ctx.bezierCurveTo(-13,-16,13,-16,13,-1);ctx.quadraticCurveTo(0,3,-13,-1);ctx.fill();
      stroke(ctx,'#765340',1.5,()=>{for(const x of [-10,-6,6,10]){ctx.moveTo(x,1);ctx.lineTo(x*.7,4);}});break;
    case 'pepperoni':
      ellipse(ctx,0,1.3,14,14,'#862e29');
      ellipse(ctx,0,-.7,13.4,13.4,gradient(ctx,0,-.7,13.4,['#e4774a','#c74735','#a3362d']));
      for(const [x,y,r] of [[-6,-6,1.8],[5,-7,1.1],[2,1,1.7],[-8,4,1.2],[6,7,1.4],[-1,-10,.9],[-3,8,1]])ellipse(ctx,x,y,r,r*.75,'#f9be8c');
      break;
    case 'pineapple':
      polygon(ctx,[[-13,-7],[-2,-14],[13,-7],[10,10],[-5,13]],'#cc8d36');
      polygon(ctx,[[-13,-9],[-2,-16],[13,-9],[9,7],[-5,11]],'#ffd86a');
      polygon(ctx,[[-13,-9],[-2,-16],[2,-10],[-6,-4]],'#fff2ad');
      stroke(ctx,'#edb64e',1.4,()=>{ctx.moveTo(-5,-1);ctx.lineTo(9,-6);ctx.moveTo(-2,5);ctx.lineTo(9,1);});break;
    case 'bacon':
      polygon(ctx,[[-15,-9],[-7,-13],[1,-6],[8,-13],[15,-4],[10,5],[2,1],[-5,10],[-14,4]],'#a24a3b');
      polygon(ctx,[[-15,-11],[-7,-15],[1,-8],[8,-15],[15,-6],[10,3],[2,-1],[-5,8],[-14,2]],'#c85d43');
      stroke(ctx,'#f9c29b',3,()=>{ctx.moveTo(-12,-5);ctx.lineTo(-7,-8);ctx.lineTo(1,-2);ctx.lineTo(8,-8);ctx.lineTo(12,-5);});break;
    case 'chicken':
      polygon(ctx,[[-13,-7],[-5,-14],[8,-11],[15,-2],[9,10],[-3,14],[-13,5]],'#a66942');
      polygon(ctx,[[-13,-9],[-5,-16],[8,-13],[15,-4],[9,8],[-3,12],[-13,3]],'#ebbd88');
      polygon(ctx,[[-12,-8],[-5,-15],[6,-12],[4,-8],[-6,-4]],'#ffe0b0');
      stroke(ctx,'#bd865e',2,()=>{ctx.moveTo(-6,3);ctx.lineTo(2,-3);ctx.moveTo(1,7);ctx.lineTo(9,1);});break;
    case 'onion':
      stroke(ctx,'#92518f',5,()=>ctx.arc(0,0,11,-.15,4.7));
      stroke(ctx,'#e4b7df',2.4,()=>ctx.arc(-.5,-.5,11,-.15,4.7));
      stroke(ctx,'#fff0e7',1.25,()=>ctx.arc(0,0,6.7,.6,3.8));break;
    case 'pepper':
      stroke(ctx,'#376334',8,()=>{ctx.moveTo(-12,6);ctx.quadraticCurveTo(-15,-10,-3,-12);ctx.quadraticCurveTo(11,-15,13,1);});
      stroke(ctx,'#69a54e',5.5,()=>{ctx.moveTo(-12,5);ctx.quadraticCurveTo(-15,-10,-3,-12);ctx.quadraticCurveTo(11,-15,13,0);});
      stroke(ctx,'#a1ca73',1.5,()=>{ctx.moveTo(-10,-2);ctx.quadraticCurveTo(-10,-9,0,-10);});break;
    case 'olives':
      // Open centre lets the pizza show through a genuine sliced olive ring.
      stroke(ctx,'#272e29',9,()=>ctx.ellipse(0,1,9,10,0,0,TAU));
      stroke(ctx,'#4e5741',6.5,()=>ctx.ellipse(0,-.7,8.5,9.5,0,0,TAU));
      stroke(ctx,'#8b9571',1.8,()=>ctx.ellipse(0,-.7,9,10,0,3.25,4.9));break;
  }
}
function drawPiece(ctx,id,x,y,size,rotation){
  ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(size/15,size/15);
  ctx.shadowColor='#57231355';ctx.shadowBlur=2;ctx.shadowOffsetY=1;
  topping(ctx,id);ctx.restore();
}
export function paintPizza(ctx,selection){
  const size=ctx.canvas.width;
  ctx.clearRect(0,0,size,ctx.canvas.height);
  ctx.save();ctx.scale(size/400,size/400);ctx.translate(200,195);
  const dough=doughStyles[selection.dough]||doughStyles.classic;
  const radius=164,edible=radius-dough.rim;
  // Countertop board, crust depth and lightly floured dough.
  ellipse(ctx,0,10,185,185,'#a67a4d');
  ellipse(ctx,0,5,185,185,gradient(ctx,0,5,185,['#edd2a1','#d8b27e','#b88e5d']));
  for(let i=0;i<5;i++){
    const y=-112+i*55,half=Math.sqrt(179**2-y*y);
    stroke(ctx,'#a77b4c40',1.2,()=>{ctx.moveTo(-half,y);ctx.lineTo(half,y);});
  }
  ctx.shadowColor='#71422255';ctx.shadowBlur=10;ctx.shadowOffsetY=5;
  ellipse(ctx,0,5,radius,radius,dough.edge);
  ctx.shadowColor='transparent';
  ellipse(ctx,0,0,radius,radius,gradient(ctx,0,0,radius,[dough.inner,dough.crust,dough.edge]));
  ellipse(ctx,0,0,edible+2,edible+2,dough.inner);
  const rand=random(seedOf(selection.dough||'classic'));
  for(let i=0;i<75;i++){
    const a=rand()*TAU,r=edible+3+rand()*Math.max(1,dough.rim-8);
    ellipse(ctx,Math.cos(a)*r,Math.sin(a)*r,1+rand()*2.2,.7+rand()*1.7,i%3?'#bd7f4550':'#fff0bf80');
  }
  const sauce=sauceStyles[selection.sauce];
  if(sauce){
    ellipse(ctx,0,0,edible-3,edible-3,gradient(ctx,0,0,edible,sauce));
    ctx.save();ctx.beginPath();ctx.arc(0,0,edible-3,0,TAU);ctx.clip();
    for(let i=0;i<55;i++){
      const a=rand()*TAU,r=Math.sqrt(rand())*(edible-5);
      ellipse(ctx,Math.cos(a)*r,Math.sin(a)*r,1.5+rand()*3,1+rand()*2, i%3?'#ffffff14':'#6132191a');
    }
    for(const r of [edible*.35,edible*.65,edible*.87])stroke(ctx,'#ffffff14',2,()=>ctx.arc(-3,1,r,.1,TAU-.75));
    ctx.restore();
  }
  // Cheese is always underneath the other toppings; selection order can't change the image.
  for(const {id,points} of pizzaLayout(selection.toppings,edible-4)){
    for(const p of points)drawPiece(ctx,id,p.x,p.y,p.size,p.rotation);
  }
  ctx.restore();
}
export function paintIngredient(ctx,id){
  const size=ctx.canvas.width;
  ctx.clearRect(0,0,size,ctx.canvas.height);ctx.save();ctx.scale(size/64,size/64);
  if(doughStyles[id]){
    const d=doughStyles[id];ellipse(ctx,32,34,27,22,d.edge);
    ellipse(ctx,32,30,27,22,d.crust);ellipse(ctx,32,30,27-d.rim*.48,22-d.rim*.43,d.inner);
    for(const [x,y] of [[16,23],[42,18],[45,39],[25,46]])ellipse(ctx,x,y,1.4,1,'#a66c3b');
  }else if(sauceStyles[id]){
    ellipse(ctx,32,34,28,25,'#c7a77e');ellipse(ctx,32,29,28,25,'#fff1d2');
    ellipse(ctx,32,29,23,20,gradient(ctx,32,29,23,sauceStyles[id]));
    stroke(ctx,'#ffffff55',2,()=>ctx.arc(31,28,13,.4,4.7));
  }else if(toppingStyles[id]){
    drawPiece(ctx,id,32,32,26,id==='pepperoni'?0:-.18);
  }
  ctx.restore();
}
