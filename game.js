import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { buildLivingWorld, updateLivingWorldNPCs } from './living-world.js';

const sceneRoot=document.querySelector('#scene');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x03070c);scene.fog=new THREE.Fog(0x03070c,420,1450);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,1800);
const mobilePerformanceMode=window.matchMedia('(max-width: 900px)').matches||/iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
// Mobile GPU budget: render at native CSS pixel scale, skip costly multisample AA and realtime shadow maps.
// Desktop keeps the higher-quality profile. This trades a little edge sharpness/shadow detail for smoother touch play.
const renderer=new THREE.WebGLRenderer({antialias:!mobilePerformanceMode,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,mobilePerformanceMode?.9:1.25));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=!mobilePerformanceMode;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;renderer.domElement.style.filter=mobilePerformanceMode?'none':'contrast(1.04) saturate(1.08)';sceneRoot.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc8e5f5,0x172638,1.12));scene.add(new THREE.AmbientLight(0x52677d,.58));
const keyLight=new THREE.DirectionalLight(0xc8e4ff,1.55);keyLight.position.set(-9,20,8);keyLight.castShadow=!mobilePerformanceMode;keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.camera.left=-24;keyLight.shadow.camera.right=24;keyLight.shadow.camera.top=22;keyLight.shadow.camera.bottom=-22;keyLight.shadow.bias=-.00035;scene.add(keyLight);const rimLight=new THREE.DirectionalLight(0x28b9e8,.72);rimLight.position.set(8,9,-14);scene.add(rimLight);
// SKY SYSTEM v1: open overhead range, star field, moon, and sky lighting.
const skyGroup=new THREE.Group();scene.add(skyGroup);
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(1650,32,20),new THREE.MeshBasicMaterial({color:0x071426,side:THREE.BackSide,fog:false}));skyDome.renderOrder=-2;skyGroup.add(skyDome);
const starPositions=[];for(let i=0;i<650;i++){const u=Math.random()*2-1,a=Math.random()*Math.PI*2,r=1580,y=u*r,h=Math.sqrt(r*r-y*y);starPositions.push(Math.cos(a)*h,y,Math.sin(a)*h)}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xbadfff,size:.85,sizeAttenuation:false,transparent:true,opacity:.78,fog:false}));stars.renderOrder=-1;skyGroup.add(stars);
const moonGroup=new THREE.Group();moonGroup.position.set(-58,105,-175);skyGroup.add(moonGroup);
const moon=new THREE.Mesh(new THREE.SphereGeometry(11,32,24),new THREE.MeshBasicMaterial({color:0xe5efff}));moonGroup.add(moon);
const moonGlow=new THREE.Mesh(new THREE.SphereGeometry(14,24,16),new THREE.MeshBasicMaterial({color:0x8cbfff,transparent:true,opacity:.12,side:THREE.BackSide,depthWrite:false}));moonGroup.add(moonGlow);
const moonLight=new THREE.DirectionalLight(0x9bbcff,.38);moonLight.position.set(-58,105,-175);skyGroup.add(moonLight);
const white=new THREE.MeshStandardMaterial({color:0x0b151f,roughness:.82,metalness:.12});
const arenaBase=new THREE.Group();scene.add(arenaBase);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(340,320),new THREE.MeshStandardMaterial({color:0x101923,roughness:.48,metalness:.22}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;arenaBase.add(floor);const floorLine=new THREE.MeshStandardMaterial({color:0x273846,roughness:.7,metalness:.15});for(let x=-160;x<=160;x+=10){const l=new THREE.Mesh(new THREE.BoxGeometry(.025,.012,310),floorLine);l.position.set(x,.012,0);arenaBase.add(l)}for(let z=-150;z<=150;z+=10){const l=new THREE.Mesh(new THREE.BoxGeometry(330,.012,.025),floorLine);l.position.set(0,.013,z);arenaBase.add(l)}const edgeMat=new THREE.MeshStandardMaterial({color:0x2c5366,emissive:0x0a3042,emissiveIntensity:.5,metalness:.6,roughness:.3});for(const z of [-150,150]){const edge=new THREE.Mesh(new THREE.BoxGeometry(330,.12,.22),edgeMat);edge.position.set(0,.08,z);arenaBase.add(edge)}
const wallMat=new THREE.MeshStandardMaterial({color:0x101d29,roughness:.88,metalness:.16});
function wall(w,h,d,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;arenaBase.add(m)}
wall(340,16,.5,0,8,-160);wall(340,16,.5,0,8,160);wall(.5,16,320,-170,8,0);wall(.5,16,320,170,8,0);// Open roof for sky visibility; perimeter walls stay in place.
const grid=new THREE.GridHelper(340,170,0x173b4b,0x102532);grid.position.y=.012;arenaBase.add(grid);
const cyanLine=new THREE.MeshStandardMaterial({color:0x25b9d4,emissive:0x087d9b,emissiveIntensity:1.1,metalness:.25});
for(const z of [-150,-112.5,-75,-37.5,0,37.5,75,112.5,150]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(336,.045,.12),cyanLine);stripe.position.set(0,.04,z);arenaBase.add(stripe)}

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
function spawnTestEnemy(name,type,color,x,z,boss,minionScale=1){
 const g=new THREE.Group();g.position.set(x,0,z);const s=boss?4.5:minionScale;
 const armor=new THREE.MeshStandardMaterial({color,roughness:type==="dragon"?.58:.7,metalness:type==="knight"?.48:.12});
 const dark=new THREE.MeshStandardMaterial({color:0x171b22,roughness:.86});
 const skin=new THREE.MeshStandardMaterial({color:type==="alien"?0x78cfc0:type==="witch"?0xb7a0c9:type==="dragon"?0x8d4a2b:type==="wolf"?0x514536:type==="roach"?0x4e6326:0xb58b70,roughness:.82});
 const cloth=new THREE.MeshStandardMaterial({color:type==="chef"?0xf0f0e9:type==="engineer"?0x25384b:type==="witch"?0x281c37:color,roughness:.9});
 const metal=new THREE.MeshStandardMaterial({color:0xaeb9c4,metalness:.82,roughness:.24});
 const bone=new THREE.MeshStandardMaterial({color:0xd7c8a5,roughness:.72});
 const glow=new THREE.MeshStandardMaterial({color:0xffd34e,emissive:0xffa51a,emissiveIntensity:.85});
 const white=new THREE.MeshStandardMaterial({color:0xf4f3ec,roughness:.8});
 const red=new THREE.MeshStandardMaterial({color:0x9e202a,roughness:.75});
 function p(geo,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(geo,m);o.position.set(x*s,y*s,z*s);o.scale.set(sx*s,sy*s,sz*s);o.castShadow=false;o.receiveShadow=false;g.add(o);return o}
 function limb(x,y,z,len,rad,m,angle=0){const o=p(new THREE.CapsuleGeometry(rad,len,5,9),m,x,y,z);o.rotation.z=angle;return o}
 function horn(x,y,z,h,rad,m,angle=0){const o=p(new THREE.ConeGeometry(rad,h,8),m,x,y,z);o.rotation.z=angle;return o}
 function eye(x,y,z,m=glow){p(new THREE.SphereGeometry(.075,12,8),m,x,y,z,.9,1.1,.65)}
 // Shared anatomy is segmented and shaped rather than a featureless capsule.
 if(type==="dragon"){
  p(new THREE.SphereGeometry(.62,20,14),armor,0,1.35,.15,1.05,1.12,1.3); // muscular chest
  p(new THREE.SphereGeometry(.48,18,12),armor,0,.95,.48,1.05,.9,1.2); // abdomen
  p(new THREE.SphereGeometry(.35,16,12),skin,0,2.12,-.1,1.05,1.05,1.1); // skull
  p(new THREE.ConeGeometry(.34,.78,12),skin,0,2.02,-.55,1,1,.85).rotation.x=Math.PI/2; // long snout
  p(new THREE.BoxGeometry(.48,.12,.62),dark,0,1.82,-.56); // jaw/mouth
  eye(-.22,2.2,-.28);eye(.22,2.2,-.28);
  horn(-.26,2.48,.02,.62,.14,bone,-.22);horn(.26,2.48,.02,.62,.14,bone,.22);
  horn(-.48,2.23,-.05,.38,.1,armor,-.75);horn(.48,2.23,-.05,.38,.1,armor,.75);
  // DRAGON REALISM PASS: layered scale plates, molten-orange chest glow, sharper facial silhouette.
  const ember=new THREE.MeshStandardMaterial({color:0xff6a16,emissive:0xff3b08,emissiveIntensity:1.65,roughness:.42,metalness:.18});
  const scalePlate=new THREE.MeshStandardMaterial({color:0x3b201b,roughness:.62,metalness:.28});
  const ridge=new THREE.MeshStandardMaterial({color:0x241817,roughness:.55,metalness:.32});
  // Segmented glowing belly plates give the dragon a layered, fiery armored chest.
  for(let row=0;row<7;row++){const yy=1.05+row*.13,zz=.48-row*.105,w=.34-row*.018;p(new THREE.BoxGeometry(w,.105,.075),ember,0,yy,zz,1,.92,1);p(new THREE.SphereGeometry(.19-row*.012,12,8),scalePlate,0,yy+.055,zz+.09,1,.42,.62)}
  // Rows of overlapping dark scales run over shoulders, flanks, and back.
  for(let row=0;row<5;row++)for(let side of [-1,1]){const yy=1.82-row*.17,zz=.22+row*.11;p(new THREE.SphereGeometry(.17,10,7),scalePlate,side*(.38+row*.025),yy,zz,1.15,.7,.8);p(new THREE.ConeGeometry(.12,.25,6),ridge,side*(.48+row*.025),yy+.08,zz+.02,1,1,1).rotation.z=side*.55}
  // Ember-lit throat and eyes make the face read clearly from the player's distance.
  p(new THREE.SphereGeometry(.13,12,8),ember,0,1.98,-.49,1.25,.75,.8);
  eye(-.22,2.2,-.28,ember);eye(.22,2.2,-.28,ember);
  // Long plated neck and belly armor lead into the head.
  for(let k=0;k<5;k++){p(new THREE.SphereGeometry(.24,12,8),armor,0,1.72+k*.12,-.18-k*.17,1,.85,.9);p(new THREE.BoxGeometry(.28,.09,.14),bone,0,1.62+k*.13,-.22-k*.17)}
  // Powerful hind/fore legs, clawed feet, and a segmented tapered tail.
  for(const side of [-1,1]){limb(side*.43,.72,.3,.55,.17,armor,side*.12);limb(side*.48,.28,.18,.38,.13,skin,-side*.1);p(new THREE.BoxGeometry(.34,.13,.4),armor,side*.48,.12,-.02);for(let c=0;c<3;c++)horn(side*.48+(c-1)*.1,.08,-.2,.17,.045,bone,Math.PI)}
  // Tail attaches behind the pelvis and extends backward along positive Z, not out of the belly/front.
  for(let k=0;k<9;k++){const t=k/8,z=.82+k*.34,y=.92+Math.sin(t*Math.PI*.72)*.24;p(new THREE.SphereGeometry(.24*(1-t)+.035,14,10),armor,Math.sin(t*Math.PI)*.16,y,z,1,.82,1.28);horn(Math.sin(t*Math.PI)*.16,y+.13,z+.04,.2*(1-t)+.045,.075*(1-t)+.02,bone,Math.PI/2)}
  p(new THREE.ConeGeometry(.13,.32,8),armor,0,1.12,3.78,1,1,1).rotation.x=Math.PI/2;
  // Bat-like wings: membrane silhouettes, finger bones and curved ribs.
  for(const side of [-1,1]){
   const wingShape=new THREE.Shape();wingShape.moveTo(0,0);wingShape.lineTo(side*1.15,.72);wingShape.lineTo(side*1.85,1.42);wingShape.lineTo(side*1.72,.25);wingShape.lineTo(side*1.35,-.35);wingShape.lineTo(side*.62,-.52);wingShape.closePath();
   const wing=new THREE.Mesh(new THREE.ShapeGeometry(wingShape),new THREE.MeshStandardMaterial({color:0x4b2520,roughness:.78,side:THREE.DoubleSide}));wing.position.set(0,1.65,.18);wing.scale.set(s,s,s);wing.castShadow=true;g.add(wing);
   limb(side*.62,1.65,.15,1.25,.055,bone,-side*.58);limb(side*1.35,1.7,.15,1.25,.045,bone,side*.5);limb(side*1.45,1.2,.15,.7,.04,bone,-side*.2);
  }
  for(let k=0;k<20;k++){const a=(k%5-2)*.18,b=1.7+Math.floor(k/5)*.12,c=.38+Math.floor(k/5)*.12;p(new THREE.ConeGeometry(.11,.19,5),armor,a,b,c,1,1,1).rotation.x=.25}
 }else if(type==="chef"){
  // Real chef silhouette: double-breasted white jacket, collar, apron, hat and kitchen tools.
  p(new THREE.CapsuleGeometry(.42,.72,6,12),white,0,1.3,0,1.1,1.05,.9);
  p(new THREE.BoxGeometry(.58,.68,.12),white,0,1.28,.42);
  p(new THREE.BoxGeometry(.48,.62,.08),cloth,0,1.2,.49); // dark apron
  p(new THREE.BoxGeometry(.54,.12,.08),red,0,1.57,.5); // apron waist strap
  for(let row=0;row<3;row++)for(let side of [-1,1])p(new THREE.SphereGeometry(.035,8,6),metal,side*.12,1.52-row*.2,.5);
  p(new THREE.SphereGeometry(.26,16,12),skin,0,2.05,0);p(new THREE.SphereGeometry(.24,14,10),white,0,2.35,0,.95,.55,.95);
  p(new THREE.CylinderGeometry(.17,.21,.38,12),white,0,2.55,0);p(new THREE.SphereGeometry(.2,12,8),white,0,2.73,0,1.1,.8,1.1);
  p(new THREE.BoxGeometry(.18,.08,.12),red,0,2.12,-.22);eye(-.1,2.12,-.22,new THREE.MeshStandardMaterial({color:0x262626}));eye(.1,2.12,-.22,new THREE.MeshStandardMaterial({color:0x262626}));
  limb(-.45,1.3,0,.55,.12,white,-.18);limb(.45,1.3,0,.55,.12,white,.18);
  p(new THREE.BoxGeometry(.16,.75,.08),metal,.5,1.22,-.12);p(new THREE.CylinderGeometry(.025,.035,.48,8),dark,.5,.83,-.12); // chef knife
  p(new THREE.BoxGeometry(.22,.14,.22),dark,-.48,.65,0);p(new THREE.BoxGeometry(.12,.55,.12),dark,-.48,.92,0); // utensil
  for(const side of [-1,1]){limb(side*.18,.38,0,.48,.11,dark);p(new THREE.BoxGeometry(.2,.12,.3),dark,side*.18,.08,.05)}
 }else if(type==="roach"){
  p(new THREE.SphereGeometry(.62,20,14),armor,0,.85,.05,1.2,.6,1.75);p(new THREE.SphereGeometry(.28,16,10),dark,0,1.05,-.65,1,.8,1.2);p(new THREE.SphereGeometry(.2,14,10),armor,0,1.15,-.95);
  // Extra carapace segments, shiny shell bands, compound eyes and antennae for a natural roach silhouette.
  for(let k=0;k<5;k++){p(new THREE.SphereGeometry(.48-k*.045,14,9),dark,0,.88+k*.025,.28+k*.28,1.12,.55,.62);p(new THREE.BoxGeometry(.78-k*.08,.055,.1),armor,0,1.16,.18+k*.28)}
  for(const side of [-1,1]){p(new THREE.SphereGeometry(.09,12,8),glow,side*.19,1.22,-.98);limb(side*.08,1.28,-1.08,.72,.025,dark,side*.2);}
  for(let k=0;k<4;k++)for(const side of [-1,1]){limb(side*(.3+k*.06),.7-k*.08,-.45+k*.32,.62,.045,dark,side*.65);horn(side*.16,1.35,-1.12,.45,.035,dark,side*.45)}
  for(let side of [-1,1]){p(new THREE.SphereGeometry(.12,10,8),glow,side*.14,1.25,-1.05);p(new THREE.BoxGeometry(.75,.035,.6),armor,side*.38,1.08,.12,1,1,1)}
 }else{
  // Detailed humanoid base: torso, separate shoulders, forearms, boots, face and layered costume.
  p(new THREE.CapsuleGeometry(.3,.68,6,12),cloth,0,1.28,0,1.15,1.1,.9);
  p(new THREE.SphereGeometry(.26,16,12),skin,0,2.05,0);
  p(new THREE.BoxGeometry(.42,.12,.24),dark,0,1.78,.05);
  for(const side of [-1,1]){p(new THREE.SphereGeometry(.17,12,8),armor,side*.37,1.65,0);limb(side*.42,1.25,0,.52,.11,armor,side*.12);limb(side*.44,.85,.02,.34,.09,skin,-side*.08);limb(side*.16,.42,0,.5,.12,dark);p(new THREE.BoxGeometry(.24,.13,.35),dark,side*.16,.1,-.04);eye(side*.11,2.12,-.22,type==="alien"?glow:new THREE.MeshStandardMaterial({color:0x262626}))}
  if(type==="witch"){p(new THREE.ConeGeometry(.42,.8,12),cloth,0,1.18,0,1,1,1.1);p(new THREE.ConeGeometry(.32,.72,10),dark,0,2.48,0);p(new THREE.CylinderGeometry(.04,.055,.95,8),dark,.55,1.15,0);p(new THREE.SphereGeometry(.15,12,8),glow,.55,1.65,0);p(new THREE.TorusGeometry(.42,.055,8,18),armor,0,2.12,0)}
  if(type==="wolf"){p(new THREE.SphereGeometry(.27,16,12),skin,0,2.05,-.12,1.1,.9,1.2);p(new THREE.ConeGeometry(.19,.38,8),skin,0,2.02,-.45,1,1,1.3);horn(-.16,2.36,.02,.42,.12,armor,-.1);horn(.16,2.36,.02,.42,.12,armor,.1);eye(-.12,2.12,-.25);eye(.12,2.12,-.25);p(new THREE.SphereGeometry(.12,10,8),dark,0,1.9,-.53);for(let k=0;k<10;k++)horn((k%2?1:-1)*(.3+Math.random()*.12),1.8-Math.random()*.8,(Math.random()-.5)*.5,.18,.07,armor,(k%2?1:-1)*.5);p(new THREE.ConeGeometry(.18,.6,8),skin,0,.72,.45,1,1,1).rotation.x=Math.PI/2}
  if(type==="engineer"){p(new THREE.TorusGeometry(.28,.045,8,16),metal,0,2.1,0);p(new THREE.SphereGeometry(.07,10,8),glow,.3,2.1,0);p(new THREE.BoxGeometry(.35,.24,.16),dark,.35,.95,.12);p(new THREE.BoxGeometry(.18,.38,.1),metal,-.35,1.1,.15);p(new THREE.BoxGeometry(.12,.22,.1),glow,-.35,1.1,.22)}
  if(type==="knight"){p(new THREE.BoxGeometry(.62,.65,.45),armor,0,1.55,0);p(new THREE.BoxGeometry(.48,.48,.4),dark,0,2.12,0);p(new THREE.ConeGeometry(.25,.35,8),metal,0,2.48,0);p(new THREE.BoxGeometry(.08,.55,.05),metal,0,2.18,-.22);p(new THREE.BoxGeometry(.52,.78,.12),armor,-.58,1.3,0);p(new THREE.BoxGeometry(.1,.95,.1),metal,.62,1.2,-.15);p(new THREE.BoxGeometry(.24,.12,.12),metal,.62,1.72,-.15);p(new THREE.BoxGeometry(.08,.55,.1),metal,.62,.82,-.15)}
  if(type==="alien"){p(new THREE.SphereGeometry(.38,18,14),skin,0,2.18,-.08,1.1,1.3,.85);p(new THREE.SphereGeometry(.13,12,8),glow,-.18,2.22,-.3,1.3,1,1);p(new THREE.SphereGeometry(.13,12,8),glow,.18,2.22,-.3,1.3,1,1);for(let side of [-1,1])for(let k=0;k<3;k++)limb(side*(.25+k*.1),.9-k*.18,-.2-k*.2,.48,.055,skin,side*.65)}
  if(type==="human"){
  // Realistic street boss: face planes, hair, brows, ears, fitted crew caps, layered streetwear.
  const face=new THREE.MeshStandardMaterial({color:0x9c735b,roughness:.84}),hair=new THREE.MeshStandardMaterial({color:0x181818,roughness:.92}),eyeWhite=new THREE.MeshStandardMaterial({color:0xf2eee5,roughness:.45}),iris=new THREE.MeshStandardMaterial({color:0x35251b,roughness:.35}),capRed=new THREE.MeshStandardMaterial({color:0xb82035,roughness:.72}),capBlue=new THREE.MeshStandardMaterial({color:0x245bd1,roughness:.72});
  p(new THREE.SphereGeometry(.265,18,12),hair,0,2.13,.015,1.02,.95,1.02);
  for(const side of [-1,1]){p(new THREE.SphereGeometry(.055,10,8),face,side*.255,2.04,-.015);p(new THREE.BoxGeometry(.095,.025,.045),hair,side*.105,2.17,-.215);p(new THREE.SphereGeometry(.045,12,8),eyeWhite,side*.105,2.105,-.22);p(new THREE.SphereGeometry(.024,10,8),iris,side*.105,2.105,-.252)}
  p(new THREE.ConeGeometry(.045,.12,8),face,0,2.04,-.245).rotation.x=-.25;p(new THREE.BoxGeometry(.11,.025,.035),red,0,1.965,-.235);
  p(new THREE.BoxGeometry(.25,.13,.1),dark,0,1.73,.38);p(new THREE.BoxGeometry(.035,.48,.025),metal,0,1.34,.465);p(new THREE.BoxGeometry(.19,.16,.035),dark,.2,1.42,.47);p(new THREE.BoxGeometry(.12,.04,.035),glow,.2,1.48,.49);
  if(name.includes("BLOOD CREW BOSS")){p(new THREE.SphereGeometry(.27,16,10),capRed,0,2.34,0,1.05,.42,1.02);p(new THREE.BoxGeometry(.36,.055,.23),capRed,0,2.28,-.22);p(new THREE.BoxGeometry(.22,.035,.08),white,0,2.36,-.02)}
  else if(name.includes("CRIP CREW BOSS")){p(new THREE.SphereGeometry(.27,16,10),capBlue,0,2.34,0,1.05,.42,1.02);p(new THREE.BoxGeometry(.36,.055,.23),capBlue,0,2.28,-.22);p(new THREE.BoxGeometry(.22,.035,.08),white,0,2.36,-.02)}
  else p(new THREE.SphereGeometry(.27,16,10),hair,0,2.34,0,1.05,.42,1.02);
  p(new THREE.BoxGeometry(.2,.42,.12),dark,.38,1.08,.18);p(new THREE.BoxGeometry(.1,.3,.08),metal,.38,1.1,.25);p(new THREE.BoxGeometry(.14,.08,.12),glow,.38,1.28,.25);
}
 }
 // MINION GENERAL VISUAL PASS: no colored ear ornaments; give each general its own readable silhouette.
 if(!boss){
  const rosterIndex=Math.max(0,enemyRoster.flatMap(row=>row[3]).indexOf(name));
  const factionIndex=Math.floor(rosterIndex/5),generalIndex=rosterIndex%5;
  const detailMats=[
   new THREE.MeshStandardMaterial({color:0x293847,metalness:.65,roughness:.3}),
   new THREE.MeshStandardMaterial({color:0x5b3427,metalness:.25,roughness:.7}),
   new THREE.MeshStandardMaterial({color:0x344b36,metalness:.35,roughness:.65}),
   new THREE.MeshStandardMaterial({color:0x4c315d,metalness:.5,roughness:.35}),
   new THREE.MeshStandardMaterial({color:0x7a6a43,metalness:.55,roughness:.4})
  ];
  const detail=detailMats[generalIndex];
  // Five distinct general silhouettes per boss faction: shoulder mantle, shield, chest rig, cloak, or heavy plating.
  if(generalIndex===0){p(new THREE.BoxGeometry(.72,.22,.42),detail,0,1.78,.02);p(new THREE.BoxGeometry(.22,.42,.16),metal,-.42,1.4,.05);p(new THREE.BoxGeometry(.22,.42,.16),metal,.42,1.4,.05);}
  else if(generalIndex===1){p(new THREE.BoxGeometry(.58,.72,.18),detail,-.48,1.42,.08);p(new THREE.BoxGeometry(.16,.16,.14),glow,.38,1.8,.08);p(new THREE.BoxGeometry(.42,.12,.22),detail,0,2.28,.03);}
  else if(generalIndex===2){p(new THREE.SphereGeometry(.28,12,8),detail,0,2.35,.02,1.2,.6,1.1);p(new THREE.BoxGeometry(.48,.16,.24),detail,0,1.05,.3);p(new THREE.BoxGeometry(.18,.52,.12),metal,.5,1.25,.05);}
  else if(generalIndex===3){p(new THREE.BoxGeometry(.3,.82,.18),detail,0,1.38,.42);p(new THREE.SphereGeometry(.18,12,8),detail,-.42,1.86,.08);p(new THREE.SphereGeometry(.18,12,8),detail,.42,1.86,.08);p(new THREE.BoxGeometry(.48,.18,.2),metal,0,1.75,.22);}
  else {p(new THREE.BoxGeometry(.7,.3,.3),detail,0,1.82,.05);p(new THREE.BoxGeometry(.22,.7,.2),detail,-.48,1.32,.08);p(new THREE.BoxGeometry(.22,.7,.2),detail,.48,1.32,.08);p(new THREE.CylinderGeometry(.13,.18,.22,8),metal,0,2.4,.02);}
  // Faction-specific general insignia goes on chest/shoulder only, never as colored ear pieces.
  const insigniaColors=[0x9b263d,0x2358bc,0x8b9298,0x8c38ba,0xc44a22,0x62513b,0x247d9d,0xb98d47,0x557d26,0x299d9d,0x222b38];
  const insignia=new THREE.MeshStandardMaterial({color:insigniaColors[factionIndex%insigniaColors.length],metalness:.35,roughness:.5});
  p(new THREE.BoxGeometry(.2,.2,.08),insignia,.22,1.62,.46);
  g.userData.isMinionGeneral=true;g.userData.factionIndex=factionIndex;g.userData.generalIndex=generalIndex;
 }
 // Boss identification marker: bright gold star floating clearly above the boss's head.
 if(boss){
  const badgeCanvas=document.createElement("canvas");badgeCanvas.width=256;badgeCanvas.height=256;
  const bc=badgeCanvas.getContext("2d");bc.clearRect(0,0,256,256);bc.font="bold 210px Arial";bc.textAlign="center";bc.textBaseline="middle";
  bc.shadowColor="#ffbf27";bc.shadowBlur=30;bc.fillStyle="#ffd34e";bc.strokeStyle="#fff3b0";bc.lineWidth=8;bc.strokeText("★",128,132);bc.fillText("★",128,132);
  const badgeTex=new THREE.CanvasTexture(badgeCanvas);badgeTex.colorSpace=THREE.SRGBColorSpace;
  const bossBadge=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),new THREE.MeshBasicMaterial({map:badgeTex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));bossBadge.name="bossIdentificationBadge";
  bossBadge.position.set(0,13.65,0);bossBadge.rotation.y=Math.PI;g.add(bossBadge);
  const badgeGlow=new THREE.Mesh(new THREE.TorusGeometry(.9,.055,8,32),new THREE.MeshBasicMaterial({color:0xffc52b}));
  badgeGlow.position.set(0,13.65,0);g.add(badgeGlow);
 }
