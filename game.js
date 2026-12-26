import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const sceneRoot=document.querySelector('#scene');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x03070c);scene.fog=new THREE.Fog(0x03070c,105,230);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,300);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;renderer.domElement.style.filter='contrast(1.04) saturate(1.08)';sceneRoot.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xb4d9ee,0x080e18,.86));scene.add(new THREE.AmbientLight(0x243b50,.28));
const keyLight=new THREE.DirectionalLight(0xc8e4ff,1.55);keyLight.position.set(-9,20,8);keyLight.castShadow=false;scene.add(keyLight);const rimLight=new THREE.DirectionalLight(0x28b9e8,.72);rimLight.position.set(8,9,-14);scene.add(rimLight);
// SKY SYSTEM v1: open overhead range, star field, moon, and sky lighting.
const skyGroup=new THREE.Group();scene.add(skyGroup);
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(235,32,20),new THREE.MeshBasicMaterial({color:0x071426,side:THREE.BackSide,fog:false}));skyDome.renderOrder=-2;skyGroup.add(skyDome);
const starPositions=[];for(let i=0;i<650;i++){const u=Math.random()*2-1,a=Math.random()*Math.PI*2,r=225,y=u*r,h=Math.sqrt(r*r-y*y);starPositions.push(Math.cos(a)*h,y,Math.sin(a)*h)}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xbadfff,size:.85,sizeAttenuation:false,transparent:true,opacity:.78,fog:false}));stars.renderOrder=-1;skyGroup.add(stars);
const moonGroup=new THREE.Group();moonGroup.position.set(-58,105,-175);skyGroup.add(moonGroup);
const moon=new THREE.Mesh(new THREE.SphereGeometry(11,32,24),new THREE.MeshBasicMaterial({color:0xe5efff}));moonGroup.add(moon);
const moonGlow=new THREE.Mesh(new THREE.SphereGeometry(14,24,16),new THREE.MeshBasicMaterial({color:0x8cbfff,transparent:true,opacity:.12,side:THREE.BackSide,depthWrite:false}));moonGroup.add(moonGlow);
const moonLight=new THREE.DirectionalLight(0x9bbcff,.38);moonLight.position.set(-58,105,-175);skyGroup.add(moonLight);
const white=new THREE.MeshStandardMaterial({color:0x0b151f,roughness:.82,metalness:.12});
const arenaBase=new THREE.Group();scene.add(arenaBase);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(240,140),new THREE.MeshStandardMaterial({color:0x101923,roughness:.48,metalness:.22}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;arenaBase.add(floor);const floorLine=new THREE.MeshStandardMaterial({color:0x273846,roughness:.7,metalness:.15});for(let x=-110;x<=110;x+=10){const l=new THREE.Mesh(new THREE.BoxGeometry(.025,.012,130),floorLine);l.position.set(x,.012,0);arenaBase.add(l)}for(let z=-60;z<=60;z+=10){const l=new THREE.Mesh(new THREE.BoxGeometry(230,.012,.025),floorLine);l.position.set(0,.013,z);arenaBase.add(l)}const edgeMat=new THREE.MeshStandardMaterial({color:0x2c5366,emissive:0x0a3042,emissiveIntensity:.5,metalness:.6,roughness:.3});for(const z of [-62,62]){const edge=new THREE.Mesh(new THREE.BoxGeometry(230,.12,.22),edgeMat);edge.position.set(0,.08,z);arenaBase.add(edge)}
const wallMat=new THREE.MeshStandardMaterial({color:0x101d29,roughness:.88,metalness:.16});
function wall(w,h,d,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;arenaBase.add(m)}
wall(240,16,.5,0,8,-70);wall(240,16,.5,0,8,70);wall(.5,16,140,-120,8,0);wall(.5,16,140,120,8,0);// Open roof for sky visibility; perimeter walls stay in place.
const grid=new THREE.GridHelper(240,120,0x173b4b,0x102532);grid.position.y=.012;arenaBase.add(grid);
const cyanLine=new THREE.MeshStandardMaterial({color:0x25b9d4,emissive:0x087d9b,emissiveIntensity:1.1,metalness:.25});
for(const z of [-60,-45,-30,-15,0,15,30,45,60]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(236,.045,.12),cyanLine);stripe.position.set(0,.04,z);arenaBase.add(stripe)}

