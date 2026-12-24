// Bluunbi Mainland: procedural connected open-world region set. Geometry is grouped
// under the destination root so the map can be removed cleanly when leaving.
export function buildMainlandWorld(THREE,root){
 const mat=(color,rough=.85,metal=0,emissive=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive,emissiveIntensity:1});
 const grass=mat(0x477b45),road=mat(0x343b42,.94),sidewalk=mat(0x8b9695),concrete=mat(0x7c8587),brick=mat(0x8d6251),blue=mat(0x426b8a),glass=mat(0x193e54,.2,.5,0x09263c),roof=mat(0x303a43),tree=mat(0x2d6335),trunk=mat(0x59412c),water=mat(0x176d91,.22,.3,0x073f62),sand=mat(0xb6a27a),military=mat(0x58664c),gold=mat(0xd9b04b,.35,.6,0x60420a),glow=mat(0x62edff,.2,.45,0x087b9a);
 const add=(geo,m,x,y,z,cast=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;root.add(o);return o};
 const box=(w,h,d,m,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const ground=box(1100,.8,1100,grass,0,-.55,0);ground.receiveShadow=true;
 // Grid of avenues and cross streets, with sidewalks and lane markings.
 for(let k=-180;k<=180;k+=45){box(12,.08,420,road,k,.02,0);box(420,.08,12,road,0,.02,k);box(.45,.025,420,gold,k,.075,0);box(420,.025,.45,gold,0,.075,k);}
 // Central city blocks: varied towers, storefronts, rooftop structures and window bands.
 for(let bx=-150;bx<=150;bx+=30)for(let bz=-150;bz<=150;bz+=30){if(Math.abs(bx)<40&&Math.abs(bz)<40)continue;const height=10+((Math.abs(bx*7+bz*3)%5)*5);const w=15+(Math.abs(bx+bz)%8),d=14+(Math.abs(bx-bz)%7);const m=(Math.abs(bx*bz)%3===0)?blue:brick;box(w,height,d,m,bx,height/2,bz);box(w+.5,.45,d+.5,roof,bx,height+.22,bz);for(let y=3;y<height-1;y+=3){box(w-.8,.22,.18,glass,bx,y,bz-d/2-.08);box(w-.8,.22,.18,glass,bx,y,bz+d/2+.08);box(.18,.22,d-.8,glass,bx-w/2-.08,y,bz);box(.18,.22,d-.8,glass,bx+w/2+.08,y,bz);}box(2,1.2,2,roof,bx+2,height+1,bz-2);}
 // Main shopping strip and walk-in shop interiors with open fronts.
 for(let i=0;i<8;i++){const x=-18+i*5;box(4.2,4.4,8,brick,x,2.2,48);box(3.5,2.3,.16,glass,x,2.4,43.9);box(3.2,.25,.25,gold,x,4.25,43.8);box(3.2,.15,1.3,roof,x,4.5,43.4);}
 // Parks, forest belt, trees, trails and rolling mountain silhouettes at the edge.
 box(65,.2,65,mat(0x376b3b),-115,.05,95);for(let i=0;i<90;i++){const x=-175+(i*37%115),z=42+(i*19%110);add(new THREE.CylinderGeometry(.65,.9,5,7),trunk,x,2.5,z);add(new THREE.ConeGeometry(4.1,9,7),tree,x,8,z);add(new THREE.ConeGeometry(3.2,7,7),tree,x,12,z);}
 for(let i=0;i<22;i++){const x=-205+i*19,z=-205;add(new THREE.ConeGeometry(18+(i%4)*4,35+(i%5)*7,7),mat(0x526a67),x,17.5,z);add(new THREE.ConeGeometry(14,27,7),mat(0x74877d),x,13.5,z+13);}
 // Abandoned military compound with watchtowers, hangars, perimeter and boss bunker.
 box(82,.2,64,military,112,.08,-112);for(const x of [74,150])for(const z of [-143,-81]){box(3,14,3,roof,x,7,z);box(7,1,7,military,x,14.5,z);}box(24,13,25,roof,112,6.5,-113);box(20,3,1,glass,112,7,-125.7);box(8,3,8,military,130,1.5,-92);box(8,3,8,military,94,1.5,-92);box(3,9,3,roof,112,4.5,-145);
 // Harbor basin, docks, moored cruise liner and submarine access.
 box(100,.2,70,water,145,.05,110);box(105,1.2,12,concrete,145,.4,72);box(105,1.2,12,concrete,145,.4,148);box(12,1.2,70,concrete,92,.4,110);box(12,1.2,70,concrete,198,.4,110);
 box(22,5,65,mat(0xe5e2d7),145,3.1,110);box(20,4,44,mat(0xf1f4f5),145,7.4,110);box(18,3,26,mat(0xd7e5eb),145,10.9,110);box(14,1,22,roof,145,12.9,110);for(let z=86;z<137;z+=7)box(1.2,1,.18,glass,135,8,z);box(14,3,18,mat(0x202b35),108,2,112);add(new THREE.SphereGeometry(5,16,10),mat(0x283d4c),108,3,112).scale.set(1,.55,2.2);
 // Subway entrances and an underground corridor represented as an accessible tunnel ramp.
 box(18,1,18,concrete,15,.2,155);box(14,1,12,roof,15,1,155);box(10,4,1,glass,15,2.5,149);box(9,1,8,road,15,-1.2,165);for(let z=164;z<204;z+=8){box(12,.25,1,steelSafe(),15,-2,z);box(.25,5,1,concrete,9,-1.5,z);box(.25,5,1,concrete,21,-1.5,z);}function steelSafe(){return mat(0x697b85,.5,.5)}
 // Airship boarding pad and a dramatic moored skyship silhouette above the mainland.
 box(38,.6,38,concrete,-120,.3,-95);for(let x of [-132,-108])for(let z of [-107,-83])box(2,12,2,roof,x,6,z);const hull=add(new THREE.SphereGeometry(1,20,12),mat(0x536b7b,.38,.7),-120,30,-95);hull.scale.set(22,5,9);box(10,7,12,blue,-120,35,-95);for(let x=-135;x<=-105;x+=10)box(1,5,1,gold,x,35,-95);
 // Safe-zone plaza, supply kiosks, quest boards and a boss-territory beacon.
 box(36,.35,36,concrete,0,.12,0);for(let x of [-12,12])for(let z of [-12,12])box(1,8,1,glow,x,4,z);box(12,4,3,blue,0,2,14);box(8,2,1,gold,0,5,12);box(6,5,6,military,-62,2.5,-62);box(4,1,4,gold,-62,5.5,-62);
 // Region marker beacons create recognizable travel landmarks and future expansion anchors.
 const beacon=(x,z,color)=>{const b=add(new THREE.CylinderGeometry(.3,.6,10,10),mat(color,.3,.5,color),x,5,z);add(new THREE.TorusGeometry(2,.12,8,24),mat(color,.25,.4,color),x,9,z).rotation.x=Math.PI/2;return b};beacon(0,0,0x57eaff);beacon(112,-112,0xffb65a);beacon(145,110,0x5cddff);beacon(-120,-95,0xc3f5ff);
 // Return/home gate near the spawn plaza.
 const returnPad=add(new THREE.CylinderGeometry(2.2,2.5,.3,32),glow,0,.08,25);returnPad.userData.mainlandReturn=true;
 // Named POI tags are rendered as world-space signs.
 const sign=(label,x,y,z,color='#a8f5ff')=>{const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#071522';ctx.fillRect(0,0,512,128);ctx.strokeStyle=color;ctx.lineWidth=5;ctx.strokeRect(4,4,504,120);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 32px Arial';ctx.fillText(label,256,78);const s=add(new THREE.PlaneGeometry(18,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,side:THREE.DoubleSide}),x,y,z,false);s.rotation.y=Math.PI;};sign('DOWNTOWN · SAFE DISTRICT',0,18,0);sign('FORT BLUUNBI · BOSS ZONE',112,23,-112,'#ffc36b');sign('HARBOR · SHIP & SUB',145,18,72);sign('FOREST TRAILS',-130,20,70);sign('AIRSHIP DOCK',-120,47,-95);

 // FOUR CONNECTED DISTRICTS — deliberately spread around the existing mainland.
 // The playable ground is 1,100 × 1,100 units; each district has its own 220-unit footprint.
 const districtRoad=mat(0x303941,.96),districtSidewalk=mat(0x929b9b),laneLine=mat(0xe8d69a,.8);
 const districtGrass=mat(0x477d48),homeWall=mat(0xb7a18a),homeTrim=mat(0x55483e),homeRoof=mat(0x344454),homeGlass=mat(0x234d60,.25,.35,0x0b2636);
 const roadStrip=(x,z,w,d)=>{box(w,.12,d,districtRoad,x,.08,z);if(w>=d){box(w,.08,2.2,districtSidewalk,x,.16,z-d/2+1.1);box(w,.08,2.2,districtSidewalk,x,.16,z+d/2-1.1);}else{box(2.2,.08,d,districtSidewalk,x-w/2+1.1,.16,z);box(2.2,.08,d,districtSidewalk,x+w/2-1.1,.16,z);}};
 // Two broad cross-town avenues and four uninterrupted branches join all districts.
 roadStrip(0,0,28,1040);roadStrip(0,0,1040,28);
 roadStrip(-450,0,20,980);roadStrip(450,0,20,980);
 roadStrip(0,-450,980,20);roadStrip(0,450,980,20);
 for(let n=-480;n<=480;n+=24){box(.22,.025,1.4,laneLine,n,.16,0);box(1.4,.025,.22,laneLine,0,.16,n);}
 const districtSign=(name,x,z,color=0x65eaff)=>{const c=document.createElement('canvas');c.width=768;c.height=160;const q=c.getContext('2d');q.fillStyle='#071522';q.fillRect(0,0,768,160);q.strokeStyle='#'+color.toString(16).padStart(6,'0');q.lineWidth=7;q.strokeRect(5,5,758,150);q.fillStyle='#fff';q.textAlign='center';q.font='bold 42px Arial';q.fillText(name,384,98);const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,side:THREE.DoubleSide});const s=add(new THREE.PlaneGeometry(25,5.2),m,x,17,z,false);s.rotation.y=Math.PI;};
 const lampPost=(x,z)=>{add(new THREE.CylinderGeometry(.16,.24,7,8),roof,x,3.5,z);add(new THREE.BoxGeometry(2.2,.2,.5),gold,x,7,z);const light=new THREE.PointLight(0xffe4a6,.35,16);light.position.set(x,6.7,z);root.add(light);};
 const streetCar=(x,z,color,rot=0)=>{const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(5.2,1.25,9),mat(color,.48,.25));body.position.y=.95;g.add(body);const cabin=new THREE.Mesh(new THREE.BoxGeometry(4.2,1.25,4.2),glass);cabin.position.set(0,2,0);g.add(cabin);for(const xx of [-2.65,2.65])for(const zz of [-2.8,2.8]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.35,12),roof);wheel.rotation.z=Math.PI/2;wheel.position.set(xx,.55,zz);g.add(wheel);}g.position.set(x,.05,z);g.rotation.y=rot;root.add(g);};
 streetCar(-205,0,0xc94d45,Math.PI/2);streetCar(205,0,0xe0c34f,Math.PI/2);streetCar(0,-205,0x477cbb,0);streetCar(0,205,0x5b9b68,0);
 // HOME BASE DISTRICT — three separate, walk-through buildings with wide yards between them.
 const hbX=-350,hbZ=-350;
 box(214,.18,214,districtGrass,hbX,.02,hbZ);
 // Home Base: open-front building, no roof and no front wall so rooms remain visible.
 box(58,.6,42,concrete,hbX-43,.35,hbZ-28);
 box(2,9,42,homeWall,hbX-72,4.8,hbZ-28);box(2,9,42,homeWall,hbX-14,4.8,hbZ-28);
 box(58,9,2,homeWall,hbX-43,4.8,hbZ-49);
 box(58,.7,2,homeTrim,hbX-43,9.5,hbZ-49);
 // Interior zones: living area, kitchen and a central player spawn marker.
 box(18,.25,15,mat(0x9a8066),hbX-57,.82,hbZ-29);box(12,.25,13,mat(0x667b86),hbX-30,.82,hbZ-29);
 box(7,2,3,homeTrim,hbX-58,2,hbZ-37);box(5,1.5,2,homeWall,hbX-29,1.8,hbZ-37);
 const hbPad=add(new THREE.CylinderGeometry(3,3.5,.3,32),glow,hbX-43,.25,hbZ-12);hbPad.userData.district='home-base-spawn';
 // Test Room: detached, open-top test bay with three spaced lanes.
 box(52,.55,38,concrete,hbX+48,.35,hbZ-35);
 for(let xx=0;xx<3;xx++){const laneX=hbX+30+xx*18;box(1,.18,29,gold,laneX,.78,hbZ-35);box(9,.25,2,roof,laneX,.9,hbZ-49);box(9,.25,2,roof,laneX,.9,hbZ-21);}
 for(let i=0;i<3;i++){const target=add(new THREE.CylinderGeometry(1.1,1.1,.35,20),glow,hbX+30+i*18,1.05,hbZ-35);target.rotation.x=Math.PI/2;}
 // Transporter Hub: four portal arches with generous 12-unit spacing.
 box(80,.5,36,concrete,hbX-6,.32,hbZ+43);
 const districtTravelPads=[];const hubDestinations=[['homebase','HOME BASE',-350,-350],['bosses_testing','BOSSES',350,-350],['city','EARTH CITY',383,317],['playerhome','PLAYER HOME',-350,378]];
 for(let i=0;i<4;i++){const x=hbX-30+i*20;box(1,8,1,glow,x-4,4,hbZ+43);box(1,8,1,glow,x+4,4,hbZ+43);box(9,.7,1,glow,x,8,hbZ+43);add(new THREE.TorusGeometry(3.1,.16,10,32),glow,x,4,hbZ+42.2).rotation.y=Math.PI/2;add(new THREE.CylinderGeometry(3.4,3.7,.22,32),glow,x,.52,hbZ+43);districtTravelPads.push({destination:hubDestinations[i][0],label:hubDestinations[i][1],x,z:hbZ+43,targetX:hubDestinations[i][2],targetZ:hubDestinations[i][3]});}
 districtSign('HOME BASE DISTRICT',hbX,hbZ-88,0x7af5ff);districtSign('HOME BASE',hbX-43,hbZ-55,0x7af5ff);districtSign('TEST ROOM',hbX+48,hbZ-58,0x7af5ff);districtSign('TRANSPORTER HUB',hbX-6,hbZ+22,0x7af5ff);
 // BOSSES DISTRICT — three large separated testing pads plus leader/minion inspection rows.
 const bdX=350,bdZ=-350;box(214,.18,214,mat(0x343c48),bdX,.02,bdZ);
 box(92,.5,76,concrete,bdX-50,.3,bdZ-42);box(92,.5,76,concrete,bdX+50,.3,bdZ-42);
 box(184,.45,58,mat(0x454b55),bdX,.28,bdZ+52);
 for(let i=0;i<10;i++){const col=i%5,row=Math.floor(i/5),x=bdX-76+col*38,z=bdZ-62+row*30;add(new THREE.CylinderGeometry(4.1,4.8,.8,20),gold,x,.75,z);add(new THREE.CylinderGeometry(2.1,2.5,4.5,12),mat([0x526d89,0x8b5b68,0x637b58,0x6f638f,0x9a7449][i%5]),x,3.4,z);add(new THREE.SphereGeometry(1.45,12,10),homeGlass,x,6.2,z);}
 for(let i=0;i<50;i++){const col=i%10,row=Math.floor(i/10),x=bdX-82+col*18.2,z=bdZ+28+row*10.5;add(new THREE.CylinderGeometry(.72,.9,.45,10),glow,x,.48,z);add(new THREE.CapsuleGeometry(.42,.95,3,6),mat(i%2?0x657b91:0x8b6759),x,1.35,z);}
 // Dedicated boss arena is kept clear from the lineup and minion inspection rows.
 const bossArena=add(new THREE.TorusGeometry(25,.55,12,64),gold,bdX,1,bdZ-3);bossArena.rotation.x=Math.PI/2;
 box(46,.3,3,roof,bdX,1.2,bdZ+83);districtSign('BOSSES DISTRICT · 10 LEADERS / 50 MINIONS',bdX,bdZ-94,0xffc36b);districtSign('BOSS ARENA',bdX,bdZ-34,0xffc36b);districtSign('BOSS LINEUP · 10 LEADERS',bdX-50,bdZ-88,0xffc36b);districtSign('MINION LINEUP · 50',bdX+42,bdZ+82,0xffc36b);
 // EARTH · CITY DISTRICT — separated blocks, storefronts, sidewalks and street traffic.
 const ecX=350,ecZ=350;box(214,.18,214,mat(0x557b4c),ecX,.02,ecZ);
 // Internal city streets run only through the gaps between the tower blocks.
 roadStrip(ecX-33,ecZ,12,190);roadStrip(ecX+33,ecZ,12,190);roadStrip(ecX,ecZ-33,190,12);roadStrip(ecX,ecZ+33,190,12);
 for(let ix=0;ix<3;ix++)for(let iz=0;iz<3;iz++){const x=ecX-66+ix*66,z=ecZ-66+iz*66,h=16+((ix*7+iz*11)%4)*7,w=25,d=24;box(w,h,d,(ix+iz)%2?brick:blue,x,h/2,z);box(w+.8,.5,d+.8,roof,x,h+.25,z);for(let y=4;y<h-1;y+=4){box(w-2,.35,.2,glass,x,y,z-d/2-.15);box(w-2,.35,.2,glass,x,y,z+d/2+.15);}}
 for(let i=0;i<6;i++){const x=ecX-78+i*31;box(25,5,14,brick,x,2.5,ecZ+86);box(21,2.4,.2,glass,x,2.6,ecZ+78.8);box(19,.3,1.3,gold,x,5.2,ecZ+78);}
 streetCar(ecX-33,ecZ-20,0xc94d45,0);streetCar(ecX+33,ecZ+20,0xe0c34f,0);streetCar(ecX+15,ecZ+33,0x477cbb,Math.PI/2);
 for(let x=ecX-90;x<=ecX+90;x+=30){lampPost(x,ecZ-94);lampPost(x,ecZ+94);}
 districtSign('EARTH · CITY DISTRICT',ecX,ecZ-102,0x83eaff);
 // PLAYER HOME DISTRICT — detached home, yard and portals; walls are intentionally low/open.
 const phX=-350,phZ=350;box(214,.18,214,mat(0x4e8248),phX,.02,phZ);
 box(64,.55,52,concrete,phX,.32,phZ-8);
 box(2,4,52,homeWall,phX-32,2.6,phZ-8);box(2,4,52,homeWall,phX+32,2.6,phZ-8);
 box(64,4,2,homeWall,phX,2.6,phZ-34);
 // Open front and open roof: the living room, bedroom and kitchen are visible from outdoors.
 box(20,.2,18,mat(0xb69c7d),phX-21,.72,phZ-10);box(20,.2,18,mat(0x7c8d9c),phX+21,.72,phZ-10);
 box(8,1.2,3,homeTrim,phX-20,1.5,phZ-18);box(7,1.1,3,homeTrim,phX+20,1.45,phZ-18);
 box(12,.25,9,gold,phX,.85,phZ+16);
 for(let i=0;i<5;i++){const x=phX-40+i*20;box(1,7,1,glow,x,3.5,phZ+58);box(8,.6,1,glow,x,7,phZ+58);add(new THREE.TorusGeometry(2.5,.14,10,28),glow,x,3.6,phZ+57.2).rotation.y=Math.PI/2;}
 for(let i=0;i<18;i++){const x=phX-88+(i*31%176),z=phZ-88+(i*47%176);if((Math.abs(x-phX)<42&&Math.abs(z-phZ)<40)||(Math.abs(x-phX)<52&&Math.abs(z-(phZ+58))<13))continue;add(new THREE.CylinderGeometry(.45,.65,3.4,7),trunk,x,1.7,z);add(new THREE.ConeGeometry(3.1,6,7),tree,x,6,z);}
 districtSign('PLAYER HOME DISTRICT · HOME & PORTALS',phX,phZ-103,0x91ffad);districtSign('PERSONAL HOME',phX,phZ-39,0x91ffad);districtSign('HOME PORTALS',phX,phZ+46,0x91ffad);
 // Clear route markers and street lamps make the connections readable at ground level.
 for(const [x,z] of [[hbX,hbZ],[bdX,bdZ],[ecX,ecZ],[phX,phZ]]){lampPost(x-104,z-104);lampPost(x+104,z-104);lampPost(x-104,z+104);lampPost(x+104,z+104);}

 root.userData={mainland:true,expandableRegions:['north-downtown','pine-forest','fort-bluunbi','harbor','subway-underground','airship-dock'],mapScale:'1100x1100 world units',districts:['Home Base','Bosses','Earth City','Player Home'],districtTravelPads,poiCount:9};
}