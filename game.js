import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const sceneRoot=document.querySelector('#scene');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x03070c);scene.fog=new THREE.Fog(0x03070c,105,230);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,300);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;renderer.domElement.style.filter='contrast(1.04) saturate(1.08)';sceneRoot.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xb4d9ee,0x080e18,.86));scene.add(new THREE.AmbientLight(0x243b50,.28));
const keyLight=new THREE.DirectionalLight(0xc8e4ff,1.55);keyLight.position.set(-9,20,8);keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.camera.left=-24;keyLight.shadow.camera.right=24;keyLight.shadow.camera.top=22;keyLight.shadow.camera.bottom=-22;keyLight.shadow.bias=-.00035;scene.add(keyLight);const rimLight=new THREE.DirectionalLight(0x28b9e8,.72);rimLight.position.set(8,9,-14);scene.add(rimLight);
const white=new THREE.MeshStandardMaterial({color:0x0b151f,roughness:.82,metalness:.12});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(240,140),new THREE.MeshStandardMaterial({color:0x101923,roughness:.48,metalness:.22}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);const floorLine=new THREE.MeshStandardMaterial({color:0x273846,roughness:.7,metalness:.15});for(let x=-110;x<=110;x+=10){const l=new THREE.Mesh(new THREE.BoxGeometry(.025,.012,130),floorLine);l.position.set(x,.012,0);scene.add(l)}for(let z=-60;z<=60;z+=10){const l=new THREE.Mesh(new THREE.BoxGeometry(230,.012,.025),floorLine);l.position.set(0,.013,z);scene.add(l)}const edgeMat=new THREE.MeshStandardMaterial({color:0x2c5366,emissive:0x0a3042,emissiveIntensity:.5,metalness:.6,roughness:.3});for(const z of [-62,62]){const edge=new THREE.Mesh(new THREE.BoxGeometry(230,.12,.22),edgeMat);edge.position.set(0,.08,z);scene.add(edge)}
const wallMat=new THREE.MeshStandardMaterial({color:0x101d29,roughness:.88,metalness:.16});
function wall(w,h,d,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;scene.add(m)}
wall(240,16,.5,0,8,-70);wall(240,16,.5,0,8,70);wall(.5,16,140,-120,8,0);wall(.5,16,140,120,8,0);wall(240,.35,140,0,16,0);
const grid=new THREE.GridHelper(240,120,0x173b4b,0x102532);grid.position.y=.012;scene.add(grid);
const cyanLine=new THREE.MeshStandardMaterial({color:0x25b9d4,emissive:0x087d9b,emissiveIntensity:1.1,metalness:.25});
for(const z of [-60,-45,-30,-15,0,15,30,45,60]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(236,.045,.12),cyanLine);stripe.position.set(0,.04,z);scene.add(stripe)}

for(const x of [-12,0,12]){const lamp=new THREE.PointLight(0x40c9ee,2.2,20);lamp.position.set(x,9,0);scene.add(lamp);}

const enemyRoster=[
["BLOOD CREW BOSS","human",0x9b263d,["RED CAPS","STREET RUNNERS","BLOCK GUARDS","HEAVY CREW","LOOKOUTS"]],
["CRIP CREW BOSS","human",0x2358bc,["BLUE CAPS","CORNER RUNNERS","BLOCK GUARDS","HEAVY CREW","LOOKOUTS"]],
["BUSINESS TYCOON","human",0x8b9298,["ASSISTANTS","SECURITY","ACCOUNTANTS","EXECUTIVES","COURIERS"]],
["ANGRY WITCH","witch",0x8c38ba,["COVEN SCOUTS","HEX CASTERS","POTION KEEPERS","BROOM RIDERS","SHADOW CATS"]],
["HUGE DRAGON","dragon",0xc44a22,["WYRMLINGS","FIRE DRAKES","WING GUARDS","SCALE BRUTES","CLAW STALKERS"]],
["WEREWOLF","wolf",0x62513b,["WOLF SCOUTS","MOON HOWLERS","PACK GUARDS","FERAL RUNNERS","ALPHA CUBS"]],
["STUDIO ENGINEER BOSS","engineer",0x247d9d,["SOUND TECHS","STAGE HANDS","MIX ENGINEERS","ROAD CREW","STUDIO SECURITY"]],
["CHEF COOK","chef",0xb98d47,["LINE COOKS","DISHWASHERS","SOUS CHEFS","WAITERS","PANTRY GUARDS"]],
["GIANT ROACH","roach",0x557d26,["NYMPH ROACHES","WINGED BUGS","SHELL TANKS","SWARMERS","LARVA BRUTES"]],
["GIANT ALIEN","alien",0x299d9d,["GRAY SCOUTS","PROBE DRONES","TENTACLE GUARDS","VOID BRUTES","ALIEN SLIMES"]],
["BLACK KNIGHT","knight",0x222b38,["BLACK GUARD SQUIRES","DARKSTEEL SHIELDMEN","RAVEN KNIGHTS","OBSIDIAN LANCERS","DREADBLADE FOOTMEN"]]
];
function spawnTestEnemy(name,type,color,x,z,boss){
 const g=new THREE.Group();g.position.set(x,0,z);const s=boss?1.5:1;
 const armor=new THREE.MeshStandardMaterial({color,roughness:.7,metalness:type==="knight"?.45:.1}),dark=new THREE.MeshStandardMaterial({color:0x171b22}),skin=new THREE.MeshStandardMaterial({color:type==="alien"?0x7dd7c6:type==="witch"?0xb7a0c9:type==="dragon"?0x8d4a2b:type==="wolf"?0x514536:0xb58b70}),glow=new THREE.MeshStandardMaterial({color:0xffd34e,emissive:0xffa51a,emissiveIntensity:.8});
 function p(geo,m,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x*s,y*s,z*s);o.scale.setScalar(s);o.castShadow=true;g.add(o)}
 if(type==="roach"){p(new THREE.SphereGeometry(.55,12,8),armor,0,1,.1);p(new THREE.SphereGeometry(.3,10,8),dark,0,1.1,-.4);for(let k=0;k<3;k++)for(const side of [-1,1])p(new THREE.CylinderGeometry(.04,.07,.6,6),dark,side*(.35+k*.1),.6,k*.15);p(new THREE.SphereGeometry(.17,8,6),glow,0,1.3,-.6)}
 else{p(new THREE.CapsuleGeometry(type==="dragon"?.35:.27,type==="dragon"?.9:.7,4,8),armor,0,1.15,0);p(new THREE.SphereGeometry(type==="alien"?.36:.26,12,8),skin,0,2.05,0);p(new THREE.CapsuleGeometry(.1,.55,4,6),armor,-.34,1.1,0);p(new THREE.CapsuleGeometry(.1,.55,4,6),armor,.34,1.1,0);p(new THREE.CapsuleGeometry(.1,.6,4,6),dark,-.14,.42,0);p(new THREE.CapsuleGeometry(.1,.6,4,6),dark,.14,.42,0);
 if(type==="witch"){p(new THREE.ConeGeometry(.38,.7,7),dark,0,2.55,0);p(new THREE.ConeGeometry(.58,.15,9),armor,0,2.36,0);p(new THREE.CylinderGeometry(.04,.06,.8,6),dark,.48,1.1,0);p(new THREE.SphereGeometry(.16,8,6),glow,.5,1.5,0)}
 if(type==="dragon"){p(new THREE.ConeGeometry(.2,.5,6),armor,-.2,2.35,0);p(new THREE.ConeGeometry(.2,.5,6),armor,.2,2.35,0);p(new THREE.BoxGeometry(1.3,.08,.8),armor,0,1.75,.2)}
 if(type==="wolf"){p(new THREE.ConeGeometry(.17,.4,6),armor,-.16,2.3,0);p(new THREE.ConeGeometry(.17,.4,6),armor,.16,2.3,0)}
 if(type==="alien"){p(new THREE.SphereGeometry(.12,8,6),glow,-.16,2.12,-.25);p(new THREE.SphereGeometry(.12,8,6),glow,.16,2.12,-.25)}
 if(type==="knight"){p(new THREE.BoxGeometry(.62,.22,.3),dark,0,1.72,0);p(new THREE.BoxGeometry(.42,.48,.36),dark,0,2.12,0);p(new THREE.ConeGeometry(.22,.35,4),armor,0,2.48,0);p(new THREE.BoxGeometry(.08,.8,.06),armor,.58,1.55,-.2)}
 if(type==="chef"){p(new THREE.CylinderGeometry(.24,.2,.18,8),new THREE.MeshStandardMaterial({color:0xffffff}),0,2.32,0);p(new THREE.SphereGeometry(.2,8,6),new THREE.MeshStandardMaterial({color:0xffffff}),0,2.4,0)}
 if(["human","engineer","chef"].includes(type)){p(new THREE.BoxGeometry(.16,.14,.58),dark,.42,1.1,-.34);p(new THREE.CylinderGeometry(.025,.025,.4,6),glow,.42,1.12,-.7)}
 }
 const cv=document.createElement("canvas");cv.width=512;cv.height=96;const ctx=cv.getContext("2d");ctx.fillStyle="#06121d";ctx.fillRect(0,0,512,96);ctx.strokeStyle="#"+color.toString(16).padStart(6,"0");ctx.lineWidth=6;ctx.strokeRect(3,3,506,90);ctx.fillStyle="#fff";ctx.font="bold 26px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(name,256,48);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const tag=new THREE.Mesh(new THREE.PlaneGeometry(7,1.3),new THREE.MeshBasicMaterial({map:tx,transparent:true,side:THREE.DoubleSide,depthWrite:false}));tag.position.set(0,boss?5.1:3.6,0);g.add(tag);g.userData={enemy:true,name,type,boss,frozen:true};scene.add(g);
}
enemyRoster.forEach((f,i)=>{const x=-50+i*10;spawnTestEnemy(f[0],f[1],f[2],x,-24,true);f[3].forEach((n,j)=>spawnTestEnemy(n,f[1],f[2],x,-12-j*5,false));});