for(const x of [-12,0,12]){const lamp=new THREE.PointLight(0x40c9ee,2.2,20);lamp.position.set(x,9,0);arenaBase.add(lamp);}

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
 const g=new THREE.Group();g.position.set(x,0,z);const s=boss?3:1;
 const armor=new THREE.MeshStandardMaterial({color:type==="roach"?0x4b2618:color,roughness:type==="roach"?.38:.62,metalness:type==="knight"?.55:type==="roach"?.24:.12});
 const dark=new THREE.MeshStandardMaterial({color:0x20242b,roughness:.88});
 const humanSkinTones=[0x6b402b,0x875638,0xa66f4b,0xc18c68,0xd8aa86,0xe8c5a2];const humanSkin=humanSkinTones[Math.floor(Math.random()*humanSkinTones.length)];const skin=new THREE.MeshStandardMaterial({color:type==="alien"?0x75cfc0:type==="witch"?0xb7a0c9:type==="dragon"?0x8d4a2b:type==="wolf"?0x514536:type==="roach"?0x291711:type==="human"||type==="chef"||type==="engineer"?humanSkin:0xb58b70,roughness:.82});
 const cloth=new THREE.MeshStandardMaterial({color:type==="chef"?0xf4f1e8:type==="engineer"?0x25384b:type==="witch"?0x281c37:color,roughness:.9});
 const metal=new THREE.MeshStandardMaterial({color:0xb7c2cc,metalness:.82,roughness:.24}),bone=new THREE.MeshStandardMaterial({color:0xd7c8a5,roughness:.72}),glow=new THREE.MeshStandardMaterial({color:0xffd34e,emissive:0xffa51a,emissiveIntensity:.9}),white=new THREE.MeshStandardMaterial({color:0xf4f3ec,roughness:.8}),red=new THREE.MeshStandardMaterial({color:0x9e202a,roughness:.75});
 function p(geo,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(geo,m);o.position.set(x*s,y*s,z*s);o.scale.set(sx*s,sy*s,sz*s);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
 function limb(x,y,z,len,rad,m,angle=0){const o=p(new THREE.CapsuleGeometry(rad,len,6,10),m,x,y,z);o.rotation.z=angle;return o}
 function cone(x,y,z,h,r,m,angle=0){const o=p(new THREE.ConeGeometry(r,h,10),m,x,y,z);o.rotation.z=angle;return o}
 function eye(x,y,z,m=dark){p(new THREE.SphereGeometry(.075,14,10),m,x,y,z,1,.9,.7)}
 function plate(x,y,z,w,h,d,m){return p(new THREE.BoxGeometry(w,h,d),m,x,y,z)}
 if(type==="dragon"){
  // Four-legged, long-bodied western dragon with scaled torso, neck, reptile head and huge wings.
  p(new THREE.SphereGeometry(.7,24,18),armor,0,1.25,.1,1.35,1.05,1.55);p(new THREE.SphereGeometry(.48,20,14),armor,0,1.0,.72,1.1,.9,1.1);
  p(new THREE.SphereGeometry(.3,18,12),skin,0,2.05,-.5,1.1,1,1.2);p(new THREE.ConeGeometry(.28,.72,14),skin,0,1.98,-.92,1,1,.9).rotation.x=Math.PI/2;
  p(new THREE.BoxGeometry(.42,.11,.45),dark,0,1.78,-.98);eye(-.19,2.14,-.72,glow);eye(.19,2.14,-.72,glow);
  cone(-.22,2.38,-.4,.5,.12,bone,-.2);cone(.22,2.38,-.4,.5,.12,bone,.2);cone(-.4,2.15,-.5,.28,.08,armor,-.7);cone(.4,2.15,-.5,.28,.08,armor,.7);
  // Neck rises from the chest, with belly scutes and visible back spikes.
  for(let k=0;k<5;k++){p(new THREE.SphereGeometry(.25,14,10),armor,0,1.55+k*.12,-.35-k*.16,1,.9,.95);plate(0,1.48+k*.12,-.38-k*.16,.22,.08,.1,bone)}
  // Long, unmistakable dragon tail extends from the rump backward (+Z), away from the head (-Z).\n  for(let k=0;k<10;k++){const t=k/9;const z=.72+k*.29;const y=.88+Math.sin(t*Math.PI*.72)*.48;const r=.27*(1-t)+.045;p(new THREE.SphereGeometry(r,14,10),armor,0,y,z,1,.9,1.35);if(k<8)cone(0,y+r*.72,z+.08,.22*(1-t)+.055,.075*(1-t)+.02,bone,Math.PI/2);}\n  // Spiked, tapered tail tip at the far rear; keep it clearly behind the dragon body.\n  p(new THREE.SphereGeometry(.14,14,10),armor,0,1.18,3.38,1,.72,1.25);cone(0,1.2,3.62,.42,.16,armor,Math.PI/2);cone(0,1.32,3.46,.25,.095,bone,Math.PI/2);
  const dragonWings=[],wingGusts=[];
  for(const side of [-1,1]){
   limb(side*.5,.72,.55,.5,.18,armor,side*.1);limb(side*.52,.3,.5,.36,.14,skin,-side*.08);plate(side*.52,.1,.42,.32,.12,.42,armor);for(let c=0;c<3;c++)cone(side*.52+(c-1)*.1,.06,.22,.15,.04,bone,Math.PI);
   limb(side*.5,.72,-.52,.5,.18,armor,side*.12);limb(side*.52,.3,-.58,.36,.14,skin,-side*.08);plate(side*.52,.1,-.65,.32,.12,.42,armor);
   // Wing membrane and ribs sit on a flap pivot; both wings animate continuously.
   const wing=new THREE.Group();wing.position.set(side*.38,1.65,.2);g.add(wing);dragonWings.push({wing,side});
   const sh=new THREE.Shape();sh.moveTo(-side*.38,0);sh.lineTo(side*.72,.62);sh.lineTo(side*1.57,1.35);sh.lineTo(side*1.32,.12);sh.lineTo(side*.9,-.42);sh.lineTo(side*.22,-.48);sh.closePath();
   const membrane=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:0x48231e,roughness:.85,side:THREE.DoubleSide}));membrane.scale.set(s,s,s);membrane.castShadow=true;wing.add(membrane);
   for(const [a,b,ang] of [[side*.22,.0,-side*.55],[side*.92,.05,side*.48],[side*1.1,-.4,-side*.2]]){const rib=new THREE.Mesh(new THREE.CapsuleGeometry(.045,1.08,5,8),bone);rib.position.set(a,b,.01);rib.rotation.z=ang;rib.scale.set(s,s,s);rib.castShadow=true;wing.add(rib);}
   // Fine wind streaks show the air pushed outward by each wingbeat.
   const gust=new THREE.Group();gust.position.set(side*1.75,2.25,.15);g.add(gust);const gustMat=new THREE.LineBasicMaterial({color:0x9edfff,transparent:true,opacity:.45});
   for(let n=0;n<3;n++){const points=[new THREE.Vector3(0,n*.12,0),new THREE.Vector3(side*.48,n*.12+.05,-.04),new THREE.Vector3(side*.95,n*.12-.02,-.08)];const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),gustMat.clone());gust.add(line);}
   wingGusts.push({gust,side});
  }
  g.userData.dragonWings=dragonWings;g.userData.wingGusts=wingGusts;g.userData.hoverBase=1.05;
  for(let k=0;k<22;k++)cone((k%3-1)*.16,1.7+Math.floor(k/3)*.08,.48+Math.floor(k/3)*.12,.18,.08,armor,.2);
 }else if(type==="chef"){
  // Human cook silhouette with neck, distinct arms/legs, face, chef whites, apron and tall toque.
  p(new THREE.CapsuleGeometry(.34,.62,8,14),white,0,1.32,0,1.15,1.05,.82);plate(0,1.28,.34,.52,.62,.1,white);plate(0,1.17,.41,.4,.58,.07,dark);plate(0,1.55,.46,.5,.1,.07,red);
  for(let row=0;row<3;row++)for(let side of [-1,1])p(new THREE.SphereGeometry(.035,10,8),metal,side*.12,1.5-row*.2,.47);
  p(new THREE.CylinderGeometry(.1,.12,.18,12),skin,0,1.88,0);p(new THREE.SphereGeometry(.25,18,14),skin,0,2.12,0);
  p(new THREE.SphereGeometry(.24,16,12),white,0,2.37,0,1,.55,1);p(new THREE.CylinderGeometry(.17,.21,.34,14),white,0,2.57,0);p(new THREE.SphereGeometry(.2,14,10),white,0,2.74,0,1.1,.8,1.1);
  eye(-.09,2.15,-.22,new THREE.MeshStandardMaterial({color:0x202020}));eye(.09,2.15,-.22,new THREE.MeshStandardMaterial({color:0x202020}));plate(0,2.03,-.22,.16,.045,.05,dark);
  limb(-.43,1.3,0,.5,.12,white,-.2);limb(-.5,.98,.02,.28,.09,skin,-.12);limb(.43,1.3,0,.5,.12,white,.2);limb(.5,.98,.02,.28,.09,skin,.12);
  plate(.52,1.22,-.12,.12,.52,.08,metal);p(new THREE.CylinderGeometry(.025,.035,.4,8),dark,.52,.8,-.12);plate(-.48,.72,0,.2,.12,.24,dark);
  for(const side of [-1,1]){limb(side*.16,.4,0,.46,.1,dark);plate(side*.16,.08,.04,.22,.12,.32,dark)}
 }else if(type==="roach"){
  p(new THREE.SphereGeometry(.62,22,16),armor,0,.8,.05,1.25,.55,1.75);p(new THREE.SphereGeometry(.28,16,12),dark,0,1.02,-.65,1,.8,1.2);p(new THREE.SphereGeometry(.2,14,10),armor,0,1.12,-.95);
  for(let k=0;k<4;k++)for(const side of [-1,1]){limb(side*(.3+k*.06),.68-k*.08,-.45+k*.32,.6,.045,dark,side*.65);cone(side*.16,1.3,-1.12,.42,.035,dark,side*.45)}
  for(const side of [-1,1]){eye(side*.14,1.2,-1.05,glow);plate(side*.38,1.05,.12,.7,.035,.6,armor)}
 }else{
  // Proportional humanoid with broad shoulder girdle, separate upper/lower arms, hands, hips, legs, boots, and face.
  p(new THREE.CapsuleGeometry(.29,.64,8,14),cloth,0,1.3,0,1.12,1.08,.9);p(new THREE.SphereGeometry(.22,16,12),skin,0,2.04,0);p(new THREE.CylinderGeometry(.09,.1,.16,12),skin,0,1.86,0);
  plate(0,1.67,0,.62,.22,.36,armor);
  plate(0,1.48,0,.42,.42,.34,cloth);
  for(const side of [-1,1]){p(new THREE.SphereGeometry(.16,14,10),armor,side*.36,1.62,0);limb(side*.42,1.35,0,.38,.12,armor,side*.12);limb(side*.45,1.03,.02,.32,.09,skin,-side*.08);p(new THREE.SphereGeometry(.1,10,8),skin,side*.45,.82,.02);limb(side*.16,.52,0,.52,.13,dark);plate(side*.16,.13,-.03,.25,.15,.38,dark);eye(side*.1,2.12,-.2,new THREE.MeshStandardMaterial({color:0x252525}))}
  if(type==="witch"){p(new THREE.ConeGeometry(.42,.8,12),cloth,0,1.18,0,1,1,1.1);p(new THREE.ConeGeometry(.32,.72,10),dark,0,2.48,0);p(new THREE.CylinderGeometry(.04,.055,.95,8),dark,.55,1.15,0);p(new THREE.SphereGeometry(.15,12,8),glow,.55,1.65,0);p(new THREE.TorusGeometry(.42,.055,8,18),armor,0,2.12,0)}
  if(type==="wolf"){p(new THREE.SphereGeometry(.28,18,14),skin,0,2.05,-.12,1.1,.9,1.2);p(new THREE.ConeGeometry(.19,.38,10),skin,0,2.02,-.45,1,1,1.3);cone(-.16,2.36,.02,.42,.12,armor,-.1);cone(.16,2.36,.02,.42,.12,armor,.1);eye(-.12,2.12,-.25,glow);eye(.12,2.12,-.25,glow);p(new THREE.SphereGeometry(.12,10,8),dark,0,1.9,-.53);for(let k=0;k<10;k++)cone((k%2?1:-1)*(.3+(k%3)*.04),1.8-(k%5)*.16,(k%4-.5)*.15,.18,.07,armor,(k%2?1:-1)*.5)}
  if(type==="engineer"){p(new THREE.TorusGeometry(.28,.045,8,16),metal,0,2.1,0);p(new THREE.SphereGeometry(.07,10,8),glow,.3,2.1,0);plate(.35,.95,.12,.35,.24,.16,dark);plate(-.35,1.1,.15,.18,.38,.1,metal);plate(-.35,1.1,.22,.12,.22,.08,glow)}
  if(type==="knight"){plate(0,1.55,0,.62,.65,.45,armor);plate(0,2.12,0,.48,.48,.4,dark);p(new THREE.ConeGeometry(.25,.35,8),metal,0,2.48,0);plate(0,2.18,-.22,.08,.55,.05,metal);plate(-.58,1.3,0,.52,.78,.12,armor);plate(.62,1.2,-.15,.1,.95,.1,metal);plate(.62,1.72,-.15,.24,.12,.12,metal);plate(.62,.82,-.15,.08,.55,.1,metal)}
  if(type==="alien"){p(new THREE.SphereGeometry(.38,18,14),skin,0,2.18,-.08,1.1,1.3,.85);eye(-.18,2.22,-.3,glow);eye(.18,2.22,-.3,glow);for(let side of [-1,1])for(let k=0;k<3;k++)limb(side*(.25+k*.1),.9-k*.18,-.2-k*.2,.48,.055,skin,side*.65)}
  if(type==="human"){plate(.38,1.08,.18,.2,.42,.12,dark);plate(.38,1.1,.25,.1,.3,.08,metal);plate(.38,1.28,.25,.14,.08,.1,glow)}
  if(name==="BLOOD CREW BOSS"||name==="CRIP CREW BOSS"){
   // Street crew leaders wear clearly recognizable fitted baseball caps, color-coded red/blue.
   const capColor=name==="BLOOD CREW BOSS"?0xc51f32:0x2458c7;
   const cap=new THREE.MeshStandardMaterial({color:capColor,roughness:.78});
   p(new THREE.CylinderGeometry(.255,.27,.12,20),cap,0,2.31,.015,1,1,.96);
   p(new THREE.CylinderGeometry(.28,.28,.045,20),cap,0,2.25,.015,1,1,.96);
   p(new THREE.BoxGeometry(.3,.035,.22),cap,0,2.23,-.22,1,.8,1);
   p(new THREE.BoxGeometry(.26,.035,.11),cap,0,2.23,-.31,1,.8,1);
  }
 }
 // REALISM DETAIL PASS: layered facial features, clothing construction, anatomy accents, and species-specific surface detail.
 if(type!=="dragon"&&type!=="roach"){
  const face=new THREE.MeshStandardMaterial({color:type==="alien"?0x75cfc0:type==="wolf"?0x514536:0xb58b70,roughness:.78});
  const humanHairColors=[0x171311,0x2c1c16,0x4b3023,0x6b4934,0x30251f];const hair=new THREE.MeshStandardMaterial({color:type==="chef"?0x33251c:type==="witch"?0x17131e:type==="knight"?0x141a20:type==="alien"?0x477b83:type==="human"?humanHairColors[Math.floor(Math.random()*humanHairColors.length)]:0x29201a,roughness:.94});
  const iris=new THREE.MeshStandardMaterial({color:type==="alien"?0x55fff0:type==="wolf"?0xffb92c:0x5277a6,roughness:.25,metalness:.05});
  const pupil=new THREE.MeshStandardMaterial({color:0x080b10,roughness:.18});
  const highlight=new THREE.MeshBasicMaterial({color:0xffffff});
  // Eye sockets, layered irises, pupils, catchlights, brows, nose bridge and mouth add a readable face.
  for(const side of [-1,1]){
   p(new THREE.SphereGeometry(.065,16,12),white,side*.085,2.12,-.19,1.05,.78,.62);
   p(new THREE.SphereGeometry(.036,14,10),iris,side*.085,2.12,-.235,1,.95,.7);
   p(new THREE.SphereGeometry(.019,12,8),pupil,side*.085,2.12,-.27,1,1,.7);
   p(new THREE.SphereGeometry(.009,8,6),highlight,side*.075,2.14,-.285);
   limb(side*.105,2.22,-.15,.12,.035,hair,side*.15);
   p(new THREE.SphereGeometry(.07,12,10),face,side*.265,2.05,0,1,.8,.7);
  }
  p(new THREE.ConeGeometry(.035,.09,8),face,0,2.06,-.25,1,1,1).rotation.x=Math.PI/2;
  plate(0,1.98,-.245,.13,.025,.025,dark); // mouth
  if(type!=="chef"&&type!=="knight"&&type!=="alien"&&type!=="wolf"){
   p(new THREE.SphereGeometry(.25,18,12),hair,0,2.27,.02,1.05,.48,1.03);
   p(new THREE.SphereGeometry(.12,12,10),hair,-.2,2.18,-.05,1,.8,1);
   p(new THREE.SphereGeometry(.12,12,10),hair,.2,2.18,-.05,1,.8,1);
  }
  // Clothing seams, layered cuffs, belt, realistic palms/fingers and articulated footwear.
  plate(0,1.05,.19,.48,.07,.09,dark);
  for(const side of [-1,1]){
   plate(side*.43,1.18,.02,.14,.13,.16,white);
   p(new THREE.SphereGeometry(.09,12,10),skin,side*.45,.82,.03,1,.85,.8);
   for(let finger=0;finger<4;finger++)limb(side*(.39+finger*.035),.76,.055,.12,.025,skin,side*.12);
   p(new THREE.SphereGeometry(.14,14,10),dark,side*.16,.17,.08,1,.55,1.15);
   plate(side*.16,.08,.1,.25,.12,.4,metal);
   plate(side*.16,.47,.11,.24,.06,.1,armor);
  }
  if(type==="engineer"){
   // Hard hat / safety helmet and protective goggles.
   p(new THREE.SphereGeometry(.27,18,12),glow,0,2.31,0,1.1,.48,1.05);
   plate(0,2.25,-.19,.4,.09,.08,metal);
   plate(0,2.12,-.25,.36,.12,.05,glow);
   plate(0,1.4,.2,.2,.24,.1,glow);
  }
  if(type==="knight"){
   // Helmet visor, articulated armor plates and crest.
   plate(0,2.13,-.24,.34,.14,.06,metal);
   plate(0,2.25,-.23,.3,.045,.05,glow);
   for(let side of [-1,1]){plate(side*.25,1.55,.22,.16,.38,.12,metal);plate(side*.16,.85,.08,.14,.3,.12,armor)}
  }
  if(type==="witch"){
   // Distinct hair flowing from beneath the pointed hat.
   for(let side of [-1,1])for(let strand=0;strand<3;strand++)limb(side*(.2+strand*.035),1.9-strand*.12,.05,.42,.045,hair,side*.12);
  }
  if(type==="wolf"){
   // Muzzle, canine teeth, cheek fur and pointed ears.
   p(new THREE.SphereGeometry(.16,14,10),skin,0,1.98,-.42,1.2,.75,1.25);
   for(let side of [-1,1]){cone(side*.08,1.9,-.52,.12,.035,bone,Math.PI);cone(side*.2,2.36,.02,.34,.1,armor,side*.25)}
  }
 }
 if(type==="dragon"){
  // Scale-like overlapping armor rows, brighter belly plates, nostrils and individual claws.
  const scaleMat=new THREE.MeshStandardMaterial({color:0x5b3024,roughness:.9});
  const bellyMat=new THREE.MeshStandardMaterial({color:0xc18b58,roughness:.82});
  for(let row=0;row<5;row++)for(let col=-3;col<=3;col++){
   const sc=p(new THREE.SphereGeometry(.105,10,8),scaleMat,col*.16,1.35-row*.09,.2+row*.13,1,.55,.75);
   sc.rotation.z=col*.08;
  }
  for(let row=0;row<6;row++)plate(0,.9+row*.1,.65-row*.11,.42-row*.035,.075,.08,bellyMat);
  for(let side of [-1,1]){p(new THREE.SphereGeometry(.035,8,6),dark,side*.12,2.03,-.98);cone(side*.17,.13,.23,.18,.045,bone,Math.PI/2)}
 }
 if(type==="roach"){
  // Segmented glossy shell, fine antenna tips and multiple jointed leg armor.
  const shell=new THREE.MeshStandardMaterial({color:0x3b1e12,metalness:.26,roughness:.34});
  for(let k=0;k<6;k++){const segmentMat=new THREE.MeshStandardMaterial({color:[0x482719,0x542c1b,0x3b1e12,0x5a3020,0x462417,0x351a10][k],metalness:.24,roughness:.36});p(new THREE.SphereGeometry(.22,14,10),segmentMat,0,.78,.45+k*.18,1,.65,.8);}
  const roachEye=new THREE.MeshStandardMaterial({color:0x1c0d08,roughness:.25});for(let side of [-1,1]){limb(side*.14,1.32,-.92,.65,.025,dark,side*.35);p(new THREE.SphereGeometry(.035,8,6),roachEye,side*.32,1.58,-1.1)}
 }
 // DARK-FANTASY REALISM PASS: original Elden-Ring-inspired silhouette details (weathered steel, leather, layered armor, muted gold accents), not copied character designs.
 const wornIron=new THREE.MeshStandardMaterial({color:0x343b43,metalness:.72,roughness:.58});
 const blackenedSteel=new THREE.MeshStandardMaterial({color:0x171d25,metalness:.78,roughness:.46});
 const oldGold=new THREE.MeshStandardMaterial({color:0x927444,metalness:.7,roughness:.5});
 const leatherStrap=new THREE.MeshStandardMaterial({color:0x33251c,roughness:.96});
 const runeGlow=new THREE.MeshStandardMaterial({color:0x8b4d31,emissive:0x40190c,emissiveIntensity:.28,roughness:.75});
 if(type!=="dragon"&&type!=="roach"){
  // Layered battered chest harness, asymmetrical pauldrons, forearm guards and shin plates add grounded fantasy armor.
  plate(0,1.62,.205,.48,.42,.075,wornIron);
  plate(0,1.72,.25,.34,.2,.045,blackenedSteel);
  plate(0,1.42,.22,.11,.52,.055,leatherStrap).rotation.z=-.18;
  plate(0,1.42,.225,.075,.52,.06,oldGold).rotation.z=-.18;
  for(const side of [-1,1]){
   p(new THREE.SphereGeometry(.19,12,9),wornIron,side*.37,1.67,.02,1.18,.72,1.12);
   plate(side*.44,1.25,.08,.16,.24,.2,blackenedSteel);
   plate(side*.16,.55,.08,.22,.26,.16,wornIron);
   plate(side*.16,.33,.1,.2,.12,.16,oldGold);
   for(let rivet=0;rivet<3;rivet++)p(new THREE.SphereGeometry(.025,8,6),oldGold,side*(.31+rivet*.045),1.64-rivet*.06,.11);
  }
  // Weathered cloak panels behind the shoulders and a small ember-colored crest on the chest.
  const cloak=new THREE.Mesh(new THREE.BoxGeometry(.52,.72,.055),new THREE.MeshStandardMaterial({color:0x211a20,roughness:1,side:THREE.DoubleSide}));cloak.position.set(0,1.23,.28);cloak.rotation.x=-.16;g.add(cloak);
  plate(0,1.74,.29,.095,.095,.045,runeGlow);
 }else if(type==="dragon"){
  // Old battle-worn dark-fantasy plates and ember rune accents layered over the dragon's existing scales.
  for(let side of [-1,1]){plate(side*.48,1.45,.28,.24,.18,.12,wornIron);cone(side*.55,1.62,.25,.3,.09,oldGold,side*.25);}
  for(let k=0;k<4;k++)plate(0,1.28-k*.09,.48+k*.12,.3-k*.04,.055,.07,blackenedSteel);
  p(new THREE.SphereGeometry(.07,10,8),runeGlow,0,1.58,.47);
 }else{
  // Roach gets a battle-scarred segmented carapace and a subtle amber rune-like marking.
  for(let k=0;k<4;k++)plate(0,.82,.48+k*.2,.38,.055,.08,blackenedSteel);
  p(new THREE.SphereGeometry(.055,8,6),runeGlow,0,1.2,-.98);
 }
 // More detailed floating nameplate and health bar remain compatible with existing combat code.
 const cv=document.createElement("canvas");cv.width=768;cv.height=128;const ctx=cv.getContext("2d");ctx.fillStyle="#06121d";ctx.fillRect(0,0,768,128);ctx.strokeStyle="#"+color.toString(16).padStart(6,"0");ctx.lineWidth=6;ctx.strokeRect(3,3,762,122);ctx.fillStyle="#fff";ctx.font="bold 30px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(name,384,64);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const tag=new THREE.Mesh(new THREE.PlaneGeometry(7,1.3),new THREE.MeshBasicMaterial({map:tx,transparent:true,side:THREE.DoubleSide,depthWrite:false}));tag.position.set(0,boss?5.1:3.6,0);tag.scale.x=-1;g.add(tag);g.userData={enemy:true,name,type,boss,frozen:true,homePos:g.position.clone(),health:boss?180:70,maxHealth:boss?180:70,alive:true,respawnAt:0};const barGroup=new THREE.Group();barGroup.position.set(0,boss?4.65:3.25,0);const barBack=new THREE.Mesh(new THREE.BoxGeometry(boss?1.65:1.05,.11,.08),new THREE.MeshBasicMaterial({color:0x111820}));barGroup.add(barBack);const barFill=new THREE.Mesh(new THREE.BoxGeometry(boss?1.5:.9,.07,.09),new THREE.MeshBasicMaterial({color:0x53e38a}));barFill.position.z=.055;barFill.position.x=.025;barGroup.add(barFill);g.add(barGroup);g.userData.healthBar=barFill;g.userData.healthBarGroup=barGroup;scene.add(g);return g;
}
const rosterGroups=[];enemyRoster.forEach((f,i)=>{const x=-50+i*10,group=[spawnTestEnemy(f[0],f[1],f[2],x,-24,true)];f[3].forEach((n,j)=>group.push(spawnTestEnemy(n,f[1],f[2],x,-12-j*5,false)));rosterGroups.push(group);});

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



