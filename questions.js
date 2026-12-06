const Curriculum = (() => {
  const sections=[{id:"0.1",title:"Basic Integration Formulas",level:1}];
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
      ["Use the constant rule. The integral of 1 is x plus a constant.",integral("1","x")],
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
        ["Use the power rule. Add one to the exponent.",M.render(n+"+1")+" = "+M.render(String(m))],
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
  function draw(section,previous,streak=0){
    const choices=bank.filter(q=>q.section===section && q.id!==previous);
    const boost=Math.min(streak,10)/10;
    const weight=q=>1+(q.rank-1)*boost;
    const total=choices.reduce((sum,q)=>sum+weight(q),0);
    let ticket=Math.random()*total;
    for(const q of choices){
      ticket-=weight(q);
      if(ticket<0) return q;
    }
    return choices.at(-1);
  }
  return {sections,bank,draw};
})();