// BluunbiRoom Boss Testing machine lineup — 9 physical inspection stations in ShooterLand.
const machineStations=[
 {id:"weapon",name:"WEAPON FORGE",desc:"Weapon blueprints and damage upgrades",color:0x57d9f5},
 {id:"gear",name:"GEAR ARMOR",desc:"Armor protection and survivability upgrades",color:0x80e2ad},
 {id:"craft",name:"FABRICATOR",desc:"Craft field supplies and equipment",color:0xc49cff},
 {id:"home",name:"HOME FABRICATOR",desc:"Unlock home furniture, decor and build items",color:0xffc36b},
 {id:"pet",name:"COMPANION POD",desc:"Pet catalogue and companion training upgrades",color:0xe88cff},
 {id:"bulletUpgrade",name:"BULLET UPGRADE MACHINE",desc:"Five levels of bullet firepower upgrades",color:0xff6a22},
 {id:"droneBuilder",name:"DRONE BUILDER",desc:"Drone design and fabrication bay",color:0x73e8ff},
 {id:"shop",name:"SHOP TERMINAL",desc:"Buy gear, furniture, pets and home items",color:0xff9b59},
 {id:"homeHub",name:"HOME CUSTOMIZER",desc:"Player development, home level and personal setup",color:0xff5fbd}
];
const machineObjects=[];
machineStations.forEach((station,i)=>{
 const x=-52+i*13,z=-51,c=station.color;
 const rig=new THREE.Group();rig.position.set(x,0,z);rig.userData={machineStation:true,stationId:station.id,stationName:station.name,stationDescription:station.desc};scene.add(rig);
 const frame=new THREE.MeshStandardMaterial({color:0x172632,metalness:.82,roughness:.25});
 const trim=new THREE.MeshStandardMaterial({color:0xc6a45f,metalness:.86,roughness:.2});
 const glow=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.25,metalness:.32,roughness:.22});
 const part=(geo,material,px,py,pz)=>{const m=new THREE.Mesh(geo,material);m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;rig.add(m);return m};
 part(new THREE.BoxGeometry(5.1,.22,3.1),trim,0,.12,0);
 part(new THREE.BoxGeometry(4.5,2.9,2.35),frame,0,1.65,-.12);
 part(new THREE.BoxGeometry(3.4,1.35,.12),glow,0,2.05,1.12);
 part(new THREE.BoxGeometry(3.65,.18,.16),trim,0,2.82,1.2);
 part(new THREE.BoxGeometry(.18,2.05,.16),trim,-1.82,1.75,1.2);
 part(new THREE.BoxGeometry(.18,2.05,.16),trim,1.82,1.75,1.2);
 part(new THREE.CylinderGeometry(.25,.32,.55,10),glow,0,3.05,0);
 const cv=document.createElement("canvas");cv.width=1024;cv.height=180;const ctx=cv.getContext("2d");
 ctx.fillStyle="#07131e";ctx.fillRect(0,0,1024,180);ctx.strokeStyle="#"+c.toString(16).padStart(6,"0");ctx.lineWidth=9;ctx.strokeRect(6,6,1012,168);ctx.fillStyle="#f2fbff";ctx.font="bold 48px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(station.name,512,92);
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const label=new THREE.Mesh(new THREE.PlaneGeometry(6.5,1.14),new THREE.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false,side:THREE.DoubleSide}));label.position.set(0,4.55,1.25);rig.add(label);
 const beacon=new THREE.PointLight(c,1.4,9);beacon.position.set(0,3.2,0);rig.add(beacon);
 machineObjects.push(rig);
});