/* 11 oversized, boss-specific themed arenas. The shooting test range remains intact. */
const bossStages=[
 {name:"BUSINESS TYCOON — SKYLINE BOARDROOM",boss:"BUSINESS TYCOON",roster:2,theme:"office",floor:0x242b34,wall:0x151d29,accent:0xc7a56b},
 {name:"ANGRY WITCH — HEXED CRYSTAL SANCTUM",boss:"ANGRY WITCH",roster:3,theme:"witch",floor:0x20162b,wall:0x170e22,accent:0xc26cff},
 {name:"HUGE DRAGON — FIRE MOUNTAIN CAVERN",boss:"HUGE DRAGON",roster:4,theme:"cave",floor:0x34251d,wall:0x1a1717,accent:0xff6427},
 {name:"WEREWOLF — MOONLIT FOREST CLEARING",boss:"WEREWOLF",roster:5,theme:"forest",floor:0x1b2922,wall:0x101b16,accent:0x9bb7e8},
 {name:"STUDIO ENGINEER — SOUNDSTAGE ARENA",boss:"STUDIO ENGINEER BOSS",roster:6,theme:"studio",floor:0x222631,wall:0x111923,accent:0x35d4ff},
 {name:"CHEF COOK — GIANT INDUSTRIAL KITCHEN",boss:"CHEF COOK",roster:7,theme:"kitchen",floor:0x31383d,wall:0x20292d,accent:0xffc86b},
 {name:"GIANT ROACH — UNDERGROUND NEST",boss:"GIANT ROACH",roster:8,theme:"roach",floor:0x25271a,wall:0x15170f,accent:0x8bc63f},
 {name:"CRIP CREW BOSS — BLUE BLOCK DISTRICT",boss:"CRIP CREW BOSS",roster:1,theme:"urbanBlue",floor:0x262d38,wall:0x151c27,accent:0x397bff},
 {name:"BLOOD CREW BOSS — RED BLOCK DISTRICT",boss:"BLOOD CREW BOSS",roster:0,theme:"urbanRed",floor:0x30252b,wall:0x1b151b,accent:0xe34756},
 {name:"GIANT ALIEN — OFFWORLD REACTOR PIT",boss:"GIANT ALIEN",roster:9,theme:"alien",floor:0x172c30,wall:0x101d25,accent:0x38f0d4},
 {name:"BLACK KNIGHT — OBSIDIAN CASTLE THRONE",boss:"BLACK KNIGHT",roster:10,theme:"castle",floor:0x20222a,wall:0x101117,accent:0xb9c3d4}
];

// MASTER MAP: one continuous open world with connected themed districts.
// The original Shooting Test Range remains a separate, protected developer room.
const masterMap=new THREE.Group();scene.add(masterMap);masterMap.visible=false;
const worldGround=new THREE.Mesh(new THREE.PlaneGeometry(900,700),new THREE.MeshStandardMaterial({color:0x24382b,roughness:.96}));worldGround.rotation.x=-Math.PI/2;worldGround.position.y=-.08;worldGround.receiveShadow=true;masterMap.add(worldGround);
const roadMat=new THREE.MeshStandardMaterial({color:0x242a30,roughness:.86}),roadLine=new THREE.MeshStandardMaterial({color:0xd5c58b,emissive:0x514326,emissiveIntensity:.18}),curbMat=new THREE.MeshStandardMaterial({color:0x8a9399,roughness:.8});
function worldRoad(w,d,x,z){const r=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),roadMat);r.position.set(x,.015,z);r.receiveShadow=true;masterMap.add(r);if(d>w){for(let zz=-d/2+10;zz<d/2;zz+=18){const line=new THREE.Mesh(new THREE.BoxGeometry(.18,.02,5),roadLine);line.position.set(x,.09,z+zz);masterMap.add(line)}}else{for(let xx=-w/2+10;xx<w/2;xx+=18){const line=new THREE.Mesh(new THREE.BoxGeometry(5,.02,.18),roadLine);line.position.set(x+xx,.09,z);masterMap.add(line)}}}
worldRoad(820,22,0,0);worldRoad(22,680,0,0);worldRoad(760,18,0,-180);worldRoad(760,18,0,180);worldRoad(18,560,-260,0);worldRoad(18,560,260,0);
function worldBox(geo,mat,x,y,z){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;masterMap.add(o);return o}
function districtLabel(txt,x,z,color){const c=document.createElement("canvas");c.width=768;c.height=128;const q=c.getContext("2d");q.fillStyle="#07111ee8";q.fillRect(0,0,768,128);q.strokeStyle="#"+color.toString(16).padStart(6,"0");q.lineWidth=8;q.strokeRect(5,5,758,118);q.fillStyle="#fff";q.font="bold 42px Arial";q.textAlign="center";q.textBaseline="middle";q.fillText(txt,384,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(42,7),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide}));m.position.set(x,18,z);masterMap.add(m)}
const districts=[
 {name:"CITY DISTRICT",x:-170,z:-100,c:0x42a5f5,theme:"city"},
 {name:"BLOOD RED BLOCK",x:170,z:-100,c:0xd74758,theme:"red"},
 {name:"CRIP BLUE BLOCK",x:-170,z:100,c:0x3979d8,theme:"blue"},
 {name:"FOREST & WOLF GROVE",x:170,z:100,c:0x4e9b55,theme:"forest"},
 {name:"CHEF'S KITCHEN QUARTER",x:-360,z:-100,c:0xffc66d,theme:"kitchen"},
 {name:"WITCH SANCTUM",x:360,z:-100,c:0xb46ae2,theme:"witch"},
 {name:"DRAGON CAVE RIDGE",x:-360,z:100,c:0xe66a36,theme:"cave"},
 {name:"ALIEN REACTOR ZONE",x:360,z:100,c:0x39d5cf,theme:"alien"},
 {name:"STUDIO SOUNDSTAGE",x:-170,z:-280,c:0x41b5ce,theme:"studio"},
 {name:"BLACK KNIGHT CASTLE",x:170,z:280,c:0xa9b5c7,theme:"castle"},
 {name:"GIANT ROACH NEST",x:170,z:-280,c:0x9bb34a,theme:"roach"},
 {name:"TYCOON BUSINESS PLAZA",x:-170,z:280,c:0xc7b56b,theme:"office"}
];
const zoneMat={city:0x68727c,red:0x4b262c,blue:0x243b59,forest:0x214a2b,kitchen:0x6b6554,witch:0x352643,cave:0x514034,alien:0x214b4b,studio:0x263d49,castle:0x343b45,roach:0x3c4628,office:0x4b4e4f};
districts.forEach((d,i)=>{
 const pad=new THREE.Mesh(new THREE.BoxGeometry(150,.18,130),new THREE.MeshStandardMaterial({color:zoneMat[d.theme],roughness:.94}));pad.position.set(d.x,.01,d.z);pad.receiveShadow=true;masterMap.add(pad);
 districtLabel(d.name,d.x,d.z-50,d.c);
 const accent=new THREE.MeshStandardMaterial({color:d.c,emissive:d.c,emissiveIntensity:.12,roughness:.65});
 for(let k=0;k<8;k++){
  const x=d.x+(k%4-1.5)*30,z=d.z+(Math.floor(k/4)-.5)*54;
  if(d.theme==="forest"){worldBox(new THREE.CylinderGeometry(1.5,2.3,14,7),new THREE.MeshStandardMaterial({color:0x493629}),x,7,z);worldBox(new THREE.ConeGeometry(9,18,7),new THREE.MeshStandardMaterial({color:0x1d6338}),x,19,z)}
  else if(d.theme==="cave"){worldBox(new THREE.ConeGeometry(8,20,7),new THREE.MeshStandardMaterial({color:0x514034}),x,10,z)}
  else if(d.theme==="witch"){worldBox(new THREE.ConeGeometry(6,18,6),new THREE.MeshStandardMaterial({color:0x251b31}),x,9,z);worldBox(new THREE.OctahedronGeometry(2.5),accent,x,5,z)}
  else if(d.theme==="kitchen"){worldBox(new THREE.BoxGeometry(18,3,8),new THREE.MeshStandardMaterial({color:0xb5bdc4,metalness:.5,roughness:.4}),x,1.6,z)}
  else if(d.theme==="alien"){worldBox(new THREE.CylinderGeometry(4,6,12,10),new THREE.MeshStandardMaterial({color:0x283f48,metalness:.65}),x,6,z);worldBox(new THREE.TorusGeometry(4,.35,8,16),accent,x,12,z)}
  else if(d.theme==="castle"){worldBox(new THREE.BoxGeometry(9,20,9),new THREE.MeshStandardMaterial({color:0x555f6d}),x,10,z);worldBox(new THREE.ConeGeometry(6,10,5),new THREE.MeshStandardMaterial({color:0x202631}),x,25,z)}
  else{const h=8+(k%3)*7;worldBox(new THREE.BoxGeometry(16,h,14),new THREE.MeshStandardMaterial({color:zoneMat[d.theme],roughness:.8}),x,h/2,z);for(let wy=3;wy<h;wy+=4)worldBox(new THREE.BoxGeometry(3,.7,.1),accent,x,wy,z+7.06)}
 }
 const marker=new THREE.Mesh(new THREE.CylinderGeometry(3,4,.5,16),accent);marker.position.set(d.x,.3,d.z+35);masterMap.add(marker);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,14,8),new THREE.MeshBasicMaterial({color:d.c,transparent:true,opacity:.35}));beam.position.set(d.x,7.3,d.z+35);masterMap.add(beam);
});
districtLabel("MASTER MAP · CONNECTED OPEN WORLD",0,315,0x35c9e7);

