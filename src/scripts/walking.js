// Foot positions in the room's 2400 × 1792 coordinate system.
const stops = {
  book:[310,1190], map:[490,1190], pc:[720,1190], art:[900,1190],
  note:[1030,1190], city:[1210,1190], lamp:[1450,1080],
  shelf:[1580,835], sofa:[1730,1010], coffee:[1990,1320]
};

export function enableWalking(room, dialog) {
  const scene = room.querySelector(".entry");
  const actor = scene.querySelector(".walk");
  const girl = room.querySelector("[data-id=girl]");
  const keys = new Set();
  let x=1547, y=1252, frame, last, target;
  function render() {
    scene.classList.add("playing");
    const dx=x-1547, dy=y-1252;
    actor.setAttribute("transform", "translate("+dx+" "+dy+")");
    girl.style.left=(1452+dx)/24+"%";
    girl.style.top=(806+dy)/17.92+"%";
    target?.classList.remove("near");
    target=null;
    let best=235;
    for(const [id,[a,b]] of Object.entries(stops)){
      const distance=Math.hypot(x-a,y-b);
      if(distance<best){
        best=distance;
        target=room.querySelector("[data-id="+id+"]");
      }
    }
    target?.classList.add("near");
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=0;
    keys.clear();
    actor.classList.remove("moving");
  }
  function tick(now){
    if(dialog.open || !keys.size) return stop();
    const h=keys.has("KeyD")-keys.has("KeyA");
    const v=keys.has("KeyS")-keys.has("KeyW");
    const step=Math.min(40,Math.max(0,now-last))*0.52/(Math.hypot(h,v)||1);
    last=now;
    // Keep the desk and couch off limits; leave an aisle between them.
    const floor = a => a<1410?1160:a>1750?1290:795;
    const next=Math.max(200,Math.min(2080,x+h*step));
    if(y>=floor(next)) x=next;
    y=Math.max(floor(x),Math.min(1540,y+v*step));
    actor.classList.toggle("moving",Boolean(h||v));
    render();
    frame=requestAnimationFrame(tick);
  }
  window.addEventListener("keydown",e=>{
    if(dialog.open || e.ctrlKey || e.altKey || e.metaKey ||
      !["KeyW","KeyA","KeyS","KeyD","KeyF"].includes(e.code)) return;
    e.preventDefault();
    if(e.repeat) return;
    if(e.code==="KeyF"){
      stop();
      (target || girl).click();
      return;
    }
    keys.add(e.code);
    if(!frame){
      last=performance.now()-25;
      tick(performance.now());
    }
  });
  window.addEventListener("keyup",e=>{
    keys.delete(e.code);
    if(!keys.size) stop();
  });
  window.addEventListener("blur",stop);
  room.addEventListener("click",stop);
}