const mat=(color,roughness=.7)=>new THREE.MeshStandardMaterial({color,roughness});
const skin=mat(0xb68b6a),shirt=mat(0xf2f2f2),pants=mat(0x111820),boots=mat(0x090d12),gunDark=mat(0x080c10,.45),gold=mat(0xb58a35,.4);
const player=new THREE.Group();player.position.set(0,0,0);scene.add(player);
function part(parent,geo,material,pos){const m=new THREE.Mesh(geo,material);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const body=part(player,new THREE.CapsuleGeometry(.36,.72,5,10),shirt,[0,1.35,0]);body.scale.set(1,.88,.72);
part(player,new THREE.SphereGeometry(.26,16,12),skin,[0,2.12,0]);
part(player,new THREE.SphereGeometry(.24,16,12),mat(0x171311),[0,2.02,.055]);
part(player,new THREE.SphereGeometry(.255,20,12,0,Math.PI*2,0,Math.PI*.52),mat(0x101316),[0,2.12,.015]);
part(player,new THREE.BoxGeometry(.49,.045,.31),mat(0x101316),[0,2.08,-.09]);
for(const x of [-.105,.105]){part(player,new THREE.BoxGeometry(.16,.105,.025),mat(0x111820,.35,.25),[x,1.91,-.245]);part(player,new THREE.BoxGeometry(.125,.075,.018),mat(0xd8e2e8,.25),[x,1.91,-.263]);}
part(player,new THREE.BoxGeometry(.16,.045,.045),mat(0x211814),[0,1.78,-.235]);
const badge=part(player,new THREE.CylinderGeometry(.205,.205,.035,32),mat(0xf2c21c,.55),[0,1.17,-.302]);badge.rotation.x=Math.PI/2;
const leftLeg=new THREE.Group(),rightLeg=new THREE.Group();leftLeg.position.set(-.15,.95,0);rightLeg.position.set(.15,.95,0);player.add(leftLeg,rightLeg);
part(leftLeg,new THREE.CapsuleGeometry(.13,.57,4,8),pants,[0,-.3,0]);const leftBoot=new THREE.Group();leftBoot.position.set(0,-.58,0);leftLeg.add(leftBoot);part(leftBoot,new THREE.BoxGeometry(.19,.13,.3),boots,[0,-.07,.07]);part(leftBoot,new THREE.BoxGeometry(.195,.025,.24),mat(0x252d35,.6),[0,-.12,.075]);
part(rightLeg,new THREE.CapsuleGeometry(.13,.57,4,8),pants,[0,-.3,0]);const rightBoot=new THREE.Group();rightBoot.position.set(0,-.58,0);rightLeg.add(rightBoot);part(rightBoot,new THREE.BoxGeometry(.19,.13,.3),boots,[0,-.07,.07]);part(rightBoot,new THREE.BoxGeometry(.195,.025,.24),mat(0x252d35,.6),[0,-.12,.075]);
const shirtDetail=mat(0xd5dce1,.58),stitchMat=mat(0x9aa7b0,.72),beltMat=mat(0x242a30,.42,.18);part(player,new THREE.TorusGeometry(.115,.025,6,16),shirtDetail,[0,1.76,-.19]).rotation.x=Math.PI/2;part(player,new THREE.BoxGeometry(.66,.07,.12),beltMat,[0,.91,.015]);part(player,new THREE.BoxGeometry(.12,.09,.04),gold,[0,.91,-.07]);part(player,new THREE.BoxGeometry(.16,.035,.04),stitchMat,[-.23,1.42,-.25]);part(player,new THREE.BoxGeometry(.16,.035,.04),stitchMat,[.23,1.42,-.25]);const leftArm=new THREE.Group(),rightArm=new THREE.Group();leftArm.position.set(-.36,1.72,0);rightArm.position.set(.36,1.72,0);player.add(leftArm,rightArm);
part(leftArm,new THREE.CapsuleGeometry(.105,.48,5,10),shirt,[0,-.25,0]);part(leftArm,new THREE.SphereGeometry(.11,12,10),skin,[0,-.51,-.02]);part(leftArm,new THREE.CylinderGeometry(.108,.108,.065,12),shirtDetail,[0,-.44,0]);
part(rightArm,new THREE.CapsuleGeometry(.105,.48,5,10),shirt,[0,-.25,0]);part(rightArm,new THREE.SphereGeometry(.11,12,10),skin,[0,-.51,-.02]);part(rightArm,new THREE.CylinderGeometry(.108,.108,.065,12),shirtDetail,[0,-.44,0]);
const gunRoot=new THREE.Group();gunRoot.position.set(.22,1.56,-.38);player.add(gunRoot);
const backWeaponRig=new THREE.Group();backWeaponRig.position.set(0,1.42,.19);player.add(backWeaponRig);
const weaponDefs=[
 {id:'ak',name:'AK-47',type:'automatic',mag:30,rate:125,speed:42,spread:.012,recoil:.028,reload:1.65,color:0x333b43,level:30,ram:1800},
 {id:'uzi',name:'Uzi (Mini Uzi)',type:'machine',mag:32,rate:78,speed:36,spread:.026,recoil:.019,reload:1.35,color:0x242a31,level:25,ram:1250},
 {id:'g19',name:'Glock 19',type:'pistol',mag:15,rate:330,speed:34,spread:.004,recoil:.018,reload:1.15,color:0x343a42,level:5,ram:100},
 {id:'g17',name:'Glock 17',type:'pistol',mag:17,rate:310,speed:35,spread:.004,recoil:.018,reload:1.18,color:0x343a42,level:7,ram:175},
 {id:'deagle',name:'Desert Eagle',type:'pistol',mag:7,rate:420,speed:40,spread:.008,recoil:.038,reload:1.55,color:0x747b82,level:9,ram:250},
 {id:'beretta',name:'Beretta 92',type:'pistol',mag:15,rate:300,speed:34,spread:.004,recoil:.019,reload:1.2,color:0x343a42,level:12,ram:350},
 {id:'1911',name:'1911',type:'pistol',mag:8,rate:360,speed:36,spread:.003,recoil:.025,reload:1.4,color:0x343a42,level:16,ram:500},
 {id:'minimac',name:'Mini MAC',type:'machine',mag:32,rate:92,speed:36,spread:.023,recoil:.018,reload:1.32,color:0x252b32,level:10,ram:600},
 {id:'mac10',name:'MAC-10',type:'machine',mag:30,rate:75,speed:37,spread:.028,recoil:.021,reload:1.38,color:0x252b32,level:15,ram:800},
 {id:'mp5',name:'MP5',type:'machine',mag:30,rate:105,speed:39,spread:.016,recoil:.019,reload:1.48,color:0x2b333b,level:20,ram:1000},
 {id:'vector',name:'Vector',type:'machine',mag:25,rate:65,speed:40,spread:.014,recoil:.016,reload:1.42,color:0x2b333b,level:29,ram:1500},
 {id:'m4a1',name:'M4A1',type:'automatic',mag:30,rate:110,speed:43,spread:.009,recoil:.024,reload:1.55,color:0x3a4249,level:38,ram:2200},
 {id:'ak74',name:'AK-74',type:'automatic',mag:30,rate:115,speed:43,spread:.01,recoil:.025,reload:1.6,color:0x414a51,level:46,ram:2600},
 {id:'scarl',name:'SCAR-L',type:'automatic',mag:30,rate:105,speed:44,spread:.008,recoil:.023,reload:1.58,color:0x3c454c,level:54,ram:3000},
 {id:'famas',name:'FAMAS',type:'automatic',mag:25,rate:95,speed:42,spread:.011,recoil:.026,reload:1.52,color:0x414a51,level:59,ram:3500},
 {id:'rpgscout',name:'RPG-Scout',type:'bazooka',mag:1,rate:900,speed:25,spread:.002,recoil:.1,reload:2.5,color:0x596348,level:60,ram:4500},
 {id:'warhead',name:'Warhead',type:'bazooka',mag:1,rate:1050,speed:24,spread:.002,recoil:.12,reload:2.8,color:0x5b5b55,level:85,ram:6000},
 {id:'siegebreaker',name:'Siegebreaker',type:'bazooka',mag:1,rate:1150,speed:26,spread:.001,recoil:.14,reload:3,color:0x454f5b,level:110,ram:7500},
 {id:'titan',name:'Titan',type:'bazooka',mag:1,rate:1250,speed:27,spread:.001,recoil:.16,reload:3.2,color:0x656565,level:135,ram:9000},
 {id:'oblivion',name:'Oblivion',type:'bazooka',mag:1,rate:1350,speed:30,spread:.001,recoil:.18,reload:3.4,color:0x5c3e51,level:165,ram:12000}
];
let weaponIndex=0,ammo=weaponDefs[0].mag,reloading=false,reloadUntil=0,lastShot=0,lookSensitivity=1,health=100,fireHeld=false,moveX=0,moveY=0,lookX=0,lookY=0,lookPointer=null,movePointer=null,dodgeCooldown=0,dodgeTime=0,dodgeDir=0,moveSpeed=5.1,volumeOn=true,cameraKick=0;
const projectiles=[],fx=[];const clock=new THREE.Clock();let yaw=0,pitch=.02,cameraMoveX=0,cameraMoveY=0,cameraPitch=0,walkPhase=0,movementBlend=0;
const cameraOffset=new THREE.Vector3(),lookTarget=new THREE.Vector3(),forward=new THREE.Vector3(),right=new THREE.Vector3(),aimDir=new THREE.Vector3();
function updateHud(){document.querySelector('#weaponName').textContent=weaponDefs[weaponIndex].name;document.querySelector('#ammo').textContent=(reloading?'RELOADING…':ammo+' / '+weaponDefs[weaponIndex].mag);document.querySelector('#health').textContent=health;document.querySelector('#healthFill').style.width=Math.max(0,health)+'%';document.querySelector('#ammoFill').style.width=Math.max(0,ammo/weaponDefs[weaponIndex].mag*100)+'%';}
updateHud();
function sound(kind,weapon=weaponDefs[weaponIndex]){
 if(!volumeOn)return;
 try{
  const ctx=window.gameAudioContext||(window.gameAudioContext=new (window.AudioContext||window.webkitAudioContext)());
  if(ctx.state==='suspended')ctx.resume();const now=ctx.currentTime;
  // Ported BluunbiRoom's per-family firing and reload sound profiles, adapted to every Forge weapon.
  const type=weapon?.type||'automatic';
  const profiles={
   pistol:{low:132,high:1750,duration:.095,volume:.2,metal:2550,body:310,mag:135},
   machine:{low:112,high:2100,duration:.072,volume:.18,metal:2050,body:245,mag:105},
   automatic:{low:78,high:1450,duration:.105,volume:.22,metal:1450,body:185,mag:72},
   bazooka:{low:48,high:850,duration:.22,volume:.34,metal:900,body:75,mag:55}
  };
  const p=profiles[type]||profiles.automatic;
  const noise=(duration,volume,high,delay=0,filterType='bandpass')=>{const n=Math.max(1,Math.floor(ctx.sampleRate*duration)),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=b;f.type=filterType;f.frequency.setValueAtTime(high,now+delay);f.Q.value=.72;gain.gain.setValueAtTime(volume,now+delay);gain.gain.exponentialRampToValueAtTime(.001,now+delay+duration);src.connect(f);f.connect(gain);gain.connect(ctx.destination);src.start(now+delay);src.stop(now+delay+duration)};
  const click=(freq,duration,volume,wave='square',delay=0)=>{const o=ctx.createOscillator(),gain=ctx.createGain();o.type=wave;o.frequency.setValueAtTime(freq,now+delay);o.frequency.exponentialRampToValueAtTime(Math.max(35,freq*.42),now+delay+duration);gain.gain.setValueAtTime(volume,now+delay);gain.gain.exponentialRampToValueAtTime(.001,now+delay+duration);o.connect(gain);gain.connect(ctx.destination);o.start(now+delay);o.stop(now+delay+duration+.01)};
  if(kind==='reload'||kind==='reloadStart'||kind==='reloadEnd'){
   if(kind==='reloadEnd'){click(p.metal,.055,.13);noise(.075,.1,p.metal*.8,.045);click(p.body*1.4,.06,.1,'triangle',.12)}
   else{noise(.11,.13,p.metal);click(p.body,.12,.12,'triangle',.015);click(p.mag,.08,.16,'square',.12);noise(.14,.12,p.metal*.72,.2);click(p.body*1.45,.07,.1,'square',.34)}
   return;
  }
  noise(p.duration,p.volume* (type==='bazooka'?1.35:1),p.high,'0','lowpass');
  click(p.low,.1,type==='bazooka'?.26:.13,'triangle');
  click(type==='pistol'?p.mag:type==='machine'?750:type==='bazooka'?280:520,.055,.035,'square',.025);
 }catch(e){}
}
function buildWeaponModel(parent,index,scale=1){
 const d=weaponDefs[index],bodyMat=mat(d.color,.38),steel=mat(0x69737b,.3,.8),poly=mat(0x242a30,.62,.12),wood=mat(0x493b2a,.72);
 const g=new THREE.Group();parent.add(g);const add=(geo,material,x,y,z)=>part(g,geo,material,[x,y,z]);
 if(d.type==='pistol'){
  add(new THREE.BoxGeometry(.18,.2,.38),bodyMat,0,.04,0);add(new THREE.BoxGeometry(.15,.11,.18),steel,0,.14,-.05);add(new THREE.BoxGeometry(.13,.29,.14),poly,0,-.18,.12);add(new THREE.BoxGeometry(.1,.07,.12),steel,0,.12,-.24);add(new THREE.BoxGeometry(.1,.08,.12),poly,0,-.06,.22);add(new THREE.BoxGeometry(.12,.025,.22),steel,0,.19,-.02);add(new THREE.BoxGeometry(.035,.045,.07),gold,0,.15,-.19);add(new THREE.BoxGeometry(.06,.06,.035),steel,0,.14,-.26);
 }else if(d.type==='machine'){
  add(new THREE.BoxGeometry(.2,.22,.46),bodyMat,0,.04,0);add(new THREE.BoxGeometry(.19,.11,.22),steel,0,.15,-.03);add(new THREE.BoxGeometry(.13,.34,.15),poly,0,-.2,.12);add(new THREE.BoxGeometry(.12,.055,.23),poly,0,-.36,.13);add(new THREE.BoxGeometry(.1,.08,.12),steel,0,.12,-.25);add(new THREE.BoxGeometry(.08,.08,.12),steel,0,.14,-.18);add(new THREE.BoxGeometry(.1,.07,.13),poly,0,-.06,.28);
 }else if(d.type==='bazooka'){
  const tube=part(g,new THREE.CylinderGeometry(.13,.15,1.05,12),bodyMat,[0,.03,0]);tube.rotation.x=Math.PI/2;const rim=part(g,new THREE.TorusGeometry(.14,.025,8,18),steel,[0,.03,-.52]);rim.rotation.y=Math.PI/2;add(new THREE.BoxGeometry(.22,.2,.2),poly,0,-.18,.22);add(new THREE.BoxGeometry(.18,.16,.16),steel,0,.18,.12);add(new THREE.BoxGeometry(.18,.12,.24),poly,0,-.18,-.28);
 }else{
  // Shared rifle silhouette: long barrel, receiver, stock, handguard, curved magazine and sights.
  add(new THREE.BoxGeometry(.2,.2,.62),bodyMat,0,.03,0);add(new THREE.BoxGeometry(.18,.12,.3),d.id==='ak'||d.id==='ak74'?wood:poly,0,.13,-.02);add(new THREE.BoxGeometry(.17,.12,.22),wood,0,.02,-.39);add(new THREE.BoxGeometry(.14,.11,.36),wood,0,-.08,.36);add(new THREE.BoxGeometry(.1,.29,.16),poly,0,-.2,.1);add(new THREE.BoxGeometry(.12,.06,.25),steel,0,.15,-.03);add(new THREE.BoxGeometry(.08,.09,.14),poly,0,.15,-.28);const barrel=part(g,new THREE.CylinderGeometry(.035,.04,.48,10),steel,[0,.025,-.57]);barrel.rotation.x=Math.PI/2;add(new THREE.BoxGeometry(.1,.08,.09),steel,0,.11,-.67);add(new THREE.BoxGeometry(.14,.09,.18),poly,0,-.13,.29);add(new THREE.BoxGeometry(.035,.04,.42),steel,0,.19,-.03);add(new THREE.BoxGeometry(.035,.04,.42),steel,0,.19,.03);add(new THREE.BoxGeometry(.08,.055,.07),gold,0,.2,-.2);
 }
 g.scale.setScalar(scale);return g
}
function selectWeapon(i){weaponIndex=(i+weaponDefs.length)%weaponDefs.length;const d=weaponDefs[weaponIndex];ammo=d.mag;reloading=false;gunRoot.clear();backWeaponRig.clear();buildWeaponModel(gunRoot,weaponIndex,d.type==='bazooka'?.82:1);gunRoot.position.set(.22,1.56,-.38);for(let j=0;j<weaponDefs.length;j++){if(j===weaponIndex)continue;const back=buildWeaponModel(backWeaponRig,j,weaponDefs[j].type==='bazooka'?.52:.68);back.position.set((j%3-1)*.2,.02,(j%2)*.04);back.rotation.set(Math.PI/2,Math.PI,(j%2?.22:-.22));}updateHud();document.querySelector('#weaponName').textContent=d.name.toUpperCase();}
selectWeapon(0);
function reload(){if(reloading||ammo===weaponDefs[weaponIndex].mag)return;reloading=true;reloadUntil=performance.now()+weaponDefs[weaponIndex].reload*1000;sound('reloadStart',weaponDefs[weaponIndex]);updateHud()}
function dodge(side){if(dodgeCooldown>0)return;dodgeDir=side;dodgeTime=.34;dodgeCooldown=.78;player.position.y=.06;
 // Cyan-white wind trails sweep opposite the dodge, matching BluunbiRoom's sidestep effect.
 const gustRoot=new THREE.Group();gustRoot.position.copy(player.position);gustRoot.position.y=.95;gustRoot.rotation.y=yaw;scene.add(gustRoot);
 const gustMat=new THREE.LineBasicMaterial({color:0x9beeff,transparent:true,opacity:.92});
 for(let i=0;i<7;i++){const start=new THREE.Vector3((Math.random()-.5)*.85,(Math.random()-.5)*1.35,.2+Math.random()*.45);const end=start.clone().add(new THREE.Vector3(-side*(.65+Math.random()*.7),.05+Math.random()*.25,-.3-Math.random()*.55));const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,end]),gustMat);gustRoot.add(line)}
 fx.push({obj:gustRoot,life:.32,wind:true,side});
}
function muzzleFlash(pos){const light=new THREE.PointLight(0xffd9a0,6,3.8);light.position.copy(pos);scene.add(light);fx.push({obj:light,life:.07});const cone=new THREE.Mesh(new THREE.ConeGeometry(.13,.42,7),new THREE.MeshBasicMaterial({color:0xffe0a0,transparent:true,opacity:.95,side:THREE.DoubleSide}));cone.position.copy(pos);cone.rotation.x=Math.PI/2;scene.add(cone);fx.push({obj:cone,life:.055});const core=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),new THREE.MeshBasicMaterial({color:0xffffff}));core.position.copy(pos);scene.add(core);fx.push({obj:core,life:.065})}
function shoot(){const d=weaponDefs[weaponIndex],now=performance.now();if(reloading||ammo<=0){if(ammo<=0)reload();return}if(now-lastShot<d.rate)return;lastShot=now;ammo--;pitch=Math.min(.42,pitch+d.recoil);cameraKick=Math.min(.12,cameraKick+(d.type==='bazooka'?.07:d.type==='pistol'?.025:d.type==='machine'?.035:.045));updateHud();sound('shot',d);
 // Match BluunbiRoom home-base firing: bullets travel level in the character's yaw direction, never follow camera pitch vertically.
 aimDir.set(-Math.sin(yaw),0,-Math.cos(yaw));aimDir.x+=(Math.random()-.5)*d.spread;aimDir.z+=(Math.random()-.5)*d.spread;aimDir.y=0;aimDir.normalize();const start=gunRoot.localToWorld(new THREE.Vector3(0,.02,-.5));muzzleFlash(start);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.018,.028,.16,6),new THREE.MeshBasicMaterial({color:d.id==='pistol'?0xfff1c7:0xffd27b}));mesh.rotation.x=Math.PI/2;mesh.position.copy(start);scene.add(mesh);projectiles.push({mesh,dir:aimDir.clone(),speed:d.speed,life:1.5});if(d.type!=='pistol'){const casing=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.055,6),new THREE.MeshStandardMaterial({color:0xc6a34d,metalness:.85,roughness:.22}));casing.rotation.z=Math.PI/2;casing.position.copy(start).add(new THREE.Vector3(.1,.03,.04));scene.add(casing);fx.push({obj:casing,life:.48,velocity:new THREE.Vector3(.9+Math.random(),1.5+Math.random(),.3+Math.random()),casing:true})}}