const stageGroups=[];
const stageMat=(color,rough=.78,metal=.08,emissive=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive,emissiveIntensity:emissive?0.65:0});
function stageBox(group,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m}
function buildBossStage(cfg){
 const group=new THREE.Group(),base=stageMat(cfg.floor,.62,.18),stone=stageMat(cfg.wall,.9),trim=stageMat(cfg.accent,.35,.5,cfg.accent),dark=stageMat(0x10151b,.5,.25),steel=stageMat(0x59636c,.35,.7),glow=stageMat(cfg.accent,.3,.25,cfg.accent);
 stageBox(group,new THREE.BoxGeometry(260,.6,160),base,0,-.35,0);
 for(const z of [-80,80])stageBox(group,new THREE.BoxGeometry(260,20,2),stone,0,9,z);
 for(const x of [-130,130])stageBox(group,new THREE.BoxGeometry(2,20,160),stone,x,9,0);
 for(const z of [-76,76])stageBox(group,new THREE.BoxGeometry(254,.22,.5),trim,0,.05,z);
 for(let x=-120;x<=120;x+=20)for(let z=-70;z<=70;z+=20)stageBox(group,new THREE.BoxGeometry(.025,.015,.025),trim,x,.02,z);
 const prop=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=stageBox(group,geo,mat,x,y,z);m.rotation.set(rx,ry,rz);return m};
 const light=new THREE.PointLight(cfg.accent,3.4,90);light.position.set(0,12,-8);group.add(light);
 if(cfg.theme==="kitchen"){
  // Massive walkable kitchen floor, stainless work islands, ovens, range line, hoods, tiled walls and ceiling lights.
  for(let x=-96;x<=96;x+=16)for(let z=-64;z<=64;z+=16)prop(new THREE.BoxGeometry(15.8,.025,15.8),stageMat((Math.abs(x/16+z/16)%2)?0xb9c1c6:0xd4d9dc,.82),x,.015,z);
  for(const x of [-88,-48,0,48,88]){prop(new THREE.BoxGeometry(20,3.8,8),steel,x,1.9,-42);prop(new THREE.BoxGeometry(18,2.2,1),dark,x,1.5,-37.5);prop(new THREE.BoxGeometry(18,.25,1.2),trim,x,3.9,-42);prop(new THREE.BoxGeometry(12,5,6),dark,x,2.5,-63);for(let k=-4;k<=4;k+=4)prop(new THREE.CylinderGeometry(1.3,1.3,.22,16),steel,x+k,1.4,-59);}
  for(const x of [-70,-35,0,35,70])prop(new THREE.BoxGeometry(24,3,10),steel,x,1.5,15);
  for(const x of [-90,-45,0,45,90]){prop(new THREE.BoxGeometry(14,1,10),trim,x,4,15);prop(new THREE.BoxGeometry(12,2,8),dark,x,2.5,15);prop(new THREE.CylinderGeometry(1.2,1.2,.15,16),steel,x,3.1,15);}
  for(let x=-100;x<=100;x+=25){prop(new THREE.BoxGeometry(16,.3,5),dark,x,13,0);const l=new THREE.PointLight(0xffe5b4,1.2,28);l.position.set(x,11,0);group.add(l);}
  for(let x=-110;x<=110;x+=22)prop(new THREE.BoxGeometry(1.4,10,1.4),steel,x,5,76);
 }else if(cfg.theme==="cave"){
  for(let x=-120;x<=120;x+=24){prop(new THREE.ConeGeometry(12,28,7),stone,x,12,-76);prop(new THREE.ConeGeometry(8,22,7),stone,x+9,10,76);prop(new THREE.ConeGeometry(9,20,7),dark,x,9,0);}
  for(const x of [-80,-35,35,80]){prop(new THREE.BoxGeometry(24,2,18),stageMat(0x54271d),x,.7,30);prop(new THREE.BoxGeometry(20,.25,14),glow,x,1.8,30);const l=new THREE.PointLight(0xff4c16,2.5,32);l.position.set(x,3,30);group.add(l);}
  for(let x=-100;x<=100;x+=25)prop(new THREE.ConeGeometry(5,13,6),stone,x,6,-40);
 }else if(cfg.theme==="forest"){
  const bark=stageMat(0x493629),leaf=stageMat(0x1c5634),moon=new THREE.PointLight(0x91b8ff,2.5,95);moon.position.set(0,18,-25);group.add(moon);
  for(let x=-116;x<=116;x+=18)for(const z of [-66,-48,48,66]){prop(new THREE.CylinderGeometry(1.2,2.3,20,8),bark,x,10,z);prop(new THREE.ConeGeometry(10,20,7),leaf,x,23,z);prop(new THREE.ConeGeometry(8,16,7),leaf,x,32,z);}
  for(let i=0;i<14;i++)prop(new THREE.DodecahedronGeometry(3),stone,(i-7)*15,.9,(i%2?38:-38));
 }else if(cfg.theme==="office"){
  for(let x=-100;x<=100;x+=40){prop(new THREE.BoxGeometry(7,20,7),steel,x,10,-70);prop(new THREE.BoxGeometry(7,20,7),steel,x,10,70);prop(new THREE.BoxGeometry(18,2,8),trim,x,14,-35);prop(new THREE.BoxGeometry(18,2,8),trim,x,14,35);}
  prop(new THREE.BoxGeometry(42,4,16),dark,0,2,-20);prop(new THREE.BoxGeometry(42,1,16),trim,0,4,-20);for(let x=-100;x<=100;x+=50){prop(new THREE.BoxGeometry(28,3,8),steel,x,1,35);prop(new THREE.BoxGeometry(2,5,2),dark,x-10,2.5,35);prop(new THREE.BoxGeometry(2,5,2),dark,x+10,2.5,35);}
 }else if(cfg.theme==="witch"){
  for(let x=-110;x<=110;x+=22){prop(new THREE.ConeGeometry(7,20,6),dark,x,10,-72);prop(new THREE.ConeGeometry(5,16,6),glow,x,8,72);}
  for(let x=-80;x<=80;x+=40){prop(new THREE.OctahedronGeometry(5),glow,x,5,0);prop(new THREE.CylinderGeometry(2,3,5,7),dark,x,2.5,0);const l=new THREE.PointLight(cfg.accent,1.8,25);l.position.set(x,5,0);group.add(l);}
 }else if(cfg.theme==="studio"){
  for(let x=-105;x<=105;x+=30){prop(new THREE.BoxGeometry(14,7,7),dark,x,3.5,-65);prop(new THREE.BoxGeometry(12,1,6),trim,x,7,-65);prop(new THREE.CylinderGeometry(1.5,1.5,2,12),steel,x,8,-65);prop(new THREE.BoxGeometry(8,8,5),dark,x,4,65);}
  for(let x=-80;x<=80;x+=40){prop(new THREE.BoxGeometry(26,1,8),steel,x,2,0);prop(new THREE.BoxGeometry(3,6,3),dark,x-10,4,0);prop(new THREE.BoxGeometry(3,6,3),dark,x+10,4,0);}
 }else if(cfg.theme==="roach"){
  for(let x=-110;x<=110;x+=22){prop(new THREE.CylinderGeometry(3,4,14,10),dark,x,7,-70);prop(new THREE.TorusGeometry(3.6,.5,8,14),glow,x,7,-62,Math.PI/2);prop(new THREE.DodecahedronGeometry(5),stone,x,2,70);}
  for(let x=-80;x<=80;x+=40){prop(new THREE.SphereGeometry(6,12,8),stageMat(0x3c4b20),x,2,0);prop(new THREE.ConeGeometry(3,8,6),dark,x,6,0);}
 }else if(cfg.theme==="urbanBlue"||cfg.theme==="urbanRed"){
  for(let x=-110;x<=110;x+=28){prop(new THREE.BoxGeometry(20,18,10),dark,x,9,-70);prop(new THREE.BoxGeometry(18,16,10),stone,x,8,70);prop(new THREE.BoxGeometry(12,2,.2),glow,x,7,-64);prop(new THREE.BoxGeometry(12,2,.2),glow,x,7,64);}
  for(let x=-90;x<=90;x+=45){prop(new THREE.BoxGeometry(20,1,8),steel,x,1,0);prop(new THREE.BoxGeometry(2,6,2),dark,x-7,3,0);prop(new THREE.BoxGeometry(2,6,2),dark,x+7,3,0);}
 }else if(cfg.theme==="alien"){
  for(let x=-110;x<=110;x+=22){prop(new THREE.CylinderGeometry(5,7,16,10),dark,x,8,-70);prop(new THREE.TorusGeometry(5,.6,8,18),glow,x,8,-61,Math.PI/2);prop(new THREE.ConeGeometry(6,20,8),steel,x,10,70);}
  for(let x=-80;x<=80;x+=40){prop(new THREE.CylinderGeometry(4,4,12,12),steel,x,6,0);prop(new THREE.SphereGeometry(3,12,8),glow,x,13,0);const l=new THREE.PointLight(cfg.accent,2,24);l.position.set(x,13,0);group.add(l);}
 }else if(cfg.theme==="castle"){
  for(let x=-110;x<=110;x+=44){prop(new THREE.BoxGeometry(12,26,12),stone,x,13,-70);prop(new THREE.ConeGeometry(8,14,5),dark,x,33,-70);prop(new THREE.BoxGeometry(12,26,12),stone,x,13,70);prop(new THREE.ConeGeometry(8,14,5),dark,x,33,70);}
  for(let x=-90;x<=90;x+=45){prop(new THREE.BoxGeometry(8,22,8),dark,x,11,-30);prop(new THREE.BoxGeometry(8,22,8),dark,x,11,30);}
  prop(new THREE.BoxGeometry(46,12,18),stone,0,6,-62);prop(new THREE.BoxGeometry(38,2,14),trim,0,12,-62);prop(new THREE.BoxGeometry(4,18,4),dark,0,9,-45);
 }
 const titleCanvas=document.createElement("canvas");titleCanvas.width=1024;titleCanvas.height=128;const ctx=titleCanvas.getContext("2d");ctx.fillStyle="#07111ee8";ctx.fillRect(0,0,1024,128);ctx.strokeStyle="#"+cfg.accent.toString(16).padStart(6,"0");ctx.lineWidth=8;ctx.strokeRect(5,5,1014,118);ctx.fillStyle="#fff";ctx.font="bold 36px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(cfg.name,512,64);const texture=new THREE.CanvasTexture(titleCanvas);texture.colorSpace=THREE.SRGBColorSpace;const label=new THREE.Mesh(new THREE.PlaneGeometry(34,4.2),new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide}));label.position.set(0,17,-55);group.add(label);
 scene.add(group);group.visible=false;return group;
}
bossStages.forEach(cfg=>stageGroups.push(buildBossStage(cfg)));
let activeStage=-1,stageHalfX=112,stageHalfZ=62;
const phonePanel=document.querySelector("#phonePanel"),phoneMapList=document.querySelector("#phoneMapList"),hint=document.querySelector("#hint");
function teleportToStage(index){
 activeStage=index;const isMaster=index===-2,isRange=index===-1;masterMap.visible=isMaster;arenaBase.visible=isRange;stageGroups.forEach((g,i)=>g.visible=!isMaster&&i===index);machineObjects.forEach(m=>m.visible=isRange);
 rosterGroups.forEach((group,i)=>{group.forEach(e=>e.visible=isRange||(!isMaster&&i===bossStages[index].roster));if(!isMaster&&!isRange&&i===bossStages[index].roster){group[0].position.set(0,0,-28);group.slice(1).forEach((e,j)=>e.position.set((j-2)*22,0,-10+(j%2)*12));}else if(isRange){group.forEach(e=>e.position.copy(e.userData.homePos));}});
 stageHalfX=isMaster?440:(isRange?112:130);stageHalfZ=isMaster?330:(isRange?62:80);player.position.set(isMaster?0:0,0,isMaster?20:(isRange?0:34));if(isRange)placePowerLineup();else powerPickupObjects.forEach(g=>g.visible=false);yaw=0;cameraPitch=0;cameraMoveX=cameraMoveY=0;moveX=moveY=0;resetMove();if(hint){if(isMaster){hint.textContent="REPOSITORY: ShooterLand · MASTER MAP · CONNECTED OPEN WORLD";}else if(isRange){hint.textContent="REPOSITORY: ShooterLand · SHOOTING TEST RANGE";}else{hint.textContent="REPOSITORY: ShooterLand · "+bossStages[index].name;}}phonePanel.hidden=true;
}
phoneMapList.innerHTML='<button class="masterMapButton" data-stage="-2">ENTER MASTER MAP · CONNECTED WORLD</button><button class="mapReturn" data-stage="-1">RETURN TO SHOOTING TEST MAP / DEV ROOM</button>'+bossStages.map((s,i)=>'<button class="bossMapButton" data-stage="'+i+'">'+String(i+1).padStart(2,"0")+' · '+s.boss+'</button>').join("");
phoneMapList.addEventListener("click",e=>{const b=e.target.closest("button[data-stage]");if(b)teleportToStage(Number(b.dataset.stage));});
const mat=(color,roughness=.7)=>new THREE.MeshStandardMaterial({color,roughness});
const skin=mat(0xb68b6a),shirt=mat(0x08090b),pants=mat(0x111820),boots=mat(0x090d12),gunDark=mat(0x080c10,.45),gold=mat(0xb58a35,.4);
const player=new THREE.Group();player.position.set(0,0,0);scene.add(player);
/* SHOOTERLAND TEST ROOM POWER-UP LINEUP — staggered collectible tests. */
const powerDefs=[
{id:"2x",label:"2X",name:"DOUBLE POWER",duration:60,color:0xffc72c,damage:2,speed:1.2,fire:false,god:false,insta:false,drone:false,slow:false},
{id:"skull",label:"💀",name:"INSTA-KILL",duration:60,color:0xf4f4f4,damage:1,speed:1,fire:false,god:false,insta:true,drone:false,slow:false},
{id:"gift",label:"🎁",name:"RANDOM POWER",duration:60,color:0xff65c8,damage:1,speed:1,fire:false,god:false,insta:false,drone:false,slow:false},
{id:"fire",label:"🔥",name:"FIRE BULLETS",duration:60,color:0xff6a19,damage:1.7,speed:1,fire:true,god:false,insta:false,drone:false,slow:false},
{id:"eyes",label:"👀",name:"GOD MODE",duration:60,color:0x59d9ff,damage:1,speed:1,fire:false,god:true,insta:false,drone:false,slow:false},
{id:"clown",label:"🤡",name:"SLOW CURSE",duration:10,color:0xff42b5,damage:1,speed:.32,fire:false,god:false,insta:false,drone:false,slow:true},
{id:"medic",label:"⛑️",name:"DRONE AIM ASSIST",duration:60,color:0x7bffb3,damage:1,speed:1,fire:false,god:false,insta:false,drone:true,slow:false}
];
const powerPickupObjects=[];
const powerState={damage:1,speed:1,fire:false,god:false,insta:false,drone:false,slow:false,untils:{},lastDroneShot:0};
const powerHud=document.createElement("div");powerHud.id="powerupStatusHud";document.body.appendChild(powerHud);
const powerStyle=document.createElement("style");powerStyle.textContent="#powerupStatusHud{position:fixed;z-index:130;left:max(18px,env(safe-area-inset-left));bottom:calc(max(20px,env(safe-area-inset-bottom)) + 178px);display:flex;flex-direction:row;flex-wrap:wrap;align-items:flex-end;gap:3px;width:156px;max-width:44vw;pointer-events:none;font:bold 8px Arial;letter-spacing:.2px}#powerupStatusHud .powerStatus{width:30px;height:30px;padding:2px 1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:1px solid var(--pc);border-radius:5px;background:#07111cf2;color:var(--pc);box-shadow:0 0 7px #000b;backdrop-filter:blur(3px)}#powerupStatusHud .powerStatus b{display:block;font-size:12px;line-height:13px;text-align:center}#powerupStatusHud .powerStatus span{font-size:6px;line-height:7px;color:white;white-space:nowrap}";document.head.appendChild(powerStyle);
function createPowerPickup(def,index){const g=new THREE.Group();const material=new THREE.MeshStandardMaterial({color:def.color,emissive:def.color,emissiveIntensity:1.8,metalness:.4,roughness:.2});const core=new THREE.Mesh(def.id==="2x"||def.id==="skull"?new THREE.BoxGeometry(.86,.86,.86):new THREE.OctahedronGeometry(.68),material);g.add(core);const halo=new THREE.Mesh(new THREE.TorusGeometry(.92,.055,8,32),new THREE.MeshBasicMaterial({color:def.color,transparent:true,opacity:.9}));halo.rotation.x=Math.PI/2;g.add(halo);const canvas=document.createElement("canvas");canvas.width=256;canvas.height=128;const ctx=canvas.getContext("2d");ctx.font="bold 92px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff";ctx.shadowColor="#"+def.color.toString(16).padStart(6,"0");ctx.shadowBlur=24;ctx.fillText(def.label,128,64);const tex=new THREE.CanvasTexture(canvas);const label=new THREE.Mesh(new THREE.PlaneGeometry(1.95,.98),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false}));label.position.y=1.28;g.add(label);const light=new THREE.PointLight(def.color,2.1,6);light.position.y=.6;g.add(light);g.userData={powerId:def.id,index,core,halo};scene.add(g);powerPickupObjects.push(g);}
powerDefs.forEach(createPowerPickup);
let powerPickupRespawnAt=0;
function placePowerLineup(){powerPickupObjects.forEach((g,i)=>{g.position.set(player.position.x-22+i*7.25,.72,player.position.z-5.2);g.visible=true;});powerPickupRespawnAt=0;}
function powerActive(id,now=performance.now()){return (powerState.untils[id]||0)>now;}
function grantPower(def,now=performance.now()){powerState.untils[def.id]=Math.max(powerState.untils[def.id]||0,now+def.duration*1000);}
function updatePowerState(now=performance.now()){powerState.damage=1;powerState.speed=1;powerState.fire=false;powerState.god=false;powerState.insta=false;powerState.drone=false;powerState.slow=false;for(const def of powerDefs){if(!powerActive(def.id,now))continue;powerState.damage*=def.damage||1;powerState.speed*=def.speed||1;powerState.fire=powerState.fire||!!def.fire;powerState.god=powerState.god||!!def.god;powerState.insta=powerState.insta||!!def.insta;powerState.drone=powerState.drone||!!def.drone;powerState.slow=powerState.slow||!!def.slow;}}
function pickupPower(id,now){const def=powerDefs.find(d=>d.id===id);if(!def)return;if(id==="gift"){const pool=powerDefs.filter(d=>d.id!=="gift");grantPower(pool[Math.floor(Math.random()*pool.length)],now);}else grantPower(def,now);}
let powerHudSignature="";
function updatePowerHud(now){const active=powerDefs.filter(d=>powerActive(d.id,now));const signature=active.map(d=>d.id+":"+Math.ceil((powerState.untils[d.id]-now)/1000)).join("|");if(signature===powerHudSignature)return;powerHudSignature=signature;powerHud.innerHTML=active.map(d=>{const left=Math.ceil((powerState.untils[d.id]-now)/1000);return '<div class="powerStatus" title="'+d.name+'" style="--pc:#'+d.color.toString(16).padStart(6,"0")+'"><b>'+d.label+'</b><span>'+left+'s</span></div>'}).join("");}
placePowerLineup();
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
const shirtDetail=mat(0xd5dce1,.58),stitchMat=mat(0x9aa7b0,.72),beltMat=mat(0x242a30,.42,.18);part(player,new THREE.TorusGeometry(.115,.025,6,16),shirtDetail,[0,1.76,-.19]).rotation.x=Math.PI/2;part(player,new THREE.BoxGeometry(.66,.07,.12),beltMat,[0,.91,.015]);part(player,new THREE.BoxGeometry(.12,.09,.04),gold,[0,.91,-.07]);part(player,new THREE.BoxGeometry(.16,.035,.04),stitchMat,[-.23,1.42,-.25]);part(player,new THREE.BoxGeometry(.16,.035,.04),stitchMat,[.23,1.42,-.25]);const hoodieTrim=mat(0x08090b,.82);const leftArm=new THREE.Group(),rightArm=new THREE.Group();leftArm.position.set(-.36,1.72,0);rightArm.position.set(.36,1.72,0);player.add(leftArm,rightArm);
part(leftArm,new THREE.CapsuleGeometry(.105,.48,5,10),shirt,[0,-.25,0]);part(leftArm,new THREE.SphereGeometry(.11,12,10),skin,[0,-.51,-.02]);part(leftArm,new THREE.CylinderGeometry(.108,.108,.065,12),hoodieTrim,[0,-.44,0]);
part(rightArm,new THREE.CapsuleGeometry(.105,.48,5,10),shirt,[0,-.25,0]);part(rightArm,new THREE.SphereGeometry(.11,12,10),skin,[0,-.51,-.02]);part(rightArm,new THREE.CylinderGeometry(.108,.108,.065,12),hoodieTrim,[0,-.44,0]);
// Black pullover hoodie details: raised hood, front pouch, and drawstrings.
const hoodieSeam=mat(0x292d33,.88);
// Fully enclosed black hoodie hood: opaque all-around shell hides the player's head from every camera angle.
const hood=part(player,new THREE.SphereGeometry(.345,24,18),hoodieTrim,[0,2.12,.015]);hood.scale.set(1.04,1.08,1.02);
const hoodFaceShadow=part(player,new THREE.SphereGeometry(.285,20,16),mat(0x050608,.95),[0,2.105,-.035]);hoodFaceShadow.scale.set(.92,.98,.9);
const hoodOpeningRim=part(player,new THREE.TorusGeometry(.285,.045,8,24),hoodieSeam,[0,2.12,-.205]);hoodOpeningRim.rotation.x=Math.PI/2;
part(player,new THREE.CapsuleGeometry(.22,.18,4,8),hoodieTrim,[0,1.86,.015]);
part(player,new THREE.BoxGeometry(.38,.17,.035),hoodieTrim,[0,1.13,-.265]);
for(const x of [-.07,.07]){part(player,new THREE.CylinderGeometry(.009,.009,.19,7),hoodieSeam,[x,1.55,-.278]);part(player,new THREE.SphereGeometry(.018,7,6),hoodieSeam,[x,1.445,-.278]);}
part(player,new THREE.BoxGeometry(.44,.025,.025),hoodieSeam,[0,1.48,-.255]);
// White low-top court sneakers with thick AF1-style cup soles, toe caps, and lace rows.
const sneakerWhite=mat(0xf5f6f7,.38),sneakerSole=mat(0xffffff,.5),sneakerDetail=mat(0xcbd0d5,.58);
function buildSneaker(boot,side){
 part(boot,new THREE.BoxGeometry(.245,.045,.405),sneakerSole,[0,-.145,-.015]);
 part(boot,new THREE.BoxGeometry(.225,.135,.34),sneakerWhite,[0,-.065,.005]);
 part(boot,new THREE.SphereGeometry(.112,14,10),sneakerWhite,[0,-.075,-.135]);
 part(boot,new THREE.BoxGeometry(.115,.105,.045),sneakerWhite,[0,-.035,.145]);
 part(boot,new THREE.BoxGeometry(.105,.045,.12),sneakerWhite,[0,.012,-.045]);
 for(let n=0;n<4;n++){const lace=part(boot,new THREE.BoxGeometry(.13,.012,.018),sneakerDetail,[0,.008,-.095+n*.035]);lace.rotation.y=(n%2?-.12:.12);}
 const swooshCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(side*.117,-.045,.105),new THREE.Vector3(side*.126,-.015,.045),new THREE.Vector3(side*.128,-.025,-.015),new THREE.Vector3(side*.126,-.075,-.085)]);
 const swoosh=new THREE.Mesh(new THREE.TubeGeometry(swooshCurve,16,.009,6,false),sneakerDetail);boot.add(swoosh);
}
buildSneaker(leftBoot,-1);buildSneaker(rightBoot,1);

