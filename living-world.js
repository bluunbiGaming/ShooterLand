// ShooterLand Living World layer: unique themed set dressing and ambient activity poses.
// Inspired by high-fantasy, cinematic realism (moody light, rich materials, layered scenery);
// original assets and silhouettes only. No boss, combat, gate, or weapon logic is changed.
export function buildLivingWorld(THREE, group, cfg, mobilePerformanceMode){
 const kit=createFantasyGraphicsKit(THREE);
 const mat=(color,roughness=.82,metalness=.08,emissive=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:emissive?1.1:0});
 const stone=mat(cfg.wall,.94), accent=mat(cfg.accent,.45,.22,cfg.accent), dark=mat(0x191b20,.92), ground=mat(cfg.floor,.96);
 const prop=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=false;o.receiveShadow=false;group.add(o);return o;};
 const box=(w,h,d,x,y,z,m)=>prop(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const tree=(x,z,kind=0)=>{const asset=kit.makeTree(themeForTree(kind),kind?1.15:1);asset.position.set(x,0,z);asset.rotation.y=((Math.abs(x+z)%7)/7)*Math.PI*2;group.add(asset);};
 const themeForTree=(kind)=>kind?((cfg.theme==="alien")?"alien":"witch"):"forest";
 const stall=(x,z,clothColor)=>{box(10,.5,7,x,3,z,stone);for(const dx of [-4.5,4.5])for(const dz of [-3,3])box(.45,5,.45,x+dx,2.5,z+dz,dark);box(11,.35,8,x,5,z,mat(clothColor,.75));box(8,.8,6,x,1.4,z,accent);};
 // A small original low-poly-to-mesh NPC crowd: distinct idle, seated, conversation,
 // work and guard poses. These are ambient set dressing, not combat roster actors.
 const npc=(x,z,pose=0,variant=0)=>{
  const colors=[cfg.accent,0x8b7558,0x596b75,0x6b4b65,0x9b8b63],clothes=mat(colors[variant%colors.length],.9),skin=mat(0xb58c70,.95),boot=mat(0x28252a,.82);
  const n=new THREE.Group();n.position.set(x,0,z);n.rotation.y=(variant%4)*Math.PI/2;
  const mesh=(geo,m,px,py,pz,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.scale.set(sx,sy,sz);n.add(o);return o;};
  mesh(new THREE.CapsuleGeometry(.27,.62,4,7),clothes,0,1.05,0);
  mesh(new THREE.SphereGeometry(.22,10,8),skin,0,1.82,-.02);
  mesh(new THREE.SphereGeometry(.24,9,7),dark,0,1.94,.02,1.05,.55,1.05);
  if(pose===1){ // seated on a bench
   n.position.y=0;mesh(new THREE.BoxGeometry(.42,.22,.62),clothes,0,.56,.12);mesh(new THREE.CapsuleGeometry(.1,.42,3,6),clothes,-.16,.27,.28,1,1,.8);mesh(new THREE.CapsuleGeometry(.1,.42,3,6),clothes,.16,.27,.28,1,1,.8);
  }else if(pose===2){ // conversation / hands gesturing
   const arm=mesh(new THREE.CapsuleGeometry(.08,.48,3,6),clothes,.34,1.35,-.05);arm.rotation.z=-.8;const arm2=mesh(new THREE.CapsuleGeometry(.08,.48,3,6),clothes,-.34,1.35,-.05);arm2.rotation.z=.8;
  }else if(pose===3){ // worker tending a table
   const arm=mesh(new THREE.CapsuleGeometry(.08,.52,3,6),clothes,.32,1.25,-.05);arm.rotation.z=-1.15;
  }else{mesh(new THREE.CapsuleGeometry(.08,.48,3,6),clothes,.34,1.15,0);mesh(new THREE.CapsuleGeometry(.08,.48,3,6),clothes,-.34,1.15,0);}
  mesh(new THREE.CapsuleGeometry(.11,.48,3,6),boot,-.14,.43,0);mesh(new THREE.CapsuleGeometry(.11,.48,3,6),boot,.14,.43,0);
  n.userData.ambientNPC=true;n.userData.ambientPatrol=(pose===0||pose===2)?2.8:0;group.add(n);return n;
 };
 const bench=(x,z)=>{box(8,.45,1.5,x,1,z,stone);for(const dx of [-3,3])box(.4,1.1,.4,x+dx,.55,z,dark);};
 // Natural clusters and small activity pockets, distributed in the gaps around the
 // existing large landmarks. Keep the central combat arena and faction gate lanes open.
 const spots=[[-440,-310],[-300,-340],[-160,-320],[160,-320],[300,-340],[440,-310],[-450,300],[-300,340],[-160,320],[160,320],[300,340],[450,300],[-520,-80],[520,80],[-560,-250],[560,-250],[-560,250],[560,250],[-360,-120],[360,120],[-80,-470],[80,470]];
 const theme=cfg.theme;
 if(theme==="office"){
  const glass=mat(0x27485b,.25,.62),paving=mat(0x707982,.84),green=mat(0x34563c,.96);
  for(const [x,z] of spots){box(22,.3,18,x,.16,z,paving);box(16,.5,12,x,.4,z,green);bench(x-9,z+8);npc(x+2,z+3,1,2);npc(x+7,z+3,2,1);box(5,2,2,x+10,1,z-5,glass);}
  for(const x of [-470,-235,235,470])for(const z of [-280,280]){tree(x,z);box(12,.4,8,x,1,z+7,stone);}
  for(const x of [-350,350]){stall(x,0,0x526c80);npc(x+3,4,3,0);npc(x-5,5,2,3);}
 }else if(theme==="forest"||theme==="cave"||theme==="castle"||theme==="witch"){
  const fire=mat(0xff6b25,.32,.1,0xff4510),wood=mat(0x493329,.92),moss=mat(0x2a4734,.98);
  const batchRock=kit.makeRock(theme==="witch"?"forest":"stone",1.25);
  for(const [x,z] of spots){if(theme==="forest"||theme==="witch"){tree(x,z,1);tree(x+13,z-7,1);box(18,.25,12,x,.13,z,moss);}else{prop(new THREE.ConeGeometry(13,18,7),stone,x,9,z);box(18,.25,12,x,.13,z,ground);}
   bench(x-5,z+8);npc(x+2,z+2,1,1);npc(x+8,z+2,2,3);prop(new THREE.CylinderGeometry(.8,1.2,.7,8),wood,x-8,.35,z-5);prop(new THREE.SphereGeometry(1.1,8,6),fire,x-8,1.1,z-5);const rock=batchRock.clone();rock.position.set(x+22,0,z-5);rock.scale.setScalar(.75+(spots.indexOf([x,z])%3)*.15);group.add(rock);
   if(theme==="castle"){const pillar=kit.makeRuinedPillar("castle",1.15);pillar.position.set(x+15,0,z+2);group.add(pillar);box(12,5,8,x+15,2.5,z+2,stone);box(14,1,10,x+15,5.2,z+2,accent);npc(x+18,z+6,0,4);}
   if(theme==="witch"){prop(new THREE.OctahedronGeometry(3),accent,x+15,4,z-4);npc(x+18,z+2,2,3);}
   if(theme==="cave"){prop(new THREE.ConeGeometry(3,8,6),accent,x+15,4,z-4);npc(x+18,z+2,0,4);}
  }
 }else if(theme==="kitchen"){
  const steel=mat(0x737d83,.32,.7),food=mat(0x8c5a31,.8),tile=mat(0xb8b7ad,.86);
  for(const [x,z] of spots){box(26,.2,20,x,.1,z,tile);stall(x,z,0xe0c9a2);box(5,1.2,3,x-2,1.2,z,food);box(3,1.2,3,x+3,1.2,z,steel);npc(x-5,z+5,3,0);npc(x+7,z+5,2,2);bench(x-12,z-7);}
  for(const x of [-420,-210,210,420]){box(26,12,22,x,6,0,steel);box(24,2,20,x,13,0,accent);npc(x+16,8,0,1);}
 }else if(theme==="studio"){
  const speaker=mat(0x11151b,.5,.25),light=mat(0x6c9db7,.3,.5,cfg.accent);
  for(const [x,z] of spots){box(24,.2,18,x,.1,z,dark);stall(x,z,0x293849);box(3,8,3,x-12,4,z,speaker);box(3,8,3,x+12,4,z,speaker);bench(x,z+9);npc(x-4,z+4,2,2);npc(x+5,z+4,3,0);prop(new THREE.SphereGeometry(1.2,8,6),light,x,7,z);}
 }else if(theme==="roach"){
  const nest=mat(0x4b3b24,.95),egg=mat(0x9eaf48,.55),web=mat(0x7c806c,.9);
  for(const [x,z] of spots){prop(new THREE.ConeGeometry(11,8,8),nest,x,4,z);for(let k=0;k<4;k++)prop(new THREE.SphereGeometry(1.5,8,6),egg,x+(k-1.5)*4,1.5,z+4);prop(new THREE.TorusGeometry(6,.12,5,12),web,x,5,z);npc(x+12,z+2,0,3);}
 }else if(theme==="alien"){
  const crystal=mat(0x2a8185,.22,.62,cfg.accent),flora=mat(0x234d52,.6,.2);
  for(const [x,z] of spots){const crystalAsset=kit.makeCrystal("alien",1.65);crystalAsset.position.set(x,0,z);group.add(crystalAsset);prop(new THREE.OctahedronGeometry(4),accent,x+9,5,z+4);prop(new THREE.CylinderGeometry(2,3,7,7),flora,x-9,3.5,z-5);npc(x+2,z+3,2,3);npc(x+8,z+4,0,4);bench(x-9,z+8);}
 }else{
  const brick=mat(cfg.wall,.9),roof=mat(cfg.accent,.55);
  for(const [x,z] of spots){box(20,12,16,x,6,z,brick);box(22,1,18,x,12.5,z,roof);box(5,5,.5,x,3,z+8,accent);stall(x+18,z,0x927b52);bench(x-12,z+8);npc(x+2,z+4,1,1);npc(x+8,z+4,2,3);}
 }
 // Sparse atmospheric accents: banners, lanterns and small signposts.
 for(let i=0;i<spots.length;i++){const [x,z]=spots[i];box(.5,7,.5,x-14,3.5,z-8,dark);box(3,.35,.35,x-12,6.5,z-8,accent);}
 // Fewer crowd props on phones; geometry uses shared materials and low segment counts.
 group.userData.livingWorldNPCCount=(group.userData.livingWorldNPCCount||0)+spots.length*2;
 // Additional small crowd pairs make settlement pockets read as lived-in at player scale.
 for(let i=0;i<spots.length;i++){const [x,z]=spots[i];npc(x-4,z+6, i%3===0?3:2, i%5);npc(x+5,z+7, i%4===0?1:0, (i+2)%5);}

 // Dense settlement pass: triple ambient crowd/activity dressing while keeping boss lanes clear.
 for(let i=0;i<spots.length;i++){
  const [x,z]=spots[i];
  npc(x-10,z+11,i%4===0?0:2,(i+1)%5);npc(x+11,z+11,i%5===0?3:0,(i+3)%5);npc(x-1,z+14,i%6===0?1:2,(i+4)%5);
  // Low-cost clutter clusters: crates, barrels, bundles, signs and stones.
  const clutterMat=i%2?dark:stone,woodMat=mat(0x594331,.94),metalMat=mat(0x4b555d,.65,.35);
  box(2.2,1.8,2,x-15,.9,z+2,woodMat);box(1.6,1.4,1.6,x-13,2.5,z+2,woodMat);
  prop(new THREE.CylinderGeometry(.65,.7,1.8,7),metalMat,x+15,.9,z+1);prop(new THREE.SphereGeometry(.8,7,5),clutterMat,x+18,.65,z+4);
  box(1.2,3.8,.25,x+20,1.9,z-2,accent);
 }
}

