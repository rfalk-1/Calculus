const CharacterCards = (() => {
  const catalogue={
    "Tendou Kei":{image:"kei",color:"#38415b",gold:"#e6c9d8"},
    "Takanashi Hoshino":{image:"hoshino",color:"#755970",gold:"#f2d7b5"},
    "Sunaookami Shiroko":{image:"shiroko",color:"#43596e",gold:"#c0e4ec"}
  };
  function portrait(name){
    const art=catalogue[name];
    return `<div class="character-art art-${art.image}" style="--card-color:${art.color};--card-gold:${art.gold}"><img src="./characters/${art.image}.webp" alt="${name}" draggable="false"></div>`;
  }
  const dialog=document.getElementById("draw-reveal");
  let timer;
  function reveal(){
    clearTimeout(timer);
    dialog.dataset.phase="shown";
    dialog.querySelector(".reveal-action").textContent="Continue";
    dialog.querySelector(".reveal-caption").removeAttribute("aria-hidden");
  }
  function card(prize){
    const art=prize.pet?portrait(prize.pet):`<div class="gift-art gift-${prize.quality}"><div class="gift-box"><i class="gift-lid"></i></div><span>Quality ${prize.quality}</span></div>`;
    return `<div class="reveal-card" aria-hidden="true"><div class="card-back"><span>∫</span></div><div class="card-face">${art}</div></div>`;
  }
  function show(prizes){
    if(dialog.open) return;
    const batch=prizes.length>1, first=prizes[0];
    dialog.classList.toggle("batch",batch);
    dialog.dataset.phase="opening";
    const stage=batch?`<ol class="batch-cards">${prizes.map(p=>`<li>${card(p)}<span>${p.name}</span></li>`).join("")}</ol>`:
      `<div class="reveal-stage" aria-hidden="true"><div class="reveal-ring"></div>${card(first)}</div>`;
    dialog.innerHTML=`${stage}
      <div class="reveal-caption" aria-live="polite" aria-hidden="true">${batch?"<h2>Ten-draw results</h2>":`<small>${first.pet?"Character unlocked":"Gift received"}</small><h2>${first.name}</h2>`}</div>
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
