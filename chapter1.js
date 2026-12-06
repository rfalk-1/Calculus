function chapterOneQuestions(){
  const M=Formula, questions=[];
  const int=(f,lo,hi)=>M.integral(f,[lo,hi],"t");
  const derivative="<mfrac><mi>d</mi><mrow><mi>d</mi><mi>x</mi></mrow></mfrac>";
  const limit=to=>"<munder><mi mathvariant='normal'>lim</mi><mrow><mi>x</mi><mo>→</mo>"+(to==="∞"?"<mo>∞</mo>":M.body(to))+"</mrow></munder>";
  const frac=(top,bottom)=>"<mfrac><mrow>"+top+"</mrow>"+M.body(bottom)+"</mfrac>";
  const define=f=>"<mi>F</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo>"+f;
  function add(section,key,rank,task,formula,kind,answer,steps,positive=false){
    questions.push({section,id:section+"/"+key,rank,task,prompt:M.wrap(formula),kind,answer,positive,
      steps:steps.map(([text,expr])=>[text,expr?M.render(expr):""])});
  }
  for(const a of [1,2,3]){
    const gaussian="e^(-"+a+"x^2)",cosine="cos("+a+"x^2)";
    add("1.1","upper/"+a,3,"Differentiate with respect to $x$.",derivative+int(gaussian,"0","x"),"expression",gaussian,[
      ["The lower limit is fixed. The Fundamental Theorem gives the integrand evaluated at the upper limit.",gaussian]]);
    add("1.1","lower/"+a,3,"Differentiate with respect to $x$.",derivative+int(cosine,"x","1"),"expression","-"+cosine,[
      ["Reverse the bounds, introducing a minus sign. Evaluate the integrand at $x$.","-"+cosine]]);
    const linear=a+"x+1",value=2*a+2;
    add("1.1","evaluate/"+a,3,"Evaluate the definite integral.",int(linear,"0","2"),"scalar",String(value),[
      ["Find an antiderivative.",a+"x^2/2+x"],["Evaluate at 2 and subtract the value at 0.",String(value)]]);
    const upper="2x*sqrt(1+"+a+"x^6)";
    add("1.2","chain/"+a,4,"Differentiate with respect to $x$.",derivative+int("sqrt(1+"+a+"x^3)","0","x^2"),"expression",upper,[
      ["Insert the upper limit into the square root.","sqrt(1+"+a+"x^6)"],["Multiply by the derivative of the upper limit.",upper]]);
    const both="2x*e^("+a+"x^4)-cos(x)*e^("+a+"sin(x)^2)";
    add("1.2","both/"+a,5,"Differentiate with respect to $x$.",derivative+int("e^("+a+"x^2)","sin(x)","x^2"),"expression",both,[
      ["The upper endpoint contributes its integrand times its derivative.","2x*e^("+a+"x^4)"],
      ["Subtract the contribution at the lower endpoint, including its chain factor.",both]]);
    add("1.2","point/"+a,4,"Find $F′(1)$.",define(int("1/(1+"+a+"x^2)","0","x^2")),"scalar","2/"+(1+a),[
      ["Use the chain rule at the upper endpoint.","2x/(1+"+a+"x^4)"],["Substitute $x=1$.","2/"+(1+a)]]);
    add("1.3","average/"+a,4,"Evaluate the limit.",limit("0")+frac(int(a+"*e^(x^2)","0","x"),"x"),"scalar",String(a),[
      ["Both numerator and denominator vanish at zero. Apply L’Hôpital’s rule and differentiate the numerator using the FTC.",a+"*e^(x^2)"],
      ["Evaluate the resulting continuous function at zero.",String(a)]]);
    add("1.3","sine/"+a,5,"Evaluate the limit.",limit("0")+frac(int("sin("+a+"x^2)","0","x"),"x^2"),"scalar","0",[
      ["Apply L’Hôpital’s rule to the $0/0$ form.","sin("+a+"x^2)/(2x)"],
      ["This is still $0/0$. Differentiate again, then take $x$ to zero.",a+"x*cos("+a+"x^2)"],["The limit is zero.","0"]]);
    add("1.3","tail/"+a,5,"Evaluate the limit.",limit("∞")+frac(int(a+"/x","1","x"),"x"),"scalar","0",[
      ["The numerator grows logarithmically. Apply L’Hôpital’s rule to the $∞/∞$ form.",a+"/x"],["The quotient tends to zero.","0"]]);
    add("1.4","stationary/"+a,5,"Find the $x$-coordinate of the minimum of $F$.",define(int("(x-"+a+")*e^(-x^2)","0","x")),"scalar",String(a),[
      ["By the FTC the derivative is the integrand at $x$.","(x-"+a+")*e^(-x^2)"],
      ["The exponential is positive, so the derivative changes from negative to positive at its only zero.",String(a)]]);
    const fprime="2x/("+a+"+x^2)-1/("+a+"+x)";
    const stationary="sqrt("+ (a*a+a)+")-"+a;
    add("1.4","two-bounds/"+a,6,"For $x>0$, find the critical point of $F$ (enter its $x$-coordinate).",define(int("1/("+a+"+x)","x","x^2")),"scalar",stationary,[
      ["Differentiate both bounds.",fprime],["Multiply by the positive common denominator. Set this numerator equal to zero.","x^2+"+(2*a)+"x-"+a],
      ["The positive root is the unique minimum: the numerator is increasing and crosses zero there.",stationary]]);
    add("1.4","derivative/"+a,5,"For $x>0$, find $F′(x)$.",define(int("1/("+a+"+x)","x","x^2")),"expression",fprime,[
      ["Multiply the upper-endpoint value by $2x$.","2x/("+a+"+x^2)"],["Subtract the lower-endpoint value.",fprime]],true);
    const slope=-2*a, intercept=a+1, ans=slope+"x+"+intercept;
    const relation="<msubsup><mo>∫</mo><mn>0</mn><mi>x</mi></msubsup><mi>f</mi><mo>(</mo><mi>t</mi><mo>)</mo><mspace width='0.18em'/><mi>d</mi><mi>t</mi><mo>=</mo><mi>x</mi><mi>f</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>+</mo>"+M.body(a+"x^2");
    add("1.5","recover/"+a,7,"Find the continuous function $f(x)$, given $f(0)="+intercept+"$.",relation,"expression",ans,[
      ["For $x≠0$, the identity expresses $f$ as a differentiable quotient. Differentiating both sides gives $f(x)=f(x)+x f′(x)+"+(2*a)+"x$.",""],
      ["Cancel and divide by $x$. The slope on each side of zero is constant.",String(slope)],
      ["Continuity and the given value at zero determine both integration constants.",ans]]);
    add("1.5","split/"+a,5,"Evaluate by splitting at the change of sign.",int("abs(x-"+a+")","0",String(a+2)),"scalar",a*a+"/2+2",[
      ["On the left of the corner, the integrand is the distance to the corner. The area of that triangle is",a*a+"/2"],
      ["On the right the triangle has base and height 2. Add its area to the first.",a*a+"/2+2"]]);
  }
  const accumulation=int("x*sin(x^2)","0","x");
  add("1.4","accumulation-derivative",4,"Find $F′(x)$.",define(accumulation),"expression","x*sin(x^2)",[
    ["The integrand is continuous. Evaluate it at the upper endpoint.","x*sin(x^2)"]]);
  add("1.3","accumulation-limit",5,"Evaluate the limit.",limit("0")+frac(accumulation,"x^2"),"scalar","0",[
    ["The ratio has form $0/0$. Apply the FTC to the numerator and differentiate the denominator.","x*sin(x^2)/(2x)"],
    ["Cancel $x$ away from zero. The remaining sine tends to zero.","0"]]);
  for(const k of [2,3]){
    const step="<mrow><mi>h</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mo>{</mo><mtable>"+
      "<mtr><mtd><mn>1</mn></mtd><mtd><mi>t</mi><mo>&lt;</mo><mn>0</mn></mtd></mtr>"+
      "<mtr><mtd><mn>"+k+"</mn></mtd><mtd><mi>t</mi><mo>≥</mo><mn>0</mn></mtd></mtr></mtable></mrow>";
    add("1.5","jump/"+k,5,"Find the integral of $h(t)$ from $-1$ to $2$.",step,"scalar",String(1+2*k),[
      ["Split the integral at the jump at zero. The left interval contributes 1.","1"],
      ["The right interval has length 2. Its contribution is twice the right-hand height.","1+2*"+k]]);
  }
  const firstTrial=questions.length;
  add("1.5","inverse-third",8,"Let $g$ be the local inverse of $F$ at zero. Find $g‴(0)$.",define(int("e^(x^2+2x)","0","x")),"scalar","6",[
    ["The FTC gives $F′(0)=1$, $F″(0)=2$ and $F‴(0)=6$. Differentiate $F(g(x))=x$ twice to get $g′(0)=1$ and $g″(0)=-2$.",""],
    ["Differentiate once more. Evaluating $F‴(g(x)) g′(x)^3 + 3F″(g(x)) g′(x) g″(x) + F′(g(x)) g‴(x) = 0$ at zero gives the third derivative.", "-6-3*2*(-2)"]]);
  add("1.3","moving-limit",9,"Evaluate the limit.",limit("0")+frac(int("e^(x^2)","x","sin(x)")+"<mo>+</mo>"+M.body("x^3/6"),"x^5"),"scalar","-19/120",[
    ["Set $h=sin(x)-x$. Then $h=-x^3/6+x^5/120+O(x^7)$. Across this interval the integrand differs from its value at $x$ by $O(x^4)$.",""],
    ["The integral is $(1+x^2) h + O(x^7)$. Adding $x^3/6$ cancels the cubic term. Read off the coefficient of $x^5$.","1/120-1/6"]]);
  add("1.5","inverse-seventh",10,"Let $g$ be the local inverse of $F$ at zero. Find its seventh derivative at zero.",define(int("e^(x^2)","0","x")),"scalar","-1016",[
    ["Expand the integrand and integrate term by term. Through degree seven, $F$ has polynomial part","x+x^3/3+x^5/10+x^7/42"],
    ["The inverse is odd. Write $g(x)=x+a x^3+b x^5+c x^7+O(x^9)$. Matching degrees three and five in $F(g(x))=x$ gives $a=-1/3$ and $b=7/30$.",""],
    ["At degree seven, $c+b+a^2+a/2+1/42=0$. Multiply $c$ by $5040$ to obtain the derivative.","-5040*(7/30+1/9-1/6+1/42)"]]);
  for(const question of questions.slice(firstTrial)) question.challengeOnly=true;
  return questions;
}