function setMovement(e){const r=document.querySelector('#moveBase').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=42,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}document.querySelector('#moveKnob').style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
const moveZone=document.querySelector('#moveZone');moveZone.addEventListener('pointerdown',e=>{if(movePointer!==null)return;e.preventDefault();e.stopPropagation();movePointer=e.pointerId;try{moveZone.setPointerCapture(e.pointerId)}catch(_){}setMovement(e)});moveZone.addEventListener('pointermove',e=>{if(e.pointerId===movePointer){e.preventDefault();setMovement(e)}});function resetMove(e){if(e&&e.pointerId!==movePointer)return;movePointer=null;moveX=moveY=0;document.querySelector('#moveKnob').style.transform='translate(0,0)'}['pointerup','pointercancel','lostpointercapture'].forEach(ev=>moveZone.addEventListener(ev,resetMove));
const lookZone=document.querySelector('#lookZone');let cameraLookPointer=null,lastLookX=0,lastLookY=0;lookZone.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cameraLookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;try{lookZone.setPointerCapture(e.pointerId)}catch(_){} });lookZone.addEventListener('pointermove',e=>{if(e.pointerId!==cameraLookPointer)return;e.preventDefault();const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;cameraMoveX=THREE.MathUtils.clamp(dx/12,-1,1);cameraMoveY=THREE.MathUtils.clamp(dy/16,-1,1);lastLookX=e.clientX;lastLookY=e.clientY});function resetCameraLook(e){if(e&&e.pointerId!==cameraLookPointer)return;cameraLookPointer=null;cameraMoveX=0;cameraMoveY=0}['pointerup','pointercancel','lostpointercapture'].forEach(ev=>lookZone.addEventListener(ev,resetCameraLook));
const shootBtn=document.querySelector('#shoot');shootBtn.addEventListener('pointerdown',e=>{e.preventDefault();fireHeld=true;shootBtn.setPointerCapture(e.pointerId);shoot()});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>shootBtn.addEventListener(ev,()=>fireHeld=false));shootBtn.addEventListener('click',e=>e.preventDefault());
document.querySelector('#dodgeL').addEventListener('pointerdown',e=>{e.preventDefault();dodge(-1)});document.querySelector('#dodgeR').addEventListener('pointerdown',e=>{e.preventDefault();dodge(1)});document.querySelector('#switch').addEventListener('click',()=>selectWeapon(weaponIndex+1));document.querySelector('#phoneButton').addEventListener('click',()=>{document.querySelector('#phonePanel').hidden=!document.querySelector('#phonePanel').hidden});document.querySelector('#phoneClose').addEventListener('click',()=>{document.querySelector('#phonePanel').hidden=true});
window.addEventListener('keydown',e=>{if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')fireHeld=true;if(e.key.toLowerCase()==='r')reload();if(e.key.toLowerCase()==='q')selectWeapon(weaponIndex-1);if(e.key.toLowerCase()==='e')selectWeapon(weaponIndex+1);if(e.key>='1'&&e.key<='3')selectWeapon(Number(e.key)-1);if(e.key==='Shift')dodge(moveX<0?-1:1)});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')fireHeld=false});renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0&&innerWidth>760)fireHeld=true});window.addEventListener('pointerup',()=>fireHeld=false);window.addEventListener('blur',()=>{fireHeld=false;resetMove();lookPointer=null});