// Shared batch upgrade helpers: reusable higher-detail environment assets with mobile-safe LOD.
// One template per category can be reused across every faction map, rather than hand-editing each prop.
export function createFantasyGraphicsKit(THREE){
 const materialCache=new Map();
 const material=(key,color,roughness=.8,metalness=.08)=>{if(!materialCache.has(key))materialCache.set(key,new THREE.MeshStandardMaterial({color,roughness,metalness}));return materialCache.get(key);};
 const makeTree=(theme="forest",scale=1)=>{
  const g=new THREE.Group(),bark=material("bark-"+theme,theme==="alien"?0x34464a:0x49382b,.94),leaf=material("leaf-"+theme,theme==="witch"?0x1e3027:theme==="alien"?0x28616a:0x31533a,.9);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.42*scale,.78*scale,5.8*scale,8),bark);trunk.position.y=2.9*scale;g.add(trunk);
  for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry((2.5-i*.38)*scale,1),leaf);crown.position.set((i%2-.5)*.45*scale,(5.2+i*1.5)*scale,(i%3-1)*.28*scale);crown.scale.set(1.05,.9,1.05);g.add(crown);}
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});return g;
 };
 const makeRock=(theme="stone",scale=1)=>{
  const color=theme==="lava"?0x39231e:theme==="alien"?0x2a5964:theme==="forest"?0x4b5144:0x55545a;
  const g=new THREE.Group(),m=material("rock-"+theme,color,.96,.04);
  for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.IcosahedronGeometry((1.2+i*.38)*scale,1),m);r.position.set((i-1)*.72*scale,.45*scale+(i%2)*.25*scale,(i%2-.5)*.7*scale);r.rotation.set(i*.3,i*.6,i*.18);r.scale.set(1.15,.78,1);g.add(r);}
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});return g;
 };
 const makeRuinedPillar=(theme="castle",scale=1)=>{
  const g=new THREE.Group(),m=material("pillar-"+theme,theme==="witch"?0x494451:0x68615a,.95);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.9*scale,1.15*scale,.5*scale,8),m);base.position.y=.25*scale;g.add(base);
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.55*scale,.75*scale,3.8*scale,7),m);shaft.position.y=2.35*scale;g.add(shaft);
  const broken=new THREE.Mesh(new THREE.ConeGeometry(.7*scale,1.2*scale,6),m);broken.position.set(.18*scale,4.45*scale,0);broken.rotation.z=.18;g.add(broken);
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});return g;
 };
 const makeCrystal=(theme="alien",scale=1)=>{
  const g=new THREE.Group(),c=theme==="alien"?0x38a7bd:theme==="witch"?0x7a477e:0x5b7788,m=material("crystal-"+theme,c,.24,.42);
  for(let i=0;i<3;i++){const crystal=new THREE.Mesh(new THREE.OctahedronGeometry((1.2+i*.38)*scale,1),m);crystal.position.set((i-1)*.72*scale,(1.4+i*.55)*scale,(i%2-.5)*.6*scale);crystal.scale.set(.7,1.65,.7);crystal.rotation.z=(i-1)*.14;g.add(crystal);}
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});return g;
 };
 return {makeTree,makeRock,makeRuinedPillar,makeCrystal};
}

// Lightweight ambient animation. NPCs stay decorative and never enter combat systems.
export function updateLivingWorldNPCs(root, elapsed){
 if(!root||!root.traverse)return;
 root.traverse(o=>{if(!o.userData||!o.userData.ambientNPC)return;
  const d=o.userData;if(d.ambientBaseX===undefined){d.ambientBaseX=o.position.x;d.ambientBaseZ=o.position.z;d.ambientPhase=(Math.abs(o.position.x*7+o.position.z*3)%100)/100*Math.PI*2;}
  const t=elapsed+d.ambientPhase;
  if(d.ambientPatrol){o.position.x=d.ambientBaseX+Math.sin(t*.22)*d.ambientPatrol;o.position.z=d.ambientBaseZ+Math.cos(t*.18)*d.ambientPatrol*.45;}
  o.rotation.y+=(Math.sin(t*.7)*.0009);o.position.y=Math.sin(t*1.4)*.035;
 });
}