// Tiny flying cellphone companion: gold B on the back, kept safely behind the player.
const scoutDrone=new THREE.Group();scoutDrone.scale.setScalar(.88);scene.add(scoutDrone);
const phoneFrame=new THREE.MeshStandardMaterial({color:0x15191f,metalness:.72,roughness:.25});
const phoneBack=new THREE.MeshStandardMaterial({color:0x252a31,metalness:.62,roughness:.3});
const goldBMat=new THREE.MeshBasicMaterial({color:0xffd21a,toneMapped:false});
const phoneBody=new THREE.Mesh(new THREE.BoxGeometry(.29,.48,.045),phoneFrame);scoutDrone.add(phoneBody);
const backPanel=new THREE.Mesh(new THREE.BoxGeometry(.255,.435,.012),phoneBack);backPanel.position.z=.029;scoutDrone.add(backPanel);
const phoneCamera=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.018,16),new THREE.MeshStandardMaterial({color:0x090c10,metalness:.55,roughness:.18}));phoneCamera.rotation.x=Math.PI/2;phoneCamera.position.set(-.085,.17,.039);scoutDrone.add(phoneCamera);
const phoneLens=new THREE.Mesh(new THREE.SphereGeometry(.012,10,8),new THREE.MeshBasicMaterial({color:0x66dfff}));phoneLens.position.set(-.085,.17,.05);scoutDrone.add(phoneLens);
const bCanvas=document.createElement("canvas");bCanvas.width=256;bCanvas.height=256;const bctx=bCanvas.getContext("2d");bctx.clearRect(0,0,256,256);bctx.fillStyle="#FFD21A";bctx.font="900 190px Arial";bctx.textAlign="center";bctx.textBaseline="middle";bctx.fillText("B",128,134);const bTexture=new THREE.CanvasTexture(bCanvas);bTexture.colorSpace=THREE.SRGBColorSpace;
const goldB=new THREE.Mesh(new THREE.PlaneGeometry(.19,.24),new THREE.MeshBasicMaterial({map:bTexture,transparent:true,toneMapped:false,depthWrite:false}));goldB.position.set(0,-.015,.037);scoutDrone.add(goldB);
const phoneFlash=new THREE.PointLight(0xffe9a5,0,5);phoneFlash.position.set(0,0,.08);scoutDrone.add(phoneFlash);
const flashSprite=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));flashSprite.position.set(0,0,.09);scoutDrone.add(flashSprite);
let droneFlashTime=0,phoneIdleTime=0,phoneOrbitAngle=0,phoneNextPhoto=0;
function dronePhotoFlash(){droneFlashTime=.16;phoneFlash.intensity=4.5;flashSprite.material.opacity=1;flashSprite.scale.setScalar(1.25)}


// Drone Machine test inventory: all boss-themed devices open for testing; progression can be connected later.
const droneCatalog=[
{id:'phone',name:'Gold-B Cellphone',color:0xffd21a,shape:'phone',idle:'Paparazzi orbit + camera flashes'},
{id:'tycoon',name:'Tycoon Security Drone',color:0xffc928,shape:'sphere',idle:'Gold VIP shield pulse'},
{id:'witch',name:'Witch Crystal',color:0xb86cff,shape:'crystal',idle:'Purple spell sparks orbit'},
{id:'dragon',name:'Mini Mechanical Dragon',color:0xff5428,shape:'dragon',idle:'Fire ring circles overhead'},
{id:'werewolf',name:'Moon Scout',color:0x9bdcff,shape:'moon',idle:'Moon halo glow'},
{id:'engineer',name:'Studio Speaker Drone',color:0x38e6ff,shape:'speaker',idle:'Beat pulses + sound rings'},
{id:'chef',name:'Chef Spatula Drone',color:0xffd45b,shape:'spatula',idle:'Spatula spins and flips'},
{id:'roach',name:'Mechanical Roach',color:0x83d448,shape:'bug',idle:'Bug circles with green trails'},
{id:'crip',name:'Blue Street Drone',color:0x398cff,shape:'cube',idle:'Blue emblem aura'},
{id:'blood',name:'Red Street Drone',color:0xff354b,shape:'cube',idle:'Red aura pulse'},
{id:'alien',name:'Alien UFO',color:0x70ffcc,shape:'ufo',idle:'Scanning beam sweeps below'},
{id:'knight',name:'Mini Knight Shield',color:0x9aa6b5,shape:'shield',idle:'Dark energy barrier rotates'}
];
let equippedDrone=0;
const droneExtras=[];
function addDroneShape(index,shape,color){const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color,metalness:.55,roughness:.28,emissive:color,emissiveIntensity:.12});const core=(geo,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m};if(shape==='crystal'){core(new THREE.OctahedronGeometry(.13));core(new THREE.OctahedronGeometry(.065),.14,.02,0)}else if(shape==='dragon'){core(new THREE.ConeGeometry(.1,.25,6)).rotation.x=Math.PI/2;core(new THREE.ConeGeometry(.07,.17,5),-.12,.07,0).rotation.z=Math.PI/2;core(new THREE.ConeGeometry(.07,.17,5),.12,.07,0).rotation.z=-Math.PI/2}else if(shape==='moon'){core(new THREE.TorusGeometry(.16,.025,8,20));core(new THREE.SphereGeometry(.09,12,10))}else if(shape==='speaker'){core(new THREE.BoxGeometry(.24,.24,.13));core(new THREE.CylinderGeometry(.065,.065,.025,16),0,0,.08).rotation.x=Math.PI/2}else if(shape==='spatula'){core(new THREE.BoxGeometry(.055,.24,.04),0,-.02,0);core(new THREE.BoxGeometry(.17,.11,.035),0,.14,0)}else if(shape==='bug'){core(new THREE.SphereGeometry(.12,12,8));for(let k=-1;k<=1;k++)core(new THREE.CylinderGeometry(.012,.012,.18,6),k*.12,-.06,.04).rotation.z=k*.5}else if(shape==='ufo'){core(new THREE.CylinderGeometry(.19,.11,.07,16));core(new THREE.SphereGeometry(.08,12,8),0,.055,0)}else if(shape==='shield'){core(new THREE.ConeGeometry(.17,.3,5)).rotation.z=Math.PI}else{core(new THREE.BoxGeometry(.19,.16,.13));core(new THREE.SphereGeometry(.045,10,8),0,.1,.08)}scoutDrone.add(g);droneExtras[index]=g;return g}
for(let i=1;i<droneCatalog.length;i++)addDroneShape(i,droneCatalog[i].shape,droneCatalog[i].color);
// Keep every unselected drone hidden; the phone is the default companion.
droneExtras.forEach((obj)=>{obj.visible=false});
const gunRoot=new THREE.Group();gunRoot.position.set(.22,1.56,-.38);player.add(gunRoot);
const backWeaponRig=new THREE.Group();backWeaponRig.position.set(0,1.42,.19);player.add(backWeaponRig);
// Close-fitting molded hip holster, anchored to the player's right waist (not floating behind the body).
const hipHolster=new THREE.Group();hipHolster.position.set(.285,.82,.075);hipHolster.rotation.y=-.22;player.add(hipHolster);
const holsterShell=new THREE.Mesh(new THREE.BoxGeometry(.16,.24,.105),mat(0x11151a,.82));holsterShell.position.set(0,-.025,.025);hipHolster.add(holsterShell);
const holsterStrap=new THREE.Mesh(new THREE.BoxGeometry(.19,.045,.12),mat(0x292d32,.7));holsterStrap.position.set(0,.075,.015);hipHolster.add(holsterStrap);
const holsterLoop=new THREE.Mesh(new THREE.BoxGeometry(.07,.16,.045),mat(0x292d32,.7));holsterLoop.position.set(0,.105,-.045);hipHolster.add(holsterLoop);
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
let weaponIndex=0,ammo=weaponDefs[0].mag,reloading=false,reloadUntil=0,lastShot=0,lookSensitivity=1,health=100,fireHeld=false,moveX=0,moveY=0,moveSmoothX=0,moveSmoothY=0,lookX=0,lookY=0,lookPointer=null,movePointer=null,dodgeCooldown=0,dodgeTime=0,dodgeDir=0,moveSpeed=5.1,volumeOn=true,cameraKick=0;
const projectiles=[],fx=[];const clock=new THREE.Clock();let yaw=0,pitch=.02,cameraMoveX=0,cameraMoveY=0,cameraPitch=0,walkPhase=0,movementBlend=0;
const cameraOffset=new THREE.Vector3(),lookTarget=new THREE.Vector3(),forward=new THREE.Vector3(),right=new THREE.Vector3(),aimDir=new THREE.Vector3();