g.userData={enemy:true,name,type,boss,frozen:true,homePos:g.position.clone(),health:boss?180:70,maxHealth:boss?180:70,alive:true,respawnAt:0,rewardMultiplier:boss?100:2,hitReactionUntil:0};const barGroup=new THREE.Group();barGroup.position.set(0,boss?14.1:3.25,0);const barBack=new THREE.Mesh(new THREE.BoxGeometry(boss?1.65:1.05,.11,.08),new THREE.MeshBasicMaterial({color:0x111820}));barGroup.add(barBack);const barFill=new THREE.Mesh(new THREE.BoxGeometry(boss?1.5:.9,.07,.09),new THREE.MeshBasicMaterial({color:0x53e38a}));barFill.position.z=.055;barFill.position.x=.025;barGroup.add(barFill);g.add(barGroup);g.userData.healthBar=barFill;g.userData.healthBarGroup=barGroup;const enemyNameLabel=g.getObjectByName("enemyNameLabel");if(enemyNameLabel&&enemyNameLabel.parent)enemyNameLabel.parent.remove(enemyNameLabel);scene.add(g);return g;
}
// Boss > faction generals (the existing minions) > each general's own named army.
const generalArmyNames=enemyRoster.map((f,i)=>f[3].map((generalName,j)=>({bossName:f[0],generalName,armyName:generalName+" ARMY",troops:[generalName+" REGULAR TROOP",generalName+" SPECIALIST",generalName+" HEAVY TROOP"],factionIndex:i,generalIndex:j})));
const rosterGroups=[],armyLineupGroups=[];let enemyModelsBuilt=false;
function allEnemyGroups(){return rosterGroups.concat(armyLineupGroups);}
// Three-zone boss campaign: keep every faction general and army, but organize them by tier.
const zoneGateZ=[460,220,42],zoneProgressSaveKey='shooterland_three_zone_progress_v1',zoneProgressByRoster={};
try{Object.assign(zoneProgressByRoster,JSON.parse(localStorage.getItem(zoneProgressSaveKey)||'{}'));}catch(e){}
function zoneProgressFor(roster){return Math.max(1,Math.min(4,Number(zoneProgressByRoster[roster])||1));}
function saveZoneProgress(roster,level){zoneProgressByRoster[roster]=Math.max(zoneProgressFor(roster),Math.min(4,level));try{localStorage.setItem(zoneProgressSaveKey,JSON.stringify(zoneProgressByRoster));}catch(e){}}
function zoneRosterAlive(roster,zone){const range=zone===1?[0,1]:zone===2?[2,3]:[4,4];for(const group of rosterGroups)for(const e of group){const u=e.userData;if(u.rosterIndex===roster&&!u.boss&&u.minionIndex>=range[0]&&u.minionIndex<=range[1]&&u.alive)return true;}for(const group of armyLineupGroups)for(const e of group){const u=e.userData;if(u.rosterIndex===roster&&u.generalIndex>=range[0]&&u.generalIndex<=range[1]&&u.alive)return true;}return false;}
function updateZoneProgress(roster){let level=zoneProgressFor(roster);while(level<=3&&!zoneRosterAlive(roster,level)){saveZoneProgress(roster,level+1);level=zoneProgressFor(roster);}const stageSets=activeStage>=0&&bossStages[activeStage]?.roster===roster?(stageGroups[activeStage]?.userData.zoneGateSets||[]):[];stageSets.forEach(set=>set.forEach(obj=>obj.visible=false));return level;}
function factionZoneForGeneral(j){return j<2?1:j<4?2:3;}
function setupFactionZones(stageIndex){if(stageIndex<0)return;const roster=bossStages[stageIndex].roster;updateZoneProgress(roster);const group=rosterGroups[roster];if(!group)return;group[0].position.set(0,0,-28);group[0].userData.zone=4;for(let j=0;j<5;j++){const zone=factionZoneForGeneral(j),z=zone===1?610-j*34:zone===2?360-j*34:105,x=(j%2===0?-1:1)*(zone===3?16:34);group[j+1].position.set(x,0,z);group[j+1].userData.zone=zone;}for(const army of armyLineupGroups){if(army[0]?.userData.rosterIndex!==roster)continue;const j=army[0].userData.generalIndex,zone=factionZoneForGeneral(j),z=zone===1?610-j*34:zone===2?360-j*34:105,x=(j%2===0?-1:1)*(zone===3?16:34);army.forEach((troop,k)=>{troop.position.set(x+(k-1)*9,0,z+(k-1)*7);troop.userData.zone=zone;});}const sets=stageGroups[stageIndex]?.userData.zoneGateSets||[],level=zoneProgressFor(roster);sets.forEach(set=>set.forEach(obj=>obj.visible=false));}
function factionGateBlocked(stageIndex,zFrom,zTo){return false; // TEST MODE: all faction progression gates are open; free movement through every zone.
}
function triggerEnemyHitReaction(enemy,now=performance.now()){if(enemy?.userData)enemy.userData.hitReactionUntil=now+180;}
function setEnemyRespawn(enemy,now){if(enemy?.userData)enemy.userData.respawnAt=activeStage===-1?now+5000:0;}
function enemyFootprintWidth(type,scale){
 if(type==="dragon")return 3.9*scale;
 if(type==="roach")return 2.1*scale;
 if(type==="knight"||type==="wolf"||type==="witch"||type==="alien")return 1.6*scale;
 return 1.45*scale;
}
function enemyFootprintDepth(type,scale){
 if(type==="dragon")return 5.2*scale;
 if(type==="roach")return 2.6*scale;
 return 1.3*scale;
}
function buildEnemyRosterModels(){
 if(enemyModelsBuilt)return;
 enemyModelsBuilt=true;
 // Build only on entry to a combat map; calculate safe footprints for every scaled model before placing a faction.
 let factionCursor=-80;
 enemyRoster.forEach((f,i)=>{
  const bossDepth=enemyFootprintDepth(f[1],4.5);
  const minionScales=f[3].map((_,j)=>1+j*.65);
  const minionWidths=minionScales.map(scale=>enemyFootprintWidth(f[1],scale));
  const minionDepth=Math.max(...minionScales.map(scale=>enemyFootprintDepth(f[1],scale)));
  const soldierColumnSpacing=Math.max(2.4,enemyFootprintWidth(f[1],1.18)+.65);
  const soldierLaneSpacing=Math.max(1.7,enemyFootprintDepth(f[1],1.18)+.65);
  const soldierDepth=soldierLaneSpacing*2+enemyFootprintDepth(f[1],1.18);
  const factionDepth=Math.max(bossDepth,minionDepth,soldierDepth);
  const factionRowZ=factionCursor+factionDepth/2;
  factionCursor+=factionDepth+3.2;
  const bossX=-35,bossWidth=enemyFootprintWidth(f[1],4.5);
  const minionXs=[];let nextMinionLeft=bossX+bossWidth/2+.65;
  minionWidths.forEach(width=>{const x=nextMinionLeft+width/2;minionXs.push(x);nextMinionLeft=x+width/2+.65;});
  const soldierWidth=enemyFootprintWidth(f[1],1.18),soldierBaseX=nextMinionLeft+soldierWidth/2;
  const group=[spawnTestEnemy(f[0],f[1],f[2],bossX,factionRowZ,true)];
  group[0].userData.rosterIndex=i;group[0].userData.rewardMultiplier=100;group[0].userData.commandsAllFactions=true;
  f[3].forEach((n,j)=>{
   const minionScale=minionScales[j];
   const minion=spawnTestEnemy(n,f[1],f[2],minionXs[j],factionRowZ,false,minionScale);
   const minionLabel=minion.getObjectByName("enemyNameLabel");if(minionLabel)minionLabel.position.y=Math.max(3.6,2.7*minionScale)+(j%3)*1.4;
   minion.userData.rosterIndex=i;minion.userData.minionIndex=j;minion.userData.rewardMultiplier=[2,5,10,20,40][j];
   minion.userData.isMinionGeneral=true;minion.userData.generalName=n;minion.userData.commandsArmy=generalArmyNames[i][j].armyName;
   minion.userData.armyRoster=generalArmyNames[i][j].troops;minion.userData.bossCommander=f[0];group.push(minion);
   // Five general columns; Regular, Specialist, and Heavy troops stay in separate close lanes.
   // Column and lane clearance scales up for dragon/roach bodies so wings, tails, armor, and limbs do not intersect.
   const generalSlot=j,armyStartX=soldierBaseX+generalSlot*soldierColumnSpacing,armyRowZ=factionRowZ;
   const roleSpecs=[{role:"REGULAR TROOP",scale:.82,health:55,accent:0x53677a},{role:"SPECIALIST",scale:.9,health:75,accent:0x72b7cb},{role:"HEAVY TROOP",scale:1.18,health:125,accent:0x39434f}];
   const army=roleSpecs.map((spec,roleIndex)=>{
    const troop=spawnTestEnemy(generalArmyNames[i][j].troops[roleIndex],f[1],f[2],armyStartX,armyRowZ+(roleIndex-1)*soldierLaneSpacing,false,spec.scale);
    troop.userData.rosterIndex=i;troop.userData.generalIndex=j;troop.userData.generalName=n;troop.userData.isArmyTroop=true;
    troop.userData.armyRole=spec.role;troop.userData.commandsArmy=generalArmyNames[i][j].armyName;const nameLabel=troop.getObjectByName("enemyNameLabel");if(nameLabel){nameLabel.visible=true;nameLabel.position.y=3.6+(j%3)*1.4+roleIndex*1.4;}troop.userData.bossCommander=f[0];
    troop.userData.health=spec.health;troop.userData.maxHealth=spec.health;troop.userData.rewardMultiplier=roleIndex===0?1:roleIndex===1?3:6;
    // Role-specific armor silhouettes while retaining the originating faction's base model and colors.
    const roleMat=new THREE.MeshStandardMaterial({color:spec.accent,metalness:roleIndex===1?.62:.42,roughness:roleIndex===2?.34:.58});
    const plate=new THREE.Mesh(new THREE.BoxGeometry(roleIndex===2?.78:.52,roleIndex===2?.48:.24,roleIndex===1?.32:.22),roleMat);
    plate.position.set(0,roleIndex===2?1.52:1.72,.18);troop.add(plate);
    if(roleIndex===1){const pack=new THREE.Mesh(new THREE.BoxGeometry(.3,.42,.22),roleMat);pack.position.set(0,1.32,.42);troop.add(pack);const visor=new THREE.Mesh(new THREE.BoxGeometry(.38,.09,.08),roleMat);visor.position.set(0,2.14,-.22);troop.add(visor);}
    if(roleIndex===2){for(const side of [-1,1]){const shoulder=new THREE.Mesh(new THREE.BoxGeometry(.34,.3,.3),roleMat);shoulder.position.set(side*.48,1.72,.02);troop.add(shoulder);}const helmet=new THREE.Mesh(new THREE.BoxGeometry(.48,.22,.38),roleMat);helmet.position.set(0,2.25,.02);troop.add(helmet);}
    return troop;
   });armyLineupGroups.push(army);
  });
  rosterGroups.push(group);
 });
 
}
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
 // Enemy Spawner has its own room-only custom rig below; do not build a generic dev-room copy.
 if(station.id==="enemySpawner")return;
 const x=(i-4)*25,z=-145,c=station.color;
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

// Sneaker Machine beside the shooting-test spawn.
const footwearStation={id:"footwear",name:"SNEAKER MACHINE",desc:"Upgradeable footwear with unique movement abilities",color:0x6eeaff};
machineStations.push(footwearStation);
const sneakerRig=new THREE.Group();sneakerRig.position.set(125,0,-145);machineObjects.push(sneakerRig);sneakerRig.userData={machineStation:true,stationId:footwearStation.id,stationName:footwearStation.name,stationDescription:footwearStation.desc};scene.add(sneakerRig);
const sneakerFrame=new THREE.MeshStandardMaterial({color:0x122331,metalness:.82,roughness:.24});
const sneakerTrim=new THREE.MeshStandardMaterial({color:0xb8d6e5,metalness:.8,roughness:.2});
const sneakerGlow=new THREE.MeshStandardMaterial({color:0x43d9ff,emissive:0x087ca8,emissiveIntensity:1.5,metalness:.3,roughness:.2});
function sneakerPart(geo,material,x,y,z){const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;sneakerRig.add(mesh);return mesh;}
sneakerPart(new THREE.BoxGeometry(4.5,.22,3.2),sneakerTrim,0,.12,0);
sneakerPart(new THREE.BoxGeometry(3.9,2.65,2.45),sneakerFrame,0,1.48,-.1);
sneakerPart(new THREE.BoxGeometry(3.1,1.15,.13),sneakerGlow,0,1.75,1.14);
sneakerPart(new THREE.BoxGeometry(3.35,.16,.16),sneakerTrim,0,2.42,1.2);
sneakerPart(new THREE.BoxGeometry(.16,1.8,.16),sneakerTrim,-1.68,1.5,1.2);
sneakerPart(new THREE.BoxGeometry(.16,1.8,.16),sneakerTrim,1.68,1.5,1.2);
const displayShoe=sneakerPart(new THREE.BoxGeometry(.95,.3,1.55),new THREE.MeshStandardMaterial({color:0x45d9ff,emissive:0x125a80,emissiveIntensity:.7,roughness:.35}),0,2.15,.42);displayShoe.rotation.y=-.25;
sneakerPart(new THREE.SphereGeometry(.34,16,10),new THREE.MeshStandardMaterial({color:0x45d9ff,roughness:.4}),.28,2.18,.92).scale.set(1,.7,1);
const sneakerCanvas=document.createElement("canvas");sneakerCanvas.width=1024;sneakerCanvas.height=180;const sneakerCtx=sneakerCanvas.getContext("2d");sneakerCtx.fillStyle="#07131e";sneakerCtx.fillRect(0,0,1024,180);sneakerCtx.strokeStyle="#6eeaff";sneakerCtx.lineWidth=9;sneakerCtx.strokeRect(6,6,1012,168);sneakerCtx.fillStyle="#f2fbff";sneakerCtx.font="bold 54px Arial";sneakerCtx.textAlign="center";sneakerCtx.textBaseline="middle";sneakerCtx.fillText("SNEAKER MACHINE",512,92);const sneakerTexture=new THREE.CanvasTexture(sneakerCanvas);sneakerTexture.colorSpace=THREE.SRGBColorSpace;const sneakerLabel=new THREE.Mesh(new THREE.PlaneGeometry(6.2,1.08),new THREE.MeshBasicMaterial({map:sneakerTexture,transparent:true,toneMapped:false,side:THREE.DoubleSide}));sneakerLabel.position.set(0,4.05,1.25);sneakerRig.add(sneakerLabel);const sneakerBeacon=new THREE.PointLight(0x43d9ff,1.8,10);sneakerBeacon.position.set(0,3,0);sneakerRig.add(sneakerBeacon);machineObjects.push(sneakerRig);



/* 11 oversized, boss-specific themed arenas. The shooting test range remains intact. */
const bossStages=[
 {name:"BUSINESS TYCOON — SKYLINE BOARDROOM",boss:"BUSINESS TYCOON",roster:2,theme:"office",weather:"day",floor:0x242b34,wall:0x151d29,accent:0xc7a56b},
 {name:"ANGRY WITCH — HEXED CRYSTAL SANCTUM",boss:"ANGRY WITCH",roster:3,theme:"witch",weather:"meteor",floor:0x20162b,wall:0x170e22,accent:0xc26cff},
 {name:"HUGE DRAGON — FIRE MOUNTAIN CAVERN",boss:"HUGE DRAGON",roster:4,theme:"cave",weather:"storm",floor:0x34251d,wall:0x1a1717,accent:0xff6427},
 {name:"WEREWOLF — MOONLIT FOREST CLEARING",boss:"WEREWOLF",roster:5,theme:"forest",weather:"night",floor:0x1b2922,wall:0x101b16,accent:0x9bb7e8},
 {name:"STUDIO ENGINEER — SOUNDSTAGE ARENA",boss:"STUDIO ENGINEER BOSS",roster:6,theme:"studio",weather:"night",floor:0x222631,wall:0x111923,accent:0x35d4ff},
 {name:"CHEF COOK — GIANT INDUSTRIAL KITCHEN",boss:"CHEF COOK",roster:7,theme:"kitchen",weather:"day",floor:0x31383d,wall:0x20292d,accent:0xffc86b},
 {name:"GIANT ROACH — UNDERGROUND NEST",boss:"GIANT ROACH",roster:8,theme:"roach",weather:"storm",floor:0x25271a,wall:0x15170f,accent:0x8bc63f},
 {name:"CRIP CREW BOSS — BLUE BLOCK DISTRICT",boss:"CRIP CREW BOSS",roster:1,theme:"urbanBlue",weather:"rain",floor:0x262d38,wall:0x151c27,accent:0x397bff},
 {name:"BLOOD CREW BOSS — RED BLOCK DISTRICT",boss:"BLOOD CREW BOSS",roster:0,theme:"urbanRed",weather:"sunset",floor:0x30252b,wall:0x1b151b,accent:0xe34756},
 {name:"GIANT ALIEN — OFFWORLD REACTOR PIT",boss:"GIANT ALIEN",roster:9,theme:"alien",weather:"meteor",floor:0x172c30,wall:0x101d25,accent:0x38f0d4},
 {name:"BLACK KNIGHT — OBSIDIAN CASTLE THRONE",boss:"BLACK KNIGHT",roster:10,theme:"castle",weather:"rain",floor:0x20222a,wall:0x101117,accent:0xb9c3d4}
];

// ENEMY TEST ROOM — isolated bright inspection space; uses already-built enemy models to avoid duplicate GPU assets.
const enemyTestRoom=new THREE.Group();scene.add(enemyTestRoom);enemyTestRoom.visible=false;
const enemyRoomWhite=new THREE.MeshStandardMaterial({color:0xf4f7fa,roughness:.92});
const enemyRoomFloor=new THREE.Mesh(new THREE.PlaneGeometry(300,280),new THREE.MeshStandardMaterial({color:0xe8edf2,roughness:.86}));
enemyRoomFloor.rotation.x=-Math.PI/2;enemyRoomFloor.position.y=-.04;enemyRoomFloor.receiveShadow=false;enemyTestRoom.add(enemyRoomFloor);
function enemyRoomWall(w,h,d,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),enemyRoomWhite);m.position.set(x,y,z);enemyTestRoom.add(m);}
enemyRoomWall(300,22,1,0,11,-140);enemyRoomWall(300,22,1,0,11,140);enemyRoomWall(1,22,280,-150,11,0);enemyRoomWall(1,22,280,150,11,0);
const enemyRoomCeiling=new THREE.Mesh(new THREE.PlaneGeometry(300,280),new THREE.MeshBasicMaterial({color:0xfafcff,side:THREE.DoubleSide}));enemyRoomCeiling.rotation.x=Math.PI/2;enemyRoomCeiling.position.y=22;enemyTestRoom.add(enemyRoomCeiling);
for(const x of [-95,-45,0,45,95]){const light=new THREE.PointLight(0xffffff,2.6,75);light.position.set(x,18,0);enemyTestRoom.add(light);}
// ENEMY SPAWNER MACHINE placed in the otherwise empty Enemy Test Room.
const enemySpawnerStation={id:"enemySpawner",name:"ENEMY SPAWNER MACHINE",desc:"Choose a boss faction to spawn its boss and minion lineup",color:0xff5a8f};
machineStations.push(enemySpawnerStation);
const enemySpawnerRig=new THREE.Group();enemySpawnerRig.position.set(0,0,-18);enemySpawnerRig.userData={machineStation:true,stationId:"enemySpawner",stationName:enemySpawnerStation.name,stationDescription:enemySpawnerStation.desc};scene.add(enemySpawnerRig);
const enemySpawnerFrame=new THREE.MeshStandardMaterial({color:0x182331,metalness:.78,roughness:.25}),enemySpawnerGlow=new THREE.MeshStandardMaterial({color:0xff5a8f,emissive:0x9b174a,emissiveIntensity:1.8,metalness:.3,roughness:.22});
const enemySpawnerPart=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=false;enemySpawnerRig.add(m);return m;};
enemySpawnerPart(new THREE.BoxGeometry(8,.35,5),enemySpawnerGlow,0,.2,0);enemySpawnerPart(new THREE.BoxGeometry(6.8,4.8,3.8),enemySpawnerFrame,0,2.7,-.2);enemySpawnerPart(new THREE.BoxGeometry(5.2,2.5,.18),enemySpawnerGlow,0,3.1,1.82);enemySpawnerPart(new THREE.BoxGeometry(.25,3.4,.2),enemySpawnerGlow,-2.8,2.8,1.9);enemySpawnerPart(new THREE.BoxGeometry(.25,3.4,.2),enemySpawnerGlow,2.8,2.8,1.9);const enemySpawnerBeacon=new THREE.PointLight(0xff5a8f,2.1,15);enemySpawnerBeacon.position.set(0,5,0);enemySpawnerRig.add(enemySpawnerBeacon);machineObjects.push(enemySpawnerRig);

// Main Map connected-world and Faction World systems removed; faction test maps remain.


const stageGroups=Array(bossStages.length).fill(null);
const stageMat=(color,rough=.78,metal=.08,emissive=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive,emissiveIntensity:emissive?0.65:0});
function stageBox(group,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m}

let metroCityGroup=null;
function buildMetroCity(){
 const city=new THREE.Group();city.name="Metro City — Neutral Commercial Hub";
 const mat=(c,r=.8,m=.08,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:e ? .3 : 0});
 const road=mat(0x202a32,.95),sidewalk=mat(0x92999a),line=mat(0xe8d9aa),glass=mat(0x477789,.25,.5,0x102c39),roof=mat(0x303a42),tree=mat(0x426b4b),bark=mat(0x584637);
 const box=(w,h,d,x,y,z,m,p=city)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=false;p.add(o);return o;};
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(1100,1100),mat(0x59645f));floor.rotation.x=-Math.PI/2;floor.position.y=-.4;city.add(floor);
 for(const x of [-300,-120,120,300]){box(28,.08,1060,x,-.24,0,road);for(let z=-510;z<=510;z+=24)box(.4,.025,10,x,-.16,z,line);}
 for(const z of [-300,-120,120,300]){box(1060,.08,28,0,-.23,z,road);for(let x=-510;x<=510;x+=24)box(10,.025,.4,x,-.15,z,line);}
 for(const x of [-316,-284,-136,-104,104,136,284,316])box(3,.04,1050,x,-.16,0,sidewalk);
 for(const z of [-316,-284,-136,-104,104,136,284,316])box(1050,.04,3,0,-.15,z,sidewalk);
 // Central Plaza and fountain.
 box(174,.22,174,0,-.2,0,mat(0x9aa3a1));box(34,1,34,0,.35,0,mat(0x687b82,.3,.5));box(26,.25,26,0,1,0,mat(0x2d9fba,.2,.5,0x126078));
 const fountain=new THREE.Mesh(new THREE.CylinderGeometry(2,3,8,12),mat(0x9eb5ba,.25,.4));fountain.position.y=4.8;city.add(fountain);
 for(const [x,z] of [[-64,-64],[64,-64],[-64,64],[64,64]]){box(16,.7,4,x,.2,z,roof);box(3,1.2,3,x,.8,z,bark);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(4.5,1),tree);crown.position.set(x,4,z);city.add(crown);}
 const windowGeo=new THREE.BoxGeometry(5,3,.3);
 function building(x,z,w,d,h,color){
  const g=new THREE.Group();g.position.set(x,0,z);city.add(g);const facade=mat(color,.7,.18),trim=mat(0x27343d,.45,.4);
  box(w,h,d,0,h/2,0,facade,g);box(w+1,.7,d+1,0,.35,0,trim,g);box(w+1,.5,d+1,0,h+.25,0,roof,g);
  const floors=Math.max(2,Math.floor(h/14)),cols=Math.max(2,Math.floor(w/12)),inst=new THREE.InstancedMesh(windowGeo,glass,floors*cols*4),dummy=new THREE.Object3D();let n=0;
  for(let a=0;a<floors;a++)for(let b=0;b<cols;b++){const wx=-w/2+7+b*(w-14)/Math.max(1,cols-1),wy=6+a*(h-10)/Math.max(1,floors-1);for(let face=0;face<4;face++){dummy.position.set(face===2?-w/2-.2:face===3?w/2+.2:wx,wy,face===0?-d/2-.2:face===1?d/2+.2:0);dummy.rotation.y=face===2?Math.PI/2:face===3?-Math.PI/2:0;dummy.updateMatrix();inst.setMatrixAt(n++,dummy.matrix);}}
  inst.count=n;inst.instanceMatrix.needsUpdate=true;g.add(inst);
 }
 const blocks=[[-420,-420,92,82,150,0x65727d],[-250,-420,82,78,112,0x78818a],[-420,-220,94,86,188,0x465a68],[-250,-220,78,82,96,0x8a8d89],[250,-420,88,82,92,0x9b9b91],[420,-420,92,82,126,0x7c8b91],[250,-220,84,86,118,0x9a9c91],[420,-220,88,82,82,0x8c9697],[-420,220,94,82,88,0x8e8980],[-250,220,82,86,76,0x777f83],[-420,420,94,82,124,0x566978],[-250,420,82,82,104,0x8c8b83],[250,220,92,86,78,0x626d70],[420,220,94,82,96,0x59666b],[250,420,92,82,72,0x777b77],[420,420,94,82,108,0x525f66]];
 for(const b of blocks)building(...b);
 function shop(x,z,label,color){const shell=mat(0x293946,.6,.3);box(38,12,22,x,6,z,shell);box(40,1,24,x,12.5,z,roof);box(34,1,.7,x,14,z-11.5,mat(color,.3,.3,color));const c=document.createElement("canvas");c.width=512;c.height=128;const ctx=c.getContext("2d");ctx.fillStyle="#101a25";ctx.fillRect(0,0,512,128);ctx.fillStyle="#fff";ctx.font="bold 46px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(label,256,64);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(30,7),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));sign.position.set(x,14,z-11.9);city.add(sign);}
 shop(-65,-125,"WEAPON STORE",0x397fb2);shop(65,-125,"GEAR & ARMOR",0x789b73);shop(-65,125,"UPGRADE LAB",0xb58a42);shop(65,125,"SUPPLY MARKET",0x8b6bb0);
 const carMats=[mat(0x9c3034,.35,.55),mat(0x244d78,.35,.55),mat(0xb8bfc2,.3,.65),mat(0x343a40,.35,.6)];
 for(let i=0;i<12;i++){const x=(i%2?1:-1)*300,z=-440+Math.floor(i/2)*150;box(12,3,6,x,.9,z,carMats[i%4]);box(7,2.3,5,x,3.1,z,glass);}
 for(let i=0;i<16;i++){const x=(i%4-1.5)*190,z=(Math.floor(i/4)-1.5)*190+25;if(Math.abs(x)<100&&Math.abs(z)<100)continue;const t=new THREE.Mesh(new THREE.CylinderGeometry(.8,1,8,7),bark);t.position.set(x,4,z);city.add(t);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(5,1),tree);crown.position.set(x,10,z);city.add(crown);}
 const lampMat=mat(0x303b42,.35,.7);for(const x of [-300,-120,120,300])for(const z of [-480,-360,-240,240,360,480]){box(.65,14,.65,x+15,7,z,lampMat);box(5,.35,.5,x+17,13.5,z,lampMat);}
 box(28,.12,28,0,.04,42,mat(0x2b8eaa,.28,.5,0x15556b));
 city.userData.bounds={halfX:520,halfZ:520};city.userData.districts=["Downtown","Central Plaza","Apartment Blocks","Industrial Backstreets"];return city;
}
function ensureMetroCity(){if(!metroCityGroup){metroCityGroup=buildMetroCity();scene.add(metroCityGroup);metroCityGroup.visible=false;}return metroCityGroup;}


let personalHQGroup=null;
const REACTOR_SAVE_KEY="shooterland_personal_reactor_v1";
const reactorColors=[0x258bff,0x20d7ed,0x42e879,0xffc247,0xb66cff];
let personalReactorLevel=1;
try{const saved=JSON.parse(localStorage.getItem(REACTOR_SAVE_KEY)||"{}");personalReactorLevel=THREE.MathUtils.clamp(Number(saved.level)||1,1,5);}catch(e){personalReactorLevel=1;}
let reactorCore=null,reactorInner=null,reactorGlow=null,reactorLight=null;
function updatePersonalReactor(){
 const color=reactorColors[personalReactorLevel-1];
 if(reactorCore){reactorCore.material.color.setHex(color);reactorCore.material.emissive.setHex(color);reactorCore.scale.setScalar(1+(personalReactorLevel-1)*.055);}
 if(reactorInner){reactorInner.material.color.setHex(color);reactorInner.scale.setScalar(1+(personalReactorLevel-1)*.08);}
 if(reactorGlow){reactorGlow.material.color.setHex(color);reactorGlow.scale.setScalar(1+(personalReactorLevel-1)*.08);}
 if(reactorLight)reactorLight.color.setHex(color);
 const label=document.querySelector("#reactorLevelLabel"),button=document.querySelector("#reactorUpgrade");
 if(label)label.textContent="REACTOR LEVEL "+personalReactorLevel+" / 5";
 if(button){button.disabled=personalReactorLevel>=5;button.textContent=personalReactorLevel>=5?"MAX LEVEL REACHED":"UPGRADE REACTOR";}
}
function buildPersonalHQ(){
 const hq=new THREE.Group();hq.name="Personal Reactor Headquarters";
 const mat=(c,r=.7,m=.15,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:e?.8:0});
 const floorMat=mat(0x253441,.82,.32),wallMat=mat(0x354653,.78,.42),rockMat=mat(0x343b43,.98,.08),ceilingMat=mat(0x202a34,.92,.18),dark=mat(0x101a24,.6,.48),trim=mat(0x3b8499,.35,.62,0x103b4b),glass=mat(0x37758b,.24,.55,0x123b4c),gold=mat(0xa98543,.36,.62,0x49300e);
 const box=(w,h,d,x,y,z,m,parent=hq)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o;};
 box(220,.8,220,0,-.55,0,floorMat);
 for(let x=-100;x<=100;x+=20)box(.045,.025,210,x,-.12,0,trim);
 for(let z=-100;z<=100;z+=20)box(210,.025,.045,0,-.11,z,trim);
 for(const x of [-108,108]){box(4,22,220,x,11,0,wallMat);for(const z of [-85,-45,0,45,85])box(5,1.2,7,x,2,z,gold);}
 for(const z of [-108,108]){box(220,22,4,0,11,z,wallMat);for(const x of [-85,-45,0,45,85])box(7,1.2,5,x,2,z,gold);}
 for(const x of [-88,88])for(const z of [-88,88]){box(5,22,5,x,11,z,rockMat);box(6,.8,6,x,21.5,z,gold);}
  // Underground roof: a continuous stone ceiling seals the HQ from the sky.
  box(220,4,220,0,24,0,rockMat);
  box(212,.45,212,0,21.85,0,ceilingMat);
  for(const x of [-90,-45,0,45,90])box(2,1.1,212,x,21.1,0,wallMat);
  for(const z of [-90,-45,0,45,90])box(212,1.1,2,0,21.1,z,wallMat);
  for(const x of [-72,72])for(const z of [-72,72]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(8,.35,8),mat(0x7bd8ed,.3,.3,0x287b91));lamp.position.set(x,21.45,z);hq.add(lamp);const glow=new THREE.PointLight(0x67c9ed,1.1,34);glow.position.set(x,18.5,z);hq.add(glow);}
 // The reactor is a free-floating miniature sun: no pedestal, cage, rings, cables, or attached machinery.
 reactorCore=new THREE.Mesh(new THREE.SphereGeometry(3.35,48,32),new THREE.MeshStandardMaterial({color:reactorColors[0],roughness:.22,metalness:.08,emissive:reactorColors[0],emissiveIntensity:2.35,transparent:true,opacity:.78,depthWrite:false}));
 reactorCore.position.set(0,9.2,0);hq.add(reactorCore);
 reactorInner=new THREE.Mesh(new THREE.SphereGeometry(1.48,32,24),new THREE.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.82}));
 reactorInner.position.copy(reactorCore.position);hq.add(reactorInner);
 reactorGlow=new THREE.Mesh(new THREE.SphereGeometry(5.7,32,24),new THREE.MeshBasicMaterial({color:reactorColors[0],transparent:true,opacity:.19,blending:THREE.AdditiveBlending,depthWrite:false}));
 reactorGlow.position.copy(reactorCore.position);hq.add(reactorGlow);
 reactorLight=new THREE.PointLight(reactorColors[0],13,125);reactorLight.position.copy(reactorCore.position);hq.add(reactorLight);
 function wing(x,z,title,accent){
  const group=new THREE.Group();group.position.set(x,0,z);hq.add(group);
  box(54,.7,48,0,.2,0,dark,group);
  for(const [px,pz] of [[-24,-21],[24,-21],[-24,21],[24,21]])box(1.8,12,1.8,px,6,pz,wallMat,group);
  box(54,1,1,0,7,-24,trim,group);box(54,1,1,0,7,24,trim,group);
  const signMat=mat(accent,.4,.5,accent);
  box(26,5,.7,0,10,-23,signMat,group);
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=128;const ctx=canvas.getContext("2d");ctx.fillStyle="#08131d";ctx.fillRect(0,0,512,128);ctx.fillStyle="#fff";ctx.font="bold 42px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(title,256,64);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(22,5),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));sign.position.set(0,10.2,-23.5);group.add(sign);
 }
 wing(-65,-65,"ARMORY",0x3677a6);wing(65,-65,"ENGINEERING",0x278c91);wing(-65,65,"TRAINING",0x688b54);wing(65,65,"COMMAND",0x99743c);
 for(let i=0;i<6;i++){const x=-86+i*8;box(.7,6,.7,x,3,-88,gold);box(5,1,2,x,5.2,-88,dark);}
 for(let i=0;i<3;i++){const x=-78+i*12;box(1,5,.7,x,2.5,87,trim);const target=new THREE.Mesh(new THREE.TorusGeometry(1.6,.18,8,24),gold);target.position.set(x,5.5,87);hq.add(target);}
 for(let i=0;i<3;i++){box(12,7,.5,48+i*14,8,42,glass);box(8,.18,.15,48+i*14,9,41.65,trim);}
 hq.userData.bounds={halfX:110,halfZ:110};updatePersonalReactor();return hq;
}
function ensurePersonalHQ(){if(!personalHQGroup){personalHQGroup=buildPersonalHQ();scene.add(personalHQGroup);personalHQGroup.visible=false;}return personalHQGroup;}
function upgradePersonalReactor(){
 if(personalReactorLevel>=5)return;
 personalReactorLevel++;
 try{localStorage.setItem(REACTOR_SAVE_KEY,JSON.stringify({level:personalReactorLevel,updatedAt:Date.now()}));}catch(e){}
 updatePersonalReactor();
 const hintEl=document.querySelector("#hint");if(hintEl)hintEl.textContent="REPOSITORY: ShooterLand · PERSONAL REACTOR UPGRADED TO LEVEL "+personalReactorLevel;
}

