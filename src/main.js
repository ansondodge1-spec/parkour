import './style.css'
import * as THREE from 'three'

const app=document.querySelector('#app')
app.innerHTML=`
<main class="shell">
 <header class="topbar"><a class="brand" href="#"><span class="brand-icon">忍</span><span>NINJA<span class="accent">RUN</span><small>SHINOBI PARKOUR LEAGUE</small></span></a><div class="top-stats"><span>SHINOBI TRIAL • 25 COURSES</span><span class="live-dot">● DOJO ACTIVE</span></div></header>
 <section class="game-layout">
  <aside class="side-panel"><p class="eyebrow">NINJA PARKOUR TOUR</p><h1 id="level-title">Skyline<br><em>Sprint</em></h1><p class="intro" id="level-desc">Run, leap and balance your way across the rooftops.</p>
   <div class="stat-grid"><div><small>TIME</small><strong id="timer">00:00.0</strong></div><div><small>STARS</small><strong id="stars">0 / 5</strong></div></div>
   <div class="progress-wrap"><div class="progress-label"><span>COURSE PROGRESS</span><b id="progress">0%</b></div><div class="progress"><i id="progress-bar"></i></div></div>
   <div class="controls"><p class="eyebrow">CONTROLS</p><div><kbd>W</kbd><kbd>↑</kbd><span>Move forward</span></div><div><kbd>A</kbd><kbd>D</kbd><span>Steer left / right</span></div><div><kbd>S</kbd><kbd>↓</kbd><span>Move backwards</span></div><div><kbd>SPACE</kbd><span>Jump / wall jump off marked walls</span></div><div><kbd>SHIFT</kbd><span>Dash (also on-screen button)</span></div><div><kbd>DRAG</kbd><span>Look around</span></div><div><kbd>R</kbd><span>Restart checkpoint</span></div></div>
   <button id="restart" class="restart">↻ RESTART COURSE</button>
  </aside>
  <section class="stage-wrap"><div class="stage-head"><span><i class="live-dot">●</i> 3D COURSE <b id="course-name">SKYLINE SPRINT</b></span><span class="stage-actions"><span id="status">READY WHEN YOU ARE</span><span class="bank-display">★ <b id="star-bank">0</b></span><button id="upgrades" class="mini-action upgrade-open" aria-label="Open upgrades" title="Star upgrades">⬆</button><button id="sound" class="mini-action" aria-label="Toggle sound" title="Toggle sound">♫</button><button id="pause" class="mini-action" aria-label="Pause game">Ⅱ</button></span></div>
   <div class="canvas-wrap" id="game-host"><div class="touch-controls"><div class="move-pad"><button class="touch-btn" data-control="forward" aria-label="Move forward">▲</button><button class="touch-btn" data-control="left" aria-label="Move left">◀</button><button class="touch-btn" data-control="back" aria-label="Move backwards">▼</button><button class="touch-btn" data-control="right" aria-label="Move right">▶</button></div><div class="right-pad"><button class="touch-btn dash-btn" data-control="dash">DASH</button><button class="touch-btn jump-btn" data-control="jump">JUMP</button></div></div>
    <div class="start-overlay" id="start-overlay"><div class="start-card"><span class="mini-label">SHINOBI PARKOUR LEAGUE</span><h2>Ready to<br><em>run?</em></h2><p>Master the rooftops. Bounce off walls to reach distant platforms.</p><button id="start">START RUN <span>→</span></button></div></div>
    <div class="upgrade-overlay hidden" id="upgrade-overlay"><div class="upgrade-card"><div class="upgrade-heading"><div><span class="mini-label">SHINOBI TRAINING</span><h2>UPGRADE <em>DOJO</em></h2><p>Spend collected stars to improve your ninja.</p></div></div><div class="shop-star-balance"><span>★</span><div><small>YOUR STAR BALANCE</small><b id="upgrade-wallet">0</b></div><em>AVAILABLE TO SPEND</em></div><div class="upgrade-list"><article class="upgrade-row"><div><b>Jump Height</b><small id="jump-level">LEVEL 0 / 5</small><p>Leap higher and reach tougher platforms.</p></div><button data-upgrade="jump">UPGRADE</button></article><article class="upgrade-row"><div><b>Extra Jumps</b><small id="extra-level">LEVEL 0 / 2</small><p>Gain another midair jump charge per level.</p></div><button data-upgrade="extra">UPGRADE</button></article><article class="upgrade-row"><div><b>Movement Speed</b><small id="speed-level">LEVEL 0 / 5</small><p>Move faster across every course.</p></div><button data-upgrade="speed">UPGRADE</button></article><article class="upgrade-row"><div><b>Dash Training</b><small id="dash-level">LEVEL 0 / 5</small><p>Longer, faster dashes with shorter cooldowns.</p></div><button data-upgrade="dash">UPGRADE</button></article><article class="upgrade-row"><div><b>Star Fortune</b><small id="fortune-level">LEVEL 0 / 5</small><p>Earn more upgrade credits from every new star.</p></div><button data-upgrade="fortune">UPGRADE</button></article></div><button id="close-upgrades" class="upgrade-close">BACK TO COURSE</button></div></div><div class="pause-overlay hidden" id="pause-overlay"><div class="pause-card"><span class="mini-label">TAKE A BREATHER</span><h2>RUN<br><em>PAUSED</em></h2><button id="resume">RESUME RUN →</button></div></div><div class="finish-overlay hidden" id="finish-overlay"><div class="finish-card"><div class="trophy">★</div><p class="eyebrow" id="finish-label">COURSE COMPLETE</p><h2>YOU<br><em>NAILED IT!</em></h2><p id="finish-stats"></p><button id="next-level">NEXT COURSE →</button></div></div>
   </div><div class="stage-foot"><span>TIP: DRAG TO LOOK AROUND • TIME YOUR JUMPS</span><span>BEST <b id="best">—</b></span></div>
  </section>
 </section>
</main>`
const $=id=>document.getElementById(id)
const host=$('game-host'),timerEl=$('timer'),starsEl=$('stars'),progressEl=$('progress'),progressBar=$('progress-bar'),statusEl=$('status'),overlay=$('start-overlay'),finishOverlay=$('finish-overlay'),bestEl=$('best')
const levels=[
 {name:'Hidden Dojo',title:'Hidden<br><em>Dojo</em>',desc:'A gentle first course: wide platforms, easy jumps, and no hazards.',length:52,theme:0x101b2c,accent:0xf06459,platforms:[[0,0,2,7,0,7],[-1.8,.35,-4.5,4.4,0,4.3],[1.4,.55,-9,4.4,0,4.3],[2.4,.35,-13.5,4.4,0,4.3],[0,.65,-18,4.4,0,4.3],[-2.2,.45,-22.5,4.4,0,4.3],[-1,.7,-27,4.4,0,4.3],[1.8,.45,-31.5,4.4,0,4.3],[2,.65,-36,4.4,0,4.3],[-.5,.4,-40.5,4.4,0,4.3],[0,.2,-45,8,0,7]],moving:[],stars:[[-1,1.5,-4.5],[1.4,1.7,-9],[0,1.8,-18],[-1,1.7,-27],[1.8,1.7,-36]],checkpoint:-27,walls:[],lava:[]},
 {name:'Crimson Rooftops',title:'Crimson<br><em>Rooftops</em>',desc:'Cross lantern-lit rooftops and master your first wall jumps.',length:86,theme:0x19172b,accent:0xe8a65c,platforms:[[0,0,2,7,0,7],[2.7,1,-4,2.9,0,3],[-1.2,1.8,-9,2.7,0,3],[-3.1,2.6,-14,2.8,0,3],[.8,1.6,-19,2.7,0,3],[3.1,2.5,-24,2.7,0,3],[-.7,1.5,-29,3.1,0,3],[-3, .6,-34,2.7,0,3],[.8,1.5,-39,2.8,0,3],[3,2.4,-44,2.7,0,3],[-.8,1.4,-49,3,0,3],[-2.9,.5,-55,2.8,0,3],[.9,1.4,-61,3,0,3],[2.9,2.3,-67,2.8,0,3],[-.8,1.2,-73,3.1,0,3],[-2, .5,-78,3.2,0,3.2],[0,0,-82,8,0,7]],moving:[{x:-.5,y:1,z:-12.5,range:2.1,speed:1.6},{x:1,y:1.4,z:-48,range:1.4,speed:1.1}],stars:[[2,2.1,-5],[-1,2.1,-10],[-2,3.1,-16],[2.5,3.1,-26],[-1,3,-40]],checkpoint:-37,walls:[[2,-1],[5,1],[8,-1],[12,1]],lava:[[5,0,0,1.1,1.05],[10,0,0,1.15,1.05]]},
 {name:'Moonlit Pagoda',title:'Moonlit<br><em>Pagoda</em>',desc:'Climb the moonlit pagoda through a tougher route of shifting heights.',length:94,theme:0x172a29,accent:0x76c9a5,platforms:[[0,0,2,7,0,7],[-2.7,1,-4,2.9,0,3],[1.1,2,-9,2.7,0,3],[3.2,2.8,-14,2.8,0,3],[-.8,1.8,-19,2.7,0,3],[-3,2.7,-24,2.7,0,3],[.9,1.7,-29,2.8,0,3],[3.1,.7,-34,2.7,0,3],[-.8,1.7,-39,2.8,0,3],[-3,2.6,-44,2.7,0,3],[.9,1.6,-49,2.8,0,3],[3, .6,-55,2.8,0,3],[-.9,1.6,-61,2.8,0,3],[-3,2.5,-67,2.8,0,3],[.8,1.5,-73,3,0,3],[2.8,.5,-79,3.2,0,3.2],[-1,0,-85,3.5,0,3.5],[0,0,-90,9,0,8]],moving:[{x:1,y:1.4,z:-18,range:1.8,speed:1.4},{x:-1,y:1.6,z:-48,range:2,speed:1.5},{x:0,y:1.5,z:-66,range:1.7,speed:1.2}],stars:[[-2,2,-5],[0,3,-10],[2,3,-15],[-2.5,3,-33],[1,3,-51]],checkpoint:-42,walls:[[2,1],[5,-1],[8,1],[11,-1],[14,1]],lava:[[6,0,0,1.1,1.05],[10,0,0,1.1,1.05]]}
]
// Widen the original courses into broad, visible side-to-side routes.
for (const level of levels) {
 level.platforms.forEach(p=>{p[0]*=1.8});
 level.stars.forEach(p=>{p[0]*=1.8});
 level.moving.forEach(m=>{m.x*=1.8});
}
// Extend the tour to 25 named courses. Later courses steadily add route length,
// tighter platforms, more wall-run sections and more spike hazards.
const courseNames=["Hidden Dojo","Crimson Rooftops","Moonlit Pagoda","Bamboo Crossing","Shadow Courtyard","Lantern Ridge","Jade Temple Run","Shogun's Stairway","Silent Storm","Foxfire Path","Ronin's Ascent","Koi Pond Gauntlet","Scarlet Torii Trail","Thunder Monastery","Nightfall Narrows","Dragon's Spine","Ghost Lantern Run","Oni Fortress","Thousand-Step Trial","Celestial Dojo","Blackwind Summit","Crimson Dragon Gate","Shattered Pagoda","Shogun's Last Test","Master Shinobi"];
const courseDescriptions=["Leap across bamboo bridges and keep your footing.","Thread the narrow rooftops beneath the red lanterns.","Climb higher through the pagoda's twisting outer walkways.","Master tight landings across the bamboo canopy.","Cross the courtyard with longer gaps and rising platforms.","Follow the lantern ridge through sharp turns.","Scale the jade temple using precise jumps and wall runs.","Climb the shogun's stairway without losing momentum.","Keep your balance through the storm-swept route.","Navigate the foxfire trail and its dangerous spike patches.","Push higher along the ronin's exposed mountain path.","Make careful jumps around the koi pond hazards.","Follow the scarlet torii gates across narrow platforms.","Conquer the thunder monastery's steep, twisting course.","Stay focused through the tight nightfall passages.","Traverse the dragon's spine with demanding elevation changes.","Find your way between ghost lanterns and spike traps.","Break through the oni fortress's toughest parkour route.","Survive the thousand-step trial of precision jumps.","Reach the celestial dojo above the clouds.","Climb the blackwind summit across tiny platforms.","Cross the crimson dragon gate's punishing route.","Navigate the shattered pagoda's broken pathways.","Face the shogun's final and most demanding test.","Complete the master shinobi course and earn your title."];
const clampCourse=(v,min,max)=>Math.max(min,Math.min(max,v));
for(let offset=0;offset<22;offset++){
 const courseNumber=offset+4;
 const difficulty=offset/21;
 const segmentCount=11+Math.floor(offset*.48);
 const spacing=4.65+Math.min(.28,difficulty*.28);
 const platformWidth=2.85-difficulty*.62;
 const platforms=[[0,0,2,7,0,7]];
 let previousX=0,previousY=.55;
 for(let i=1;i<segmentCount-1;i++){
  const desired=Math.sin(i*1.17+offset*.53)*7.2+Math.sin(i*.41+offset*.8)*1.1;
  const x=clampCourse(previousX+clampCourse(desired-previousX,-3.65,3.65),-8.6,8.6);
  const y=clampCourse(1.05+Math.sin(i*1.31+offset*.37)*(.28+difficulty*.62),.35,2.55);
  const width=clampCourse(platformWidth+Math.sin(i*1.7+offset)*.18,2.15,2.9);
  platforms.push([x,y,-i*spacing,width,0,2.75]);
  previousX=x;previousY=y;
 }
 // Reserve a wide gap at each moving-platform crossing so the fixed pads
 // before and after it cannot be jumped directly between.
 const movingCount=offset<4?0:Math.min(3,1+Math.floor((offset-4)/7));
 const movingGapIndices=[];
 for(let j=0;j<movingCount;j++){
  const i=3+j*Math.max(2,Math.floor((segmentCount-5)/Math.max(1,movingCount)));
  const gapAfter=Math.min(i+1,segmentCount-2);
  movingGapIndices.push({i,gapAfter});
 }
 let accumulatedGap=0;
 for(const gap of movingGapIndices){
  for(let k=gap.gapAfter;k<platforms.length;k++)platforms[k][2]-=12.5;
  accumulatedGap+=12.5;
 }
 const finalZ=-(segmentCount-1)*spacing+1-accumulatedGap;
 platforms.push([previousX*.45,.35,finalZ,7.2,0,6.5]);
 const length=Math.abs(finalZ)+4;
 const walls=[];
 const wallStep=Math.max(2,4-Math.floor(offset/8));
 for(let i=2;i<segmentCount-2;i+=wallStep)walls.push([i,0]);
 const lava=[];
 const hazardEvery=Math.max(5,8-Math.floor(offset/7));
 for(let i=3+Math.floor(offset/5);i<segmentCount-2;i+=hazardEvery){
  const p=platforms[i];
  lava.push([i,0,0,Math.min(1.15,p[3]*.48),.92]);
 }
 const stars=[];
 for(let j=0;j<5;j++){
  const i=Math.min(segmentCount-2,1+Math.floor((j+1)*(segmentCount-2)/6));
  const p=platforms[i];stars.push([p[0],p[1]+1.25,p[2]]);
 }
 const moving=[];
 for(let j=0;j<movingCount;j++){
  const i=movingGapIndices[j].i;
  const a=platforms[Math.min(i,platforms.length-2)],b=platforms[Math.min(i+1,platforms.length-1)];
  moving.push({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2+.45,z:(a[2]+b[2])/2,range:.75+difficulty*.55,speed:1.15+j*.16});
 }
 const titleParts=courseNames[courseNumber-1].split(' ');
 const splitAt=Math.max(1,Math.ceil(titleParts.length/2));
 const title=titleParts.slice(0,splitAt).join(' ')+'<br><em>'+titleParts.slice(splitAt).join(' ')+'</em>';
 levels.push({
  name:courseNames[courseNumber-1],title,desc:courseDescriptions[courseNumber-1],
  length,theme:0x171b27,accent:offset%2?0xc84a4a:0xd6a85d,
  platforms,moving,stars,checkpoint:platforms[Math.floor((segmentCount-1)*.55)][2],
  walls,lava
 });
}
// Force every course into a clear side-to-side switchback instead of a straight corridor.
for(const level of levels){
 const routePads=level.platforms;
 for(let i=1;i<routePads.length-1;i++){
  // Alternate between the left and right lanes with intermediate center turns.
  const lane=[7.2,0,-7.2,0][(i-1)%4];
  routePads[i][0]=lane;
 }
 // Keep the finish centered, so every course returns from its final side route.
 if(routePads.length>1)routePads[routePads.length-1][0]=0;
 // Re-center moving platforms between the newly positioned fixed pads.
 for(const moving of level.moving){
  let pair=null;
  for(let i=0;i<routePads.length-1;i++){
   const a=routePads[i],b=routePads[i+1];
   if(moving.z<=a[2]&&moving.z>=b[2]){pair=[a,b];break}
  }
  if(pair){
   const [a,b]=pair;
   const t=(a[2]-moving.z)/(a[2]-b[2]||1);
   moving.x=a[0]+(b[0]-a[0])*t;
  }
 }
}
// Add broad, optional side circuits so each course feels like a sprawling obby arena.
for(const level of levels){
 const mainCount=level.platforms.length;
 let branchNumber=0;
 for(let start=2;start<mainCount-5;start+=6){
  const end=Math.min(start+4,mainCount-2);
  const a=level.platforms[start],b=level.platforms[end];
  const side=((branchNumber++%2)===0?-1:1);
  const targetX=side*11.5;
  for(const t of [1/6,2/6,3/6,4/6,5/6]){
   const x=a[0]+(targetX-a[0])*Math.sin(Math.PI*t);
   const z=a[2]+(b[2]-a[2])*t;
   const y=a[1]+(b[1]-a[1])*t+.12;
   level.platforms.push([x,y,z,4.1,0,4.2]);
  }
 }
}
// Vary platform sizes across every course: occasional tiny precision pads and broad recovery platforms.
for(const level of levels){
 for(let i=2;i<level.platforms.length-2;i++){
  const p=level.platforms[i];
  if(Math.abs(p[2]-level.checkpoint)<2.5)continue;
  if(i%7===3){
   p[3]=1.35+((i+level.platforms.length)%3)*.15;
   p[5]=1.65;
  }else if(i%7===6){
   p[3]=4.25+((i+level.platforms.length)%3)*.45;
   p[5]=3.8;
  }
 }
}
// Add a varied sequence of classic obby obstacles throughout all 25 courses.
for(const level of levels){
 level.obstacles=[];
 for(let i=2;i<level.platforms.length-2;i+=2){
  const p=level.platforms[i];
  if(p[3]<2.35||Math.abs(p[2]-level.checkpoint)<2.5)continue;
  const types=['hurdle','spinner','slalom'];
  const type=types[Math.floor(i/2)%types.length];
  if(type==='spinner'){p[3]=Math.max(p[3],10);p[5]=Math.max(p[5],9)}
  level.obstacles.push({type,platform:i});
 }
}
let scene,camera,renderer,clock,robot,robotParts=[],platformMeshes=[],bonusMeshes=[],movingMeshes=[],starMeshes=[],lavaMeshes=[],wallMeshes=[],obstacleMeshes=[],doorMeshes=[],worldGroup
let lookYaw=0,lookPitch=0,lookPointer=null,lastLookX=0,lastLookY=0
const cameraOffset=new THREE.Vector3(0,3.8,7.1)
let player={x:0,y:0,z:2,vx:0,vy:0,vz:0,onGround:false,coyote:0,jumpBuffer:0,airJumps:1,ridingPlatform:null}
function safeStorageGet(key){try{return window.localStorage.getItem(key)}catch(error){console.warn('Local storage unavailable:',error);return null}}
function safeStorageSet(key,value){try{window.localStorage.setItem(key,value)}catch(error){console.warn('Could not save local progress:',error)}}
let levelIndex=0,keys={},touch={left:false,right:false,jump:false,back:false,forward:false},started=false,finished=false,paused=false,elapsed=0,startTime=0,pausedAt=0,pausedTotal=0,dashUntil=0,dashReadyAt=0,wallJumpReadyAt=0,obstacleLaunchReadyAt=0,best=Number(safeStorageGet('roborun-3d-best')||0),checkpointZ=2,checkpointX=0,checkpointY=.06,checkpointTargetZ=0,checkpointTargetX=0,checkpointTargetY=.06,collected=new Set();
const upgradeDefaults={jump:0,extra:0,speed:0,dash:0,fortune:0};
let upgrades={...upgradeDefaults};try{upgrades={...upgradeDefaults,...JSON.parse(safeStorageGet('ninja-run-upgrades')||'{}')}}catch{}
let starBank=Math.max(0,Number(safeStorageGet('ninja-run-star-bank')||0));
let claimedStars=new Set();try{claimedStars=new Set(JSON.parse(safeStorageGet('ninja-run-claimed-stars')||'[]'))}catch{}
let resumeAfterUpgrade=false;
function upgradeCost(key){
 const pricing={speed:{base:4,step:3},dash:{base:9,step:6},jump:{base:12,step:8},extra:{base:22,step:14},fortune:{base:18,step:15}};
 const tier=pricing[key];return tier.base+upgrades[key]*tier.step
}
function updateUpgradeUI(){
 $('star-bank').textContent=starBank;$('upgrade-wallet').textContent=starBank;
 for(const key of ['jump','extra','speed','dash','fortune']){
  const max=key==='extra'?2:5,level=upgrades[key],button=document.querySelector('[data-upgrade="'+key+'"]');
  $(key+'-level').textContent='LEVEL '+level+' / '+max;
  button.textContent=level>=max?'MAXED':'UPGRADE · '+upgradeCost(key)+'★';
  button.disabled=level>=max||starBank<upgradeCost(key);
  button.classList.toggle('maxed',level>=max);
 }
}
function saveProgress(){safeStorageSet('ninja-run-upgrades',JSON.stringify(upgrades));safeStorageSet('ninja-run-star-bank',String(starBank));safeStorageSet('ninja-run-claimed-stars',JSON.stringify([...claimedStars]));updateUpgradeUI()}
bestEl.textContent=best?formatTime(best):'—';updateUpgradeUI()
function formatTime(ms){const s=ms/1000;return String(Math.floor(s/60)).padStart(2,'0')+':'+(s%60).toFixed(1).padStart(4,'0')}
function mat(color,roughness=.65,metalness=.15){return new THREE.MeshStandardMaterial({color,roughness,metalness})}
function makeGrassMaterial(){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#397d32';ctx.fillRect(0,0,128,128);
 for(let i=0;i<900;i++){const x=Math.random()*128,y=Math.random()*128;ctx.fillStyle=['#2e692b','#4b9638','#68a847','#245b29'][i%4];ctx.globalAlpha=.35+Math.random()*.45;ctx.fillRect(x,y,1+Math.random()*2,2+Math.random()*5)}
 ctx.globalAlpha=1;const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(2,2);texture.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshStandardMaterial({map:texture,color:0xffffff,roughness:1,metalness:0});
}
function box(w,h,d,material,x,y,z,parent=worldGroup){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x172d49);scene.fog=new THREE.Fog(0x172d49,24,85)
 camera=new THREE.PerspectiveCamera(58,1,.1,150);camera.position.set(0,5,10)
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();started=false;showFatalError(new Error('The browser lost the 3D graphics context. Reload the page; if this repeats, enable hardware acceleration in Chrome.'))});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;renderer.setClearColor(0x172d49,1);renderer.domElement.style.position='absolute';renderer.domElement.style.inset='0';renderer.domElement.style.zIndex='1';renderer.domElement.style.display='block';host.prepend(renderer.domElement)
 scene.add(new THREE.HemisphereLight(0xbfe8ff,0x253044,2.0))
 const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-7,14,8);sun.castShadow=false;scene.add(sun)
 clock=new THREE.Clock();buildRobot();loadLevel(0);resize();window.addEventListener('resize',resize);if('ResizeObserver'in window)new ResizeObserver(resize).observe(host);animate()
}
function buildRobot(){
 // Cloth-wrapped shinobi with a hood, face mask, headband tails, sash and wrapped limbs.
 robot=new THREE.Group();
 const suitMat=mat(0x101923,.94,.02),foldMat=mat(0x202d3b,.96,.01),armorMat=mat(0x303d4a,.72,.12),maskMat=mat(0x080d15,.98,.01),redMat=mat(0xb8323b,.72,.04),redDark=mat(0x79232d,.82,.02),eyeMat=mat(0xffdda0,.28,.12),metalMat=mat(0x9aa7b2,.42,.48);
 // Tunic and layered chest wrap.
 box(.66,.78,.4,suitMat,0,.98,0,robot);
 box(.7,.2,.43,foldMat,0,1.2,-.018,robot);
 const sash=box(.18,.82,.035,redMat,-.18,1.08,-.232,robot);sash.rotation.z=-.22;
 box(.76,.13,.45,maskMat,0,.68,0,robot);
 box(.22,.16,.12,redMat,.18,.68,-.26,robot);
 // Hood silhouette and wrapped lower face.
 const hood=new THREE.Mesh(new THREE.SphereGeometry(.39,24,18),suitMat);hood.scale.set(1.04,1.14,.98);hood.position.set(0,1.7,0);robot.add(hood);
 const faceWrap=box(.49,.27,.09,maskMat,0,1.52,-.326,robot);
 box(.5,.055,.035,foldMat,0,1.43,-.38,robot);
 // Narrow eye opening and two focused eyes.
 box(.5,.085,.045,maskMat,0,1.68,-.354,robot);
 for(const x of [-.14,.14]){
  const eye=box(.105,.035,.025,eyeMat,x,1.665,-.382,robot);eye.rotation.z=x<0?-.12:.12;
  const brow=box(.13,.035,.035,suitMat,x,1.72,-.37,robot);brow.rotation.z=x<0?-.18:.18;
 }
 // Red forehead band with two cloth tails streaming behind the head.
 box(.79,.105,.09,redMat,0,1.91,-.015,robot);
 const tailA=box(.12,.075,.72,redMat,.27,1.88,.48,robot);tailA.rotation.x=-.12;tailA.rotation.z=-.13;
 const tailB=box(.1,.06,.56,redDark,.39,1.82,.43,robot);tailB.rotation.x=-.2;tailB.rotation.z=-.24;
 // Shoulder guards, forearm wraps and shinobi boots.
 const limbMat=mat(0x17212c,.9,.03),wrapMat=mat(0xb33b42,.8,.02),bootMat=mat(0x090f17,.96,.01);
 for(const side of [-1,1]){
  const shoulder=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),armorMat);shoulder.scale.set(1.2,.72,1);shoulder.position.set(side*.43,1.35,-.005);robot.add(shoulder);
  const leg=new THREE.Group();leg.position.set(side*.22,.55,0);robot.add(leg);
  box(.2,.56,.23,limbMat,0,-.2,0,leg);
  box(.29,.14,.39,bootMat,0,-.49,-.075,leg);
  const shinWrap=box(.215,.1,.25,wrapMat,0,-.27,-.012,leg);shinWrap.rotation.z=side*.06;
  robotParts.push({mesh:leg,type:'leg',side});
  const arm=new THREE.Group();arm.position.set(side*.46,1.2,0);robot.add(arm);
  box(.19,.48,.2,limbMat,0,-.17,0,arm);
  box(.24,.18,.24,bootMat,0,-.43,-.025,arm);
  const forearm=box(.22,.13,.24,wrapMat,0,-.29,-.02,arm);forearm.rotation.z=side*.08;
  robotParts.push({mesh:arm,type:'arm',side});
 }
 // Small tied knot at the back of the waist.
 const knot=box(.17,.13,.12,redMat,0,.77,.25,robot);knot.rotation.z=.2;
 scene.add(robot);
}
function clearWorld(){if(worldGroup){scene.remove(worldGroup);worldGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}})}worldGroup=new THREE.Group();scene.add(worldGroup);platformMeshes=[];bonusMeshes=[];movingMeshes=[];starMeshes=[];lavaMeshes=[];wallMeshes=[];obstacleMeshes=[];doorMeshes=[]}
function loadLevel(index){
 levelIndex=index;const l=levels[index];clearWorld();scene.background=new THREE.Color(l.theme);renderer.setClearColor(l.theme,1);scene.fog.color.setHex(l.theme)
 $('level-title').innerHTML=l.title;$('level-desc').textContent=l.desc;$('course-name').textContent=l.name.toUpperCase()
 const platformMat=mat(0x59452b,.95,.02),grassMat=makeGrassMaterial(),groundMat=mat(0x17263b)
 // soft horizon floor
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(160,160),groundMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-2,-35);floor.receiveShadow=true;worldGroup.add(floor)
 // Distant shinobi village dressing: torii gates, bamboo groves and warm paper lanterns.
 // All scenery stays outside the playable route and has no collision.
 const cedar=mat(0x3b211b,.9,.025),vermilion=mat(0xb83235,.78,.04),roofTile=mat(0x252a35,.88,.08);
 const lanternPaper=new THREE.MeshStandardMaterial({color:0xffdca0,emissive:0xff9a36,emissiveIntensity:.72,roughness:.85});
 const bambooMats=[mat(0x315b3b,.92,.01),mat(0x47764a,.9,.01),mat(0x274c35,.94,.01)];
 const courseDepth=Math.max(l.length,70);
 // Torii silhouettes frame the route from the distant left and right edges.
 for(let z=-14;z>-courseDepth;z-=25){
  for(const side of [-1,1]){
   const gx=side*13.5,gy=.1;
   const postH=4.8;
   for(const dx of [-1.45,1.45]){
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.17,.22,postH,8),vermilion);
    post.position.set(gx+dx,gy+postH/2,z);worldGroup.add(post);
    const foot=box(.62,.22,.62,cedar,gx+dx,gy+.11,z);
   }
   box(4.05,.28,.48,cedar,gx,gy+postH-.12,z);
   box(4.55,.34,.58,vermilion,gx,gy+postH+.12,z);
   box(3.55,.13,.62,roofTile,gx,gy+postH+.38,z);
  }
 }
 // Bamboo clusters make the course feel like it winds through a hidden forest.
 for(let z=-7;z>-courseDepth-8;z-=9){
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    const bx=side*(12.5+j*.8),bz=z-j*1.15;
    const height=3.4+((j+Math.abs(Math.floor(z)))%4)*.55;
    const stalk=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,height,7),bambooMats[(j+Math.abs(Math.floor(z)))%3]);
    stalk.position.set(bx,height/2-1.55,bz);worldGroup.add(stalk);
    for(let node=1;node<4;node++){
     const ring=new THREE.Mesh(new THREE.TorusGeometry(.082,.018,5,8),cedar);
     ring.rotation.x=Math.PI/2;ring.position.set(bx,-1.55+height*node/4,bz);worldGroup.add(ring);
    }
    for(const leafSide of [-1,1]){
     const leaf=new THREE.Mesh(new THREE.ConeGeometry(.11,.9,5),bambooMats[(j+1)%3]);
     leaf.rotation.z=leafSide*.85;leaf.rotation.x=.35;leaf.position.set(bx+leafSide*.25,height-.95,bz);worldGroup.add(leaf);
    }
   }
   // Hanging lanterns at intervals along the forest edge.
   if(Math.abs(Math.round(z))%18<9){
    const lx=side*10.8,ly=1.7;
    box(.11,1.9,.11,cedar,lx,ly+.8,z);
    box(.72,.12,.72,cedar,lx,ly+1.72,z);
    const glow=box(.48,.72,.48,lanternPaper,lx,ly+1.22,z);
    glow.material.emissiveIntensity=.58;
    box(.72,.12,.72,cedar,lx,ly+.72,z);
    const tassel=new THREE.Mesh(new THREE.CylinderGeometry(.018,.01,.32,5),vermilion);
    tassel.position.set(lx,ly+.43,z);worldGroup.add(tassel);
   }
  }
 }
 // A small layered pagoda silhouette anchors the starting end of each course.
 for(const side of [-1,1]){
  const tx=side*20,tz=-courseDepth*.18;
  const tower=box(2.8,5.2,2.8,cedar,tx,.6,tz);
  for(let tier=0;tier<3;tier++){
   const yy=1.5+tier*1.45;
   box(4.2-tier*.45,.18,4.2-tier*.45,roofTile,tx,yy,tz);
   box(3.8-tier*.4,.13,3.8-tier*.4,vermilion,tx,yy-.12,tz);
  }
  const finial=new THREE.Mesh(new THREE.CylinderGeometry(.035,.08,2.2,7),vermilion);
  finial.position.set(tx,5.2,tz);worldGroup.add(finial);
 }
 l.platforms.forEach((p,i)=>{const [x,y,z,w,_,d]=p;const group=new THREE.Group();group.position.set(x,y,z);worldGroup.add(group);box(w,.45,d,platformMat,0,-.22,0,group);const turf=new THREE.Mesh(new THREE.PlaneGeometry(w,d),grassMat);turf.rotation.x=-Math.PI/2;turf.position.y=.012;turf.receiveShadow=true;group.add(turf);for(let n=0;n<Math.floor(w*3);n++){const gx=-w/2+.18+Math.random()*(w-.36),gz=-d/2+.18+Math.random()*(d-.36);const blade=new THREE.Mesh(new THREE.ConeGeometry(.035,.16,3),mat([0x4d9b39,0x68ad45,0x347c30][n%3],1,0));blade.position.set(gx,.09,gz);blade.rotation.z=(Math.random()-.5)*.45;group.add(blade)}platformMeshes.push({mesh:group,x,y,z,w,d,moving:false,baseX:x})});
 // Ninja-themed wall-run dojo panels: dark timber, shoji screens, red cloth and roof eaves.
 (l.walls||[]).forEach(([platformIndex],i)=>{
  const base=l.platforms[platformIndex],next=l.platforms[platformIndex+1];if(!base||!next)return;
  const [px,py,pz,w,,d]=base,side=next[0]>=px?-1:1;
  const h=4.1,len=Math.max(3.4,d+.65),x=px+side*(w/2-.06),y=py+.06;
  const timber=mat(0x211713,.94,.025),darkTimber=mat(0x100d0c,.96,.01);
  const paper=mat(0xd8c9a8,.98,0),paperShadow=mat(0x8f8066,.98,0);
  const vermilion=mat(0x9e292d,.82,.025),cord=mat(0x49302a,.96,.01);
  // Heavy dark-cedar frame with warm shoji-paper inset.
  box(.38,h,len,timber,x,y+h/2,pz);
  box(.055,h-.48,len-.48,paper,x+side*.22,y+h/2,pz);
  // Deep frame rails and corner posts.
  box(.5,.2,len+.22,darkTimber,x,y+h-.1,pz);
  box(.48,.2,len+.22,darkTimber,x,y+.1,pz);
  for(const zOff of [-len/2+.12,len/2-.12]){
   box(.5,h,.2,darkTimber,x,y+h/2,pz+zOff);
  }
  // Shoji lattice: repeated vertical and horizontal cedar strips.
  for(let j=0;j<6;j++){
   const zOff=-len/2+.48+j*(len-.96)/5;
   box(.07,h-.52,.065,timber,x+side*.27,y+h/2,pz+zOff);
  }
  for(let j=1;j<5;j++){
   const yOff=.38+j*(h-1.0)/5;
   box(.07,.065,len-.48,timber,x+side*.27,y+yOff,pz);
  }
  // A narrow red dojo banner and tied cord make the wall read as shinobi architecture.
  box(.035,h-.72,.34,vermilion,x+side*.31,y+h/2,pz-len*.22);
  box(.045,h-.72,.055,cord,x+side*.32,y+h/2,pz+len*.22);
  // Slightly projecting tiled eave with red underside trim.
  box(.62,.16,len+.42,darkTimber,x,y+h+.015,pz);
  box(.58,.055,len+.34,vermilion,x+side*.08,y+h-.095,pz);
  // Small warm lantern-like markers at the ends, kept flush to the wall.
  for(const zOff of [-len/2+.34,len/2-.34]){
   const lantern=box(.09,.32,.09,mat(0xe2b96f,.55,.04),x+side*.31,y+h-.62,pz+zOff);
   lantern.material.emissive=new THREE.Color(0x6b3510);
   lantern.material.emissiveIntensity=.35;
  }
  wallMeshes.push({x,y,z:pz,len,h,launchSide:-side});
 });
 l.moving.forEach((m,i)=>{const group=new THREE.Group();group.position.set(m.x,m.y,m.z);worldGroup.add(group);box(3,.4,3,mat(0x49301d,.92,.02),0,-.2,0,group);const plankMats=[mat(0x9a6939,.9,.02),mat(0xb17a43,.9,.02),mat(0x82552f,.9,.02)];for(let j=0;j<4;j++){const px=-1.125+j*.75;box(.69,.09,2.94,plankMats[j%plankMats.length],px,.045,0,group);for(const pz of [-1.25,1.25]){const nail=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),mat(0x35302a,.55,.45));nail.position.set(px,.1,pz);group.add(nail)}}movingMeshes.push({mesh:group,x:m.x,y:m.y,z:m.z,w:3,d:3,range:m.range,speed:m.speed,phase:i*1.8,baseX:m.x,lastX:m.x,moving:true})});
 // Obby obstacles are placed on solid platforms, away from checkpoint pads.
 (l.obstacles||[]).forEach((obstacle,i)=>{
  const p=l.platforms[obstacle.platform];if(!p)return;
  const [x,y,z,w]=p,top=y+.06;
  const postMat=mat(0x30251f,.88,.12),accentMat=mat(0xb52d3a,.62,.18);
  const cedarMat=mat(0x68402b,.9,.04),goldMat=mat(0xd7a94e,.55,.42),paperMat=mat(0xe7d8b8,.92,.02);
  const group=new THREE.Group();group.position.set(x,top,z);worldGroup.add(group);
  if(obstacle.type==='hurdle'){
   // A low timber hurdle that must be cleared with a jump.
   box(.16,.58,.16,postMat,-Math.min(.82,w*.34),.29,0,group);
   box(.16,.58,.16,postMat, Math.min(.82,w*.34),.29,0,group);
   box(Math.min(1.95,w*.78),.18,.22,accentMat,0,.52,0,group);
   obstacleMeshes.push({type:'hurdle',mesh:group,x,y:top,z,width:Math.min(1.95,w*.78),depth:.5,height:.7,phase:i*.7});
  }else if(obstacle.type==='sweeper'||obstacle.type==='spinner'){
   // Sweepers stay compact; spinner platforms get a broad, high-impact rotating cross.
   const raised=obstacle.type==='spinner',barHeight=raised?1.65:.78;
   const post=new THREE.Mesh(new THREE.CylinderGeometry(.16,.24,barHeight,10),cedarMat);post.position.y=barHeight/2;group.add(post);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,8),goldMat);hub.position.y=barHeight;group.add(hub);
   const hubTop=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.16,8),accentMat);hubTop.position.y=barHeight+.16;group.add(hubTop);
   const arm=new THREE.Group();arm.position.y=barHeight;group.add(arm);
   const spinWidth=raised?Math.min(8.6,w*.88):Math.min(2.35,w*.86);
   // Rotating cedar training beams with red lacquer panels and gold dojo bindings.
   box(spinWidth,.24,.38,cedarMat,0,0,0,arm);
   box(spinWidth*.72,.255,.245,accentMat,0,.015,0,arm);
   for(const side of [-1,1]){
    box(.16,.29,.44,goldMat,side*spinWidth*.32,.018,0,arm);
    box(.38,.3,.52,cedarMat,side*(spinWidth/2-.12),.02,0,arm);
    box(.19,.31,.3,paperMat,side*(spinWidth/2-.12),.025,0,arm);
   }
   if(raised){
    box(.38,.24,spinWidth,cedarMat,0,.01,0,arm);
    box(.245,.255,spinWidth*.72,accentMat,0,.025,0,arm);
    for(const side of [-1,1])box(.44,.3,.16,goldMat,0,.03,side*spinWidth*.32,arm);
   }
   const capMat=mat(0x8d2634,.62,.16);
   for(const side of [-1,1]){
    const cap=new THREE.Mesh(new THREE.BoxGeometry(.48,.34,.52),capMat);cap.position.set(side*(spinWidth/2-.1),.025,0);arm.add(cap);
   }
   obstacleMeshes.push({type:obstacle.type,mesh:group,arm,x,y:top,z,width:spinWidth,depth:.38,height:barHeight,phase:i*.9});
  }else{
   // Staggered training posts force a quick left-right weave.
   const postMat2=mat(0x7b4930,.82,.05);
   for(const side of [-1,1]){
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.2,.25,1.25,10),postMat2);
    post.position.set(side*Math.min(.62,w*.25),.625,0);group.add(post);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(.23,10,8),accentMat);cap.position.set(side*Math.min(.62,w*.25),1.28,0);group.add(cap);
   }
   obstacleMeshes.push({type:'slalom',mesh:group,x,y:top,z,width:Math.min(1.8,w*.7),height:1.25,phase:i*.7});
  }
 });
 // Glowing lava patches sit on solid platforms and send the robot back to its checkpoint.
 const lavaRimMat=mat(0x3a1b22,.8,.05);
 const lavaMat=new THREE.MeshStandardMaterial({color:0xff5a12,emissive:0xff2b00,emissiveIntensity:1.35,roughness:.38,metalness:.05});
 const lavaCoreMat=new THREE.MeshStandardMaterial({color:0xffc044,emissive:0xff6500,emissiveIntensity:1.8,roughness:.3});
 (l.lava||[]).forEach(([platformIndex,ox,oz,w,d],i)=>{
  const base=l.platforms[platformIndex];if(!base)return;
  const [px,py,pz]=base,x=px+ox,z=pz+oz,top=py+.105;
  box(w+.22,.12,d+.22,lavaRimMat,x,py+.085,z);
  const surface=box(w,.045,d,lavaMat,x,top-.025,z);
  const spikes=[];
  const rows=3,cols=3;
  for(let rz=0;rz<rows;rz++)for(let cx=0;cx<cols;cx++){
   const height=.48+((cx+rz+i)%3)*.12;
   const spike=new THREE.Mesh(new THREE.ConeGeometry(.22,height,6),lavaCoreMat);
   spike.position.set(x-w*.34+cx*w*.34,top+height/2-.015,z-d*.32+rz*d*.32);
   spike.rotation.y=(cx*1.7+rz*.8);
   spike.castShadow=true;worldGroup.add(spike);spikes.push(spike);
  }
  lavaMeshes.push({x,z,w,d,top,surface,spikes,phase:i*1.7});
 })
 // Place each collectible directly above a reachable, hazard-free platform.
 const blockedStarPlatforms=new Set([...(l.lava||[]).map(v=>v[0]),...(l.obstacles||[]).map(v=>v.platform)]);
 const usedStarPlatforms=new Set();
 const tokenMat=new THREE.MeshStandardMaterial({color:0xffd36b,emissive:0x8b4b12,emissiveIntensity:.42,metalness:.72,roughness:.24});
 const starShape=new THREE.Shape();
 for(let point=0;point<8;point++){const angle=point*Math.PI/4-Math.PI/2,radius=point%2===0?.42:.17;const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;if(point===0)starShape.moveTo(x,y);else starShape.lineTo(x,y)}
 starShape.closePath();
 const starGeo=new THREE.ExtrudeGeometry(starShape,{depth:.09,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.025,bevelThickness:.025});
 l.stars.forEach((s,i)=>{
  const candidates=platformMeshes.map((platform,index)=>({platform,index,distance:Math.hypot(s[0]-platform.x,s[2]-platform.z)}))
   .filter(v=>!blockedStarPlatforms.has(v.index)&&!usedStarPlatforms.has(v.index)&&v.platform.w>1.5&&v.platform.d>1.5)
   .sort((a,b)=>a.distance-b.distance);
  const target=candidates[0]||platformMeshes.map((platform,index)=>({platform,index,distance:Math.hypot(s[0]-platform.x,s[2]-platform.z)})).filter(v=>!usedStarPlatforms.has(v.index)).sort((a,b)=>a.distance-b.distance)[0];
  if(!target)return;
  usedStarPlatforms.add(target.index);
  const platform=target.platform;
  let starX=THREE.MathUtils.clamp(s[0],platform.x-platform.w/2+.58,platform.x+platform.w/2-.58);
  let starZ=THREE.MathUtils.clamp(s[2],platform.z-platform.d/2+.58,platform.z+platform.d/2-.58);
  // Every other star gets its own two-platform side route with real jump gaps.
  // The branch is separate from the main route and is included in solid collisions.
  let starY=platform.mesh.position.y+.06+1.02;
  if(i%2===1){
   const next=platformMeshes[target.index+1];
   const previous=platformMeshes[target.index-1];
   const routeDirection=next?Math.sign(next.x-platform.x):(previous?Math.sign(platform.x-previous.x):1);
   const side=routeDirection===0?1:-routeDirection;
   const branchMaterial=mat(0x59452b,.95,.02);
   const branchTop=makeGrassMaterial();
   for(let step=0;step<2;step++){
    const distance=platform.w/2+(step===0?1.55:4.0);
    const x=platform.x+side*distance;
    const z=platform.z+(step===0?.45:-.65);
    const y=platform.mesh.position.y+.32*(step+1);
    const group=new THREE.Group();group.position.set(x,y,z);worldGroup.add(group);
    box(1.9,.45,1.9,branchMaterial,0,-.22,0,group);
    const turf=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9),branchTop);
    turf.rotation.x=-Math.PI/2;turf.position.y=.012;group.add(turf);
    for(let tuft=0;tuft<9;tuft++){
     const blade=new THREE.Mesh(new THREE.ConeGeometry(.035,.14,3),mat(tuft%2?0x68ad45:0x347c30,1,0));
     blade.position.set(-.78+(tuft%3)*.72,.09,-.72+Math.floor(tuft/3)*.72);group.add(blade);
    }
    bonusMeshes.push({mesh:group,x,y,z,w:1.9,d:1.9,moving:false,baseX:x});
    if(step===1){starX=x;starZ=z;starY=y+.06+1.02}
   }
  }
  const gem=new THREE.Mesh(starGeo,tokenMat);gem.position.set(starX,starY,starZ);gem.rotation.x=Math.PI/2;gem.castShadow=true;gem.visible=!claimedStars.has(levelIndex+':'+i);worldGroup.add(gem);starMeshes.push({mesh:gem,index:i,baseY:starY});
 });
 // Traditional dojo entrance: two shoji-style wooden doors slide apart as the ninja approaches.
 const finishZ=-l.length;
 const cedarMat=mat(0x684126,.82,.04),cedarLight=mat(0x9a6840,.78,.03),paperMat=new THREE.MeshStandardMaterial({color:0xf0e4c8,roughness:1,metalness:0}),latticeMat=mat(0x543722,.9,.02),stoneMat=mat(0x343b3e,.95,.02);
 box(6.8,.22,.75,stoneMat,0,.02,finishZ+.12);
 box(.28,3.65,.34,cedarMat,-3.12,1.82,finishZ);
 box(.28,3.65,.34,cedarMat,3.12,1.82,finishZ);
 box(6.55,.28,.42,cedarMat,0,3.58,finishZ);
 box(6.7,.12,.5,cedarLight,0,3.39,finishZ+.015);
 for(const side of [-1,1]){
  const door=new THREE.Group();door.position.set(side*1.5,.18,finishZ+.02);worldGroup.add(door);
  box(2.94,3.18,.13,cedarMat,0,1.58,0,door);
  box(2.72,2.94,.055,paperMat,0,1.58,.078,door);
  for(let x=-1.12;x<=1.121;x+=.56)box(.055,2.88,.045,latticeMat,x,1.58,.12,door);
  for(let y=.48;y<=2.681;y+=.55)box(2.68,.055,.045,latticeMat,0,y,.12,door);
  box(2.98,.12,.16,cedarLight,0,.08,.015,door);
  box(2.98,.12,.16,cedarLight,0,3.08,.015,door);
  const handleX=side<0?1.22:-1.22;
  box(.1,.28,.08,stoneMat,handleX,1.55,.17,door);
  doorMeshes.push({mesh:door,side,closedX:side*1.5,openX:side*3.12});
 }
 // Keep the checkpoint trigger, marker, and respawn point on the exact same solid platform.
 const checkpointPlatformData=l.platforms.reduce((best,p)=>!best||Math.abs(p[2]-l.checkpoint)<Math.abs(best[2]-l.checkpoint)?p:best,null);
 checkpointTargetX=checkpointPlatformData[0];
 checkpointTargetY=checkpointPlatformData[1]+.06;
 checkpointTargetZ=checkpointPlatformData[2];
 box(.12,2,.12,mat(0xffffff),checkpointTargetX- checkpointPlatformData[3]/2+.35,checkpointTargetY+1,checkpointTargetZ);
 box(.95,.5,.12,mat(0xffd16d),checkpointTargetX+.15,checkpointTargetY+1.7,checkpointTargetZ);
 checkpointZ=2;checkpointX=0;checkpointY=.06;collected.clear();starsEl.textContent='0 / 5';progressBar.style.width='0%';progressEl.textContent='0%'
 player={x:0,y:.06,z:2,vx:0,vy:0,vz:0,onGround:true,coyote:.13,jumpBuffer:0,airJumps:1,ridingPlatform:null};robot.position.set(0,.06,2)
 lookYaw=0;lookPitch=0;camera.position.set(0,4,9);camera.lookAt(0,1,-4)
}
function setupLookControls(){
 host.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;host.setPointerCapture?.(e.pointerId)});
 host.addEventListener('pointermove',e=>{if(lookPointer!==e.pointerId)return;const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;lastLookX=e.clientX;lastLookY=e.clientY;lookYaw-=dx*.006;lookPitch=THREE.MathUtils.clamp(lookPitch+dy*.004,-.45,.65)});
 const stopLook=e=>{if(lookPointer===e.pointerId)lookPointer=null};host.addEventListener('pointerup',stopLook);host.addEventListener('pointercancel',stopLook);host.addEventListener('lostpointercapture',stopLook);
}
function resize(){if(!renderer)return;const r=host.getBoundingClientRect();const w=Math.max(1,Math.floor(r.width)),h=Math.max(1,Math.floor(r.height));renderer.setSize(w,h,false);renderer.domElement.style.width=w+'px';renderer.domElement.style.height=h+'px';camera.aspect=w/h;camera.updateProjectionMatrix()}
function begin(){
 try{
  if(!renderer||!scene||!camera)throw new Error('The 3D course did not finish initializing. Refresh the page and try again.');
  resize();
  renderer.render(scene,camera);
  started=true;finished=false;paused=false;elapsed=0;pausedTotal=0;dashUntil=0;dashReadyAt=0;wallJumpReadyAt=0;startTime=performance.now();if(soundEnabled){try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(AudioCtx){audioContext??=new AudioCtx();audioContext.resume()}}catch{}}
  overlay.classList.add('hidden');finishOverlay.classList.add('hidden');$('pause-overlay').classList.add('hidden');$('pause').textContent='Ⅱ';statusEl.textContent='RUN IN PROGRESS';
  requestAnimationFrame(()=>{try{resize();renderer.render(scene,camera)}catch(error){showFatalError(error);started=false}});
 }catch(error){started=false;showFatalError(error)}
}
$('start').onclick=begin
function togglePause(){if(!started||finished)return;if(!paused){paused=true;pausedAt=performance.now();$('pause-overlay').classList.remove('hidden');$('pause').textContent='▶';statusEl.textContent='PAUSED'}else{paused=false;pausedTotal+=performance.now()-pausedAt;$('pause-overlay').classList.add('hidden');$('pause').textContent='Ⅱ';statusEl.textContent='RUN IN PROGRESS'}}
$('pause').onclick=togglePause;$('resume').onclick=togglePause;
function openUpgradeMenu(){resumeAfterUpgrade=started&&!finished&&!paused;if(resumeAfterUpgrade){paused=true;pausedAt=performance.now();$('pause').textContent='▶';statusEl.textContent='UPGRADING'}updateUpgradeUI();$('upgrade-overlay').classList.remove('hidden')}
function closeUpgradeMenu(){$('upgrade-overlay').classList.add('hidden');if(resumeAfterUpgrade&&started&&!finished){paused=false;pausedTotal+=performance.now()-pausedAt;$('pause').textContent='Ⅱ';statusEl.textContent='RUN IN PROGRESS'}resumeAfterUpgrade=false}
$('upgrades').onclick=openUpgradeMenu;$('close-upgrades').onclick=closeUpgradeMenu;
document.querySelectorAll('[data-upgrade]').forEach(button=>button.onclick=()=>{const key=button.dataset.upgrade,max=key==='extra'?2:5,cost=upgradeCost(key);if(upgrades[key]>=max||starBank<cost)return;starBank-=cost;upgrades[key]++;saveProgress();playSfx('checkpoint')});
$('restart').onclick=()=>{loadLevel(levelIndex);begin()}
$('next-level').onclick=()=>{if(levelIndex<levels.length-1){loadLevel(levelIndex+1);begin()}else{loadLevel(0);begin()}}
function jump(){if(started&&!finished&&!paused)player.jumpBuffer=.18}
function dash(){const now=performance.now();if(started&&!finished&&!paused&&now>=dashReadyAt){const duration=900+upgrades.dash*200,cooldown=Math.max(1750,3000-upgrades.dash*250),power=11.5+upgrades.dash*.9;dashUntil=now+duration;dashReadyAt=now+cooldown;player.vx+=-Math.sin(lookYaw)*power;player.vz+=-Math.cos(lookYaw)*power;statusEl.textContent='DASH BOOST!';playSfx('dash');say('Turbo boost!')}}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(!e.repeat&&k===' ')jump();if(!e.repeat&&(e.code==='ShiftLeft'||e.code==='ShiftRight'))dash();if(!e.repeat&&k==='escape')togglePause();keys[k]=true;if(k==='r')$('restart').click()})
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key.toLowerCase()===' '&&player.vy>2)player.vy*=.55})
document.querySelectorAll('.touch-btn').forEach(btn=>{const c=btn.dataset.control;const activePointers=new Set();const down=e=>{e.preventDefault();if(activePointers.has(e.pointerId))return;activePointers.add(e.pointerId);try{btn.setPointerCapture(e.pointerId)}catch{}btn.classList.add('pressed');if(c==='jump')jump();else if(c==='dash')dash();else touch[c]=true};const up=e=>{if(!activePointers.has(e.pointerId))return;e.preventDefault();activePointers.delete(e.pointerId);if(activePointers.size===0){btn.classList.remove('pressed');if(c!=='jump'&&c!=='dash')touch[c]=false}};btn.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,up))})
function say(s){/* Commentary is disabled. */}
let audioContext=null,soundEnabled=true;
function playSfx(kind){
 if(!soundEnabled)return;
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
  audioContext??=new AudioCtx();if(audioContext.state==='suspended')audioContext.resume();
  const now=audioContext.currentTime,master=audioContext.createGain();
  master.gain.setValueAtTime(.0001,now);master.gain.exponentialRampToValueAtTime(.12,now+.012);master.gain.exponentialRampToValueAtTime(.0001,now+.34);master.connect(audioContext.destination);
  const notes={jump:[420,620],double:[560,880],dash:[180,720],star:[740,1120],checkpoint:[420,640,900],launch:[180,360],hit:[260,120],finish:[520,780,1040]};
  (notes[kind]||[440]).forEach((freq,i)=>{const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=now+i*.075;osc.type=kind==='hit'?'sawtooth':'sine';osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(Math.max(60,freq*.72),t+.16);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(1/(i+1),t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+.19);osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+.2)});
 }catch(error){/* Audio is optional; gameplay must continue if unavailable. */}
}
$('sound').onclick=()=>{soundEnabled=!soundEnabled;$('sound').textContent=soundEnabled?'♫':'♪';$('sound').classList.toggle('muted',!soundEnabled);if(soundEnabled)playSfx('star')};
function respawn(){wallJumpReadyAt=0;player.x=checkpointX;player.y=checkpointY;player.z=checkpointZ;player.vx=0;player.vy=0;player.vz=0;player.onGround=true;player.coyote=.13;player.jumpBuffer=0;player.ridingPlatform=null;player.airJumps=1;dashUntil=0;dashReadyAt=0;say('Checkpoint respawned safely.')}
function update(dt){
 if(!started||finished||paused)return
 const now=performance.now();elapsed=now-startTime-pausedTotal
 const p=player,l=levels[levelIndex],wasOnGround=p.onGround,left=keys.a||keys.arrowleft||touch.left,right=keys.d||keys.arrowright||touch.right
 const steer=Number(right)-Number(left);
 // Movement is camera-relative: forward follows the view direction and steering follows camera-right.
 const forward=keys.w||keys.arrowup||touch.forward,reverse=keys.s||keys.arrowdown||touch.back;
 let moveForward=forward?1:reverse?-0.7:0,moveRight=steer;
 const inputLength=Math.hypot(moveForward,moveRight);
 if(inputLength>1){moveForward/=inputLength;moveRight/=inputLength}
 const moveSpeed=now<dashUntil?11.5+upgrades.dash*.9:5.1*(1+upgrades.speed*.07);
 const strafeSpeed=5.2*(1+upgrades.speed*.05);
 const targetVx=moveRight*strafeSpeed*Math.cos(lookYaw)-moveForward*moveSpeed*Math.sin(lookYaw);
 const targetVz=-moveRight*strafeSpeed*Math.sin(lookYaw)-moveForward*moveSpeed*Math.cos(lookYaw);
 p.vx=THREE.MathUtils.damp(p.vx,targetVx,moveRight||moveForward?8:5,dt);
 p.vz=THREE.MathUtils.damp(p.vz,targetVz,moveRight||moveForward?8:10,dt);
 // Update moving platforms before physics so collisions and rider carry use their current positions.
 movingMeshes.forEach(m=>{const oldX=m.mesh.position.x;m.mesh.position.x=m.baseX+Math.sin(performance.now()/1000*m.speed+m.phase)*m.range;m.lastX=oldX});
 if(p.ridingPlatform?.moving&&Number.isFinite(p.ridingPlatform.lastX))p.x+=p.ridingPlatform.mesh.position.x-p.ridingPlatform.lastX
 if(p.onGround)p.coyote=.13;else p.coyote=Math.max(0,p.coyote-dt)
 p.jumpBuffer=Math.max(0,p.jumpBuffer-dt)
 let wallContact=null;for(const wall of wallMeshes){if(Math.abs(p.x-wall.x)<1.7&&Math.abs(p.z-wall.z)<wall.len/2+.6&&p.y>wall.y-.3&&p.y<wall.y+wall.h-.15){wallContact={side:wall.launchSide};break}}
 if(p.jumpBuffer>0&&wallContact&&now>=wallJumpReadyAt){p.vy=10.2*(1+upgrades.jump*.09);p.vx=wallContact.side*10.5;p.vz=-9.2;p.onGround=false;p.coyote=0;p.airJumps=1+upgrades.extra;p.jumpBuffer=0;wallJumpReadyAt=now+350;statusEl.textContent='WALL JUMP!'}else if(p.jumpBuffer>0&&p.coyote>0){p.vy=8.3*(1+upgrades.jump*.09);p.onGround=false;p.coyote=0;p.airJumps=1+upgrades.extra;p.jumpBuffer=0;playSfx('jump')}else if(p.jumpBuffer>0&&p.airJumps>0){p.vy=7.1*(1+upgrades.jump*.09);p.airJumps--;p.jumpBuffer=0;playSfx('double');say('Midair jump!')}
 p.vy-=20*dt
 const oldX=p.x,oldY=p.y,oldZ=p.z;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.x=THREE.MathUtils.clamp(p.x,-16.5,16.5)
 // Keep the player beside a wall while airborne so a wall jump can be triggered reliably.
 for(const wall of wallMeshes){if(Math.abs(p.z-wall.z)<wall.len/2+.6&&p.y>wall.y-.3&&p.y<wall.y+wall.h-.15&&Math.abs(p.x-wall.x)<.72){const side=p.x<wall.x?-1:1;p.x=wall.x+side*.72;if(p.vx*side<0)p.vx=0;break}}
 // Solid platform collision: land on tops, block undersides, and stop the player at platform sides.
 const all=[...platformMeshes,...bonusMeshes,...movingMeshes];p.onGround=false;let landedOn=null;const bodyH=1.75,bodyR=.3;
 for(const plat of all){const m=plat.mesh,top=m.position.y+.06,bottom=m.position.y-.39,dx=p.x-m.position.x,dz=p.z-m.position.z,overX=Math.abs(dx)<plat.w/2+bodyR,overZ=Math.abs(dz)<plat.d/2+bodyR;
  if(overX&&overZ&&p.vy<=0&&oldY>=top-.16&&p.y<=top){p.y=top;p.vy=0;p.onGround=true;landedOn=plat;continue}
  if(overX&&overZ&&p.vy>0&&oldY+bodyH<=bottom+.12&&p.y+bodyH>=bottom){p.y=bottom-bodyH;p.vy=0;continue}
  const vertical=p.y<top-.02&&p.y+bodyH>bottom+.02;if(!vertical)continue;
  if(overX&&overZ){const xEntry=Math.abs(oldX-m.position.x)-plat.w/2,zEntry=Math.abs(oldZ-m.position.z)-plat.d/2;
   if(xEntry>zEntry){const side=oldX<m.position.x?-1:1;p.x=m.position.x+side*(plat.w/2+bodyR);if(p.vx*side<0)p.vx=0}
   else{const side=oldZ<m.position.z?-1:1;p.z=m.position.z+side*(plat.d/2+bodyR);if(p.vz*side<0)p.vz=0}
  }
 }
 // Refresh the midair jump whenever the ninja lands, so stepping off an edge always leaves a recovery jump.
 if(landedOn){p.airJumps=1+upgrades.extra;if(!wasOnGround)playSfx('jump')}
 p.ridingPlatform=landedOn
 // Every training obstacle launches the ninja on contact; spike/lava hazards remain separate.
 for(const obstacle of obstacleMeshes){
  if(obstacle.arm)obstacle.arm.rotation.y=performance.now()/1000*(obstacle.type==='spinner'?1.35:1.9)+obstacle.phase;
  const dx=p.x-obstacle.x,dz=p.z-obstacle.z;
  if(now<obstacleLaunchReadyAt)continue;
  let hit=false,launchX=0,launchZ=0;
  if(obstacle.type==='spinner'){
   const armY=obstacle.y+obstacle.height;
   // Only collide while the ninja's body overlaps the beam's actual height.
   if(p.y>armY+1.05||p.y+1.75<armY-.2)continue;
   const angle=obstacle.arm.rotation.y;
   const along=dx*Math.cos(angle)+dz*Math.sin(angle);
   const across=-dx*Math.sin(angle)+dz*Math.cos(angle);
   const crossAlong=dx*Math.cos(angle+Math.PI/2)+dz*Math.sin(angle+Math.PI/2);
   const crossAcross=-dx*Math.sin(angle+Math.PI/2)+dz*Math.cos(angle+Math.PI/2);
   const playerRadius=.43,halfBeam=obstacle.depth/2;
   const hitMain=Math.abs(along)<obstacle.width/2+playerRadius&&Math.abs(across)<halfBeam+playerRadius;
   const hitCross=Math.abs(crossAlong)<obstacle.width/2+playerRadius&&Math.abs(crossAcross)<halfBeam+playerRadius;
   hit=hitMain||hitCross;
   if(hit){
    // Preserve the spinner's tangential launch direction.
    launchX=dz;launchZ=-dx;
   }
  }else if(obstacle.type==='slalom'){
   for(const side of [-1,1]){
    const postX=obstacle.x+side*Math.min(.62,obstacle.width*.35);
    if(Math.hypot(p.x-postX,p.z-obstacle.z)<.58&&p.y<obstacle.y+obstacle.height+.25){
     hit=true;
     launchX=p.x-postX;launchZ=p.z-obstacle.z;
     break;
    }
   }
  }else if(obstacle.type==='hurdle'){
   if(Math.abs(dz)<.78&&Math.abs(dx)<obstacle.width/2+.48&&p.y<obstacle.y+obstacle.height+.35){
    hit=true;
    // Kick away from the hurdle face in the direction the player struck it.
    launchX=Math.abs(dx)>.12?Math.sign(dx): -Math.sign(p.vx||1);
    launchZ=Math.abs(dz)>.12?Math.sign(dz): -Math.sign(p.vz||1);
   }
  }else{
   if(Math.abs(dz)>.72||Math.abs(dx)>obstacle.width/2+.48)continue;
   const angle=obstacle.arm.rotation.y;
   const along=dx*Math.cos(angle)+dz*Math.sin(angle);
   const across=-dx*Math.sin(angle)+dz*Math.cos(angle);
   if(Math.abs(along)<obstacle.width/2+.38&&Math.abs(across)<.58&&p.y<obstacle.y+obstacle.height+.35){
    hit=true;
    // A moving sweeper kicks in its direction of travel at the contact point.
    launchX=dz;launchZ=-dx;
   }
  }
  if(hit){
   if(Math.hypot(launchX,launchZ)<.001){
    launchX=-p.vx;launchZ=-p.vz;
   }
   const launchLength=Math.hypot(launchX,launchZ)||1;
   launchX/=launchLength;launchZ/=launchLength;
   p.vx=launchX*14;
   p.vz=launchZ*14;
   p.vy=11.5;p.onGround=false;p.ridingPlatform=null;p.coyote=0;
   obstacleLaunchReadyAt=now+850;playSfx('launch');
   statusEl.textContent=obstacle.type.toUpperCase()+' LAUNCH!';
   break;
  }
 }
 const lavaHit=lavaMeshes.find(v=>Math.abs(p.x-v.x)<v.w/2+.22&&Math.abs(p.z-v.z)<v.d/2+.22&&Math.abs(p.y-v.top)<.48);
 if(lavaHit){respawn();playSfx('hit');statusEl.textContent='LAVA! BACK TO CHECKPOINT'}
 if(p.y< -7)respawn()
 const checkpointPlatform=platformMeshes.find(q=>Math.abs(q.z-checkpointTargetZ)<.01&&Math.abs(q.x-checkpointTargetX)<.01);
 if(checkpointZ===2&&p.onGround&&checkpointPlatform&&p.ridingPlatform===checkpointPlatform){checkpointZ=checkpointTargetZ;checkpointX=checkpointTargetX;checkpointY=checkpointPlatform.mesh.position.y+.06;statusEl.textContent='CHECKPOINT SAVED';playSfx('checkpoint');say('Checkpoint activated.')}
 for(const s of starMeshes){if(collected.has(s.index))continue;if(Math.hypot(p.x-s.mesh.position.x,p.y+1-s.mesh.position.y,p.z-s.mesh.position.z)<1){collected.add(s.index);s.mesh.visible=false;const starId=levelIndex+':'+s.index;if(!claimedStars.has(starId)){claimedStars.add(starId);starBank+=1+upgrades.fortune;saveProgress()}playSfx('star');say('Energy star collected!')}}
 if(p.z< -l.length){playSfx('finish');completeLevel()}
 // Open the dojo shoji doors smoothly when the player reaches the final approach.
 const distanceToFinish=l.length+p.z;
 const doorApproach=THREE.MathUtils.clamp((12-distanceToFinish)/8,0,1);
 const doorOpen=doorApproach*doorApproach*(3-2*doorApproach);
 doorMeshes.forEach(door=>{const targetX=THREE.MathUtils.lerp(door.closedX,door.openX,doorOpen);door.mesh.position.x=THREE.MathUtils.damp(door.mesh.position.x,targetX,5.5,dt)});
 // Moving platforms were updated before player physics.
 robot.position.set(p.x,p.y,p.z);
 const run=started&&!finished?Math.min(1,Math.hypot(p.vx,p.vz)/5):0;
 const movingForward=(-p.vx*Math.sin(lookYaw)-p.vz*Math.cos(lookYaw))>.25,airborne=!p.onGround;
 const stride=Math.sin(performance.now()/1000*(movingForward?11:8));
 // Face the camera's look direction, while preserving a subtle steering lean.
 const facingYaw=lookYaw+steer*.22;
 robot.rotation.y+=Math.atan2(Math.sin(facingYaw-robot.rotation.y),Math.cos(facingYaw-robot.rotation.y))*Math.min(1,dt*9);
 // Lean into a sprint, crouch slightly while moving, and tuck into jumps.
 robot.rotation.x=THREE.MathUtils.damp(robot.rotation.x,airborne?-.12:movingForward?-.09*run:0,9,dt);
 robot.rotation.z=THREE.MathUtils.damp(robot.rotation.z,-steer*.12,8,dt);
 robotParts.forEach(part=>{
  if(part.type==='leg')part.mesh.rotation.x=airborne?(.45*part.side):stride*.72*run*part.side;
  else part.mesh.rotation.x=airborne?(-.95):-.25-stride*.58*run*part.side;
  part.mesh.rotation.z=part.type==='arm'?part.side*(airborne?.12:.04):0;
 });
 robot.position.y+=p.onGround?Math.abs(Math.sin(performance.now()/1000*11))*.045*run:0;
 starMeshes.forEach(s=>{if(s.mesh.visible){s.mesh.rotation.y+=dt*1.8;s.mesh.rotation.x+=dt*.7;s.mesh.position.y=s.baseY+Math.sin(performance.now()/500+s.index)*.12}})
 lavaMeshes.forEach(v=>{const pulse=.85+Math.sin(performance.now()/260+v.phase)*.22;v.surface.material.emissiveIntensity=1.15*pulse;v.spikes.forEach((spike,i)=>{spike.material.emissiveIntensity=1.55*pulse;spike.scale.y=1+Math.sin(performance.now()/310+v.phase+i*.7)*.08})})
 // Orbit the camera around the ninja: keep the player as the fixed pivot and rotate only the camera offset.
  const focus=new THREE.Vector3(p.x,p.y+1.05,p.z);
  const offset=cameraOffset.clone().applyEuler(new THREE.Euler(lookPitch,lookYaw,0,'YXZ'));
  const target=focus.clone().add(offset);
  camera.position.lerp(target,1-Math.exp(-5.2*dt));
  camera.lookAt(focus)
 if(now>=dashUntil&&(statusEl.textContent==='DASH BOOST!'||statusEl.textContent==='WALL JUMP!'))statusEl.textContent='RUN IN PROGRESS';const dashLeft=Math.max(0,dashReadyAt-now);const dashBtn=document.querySelector('.dash-btn');if(dashBtn){dashBtn.classList.toggle('charging',dashLeft>0);dashBtn.textContent=dashLeft>0?Math.ceil(dashLeft/1000)+'s':'DASH'}const progress=Math.min(100,Math.max(0,Math.floor((2-p.z)/l.length*100)));progressEl.textContent=progress+'%';progressBar.style.width=progress+'%';timerEl.textContent=formatTime(elapsed);starsEl.textContent=collected.size+' / 5'
}
function completeLevel(){finished=true;statusEl.textContent='COURSE COMPLETE';if(!best||elapsed<best){best=elapsed;safeStorageSet('roborun-3d-best',String(best));bestEl.textContent=formatTime(best)}$('finish-label').textContent=levelIndex===levels.length-1?'TOUR COMPLETE':'COURSE COMPLETE';$('finish-stats').textContent='TIME '+formatTime(elapsed)+' • '+collected.size+'/5 ENERGY STARS'+(best&&elapsed===best?' • NEW BEST!':'');$('next-level').textContent=levelIndex===levels.length-1?'PLAY TOUR AGAIN ↻':'NEXT COURSE →';finishOverlay.classList.remove('hidden');say(levelIndex===levels.length-1?'Pip: “Three courses cleared! I am officially impressed and slightly dizzy.”':'Bolt: “Finish gate! Another course conquered. Pip, take notes.”')}
function showFatalError(error){
 const target=$('game-host')||app;
 if(!target)return;
 let panel=document.getElementById('runtime-error');
 if(!panel){panel=document.createElement('div');panel.id='runtime-error';panel.style.cssText='position:absolute;z-index:20;inset:12px;display:flex;align-items:center;justify-content:center;padding:24px;background:#081522ee;color:#f4f8fa;border:1px solid #ef987f;border-radius:12px;font:14px/1.6 system-ui,sans-serif;white-space:pre-wrap;overflow:auto';target.appendChild(panel)}
 const message=error?.stack||error?.message||String(error);
 panel.textContent='ROBO RUN COULD NOT START\n\n'+message+'\n\nTry refreshing the page. If this continues, send this error message to support.';
 console.error('Robo Run runtime error:',error);
}
window.addEventListener('error',event=>showFatalError(event.error||event.message));
window.addEventListener('unhandledrejection',event=>showFatalError(event.reason));
function animate(){requestAnimationFrame(animate);try{const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera)}catch(error){showFatalError(error);started=false;paused=true}}
try{
 if(!window.WebGLRenderingContext){throw new Error('WebGL is not available in this browser. Enable hardware acceleration or try a supported browser.')}
 init();setupLookControls();
}catch(error){showFatalError(error)}
