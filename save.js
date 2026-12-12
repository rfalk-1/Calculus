const Saves = (() => {
  const key="calculus.progress.v1";
  const saveVersion=18, drawPrices={1:160,10:1440}, welcomePrimogems=1600;
  const gifts=[{name:"Rare Gift",quality:"C",affection:10},{name:"Epic Gift",quality:"B",affection:50}];
  const shopOffers=[
    {id:"epic",name:gifts[1].name,gift:1,quantity:1,cost:3,limit:5},
    {id:"rare",name:gifts[0].name,gift:0,quantity:1,cost:1,limit:10},
    {id:"primogems",name:"Primogems",quantity:10,cost:1,limit:null}
  ];
  const limitedOffers=shopOffers.filter(o=>o.limit!==null);
  const primogemReward=rank=>8+4*rank;
  const rewards={login:20,practice:30,challenge:30};
  const dailyPrimogems={login:30,practice:50,challenge:100};
  const companions=["Tendou Kei","Takanashi Hoshino","Sunaookami Shiroko"];
  const {firstLevelCost,levelCostGrowth}=Curriculum;
  const xpPerDifficulty=2, maxStreakBonus=10, wrongCost=2;
  const items=["F","E","D","C","B","A","S","SS","SSS"].map(quality=>({quality,name:"Coin-"+quality}));
  const coinIndex=rank=>Math.max(0,rank-2);
  const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  const daily=date=>({date,completed:false,login:false,practice:false,challenge:false});
  const threshold=n=>n*firstLevelCost+levelCostGrowth*n*(n-1)/2;
  function progress(xp){
    // Invert the cumulative cost, then check the neighboring level thresholds.
    const base=firstLevelCost-levelCostGrowth/2;
    let completed=Math.floor(2*xp/(Math.sqrt(base*base+2*levelCostGrowth*xp)+base));
    if(threshold(completed)>xp) completed--;
    if(threshold(completed+1)<=xp) completed++;
    return {level:completed+1,earned:xp-threshold(completed),required:Curriculum.levelCost(completed+1)};
  }
  function fresh(now){
    return {game:"Calculus",version:saveVersion,finalRC:emptyEvent(),pets:[],affection:{},equipped:null,cleared:Curriculum.titles.map(()=>false),runs:Curriculum.titles.map(()=>null),id:crypto.randomUUID(),xp:0,streak:0,attempts:0,
      welcomeClaimed:false,primogems:0,gifts:gifts.map(()=>0),inventory:items.map(()=>0),activeAttempt:null,lastQuestion:null,lastLogin:now.toISOString(),daily:daily(dayKey(now))};
  }
  const emptyEvent=()=>({gpa:0,clears:[],runs:{},purchases:{rare:0,epic:0}});
  function validateEvent(event,version){
    const known=FinalRC.topics.map(topic=>topic.id);
    if(!event || !Number.isSafeInteger(event.gpa) || event.gpa<0 || !Array.isArray(event.clears) ||
       !event.clears.every(id=>known.includes(id)) || new Set(event.clears).size!==event.clears.length ||
       !event.runs || typeof event.runs!=="object" || Array.isArray(event.runs)) throw Error("Invalid Final RC progress.");
    const runs={};
    for(const [id,run] of Object.entries(event.runs)){
      const topic=FinalRC.topics.find(t=>t.id===id);
      if(!topic || !run || !Array.isArray(run.ids) || run.ids.length!==FinalRC.size ||
         new Set(run.ids).size!==FinalRC.size || !run.ids.every(q=>topic.ids.includes(q)) ||
         !Number.isInteger(run.index) || run.index<0 || run.index>=FinalRC.size ||
         !Number.isInteger(run.score) || run.score<0 || run.score>run.index) throw Error("Invalid Final RC round.");
      if(run.score===run.index) runs[id]={ids:[...run.ids],index:run.index,score:run.score};
    }
    const purchases={};
    for(const offer of limitedOffers){
      const bought=version<16 ? 0 : event.purchases?.[offer.id];
      if(!Number.isInteger(bought) || bought<0 || bought>offer.limit) throw Error("Invalid event shop purchases.");
      purchases[offer.id]=bought;
    }
    return {gpa:event.gpa,clears:[...event.clears],runs,purchases};
  }
  function validate(s){
    const count=v=>Number.isSafeInteger(v) && v>=0;
    const validDate=v=>typeof v==="string" && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;
    if(!s || s.game!=="Calculus" || !Number.isInteger(s.version) || s.version<1 || s.version>saveVersion || typeof s.id!=="string" ||
      !/^[a-f\d-]{36}$/i.test(s.id) || ![s.streak,s.attempts].every(count) ||
      s.streak>s.attempts || !(s.lastQuestion===null || Curriculum.bank.some(q=>q.id===s.lastQuestion)) ||
      typeof s.lastLogin!=="string" || !Number.isFinite(Date.parse(s.lastLogin)) ||
      !s.daily || !validDate(s.daily.date) ||
      !["completed","login","practice"].every(k=>typeof s.daily[k]==="boolean") ||
      (s.version>=17 && typeof s.daily.challenge!=="boolean") || (s.daily.practice && !s.daily.completed)) throw Error("Invalid or unsupported Calculus save.");
    const {game,version,id,xp,streak,attempts,lastQuestion,lastLogin}=s;
    const {date,completed,login,practice}=s.daily;
    // v1 XP was doubled on import before v8. v8 uses half the v7 cost at every level.
    // Only v8 stored half points. Round down after scaling to preserve the level.
    if(typeof xp!=="number" || !(version===8 ? count(2*xp) : count(xp)) ||
       (version===1 && !count(2*xp))) throw Error("Invalid XP in save.");
    const adjustedXP=Math.floor(version>=2 && version<8 ? xp/2 : xp);
    const primogems=version<10 ? 0 : s.primogems;
    const welcomeClaimed=version<12 ? false : s.welcomeClaimed;
    if(typeof welcomeClaimed!=="boolean") throw Error("Invalid welcome reward status.");
    if(!count(primogems)) throw Error("Invalid Primogem balance.");
    const giftCounts=version<11 ? gifts.map(()=>0) : s.gifts;
    if(!Array.isArray(giftCounts) || giftCounts.length!==gifts.length || !giftCounts.every(count)) throw Error("Invalid gift inventory.");
    let inventory=version>=3 ? s.inventory : items.map(()=>0);
    const activeAttempt=version>=3 ? s.activeAttempt : null;
    const slots=version===3 ? 10 : items.length;
    if(!Array.isArray(inventory) || inventory.length!==slots || !inventory.every(count) ||
      !(activeAttempt===null || (typeof activeAttempt==="string" && /^[a-f\d-]{36}$/i.test(activeAttempt))))
      throw Error("Invalid collection or practice session in save.");
    if(version===3){
      const commonCoins=inventory[0]+inventory[1];
      if(!count(commonCoins)) throw Error("Invalid Coin-F count in save.");
      inventory=[commonCoins,...inventory.slice(2)];
    }
    const oldClears=version<5?[false,false]:s.cleared, oldRuns=version<5?[null,null]:s.runs;
    const slotsExpected=version<13 ? 2 : Curriculum.titles.length;
    if(!Array.isArray(oldClears) || oldClears.length!==slotsExpected ||
       !oldClears.every((v,i)=>typeof v==="boolean" && (!v || i===0 || oldClears[i-1])) ||
       !Array.isArray(oldRuns) || oldRuns.length!==slotsExpected) throw Error("Invalid chapter progress.");
    const cleared=Curriculum.titles.map((_,i)=>i<slotsExpected?oldClears[i]:false);
    const runs=Curriculum.titles.map((_,i)=>i<slotsExpected?oldRuns[i]:null);
    for(const [ch,run] of runs.entries()){
      if(run===null) continue;
      const {size,level}=Curriculum.challenges[ch];
      const pool=new Set(Curriculum.challengePool(ch).map(q=>q.id));
      // An existing Chapter 1 run could start at Level 9 before v0.9.0.
      // Keep its deck through subsequent saves until the player can resume it.
      const earliestSavedLevel=ch===1 ? 9 : level-ch;
      if(!run || !Curriculum.chapterOpen(cleared,ch) || progress(adjustedXP).level<earliestSavedLevel ||
         !Array.isArray(run.ids) || run.ids.length!==size || new Set(run.ids).size!==size ||
         !run.ids.every(id=>pool.has(id)) || !count(run.index) || run.index>=size ||
         !count(run.score) || run.score>run.index) throw Error("Invalid chapter challenge.");
    }
    const roster=version===6?["GPT","DeepSeek","Claude"]:version<14?["Kaavi","Ichihime","Yui Yagi"]:companions;
    const saved=version<6?[]:s.pets, selected=version<6?null:s.equipped;
    if(!Array.isArray(saved) || saved.some(p=>!roster.includes(p)) || new Set(saved).size!==saved.length ||
       (selected!==null && !saved.includes(selected))) throw Error("Invalid character collection.");
    const pets=saved.map(p=>companions[roster.indexOf(p)]);
    const affection={};
    if(version>=18 && (!s.affection || typeof s.affection!=="object" || Array.isArray(s.affection) ||
       Object.keys(s.affection).some(name=>!pets.includes(name)))) throw Error("Invalid affection in save.");
    for(const name of pets){
      const points=version<18 ? 0 : s.affection[name];
      if(!count(points)) throw Error("Invalid affection in save.");
      affection[name]=points;
    }
    const equipped=selected===null?null:companions[roster.indexOf(selected)];
    const finalRC=version<15 ? emptyEvent() : validateEvent(s.finalRC,version);
    // Bring the original 200-Primogem clears up to the new reward once on migration.
    const updatedPrimogems=primogems+(version===15 ? 100*finalRC.clears.length : 0);
    if(!count(updatedPrimogems)) throw Error("Invalid Primogem balance.");
    return {game,version:saveVersion,finalRC,pets,affection,equipped,id,xp:adjustedXP,welcomeClaimed,primogems:updatedPrimogems,gifts:[...giftCounts],streak,attempts,inventory:[...inventory],activeAttempt,lastQuestion,lastLogin,
      cleared:[...cleared],runs:runs.map(r=>r && r.score===r.index ? {ids:[...r.ids],index:r.index,score:r.score} : null),daily:{date,completed,login,practice,challenge:version>=17 && s.daily.challenge}};
  }
  function read(){
    const text=localStorage.getItem(key);
    return text===null ? null : validate(JSON.parse(text));
  }
  function advance(s,now){
    const today=dayKey(now);
    if(today>s.daily.date){
      s.daily=daily(today);
      s.lastLogin=now.toISOString();
    }
  }
  function update(fn,{create=false,incoming=null}={}){
    const transact=()=>{
      const now=new Date();
      let current;
      try{ current=read() }catch(e){ if(!incoming) throw e }
      let s=incoming ? validate(incoming) : current || (create && fresh(now));
      if(!s) throw Error("No local save found.");
      const previousLevel=progress(s.xp).level;
      if(incoming && current?.id===s.id && current.welcomeClaimed) s.welcomeClaimed=true;
      const welcomeAwarded=Boolean((create || incoming) && !s.welcomeClaimed);
      if(incoming && current?.id===s.id){
        for(const {id} of limitedOffers){
          s.finalRC.purchases[id]=Math.max(s.finalRC.purchases[id],current.finalRC.purchases[id]);
        }
        s.finalRC.clears=[...new Set([...current.finalRC.clears,...s.finalRC.clears])];
      }
      if(welcomeAwarded){s.primogems+=welcomePrimogems;s.welcomeClaimed=true}
      // Restoring an older export of the current profile keeps its latest daily claims.
      if(incoming && current?.id===s.id && current.daily.date>=s.daily.date){
        if(current.daily.date>s.daily.date) s.daily=daily(current.daily.date);
        s.daily.completed ||= current.daily.completed;
        for(const task of Object.keys(rewards)){
          if(current.daily[task]) awardDaily(s,task);
        }
      }
      advance(s,now);
      const value=fn(s,now);
      const awards=[];
      if(s.daily.date===dayKey(now)){
        if(awardDaily(s,"login")) awards.push("login");
        if(s.daily.completed && awardDaily(s,"practice")) awards.push("practice");
        const challengeClear=value?.perfect || (value?.topic && value.live && value.done && !value.failed);
        if(challengeClear && awardDaily(s,"challenge")) awards.push("challenge");
      }
      localStorage.setItem(key,JSON.stringify(validate(s)));
      return {s,value,awards,previousLevel,welcomeAwarded};
    };
    return navigator.locks ? navigator.locks.request(key,transact) : Promise.resolve().then(transact);
  }
  function awardDaily(s,task){
    if(s.daily[task]) return false;
    s.daily[task]=true;
    s.xp+=rewards[task];
    s.primogems+=dailyPrimogems[task];
    return true;
  }
  function drawOdds(s){
    const missing=companions.filter(p=>!s.pets.includes(p));
    const petRate=missing.length ? .03 : 0;
    const giftRates=[.88,missing.length ? .09 : .12];
    return gifts.map((item,gift)=>({...item,gift,chance:giftRates[gift]}))
      .concat(missing.map(pet=>({pet,name:pet,chance:petRate/missing.length})));
  }
  function drawPool(s,count){
    if(count!==1 && count!==10) throw Error("Choose one or ten draws.");
    const cost=drawPrices[count];
    if(s.primogems<cost) throw Error("Not enough Primogems.");
    const prizes=[];
    for(let i=0;i<count;i++){
      const odds=drawOdds(s);
      let prize;
      if(i===9 && !prizes.some(p=>p.gift===1)){
        prize=odds.find(option=>option.gift===1);
      }else{
        let ticket=crypto.getRandomValues(new Uint32Array(1))[0]/2**32;
        prize=odds.find(option=>(ticket-=option.chance)<0) || odds.at(-1);
      }
      if(prize.pet){
        s.pets.push(prize.pet);
        s.affection[prize.pet]=0;
      }
      else s.gifts[prize.gift]++;
      prizes.push(prize);
    }
    s.primogems-=cost;
    return prizes;
  }
  function affectionProgress(points){
    // Level L begins at 10 * L * (L - 1) total points.
    let level=Math.floor((1+Math.sqrt(1+points*0.4))/2);
    if(10*level*(level-1)>points) level--;
    if(10*level*(level+1)<=points) level++;
    return {level,earned:points-10*level*(level-1),required:20*level};
  }
  function giveGift(s,name,index){
    if(!s.pets.includes(name)) throw Error("Unlock this character first.");
    const gift=gifts[index];
    if(!gift || !Number.isInteger(index) || !(s.gifts[index]>0)) throw Error("No gift available.");
    const before=affectionProgress(s.affection[name]);
    const total=s.affection[name]+gift.affection;
    if(!Number.isSafeInteger(total)) throw Error("Affection limit reached.");
    s.gifts[index]--;
    s.affection[name]=total;
    const after=affectionProgress(total);
    return {points:gift.affection,level:after.level,leveledUp:after.level>before.level};
  }
  function equip(s,pet){
    if(pet!==null && !s.pets.includes(pet)) throw Error("Draw this character to unlock the card.");
    s.equipped=pet;
  }
  function begin(s,sectionId){
    const section=Curriculum.sections.find(item=>item.id===sectionId);
    if(!section || progress(s.xp).level<section.level || !Curriculum.chapterOpen(s.cleared,Curriculum.chapterOf(sectionId))) throw Error("This section is locked.");
    const priorStreak=s.streak;
    const question=Curriculum.draw(section.id,s.lastQuestion,priorStreak);
    const token=crypto.randomUUID();
    s.activeAttempt=token;
    s.lastQuestion=question.id;
    // Only submitting this question can carry the streak forward, even after a reload.
    s.streak=0;
    return {question,token,priorStreak};
  }
  function abandon(s,attempt){
    if(s.activeAttempt===attempt.token) s.activeAttempt=null;
  }
  function beginChallenge(s,chapter){
    const config=Curriculum.challenges[chapter];
    if(!config || progress(s.xp).level<config.level || !Curriculum.chapterOpen(s.cleared,chapter)) throw Error("This challenge is locked.");
    const run=s.runs[chapter] ||= {ids:Curriculum.challengeDeck(chapter),index:0,score:0};
    const question=Curriculum.bank.find(q=>q.id===run.ids[run.index]);
    const token=crypto.randomUUID();
    s.activeAttempt=token;
    return {question,token,chapter,number:run.index+1};
  }
  function finishChallenge(s,attempt,correct){
    const {chapter,question}=attempt, run=s.runs[chapter], config=Curriculum.challenges[chapter];
    if(!run || run.ids[run.index]!==question.id) throw Error("This challenge question has ended.");
    run.index++;
    if(correct) run.score++;
    const done=!correct || run.index===config.size, perfect=correct && run.score===config.size;
    const total=perfect?config.bonus:0;
    const firstClear=perfect && !s.cleared[chapter];
    if(perfect){s.cleared[chapter]=true;s.xp+=total}
    if(done) s.runs[chapter]=null;
    return {chapter,done,failed:!correct,score:run.score,perfect,firstClear,total};
  }
  function exchange(s,id,now){
    if(FinalRC.phase(now)!=="live") throw Error("The event shop is closed.");
    const offer=shopOffers.find(o=>o.id===id);
    if(!offer) throw Error("Unknown event shop item.");
    const event=s.finalRC;
    if(offer.limit!==null && event.purchases[id]>=offer.limit) throw Error("This item is sold out.");
    if(event.gpa<offer.cost) throw Error("Not enough GPA.");
    event.gpa-=offer.cost;
    if(offer.limit!==null) event.purchases[id]++;
    if(offer.gift===undefined) s.primogems+=offer.quantity;
    else s.gifts[offer.gift]+=offer.quantity;
    return offer;
  }
  function beginEvent(s,id,now){
    const topic=FinalRC.topics.find(t=>t.id===id);
    if(!topic || FinalRC.phase(now)==="upcoming") throw Error("This event has not opened yet.");
    const run=s.finalRC.runs[id] ||= {ids:FinalRC.deck(topic),index:0,score:0};
    const question=FinalRC.bank.find(q=>q.id===run.ids[run.index]);
    s.activeAttempt=crypto.randomUUID();
    return {topic:id,question,token:s.activeAttempt,number:run.index+1};
  }
  function finishEvent(s,attempt,correct,now){
    const event=s.finalRC,run=event.runs[attempt.topic],phase=FinalRC.phase(now);
    if(phase==="upcoming" || !run || run.ids[run.index]!==attempt.question.id) throw Error("This event round is unavailable.");
    run.index++;
    if(correct) run.score++;
    const done=!correct || run.index===FinalRC.size, live=phase==="live";
    const first=live && done && run.score===FinalRC.size && !event.clears.includes(attempt.topic);
    if(first) event.clears.push(attempt.topic);
    const gpa=live ? (correct ? FinalRC.gain : Math.max(0,event.gpa-FinalRC.loss)-event.gpa) : 0;
    const primogems=live && correct ? FinalRC.gems : 0;
    event.gpa+=gpa;
    s.primogems+=primogems+(first?FinalRC.firstBonus:0);
    if(done) delete event.runs[attempt.topic];
    return {topic:attempt.topic,live,first,primogems,gpa,score:run.score,done,failed:!correct};
  }
  function finish(s,attempt,correct,now){
    if(s.activeAttempt!==attempt.token) throw Error("This practice has ended. Return to the study desk.");
    const q=attempt.question;
    s.activeAttempt=null;
    if(attempt.topic) return finishEvent(s,attempt,correct,now);
    s.attempts++;
    const reward=attempt.chapter!==undefined ? finishChallenge(s,attempt,correct) : finishPractice(s,attempt,correct,now);
    const slot=coinIndex(q.rank);
    const primogems=correct ? primogemReward(q.rank) : 0;
    if(correct){s.inventory[slot]++;s.primogems+=primogems}
    return {...reward,primogems,coin:correct ? items[slot].name : null};
  }
  function finishPractice(s,attempt,correct,now){
    const q=attempt.question;
    s.streak=correct?attempt.priorStreak+1:0;
    if(s.daily.date===dayKey(now)) s.daily.completed=true;
    const difficulty=correct ? q.rank*xpPerDifficulty : 0;
    const streak=correct ? Math.min(maxStreakBonus,s.streak-1) : 0;
    const sectionBonus=correct ? Curriculum.sections.find(section=>section.id===q.section).bonus : 0;
    const penalty=correct ? 0 : Math.min(wrongCost,progress(s.xp).earned);
    const total=difficulty+streak+sectionBonus-penalty;
    s.xp+=total;
    return {difficulty,streak,sectionBonus,total};
  }
  return {giveGift,affectionProgress,shopOffers,exchange,key,dayKey,progress,rewards,dailyPrimogems,welcomePrimogems,companions,gifts,drawOdds,drawPool,drawPrices,primogemReward,equip,items,firstLevelCost,levelCostGrowth,xpPerDifficulty,maxStreakBonus,wrongCost,validate,read,update,begin,beginChallenge,beginEvent,abandon,finish};
})();
