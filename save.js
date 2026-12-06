const Saves = (() => {
  const key="calculus.progress.v1";
  const rewards={login:40,practice:60};
  const firstLevelCost=200, levelCostGrowth=50, xpPerDifficulty=2, maxStreakBonus=10, wrongCost=2;
  const items=["F","E","D","C","B","A","S","SS","SSS"].map(quality=>({quality,name:"Coin-"+quality}));
  const coinIndex=rank=>Math.max(0,rank-2);
  const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  const daily=date=>({date,completed:false,login:false,practice:false});
  const threshold=n=>n*firstLevelCost+levelCostGrowth*n*(n-1)/2;
  function progress(xp){
    // Invert the cumulative cost, then check the boundary in integer XP.
    const base=firstLevelCost-levelCostGrowth/2;
    let completed=Math.floor(2*xp/(Math.sqrt(base*base+2*levelCostGrowth*xp)+base));
    if(threshold(completed)>xp) completed--;
    if(threshold(completed+1)<=xp) completed++;
    return {level:completed+1,earned:xp-threshold(completed),required:firstLevelCost+completed*levelCostGrowth};
  }
  function fresh(now){
    return {game:"Calculus",version:4,id:crypto.randomUUID(),xp:0,streak:0,attempts:0,
      inventory:items.map(()=>0),activeAttempt:null,lastQuestion:null,lastLogin:now.toISOString(),daily:daily(dayKey(now))};
  }
  function validate(s){
    const count=v=>Number.isSafeInteger(v) && v>=0;
    const validDate=v=>typeof v==="string" && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;
    if(!s || s.game!=="Calculus" || ![1,2,3,4].includes(s.version) || typeof s.id!=="string" ||
      !/^[a-f\d-]{36}$/i.test(s.id) || ![s.xp,s.streak,s.attempts].every(count) ||
      s.streak>s.attempts || !(s.lastQuestion===null || Curriculum.bank.some(q=>q.id===s.lastQuestion)) ||
      typeof s.lastLogin!=="string" || !Number.isFinite(Date.parse(s.lastLogin)) ||
      !s.daily || !validDate(s.daily.date) ||
      !["completed","login","practice"].every(k=>typeof s.daily[k]==="boolean") ||
      (s.daily.practice && !s.daily.completed)) throw Error("Invalid or unsupported Calculus save.");
    const {game,version,id,xp,streak,attempts,lastQuestion,lastLogin}=s;
    const {date,completed,login,practice}=s.daily;
    const adjustedXP=version===1 ? xp*2 : xp;
    if(!count(adjustedXP)) throw Error("Invalid XP in save.");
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
    return {game,version:4,id,xp:adjustedXP,streak,attempts,inventory:[...inventory],activeAttempt,lastQuestion,lastLogin,daily:{date,completed,login,practice}};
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
      }
      localStorage.setItem(key,JSON.stringify(validate(s)));
      return {s,value,awards,previousLevel};
    };
    return navigator.locks ? navigator.locks.request(key,transact) : Promise.resolve().then(transact);
  }
  function awardDaily(s,task){
    if(s.daily[task]) return false;
    s.daily[task]=true;
    s.xp+=rewards[task];
    return true;
  }
  function begin(s,sectionId){
    const section=Curriculum.sections.find(item=>item.id===sectionId);
    if(!section || progress(s.xp).level<section.level) throw Error("This section is locked.");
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
  function finish(s,attempt,correct,now){
    if(s.activeAttempt!==attempt.token) throw Error("This practice has ended. Return to the study desk.");
    const q=attempt.question;
    s.activeAttempt=null;
    s.attempts++;
    s.streak=correct?attempt.priorStreak+1:0;
    if(s.daily.date===dayKey(now)) s.daily.completed=true;
    const difficulty=correct ? q.rank*xpPerDifficulty : 0;
    const streak=correct ? Math.min(maxStreakBonus,s.streak-1) : 0;
    const sectionBonus=correct ? Curriculum.sections.find(section=>section.id===q.section).bonus : 0;
    const penalty=correct ? 0 : Math.min(wrongCost,progress(s.xp).earned);
    const total=difficulty+streak+sectionBonus-penalty;
    s.xp+=total;
    const slot=coinIndex(q.rank);
    if(correct) s.inventory[slot]++;
    return {difficulty,streak,sectionBonus,total,coin:correct ? items[slot].name : null};
  }
  return {key,dayKey,progress,rewards,items,firstLevelCost,levelCostGrowth,xpPerDifficulty,maxStreakBonus,wrongCost,validate,read,update,begin,abandon,finish};
})();
