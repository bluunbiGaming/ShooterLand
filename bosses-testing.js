import { addProceduralNature } from './terrain-effects-navigation.js';

export function buildBossTestingWorld(THREE, root, scene, enemies) {
  scene.background = new THREE.Color(0x101b2b); scene.fog = new THREE.Fog(0x101b2b,125,245);
  const floorMat=new THREE.MeshStandardMaterial({color:0x263747,roughness:.82}),gridMat=new THREE.MeshStandardMaterial({color:0x49c8e8,emissive:0x126a80,emissiveIntensity:.45,metalness:.45,roughness:.35});
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(230,120),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.02,-15);floor.receiveShadow=true;root.add(floor);
  for(let x=-110;x<=110;x+=4){const l=new THREE.Mesh(new THREE.BoxGeometry(.025,.015,120),gridMat);l.position.set(x,.01,-15);root.add(l)}
  for(let z=-75;z<=45;z+=4){const l=new THREE.Mesh(new THREE.BoxGeometry(230,.015,.025),gridMat);l.position.set(0,.01,z);root.add(l)}
  // Lush procedural perimeter: rolling terrain, varied low-poly trees, instanced grass, rocks and wildflowers. Keep the combat grid clear.
  addProceduralNature(root,(navigator.maxTouchPoints||0)>1||matchMedia('(max-width:760px)').matches,{bounds:{x:115,z:65},edgeOnly:true,seed:20261224});
  const factions=[
    {boss:'Blood Crew Boss',color:0x8d1730,type:'human',minions:['Red Caps','Street Runners','Block Guards','Heavy Crew','Lookouts']},
    {boss:'Crip Crew Boss',color:0x164fbd,type:'human',minions:['Blue Caps','Corner Runners','Block Guards','Heavy Crew','Lookouts']},
    {boss:'Business Tycoon',color:0x4d555d,type:'human',minions:['Assistants','Security','Accountants','Executives','Couriers']},
    {boss:'Angry Witch',color:0x6c2b92,type:'witch',minions:['Coven Scouts','Hex Casters','Potion Keepers','Broom Riders','Shadow Cats']},
    {boss:'Huge Dragon',color:0xb74622,type:'dragon',minions:['Wyrmlings','Fire Drakes','Wing Guards','Scale Brutes','Claw Stalkers']},
    {boss:'Werewolf',color:0x51402b,type:'wolf',minions:['Wolf Scouts','Moon Howlers','Pack Guards','Feral Runners','Alpha Cubs']},
    {boss:'Studio Engineer Boss',color:0x263a52,type:'engineer',minions:['Sound Techs','Stage Hands','Mix Engineers','Road Crew','Studio Security']},
    {boss:'Chef Cook',color:0x9b7445,type:'chef',minions:['Line Cooks','Dishwashers','Sous Chefs','Waiters','Pantry Guards']},
    {boss:'Giant Roach',color:0x4c7428,type:'roach',minions:['Nymph Roaches','Winged Bugs','Shell Tanks','Swarmers','Larva Brutes']},
    {boss:'Giant Alien',color:0x398b9b,type:'alien',minions:['Gray Scouts','Probe Drones','Tentacle Guards','Void Brutes','Alien Slimes']},
    {boss:'Black Knight',color:0x10131b,type:'knight',minions:['Black Guard Squires','Darksteel Shieldmen','Raven Knights','Obsidian Lancers','Dreadblade Footmen']}
  ];
  const powerColors={human:0xffcc55,witch:0xd85bff,dragon:0xff5b20,wolf:0x9cff5b,engineer:0x52dfff,chef:0xffe18a,roach:0x7aff38,alien:0x54fff2,knight:0xc8d0df};
  const powerObjects=[];
  function sign(text,x,color){const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#09131e';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#'+color.toString(16).padStart(6,'0');ctx.lineWidth=6;ctx.strokeRect(4,4,504,88);ctx.fillStyle='#effaff';ctx.font='bold 30px Arial';ctx.textAlign='center';ctx.fillText(text.toUpperCase(),256,60);const m=new THREE.Mesh(new THREE.PlaneGeometry(5.8,1.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,side:THREE.DoubleSide}));m.position.set(x,3.4,-4);root.add(m)}
  function character(x,z,color,faction,type,minion,index,name=''){
    const g=new THREE.Group();g.position.set(x,0,z);if(!minion)g.scale.setScalar(10/3);g.userData={hp:minion?95:280,maxHp:minion?95:280,big:!minion,world:'bosses_testing',testingFrozen:true,faction,minionType:minion?name:null,leader:!minion,power:type,type,navigation:{provider:'Recast/Detour',navReady:false,routingEnabled:false,agentRadius:.35,agentHeight:2}};
    const mat=(c,rough=.78,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal}),armor=mat(color,.8),skin=mat(type==='witch'?0xbfa1cf:type==='alien'?0x85d4c6:type==='dragon'?0x8c482a:0xb58b70),dark=mat(0x181b20),accent=mat(color,.45,.25),bright=mat(powerColors[type],.35,.2);
    const limb=(geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;g.add(o);return o};
    const s=minion?1:.1; // leaders get genuinely larger, detailed proportions, not enlarged toy capsules
    const H=minion?1:1.25,W=minion?.25:.42;
    limb(new THREE.CapsuleGeometry(W,H,5,12),armor,0,1.22,0);
    limb(new THREE.SphereGeometry(W*1.05,16,12),skin,0,2.05,0);
    limb(new THREE.CylinderGeometry(.1,.13,.62,10),armor,-.28,1.15,0,0, -.12);limb(new THREE.CylinderGeometry(.1,.13,.62,10),armor,.28,1.15,0,0,.12);
    limb(new THREE.CylinderGeometry(.09,.12,.65,10),dark,-.14,.42,0,0,-.04);limb(new THREE.CylinderGeometry(.09,.12,.65,10),dark,.14,.42,0,0,.04);
    limb(new THREE.BoxGeometry(.23,.12,.4),dark,-.14,.08,-.08);limb(new THREE.BoxGeometry(.23,.12,.4),dark,.14,.08,-.08);
    for(const ex of [-.1,.1])limb(new THREE.SphereGeometry(.04,8,8),bright,ex,2.1,-.19);
    if(type==='human'&&(faction==='Blood Crew Boss'||faction==='Crip Crew Boss')){const capColor=faction==='Blood Crew Boss'?0xc91e35:0x245dcc;const capMat=mat(capColor,.72);limb(new THREE.SphereGeometry(.255,16,10,0,Math.PI*2,0,Math.PI*.58),capMat,0,2.08,.035);limb(new THREE.CylinderGeometry(.245,.245,.045,16),capMat,0,2.13,.035);const brim=new THREE.Mesh(new THREE.BoxGeometry(.34,.035,.22),capMat);brim.position.set(0,2.08,-.19);brim.castShadow=true;g.add(brim);limb(new THREE.BoxGeometry(.075,.035,.035),mat(0xf0e9e2,.45),0,2.12,-.015)}
    if(type==='human'||type==='engineer'||type==='chef'){
      limb(new THREE.BoxGeometry(.58,.14,.12),accent,0,1.7,.03); // collar/shoulder trim
      if(type==='human'){limb(new THREE.CylinderGeometry(.08,.08,.56,8),dark,.4,1.25,-.02,0,-.28);limb(new THREE.BoxGeometry(.09,.16,.16),accent,.4,1.52,-.02)}
      if(type==='engineer'){limb(new THREE.BoxGeometry(.22,.24,.18),bright,-.22,1.3,-.28);limb(new THREE.TorusGeometry(.18,.045,8,16),dark,0,2.18,0);limb(new THREE.BoxGeometry(.3,.08,.1),bright,.35,1.65,0)}
      if(type==='chef'){limb(new THREE.CylinderGeometry(.24,.2,.18,12),mat(0xf4f4f0),0,2.32,0);limb(new THREE.SphereGeometry(.23,12,8),mat(0xf4f4f0),0,2.4,0);limb(new THREE.BoxGeometry(.28,.38,.04),mat(0xf4f4f0),0,1.25,-.24);limb(new THREE.CylinderGeometry(.12,.12,.38,10),accent,.4,1.05,-.08,0,-.3)}
      // Visible gun: receiver, barrel, grip and magazine
      limb(new THREE.BoxGeometry(.16,.14,.58),dark,.42,1.12,-.34);limb(new THREE.CylinderGeometry(.025,.025,.38,8),bright,.42,1.13,-.75,Math.PI/2);limb(new THREE.BoxGeometry(.12,.25,.12),dark,.42,.94,-.25);limb(new THREE.BoxGeometry(.11,.25,.16),accent,.42,.91,-.1);
    }
    if(type==='knight'){
      // Black Knight: intimidating full plate, layered armor, closed helmet,
      // red glowing visor, broad shoulders, shield and oversized dark sword.
      const blackSteel=mat(0x090d14,.28,.88),steelEdge=mat(0x353d4b,.24,.82),redGlow=mat(0xe32636,.22,.35);
      limb(new THREE.BoxGeometry(.68,.2,.28),blackSteel,0,1.72,.02);
      limb(new THREE.BoxGeometry(.28,.42,.2),steelEdge,-.27,1.55,.02,0, -.18);
      limb(new THREE.BoxGeometry(.28,.42,.2),steelEdge,.27,1.55,.02,0,.18);
      limb(new THREE.BoxGeometry(.32,.42,.22),blackSteel,0,1.32,-.05);
      limb(new THREE.BoxGeometry(.12,.62,.15),steelEdge,-.3,1.13,.02,0,-.12);
      limb(new THREE.BoxGeometry(.12,.62,.15),steelEdge,.3,1.13,.02,0,.12);
      limb(new THREE.BoxGeometry(.18,.68,.18),blackSteel,-.15,.43,0,0,-.04);
      limb(new THREE.BoxGeometry(.18,.68,.18),blackSteel,.15,.43,0,0,.04);
      limb(new THREE.BoxGeometry(.3,.14,.3),steelEdge,0,.08,-.04);
      // closed angular helmet, crown ridge, glowing eye slit and side guards
      limb(new THREE.BoxGeometry(.42,.48,.38),blackSteel,0,2.12,-.02);
      limb(new THREE.ConeGeometry(.22,.34,4),steelEdge,0,2.48,-.02,0,Math.PI/4);
      limb(new THREE.BoxGeometry(.34,.055,.04),redGlow,0,2.16,-.22);
      limb(new THREE.BoxGeometry(.12,.3,.22),steelEdge,-.25,2.08,.02);
      limb(new THREE.BoxGeometry(.12,.3,.22),steelEdge,.25,2.08,.02);
      // tall shield on left arm and long two-handed black sword on right
      limb(new THREE.BoxGeometry(.36,.62,.12),blackSteel,-.52,1.1,-.16,0,.08);
      limb(new THREE.ConeGeometry(.24,.28,4),steelEdge,-.52,.72,-.16,0,Math.PI);
      limb(new THREE.BoxGeometry(.1,.72,.1),steelEdge,.48,1.18,-.2,0,-.2);
      limb(new THREE.BoxGeometry(.06,.82,.06),blackSteel,.58,1.58,-.2,0,-.2);
      limb(new THREE.ConeGeometry(.09,.26,6),steelEdge,.66,2.02,-.2,0,-.2);
      limb(new THREE.BoxGeometry(.28,.08,.12),redGlow,.48,1.02,-.2,0,-.2);
      // red rune accents on chest plate
      limb(new THREE.BoxGeometry(.045,.32,.035),redGlow,0,1.5,-.2);
      limb(new THREE.BoxGeometry(.24,.045,.035),redGlow,0,1.5,-.2);
    }
    if(type==='witch'){limb(new THREE.ConeGeometry(.38,.72,9),dark,0,2.58,0);limb(new THREE.ConeGeometry(.58,.18,12),accent,0,2.38,0);limb(new THREE.CylinderGeometry(.055,.07,.72,8),dark,.45,1.1,0,0,-.12);limb(new THREE.SphereGeometry(.18,12,10),bright,.48,1.52,0);limb(new THREE.TorusGeometry(.35,.045,8,18),bright,0,2.2,0);limb(new THREE.SphereGeometry(.12,12,8),bright,0,2.2,0)}
    if(type==='dragon'){limb(new THREE.ConeGeometry(.22,.62,7),accent,-.2,2.35,-.04,0,.35);limb(new THREE.ConeGeometry(.22,.62,7),accent,.2,2.35,-.04,0,-.35);limb(new THREE.ConeGeometry(.24,.55,7),accent,-.45,1.7,.12,0,.8);limb(new THREE.ConeGeometry(.24,.55,7),accent,.45,1.7,.12,0,-.8);limb(new THREE.ConeGeometry(.13,.85,8),accent,0,.55,.52,Math.PI/2);limb(new THREE.CapsuleGeometry(.07,.5,4,8),bright,0,1.4,-.5,Math.PI/2);limb(new THREE.ConeGeometry(.12,.4,8),bright,0,1.3,-.78,Math.PI/2);const wingMat=new THREE.MeshStandardMaterial({color:0x8d2c20,roughness:.65,side:THREE.DoubleSide,emissive:0x321008,emissiveIntensity:.25});const makeWing=side=>{const pivot=new THREE.Group();pivot.position.set(side*.28,1.72,.12);const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(side*.72,.18);shape.lineTo(side*1.18,.88);shape.lineTo(side*.25,.62);shape.lineTo(0,0);const membrane=new THREE.Mesh(new THREE.ShapeGeometry(shape),wingMat);membrane.position.z=-.02;membrane.castShadow=true;pivot.add(membrane);const bone=new THREE.Mesh(new THREE.CylinderGeometry(.035,.055,.95,7),accent);bone.position.set(side*.35,.35,0);bone.rotation.z=-side*.45;pivot.add(bone);g.add(pivot);return pivot};g.userData.dragonWingLeft=makeWing(-1);g.userData.dragonWingRight=makeWing(1);const wind=new THREE.Group();const windMat=new THREE.MeshBasicMaterial({color:0x9beaff,transparent:true,opacity:.0,wireframe:true});for(let i=0;i<3;i++){const gust=new THREE.Mesh(new THREE.TorusGeometry(1.05+i*.24,.018,4,24),windMat.clone());gust.rotation.x=Math.PI/2+(i*.45);gust.rotation.y=i*.8;gust.position.set(0,1.5,0);wind.add(gust)}g.add(wind);g.userData.dragonWind=wind}
    if(type==='wolf'){limb(new THREE.ConeGeometry(.18,.48,7),accent,-.17,2.3,0,0,.3);limb(new THREE.ConeGeometry(.18,.48,7),accent,.17,2.3,0,0,-.3);limb(new THREE.ConeGeometry(.2,.48,7),dark,0,1.95,-.28,Math.PI/2);limb(new THREE.SphereGeometry(.22,12,8),accent,0,1.35,.22);for(const side of [-1,1])limb(new THREE.ConeGeometry(.06,.25,6),bright,side*.28,.2,-.05)}
    if(type==='roach'){limb(new THREE.SphereGeometry(.42,14,10),accent,0,1.05,.12);limb(new THREE.SphereGeometry(.34,14,10),dark,0,1.08,-.28);limb(new THREE.SphereGeometry(.23,12,8),accent,0,1.25,-.52);for(let k=0;k<3;k++)for(const side of [-1,1])limb(new THREE.CylinderGeometry(.035,.06,.62,7),dark,side*(.32+k*.08),.65,.05+k*.22,0,side*.75);for(const side of [-1,1])limb(new THREE.CylinderGeometry(.025,.02,.55,6),bright,side*.12,1.55,-.7,0,side*.18)}
    if(type==='alien'){limb(new THREE.SphereGeometry(.38,16,12),accent,0,2.18,-.02);limb(new THREE.SphereGeometry(.12,12,8),bright,-.16,2.12,-.28);limb(new THREE.SphereGeometry(.12,12,8),bright,.16,2.12,-.28);for(const side of [-1,1])limb(new THREE.CapsuleGeometry(.06,.55,4,8),accent,side*.42,1.15,.1,0,side*.2);limb(new THREE.CylinderGeometry(.04,.08,.65,8),bright,.4,1.35,-.1,0,-.3)}
    const power=new THREE.Group();power.position.set(0,minion?1.8:2.2,-.9);g.add(power);
    const orb=new THREE.Mesh(new THREE.SphereGeometry(.18,12,10),bright);orb.material.transparent=true;orb.material.opacity=.85;power.add(orb);
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.3,.035,8,20),bright);halo.rotation.x=Math.PI/2;power.add(halo);
    power.visible=false;g.userData.powerVisual=power;g.userData.powerOrb=orb;g.userData.powerHalo=halo;g.userData.powerType=type;g.userData.powerPhase=Math.random()*6.28;
    scene.add(g);enemies.push(g);powerObjects.push(g);
  }
  factions.forEach((f,i)=>{const x=-54+i*12;sign(f.boss,x,f.color);character(x,-20,f.color,f.boss,f.type,false,i);f.minions.forEach((m,j)=>character(x-4+j*2,-7-(j%2)*2,f.color,f.boss,f.type,true,j,m))});
  // SquadWatch machine lineup: the physical stations are now grouped beside the
  // bosses/minions for inspection. Each station opens the existing real game UI.
  const machineStations=[
    {id:'weapon',name:'WEAPON FORGE',kind:'weapon',desc:'Weapon blueprints and damage upgrades',color:0x57d9f5},
    {id:'gear',name:'GEAR ARMOR',kind:'gear',desc:'Armor protection and survivability upgrades',color:0x80e2ad},
    {id:'craft',name:'FABRICATOR',kind:'craft',desc:'Craft field supplies and equipment',color:0xc49cff},
    {id:'home',name:'HOME FABRICATOR',kind:'home',desc:'Unlock home furniture, décor and build items',color:0xffc36b},
    {id:'pet',name:'COMPANION POD',kind:'pet',desc:'Pet catalogue and companion training upgrades',color:0xe88cff},
    {id:'bulletUpgrade',name:'BULLET UPGRADE MACHINE',kind:'blackKnightAmmo',desc:'Upgrade your player bullets through five firepower levels',color:0xff6a22},
    {id:'droneBuilder',name:'DRONE BUILDER',kind:'droneBuilder',desc:'Drone design and fabrication bay',color:0x73e8ff},
    {id:'shop',name:'SHOP TERMINAL',kind:'shop',desc:'Buy gear, furniture, pets and home items',color:0xff9b59},
    {id:'homeHub',name:'HOME CUSTOMIZER',kind:'homeHub',desc:'Player development, home level and personal setup',color:0xff5fbd}
  ];
  const machineX=machineStations.map((_,i)=>-49+i*14);
  machineStations.forEach((station,i)=>{
    const x=machineX[i],z=-39,c=station.color;
    const frame=new THREE.MeshStandardMaterial({color:0x172632,metalness:.82,roughness:.25});
    const trim=new THREE.MeshStandardMaterial({color:0xc6a45f,metalness:.86,roughness:.2});
    const glow=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.25,metalness:.32,roughness:.22});
    const glass=new THREE.MeshPhysicalMaterial({color:c,transparent:true,opacity:.2,roughness:.08,metalness:.15,clearcoat:1});
    const rig=new THREE.Group();rig.name='BOSSES_TESTING_MACHINE_'+station.id;rig.position.set(x,0,z);rig.userData={bossTestingMachine:true,stationKind:station.kind,stationId:station.id,stationName:station.name,stationDescription:station.desc,interactionRadius:4.2};root.add(rig);
    const part=(geo,mat,px,py,pz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;rig.add(m);return m};
    part(new THREE.BoxGeometry(5.5,.24,3.8),trim,0,.14,0);
    part(new THREE.BoxGeometry(4.9,3.35,2.7),frame,0,1.9,-.15);
    for(const side of [-1,1])part(new THREE.BoxGeometry(.18,3.1,.22),glow,side*2.28,1.88,1.25);
    part(new THREE.BoxGeometry(4.25,.18,.24),trim,0,3.62,1.18);
    part(new THREE.BoxGeometry(3.85,1.08,.12),glass,0,2.45,1.23);
    part(new THREE.BoxGeometry(3.25,.12,.14),glow,0,1.42,1.32);
    for(let p=0;p<4;p++)part(new THREE.BoxGeometry(.34,.18,.16),p%2?trim:glow,-1.2+p*.8,.88,1.35);
    if(station.id==='weapon'){part(new THREE.BoxGeometry(1.55,.2,.18),glow,0,4.22,.15);part(new THREE.BoxGeometry(.5,.12,.18),trim,-.55,4.32,.15);part(new THREE.BoxGeometry(.22,.42,.18),glow,.1,4.04,.15);}
    else if(station.id==='gear'){part(new THREE.CylinderGeometry(.58,.72,.82,6),glow,0,4.12,.12);part(new THREE.BoxGeometry(1.5,.2,.22),trim,0,4.5,.12);}
    else if(station.id==='craft'){part(new THREE.TorusGeometry(.62,.14,8,16),glow,0,4.16,.12);part(new THREE.BoxGeometry(.58,.58,.58),trim,0,4.16,.12);}
    else if(station.id==='home'){part(new THREE.BoxGeometry(1.2,.7,.45),glow,0,4.16,.12);part(new THREE.BoxGeometry(.22,.75,.5),trim,-.5,4.16,.12);}
    else if(station.id==='pet'){part(new THREE.SphereGeometry(.48,14,10),glow,0,4.16,.12);for(const ear of [-.3,.3])part(new THREE.ConeGeometry(.18,.42,8),trim,ear,4.62,.12);}
    else if(station.id==='droneBuilder'){part(new THREE.SphereGeometry(.42,16,12),glow,0,4.16,.12);for(let arm=0;arm<4;arm++){const angle=arm*Math.PI/2;const rotor=part(new THREE.CylinderGeometry(.2,.2,.08,12),trim,Math.cos(angle)*.72,4.16+Math.sin(angle)*.4,.12);rotor.rotation.z=angle;}}
    else if(station.id==='shop'){part(new THREE.BoxGeometry(1.5,.92,.12),glow,0,4.16,.12);part(new THREE.BoxGeometry(.92,.14,.14),trim,0,4.38,.2);part(new THREE.BoxGeometry(.62,.12,.14),trim,0,4.12,.2);}
    else{part(new THREE.TorusGeometry(.62,.1,8,20),glow,0,4.16,.12);part(new THREE.SphereGeometry(.22,12,10),trim,0,4.16,.12);}
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=180;const ctx=canvas.getContext('2d');ctx.fillStyle='#07131e';ctx.fillRect(0,0,1024,180);ctx.strokeStyle='#'+c.toString(16).padStart(6,'0');ctx.lineWidth=9;ctx.strokeRect(6,6,1012,168);ctx.fillStyle='#f2fbff';ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(station.name,512,92);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const label=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.12),new THREE.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false,side:THREE.DoubleSide}));label.position.set(x,6.0,z+1.8);root.add(label);
    const floorRing=new THREE.Mesh(new THREE.TorusGeometry(2.35,.045,8,36),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.75}));floorRing.rotation.x=-Math.PI/2;floorRing.position.set(x,.22,z);root.add(floorRing);
  });
  return factions;
}
// Powers are showcased as looping animated energy/fire projectiles in this inspection room.
export function tickBossTestingPowers(THREE,dt,time,root){
  if(!root||!root.children)return;
  root.traverse(o=>{if(!o.userData||!o.userData.powerVisual)return;const d=o.userData,p=d.powerVisual;d.powerPhase+=dt;const pulse=.7+Math.sin(d.powerPhase*3)*.25;p.scale.setScalar(pulse);p.rotation.y+=dt*1.8;p.visible=true;
    if(d.powerType==='dragon'){d.powerOrb.scale.set(1.6,1.2,2.2);d.powerOrb.material.color.setHex(0xff5b20);p.position.z=-1.2+Math.sin(d.powerPhase*4)*.15;o.position.y=.28+Math.sin(d.powerPhase*1.7)*.22;o.rotation.z=Math.sin(d.powerPhase*1.1)*.035;const flap=Math.sin(d.powerPhase*5.2)*.52;d.dragonWingLeft.rotation.z=flap;d.dragonWingRight.rotation.z=-flap;d.dragonWingLeft.rotation.x=Math.sin(d.powerPhase*5.2)*.12;d.dragonWingRight.rotation.x=-Math.sin(d.powerPhase*5.2)*.12;const gust=d.dragonWind;const cycle=(d.powerPhase%5.2)/5.2;const strength=cycle>.68?Math.sin((cycle-.68)/.32*Math.PI):0;gust.children.forEach((ring,i)=>{ring.material.opacity=.12+strength*.65;ring.scale.setScalar(1+strength*.3+i*.04);ring.rotation.y+=dt*(.8+i*.25);ring.position.x=Math.sin(d.powerPhase*1.6+i)*strength*.25});}
    else if(d.powerType==='witch'){d.powerOrb.material.color.setHex(0xd85bff);p.position.y=2.2+Math.sin(d.powerPhase*2)*.25}
    else if(d.powerType==='human'){p.position.x=.45;p.position.y=1.3;p.position.z=-1.2+Math.sin(d.powerPhase*12)*.05;d.powerOrb.material.color.setHex(0xffcc55)}
    else{p.position.y=2+Math.sin(d.powerPhase*2)*.2}
  });
}
