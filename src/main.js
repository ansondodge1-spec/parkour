import './style.css'

const app = document.querySelector('#app')
app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <a class="brand" href="#"><span class="brand-icon">R</span><span>ROBO<span class="accent">RUN</span><small>PARKOUR LEAGUE</small></span></a>
      <div class="top-stats"><span>SEASON 01</span><span class="live-dot">● LIVE COURSE</span></div>
    </header>
    <section class="game-layout">
      <aside class="side-panel">
        <p class="eyebrow">TODAY'S CHALLENGE</p>
        <h1>Skyline<br><em>Sprint</em></h1>
        <p class="intro">Leap across the rooftops, grab the energy stars, and reach the finish gate.</p>
        <div class="stat-grid">
          <div><small>TIME</small><strong id="timer">00:00.0</strong></div>
          <div><small>STARS</small><strong id="stars">0 / 5</strong></div>
        </div>
        <div class="progress-wrap"><div class="progress-label"><span>COURSE PROGRESS</span><b id="progress">0%</b></div><div class="progress"><i id="progress-bar"></i></div></div>
        <div class="controls">
          <p class="eyebrow">CONTROLS</p>
          <div><kbd>A</kbd><kbd>D</kbd><span>Move left / right</span></div>
          <div><kbd>SPACE</kbd><span>Jump (release for a shorter hop)</span></div>
          <div><kbd>R</kbd><span>Restart course</span></div>
        </div>
        <button id="restart" class="restart">↻ RESTART COURSE</button>
      </aside>
      <section class="stage-wrap">
        <div class="stage-head"><span><i class="live-dot">●</i> COURSE 01 <b>SKYLINE SPRINT</b></span><span id="status">READY WHEN YOU ARE</span></div>
        <div class="canvas-wrap"><canvas id="game" aria-label="Robot parkour game"></canvas>
          <div class="touch-controls" id="touch-controls" aria-label="Touch game controls">
            <div class="move-pad"><button class="touch-btn" data-control="left" aria-label="Move left">◀</button><button class="touch-btn" data-control="right" aria-label="Move right">▶</button></div>
            <button class="touch-btn jump-btn" data-control="jump" aria-label="Jump">JUMP</button>
          </div>
          <div class="start-overlay" id="start-overlay"><div class="start-card"><span class="mini-label">ROBOT PARKOUR LEAGUE</span><h2>Ready to<br><em>run?</em></h2><p>Make every jump count.</p><button id="start">START RUN <span>→</span></button></div></div>
          <div class="finish-overlay hidden" id="finish-overlay"><div class="finish-card"><div class="trophy">★</div><p class="eyebrow">COURSE COMPLETE</p><h2>YOU<br><em>NAILED IT!</em></h2><p id="finish-stats"></p><button id="again">RUN IT BACK ↻</button></div></div>
        </div>
        <div class="stage-foot"><span>TIP: CHECKPOINT FLAGS SAVE YOUR PROGRESS</span><span>BEST TIME <b id="best">—</b></span></div>
      </section>
    </section>
    <footer class="commentary"><div class="mic">♫</div><div><small>LIVE COMMENTARY</small><p id="commentary">Bolt: “Welcome to Skyline Sprint! The view is great. The landing spots? Less forgiving.”</p></div><span class="on-air">ON AIR</span></footer>
  </main>`

const canvas = document.querySelector('#game')
const ctx = canvas.getContext('2d')
const $ = id => document.getElementById(id)
const timerEl=$('timer'), starsEl=$('stars'), progressEl=$('progress'), progressBar=$('progress-bar')
const statusEl=$('status'), overlay=$('start-overlay'), finishOverlay=$('finish-overlay')
const commentary=$('commentary'), bestEl=$('best')
const worldWidth=2600, groundY=410
const platforms=[
 {x:0,y:groundY,w:390,h:100},{x:470,y:360,w:180,h:150},{x:720,y:310,w:170,h:200},
 {x:960,y:365,w:220,h:145},{x:1260,y:300,w:160,h:210},{x:1510,y:345,w:200,h:165},
 {x:1790,y:285,w:180,h:225},{x:2050,y:350,w:210,h:160},{x:2320,y:groundY,w:280,h:100}
]
const starSpots=[{x:300,y:350},{x:550,y:300},{x:820,y:250},{x:1350,y:240},{x:1870,y:225}]
const hazards=[{x:1020,y:345,w:55,h:20},{x:1570,y:325,w:48,h:20},{x:2110,y:330,w:55,h:20}]
let player,cameraX=0,keys={},touch={left:false,right:false,jump:false},started=false,finished=false
let startTime=0,elapsed=0,lastFrame=0,checkpoint=0,collected=new Set(),frame=0
let best=Number(localStorage.getItem('roborun-best')||0)
bestEl.textContent=best?formatTime(best):'—'
function formatTime(ms){const s=ms/1000;return String(Math.floor(s/60)).padStart(2,'0')+':'+(s%60).toFixed(1).padStart(4,'0')}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(r.width*d);canvas.height=Math.floor(r.height*d);ctx.setTransform(d,0,0,d,0,0)}
new ResizeObserver(resize).observe(canvas);resize()
function reset(){player={x:70,y:groundY-54,vx:0,vy:0,w:34,h:48,onGround:false,face:1,coyote:0,jumpBuffer:0,trail:[]};cameraX=0;checkpoint=0;collected.clear();finished=false;elapsed=0;startTime=performance.now();finishOverlay.classList.add('hidden');updateHud()}
function begin(){reset();started=true;overlay.classList.add('hidden');statusEl.textContent='RUN IN PROGRESS';say('Pip: “Three, two, one—go! Please remember, gravity is undefeated.”')}
$('start').onclick=begin
$('restart').onclick=()=>started?begin():reset()
$('again').onclick=begin
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(!keys[k]&&(k===' '||k==='arrowup'||k==='w'))bufferJump();keys[k]=true;if(k==='r'){if(started)begin()}})
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key===' '||e.key==='ArrowUp'||e.key.toLowerCase()==='w'){if(player&&player.vy< -4)player.vy*=.55}})
function bufferJump(){if(started&&!finished)player.jumpBuffer=.16}
document.querySelectorAll('.touch-btn').forEach(btn=>{
 const control=btn.dataset.control
 const down=e=>{e.preventDefault();btn.classList.add('pressed');if(control==='jump'){touch.jump=true;bufferJump()}else touch[control]=true}
 const up=e=>{e.preventDefault();btn.classList.remove('pressed');if(control==='jump'){touch.jump=false;if(player&&player.vy< -4)player.vy*=.55}else touch[control]=false}
 btn.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,up))
})
function update(dt){
 if(!started||finished)return
 elapsed=performance.now()-startTime
 const p=player,step=dt*60,left=keys.a||keys.arrowleft||touch.left,right=keys.d||keys.arrowright||touch.right
 const accel=.68*step,max=5.6
 if(left){p.vx=Math.max(-max,p.vx-accel);p.face=-1}else if(right){p.vx=Math.min(max,p.vx+accel);p.face=1}else p.vx*=Math.pow(.82,step)
 if(p.onGround)p.coyote=.11;else p.coyote=Math.max(0,p.coyote-dt)
 p.jumpBuffer=Math.max(0,p.jumpBuffer-dt)
 if(p.jumpBuffer>0&&p.coyote>0){p.vy=-12.7;p.onGround=false;p.coyote=0;p.jumpBuffer=0}
 if((keys[' ']||keys.w||keys.arrowup||touch.jump)&&p.vy< -3)p.vy-=.13*step
 p.vy=Math.min(15,p.vy+.56*step)
 const oldBottom=p.y+p.h,oldX=p.x
 p.x+=p.vx*step;p.y+=p.vy*step
 p.onGround=false
 for(const plat of platforms){
  if(p.x+p.w>plat.x&&p.x<plat.x+plat.w&&oldBottom<=plat.y+10&&p.y+p.h>=plat.y&&p.vy>=0){p.y=plat.y-p.h;p.vy=0;p.onGround=true}
 }
 p.x=Math.max(0,Math.min(worldWidth-p.w,p.x))
 for(const h of hazards){if(p.x+p.w>h.x&&p.x<h.x+h.w&&p.y+p.h>h.y&&p.y<h.y+h.h){respawn();say('Pip: “A tiny setback! The floor is apparently lava today.”')}}
 if(p.y>620)respawn()
 if(p.x>1200&&checkpoint===0){checkpoint=1;say('Bolt: “Checkpoint reached! That robot has excellent commitment to the bit.”')}
 starSpots.forEach((s,i)=>{if(!collected.has(i)&&Math.hypot(p.x+p.w/2-s.x,p.y+p.h/2-s.y)<34){collected.add(i);say(['Bolt: “Energy star secured. Shiny and productive!”','Pip: “One more star for the collection. I collect awkward landings.”'][i%2])}})
 if(p.x>2370){finished=true;statusEl.textContent='FINISH — LEGENDARY';if(!best||elapsed<best){best=elapsed;localStorage.setItem('roborun-best',String(best));bestEl.textContent=formatTime(best)}$('finish-stats').textContent='TIME '+formatTime(elapsed)+'  •  '+collected.size+'/5 ENERGY STARS'+(best&&elapsed===best?'  •  NEW BEST!':'');finishOverlay.classList.remove('hidden');say('Bolt: “What a run! Pip, do you think we can do that?” Pip: “Absolutely. In a much more supervised environment.”')}
 if(Math.abs(p.x-oldX)>1&&frame%2===0){p.trail.push({x:p.x+17,y:p.y+30,a:.35});if(p.trail.length>7)p.trail.shift()}
 p.trail.forEach(t=>t.a-=.025)
 cameraX=Math.max(0,Math.min(worldWidth-canvas.clientWidth,p.x-canvas.clientWidth*.34))
 updateHud()
}
function respawn(){player.x=checkpoint?1240:70;player.y=(checkpoint?300:groundY)-55;player.vx=0;player.vy=0;player.trail=[];cameraX=Math.max(0,player.x-canvas.clientWidth*.34)}
function say(s){commentary.textContent=s}
function updateHud(){timerEl.textContent=formatTime(elapsed);starsEl.textContent=collected.size+' / 5';const pct=Math.min(100,Math.floor(player.x/worldWidth*100));progressEl.textContent=pct+'%';progressBar.style.width=pct+'%'}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 ctx.clearRect(0,0,w,h)
 const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#12263f');sky.addColorStop(.55,'#355a75');sky.addColorStop(1,'#e09b78');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
 const sun=ctx.createRadialGradient(w*.78,h*.22,3,w*.78,h*.22,105);sun.addColorStop(0,'#ffe9aeaa');sun.addColorStop(1,'#ffe9ae00');ctx.fillStyle=sun;ctx.fillRect(0,0,w,h)
 // layered skyline
 for(let layer=0;layer<3;layer++)for(let i=0;i<25;i++){const factor=.12+layer*.13,x=((i*137-cameraX*factor)%(w+180)+w+180)%(w+180)-70,bh=55+(i*47%115)+layer*14,y=groundY-bh-28;ctx.fillStyle=['#304d65','#233e57','#1a3049'][layer];ctx.fillRect(x,y,48+layer*10,bh+30);ctx.fillStyle='#f8d88a';for(let yy=y+12;yy<groundY-35;yy+=19)for(let xx=x+8;xx<x+42;xx+=15){ctx.globalAlpha=.24;ctx.fillRect(xx,yy,5,7)}ctx.globalAlpha=1}
 for(let i=0;i<5;i++){const x=((i*240-cameraX*.09)%(w+160)+w+160)%(w+160)-80;ctx.fillStyle='rgba(230,246,255,.2)';ctx.beginPath();ctx.arc(x,70+i%2*45,24,0,Math.PI*2);ctx.arc(x+26,77+i%2*45,18,0,Math.PI*2);ctx.fill()}
 ctx.save();ctx.translate(-cameraX,0)
 platforms.forEach((p,i)=>{const g=ctx.createLinearGradient(0,p.y,0,p.y+p.h);g.addColorStop(0,'#34516a');g.addColorStop(1,'#14283d');ctx.fillStyle=g;roundRect(p.x,p.y,p.w,p.h,5);ctx.fill();ctx.fillStyle=i%2?'#4de0cf':'#8bf2d9';ctx.fillRect(p.x,p.y,p.w,7);ctx.fillStyle='rgba(255,255,255,.09)';for(let x=p.x+15;x<p.x+p.w;x+=35)ctx.fillRect(x,p.y+20,2,p.h-34);ctx.fillStyle='#0e1d30';ctx.fillRect(p.x,p.y+p.h-11,p.w,11)})
 hazards.forEach(h=>{ctx.shadowColor='#ff956e';ctx.shadowBlur=13;ctx.fillStyle='#ff956e';ctx.beginPath();ctx.moveTo(h.x,h.y+20);ctx.lineTo(h.x+8,h.y);ctx.lineTo(h.x+17,h.y+20);ctx.lineTo(h.x+26,h.y);ctx.lineTo(h.x+35,h.y+20);ctx.lineTo(h.x+44,h.y);ctx.lineTo(h.x+55,h.y+20);ctx.fill();ctx.shadowBlur=0})
 ctx.fillStyle='#e9f9ff';ctx.fillRect(1215,245,5,115);ctx.fillStyle='#ffd56a';ctx.beginPath();ctx.moveTo(1220,247);ctx.lineTo(1265,260);ctx.lineTo(1220,276);ctx.fill()
 starSpots.forEach((s,i)=>{if(collected.has(i))return;const pulse=1+Math.sin(frame*.08+i)*.12;ctx.save();ctx.translate(s.x,s.y);ctx.scale(pulse,pulse);ctx.shadowColor='#ffe27a';ctx.shadowBlur=20;ctx.fillStyle='#ffe27a';ctx.beginPath();for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,r=j%2?8:17;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.restore()})
 ctx.fillStyle='#e4f7ff';ctx.fillRect(2415,260,12,150);ctx.fillRect(2500,260,12,150);ctx.fillRect(2415,260,97,12);ctx.fillStyle='#4de0cf';ctx.fillRect(2430,277,67,8)
 const p=player
 p.trail.forEach(t=>{ctx.globalAlpha=Math.max(0,t.a);ctx.fillStyle='#61f2dc';ctx.beginPath();ctx.arc(t.x,t.y,5,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1
 ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h/2);ctx.scale(p.face,1);ctx.shadowColor='#42e6d1';ctx.shadowBlur=16
 ctx.fillStyle='#31b8ae';roundRect(-15,-15,30,29,8);ctx.fill();ctx.shadowBlur=0
 ctx.fillStyle='#d8f8f4';roundRect(-12,-25,24,19,6);ctx.fill()
 ctx.fillStyle='#172b46';roundRect(-7,-19,14,6,3);ctx.fill();ctx.fillStyle='#f8d56a';ctx.fillRect(-5,-18,3,3);ctx.fillRect(3,-18,3,3)
 ctx.fillStyle='#7ba9b5';ctx.fillRect(-12,14,8,13);ctx.fillRect(4,14,8,13);ctx.fillStyle='#f2b36d';ctx.fillRect(-15,-5,5,14);ctx.fillRect(10,-5,5,14)
 ctx.fillStyle='#d6fff7';ctx.fillRect(-12,25,9,3);ctx.fillRect(4,25,9,3);ctx.restore()
 ctx.restore()
}
function loop(t){const dt=Math.min(.04,(t-lastFrame)/1000||0);lastFrame=t;frame++;update(dt);draw();requestAnimationFrame(loop)}
reset();requestAnimationFrame(loop)
