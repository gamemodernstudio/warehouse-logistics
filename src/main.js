import * as THREE from '../vendor/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fb3c1);
scene.fog = new THREE.FogExp2(0x8fb3c1, .021);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 150);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05;
document.querySelector('#game').append(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8f4ff, 0x35412f, 2.2));
const sun = new THREE.DirectionalLight(0xfff5db, 2.6); sun.position.set(-20, 36, 15); sun.castShadow = true; sun.shadow.mapSize.set(Math.min(2048,renderer.capabilities.maxTextureSize),Math.min(2048,renderer.capabilities.maxTextureSize)); sun.shadow.camera.left=-35; sun.shadow.camera.right=35; sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35; sun.shadow.bias=-.0003; sun.shadow.normalBias=.035; scene.add(sun);

// Procedural studio environment provides reflections without external assets.
const environmentScene=new THREE.Scene();environmentScene.background=new THREE.Color(0x8aa3ac);const envWall=new THREE.Mesh(new THREE.BoxGeometry(30,16,30),new THREE.MeshBasicMaterial({color:0x788f96,side:THREE.BackSide}));environmentScene.add(envWall);for(const x of [-9,0,9]){const strip=new THREE.Mesh(new THREE.BoxGeometry(3,.1,18),new THREE.MeshBasicMaterial({color:0xffffff}));strip.position.set(x,7,0);environmentScene.add(strip);}const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(environmentScene).texture;pmrem.dispose();
// One scene unit is 0.48 m: the 2.5-unit pallet is 1.2 m wide.
const METRES_PER_UNIT=.48, LEVEL_STEP=1.42, LEVELS=5;
const materialCache=new Map(), geometryCache=new Map();
const M = (color, rough=.7, metal=0) => {const k=`${color}/${rough}/${metal}`;if(!materialCache.has(k))materialCache.set(k,new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal}));return materialCache.get(k);};
function boxGeometry(w,h,d){const k=`${w}/${h}/${d}`;if(!geometryCache.has(k))geometryCache.set(k,new THREE.BoxGeometry(w,h,d));return geometryCache.get(k);}
const geo = (w,h,d,material, x=0,y=h/2,z=0) => { const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; scene.add(o); return o; };
function surfaceTexture(base,kind){const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,256,256);let seed=725;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};for(let i=0;i<(kind==='concrete'?1800:140);i++){const x=rand()*256,y=rand()*256;ctx.fillStyle=`rgba(30,25,18,${kind==='concrete'?.05:.09})`;ctx.fillRect(x,y,kind==='wood'?rand()*80+10:2,kind==='wood'?1:2);}const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;return texture;}
const floorMaterial=new THREE.MeshStandardMaterial({color:0xc1c9c8,map:surfaceTexture('#758381','concrete'),roughness:.68,metalness:.06});floorMaterial.map.repeat.set(12,16);floorMaterial.roughness=.38;floorMaterial.bumpMap=floorMaterial.map;floorMaterial.bumpScale=.035;floorMaterial.roughnessMap=floorMaterial.map;
const woodMaterial=M(0xffffff,.9);woodMaterial.map=surfaceTexture('#a6713f','wood');woodMaterial.bumpMap=woodMaterial.map;woodMaterial.bumpScale=.045;woodMaterial.roughnessMap=woodMaterial.map;
const cardboardMaterial=new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceTexture('#c59a69','wood'),roughness:.9});cardboardMaterial.bumpMap=cardboardMaterial.map;cardboardMaterial.bumpScale=.025;cardboardMaterial.roughnessMap=cardboardMaterial.map;
function label(text, bg='#102b37', fg='#ffffff', w=512, h=160) {
  const c=document.createElement('canvas'); c.width=w;c.height=h; const x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle='#f4b824';x.lineWidth=12;x.strokeRect(6,6,w-12,h-12);x.fillStyle=fg;x.font=`700 ${h*.55}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+4);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c), transparent:true})); s.scale.set(5,h/w*5,1); return s;
}

// Hall: floor, walls, roof beams and safety markings.
const HALL_BACK=140,HALL_FRONT=-34,HALL_LENGTH=HALL_BACK-HALL_FRONT,HALL_CENTER=(HALL_BACK+HALL_FRONT)/2,HALL_HEIGHT=20;
const officeX=-20,officeZ=HALL_BACK-8,officeHalfWidth=2.06,officeHalfDepth=2.06,officeOpeningMin=officeZ-2.2,officeOpeningMax=officeZ+2.2;
geo(38,.22,HALL_LENGTH,floorMaterial,0,0,HALL_CENTER);
geo(38,HALL_HEIGHT,.45,M(0xe8ece8),0,HALL_HEIGHT/2,HALL_BACK); geo(.45,HALL_HEIGHT,officeOpeningMin-HALL_FRONT,M(0xe8ece8),-19,HALL_HEIGHT/2,(officeOpeningMin+HALL_FRONT)/2); geo(.45,HALL_HEIGHT,HALL_BACK-officeOpeningMax,M(0xe8ece8),-19,HALL_HEIGHT/2,(HALL_BACK+officeOpeningMax)/2); geo(.45,HALL_HEIGHT-3.5,officeOpeningMax-officeOpeningMin,M(0xe8ece8),-19,(HALL_HEIGHT+3.5)/2,officeZ); geo(.45,HALL_HEIGHT,HALL_LENGTH,M(0xe8ece8),19,HALL_HEIGHT/2,HALL_CENTER);
for(let z=-27; z<=HALL_BACK-4; z+=11){ geo(37.4,.02,.12,M(0xf1b72b),0,.13,z); }
const supportXs=[-18.5,-10,0,10,18.5],supportZs=[30,66,102,138];
for(const z of supportZs)for(const x of supportXs){geo(.55,HALL_HEIGHT,.55,M(0x384852,.5,.4),x,HALL_HEIGHT/2,z);geo(.7,1.2,.7,M(0xf3bf27),x,.6,z);if(Math.abs(x)>18){geo(.46,.65,.16,M(0xc83227),x-Math.sign(x)*.33,1.3,z);geo(.52,.62,.22,M(0x9ba9a5,.5,.25),x-Math.sign(x)*.34,2.4,z+1);}}
// Daylight roof panels
for(let z=-28;z<HALL_BACK;z+=8){geo(35,.08,7.95,M(0xcfe8ea,.35),0,HALL_HEIGHT,z);geo(37,.22,.25,M(0x40535b,.5,.35),0,HALL_HEIGHT-.35,z);for(const x of [-10,0,10])geo(5,.08,.35,new THREE.MeshBasicMaterial({color:0xe5f9ff}),x,HALL_HEIGHT-.52,z);}
// Blue-and-white dock facade flanks the open central loading bay.
for(const [i,x] of [-12,-4,4,12].entries()){const dock=label(`RAMPA ${i+1}`,'#235b90','#ffffff',512,160);dock.scale.set(3,.94,1);dock.position.set(x,5.2,-28.6);scene.add(dock);geo(7.5,.35,.3,M(0x2161a2),x,5.8,-29);}

const rows=[{letter:'A',x:-10},{letter:'B',x:0},{letter:'C',x:10}];
const slots=Array.from({length:35},(_,i)=>-20+i*4.4); const spots=[]; const staticObstacles=[];
const cargoNames=['Kartónové boxy','Fóliované balíky','Kovové cievky','Priemyselné sudy','IBC nádrže','Drevené debny'];
const drumGeometry=new THREE.CylinderGeometry(.33,.33,.78,12),rollGeometry=new THREE.CylinderGeometry(.43,.43,1.95,12);
const locationMaterials=new Map(),locationGeometries=[];
const levelCode=(id,level)=>`${id}${String.fromCharCode(65+level)}`;
for(let level=0;level<LEVELS;level++){const geometry=new THREE.PlaneGeometry(1.2,.48);const uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,(LEVELS-level-1+uv.getY(i))/LEVELS);locationGeometries.push(geometry);}
function locationMaterial(id){if(!locationMaterials.has(id)){const c=document.createElement('canvas');c.width=256;c.height=64*LEVELS;const ctx=c.getContext('2d');for(let level=0;level<LEVELS;level++){const y=level*64;ctx.fillStyle='#f7f7ea';ctx.fillRect(0,y,256,64);ctx.strokeStyle='#123c55';ctx.lineWidth=3;ctx.strokeRect(2,y+2,252,60);ctx.fillStyle='#132d3d';ctx.textAlign='center';ctx.font='bold 33px Arial';ctx.fillText(levelCode(id,level),128,y+34);ctx.font='bold 11px Arial';ctx.fillText('A=1  B=2  C=3  D=4  E=5',128,y+53);}const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;locationMaterials.set(id,new THREE.MeshBasicMaterial({map:tex}));}return locationMaterials.get(id);}
function addFloorMark(text,x,z) {
  const c=document.createElement('canvas'); c.width=512;c.height=160; const ctx=c.getContext('2d');
  ctx.fillStyle='#f5f7ed';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#e7a91e';ctx.lineWidth=14;ctx.strokeRect(7,7,c.width-14,c.height-14);
  ctx.fillStyle='#16232a';ctx.font='700 86px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,c.width/2,c.height/2+3);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  const mark=new THREE.Mesh(new THREE.PlaneGeometry(3.15,.98),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
  mark.rotation.x=-Math.PI/2;mark.position.set(x,.145,z);scene.add(mark);return mark;
}
const filmMaterial=new THREE.MeshStandardMaterial({color:0xcdeaff,transparent:true,opacity:.18,roughness:.12,metalness:.05,depthWrite:false});
function pallet(kind=0,id='',level=0,colorIndex=Math.floor(Math.random()*4)) {
  kind=kind%cargoNames.length;
  const g=new THREE.Group(),wood=[woodMaterial,M(0x295897,.8),M(0x555d62,.8),M(0xa9352d,.8)][colorIndex],cargo=kind===0?cardboardMaterial:M([0xc59a69,0x5a98a6,0xb0b8ae,0x216493,0xe8ece3,0xa77746][kind],.7),strap=M(0x263d3c),paper=M(0xe9e6c9);
  g.userData.kind=kind;g.userData.colorIndex=colorIndex;g.userData.hp=100;
  function part(w,h,d,mat,x,y,z){const o=new THREE.Mesh(boxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=true;g.add(o);}
  function instances(w,h,d,mat,positions){const o=new THREE.InstancedMesh(boxGeometry(w,h,d),mat,positions.length);const matrix=new THREE.Matrix4();positions.forEach(([x,y,z],i)=>{matrix.makeTranslation(x,y,z);o.setMatrixAt(i,matrix);});o.castShadow=true;g.add(o);}
  instances(.24,.18,1.55,wood,[-.95,0,.95].map(x=>[x,.18,0]));
  instances(2.5,.12,.24,wood,[-.63,-.32,0,.32,.63].map(z=>[0,.32,z]));
  if(kind===0){instances(1.08,.85,.69,cargo,[[-.56,.81,-.35],[-.56,.81,.35],[.56,.81,-.35],[.56,.81,.35]]);}
  else if(kind===1){part(2.22,.85,1.42,cargo,0,.81,0);const film=new THREE.Mesh(boxGeometry(2.24,.87,1.44),filmMaterial);film.position.y=.81;g.add(film);}
  else if(kind===2){const roll=new THREE.Mesh(rollGeometry,cargo);roll.rotation.z=Math.PI/2;roll.position.set(0,.83,0);roll.castShadow=true;g.add(roll);}
  else if(kind===3){for(const x of [-.57,.57])for(const z of [-.35,.35]){const drum=new THREE.Mesh(drumGeometry,cargo);drum.position.set(x,.79,z);drum.castShadow=true;g.add(drum);}}
  else if(kind===4){part(1.6,.82,1.25,cargo,0,.8,0);for(const x of [-.82,0,.82])part(.055,.9,1.3,strap,x,.82,0);for(const y of [.45,.85,1.2])part(1.7,.055,1.3,strap,0,y,0);}
  else {part(2.1,.85,1.38,cargo,0,.81,0);for(const x of [-.75,0,.75])part(.08,.86,.03,wood,x,.81,.71);}
  for(const x of [-.7,.7]) {part(.055,.87,1.44,strap,x,.82,0);part(.07,.03,1.46,strap,x,1.25,0);}
  part(.52,.28,.02,paper,.48,.93,.72);
  {for(const side of [-1,1]){const mark=new THREE.Mesh(locationGeometries[level],locationMaterial(id || 'TOVAR'));mark.position.set(0,.34,side*.782);mark.rotation.y=side===1?0:Math.PI;g.add(mark);}}
  return g;
}
rows.forEach(({letter,x})=>{
  const sign=label(`RAD ${letter}`,'#163949','#ffffff',620,180);sign.position.set(x,5.35,25.5);scene.add(sign);
  // narrow uprights suggest racking while leaving travel space
  for(const z of slots){
    const id=`${letter}-${String(slots.indexOf(z)+1).padStart(2,'0')}`;
    // The broad 2.5-unit pallet edge faces the aisle along Z.
    const left=geo(.18,8,.18,M(0x145a9f,.55,.2),x-.96,4,z-1.4); const right=geo(.18,8,.18,M(0x145a9f,.55,.2),x+.96,4,z-1.4); staticObstacles.push(left,right);
    for(const sx of [-.96,.96])geo(.23,.65,.23,M(0xf0b52b),x+sx,.325,z-1.4);
    // Beams are behind the load, keeping the pickup face unobstructed.
    for(let level=0;level<LEVELS;level++)geo(1.85,.12,.13,M(0xe27a22,.55,.15),x,level*LEVEL_STEP+.08,z-1.38);
    const stack=[]; for(let level=0;level<LEVELS;level++){const p=pallet((slots.indexOf(z)+level+rows.findIndex(r=>r.letter===letter))%cargoNames.length,id,level);p.position.set(x,level*LEVEL_STEP,z);p.rotation.y=Math.PI/2;p.visible=Math.abs(z-25)<50;scene.add(p);stack.push(p);} spots.push({id,row:letter,x,z,stack});
  }
  // Instanced grid strips span each bay at every level without thousands of draw calls.
  for(let level=0;level<LEVELS;level++){for(const [w,d,offsets,alongX] of [[.035,2.60,[-.78,-.52,-.26,0,.26,.52,.78],true],[1.72,.035,[-1.17,-.78,-.39,0,.39,.78,1.17],false]]){const mesh=new THREE.InstancedMesh(boxGeometry(w,.04,d),M(0x9aa7aa,.5,.7),slots.length*offsets.length),matrix=new THREE.Matrix4();let i=0;for(const z of slots)for(const off of offsets){matrix.makeTranslation(x+(alongX?off:0),level*LEVEL_STEP+.065,z+(alongX?0:off));mesh.setMatrixAt(i++,matrix);}mesh.receiveShadow=true;scene.add(mesh);}}
  for(const side of [-.92,.92])for(let level=1;level<LEVELS;level++)geo(.11,.12,slots.at(-1)-slots[0]+3.8,M(0xe27a22,.55,.15),x+side,level*LEVEL_STEP, (slots.at(-1)+slots[0])/2);
  for(const side of [-2.5,2.5])geo(.1,.03,slots.at(-1)-slots[0]+7,M(0xf3c42a),x+side,.14,(slots.at(-1)+slots[0])/2);
});
for(const row of rows)for(const z of [slots[0]-1.8,slots.at(-1)+1.8]){geo(2.7,.25,.18,M(0xeab521),row.x,.22,z);for(const dx of [-1,-.5,0,.5,1])geo(.18,.26,.2,M(0x202a2c),row.x+dx,.23,z);}
// Exterior apron, with a textured asphalt surface visible around the parked trucks.
const asphaltMaterial=new THREE.MeshStandardMaterial({map:surfaceTexture('#454d4e','concrete'),roughness:.87});asphaltMaterial.map.repeat.set(8,8);asphaltMaterial.bumpMap=asphaltMaterial.map;asphaltMaterial.bumpScale=.05;geo(100,.08,55,asphaltMaterial,0,-.035,-61.5);
// Loading ramp and trailer
geo(36,.05,9,M(0x3d474d),0,.13,-27); geo(36,.03,.18,M(0xf4b824),0,.17,-22.6);
const activeDock=-4, truckStartZ=-37.05, trailerLength=16.1, trailerFront=-45.1;
const activeTrailer=new THREE.Group();scene.add(activeTrailer);
const beforeTrailer=new Set(scene.children);
geo(5.7,.08,trailerLength,M(0x64747a),0,.14,truckStartZ);
const cameraWalls=[];
cameraWalls.push(geo(.25,4,trailerLength,M(0xe6ece8),-2.85,2,truckStartZ),geo(.25,4,trailerLength,M(0xe6ece8),2.85,2,truckStartZ),geo(5.7,4,.25,M(0xe6ece8),0,2,trailerFront));
const roof=geo(5.8,.15,trailerLength,new THREE.MeshStandardMaterial({color:0xe6ece8,transparent:true,opacity:.22,depthWrite:false}),0,4.1,truckStartZ);
geo(2.5,2.4,4,M(0xe84c3d,.6,.1),0,1.2,-47.2);
geo(2.15,.8,.08,M(0x283f4a,.3,.3),0,1.8,-49.22);
for(const x of [-1.5,1.5]){geo(.18,.5,.2,M(0x27343b),x,1.8,-48.6);geo(.32,.35,.12,M(0x8fa7aa,.3,.4),x,1.9,-48.7);}
for(const x of [-2.45,2.45])for(const z of [-32,-35,-39,-43]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.3,12),M(0x1b252b));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.48,z);wheel.castShadow=true;scene.add(wheel);}
for(const x of [-2.8,2.8]){geo(.3,4,.3,M(0x34434b),x,2,-29);geo(.45,.4,.18,M(0xd43728),x,.35,-28.85);}
geo(5.9,.25,.35,M(0x2d383c),0,.16,-28.8);
for(const x of [-5.8,5.8]) geo(.35,.25,7,M(0x20292d),x,.3,-26);
const targets=[]; for(let row=0;row<8;row++)for(const localX of [-1.25,1.25]){const z=-44.05+row*1.65,id=`T-${targets.length+1}`;const mark=addFloorMark(id,localX,z);mark.scale.set(.62,.65,1);mark.position.y=.20;targets.push({id,x:localX+activeDock,z,occupied:false});}
for(const object of [...scene.children])if(!beforeTrailer.has(object)&&object!==activeTrailer)activeTrailer.attach(object);
activeTrailer.position.x=activeDock;
// Other docked trucks are visible; the WMS assigns the player to dock 2.
for(const x of [-12,4,12]){geo(5.7,3.8,16.1,M(0xe5e9e8,.65,.1),x,2,-37.05);geo(3,2.5,4,M(0x285979,.55,.15),x,1.35,-47.2);for(const side of [-1,1])for(const z of [-33,-36,-40]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.35,12),M(0x20282b));w.rotation.z=Math.PI/2;w.position.set(x+side*2.7,.55,z);scene.add(w);}}
const doorL=geo(2.7,3.7,.12,M(0xbfcbd0,.55,.2),-1.45,2,-28.95),doorR=geo(2.7,3.7,.12,M(0xbfcbd0,.55,.2),1.45,2,-28.95);activeTrailer.attach(doorL,doorR);doorL.visible=doorR.visible=false;

// Operator and electric pallet truck (the root is its collision centre).
const player=new THREE.Group(); player.position.set(-14,0,25); scene.add(player);
const truck=new THREE.Group(); player.add(truck);
const dark=M(0x202b30,.5,.5), yellow=M(0xf2af22,.55,.2), skin=M(0xf1bb94), vest=M(0xff9d16);
function truckBox(w,h,d,mat,x,y,z,parent=truck){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
truckBox(1.8,.55,2.4,dark,0,.43,0);truckBox(1.8,.85,.85,yellow,0,1,.78);
const rollingWheels=[],rearSteer=[];for(const x of [-.9,.9])for(const z of [-.7,.75]){const pivot=new THREE.Group();pivot.position.set(x,.4,z);truck.add(pivot);const spin=new THREE.Group();pivot.add(spin);const wh=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.25,16),dark);wh.rotation.z=Math.PI/2;spin.add(wh);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.27,16),M(0x9ea8a7,.4,.6));hub.rotation.z=Math.PI/2;spin.add(hub);const tread=new THREE.InstancedMesh(boxGeometry(.27,.06,.105),M(0x11191c,.95),12),treadMatrix=new THREE.Matrix4(),treadQuaternion=new THREE.Quaternion();for(let i=0;i<12;i++){const a=i*Math.PI/6;treadQuaternion.setFromAxisAngle(new THREE.Vector3(1,0,0),a);treadMatrix.compose(new THREE.Vector3(0,.395*Math.cos(a),.395*Math.sin(a)),treadQuaternion,new THREE.Vector3(1,1,1));tread.setMatrixAt(i,treadMatrix);}spin.add(tread);rollingWheels.push(spin);if(z>0)rearSteer.push(pivot);}
for(const x of [-.75,.75]){for(const z of [-.6,.9])truckBox(.12,2.2,.12,dark,x,1.8,z);truckBox(.17,3.55,.2,dark,x,1.82,-1.18);}
truckBox(1.7,.18,1.7,dark,0,2.95,.15);truckBox(1.65,.15,.22,dark,0,3.58,-1.18);
// Two inner rails remain below the fixed 3.655-unit frame when fully lowered.
const innerMast=new THREE.Group(),upperMast=new THREE.Group();truck.add(innerMast,upperMast);
for(const x of [-.55,.55])truckBox(.12,2.9,.15,M(0x556166,.45,.5),x,1.9,-1.17,innerMast);
truckBox(1.2,.14,.18,dark,0,3.35,-1.17,innerMast);
for(const x of [-.4,.4])truckBox(.1,2.9,.12,M(0x798488,.4,.5),x,1.9,-1.05,upperMast);
truckBox(.9,.12,.15,dark,0,3.35,-1.05,upperMast);
truckBox(.65,.17,.6,dark,0,1.2,.3);truckBox(.65,.75,.15,dark,0,1.55,.57);truckBox(.1,.5,.1,dark,0,1.55,-.45);
const wheel=new THREE.Mesh(new THREE.TorusGeometry(.23,.04,8,16),dark);wheel.position.set(0,1.83,-.48);wheel.rotation.x=.65;truck.add(wheel);
const beacon=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),new THREE.MeshStandardMaterial({color:0xffb400,emissive:0xff8c00,emissiveIntensity:1.6}));beacon.position.set(.62,3.12,.75);truck.add(beacon);
for(const x of [-.72,.72])truckBox(.24,.2,.08,M(0xffeead),x,.92,-1.23);
const headlight=new THREE.SpotLight(0xd5f4ff,30,9,Math.PI/5,.6);headlight.position.set(0,1,-1.3);headlight.target.position.set(0,.2,-7);truck.add(headlight,headlight.target);
const forkLift=new THREE.Group();truck.add(forkLift);let forkHeight=0;
truckBox(1.3,.32,.18,dark,0,.3,-1.26,forkLift);
for(const x of [-.36,.36]) truckBox(.22,.13,2.2,M(0x6c7880,.45,.6),x,.18,-2.05,forkLift);
const person=new THREE.Group();person.position.set(0,.55,.55);truck.add(person); const torso=new THREE.Mesh(new THREE.BoxGeometry(.65,.85,.38),vest);torso.position.y=.65;person.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.26,16,12),skin);head.position.y=1.33;person.add(head); const handle=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.4,10),dark);handle.rotation.x=.7;handle.position.set(0,.78,-.72);truck.add(handle);

let jobMode='loading',carrying=null, taskIndex=0, job=null, balance=0, taskStart=performance.now(),phoneOpen=false,truckAnimation=null,completedTrucks=0; const delivered=[],transactions=[];
const phone=document.querySelector('#phone'),appInfo=document.querySelector('#app-info'),startButton=document.querySelector('#start-work');
renderer.domElement.tabIndex=-1;
function togglePhone(open){phoneOpen=open;phone.classList.toggle('open',open);phone.setAttribute('aria-hidden',String(!open));for(const k in keys)keys[k]=false;dragging=false;if(activePointer!==null&&renderer.domElement.hasPointerCapture(activePointer))renderer.domElement.releasePointerCapture(activePointer);activePointer=null;if(open){if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();phone.querySelector('#phone-close').focus({preventScroll:true});}else{renderer.domElement.focus({preventScroll:true});}}
function updatePhoneClock(){const now=new Date(),time=now.toLocaleTimeString('sk-SK',{hour:'2-digit',minute:'2-digit'}),date=now.toLocaleDateString('sk-SK',{weekday:'long',day:'numeric',month:'long'});document.querySelector('#clock').textContent=time;document.querySelector('#phone-time').textContent=time;document.querySelector('#phone-date').textContent=date;document.querySelector('#calendar-time').textContent=time;document.querySelector('#calendar-date').textContent=date;}
updatePhoneClock();setInterval(updatePhoneClock,10000);
document.querySelector('#phone-close').addEventListener('click',()=>togglePhone(false));
phone.addEventListener('pointerdown',e=>e.stopPropagation());phone.addEventListener('click',e=>e.stopPropagation());
const pickupChoice=document.querySelector('#pickup-choice');
function refreshChoices(){const selected=pickupChoice.value;pickupChoice.replaceChildren(new Option('Náhodná pozícia',''));for(const s of spots)for(let level=0;level<LEVELS;level++)if(s.stack[level])pickupChoice.add(new Option(`${levelCode(s.id,level)} · ${level+1}. poschodie`,levelCode(s.id,level)));pickupChoice.value=selected;}
function updateAccount(){document.querySelector('#bank-balance').textContent=`${balance} €`;const history=document.querySelector('#bank-history');history.replaceChildren();if(!transactions.length)history.textContent='Zatiaľ žiadne transakcie';for(const entry of transactions.slice().reverse()){const row=document.createElement('div');row.className='bank-entry';const label=document.createElement('span');label.textContent=entry.label;const amount=document.createElement('b');amount.textContent=`${entry.amount>0?'+':''}${entry.amount} €`;if(entry.amount<0)row.classList.add('negative');row.append(label,amount);history.append(row);}const rating=Math.min(5,4+taskIndex*.025+completedTrucks*.1);document.querySelector('#rating-stars').textContent=`${rating.toFixed(1)} / 5.0 ★`;document.querySelector('#rating-rank').textContent=taskIndex>=32?'Vedúci skladník':taskIndex>=16?'Skúsený skladník':'Začínajúci skladník';document.querySelector('#rating-jobs').textContent=taskIndex;document.querySelector('#rating-pallets').textContent=taskIndex;}
function showPhoneScreen(id){document.querySelector('#home-screen').hidden=!!id;for(const e of phone.querySelectorAll('.app-screen'))e.hidden=e.id!==id;if(id==='bank-app'||id==='rating-app')updateAccount();if(id==='oversize-app'){refreshChoices();pickupChoice.disabled=!!job||!!truckAnimation;appInfo.textContent=job?`${jobMode==='loading'?'Nakládka':'Vykládka'} · ${levelCode(current()[0].id,current()[2])} · Rampa 2 / ${current()[1].id}`:'Vyberte pozíciu alebo nechajte výber náhodný.';}}
for(const [id,label,icon] of [['bank-app','Banka','bank'],['rating-app','Hodnotenie','rating']]){const button=document.createElement('button');button.className='app-icon';button.dataset.screen=id;button.innerHTML=`<span class="icon-tile icon-${icon}"><svg><use href="#ico-${icon}"></use></svg></span>${label}`;phone.querySelector('.app-grid').append(button);}
phone.querySelectorAll('[data-screen]').forEach(button=>button.addEventListener('click',()=>showPhoneScreen(button.dataset.screen)));
phone.querySelectorAll('[data-home]').forEach(button=>button.addEventListener('click',()=>showPhoneScreen(null)));
const weatherURL='https://api.open-meteo.com/v1/forecast?latitude=48.7164&longitude=21.2611&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&timezone=Europe%2FBratislava';
function weatherDescription(code){if(code===0)return ['Jasno','sun'];if(code<=2)return ['Polooblačno','cloud'];if(code===3)return ['Oblačno','cloud'];if(code===45||code===48)return ['Hmla','fog'];if(code>=51&&code<=67)return ['Dážď','rain'];if((code>=71&&code<=77)||(code>=85&&code<=86))return ['Sneženie','snow'];if(code>=80&&code<=82)return ['Prehánky','rain'];if(code>=95)return ['Búrka','storm'];return ['Premenlivé počasie','cloud'];}
function weatherIcon(kind){const sun='<circle cx="20" cy="19" r="10" fill="#ffdc70"/>';const cloud='<path d="M16 48h32a10 10 0 0 0-1-20 15 15 0 0 0-27-2 11 11 0 0 0-4 22z" fill="#fff"/>';const extra=kind==='rain'?'<path d="M24 51l-3 7m16-7-3 7m16-7-3 7" stroke="#9be3ff" stroke-width="4"/>':kind==='snow'?'<path d="M24 54h1m12 0h1m12 0h1" stroke="#bdf3ff" stroke-linecap="round" stroke-width="5"/>':kind==='storm'?'<path d="m34 45-6 10h6l-3 7 11-12h-7l4-5" fill="#ffd85c"/>':kind==='fog'?'<path d="M11 52h44M16 58h34" stroke="#d3e9ed" stroke-width="3"/>':'';return (kind==='sun'?sun:sun+cloud+extra);}
function renderWeather(data,note){const [description,icon]=weatherDescription(data.weather_code);document.querySelectorAll('.weather-temp').forEach(e=>e.textContent=Number.isFinite(data.temperature_2m)?Math.round(data.temperature_2m)+' °C':'-- °C');document.querySelectorAll('.weather-desc').forEach(e=>e.textContent=description);document.querySelectorAll('.weather-wind').forEach(e=>e.textContent=Number.isFinite(data.wind_speed_10m)?Math.round(data.wind_speed_10m):'--');document.querySelectorAll('.weather-humidity').forEach(e=>e.textContent=Number.isFinite(data.relative_humidity_2m)?Math.round(data.relative_humidity_2m):'--');document.querySelector('#weather-note').textContent=note;document.querySelectorAll('.weather-widget svg, #weather-app .icon-weather svg').forEach(svg=>{svg.setAttribute('viewBox','0 0 64 64');svg.innerHTML=weatherIcon(icon);});let extra=document.querySelector('.weather-extra');if(!extra){extra=document.createElement('small');extra.className='weather-extra';document.querySelector('.weather-widget > span').append(extra);}extra.textContent='Vietor '+(Number.isFinite(data.wind_speed_10m)?Math.round(data.wind_speed_10m):'--')+' km/h · vlhkosť '+(Number.isFinite(data.relative_humidity_2m)?Math.round(data.relative_humidity_2m):'--')+' %';}
let cachedWeather=null;try{cachedWeather=JSON.parse(localStorage.getItem('warehouse-weather')||'null');}catch{}if(cachedWeather?.current)renderWeather(cachedWeather.current,'Posledné dostupné údaje · '+cachedWeather.time);
async function refreshWeather(){const button=document.querySelector('#weather-refresh');button.disabled=true;try{const response=await fetch(weatherURL,{signal:AbortSignal.timeout(10000)});if(!response.ok)throw new Error('HTTP '+response.status);const result=await response.json();const d=result.current;if(!d||!Number.isFinite(d.temperature_2m)||!Number.isFinite(d.weather_code))throw new Error('Neúplné údaje');const time=new Date().toLocaleString('sk-SK',{timeZone:'Europe/Bratislava',hour:'2-digit',minute:'2-digit',day:'numeric',month:'numeric'});cachedWeather={current:d,time};try{localStorage.setItem('warehouse-weather',JSON.stringify(cachedWeather));}catch{}renderWeather(d,'Open-Meteo · aktualizované '+time);}catch{if(cachedWeather?.current)renderWeather(cachedWeather.current,'Offline · posledné dostupné údaje '+cachedWeather.time);else{document.querySelectorAll('.weather-desc').forEach(e=>e.textContent='Počasie nie je dostupné');document.querySelector('#weather-note').textContent='Offline · skúste obnoviť po pripojení.';}}finally{button.disabled=false;}}
document.querySelector('#weather-refresh').addEventListener('click',refreshWeather);refreshWeather();setInterval(refreshWeather,10*60*1000);addEventListener('online',refreshWeather);
startButton.addEventListener('click',()=>{if(job||truckAnimation)return;newJob();document.querySelector('#mission-hud').hidden=false;startButton.disabled=true;appInfo.textContent='Práca prebieha. Sledujte zadanie v pravom hornom rohu.';togglePhone(false);});
const jobText=document.querySelector('#job-text'), status=document.querySelector('#status'), count=document.querySelector('#job-count');
function current(){return job;}
function choose(list){return list[Math.floor(Math.random()*list.length)];}
let lastJobSignature='';
function newJob(){
  const completed=jobMode==='loading'?targets.every(t=>t.occupied):targets.every(t=>!t.occupied);
  if(completed){balance+=30;completedTrucks++;transactions.push({amount:30,label:(jobMode==='loading'?'Nakládka':'Vykládka')+' kamióna '+completedTrucks});updateAccount();document.querySelector('#balance').textContent=balance+' €';document.querySelector('#last-reward').textContent='Posledný kamión: +30 €';showAward();job=null;truckAnimation={start:performance.now(),finishedMode:jobMode};for(const p of delivered)activeTrailer.attach(p);doorL.visible=doorR.visible=true;document.querySelector('#status').textContent='Kamión odchádza z rampy 2.';checkpointBeam.visible=false;pickupRing.visible=false;targetRing.visible=false;return;}
  const available=[];for(const spot of spots)for(let level=0;level<LEVELS;level++)if(jobMode==='loading'?spot.stack[level]:!spot.stack[level])available.push({spot,level});
  if(!available.length){toast('NEDOSTUPNÁ SKLADOVÁ POZÍCIA');return;}
  const distinct=jobMode==='loading'?available.filter(v=>{const item=v.spot.stack[v.level];return item.userData.kind+'/'+item.userData.colorIndex!==lastJobSignature;}):available;const selected=available.find(v=>levelCode(v.spot.id,v.level)===pickupChoice.value)||choose(distinct.length?distinct:available);const target=jobMode==='loading'?targets.find(t=>!t.occupied):targets.slice().reverse().find(t=>t.occupied);const goods=jobMode==='loading'?selected.spot.stack[selected.level]:target.pallet;lastJobSignature=goods.userData.kind+'/'+goods.userData.colorIndex;job=[selected.spot,target,selected.level];pickupChoice.value='';taskStart=performance.now();refresh();
}
const pickupRing=new THREE.Mesh(new THREE.RingGeometry(1.55,1.72,32),new THREE.MeshBasicMaterial({color:0x48f1d4,side:THREE.DoubleSide,transparent:true,opacity:.9}));pickupRing.rotation.x=-Math.PI/2;pickupRing.position.y=.16;scene.add(pickupRing);
const targetRing=new THREE.Mesh(new THREE.RingGeometry(1.45,1.7,40),new THREE.MeshBasicMaterial({color:0xffd327,side:THREE.DoubleSide,transparent:true,opacity:.95}));targetRing.rotation.x=-Math.PI/2;targetRing.position.y=.22;scene.add(targetRing);
const beamMaterial=new THREE.MeshBasicMaterial({color:0x55e8d4,transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false,fog:false});
const checkpointBeam=new THREE.Mesh(new THREE.ConeGeometry(1.45,9,24,1,true),beamMaterial);checkpointBeam.position.y=4.65;checkpointBeam.visible=false;scene.add(checkpointBeam);
function setBeacon(x,z){checkpointBeam.position.set(x,4.65,z);checkpointBeam.visible=true;}
function refresh(){const [p,t,level]=current(),code=levelCode(p.id,level),unload=jobMode==='unloading',item=unload?t.pallet:p.stack[level],goods=cargoNames[item.userData.kind];jobText.innerHTML=unload?`<strong>VYKLÁDKA • RAMPA 2 / ${t.id}</strong><br>${goods}<br>→ <strong>${code} / úroveň ${level+1}</strong>`:`<strong>NAKLÁDKA • ${code} / úroveň ${level+1}</strong><br>${goods}<br>→ RAMPA 2 • <strong>${t.id}</strong>`;document.querySelector('#progress-label').textContent=unload?'VYLOŽENÉ':'NALOŽENÉ';count.textContent=`ÚLOHA ${String(taskIndex+1).padStart(2,'0')}`;document.querySelector('#progress').textContent=`${unload?targets.filter(v=>!v.occupied).length:targets.filter(v=>v.occupied).length} / ${targets.length}`;status.textContent=unload?`BEZ PALETY • Rampa 2 / ${t.id}.`:`BEZ PALETY • ${code}. Príďte k palete.`;pickupRing.position.set(unload?t.x:p.x,.22,unload?t.z:p.z);pickupRing.visible=true;targetRing.position.set(unload?p.x:t.x,.22,unload?p.z:t.z);targetRing.visible=false;setBeacon(unload?activeDock:p.x-3.2,unload?-27:p.z);}
function toast(msg){const e=document.querySelector('#toast');e.textContent=msg;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2200);}
let awardTimeout;
function showAward(){const e=document.querySelector('#truck-complete');e.querySelector('.award-label').textContent=jobMode==='loading'?'KAMIÓN NALOŽENÝ':'KAMIÓN VYLOŽENÝ';e.classList.add('show');clearTimeout(awardTimeout);awardTimeout=setTimeout(()=>e.classList.remove('show'),3000);}
pickupRing.visible=false;targetRing.visible=false;

let gameStarted=false,gameOver=false;const keyboardModal=document.querySelector('#keyboard-modal'),firedModal=document.querySelector('#fired-modal');
const keys={};document.querySelector('#begin-game').addEventListener('click',()=>{gameStarted=true;keyboardModal.hidden=true;renderer.domElement.focus({preventScroll:true});});document.querySelector('#restart-game').addEventListener('click',()=>location.reload());
addEventListener('keydown',e=>{if(!gameStarted||gameOver)return;const key=e.key.toLowerCase();if(key==='m'&&!e.repeat){togglePhone(!phoneOpen);return;}if(phoneOpen)return;keys[key]=true;if(key==='e'&&!e.repeat&&job) interact();});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
const dist=(x,z)=>Math.hypot(player.position.x-x,player.position.z-z);
function palletPosition(spot){return new THREE.Vector3(spot.x,0,spot.z);}
function pickupCheck(spot){
  const forward=new THREE.Vector3(-Math.sin(heading),0,-Math.cos(heading));
  const fork=new THREE.Vector3(player.position.x,0,player.position.z).addScaledVector(forward,2.05);
  const dx=spot.x-player.position.x,dz=spot.z-player.position.z,centreDistance=Math.hypot(dx,dz);
  // Rack faces point along X; truck slots are approached along Z.
  const rack=!!spot.row,axisComponent=rack?forward.x:forward.z,lateral=rack?fork.z-spot.z:fork.x-spot.x;
  const toward=(rack?dx*axisComponent:dz*axisComponent)>0;
  return {near:Math.hypot(fork.x-spot.x,fork.z-spot.z)<1.15&&centreDistance<3.45,aligned:toward&&Math.abs(axisComponent)>=.985&&Math.abs(lateral)<=.22};
}
function setPalletLabel(item,id,level){for(const child of item.children)if(child.isMesh&&locationGeometries.includes(child.geometry)){child.geometry=locationGeometries[level];child.material=locationMaterial(id);}}
function interact(){const [spot,target,level]=current(),unload=jobMode==='unloading',source=unload?target:spot,destination=unload?spot:target;
  if(!carrying){const check=pickupCheck(source),required=unload?.2:level*LEVEL_STEP;if(check.near&&check.aligned){if(Math.abs(forkHeight-required)>.22){toast(`NASTAVTE VIDLY NA ${(required*METRES_PER_UNIT).toFixed(2)} M`);return;}carrying=unload?target.pallet:spot.stack[level];if(!carrying)return;if(unload){target.pallet=null;target.occupied=false;const i=delivered.indexOf(carrying);if(i>=0)delivered.splice(i,1);}else spot.stack[level]=null;forkLift.add(carrying);carrying.position.set(0,0,-2.05);carrying.rotation.set(0,0,0);pickupRing.visible=false;targetRing.visible=true;setBeacon(unload?spot.x-3.2:activeDock,unload?spot.z:-27);status.textContent=unload?`NA VIDLICIACH • Dovezte na ${levelCode(spot.id,level)}.`:`NA VIDLICIACH • Dovezte na ${target.id}.`;toast('PALETA ZDVIHNUTÁ');}else if(check.near)toast('VYROVNAJTE VIDLY PRESNE NA STRED PALETY');else toast(`PRIBLÍŽTE SA K PALETE ${unload?target.id:levelCode(spot.id,level)}`);return;}
  const load=new THREE.Vector3();carrying.getWorldPosition(load);if(Math.hypot(load.x-destination.x,load.z-destination.z)>(unload?1.12:.65)){toast(`VIDLY S PALETOU PRIBLÍŽTE K ${unload?levelCode(spot.id,level):target.id}`);return;}const required=unload?level*LEVEL_STEP:.2;if(Math.abs(forkHeight-required)>.22){toast(`NASTAVTE VIDLY NA ${(required*METRES_PER_UNIT).toFixed(2)} M`);return;}if(dist(destination.x,destination.z)<1.85){toast('MALIČKO CÚVNITE PRED ULOŽENÍM');return;}scene.attach(carrying);carrying.position.set(destination.x,required,destination.z);carrying.rotation.set(0,0,0);if(unload){carrying.rotation.y=Math.PI/2;setPalletLabel(carrying,spot.id,level);spot.stack[level]=carrying;}else{delivered.push(carrying);target.pallet=carrying;target.occupied=true;}carrying=null;checkpointBeam.visible=false;taskIndex++;toast(unload?'PALETA USKLADNENÁ':'PALETA NALOŽENÁ');newJob();
}
function officeCollision(x,z,angle){const c=Math.cos(angle),sn=Math.sin(angle),dx=officeX-x,dz=officeZ-z;for(const [ax,az] of [[c,-sn],[sn,c],[1,0],[0,1]]){const truckRadius=.93*Math.abs(c*ax-sn*az)+1.3*Math.abs(sn*ax+c*az),officeRadius=officeHalfWidth*Math.abs(ax)+officeHalfDepth*Math.abs(az);if(Math.abs(dx*ax+dz*az)>=truckRadius+officeRadius)return false;}return true;}
function blocked(x,z,angle=heading){
  if(officeCollision(x,z,angle))return true;
  if(x<-17.2||x>17.2||z<-44||z>HALL_BACK-1.6) return true;
  for(const pz of supportZs)for(const px of supportXs)if(Math.hypot(x-px,z-pz)<.9)return true;
  for(const o of staticObstacles) if(Math.hypot(x-o.position.x,z-o.position.z)<.82) return true;
  // Every pallet remains a solid obstacle until it is safely held on the forks.
  const c=Math.cos(angle),sn=Math.sin(angle);for(const spot of spots){if(Math.abs(x-spot.x)>3.3||Math.abs(z-spot.z)>3.3)continue;const dx=spot.x-x,dz=spot.z-z;let overlap=true;for(const [ax,az] of [[c,-sn],[sn,c],[1,0],[0,1]]){const a=.93*Math.abs(c*ax-sn*az)+1.3*Math.abs(sn*ax+c*az),b=.94*Math.abs(ax)+1.38*Math.abs(az);if(Math.abs(dx*ax+dz*az)>=a+b){overlap=false;break;}}if(overlap)return true;}
  for(const p of delivered){if(Math.abs(x-p.position.x)<1.35 && Math.abs(z-p.position.z)<1.68) return true;}
  if(z<-29 && (x<activeDock-1.82||x>activeDock+1.82)) return true;
  return false;
}
// Oriented pallet footprint against rectangular obstacles, with vertical separation.
function loadOverlap(x,z,angle,height){
  if(!carrying)return 0;
  const c=Math.cos(angle),s=Math.sin(angle),cx=x-2.05*s,cz=z-2.05*c;
  const axes=[[c,-s],[s,c],[1,0],[0,1]],low=height+.09,high=height+1.27;
  const nearbySpots=spots.filter(p=>Math.abs(p.x-cx)<4&&Math.abs(p.z-cz)<4.5);
  const obstacles=[
    {x:officeX,z:officeZ,hx:officeHalfWidth,hz:officeHalfDepth,low:0,high:3.2},
    {x:-19,z:HALL_CENTER,hx:.225,hz:HALL_LENGTH/2,low:0,high:10},{x:19,z:HALL_CENTER,hx:.225,hz:HALL_LENGTH/2,low:0,high:10},{x:0,z:HALL_BACK,hx:19,hz:.225,low:0,high:10},
    ...supportZs.flatMap(z=>supportXs.map(x=>({x,z,hx:.35,hz:.35,low:0,high:10}))),
    {x:activeDock-2.85,z:truckStartZ,hx:.125,hz:trailerLength/2,low:0,high:4},{x:activeDock+2.85,z:truckStartZ,hx:.125,hz:trailerLength/2,low:0,high:4},{x:activeDock,z:trailerFront,hx:2.85,hz:.125,low:0,high:4},
    {x:activeDock,z:truckStartZ,hx:2.85,hz:trailerLength/2,low:4.025,high:4.2},
    ...staticObstacles.filter(o=>Math.abs(o.position.x-cx)<4&&Math.abs(o.position.z-cz)<4.5).map(o=>({x:o.position.x,z:o.position.z,hx:.09,hz:.09,low:0,high:8})),
    ...nearbySpots.flatMap(p=>p.stack.flatMap((item,level)=>item?[{x:p.x,z:p.z,hx:.825,hz:1.25,low:level*LEVEL_STEP+.09,high:level*LEVEL_STEP+1.27}]:[])),
    ...nearbySpots.flatMap(p=>Array.from({length:LEVELS},(_,level)=>({x:p.x,z:p.z,hx:.86,hz:1.30,low:level*LEVEL_STEP+.045,high:level*LEVEL_STEP+.085}))),
    ...delivered.map(p=>({x:p.position.x,z:p.position.z,hx:1.25,hz:.825,low:.29,high:1.47}))
  ];
  let total=0;for(const o of obstacles){if(high<=o.low+.005||low>=o.high-.005)continue;let depth=Infinity;for(const [ax,az] of axes){const d=Math.abs((cx-o.x)*ax+(cz-o.z)*az);const a=1.25*Math.abs(c*ax-s*az)+.825*Math.abs(s*ax+c*az);const b=o.hx*Math.abs(ax)+o.hz*Math.abs(az);depth=Math.min(depth,a+b-d);}if(depth>.005)total+=depth;}
  return total;
}
function loadMoveAllowed(x,z,angle,height){const before=loadOverlap(player.position.x,player.position.z,heading,forkHeight);const after=loadOverlap(x,z,angle,height);return after<.005||after<before-.00001;}
function mastPositions(height){const first=THREE.MathUtils.clamp(height-2.6,0,1.65),second=THREE.MathUtils.clamp(height-4.25,0,1.7);return {first,second:first+second};}
function mastTop(height){const p=mastPositions(height);return Math.max(3.655,3.42+p.first,3.41+p.second,height+.46);}
function roofClear(x,z,angle,height){const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));const halfX=.95*c+1.3*s,halfZ=.95*s+1.3*c;const under=x+halfX>activeDock-2.8&&x-halfX<activeDock+2.8&&z-halfZ< -29&&z+halfZ>trailerFront;return !under||mastTop(height)<4.025;}
let cameraYaw=0,cameraPitch=.42,cameraDistance=6.3,dragging=false,mouseX=0,mouseY=0,activePointer=null;
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('pointerdown',e=>{if(!phoneOpen&&(e.button===0||e.button===2)){dragging=true;activePointer=e.pointerId;mouseX=e.clientX;mouseY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);}});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging||phoneOpen)return;cameraYaw-=(e.clientX-mouseX)*.007;cameraPitch=THREE.MathUtils.clamp(cameraPitch+(e.clientY-mouseY)*.005,-.1,.9);mouseX=e.clientX;mouseY=e.clientY;});
renderer.domElement.addEventListener('pointerup',()=>{dragging=false;activePointer=null;});renderer.domElement.addEventListener('pointercancel',()=>{dragging=false;activePointer=null;});
function cameraPosition(){
  const angle=heading+cameraYaw, distance=cameraDistance;const focus=new THREE.Vector3(player.position.x,1.6,player.position.z);
  const desired=new THREE.Vector3(player.position.x+Math.sin(angle)*distance*Math.cos(cameraPitch),1.6+distance*Math.sin(cameraPitch),player.position.z+Math.cos(angle)*distance*Math.cos(cameraPitch));
  desired.x=THREE.MathUtils.clamp(desired.x,-18.3,18.3);desired.z=THREE.MathUtils.clamp(desired.z,-44.7,HALL_BACK-.6);desired.y=THREE.MathUtils.clamp(desired.y,.7,HALL_HEIGHT-.5);
  const ray=new THREE.Raycaster(focus,desired.clone().sub(focus).normalize(),0,focus.distanceTo(desired));const hits=ray.intersectObjects([...cameraWalls,...staticObstacles]);if(hits.length)desired.copy(focus).addScaledVector(ray.ray.direction,Math.max(.5,hits[0].distance-.25));
  // If a post is behind the driver, pull the camera toward the player instead of allowing it through the post.
  for(const o of staticObstacles){const dx=desired.x-o.position.x,dz=desired.z-o.position.z;if(dx*dx+dz*dz<1.1*1.1) desired.lerp(new THREE.Vector3(player.position.x,5.15,player.position.z),.5);}
  return desired;
}
// Damage is event-driven: gentle contact leaves both condition and UI untouched.
let truckHP=100,lastImpact=0,truckHPUntil=0,palletHPUntil=0,shownPallet=null;
const damageHUD=document.querySelector('#damage-hud'),palletHUD=document.querySelector('#pallet-hp');
const bossMessages=['Čo to robíte?! Pozrite sa, ako ste poškodili tento tovar!','Jazdíte príliš neopatrne, škodu vám musím strhnúť z výplaty!','Dávajte väčší pozor, ten náklad má vysokú hodnotu!','Takto nemôžete v sklade jazdiť, sústreďte sa na prácu!'];
// Open-front office in the dock area, with a desk, chair and glazed partitions.
const officeObjectsBefore=new Set(scene.children);geo(4,.12,4,M(0x9ca5a0),officeX,.18,officeZ);geo(.12,3,4,new THREE.MeshStandardMaterial({color:0x9edce1,transparent:true,opacity:.26,roughness:.2,metalness:.15,depthWrite:false}),officeX-2,1.6,officeZ);geo(4,3,.12,new THREE.MeshStandardMaterial({color:0x9edce1,transparent:true,opacity:.26,roughness:.2,metalness:.15,depthWrite:false}),officeX,1.6,officeZ-2);geo(2,.16,.85,M(0x84644a),officeX,1.1,officeZ+.2);for(const dx of [-.8,.8])geo(.12,1,.12,M(0x34434b),officeX+dx,.55,officeZ+.2);geo(.8,.5,.09,M(0x243841),officeX,1.48,officeZ+.15);geo(.7,.4,.02,M(0x68aab7),officeX,1.48,officeZ+.21);geo(.75,.15,.7,M(0x253441),officeX,.65,officeZ-.8);geo(.75,.75,.12,M(0x253441),officeX,1.05,officeZ-1.15);const officeSign=label('KANCELÁRIA VEDÚCEHO','#123e59','#ffffff',800,160);officeSign.scale.set(3.8,.76,1);officeSign.position.set(officeX,3.4,officeZ+.1);scene.add(officeSign);geo(.7,.08,.7,new THREE.MeshBasicMaterial({color:0xe4faff}),officeX,3.05,officeZ);
const officeObjects=scene.children.filter(object=>!officeObjectsBefore.has(object));
const boss=new THREE.Group();scene.add(boss);boss.position.set(officeX,-.35,officeZ-.8);
function bossPart(w,h,d,material,x,y,z,parent=boss){const mesh=new THREE.Mesh(boxGeometry(w,h,d),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
bossPart(.68,.8,.35,M(0xffa51d),0,1.3,0);bossPart(.72,.11,.38,M(0xf1e46a),0,1.32,0);bossPart(.42,.42,.4,M(0xe4ad87),0,1.94,0);bossPart(.49,.12,.46,M(0xffce22),0,2.18,0);bossPart(.42,.5,.08,M(0x334d5a),.48,1.1,.13);
const bossArms=[],bossLegs=[];for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.41,1.6,0);boss.add(arm);bossPart(.18,.65,.2,M(0xffa51d),0,-.3,0,arm);bossPart(.16,.15,.2,M(0xe4ad87),0,-.65,0,arm);bossArms.push(arm);const leg=new THREE.Group();leg.position.set(side*.19,.92,0);boss.add(leg);bossPart(.22,.8,.25,M(0x253544),0,-.4,0,leg);bossPart(.24,.12,.38,M(0x172126),0,-.8,-.05,leg);bossLegs.push(leg);}
let bossState='idle',bossTimer=0,bossHome=new THREE.Vector3(officeX,0,officeZ-.8),bossLine=0;bossLegs.forEach(l=>l.rotation.x=-Math.PI/2);const bossNotice=document.querySelector('#boss-message'),bossBubble=document.querySelector('#boss-bubble');
function speakBoss(text){try{if(!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined')return;const voices=window.speechSynthesis.getVoices(),voice=voices.find(v=>v.lang.toLowerCase().startsWith('sk'));if(!voice)return;const utterance=new SpeechSynthesisUtterance(text);utterance.lang='sk-SK';utterance.voice=voice;utterance.rate=1.04;window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);}catch{}}
function summonBoss(){if(bossState!=='idle'){bossTimer=Math.max(bossTimer,2);return;}const text=bossMessages[bossLine++%bossMessages.length];boss.position.copy(bossHome);bossLegs.forEach(l=>l.rotation.x=0);bossArms.forEach(a=>{a.rotation.x=0;a.rotation.z=0;});boss.visible=true;bossState='approach';bossTimer=0;bossNotice.textContent='VEDÚCI SKLADU: '+text;bossNotice.style.opacity='1';bossBubble.textContent=text;speakBoss(text);}
function updateBoss(dt,now){if(bossState==='idle')return;const target=bossState==='return'?bossHome:player.position;const dx=target.x-boss.position.x,dz=target.z-boss.position.z,d=Math.hypot(dx,dz);if(bossState==='approach'||bossState==='return'){const stop=bossState==='return'?.12:2.25;if(d>stop){const step=Math.min(d-stop,7*dt);boss.position.x+=dx/d*step;boss.position.z+=dz/d*step;boss.rotation.y=Math.atan2(dx,dz);bossLegs[0].rotation.x=Math.sin(now*.018)*.7;bossLegs[1].rotation.x=-bossLegs[0].rotation.x;bossArms[0].rotation.x=-bossLegs[0].rotation.x;bossArms[1].rotation.x=-bossLegs[1].rotation.x;}else if(bossState==='approach'){bossState='angry';bossTimer=5;bossLegs.forEach(l=>l.rotation.x=0);}else{bossState='idle';boss.position.copy(bossHome);boss.position.y=-.35;boss.rotation.y=0;bossLegs.forEach(l=>l.rotation.x=-Math.PI/2);bossArms.forEach(a=>{a.rotation.x=0;a.rotation.z=0;});bossNotice.style.opacity='0';bossBubble.style.opacity='0';return;}}else{bossTimer-=dt;boss.rotation.y=Math.atan2(dx,dz);bossArms[0].rotation.z=1.1+Math.sin(now*.014)*.4;bossArms[1].rotation.z=-1.1-Math.sin(now*.016)*.4;if(bossTimer<=0){bossState='return';bossNotice.style.opacity='0';}}}
function hpMarkup(title,hp){return title+' '+Math.max(0,Math.round(hp))+' / 100<div class="hp-bar"><span style="width:'+Math.max(0,hp)+'%"></span></div>';}
function chargeDamage(amount,label){balance-=amount;transactions.push({amount:-amount,label});document.querySelector('#balance').textContent=balance+' €';updateAccount();toast(label+' −'+amount+' €');}
function harmPallet(p,damage,now){if(!p)return;p.userData.hp=Math.max(0,(p.userData.hp??100)-damage);shownPallet=p;palletHPUntil=now+3500;palletHUD.innerHTML=hpMarkup('PALETA',p.userData.hp);if(p.userData.hp<=0){chargeDamage(15,'Škoda na tovare');p.userData.hp=100;}}
function collisionDamage(speed,now){if(speed<10||now-lastImpact<900)return;lastImpact=now;chargeDamage(5,'Pokuta za náraz');const damage=Math.max(8,Math.min(45,Math.round((speed-6)*1.4)));truckHP=Math.max(0,truckHP-damage);truckHPUntil=now+3500;damageHUD.innerHTML=hpMarkup('VOZÍK',truckHP);if(truckHP<=0){chargeDamage(25,'Oprava vozíka');truckHP=100;}if(carrying)harmPallet(carrying,damage,now);else{const fx=player.position.x-Math.sin(heading)*1.5,fz=player.position.z-Math.cos(heading)*1.5;let closest=null,best=2.05;for(const spot of spots){const d=Math.hypot(spot.x-fx,spot.z-fz);if(d<best){const level=Math.max(0,Math.min(LEVELS-1,Math.round(forkHeight/LEVEL_STEP)));if(spot.stack[level]){closest=spot.stack[level];best=d;}}}if(closest)harmPallet(closest,damage,now);}summonBoss();}
function worldOverlay(element,point,visible){if(!visible){element.style.opacity='0';return;}const p=point.clone().project(camera);const onScreen=p.z>=-1&&p.z<=1&&Math.abs(p.x)<=1&&Math.abs(p.y)<=1;element.style.opacity=onScreen?'1':'0';if(onScreen){element.style.left=((p.x+1)*innerWidth/2)+'px';element.style.top=((1-p.y)*innerHeight/2)+'px';}}
function updateDamageUI(now){const truckPoint=player.position.clone();truckPoint.y=4;worldOverlay(damageHUD,truckPoint,now<truckHPUntil);if(shownPallet&&now<palletHPUntil){const position=new THREE.Vector3();shownPallet.getWorldPosition(position);position.y+=1.55;worldOverlay(palletHUD,position,true);}else palletHUD.style.opacity='0';const point=boss.position.clone();point.y+=2.55;worldOverlay(bossBubble,point,bossState==='approach'||bossState==='angry');}
let blast=null;
function playExplosion(){try{const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return;const ac=new AudioContextClass(),duration=1.5,buffer=ac.createBuffer(1,Math.floor(ac.sampleRate*duration),ac.sampleRate),samples=buffer.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.exp(-i/ac.sampleRate*4);const noise=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();noise.buffer=buffer;filter.type='lowpass';filter.frequency.value=700;gain.gain.setValueAtTime(.32,ac.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ac.currentTime+duration);noise.connect(filter).connect(gain).connect(ac.destination);noise.start();noise.stop(ac.currentTime+duration);noise.onended=()=>ac.close();}catch{}}
function explodeOffice(){if(gameOver)return;gameOver=true;velocity=0;for(const key in keys)keys[key]=false;if(phoneOpen)togglePhone(false);if(window.speechSynthesis)window.speechSynthesis.cancel();for(const object of officeObjects)object.visible=false;boss.visible=false;bossNotice.style.opacity='0';bossBubble.style.opacity='0';const particles=[];for(let i=0;i<45;i++){const smoke=i>=28,mesh=new THREE.Mesh(smoke?new THREE.SphereGeometry(.19+Math.random()*.22,7,5):boxGeometry(.12+Math.random()*.22,.12+Math.random()*.22,.12+Math.random()*.22),new THREE.MeshBasicMaterial({color:smoke?0x464546:(i%3===0?0xffe26b:i%3===1?0xff6a17:0x556875),transparent:true,opacity:.95,depthWrite:false}));mesh.position.set(officeX+(Math.random()-.5)*2,1.3+Math.random()*1.5,officeZ+(Math.random()-.5)*2);scene.add(mesh);particles.push({mesh,vx:(Math.random()-.5)*8,vy:1+Math.random()*7,vz:(Math.random()-.5)*8,smoke});}const flash=new THREE.PointLight(0xff9b3b,150,22);flash.position.set(officeX,2,officeZ);scene.add(flash);blast={particles,flash,age:0};playExplosion();firedModal.hidden=false;document.querySelector('#restart-game').focus({preventScroll:true});}
function updateBlast(dt){if(!blast)return;blast.age+=dt;blast.flash.intensity=Math.max(0,150*(1-blast.age*2));for(const p of blast.particles){p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=p.vy*dt;p.mesh.position.z+=p.vz*dt;p.vy-=(p.smoke?1.2:7)*dt;p.mesh.rotation.x+=dt*2;p.mesh.rotation.z+=dt*3;p.mesh.material.opacity=Math.max(0,1-blast.age/(p.smoke?2.8:1.8));if(p.smoke)p.mesh.scale.addScalar(dt*.65);}if(blast.age>2.8){for(const p of blast.particles){scene.remove(p.mesh);p.mesh.material.dispose();}scene.remove(blast.flash);blast=null;}}
let heading=0,last=performance.now(),velocity=0,travelledMetres=0;
const maxForward=25/3.6/METRES_PER_UNIT,maxReverse=12/3.6/METRES_PER_UNIT;
function approach(value,target,amount){return value<target?Math.min(target,value+amount):Math.max(target,value-amount);}
const digitSegments=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abfgcd'];const speedElement=document.querySelector('#speed');speedElement.innerHTML=Array.from({length:3},()=>'<span class="digit">'+Array.from('abcdefg',v=>'<i class="seg '+v+'"></i>').join('')+'</span>').join('');const digitNodes=[...speedElement.children];
function drawSpeed(value){const text=String(Math.min(999,Math.round(value))).padStart(3,'0');for(let i=0;i<3;i++)for(const seg of digitNodes[i].children)seg.classList.toggle('on',digitSegments[Number(text[i])].includes(seg.classList[1]));speedElement.setAttribute('aria-label','Rýchlosť '+text+' km/h');document.querySelector('#speed-needle').setAttribute('transform','rotate('+(-90+Math.min(25,value)/25*180)+' 120 112)');}
let steering=0;
function loop(now){const dt=Math.min(.04,(now-last)/1000);last=now;if(!gameStarted||gameOver){if(gameOver){updateBlast(dt);if(blast&&blast.age<1.2){const strength=(1-blast.age/1.2)*.12;camera.position.x+=(Math.random()-.5)*strength;camera.position.y+=(Math.random()-.5)*strength;}}renderer.render(scene,camera);requestAnimationFrame(loop);return;}const turn=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);steering=approach(steering,turn*.58,2.6*dt);for(const pivot of rearSteer)pivot.rotation.y=-steering;const drive=(keys.w||keys.arrowup?1:0)+(keys.s||keys.arrowdown?-1:0),desired=drive>0?maxForward:drive<0?-maxReverse:0;velocity=approach(velocity,desired,(drive?6.5:9)*dt);const distance=velocity*dt,steps=Math.max(1,Math.ceil(Math.abs(distance)/.12));for(let i=0;i<steps;i++){const step=distance/steps,directionChange=-Math.abs(step)*Math.tan(steering)/1.45,angle=heading+directionChange,frontX=player.position.x-Math.sin(heading)*.7,frontZ=player.position.z-Math.cos(heading)*.7,nx=frontX+Math.sin(angle)*.7-Math.sin(angle)*step,nz=frontZ+Math.cos(angle)*.7-Math.cos(angle)*step;if(Math.abs(step)>0.00001&&officeCollision(nx,nz,angle)){explodeOffice();break;}if(!blocked(nx,nz,angle)&&roofClear(nx,nz,angle,forkHeight)&&loadMoveAllowed(nx,nz,angle,forkHeight)){player.position.x=nx;player.position.z=nz;heading=angle;travelledMetres+=Math.abs(step)*METRES_PER_UNIT;for(const wheel of rollingWheels)wheel.rotation.x-=step/.4;}else{collisionDamage(Math.abs(velocity)*METRES_PER_UNIT*3.6,now);velocity=0;break;}}player.rotation.y=heading;const speed=Math.abs(velocity)*METRES_PER_UNIT*3.6;drawSpeed(speed);document.querySelector('#odometer').textContent=(travelledMetres/1000).toFixed(3).padStart(7,'0')+' km';
  if(truckAnimation){const elapsed=(now-truckAnimation.start)/1000;doorL.position.x=-4.3+Math.min(elapsed,1.2)*2.375;doorR.position.x=4.3-Math.min(elapsed,1.2)*2.375;if(elapsed>1.2&&elapsed<5)activeTrailer.position.z=-Math.min((elapsed-1.2)*8,24);if(elapsed>=5&&elapsed<8)activeTrailer.position.z=-24+Math.min((elapsed-5)*8,24);if(elapsed>=8){activeTrailer.position.z=0;doorL.visible=doorR.visible=false;for(const p of delivered)activeTrailer.remove(p);delivered.length=0;if(truckAnimation.finishedMode==='loading'){jobMode='unloading';let lastKind=-1;for(const t of targets){let kind=Math.floor(Math.random()*cargoNames.length);if(kind===lastKind)kind=(kind+1)%cargoNames.length;lastKind=kind;const item=pallet(kind,'',0);item.position.set(t.x,.2,t.z);scene.add(item);delivered.push(item);t.pallet=item;t.occupied=true;}}else{jobMode='loading';targets.forEach(t=>{t.occupied=false;t.pallet=null;});}truckAnimation=null;newJob();}}
  const nextHeight=THREE.MathUtils.clamp(forkHeight+((keys.u?1:0)-(keys.j?1:0))*1.4*dt,0,(LEVELS-1)*LEVEL_STEP+.3);if(roofClear(player.position.x,player.position.z,heading,nextHeight)&&loadMoveAllowed(player.position.x,player.position.z,heading,nextHeight))forkHeight=nextHeight;const mast=mastPositions(forkHeight);innerMast.position.y=mast.first;upperMast.position.y=mast.second;forkLift.position.y=forkHeight;cameraDistance=THREE.MathUtils.clamp(cameraDistance+((keys.l?1:0)-(keys.o?1:0))*5*dt,3.5,15);document.querySelector('#lift').textContent=`${(forkHeight*METRES_PER_UNIT).toFixed(2)} m`;const seconds=Math.floor((now-taskStart)/1000);document.querySelector('#timer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  if(job&&!carrying){const [p,t,l]=current(),unload=jobMode==='unloading',check=pickupCheck(unload?t:p),needed=unload?.2:l*LEVEL_STEP,code=unload?t.id:levelCode(p.id,l);if(check.near&&check.aligned)status.textContent=Math.abs(forkHeight-needed)<.22?'PALETA JE PRIPRAVENÁ — STLAČTE E.':`${code}: nastavte vidly na ${(needed*METRES_PER_UNIT).toFixed(2)} m (U/J).`;else if(check.near)status.textContent='STE PRI PALETE — NATOČTE VIDLY PRIAMO K NEJ.';else status.textContent=`BEZ PALETY • ${unload?'RAMPA 2 / ':''}${code}. Príďte k palete.`;}
  // Distant stock remains in the simulation but is not rendered until nearby.
  for(const spot of spots){const visible=Math.abs(spot.z-player.position.z)<50;for(const p of spot.stack)if(p&&p.visible!==visible)p.visible=visible;}
  if(checkpointBeam.visible)beamMaterial.opacity=.11+.045*(1+Math.sin(now*.003))/2;
  updateBoss(dt,now);const ideal=cameraPosition();camera.position.lerp(ideal,1-Math.exp(-8*dt));const look=new THREE.Vector3(player.position.x-Math.sin(heading)*1.45,1.25,player.position.z-Math.cos(heading)*1.45);camera.lookAt(look);updateDamageUI(now);renderer.render(scene,camera);requestAnimationFrame(loop); }
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
camera.position.copy(cameraPosition());camera.lookAt(new THREE.Vector3(player.position.x,1.25,player.position.z-1.45));renderer.render(scene,camera);
window.dispatchEvent(new Event('warehouse-ready'));
requestAnimationFrame(loop);
