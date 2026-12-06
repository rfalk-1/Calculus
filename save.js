const Saves = (() => {
  const key="calculus.progress.v1";
  const rewards={login:40,practice:60};
  const firstLevelCost=200, levelCostGrowth=50, xpPerDifficulty=2, maxStreakBonus=10;
  // The item's position is its difficulty minus one, including in exported saves.
  const items=["Graphite Pencil","Brass Nib","Ivory Chalk","Glass Ruler","Copper Compass",
    "Silver Divider","Jade Abacus","Amber Prism","Celestial Globe","Golden Astrolabe"];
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
    return {game:"Calculus",version:3,id:crypto.randomUUID(),xp:0,streak:0,attempts:0,
      inventory:items.map(()=>0),activeAttempt:null,lastQuestion:null,lastLogin:now.toISOString(),daily:daily(dayKey(now))};
  }
  function validate(s){
    const count=v=>Number.isSafeInteger(v) && v>=0;
    const validDate=v=>typeof v==="string" && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;
    if(!s || s.game!=="Calculus" || ![1,2,3].includes(s.version) || typeof s.id!=="string" ||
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
    const inventory=version===3 ? s.inventory : items.map(()=>0);
    const activeAttempt=version===3 ? s.activeAttempt : null;
    if(!Array.isArray(inventory) || inventory.length!==items.length || !inventory.every(count) ||
      !(activeAttempt===null || (typeof activeAttempt==="string" && /^[a-f\d-]{36}$/i.test(activeAttempt))))
      throw Error("Invalid collection or practice session in save.");
    return {game,version:3,id,xp:adjustedXP,streak,attempts,inventory:[...inventory],activeAttempt,lastQuestion,lastLogin,daily:{date,completed,login,practice}};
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
      return {s,value,awards};
    };
    return navigator.locks ? navigator.locks.request(key,transact) : Promise.resolve().then(transact);
  }
  function awardDaily(s,task){
    if(s.daily[task]) return false;
    s.daily[task]=true;
    s.xp+=rewards[task];
    return true;
  }
  function begin(s,section){
    const priorStreak=s.streak;
    const question=Curriculum.draw(section,s.lastQuestion,priorStreak);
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
    s.xp+=difficulty+streak;
    if(correct) s.inventory[q.rank-1]++;
    return {difficulty,streak,total:difficulty+streak};
  }
  return {key,dayKey,progress,rewards,items,firstLevelCost,levelCostGrowth,xpPerDifficulty,maxStreakBonus,validate,read,update,begin,abandon,finish};
})();