function applyMapAtmosphere(index){
 const cfg=index>=0?bossStages[index]:null,weather=cfg?.weather||"night";
 const looks={day:[0x8fc9f0,0x8fc9f0,1.65,0xfff1d5],sunset:[0xf18a57,0x4d2a48,1.12,0xffb06b],night:[0x061020,0x061020,.65,0x8fb8ff],rain:[0x334454,0x334454,.82,0xb9d9ee],storm:[0x202b3c,0x202b3c,.72,0x8aa6d8],meteor:[0x321a4c,0x321a4c,.88,0xc7a5ff]};
 const a=looks[weather]||looks.night;scene.background.setHex(a[0]);scene.fog.color.setHex(a[1]);keyLight.intensity=a[2];keyLight.color.setHex(a[3]);stars.visible=weather==="night"||weather==="meteor";moonGroup.visible=weather==="night"||weather==="meteor";skyDome.material.color.setHex(weather==="day"?0x65b5ef:weather==="sunset"?0x8d4566:weather==="rain"?0x293a4a:weather==="storm"?0x172336:weather==="meteor"?0x29123f:0x071426);
}
function buildBossStage(cfg){
 const group=new THREE.Group(),base=stageMat(cfg.floor,.62,.18),stone=stageMat(cfg.wall,.9),trim=stageMat(cfg.accent,.35,.5,cfg.accent),dark=stageMat(0x10151b,.5,.25),steel=stageMat(0x59636c,.35,.7),glow=stageMat(cfg.accent,.3,.25,cfg.accent);
 if(cfg.weather==="rain"||cfg.weather==="storm"){const drops=new THREE.Group();drops.name="mapRain";const dropMat=new THREE.MeshBasicMaterial({color:cfg.weather==="storm"?0x9eb9d8:0xc5e5ff,transparent:true,opacity:.55});for(let i=0;i<(mobilePerformanceMode?55:115);i++){const d=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.75,4),dropMat);d.position.set((Math.random()-.5)*220,8+Math.random()*28,(Math.random()-.5)*150);d.rotation.x=.22;drops.add(d)}group.add(drops)}
 if(cfg.weather==="meteor"){const meteorMat=new THREE.MeshBasicMaterial({color:cfg.theme==="alien"?0x47fff0:0xff9b5c});for(let i=0;i<14;i++){const m=new THREE.Group();m.add(new THREE.Mesh(new THREE.SphereGeometry(1.1+Math.random()*1.8,8,6),meteorMat));const tail=new THREE.Mesh(new THREE.ConeGeometry(.65,10,7),new THREE.MeshBasicMaterial({color:0xff5e35,transparent:true,opacity:.5}));tail.rotation.z=Math.PI/2;tail.position.x=-5;m.add(tail);m.position.set((Math.random()-.5)*200,48+Math.random()*55,-35-Math.random()*150);m.rotation.z=-.55;m.userData.meteor=true;m.userData.drift=.35+Math.random()*.65;group.add(m)}}
 // HUGE FACTION WORLD EXPANSION: each of the 11 faction stages gets its own
 // broad, separately bounded world footprint; all existing themed boss-room
 // features remain centered and intact inside the expanded territory.
 stageBox(group,new THREE.BoxGeometry(2280,.6,1560),base,0,-.35,0);
 for(const z of [-780,780])stageBox(group,new THREE.BoxGeometry(2280,24,3),stone,0,11,z);
 for(const x of [-1140,1140])stageBox(group,new THREE.BoxGeometry(3,24,1560),stone,x,11,0);
 for(const z of [-774,774])stageBox(group,new THREE.BoxGeometry(2268,.22,.6),trim,0,.05,z);
 for(let x=-1080;x<=1080;x+=120)for(let z=-720;z<=720;z+=120)stageBox(group,new THREE.BoxGeometry(.025,.015,.025),trim,x,.02,z);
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
  // BUSINESS TYCOON — polished corporate campus, glass headquarters, landscaped plaza,
  // executive entrance, garages, street furniture and a distinct financial-district skyline.
  const glass=stageMat(0x173b55,.22,.68),blueGlass=stageMat(0x2a6078,.18,.62),
        concrete=stageMat(0x929da8,.82,.12),marble=stageMat(0xd8dce0,.34,.18),
        gold=stageMat(0xd1ad69,.28,.72),road=stageMat(0x20272e,.92),
        lawn=stageMat(0x315b3d,.95),treeMat=stageMat(0x28523b,.9),roadLine=stageMat(0xe4d9b8,.6),treeBark=stageMat(0x634b35,.9);
  // Broad business-district avenues and a raised pedestrian forecourt.
  prop(new THREE.BoxGeometry(620,.18,44),road,0,.02,0);
  prop(new THREE.BoxGeometry(620,.12,5),marble,0,.14,-25);
  prop(new THREE.BoxGeometry(620,.12,5),marble,0,.14,25);
  for(let x=-290;x<=290;x+=28)prop(new THREE.BoxGeometry(10,.035,.3),roadLine,x,.13,0);
  prop(new THREE.BoxGeometry(150,.45,110),marble,0,.25,-95);
  prop(new THREE.BoxGeometry(118,.5,78),concrete,0,.5,-95);
  // Main glass headquarters: stepped silhouette, curtain-wall bands and gold corporate crown.
  prop(new THREE.BoxGeometry(66,94,54),concrete,0,47,-132);
  prop(new THREE.BoxGeometry(60,88,49),glass,0,48,-132);
  for(let y=8;y<=88;y+=8){
   prop(new THREE.BoxGeometry(62,.65,50),gold,0,y,-132);
   prop(new THREE.BoxGeometry(60,.35,1),marble,0,y+2,-106.8);
  }
  for(let x=-27;x<=27;x+=9){prop(new THREE.BoxGeometry(.5,86,.6),gold,x,48,-106.7);prop(new THREE.BoxGeometry(.5,86,.6),gold,x,48,-157.2);}
  prop(new THREE.BoxGeometry(42,18,38),blueGlass,0,102,-132);
  prop(new THREE.BoxGeometry(48,2,42),gold,0,112,-132);
  prop(new THREE.BoxGeometry(78,3,62),marble,0,3,-132);
  prop(new THREE.BoxGeometry(24,15,2),glass,0,10,-101);
  prop(new THREE.BoxGeometry(28,1,3),gold,0,18,-100);
  // Flanking office towers with different heights and glass finishes.
  for(const [x,z,h,w,d,mat] of [[-105,-112,58,42,38,blueGlass],[105,-112,72,46,40,glass],[-150,-55,38,34,30,glass],[150,-55,46,36,32,blueGlass]]){
   prop(new THREE.BoxGeometry(w,h,d),concrete,x,h/2,z);
   prop(new THREE.BoxGeometry(w-3,h-3,d-3),mat,x,h/2,z);
   for(let y=6;y<h;y+=7)prop(new THREE.BoxGeometry(w+1,.5,d+1),marble,x,y,z);
   for(let side=-1;side<=1;side+=2)prop(new THREE.BoxGeometry(1,h-4,.5),gold,x+side*(w/2-3),h/2,z+d/2+.2);
   prop(new THREE.BoxGeometry(w+5,2,d+5),gold,x,h+1,z);
  }
  // Executive plaza, reflecting fountain basin and low planting beds.
  prop(new THREE.CylinderGeometry(17,17,1.2,32),concrete,0,.8,-48);
  prop(new THREE.CylinderGeometry(13,13,.45,32),stageMat(0x285d79,.16,.48),0,1.45,-48);
  prop(new THREE.CylinderGeometry(2,3,8,16),marble,0,5,-48);
  prop(new THREE.SphereGeometry(2.4,16,12),blueGlass,0,9,-48);
  for(const x of [-58,-38,38,58])for(const z of [-72,-32]){
   prop(new THREE.BoxGeometry(16,1.2,10),lawn,x,.7,z);
   prop(new THREE.CylinderGeometry(1,1.4,7,8),treeBark,x,4,z);
   prop(new THREE.SphereGeometry(4.5,10,8),treeMat,x,9,z);
  }
  // Parking garage, loading/service annex and luxury vehicle silhouettes for scale.
  prop(new THREE.BoxGeometry(72,18,42),concrete,190,9,-100);
  for(let y=4;y<=16;y+=6)prop(new THREE.BoxGeometry(74,.8,44),marble,190,y,-100);
  for(let x=160;x<=220;x+=15)for(let y=5;y<=15;y+=6)prop(new THREE.BoxGeometry(8,2,.4),dark,x,y,-78.7);
  prop(new THREE.BoxGeometry(48,12,34),steel,-205,6,-92);
  prop(new THREE.BoxGeometry(42,1,28),gold,-205,12,-92);
  const tycoonCar=(x,z,color)=>{
   const car=stageMat(color,.28,.55),wheel=stageMat(0x15191d,.82,.15);
   prop(new THREE.BoxGeometry(12,3.2,6),car,x,2,z);
   prop(new THREE.BoxGeometry(6.5,2.3,4.8),glass,x,4.1,z);
   for(const dx of [-4,4])for(const dz of [-3,3])prop(new THREE.CylinderGeometry(1.1,1.1,.7,12),wheel,x+dx,1.2,z+dz,Math.PI/2);
  };
  tycoonCar(-42,18,0xb7c4cf);tycoonCar(-18,18,0x172b43);tycoonCar(18,18,0x9e2633);tycoonCar(42,18,0xe0bd64);
  // A distant financial skyline and a green public park frame the corporate campus.
  for(let i=0;i<9;i++){
   const x=-270+i*67,z=145+(i%3)*28,h=38+(i%5)*15,w=24+(i%3)*8;
   prop(new THREE.BoxGeometry(w,h,w),concrete,x,h/2,z);
   prop(new THREE.BoxGeometry(w-2,h-2,w-2),i%2?glass:blueGlass,x,h/2,z);
   for(let y=7;y<h;y+=8)prop(new THREE.BoxGeometry(w+1,.5,w+1),gold,x,y,z);
  }
  for(const x of [-245,-195,195,245])for(const z of [90,150]){
   prop(new THREE.BoxGeometry(28,1,22),lawn,x,.5,z);
   prop(new THREE.CylinderGeometry(1.1,1.5,8,8),treeBark,x,4,z);
   prop(new THREE.SphereGeometry(5,10,8),treeMat,x,9,z);
  }
  // BUSINESS TYCOON MEGA-DISTRICT PASS (2027-01-01): add a deeper corporate city,
  // premium commercial landmarks and a long, visually fortified route to the remote boss chamber.
  // Decorative map geometry only: no enemy placement, boss stats, controls, collisions or progression changes.
  const financeGlass=stageMat(0x174b68,.16,.78),nightGlass=stageMat(0x102b40,.2,.7),
        businessGold=stageMat(0xe2bd70,.24,.78),whiteStone=stageMat(0xe4e8ec,.52,.2),
        darkStone=stageMat(0x333d48,.78,.22),planting=stageMat(0x315c42,.95),
        pavement=stageMat(0x7c8791,.86),windowGlow=stageMat(0xffd985,.28,.3,0xffc25b);
  // Financial Exchange: wide steps, columns, a glass trading hall and a gold clock crest.
  prop(new THREE.BoxGeometry(112,2,62),whiteStone,-220,1,-20);
  prop(new THREE.BoxGeometry(92,18,46),darkStone,-220,11,-20);
  prop(new THREE.BoxGeometry(84,15,40),financeGlass,-220,12,-20);
  for(let x=-258;x<=-182;x+=19){prop(new THREE.CylinderGeometry(2.2,2.8,18,12),whiteStone,x,10,-43);prop(new THREE.BoxGeometry(12,1.4,4),businessGold,x,19,-43);}
  prop(new THREE.CylinderGeometry(7,7,1.4,24),businessGold,-220,22,-20);
  prop(new THREE.TorusGeometry(5,.7,8,24),businessGold,-220,25,-20);
  // Five distinct finance towers with stepped crowns, visible floor bands and gold corner fins.
  for(let i=0;i<5;i++){const x=-310+i*46,z=42+(i%2)*18,h=72+(i%4)*19,w=30+(i%2)*7;
   prop(new THREE.BoxGeometry(w+4,h+3,w+4),darkStone,x,(h+3)/2,z);
   prop(new THREE.BoxGeometry(w,h,w),i%2?financeGlass:nightGlass,x,h/2,z);
   for(let y=8;y<h;y+=8){prop(new THREE.BoxGeometry(w+1,.45,w+1),businessGold,x,y,z);prop(new THREE.BoxGeometry(w-4,.22,w-4),windowGlow,x,y+2,z);}
   for(const side of [-1,1])prop(new THREE.BoxGeometry(.65,h-5,.65),businessGold,x+side*(w/2-2),h/2,z+w/2+.2);
   prop(new THREE.BoxGeometry(w+8,2,w+8),businessGold,x,h+2,z);
   prop(new THREE.BoxGeometry(w*.55,8,w*.55),financeGlass,x,h+7,z);
  }
  // Luxury hotel and convention center: stepped wings, glass atrium, porte-cochere and pool terrace.
  prop(new THREE.BoxGeometry(86,34,42),whiteStone,230,17,35);
  prop(new THREE.BoxGeometry(78,30,36),financeGlass,230,18,35);
  for(let y=5;y<=30;y+=5)prop(new THREE.BoxGeometry(82,.55,38),businessGold,230,y,35);
  prop(new THREE.BoxGeometry(42,16,26),whiteStone,230,8,63);
  prop(new THREE.BoxGeometry(36,12,20),nightGlass,230,9,63);
  prop(new THREE.BoxGeometry(52,.5,20),financeGlass,230,.35,82);
  for(const x of [205,220,240,255])prop(new THREE.CylinderGeometry(.8,1,9,8),whiteStone,x,4.5,66);
  // Elevated glass skybridge linking the financial towers to the executive campus.
  prop(new THREE.BoxGeometry(185,2.8,8),whiteStone,-8,34,42);
  prop(new THREE.BoxGeometry(178,2,5),financeGlass,-8,35,42);
  for(let x=-92;x<=76;x+=14){prop(new THREE.BoxGeometry(.4,3,.35),businessGold,x,36,38.5);prop(new THREE.BoxGeometry(.4,3,.35),businessGold,x,36,45.5);}
  // Multi-level underground parking entrance and ramp, with repeated deck edges and lit entry.
  prop(new THREE.BoxGeometry(58,14,34),darkStone,300,7,-85);
  for(let y=3;y<=12;y+=3)prop(new THREE.BoxGeometry(60,.65,36),whiteStone,300,y,-85);
  for(let x=278;x<=322;x+=11)for(let y=4;y<=11;y+=3)prop(new THREE.BoxGeometry(6,1.5,.3),windowGlow,x,y,-67.7);
  prop(new THREE.BoxGeometry(22,1,46),pavement,300,.1,-48);
  prop(new THREE.BoxGeometry(18,2,18),darkStone,300,1,-25);
  // Wide executive approach boulevard with landscaped median, street lights, crosswalks and checkpoints.
  prop(new THREE.BoxGeometry(82,.18,245),road,0,.04,72);
  prop(new THREE.BoxGeometry(5,.35,240),planting,0,.24,72);
  for(let z=-35;z<=175;z+=30){prop(new THREE.BoxGeometry(2,.2,4),businessGold,0,.42,z);for(const x of [-34,34]){prop(new THREE.CylinderGeometry(.45,.7,12,8),darkStone,x,6,z);prop(new THREE.BoxGeometry(2.4,.7,2.4),businessGold,x,12,z);const lamp=new THREE.PointLight(0xffd58a,.5,16);lamp.position.set(x,12,z);group.add(lamp);}}
  for(const z of [48,108]){for(const x of [-36,36]){prop(new THREE.BoxGeometry(12,16,12),darkStone,x,8,z);prop(new THREE.BoxGeometry(14,1.5,14),businessGold,x,16.5,z);prop(new THREE.BoxGeometry(2,9,2),windowGlow,x,9,z+6.2);}
   prop(new THREE.BoxGeometry(46,1.2,4),whiteStone,0,7,z);prop(new THREE.BoxGeometry(22,5,2),businessGold,0,10,z-3);
   for(let x=-20;x<=20;x+=8)prop(new THREE.BoxGeometry(3,.15,5),whiteStone,x,.15,z+10);
  }
  // Remote Tycoon boss approach: guarded executive campus, layered gates, fortified reception and long final walk.
  // The existing boss and faction roster remain exactly where they are; these landmarks make the approach read as secure.
  prop(new THREE.BoxGeometry(190,.3,120),whiteStone,0,.05,215);
  prop(new THREE.BoxGeometry(178,22,3),darkStone,0,11,160);
  prop(new THREE.BoxGeometry(178,2,4),businessGold,0,23,160);
  for(let x=-86;x<=86;x+=22){prop(new THREE.BoxGeometry(5,26,5),whiteStone,x,13,160);prop(new THREE.BoxGeometry(7,2,7),businessGold,x,27,160);}
  // Gatehouse buildings and a narrow ceremonial entrance axis leading into the boardroom fortress.
  for(const x of [-68,68]){prop(new THREE.BoxGeometry(34,24,28),darkStone,x,12,178);prop(new THREE.BoxGeometry(28,18,22),financeGlass,x,13,178);prop(new THREE.BoxGeometry(38,2,32),businessGold,x,25,178);prop(new THREE.BoxGeometry(5,20,5),whiteStone,x-13,10,192);prop(new THREE.BoxGeometry(5,20,5),whiteStone,x+13,10,192);}
  prop(new THREE.BoxGeometry(28,.35,66),pavement,0,.15,195);
  for(let z=172;z<=220;z+=12){prop(new THREE.BoxGeometry(24,.18,1.2),businessGold,0,.3,z);for(const x of [-18,18])prop(new THREE.BoxGeometry(3,10,3),darkStone,x,5,z);}
  // Boardroom fortress exterior: glass executive tower, gold crown, terrace wings and rooftop antenna.
  prop(new THREE.BoxGeometry(88,42,56),darkStone,0,21,238);
  prop(new THREE.BoxGeometry(80,38,50),financeGlass,0,22,238);
  for(let y=7;y<=35;y+=7)prop(new THREE.BoxGeometry(82,.7,52),businessGold,0,y,238);
  prop(new THREE.BoxGeometry(54,18,40),nightGlass,0,51,238);
  prop(new THREE.BoxGeometry(62,2,46),businessGold,0,61,238);
  for(const x of [-42,42]){prop(new THREE.BoxGeometry(28,26,42),whiteStone,x,13,238);prop(new THREE.BoxGeometry(30,2,44),businessGold,x,27,238);prop(new THREE.BoxGeometry(5,18,5),darkStone,x,36,238);}
  prop(new THREE.CylinderGeometry(1.2,1.8,18,10),businessGold,0,70,238);
  prop(new THREE.SphereGeometry(2.2,12,8),windowGlow,0,80,238);
  // Corporate security plaza, planters and statues make the boss precinct feel exclusive and imposing.
  for(const x of [-78,-48,48,78])for(const z of [205,250]){prop(new THREE.BoxGeometry(18,1.5,12),planting,x,.8,z);prop(new THREE.CylinderGeometry(1,1.5,7,8),treeBark,x,4,z);prop(new THREE.SphereGeometry(4,10,8),treeMat,x,8,z);}
  for(const x of [-34,34]){prop(new THREE.BoxGeometry(5,14,5),businessGold,x,7,216);prop(new THREE.SphereGeometry(3,12,8),whiteStone,x,16,216);}
  // A compact illuminated financial sign is built from simple meshes, avoiding heavy texture assets.
  prop(new THREE.BoxGeometry(48,8,1.5),darkStone,0,42,206);
  prop(new THREE.BoxGeometry(42,1,.25),businessGold,0,45,205.1);
  for(let x=-18;x<=18;x+=9)prop(new THREE.BoxGeometry(3,3,.3),windowGlow,x,41,205.1);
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
 // FACTION MAP EXPANSION: add district streets, homes, workshops, guard posts and themed scenery
 // only to each of the 11 phone-selectable faction maps; the Main Map and all other rooms remain untouched.
 const districtBuilding=(x,z,w,d,h,material,roof=trim)=>{prop(new THREE.BoxGeometry(w,h,d),material,x,h/2,z);prop(new THREE.BoxGeometry(w+1,.8,d+1),roof,x,h+.4,z);for(let yy=3;yy<h-1;yy+=4)for(let xx=-w/2+3;xx<w/2-2;xx+=6)prop(new THREE.BoxGeometry(2,1.8,.16),glow,x+xx,yy,z+d/2+.1);};
 const districtHome=d=>{districtBuilding(d,-58,24,18,12,stone,dark);prop(new THREE.ConeGeometry(16,8,4),trim,d,16,-58,0,Math.PI/4);prop(new THREE.BoxGeometry(5,7,.3),dark,d,3.5,-48.8);};
 const districtWorkshop=d=>{districtBuilding(d,58,30,22,14,steel,dark);prop(new THREE.BoxGeometry(22,3,1),glow,d,8,69.2);prop(new THREE.CylinderGeometry(2,3,12,10),dark,d+10,20,58);prop(new THREE.CylinderGeometry(1.5,2,10,10),glow,d+10,25,58);};
 for(const x of [-104,-52,52,104]){districtHome(x);districtWorkshop(x);}
 // Side-street paving, curb lines and faction-color street lamps frame the original arena.
 prop(new THREE.BoxGeometry(220,.12,14),dark,0,.02,-35);prop(new THREE.BoxGeometry(220,.12,14),dark,0,.02,35);
 for(const x of [-112,-80,-48,-16,16,48,80,112]){prop(new THREE.BoxGeometry(1,.16,5),trim,x,.12,0);prop(new THREE.CylinderGeometry(.35,.5,9,8),steel,x,4.5,-24);prop(new THREE.SphereGeometry(1.1,10,8),glow,x,9.2,-24);prop(new THREE.CylinderGeometry(.35,.5,9,8),steel,x,4.5,24);prop(new THREE.SphereGeometry(1.1,10,8),glow,x,9.2,24);}
 // Faction landmarks vary by district theme while staying inside its own map footprint.
 if(cfg.theme==="forest"||cfg.theme==="witch"){for(const x of [-118,-88,88,118]){prop(new THREE.CylinderGeometry(1,1.8,12,7),dark,x,6,0);prop(new THREE.ConeGeometry(7,15,7),trim,x,15,0);}}
 else if(cfg.theme==="cave"||cfg.theme==="roach"){for(const x of [-110,-70,70,110]){prop(new THREE.ConeGeometry(8,24,7),stone,x,12,0);prop(new THREE.ConeGeometry(4,12,7),glow,x,18,0);}}
 else if(cfg.theme==="castle"){for(const x of [-112,112]){prop(new THREE.BoxGeometry(16,30,16),stone,x,15,0);prop(new THREE.ConeGeometry(10,16,6),trim,x,38,0);}}
 else if(cfg.theme==="office"||cfg.theme==="studio"){districtBuilding(-10,-62,42,18,25,steel,trim);districtBuilding(10,62,42,18,25,stone,trim);}
 else if(cfg.theme==="kitchen"){for(const x of [-110,110]){prop(new THREE.BoxGeometry(18,16,18),steel,x,8,0);prop(new THREE.BoxGeometry(14,3,1),glow,x,8,9.2);}}
 else if(cfg.theme==="alien"){for(const x of [-110,110]){prop(new THREE.CylinderGeometry(7,10,22,8),steel,x,11,0);prop(new THREE.TorusGeometry(8,.8,8,18),glow,x,18,0);}}
 else {districtBuilding(-10,-62,34,18,18,stone,trim);districtBuilding(10,62,34,18,18,stone,trim);}
 // TRIPLE-SCALE TERRITORY PASS (2026-12-30): extend each phone-selectable faction
 // map to 3x its previous footprint and build three outer settlement bands.
 // The existing central arena, landmarks, staging grounds and NPC lineups stay put.
 const settlementHouse=(x,z,variant)=>{
  const w=24+(variant%3)*5,d=20+(variant%2)*4,h=12+(variant%4)*2;
  const homeMat=variant%3===0?steel:stone,roofMat=variant%2===0?trim:dark;
  districtBuilding(x,z,w,d,h,homeMat,roofMat);
  prop(new THREE.BoxGeometry(5,7,.35),dark,x,3.5,z+d/2+.2);
  for(let k=-1;k<=1;k++)prop(new THREE.BoxGeometry(4,3,.25),glow,x+k*7,h*.62,z+d/2+.2);
  prop(new THREE.BoxGeometry(w*.72,1.2,d*.72),trim,x,h+1,z);
 };
 const settlementFacility=(x,z,variant)=>{
  const w=34+(variant%4)*7,d=28+(variant%3)*6,h=18+(variant%5)*5;
  districtBuilding(x,z,w,d,h,variant%2?steel:dark,trim);
  prop(new THREE.BoxGeometry(w*.7,2,.4),glow,x,h*.58,z+d/2+.25);
  prop(new THREE.BoxGeometry(8,9,.5),dark,x,4.5,z+d/2+.3);
  if(variant%3===0){prop(new THREE.CylinderGeometry(3,4,16,10),dark,x+w*.3,h+8,z-d*.2);prop(new THREE.CylinderGeometry(2,3,12,10),glow,x+w*.3,h+13,z-d*.2);}
  if(variant%3===1)for(const side of [-1,1]){prop(new THREE.BoxGeometry(7,24,7),steel,x+side*(w/2-5),12,z);prop(new THREE.ConeGeometry(5,7,6),trim,x+side*(w/2-5),26,z);}
 };
 let settlementIndex=0;
 for(const band of [1,2,3]){
  const radiusX=390+band*190,radiusZ=285+band*135;
  for(let x=-radiusX;x<=radiusX;x+=95){
   settlementHouse(x,-radiusZ,settlementIndex++);
   settlementHouse(x,radiusZ,settlementIndex++);
   if(Math.abs(x)>350){settlementFacility(x,-radiusZ-42,settlementIndex++);settlementFacility(x,radiusZ+42,settlementIndex++);}
  }
  for(let z=-radiusZ+95;z<radiusZ;z+=95){
   settlementHouse(-radiusX,z,settlementIndex++);
   settlementHouse(radiusX,z,settlementIndex++);
   settlementFacility(-radiusX-45,z,settlementIndex++);
   settlementFacility(radiusX+45,z,settlementIndex++);
  }
 }
 const cityRoad=stageMat(0x252b31,.86);
  for(const z of [-650,-500,-350,350,500,650])prop(new THREE.BoxGeometry(2200,.12,12),cityRoad,0,.025,z);
 for(const x of [-950,-700,-450,450,700,950])prop(new THREE.BoxGeometry(12,.12,1500),cityRoad,x,.025,0);
 for(const x of [-1000,-650,650,1000])for(const z of [-650,-400,400,650]){
  prop(new THREE.BoxGeometry(46,1,38),trim,x,.5,z);
  for(const dx of [-18,18])for(const dz of [-14,14]){
   prop(new THREE.BoxGeometry(7,20,7),steel,x+dx,10,z+dz);
   prop(new THREE.ConeGeometry(5,7,6),trim,x+dx,23,z+dz);
  }
 }
 // HUGE WORLD: expand each faction into a multi-neighborhood territory with
 // main avenues, side streets, plazas, residential blocks, workshops, guard
 // posts, market halls, storage buildings, towers and faction-specific detail.
 const roadMark=stageMat(0xd6cba0,.5),districtRoof=stageMat(cfg.accent,.4,.25,cfg.accent);
 for(const z of [-190,-120,-50,50,120,190]){prop(new THREE.BoxGeometry(720,.12,18),cityRoad,0,.025,z);for(let x=-340;x<=340;x+=34)prop(new THREE.BoxGeometry(8,.035,.22),roadMark,x,.11,z);}
 for(const x of [-270,-180,-90,90,180,270]){prop(new THREE.BoxGeometry(18,.12,480),cityRoad,x,.025,0);for(let z=-220;z<=220;z+=34)prop(new THREE.BoxGeometry(.22,.035,8),roadMark,x,.11,z);}
 const megaBlock=(x,z,kind,index)=>{
  const w=kind==="hall"?38:kind==="tower"?24:kind==="work"?32:26;
  const d=kind==="hall"?30:kind==="tower"?24:kind==="work"?26:22;
  const h=kind==="tower"?32+(index%4)*7:kind==="hall"?18:kind==="work"?16:12+(index%3)*3;
  const mat=kind==="work"?steel:kind==="tower"?dark:stone;
  districtBuilding(x,z,w,d,h,mat,districtRoof);
  prop(new THREE.BoxGeometry(w*.72,1.2,.25),glow,x,h*.58,z+d/2+.2);
  prop(new THREE.BoxGeometry(3,5,.35),dark,x,h*.22,z+d/2+.25);
  if(kind==="work"){prop(new THREE.CylinderGeometry(2.2,3.1,14,10),dark,x+w*.28,h+7,z-d*.22);prop(new THREE.CylinderGeometry(1.5,2,10,10),glow,x+w*.28,h+12,z-d*.22);}
  if(kind==="tower")for(const side of [-1,1])prop(new THREE.BoxGeometry(2,7,2),trim,x+side*w*.35,h+3,z);
 };
 let megaIndex=0;
 for(const x of [-320,-240,-160,-80,80,160,240,320])for(const z of [-220,-150,-80,80,150,220]){
  if(Math.abs(x)<100&&Math.abs(z)<100)continue; // leave central original arena clear
  const type=(megaIndex%7===0)?"tower":(megaIndex%5===0)?"hall":(megaIndex%3===0)?"work":"home";
  megaBlock(x,z,type,megaIndex++);
 }
 // Four large faction precincts with plazas, watch posts, garages, market stalls
 // and decorative perimeter details; themed materials inherit this faction's palette.
 for(const x of [-290,290])for(const z of [-185,185]){
  prop(new THREE.BoxGeometry(58,1,46),trim,x,.5,z);
  for(const dx of [-24,24])for(const dz of [-18,18]){
   prop(new THREE.BoxGeometry(8,18,8),steel,x+dx,9,z+dz);
   prop(new THREE.ConeGeometry(6,8,6),districtRoof,x+dx,22,z+dz);
   const beacon=new THREE.PointLight(cfg.accent,1.35,34);beacon.position.set(x+dx,20,z+dz);group.add(beacon);
  }
  for(let k=-2;k<=2;k++){prop(new THREE.BoxGeometry(7,5,6),dark,x+k*10,2.5,z+32);prop(new THREE.BoxGeometry(6,1,.3),glow,x+k*10,4.2,z+35.1);}
 }
 // Extra small structures and street furniture add life without moving or deleting
 // the original boss arena, faction landmarks, houses, workshops or guard lineup.
 for(let x=-330;x<=330;x+=55)for(const z of [-225,-175,175,225]){
  prop(new THREE.BoxGeometry(3,.7,3),steel,x,.35,z);
  prop(new THREE.CylinderGeometry(.28,.42,8,8),dark,x+4,4,z);
  prop(new THREE.SphereGeometry(.8,8,6),glow,x+4,8.3,z);
 }
 // FACTION-UNIQUE WORLD PASS: each map gets its own faction-colored hideout compound,
 // pre-boss staging courtyard, guarded approach corridor and dedicated boss-fight chamber.
 // These are generated inside this cfg's isolated stage group; no other map is touched.
 const factionHideoutMat=stageMat(cfg.wall,.82,.2),factionTrim=stageMat(cfg.accent,.34,.55,cfg.accent);
 const room=(x,z,w,d,h,roofMat=factionHideoutMat)=>{
  prop(new THREE.BoxGeometry(w,h,.8),factionHideoutMat,x,h/2,z-d/2);
  prop(new THREE.BoxGeometry(w,h,.8),factionHideoutMat,x,h/2,z+d/2);
  prop(new THREE.BoxGeometry(.8,h,d),factionHideoutMat,x-w/2,h/2,z);
  prop(new THREE.BoxGeometry(.8,h,d),factionHideoutMat,x+w/2,h/2,z);
  prop(new THREE.BoxGeometry(w+1,.8,d+1),roofMat,x,h+.4,z);
  prop(new THREE.BoxGeometry(w*.28, h*.62,.18),dark,x,h*.31,z+d/2+.12);
  for(let q=-w/2+5;q<w/2-3;q+=8)prop(new THREE.BoxGeometry(2,2,.2),glow,x+q,h*.65,z+d/2+.15);
 };
 // Hideout / command base with barracks, supply rooms, armory, watch towers and courtyard.
 room(285,-25,76,58,18,factionTrim);room(230,-25,34,42,13);room(340,-25,34,42,13);
 for(const x of [245,325])for(const z of [-58,8]){
  prop(new THREE.BoxGeometry(10,24,10),steel,x,12,z);
  prop(new THREE.ConeGeometry(8,9,6),factionTrim,x,28,z);
  const guardLight=new THREE.PointLight(cfg.accent,1.4,30);guardLight.position.set(x,22,z);group.add(guardLight);
 }
 for(let x=250;x<=320;x+=14){prop(new THREE.BoxGeometry(9,5,7),dark,x,2.5,-25);prop(new THREE.BoxGeometry(8,1,.25),glow,x,4.2,-21.4);}
 // Pre-boss fight staging ground: broad approach lane, cover barricades and rally platforms.
 prop(new THREE.BoxGeometry(130,.18,76),cityRoad,0,.04,-155);
 for(const x of [-52,-26,26,52])for(const z of [-180,-130]){
  prop(new THREE.BoxGeometry(12,5,5),steel,x,2.5,z);
  prop(new THREE.BoxGeometry(10,.7,.3),factionTrim,x,4.5,z+2.7);
 }
 for(const x of [-60,60]){prop(new THREE.BoxGeometry(18,12,18),stone,x,6,-155);prop(new THREE.BoxGeometry(20,1,20),factionTrim,x,12.5,-155);}
 // Dedicated boss-fight chamber / arena at the far north, with heavy gate, grand pillars,
 // raised boss dais, spectator/guard balconies and faction emblem lights.
 prop(new THREE.BoxGeometry(150,.3,96),base,0,.05,155);
 room(0,178,118,58,28,factionTrim);
 prop(new THREE.BoxGeometry(28,2,22),factionTrim,0,1,178);
 prop(new THREE.CylinderGeometry(12,14,3,16),steel,0,2.5,178);
 prop(new THREE.CylinderGeometry(9,10,2,16),glow,0,4.5,178);
 for(const x of [-48,-24,24,48])for(const z of [151,205]){
  prop(new THREE.BoxGeometry(7,25,7),steel,x,12.5,z);
  prop(new THREE.BoxGeometry(9,2,9),factionTrim,x,26,z);
 }
 for(const x of [-35,35]){prop(new THREE.BoxGeometry(8,18,4),dark,x,9,148);prop(new THREE.BoxGeometry(6,2,.3),glow,x,16,145.8);}
 // Theme-specific signature hideout landmark, ensuring the compound reads as this faction's own.
 if(cfg.theme==="castle"){prop(new THREE.BoxGeometry(30,38,24),stone,285,19,-25);prop(new THREE.ConeGeometry(18,18,6),factionTrim,285,47,-25);}
 else if(cfg.theme==="alien"){prop(new THREE.CylinderGeometry(12,16,34,10),steel,285,17,-25);prop(new THREE.TorusGeometry(14,1.4,8,20),glow,285,28,-25);}
 else if(cfg.theme==="forest"||cfg.theme==="witch"){prop(new THREE.CylinderGeometry(5,8,28,8),dark,285,14,-25);prop(new THREE.ConeGeometry(18,26,7),factionTrim,285,40,-25);}
 else if(cfg.theme==="cave"||cfg.theme==="roach"){prop(new THREE.ConeGeometry(20,36,7),stone,285,18,-25);prop(new THREE.ConeGeometry(9,18,7),glow,285,24,-25);}
 else if(cfg.theme==="kitchen"){prop(new THREE.BoxGeometry(32,20,28),steel,285,10,-25);prop(new THREE.CylinderGeometry(4,5,18,10),dark,297,29,-25);prop(new THREE.CylinderGeometry(3,4,14,10),glow,297,35,-25);}
 else if(cfg.theme==="studio"){prop(new THREE.BoxGeometry(34,22,28),dark,285,11,-25);prop(new THREE.BoxGeometry(28,2,22),factionTrim,285,23,-25);for(const x of [273,297])prop(new THREE.CylinderGeometry(3,3,16,12),steel,x,31,-25);}
 else if(cfg.theme==="office"){prop(new THREE.BoxGeometry(30,42,26),steel,285,21,-25);for(let y=8;y<=34;y+=8)prop(new THREE.BoxGeometry(24,1,.25),glow,285,y,-11.8);}
 else if(cfg.theme==="urbanBlue"||cfg.theme==="urbanRed"){prop(new THREE.BoxGeometry(38,24,28),stone,285,12,-25);prop(new THREE.BoxGeometry(34,3,.25),glow,285,18,-10.8);}
 else {prop(new THREE.BoxGeometry(30,24,26),stone,285,12,-25);prop(new THREE.BoxGeometry(26,3,.25),glow,285,18,-11.8);}
 // BOSS-MATCHED BIOME PASS: the surrounding land itself becomes a themed explorable realm,
 // not just a common city shell. These large terrain landmarks stay within this faction's map.
 const biomeGround=stageMat(cfg.floor,.92,.08),biomeRock=stageMat(cfg.wall,.94),biomeGlow=stageMat(cfg.accent,.28,.5,cfg.accent);
 if(cfg.theme==="cave"){ // HUGE DRAGON: fire mountain range, volcanic ridges, cave mouths, lava channels and dragon nests.
  for(let i=0;i<28;i++){const x=-350+(i%14)*52,z=i<14?-225:225,h=26+(i%5)*13;prop(new THREE.ConeGeometry(32+(i%3)*8,h,7),biomeRock,x,h/2,z);prop(new THREE.ConeGeometry(18,h*.72,7),dark,x+4,h*.38,z-2);}
  for(const z of [-205,-165,165,205]){prop(new THREE.BoxGeometry(700,.35,7),stageMat(0x5b2016,.7),0,.2,z);for(let x=-330;x<=330;x+=44){prop(new THREE.BoxGeometry(24,.5,3),stageMat(0xff4a12,.35,.5,0xff3a00),x,.45,z);}}
  for(const x of [-285,-190,190,285]){prop(new THREE.BoxGeometry(48,30,34),dark,x,15,-95);prop(new THREE.ConeGeometry(36,22,7),biomeRock,x,38,-95);prop(new THREE.BoxGeometry(20,2,2),biomeGlow,x,8,-77);}
  for(const x of [-260,-130,130,260]){prop(new THREE.ConeGeometry(24,12,6),stageMat(0x4b241b),x,6,110);prop(new THREE.ConeGeometry(16,8,6),stageMat(0xff5217,.35,.5,0xff3a00),x,10,110);prop(new THREE.ConeGeometry(6,15,6),dark,x,15,110);}
 }else if(cfg.theme==="kitchen"){ // CHEF: expansive industrial kitchen country with tile lanes, giant ovens, pantry towers and food-market halls.
  const tile=stageMat(0xc9d0d3,.85),food=stageMat(0x9a5b2a,.75),steelBiome=stageMat(0x7c8992,.35,.7);
  for(let x=-330;x<=330;x+=22)for(let z=-210;z<=210;z+=22)if(Math.abs(x)>150||Math.abs(z)>105)prop(new THREE.BoxGeometry(21.7,.04,21.7),tile,x,.025,z);
  for(const x of [-300,-210,-120,120,210,300]){prop(new THREE.BoxGeometry(56,28,42),steelBiome,x,14,-145);prop(new THREE.BoxGeometry(48,4,35),biomeGlow,x,30,-145);for(let k=-2;k<=2;k++)prop(new THREE.BoxGeometry(6,15,2),dark,x+k*10,8,-123);}
  for(const x of [-300,-180,180,300]){prop(new THREE.BoxGeometry(48,22,38),food,x,11,145);prop(new THREE.BoxGeometry(44,3,34),biomeGlow,x,23,145);for(let k=-2;k<=2;k++)prop(new THREE.BoxGeometry(5,16,4),steelBiome,x+k*8,8,145);}
  for(let x=-320;x<=320;x+=80){prop(new THREE.CylinderGeometry(4,5,28,10),steelBiome,x,14,0);prop(new THREE.CylinderGeometry(6,6,2,12),biomeGlow,x,29,0);}
 }else if(cfg.theme==="forest"){ // WEREWOLF: forest biome, towering tree canopy, rocky dens, moonlit clearings and winding trails.
  const treeBark=stageMat(0x493326),treeLeaf=stageMat(0x244b2c),trail=stageMat(0x55432f);
  for(let x=-340;x<=340;x+=28)for(const z of [-220,-180,180,220]){prop(new THREE.CylinderGeometry(2,4,28,8),treeBark,x,14,z);for(let k=0;k<3;k++)prop(new THREE.ConeGeometry(15-k*2,20,7),treeLeaf,x,27+k*10,z);}
  for(let x=-300;x<=300;x+=60){prop(new THREE.BoxGeometry(20,.15,700),trail,x,.06,0);prop(new THREE.ConeGeometry(20,18,7),biomeRock,x+18,9,80+(x%120));}
  for(const x of [-270,-150,150,270]){prop(new THREE.BoxGeometry(38,18,28),dark,x,9,-110);prop(new THREE.ConeGeometry(30,15,7),treeBark,x,20,-110);prop(new THREE.BoxGeometry(16,2,2),biomeGlow,x,6,-94);}
 }else if(cfg.theme==="witch"){ // WITCH: cursed bogs, crooked dead trees, giant spell crystals, ruins and glowing ritual circles.
  const bog=stageMat(0x17251f,.25,.2),dead=stageMat(0x352a35),crystal=stageMat(cfg.accent,.22,.35,cfg.accent);
  for(const x of [-320,-240,-160,160,240,320])for(const z of [-210,210])prop(new THREE.CylinderGeometry(12,18,1.2,8),bog,x,.1,z);
  for(let x=-320;x<=320;x+=42){prop(new THREE.CylinderGeometry(1.2,2,22,6),dead,x,11,-190);prop(new THREE.CylinderGeometry(.7,1.3,15,6),dead,x+8,18,-190,0,0,.65);prop(new THREE.ConeGeometry(9,18,5),dead,x,25,-190);}
  for(const x of [-280,-180,180,280]){prop(new THREE.OctahedronGeometry(18),crystal,x,17,120);prop(new THREE.OctahedronGeometry(9),biomeGlow,x+12,24,120);prop(new THREE.BoxGeometry(38,18,30),dark,x,9,145);prop(new THREE.ConeGeometry(24,14,6),dead,x,24,145);}
  for(let x=-300;x<=300;x+=100){prop(new THREE.TorusGeometry(18,1,8,24),biomeGlow,x,.3,0);prop(new THREE.ConeGeometry(8,20,6),crystal,x,10,0);}
 }else if(cfg.theme==="office"){ // TYCOON: vast financial skyline, corporate plazas, glass towers and private executive compounds.
  const glass=stageMat(0x34495b,.22,.75),gold=stageMat(0xc7a56b,.3,.6,0xc7a56b);
  for(let x=-320;x<=320;x+=64)for(const z of [-205,205]){const h=42+(Math.abs(x/64)%4)*18;prop(new THREE.BoxGeometry(46,h,38),glass,x,h/2,z);for(let y=8;y<h;y+=8)prop(new THREE.BoxGeometry(42,1,.3),gold,x,y,z+19.3);}
  for(const x of [-260,-130,130,260]){prop(new THREE.BoxGeometry(58,34,46),steel,x,17,115);prop(new THREE.BoxGeometry(50,3,40),gold,x,35,115);prop(new THREE.BoxGeometry(12,48,12),glass,x+22,24,115);}
  prop(new THREE.BoxGeometry(170,.3,54),gold,0,.2,-115);for(let x=-70;x<=70;x+=35)prop(new THREE.BoxGeometry(18,12,18),glass,x,6,-115);
 }else if(cfg.theme==="studio"){ // ENGINEER: huge soundstage campus, recording towers, speaker stacks, control booths and rigging.
  const soundWall=stageMat(0x222c3c,.7,.25),speaker=stageMat(0x080d15,.45,.35);
  for(const x of [-300,-220,-140,140,220,300]){prop(new THREE.BoxGeometry(58,34,48),soundWall,x,17,-155);prop(new THREE.BoxGeometry(48,4,38),biomeGlow,x,35,-155);for(let k=-2;k<=2;k++)prop(new THREE.CylinderGeometry(4,4,4,12),speaker,x+k*10,8,-129);}
  for(const x of [-280,-180,180,280]){prop(new THREE.BoxGeometry(48,26,36),speaker,x,13,145);for(let y=5;y<=22;y+=8)prop(new THREE.BoxGeometry(36,1,2),biomeGlow,x,y,164);}
  for(let x=-320;x<=320;x+=80){prop(new THREE.CylinderGeometry(2,2,42,8),steel,x,21,0);prop(new THREE.BoxGeometry(65,1,2),biomeGlow,x,42,0);}
 }else if(cfg.theme==="roach"){ // ROACH: infested underground cavern land with tunnel mouths, nest mounds, egg clusters and webs.
  const nest=stageMat(0x42351d),egg=stageMat(0x9dbd43,.5),web=stageMat(0x7e8866,.9);
  for(const x of [-320,-240,-160,160,240,320]){prop(new THREE.ConeGeometry(34,28,8),biomeRock,x,14,-190);prop(new THREE.BoxGeometry(28,18,3),dark,x,9,-170);prop(new THREE.ConeGeometry(30,22,8),nest,x,11,190);for(let k=-2;k<=2;k++)prop(new THREE.SphereGeometry(5,10,8),egg,x+k*8,5,210);}
  for(const x of [-280,-140,140,280]){prop(new THREE.TorusGeometry(22,3,8,16),web,x,16,0);prop(new THREE.CylinderGeometry(4,8,30,8),dark,x,15,0);for(let k=0;k<6;k++)prop(new THREE.SphereGeometry(3,8,6),egg,x+(k-3)*7,4,30);}
 }else if(cfg.theme==="alien"){ // ALIEN: offworld terrain, crystal spires, crater basins, reactor pylons and strange flora.
  const crystal=stageMat(0x2a777c,.22,.65,cfg.accent),soil=stageMat(0x152b32,.9);
  for(let x=-320;x<=320;x+=48)for(const z of [-210,210]){prop(new THREE.ConeGeometry(18+(x%3)*2,38+(Math.abs(x)%4)*8,6),crystal,x,22,z);prop(new THREE.ConeGeometry(8,24,6),biomeGlow,x+8,14,z+4);}
  for(const x of [-280,-180,180,280]){prop(new THREE.CylinderGeometry(28,38,4,12),soil,x,2,0);prop(new THREE.CylinderGeometry(8,12,34,8),crystal,x,18,0);prop(new THREE.TorusGeometry(18,1.5,8,24),biomeGlow,x,30,0);}
  for(let x=-300;x<=300;x+=75){prop(new THREE.CylinderGeometry(3,5,18,8),crystal,x,9,120);prop(new THREE.SphereGeometry(6,12,8),biomeGlow,x,20,120);}
 }else if(cfg.theme==="castle"){ // BLACK KNIGHT: medieval kingdom, outer battlements, keeps, towers, courtyard and dark fortress walls.
  for(const z of [-215,215]){prop(new THREE.BoxGeometry(700,24,14),biomeRock,0,12,z);for(let x=-330;x<=330;x+=22)prop(new THREE.BoxGeometry(8,7,8),biomeRock,x,27,z);}
  for(const x of [-310,-230,-150,150,230,310])for(const z of [-185,185]){prop(new THREE.BoxGeometry(38,48,38),biomeRock,x,24,z);prop(new THREE.ConeGeometry(28,22,6),dark,x,59,z);prop(new THREE.BoxGeometry(22,3,1),biomeGlow,x,34,z+19.5);}
  for(const x of [-270,-135,135,270]){prop(new THREE.BoxGeometry(48,26,40),dark,x,13,115);prop(new THREE.BoxGeometry(42,3,34),biomeGlow,x,27,115);prop(new THREE.BoxGeometry(14,22,3),biomeRock,x,11,94);}
 }else if(cfg.theme==="urbanBlue"||cfg.theme==="urbanRed"){ // CREW BOSSES: huge matching street-block lands with row houses, corner shops, alleys and rooftops.
  const streetBrick=stageMat(cfg.wall,.9),shop=stageMat(cfg.accent,.65,.15);
  for(let x=-320;x<=320;x+=64)for(const z of [-205,205]){const h=16+(Math.abs(x/64)%3)*7;prop(new THREE.BoxGeometry(48,h,42),streetBrick,x,h/2,z);prop(new THREE.BoxGeometry(44,2,38),shop,x,h+1,z);for(let k=-2;k<=2;k++)prop(new THREE.BoxGeometry(5,4,.3),biomeGlow,x+k*8,5,z+21.3);}
  for(const x of [-280,-180,180,280]){prop(new THREE.BoxGeometry(42,22,36),shop,x,11,115);prop(new THREE.BoxGeometry(38,3,30),biomeGlow,x,23,115);prop(new THREE.BoxGeometry(10,16,2),dark,x,8,96);}
 }else{ // General fallback is a bespoke faction fortress/settlement, never a blank common arena.
  for(const x of [-300,-200,200,300]){prop(new THREE.BoxGeometry(48,24,42),biomeRock,x,12,190);prop(new THREE.BoxGeometry(42,3,36),biomeGlow,x,25,190);prop(new THREE.BoxGeometry(12,18,3),dark,x,9,168);}
 }
 // FACTION COMBAT PROGRESSION TERRITORIES:
 // Each district is laid out as a connected route: Minion Land -> General Land
 // -> Pre-Boss Land -> Boss Land. The faction theme/accent carries through each gate.
 const territoryRoad=stageMat(0x303944,.8),territoryGate=stageMat(cfg.wall,.65,.25),territoryAccent=stageMat(cfg.accent,.25,.5,cfg.accent);
 for(const z of [-560,-260,80,390,650])prop(new THREE.BoxGeometry(1900,.22,22),territoryRoad,0,.12,z);
 const territorySign=(label,z)=>{
  const cv=document.createElement("canvas");cv.width=1024;cv.height=192;const cx=cv.getContext("2d");
  cx.fillStyle="#07111ef2";cx.fillRect(0,0,1024,192);cx.strokeStyle="#"+cfg.accent.toString(16).padStart(6,"0");cx.lineWidth=12;cx.strokeRect(8,8,1008,176);
  cx.fillStyle="#ffffff";cx.font="900 66px Arial";cx.textAlign="center";cx.textBaseline="middle";cx.fillText(label,512,96);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const board=new THREE.Mesh(new THREE.PlaneGeometry(78,14),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));
  board.position.set(0,34,z);group.add(board);
  prop(new THREE.BoxGeometry(5,28,5),territoryGate,-42,14,z);
  prop(new THREE.BoxGeometry(5,28,5),territoryGate,42,14,z);
  prop(new THREE.BoxGeometry(92,5,8),territoryAccent,0,29,z);
  for(const x of [-42,42]){prop(new THREE.BoxGeometry(10,3,10),territoryAccent,x,31,z);prop(new THREE.ConeGeometry(7,10,6),territoryGate,x,37,z);}
 };
 territorySign("MINION LANDS • ENEMY SETTLEMENTS",-500);
 territorySign("GENERAL LANDS • FORTIFIED COMMAND",-190);
 territorySign("PRE-BOSS LANDS • ELITE GUARD",-20+260);
 territorySign("BOSS LANDS • FINAL FORTRESS",560);
 // Side lanes, themed checkpoints, and faction-colored route beacons lead players
 // deeper through the expanded district rather than dropping them at the boss.
 for(const z of [-500,-190,240,560])for(const x of [-760,-520,520,760]){
  prop(new THREE.BoxGeometry(12,34,12),territoryGate,x,17,z);
  prop(new THREE.SphereGeometry(8,10,8),territoryAccent,x,38,z);
 }
 for(const z of [-420,-80,330,650])for(const x of [-900,900]){
  prop(new THREE.BoxGeometry(24,52,24),biomeRock,x,26,z);
  prop(new THREE.ConeGeometry(18,22,6),territoryAccent,x,63,z);
 }
 const titleCanvas=document.createElement("canvas");titleCanvas.width=1024;titleCanvas.height=128;const ctx=titleCanvas.getContext("2d");ctx.fillStyle="#07111ee8";ctx.fillRect(0,0,1024,128);ctx.strokeStyle="#"+cfg.accent.toString(16).padStart(6,"0");ctx.lineWidth=8;ctx.strokeRect(5,5,1014,118);ctx.fillStyle="#fff";ctx.font="bold 36px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(cfg.name,512,64);const texture=new THREE.CanvasTexture(titleCanvas);texture.colorSpace=THREE.SRGBColorSpace;const label=new THREE.Mesh(new THREE.PlaneGeometry(34,4.2),new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide}));label.position.set(0,17,-55);group.add(label);
 // Three fortified checkpoints span each faction world; visual gate sets disappear when their tier is cleared.
 const gateMat=stageMat(cfg.accent,.32,.62,cfg.accent),gateWall=stageMat(cfg.wall,.84,.18);group.userData.zoneGateSets=[];
 zoneGateZ.forEach((z,i)=>{const set=[];const wall=new THREE.Mesh(new THREE.BoxGeometry(2200,22,3),gateWall);wall.position.set(0,11,z);group.add(wall);set.push(wall);const portal=new THREE.Mesh(new THREE.BoxGeometry(74,13,4),gateMat);portal.position.set(0,6.5,z-2.2);group.add(portal);set.push(portal);for(const x of [-44,44]){const tower=new THREE.Mesh(new THREE.BoxGeometry(12,30,12),gateWall);tower.position.set(x,15,z);group.add(tower);set.push(tower);const crest=new THREE.Mesh(new THREE.BoxGeometry(14,2,14),gateMat);crest.position.set(x,31,z);group.add(crest);set.push(crest);}const banner=new THREE.Mesh(new THREE.BoxGeometry(26,4,.8),gateMat);banner.position.set(0,19,z-3);group.add(banner);set.push(banner);group.userData.zoneGateSets.push(set);});
 buildLivingWorld(THREE,group,cfg,mobilePerformanceMode);
 scene.add(group);group.visible=false;return group;
}
function ensureBossStage(index){if(index<0||index>=bossStages.length)return null;if(!stageGroups[index])stageGroups[index]=buildBossStage(bossStages[index]);return stageGroups[index];}
let activeStage=-3,stageHalfX=5.5,stageHalfZ=4.5,warmupActive=true,warmupStartedAt=0,groundLockUntil=0;
const COMPANION_UNLOCK_SAVE="shooterland_boss_companion_unlocks_v1";
let unlockedBossCompanions=new Set();try{unlockedBossCompanions=new Set(JSON.parse(localStorage.getItem(COMPANION_UNLOCK_SAVE)||"[]"));}catch(e){unlockedBossCompanions=new Set();}
function companionUnlocked(index){return index>=0&&index<droneCatalog.length;} // All companions stay selectable for free testing in the machine.
// GAME-WIDE COMBAT PERF: cache kill-point canvas textures and SpriteMaterials by reward/boss style.
const killPointTextureCache=new Map(),killPointMaterialCache=new Map();
function showEnemyKillPoints(enemy){
 const u=enemy.userData,value=u.rewardMultiplier||(u.boss?100:2),cacheKey=(u.boss?"boss":"minion")+":"+value;
 // Billboard sprite stays facing the player's camera and reads clearly on a phone.
 let tex=killPointTextureCache.get(cacheKey);
 if(!tex){const cv=document.createElement("canvas");cv.width=512;cv.height=256;const ctx=cv.getContext("2d");
 ctx.clearRect(0,0,512,256);
 ctx.shadowColor=u.boss?"#ffbd32":"#20e85e";ctx.shadowBlur=32;
 ctx.fillStyle="rgba(3,12,25,.94)";ctx.beginPath();ctx.roundRect(24,24,464,208,42);ctx.fill();
 ctx.shadowBlur=0;ctx.lineWidth=12;ctx.strokeStyle=u.boss?"#ffce48":"#55ff91";ctx.stroke();
 ctx.font="bold 36px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#ffffff";ctx.fillText("KILL POINTS",256,78);
 ctx.font="900 112px Arial";ctx.lineWidth=14;ctx.strokeStyle="#06101b";ctx.strokeText(value+"x",256,169);
 ctx.fillStyle=u.boss?"#ffe36c":"#d8ffe6";ctx.shadowColor=u.boss?"#ffb52e":"#31ff86";ctx.shadowBlur=22;ctx.fillText(value+"x",256,169);ctx.shadowBlur=0;
 tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;killPointTextureCache.set(cacheKey,tex);}
 let markerMaterial=killPointMaterialCache.get(cacheKey);
 if(!markerMaterial){markerMaterial=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});killPointMaterialCache.set(cacheKey,markerMaterial);}
 const marker=new THREE.Sprite(markerMaterial);
 marker.scale.set(u.boss?4.6:3.15,u.boss?2.3:1.58,1);
 marker.position.set(enemy.position.x,u.boss?11.3:Math.max(3.25,2.9*(enemy.scale?.y||1)),enemy.position.z);
 scene.add(marker);fx.push({obj:marker,life:.25,velocity:new THREE.Vector3(0,1.05,0),pointMarker:true});
}
let comboKillCount=0,comboLastKillAt=0;
function registerEnemyComboKill(now=performance.now()){comboKillCount++;comboLastKillAt=now;const hud=document.querySelector("#comboMultiplier");if(hud){hud.textContent="COMBO ×"+comboKillCount;hud.classList.add("combo-active");hud.classList.toggle("combo-yellow",comboKillCount>=40&&comboKillCount<70);hud.classList.toggle("combo-green",comboKillCount>=70&&comboKillCount<100);hud.classList.toggle("combo-red-flash",comboKillCount>=100);}}
function updateComboMultiplier(now){if(comboKillCount>0&&now-comboLastKillAt>=3000){comboKillCount=0;comboLastKillAt=0;const hud=document.querySelector("#comboMultiplier");if(hud){hud.classList.remove("combo-active","combo-yellow","combo-green","combo-red-flash");hud.textContent="";}}}
// Shared geometries keep repeated kill bursts from allocating fresh GPU geometry every death.
const middleKillFlashGeometry=new THREE.SphereGeometry(1.25,14,10),middleKillRingGeometry=new THREE.TorusGeometry(1.05,.12,8,20),middleKillSparkGeometry=new THREE.SphereGeometry(1,7,5);
function showMiddleMinionExplosion(enemy){const u=enemy.userData;if(u.boss||u.minionIndex!==2)return;const center=enemy.position.clone().add(new THREE.Vector3(0,1.15*(enemy.scale?.y||1),0));const flash=new THREE.Mesh(middleKillFlashGeometry,new THREE.MeshBasicMaterial({color:0xff8b24,emissive:0xff3b08,transparent:true,opacity:.92,depthWrite:false}));flash.position.copy(center);scene.add(flash);fx.push({obj:flash,life:.22,velocity:new THREE.Vector3(0,.25,0),sharedGeometry:true});const ring=new THREE.Mesh(middleKillRingGeometry,new THREE.MeshBasicMaterial({color:0xffd45a,emissive:0xff8b20,transparent:true,opacity:.9,depthWrite:false}));ring.position.copy(center);ring.rotation.x=Math.PI/2;scene.add(ring);fx.push({obj:ring,life:.38,velocity:new THREE.Vector3(0,.15,0),explosionRing:true,sharedGeometry:true});for(let n=0;n<6;n++){const a=Math.random()*Math.PI*2,up=.2+Math.random()*1.7,speed=3.2+Math.random()*5.2,radius=.075+Math.random()*.06;const spark=new THREE.Mesh(middleKillSparkGeometry,new THREE.MeshBasicMaterial({color:[0xff3d1a,0xff9a24,0xffe56a][n%3],emissive:0xff5a12}));spark.scale.setScalar(radius);spark.position.copy(center);scene.add(spark);fx.push({obj:spark,life:.35+Math.random()*.25,velocity:new THREE.Vector3(Math.cos(a)*speed,up*speed*.48,Math.sin(a)*speed),sharedGeometry:true})}}
function registerBossCompanionUnlock(enemy){const rosterIndex=enemy?.userData?.rosterIndex;if(activeStage<0||!enemy?.userData?.boss||bossStages[activeStage]?.roster!==rosterIndex)return;const companion=droneCatalog[activeStage+1];if(!companion||unlockedBossCompanions.has(companion.id))return;unlockedBossCompanions.add(companion.id);try{localStorage.setItem(COMPANION_UNLOCK_SAVE,JSON.stringify([...unlockedBossCompanions]));}catch(e){}if(hint)hint.textContent="BOSS DEFEATED! UNLOCKED COMPANION: "+companion.name+" · now available in the Drone Builder.";}
const phonePanel=document.querySelector("#phonePanel"),phoneMapList=document.querySelector("#phoneMapList"),hint=document.querySelector("#hint");
const bossDirectionHud=document.createElement("div");bossDirectionHud.id="bossDirectionHud";bossDirectionHud.innerHTML='<div class="boss-direction-label">BOSS DIRECTION</div><div class="boss-direction-arrow">▲</div><div class="boss-direction-distance"></div>';Object.assign(bossDirectionHud.style,{position:"fixed",top:"max(12px,env(safe-area-inset-top))",left:"50%",transform:"translateX(-50%)",zIndex:"1200",display:"none",minWidth:"112px",padding:"7px 14px 8px",border:"1px solid rgba(95,220,255,.65)",borderRadius:"14px",background:"rgba(5,15,25,.82)",boxShadow:"0 0 18px rgba(20,170,230,.22)",color:"#d9f8ff",textAlign:"center",fontFamily:"system-ui,sans-serif",pointerEvents:"none",backdropFilter:"blur(6px)"});const bossDirectionLabel=bossDirectionHud.querySelector(".boss-direction-label"),bossDirectionArrow=bossDirectionHud.querySelector(".boss-direction-arrow"),bossDirectionDistance=bossDirectionHud.querySelector(".boss-direction-distance");bossDirectionLabel.style.cssText="font-size:10px;letter-spacing:2px;font-weight:800";bossDirectionArrow.style.cssText="font-size:34px;line-height:36px;color:#52ddff;text-shadow:0 0 12px #16a9e8;display:block;transform-origin:center";bossDirectionDistance.style.cssText="font-size:10px;opacity:.82;letter-spacing:1px";document.body.appendChild(bossDirectionHud);

