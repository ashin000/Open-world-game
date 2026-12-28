export const RADIUS=190;
export const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function rng(seed=67){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
export const regions=[
 {name:'PORT SUNDOWN',x:-101,z:60,color:'#df9366'},
 {name:'LANTERN POINT',x:95,z:-105,color:'#efbd6a'},
 {name:'VAANAM TOWN',x:0,z:0,color:'#d6b67e'},
 {name:'WIND RIDGE',x:-90,z:-83,color:'#c7d1a0'},
 {name:'SAND COVE',x:105,z:83,color:'#efd5a1'}
];
export const weapons=[
 {name:'Kestrel AR',damage:27,mag:30,reserve:120,rate:.15,reload:1.65,range:95,spread:.016},
 {name:'Mako SMG',damage:19,mag:40,reserve:120,rate:.085,reload:1.25,range:50,spread:.035},
 {name:'Talon DMR',damage:53,mag:12,reserve:60,rate:.5,reload:2,range:140,spread:.007}
];
export function makeWorld(){
 let rand=rng(2085), boxes=[], scenery=[], loot=[];
 const box=(x,z,w,d,h,color,y=0,solid=true)=>{let b={x,z,w,d,h,y,color};scenery.push(b);if(solid)boxes.push(b);return b};
 const addLoot=(x,z,type)=>loot.push({x,z,type,taken:false});
 function house(x,z,w=12,d=10,c='#b6b8a6'){
 const h=4.8, t=.5, door=3.2;
 box(x,z-d/2,w,t,h,c);box(x-w/2,z,t,d,h,c);box(x+w/2,z,t,d,h,c);
 box(x-(w+door)/4,z+d/2,(w-door)/2,t,h,c);
 box(x+(w+door)/4,z+d/2,(w-door)/2,t,h,c);
 box(x,z+d/2,door,t,1.5,c,3.3,false);
 box(x,z,w+.7,d+.7,.35,'#4d6461',h,false);
 for(const side of [-1,1]){box(x+side*(w*.31),z+d/2+.28,1.65,.12,1.2,'#40585c',2.2,false);box(x+side*(w*.31),z-d/2-.28,1.65,.12,1.2,'#40585c',2.2,false);box(x+side*(w/2+.28),z, .12,2.0,1.2,'#40585c',2.2,false)}
 box(x,z,w+.3,d+.3,.2,'#b1a897',0,false);
 addLoot(x,z,['ammo','armor','medkit','weapon'][Math.floor(rand()*4)]);
 }
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){let x=(c-1)*24+4,z=(r-1)*24-5;if(r===1&&c===1)continue;house(x,z,12+rand()*4,9+rand()*3,['#e1b48b','#c6c5ac','#b3d0bb'][r])}
 for(let i=0;i<6;i++)box(-119+(i%3)*12,48+Math.floor(i/3)*18,10,7,3.4,['#b56840','#4c858c','#b39a5a'][i%3]);
 house(-87,67,17,12,'#d8bca0');box(-109,80,20,7,1.2,'#8c775f');box(-119,60,4,4,8,'#586660');
 house(80,-100,10,11,'#ded1b5');box(101,-104,6,6,17,'#e7dcc2');box(101,-104,6.3,6.3,3,'#c35c45',17,false);box(101,-104,8,8,.6,'#303f45',20,false);
 for(let i=0;i<3;i++){let x=-110+i*22,z=-88-(i%2)*17;box(x,z,2.6,2.6,19,'#d5dfdc');box(x,z,4,4,2,'#9eada8',19,false);scenery.push({kind:'wind',x,z,y:20})}
 for(let i=0;i<4;i++)house(80+(i%2)*21,66+Math.floor(i/2)*23,10,9,'#debd8c');
 for(let i=0;i<12;i++){let a=i/12*TAU;box(Math.cos(a)*50,Math.sin(a)*50,4+rand()*4,2+rand()*2,2.5,'#9d9075');}
 for(let i=0;i<140;i++){let a=rand()*TAU,r=25+rand()*145,x=Math.cos(a)*r,z=Math.sin(a)*r;if(regions.some(q=>dist(q,{x,z})<29))continue;if(rand()<.72){scenery.push({kind:'tree',x,z,h:4+rand()*5});boxes.push({x,z,w:1.4,d:1.4,h:5,y:0})}else box(x,z,2+rand()*4,2+rand()*3,1.5+rand()*2,'#7a8980')}
 for(let i=0;i<55;i++){let a=rand()*TAU,r=7+rand()*155,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!blocked(boxes,x,z,.9))addLoot(x,z,['ammo','armor','medkit','weapon'][i%4])}
 addLoot(-8,10,'ammo');addLoot(-5,12,'medkit');addLoot(-10,12,'armor');
 return {boxes,scenery,loot};
}
export function blocked(boxes,x,z,r=.55){return boxes.some(b=>b.y<1.3&&Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)}
export function clearLine(boxes,a,b){
 const dx=b.x-a.x,dz=b.z-a.z;
 for(const q of boxes){if(q.y>1.5||q.h<1.2)continue;let lo=0,hi=1;
 for(const [o,d,c,h] of [[a.x,dx,q.x,q.w/2],[a.z,dz,q.z,q.d/2]]){
 if(Math.abs(d)<1e-7){if(o<c-h||o>c+h){lo=2;break}}else{let t1=(c-h-o)/d,t2=(c+h-o)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2))}
 }if(lo<=hi&&hi>0&&lo<1)return false;
 }return true;
}
export function move(world,p,dx,dz){let x=p.x+dx,z=p.z+dz;if(Math.hypot(x,p.z)<RADIUS-2&&!blocked(world.boxes,x,p.z))p.x=x;if(Math.hypot(p.x,z)<RADIUS-2&&!blocked(world.boxes,p.x,z))p.z=z}
export function createMatch(mode='royale',seed=Date.now(),difficulty='normal'){
 const random=rng(seed), world=makeWorld(), player={x:-8,z:8,y:0,vy:0,hp:100,armor:0,medkits:2,weapon:0,slots:[{index:0,ammo:30,reserve:120}],active:0,ammo:30,reserve:120,yaw:Math.PI,pitch:0,kills:0,reload:0,cooldown:0};
 let bots=[];for(let i=0;i<(mode==='royale'?15:0);i++){let a=i/15*TAU+random()*.2,r=47+random()*102;let x=Math.sin(a)*r,z=Math.cos(a)*r;while(blocked(world.boxes,x,z)){x*=.92;z*=.92;}bots.push({id:i+1,x,z,hp:100,yaw:a,brain:random(),cool:2+random()*3,alive:true,name:['Aster','Rune','Piper','Rook','Indigo','Ember','Sable','Halo','Scout','Nova','Vega','Echo','Kite','Atlas','Juno'][i]})}
 return {mode,difficulty,world,player,bots,time:0,status:'playing',zone:{x:0,z:0,r:180,next:125,stage:0,wait:32},feed:[],fx:[],random,nearest:null};
}
export function addFeed(m,text){m.feed.unshift({text,time:m.time});m.feed=m.feed.slice(0,5)}
export function hurt(m,amount){const p=m.player,absorbed=Math.min(p.armor,amount*.55);p.armor-=absorbed;p.hp=Math.max(0,p.hp-amount+absorbed);m.fx.push({type:'damage',time:m.time});if(p.hp<=0){m.status='lost';addFeed(m,'You were eliminated')}}
export function equip(m,i){let p=m.player;if(!p.slots[i]||i===p.active)return false;Object.assign(p.slots[p.active],{ammo:p.ammo,reserve:p.reserve});p.active=i;p.weapon=p.slots[i].index;p.ammo=p.slots[i].ammo;p.reserve=p.slots[i].reserve;p.reload=0;return true}
export function reload(m){let p=m.player,w=weapons[p.weapon];if(m.status==='playing'&&!p.reload&&p.ammo<w.mag&&p.reserve>0){p.reload=w.reload;return true}return false}
export function heal(m){let p=m.player;if(m.status==='playing'&&p.medkits>0&&p.hp<100){p.medkits--;p.hp=Math.min(100,p.hp+55);addFeed(m,'Medkit used');return true}return false}
export function collect(m){let p=m.player;if(m.status!=='playing')return false;let l=m.world.loot.filter(l=>!l.taken&&dist(l,p)<3.5).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(!l)return false;l.taken=true;
 if(l.type==='ammo'){p.reserve+=45;addFeed(m,'+45 ammunition')}
 if(l.type==='armor'){p.armor=Math.min(100,p.armor+50);addFeed(m,'+50 armor')}
 if(l.type==='medkit'){p.medkits++;addFeed(m,'+1 medkit')}
 if(l.type==='weapon'){let index=(p.weapon+1)%weapons.length,w=weapons[index];const existing=p.slots.findIndex(s=>s.index===index);if(existing>=0){equip(m,existing);p.reserve+=w.reserve}else{if(p.slots.length<2){p.slots.push({index,ammo:w.mag,reserve:w.reserve});equip(m,p.slots.length-1)}else{p.weapon=index;p.slots[p.active]={index,ammo:w.mag,reserve:w.reserve};p.ammo=w.mag;p.reserve=w.reserve;p.reload=0}}addFeed(m,'Equipped '+w.name)}
 return true;
}
export const aimDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function fire(m,assist=true){let p=m.player,w=weapons[p.weapon];if(m.status!=='playing'||p.cooldown>0||p.reload>0)return false;if(!p.ammo){reload(m);return false}
 p.ammo--;p.cooldown=w.rate;m.fx.push({type:'shot',time:m.time});
 let yaw=p.yaw+(m.random()-.5)*w.spread;let target=null,score=Infinity;
 for(let b of m.bots){if(!b.alive)continue;let d=dist(b,p),a=Math.abs(aimDiff(Math.atan2(b.x-p.x,b.z-p.z),yaw)),pitchError=Math.abs(p.pitch-Math.atan2(-.3-p.y,Math.max(1,d)));if(d<w.range&&a<(assist?.04:.012)+.65/Math.max(1,d)&&pitchError<.12+1/d&&clearLine(m.world.boxes,p,b)&&d+a*100<score){target=b;score=d+a*100}}
 if(target){target.hp-=w.damage;m.fx.push({type:'hit',time:m.time,x:target.x,z:target.z});if(target.hp<=0){target.alive=false;p.kills++;m.world.loot.push({x:target.x,z:target.z,type:'ammo',taken:false});addFeed(m,'You eliminated '+target.name)}}
 if(!p.ammo)reload(m);return true;
}
export function update(m,dt,input={}){if(m.status!=='playing')return;dt=clamp(dt,0,.1);m.time+=dt;let p=m.player;
 p.cooldown=Math.max(0,p.cooldown-dt);
 if(p.reload){p.reload=Math.max(0,p.reload-dt);if(p.reload===0){let n=Math.min(weapons[p.weapon].mag-p.ammo,p.reserve);p.ammo+=n;p.reserve-=n}}
 let forward=clamp(input.forward||0,-1,1),side=clamp(input.side||0,-1,1),len=Math.max(1,Math.hypot(forward,side)),speed=input.sprint?11:7;
 move(m.world,p,(Math.sin(p.yaw)*forward-Math.cos(p.yaw)*side)*speed*dt/len,(Math.cos(p.yaw)*forward+Math.sin(p.yaw)*side)*speed*dt/len);
 if(input.jump&&p.y===0)p.vy=5.7;p.y=Math.max(0,p.y+p.vy*dt);p.vy-=16*dt;if(p.y===0)p.vy=0;
 if(input.fire)fire(m,input.assist!==false);if(input.collect)collect(m);
 if(m.mode==='royale'){
 let z=m.zone;z.wait-=dt;if(z.wait<=0&&z.r>13){z.r=Math.max(z.next,z.r-dt*3.3);if(z.r<=z.next){z.stage++;z.next=Math.max(13,z.r*.65);z.wait=25}}
 if(dist(p,z)>z.r)hurt(m,(3+z.stage*1.8)*dt);
 for(let b of m.bots){if(!b.alive)continue;if(dist(b,z)>z.r){b.hp-=dt*(4+z.stage*2);if(b.hp<=0){b.alive=false;addFeed(m,b.name+' lost to the storm');continue}}
 let target=p,dd=dist(b,p);for(const other of m.bots)if(other!==b&&other.alive&&dist(b,other)<dd*.85){target=other;dd=dist(b,other)}
 let outside=dist(b,z)>z.r-8;let see=clearLine(m.world.boxes,b,target),angle=Math.atan2(target.x-b.x,target.z-b.z);if(outside)angle=Math.atan2(z.x-b.x,z.z-b.z);else if(!see)angle+=Math.sin(m.time*.7+b.id)*1.35;else if(dd<12)angle+=Math.PI/2;
 b.yaw=angle;let speed=outside?7:dd>16||!see?4:2;let ox=b.x,oz=b.z;move(m.world,b,Math.sin(angle)*speed*dt,Math.cos(angle)*speed*dt);if(Math.hypot(b.x-ox,b.z-oz)<.01)move(m.world,b,Math.cos(angle)*speed*dt*1.4,-Math.sin(angle)*speed*dt*1.4);
 b.cool-=dt;if(b.cool<=0&&dd<46&&see&&!outside){b.cool=.65+m.random()*1.2;let accuracy=m.difficulty==='easy'?.26:m.difficulty==='hard'?.7:.43;if(m.random()<accuracy){if(target===p)hurt(m,6+m.random()*6);else{target.hp-=15;if(target.hp<=0&&target.alive){target.alive=false;addFeed(m,b.name+' eliminated '+target.name)}}}}
 }
 if(m.status==='playing'&&m.bots.every(b=>!b.alive)){m.status='won';addFeed(m,'Island secured!')}
 }
 m.fx=m.fx.filter(f=>m.time-f.time<.28);m.feed=m.feed.filter(f=>m.time-f.time<8);
 m.nearest=m.world.loot.filter(l=>!l.taken&&dist(l,p)<3.5).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null;
}
