"use strict";
const app=document.getElementById("app"), file=document.getElementById("file"), notice=document.getElementById("notice");
let screen="menu", player=null, attempt=null, question=null, imported=null, result=null, message="", busy=false, noticeTimer, observer;
let selectedChapter=0;
const chapterTitles=["Essential Integration Formula Sheet","Using the Fundamental Theorem of Calculus"];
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
 <section><h2>Practice</h2><p>Choose any unlocked section at the study desk. The five sections of Chapter 0 open at Levels 1–5. Each practice draws one integral from your section. Each win makes harder questions more likely, up to a streak of 10.</p></section>
 <section><h2>Answers</h2><p>Enter a LaTeX antiderivative in <i>x</i> and include the arbitrary constant <i>C</i>. For example, type <code>\\frac{x^2}{2}+C</code> or <code>\\ln|x|+C</code>. Submit once to see the verdict and the worked solution.</p></section>
 <section><h2>Definite integrals</h2><p>Enter the value of the integral. For an improper integral that diverges to positive infinity, enter <code>\\infty</code>.</p></section>
 <section><h2>Chapter challenges</h2><p>At Level 5, take the ten-question Chapter 0 challenge. Each correct answer earns a coin. A perfect run earns 200 XP and opens Chapter 1. At Level 9, a perfect Chapter 1 challenge earns 300 XP. You can resume a run from the study desk.</p></section>
 <section><h2>Chapter 1</h2><p>Sections open from Levels 5–9 after the Chapter 0 clear. For derivatives and recovered functions, enter an expression in x. For limits, areas and critical point coordinates, enter a value.</p></section>
 <section><h2>Daily tasks</h2><p>Each local day, logging in earns ${Saves.rewards.login} XP and submitting your first regular practice answer earns ${Saves.rewards.practice} XP. Both rewards are added automatically.</p></section>
 <section><h2>Practice rewards</h2><p>A correct answer earns ${Saves.xpPerDifficulty} XP per difficulty point and one collectible matching the difficulty. Find your collection in the Backpack. From the second consecutive win, each win adds 1 to the streak bonus, up to ${Saves.maxStreakBonus} XP per answer. A wrong answer or leaving an unfinished question ends the streak.</p></section>
 <section><h2>Section XP</h2><p>Each section lists its extra XP per correct answer. A wrong answer costs up to ${Saves.wrongCost} XP, down to the start of your current level.</p></section>
 <section><h2>Levels</h2><p>Reaching Level 2 costs ${Saves.firstLevelCost} XP. Each following level costs ${Saves.levelCostGrowth} XP more than the previous one.</p></section>
 <section><h2>Saves</h2><p>Progress saves automatically in this browser. Use Load to resume or import a JSON save. Choose Export save at the study desk to take your progress with you.</p></section></div>`);
}
function taskRow(id,label){
 const done=player.daily[id];
 return `<div class="task"><div>${label}<small>+${Saves.rewards[id]} XP</small></div><span class="task-status ${done?"done":""}">${done?"✓ Complete":"Pending"}</span></div>`;
}
function desk(){
 const {level,earned,required}=Saves.progress(player.xp);
 const choices=Curriculum.sections.filter(s=>s.id.startsWith(selectedChapter+".")).map(section=>{
   const locked=level<section.level;
   return `<button class="section-choice" data-act="practice-${section.id}" ${locked?"disabled":""}><span class="section-id">${section.id}</span><span><strong>${section.title}</strong><small>${locked?"Unlocks at Level "+section.level:"Practice"} · Section bonus +${section.bonus} XP</small></span>${locked?"":icon("arrow")}</button>`;
 }).join("");
 const c=Curriculum.challenges[selectedChapter], run=player.runs[selectedChapter];
 const challengeLabel=level<c.level?"Unlocks at Level "+c.level:run?`Resume · ${run.index} / ${c.size} answered`:`${c.size} questions · Perfect clear +${c.bonus} XP`;
 const chapterNav=chapterTitles.map((title,ch)=>`<button data-act="chapter-${ch}" class="secondary" aria-pressed="${selectedChapter===ch}" ${ch===1&&!player.cleared[0]?"disabled":""}>Chapter ${ch}</button>`).join("");
 return page(`${previous()}<h1>Study desk</h1><nav class="chapter-nav" aria-label="Chapters">${chapterNav}</nav><div class="dashboard-grid"><section class="study"><span class="meta">Chapter <span class="chapter-number">${selectedChapter}</span></span><h2>${chapterTitles[selectedChapter]}</h2><div class="section-list">${choices}<button class="section-choice" data-act="challenge-${selectedChapter}" ${level<c.level?"disabled":""}>${icon("play")}<span><strong>Chapter challenge${player.cleared[selectedChapter]?" ✓":""}</strong><small>${challengeLabel}</small></span></button></div></section>
 <section class="tasks"><h2>Daily tasks</h2>${taskRow("login","Daily login")}${taskRow("practice","Finish one practice")}</section></div>
 <div class="profile"><span class="stat"><small>Level</small><b>${level}</b></span><span class="meter" aria-hidden="true"><i style="width:${100*earned/required}%"></i></span>
 <span class="stat"><small>Level XP</small><b>${earned} / ${required}</b></span><span class="stat"><small>Win streak</small><b>${player.streak}</b></span>${button("backpack","Backpack","secondary end","bag")}${button("export","Export save","link","disk")}</div>`,false);
}
function backpack(){
 const collected=player.inventory.filter(count=>count>0).length;
 const rows=Saves.items.map(({name,quality},index)=>{
   const count=player.inventory[index];
   return `<li class="item-slot ${count?"owned":""}"><div><small>Quality ${quality}</small><strong>${name}</strong></div><span aria-label="Quantity ${count}">× ${count}</span></li>`;
 }).join("");
 return page(`${previous("desk","Study desk")}<h1>Backpack</h1><p class="meta">${collected} / ${Saves.items.length} collected</p><ul class="collection">${rows}</ul>`,false);
}
function xpLine(){
 const {level,earned,required}=Saves.progress(player.xp);
 return `<div class="quiz-xp"><span>Level ${level}</span><progress aria-label="Level progress" max="${required}" value="${earned}"></progress><span>${earned} / ${required} XP</span></div>`;
}
function quiz(){
 const challenging=attempt.chapter!==undefined;
 const title=challenging?"Chapter "+attempt.chapter+" challenge":"Practice";
 const count=challenging?`Question ${attempt.number} / ${Curriculum.challenges[attempt.chapter].size} · `:"";
 return page(`${previous("desk","Study desk")}${xpLine()}<h1>${title}</h1><div class="meta">${count}§ ${question.section} &nbsp; / &nbsp; Difficulty ${question.rank} / 10</div>${question.task?`<p class="question-task">${question.task}</p>`:""}<div class="prompt">${question.prompt || Formula.wrap(Formula.integral(question.question,question.bounds))}</div>
 <form id="answer-form"><label class="answer" for="answer">Your answer <span class="small-label"> · LaTeX</span></label><input id="answer" type="text" maxlength="350" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${question.kind==="expression"?"Expression in x":question.bounds||question.kind==="scalar"?"Value":"F(x)+C"}" required><div id="preview" class="preview" aria-label="Formula preview"></div><button class="primary" type="submit">Submit answer ${icon("arrow")}</button></form>`);
}
function review(){
 const steps=question.steps.map(([label,equation],i)=>`<div class="step"><span class="folio">${String(i+1).padStart(2,"0")}</span><div>${label}${equation?`<div class="equation">${equation}</div>`:""}</div></div>`).join("");
 const {difficulty,streak,sectionBonus,total}=result.reward;
 const daily=result.awards.map(task=>`<br>Daily ${task} +${Saves.rewards[task]} XP`).join("");
 const r=result.reward, challenging=r.chapter!==undefined;
 const reward=challenging?[r.coin?"+1 "+r.coin:"",total?"+"+total+" XP":""].filter(Boolean).join(" · "):
   result.correct?`+${total} XP · Difficulty ${difficulty} + Section ${sectionBonus} + Streak ${streak}<br>+1 ${r.coin}`:`${total} XP`;
 const summary=challenging?`<p class="run-score">${r.done?"Final score":"Score"} · ${r.score} / ${r.done?Curriculum.challenges[r.chapter].size:attempt.number}${r.perfect?" · Perfect clear":""}${r.firstClear && r.chapter===0?" · Chapter 1 unlocked":""}</p>`:"";
 const next=challenging?button("challenge-"+r.chapter,r.done?"Try again":"Next question","primary","arrow"):button("practice-"+question.section,"Next practice","primary","arrow");
 return page(`${previous("desk","Study desk")}${xpLine()}<div class="resultline"><h1>${result.correct?"Correct":"Incorrect"}</h1><span class="reward">${reward}${daily}</span></div>${summary}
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
 const views={menu,instruction:instructions,desk,backpack,quiz,review,load:loadView};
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
 const labels={login:"Daily login",practice:"Daily practice"};
 const level=Saves.progress(s.xp).level;
 const lines=[];
 if(level>previousLevel){
   lines.push(`Level up! Level ${level}`);
   for(const section of Curriculum.sections){
     if(previousLevel<section.level && section.level<=level && (section.id.startsWith("0.") || s.cleared[0])) lines.push(`Unlocked: § ${section.id} ${section.title}`);
   }
   Curriculum.challenges.forEach((c,ch)=>{if(previousLevel<c.level && c.level<=level && (ch===0 || s.cleared[0])) lines.push("Unlocked: Chapter "+ch+" challenge")});
 }
 if(value?.firstClear && value.chapter===0) lines.push("Chapter 1 unlocked");
 if(awards.length) lines.push(awards.map(task=>`${labels[task]} +${Saves.rewards[task]} XP`).join(" · "));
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
 if(id==="menu" || id==="desk"){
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
   player=tx.s;selectedChapter=0;imported=null;go("desk");showAwards(tx);return;
 }
 if(id==="backpack"){go("backpack");return}
 if(id==="chapter-0" || id==="chapter-1"){
   const ch=Number(id.slice(-1));
   if(ch===0 || player.cleared[0]){selectedChapter=ch;go("desk")}
   return;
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
app.addEventListener("click",e=>{
 const btn=e.target.closest("[data-act]");if(btn)guarded(()=>action(btn.dataset.act));
});
document.getElementById("home").onclick=()=>guarded(()=>action("menu"));
app.addEventListener("input",e=>{
 if(e.target.id!=="answer")return;
 const preview=document.getElementById("preview");
 try{preview.innerHTML=Formula.render(e.target.value)}catch{preview.textContent=""}
});
app.addEventListener("submit",e=>{
 e.preventDefault();
 if(screen!=="quiz")return;
 const answer=document.getElementById("answer").value.trim();
 if(!answer)return;
 guarded(async()=>{
   const correct=question.kind==="expression"?Formula.correctExpression(answer,question.answer,question.positive):
     question.bounds || question.kind==="scalar"?Formula.correctValue(answer,question.answer):Formula.correct(answer,question.question);
   const tx=await activeUpdate((s,now)=>Saves.finish(s,attempt,correct,now));
   result={correct,reward:tx.value,awards:tx.awards};go("review");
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
 if(!document.hidden && ["desk","backpack","quiz","review"].includes(screen) && player && player.daily.date<Saves.dayKey(new Date()))guarded(async()=>{
   await activeUpdate(()=>{});if(screen==="desk")render();else updateXpLine();
 });
}
window.addEventListener("storage",e=>{
 if(e.key!==Saves.key && e.key!==null)return;
 if(screen==="load"){render();return}
 if(!["quiz","review","desk","backpack"].includes(screen))return;
 try{
   const latest=Saves.read();
   if(!latest || latest.id!==player.id){go("menu");return}
   player=latest;
   if(screen==="quiz" && latest.activeAttempt!==attempt?.token){go("desk");flash("This practice has ended.");return}
   if(!player.cleared[0]) selectedChapter=0;
   if(screen==="desk" || screen==="backpack")render();else updateXpLine();
 }catch{go("menu")}
});
function updateXpLine(){
 const line=app.querySelector(".quiz-xp");if(line)line.outerHTML=xpLine();
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
setInterval(refresh,1000*10);
updateDate();render();