function teleportToStage(index){
 if(warmupActive)return;
 warmupRoom.visible=false;
 const isRange=index===-1,isEnemyTest=index===-4,isMetroCity=index===-5,isPersonalHQ=index===-6;
 if(isMetroCity)ensureMetroCity();if(isPersonalHQ)ensurePersonalHQ();if(index>=0)ensureBossStage(index);

 activeStage=index;applyMapAtmosphere(index);
 // Metro City is neutral: never construct faction rosters there.
 if(isEnemyTest||index>=0)buildEnemyRosterModels();
 arenaBase.visible=isRange;enemyTestRoom.visible=isEnemyTest;player.visible=true;skyGroup.visible=!isEnemyTest&&!isPersonalHQ;stageGroups.forEach((g,i)=>{if(g)g.visible=i===index;});if(metroCityGroup)metroCityGroup.visible=isMetroCity;if(personalHQGroup)personalHQGroup.visible=isPersonalHQ;machineObjects.forEach(m=>m.visible=(isRange&&m.userData.stationId!=="enemySpawner")||(isEnemyTest&&m.userData.stationId==="enemySpawner"));
 const factionRoster=index>=0?bossStages[index].roster:-1;armyLineupGroups.forEach(group=>group.forEach(e=>e.visible=index>=0&&e.userData.rosterIndex===factionRoster));
 rosterGroups.forEach((group,i)=>{group.forEach(e=>e.visible=!isEnemyTest&&index>=0&&i===bossStages[index].roster);if(isRange||isEnemyTest){group.forEach(e=>e.position.copy(e.userData.homePos));}});
 if(index>=0)setupFactionZones(index);
 stageHalfX=isRange||isEnemyTest?145:(isMetroCity?520:isPersonalHQ?110:1140);stageHalfZ=isRange||isEnemyTest?135:(isMetroCity?520:isPersonalHQ?110:780);player.position.set(0,0,isRange||isEnemyTest?0:(isMetroCity?42:isPersonalHQ?70:720));player.position.y=0;player.visible=true;player.traverse(o=>{o.visible=true;});player.rotation.set(0,0,0);body.rotation.set(0,0,0);leftLeg.rotation.set(0,0,0);rightLeg.rotation.set(0,0,0);leftBoot.rotation.set(0,0,0);rightBoot.rotation.set(0,0,0);leftArm.rotation.set(1,0,0);rightArm.rotation.set(1,0,0);dodgeTime=0;movementBlend=0;walkPhase=0;groundLockUntil=performance.now()+1400;ufoEscapeActive=false;setSkyBeam(false);if(isRange)placePowerLineup();else powerPickupObjects.forEach(g=>g.visible=false);yaw=0;cameraPitch=0;cameraMoveX=cameraMoveY=0;moveX=moveY=0;resetMove();if(isRange){hint.textContent="REPOSITORY: ShooterLand · SHOOTING TEST RANGE";}else if(isPersonalHQ){hint.textContent="REPOSITORY: ShooterLand · PERSONAL REACTOR HEADQUARTERS";}else if(isEnemyTest){hint.textContent="REPOSITORY: ShooterLand · ENEMY TEST ROOM · 11 BOSSES + 55 MINIONS";}else if(isMetroCity){hint.textContent="REPOSITORY: ShooterLand · METRO CITY · NEUTRAL COMMERCIAL HUB";}else{hint.textContent="REPOSITORY: ShooterLand · "+bossStages[index].name+" · 3-ZONE INVASION · OUTER → GENERAL → BOSS FORTRESS";}phonePanel.hidden=true;const hqPanel=document.querySelector('#hqPanel');if(hqPanel)hqPanel.hidden=!isPersonalHQ;updatePersonalReactor();
}
phoneMapList.innerHTML='<button class="mapReturn" data-stage="-3">LOADING ROOM</button><button class="mapReturn" data-stage="-6">MY PERSONAL REACTOR HQ</button><button class="mapReturn" data-stage="-5">METRO CITY · CITY HUB</button><button class="mapReturn" data-stage="-1">RETURN TO SHOOTING TEST MAP / DEV ROOM</button><button class="bossMapButton" data-stage="-4">ENEMY TEST ROOM · 11 BOSSES + 55 MINIONS</button>'+bossStages.map((s,i)=>'<button class="bossMapButton" data-stage="'+i+'">'+String(i+1).padStart(2,"0")+' · '+s.boss+'</button>').join("");
/* Lazy Master Map load UI: let Safari paint the loading state before constructing the large world. */
document.querySelector('#reactorUpgrade')?.addEventListener('click',upgradePersonalReactor);document.querySelector('#hqClose')?.addEventListener('click',()=>{const p=document.querySelector('#hqPanel');if(p)p.hidden=true;});
phoneMapList.addEventListener("click",e=>{const b=e.target.closest("button[data-stage]");if(!b)return;const index=Number(b.dataset.stage);if(index===-6){teleportToStage(-6);return;}if(index===-3){warmupActive=false;gunFlashlight.visible=false;renderer.shadowMap.enabled=!mobilePerformanceMode;setSkyBeam(false);player.position.y=0;warmupHud.classList.add("warmup-done");setTimeout(()=>warmupHud.remove(),420);warmupRoom.visible=true;arenaBase.visible=false;skyGroup.visible=false;if(metroCityGroup)metroCityGroup.visible=false;if(personalHQGroup)personalHQGroup.visible=false;stageGroups.forEach(g=>{if(g)g.visible=false;});machineObjects.forEach(m=>m.visible=false);rosterGroups.forEach(group=>group.forEach(enemy=>enemy.visible=false));armyLineupGroups.forEach(group=>group.forEach(enemy=>enemy.visible=false));powerPickupObjects.forEach(g=>g.visible=false);activeStage=-3;stageHalfX=58;stageHalfZ=58;player.position.set(0,0,0);yaw=0;cameraPitch=0;moveX=moveY=0;cameraMoveX=cameraMoveY=0;resetMove();camera.position.set(0,4.6,8.2);camera.lookAt(0,1.5,0);hint.textContent="REPOSITORY: ShooterLand · LOADING ROOM";phonePanel.hidden=true;const hqPanel=document.querySelector("#hqPanel");if(hqPanel)hqPanel.hidden=true;return;}teleportToStage(index);});
/* Master Map uses the shared grounded controller; temporary creative flight controls removed. */