// SHOOTERLAND SETTINGS: quality presets, optional effects, pause/resume, sound and vibration.
let gamePaused=false, effectsEnabled=true, vibrationEnabled=false;
const settingsPanel=document.querySelector('#gameSettings');
const qualitySelect=document.querySelector('#graphicsQuality');
qualitySelect.value='high';setQuality('high');
const effectsToggle=document.querySelector('#effectsToggle');
const soundToggle=document.querySelector('#soundToggle');
const vibrationToggle=document.querySelector('#vibrationToggle');
function setQuality(level){
 const ratio=level==='low'?1:level==='medium'?1.35:1.75;
 renderer.setPixelRatio(Math.min(devicePixelRatio,ratio));
 renderer.setSize(innerWidth,innerHeight);
 renderer.domElement.style.filter=level==='low'?'none':level==='medium'?'contrast(1.02) saturate(1.04)':'contrast(1.04) saturate(1.08)';
 scene.fog.far=level==='low'?175:level==='medium'?210:230;
}
document.querySelector('#settingsButton').addEventListener('click',()=>{settingsPanel.hidden=false;});
document.querySelector('#settingsClose').addEventListener('click',()=>{settingsPanel.hidden=true;});
qualitySelect.addEventListener('change',()=>setQuality(qualitySelect.value));
effectsToggle.addEventListener('change',()=>{effectsEnabled=effectsToggle.checked;});
soundToggle.addEventListener('change',()=>{volumeOn=soundToggle.checked;});
vibrationToggle.addEventListener('change',()=>{vibrationEnabled=vibrationToggle.checked;});
document.querySelector('#pauseGame').addEventListener('click',()=>{
 gamePaused=!gamePaused;
 document.querySelector('#pauseGame').textContent=gamePaused?'RESUME GAME':'PAUSE GAME';
 document.querySelector('#pauseStatus').textContent=gamePaused?'Game paused':'Game running';
 if(!gamePaused)clock.getDelta();
});
function gameVibrate(pattern=18){if(vibrationEnabled&&navigator.vibrate)try{navigator.vibrate(pattern)}catch(e){}}
function updateHud(){document.querySelector('#weaponName').textContent=weaponDefs[weaponIndex].name;document.querySelector('#ammoWeaponName').textContent=weaponDefs[weaponIndex].name.toUpperCase();document.querySelector('#ammo').textContent=(reloading?'RELOADING…':ammo+' / '+weaponDefs[weaponIndex].mag);document.querySelector('#health').textContent=health;document.querySelector('#healthFill').style.width=Math.max(0,health)+'%';document.querySelector('#ammoFill').style.width=Math.max(0,ammo/weaponDefs[weaponIndex].mag*100)+'%';}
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
  if(kind==='enemyHit'||kind==='enemyKill'){const hit=kind==='enemyHit';noise(hit?.055:.13,hit?.12:.24,hit?1250:620,0,'highpass');click(hit?180:92,hit?.045:.16,hit?.1:.22,'triangle',hit?.008:.02);if(!hit){noise(.09,.12,180,.1,'lowpass');click(48,.22,.12,'sawtooth',.04)}return;}
  if(kind==='reload'||kind==='reloadStart'||kind==='reloadEnd'){ 
   if(kind==='reloadEnd'){click(p.metal,.055,.13);noise(.075,.1,p.metal*.8,.045);click(p.body*1.4,.06,.1,'triangle',.12)}
   else{noise(.11,.13,p.metal);click(p.body,.12,.12,'triangle',.015);click(p.mag,.08,.16,'square',.12);noise(.14,.12,p.metal*.72,.2);click(p.body*1.45,.07,.1,'square',.34)}
   return;
  }
  // A crisp transient + weapon-specific body tone is fired once per actual projectile, tightly locked to shoot().
  noise(type==='pistol'?.045:type==='machine'?.052:type==='bazooka'?.16:.06,p.volume*(type==='bazooka'?1.35:1),p.high,0,'lowpass');
  click(p.low,type==='bazooka'?.16:.065,type==='bazooka'?.26:.15,'triangle',.002);
  click(type==='pistol'?p.mag:type==='machine'?750:type==='bazooka'?280:520,.035,.045,'square',.012);
 }catch(e){}
}
function buildWeaponModel(parent,index,scale=1){
 const d=weaponDefs[index],bodyMat=mat(d.color,.38),steel=mat(0x69737b,.3,.8),poly=mat(0x242a30,.62,.12),wood=mat(0x493b2a,.72);
 const g=new THREE.Group();parent.add(g);const add=(geo,material,x,y,z)=>part(g,geo,material,[x,y,z]);
 if(d.type==='pistol'){
  // Compact, recognizable pistol silhouette: slide, frame, trigger guard, grip, muzzle and sights.
  const ps=d.id==='deagle'?1.12:.78;
  const slideMat=d.id==='deagle'?steel:bodyMat;
  add(new THREE.BoxGeometry(.145,.13,.43*ps),slideMat,0,.105,-.015);
  add(new THREE.BoxGeometry(.115,.075,.23*ps),poly,0,.015,.12);
  add(new THREE.BoxGeometry(.105,.26,.125),poly,0,-.13,.145);
  add(new THREE.BoxGeometry(.11,.035,.12),bodyMat,0,-.255,.16);
  add(new THREE.BoxGeometry(.08,.045,.1),steel,0,.095,-.25*ps);
  const muzzle=part(g,new THREE.CylinderGeometry(.035,.04,.13,10),steel,[0,.105,-.29*ps]);muzzle.rotation.x=Math.PI/2;
  add(new THREE.BoxGeometry(.035,.035,.055),steel,0,.19,-.07);
  add(new THREE.BoxGeometry(.03,.045,.045),steel,0,.18,-.24*ps);
  const guard=part(g,new THREE.TorusGeometry(.065,.012,6,14),steel,[0,-.105,.04]);guard.rotation.x=Math.PI/2;
  add(new THREE.BoxGeometry(.035,.035,.08),poly,.075,-.08,.09);
 }else if(d.type==='machine'){
  // Mini-Uzi: short receiver, forward barrel, top sights, box magazine, grip and folding stock.
  add(new THREE.BoxGeometry(.19,.19,.48),bodyMat,0,.045,-.015);
  add(new THREE.BoxGeometry(.16,.09,.25),steel,0,.14,-.035);
  const barrel=part(g,new THREE.CylinderGeometry(.035,.04,.32,10),steel,[0,.055,-.37]);barrel.rotation.x=Math.PI/2;
  add(new THREE.BoxGeometry(.13,.29,.12),poly,0,-.17,.13);
  add(new THREE.BoxGeometry(.12,.32,.11),poly,0,-.21,-.015);
  add(new THREE.BoxGeometry(.12,.06,.23),poly,0,-.36,-.005);
  add(new THREE.BoxGeometry(.17,.055,.24),steel,0,.17,-.03);
  add(new THREE.BoxGeometry(.07,.07,.08),steel,0,.22,-.17);
  add(new THREE.BoxGeometry(.07,.06,.08),steel,0,.2,-.3);
  add(new THREE.BoxGeometry(.08,.055,.18),poly,0,-.03,.29);
  add(new THREE.BoxGeometry(.06,.07,.15),steel,0,.04,.35);
 }else if(d.type==='bazooka'){
  const tube=part(g,new THREE.CylinderGeometry(.13,.15,1.05,12),bodyMat,[0,.03,0]);tube.rotation.x=Math.PI/2;const rim=part(g,new THREE.TorusGeometry(.14,.025,8,18),steel,[0,.03,-.52]);rim.rotation.y=Math.PI/2;add(new THREE.BoxGeometry(.22,.2,.2),poly,0,-.18,.22);add(new THREE.BoxGeometry(.18,.16,.16),steel,0,.18,.12);add(new THREE.BoxGeometry(.18,.12,.24),poly,0,-.18,-.28);
 }else{
  // Shared rifle silhouette: long barrel, receiver, stock, handguard, curved magazine and sights.
  add(new THREE.BoxGeometry(.2,.2,.62),bodyMat,0,.03,0);add(new THREE.BoxGeometry(.18,.12,.3),d.id==='ak'||d.id==='ak74'?wood:poly,0,.13,-.02);add(new THREE.BoxGeometry(.17,.12,.22),wood,0,.02,-.39);add(new THREE.BoxGeometry(.14,.11,.36),wood,0,-.08,.36);add(new THREE.BoxGeometry(.1,.29,.16),poly,0,-.2,.1);add(new THREE.BoxGeometry(.12,.06,.25),steel,0,.15,-.03);add(new THREE.BoxGeometry(.08,.09,.14),poly,0,.15,-.28);const barrel=part(g,new THREE.CylinderGeometry(.035,.04,.48,10),steel,[0,.025,-.57]);barrel.rotation.x=Math.PI/2;add(new THREE.BoxGeometry(.1,.08,.09),steel,0,.11,-.67);add(new THREE.BoxGeometry(.14,.09,.18),poly,0,-.13,.29);add(new THREE.BoxGeometry(.035,.04,.42),steel,0,.19,-.03);add(new THREE.BoxGeometry(.035,.04,.42),steel,0,.19,.03);add(new THREE.BoxGeometry(.08,.055,.07),gold,0,.2,-.2);
 }
 g.scale.setScalar(scale);return g
}
let activeTestWeapons=[0,1,2];function selectWeapon(i){i=(i+activeTestWeapons.length)%activeTestWeapons.length;weaponIndex=activeTestWeapons[i];const d=weaponDefs[weaponIndex];ammo=d.mag;reloading=false;gunRoot.clear();backWeaponRig.clear();hipHolster.clear();if(d.type==='pistol'){const holsterBody=new THREE.Mesh(new THREE.BoxGeometry(.16,.24,.105),mat(0x11151a,.82));holsterBody.position.set(0,-.025,.025);hipHolster.add(holsterBody);const strap=new THREE.Mesh(new THREE.BoxGeometry(.19,.045,.12),mat(0x292d32,.7));strap.position.set(0,.075,.015);hipHolster.add(strap);}buildWeaponModel(gunRoot,weaponIndex,d.type==='bazooka'?.82:1);gunRoot.position.set(.22,1.56,-.38);for(let slot=0;slot<activeTestWeapons.length;slot++){ const j=activeTestWeapons[slot];if(j===weaponIndex)continue;const def=weaponDefs[j];const back=buildWeaponModel(backWeaponRig,j,def.type==='pistol'?.48:.78);/* RDR-style vertical back/hip carry: rotate the weapon's long axis upright, muzzle upward, with compact shoulder-to-hip placement. */back.rotation.set(Math.PI/2,Math.PI,0);if(def.id==='ak'||def.type==='automatic'){back.position.set(-.24,.02,.34);back.rotation.z=-.08;}else if(def.type==='pistol'){backWeaponRig.remove(back);const holstered=buildWeaponModel(hipHolster,j,.48);holstered.position.set(0,-.015,-.025);holstered.rotation.set(-.12,Math.PI/2,.08);}else{back.position.set(.24,.02,.34);back.rotation.z=.08;}}updateHud();document.querySelector('#weaponName').textContent=d.name.toUpperCase();}
selectWeapon(0);
function reload(){if(reloading||ammo===weaponDefs[weaponIndex].mag)return;reloading=true;reloadUntil=performance.now()+weaponDefs[weaponIndex].reload*1000/powerState.speed;dronePhotoFlash();sound('reloadStart',weaponDefs[weaponIndex]);updateHud()}
function dodge(side){if(dodgeCooldown>0)return;dodgeDir=side;dodgeTime=.34;dodgeCooldown=.78;player.position.y=.06;
 // Gold foot-level dodge sparks: a quick small burst at each sneaker on every successful dodge.
 for(const footX of [-.14,.14])for(let n=0;n<4;n++){const spark=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.018,7,6),new THREE.MeshBasicMaterial({color:n%2?0xffd34d:0xfff0a0,transparent:true,opacity:1}));spark.position.set(player.position.x+footX,player.position.y+.035,player.position.z+.12);scene.add(spark);fx.push({obj:spark,life:.22+Math.random()*.16,velocity:new THREE.Vector3((Math.random()-.5)*1.5,.35+Math.random()*1.2,(Math.random()-.5)*1.5),dodgeSpark:true})}
 // Cyan-white wind trails sweep opposite the dodge, matching BluunbiRoom's sidestep effect.
 const gustRoot=new THREE.Group();gustRoot.position.copy(player.position);gustRoot.position.y=.95;gustRoot.rotation.y=yaw;scene.add(gustRoot);
 const gustMat=new THREE.LineBasicMaterial({color:0x9beeff,transparent:true,opacity:.92});
 for(let i=0;i<7;i++){const start=new THREE.Vector3((Math.random()-.5)*.85,(Math.random()-.5)*1.35,.2+Math.random()*.45);const end=start.clone().add(new THREE.Vector3(-side*(.65+Math.random()*.7),.05+Math.random()*.25,-.3-Math.random()*.55));const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,end]),gustMat);gustRoot.add(line)}
 fx.push({obj:gustRoot,life:.32,wind:true,side});
}
function muzzleFlash(pos){const light=new THREE.PointLight(0xffd9a0,6,3.8);light.position.copy(pos);scene.add(light);fx.push({obj:light,life:.07});const cone=new THREE.Mesh(new THREE.ConeGeometry(.13,.42,7),new THREE.MeshBasicMaterial({color:0xffe0a0,transparent:true,opacity:.95,side:THREE.DoubleSide}));cone.position.copy(pos);cone.rotation.x=Math.PI/2;scene.add(cone);fx.push({obj:cone,life:.055});const core=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),new THREE.MeshBasicMaterial({color:0xffffff}));core.position.copy(pos);scene.add(core);fx.push({obj:core,life:.065})}
function shoot(){const d=weaponDefs[weaponIndex],now=performance.now();if(reloading||ammo<=0){if(ammo<=0)reload();return}if(now-lastShot<d.rate/powerState.speed)return;lastShot=now;ammo--;gameVibrate(14);pitch=Math.min(.42,pitch+d.recoil);cameraKick=Math.min(.12,cameraKick+(d.type==='bazooka'?.07:d.type==='pistol'?.025:d.type==='machine'?.035:.045));updateHud();sound('shot',d);
 // Match BluunbiRoom home-base firing: bullets travel level in the character's yaw direction, never follow camera pitch vertically.
 aimDir.set(-Math.sin(yaw),0,-Math.cos(yaw));aimDir.x+=(Math.random()-.5)*d.spread;aimDir.z+=(Math.random()-.5)*d.spread;aimDir.y=0;aimDir.normalize();const start=gunRoot.localToWorld(new THREE.Vector3(0,.02,-.5));muzzleFlash(start);let mesh;if(powerState.fire){mesh=new THREE.Group();const fireOuter=new THREE.Mesh(new THREE.SphereGeometry(.29,12,10),new THREE.MeshBasicMaterial({color:0xff4a08,emissive:0xff2600,emissiveIntensity:2.4}));const fireCore=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshBasicMaterial({color:0xffed75,emissive:0xffa800,emissiveIntensity:2.8}));const flameTail=new THREE.Mesh(new THREE.ConeGeometry(.22,.72,9),new THREE.MeshBasicMaterial({color:0xff6a12,emissive:0xff3000,emissiveIntensity:1.8}));flameTail.position.y=-.38;mesh.add(fireOuter,fireCore,flameTail);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),aimDir);}else{mesh=new THREE.Group();const brassTip=new THREE.Mesh(new THREE.CylinderGeometry(.012,.024,.115,8),new THREE.MeshBasicMaterial({color:d.id==='pistol'?0xffe7b2:0xffc56a}));brassTip.rotation.x=Math.PI/2;brassTip.position.z=-.035;const tracerMat=new THREE.MeshBasicMaterial({color:d.id==='pistol'?0xfff0bb:0xffc56a,emissive:d.id==='pistol'?0xffd56b:0xff8a28,emissiveIntensity:1.5});const tracer=new THREE.Mesh(new THREE.CylinderGeometry(.006,.012,.48,6),tracerMat);tracer.rotation.x=Math.PI/2;tracer.position.z=.25;mesh.add(brassTip,tracer);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),aimDir);}mesh.position.copy(start);scene.add(mesh);projectiles.push({mesh,dir:aimDir.clone(),speed:d.speed,life:1.5});if(d.type!=='pistol'){const casing=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.055,6),new THREE.MeshStandardMaterial({color:0xc6a34d,metalness:.85,roughness:.22}));casing.rotation.z=Math.PI/2;casing.position.copy(start).add(new THREE.Vector3(.1,.03,.04));scene.add(casing);fx.push({obj:casing,life:.48,velocity:new THREE.Vector3(.9+Math.random(),1.5+Math.random(),.3+Math.random()),casing:true})}}
