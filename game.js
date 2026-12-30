"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const fighters = [
  ["aiko","Aiko Mori","Karate","Rising Palm","#efb69d","#be2d45"],
  ["ren","Ren Takeda","Kickboxing","Crosswind Kick","#c99578","#39485f"],
  ["mei","Mei Sato","Judo","Shoulder Throw","#efc4a3","#7b213b"],
  ["taro","Taro Ishikawa","Kyokushin","Iron Gate","#9d6d58","#314539"],
  ["sora","Sora Watanabe","Taekwondo","Skyline Roundhouse","#ecc0a7","#5270b3"],
  ["yuna","Yuna Kato","Boxing","Phantom Jab","#dca180","#3f3f48"],
  ["kenji","Kenji Arata","Jujutsu","Turning Lock","#b47c61","#6b2028"],
  ["hana","Hana Fujita","Wushu","Red Crane","#f1bd9e","#c73558"],
  ["daichi","Daichi Endo","Sambo","Low Sweep","#a36f58","#343a42"],
  ["emi","Emi Nakamura","Muay Thai","Eight-Limb Barrage","#e7b28e","#9d532f"],
  ["riku","Riku Hayashi","Kendo","Falling Star","#b98367","#253c55"],
  ["naomi","Naomi Kuroda","Pankration","Stone Breaker","#d99a7d","#4b4b67"]
].map(x => ({id:x[0],name:x[1],style:x[2],move:x[3],skin:x[4],outfit:x[5]}));

let selected = 0;
let state = "menu";
let arena = 0;
let last = 0;
let screenShake = 0;
let p1Wins = 0;
let p2Wins = 0;
let timer = 60;
let timerAccumulator = 0;
let roundActive = false;
let keys = Object.create(null);
let roomReady = false;
let roomChannel = null;
let gameSpeed = 1;
let reducedEffects = false;

const p1 = makeFighter(fighters[0], 1);
const p2 = makeFighter(fighters[1], 2);