const mat=(color,roughness=.7)=>new THREE.MeshStandardMaterial({color,roughness});
const skin=mat(0xb68b6a),shirt=mat(0x080808,.78),pants=mat(0x111820),boots=mat(0x090d12),gunDark=mat(0x080c10,.45),gold=mat(0xb58a35,.4);
const player=new THREE.Group();player.position.set(0,0,0);scene.add(player);
// PLAYER SKY SPOTLIGHT: visible overhead beam and a ground pool that track the player.
const playerSpotBeam=new THREE.Mesh(new THREE.ConeGeometry(5.2,40,32,1,true),new THREE.MeshBasicMaterial({color:0x1688ff,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
playerSpotBeam.position.y=20;playerSpotBeam.renderOrder=2;playerSpotBeam.visible=false;scene.add(playerSpotBeam);
const playerSpotCore=new THREE.Mesh(new THREE.ConeGeometry(2.3,40,24,1,true),new THREE.MeshBasicMaterial({color:0x4aa5ff,transparent:true,opacity:.085,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
playerSpotCore.position.y=20;playerSpotCore.renderOrder=3;playerSpotCore.visible=false;scene.add(playerSpotCore);
const playerSpotPool=new THREE.Mesh(new THREE.CircleGeometry(2.6,40),new THREE.MeshBasicMaterial({color:0x2e8cff,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending}));
playerSpotPool.rotation.x=-Math.PI/2;playerSpotPool.position.y=.035;playerSpotPool.visible=false;scene.add(playerSpotPool);
const playerSpotLight=new THREE.SpotLight(0x258bff,110,70,.23,.72,1.25);playerSpotLight.position.set(0,40,0);playerSpotLight.target=player;playerSpotLight.castShadow=false;playerSpotLight.visible=false;scene.add(playerSpotLight);
let ufoEscapeActive=false,ufoEscapeStartedAt=0;
function setSkyBeam(active){playerSpotBeam.visible=active;playerSpotCore.visible=active;playerSpotPool.visible=active;playerSpotLight.visible=active;}

/* SHOOTERLAND TEST ROOM POWER-UP LINEUP — staggered collectible tests. */
const powerDefs=[
{id:"2x",label:"2X",name:"DOUBLE POWER",duration:60,color:0xffc72c,damage:2,speed:1.2,fire:false,god:false,insta:false,drone:false,slow:false},
{id:"skull",label:"💀",name:"INSTA-KILL",duration:60,color:0xf4f4f4,damage:1,speed:1,fire:false,god:false,insta:true,drone:false,slow:false},
{id:"gift",label:"🎁",name:"RANDOM POWER",duration:60,color:0xff65c8,damage:1,speed:1,fire:false,god:false,insta:false,drone:false,slow:false},
{id:"fire",label:"🔥",name:"FIRE BULLETS",duration:60,color:0xff6a19,damage:1.7,speed:1,fire:true,god:false,insta:false,drone:false,slow:false},
{id:"eyes",label:"👀",name:"GOD MODE",duration:60,color:0x59d9ff,damage:1,speed:1,fire:false,god:true,insta:false,drone:false,slow:false},
{id:"clown",label:"🤡",name:"SLOW CURSE",duration:30,color:0xff42b5,damage:1,speed:.32,fire:false,god:false,insta:false,drone:false,slow:true},
{id:"medic",label:"⛑️",name:"DRONE AIM ASSIST",duration:60,color:0x7bffb3,damage:1,speed:1,fire:false,god:false,insta:false,drone:true,slow:false},
{id:"ufo",label:"🛸",name:"UFO ESCAPE",duration:0,color:0x83eaff,damage:1,speed:1,fire:false,god:false,insta:false,drone:false,slow:false}
];
const powerPickupObjects=[];
const powerState={damage:1,speed:1,fire:false,god:false,insta:false,drone:false,slow:false,untils:{},lastDroneShot:0};
const powerHud=document.createElement("div");powerHud.id="powerupStatusHud";document.body.appendChild(powerHud);
const powerStyle=document.createElement("style");powerStyle.textContent="#powerupStatusHud{position:fixed;z-index:130;left:max(18px,env(safe-area-inset-left));bottom:calc(max(20px,env(safe-area-inset-bottom)) + 178px);display:flex;flex-direction:row;flex-wrap:wrap;align-items:flex-end;gap:3px;width:156px;max-width:44vw;pointer-events:none;font:bold 8px Arial;letter-spacing:.2px}#powerupStatusHud .powerStatus{width:30px;height:30px;padding:2px 1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:1px solid var(--pc);border-radius:5px;background:#07111cf2;color:var(--pc);box-shadow:0 0 7px #000b;backdrop-filter:blur(3px)}#powerupStatusHud .powerStatus b{display:block;font-size:12px;line-height:13px;text-align:center}#powerupStatusHud .powerStatus span{font-size:6px;line-height:7px;color:white;white-space:nowrap}";document.head.appendChild(powerStyle);
function createPowerPickup(def,index){const g=new THREE.Group();const material=new THREE.MeshStandardMaterial({color:def.color,emissive:def.color,emissiveIntensity:1.8,metalness:.4,roughness:.2});const core=new THREE.Mesh(def.id==="2x"||def.id==="skull"?new THREE.BoxGeometry(.86,.86,.86):new THREE.OctahedronGeometry(.68),material);g.add(core);const halo=new THREE.Mesh(new THREE.TorusGeometry(.92,.055,8,32),new THREE.MeshBasicMaterial({color:def.color,transparent:true,opacity:.9}));halo.rotation.x=Math.PI/2;g.add(halo);const canvas=document.createElement("canvas");canvas.width=256;canvas.height=128;const ctx=canvas.getContext("2d");ctx.font="bold 92px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff";ctx.shadowColor="#"+def.color.toString(16).padStart(6,"0");ctx.shadowBlur=24;ctx.fillText(def.label,128,64);const tex=new THREE.CanvasTexture(canvas);const label=new THREE.Mesh(new THREE.PlaneGeometry(1.95,.98),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false}));label.position.y=1.28;g.add(label);const light=new THREE.PointLight(def.color,2.1,6);light.position.y=.6;g.add(light);g.userData={powerId:def.id,index,core,halo};scene.add(g);powerPickupObjects.push(g);}
powerDefs.forEach(createPowerPickup);
let powerPickupRespawnAt=0;
function placePowerLineup(){powerPickupObjects.forEach((g,i)=>{g.position.set(-35+i*10,.72,145);g.visible=true;});powerPickupRespawnAt=0;}
function powerActive(id,now=performance.now()){return (powerState.untils[id]||0)>now;}
function grantPower(def,now=performance.now()){powerState.untils[def.id]=Math.max(powerState.untils[def.id]||0,now+def.duration*1000);}
function updatePowerState(now=performance.now()){powerState.damage=1;powerState.speed=1;powerState.fire=false;powerState.god=false;powerState.insta=false;powerState.drone=false;powerState.slow=false;for(const def of powerDefs){if(!powerActive(def.id,now))continue;powerState.damage*=def.damage||1;powerState.speed*=def.speed||1;powerState.fire=powerState.fire||!!def.fire;powerState.god=powerState.god||!!def.god;powerState.insta=powerState.insta||!!def.insta;powerState.drone=powerState.drone||!!def.drone;powerState.slow=powerState.slow||!!def.slow;}}
function pickupPower(id,now){const def=powerDefs.find(d=>d.id===id);if(!def)return;if(id==="ufo"){ufoEscapeActive=true;ufoEscapeStartedAt=now;setSkyBeam(true);return;}if(id==="gift"){const pool=powerDefs.filter(d=>d.id!=="gift"&&d.id!=="ufo");grantPower(pool[Math.floor(Math.random()*pool.length)],now);}else grantPower(def,now);}
function updatePowerHud(now){powerHud.innerHTML=powerDefs.filter(d=>powerActive(d.id,now)).map(d=>{const left=Math.ceil((powerState.untils[d.id]-now)/1000);return '<div class="powerStatus" title="'+d.name+'" style="--pc:#'+d.color.toString(16).padStart(6,"0")+'"><b>'+d.label+'</b><span>'+left+'s</span></div>'}).join("");}
powerPickupObjects.forEach(g=>g.visible=false);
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
const shirtDetail=mat(0xd5dce1,.58),stitchMat=mat(0x9aa7b0,.72),beltMat=mat(0x242a30,.42,.18);part(player,new THREE.TorusGeometry(.115,.025,6,16),shirtDetail,[0,1.76,-.19]).rotation.x=Math.PI/2;part(player,new THREE.BoxGeometry(.66,.07,.12),beltMat,[0,.91,.015]);part(player,new THREE.BoxGeometry(.12,.09,.04),gold,[0,.91,-.07]);part(player,new THREE.BoxGeometry(.16,.035,.04),stitchMat,[-.23,1.42,-.25]);part(player,new THREE.BoxGeometry(.16,.035,.04),stitchMat,[.23,1.42,-.25]);const hoodieTrim=mat(0x080808,.72);const leftArm=new THREE.Group(),rightArm=new THREE.Group();leftArm.position.set(-.36,1.72,0);rightArm.position.set(.36,1.72,0);player.add(leftArm,rightArm);
part(leftArm,new THREE.CapsuleGeometry(.105,.48,5,10),shirt,[0,-.25,0]);part(leftArm,new THREE.SphereGeometry(.11,12,10),skin,[0,-.51,-.02]);part(leftArm,new THREE.CylinderGeometry(.108,.108,.065,12),hoodieTrim,[0,-.44,0]);
part(rightArm,new THREE.CapsuleGeometry(.105,.48,5,10),shirt,[0,-.25,0]);part(rightArm,new THREE.SphereGeometry(.11,12,10),skin,[0,-.51,-.02]);part(rightArm,new THREE.CylinderGeometry(.108,.108,.065,12),hoodieTrim,[0,-.44,0]);
// White pullover hoodie details: raised hood, front pouch, and light-gray drawstrings.
const hoodieSeam=mat(0xc9cdd1,.82);
// Fully enclosed white hoodie hood: opaque all-around shell hides the player's head from every camera angle.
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
{id:'tycoon',name:'Golden Eagle',color:0xffc928,shape:'eagle',idle:'Gold swoop strike'},
{id:'witch',name:'Black Cat',color:0xb86cff,shape:'cat',idle:'Purple paw swipe'},
{id:'dragon',name:'Fire Lizard',color:0xff5428,shape:'lizard',idle:'Short fiery bite'},
{id:'werewolf',name:'Moon Wolf',color:0x9bdcff,shape:'wolf',idle:'Moonlit close-range pounce'},
{id:'engineer',name:'Robot Owl',color:0x38e6ff,shape:'owl',idle:'Bright sonic peck'},
{id:'chef',name:'Chef Bear',color:0xffd45b,shape:'bear',idle:'Heavy paw swipe'},
{id:'roach',name:'Giant Spider',color:0x83d448,shape:'spider',idle:'Green short-range bite'},
{id:'crip',name:'Blue Panther',color:0x398cff,shape:'panther',idle:'Fast blue claw swipe'},
{id:'blood',name:'Red Fox',color:0xff354b,shape:'fox',idle:'Red quick bite'},
{id:'alien',name:'Alien Shark',color:0x70ffcc,shape:'shark',idle:'Alien short-range snap'},
{id:'knight',name:'Shadow Raven',color:0x9aa6b5,shape:'raven',idle:'Dark beak strike'},
{id:'dog',name:'Companion Dog',color:0xffb66b,shape:'dog',idle:'Quick close-range bite and chasing attack'}
];
let equippedDrone=11,companionLaunched=false,companionLaunchUntil=0,companionCooldownUntil=0,companionRecallStarted=0;
const droneExtras=[];
function addDroneShape(index,shape,color){const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color,metalness:.55,roughness:.28,emissive:color,emissiveIntensity:.12});const core=(geo,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m};if(['eagle','cat','lizard','wolf','owl','bear','spider','panther','fox','shark','raven','dog'].includes(shape)){const body=core(new THREE.SphereGeometry(shape==='bear'?.15:.12,12,8),0,0,0);body.scale.set(shape==='shark'?1.65:1.25,.82,1.45);core(new THREE.SphereGeometry(.085,10,8),0,.055,-.13);if(shape==='eagle'||shape==='owl'||shape==='raven'){for(const side of [-1,1]){const wing=core(new THREE.ConeGeometry(.1,.26,5),side*.15,.02,.02);wing.rotation.z=side*1.15;core(new THREE.SphereGeometry(.035,8,6),side*.055,.085,-.19)}}else if(shape==='cat'||shape==='fox'||shape==='wolf'||shape==='bear'||shape==='dog'){for(const side of [-1,1]){const ear=core(new THREE.ConeGeometry(.045,.12,5),side*.065,.13,-.08);ear.rotation.z=side*.2;core(new THREE.CylinderGeometry(.018,.018,.13,5),side*.07,-.09,.04).rotation.z=side*.12}}else if(shape==='spider'){for(let side of [-1,1])for(let k=0;k<4;k++){const leg=core(new THREE.CylinderGeometry(.012,.012,.17,5),side*(.09+k*.025),-.015,.03+k*.055);leg.rotation.z=side*(.45+k*.22)}}else if(shape==='lizard'||shape==='shark'){const tail=core(new THREE.ConeGeometry(.055,.22,5),0,0,.18);tail.rotation.x=Math.PI/2;const snout=core(new THREE.ConeGeometry(.065,.16,5),0,.015,-.22);snout.rotation.x=-Math.PI/2}core(new THREE.SphereGeometry(.025,8,6),-.04,.04,-.18);core(new THREE.SphereGeometry(.025,8,6),.04,.04,-.18);}if(shape==='crystal'){core(new THREE.OctahedronGeometry(.13));core(new THREE.OctahedronGeometry(.065),.14,.02,0)}else if(shape==='dragon'){core(new THREE.ConeGeometry(.1,.25,6)).rotation.x=Math.PI/2;core(new THREE.ConeGeometry(.07,.17,5),-.12,.07,0).rotation.z=Math.PI/2;core(new THREE.ConeGeometry(.07,.17,5),.12,.07,0).rotation.z=-Math.PI/2}else if(shape==='moon'){core(new THREE.TorusGeometry(.16,.025,8,20));core(new THREE.SphereGeometry(.09,12,10))}else if(shape==='speaker'){core(new THREE.BoxGeometry(.24,.24,.13));core(new THREE.CylinderGeometry(.065,.065,.025,16),0,0,.08).rotation.x=Math.PI/2}else if(shape==='spatula'){core(new THREE.BoxGeometry(.055,.24,.04),0,-.02,0);core(new THREE.BoxGeometry(.17,.11,.035),0,.14,0)}else if(shape==='bug'){core(new THREE.SphereGeometry(.12,12,8));for(let k=-1;k<=1;k++)core(new THREE.CylinderGeometry(.012,.012,.18,6),k*.12,-.06,.04).rotation.z=k*.5}else if(shape==='ufo'){core(new THREE.CylinderGeometry(.19,.11,.07,16));core(new THREE.SphereGeometry(.08,12,8),0,.055,0)}else if(shape==='shield'){core(new THREE.ConeGeometry(.17,.3,5)).rotation.z=Math.PI}else{core(new THREE.BoxGeometry(.19,.16,.13));core(new THREE.SphereGeometry(.045,10,8),0,.1,.08)}scoutDrone.add(g);droneExtras[index]=g;return g}
for(let i=1;i<droneCatalog.length;i++)addDroneShape(i,droneCatalog[i].shape,droneCatalog[i].color);
// Keep every unselected drone hidden; the phone is the default companion.
droneExtras.forEach((obj)=>{obj.visible=false});
const gunRoot=new THREE.Group();gunRoot.position.set(.22,1.56,-.38);player.add(gunRoot);
// Temporary loading-room gun flashlight, hidden once the player leaves.
const gunFlashlight=new THREE.Group();gunFlashlight.name='Loading Room Temporary Gun Flashlight';const flashHousing=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.22,10),new THREE.MeshStandardMaterial({color:0x202a32,metalness:.8,roughness:.28}));flashHousing.rotation.x=Math.PI/2;flashHousing.position.set(.02,.04,-.43);gunFlashlight.add(flashHousing);const flashLens=new THREE.Mesh(new THREE.CircleGeometry(.042,12),new THREE.MeshBasicMaterial({color:0xeaf7ff}));flashLens.position.set(.02,.04,-.55);gunFlashlight.add(flashLens);const gunFlashBeam=new THREE.SpotLight(0xeaf4ff,48,70,Math.PI/10,.82,1.55);gunFlashBeam.position.set(.02,.04,-.56);gunFlashBeam.target.position.set(.02,.02,-12);gunFlashlight.add(gunFlashBeam,gunFlashBeam.target);gunFlashlight.visible=warmupActive;gunRoot.add(gunFlashlight);
const backWeaponRig=new THREE.Group();backWeaponRig.position.set(0,1.42,.19);player.add(backWeaponRig);
// Timed dual-wield duplicate: mirrors the currently equipped firearm into the left hand.
const duplicateGunRoot=new THREE.Group();duplicateGunRoot.position.set(-.28,1.52,-.38);duplicateGunRoot.rotation.y=.08;player.add(duplicateGunRoot);
let dualGunActiveUntil=0,dualGunCooldownUntil=0;
function updateDualGunButton(now=performance.now()){const b=document.querySelector('#duplicateGunButton');if(!b)return;const active=now<dualGunActiveUntil,cooldown=now<dualGunCooldownUntil;b.classList.toggle('dual-active',active);b.classList.toggle('dual-cooldown',!active&&cooldown);b.textContent=active?'2 · '+Math.max(1,Math.ceil((dualGunActiveUntil-now)/1000))+'s':cooldown?String(Math.ceil((dualGunCooldownUntil-now)/1000)):'2';b.setAttribute('aria-label',active?'Dual guns active, '+Math.ceil((dualGunActiveUntil-now)/1000)+' seconds remaining':cooldown?'Duplicate gun cooling down':'Duplicate current gun for 10 seconds');b.title=active?'Dual-wield active':cooldown?'Cooldown: '+Math.ceil((dualGunCooldownUntil-now))+' seconds':'Duplicate current gun for 10 seconds (5 minute cooldown)';}
function activateDuplicateGun(){const now=performance.now();if(now<dualGunActiveUntil||now<dualGunCooldownUntil)return;duplicateGunRoot.clear();buildWeaponModel(duplicateGunRoot,weaponIndex,weaponDefs[weaponIndex].type==='bazooka'?.82:1);duplicateGunRoot.position.set(-.28,1.52,-.38);duplicateGunRoot.rotation.set(0,.08,0);dualGunActiveUntil=now+10000;dualGunCooldownUntil=now+300000;updateDualGunButton(now);}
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
let weaponIndex=0,ammo=weaponDefs[0].mag,reloading=false,reloadUntil=0,lastShot=0,lookSensitivity=1,health=100,fireHeld=false,moveX=0,moveY=0,lookX=0,lookY=0,lookPointer=null,movePointer=null,dodgeCooldown=0,dodgeTime=0,dodgeDir=0,forwardDashUntil=0,forwardDashCooldownUntil=0,moveSpeed=5.1,volumeOn=true,cameraKick=0;
let reloadPowerCount=0,reloadShootDeadline=0,reloadPowerResetAt=0;let equippedFootwear="Standard Sneakers",footwearMoveMultiplier=1,footwearDodgeMultiplier=1,footwearLeavesFire=false;const footwearOptions={"Velocity Runners":{color:0x35d8ff,move:1.22,dodge:1,fire:false,description:"22% faster movement."},"Ember Sneakers":{color:0xff6a18,move:1.08,dodge:1,fire:true,description:"Leave short-lived fire spots while walking."},"Shockstep Trainers":{color:0x73ffcf,move:1,dodge:1.3,fire:false,description:"30% faster dodge movement."},"Grip Soles":{color:0xd9bd75,move:1.1,dodge:1.12,fire:false,description:"10% faster movement and 12% faster dodges."},"Shadow Kicks":{color:0x9a80ff,move:1.14,dodge:1.08,fire:false,description:"14% faster movement and 8% faster dodges."}};const reloadPowerFx={health:false,dodge:false,shoes:false,yellow:false,joystick:false,redBody:false,redFlame:false,phone:false,settings:false,switch:false,five:false,ice:false,skyLightning:false};
const reloadGoldShadow=new THREE.Mesh(new THREE.CircleGeometry(.72,32),new THREE.MeshBasicMaterial({color:0xd8a42a,transparent:true,opacity:.36,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));reloadGoldShadow.rotation.x=-Math.PI/2;reloadGoldShadow.position.set(0,.018,0);reloadGoldShadow.scale.set(1.15,.72,1);reloadGoldShadow.visible=false;player.add(reloadGoldShadow);
const reloadAuraBase=new WeakMap();
const reloadShoeGlowBase=new WeakMap();
function equipFootwear(name){const option=footwearOptions[name];if(!option)return false;equippedFootwear=name;footwearMoveMultiplier=option.move;footwearDodgeMultiplier=option.dodge;footwearLeavesFire=option.fire;[leftBoot,rightBoot].forEach(boot=>boot.traverse(obj=>{if(!obj.isMesh)return;const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>{if(m&&m.color)m.color.setHex(option.color);});}));document.querySelector('#machineInfo').textContent='EQUIPPED: '+name+' · '+option.description;return true;}
function updateReloadShoeGlow(){
 const active=reloadPowerFx.shoes;
 [leftBoot,rightBoot].forEach(boot=>boot.traverse(obj=>{
  if(!obj.isMesh)return;
  if(!reloadShoeGlowBase.has(obj)){
   const originals=Array.isArray(obj.material)?obj.material:[obj.material];
   const clones=originals.map(m=>m&&m.clone?m.clone():m);
   obj.material=Array.isArray(obj.material)?clones:clones[0];
   reloadShoeGlowBase.set(obj,clones.map(m=>m&&m.emissive?{material:m,color:m.emissive.getHex(),intensity:m.emissiveIntensity}:null));
  }
  reloadShoeGlowBase.get(obj).forEach(entry=>{if(!entry)return;if(active){entry.material.emissive.setHex(0xff5a12);entry.material.emissiveIntensity=1.25;}else{entry.material.emissive.setHex(entry.color);entry.material.emissiveIntensity=entry.intensity;}});
 }));
}
function updateReloadBodyAura(){
 const active=reloadPowerFx.yellow||reloadPowerFx.redBody;
 const auraColor=reloadPowerFx.redBody?0xff3024:0xffe65a;
 player.traverse(obj=>{
  if(!obj.isMesh)return;
  let ancestor=obj;
  while(ancestor&&ancestor!==player){
   if(ancestor===gunRoot||ancestor===backWeaponRig||ancestor===hipHolster)return;
   ancestor=ancestor.parent;
  }
  if(!reloadAuraBase.has(obj)){
   const originals=Array.isArray(obj.material)?obj.material:[obj.material];
   const clones=originals.map(m=>m&&m.clone?m.clone():m);
   obj.material=Array.isArray(obj.material)?clones:clones[0];
   reloadAuraBase.set(obj,clones.map(m=>m&&m.emissive?{material:m,color:m.emissive.getHex(),intensity:m.emissiveIntensity}:null));
  }
  const saved=reloadAuraBase.get(obj);
  saved.forEach(entry=>{
   if(!entry||!entry.material.emissive)return;
   if(active){entry.material.emissive.setHex(auraColor);entry.material.emissiveIntensity=reloadPowerFx.redBody?1.35:.9;}
   else{entry.material.emissive.setHex(entry.color);entry.material.emissiveIntensity=entry.intensity;}
  });
 });
}
const projectiles=[],fx=[];const clock=new THREE.Clock();
const reloadIceMaterialBase=new WeakMap();let nextReloadFreezeAt=0,nextReloadSkyLightningAt=0;
function updateReloadIceWeapons(){
 const active=reloadPowerCount>=20;
 [backWeaponRig,hipHolster].forEach(rig=>rig.traverse(obj=>{
  if(!obj.isMesh)return;
  if(active){
   if(!reloadIceMaterialBase.has(obj)){
    const original=obj.material;
    const cloned=Array.isArray(original)?original.map(m=>m&&m.clone?m.clone():m):(original&&original.clone?original.clone():original);
    reloadIceMaterialBase.set(obj,original);
    obj.material=cloned;
   }
   const mats=Array.isArray(obj.material)?obj.material:[obj.material];
   mats.forEach(m=>{if(m&&m.emissive){m.emissive.setHex(0x67dfff);m.emissiveIntensity=.9;}if(m&&m.color)m.color.setHex(0xb9edff);});
  }else if(reloadIceMaterialBase.has(obj)){obj.material=reloadIceMaterialBase.get(obj);reloadIceMaterialBase.delete(obj);}
 }));
}
function emitReloadFreezeParticles(now){
 if(reloadPowerCount<20||now<nextReloadFreezeAt)return;
 nextReloadFreezeAt=now+520;
 [backWeaponRig,hipHolster].forEach(rig=>{
  if(!rig.visible||!rig.children.length)return;
  const origin=new THREE.Vector3();rig.getWorldPosition(origin);
  for(let i=0;i<3;i++){
   const flake=new THREE.Mesh(new THREE.IcosahedronGeometry(.025+Math.random()*.018,0),new THREE.MeshBasicMaterial({color:i===0?0xffffff:0x8ceaff,transparent:true,opacity:.92}));
   flake.position.set(origin.x+(Math.random()-.5)*.65,origin.y+.35+Math.random()*.8,origin.z+(Math.random()-.5)*.45);
   scene.add(flake);fx.push({obj:flake,life:.38+Math.random()*.22,velocity:new THREE.Vector3((Math.random()-.5)*.45,.45+Math.random()*.5,(Math.random()-.5)*.35)});
  }
 });
}
function triggerReloadSkyLightning(now){
 if(reloadPowerCount<26||now<nextReloadSkyLightningAt)return;
 nextReloadSkyLightningAt=now+1900+Math.random()*900;
 const x=player.position.x+(Math.random()-.5)*48,z=player.position.z-38-Math.random()*20;
 let y=camera.position.y+58+Math.random()*16;
 const points=[new THREE.Vector3(x,y,z)];
 for(let i=0;i<10;i++){y-=5.4;points.push(new THREE.Vector3(x+(Math.random()-.5)*13,y,z+(Math.random()-.5)*5));}
 // Triple-layer electric sky bolt: bright white core, cyan glow and blue outer flash.
 const boltPoints=points.map(p=>p.clone());
 const outer=new THREE.Line(new THREE.BufferGeometry().setFromPoints(boltPoints),new THREE.LineBasicMaterial({color:0x258cff,transparent:true,opacity:1}));
 const glow=new THREE.Line(new THREE.BufferGeometry().setFromPoints(boltPoints),new THREE.LineBasicMaterial({color:0x63d9ff,transparent:true,opacity:1}));
 const core=new THREE.Line(new THREE.BufferGeometry().setFromPoints(boltPoints),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:1}));
 for(const obj of [outer,glow,core]){scene.add(obj);fx.push({obj,life:.34});}
 const flash=new THREE.PointLight(0xbceeff,24,190);flash.position.set(x,camera.position.y+25,z);scene.add(flash);fx.push({obj:flash,life:.28});
 // Reload 26 lightning chains to and instantly kills enemies within close range of the player.
 const strikeRadius=17;
 for(const group of allEnemyGroups())for(const enemy of group){
  const u=enemy.userData;if(!u.alive||!enemy.visible)continue;
  const distance=Math.hypot(player.position.x-enemy.position.x,player.position.z-enemy.position.z);
  if(distance>strikeRadius)continue;
  const target=new THREE.Vector3(enemy.position.x,u.boss?6.2:2.1,enemy.position.z);
  const chainPoints=[new THREE.Vector3(x,y,z),target.clone()];
  for(let k=1;k<5;k++){const t=k/5;chainPoints.splice(k,0,new THREE.Vector3(x+(target.x-x)*t+(Math.random()-.5)*3,y+(target.y-y)*t+(Math.random()-.5)*5,z+(target.z-z)*t+(Math.random()-.5)*3));}
  const chain=new THREE.Line(new THREE.BufferGeometry().setFromPoints(chainPoints),new THREE.LineBasicMaterial({color:0xe7fbff,transparent:true,opacity:1}));
  scene.add(chain);fx.push({obj:chain,life:.3});
  const impact=new THREE.Mesh(new THREE.SphereGeometry(u.boss?1.35:.75,12,8),new THREE.MeshBasicMaterial({color:0x9ceaff,transparent:true,opacity:.95}));
  impact.position.copy(target);scene.add(impact);fx.push({obj:impact,life:.24,velocity:new THREE.Vector3(0,1.5,0)});
  showEnemyKillPoints(enemy);showMiddleMinionExplosion(enemy);registerBossCompanionUnlock(enemy);registerEnemyComboKill(now);sound('enemyKill',weaponDefs[weaponIndex]);
  u.health=0;u.alive=false;u.deathStartedAt=now;u.disappearAt=now+1350;setEnemyRespawn(enemy,now);u.deathTiltX=Math.PI/2;u.deathTiltZ=.08;u.healthBarGroup.visible=false;
  const tag=enemy.getObjectByName("enemyNameLabel");if(tag)tag.visible=false;const badge=enemy.getObjectByName("bossIdentificationBadge");if(badge)badge.visible=false;
 }
}

