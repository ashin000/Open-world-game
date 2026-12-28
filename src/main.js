import {createMatch,update,reload,heal,collect,equip,weapons,regions,dist,clamp,TAU,RADIUS} from './world.js';
import {Renderer} from './render.js';
const $=id=>document.getElementById(id);
let renderer,mode='royale',m=createMatch('roam',13),playing=false,paused=false,frame=0,last=performance.now(),sprint=false,keys=new Set(),joy={x:0,y:0},fireHeld=false,lookPointer=null,audioCtx,seenShot=-1,seenHit=-1;
const getStore=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let settings={sensitivity:1,assist:true,quality:'high',sound:true,difficulty:'normal',...getStore('kumari-settings',{})};
let best=getStore('kumari-best',0);
function record(){ $('record').textContent='BEST ELIMINATIONS '+best }
record();
try{renderer=new Renderer($('scene'));renderer.quality=settings.quality}catch(e){$('error').hidden=false;$('errorMessage').textContent=e.message}
document.querySelectorAll('.mode').forEach(btn=>btn.onclick=()=>{mode=btn.dataset.mode;document.querySelectorAll('.mode').forEach(b=>{b.classList.toggle('selected',b===btn);b.setAttribute('aria-pressed',String(b===btn))})});
function map(canvas,match,preview=false){let c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=Math.min(w,h)/420,ox=w/2,oy=h/2,x=v=>ox+v*k,y=v=>oy+v*k;
 c.fillStyle='#326d79';c.fillRect(0,0,w,h);
 function circle(X,Z,r,color,stroke=false){c.beginPath();c.arc(x(X),y(Z),r*k,0,TAU);if(stroke){c.strokeStyle=color;c.lineWidth=1.5;c.stroke()}else{c.fillStyle=color;c.fill()}}
 circle(0,0,RADIUS,'#d4b983');circle(0,0,RADIUS-12,'#72946e');
 c.strokeStyle='#b7b49b';c.lineWidth=3;for(let r of regions){c.beginPath();c.moveTo(x(0),y(0));c.lineTo(x(r.x),y(r.z));c.stroke()}
 for(let box of match.world.boxes){c.fillStyle='#3d5651';c.fillRect(x(box.x-box.w/2),y(box.z-box.d/2),Math.max(1,box.w*k),Math.max(1,box.d*k))}
 if(preview){c.font='bold 9px system-ui';c.textAlign='center';for(let r of regions){circle(r.x,r.z,4,'#f0f9cf');c.fillStyle='#fff';c.fillText(r.name,x(r.x),y(r.z)+13)}}
 else{
 if(match.mode==='royale'){circle(match.zone.x,match.zone.z,match.zone.r,'#e7faff',true);c.setLineDash([3,3]);circle(match.zone.x,match.zone.z,match.zone.next,'#bbf7ff',true);c.setLineDash([])}
 for(let b of match.bots)if(b.alive&&dist(match.player,b)<40)circle(b.x,b.z,3,'#f19676');
 let p=match.player; c.save();c.translate(x(p.x),y(p.z));c.rotate(-p.yaw);c.beginPath();c.moveTo(0,7);c.lineTo(-4,-4);c.lineTo(0,-2);c.lineTo(4,-4);c.closePath();c.fillStyle='#f9ffe4';c.fill();c.restore();
 c.fillStyle='#fff';c.font='bold 9px system-ui';c.fillText('N',w/2-3,9);
 }
}
map($('previewMap'),m,true);
function playSound(kind){if(!settings.sound)return;try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();let now=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=kind==='shot'?'triangle':'sine';o.frequency.setValueAtTime(kind==='shot'?155:760,now);o.frequency.exponentialRampToValueAtTime(kind==='shot'?45:390,now+.09);g.gain.setValueAtTime(.08,now);g.gain.exponentialRampToValueAtTime(.001,now+.09);o.connect(g).connect(audioCtx.destination);o.start();o.stop(now+.1)}catch{}}
function release(){keys.clear();joy.x=joy.y=0;fireHeld=false;sprint=false;$('sprint').classList.remove('active');$('stick').style.transform='';lookPointer=null;if(document.pointerLockElement)document.exitPointerLock()}
function start(){if(!renderer)return;release();m=createMatch(mode,Date.now(),settings.difficulty);seenHit=seenShot=-1;playing=true;paused=false;renderer.quality=settings.quality;$('game').classList.add('playing');$('lobby').hidden=true;$('result').hidden=true;$('dialog').hidden=true;$('hud').hidden=false;last=performance.now();playSound('hit');renderHud()}
function home(){release();playing=false;paused=false;m=createMatch('roam',13);$('game').classList.remove('playing');$('hud').hidden=true;$('result').hidden=true;$('dialog').hidden=true;$('lobby').hidden=false;record()}
function end(){release();paused=true;if(m.player.kills>best){best=m.player.kills;save('kumari-best',best)}$('resultLabel').textContent=m.status==='won'?'VICTORY':'MATCH COMPLETE';$('resultTitle').textContent=m.status==='won'?'ISLAND SECURED':'ELIMINATED';let alive=m.bots.filter(b=>b.alive).length;$('resultStats').textContent='Placement #'+(m.status==='won'?1:alive+1)+' · '+m.player.kills+' eliminations · '+Math.floor(m.time)+' sec survived';$('result').hidden=false}
function dialog(type){if(playing){paused=true;release()}$('dialog').hidden=false;let c=$('dialogContent');$('dialogTitle').textContent=type==='help'?'FIELD GUIDE':type==='pause'?'PAUSED':'SETTINGS';if(type==='help'){c.innerHTML='<p>Be the last survivor in Solo Royale, or explore freely in Free Roam.</p><ul><li>WASD / left joystick — move</li><li>Mouse / drag right side — aim</li><li>Click / Fire — shoot</li><li>R — reload; E — collect nearby loot</li><li>H — heal; Q — switch weapons</li><li>Space — jump; Shift — sprint</li><li>Esc / pause button — pause</li></ul><p>Stay inside the light-blue storm circle. Walls block shots. Loot glowing crates for ammo, armor, medkits and weapons.</p>'}
 else if(type==='pause'){c.innerHTML='<p>Take a break. Your match is paused.</p><button id="pauseSettings" class="primary">SETTINGS</button><button id="quit">RETURN TO LOBBY</button>';$('pauseSettings').onclick=()=>dialog('settings');$('quit').onclick=home}
 else{c.innerHTML='<label>Graphics <select id="quality"><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label><label>Aim sensitivity <input id="sensitivity" type="range" min=".5" max="2" step=".1"></label><label>Aim assist <input id="assist" type="checkbox"></label><label>Sound effects <input id="sound" type="checkbox"></label><label>AI difficulty (next match) <select id="difficulty"><option value="easy">Easy</option><option value="normal">Normal</option><option value="hard">Hard</option></select></label>';
 for(let k of ['quality','sensitivity','assist','sound','difficulty']){let el=$(k);if(el.type==='checkbox')el.checked=settings[k];else el.value=settings[k];el.oninput=()=>{settings[k]=el.type==='checkbox'?el.checked:k==='sensitivity'?Number(el.value):el.value;renderer.quality=settings.quality;save('kumari-settings',settings)}}}
 $('dialogClose').textContent=playing?'RESUME':'BACK';
}
function closeDialog(){$('dialog').hidden=true;paused=false;last=performance.now()}
$('start').onclick=start;$('retry').onclick=start;$('home').onclick=home;$('settingsOpen').onclick=()=>dialog('settings');$('helpOpen').onclick=()=>dialog('help');$('pause').onclick=()=>dialog('pause');$('dialogClose').onclick=closeDialog;
$('reload').onclick=()=>reload(m);$('medkit').onclick=()=>heal(m);$('pickup').onclick=()=>collect(m);$('switch').onclick=()=>equip(m,(m.player.active+1)%m.player.slots.length);
function look(dx,dy){if(playing&&!paused){m.player.yaw-=dx*.003*settings.sensitivity;m.player.pitch=clamp(m.player.pitch-dy*.0025*settings.sensitivity,-.52,.52)}}
window.addEventListener('keydown',e=>{if(!playing)return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape'].includes(e.code))e.preventDefault();if(e.code==='Escape'){if(paused&&!$('dialog').hidden)closeDialog();else if(!paused)dialog('pause');return}if(paused)return;keys.add(e.code);if(e.repeat)return;if(e.code==='KeyR')reload(m);if(e.code==='KeyE')collect(m);if(e.code==='KeyH')heal(m);if(e.code==='KeyQ')equip(m,(m.player.active+1)%m.player.slots.length);if(e.code==='Digit1')equip(m,0);if(e.code==='Digit2')equip(m,1)});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{if(playing&&!paused)dialog('pause')});
let scene=$('scene');scene.addEventListener('pointerdown',e=>{if(!playing||paused)return;if(e.pointerType==='mouse'){if(e.button!==0)return;fireHeld=true;if(!document.pointerLockElement&&scene.requestPointerLock){try{let promise=scene.requestPointerLock();promise?.catch(()=>{})}catch{}}}else{lookPointer={id:e.pointerId,x:e.clientX,y:e.clientY};scene.setPointerCapture(e.pointerId)}});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===scene)look(e.movementX,e.movementY)});
scene.addEventListener('pointermove',e=>{if(lookPointer?.id===e.pointerId){look(e.clientX-lookPointer.x,e.clientY-lookPointer.y);lookPointer.x=e.clientX;lookPointer.y=e.clientY}else if(e.pointerType==='mouse'&&!document.pointerLockElement&&e.buttons===1)look(e.movementX,e.movementY)});
window.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')fireHeld=false;if(lookPointer?.id===e.pointerId)lookPointer=null});scene.addEventListener('pointercancel',()=>{lookPointer=null;fireHeld=false});
let jp=null;const joystick=$('joystick');function joystickMove(e){let r=joystick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,limit=r.width*.32,scale=Math.max(1,Math.hypot(dx,dy)/limit);joy.x=dx/scale/limit;joy.y=-dy/scale/limit;$('stick').style.transform='translate('+dx/scale+'px,'+dy/scale+'px)'}
joystick.onpointerdown=e=>{jp=e.pointerId;joystick.setPointerCapture(jp);joystickMove(e)};joystick.onpointermove=e=>{if(jp===e.pointerId)joystickMove(e)};joystick.onpointerup=joystick.onpointercancel=e=>{jp=null;joy.x=joy.y=0;$('stick').style.transform=''};
$('fire').onpointerdown=e=>{e.preventDefault();$('fire').setPointerCapture(e.pointerId);fireHeld=true};$('fire').onpointerup=$('fire').onpointercancel=()=>fireHeld=false;
$('jump').onpointerdown=e=>{e.preventDefault();keys.add('Space');$('jump').setPointerCapture(e.pointerId)};$('jump').onpointerup=$('jump').onpointercancel=()=>keys.delete('Space');
$('sprint').onclick=()=>{sprint=!sprint;$('sprint').classList.toggle('active',sprint)};
function renderHud(){let p=m.player,z=m.zone,alive=m.bots.filter(b=>b.alive).length+1;
 $('alive').textContent=m.mode==='royale'?alive:'—';$('kills').textContent=p.kills;$('zoneLabel').textContent=m.mode==='roam'?'MODE':z.wait>0?'STORM IN':z.r>13?'SHRINKING':'FINAL ZONE';let t=Math.max(0,Math.ceil(z.wait));$('timer').textContent=m.mode==='roam'?'ROAM':z.wait>0?String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'):'LIVE';
 $('healthText').textContent=Math.ceil(p.hp)+' HP';$('health').style.width=p.hp+'%';$('armor').style.width=p.armor+'%';$('meds').textContent=p.medkits;$('medkit').disabled=!p.medkits||p.hp>=100;$('switch').disabled=p.slots.length<2;$('pickup').disabled=!m.nearest;
 $('gunName').textContent=weapons[p.weapon].name.toUpperCase();$('ammo').textContent=p.ammo;$('reserve').textContent='/ '+p.reserve;$('reload').textContent=p.reload?'RELOADING…':'⟳ RELOAD';$('reload').disabled=!!p.reload||p.ammo===weapons[p.weapon].mag||!p.reserve;
 let r=regions.slice().sort((a,b)=>dist(p,a)-dist(p,b))[0];$('location').textContent=dist(p,r)<37?r.name:'WILDLANDS';let i=Math.round(((Math.PI-p.yaw)/TAU*8%8+8)%8)%8,dir=['N','NE','E','SE','S','SW','W','NW'];$('compass').textContent=dir[(i+7)%8]+'  ·  '+dir[i]+'  ·  '+dir[(i+1)%8];
 $('message').textContent=m.mode==='royale'&&dist(p,z)>z.r?'OUTSIDE SAFE ZONE — MOVE IN':m.nearest?'LOOT: '+m.nearest.type.toUpperCase()+' · E / LOOT':p.reload?'RELOADING…':'';
 $('feed').replaceChildren(...m.feed.map(item=>{let d=document.createElement('div');d.textContent=item.text;return d}));
 let shot=m.fx.findLast(f=>f.type==='shot'),hit=m.fx.findLast(f=>f.type==='hit');if(shot&&shot.time!==seenShot){seenShot=shot.time;playSound('shot')}if(hit&&hit.time!==seenHit){seenHit=hit.time;playSound('hit')}
 $('hit').style.display=hit?'block':'none';$('damage').style.opacity=m.fx.some(f=>f.type==='damage')?'.55':'0';
 map($('minimap'),m)
}
function loop(now){requestAnimationFrame(loop);if(!renderer)return;let dt=clamp((now-last)/1000,0,.08);last=now;let moving=false;if(playing&&!paused&&m.status==='playing'){let forward=joy.y+(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0),side=joy.x+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);moving=Math.hypot(forward,side)>.05;update(m,dt,{forward,side,sprint:sprint||keys.has('ShiftLeft')||keys.has('ShiftRight'),jump:keys.has('Space'),fire:fireHeld,assist:settings.assist});if(m.status!=='playing')end();if(frame%3===0)renderHud()}
 if(!paused||frame%4===0)renderer.render(m,!playing,moving);frame++}
requestAnimationFrame(loop);
