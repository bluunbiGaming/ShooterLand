// ShooterLand faction-wide reward registry.
// This is the shared foundation for boss-fight rewards and Master Map gift-box rewards.
// Reward contents and payout rules intentionally remain configurable placeholders until game design specifies them.
export const REWARD_FACTIONS = [
 {id:"city",name:"Metro City"},{id:"kitchen",name:"Chef's Kitchen Kingdom"},
 {id:"forest",name:"Moonfang Forest"},{id:"dragon",name:"Dragonfire Mountains"},
 {id:"witch",name:"Witchwood Hollow"},{id:"office",name:"Tycoon Heights"},
 {id:"studio",name:"Soundwave District"},{id:"blue",name:"Crip City · Blue Block"},
 {id:"red",name:"Bloodstone District"},{id:"roach",name:"The Roach Underground"},
 {id:"alien",name:"Alien Riftlands"},{id:"castle",name:"Black Knight Dominion"}
];
const state = new Map(REWARD_FACTIONS.map(f=>[f.id,{...f,bosses:[],giftBoxes:[],claimedBossRewards:[],claimedGiftBoxes:[]}]));
const safeId=(value)=>String(value||"").trim().toLowerCase().replace(/[^a-z0-9_-]+/g,"-").replace(/^-|-$/g,"");
export const FactionRewards = {
 factions:REWARD_FACTIONS,
 registerBoss(factionId,bossName,bossId){
  const f=state.get(factionId);if(!f)return null;
  const id=safeId(bossId||bossName);if(!id)return null;
  if(!f.bosses.some(b=>b.id===id))f.bosses.push({id,name:String(bossName||id),status:"unclaimed"});
  return {factionId:f.id,bossId:id};
 },
 registerGiftBox(factionId,boxId,metadata={}){
  const f=state.get(factionId);if(!f)return null;
  const id=safeId(boxId);if(!id)return null;
  if(!f.giftBoxes.some(b=>b.id===id))f.giftBoxes.push({id,kind:"gift-box",status:"undiscovered",metadata:{...metadata}});
  return {factionId:f.id,boxId:id};
 },
 markBossDefeated(factionId,bossId){
  const f=state.get(factionId),b=f?.bosses.find(x=>x.id===safeId(bossId));if(!b)return false;
  b.status="defeated";return true;
 },
 markGiftBoxDiscovered(factionId,boxId){
  const f=state.get(factionId),b=f?.giftBoxes.find(x=>x.id===safeId(boxId));if(!b)return false;
  b.status="discovered";return true;
 },
 claimBossReward(factionId,bossId){
  const f=state.get(factionId),b=f?.bosses.find(x=>x.id===safeId(bossId));if(!b||b.status!=="defeated"||f.claimedBossRewards.includes(b.id))return false;
  b.status="claimed";f.claimedBossRewards.push(b.id);return true;
 },
 claimGiftBoxReward(factionId,boxId){
  const f=state.get(factionId),b=f?.giftBoxes.find(x=>x.id===safeId(boxId));if(!b||b.status!=="discovered"||f.claimedGiftBoxes.includes(b.id))return false;
  b.status="claimed";f.claimedGiftBoxes.push(b.id);return true;
 },
 getFaction(factionId){const f=state.get(factionId);return f?structuredClone(f):null;},
 getProgress(factionId){const f=state.get(factionId);if(!f)return null;return {factionId:f.id,bossesTotal:f.bosses.length,bossesDefeated:f.bosses.filter(b=>b.status==="defeated").length,giftBoxesTotal:f.giftBoxes.length,giftBoxesDiscovered:f.giftBoxes.filter(b=>b.status==="discovered").length};},
 getAllProgress(){return REWARD_FACTIONS.map(f=>this.getProgress(f.id));}
};