const fireFootsteps=[];let lastFireStepIndex=0;
const footFireDiscGeometry=new THREE.CircleGeometry(.105,12),footFireFlameGeometry=new THREE.ConeGeometry(.035,.12,5);
const footFireDiscMaterial=new THREE.MeshBasicMaterial({color:0xff6a12,transparent:true,opacity:.78,depthWrite:false});
const footFireFlameMaterial=new THREE.MeshBasicMaterial({color:0xff9b24,transparent:true,opacity:.9,depthWrite:false});
function addFireFootstep(footX){
 const world=player.localToWorld(new THREE.Vector3(footX,.012,.035));
 const spot=new THREE.Group();spot.position.set(world.x,.018,world.z);spot.rotation.y=yaw;
 const disc=new THREE.Mesh(footFireDiscGeometry,footFireDiscMaterial);disc.rotation.x=-Math.PI/2;spot.add(disc);
 for(let i=0;i<2;i++){const flame=new THREE.Mesh(footFireFlameGeometry,footFireFlameMaterial);flame.position.set((i?1:-1)*.035,.055,0);flame.scale.set(.8+Math.random()*.3,.7+Math.random()*.35,.8);spot.add(flame);}
 scene.add(spot);fireFootsteps.push({obj:spot,stepsRemaining:2});
 while(fireFootsteps.length>2){const old=fireFootsteps.shift();scene.remove(old.obj);}
}
function updateFireFootsteps(){
 const stepIndex=Math.floor(walkPhase/Math.PI);
 if(stepIndex===lastFireStepIndex)return;
 const steps=Math.min(4,stepIndex-lastFireStepIndex);lastFireStepIndex=stepIndex;
 if(!reloadPowerFx.shoes&&!footwearLeavesFire)return;
 for(let n=0;n<steps;n++){
  for(let i=fireFootsteps.length-1;i>=0;i--){fireFootsteps[i].stepsRemaining--;if(fireFootsteps[i].stepsRemaining<=0){scene.remove(fireFootsteps[i].obj);fireFootsteps.splice(i,1);}}
  addFireFootstep(((stepIndex-steps+n)%2===0)?-.15:.15);
 }
}let yaw=0,pitch=.02,cameraMoveX=0,cameraMoveY=0,cameraPitch=0,walkPhase=0,movementBlend=0;
const cameraOffset=new THREE.Vector3(),lookTarget=new THREE.Vector3(),forward=new THREE.Vector3(),right=new THREE.Vector3(),aimDir=new THREE.Vector3();
function updateHud(){document.querySelector('#weaponName').textContent=weaponDefs[weaponIndex].name;document.querySelector('#ammo').textContent=(reloading?'RELOADING…':ammo+' / '+weaponDefs[weaponIndex].mag);document.querySelector('#health').textContent=health;document.querySelector('#healthFill').style.width=Math.max(0,health)+'%';document.querySelector('#ammoFill').style.width=Math.max(0,ammo/weaponDefs[weaponIndex].mag*100)+'%';}
function updateReloadPowerFx(){const hud=document.querySelector('.topHud');hud?.classList.toggle('reload-white',reloadPowerFx.health);hud?.classList.toggle('reload-flame',reloadPowerFx.redFlame);document.querySelector('#healthFill')?.classList.toggle('reload-yellow',reloadPowerFx.health);document.querySelector('#weaponName')?.classList.toggle('reload-gun-green',reloadPowerCount>=5);document.querySelector('#shoot')?.classList.toggle('reload-shoot-glow',reloadPowerCount>=3);reloadGoldShadow.visible=reloadPowerCount>=23;document.querySelector('#dodgeL')?.classList.toggle('reload-green',reloadPowerFx.dodge);document.querySelector('#dodgeR')?.classList.toggle('reload-green',reloadPowerFx.dodge);document.querySelector('#moveZone')?.classList.toggle('reload-joystick',reloadPowerFx.joystick);document.querySelector('#switch')?.classList.toggle('reload-switch-glow',reloadPowerFx.switch);document.querySelector('#reloadPowerTimer')?.classList.toggle('reload-five-glow',reloadPowerFx.five);document.querySelector('#phoneButtonTop')?.classList.toggle('reload-phone-glow',reloadPowerFx.phone);document.querySelector('#settingsButton')?.classList.toggle('reload-settings-glow',reloadPowerFx.settings);updateReloadShoeGlow();updateReloadBodyAura();updateReloadIceWeapons();}
function resetReloadPower(){reloadPowerCount=0;reloadShootDeadline=0;Object.keys(reloadPowerFx).forEach(k=>reloadPowerFx[k]=false);updateReloadPowerFx();updateReloadPowerTimer();}
let reloadPhoneWordTimer=0;function showReloadPhoneWord(word){const label=document.querySelector('#reloadPhoneWord');if(!label)return;label.textContent=word;label.classList.add('visible');window.clearTimeout(reloadPhoneWordTimer);reloadPhoneWordTimer=window.setTimeout(()=>{label.classList.remove('visible');label.textContent='';},1000);}
function updateReloadPowerTimer(){const el=document.querySelector('#reloadPowerTimer');if(!el)return;const now=performance.now();const active=reloadShootDeadline>now;const label=active?String(Math.max(1,Math.ceil((reloadShootDeadline-now)/1000))):' ';if(el.textContent!==label)el.textContent=label;el.classList.toggle('timer-active',active);}
function updateReloadAbilityMarks(){const tray=document.querySelector('#reloadAbilityMarks');if(!tray)return;tray.textContent=reloadPowerCount+'x';tray.className='reload-achievement'+(reloadPowerCount>=11?' reload-counter-green':'')+(reloadPowerCount>=24&&reloadPowerCount<30?' reload-counter-red':'')+(reloadPowerCount>0?' reached':'');tray.title='Reload ability reached '+reloadPowerCount+'x';tray.setAttribute('aria-label',tray.title);}
function emitReloadFloorWind(){
  // Ground wind/mist color bands: 1-12 white, 13-25 green, 26-30 red.
  const powered=reloadPowerCount>15,life=powered?.48:.28,radius=powered?2.05:.95,count=powered?18:8;
  const mistColor=reloadPowerCount>=26?0xff3434:reloadPowerCount>=13?0x42ff79:0xffffff;
  const mistMat=new THREE.MeshBasicMaterial({color:mistColor,transparent:true,opacity:powered?.38:.26,depthWrite:false,blending:THREE.AdditiveBlending});
  for(let i=0;i<count;i++){
    const angle=Math.random()*Math.PI*2,dist=Math.random()*radius;
    const puff=new THREE.Mesh(new THREE.SphereGeometry(powered?.22:.13,7,5),mistMat.clone());
    puff.position.set(player.position.x+Math.cos(angle)*dist,.045+Math.random()*.12,player.position.z+Math.sin(angle)*dist);
    puff.scale.set(powered?1.9:1.35,.22,powered?2.8:1.8);scene.add(puff);
    fx.push({obj:puff,life:life*(.72+Math.random()*.5),velocity:new THREE.Vector3(Math.cos(angle)*(powered?2.6:1.15),powered?.32:.12,Math.sin(angle)*(powered?2.6:1.15))});
  }
  const gust=new THREE.Group();gust.position.set(player.position.x,.07,player.position.z);gust.rotation.y=yaw;scene.add(gust);
  const streakMat=new THREE.LineBasicMaterial({color:mistColor,transparent:true,opacity:powered?.95:.58,blending:THREE.AdditiveBlending});
  for(let i=0;i<(powered?14:6);i++){const a=Math.random()*Math.PI*2,r=Math.random()*(powered?1.45:.65),start=new THREE.Vector3(Math.cos(a)*r,Math.random()*.1,Math.sin(a)*r),end=start.clone().add(new THREE.Vector3(Math.cos(a)*(powered?1.15:.48),.03,Math.sin(a)*(powered?1.15:.48)));gust.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,end]),streakMat.clone()));}
  fx.push({obj:gust,life,wind:true,side:powered?1:.5});
}
function registerReloadPower(){reloadPowerCount++;setTimeout(()=>emitReloadFloorWind(),180);updateReloadAbilityMarks();reloadShootDeadline=performance.now()+5000;if(reloadPowerCount===4)showReloadPhoneWord('HOT');if(reloadPowerCount===14)showReloadPhoneWord('CRAZY');if(reloadPowerCount===23)showReloadPhoneWord('GETTING HOT');reloadPowerFx.health=reloadPowerCount>=2;reloadPowerFx.phone=reloadPowerCount>=10;reloadPowerFx.switch=reloadPowerCount>=12;reloadPowerFx.settings=reloadPowerCount>=29;reloadPowerFx.shoes=reloadPowerCount>=21;reloadPowerFx.dodge=reloadPowerCount>=6;reloadPowerFx.yellow=reloadPowerCount>=27;reloadPowerFx.joystick=reloadPowerCount>=15;reloadPowerFx.five=reloadPowerCount>=18;reloadPowerFx.ice=reloadPowerCount>=20;reloadPowerFx.redBody=reloadPowerCount>=24;reloadPowerFx.redFlame=reloadPowerCount>=25;reloadPowerFx.skyLightning=reloadPowerCount>=26;updateReloadPowerFx();updateReloadPowerTimer();if(reloadPowerCount>=30)resetReloadPower();}
updateHud();
// Mobile Safari/Chrome only start Web Audio after a user gesture. Unlock once on the first tap
// and resume after tab/app interruptions so weapon and reload effects don't silently disappear.
function unlockGameAudio(){
 try{
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  const ctx=window.gameAudioContext||(window.gameAudioContext=new Ctx());
  if(ctx.state!=="running")ctx.resume().catch(()=>{});
 }catch(e){}
}
window.addEventListener("pointerdown",unlockGameAudio,{passive:true});
window.addEventListener("touchstart",unlockGameAudio,{passive:true});
window.addEventListener("keydown",unlockGameAudio,{passive:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)unlockGameAudio()});
function sound(kind,weapon=weaponDefs[weaponIndex]){
 if(!volumeOn)return;
 try{
  const ctx=window.gameAudioContext||(window.gameAudioContext=new (window.AudioContext||window.webkitAudioContext)());
  if(ctx.state!=='running')ctx.resume().catch(()=>{});const now=ctx.currentTime;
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
let activeTestWeapons=[0,1,2];function selectWeapon(i){i=(i+activeTestWeapons.length)%activeTestWeapons.length;weaponIndex=activeTestWeapons[i];const d=weaponDefs[weaponIndex];ammo=d.mag;reloading=false;gunRoot.clear();duplicateGunRoot.clear();if(performance.now()<dualGunActiveUntil)buildWeaponModel(duplicateGunRoot,weaponIndex,d.type==='bazooka'?.82:1);backWeaponRig.clear();hipHolster.clear();if(d.type==='pistol'){const holsterBody=new THREE.Mesh(new THREE.BoxGeometry(.16,.24,.105),mat(0x11151a,.82));holsterBody.position.set(0,-.025,.025);hipHolster.add(holsterBody);const strap=new THREE.Mesh(new THREE.BoxGeometry(.19,.045,.12),mat(0x292d32,.7));strap.position.set(0,.075,.015);hipHolster.add(strap);}buildWeaponModel(gunRoot,weaponIndex,d.type==='bazooka'?.82:1);gunRoot.add(gunFlashlight);gunFlashlight.visible=warmupActive;gunRoot.position.set(.22,1.56,-.38);for(let slot=0;slot<activeTestWeapons.length;slot++){ const j=activeTestWeapons[slot];if(j===weaponIndex)continue;const def=weaponDefs[j];const back=buildWeaponModel(backWeaponRig,j,def.type==='pistol'?.48:.78);/* RDR-style vertical back/hip carry: rotate the weapon's long axis upright, muzzle upward, with compact shoulder-to-hip placement. */back.rotation.set(Math.PI/2,Math.PI,0);if(def.id==='ak'||def.type==='automatic'){back.position.set(-.24,.02,.34);back.rotation.z=-.08;}else if(def.type==='pistol'){backWeaponRig.remove(back);const holstered=buildWeaponModel(hipHolster,j,.48);holstered.position.set(0,-.015,-.025);holstered.rotation.set(-.12,Math.PI/2,.08);}else{back.position.set(.24,.02,.34);back.rotation.z=.08;}}updateHud();document.querySelector('#weaponName').textContent=d.name.toUpperCase();updateReloadIceWeapons();}
selectWeapon(1);
function reload(){if(reloading||ammo===weaponDefs[weaponIndex].mag)return;registerReloadPower();reloading=true;reloadUntil=performance.now()+weaponDefs[weaponIndex].reload*1000*.92/powerState.speed;dronePhotoFlash();sound('reloadStart',weaponDefs[weaponIndex]);updateHud()}
function playDodgeWind(){try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;const ctx=window.gameAudioContext||(window.gameAudioContext=new Ctx());if(ctx.state!=="running")ctx.resume().catch(()=>{});const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.24),ctx.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(.7+Math.random()*.3);const source=ctx.createBufferSource();source.buffer=buffer;const filter=ctx.createBiquadFilter();filter.type="bandpass";filter.frequency.value=780;filter.Q.value=.55;const gain=ctx.createGain();gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.linearRampToValueAtTime(.075,ctx.currentTime+.035);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.24);source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.start();source.stop(ctx.currentTime+.25);}catch(e){}}
function dodge(side,forwardDash=false){if(!forwardDash&&dodgeCooldown>0)return false;playDodgeWind();dodgeDir=side;dodgeTime=.34;if(!forwardDash)dodgeCooldown=.78;player.position.y=0;if(forwardDash){forwardDashUntil=performance.now()+190;forwardDashCooldownUntil=performance.now()+250;}
 // Gold foot-level dodge sparks: a quick small burst at each sneaker on every successful dodge.
 for(const footX of [-.14,.14])for(let n=0;n<4;n++){const spark=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.018,7,6),new THREE.MeshBasicMaterial({color:n%2?0xffd34d:0xfff0a0,transparent:true,opacity:1}));spark.position.set(player.position.x+footX,player.position.y+.035,player.position.z+.12);scene.add(spark);fx.push({obj:spark,life:.22+Math.random()*.16,velocity:new THREE.Vector3((Math.random()-.5)*1.5,.35+Math.random()*1.2,(Math.random()-.5)*1.5),dodgeSpark:true})}
 // Cyan-white wind trails sweep opposite the dodge, matching BluunbiRoom's sidestep effect.
 const gustRoot=new THREE.Group();gustRoot.position.copy(player.position);gustRoot.position.y=.95;gustRoot.rotation.y=yaw;scene.add(gustRoot);
 const gustMat=new THREE.LineBasicMaterial({color:0x9beeff,transparent:true,opacity:.92});
 for(let i=0;i<7;i++){const start=new THREE.Vector3((Math.random()-.5)*.85,(Math.random()-.5)*1.35,.2+Math.random()*.45);const end=start.clone().add(forwardDash?new THREE.Vector3((Math.random()-.5)*.18,.05+Math.random()*.25,.65+Math.random()*.7):new THREE.Vector3(-side*(.65+Math.random()*.7),.05+Math.random()*.25,-.3-Math.random()*.55));const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,end]),gustMat);gustRoot.add(line)}
 fx.push({obj:gustRoot,life:.32,wind:true,side,forward:forwardDash});
 return true;
}
function muzzleFlash(pos){const powered=reloadPowerCount>=28;const intensity=powered?34:reloadPowerCount>=8?12:6,range=powered?13:reloadPowerCount>=8?6.2:3.8;const light=new THREE.PointLight(powered?0xffffff:0xffd9a0,intensity,range);light.position.copy(pos);scene.add(light);fx.push({obj:light,life:powered?.12:.07});const cone=new THREE.Mesh(new THREE.ConeGeometry(powered?.3:reloadPowerCount>=8?.19:.13,powered?1.05:reloadPowerCount>=8?.62:.42,7),new THREE.MeshBasicMaterial({color:powered?0xffffff:0xffe0a0,transparent:true,opacity:powered?1:reloadPowerCount>=8?.88:.95,side:THREE.DoubleSide,blending:powered?THREE.AdditiveBlending:THREE.NormalBlending}));cone.position.copy(pos);cone.rotation.x=Math.PI/2;scene.add(cone);fx.push({obj:cone,life:powered?.1:.055});const core=new THREE.Mesh(new THREE.SphereGeometry(powered?.13:reloadPowerCount>=8?.075:.055,8,6),new THREE.MeshBasicMaterial({color:0xffffff}));core.position.copy(pos);scene.add(core);fx.push({obj:core,life:powered?.12:.065});if(powered){const flare=new THREE.Mesh(new THREE.SphereGeometry(.42,12,8),new THREE.MeshBasicMaterial({color:0xffbd55,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false}));flare.position.copy(pos);scene.add(flare);fx.push({obj:flare,life:.1});}}
function shootingFootGlow(){if(reloadPowerCount<21)return;for(const boot of [leftBoot,rightBoot]){const world=new THREE.Vector3();boot.getWorldPosition(world);const glow=new THREE.PointLight(0x35dfff,2.3,1.65);glow.position.set(world.x,world.y+.05,world.z);scene.add(glow);fx.push({obj:glow,life:.12});const ring=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color:0x8ffaff,transparent:true,opacity:.38,blending:THREE.AdditiveBlending,depthWrite:false}));ring.position.copy(glow.position);scene.add(ring);fx.push({obj:ring,life:.1});}}
const shotNormalGeometry=new THREE.CylinderGeometry(.018,.028,.16,6),shotPistolMaterial=new THREE.MeshBasicMaterial({color:0xfff1c7}),shotRifleMaterial=new THREE.MeshBasicMaterial({color:0xffd27b}),shotCasingGeometry=new THREE.CylinderGeometry(.012,.012,.055,6),shotCasingMaterial=new THREE.MeshStandardMaterial({color:0xc6a34d,metalness:.85,roughness:.22}),shotFireOuterGeometry=new THREE.SphereGeometry(.29,12,10),shotFireCoreGeometry=new THREE.SphereGeometry(.17,10,8),shotFlameTailGeometry=new THREE.ConeGeometry(.22,.72,9),shotFireOuterMaterial=new THREE.MeshBasicMaterial({color:0xff4a08,emissive:0xff2600,emissiveIntensity:2.4}),shotFireCoreMaterial=new THREE.MeshBasicMaterial({color:0xffed75,emissive:0xffa800,emissiveIntensity:2.8}),shotFlameTailMaterial=new THREE.MeshBasicMaterial({color:0xff6a12,emissive:0xff3000,emissiveIntensity:1.8});
function shoot(){const d=weaponDefs[weaponIndex],now=performance.now();if(reloadShootDeadline>0){if(now<=reloadShootDeadline){reloadShootDeadline=now+5000;updateReloadPowerTimer()}else resetReloadPower()}if(reloading||ammo<=0){if(ammo<=0)reload();return}if(now-lastShot<d.rate/powerState.speed)return;lastShot=now;ammo--;pitch=Math.min(.42,pitch+d.recoil);cameraKick=Math.min(.12,cameraKick+(d.type==='bazooka'?.07:d.type==='pistol'?.025:d.type==='machine'?.035:.045));updateHud();sound('shot',d);
 // Match BluunbiRoom home-base firing: bullets travel level in the character's yaw direction, never follow camera pitch vertically.
 aimDir.set(-Math.sin(yaw),0,-Math.cos(yaw));aimDir.x+=(Math.random()-.5)*d.spread;aimDir.z+=(Math.random()-.5)*d.spread;aimDir.y=0;aimDir.normalize();const start=gunRoot.localToWorld(new THREE.Vector3(0,.02,-.5));muzzleFlash(start);shootingFootGlow();if(performance.now()<dualGunActiveUntil){const offhandStart=duplicateGunRoot.localToWorld(new THREE.Vector3(0,.02,-.5));muzzleFlash(offhandStart);}let mesh;if(powerState.fire){mesh=new THREE.Group();const fireOuter=new THREE.Mesh(shotFireOuterGeometry,shotFireOuterMaterial);const fireCore=new THREE.Mesh(shotFireCoreGeometry,shotFireCoreMaterial);const flameTail=new THREE.Mesh(shotFlameTailGeometry,shotFlameTailMaterial);flameTail.position.y=-.38;mesh.add(fireOuter,fireCore,flameTail);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),aimDir);}else{mesh=new THREE.Mesh(shotNormalGeometry,d.id==='pistol'?shotPistolMaterial:shotRifleMaterial);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),aimDir);}mesh.position.copy(start);scene.add(mesh);projectiles.push({mesh,dir:aimDir.clone(),speed:d.speed,life:1.5});if(performance.now()<dualGunActiveUntil){const second=mesh.clone();second.position.copy(duplicateGunRoot.localToWorld(new THREE.Vector3(0,.02,-.5)));scene.add(second);projectiles.push({mesh:second,dir:aimDir.clone(),speed:d.speed,life:1.5});}if(d.type!=='pistol'){const casing=new THREE.Mesh(shotCasingGeometry,shotCasingMaterial);casing.rotation.z=Math.PI/2;casing.position.copy(start).add(new THREE.Vector3(.1,.03,.04));scene.add(casing);fx.push({obj:casing,life:.48,velocity:new THREE.Vector3(.9+Math.random(),1.5+Math.random(),.3+Math.random()),casing:true})}}
function setMovement(e){const r=document.querySelector('#moveBase').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=42,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}document.querySelector('#moveKnob').style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
const moveZone=document.querySelector('#moveZone');moveZone.addEventListener('pointerdown',e=>{if(movePointer!==null)return;e.preventDefault();e.stopPropagation();movePointer=e.pointerId;try{moveZone.setPointerCapture(e.pointerId)}catch(_){}setMovement(e)});moveZone.addEventListener('pointermove',e=>{if(e.pointerId===movePointer){e.preventDefault();setMovement(e)}});function resetMove(e){if(e&&e.pointerId!==movePointer)return;movePointer=null;moveX=moveY=0;document.querySelector('#moveKnob').style.transform='translate(0,0)'}['pointerup','pointercancel','lostpointercapture'].forEach(ev=>moveZone.addEventListener(ev,resetMove));
const lookZone=document.querySelector('#lookZone');let cameraLookPointer=null,lastLookX=0,lastLookY=0;lookZone.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cameraLookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;try{lookZone.setPointerCapture(e.pointerId)}catch(_){} });lookZone.addEventListener('pointermove',e=>{if(e.pointerId!==cameraLookPointer)return;e.preventDefault();const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;cameraMoveX+=dx;cameraMoveY+=dy;lastLookX=e.clientX;lastLookY=e.clientY});function resetCameraLook(e){if(e&&e.pointerId!==cameraLookPointer)return;cameraLookPointer=null}['pointerup','pointercancel','lostpointercapture'].forEach(ev=>lookZone.addEventListener(ev,resetCameraLook));
const duplicateGunButton=document.querySelector('#duplicateGunButton');duplicateGunButton.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();activateDuplicateGun()});duplicateGunButton.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
const shootBtn=document.querySelector('#shoot');shootBtn.addEventListener('pointerdown',e=>{e.preventDefault();fireHeld=true;shootBtn.setPointerCapture(e.pointerId);shoot()});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>shootBtn.addEventListener(ev,()=>fireHeld=false));shootBtn.addEventListener('click',e=>e.preventDefault());
document.querySelector('#dodgeL').addEventListener('pointerdown',e=>{e.preventDefault();dodge(-1)});document.querySelector('#dodgeR').addEventListener('pointerdown',e=>{e.preventDefault();dodge(1)});const forwardDashButton=document.querySelector("#forwardDash");forwardDashButton.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();if(warmupActive||performance.now()<forwardDashCooldownUntil)return;if(dodge(0,true)){forwardDashButton.classList.add("dash-active");setTimeout(()=>forwardDashButton.classList.remove("dash-active"),340);}});forwardDashButton.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();});const weaponSwitchControl=document.querySelector('#switch');weaponSwitchControl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();selectWeapon(activeTestWeapons.indexOf(weaponIndex)+1)});weaponSwitchControl.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
window.addEventListener('keydown',e=>{if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')fireHeld=true;if(e.key.toLowerCase()==='r')reload();if(e.key.toLowerCase()==='q')selectWeapon(activeTestWeapons.indexOf(weaponIndex)-1);if(e.key.toLowerCase()==='e')selectWeapon(activeTestWeapons.indexOf(weaponIndex)+1);if(e.key>='1'&&e.key<='3'&&Number(e.key)<=activeTestWeapons.length)selectWeapon(Number(e.key)-1);if(e.key==='Shift')dodge(moveX<0?-1:1)});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')fireHeld=false});renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0&&innerWidth>760)fireHeld=true});window.addEventListener('pointerup',()=>fireHeld=false);window.addEventListener('blur',()=>{fireHeld=false;moveX=moveY=0;resetMove();cameraLookPointer=null;cameraMoveX=cameraMoveY=0;});

