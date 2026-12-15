"use strict";
const app=document.getElementById("app"), file=document.getElementById("file"), notice=document.getElementById("notice");
let screen="menu", player=null, attempt=null, question=null, imported=null, result=null, message="", busy=false, noticeTimer, observer;
let selectedChapter=0, displayedEventPhase=FinalRC.phase();
let packTab="items", drawResult="";
const chapterTitles=Curriculum.titles;
const chapterOpen=ch=>Curriculum.chapterOpen(player.cleared,ch);
const paths={
 play:"<path d='m7 4 12 8-12 8z'/>",folder:"<path d='M3 7V5h6l2 3h9v2M3 9h18l-3 10H3z'/>",
 book:"<path d='M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v13'/>",
 arrow:"<path d='M4 12h15m-6-6 6 6-6 6'/>",back:"<path d='M20 12H5m6-6-6 6 6 6'/>",
 calendar:"<rect x='3' y='5' width='18' height='16' rx='2'/><path d='M7 3v5m10-5v5M3 11h18'/>",
 disk:"<path d='M4 3h13l3 3v15H4zm3 0v6h9V3M8 21v-8h8v8'/>",
 bag:"<path d='M9 6V5a3 3 0 0 1 6 0v1'/><rect x='5' y='6' width='14' height='15' rx='4'/><rect x='8' y='13' width='8' height='5' rx='1'/>",
 upload:"<path d='M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5'/>"
};
const icon=k=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${paths[k]}</svg>`;
const button=(id,label,cls="secondary",symbol="")=>`<button type="button" data-act="${id}" class="${cls}">${symbol?icon(symbol):""}${label}</button>`;
const previous=(act="menu",label="Main menu")=>button(act,label,"back","back");
const page=(content,narrow=true)=>`<div class="page${narrow?" narrow":""}">${content}</div>`;
const dateLabel=d=>new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric"}).format(d);
function updateDate(){
 const now=new Date(), time=document.getElementById("date");
 time.dateTime=Saves.dayKey(now);time.innerHTML=icon("calendar")+dateLabel(now);
}
function flash(text,duration=4000){
 clearTimeout(noticeTimer);notice.textContent=text;
 noticeTimer=setTimeout(()=>notice.textContent="",duration);
}
function menu(){
 return `<section class="landing"><div class="launch"><h1>Calculus</h1><nav class="menu" aria-label="Main menu">
 <button class="start" data-act="start">${icon("play")}Start<span class="end">${icon("arrow")}</span></button>
 <button data-act="load">${icon("folder")}Load</button><button data-act="instruction">${icon("book")}Instruction</button>
 </nav></div><div class="figure"><canvas aria-label="A blue wireframe graph of a surface with two peaks" role="img"></canvas></div></section>`;
}
function instructions(){
 return page(`${previous()}<h1>Instruction</h1><div class="prose">
 <section><h2>Practice</h2><p>Choose a section at the study desk and answer in LaTeX. For an indefinite integral, include <i>C</i> (for example, <code>\\frac{x^2}{2}+C</code>). Submit to see the worked solution.</p></section>
 <section><h2>Chapters</h2><p>Level up to unlock sections. Each chapter’s ten-question challenge opens with its final section. Answer all ten correctly to earn bonus XP and advance.</p></section>
 <section><h2>Rewards</h2><p>Correct answers earn coins and Primogems. In practice, they also earn XP, and win streaks make harder questions more likely. Earn daily rewards for logging in, finishing a practice, and clearing a chapter or live event challenge. Spend Primogems in the draw pool for gifts and characters.</p></section>
 <section><h2>Saves</h2><p>Progress saves in this browser. Use <b>Export save</b> at the study desk and <b>Load</b> on the main menu to move between devices.</p></section></div>`);
}
function taskRow(id,label){
 const done=player.daily[id];
 return `<div class="task"><div>${label}<small>+${Saves.rewards[id]} XP · +${Saves.dailyPrimogems[id]} Primogems</small></div><span class="task-status ${done?"done":""}">${done?"✓ Complete":"Pending"}</span></div>`;
}
function desk(){
 const {level,earned,required}=Saves.progress(player.xp);
 const choices=Curriculum.sections.filter(s=>s.id.startsWith(selectedChapter+".")).map(section=>{
   const locked=level<section.level;
   return `<button class="section-choice" data-act="practice-${section.id}" ${locked?"disabled":""}><span class="section-id">${section.id}</span><span><strong>${section.title}</strong><small>${locked?"Unlocks at Level "+section.level:"Practice"} · Section bonus +${section.bonus} XP</small></span>${locked?"":icon("arrow")}</button>`;
 }).join("");
 const c=Curriculum.challenges[selectedChapter], run=player.runs[selectedChapter];
 const challengeLabel=level<c.level?"Unlocks at Level "+c.level:run?`Resume · ${run.index} / ${c.size} answered`:`${c.size} questions · Perfect clear +${c.bonus} XP`;
 const chapterNav=chapterTitles.map((title,ch)=>`<option value="${ch}" ${ch===selectedChapter?"selected":""} ${chapterOpen(ch)?"":"disabled"}>Chapter ${ch} · ${title}${player.cleared[ch]?" ✓":chapterOpen(ch)?"":" · Locked"}</option>`).join("");
 return page(`${previous()}<h1>Study desk</h1><label class="chapter-picker">Chapter<select id="chapter-picker">${chapterNav}</select></label>${player.cleared.at(-1)?`<p class="run-score">Course complete · All 12 chapters cleared</p>`:""}<div class="dashboard-grid"><section class="study"><span class="meta">Chapter <span class="chapter-number">${selectedChapter}</span></span><h2>${chapterTitles[selectedChapter]}</h2><div class="section-list">${choices}<button class="section-choice" data-act="challenge-${selectedChapter}" ${level<c.level?"disabled":""}>${icon("play")}<span><strong>Chapter challenge${player.cleared[selectedChapter]?" ✓":""}</strong><small>${challengeLabel}</small></span></button></div></section>
 <div><div class="actions">${button("events",FinalRC.phase()==="past"?"Past events":"Events","secondary","calendar")}${button("codes","Redeem code")}</div><section class="tasks"><h2>Daily tasks</h2>${taskRow("login","Daily login")}${taskRow("practice","Finish one practice")}${taskRow("challenge","Clear one challenge")}</section>${player.equipped?`<figure class="featured-card">${CharacterCards.portrait(player.equipped)}<figcaption>${player.equipped}</figcaption></figure>`:""}</div></div>
 <div class="profile"><span class="stat"><small>Level</small><b>${level}</b></span><span class="meter" aria-hidden="true"><i style="width:${100*earned/required}%"></i></span>
 <span class="stat"><small>Level XP</small><b>${earned} / ${required}</b></span><span class="stat"><small>Win streak</small><b>${player.streak}</b></span>${button("pool","Draw pool","secondary end")}${button("backpack","Backpack","secondary","bag")}${button("export","Export save","link","disk")}</div>`,false);
}
function codes(){
 return page(`${previous("desk","Study desk")}${xpLine()}<h1>Redeem code</h1>
 <form id="code-form"><label class="answer" for="reward-code">Reward code</label>
 <input id="reward-code" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" required>
 <div class="actions"><button type="submit" class="primary">Redeem</button><span id="code-status" role="status"></span></div></form>`);
}
function events(){
 const past=FinalRC.phase()==="past";
 return page(`${previous("desk","Study desk")}<h1>${past?"Past events":"Events"}</h1>
 <button class="section-choice" data-act="finalRC"><span><strong>Final RC</strong><small>${past?"Archived · Practice only":"11–15 December 2026 · Beijing time"}</small></span>${icon("arrow")}</button>`);
}
function eventPage(){
 const phase=FinalRC.phase(),past=phase==="past";
 const rows=FinalRC.topics.map(topic=>{
   const run=player.finalRC.runs[topic.id],claimed=player.finalRC.clears.includes(topic.id);
   const progress=run?`Resume · ${run.index} / ${FinalRC.size} answered`:"3 questions";
   return `<button class="section-choice" data-act="event-${topic.id}" ${phase==="upcoming"?"disabled":""}><span><strong>${topic.name}</strong><small>${progress}${claimed?" · First clear ✓":""}</small></span></button>`;
 }).join("");
 return page(`${previous("events",past?"Past events":"Events")}<h1>Final RC</h1><section class="box">
 <div class="meta">${past?"Archived":phase==="live"?"Live":"Upcoming"} · 11 Dec 21:00 – 15 Dec 21:00, 2026 (UTC+8)</div>
 <p>Choose a final-review topic for three random questions at difficulty 8–10.</p>
 <p>${past?"Practice only. Rewards and penalties have ended.":`Correct: +${FinalRC.gems} Primogems and +${FinalRC.gain} GPA. Incorrect: −${FinalRC.loss} GPA, down to zero. No XP. Your first 3/3 in each topic earns ${FinalRC.firstBonus} extra Primogems.`}</p>
 <div class="meta">GPA · Quality SS · ${player.finalRC.gpa} held</div>${phase==="live"?button("eventShop","Event shop","secondary"):""}</section><div class="section-list">${rows}</div>`);
}
function eventShop(){
 const event=player.finalRC,live=FinalRC.phase()==="live";
 const rows=Saves.shopOffers.map(offer=>{
   const remaining=offer.limit===null?null:offer.limit-event.purchases[offer.id];
   const stock=remaining===null?"Unlimited":remaining+" / "+offer.limit+" left";
   return `<div class="task"><div><strong>${offer.quantity} × ${offer.name}</strong><small>${offer.cost} GPA · ${stock}</small></div>
   <button class="secondary" data-act="redeem-${offer.id}" ${!live || remaining===0 || event.gpa<offer.cost?"disabled":""}>${remaining===0?"Sold out":"Exchange"}</button></div>`;
 }).join("");
 return page(`${previous("finalRC","Final RC")}<h1>Event shop</h1><section class="box"><div class="pool-balance"><span>GPA</span><strong>${event.gpa}</strong></div>
 ${live?"":"<p>The event shop is closed.</p>"}${rows}</section>`);
}
function backpack(){
 const nav=["items","coins","characters"].map(tab=>`<button class="secondary" data-act="pack-${tab}" aria-pressed="${packTab===tab}">${tab[0].toUpperCase()+tab.slice(1)}</button>`).join("");
 const content=packTab==="characters"?companionView():itemShelf(packTab);
 return page(`${previous("desk","Study desk")}<h1>Backpack</h1><nav class="chapter-nav" aria-label="Backpack">${nav}</nav>${content}`,false);
}
function itemShelf(tab){
 const entries=tab==="coins" ? Saves.items.map((coin,i)=>({...coin,count:player.inventory[i]})) :
   [{name:"GPA",quality:"SS",count:player.finalRC.gpa},{name:"Primogem",quality:"A",count:player.primogems},
    ...Saves.gifts.map((gift,i)=>({...gift,count:player.gifts[i]}))];
 const qualities=Saves.items.map(item=>item.quality);
 const owned=entries.filter(item=>item.count>0).sort((a,b)=>qualities.indexOf(b.quality)-qualities.indexOf(a.quality));
 if(!owned.length) return `<p class="meta">${tab==="coins"?"No coins collected yet.":"No items held."}</p>`;
 const rows=owned.map(({name,quality,count})=>{
   return `<li class="item-slot owned"><div><small>Quality ${quality}</small><strong>${name}</strong></div><span aria-label="Quantity ${count}">× ${count}</span></li>`;
 }).join("");
 return `<ul class="collection">${rows}</ul>`;
}
function poolView(){
 const held=player.primogems;
 const odds=Saves.drawOdds(player);
 const rows=odds.map(o=>`<li><span>${o.name}</span><span>${(100*o.chance).toFixed(2)}%</span></li>`).join("");
 const petChance=Math.round(odds.reduce((sum,o)=>sum+(o.pet?o.chance:0),0)*100);
 return page(`${previous("desk","Study desk")}<h1>Draw pool</h1><section class="box"><div class="pool-balance"><span>Primogems</span><strong>${held.toLocaleString("en-US")}</strong></div>
 <div class="actions">${[1,10].map(count=>`<button class="primary" data-act="draw-${count}" ${held<Saves.drawPrices[count]?"disabled":""}>Draw ×${count} · ${Saves.drawPrices[count]} Primogems</button>`).join("")}</div>
 <p class="draw-result" role="status">${drawResult}</p><p>Every ten-draw guarantees an Epic Gift.</p><details><summary>Standard drop rates · ${petChance}% character chance</summary><ul class="odds">${rows}</ul></details></section>`);
}
function affectionView(name){
 const {level,earned,required}=Saves.affectionProgress(player.affection[name]);
 const options=Saves.gifts.map((gift,index)=>
   `<button class="secondary" data-act="gift-${index}-${name}" ${player.gifts[index]?"":"disabled"} aria-label="Give ${name} a ${gift.name}"><span>${gift.name} · +${gift.affection}</span><small>× ${player.gifts[index]}</small></button>`).join("");
 return `<div class="affection"><div><strong>Affection Lv. ${level}</strong><small>${earned} / ${required}</small></div>
 <progress value="${earned}" max="${required}" aria-label="Affection progress for ${name}"></progress>${options}</div>`;
}
function companionView(){
 const cards=Saves.companions.map(name=>{
   const owned=player.pets.includes(name), active=player.equipped===name;
   return `<li class="character-card">${CharacterCards.portrait(name)}<h2>${name}</h2><button class="secondary" data-act="equip-${active?"none":name}" ${owned?"":"disabled"}>${active?"Remove from desk":owned?"Display at desk":"Locked"}</button>${owned?affectionView(name):""}</li>`;
 }).join("");
 return `<p class="meta">${player.pets.length} / ${Saves.companions.length} unlocked</p><ul class="character-list">${cards}</ul><p class="art-credit">Blue Archive artwork © NEXON Games · <a href="https://bluearchive.wiki/" target="_blank" rel="noopener">Blue Archive Wiki</a></p>`;
}
function xpLine(){
 const {level,earned,required}=Saves.progress(player.xp);
 return `<div class="quiz-xp"><span>Level ${level}</span><progress aria-label="Level progress" max="${required}" value="${earned}"></progress><span>${earned} / ${required} XP</span></div>`;
}
function questionPrompt(q){
 const task=q.task?`<p class="question-task">${Formula.prose(q.task)}</p>`:"";
 if(!q.prompt && !q.question) return task;
 return task+`<div class="prompt">${q.prompt || Formula.wrap(Formula.integral(q.question,q.bounds))}</div>`;
}
function answerExpression(answer){
 return attempt.topic==="odes" ? answer.trim().replace(/^\$(.*)\$$/,"$1").replace(/^y(?:\s*\(x\))?\s*=/,"") : answer;
}
function renderAnswer(answer){
 answer=answerExpression(answer);
 return question.kind==="ode"?Formula.renderODE(answer):Formula.render(answer);
}
function submittedAnswer(answer){
 try{return renderAnswer(answer)}
 catch{
   const code=document.createElement("code");
   code.textContent=answer;
   return code.outerHTML;
 }
}
function studyHeading(text){
 if(!player.equipped) return `<h1>${text}</h1>`;
 return `<div class="study-heading"><h1>${text}</h1><div class="study-portrait">${CharacterCards.portrait(player.equipped)}</div></div>`;
}
function quiz(){
 const challenging=attempt.chapter!==undefined;
 const event=Boolean(attempt.topic);
 const title=event?"Final RC":challenging?"Chapter "+attempt.chapter+" challenge":"Practice";
 const placeholder=question.kind==="ode"?"Expression in x, C_1 and C_2":question.kind==="expression"?"Expression in x":question.bounds||question.kind==="scalar"?"Value":"F(x)+C";
 const count=event?`Question ${attempt.number} / ${FinalRC.size} · `:challenging?`Question ${attempt.number} / ${Curriculum.challenges[attempt.chapter].size} · `:"";
 return page(`${previous(event?"finalRC":"desk",event?"Topics":"Study desk")}${xpLine()}${studyHeading(title)}<div class="meta">${count}${event?"":"§ "}${question.section} &nbsp; / &nbsp; Difficulty ${question.rank} / 10</div>${questionPrompt(question)}
 <form id="answer-form"><label class="answer" for="answer">Your answer <span class="small-label"> · LaTeX</span></label><input id="answer" type="text" maxlength="350" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${placeholder}" required><div id="preview" class="preview" aria-label="Formula preview"></div><button class="primary" type="submit">Submit answer ${icon("arrow")}</button></form>`);
}
function review(){
 const steps=question.steps.map(([label,equation],i)=>`<div class="step"><span class="folio">${String(i+1).padStart(2,"0")}</span><div>${Formula.prose(label)}${equation?`<div class="equation">${equation}</div>`:""}</div></div>`).join("");
 const {difficulty,streak,sectionBonus,total}=result.reward;
 const daily=result.awards.map(task=>`<br>Daily ${task} +${Saves.rewards[task]} XP · +${Saves.dailyPrimogems[task]} Primogems`).join("");
 const r=result.reward, challenging=r.chapter!==undefined;
 const loot=r.coin?`+1 ${r.coin} · +${r.primogems} Primogems`:"";
 const event=Boolean(r.topic);
 const eventLoot=event && (r.live ? [r.primogems?`+${r.primogems} Primogems`:"",`${r.gpa>0?"+":""}${r.gpa} GPA`,r.first?`First 3/3 · +${FinalRC.firstBonus} Primogems`:""].filter(Boolean).join(" · ") : "Archived practice");
 const reward=event?eventLoot:challenging?[loot,total?"+"+total+" XP":""].filter(Boolean).join(" · "):
   result.correct?`+${total} XP · Difficulty ${difficulty} + Section ${sectionBonus} + Streak ${streak}<br>${loot}`:`${total} XP`;
 const summary=event?`<p class="run-score">${r.done?"Final score":"Score"} · ${r.score} / ${attempt.number}</p>`:challenging?`<p class="run-score">${r.done?"Final score":"Score"} · ${r.score} / ${attempt.number}${r.perfect?" · Perfect clear":""}${r.firstClear?(r.chapter+1<chapterTitles.length?" · Chapter "+(r.chapter+1)+" unlocked":" · Course complete"):""}</p>`:"";
 const next=r.failed?button(event?"event-"+r.topic:"challenge-"+r.chapter,"Restart from question 1","primary","arrow"):event?button(r.done?"finalRC":"event-"+r.topic,r.done?"Choose a topic":"Next question","primary","arrow"):challenging?button("challenge-"+r.chapter,r.done?"Try again":"Next question","primary","arrow"):button("practice-"+question.section,"Next practice","primary","arrow");
 return page(`${previous(event?"finalRC":"desk",event?"Topics":"Study desk")}${xpLine()}${studyHeading(result.correct?"Correct":"Incorrect")}<div class="resultline"><span class="reward">${reward}${daily}</span></div>${summary}
 <section class="review-question"><h2>Question</h2>${questionPrompt(question)}</section>
 <section class="review-answer"><h2>Your answer</h2><div class="equation">${submittedAnswer(result.answer)}</div></section>
 <h2>Worked solution</h2><div class="steps">${steps}</div><div class="actions">${next}${button("desk","Study desk")}</div>`);
}
function loadView(){
 let local=null, corrupt=false;
 try{local=Saves.read()}catch{corrupt=true}
 const summary=s=>`Level ${Saves.progress(s.xp).level} · ${s.xp} XP · Last login ${dateLabel(new Date(s.lastLogin))}`;
 return page(`${previous()}<h1>Load</h1>
 <section class="box"><h2>Local save</h2><p>${local?summary(local):corrupt?"Local save could not be read.":"No local save yet."}</p>${local?button("start","Resume","primary","play"):""}</section>
 <section class="box"><h2>Import save</h2><p>${imported?summary(imported):message||"Choose a Calculus save file (.json)."}</p>
 ${imported?`<p>${local || corrupt?"Replace the local save with this file?":"Use this save on this device?"}</p><div class="actions">${button("restore","Import and play","primary")}${button("load","Cancel")}</div>`:button("choose","Choose file","secondary","upload")}</section>`);
}
function render(){
 observer?.disconnect();
 const views={menu,instruction:instructions,desk,codes,events,eventShop,finalRC:eventPage,backpack,pool:poolView,quiz,review,load:loadView};
 app.innerHTML=views[screen]();
 document.querySelector(".chapterfoot").innerHTML=`<i></i>Chapter ${selectedChapter} <span class="slash">/</span> <span>${chapterTitles[selectedChapter]}</span>`;
 if(screen==="menu"){
   const canvas=app.querySelector("canvas");
   observer=new ResizeObserver(()=>drawSurface(canvas));observer.observe(canvas);drawSurface(canvas);
 }
}
function go(to){
 screen=to;render();window.scrollTo(0,0);
 const heading=app.querySelector("h1");
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
}
function showAwards({s,awards,previousLevel,value}){
 const labels={login:"Daily login",practice:"Daily practice",challenge:"Daily challenge"};
 const level=Saves.progress(s.xp).level;
 const lines=[];
 if(level>previousLevel){
   lines.push(`Level up! Level ${level}`);
   for(const section of Curriculum.sections){
     if(previousLevel<section.level && section.level<=level && Curriculum.chapterOpen(s.cleared,Curriculum.chapterOf(section.id))) lines.push(`Unlocked: § ${section.id} ${section.title}`);
   }
   Curriculum.challenges.forEach((c,ch)=>{if(previousLevel<c.level && c.level<=level && Curriculum.chapterOpen(s.cleared,ch)) lines.push("Unlocked: Chapter "+ch+" challenge")});
 }
 if(value?.firstClear) lines.push(value.chapter+1<chapterTitles.length?"Chapter "+(value.chapter+1)+" unlocked":"Course complete");
 if(awards.length) lines.push(awards.map(task=>`${labels[task]} +${Saves.rewards[task]} XP · +${Saves.dailyPrimogems[task]} Primogems`).join("\n"));
 if(lines.length) flash(lines.join("\n"),level>previousLevel?9000:4000);
}
async function activeUpdate(fn){
 const id=player.id;
 const tx=await Saves.update((s,now)=>{
   if(s.id!==id) throw Error("The local save changed. Return to the main menu and resume.");
   return fn(s,now);
 });
 player=tx.s;showAwards(tx);return tx;
}
async function action(id){
 if(["menu","desk","events","finalRC"].includes(id)){
   if(screen==="quiz") await activeUpdate(s=>Saves.abandon(s,attempt));
   else if(id==="desk") await activeUpdate(()=>{});
   attempt=null;go(id);return;
 }
 if(id==="load"){imported=null;message="";go("load");return}
 if(id==="instruction"){go(id);return}
 if(id==="choose"){file.value="";file.click();return}
 if(id==="start" || id==="restore"){
   const tx=await Saves.update((s,now)=>{
     s.lastLogin=now.toISOString();
     if(id==="restore") s.activeAttempt=null;
   },{create:id==="start",incoming:id==="restore"?imported:null});
   player=tx.s;selectedChapter=0;packTab="items";drawResult="";imported=null;go("desk");showAwards(tx);
   if(tx.welcomeAwarded){
     document.getElementById("welcome-amount").textContent="+"+Saves.welcomePrimogems.toLocaleString("en-US")+" Primogems";
     document.getElementById("welcome-reward").showModal();
   }
   return;
 }
 if(id==="codes"){go("codes");document.getElementById("reward-code").focus();return}
 if(id==="pool"){drawResult="";go("pool");return}
 if(id==="backpack"){packTab="items";go("backpack");return}
 if(screen==="pool" && id.startsWith("draw-")){
     const {value:prizes}=await activeUpdate(s=>Saves.drawPool(s,Number(id.slice(5))));
     const counts=new Map();
     for(const prize of prizes) counts.set(prize.name,(counts.get(prize.name)||0)+1);
     drawResult=Array.from(counts,([name,count])=>name+" ×"+count).join(" · ");
     render();CharacterCards.show(prizes);return;
 }
 if(screen==="backpack"){
   if(id.startsWith("pack-")){packTab=id.slice(5);render();return}
   if(id.startsWith("gift-")){
     const [,index,name]=id.split("-");
     const {value}=await activeUpdate(s=>Saves.giveGift(s,name,Number(index)));
     render();flash(`${name} · +${value.points} affection${value.leveledUp?" · Affection Level "+value.level:""}`);return;
   }
   if(id.startsWith("equip-")){
     const name=id.slice(6);await activeUpdate(s=>Saves.equip(s,name==="none"?null:name));render();return;
   }
 }
 if(id==="eventShop"){go(id);return}
 if(screen==="eventShop" && id.startsWith("redeem-")){
   const {value}=await activeUpdate((s,now)=>Saves.exchange(s,id.slice(7),now));
   render();flash(`Received ${value.quantity} × ${value.name}.`);return;
 }
 if(id.startsWith("event-")){
   const tx=await activeUpdate((s,now)=>Saves.beginEvent(s,id.slice(6),now));
   attempt=tx.value;question=attempt.question;go("quiz");return;
 }
 if(id.startsWith("challenge-")){
   const tx=await activeUpdate(s=>Saves.beginChallenge(s,Number(id.slice("challenge-".length))));
   attempt=tx.value;question=attempt.question;go("quiz");return;
 }
 if(id.startsWith("practice-")){
   const tx=await activeUpdate(s=>Saves.begin(s,id.slice("practice-".length)));
   attempt=tx.value;
   question=attempt.question;go("quiz");return;
 }
 if(id==="export"){
   const saved=Saves.read();
   if(!saved)throw Error("No local save found.");
   const blob=new Blob([JSON.stringify(saved,null,2)],{type:"application/json"});
   const url=URL.createObjectURL(blob),link=document.createElement("a");
   link.href=url;link.download=`Calculus-${Saves.dayKey(new Date())}.json`;link.click();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
}
async function guarded(fn){
 if(busy)return;
 busy=true;
 try{await fn()}catch(err){flash(err.name==="QuotaExceededError" || err.name==="SecurityError"?"Browser storage is unavailable.":err instanceof SyntaxError?"Local save could not be read. Use Load to import a save.":err.message)}
 finally{busy=false}
}
app.addEventListener("change",e=>{
 if(e.target.id!=="chapter-picker" || screen!=="desk")return;
 const ch=Number(e.target.value);
 if(chapterOpen(ch)){selectedChapter=ch;render();app.querySelector("#chapter-picker").focus()}
});
app.addEventListener("click",e=>{
 const btn=e.target.closest("[data-act]");if(btn)guarded(()=>action(btn.dataset.act));
});
document.getElementById("home").onclick=()=>guarded(()=>action("menu"));
document.getElementById("open-history").onclick=()=>{
 const history=document.getElementById("release-history");
 history.showModal();
 history.querySelector(".release-list").scrollTop=0;
};
app.addEventListener("input",e=>{
 if(e.target.id!=="answer")return;
 const preview=document.getElementById("preview");
 try{preview.innerHTML=renderAnswer(e.target.value)}catch{preview.textContent=""}
});
app.addEventListener("submit",e=>{
 e.preventDefault();
 if(screen==="codes" && e.target.id==="code-form"){
   const code=document.getElementById("reward-code").value.trim();
   const status=document.getElementById("code-status");
   if(code!=="rfalk_honors_calculus_II_4.0"){
     status.textContent="Invalid code.";
     return;
   }
   guarded(async()=>{
     status.textContent="";
     await activeUpdate(s=>{s.xp+=100});
     updateXpLine();
     status.textContent="Redeemed · +100 XP";
   });
   return;
 }
 if(screen!=="quiz")return;
 const answer=document.getElementById("answer").value.trim();
 if(!answer)return;
 guarded(async()=>{
   const expression=answerExpression(answer);
   const correct=question.kind==="ode"?Formula.correctODE(expression,question.answer):
     question.kind==="expression"?Formula.correctExpression(expression,question.answer,question.positive):
     question.bounds || question.kind==="scalar"?Formula.correctValue(answer,question.answer):Formula.correct(answer,question.question);
   const tx=await activeUpdate((s,now)=>Saves.finish(s,attempt,correct,now));
   result={correct,answer,reward:tx.value,awards:tx.awards};go("review");
 });
});
file.onchange=async()=>{
 const selected=file.files[0];
 if(!selected)return;
 try{
   if(selected.size>65536) throw Error();
   imported=Saves.validate(JSON.parse(await selected.text()));message="";
 }catch{imported=null;message="Invalid or unsupported Calculus save. Choose another file."}
 if(screen==="load")render();
};
function refresh(){
 updateDate();
 const phase=FinalRC.phase();
 if(phase!==displayedEventPhase){
   displayedEventPhase=phase;
   if(["events","finalRC","eventShop","desk"].includes(screen)) render();
   else if(screen==="quiz" && attempt?.topic && phase==="past") flash("The event has ended. This round continues as practice.");
 }
 if(!document.hidden && ["desk","events","finalRC","eventShop","backpack","pool","quiz","review"].includes(screen) && player && player.daily.date<Saves.dayKey(new Date()))guarded(async()=>{
   await activeUpdate(()=>{});if(["desk","events","finalRC","eventShop","backpack","pool"].includes(screen))render();else updateXpLine();
 });
}
window.addEventListener("storage",e=>{
 if(e.key!==Saves.key && e.key!==null)return;
 if(screen==="load"){render();return}
 if(!["quiz","review","codes","desk","events","finalRC","eventShop","backpack","pool"].includes(screen))return;
 try{
   const latest=Saves.read();
   if(!latest || latest.id!==player.id){go("menu");return}
   player=latest;
   if(screen==="quiz" && latest.activeAttempt!==attempt?.token){go("desk");flash("This practice has ended.");return}
   if(!chapterOpen(selectedChapter)) selectedChapter=0;
   if(["desk","events","finalRC","eventShop","backpack","pool"].includes(screen))render();else updateXpLine();
 }catch{go("menu")}
});
function updateXpLine(){
 const line=app.querySelector(".quiz-xp");if(line)line.outerHTML=xpLine();
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
setInterval(refresh,1000*10);
updateDate();render();
