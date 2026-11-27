import * as THREE from '../vendor/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fb3c1);
scene.fog = new THREE.Fog(0x8fb3c1, 40, 90);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 150);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.querySelector('#game').append(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8f4ff, 0x35412f, 2.2));
const sun = new THREE.DirectionalLight(0xfff5db, 2.6); sun.position.set(-20, 36, 15); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-35; sun.shadow.camera.right=35; sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35; scene.add(sun);

const M = (color, rough=.7, metal=0) => new THREE.MeshStandardMaterial({color, roughness:rough, metalness:metal});
const geo = (w,h,d,material, x=0,y=h/2,z=0) => { const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; scene.add(o); return o; };
function label(text, bg='#102b37', fg='#ffffff', w=512, h=160) {
  const c=document.createElement('canvas'); c.width=w;c.height=h; const x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle='#f4b824';x.lineWidth=12;x.strokeRect(6,6,w-12,h-12);x.fillStyle=fg;x.font=`700 ${h*.55}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+4);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c), transparent:true})); s.scale.set(5,h/w*5,1); return s;
}

// Hall: floor, walls, roof beams and safety markings.
geo(38,.22,66,M(0x59656a,.95),0,0,-1);
geo(38,7,.45,M(0xe8ece8),0,3.5,32); geo(.45,7,66,M(0xe8ece8),-19,3.5,-1); geo(.45,7,66,M(0xe8ece8),19,3.5,-1);
for(let z=-27; z<=28; z+=11){ geo(37.4,.02,.12,M(0xf1b72b),0,.13,z); }
for(let x=-16;x<=16;x+=8) { geo(.55,7,.55,M(0x384852,.5,.4),x,3.5,30); const beam=geo(37,.35,.35,M(0x384852,.5,.4),0,6.5,30); }
// Daylight roof panels
for(let z=-22;z<=22;z+=11) geo(35,.08,7,M(0xcfe8ea,.35),0,7,z);

const rows=[{letter:'A',x:-10},{letter:'B',x:0},{letter:'C',x:10}];
const slots=[18,9,0,-9,-18]; const spots=[]; const staticObstacles=[];
function addFloorMark(text,x,z) {
  const c=document.createElement('canvas'); c.width=512;c.height=160; const ctx=c.getContext('2d');
  ctx.fillStyle='#f5f7ed';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#e7a91e';ctx.lineWidth=14;ctx.strokeRect(7,7,c.width-14,c.height-14);
  ctx.fillStyle='#16232a';ctx.font='700 86px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,c.width/2,c.height/2+3);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  const mark=new THREE.Mesh(new THREE.PlaneGeometry(3.15,.98),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
  mark.rotation.x=-Math.PI/2;mark.position.set(x,.145,z);scene.add(mark);return mark;
}
function pallet(color=0x9d6636) {
  const g=new THREE.Group(),wood=M(color,.9),cargo=M(0x418b98,.7),strap=M(0x263d3c),paper=M(0xe9e6c9);
  function part(w,h,d,mat,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=true;g.add(o);}
  for(const x of [-.95,0,.95]) part(.24,.18,1.55,wood,x,.18,0);
  for(const z of [-.63,-.32,0,.32,.63]) part(2.5,.12,.24,wood,0,.32,z);
  part(2.22,.85,1.42,cargo,0,.81,0);
  for(const x of [-.7,.7]) {part(.055,.87,1.44,strap,x,.82,0);part(.07,.03,1.46,strap,x,1.25,0);}
  part(.52,.28,.02,paper,.48,.93,.72);
  return g;
}
rows.forEach(({letter,x})=>{
  const sign=label(`RAD ${letter}`,'#163949','#ffffff',620,180);sign.position.set(x,5.35,25.5);scene.add(sign);
  // narrow uprights suggest racking while leaving travel space
  for(const z of slots){
    const id=`${letter}-${String(slots.indexOf(z)+1).padStart(2,'0')}`; addFloorMark(id,x,z-2.05);
    const left=geo(.18,3.3,.18,M(0xf0a928,.55,.2),x-1.9,1.65,z); const right=geo(.18,3.3,.18,M(0xf0a928,.55,.2),x+1.9,1.65,z); staticObstacles.push(left,right);
    const stack=[]; for(let level=0;level<3;level++){const p=pallet();p.position.set(x,level*1.42,z);scene.add(p);stack.push(p);} spots.push({id,row:letter,x,z,stack});
  }
});
// Loading ramp and trailer
geo(14,.05,9,M(0x3d474d),0,.13,-27); geo(14,.03,.18,M(0xf4b824),0,.17,-22.6);
geo(6.4,.08,9.5,M(0x64747a),0,.14,-33.75);
const cameraWalls=[];
cameraWalls.push(geo(.25,4,9.5,M(0xe6ece8),-3.2,2,-33.75),geo(.25,4,9.5,M(0xe6ece8),3.2,2,-33.75),geo(6.4,4,.25,M(0xe6ece8),0,2,-38.5));
const roof=geo(6.5,.15,9.5,M(0xe6ece8),0,4.1,-33.75);roof.material.transparent=true;roof.material.opacity=.22;roof.material.depthWrite=false;
geo(2.5,2.4,4,M(0xe84c3d,.6,.1),0,1.2,-40.6);
for(const x of [-3.15,3.15]){geo(.3,4,.3,M(0x34434b),x,2,-29);geo(.45,.4,.18,M(0xd43728),x,.35,-28.85);}
geo(6.6,.25,.35,M(0x2d383c),0,.16,-28.8);
for(const x of [-5.8,5.8]) geo(.35,.25,7,M(0x20292d),x,.3,-26);
const targets=[]; [-37.45,-35.78,-34.11,-32.44].forEach((z,i)=>{const x=0;const mark=addFloorMark(`T-${i+1}`,x,z);mark.scale.set(.7,.75,1);mark.position.y=.20; targets.push({id:`T-${i+1}`,x,z,occupied:false});});
const rampSign=label('NAKLADACIA RAMPA','#163949','#fff',780,160);rampSign.position.set(0,5.2,-29.35);scene.add(rampSign);

// Operator and electric pallet truck (the root is its collision centre).
const player=new THREE.Group(); player.position.set(-14,0,25); scene.add(player);
const truck=new THREE.Group(); player.add(truck);
const dark=M(0x202b30,.5,.5), yellow=M(0xf2af22,.55,.2), skin=M(0xf1bb94), vest=M(0xff9d16);
function truckBox(w,h,d,mat,x,y,z,parent=truck){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
truckBox(1.8,.55,2.4,dark,0,.43,0);truckBox(1.8,.85,.85,yellow,0,1,.78);
for(const x of [-.9,.9]) for(const z of [-.7,.75]) {const wh=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.25,16),dark);wh.rotation.z=Math.PI/2;wh.position.set(x,.4,z);truck.add(wh);}
for(const x of [-.75,.75]){for(const z of [-.6,.9])truckBox(.12,2.2,.12,dark,x,1.8,z);truckBox(.17,3.9,.2,dark,x,2,-1.18);}
truckBox(1.7,.18,1.7,dark,0,2.95,.15);truckBox(1.65,.15,.22,dark,0,3.85,-1.18);
truckBox(.65,.17,.6,dark,0,1.2,.3);truckBox(.65,.75,.15,dark,0,1.55,.57);truckBox(.1,.5,.1,dark,0,1.55,-.45);
const wheel=new THREE.Mesh(new THREE.TorusGeometry(.23,.04,8,16),dark);wheel.position.set(0,1.83,-.48);wheel.rotation.x=.65;truck.add(wheel);
const beacon=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),M(0xffb400));beacon.position.set(.62,3.12,.75);truck.add(beacon);
for(const x of [-.72,.72]){truckBox(.24,.2,.08,M(0xffeead),x,.92,-1.23);for(const z of [-.7,.75]){const hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.27,16),M(0x9ea8a7,.4,.6));hub.rotation.z=Math.PI/2;hub.position.set(x>0?.96:-.96,.4,z);truck.add(hub);}}
const forkLift=new THREE.Group();truck.add(forkLift);let forkHeight=0;
truckBox(1.3,.32,.18,dark,0,.3,-1.26,forkLift);
for(const x of [-.36,.36]) truckBox(.22,.13,2.2,M(0x6c7880,.45,.6),x,.18,-2.05,forkLift);
const person=new THREE.Group();person.position.set(0,.55,.55);truck.add(person); const torso=new THREE.Mesh(new THREE.BoxGeometry(.65,.85,.38),vest);torso.position.y=.65;person.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.26,16,12),skin);head.position.y=1.33;person.add(head); const handle=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.4,10),dark);handle.rotation.x=.7;handle.position.set(0,.78,-.72);truck.add(handle);

let carrying=null, taskIndex=0, job=null, balance=0, taskStart=performance.now(); const delivered=[];
const jobText=document.querySelector('#job-text'), status=document.querySelector('#status'), count=document.querySelector('#job-count');
function current(){return job;}
function choose(list){return list[Math.floor(Math.random()*list.length)];}
function newJob(){
  if(targets.every(t=>t.occupied)){balance+=30;document.querySelector('#balance').textContent=`${balance} €`;document.querySelector('#last-reward').textContent='Posledný kamión: +30 €';for(const p of delivered) scene.remove(p);delivered.length=0;targets.forEach(t=>t.occupied=false);showAward();}
  if(spots.every(s=>s.stack.length===0)){for(const s of spots){for(let i=0;i<3;i++){const p=pallet();p.position.set(s.x,i*1.42,s.z);scene.add(p);s.stack.push(p);}}}
  job=[choose(spots.filter(s=>s.stack.length)),targets.find(t=>!t.occupied)];taskStart=performance.now();refresh();
}
const pickupRing=new THREE.Mesh(new THREE.RingGeometry(1.55,1.72,32),new THREE.MeshBasicMaterial({color:0x48f1d4,side:THREE.DoubleSide,transparent:true,opacity:.9}));pickupRing.rotation.x=-Math.PI/2;pickupRing.position.y=.16;scene.add(pickupRing);
const targetRing=new THREE.Mesh(new THREE.RingGeometry(1.45,1.7,40),new THREE.MeshBasicMaterial({color:0xffd327,side:THREE.DoubleSide,transparent:true,opacity:.95}));targetRing.rotation.x=-Math.PI/2;targetRing.position.y=.22;scene.add(targetRing);
function refresh(){const [p,t]=current();jobText.innerHTML=`VYZDVIHNÚŤ: <strong>RAD ${p.row} — ${p.id}</strong><br>→ NALOŽIŤ: <strong>${t.id}</strong>`;count.textContent=`ÚLOHA ${String(taskIndex+1).padStart(2,'0')}`;document.querySelector('#progress').textContent=`${targets.filter(t=>t.occupied).length} / ${targets.length}`;status.textContent=`BEZ PALETY • ${p.id}: ${p.stack.length} ks. Príďte k palete.`;pickupRing.position.set(p.x,.16,p.z);pickupRing.visible=true;targetRing.position.set(t.x,.22,t.z);targetRing.visible=false;}
function toast(msg){const e=document.querySelector('#toast');e.textContent=msg;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2200);}
let awardTimeout;
function showAward(){const e=document.querySelector('#truck-complete');e.classList.add('show');clearTimeout(awardTimeout);awardTimeout=setTimeout(()=>e.classList.remove('show'),3000);}
newJob();

const keys={}; addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e'&&!e.repeat) interact();});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const dist=(x,z)=>Math.hypot(player.position.x-x,player.position.z-z);
function palletPosition(spot){return new THREE.Vector3(spot.x,0,spot.z);}
function pickupCheck(spot){
  const p=palletPosition(spot), forward=new THREE.Vector3(-Math.sin(heading),0,-Math.cos(heading));
  const fork=new THREE.Vector3(player.position.x,0,player.position.z).addScaledVector(forward,2.05);
  const toPallet=new THREE.Vector3(p.x-player.position.x,0,p.z-player.position.z); const centreDistance=toPallet.length();
  return { near:fork.distanceTo(new THREE.Vector3(p.x,0,p.z))<1.15 && centreDistance<3.45, aligned:centreDistance>0 && forward.dot(toPallet.normalize())>.62 };
}
function interact(){ const [spot,target]=current();
  if(!carrying){const check=pickupCheck(spot);const required=(spot.stack.length-1)*1.42;if(check.near&&check.aligned){if(forkHeight<required-.25){toast('NAJPRV ODOBERTE VRCHNÚ PALETU — ZDVIHNITE VIDLY');return;}if(Math.abs(forkHeight-required)>.25){toast(`NASTAVTE VIDLY NA ${required.toFixed(2)} M`);return;}carrying=spot.stack.pop();forkLift.add(carrying);carrying.position.set(0,0,-2.05);carrying.rotation.set(0,0,0);pickupRing.visible=false;targetRing.visible=true;status.textContent=`NA VIDLICIACH • ${spot.id}. Dovezte na ${target.id}.`;toast('PALETA ZDVIHNUTÁ');} else if(check.near) toast('NATOČTE VIDLY PRIAMO K PALETE'); else toast(`PRIBLÍŽTE SA K PALETE ${spot.id}`);}
  else {const load=new THREE.Vector3();carrying.getWorldPosition(load);if(Math.hypot(load.x-target.x,load.z-target.z)<.65){if(forkHeight>.3){toast('SPUSTITE VIDLY PRED ULOŽENÍM');return;}if(dist(target.x,target.z)<1.85){toast('MALIČKO CÚVNITE PRED ULOŽENÍM');return;}scene.attach(carrying);carrying.position.set(target.x,.2,target.z);carrying.rotation.set(0,0,0);delivered.push(carrying);target.occupied=true;carrying=null;taskIndex++;if(!targets.every(t=>t.occupied))toast('PALETA NALOŽENÁ');newJob();} else toast(`VIDLY S PALETOU PRIBLÍŽTE K ${target.id}`);}
}
function blocked(x,z){
  if(x<-17.2||x>17.2||z<-37.4||z>30.4) return true;
  for(const o of staticObstacles) if(Math.hypot(x-o.position.x,z-o.position.z)<.82) return true;
  // Every pallet remains a solid obstacle until it is safely held on the forks.
  for(const spot of spots){if(!spot.stack.length) continue;const p=palletPosition(spot);if(Math.hypot(x-p.x,z-p.z)<2.04) return true;}
  for(const p of delivered){if(Math.abs(x-p.position.x)<1.35 && Math.abs(z-p.position.z)<1.68) return true;}
  if(z<-29 && (x<-2.15||x>2.15)) return true;
  return false;
}
// Oriented pallet footprint against rectangular obstacles, with vertical separation.
function loadOverlap(x,z,angle,height){
  if(!carrying)return 0;
  const c=Math.cos(angle),s=Math.sin(angle),cx=x-2.05*s,cz=z-2.05*c;
  const axes=[[c,-s],[s,c],[1,0],[0,1]],low=height+.09,high=height+1.27;
  const obstacles=[
    {x:-19,z:-1,hx:.225,hz:33,low:0,high:7},{x:19,z:-1,hx:.225,hz:33,low:0,high:7},{x:0,z:32,hx:19,hz:.225,low:0,high:7},
    {x:-3.2,z:-33.75,hx:.125,hz:4.75,low:0,high:4},{x:3.2,z:-33.75,hx:.125,hz:4.75,low:0,high:4},{x:0,z:-38.5,hx:3.2,hz:.125,low:0,high:4},
    ...staticObstacles.map(o=>({x:o.position.x,z:o.position.z,hx:.09,hz:.09,low:0,high:3.3})),
    ...spots.filter(p=>p.stack.length).map(p=>({x:p.x,z:p.z,hx:1.25,hz:.825,low:.09,high:(p.stack.length-1)*1.42+1.27})),
    ...delivered.map(p=>({x:p.position.x,z:p.position.z,hx:1.25,hz:.825,low:.29,high:1.47}))
  ];
  let total=0;for(const o of obstacles){if(high<=o.low+.005||low>=o.high-.005)continue;let depth=Infinity;for(const [ax,az] of axes){const d=Math.abs((cx-o.x)*ax+(cz-o.z)*az);const a=1.25*Math.abs(c*ax-s*az)+.825*Math.abs(s*ax+c*az);const b=o.hx*Math.abs(ax)+o.hz*Math.abs(az);depth=Math.min(depth,a+b-d);}if(depth>.005)total+=depth;}
  return total;
}
function loadMoveAllowed(x,z,angle,height){const before=loadOverlap(player.position.x,player.position.z,heading,forkHeight);const after=loadOverlap(x,z,angle,height);return after<.005||after<before-.00001;}
let cameraYaw=0,cameraPitch=.42,dragging=false,mouseX=0,mouseY=0;
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0||e.button===2){dragging=true;mouseX=e.clientX;mouseY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);}});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;cameraYaw-=(e.clientX-mouseX)*.007;cameraPitch=THREE.MathUtils.clamp(cameraPitch+(e.clientY-mouseY)*.005,-.1,.9);mouseX=e.clientX;mouseY=e.clientY;});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
function cameraPosition(){
  const angle=heading+cameraYaw, distance=6.3;const focus=new THREE.Vector3(player.position.x,1.6,player.position.z);
  const desired=new THREE.Vector3(player.position.x+Math.sin(angle)*distance*Math.cos(cameraPitch),1.6+distance*Math.sin(cameraPitch),player.position.z+Math.cos(angle)*distance*Math.cos(cameraPitch));
  desired.x=THREE.MathUtils.clamp(desired.x,-18.3,18.3);desired.z=THREE.MathUtils.clamp(desired.z,-38.1,31.4);desired.y=Math.max(.7,desired.y);
  const ray=new THREE.Raycaster(focus,desired.clone().sub(focus).normalize(),0,focus.distanceTo(desired));const hits=ray.intersectObjects([...cameraWalls,...staticObstacles]);if(hits.length)desired.copy(focus).addScaledVector(ray.ray.direction,Math.max(.5,hits[0].distance-.25));
  // If a post is behind the driver, pull the camera toward the player instead of allowing it through the post.
  for(const o of staticObstacles){const dx=desired.x-o.position.x,dz=desired.z-o.position.z;if(dx*dx+dz*dz<1.1*1.1) desired.lerp(new THREE.Vector3(player.position.x,5.15,player.position.z),.5);}
  return desired;
}
let heading=0,last=performance.now();
function loop(now){ const dt=Math.min(.04,(now-last)/1000);last=now; const turn=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);const nextHeading=heading-turn*2.25*dt;if(loadMoveAllowed(player.position.x,player.position.z,nextHeading,forkHeight))heading=nextHeading;player.rotation.y=heading; const drive=(keys.w||keys.arrowup?1:0)+(keys.s||keys.arrowdown?-1:0); if(drive){const speed=carrying?4.0:5.2;const nx=player.position.x-Math.sin(heading)*drive*speed*dt,nz=player.position.z-Math.cos(heading)*drive*speed*dt;if(!blocked(nx,nz)&&loadMoveAllowed(nx,nz,heading,forkHeight)){player.position.x=nx;player.position.z=nz;}}
  const nextHeight=THREE.MathUtils.clamp(forkHeight+((keys.u?1:0)-(keys.j?1:0))*1.4*dt,0,3.1);if(loadMoveAllowed(player.position.x,player.position.z,heading,nextHeight))forkHeight=nextHeight;forkLift.position.y=forkHeight;document.querySelector('#lift').textContent=`${forkHeight.toFixed(2)} m`;const seconds=Math.floor((now-taskStart)/1000);document.querySelector('#timer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  if(!carrying){const check=pickupCheck(current()[0]);const needed=(current()[0].stack.length-1)*1.42;if(check.near&&check.aligned) status.textContent=Math.abs(forkHeight-needed)<.25?'PALETA JE PRIPRAVENÁ — STLAČTE E.':`VRCHNÁ PALETA: nastavte vidly na ${needed.toFixed(2)} m (U/J).`;else if(check.near) status.textContent='STE PRI PALETE — NATOČTE VIDLY PRIAMO K NEJ.';else status.textContent=`BEZ PALETY • ${current()[0].id}: ${current()[0].stack.length} ks. Príďte k palete.`;}
  const ideal=cameraPosition();camera.position.lerp(ideal,1-Math.exp(-8*dt));const look=new THREE.Vector3(player.position.x-Math.sin(heading)*1.45,1.25,player.position.z-Math.cos(heading)*1.45);camera.lookAt(look);renderer.render(scene,camera);requestAnimationFrame(loop); }
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
renderer.render(scene,camera);
window.dispatchEvent(new Event('warehouse-ready'));
requestAnimationFrame(loop);
