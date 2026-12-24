// BLUUNBI LIVING WORLDS — map-specific side activities for the five survival destinations.
export function createLivingWorldActivities({ THREE, root, worldId, player, onReward, onToast, playSfx, spawnEventEnemy }) {
  const stations = [];
  let active = null;
  let submarineRepairs = 0;
  let subwayDeadline = 0;
  let raidRemaining = 0;
  let completed = new Set();
  const colors = { warehouse: 0x70e8ff, cruise: 0xffcf73, submarine: 0x5ad9ff, airship: 0xffbd65, subway: 0xff79a5 };
  const material = new THREE.MeshStandardMaterial({ color: colors[worldId] || 0x70e8ff, emissive: colors[worldId] || 0x70e8ff, emissiveIntensity: 1.15, metalness: .55, roughness: .28 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x14232d, metalness: .72, roughness: .3 });
  function station(label, x, z, detail = '') {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, .24, 24), dark);
    base.position.y = .12; group.add(base);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.88, .075, 8, 32), material);
    ring.rotation.x = Math.PI / 2; ring.position.y = .28; group.add(ring);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(.13, .2, 1.3, 10), material);
    beacon.position.y = .92; group.add(beacon);
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#071522'; ctx.fillRect(0,0,512,128);
    ctx.strokeStyle = '#8beaff'; ctx.lineWidth = 5; ctx.strokeRect(4,4,504,120);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px Arial'; ctx.textAlign = 'center'; ctx.fillText(label,256,53);
    ctx.fillStyle = '#8beaff'; ctx.font = 'bold 18px Arial'; ctx.fillText(detail || 'BLUUNBI FIELD EVENT',256,88);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.05), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, side: THREE.DoubleSide }));
    sign.position.set(0,2.2,.12); group.add(sign); root.add(group);
    stations.push({ label, group, x, z });
  }
  if (worldId === 'warehouse') station('LOST SUPPLY CACHE', -9, -20, 'SCAVENGE THE CRATES');
  if (worldId === 'cruise') {
    station('LUCKY DECK CASINO', 0, -39, 'ONE SPIN · ONE PAYOUT');
    station('DECK SECURITY DRILL', 9, -73, 'CLEAR THE BOARDING PARTY');
  }
  if (worldId === 'submarine') station('HULL LEAK CONTROL', -8, -25, 'SEAL THREE PRESSURE LEAKS');
  if (worldId === 'airship') station('SKY PIRATE RAID', 0, -32, 'DEFEND THE FLIGHT DECK');
  if (worldId === 'subway') {
    station('STATION TIME TRIAL', 0, -15, 'START THE EXPRESS RUN');
    const goal = new THREE.Mesh(new THREE.TorusGeometry(2.1,.14,10,40), material);
    goal.position.set(0,.22,-105); goal.rotation.x = Math.PI/2; root.add(goal);
  }
  function reward(label, coins, ram, xp, scrap = 0) {
    onReward({ label, coins, ram, xp, scrap });
    completed.add(label);
    onToast(label + ' COMPLETE · +' + coins + ' MONEY · +' + ram + ' RAM · +' + xp + ' XP');
    playSfx('reward');
  }
  function nearest() {
    let best = null, distance = 5.5;
    for (const item of stations) {
      const d = Math.hypot(player.position.x - item.x, player.position.z - item.z);
      if (d < distance) { best = item; distance = d; }
    }
    if (worldId === 'subway' && subwayDeadline && player.position.z < -101) return { label: 'STATION FINISH LINE', x: 0, z: -105, distance: 0 };
    return best;
  }
  function prompt() {
    if (worldId === 'subway' && subwayDeadline) return 'EXPRESS RUN · Reach the glowing platform at the far end!';
    const item = nearest();
    if (!item) return '';
    if (worldId === 'submarine') return 'HULL LEAKS · Tap to seal pressure leak ' + (submarineRepairs + 1) + ' of 3.';
    if (worldId === 'cruise' && item.label === 'LUCKY DECK CASINO') return 'CASINO · Try your luck for a RAM and money payout.';
    if (worldId === 'cruise') return 'DECK DRILL · Stop the boarding party before they reach the bridge.';
    if (worldId === 'airship') return 'SKY RAID · Defend the airship from the pirate squad.';
    if (worldId === 'subway') return 'TIME TRIAL · Start the express-station sprint.';
    return 'SCAVENGE · A forgotten supply cache is nearby.';
  }
  function interact() {
    const item = nearest();
    if (worldId === 'subway' && subwayDeadline && player.position.z < -101) {
      subwayDeadline = 0; reward('EXPRESS STATION ACE', 160, 90, 120, 4); return true;
    }
    if (!item) return false;
    if (worldId === 'warehouse') {
      if (completed.has('WAREHOUSE CACHE')) { onToast('CACHE EMPTY · KEEP FIGHTING FOR LOOT'); return true; }
      reward('WAREHOUSE CACHE', 90, 55, 70, 5); return true;
    }
    if (worldId === 'cruise' && item.label === 'LUCKY DECK CASINO') {
      if (completed.has('CASINO SPIN')) { onToast('CASINO SPIN ALREADY USED THIS DEPLOYMENT'); return true; }
      reward('CASINO SPIN', 25 + Math.floor(Math.random()*126), 20 + Math.floor(Math.random()*46), 35); completed.add('CASINO SPIN'); return true;
    }
    if (worldId === 'cruise') {
      if (completed.has('DECK SECURITY DRILL') || raidRemaining) { onToast('DECK DRILL IS ALREADY UNDERWAY OR COMPLETE'); return true; }
      raidRemaining = 4; for (let i=0;i<4;i++) spawnEventEnemy(false, 'cruise-deck');
      onToast('BOARDING PARTY INCOMING · DEFEND THE BRIDGE'); playSfx('travel'); return true;
    }
    if (worldId === 'submarine') {
      if (completed.has('SUBMARINE REPAIRS')) { onToast('HULL PRESSURE STABLE · ALL LEAKS SEALED'); return true; }
      submarineRepairs++; playSfx('interact');
      if (submarineRepairs >= 3) { reward('SUBMARINE REPAIR CREW', 130, 100, 110, 6); completed.add('SUBMARINE REPAIRS'); }
      else onToast('LEAK SEALED · ' + submarineRepairs + ' / 3 · NEXT PRESSURE VALVE');
      return true;
    }
    if (worldId === 'airship') {
      if (completed.has('AIRSHIP SKY RAID') || raidRemaining) { onToast('SKY RAID IS ALREADY UNDERWAY OR COMPLETE'); return true; }
      raidRemaining = 5; for (let i=0;i<5;i++) spawnEventEnemy(true, 'airship-raid');
      onToast('SKY PIRATES SPOTTED · PROTECT THE AIRSHIP'); playSfx('travel'); return true;
    }
    if (worldId === 'subway') {
      if (subwayDeadline) { onToast('EXPRESS RUN ALREADY ACTIVE · REACH THE FAR PLATFORM'); return true; }
      if (completed.has('EXPRESS STATION ACE')) { onToast('STATION RECORD SET · WELL DONE'); return true; }
      subwayDeadline = performance.now() + 35000; onToast('35-SECOND EXPRESS RUN · REACH THE GLOWING PLATFORM!'); playSfx('travel'); return true;
    }
    return false;
  }
  function enemyDefeated(enemy) {
    const tag = enemy?.userData?.worldEvent;
    if (!tag || raidRemaining <= 0) return;
    if ((worldId === 'airship' && tag === 'airship-raid') || (worldId === 'cruise' && tag === 'cruise-deck')) {
      raidRemaining--;
      if (raidRemaining <= 0) {
        if (worldId === 'airship') reward('AIRSHIP SKY RAID', 180, 125, 150, 8);
        else reward('DECK SECURITY DRILL', 115, 75, 95, 5);
      }
    }
  }
  function update() {
    if (worldId === 'subway' && subwayDeadline && performance.now() > subwayDeadline) {
      subwayDeadline = 0; onToast('EXPRESS RUN FAILED · TRY AGAIN NEXT DEPLOYMENT'); playSfx('interact');
    }
    return prompt();
  }
  return { update, interact, enemyDefeated, prompt, dispose() { for (const item of stations) root.remove(item.group); } };
}
