const Curriculum = (() => {
  const sections=[
    {id:"0.1",title:"Basic Integration Formulas",level:1,bonus:0},
    {id:"0.2",title:"Important Trigonometric Identities",level:2,bonus:2},
    {id:"0.3",title:"Product-to-Sum Identities",level:3,bonus:4},
    {id:"0.4",title:"Three Standard Trigonometric Substitutions",level:4,bonus:6},
    {id:"0.5",title:"Other Essential Formulas",level:5,bonus:8},
    {id:"1.1",title:"The Fundamental Theorem",level:7,bonus:10},
    {id:"1.2",title:"Variable Limits and the Chain Rule",level:8,bonus:11},
    {id:"1.3",title:"Limits of Integrals",level:9,bonus:12},
    {id:"1.4",title:"Functions Defined by Integrals",level:10,bonus:13},
    {id:"1.5",title:"Recovery and Piecewise Integrals",level:11,bonus:14}
  ];
  const bank=[];
  const M=Formula;
  const equation=(left,right)=>M.wrap(left+"<mo>=</mo>"+right);
  const integral=(s,r)=>equation(M.integral(s),M.body(r+"+C"));
  const scaled=(k,f)=>k===1 ? f : String(k)+"("+f+")";
  function add(id,rank,question,answer,steps){
    bank.push({id,section:"0.1",rank,question,answer:answer+"+C",steps});
  }
  for(const k of [1,2,4,7,-3]){
    const primitive=k===1?"x":k+"x";
    add("constant/"+k,1,String(k),primitive,[
      ["Use the constant rule. An antiderivative of $1$ is $x$.",integral("1","x")],
      ["Multiply by the given constant and include the integration constant.",integral(String(k),primitive)]
    ]);
  }
  for(const n of [1,2,3,4,5,-2,-3]){
    for(const k of [1,3]){
      const m=n+1;
      const f=n===1?"x":"x^{"+n+"}";
      const q=scaled(k,f);
      const magnitude=Math.abs(m);
      const gcd=(a,b)=>b?gcd(b,a%b):a;
      const divisor=gcd(k,magnitude);
      const top=k/divisor, bottom=magnitude/divisor;
      const power=magnitude===1?"x":"x^{"+magnitude+"}";
      const numerator=m<0?String(top):(top===1?"":top)+power;
      const denominator=m<0?(bottom===1?"":bottom)+power:String(bottom);
      const ans=(m<0?"-":"")+(denominator==="1"?numerator:"\\frac{"+numerator+"}{"+denominator+"}");
      add("power/"+n+"/"+k,(n<0 ? 2 : 1)+(k===1 ? 0 : 1),q,ans,[
        ["Use the power rule. Add one to the exponent.",equation(M.body(n+"+1"),M.body(String(m)))],
        ["Divide by the new exponent, keeping the original coefficient.",M.render("\\frac{"+(k===1?"":k)+"x^{"+m+"}}{"+m+"}")],
        ["Include the constant of integration.",integral(q,ans)]
      ]);
    }
  }
  const rules=[
    ["reciprocal",1,"\\frac{1}{x}","\\ln|x|","The derivative of the natural logarithm of the absolute value is the reciprocal of x."],
    ["natural-exp",1,"e^x","e^x","The natural exponential is its own derivative."],
    ["sine",1,"\\sin{x}","-\\cos{x}","The derivative of negative cosine is sine."],
    ["cosine",1,"\\cos{x}","\\sin{x}","The derivative of sine is cosine."],
    ["tangent-log",2,"tan(x)","-ln|cos(x)|","Write $tan(x)=sin(x)/cos(x)$. Set $u=cos(x)$, so $du=-sin(x)dx$. Integrating $-1/u$ gives $-ln|u|$."],
    ["cotangent-log",2,"cot(x)","ln|sin(x)|","Write $cot(x)=cos(x)/sin(x)$. Set $u=sin(x)$, so $du=cos(x)dx$. Integrating $1/u$ gives $ln|u|$."],
    ["secant-log",3,"sec(x)","ln|sec(x)+tan(x)|","Set $u=sec(x)+tan(x)$. Then $du=sec(x)(tan(x)+sec(x))dx$, so $sec(x)dx=du/u$. Integrate and substitute back."],
    ["cosecant-log",3,"csc(x)","ln|csc(x)-cot(x)|","Set $u=csc(x)-cot(x)$. Then $du=csc(x)(csc(x)-cot(x))dx$, so $csc(x)dx=du/u$. Integrate and substitute back."],
    ["secant-square",2,"\\sec^{2}{x}","\\tan{x}","The derivative of tangent is secant squared."],
    ["cosecant-square",2,"\\csc^{2}{x}","-\\cot{x}","The derivative of cotangent is negative cosecant squared."],
    ["secant-tangent",2,"\\sec{x}\\tan{x}","\\sec{x}","The derivative of secant is secant times tangent."],
    ["cosecant-cotangent",3,"\\csc{x}\\cot{x}","-\\csc{x}","The derivative of cosecant is negative cosecant times cotangent."],
    ["inverse-tangent",2,"\\frac{1}{1+x^2}","\\arctan{x}","Recognize the derivative of inverse tangent."],
    ["inverse-sine",3,"\\frac{1}{\\sqrt{1-x^2}}","\\arcsin{x}","Recognize the derivative of inverse sine on the interval from −1 to 1."]
  ];
  for(const base of [2,3,5]){
    rules.push(["exponential-"+base,2,base+"^x","\\frac{"+base+"^x}{\\ln{"+base+"}}","Differentiating this exponential introduces the natural logarithm of its base. Divide by that factor."]);
  }
  for(const [id,rank,f,primitive,reason] of rules){
    for(const k of [1,2,5]){
      const q=scaled(k,f);
      const negative=primitive.startsWith("-");
      const positive=negative?primitive.slice(1):primitive;
      const ans=(negative?"-":"")+(k===1?"":k)+positive;
      const steps=[[reason,integral(f,primitive)]];
      if(k!==1) steps.unshift(["Take the constant factor outside the integral.",equation(M.integral(q),M.body(String(k))+M.integral(f))]);
      if(k!==1) steps.push(["Multiply the antiderivative by the coefficient and include the integration constant.",integral(q,ans)]);
      add(id+"/"+k,Math.min(3,rank+(k===1?0:1)),q,ans,steps);
    }
  }
  function exercise(section,id,rank,q,primitive,steps){
    steps.push(["Integrate and include the constant of integration.",integral(q,primitive)]);
    bank.push({id:section+"/"+id,section,rank,question:q,answer:primitive+"+C",steps});
  }
  const equal=(left,right)=>equation(M.body(left),M.body(right));
  const angle=n=>n===1?"x":n+"x";
  for(const n of [1,2,3]){
    const t=angle(n),twice=angle(2*n);
    const s="sin("+t+")",c="cos("+t+")";
    const identities=[
      ["pythagorean",2,s+"^2+"+c+"^2","1","x","Apply the Pythagorean identity."],
      ["tangent",2,"1+tan("+t+")^2","sec("+t+")^2","tan("+t+")/"+n,"Replace one plus tangent squared with secant squared."],
      ["secant",3,"tan("+t+")^2","sec("+t+")^2-1","tan("+t+")/"+n+"-x","Rewrite tangent squared as secant squared minus one."],
      ["sine-square",3,s+"^2","(1-cos("+twice+"))/2","x/2-sin("+twice+")/"+(4*n),"Use the half-angle formula for sine squared."],
      ["cosine-square",3,c+"^2","(1+cos("+twice+"))/2","x/2+sin("+twice+")/"+(4*n),"Use the half-angle formula for cosine squared."],
      ["double-sine",2,s+"*"+c,"sin("+twice+")/2","-cos("+twice+")/"+(4*n),"Use the double-angle formula for sine."],
      ["double-cosine",3,c+"^2-"+s+"^2","cos("+twice+")","sin("+twice+")/"+(2*n),"Use the double-angle formula for cosine."]
    ];
    for(const [id,rank,q,rewrite,p,reason] of identities){
      exercise("0.2",id+"/"+n,rank,q,p,[[reason,equal(q,rewrite)]]);
    }
  }
  for(const [a,b] of [[2,1],[3,1],[3,2],[4,1]]){
    const u=angle(a+b),v=angle(a-b),hi=a+b,lo=a-b;
    const pairs=[
      ["sin-cos","sin("+angle(a)+")*cos("+angle(b)+")","(sin("+u+")+sin("+v+"))/2","-cos("+u+")/"+(2*hi)+"-cos("+v+")/"+(2*lo),3],
      ["cos-sin","cos("+angle(a)+")*sin("+angle(b)+")","(sin("+u+")-sin("+v+"))/2","-cos("+u+")/"+(2*hi)+"+cos("+v+")/"+(2*lo),4],
      ["cos-cos","cos("+angle(a)+")*cos("+angle(b)+")","(cos("+v+")+cos("+u+"))/2","sin("+v+")/"+(2*lo)+"+sin("+u+")/"+(2*hi),3],
      ["sin-sin","sin("+angle(a)+")*sin("+angle(b)+")","(cos("+v+")-cos("+u+"))/2","sin("+v+")/"+(2*lo)+"-sin("+u+")/"+(2*hi),4]
    ];
    for(const [id,q,rewrite,p,rank] of pairs) exercise("0.3",id+"/"+a+"/"+b,rank,q,p,[
      ["Use the product-to-sum identity with frequencies "+hi+" and "+lo+".",equal(q,rewrite)],
      ["Integrate each term, dividing by its frequency.",integral(rewrite,p)]
    ]);
  }
  for(const a of [2,3,4]){
    const square=a*a;
    const minus="sqrt("+square+"-x^2)",plus="sqrt("+square+"+x^2)",outside="sqrt(x^2-"+square+")";
    exercise("0.4","sine/"+a,4,"1/"+minus,"arcsin(x/"+a+")",[
      ["Set $x = "+a+" sin(θ)$. On $-pi/2 < θ < pi/2$, the radical becomes $"+a+" cos(θ)$ and $dx = "+a+" cos(θ) dθ$.",""],
      ["The cosine factors cancel, leaving $dθ$. Integrate and substitute back for $θ$.",M.render("arcsin(x/"+a+")")]
    ]);
    exercise("0.4","tangent/"+a,5,"1/("+plus+")^3","x/("+square+"*"+plus+")",[
      ["Set $x = "+a+" tan(θ)$ with $-pi/2 < θ < pi/2$. The radical becomes $"+a+" sec(θ)$ and $dx = "+a+" sec^2(θ) dθ$.",""],
      ["Cancel the secant factors. Integrating $cos(θ)/"+square+"$ gives $sin(θ)/"+square+"$. Use the reference triangle to recover $sin(θ)$.",M.render("x/"+plus)]
    ]);
    exercise("0.4","secant/"+a,5,"1/(x^2*"+outside+")",outside+"/("+square+"x)",[
      ["Set $x = "+a+" sec(θ)$. Choose $θ$ with $tan(θ) > 0$ on either branch, so the radical is $"+a+" tan(θ)$ and $dx = "+a+" sec(θ) tan(θ) dθ$.",""],
      ["Integrating $cos(θ)/"+square+"$ with respect to $θ$ gives $sin(θ)/"+square+"$. Recover $sin(θ)$ by dividing the radical by $x$.",M.render(outside+"/x")]
    ]);
    const q="1/(x^2+"+(2*a)+"x+"+(square+4)+")", shifted="1/((x+"+a+")^2+4)";
    exercise("0.5","square/"+a,5,q,"arctan((x+"+a+")/2)/2",[
      ["Complete the square in the denominator.",equal(q,shifted)],
      ["Shift by "+a+" and apply the inverse-tangent formula with scale 2.",M.render("arctan((x+"+a+")/2)/2")]
    ]);
    exercise("0.5","rational/"+a,5,"1/(x^2-"+square+")","ln|(x-"+a+")/(x+"+a+")|/"+(2*a),[
      ["Factor the denominator and separate the two simple fractions.",equal("1/(x^2-"+square+")","(1/(x-"+a+")-1/(x+"+a+"))/"+(2*a))],
      ["Integrate the reciprocal terms and combine the logarithms.",M.render("(ln|x-"+a+"|-ln|x+"+a+"|)/"+(2*a))]
    ]);
    exercise("0.5","parts/"+a,4,"x*e^("+a+"x)","x*e^("+a+"x)/"+a+"-e^("+a+"x)/"+square,[
      ["Choose $u=x$, so $du=dx$. Integrate the exponential to obtain $v=e^("+a+"x)/"+a+"$.",""],
      ["Subtract the integral of $v du$ from $u v$. Integrating the remaining exponential supplies another factor of $1/"+a+"$.",""]
    ]);
  }
  for(const k of [1,2,3]){
    const q=k+"/(1+cos(x))", p=scaled(k,"tan(x/2)");
    exercise("0.5","half-tangent/"+k,6,q,p,[
      ["Set $t=tan(x/2)$. Then $cos(x)=(1-t^2)/(1+t^2)$ and $dx=2 dt/(1+t^2)$.",""],
      ["The denominator becomes $2/(1+t^2)$. Cancelling leaves $"+(k===1?"":k)+" dt$, with primitive $"+(k===1?"":k)+"t$. Substitute back.",""]
    ]);
  }
  function definite(id,rank,q,bounds,answer,steps){
    const rhs=answer==="\\infty"?"<mo>∞</mo>":M.body(answer);
    steps.push(["Evaluate the integral.",equation(M.integral(q,bounds),rhs)]);
    bank.push({id:"0.5/"+id,section:"0.5",rank,question:q,bounds,answer,steps});
  }
  definite("parts-definite",5,"x*e^x",["0","1"],"1",[
    ["Use integration by parts with $u=x$ and $v=e^x$.",integral("x*e^x","(x-1)*e^x")],
    ["Subtract the value at zero from the value at one.",equal("0*e^1-(-1)*e^0","1")]
  ]);
  for(const p of [2,3,4]){
    definite("tail/"+p,5,"1/x^"+p,["1","\\infty"],"1/"+(p-1),[
      ["The p-test gives convergence because $"+p+" > 1$. First integrate up to a finite upper limit.",integral("1/x^"+p,"-1/("+ (p-1)+"x^"+(p-1)+")")],
      ["At infinity the primitive tends to zero. Subtract its value at 1.",equal("0-(-1/"+(p-1)+")","1/"+(p-1))]
    ]);
  }
  definite("near-zero",5,"1/sqrt(x)",["0","1"],"2",[
    ["The p-test near zero gives convergence because $1/2 < 1$.",integral("1/sqrt(x)","2sqrt(x)")],
    ["The primitive tends to zero at the lower endpoint.",equal("2sqrt(1)-0","2")]
  ]);
  for(const [id,bounds] of [["harmonic-tail",["1","\\infty"]],["harmonic-zero",["0","1"]]]){
    definite(id,5,"1/x",bounds,"\\infty",[
      ["The exponent is 1, the divergent boundary case of the p-test. Use the logarithmic antiderivative on the positive axis.",integral("1/x","ln(x)")],
      [id==="harmonic-tail"?"The upper logarithm grows without bound and $ln(1)=0$.":"The lower logarithm tends to negative infinity. Subtracting it makes the integral grow without bound.",""]
    ]);
  }
  const I="<mi>I</mi>", secTan=M.body("sec(x)*tan(x)");
  exercise("6.2","secant-cubed",6,"sec(x)^3","(sec(x)*tan(x)+ln|sec(x)+tan(x)|)/2",[
    ["Call the integral "+M.wrap(I)+". For integration by parts, choose $u=sec(x)$ and $dv=sec(x)^2 dx$. Then $du=sec(x)tan(x)dx$ and $v=tan(x)$.",
      equation(I,secTan+"<mo>−</mo>"+M.integral("sec(x)*tan(x)^2"))],
    ["Substitute $tan(x)^2=sec(x)^2-1$ and distribute the minus sign.",
      equation(I,secTan+"<mo>−</mo>"+I+"<mo>+</mo>"+M.integral("sec(x)"))],
    ["Add the original integral to both sides and use the logarithmic primitive of secant.",
      equation("<mn>2</mn>"+I,secTan+"<mo>+</mo>"+M.body("ln|sec(x)+tan(x)|"))]
  ]);
  bank.push(...chapterOneQuestions());
  const challenges=[
    {size:10,minRank:4,bonus:200},
    {size:10,minRank:5,bonus:300}
  ].map((challenge,ch)=>{
    const chapterSections=sections.filter(section=>section.id.startsWith(ch+"."));
    return {...challenge,level:Math.max(...chapterSections.map(section=>section.level))};
  });
  const titles=["Essential Integration Formula Sheet","Using the Fundamental Theorem of Calculus"];
  const firstLevelCost=100, levelCostGrowth=25;
  const levelCost=level=>firstLevelCost+(level-1)*levelCostGrowth;
  const chapterOf=id=>Number(id.split(".")[0]);
  const chapterOpen=(cleared,ch)=>Number.isInteger(ch) && ch>=0 && ch<titles.length && (ch===0 || cleared[ch-1]);
  addAdvancedCurriculum({sections,bank,challenges,titles,levelCost});
  addMixedPractice(bank);
  function challengePool(chapter){
    return bank.filter(q=>q.section.startsWith(chapter+".") && q.rank>=challenges[chapter].minRank);
  }
  function challengeDeck(chapter){
    // A two-rank advantage always wins; nearby difficulties can trade places.
    const candidates=challengePool(chapter).map(q=>({q,priority:q.rank+2*Math.random()}));
    candidates.sort((a,b)=>b.priority-a.priority);
    const pool=candidates.map(entry=>entry.q);
    const seen=new Set(), first=[], rest=[];
    for(const q of pool){
      const family=familyOf(q.id);
      (seen.has(family)?rest:first).push(q.id);
      seen.add(family);
    }
    return first.concat(rest).slice(0,challenges[chapter].size);
  }
  const familyOf=id=>id.replace(/(?:\/-?\d+)+$/,"");
  const recentFamilies=new Map();
  function draw(section,previous,streak=0){
    const groups=new Map();
    for(const q of bank.filter(q=>q.section===section && !q.challengeOnly)){
      const family=familyOf(q.id);
      if(!groups.has(family)) groups.set(family,[]);
      groups.get(family).push(q);
    }
    const recent=recentFamilies.get(section) || [];
    if(previous && groups.has(familyOf(previous)) && recent.at(-1)!==familyOf(previous)) recent.push(familyOf(previous));
    const window=Math.min(4,groups.size-1);
    const excluded=new Set(window?recent.slice(-window):[]);
    const choices=[];
    for(const [family,variants] of groups){
      if(excluded.has(family)) continue;
      const options=variants.length>1?variants.filter(q=>q.id!==previous):variants;
      choices.push(options[Math.floor(Math.random()*options.length)]);
    }
    const boost=Math.min(streak,10)/10;
    const weight=q=>1+(q.rank-1)*boost;
    const total=choices.reduce((sum,q)=>sum+weight(q),0);
    let ticket=Math.random()*total;
    for(const q of choices){
      ticket-=weight(q);
      if(ticket<0 || q===choices.at(-1)){
        recentFamilies.set(section,[...recent.slice(-3),familyOf(q.id)]);
        return q;
      }
    }
    return choices.at(-1);
  }
  return {sections,bank,draw,challenges,challengeDeck,challengePool,titles,chapterOf,chapterOpen,firstLevelCost,levelCostGrowth,levelCost};
})();