/* ShooterLand open machine mechanics: unrestricted test catalogue, no level locks or item unlock gates. */
const machineCatalog={
 weapon:weaponDefs.map(d=>d.name),
 gear:["Light Armor","Heavy Armor","Combat Helmet","Tactical Vest","Shoulder Guards","Arm Guards","Leg Guards","Boot Upgrade","Armor Color Set"],
 craft:["Health Kit","Ammo Pack","Repair Kit","Grenade","Smoke Device","Flash Device","Field Shield","Med Pack","Combat Supply Box"],
 home:["Bed","Sofa","Chair","Table","Desk","Lamp","Wall Panel","Floor Tile","Door","Window","Storage Cabinet","Decor Pack","Home Theme 01","Home Theme 02"],
 pet:["Friendly Dog","Playful Cat","Pet Rabbit","Companion Training","Companion Health","Companion Speed","Companion Armor","Companion Bond"],
 bulletUpgrade:["Normal Bullet","Fire Bullet I","Fire Bullet II","Fire Bullet III","Fire Bullet IV","Fire Bullet V"],
 droneBuilder:["Scout Drone","Combat Drone","Support Drone","Shield Drone","Repair Drone","Drone Frame","Drone Core","Drone Upgrade"],
 shop:["Weapon Pack","Armor Pack","Ammo Pack","Health Pack","Pet Pack","Furniture Pack","Decor Pack","Home Build Pack"],
 homeHub:["Character Shirt Color","Character Pants Color","Character Style","Home Layout","Spawn Setting","Control Sensitivity","Camera Setting","Graphics Setting"]
};
let activeMachine=null,selectedMachineItem="";
const machinePanel=document.createElement("section");
machinePanel.id="machinePanel";
machinePanel.innerHTML='<header><strong id="machineTitle">MACHINE TEST MENU</strong><button id="machineClose">CLOSE ✕</button></header><p id="machineInfo">All items are available to test. No level requirements or unlocks.</p><div id="machineItems"></div><footer><button id="machineTest">TEST / EQUIP SELECTED ITEM</button></footer>';
document.body.appendChild(machinePanel);
const machineStyle=document.createElement("style");
machineStyle.textContent='#machinePanel{display:none;position:fixed;z-index:100;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,540px);max-height:78vh;overflow:hidden;padding:14px;border:1px solid #62dfff;border-radius:14px;background:#07131ef5;color:#eaf8ff;font:12px Arial;box-shadow:0 12px 45px #000c;pointer-events:auto}#machinePanel.open{display:flex;flex-direction:column;gap:10px}#machinePanel header,#machinePanel footer{display:flex;justify-content:space-between;gap:8px;align-items:center}#machinePanel header strong{color:#74e4ff;letter-spacing:1px}#machinePanel button{border:1px solid #427b91;border-radius:8px;padding:9px;background:#142a3b;color:#eaf8ff;font-weight:800}#machineItems{overflow:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#machineItems button{text-align:left;min-height:40px;font-size:10px}#machineItems button.chosen{background:#17688b;border-color:#85eaff}#machineInfo{margin:0;color:#b8d9e9;font-size:11px}#machineTest{background:#17516b!important;border-color:#7ce6ff!important}';
document.head.appendChild(machineStyle);
function openMachine(station){
 activeMachine=station;selectedMachineItem="";
 const list=machineCatalog[station.id]||["Machine item preview","Machine setting","Upgrade option"];
 document.querySelector("#machineTitle").textContent=station.name+" · TEST CATALOGUE";
 document.querySelector("#machineInfo").textContent="All "+list.length+" items enabled for testing. No level locks, requirements, or unlock costs.";
 const holder=document.querySelector("#machineItems");holder.innerHTML="";
 list.forEach(item=>{const b=document.createElement("button");b.textContent=item;b.dataset.item=item;b.addEventListener("click",()=>{selectedMachineItem=item;holder.querySelectorAll("button").forEach(x=>x.classList.toggle("chosen",x===b));});holder.appendChild(b)});
 machinePanel.classList.add("open");
}
document.querySelector("#machineClose").addEventListener("click",()=>machinePanel.classList.remove("open"));