function setMovement(e){const r=document.querySelector('#moveBase').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=42,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}document.querySelector('#moveKnob').style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
const moveZone=document.querySelector('#moveZone');moveZone.addEventListener('pointerdown',e=>{if(movePointer!==null)return;e.preventDefault();e.stopPropagation();movePointer=e.pointerId;try{moveZone.setPointerCapture(e.pointerId)}catch(_){}setMovement(e)});moveZone.addEventListener('pointermove',e=>{if(e.pointerId===movePointer){e.preventDefault();setMovement(e)}});function resetMove(e){if(e&&e.pointerId!==movePointer)return;movePointer=null;moveX=moveY=0;document.querySelector('#moveKnob').style.transform='translate(0,0)'}['pointerup','pointercancel','lostpointercapture'].forEach(ev=>moveZone.addEventListener(ev,resetMove));
const lookZone=document.querySelector('#lookZone');let cameraLookPointer=null,lastLookX=0,lastLookY=0;lookZone.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cameraLookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;try{lookZone.setPointerCapture(e.pointerId)}catch(_){} });lookZone.addEventListener('pointermove',e=>{if(e.pointerId!==cameraLookPointer)return;e.preventDefault();const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;cameraMoveX+=dx;cameraMoveY+=dy;lastLookX=e.clientX;lastLookY=e.clientY});function resetCameraLook(e){if(e&&e.pointerId!==cameraLookPointer)return;cameraLookPointer=null}['pointerup','pointercancel','lostpointercapture'].forEach(ev=>lookZone.addEventListener(ev,resetCameraLook));
const shootBtn=document.querySelector('#shoot');shootBtn.addEventListener('pointerdown',e=>{e.preventDefault();fireHeld=true;shootBtn.setPointerCapture(e.pointerId);shoot()});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>shootBtn.addEventListener(ev,()=>fireHeld=false));shootBtn.addEventListener('click',e=>e.preventDefault());
document.querySelector('#dodgeL').addEventListener('pointerdown',e=>{e.preventDefault();dodge(-1)});document.querySelector('#dodgeR').addEventListener('pointerdown',e=>{e.preventDefault();dodge(1)});const weaponSwitchControl=document.querySelector('#switch');weaponSwitchControl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();selectWeapon(activeTestWeapons.indexOf(weaponIndex)+1)});weaponSwitchControl.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});document.querySelector('#phoneButton').addEventListener('click',()=>{document.querySelector('#phonePanel').hidden=!document.querySelector('#phonePanel').hidden});document.querySelector('#phoneClose').addEventListener('click',()=>{document.querySelector('#phonePanel').hidden=true});
window.addEventListener('keydown',e=>{if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')fireHeld=true;if(e.key.toLowerCase()==='r')reload();if(e.key.toLowerCase()==='q')selectWeapon(activeTestWeapons.indexOf(weaponIndex)-1);if(e.key.toLowerCase()==='e')selectWeapon(activeTestWeapons.indexOf(weaponIndex)+1);if(e.key>='1'&&e.key<='3'&&Number(e.key)<=activeTestWeapons.length)selectWeapon(Number(e.key)-1);if(e.key==='Shift')dodge(moveX<0?-1:1)});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')fireHeld=false});renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0&&innerWidth>760)fireHeld=true});window.addEventListener('pointerup',()=>fireHeld=false);window.addEventListener('blur',()=>{fireHeld=false;moveX=moveY=0;resetMove();cameraLookPointer=null;cameraMoveX=cameraMoveY=0;});

/* ShooterLand open machine mechanics: unrestricted test catalogue, no level locks or item unlock gates. */
const machineCatalog={
 weapon:weaponDefs.map(d=>d.name),
 gear:["Light Armor","Heavy Armor","Combat Helmet","Tactical Vest","Shoulder Guards","Arm Guards","Leg Guards","Boot Upgrade","Armor Color Set"],
 craft:["Health Kit","Ammo Pack","Repair Kit","Grenade","Smoke Device","Flash Device","Field Shield","Med Pack","Combat Supply Box"],
 home:["Bed","Sofa","Chair","Table","Desk","Lamp","Wall Panel","Floor Tile","Door","Window","Storage Cabinet","Decor Pack","Home Theme 01","Home Theme 02"],
 pet:["Friendly Dog","Playful Cat","Pet Rabbit","Companion Training","Companion Health","Companion Speed","Companion Armor","Companion Bond"],
 bulletUpgrade:["Normal Bullet","Fire Bullet I","Fire Bullet II","Fire Bullet III","Fire Bullet IV","Fire Bullet V"],
 droneBuilder:droneCatalog.map(d=>d.name),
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
 list.forEach(item=>{const b=document.createElement("button");b.textContent=item;b.dataset.item=item;b.addEventListener("click",()=>{selectedMachineItem=item;holder.querySelectorAll("button").forEach(x=>x.classList.toggle("chosen",x===b));if(activeMachine&&activeMachine.id==="droneBuilder"){const idx=droneCatalog.findIndex(d=>d.name===item);if(idx>=0){equippedDrone=idx;scoutDrone.visible=true;droneExtras.forEach((obj,j)=>obj.visible=j===idx);document.querySelector("#machineInfo").textContent="EQUIPPED: "+droneCatalog[idx].name+" · only this selected drone will follow you.";}}});holder.appendChild(b)});
 machinePanel.classList.add("open");
}
document.querySelector("#machineClose").addEventListener("click",()=>machinePanel.classList.remove("open"));

document.querySelector("#machineTest").addEventListener("click",()=>{if(!selectedMachineItem){document.querySelector("#machineInfo").textContent="Choose a weapon first. All 20 Forge weapons are available to test.";return}if(activeMachine&&activeMachine.id==="weapon"){const idx=weaponDefs.findIndex(d=>d.name===selectedMachineItem);if(idx>=0){selectWeapon(idx);document.querySelector("#machineInfo").textContent="EQUIPPED: "+weaponDefs[idx].name+" · model, firing profile and weapon-family sounds active. Tap CLOSE to return to testing.";return}}if(activeMachine&&activeMachine.id==="droneBuilder"){const idx=droneCatalog.findIndex(d=>d.name===selectedMachineItem);if(idx>=0){equippedDrone=idx;scoutDrone.visible=true;droneExtras.forEach((obj,j)=>obj.visible=j===idx);document.querySelector("#machineInfo").textContent="EQUIPPED: "+droneCatalog[idx].name+" · only this drone is visible. Tap CLOSE to return to testing.";return}}document.querySelector("#machineInfo").textContent="TESTING: "+selectedMachineItem+" · freely available.";});
// Phone button is reserved for map travel; machine menus open only by proximity / USE MACHINE.
window.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="f"&&!machinePanel.classList.contains("open")){let nearest=null,dist=Infinity;for(const m of machineObjects){const p=m.position;const d=Math.hypot(player.position.x-p.x,player.position.z-p.z);if(d<dist){dist=d;nearest=m}}if(nearest&&dist<9){const def=machineStations.find(s=>s.id===nearest.userData.stationId);if(def)openMachine(def)}}});


/* Touch-first proximity interaction: show a USE MACHINE button only near a station. */
const useMachineBtn=document.createElement("button");useMachineBtn.id="useMachineBtn";useMachineBtn.textContent="USE MACHINE";document.body.appendChild(useMachineBtn);
const useMachineStyle=document.createElement("style");useMachineStyle.textContent="#useMachineBtn{display:none;position:fixed;z-index:90;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 118px);transform:translateX(-50%);padding:14px 24px;border:2px solid #83eaff;border-radius:12px;background:#083b55;color:white;font:bold 15px Arial;letter-spacing:1px;box-shadow:0 4px 22px #00bfff66;touch-action:manipulation}#useMachineBtn.visible{display:block}";document.head.appendChild(useMachineStyle);
let nearbyMachine=null;
useMachineBtn.addEventListener("click",()=>{if(nearbyMachine)openMachine(nearbyMachine)});