function makeFighter(f, side) {
  return { f, side, x: side===1 ? 420 : 860, y:0, vx:0, health:100, state:"idle",
    anim:0, attackCooldown:0, hitCooldown:0, blocking:false, dodgeTime:0 };
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth*dpr;
  canvas.height = innerHeight*dpr;
  canvas.style.width = innerWidth+"px";
  canvas.style.height = innerHeight+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener("resize",resize);
resize();

function showScreen(id) {
  document.queryAll = null;
  document.querySelectorAll(".screen").forEach(el=>el.classList.remove("active"));
  if (id) document.getElementById(id)?.classList.add("active");
  state = id || "match";
  document.getElementById("hud").classList.toggle("hidden", id ? true : false);
  document.getElementById("mobile-controls").classList.toggle("hidden", id ? true : false);
}

function buildRoster() {
  const roster = document.getElementById("roster");
  roster.innerHTML="";
  fighters.forEach((f,i)=>{
    const card=document.createElement("button");
    card.className="fighter-card"+(i===selected?" selected":"");
    card.innerHTML=`<canvas></canvas><span>${f.name.toUpperCase()}</span><small>${f.style.toUpperCase()}</small>`;
    card.onclick=()=>selectFighter(i);
    roster.append(card);
    drawPortrait(card.querySelector("canvas"),f);
  });
  updateFighterInfo();
}

function drawPortrait(c,f) {
  c.width=300;c.height=360;
  const g=c.getContext("2d");
  g.fillStyle="#14151d";g.fillRect(0,0,300,360);
  g.fillStyle=f.outfit;
  g.beginPath();g.moveTo(48,360);g.quadraticCurveTo(70,240,150,220);g.quadraticCurveTo(230,240,252,360);g.fill();
  g.fillStyle=f.skin;
  g.beginPath();g.arc(150,130,58,0,Math.PI*2);g.fill();
  g.fillStyle="#17181d";g.beginPath();g.arc(150,112,61,Math.PI,Math.PI*2);g.quadraticCurveTo(205,170,150,180);g.fill();
  g.fillStyle="#08080a";g.fillRect(122,136,16,4);g.fillRect(163,136,16,4);
  g.fillStyle="#5c1d25";g.fillRect(140,169,22,4);
  g.fillStyle="rgba(255,255,255,.08)";
  g.fillRect(0,0,300,360);
}

function selectFighter(i) {
  selected=i; p1.f=fighters[i];p1.health=100;
  document.querySelectorAll(".fighter-card").forEach((el,n)=>el.classList.toggle("selected",n===i));
  updateFighterInfo();
}
function updateFighterInfo() {
  document.getElementById("fighter-style").textContent=fighters[selected].style;
  document.getElementById("fighter-move").textContent=fighters[selected].move;
  document.getElementById("host-fighter").textContent=fighters[selected].name;
}

document.querySelectorAll("[data-action]").forEach(button=>{
  button.addEventListener("click",()=>{
    const action=button.dataset.action;
    if(action==="back") showScreen("menu");
    if(action==="select") {buildRoster();showScreen("select");}
    if(action==="settings") showScreen("settings");
    if(action==="versus") startMatch(false);
    if(action==="training") startMatch(true);
    if(action==="invite"||action==="online") openRoom();
  });
});

function openRoom() {
  showScreen("room");
  const params=new URLSearchParams(location.search);
  let id=params.get("room") || Math.random().toString(36).slice(2,8).toUpperCase();
  document.getElementById("room-id").value=id.toUpperCase();
  const link=location.origin+location.pathname+"?room="+id;
  history.replaceState(null,"",link);
  document.getElementById("connection-status").textContent=location.protocol==="file:"?"TAB-TO-TAB DEMO":"LOCAL ROOM";
  connectRoom(id);
}
function connectRoom(id) {
  if(!("BroadcastChannel"in window)) return;
  if(roomChannel) roomChannel.close();
  roomChannel=new BroadcastChannel("burnerhood-"+id);
  roomChannel.onmessage=e=>{
    if(e.data.type==="join") {
      document.querySelector(".room-slot.waiting").className="room-slot";
      document.getElementById("guest-name").textContent=e.data.name||"FRIEND";
      roomChannel.postMessage({type:"presence",name:"YOU"});
    }
    if(e.data.type==="presence") {
      document.querySelector(".room-slot.waiting").className="room-slot";
      document.getElementById("guest-name").textContent=e.data.name;
    }
  };
  roomChannel.postMessage({type:"join",name:"YOU"});
}
document.getElementById("copy-link").onclick=async()=>{
  try { await navigator.clipboard.writeText(location.href); }
  catch(_) {}
  const b=document.getElementById("copy-link");b.textContent="INVITE LINK COPIED";setTimeout(()=>b.textContent="COPY INVITE LINK",1600);
};
document.getElementById("leave-room").onclick=()=>{if(roomChannel)roomChannel.close();history.replaceState(null,"",location.pathname);showScreen("menu");};
document.getElementById("room-ready").onclick=()=>{
  roomReady=!roomReady;
  document.getElementById("room-ready").textContent=roomReady?"CANCEL READY":"READY";
  if(roomReady) startMatch(false);
};

function startMatch(training) {
  p1.f=fighters[selected];
  p2.f=fighters[(selected+1)%fighters.length];
  p1.x=innerWidth*.35;p2.x=innerWidth*.65;p1.y=0;p2.y=0;
  p1.health=p2.health=100;p1.state=p2.state="idle";
  p1Wins=p2Wins=0;timer=60;timerAccumulator=0;roundActive=false;
  arena=(arena+1)%3;
  document.getElementById("p1-name").textContent=p1.f.name.toUpperCase();
  document.getElementById("p2-name").textContent=training?"TRAINING UNIT":p2.f.name.toUpperCase();
  document.getElementById("hud").classList.remove("hidden");
  document.getElementById("mobile-controls").classList.toggle("hidden",!matchMedia("(pointer: coarse)").matches);
  document.querySelectorAll(".screen").forEach(el=>el.classList.remove("active"));
  state=training?"training":"match";
  announce("ROUND 1",900,()=>{roundActive=true;});
  updateHealth();
}

function announce(text,duration,after) {
  const el=document.getElementById("announcement");
  el.textContent=text;el.classList.remove("hidden");
  setTimeout(()=>{el.classList.add("hidden");if(after)after();},duration);
}

function updateHealth() {
  document.getElementById("p1-health").style.width=p1.health+"%";
  document.getElementById("p2-health").style.width=p2.health+"%";
  document.getElementById("timer").textContent=Math.max(0,Math.ceil(timer));
  markRound("p1-rounds",p1Wins);markRound("p2-rounds",p2Wins);
}
function markRound(id,wins) {
  const dots=document.getElementById(id).querySelectorAll("i");
  dots.forEach((d,i)=>d.classList.toggle("won",i<wins));
}

addEventListener("keydown",e=>{
  keys[e.key.toLowerCase()]=true;
  if(["ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();
});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll("[data-key]").forEach(b=>{
  const key=b.dataset.key;
  const down=e=>{e.preventDefault();keys[key]=true;};
  const up=e=>{e.preventDefault();keys[key]=false;};
  b.addEventListener("pointerdown",down);b.addEventListener("pointerup",up);b.addEventListener("pointerleave",up);
});

function controlFighter(dt) {
  const left=keys.a||keys.arrowleft||keys.left;
  const right=keys.d||keys.arrowright||keys.right;
  if(roundActive && p1.health>0) {
    if(left) p1.vx=-280;
    else if(right) p1.vx=280;
    else p1.vx*=Math.pow(.002,dt);
    p1.blocking=keys.shift||keys.block;
    if(p1.blocking) p1.state="block";
    else if(p1.state==="block") p1.state="idle";
    if(keys.j||keys.light) {keys.j=keys.light=false;lightAttack(p1,p2);}
    if(keys.k||keys.heavy) {keys.k=keys.heavy=false;heavyAttack(p1,p2);}
    if(keys[" "]||keys.dodge) {keys[" "]=keys.dodge=false;dodge(p1,p2);}
  }
  if(state==="match" && roundActive) aiControl(dt);
}

function aiControl(dt) {
  if(p2.health<=0)return;
  const distance=p2.x-p1.x;
  if(p2.hitCooldown<=0) {
    if(Math.abs(distance)>150)p2.vx=Math.sign(distance)*190;
    else {p2.vx*=.8; if(Math.random()<.025)p2.blocking=true;else p2.blocking=false;
      if(Math.random()<.018) lightAttack(p2,p1);
      if(Math.random()<.007) heavyAttack(p2,p1);
    }
  }
}

function dodge(a,b) {
  if(a.attackCooldown>0||a.dodgeTime>0||a.health<=0)return;
  a.dodgeTime=.38;a.state="dodge";a.vx=(b.x>a.x?-420:420);
  setTimeout(()=>{if(a.state==="dodge")a.state="idle";},380);
}
function lightAttack(a,b) {
  if(a.attackCooldown>0||a.health<=0||a.blocking)return;
  a.state="light";a.attackCooldown=.38;a.anim=0;
  setTimeout(()=>resolveHit(a,b,8,105),110);
  setTimeout(()=>{if(a.state==="light")a.state="idle";},360);
}
function heavyAttack(a,b) {
  if(a.attackCooldown>0||a.health<=0||a.blocking)return;
  a.state="heavy";a.attackCooldown=.82;a.anim=0;
  setTimeout(()=>resolveHit(a,b,16,145),240);
  setTimeout(()=>{if(a.state==="heavy")a.state="idle";},720);
}
function resolveHit(a,b,damage,range) {
  if(!roundActive||a.health<=0||b.health<=0)return;
  if(Math.abs(a.x-b.x)<range && b.dodgeTime<=0) {
    let actual=damage;
    if(b.blocking) actual=damage*.18;
    b.health=Math.max(0,b.health-actual);
    b.hitCooldown=b.blocking?.12:.28;
    b.state=b.blocking?"block":"hit";
    b.vx=(b.x>a.x?1:-1)*(b.blocking?35:130);
    screenShake=b.blocking?3:8;
    updateHealth();
    setTimeout(()=>{if(b.state==="hit")b.state="idle";},280);
    if(b.health<=0) endRound(a);
  }
}

function endRound(winner) {
  roundActive=false;
  if(winner===p1)p1Wins++;else p2Wins++;
  updateHealth();
  if(p1Wins>=2||p2Wins>=2) {
    announce(winner===p1?"K.O. — YOU WIN":"K.O. — DEFEAT",2200,()=>showScreen("menu"));
  } else {
    announce("K.O.",1100,()=>{
      p1.health=p2.health=100;p1.x=innerWidth*.35;p2.x=innerWidth*.65;p1.state=p2.state="idle";
      updateHealth();announce("ROUND "+(p1Wins+p2Wins+1),900,()=>roundActive=true);
    });
  }
}

function update(dt) {
  dt=Math.min(dt,.033)*gameSpeed;
  if(state==="match"||state==="training") {
    controlFighter(dt);
    [p1,p2].forEach(f=>{
      f.attackCooldown=Math.max(0,f.attackCooldown-dt);
      f.hitCooldown=Math.max(0,f.hitCooldown-dt);
      f.dodgeTime=Math.max(0,f.dodgeTime-dt);
      f.anim+=dt*(f.state==="light"?8:f.state==="heavy"?5:3);
      f.x+=f.vx*dt;
      f.x=Math.max(110,Math.min(innerWidth-110,f.x));
    });
    if(p1.x>p2.x-70)p1.x=p2.x-70;
    if(p2.x<p1.x+70)p2.x=p1.x+70;
    if(roundActive) {
      timerAccumulator+=dt;
      if(timerAccumulator>=1){timerAccumulator-=1;timer--;updateHealth();if(timer<=0){roundActive=false;const w=p1.health>=p2.health?p1:p2;endRound(w);}}
    }
  }
}

function drawArena(w,h) {
  const gradient=ctx.createLinearGradient(0,0,0,h);
  if(arena===0){gradient.addColorStop(0,"#282c38");gradient.addColorStop(.65,"#151823");gradient.addColorStop(1,"#07080c");}
  if(arena===1){gradient.addColorStop(0,"#a7cbd1");gradient.addColorStop(.65,"#d9c18b");gradient.addColorStop(1,"#4b3a2d");}
  if(arena===2){gradient.addColorStop(0,"#090718");gradient.addColorStop(.65,"#14132b");gradient.addColorStop(1,"#08090d");}
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);

  if(arena===0) {
    ctx.fillStyle="#1d2029";ctx.fillRect(0,h*.18,w,h*.55);
    ctx.fillStyle="#777a84";
    for(let i=0;i<9;i++){ctx.fillRect(i*w/9,h*.25,w/11,h*.45);ctx.fillStyle="#5a5d66";ctx.fillRect(i*w/9+12,h*.28,w/11-24,h*.38);ctx.fillStyle="#777a84";}
    ctx.fillStyle="#e9e3cb";
    ctx.globalAlpha=.8;ctx.fillRect(0,h*.68,w,12);ctx.globalAlpha=1;
  } else if(arena===1) {
    ctx.fillStyle="#3c251c";ctx.fillRect(0,h*.52,w,h*.48);
    ctx.fillStyle="#b48664";
    for(let i=-1;i<12;i++){ctx.fillRect(i*w/9,h*.28,w/12,h*.35);ctx.fillStyle="#d9c18b";ctx.fillRect(i*w/9+10,h*.31,w/12-20,h*.29);ctx.fillStyle="#b48664";}
  } else {
    ctx.fillStyle="#11131f";ctx.fillRect(0,h*.25,w,h*.55);
    const colors=["#ff315c","#37dce8","#ffc45b","#705cff"];
    for(let i=0;i<18;i++) {
      const x=(i*137)%w,y=h*(.28+(i%5)*.08);
      ctx.fillStyle=colors[i%colors.length];ctx.globalAlpha=.7;
      ctx.fillRect(x,y,45+(i%3)*18,18+(i%4)*8);
    }
    ctx.globalAlpha=1;
  }
  ctx.fillStyle=reducedEffects?"#15151a":"#1a1a20";
  ctx.beginPath();ctx.moveTo(0,h*.78);ctx.quadraticCurveTo(w*.5,h*.70,w,h*.78);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();
  ctx.strokeStyle=arena===2?"#38404c":"#35353b";ctx.lineWidth=2;
  for(let i=0;i<12;i++){const y=h*.80+i*i*2.2;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  if(arena===0&&!reducedEffects) {
    ctx.fillStyle="rgba(220,235,255,.12)";
    for(let i=0;i<85;i++){const x=(i*83+performance.now()*-.02)%w,y=(i*47+performance.now()*-.08)%h;ctx.fillRect(x,y,1,14);}
  }
  if(arena===1&&!reducedEffects) {
    ctx.fillStyle="rgba(255,255,255,.12)";
    for(let i=0;i<40;i++){const x=(i*159)%w,y=(i*71+performance.now()*.01)%h;ctx.beginPath();ctx.arc(x,y,18+i%8,0,Math.PI*2);ctx.fill();}
  }
}

function drawFighter(f) {
  const ground=innerHeight*.79;
  const scale=Math.max(.78,Math.min(1.18,innerHeight/720));
  ctx.save();
  ctx.translate(f.x,f.y+ground);
  ctx.scale(f.side===1?scale:-scale,scale);
  if(f.side===2)ctx.scale(-1,1);
  ctx.translate(0,0);
  ctx.translate(0,0);
  ctx.rotate(f.state==="hit"?-.12:f.state==="dodge"?-.08:0);

  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath();ctx.ellipse(0,12,80,18,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=f.f.outfit;
  ctx.beginPath();ctx.moveTo(-48,-170);ctx.quadraticCurveTo(0,-210,48,-170);ctx.lineTo(38,-65);ctx.quadraticCurveTo(0,-52,-38,-65);ctx.closePath();ctx.fill();
  ctx.fillStyle="#171820";
  ctx.beginPath();ctx.moveTo(-38,-65);ctx.lineTo(-28,-10);ctx.lineTo(-5,-10);ctx.lineTo(0,-68);ctx.lineTo(5,-10);ctx.lineTo(28,-10);ctx.lineTo(38,-65);ctx.fill();
  ctx.fillStyle=f.f.skin;
  ctx.beginPath();ctx.arc(0,-225,38,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#171820";
  ctx.beginPath();ctx.arc(0,-236,39,Math.PI,Math.PI*2);ctx.quadraticCurveTo(32,-214,26,-196);ctx.quadraticCurveTo(0,-210,-26,-196);ctx.closePath();ctx.fill();
  ctx.fillStyle="#09090b";ctx.fillRect(-17,-222,8,3);ctx.fillRect(9,-222,8,3);

  const breathe=Math.sin(f.anim)*3;
  ctx.strokeStyle=f.f.skin;ctx.lineCap="round";ctx.lineWidth=22;
  let leftArm=-40, rightArm=40;
  if(f.state==="light"){leftArm=-76;rightArm=85;}
  if(f.state==="heavy"){leftArm=-90;rightArm=105;}
  if(f.state==="block"){leftArm=-32;rightArm=20;}
  ctx.beginPath();ctx.moveTo(-38,-150+breathe);ctx.lineTo(leftArm,-105);ctx.stroke();
  ctx.beginPath();ctx.moveTo(38,-150+breathe);ctx.lineTo(rightArm,-105);ctx.stroke();
  ctx.fillStyle="#f2eee5";
  ctx.beginPath();ctx.arc(leftArm,-105,12,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(rightArm,-105,12,0,Math.PI*2);ctx.fill();
  ctx.restore();

  if(f.state==="heavy"||f.state==="light") {
    ctx.save();ctx.globalAlpha=.25;ctx.strokeStyle="#fff";
    ctx.lineWidth=10;ctx.beginPath();ctx.arc(f.x+(f.side===1?70:-70),ground-105,38,f.side===1?-.8:2.3,f.side===1?.8:3.8);ctx.stroke();ctx.restore();
  }
}

function draw() {
  const w=innerWidth,h=innerHeight;
  ctx.save();
  if(screenShake>0&&!reducedEffects){ctx.translate((Math.random()-.5)*screenShake,(Math.random()-.5)*screenShake);screenShake*=.75;if(screenShake<.5)screenShake=0;}
  drawArena(w,h);
  if(p1.x<p2.x){drawFighter(p1);drawFighter(p2);}else{drawFighter(p2);drawFighter(p1);}
  ctx.restore();
}

function loop(now) {
  const dt=(now-last)/1000||0;last=now;
  update(dt);draw();
  requestAnimationFrame(loop);
}

document.getElementById("speed").oninput=e=>gameSpeed=Number(e.target.value);
document.getElementById("effects").onchange=e=>reducedEffects=e.target.checked;
buildRoster();
showScreen("menu");

const roomParam=new URLSearchParams(location.search).get("room");
if(roomParam)openRoom();
requestAnimationFrame(loop);
