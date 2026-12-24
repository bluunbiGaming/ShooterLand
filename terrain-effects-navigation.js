import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/* Procedural outdoor dressing: varied low-poly trees, instanced grass, stones,
   flower tufts and a gently rolling terrain mesh. Mobile counts are conservative. */
export function addProceduralNature(scene, mobile=false, options={}){
 const root=new THREE.Group();root.name='ProceduralNature3D';
 const seed=options.seed??20261224;let state=seed>>>0;const rand=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296};
 const bounds=options.bounds||{x:110,z:65};const count=mobile?48:112;
 const trunkMat=new THREE.MeshStandardMaterial({color:0x59402a,roughness:1});
 const leafMats=[0x276b38,0x398747,0x4e9850,0x679b48].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.95}));
 const treeGeo=[new THREE.CylinderGeometry(.12,.24,1,7),new THREE.ConeGeometry(1,1,7),new THREE.SphereGeometry(1,8,6)];
 for(let i=0;i<count;i++){
  let x=(rand()-.5)*bounds.x*2,z=(rand()-.5)*bounds.z*2;
  if(options.edgeOnly){const side=rand()<.5?Math.sign(x||1):Math.sign(z||1);if(Math.abs(x)>Math.abs(z))x=side*(bounds.x*.52+rand()*bounds.x*.42);else z=side*(bounds.z*.58+rand()*bounds.z*.38)}
  if(Math.abs(x)<10&&Math.abs(z)<16)continue;
  const h=3+rand()*5,tree=new THREE.Group(),trunk=new THREE.Mesh(treeGeo[0],trunkMat);trunk.scale.set(1,h*.48,1);trunk.position.y=h*.24;trunk.castShadow=true;tree.add(trunk);
  const style=i%3;
  for(let k=0;k<(style===0?3:2);k++){const crown=new THREE.Mesh(treeGeo[style===1?2:1],leafMats[(i+k)%leafMats.length]);crown.position.y=h*.42+k*h*.19;crown.scale.set(1.05-k*.18,h*.25,1.05-k*.18);crown.castShadow=true;tree.add(crown)}
  tree.position.set(x,0,z);tree.rotation.y=rand()*Math.PI*2;tree.scale.setScalar(.72+rand()*.58);root.add(tree);
 }
 const grassMat=new THREE.MeshStandardMaterial({color:0x4d923c,roughness:1,side:THREE.DoubleSide});
 const bladeGeo=new THREE.BufferGeometry();bladeGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.07,.42,0,0,0,0,0,.35,.07,0,0,0,0,0],3));bladeGeo.setIndex([0,1,2,3,4,5]);
 const grass=new THREE.InstancedMesh(new THREE.PlaneGeometry(.13,.42),grassMat,mobile?850:2400),dummy=new THREE.Object3D();
 for(let i=0;i<grass.count;i++){const x=(rand()-.5)*bounds.x*2,z=(rand()-.5)*bounds.z*2;if(Math.abs(x)<9&&Math.abs(z)<14){dummy.position.set(x+13,0,z); }else dummy.position.set(x,0,z);dummy.rotation.y=rand()*Math.PI;dummy.scale.set(.6+rand(),.5+rand()*1.4,.6+rand());dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix)}grass.instanceMatrix.needsUpdate=true;root.add(grass);
 const rockMat=new THREE.MeshStandardMaterial({color:0x70766c,roughness:1}),rockGeo=new THREE.DodecahedronGeometry(1,0);
 for(let i=0;i<(mobile?34:90);i++){const rock=new THREE.Mesh(rockGeo,rockMat);rock.position.set((rand()-.5)*bounds.x*2,.15+rand()*.3,(rand()-.5)*bounds.z*2);rock.scale.set(.25+rand()*.7,.2+rand()*.35,.25+rand()*.65);rock.rotation.set(rand(),rand()*6,rand());rock.castShadow=true;root.add(rock)}
 const flowerMats=[0xf4c84c,0xe57eae,0x78d6f5].map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.08}));
 for(let i=0;i<(mobile?65:160);i++){const flower=new THREE.Mesh(new THREE.SphereGeometry(.075,6,5),flowerMats[i%3]);flower.position.set((rand()-.5)*bounds.x*2,.25,(rand()-.5)*bounds.z*2);root.add(flower)}
 // Natural undulating perimeter ground: subtle height changes, smooth normals.
 if(options.terrain!==false){const geo=new THREE.PlaneGeometry(bounds.x*2,bounds.z*2,32,22);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,Math.sin(x*.045)*.48+Math.cos(z*.06)*.38+Math.sin((x+z)*.025)*.28)}geo.computeVertexNormals();const terrainMat=new THREE.MeshStandardMaterial({color:0x536d45,roughness:1});const land=new THREE.Mesh(geo,terrainMat);land.position.y=-.08;land.receiveShadow=true;root.add(land)}
 scene.add(root);return root;
}
export function burstParticles(scene,point,color,count=24,style='impact'){
 const group=new THREE.Group();group.name='FX_'+style;const additive=style==='magic'||style==='muzzle';
 for(let i=0;i<count;i++){const size=style==='blood'?.025+Math.random()*.045:.025+Math.random()*.075;const m=new THREE.Mesh(new THREE.SphereGeometry(size,5,4),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.96,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending}));m.position.copy(point);m.userData.velocity=new THREE.Vector3((Math.random()-.5)*(style==='blood'?2.3:5),Math.random()*(style==='blood'?2.2:4.5),(Math.random()-.5)*(style==='blood'?2.3:5));m.userData.life=style==='blood'?1.0:.45+Math.random()*.75;group.add(m)}
 scene.add(group);return group;
}
export function addEnemyBulletWound(enemy,worldPoint,color=0xb51e2c){
 if(!enemy)return;const local=enemy.worldToLocal(worldPoint.clone());const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.88,depthWrite:false});const wound=new THREE.Mesh(new THREE.SphereGeometry(.055+Math.random()*.025,7,5),material);wound.position.copy(local);wound.scale.set(1,.75,.35);wound.userData.bulletWound=true;enemy.add(wound);
 // small radiating flecks around the impact point remain attached to this enemy
 for(let i=0;i<3;i++){const drop=new THREE.Mesh(new THREE.SphereGeometry(.018,5,4),material);drop.position.copy(local).add(new THREE.Vector3((Math.random()-.5)*.12,-Math.random()*.13,(Math.random()-.5)*.08));enemy.add(drop)}
}
export function tickParticleEffects(scene,dt){
 for(let i=scene.children.length-1;i>=0;i--){const group=scene.children[i];if(!group||!group.name?.startsWith('FX_'))continue;let alive=false;for(const m of group.children){m.userData.life-=dt;if(m.userData.life<=0){m.visible=false;continue}alive=true;m.position.addScaledVector(m.userData.velocity,dt);m.userData.velocity.y-=9.8*dt;if(m.material?.transparent)m.material.opacity=Math.max(0,m.userData.life);m.scale.multiplyScalar(1-dt*.28)}if(!alive){scene.remove(group);group.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});group.clear()}}
}
/* Recast/Detour runtime navmesh and reusable path queries for all combat NPCs. */
export async function initializeRecastNavigation(){
 try{
  const [R,G]=await Promise.all([import('https://esm.sh/recast-navigation@0.44.0?bundle'),import('https://esm.sh/recast-navigation@0.44.0/generators?bundle')]);await R.init();
  const positions=[-115,0,-65,115,0,-65,115,0,65,-115,0,65],indices=[0,2,1,0,3,2];
  const generated=G.generateSoloNavMesh(positions,indices,{cs:.3,ch:.2,walkableSlopeAngle:45,walkableHeight:2,walkableClimb:.5,walkableRadius:.35,maxEdgeLen:12,maxSimplificationError:1.3,minRegionArea:8,mergeRegionArea:20,maxVertsPerPoly:6,detailSampleDist:6,detailSampleMaxError:1});
  if(!generated||!generated.success||!generated.navMesh)throw new Error('Recast navmesh generation failed');const query=new R.NavMeshQuery(generated.navMesh);console.info('Recast/Detour initialized; shared navmesh ready for all NPCs');
  return {ready:true,findPath(start,end){try{const r=query.computePath({x:start.x,y:start.y,z:start.z},{x:end.x,y:end.y,z:end.z});return r.success&&Array.isArray(r.path)&&r.path.length?r.path.map(p=>new THREE.Vector3(p.x,p.y,p.z)):null}catch(_){return null}},closestPoint(point){try{const r=query.findClosestPoint({x:point.x,y:point.y,z:point.z});return r.success&&r.point?new THREE.Vector3(r.point.x,r.point.y,r.point.z):null}catch(_){return null}}};
 }catch(e){console.warn('Recast navmesh could not initialize; NPC movement remains paused until navigation setup succeeds.',e);return null}
}