// Use the existing power-up system declarations above; avoid duplicate consts.
let dt=0,now=0;
function animate(){requestAnimationFrame(animate);if(gamePaused){renderer.render(scene,camera);return;}const enemyNow=performance.now();for(const group of rosterGroups){for(const enemy of group){const u=enemy.userData;if(u.alive){enemy.rotation.y=Math.atan2(enemy.position.x-player.position.x,enemy.position.z-player.position.z);if(u.type==="dragon"&&u.dragonWings&&u.wingGusts){enemy.position.y=u.hoverBase+Math.sin(enemyNow*.0018+enemy.position.x)*.12;const flap=Math.sin(enemyNow*.0065);u.dragonWings.forEach(({wing,side})=>{wing.rotation.z=side*(.18+flap*.62);wing.rotation.x=Math.cos(enemyNow*.0065)*.12;});u.wingGusts.forEach(({gust,side})=>{const pulse=.18+Math.max(0,flap)*.62;gust.position.x=side*(1.65+pulse*.45);gust.position.y=2.1+pulse*.22;gust.children.forEach(line=>{line.material.opacity=.12+pulse*.48;line.scale.setScalar(.75+pulse*.45);});});}}if(!u.alive&&u.deathStartedAt){const fallProgress=THREE.MathUtils.clamp((enemyNow-u.deathStartedAt)/520,0,1);const fallTargetX=u.deathTiltX||Math.PI/2;const easedFall=fallProgress*fallProgress*(3-2*fallProgress);enemy.rotation.x=fallTargetX*easedFall;enemy.rotation.z=(u.deathTiltZ||0)*easedFall;if(enemyNow>=u.disappearAt)enemy.visible=false;}if(!u.alive&&enemyNow>=u.respawnAt){u.alive=true;u.deathStartedAt=0;u.disappearAt=0;enemy.visible=true;enemy.position.copy(u.homePos);enemy.rotation.set(0,0,0);enemy.children.forEach(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==="PlaneGeometry")o.visible=true});u.health=u.maxHealth;u.healthBarGroup.visible=true;u.healthBar.scale.x=1;u.healthBar.position.x=.025;u.healthBar.material.color.set(0x53e38a);enemy.traverse(o=>{if(o.material&&o.material.color){o.material.transparent=false;o.material.opacity=1}})}}}skyGroup.position.copy(camera.position);nearbyMachine=null;let nearestMachineDistance=Infinity;for(const obj of machineObjects){const d=Math.hypot(player.position.x-obj.position.x,player.position.z-obj.position.z);if(d<nearestMachineDistance){nearestMachineDistance=d;nearbyMachine=machineStations.find(s=>s.id===obj.userData.stationId)}}useMachineBtn.classList.toggle("visible",nearestMachineDistance<7&&!!nearbyMachine);// Clamp unusually long frames after backgrounding or a hitch so movement never jumps; smaller steps improve animation consistency.\ndt=Math.min(clock.getDelta(),.05);now=performance.now();updatePowerState(now);updatePowerHud(now);if(powerState.god&&health<100){health=100;updateHud();}powerPickupObjects.forEach(g=>{if(g.visible){g.rotation.y+=dt*1.15;g.position.y=.72+Math.sin(now*.0025+g.userData.index)*.15;g.userData.halo.rotation.z=now*.001;}});if(activeStage===-1){for(const g of powerPickupObjects){if(g.visible&&Math.hypot(player.position.x-g.position.x,player.position.z-g.position.z)<1.55){g.visible=false;pickupPower(g.userData.powerId,now);}}if(powerPickupObjects.every(g=>!g.visible)&&!powerPickupRespawnAt)powerPickupRespawnAt=now+60000;if(powerPickupRespawnAt&&now>=powerPickupRespawnAt)placePowerLineup();}const playerIsStill=Math.abs(moveX)+Math.abs(moveY)<.025&&dodgeTime<=0;phoneIdleTime=playerIsStill?phoneIdleTime+dt:0;const paparazzi=phoneIdleTime>=10;if(paparazzi){phoneOrbitAngle+=dt*.72;if(now>=phoneNextPhoto){dronePhotoFlash();phoneNextPhoto=now+380+Math.random()*420}}else{phoneOrbitAngle=THREE.MathUtils.damp(phoneOrbitAngle,0,1.8,dt);phoneNextPhoto=now+250}const activePaparazzi=paparazzi&&equippedDrone===0;const specialIdle=phoneIdleTime>=10&&equippedDrone>0;const droneTarget=activePaparazzi?player.position.clone().add(new THREE.Vector3(Math.cos(phoneOrbitAngle)*2.25,3.35+Math.sin(phoneOrbitAngle*2)*.08,Math.sin(phoneOrbitAngle)*2.25)):player.position.clone().add(new THREE.Vector3(Math.sin(yaw)*.9+Math.sin(now*.0017)*.62,1.52+Math.sin(now*.0022)*.025,Math.cos(yaw)*.95+Math.cos(now*.0014)*.08));if(equippedDrone>0&&droneExtras[equippedDrone]){const d=droneExtras[equippedDrone];d.rotation.y=now*.001*(equippedDrone%2?1.5:-1.2);d.rotation.z=specialIdle?Math.sin(now*.003)*.7:Math.sin(now*.0018)*.06;d.position.y=specialIdle?Math.sin(now*.0025)*.28:Math.sin(now*.0018)*.025;if(specialIdle){const phase=now*.002;d.position.x=Math.cos(phase)*(.48+equippedDrone*.012);d.position.z=Math.sin(phase)*(.12+equippedDrone*.012)}}scoutDrone.visible=true;droneExtras.forEach((obj,j)=>{obj.visible=j===equippedDrone});phoneBody.visible=equippedDrone===0;backPanel.visible=equippedDrone===0;phoneCamera.visible=equippedDrone===0;phoneLens.visible=equippedDrone===0;goldB.visible=equippedDrone===0;phoneFlash.visible=equippedDrone===0;flashSprite.visible=equippedDrone===0;scoutDrone.position.lerp(droneTarget,1-Math.exp(-dt*(paparazzi?2.4:5.8)));scoutDrone.rotation.y=THREE.MathUtils.damp(scoutDrone.rotation.y,paparazzi?phoneOrbitAngle+Math.PI/2:yaw+Math.sin(now*.0014)*.035,paparazzi?2.5:3.5,dt);scoutDrone.rotation.z=THREE.MathUtils.damp(scoutDrone.rotation.z,paparazzi?-.12:Math.sin(now*.0018)*.025,3,dt);scoutDrone.rotation.x=THREE.MathUtils.damp(scoutDrone.rotation.x,paparazzi?-.25:Math.sin(now*.0013)*.018,3,dt);if(droneFlashTime>0){droneFlashTime=Math.max(0,droneFlashTime-dt);phoneFlash.intensity=4.5*(droneFlashTime/.16);flashSprite.material.opacity=droneFlashTime/.16;flashSprite.scale.setScalar(1.25+((.16-droneFlashTime)/.16)*.7)}else{phoneFlash.intensity=0;flashSprite.material.opacity=0}if(reloading&&now>=reloadUntil){ammo=weaponDefs[weaponIndex].mag;reloading=false;sound('reloadEnd',weaponDefs[weaponIndex]);updateHud()}dodgeCooldown=Math.max(0,dodgeCooldown-dt);dodgeTime=Math.max(0,dodgeTime-dt);yaw=THREE.MathUtils.euclideanModulo(yaw-cameraMoveX*.0065+Math.PI,Math.PI*2)-Math.PI;cameraPitch=THREE.MathUtils.clamp(cameraPitch-cameraMoveY*.004,-.55,.55);cameraMoveX=0;cameraMoveY=0;forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));// Smooth joystick response with frame-rate-independent acceleration/deceleration; avoids abrupt starts/stops and diagonal jitter.\nmoveSmoothX=THREE.MathUtils.damp(moveSmoothX,moveX,16,dt);moveSmoothY=THREE.MathUtils.damp(moveSmoothY,moveY,16,dt);const move=forward.clone().multiplyScalar(-moveSmoothY).add(right.clone().multiplyScalar(moveSmoothX));if(move.lengthSq()>1)move.normalize();player.position.addScaledVector(move,13.464*dt*powerState.speed);player.position.x=THREE.MathUtils.clamp(player.position.x,-stageHalfX,stageHalfX);player.position.z=THREE.MathUtils.clamp(player.position.z,-stageHalfZ,stageHalfZ);if(dodgeTime>0)player.position.addScaledVector(right,dodgeDir*dt*13*powerState.speed);player.position.y=Math.max(0,player.position.y-dt*1.2);player.rotation.y=yaw;const moving=move.lengthSq()>.001;movementBlend=THREE.MathUtils.damp(movementBlend,moving?1:0,moving?9:7,dt);if(dodgeTime>0){const dodgeBlend=Math.sin((dodgeTime/.34)*Math.PI);leftLeg.rotation.x=-.95*dodgeBlend;rightLeg.rotation.x=.82*dodgeBlend;leftArm.rotation.x=1.28*dodgeBlend;rightArm.rotation.x=.72*dodgeBlend;player.rotation.z=-dodgeDir*.22*dodgeBlend;body.rotation.z=THREE.MathUtils.damp(body.rotation.z,0,10,dt);body.rotation.x=THREE.MathUtils.damp(body.rotation.x,0,10,dt);}else{if(moving){walkPhase+=dt*(9.5+Math.min(1,move.length())*1.1);const stride=Math.sin(walkPhase)*.57*movementBlend;leftLeg.rotation.x=stride;rightLeg.rotation.x=-stride;leftBoot.rotation.x=Math.max(0,Math.cos(walkPhase))*.34*movementBlend;rightBoot.rotation.x=Math.max(0,-Math.cos(walkPhase))*.34*movementBlend;leftBoot.rotation.z=-move.x*.07*movementBlend;rightBoot.rotation.z=-move.x*.07*movementBlend;leftArm.rotation.x=1.0-stride*.48;rightArm.rotation.x=1.0+stride*.48;const leanSide=-move.x*.16*movementBlend,leanForward=move.y*.085*movementBlend;player.rotation.z=THREE.MathUtils.damp(player.rotation.z,leanSide,9,dt);player.rotation.x=THREE.MathUtils.damp(player.rotation.x,leanForward,8,dt);body.rotation.z=THREE.MathUtils.damp(body.rotation.z,-move.x*.045*movementBlend,10,dt);body.rotation.x=THREE.MathUtils.damp(body.rotation.x,move.y*.035*movementBlend,10,dt);leftLeg.rotation.z=THREE.MathUtils.damp(leftLeg.rotation.z,-move.x*.045,9,dt);rightLeg.rotation.z=THREE.MathUtils.damp(rightLeg.rotation.z,-move.x*.045,9,dt);player.position.y=Math.max(player.position.y,Math.abs(Math.sin(walkPhase*2))*.065*movementBlend);}else{player.rotation.z=THREE.MathUtils.damp(player.rotation.z,0,8,dt);player.rotation.x=THREE.MathUtils.damp(player.rotation.x,0,8,dt);body.rotation.z=THREE.MathUtils.damp(body.rotation.z,0,9,dt);body.rotation.x=THREE.MathUtils.damp(body.rotation.x,0,9,dt);leftLeg.rotation.x=THREE.MathUtils.damp(leftLeg.rotation.x,0,8,dt);rightLeg.rotation.x=THREE.MathUtils.damp(rightLeg.rotation.x,0,8,dt);leftLeg.rotation.z=THREE.MathUtils.damp(leftLeg.rotation.z,0,8,dt);rightLeg.rotation.z=THREE.MathUtils.damp(rightLeg.rotation.z,0,8,dt);leftBoot.rotation.x=THREE.MathUtils.damp(leftBoot.rotation.x,0,9,dt);rightBoot.rotation.x=THREE.MathUtils.damp(rightBoot.rotation.x,0,9,dt);leftBoot.rotation.z=THREE.MathUtils.damp(leftBoot.rotation.z,0,9,dt);rightBoot.rotation.z=THREE.MathUtils.damp(rightBoot.rotation.z,0,9,dt);leftArm.rotation.x=THREE.MathUtils.damp(leftArm.rotation.x,1.0,8,dt);rightArm.rotation.x=THREE.MathUtils.damp(rightArm.rotation.x,1.0,8,dt);}}if(weaponIndex>=0){if(weaponDefs[weaponIndex].type==='pistol'&&fireHeld){/* Pistol shell-guard stance: right arm aims one-handed; left arm rises across the brow, elbows flared outward. */leftArm.rotation.x=1.34;leftArm.rotation.z=.92;rightArm.rotation.x=1.18;rightArm.rotation.z=-.48;}else{leftArm.rotation.x=1.08;leftArm.rotation.z=.52;rightArm.rotation.x=1.08;rightArm.rotation.z=-.18;}}gunRoot.rotation.x=-pitch*.4;if(fireHeld)shoot();if(powerState.drone&&now-powerState.lastDroneShot>520/powerState.speed){let target=null,best=Infinity;const aimForward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));for(const group of rosterGroups)for(const enemy of group){if(!enemy.userData.alive)continue;const to=enemy.position.clone().sub(player.position);const along=to.dot(aimForward);if(along<2||along>95)continue;const sideDist=to.clone().addScaledVector(aimForward,-along).length();if(sideDist>7)continue;const score=sideDist+along*.012;if(score<best){best=score;target=enemy}}if(target&&best<8){powerState.lastDroneShot=now;const origin=scoutDrone.position.clone(),aim=target.position.clone().add(new THREE.Vector3(0,target.userData.boss?1.7:1.15,0)).sub(origin).normalize();const orb=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshBasicMaterial({color:0x8dffb5,emissive:0x24ff91}));orb.position.copy(origin);scene.add(orb);projectiles.push({mesh:orb,dir:aim,speed:52,life:2});}}
cameraKick=THREE.MathUtils.damp(cameraKick,0,6.8,dt);cameraOffset.set(Math.sin(yaw)*5,3.2+cameraPitch*2+cameraKick*.045,Math.cos(yaw)*5.5);const desired=player.position.clone().add(cameraOffset);camera.position.lerp(desired,1-Math.exp(-dt*8.5));lookTarget.copy(player.position).add(new THREE.Vector3(-Math.sin(yaw)*2,1.35+cameraPitch*2.2+cameraKick*.28,-Math.cos(yaw)*2));camera.lookAt(lookTarget);
for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.dir,p.speed*dt);p.life-=dt;let enemyHit=null;for(const group of rosterGroups){for(const enemy of group){const u=enemy.userData;if(!u.alive)continue;const center=enemy.position.clone().add(new THREE.Vector3(0,u.boss?1.7:1.15,0));if(p.mesh.position.distanceTo(center)<(u.boss?1.55:1.0)){enemyHit=enemy;break}}if(enemyHit)break}if(enemyHit){const u=enemyHit.userData,hit=p.mesh.position.clone(),bloodColor=({human:0xd9233d,witch:0x49d65a,dragon:0xff742b,wolf:0x9a4d3d,engineer:0xff8b3d,chef:0xe65d32,roach:0x5a3020,alien:0x28d9c5,knight:0xff9c37})[u.type]||0xd9233d;scene.remove(p.mesh);projectiles.splice(i,1);sound('enemyHit',weaponDefs[weaponIndex]);u.health=Math.max(0,u.health-(u.boss?24:35)*powerState.damage);if(powerState.insta)u.health=0;if(powerState.fire&&effectsEnabled){const flame=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0xff5a16,emissive:0xff2600}));flame.position.copy(hit);scene.add(flame);fx.push({obj:flame,life:.22,velocity:new THREE.Vector3(0,.8,0)});}const fill=u.healthBar;fill.scale.x=Math.max(.001,u.health/u.maxHealth);fill.position.x=-(1-u.health/u.maxHealth)*(u.boss?.75:.45);fill.material.color.set(u.health/u.maxHealth>.5?0x53e38a:u.health/u.maxHealth>.25?0xffc34d:0xff4b59);if(effectsEnabled)for(let n=0;n<8;n++){const drop=new THREE.Mesh(new THREE.SphereGeometry(.045+Math.random()*.025,6,5),new THREE.MeshBasicMaterial({color:bloodColor}));drop.position.copy(hit);scene.add(drop);fx.push({obj:drop,life:.3+Math.random()*.35,velocity:new THREE.Vector3((Math.random()-.5)*3,Math.random()*2.3,(Math.random()-.5)*3),blood:true})}if(u.health<=0){sound('enemyKill',weaponDefs[weaponIndex]);u.alive=false;u.deathStartedAt=performance.now();u.disappearAt=u.deathStartedAt+1350;u.respawnAt=u.deathStartedAt+5000;u.deathTiltX=(p.dir.z>=0?1:-1)*Math.PI/2;u.deathTiltZ=(p.dir.x>=0?-1:1)*.08;u.healthBarGroup.visible=false;const nameTag=enemyHit.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==="PlaneGeometry");if(nameTag)nameTag.visible=false;}}else if(p.life<=0||Math.abs(p.mesh.position.x)>115||Math.abs(p.mesh.position.z)>65){const hit=p.mesh.position.clone();scene.remove(p.mesh);for(let n=0;n<3;n++){const spark=new THREE.Mesh(new THREE.SphereGeometry(.025,5,4),new THREE.MeshBasicMaterial({color:0xffc76b}));spark.position.copy(hit);scene.add(spark);fx.push({obj:spark,life:.12+Math.random()*.1,velocity:new THREE.Vector3((Math.random()-.5)*2,Math.random()*1.5,(Math.random()-.5)*2)})}projectiles.splice(i,1)}}
for(let i=fx.length-1;i>=0;i--){const effect=fx[i];effect.life-=dt;if(effect.wind){effect.obj.position.addScaledVector(right,-effect.side*dt*4.2);effect.obj.children.forEach(line=>{line.material.opacity=Math.max(0,effect.life/.32)})}if(effect.velocity){effect.obj.position.addScaledVector(effect.velocity,dt);effect.velocity.y-=effect.casing?4.2:2.6;if(effect.obj.material&&effect.obj.material.transparent)effect.obj.material.opacity=Math.max(0,effect.life/.22)}if(effect.life<=0){scene.remove(effect.obj);if(effect.wind)effect.obj.children.forEach(line=>{line.geometry.dispose();line.material.dispose()});if(effect.obj.geometry)effect.obj.geometry.dispose();if(effect.obj.material)effect.obj.material.dispose();fx.splice(i,1)}}
renderer.render(scene,camera)}
function resizeGame(){const w=Math.max(1,document.documentElement.clientWidth||innerWidth),h=Math.max(1,window.visualViewport?.height||document.documentElement.clientHeight||innerHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,qualitySelect.value==='low'?1:qualitySelect.value==='medium'?1.35:1.75));renderer.setSize(w,h);}window.addEventListener('resize',resizeGame);window.visualViewport?.addEventListener('resize',resizeGame);window.addEventListener('orientationchange',()=>setTimeout(resizeGame,150));resizeGame();
// Explicitly initialize the shooting test scene and camera on first load.
teleportToStage(-1);player.visible=true;camera.position.set(0,3.2,5.5);lookTarget.set(0,1.35,-2);camera.lookAt(lookTarget);
animate();