document.querySelector("#machineTest").addEventListener("click",()=>{if(!selectedMachineItem){document.querySelector("#machineInfo").textContent="Choose a weapon first. All 20 Forge weapons are available to test.";return}if(activeMachine&&activeMachine.id==="weapon"){const idx=weaponDefs.findIndex(d=>d.name===selectedMachineItem);if(idx>=0){selectWeapon(idx);document.querySelector("#machineInfo").textContent="EQUIPPED: "+weaponDefs[idx].name+" · model, firing profile and weapon-family sounds active. Tap CLOSE to return to testing.";return}}document.querySelector("#machineInfo").textContent="TESTING: "+selectedMachineItem+" · freely available.";});
document.querySelector("#phoneButton").addEventListener("click",()=>{if(machinePanel.classList.contains("open"))machinePanel.classList.remove("open");else openMachine(machineStations[0])});
window.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="e"&&!machinePanel.classList.contains("open")){let nearest=null,dist=Infinity;for(const m of machineObjects){const p=m.position;const d=Math.hypot(player.position.x-p.x,player.position.z-p.z);if(d<dist){dist=d;nearest=m}}if(nearest&&dist<9){const def=machineStations.find(s=>s.id===nearest.userData.stationId);if(def)openMachine(def)}}});


/* Touch-first proximity interaction: show a USE MACHINE button only near a station. */
const useMachineBtn=document.createElement("button");useMachineBtn.id="useMachineBtn";useMachineBtn.textContent="USE MACHINE";document.body.appendChild(useMachineBtn);
const useMachineStyle=document.createElement("style");useMachineStyle.textContent="#useMachineBtn{display:none;position:fixed;z-index:90;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 118px);transform:translateX(-50%);padding:14px 24px;border:2px solid #83eaff;border-radius:12px;background:#083b55;color:white;font:bold 15px Arial;letter-spacing:1px;box-shadow:0 4px 22px #00bfff66;touch-action:manipulation}#useMachineBtn.visible{display:block}";document.head.appendChild(useMachineStyle);
let nearbyMachine=null;
useMachineBtn.addEventListener("click",()=>{if(nearbyMachine)openMachine(nearbyMachine)});

