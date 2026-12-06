const CharacterCards = (() => {
  const catalogue={
    Kaavi:{image:"kaavi",color:"#344265",gold:"#dbc594"},
    Ichihime:{image:"ichihime",color:"#873f42",gold:"#f0cc94"},
    "Yui Yagi":{image:"yui-yagi",color:"#385255",gold:"#d2ddb3"}
  };
  function portrait(name){
    const art=catalogue[name];
    return `<div class="character-art" style="--card-color:${art.color};--card-gold:${art.gold}"><img src="./characters/${art.image}.webp" alt="${name}" draggable="false"></div>`;
  }
  const dialog=document.getElementById("draw-reveal");
  let timer;
  function reveal(){
    clearTimeout(timer);
    dialog.dataset.phase="shown";
    dialog.querySelector(".reveal-action").textContent="Continue";
    dialog.querySelector(".reveal-caption").removeAttribute("aria-hidden");
  }
  function show(prize){
    if(dialog.open) return;
    const art=prize.pet?portrait(prize.pet):`<div class="draw-medal"><span>${Saves.items[prize.coin].quality}</span></div>`;
    dialog.dataset.phase="opening";
    dialog.innerHTML=`<div class="reveal-stage" aria-hidden="true"><div class="reveal-ring"></div><div class="reveal-card"><div class="card-back"><span>∫</span></div><div class="card-face">${art}</div></div></div>
      <div class="reveal-caption" aria-live="polite" aria-hidden="true"><small>${prize.pet?"Character unlocked":"Coin received"}</small><h2>${prize.name}</h2></div>
      <button type="button" class="secondary reveal-action" autofocus>Skip</button>`;
    dialog.showModal();
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) reveal();
    else timer=setTimeout(reveal,1150);
  }
  dialog.addEventListener("click",e=>{
    if(!e.target.closest(".reveal-action")) return;
    if(dialog.dataset.phase==="opening") reveal();
    else dialog.close();
  });
  dialog.addEventListener("close",()=>{clearTimeout(timer)});
  return {portrait,show};
})();