/* ShooterLand open machine mechanics: unrestricted test catalogue, no level locks or item unlock gates. */
const machineCatalog={
 enemySpawner:enemyRoster.map(f=>f[0]),
 weapon:weaponDefs.map(d=>d.name),
 gear:["Light Armor","Heavy Armor","Combat Helmet","Tactical Vest","Shoulder Guards","Arm Guards","Leg Guards","Boot Upgrade","Armor Color Set"],
 craft:["Health Kit","Ammo Pack","Repair Kit","Grenade","Smoke Device","Flash Device","Field Shield","Med Pack","Combat Supply Box"],
 home:["Bed","Sofa","Chair","Table","Desk","Lamp","Wall Panel","Floor Tile","Door","Window","Storage Cabinet","Decor Pack","Home Theme 01","Home Theme 02"],
 pet:["Friendly Dog","Playful Cat","Pet Rabbit","Companion Training","Companion Health","Companion Speed","Companion Armor","Companion Bond"],
 bulletUpgrade:["Normal Bullet","Fire Bullet I","Fire Bullet II","Fire Bullet III","Fire Bullet IV","Fire Bullet V"],
 droneBuilder:droneCatalog.map(d=>d.name),
 footwear:Object.keys(footwearOptions),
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
 document.querySelector("#machineInfo").textContent=station.id==="droneBuilder"?(activeStage===-1?"TRAINING RANGE: all animal companions unlocked for testing. In regular boss play, defeat each matching boss to permanently unlock its companion.":"Boss victories permanently unlock matching companions."):("All "+list.length+" items enabled for testing. No level locks, requirements, or unlock costs.");
 const holder=document.querySelector("#machineItems");holder.innerHTML="";
 list.forEach(item=>{const b=document.createElement("button");const companionEntry=station.id==="droneBuilder"?droneCatalog.find(d=>d.name===item):null;b.textContent=companionEntry?(item+" — "+companionEntry.idle):item;b.dataset.item=item;b.addEventListener("click",()=>{selectedMachineItem=item;holder.querySelectorAll("button").forEach(x=>x.classList.toggle("chosen",x===b));if(activeMachine&&activeMachine.id==="droneBuilder"){const idx=droneCatalog.findIndex(d=>d.name===item);if(idx>=0){equippedDrone=idx;scoutDrone.visible=true;droneExtras.forEach(obj=>obj.visible=false);companionLaunched=false;document.querySelector("#companionLaunch")?.classList.remove("launched");document.querySelector("#machineInfo").textContent="SELECTED FOR FUTURE REDESIGN: "+droneCatalog[idx].name+" · companion display and launch are currently disabled.";}}});holder.appendChild(b)});
 machinePanel.classList.add("open");
}
document.querySelector("#machineClose").addEventListener("click",()=>machinePanel.classList.remove("open"));
const companionLaunchButton=document.querySelector("#companionLaunch");
let playerExplosionCooldownUntil=0;
const PLAYER_EXPLOSION_COOLDOWN=180000;
const PLAYER_EXPLOSION_RADIUS=18;
companionLaunchButton.hidden=false;companionLaunchButton.disabled=false;
companionLaunchButton.textContent="💥";
companionLaunchButton.setAttribute("aria-label","Player explosion blast; 3 minute cooldown");
companionLaunchButton.title="Player explosion blast · 3 minute cooldown";
function launchAnimalCompanion(){companionLaunched=false;droneExtras.forEach(obj=>obj.visible=false);}
function triggerPlayerExplosion(){
 const now=performance.now();
 if(now<playerExplosionCooldownUntil)return;
 playerExplosionCooldownUntil=now+PLAYER_EXPLOSION_COOLDOWN;
 companionLaunchButton.disabled=true;
 companionLaunchButton.classList.add("companion-cooldown");
 companionLaunchButton.classList.remove("launched");
 companionLaunchButton.textContent="180";
 companionLaunchButton.setAttribute("aria-label","Explosion cooldown: 3 minutes");
 const center=new THREE.Vector3(player.position.x,.12,player.position.z);
 // A bright expanding shockwave and fiery center burst, fully surrounding the player.
 const ringMat=new THREE.MeshBasicMaterial({color:0xffa22a,transparent:true,opacity:.95,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.1,.22,8,48),ringMat);ring.rotation.x=Math.PI/2;ring.position.copy(center);scene.add(ring);fx.push({obj:ring,life:.72,explosionRing:true,maxScale:PLAYER_EXPLOSION_RADIUS});
 const core=new THREE.Mesh(new THREE.SphereGeometry(1.1,16,12),new THREE.MeshBasicMaterial({color:0xff5b18,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false}));core.position.set(center.x,.95,center.z);scene.add(core);fx.push({obj:core,life:.42,explosionCore:true});
 const flash=new THREE.PointLight(0xff7b20,18,PLAYER_EXPLOSION_RADIUS*2);flash.position.set(center.x,2.2,center.z);scene.add(flash);fx.push({obj:flash,life:.28});
 for(let n=0;n<42;n++){const angle=Math.random()*Math.PI*2,dist=Math.random()*1.2;const spark=new THREE.Mesh(new THREE.SphereGeometry(.08+Math.random()*.13,7,5),new THREE.MeshBasicMaterial({color:n%3===0?0xfff2a0:n%3===1?0xff9b22:0xff4514,transparent:true,opacity:1,blending:THREE.AdditiveBlending}));spark.position.set(center.x+Math.cos(angle)*dist,.35+Math.random()*1.6,center.z+Math.sin(angle)*dist);scene.add(spark);fx.push({obj:spark,life:.55+Math.random()*.35,velocity:new THREE.Vector3(Math.cos(angle)*(8+Math.random()*13),1+Math.random()*7,Math.sin(angle)*(8+Math.random()*13))});}
 // Blast all directions around the player, including nearby bosses and minions.
 for(const group of allEnemyGroups())for(const enemy of group){
  const u=enemy.userData;if(!u.alive||!enemy.visible)continue;
  const distance=Math.hypot(player.position.x-enemy.position.x,player.position.z-enemy.position.z);
  if(distance>PLAYER_EXPLOSION_RADIUS)continue;
  triggerEnemyHitReaction(enemy,now);
  u.health=Math.max(0,u.health-(u.boss?180:220));
  u.healthBar.scale.x=Math.max(.001,u.health/u.maxHealth);
  u.healthBar.position.x=-(1-u.health/u.maxHealth)*(u.boss?.75:.45);
  u.healthBar.material.color.set(u.health/u.maxHealth>.5?0x53e38a:u.health/u.maxHealth>.25?0xffc34d:0xff4b59);
  const impact=new THREE.Mesh(new THREE.SphereGeometry(u.boss?1.3:.75,10,8),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,blending:THREE.AdditiveBlending}));impact.position.set(enemy.position.x,u.boss?6.2:1.3,enemy.position.z);scene.add(impact);fx.push({obj:impact,life:.28,velocity:new THREE.Vector3(0,1.6,0)});
  if(u.health<=0){showEnemyKillPoints(enemy);showMiddleMinionExplosion(enemy);registerBossCompanionUnlock(enemy);registerEnemyComboKill(now);sound("enemyKill",weaponDefs[weaponIndex]);u.alive=false;u.deathStartedAt=now;u.disappearAt=now+1350;setEnemyRespawn(enemy,now);u.deathTiltX=Math.PI/2;u.deathTiltZ=.08;u.healthBarGroup.visible=false;const tag=enemy.getObjectByName("enemyNameLabel");if(tag)tag.visible=false;const badge=enemy.getObjectByName("bossIdentificationBadge");if(badge)badge.visible=false;}
 }
}
companionLaunchButton.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();triggerPlayerExplosion();});
companionLaunchButton.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();});

document.querySelector("#machineTest").addEventListener("click",()=>{if(activeMachine&&activeMachine.id==="enemySpawner"){const idx=enemyRoster.findIndex(f=>f[0]===selectedMachineItem);if(idx<0){document.querySelector("#machineInfo").textContent="Choose a faction first.";return;}rosterGroups.forEach((group,i)=>group.forEach(e=>e.visible=i===idx));armyLineupGroups.forEach(group=>group.forEach(e=>e.visible=e.userData.rosterIndex===idx));document.querySelector("#machineInfo").textContent="SPAWNED: "+enemyRoster[idx][0]+" boss + minion/army lineup. Select another faction to replace it.";return;}if(!selectedMachineItem){document.querySelector("#machineInfo").textContent="Choose an item first.";return}if(activeMachine&&activeMachine.id==="footwear"){if(equipFootwear(selectedMachineItem))return}if(activeMachine&&activeMachine.id==="weapon"){const idx=weaponDefs.findIndex(d=>d.name===selectedMachineItem);if(idx>=0){selectWeapon(idx);document.querySelector("#machineInfo").textContent="EQUIPPED: "+weaponDefs[idx].name+" · model, firing profile and weapon-family sounds active. Tap CLOSE to return to testing.";return}}if(activeMachine&&activeMachine.id==="droneBuilder"){const idx=droneCatalog.findIndex(d=>d.name===selectedMachineItem);if(idx>=0){equippedDrone=idx;scoutDrone.visible=true;droneExtras.forEach(obj=>obj.visible=false);companionLaunched=false;document.querySelector("#companionLaunch")?.classList.remove("launched");document.querySelector("#machineInfo").textContent="SELECTED FOR FUTURE REDESIGN: "+droneCatalog[idx].name+" · companion display/launch disabled for now.";return}}document.querySelector("#machineInfo").textContent="TESTING: "+selectedMachineItem+" · freely available.";});

// Menu switching: only one major popup can stay open at a time.
const phonePanelEl=document.querySelector("#phonePanel"),settingsPanelEl=document.querySelector("#settingsPanel");
function closeAllMenus(){phonePanelEl.hidden=true;settingsPanelEl.hidden=true;}
function togglePhoneMenu(){const shouldOpen=phonePanelEl.hidden;closeAllMenus();phonePanelEl.hidden=!shouldOpen;}
document.querySelector("#phoneButtonTop").addEventListener("click",togglePhoneMenu);
document.querySelector("#phoneButton").addEventListener("click",togglePhoneMenu);
document.querySelector("#settingsButton").addEventListener("click",()=>{const shouldOpen=settingsPanelEl.hidden;closeAllMenus();settingsPanelEl.hidden=!shouldOpen;});
document.querySelector("#phoneClose").addEventListener("click",()=>{phonePanelEl.hidden=true;});
document.querySelector("#settingsClose").addEventListener("click",()=>{settingsPanelEl.hidden=true;});
document.querySelector("#generalTab").addEventListener("click",()=>{document.querySelector("#generalSettings").hidden=false;document.querySelector("#musicSettings").hidden=true;document.querySelector("#generalTab").classList.add("active");document.querySelector("#musicTab").classList.remove("active");});
document.querySelector("#musicTab").addEventListener("click",()=>{document.querySelector("#generalSettings").hidden=true;document.querySelector("#musicSettings").hidden=false;document.querySelector("#musicTab").classList.add("active");document.querySelector("#generalTab").classList.remove("active");});

document.querySelector("#soundToggle").addEventListener("change",e=>{volumeOn=e.target.checked});
// Music for the player mechanics test room. Start/resume only after a real user gesture
// so mobile Safari permits playback. Keep music separate from SFX mute.
const rootRepoTracks=[
 ["Gang Gang Bitches","./Gang%20Gang%20Bitches.mp3"],
 ["Money Yay","./MoneyYay%203.mp3"],
 ["Promise (Trapp Beatz Mix)","./Promise_Trapp_Beatz_Mix_%202.mp3"],
 ["Real Cash","./Real%20Cash%202.mp3"]
];
let testRoomPlaylist=[
 "./music/Blunt%20Blank%20-%20Empty%20D'usse%20(Feat.%20Twizzy808s)_.mp3",
 "./music/Blunt%20Blank%20Snacks%20%26%20Unc%20Da%20Great%20-%20Whole%20Team.mp3",
 "./music/BluntBlankSad.mp3",
 ...rootRepoTracks.map(track=>track[1])
];
let musicTrackNames=[
 "Blunt Blank - Empty D'usse (Feat. Twizzy808s)",
 "Blunt Blank Snacks & Unc Da Great - Whole Team",
 "Blunt Blank Sad",
 ...rootRepoTracks.map(track=>track[0])
];
// Auto-read the music/ folder and keep the four existing root-level tracks in the playlist too.
async function loadMusicFolderPlaylist(){
 try{
  const response=await fetch("https://api.github.com/repos/bluunbiGaming/ShooterLand/contents/music?ref=main",{cache:"no-store"});
  if(!response.ok)throw new Error("GitHub music folder listing unavailable");
  const files=await response.json();
  const mp3s=files.filter(file=>file.type==="file"&&/\.mp3$/i.test(file.name)).sort((a,b)=>a.name.localeCompare(b.name));
  if(!mp3s.length)return;
  testRoomPlaylist=[...mp3s.map(file=>file.download_url),...rootRepoTracks.map(track=>track[1])];
  musicTrackNames=[...mp3s.map(file=>file.name.replace(/\.mp3$/i,"").replace(/[_-]+/g," ").replace(/\s+/g," ").trim()),...rootRepoTracks.map(track=>track[0])];
  musicTrackIndex=Math.min(musicTrackIndex,testRoomPlaylist.length-1);
  playTestRoomTrack(musicTrackIndex,false);
 }catch(error){console.warn("Auto music folder scan failed; using built-in song list.",error);}
}
const testRoomMusic=new Audio();
testRoomMusic.crossOrigin="anonymous";
testRoomMusic.loop=false;
let musicTrackIndex=0;
// Web Audio gain fixes HTMLMediaElement.volume, which mobile Safari may ignore.
// Create the music Web Audio graph lazily. Some iOS browsers restrict or
// reject AudioContext construction before a user gesture; that must never stop
// the 3D game module from reaching animate().
let musicAudioContext=null,musicSourceNode=null,musicGainNode=null;
function ensureMusicAudio(){
 try{
  if(musicAudioContext&&musicGainNode)return true;
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(!Ctx)return false;
  musicAudioContext=new Ctx();
  musicSourceNode=musicAudioContext.createMediaElementSource(testRoomMusic);
  musicGainNode=musicAudioContext.createGain();
  musicGainNode.gain.value=.08;
  musicSourceNode.connect(musicGainNode);
  musicGainNode.connect(musicAudioContext.destination);
  return true;
 }catch(error){
  console.warn("Music audio is unavailable; continuing without blocking gameplay.",error);
  musicAudioContext=null;musicSourceNode=null;musicGainNode=null;
  return false;
 }
}
const nowPlaying=document.querySelector("#nowPlaying");
const musicVolumeSlider=document.querySelector("#musicVolume");
const musicVolumeValue=document.querySelector("#musicVolumeValue");
const musicPlayButton=document.querySelector("#musicPlay");
const musicPauseButton=document.querySelector("#musicPause");
let musicEnabled=false;
function updateMusicButtons(){if(musicPlayButton)musicPlayButton.disabled=musicEnabled&&!testRoomMusic.paused;if(musicPauseButton)musicPauseButton.disabled=!musicEnabled||testRoomMusic.paused;}
function playTestRoomTrack(index,autoplay=false){musicTrackIndex=(index+testRoomPlaylist.length)%testRoomPlaylist.length;testRoomMusic.src=testRoomPlaylist[musicTrackIndex];if(nowPlaying)nowPlaying.textContent="SELECTED: "+(musicTrackNames[musicTrackIndex]||"ShooterLand Music")+" · PRESS PLAY TO START";if(autoplay&&musicEnabled)testRoomMusic.play().then(updateMusicButtons).catch(()=>{});else updateMusicButtons();}
function playNextTestRoomTrack(){if(!musicEnabled)return;playTestRoomTrack(musicTrackIndex+1,true);}
testRoomMusic.addEventListener("ended",playNextTestRoomTrack);
testRoomMusic.addEventListener("play",updateMusicButtons);
testRoomMusic.addEventListener("pause",updateMusicButtons);
loadMusicFolderPlaylist();
async function startTestRoomMusic(){if(!ensureMusicAudio())return;try{if(!testRoomMusic.src)playTestRoomTrack(musicTrackIndex,false);if(musicAudioContext.state==="suspended")await musicAudioContext.resume();musicEnabled=true;await testRoomMusic.play();updateMusicButtons();}catch(e){musicEnabled=false;updateMusicButtons();console.warn("Music playback could not start",e);}}
musicPlayButton.addEventListener("click",startTestRoomMusic);
musicPauseButton.addEventListener("click",()=>{musicEnabled=false;testRoomMusic.pause();updateMusicButtons();});
function changeMusicTrack(index){const wasPlaying=musicEnabled&&!testRoomMusic.paused;playTestRoomTrack(index,false);if(wasPlaying){musicEnabled=true;startTestRoomMusic();}}
document.querySelector("#musicPrev").addEventListener("click",()=>changeMusicTrack(musicTrackIndex-1));
document.querySelector("#musicNext").addEventListener("click",()=>changeMusicTrack(musicTrackIndex+1));
function setMusicVolume(){const v=Number(musicVolumeSlider.value);if(musicGainNode&&musicAudioContext)musicGainNode.gain.setTargetAtTime(v/100,musicAudioContext.currentTime,.025);musicVolumeValue.textContent=v===0?"MUTE":v+"%";}
musicVolumeSlider.value="8";setMusicVolume();
musicVolumeSlider.addEventListener("input",()=>{ensureMusicAudio();setMusicVolume();});musicVolumeSlider.addEventListener("change",()=>{ensureMusicAudio();setMusicVolume();});musicVolumeSlider.addEventListener("pointerup",setMusicVolume);musicVolumeSlider.addEventListener("touchend",setMusicVolume,{passive:true});
// Phone button is reserved for map travel; machine menus open only by proximity / USE MACHINE.
window.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="f"&&!machinePanel.classList.contains("open")){let nearest=null,dist=Infinity;for(const m of machineObjects){const p=m.position;const d=Math.hypot(player.position.x-p.x,player.position.z-p.z);if(d<dist){dist=d;nearest=m}}if(nearest&&dist<9){const def=machineStations.find(s=>s.id===nearest.userData.stationId);if(def)openMachine(def)}}});


/* Touch-first proximity interaction: show a USE MACHINE button only near a station. */
const useMachineBtn=document.createElement("button");useMachineBtn.id="useMachineBtn";useMachineBtn.textContent="USE MACHINE";document.body.appendChild(useMachineBtn);
const useMachineStyle=document.createElement("style");useMachineStyle.textContent="#useMachineBtn{display:none;position:fixed;z-index:90;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 118px);transform:translateX(-50%);padding:14px 24px;border:2px solid #83eaff;border-radius:12px;background:#083b55;color:white;font:bold 15px Arial;letter-spacing:1px;box-shadow:0 4px 22px #00bfff66;touch-action:manipulation}#useMachineBtn.visible{display:block}";document.head.appendChild(useMachineStyle);
let nearbyMachine=null;
useMachineBtn.addEventListener("click",()=>{if(nearbyMachine)openMachine(nearbyMachine)});


// Use the existing power-up system declarations above; avoid duplicate consts.