function animate(){requestAnimationFrame(animate);nearbyMachine=null;let nearestMachineDistance=Infinity;for(const obj of machineObjects){const d=Math.hypot(player.position.x-obj.position.x,player.position.z-obj.position.z);if(d<nearestMachineDistance){nearestMachineDistance=d;nearbyMachine=machineStations.find(s=>s.id===obj.userData.stationId)}}useMachineBtn.classList.toggle("visible",nearestMachineDistance<7&&!!nearbyMachine);const dt=Math.min(clock.getDelta(),.035),now=performance.now();if(reloading&&now>=reloadUntil){ammo=weaponDefs[weaponIndex].mag;reloading=false;sound('reloadEnd',weaponDefs[weaponIndex]);updateHud()}dodgeCooldown=Math.max(0,dodgeCooldown-dt);dodgeTime=Math.max(0,dodgeTime-dt);yaw=THREE.MathUtils.euclideanModulo(yaw-cameraMoveX*dt*2.35+Math.PI,Math.PI*2)-Math.PI;cameraPitch=THREE.MathUtils.clamp(cameraPitch-cameraMoveY*dt*1.25,-.55,.55);forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));const move=forward.clone().multiplyScalar(-moveY).add(right.clone().multiplyScalar(moveX));if(move.lengthSq()>1)move.normalize();player.position.addScaledVector(move,13.2*dt);player.position.x=THREE.MathUtils.clamp(player.position.x,-112,112);player.position.z=THREE.MathUtils.clamp(player.position.z,-62,62);if(dodgeTime>0)player.position.addScaledVector(right,dodgeDir*dt*13);player.position.y=Math.max(0,player.position.y-dt*1.2);player.rotation.y=yaw;const moving=move.lengthSq()>.001;movementBlend=THREE.MathUtils.damp(movementBlend,moving?1:0,moving?9:7,dt);if(dodgeTime>0){const dodgeBlend=Math.sin((dodgeTime/.34)*Math.PI);leftLeg.rotation.x=-.95*dodgeBlend;rightLeg.rotation.x=.82*dodgeBlend;leftArm.rotation.x=1.28*dodgeBlend;rightArm.rotation.x=.72*dodgeBlend;player.rotation.z=-dodgeDir*.22*dodgeBlend;body.rotation.z=THREE.MathUtils.damp(body.rotation.z,0,10,dt);body.rotation.x=THREE.MathUtils.damp(body.rotation.x,0,10,dt);}else{if(moving){walkPhase+=dt*(9.5+Math.min(1,move.length())*1.1);const stride=Math.sin(walkPhase)*.57*movementBlend;leftLeg.rotation.x=stride;rightLeg.rotation.x=-stride;leftBoot.rotation.x=Math.max(0,Math.cos(walkPhase))*.34*movementBlend;rightBoot.rotation.x=Math.max(0,-Math.cos(walkPhase))*.34*movementBlend;leftBoot.rotation.z=-move.x*.07*movementBlend;rightBoot.rotation.z=-move.x*.07*movementBlend;leftArm.rotation.x=1.0-stride*.48;rightArm.rotation.x=1.0+stride*.48;const leanSide=-move.x*.16*movementBlend,leanForward=move.y*.085*movementBlend;player.rotation.z=THREE.MathUtils.damp(player.rotation.z,leanSide,9,dt);player.rotation.x=THREE.MathUtils.damp(player.rotation.x,leanForward,8,dt);body.rotation.z=THREE.MathUtils.damp(body.rotation.z,-move.x*.045*movementBlend,10,dt);body.rotation.x=THREE.MathUtils.damp(body.rotation.x,move.y*.035*movementBlend,10,dt);leftLeg.rotation.z=THREE.MathUtils.damp(leftLeg.rotation.z,-move.x*.045,9,dt);rightLeg.rotation.z=THREE.MathUtils.damp(rightLeg.rotation.z,-move.x*.045,9,dt);player.position.y=Math.max(player.position.y,Math.abs(Math.sin(walkPhase*2))*.065*movementBlend);}else{player.rotation.z=THREE.MathUtils.damp(player.rotation.z,0,8,dt);player.rotation.x=THREE.MathUtils.damp(player.rotation.x,0,8,dt);body.rotation.z=THREE.MathUtils.damp(body.rotation.z,0,9,dt);body.rotation.x=THREE.MathUtils.damp(body.rotation.x,0,9,dt);leftLeg.rotation.x=THREE.MathUtils.damp(leftLeg.rotation.x,0,8,dt);rightLeg.rotation.x=THREE.MathUtils.damp(rightLeg.rotation.x,0,8,dt);leftLeg.rotation.z=THREE.MathUtils.damp(leftLeg.rotation.z,0,8,dt);rightLeg.rotation.z=THREE.MathUtils.damp(rightLeg.rotation.z,0,8,dt);leftBoot.rotation.x=THREE.MathUtils.damp(leftBoot.rotation.x,0,9,dt);rightBoot.rotation.x=THREE.MathUtils.damp(rightBoot.rotation.x,0,9,dt);leftBoot.rotation.z=THREE.MathUtils.damp(leftBoot.rotation.z,0,9,dt);rightBoot.rotation.z=THREE.MathUtils.damp(rightBoot.rotation.z,0,9,dt);leftArm.rotation.x=THREE.MathUtils.damp(leftArm.rotation.x,1.0,8,dt);rightArm.rotation.x=THREE.MathUtils.damp(rightArm.rotation.x,1.0,8,dt);}}if(weaponIndex>=0){if(weaponDefs[weaponIndex].type==='pistol'&&fireHeld){/* Pistol shell-guard stance: right arm aims one-handed; left arm rises across the brow, elbows flared outward. */leftArm.rotation.x=1.34;leftArm.rotation.z=.92;rightArm.rotation.x=1.18;rightArm.rotation.z=-.48;}else{leftArm.rotation.x=1.08;leftArm.rotation.z=.52;rightArm.rotation.x=1.08;rightArm.rotation.z=-.18;}}gunRoot.rotation.x=-pitch*.4;if(fireHeld)shoot();
cameraKick=THREE.MathUtils.damp(cameraKick,0,6.8,dt);cameraOffset.set(Math.sin(yaw)*5,3.2+cameraPitch*2+cameraKick*.045,Math.cos(yaw)*5.5);const desired=player.position.clone().add(cameraOffset);camera.position.lerp(desired,1-Math.exp(-dt*8.5));lookTarget.copy(player.position).add(new THREE.Vector3(-Math.sin(yaw)*2,1.35+cameraPitch*2.2+cameraKick*.28,-Math.cos(yaw)*2));camera.lookAt(lookTarget);
for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.dir,p.speed*dt);p.life-=dt;if(p.life<=0||Math.abs(p.mesh.position.x)>115||Math.abs(p.mesh.position.z)>65){const hit=p.mesh.position.clone();scene.remove(p.mesh);for(let n=0;n<3;n++){const spark=new THREE.Mesh(new THREE.SphereGeometry(.025,5,4),new THREE.MeshBasicMaterial({color:0xffc76b}));spark.position.copy(hit);scene.add(spark);fx.push({obj:spark,life:.12+Math.random()*.1,velocity:new THREE.Vector3((Math.random()-.5)*2,Math.random()*1.5,(Math.random()-.5)*2)})}projectiles.splice(i,1)}}
for(let i=fx.length-1;i>=0;i--){const effect=fx[i];effect.life-=dt;if(effect.wind){effect.obj.position.addScaledVector(right,-effect.side*dt*4.2);effect.obj.children.forEach(line=>{line.material.opacity=Math.max(0,effect.life/.32)})}if(effect.velocity){effect.obj.position.addScaledVector(effect.velocity,dt);effect.velocity.y-=effect.casing?4.2:2.6;if(effect.obj.material&&effect.obj.material.transparent)effect.obj.material.opacity=Math.max(0,effect.life/.22)}if(effect.life<=0){scene.remove(effect.obj);if(effect.wind)effect.obj.children.forEach(line=>{line.geometry.dispose();line.material.dispose()});if(effect.obj.geometry)effect.obj.geometry.dispose();if(effect.obj.material)effect.obj.material.dispose();fx.splice(i,1)}}
renderer.render(scene,camera)}
function resizeGame(){const w=Math.max(1,document.documentElement.clientWidth||innerWidth),h=Math.max(1,window.visualViewport?.height||document.documentElement.clientHeight||innerHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));}window.addEventListener('resize',resizeGame);window.visualViewport?.addEventListener('resize',resizeGame);window.addEventListener('orientationchange',()=>setTimeout(resizeGame,150));resizeGame();animate();
