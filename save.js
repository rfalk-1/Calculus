const Saves = (() => {
  const key="calculus.progress.v1";
  const rewards={login:40,practice:60};
  const xpPerLevel=200, xpPerDifficulty=2, maxStreakBonus=10;
  const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  const daily=date=>({date,completed:false,login:false,practice:false});
  const level=xp=>1+Math.floor(xp/xpPerLevel);
  function fresh(now){
    return {game:"Calculus",version:2,id:crypto.randomUUID(),xp:0,streak:0,attempts:0,
      lastQuestion:null,lastLogin:now.toISOString(),daily:daily(dayKey(now))};
  }
  function validate(s){
    const count=v=>Number.isSafeInteger(v) && v>=0;
    const validDate=v=>typeof v==="string" && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;
    if(!s || s.game!=="Calculus" || ![1,2].includes(s.version) || typeof s.id!=="string" ||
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
    return {game,version:2,id,xp:adjustedXP,streak,attempts,lastQuestion,lastLogin,daily:{date,completed,login,practice}};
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
  function finish(s,q,correct,now){
    s.attempts++;
    s.streak=correct?s.streak+1:0;
    s.lastQuestion=q.id;
    if(s.daily.date===dayKey(now)) s.daily.completed=true;
    const difficulty=correct ? q.rank*xpPerDifficulty : 0;
    const streak=correct ? Math.min(maxStreakBonus,s.streak-1) : 0;
    s.xp+=difficulty+streak;
    return {difficulty,streak,total:difficulty+streak};
  }
  return {key,dayKey,level,rewards,xpPerLevel,xpPerDifficulty,maxStreakBonus,validate,read,update,finish};
})();