// SHOOTERLAND WARM-UP LOADING ROOM — playable 20-second spawn before the shooting test range.
const warmupRoom=new THREE.Group();warmupRoom.name="ShooterLand Warm-up Loading Room";
const warmFloorMat=new THREE.MeshStandardMaterial({color:0x111e2b,roughness:.42,metalness:.5});
const warmWallMat=new THREE.MeshStandardMaterial({color:0x101a28,roughness:.62,metalness:.38});
const warmTrimMat=new THREE.MeshStandardMaterial({color:0x1b4053,emissive:0x07354b,emissiveIntensity:.22,metalness:.68,roughness:.28});
const warmNeonMat=new THREE.MeshStandardMaterial({color:0x38d8f5,emissive:0x12a9df,emissiveIntensity:.62,metalness:.3,roughness:.22});
const warmGoldMat=new THREE.MeshStandardMaterial({color:0xffc96b,emissive:0xa85c18,emissiveIntensity:.48,metalness:.38,roughness:.3});
function warmPart(geo,material,x,y,z,parent=warmupRoom){const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
warmPart(new THREE.BoxGeometry(20,.28,20),warmFloorMat,0,-.16,0);
// Open ceiling: intentionally no roof or overhead slab.
warmPart(new THREE.BoxGeometry(20,8,.45),warmWallMat,0,3.85,-10);
warmPart(new THREE.BoxGeometry(20,8,.45),warmWallMat,0,3.85,10);
warmPart(new THREE.BoxGeometry(.45,8,20),warmWallMat,-10,3.85,0);
warmPart(new THREE.BoxGeometry(.45,8,20),warmWallMat,10,3.85,0);
// Keep floor markings subdued so the moving spotlights define the floor.
for(const x of [-9.2,9.2])for(const z of [-9.2,9.2]){
 warmPart(new THREE.BoxGeometry(.32,7.7,.32),warmTrimMat,x,3.8,z);
 warmPart(new THREE.BoxGeometry(.58,.12,.58),warmNeonMat,x,7.55,z);
}
// Bright white floor-outline strips removed; keep the dark floor clean.
// Three glowing practice panels on the far wall are scenery only; no NPCs or enemies spawn here.
for(const [x,colorMat] of [[-2.6,warmNeonMat],[0,warmGoldMat],[2.6,warmNeonMat]]){
 warmPart(new THREE.BoxGeometry(1.3,1.1,.22),warmTrimMat,x,3.1,-11.68);
 warmPart(new THREE.BoxGeometry(1.1,.8,.12),colorMat,x,3.1,-11.52);
 warmPart(new THREE.BoxGeometry(.08,1.25,.16),warmGoldMat,x,3.1,-11.38);
 warmPart(new THREE.BoxGeometry(1.45,.08,.16),warmGoldMat,x,4.08,-11.38);
}
// All wall wording/signage removed from the Loading Room.
// BLUUNBI wall lettering removed as requested.
// Dark cinematic fill lighting; moving spotlights provide the key light and character shadows.
warmupRoom.add(new THREE.HemisphereLight(0x3a5068,0x010204,.065));
const warmKey=new THREE.PointLight(0x13263b,.12,20);warmKey.position.set(0,6,0);warmupRoom.add(warmKey);
for(const x of [-14,0,14]){const lamp=new THREE.PointLight(0x10304a,.10,12);lamp.position.set(x,5.7,-10);warmupRoom.add(lamp);}
warmupRoom.scale.set(9,1,9); // Keep enlarged room visual scale.
// Deep black, matte floor: low glare makes the moving light pools and character shadow stand out.
const warmFloor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0x000000,roughness:.98,metalness:0}));warmFloor.rotation.x=-Math.PI/2;warmFloor.position.y=.015;warmFloor.receiveShadow=true;warmupRoom.add(warmFloor);
// One smaller Batman-style search spotlight, with a soft floor pool and visible light shaft.
const warmSpotTextureCanvas=document.createElement("canvas");warmSpotTextureCanvas.width=256;warmSpotTextureCanvas.height=256;const warmSpotCtx=warmSpotTextureCanvas.getContext("2d");const warmSpotGradient=warmSpotCtx.createRadialGradient(128,128,8,128,128,126);warmSpotGradient.addColorStop(0,"rgba(220,240,255,.38)");warmSpotGradient.addColorStop(.28,"rgba(120,180,230,.20)");warmSpotGradient.addColorStop(.68,"rgba(55,115,170,.07)");warmSpotGradient.addColorStop(1,"rgba(20,50,90,0)");warmSpotCtx.fillStyle=warmSpotGradient;warmSpotCtx.fillRect(0,0,256,256);const warmSpotTexture=new THREE.CanvasTexture(warmSpotTextureCanvas);
const warmSpotRigs=[];
{
 const spot=new THREE.SpotLight(0xd9ecff,360,125,Math.PI/7,.9,1.45);spot.position.set(0,19,-8);spot.castShadow=!mobilePerformanceMode;spot.shadow.mapSize.set(mobilePerformanceMode?512:1024,mobilePerformanceMode?512:1024);spot.shadow.camera.near=.5;spot.shadow.camera.far=55;spot.shadow.bias=-.00035;spot.shadow.normalBias=.025;warmupRoom.add(spot);
 const target=new THREE.Object3D();target.position.set(0,0,0);warmupRoom.add(target);spot.target=target;
 const pool=new THREE.Mesh(new THREE.PlaneGeometry(7.2,7.2),new THREE.MeshBasicMaterial({map:warmSpotTexture,color:0xe4f2ff,transparent:true,opacity:.17,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));pool.rotation.x=-Math.PI/2;pool.position.y=.035;warmupRoom.add(pool);
 const beam=new THREE.Mesh(new THREE.ConeGeometry(2.65,18,24,1,true),new THREE.MeshBasicMaterial({color:0x187cff,transparent:true,opacity:.095,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));beam.position.y=9;warmupRoom.add(beam);
 warmSpotRigs.push({spot,target,pool,beam,phase:0});
}
// Second fixed spotlight from the opposite side: bright clean white, aimed into the loading room.
{
 const spot=new THREE.SpotLight(0xffffff,520,125,Math.PI/6,.88,1.35);spot.position.set(0,19,9);spot.castShadow=!mobilePerformanceMode;spot.shadow.mapSize.set(mobilePerformanceMode?512:1024,mobilePerformanceMode?512:1024);spot.shadow.camera.near=.5;spot.shadow.camera.far=55;spot.shadow.bias=-.00035;spot.shadow.normalBias=.025;warmupRoom.add(spot);
 const target=new THREE.Object3D();target.position.set(0,0,0);warmupRoom.add(target);spot.target=target;
 const whitePool=new THREE.Mesh(new THREE.PlaneGeometry(8.4,8.4),new THREE.MeshBasicMaterial({map:warmSpotTexture,color:0xffffff,transparent:true,opacity:.23,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));whitePool.rotation.x=-Math.PI/2;whitePool.position.y=.04;warmupRoom.add(whitePool);
 const whiteBeam=new THREE.Mesh(new THREE.ConeGeometry(2.9,18,24,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));whiteBeam.position.set(0,9,4.5);warmupRoom.add(whiteBeam);
 warmSpotRigs.push({spot,target,pool:whitePool,beam:whiteBeam,phase:1});
}
const warmGoldSteps=[];let warmLastStepIndex=-1;
function addWarmGoldStep(stepIndex){
 const mark=new THREE.Group();const gold=new THREE.MeshBasicMaterial({color:0xffd33f,emissive:0xffb900,transparent:true,opacity:.98,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
 const sole=new THREE.Mesh(new THREE.CircleGeometry(.16,18),gold);sole.scale.set(.72,1.65,1);sole.rotation.x=-Math.PI/2;sole.position.y=.035;mark.add(sole);
 const toe=new THREE.Mesh(new THREE.CircleGeometry(.105,16),gold);toe.scale.set(1.15,1,1);toe.rotation.x=-Math.PI/2;toe.position.set(0,.036,-.19);mark.add(toe);
 const side=(stepIndex%2===0?-.2:.2),facing=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
 mark.position.set(player.position.x+Math.cos(yaw)*side+facing.x*.18,.0,player.position.z-Math.sin(yaw)*side+facing.z*.18);mark.rotation.y=yaw;warmupRoom.add(mark);warmGoldSteps.push({mark,material:gold,bornAt:performance.now()});
 while(warmGoldSteps.length>12){const old=warmGoldSteps.shift();warmupRoom.remove(old.mark);old.material.dispose();}
}
// Keep the player mesh parts casting onto the black floor, including on mobile.
renderer.shadowMap.enabled=!mobilePerformanceMode;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(warmupRoom);
const warmupHud=document.createElement("div");warmupHud.id="warmupLoadingHud";
warmupHud.innerHTML='<div class="warmup-title">LOADING</div><div class="warmup-count"><span id="warmupPercent">0%</span><small>LOADING</small></div><div class="warmup-track"><i id="warmupProgress"></i></div>';
document.body.appendChild(warmupHud);
const warmupHudStyle=document.createElement("style");
warmupHudStyle.textContent="#warmupLoadingHud{position:fixed;z-index:145;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(155px,36vw);padding:5px 8px 5px;border:1px solid #48d7f0aa;border-radius:12px;background:linear-gradient(145deg,#061522ed,#0a2638e8);box-shadow:0 0 18px #00bce955,inset 0 0 12px #2ac9f322;color:#f2fbff;text-align:center;font-family:Arial,sans-serif;pointer-events:none;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);transition:opacity .35s ease,transform .35s ease}#warmupLoadingHud .warmup-title{font-size:10px;font-weight:900;letter-spacing:2.4px;color:#ffd700;text-shadow:0 0 8px #d99b00}#warmupLoadingHud .warmup-count{display:flex;align-items:baseline;justify-content:center;gap:5px;margin:1px 0 3px}#warmupLoadingHud #warmupPercent{font-size:19px;line-height:1;font-weight:900;text-shadow:0 0 9px #42dfff}#warmupLoadingHud .warmup-count small{font-size:7px;letter-spacing:1.4px;color:#b9d9e5}#warmupLoadingHud .warmup-track{height:3px;border-radius:9px;background:#19384a;overflow:hidden}#warmupLoadingHud .warmup-track i{display:block;width:0;height:100%;background:linear-gradient(90deg,#25bfe8,#ffe09a);box-shadow:0 0 8px #25cfff;transition:width .15s linear}#warmupLoadingHud .warmup-status{margin-top:5px;font-size:7px;letter-spacing:1.1px;color:#9ab9c8}#warmupLoadingHud.warmup-done{opacity:0;transform:translate(-50%,-12px)}";
document.head.appendChild(warmupHudStyle);
// Prepare the Loading Room only; keep inactive boss arenas out of the initial compile.
let warmupSceneReady=false;
warmupStartedAt=performance.now();
// Metro City is built only when the player selects it in the phone; never construct this optional map during iPhone startup.
player.position.set(0,0,0);
yaw=0;cameraPitch=0;moveX=moveY=0;cameraMoveX=cameraMoveY=0;
stageHalfX=58;stageHalfZ=58; // Huge loading-room shooting range: generous movement, firing lanes, and dodge space.
camera.position.set(0,4.6,8.2);camera.lookAt(0,1.5,0);
arenaBase.visible=false;skyGroup.visible=false;
stageGroups.forEach(g=>{if(g)g.visible=false;});
machineObjects.forEach(m=>m.visible=false);
rosterGroups.forEach(group=>group.forEach(enemy=>enemy.visible=false));
armyLineupGroups.forEach(group=>group.forEach(enemy=>enemy.visible=false));
powerPickupObjects.forEach(g=>g.visible=false);
warmupRoom.visible=true;
// Avoid compiling the entire hidden world roster on iPhone; the warm-up scene can render progressively.
if(mobilePerformanceMode){warmupSceneReady=true;}else{
 const warmupCompilePromise=typeof renderer.compileAsync==="function"?renderer.compileAsync(scene,camera).then(()=>true).catch(()=>true):Promise.resolve(true);
 warmupCompilePromise.then(()=>{warmupSceneReady=true;});
}
function finishWarmupRoom(){
 if(!warmupActive)return;
 warmupActive=false;
 gunFlashlight.visible=false;setSkyBeam(false);player.position.y=0;
 warmupRoom.visible=false;
 warmupHud.classList.add("warmup-done");
 setTimeout(()=>warmupHud.remove(),420);
 teleportToStage(-1);
}
function updateWarmupRoom(now){
 if(!warmupActive)return;
 const elapsed=Math.max(0,now-warmupStartedAt);
 const remaining=Math.max(0,30-Math.floor(elapsed/1000));
 // Sweep in a searching pattern around the player, then smoothly keep the light centered near them.
 for(const rig of warmSpotRigs){
  const searchRadius=3.1+1.15*Math.sin(now*.00022+rig.phase);
  const sweepX=player.position.x/9+Math.sin(now*.00038+rig.phase)*searchRadius;
  const sweepZ=player.position.z/9+Math.cos(now*.00029+rig.phase)*searchRadius*.72;
  if(rig.phase===1){
   rig.target.position.set(player.position.x*.32,0,player.position.z*.32);
   rig.spot.position.set(rig.target.position.x,19,rig.target.position.z+9);
   rig.pool.position.set(rig.target.position.x,.04,rig.target.position.z);
   rig.pool.material.opacity=.22+.025*Math.sin(now*.00065);
   rig.beam.position.set(rig.target.position.x,9,rig.target.position.z+4.5);
   rig.beam.rotation.z=0;rig.beam.rotation.x=-Math.atan2(9,18);
  }else{
   rig.target.position.set(sweepX,0,sweepZ);
   rig.spot.position.set(sweepX+Math.sin(now*.00038+rig.phase)*1.5,18,sweepZ-7.5);
   rig.pool.position.set(sweepX,.035,sweepZ);
   rig.pool.material.opacity=.18+.05*Math.sin(now*.0007+rig.phase);
   rig.beam.position.set((rig.spot.position.x+sweepX)*.5,9,(rig.spot.position.z+sweepZ)*.5);
   rig.beam.rotation.z=Math.atan2(rig.spot.position.x-sweepX,18);
   rig.beam.rotation.x=-Math.atan2(rig.spot.position.z-sweepZ,18);
  }
 }
 const stepNow=Math.floor(walkPhase/Math.PI);
 if(Math.abs(moveX)+Math.abs(moveY)>.025&&stepNow!==warmLastStepIndex){warmLastStepIndex=stepNow;addWarmGoldStep(stepNow);}
 for(let i=warmGoldSteps.length-1;i>=0;i--){const step=warmGoldSteps[i];const life=1.15-(now-step.bornAt)/1000;step.material.opacity=Math.max(0,life/1.15);if(life<=0){warmupRoom.remove(step.mark);step.material.dispose();warmGoldSteps.splice(i,1);}}
 if(elapsed>=20000&&elapsed<30000){setSkyBeam(true);player.position.y=THREE.MathUtils.clamp((elapsed-20000)/10000*6,0,6);}else if(elapsed<20000){setSkyBeam(false);player.position.y=0;}
 const percent=document.querySelector("#warmupPercent");
 const progress=document.querySelector("#warmupProgress");
 const loaded=Math.min(100,Math.floor(elapsed/30000*100));
 if(percent&&percent.textContent!==loaded+"%")percent.textContent=loaded+"%";
 if(progress)progress.style.width=loaded+"%";
 if(elapsed>=30000&&warmupSceneReady)finishWarmupRoom();
 else if(elapsed>=30000){const status=warmupHud.querySelector(".warmup-status");if(status)status.textContent="FINISHING ARENA SETUP…";}
}

let companionNextAttack=0;function companionAttack(now){companionLaunched=false;droneExtras.forEach(obj=>obj.visible=false);return;/* Disabled while companion designs are being reworked. */if(companionLaunched&&now>=companionLaunchUntil){companionLaunched=false;companionRecallStarted=now;companionCooldownUntil=now+120000;companionLaunchButton.classList.remove("launched");companionLaunchButton.classList.add("companion-cooldown");companionLaunchButton.disabled=true;companionLaunchButton.setAttribute("aria-label","Companion cooldown: 2 minutes");}if(!companionLaunched||equippedDrone===0||now<companionNextAttack)return;let target=null,best=3.7;for(const group of allEnemyGroups())for(const enemy of group){const u=enemy.userData;if(!u.alive||!enemy.visible)continue;const d=Math.hypot(player.position.x-enemy.position.x,player.position.z-enemy.position.z);if(d<best){best=d;target=enemy}}if(!target)return;companionNextAttack=now+1150;const u=target.userData;triggerEnemyHitReaction(target,now);u.health=Math.max(0,u.health-(u.boss?18:32));u.healthBar.scale.x=Math.max(.001,u.health/u.maxHealth);u.healthBar.position.x=-(1-u.health/u.maxHealth)*(u.boss?.75:.45);u.healthBar.material.color.set(u.health/u.maxHealth>.5?0x53e38a:u.health/u.maxHealth>.25?0xffc34d:0xff4b59);const hit=new THREE.Vector3(target.position.x,1.25,target.position.z);const flash=new THREE.Mesh(new THREE.SphereGeometry(.58,10,8),new THREE.MeshBasicMaterial({color:droneCatalog[equippedDrone].color,transparent:true,opacity:.9}));flash.position.copy(hit);scene.add(flash);fx.push({obj:flash,life:.32,velocity:new THREE.Vector3(0,.32,0)});if(u.health<=0){showEnemyKillPoints(target);showMiddleMinionExplosion(target);registerBossCompanionUnlock(target);registerEnemyComboKill(now);sound("enemyKill",weaponDefs[weaponIndex]);u.alive=false;u.deathStartedAt=now;u.disappearAt=now+1350;setEnemyRespawn(target,now);u.deathTiltX=Math.PI/2;u.deathTiltZ=.08;u.healthBarGroup.visible=false;const tag=target.getObjectByName("enemyNameLabel");if(tag)tag.visible=false;const badge=target.getObjectByName("bossIdentificationBadge");if(badge)badge.visible=false}}
let nextPowerPickupCheck=0,lastMobileFrameTime=0;function animate(){
 // Schedule the next frame before optional ambient work so one decorative NPC update cannot stop the render loop.
 requestAnimationFrame(animate);
 const ambientClock=performance.now()*0.001;
 {const frameStamp=performance.now();document.body.classList.toggle("loading-level29",warmupActive);if(mobilePerformanceMode&&frameStamp-lastMobileFrameTime<16.67)return;lastMobileFrameTime=frameStamp;const enemyNow=frameStamp;/* Keep the startup HUD alive before any optional gameplay/ambient systems run. */if(warmupActive){try{updateWarmupRoom(enemyNow);}catch(error){console.error('Warm-up update failed:',error);const panel=document.getElementById('bootError'),out=document.getElementById('bootErrorText');if(panel&&out){panel.style.display='block';out.textContent='Warm-up update failed: '+(error?.stack||error);}}}if(warmupActive){renderer.render(scene,camera);return;}/* Full-scene NPC traversal is deferred until startup finishes and runs only after the mobile frame throttle. */if(!warmupActive&&(Math.floor(ambientClock*15)%4)===0){try{updateLivingWorldNPCs(scene,ambientClock);}catch(error){console.warn('Living-world ambient update skipped:',error);}}if(reactorCore){const floatY=9.2+Math.sin(enemyNow*.00125)*.34;const pulse=1+Math.sin(enemyNow*.0021)*.035;reactorCore.position.y=floatY;reactorCore.scale.setScalar(pulse*(1+(personalReactorLevel-1)*.055));if(reactorInner){reactorInner.position.copy(reactorCore.position);reactorInner.scale.setScalar((1+(personalReactorLevel-1)*.08)*(1+Math.sin(enemyNow*.0021)*.045));}if(reactorGlow){reactorGlow.position.copy(reactorCore.position);reactorGlow.scale.setScalar((1+(personalReactorLevel-1)*.08)*(1+Math.sin(enemyNow*.0018)*.055));}if(reactorLight){reactorLight.position.copy(reactorCore.position);reactorLight.intensity=12.5+Math.sin(enemyNow*.002)*1.4;}}updateComboMultiplier(enemyNow);triggerReloadSkyLightning(enemyNow);companionAttack(enemyNow);emitReloadFreezeParticles(enemyNow);if(reloadShootDeadline>0){if(enemyNow>reloadShootDeadline)resetReloadPower();else updateReloadPowerTimer();}if(!warmupActive&&activeStage!==-1){for(const group of allEnemyGroups()){for(const enemy of group){const u=enemy.userData;if(!enemy.visible&&!(activeStage===-1&&!u.alive&&u.respawnAt>0))continue;if(u.hitReactionUntil>enemyNow){const hitProgress=1-(u.hitReactionUntil-enemyNow)/180;enemy.scale.setScalar(1+.045*Math.sin(Math.PI*hitProgress));}else if(enemy.scale.x!==1||enemy.scale.y!==1||enemy.scale.z!==1){enemy.scale.set(1,1,1);}/* DEV ROOM ONLY: enemies keep their current facing direction and never turn to track the player. All other maps retain the normal 80ms facing refresh. */if(activeStage!==-1&&u.alive&&enemyNow-(u.lastFacingUpdate||0)>=80){u.lastFacingUpdate=enemyNow;const dx=player.position.x-enemy.position.x,dz=player.position.z-enemy.position.z;if(dx*dx+dz*dz>.0001)enemy.rotation.y=Math.atan2(-dx,-dz);}if(!u.alive&&u.deathStartedAt){const fallProgress=THREE.MathUtils.clamp((enemyNow-u.deathStartedAt)/520,0,1);const fallTargetX=u.deathTiltX||Math.PI/2;const easedFall=fallProgress*fallProgress*(3-2*fallProgress);enemy.rotation.x=fallTargetX*easedFall;enemy.rotation.z=(u.deathTiltZ||0)*easedFall;if(enemyNow>=u.disappearAt)enemy.visible=false;}if(activeStage===-1&&!u.alive&&u.respawnAt>0&&enemyNow>=u.respawnAt){u.alive=true;u.deathStartedAt=0;u.disappearAt=0;enemy.visible=true;enemy.position.copy(u.homePos);enemy.rotation.set(0,0,0);const nameTag=enemy.getObjectByName("enemyNameLabel");if(nameTag)nameTag.visible=true;const bossBadge=enemy.getObjectByName("bossIdentificationBadge");if(bossBadge)bossBadge.visible=true;u.health=u.maxHealth;u.healthBarGroup.visible=true;u.healthBar.scale.x=1;u.healthBar.position.x=.025;u.healthBar.material.color.set(0x53e38a);enemy.traverse(o=>{if(o.material&&o.material.color){o.material.transparent=false;o.material.opacity=1}})}}}}skyGroup.position.copy(camera.position);if(activeStage>=0&&stageGroups[activeStage]){const wg=stageGroups[activeStage].getObjectByName("mapRain");if(wg)wg.children.forEach(d=>{d.position.x=player.position.x+(d.position.x%110);d.position.z=player.position.z+(d.position.z%75);d.position.y-=.016*22;if(d.position.y<1)d.position.y=26+Math.random()*12});stageGroups[activeStage].children.forEach(m=>{if(m.userData.meteor){m.position.x-=.016*18*m.userData.drift;m.position.y-=.016*12*m.userData.drift;if(m.position.y<8)m.position.set(player.position.x+(Math.random()-.5)*180,50+Math.random()*40,player.position.z-100-Math.random()*80)}})}nearbyMachine=null;let nearestMachineDistance=Infinity;if((activeStage===-1||activeStage===-4)&&!warmupActive){const facing=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));for(const obj of machineObjects){if(!obj.visible)continue;const toMachine=new THREE.Vector3(obj.position.x-player.position.x,0,obj.position.z-player.position.z);const d=toMachine.length();const inFront=d>0?facing.dot(toMachine.normalize())>.5:false;if(d<5.5&&inFront&&d<nearestMachineDistance){nearestMachineDistance=d;nearbyMachine=machineStations.find(s=>s.id===obj.userData.stationId)}}}useMachineBtn.classList.toggle("visible",(activeStage===-1||activeStage===-4)&&!warmupActive&&nearestMachineDistance<5.5&&!!nearbyMachine);const dt=Math.min(clock.getDelta(),.035),now=performance.now();updatePowerState(now);updatePowerHud(now);if(powerState.god&&health<100){health=100;updateHud();}powerPickupObjects.forEach(g=>{if(g.visible){g.rotation.y+=dt*1.15;g.position.y=.72+Math.sin(now*.0025+g.userData.index)*.15;g.userData.halo.rotation.z=now*.001;}});if(activeStage===-1&&now>=nextPowerPickupCheck){nextPowerPickupCheck=now+100;for(const g of powerPickupObjects){if(g.visible&&Math.hypot(player.position.x-g.position.x,player.position.z-g.position.z)<1.55){g.visible=false;pickupPower(g.userData.powerId,now);}}if(powerPickupObjects.every(g=>!g.visible)&&!powerPickupRespawnAt)powerPickupRespawnAt=now+60000;if(powerPickupRespawnAt&&now>=powerPickupRespawnAt)placePowerLineup();}const playerIsStill=Math.abs(moveX)+Math.abs(moveY)<.025&&dodgeTime<=0;phoneIdleTime=playerIsStill?phoneIdleTime+dt:0;const paparazzi=phoneIdleTime>=10;if(paparazzi){phoneOrbitAngle+=dt*.72;if(now>=phoneNextPhoto){dronePhotoFlash();phoneNextPhoto=now+380+Math.random()*420}}else{phoneOrbitAngle=THREE.MathUtils.damp(phoneOrbitAngle,0,1.8,dt);phoneNextPhoto=now+250}const activePaparazzi=paparazzi&&equippedDrone===0;const specialIdle=phoneIdleTime>=10&&equippedDrone>0;const droneTarget=activePaparazzi?player.position.clone().add(new THREE.Vector3(Math.cos(phoneOrbitAngle)*2.25,3.35+Math.sin(phoneOrbitAngle*2)*.08,Math.sin(phoneOrbitAngle)*2.25)):player.position.clone().add(new THREE.Vector3(Math.sin(yaw)*.9+Math.sin(now*.0017)*.62,1.52+Math.sin(now*.0022)*.025,Math.cos(yaw)*.95+Math.cos(now*.0014)*.08));if(equippedDrone>0&&droneExtras[equippedDrone]){const d=droneExtras[equippedDrone];d.rotation.y=now*.001*(equippedDrone%2?1.5:-1.2);d.rotation.z=specialIdle?Math.sin(now*.003)*.7:Math.sin(now*.0018)*.06;d.position.y=specialIdle?Math.sin(now*.0025)*.28:Math.sin(now*.0018)*.025;if(specialIdle){const phase=now*.002;d.position.x=Math.cos(phase)*(.48+equippedDrone*.012);d.position.z=Math.sin(phase)*(.12+equippedDrone*.012)}}scoutDrone.visible=true;droneExtras.forEach(obj=>{obj.visible=false});if(companionRecallStarted>0&&now-companionRecallStarted>=650)companionRecallStarted=0;const explosionCdLeft=Math.max(0,playerExplosionCooldownUntil-now);if(explosionCdLeft>0){companionLaunchButton.disabled=true;companionLaunchButton.classList.add("companion-cooldown");companionLaunchButton.textContent=String(Math.ceil(explosionCdLeft/1000));companionLaunchButton.setAttribute("aria-label","Explosion cooldown: "+Math.ceil(explosionCdLeft/1000)+" seconds");}else{companionLaunchButton.disabled=false;companionLaunchButton.classList.remove("companion-cooldown");companionLaunchButton.textContent="💥";companionLaunchButton.setAttribute("aria-label","Player explosion blast");}phoneBody.visible=true;backPanel.visible=true;phoneCamera.visible=true;phoneLens.visible=true;goldB.visible=true;phoneFlash.visible=true;flashSprite.visible=true;scoutDrone.position.lerp(droneTarget,1-Math.exp(-dt*(paparazzi?2.4:5.8)));scoutDrone.rotation.y=THREE.MathUtils.damp(scoutDrone.rotation.y,paparazzi?phoneOrbitAngle+Math.PI/2:yaw+Math.sin(now*.0014)*.035,paparazzi?2.5:3.5,dt);scoutDrone.rotation.z=THREE.MathUtils.damp(scoutDrone.rotation.z,paparazzi?-.12:Math.sin(now*.0018)*.025,3,dt);scoutDrone.rotation.x=THREE.MathUtils.damp(scoutDrone.rotation.x,paparazzi?-.25:Math.sin(now*.0013)*.018,3,dt);if(droneFlashTime>0){droneFlashTime=Math.max(0,droneFlashTime-dt);phoneFlash.intensity=4.5*(droneFlashTime/.16);flashSprite.material.opacity=droneFlashTime/.16;flashSprite.scale.setScalar(1.25+((.16-droneFlashTime)/.16)*.7)}else{phoneFlash.intensity=0;flashSprite.material.opacity=0}if(reloading&&now>=reloadUntil){ammo=weaponDefs[weaponIndex].mag;reloading=false;sound('reloadEnd',weaponDefs[weaponIndex]);updateHud()}if(reloadShootDeadline>0&&now>=reloadShootDeadline)resetReloadPower();updateReloadPowerTimer();dodgeCooldown=Math.max(0,dodgeCooldown-dt);dodgeTime=Math.max(0,dodgeTime-dt);yaw=THREE.MathUtils.euclideanModulo(yaw-cameraMoveX*.0065+Math.PI,Math.PI*2)-Math.PI;cameraPitch=THREE.MathUtils.clamp(cameraPitch-cameraMoveY*.004,-.55,.55);cameraMoveX=0;cameraMoveY=0;forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));const move=forward.clone().multiplyScalar(-moveY).add(right.clone().multiplyScalar(moveX));if(move.lengthSq()>1)move.normalize();const previousPlayerZ=player.position.z;player.position.addScaledVector(move,13.464*dt*powerState.speed*footwearMoveMultiplier);if(activeStage>=0&&factionGateBlocked(activeStage,previousPlayerZ,player.position.z)){player.position.z=previousPlayerZ>zoneGateZ[0]?zoneGateZ[0]+3:previousPlayerZ>zoneGateZ[1]?zoneGateZ[1]+3:zoneGateZ[2]+3;hint.textContent="REPOSITORY: ShooterLand · CHECKPOINT LOCKED · DEFEAT THE GENERAL AND ARMY TO ADVANCE";}if(now<forwardDashUntil){const dashForward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));player.position.addScaledVector(dashForward,38*dt*powerState.speed);}if(dodgeTime>0)player.position.addScaledVector(right,dodgeDir*dt*13*powerState.speed*footwearDodgeMultiplier);if(!warmupActive){player.position.y=0;}player.rotation.y=yaw;const moving=move.lengthSq()>.001;
movementBlend=THREE.MathUtils.damp(movementBlend,moving?1:0,moving?10:8,dt);
// GROUNDED LOCOMOTION: shorter stride and a flatter planted-foot phase reduce skating.
if(moving){walkPhase+=dt*(10.8+Math.min(1,move.length())*.9);updateFireFootsteps();}
const gait=Math.sin(walkPhase),oppositeGait=Math.sin(walkPhase+Math.PI);
const stride=gait*.39*movementBlend;
const leftToeLift=Math.max(0,gait)*.19*movementBlend,rightToeLift=Math.max(0,oppositeGait)*.19*movementBlend;
if(dodgeTime>0){
 if(moving){leftLeg.rotation.x=stride-.55;rightLeg.rotation.x=-stride+.48;leftBoot.rotation.x=leftToeLift;rightBoot.rotation.x=rightToeLift;leftArm.rotation.x=1.0-stride*.4;rightArm.rotation.x=1.0+stride*.4;}
 else{leftLeg.rotation.x=-.55;rightLeg.rotation.x=.48;leftBoot.rotation.x=rightBoot.rotation.x=0;}
 const dodgeBlend=Math.sin((dodgeTime/.34)*Math.PI);player.rotation.z=THREE.MathUtils.damp(player.rotation.z,-dodgeDir*.22*dodgeBlend,16,dt);body.rotation.z=THREE.MathUtils.damp(body.rotation.z,0,10,dt);body.rotation.x=THREE.MathUtils.damp(body.rotation.x,0,10,dt);
}else{
 if(moving){leftLeg.rotation.x=stride;rightLeg.rotation.x=-stride;leftBoot.rotation.x=leftToeLift;rightBoot.rotation.x=rightToeLift;leftBoot.rotation.z=-move.x*.045*movementBlend;rightBoot.rotation.z=-move.x*.045*movementBlend;leftArm.rotation.x=1.0-stride*.4;rightArm.rotation.x=1.0+stride*.4;const leanSide=-move.x*.11*movementBlend,leanForward=move.y*.055*movementBlend;player.rotation.z=THREE.MathUtils.damp(player.rotation.z,leanSide,10,dt);player.rotation.x=THREE.MathUtils.damp(player.rotation.x,leanForward,9,dt);body.rotation.z=THREE.MathUtils.damp(body.rotation.z,-move.x*.03*movementBlend,11,dt);body.rotation.x=THREE.MathUtils.damp(body.rotation.x,move.y*.022*movementBlend,11,dt);leftLeg.rotation.z=THREE.MathUtils.damp(leftLeg.rotation.z,-move.x*.03,10,dt);rightLeg.rotation.z=THREE.MathUtils.damp(rightLeg.rotation.z,-move.x*.03,10,dt);}
 else{player.rotation.z=THREE.MathUtils.damp(player.rotation.z,0,8,dt);player.rotation.x=THREE.MathUtils.damp(player.rotation.x,0,8,dt);body.rotation.z=THREE.MathUtils.damp(body.rotation.z,0,9,dt);body.rotation.x=THREE.MathUtils.damp(body.rotation.x,0,9,dt);leftLeg.rotation.x=THREE.MathUtils.damp(leftLeg.rotation.x,0,8,dt);rightLeg.rotation.x=THREE.MathUtils.damp(rightLeg.rotation.x,0,8,dt);leftLeg.rotation.z=THREE.MathUtils.damp(leftLeg.rotation.z,0,8,dt);rightLeg.rotation.z=THREE.MathUtils.damp(rightLeg.rotation.z,0,8,dt);leftBoot.rotation.x=THREE.MathUtils.damp(leftBoot.rotation.x,0,9,dt);rightBoot.rotation.x=THREE.MathUtils.damp(rightBoot.rotation.x,0,9,dt);leftBoot.rotation.z=THREE.MathUtils.damp(leftBoot.rotation.z,0,9,dt);rightBoot.rotation.z=THREE.MathUtils.damp(rightBoot.rotation.z,0,9,dt);}
}if(weaponIndex>=0){if(weaponDefs[weaponIndex].type==='pistol'&&fireHeld){/* Pistol shell-guard stance: right arm aims one-handed; left arm rises across the brow, elbows flared outward. */leftArm.rotation.x=1.34;leftArm.rotation.z=.92;rightArm.rotation.x=1.18;rightArm.rotation.z=-.48;}else{leftArm.rotation.x=1.08;leftArm.rotation.z=.52;rightArm.rotation.x=1.08;rightArm.rotation.z=-.18;}}gunRoot.rotation.x=-pitch*.4;if(now>=dualGunActiveUntil&&dualGunActiveUntil>0){dualGunActiveUntil=0;duplicateGunRoot.clear();updateDualGunButton(now)}else updateDualGunButton(now);if(fireHeld)shoot();if(!warmupActive&&activeStage!==-1&&powerState.drone&&now-powerState.lastDroneShot>520/powerState.speed){let target=null,best=Infinity;const aimForward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));for(const group of allEnemyGroups())for(const enemy of group){if(!enemy.userData.alive)continue;const to=enemy.position.clone().sub(player.position);const along=to.dot(aimForward);if(along<2||along>95)continue;const sideDist=to.clone().addScaledVector(aimForward,-along).length();if(sideDist>7)continue;const score=sideDist+along*.012;if(score<best){best=score;target=enemy}}if(target&&best<8){powerState.lastDroneShot=now;const origin=scoutDrone.position.clone(),aim=target.position.clone().add(new THREE.Vector3(0,target.userData.boss?6.2:1.15,0)).sub(origin).normalize();const orb=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshBasicMaterial({color:0x8dffb5,emissive:0x24ff91}));orb.position.copy(origin);scene.add(orb);projectiles.push({mesh:orb,dir:aim,speed:52,life:2});}}
cameraKick=THREE.MathUtils.damp(cameraKick,0,6.8,dt);cameraOffset.set(Math.sin(yaw)*5,3.2+cameraPitch*2+cameraKick*.045,Math.cos(yaw)*5.5);const desired=player.position.clone().add(cameraOffset);camera.position.lerp(desired,1-Math.exp(-dt*8.5));lookTarget.copy(player.position).add(new THREE.Vector3(-Math.sin(yaw)*2,1.35+cameraPitch*2.2+cameraKick*.28,-Math.cos(yaw)*2));camera.lookAt(lookTarget);
for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i],projectilePreviousZ=p.mesh.position.z;p.mesh.position.addScaledVector(p.dir,p.speed*dt);p.life-=dt;let gateHit=false;if(activeStage>=0&&p.dir.z<0){const roster=bossStages[activeStage].roster,level=updateZoneProgress(roster);for(let gi=0;gi<3;gi++)if(level<=gi+1&&projectilePreviousZ>zoneGateZ[gi]&&p.mesh.position.z<=zoneGateZ[gi])gateHit=true;}if(gateHit){scene.remove(p.mesh);projectiles.splice(i,1);continue;}let enemyHit=null;if(!warmupActive){for(const group of allEnemyGroups()){for(const enemy of group){const u=enemy.userData;if(!u.alive||!enemy.visible)continue;const dx=p.mesh.position.x-enemy.position.x,dy=p.mesh.position.y-(enemy.position.y+(u.boss?6.2:1.15)),dz=p.mesh.position.z-enemy.position.z,hitRadius=u.boss?5.0:1.0;if(dx*dx+dy*dy+dz*dz<hitRadius*hitRadius){enemyHit=enemy;break}}if(enemyHit)break}}if(enemyHit){const u=enemyHit.userData,hit=p.mesh.position.clone(),bloodColor=({human:0xd9233d,witch:0x49d65a,dragon:0xff742b,wolf:0x9a4d3d,engineer:0xff8b3d,chef:0xe65d32,roach:0x8acb35,alien:0x28d9c5,knight:0xff9c37})[u.type]||0xd9233d;scene.remove(p.mesh);projectiles.splice(i,1);sound('enemyHit',weaponDefs[weaponIndex]);triggerEnemyHitReaction(enemyHit,performance.now());u.health=Math.max(0,u.health-(u.boss?24:35)*powerState.damage);if(powerState.insta)u.health=0;if(powerState.fire){const flame=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0xff5a16,emissive:0xff2600}));flame.position.copy(hit);scene.add(flame);fx.push({obj:flame,life:.22,velocity:new THREE.Vector3(0,.8,0)});}const fill=u.healthBar;fill.scale.x=Math.max(.001,u.health/u.maxHealth);fill.position.x=-(1-u.health/u.maxHealth)*(u.boss?.75:.45);fill.material.color.set(u.health/u.maxHealth>.5?0x53e38a:u.health/u.maxHealth>.25?0xffc34d:0xff4b59);for(let n=0;n<3;n++){const drop=new THREE.Mesh(new THREE.SphereGeometry(.045+Math.random()*.025,5,4),new THREE.MeshBasicMaterial({color:bloodColor}));drop.position.copy(hit);scene.add(drop);fx.push({obj:drop,life:.3+Math.random()*.35,velocity:new THREE.Vector3((Math.random()-.5)*3,Math.random()*2.3,(Math.random()-.5)*3),blood:true})}if(u.health<=0){showEnemyKillPoints(enemyHit);showMiddleMinionExplosion(enemyHit);registerBossCompanionUnlock(enemyHit);registerEnemyComboKill(performance.now());sound('enemyKill',weaponDefs[weaponIndex]);u.alive=false;u.deathStartedAt=performance.now();u.disappearAt=u.deathStartedAt+1350;u.respawnAt=activeStage===-1?u.deathStartedAt+5000:0;u.deathTiltX=(p.dir.z>=0?1:-1)*Math.PI/2;u.deathTiltZ=(p.dir.x>=0?-1:1)*.08;u.healthBarGroup.visible=false;const nameTag=enemyHit.getObjectByName("enemyNameLabel");if(nameTag)nameTag.visible=false;const bossBadge=enemyHit.getObjectByName("bossIdentificationBadge");if(bossBadge)bossBadge.visible=false;}}else if(p.life<=0||(activeStage===-1&&(Math.abs(p.mesh.position.x)>165||Math.abs(p.mesh.position.z)>155))||(activeStage!==-1&&(Math.abs(p.mesh.position.x)>115||Math.abs(p.mesh.position.z)>65))){const hit=p.mesh.position.clone();scene.remove(p.mesh);for(let n=0;n<1;n++){const spark=new THREE.Mesh(new THREE.SphereGeometry(.02,4,3),new THREE.MeshBasicMaterial({color:0xffc76b}));spark.position.copy(hit);scene.add(spark);fx.push({obj:spark,life:.12+Math.random()*.1,velocity:new THREE.Vector3((Math.random()-.5)*2,Math.random()*1.5,(Math.random()-.5)*2)})}projectiles.splice(i,1)}}
for(let i=fx.length-1;i>=0;i--){const effect=fx[i];effect.life-=dt;if(effect.explosionRing){const progress=1-effect.life/.72;effect.obj.scale.setScalar(1+progress*effect.maxScale);effect.obj.material.opacity=Math.max(0,effect.life/.72);effect.obj.position.y=.12+progress*.15;}if(effect.explosionCore){effect.obj.scale.setScalar(1+(.42-effect.life)/.42*4);effect.obj.material.opacity=Math.max(0,effect.life/.42);}if(effect.wind){if(effect.forward)effect.obj.position.addScaledVector(forward,dt*4.2);else effect.obj.position.addScaledVector(right,-effect.side*dt*4.2);effect.obj.children.forEach(line=>{line.material.opacity=Math.max(0,effect.life/.32)})}if(effect.velocity){effect.obj.position.addScaledVector(effect.velocity,dt);if(!effect.pointMarker)effect.velocity.y-=effect.casing?4.2:2.6;if(effect.obj.material&&effect.obj.material.transparent)effect.obj.material.opacity=Math.max(0,effect.life/(effect.pointMarker?.25:.22))}if(effect.life<=0){scene.remove(effect.obj);if(effect.wind)effect.obj.children.forEach(line=>{line.geometry.dispose();line.material.dispose()});if(effect.obj.geometry&&!effect.sharedGeometry)effect.obj.geometry.dispose();if(effect.obj.material)effect.obj.material.dispose();fx.splice(i,1)}}
if(ufoEscapeActive){const escapeElapsed=enemyNow-ufoEscapeStartedAt;if(escapeElapsed>=7000){ufoEscapeActive=false;setSkyBeam(false);player.position.set(96,0,48);player.position.y=0;player.rotation.x=0;player.rotation.z=0;body.rotation.x=0;body.rotation.z=0;rosterGroups.forEach(group=>group.forEach(enemy=>enemy.visible=false));armyLineupGroups.forEach(group=>group.forEach(enemy=>enemy.visible=false));yaw=0;cameraPitch=0;moveX=moveY=0;cameraMoveX=cameraMoveY=0;resetMove();hint.textContent="REPOSITORY: ShooterLand · UFO SAFE ZONE · ENEMIES CLEAR";}}if(activeStage>=0&&rosterGroups[bossStages[activeStage].roster]?.[0]){const bossTarget=rosterGroups[bossStages[activeStage].roster][0].position,bossDx=bossTarget.x-player.position.x,bossDz=bossTarget.z-player.position.z,bossDistance=Math.hypot(bossDx,bossDz),bossBearing=Math.atan2(-bossDx,-bossDz),relativeBearing=THREE.MathUtils.euclideanModulo(bossBearing-yaw+Math.PI,Math.PI*2)-Math.PI;bossDirectionHud.style.display="block";bossDirectionArrow.style.transform="rotate("+(relativeBearing*180/Math.PI)+"deg)";bossDirectionDistance.textContent=Math.round(bossDistance)+" m";}else bossDirectionHud.style.display="none";playerSpotBeam.position.x=player.position.x;playerSpotBeam.position.z=player.position.z;playerSpotCore.position.x=player.position.x;playerSpotCore.position.z=player.position.z;playerSpotPool.position.x=player.position.x;playerSpotPool.position.z=player.position.z;playerSpotLight.position.set(player.position.x,40,player.position.z);playerSpotLight.target.position.set(player.position.x,player.position.y+.05,player.position.z);renderer.render(scene,camera)}
function resizeGame(){const w=Math.max(1,document.documentElement.clientWidth||innerWidth),h=Math.max(1,window.visualViewport?.height||document.documentElement.clientHeight||innerHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);renderer.setPixelRatio(Math.min(devicePixelRatio,mobilePerformanceMode?.9:1.25));}window.addEventListener('resize',resizeGame);window.visualViewport?.addEventListener('resize',resizeGame);window.addEventListener('orientationchange',()=>setTimeout(resizeGame,150));resizeGame();animate();
}
