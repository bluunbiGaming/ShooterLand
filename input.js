// Platform-neutral input routing for ShooterLand. Touch, keyboard, and future mouse/gamepad adapters share this state.
export class InputRouter {
 constructor({onMove=()=>{},onFire=()=>{},onLook=()=>{}}={}){this.onMove=onMove;this.onFire=onFire;this.onLook=onLook;this.moves=new Map();this.fires=new Set();}
 setMove(source,x,y){this.moves.set(source,{x:Number(x)||0,y:Number(y)||0});this.publishMove();}
 releaseMove(source){this.moves.delete(source);this.publishMove();}
 publishMove(){let x=0,y=0;for(const v of this.moves.values()){x+=v.x;y+=v.y;}const n=Math.hypot(x,y);if(n>1){x/=n;y/=n;}this.onMove(x,y);}
 setFire(source,active){if(active)this.fires.add(source);else this.fires.delete(source);this.onFire(this.fires.size>0);}
 addLook(dx,dy){this.onLook(Number(dx)||0,Number(dy)||0);}
 clearAll(){this.moves.clear();this.fires.clear();this.onMove(0,0);this.onFire(false);}
}
