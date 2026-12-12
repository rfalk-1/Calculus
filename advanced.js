/* The guide's Chapters 2–11. Each family has a stable save ID and four parameter variants. */
function addAdvancedCurriculum({sections,bank,challenges,titles,levelCost}){
  const M=Formula;
  const chapters=[
    ["Evaluating Riemann Sums","Sample Points and Mesh Width","Limits of Sums","Shifted and Nonlinear Sums"],
    ["The Substitution Rule","Inner Functions","Logarithmic and Nested Substitutions","Changing the Bounds"],
    ["Trigonometric Substitution","Sine Substitutions","Tangent Substitutions","Secant and Shifted Radicals"],
    ["Integration by Parts","Choosing the Factors","Repeated Integration by Parts","Cyclic and Definite Integrals"],
    ["Trigonometric Integrals","Sine and Cosine Powers","Secant and Tangent Powers","Product-to-Sum Integrals"],
    ["Integration of Rational Functions","Standard Forms and Completing the Square","Polynomial Division","Partial Fractions"],
    ["Special Integration Techniques","Tangent Half-Angle Substitution","Chebyshev Substitutions","Reflection and Symmetry"],
    ["Improper Integrals","Infinite Intervals","Singular Endpoints and Interior Points","Power Tests","Comparison and Limit Comparison"],
    ["Mixed Integration Practice","Technique Recognition","Combining Methods","Comprehensive Practice"],
    ["Applications of Integration","Parametric and Polar Curves","Area Between Curves","Volumes of Revolution","Arc Length","Surface Area of Revolution"]
  ];
  chapters.forEach(([title,...units],index)=>{
    let level=sections.at(-1).level+2;
    const chapter=index+2;
    titles.push(title);
    units.forEach((name,i)=>{
      const cost=levelCost(level);
      sections.push({id:chapter+"."+(i+1),title:name,level,bonus:Math.round(cost/10)-8});
      level++;
    });
    const lastLevel=level-1;
    challenges.push({level:lastLevel,size:10,minRank:chapter<4?5:chapter<8?6:7,bonus:levelCost(lastLevel)});
  });
  // Separate the task, the mathematics to display, and the value checked by the grader.
  const displayedIntegral=(f,lo,hi)=>M.wrap(M.integral(f,[lo,hi]));
  const worked=(...labels)=>labels.map(label=>[label,""]);
  const sum=(term,width,finite=false)=>{
    const upper=finite?"<mn>"+finite+"</mn>":"<mi>n</mi>";
    const sumSign="<munderover><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mn>1</mn></mrow>"+upper+"</munderover>";
    const limit=finite?"":"<munder><mi mathvariant='normal'>lim</mi><mrow><mi>n</mi><mo>→</mo><mo>∞</mo></mrow></munder>";
    return M.wrap(limit+sumSign+M.lessonBody(width)+"<mo>⋅</mo><mo>(</mo>"+M.lessonBody(term)+"<mo>)</mo>");
  };
  const model=(...conditions)=>`<div class="model-conditions">${conditions.map(expr=>M.prose("$"+expr+"$")).join("")}</div>`;
  for(const a of [2,3,4,5]){
    const b=a+1, A=a*a;
    function register(section,family,rank,data){
      bank.push({id:section+"/"+family+"/"+a,section,rank,...data});
    }
    function numeric(section,family,rank,task,prompt,answer,...labels){
      const steps=worked(...labels);
      steps.push(["The requested value is",M.render(answer)]);
      register(section,family,rank,{task,prompt,answer,kind:"scalar",steps});
    }
    function definite(section,family,rank,f,lo,hi,answer,...labels){
      numeric(section,family,rank,"Evaluate the definite integral.",displayedIntegral(f,lo,hi),answer,...labels);
    }
    function primitive(section,family,rank,f,answer,...labels){
      const full=answer+"+C", steps=worked(...labels);
      steps.push(["Include the arbitrary constant.",M.wrap(M.integral(f)+"<mo>=</mo>"+M.body(full))]);
      register(section,family,rank,{question:f,answer:full,steps});
    }
    numeric("2.1","right",3,"Evaluate the right-endpoint sum.",sum("("+a+"+k/"+a+")","1/"+a,a),a+"+"+b+"/(2*"+a+")",
      `The interval runs from $${a}$ to $${b}$ and the width is $1/${a}$.`,
      `The constant part contributes $${a}$. The indices add to $${a}*${b}/2$, with each index weighted by $1/${A}$.`);
    numeric("2.1","midpoint",5,"Evaluate the midpoint sum.",sum("((k-1/2)/"+a+")^2","1/"+a,a),"(4*"+A+"-1)/(12*"+A+")",
      `Expand $(k-1/2)^2=k^2-k+1/4$. Sum the squares and the indices separately, then divide by $${a}^3$.`,
      `The three sums in the numerator are $${a}*${b}*${2*a+1}/6$, $${a}*${b}/2$ and $${a}/4$.`);
    numeric("2.2","power-limit",4,"Evaluate the limit.",sum("(k/n)^"+a,"1/n"),"1/"+b,
      `Use $x=k/n$ on the unit interval. The sum integrates $x^${a}$ from zero to one.`,`Evaluate $x^${b}/${b}$ at the endpoints.`);
    numeric("2.2","left-log",6,"Evaluate the limit.",sum("1/(1+"+a+"*(k-1)/n)",a+"/n"),"ln("+b+")",
      `The left endpoints are $x=${a}(k-1)/n$. The limiting integral has integrand $1/(1+x)$ from zero to $${a}$.`,`The endpoint difference is $ln(${b})-ln(1)$.`);
    numeric("2.3","shifted",5,"Evaluate the limit.",sum("sqrt("+A+"+k/n)","1/n"),"2*(("+A+"+1)^(3/2)-"+a+"^3)/3",
      `The sample points run from $${A}$ to $${A+1}$ with width $1/n$. Integrate $sqrt(x)$ over this interval.`,"Use the primitive $2x^(3/2)/3$ and subtract its lower value.");
    numeric("2.3","weighted",7,"Evaluate the limit.",sum("(k/n)/(1+"+a+"*(k/n)^2)","1/n"),"ln("+b+")/"+(2*a),
      `Integrate $x/(1+${a}x^2)$ from zero to one. Set $u=1+${a}x^2$, so $du=${2*a}x dx$.`,`The new limits are $1$ and $${b}$. Integrating the reciprocal gives $ln(${b})/${2*a}$.`);
    primitive("3.1","inner-power",3,`2x*(x^2+${a})^${a}`,`(x^2+${a})^${b}/${b}`,
      `Set $u=x^2+${a}$, so $du=2x dx$. Integrate $u^${a}$ to get $u^${b}/${b}$, then substitute back.`);
    primitive("3.1","inner-sine",5,`x^2*cos(${a}x^3)`,`sin(${a}x^3)/${3*a}`,
      `Set $u=${a}x^3$. Then $x^2 dx=du/${3*a}$, and a primitive of $cos(u)$ is $sin(u)$.`);
    primitive("3.2","log-derivative",5,`(2x+${a})/(x^2+${a}x+${A})`,`ln|x^2+${a}x+${A}|`,
      `The denominator has derivative $2x+${a}$. Substituting the denominator for $u$ leaves $du/u$.`);
    primitive("3.2","nested",6,`e^x/(1+e^x)*ln(1+e^x)^${a}`,`ln(1+e^x)^${b}/${b}`,
      `Set $u=ln(1+e^x)$. Its derivative supplies the entire factor $e^x/(1+e^x)$. Apply the power rule to $u^${a}$.`);
    definite("3.3","bounds",4,`2x/(x^2+${a})`,"0","1",`ln(${b}/${a})`,
      `Let $u=x^2+${a}$. Its limits are $${a}$ and $${b}$. Subtract the logarithms at the endpoints.`);
    definite("3.3","reverse",6,`sin(x)*e^(${a}cos(x))`,"0","pi/2",`(e^${a}-1)/${a}`,
      `Substitute $u=cos(x)$. The minus sign from $du$ reverses the limits to zero and one.`,
      `Evaluate $e^(${a}u)/${a}$ at one and zero.`);
    const rMinus=`sqrt(${A}-x^2)`, rPlus=`sqrt(${A}+x^2)`;
    primitive("4.1","semicircle",6,rMinus,`(x*${rMinus}+${A}*arcsin(x/${a}))/2`,
      `Set $x=${a}sin(θ)$ on the principal arcsine interval. The transformed integrand is $${A}cos(θ)^2$.`,
      `Use $cos(θ)^2=(1+cos(2θ))/2$ and $sin(2θ)=2sin(θ)cos(θ)$ before substituting back.`);
    definite("4.1","sine-moment",7,`x^2/${rMinus}`,"0",a+"/2",`${A}*(pi/12-sqrt(3)/8)`,
      `Set $x=${a}sin(θ)$. The new limits are $0$ and $pi/6$. The radical cancels with the cosine in $dx$.`,
      `Integrate $${A}sin(θ)^2$ using $sin(θ)^2=(1-cos(2θ))/2$.`);
    primitive("4.2","tan-radical",6,`1/${rPlus}`,`ln|x+${rPlus}|`,
      `Set $x=${a}tan(θ)$. The radical is $${a}sec(θ)$, leaving $sec(θ)$ to integrate.`,
      `Use $ln|sec(θ)+tan(θ)|$ and absorb the constant $-ln(${a})$.`);
    definite("4.2","tan-angle",7,`1/(${A}+x^2)^2`,"0",String(a),`(pi/8+1/4)/${a**3}`,
      `With $x=${a}tan(θ)$, the integrand with its differential becomes $cos(θ)^2 dθ/${a**3}$, from $0$ to $pi/4$.`,
      "Apply the half-angle identity and evaluate $θ/2+sin(2θ)/4$.");
    definite("4.3","sec-angle",7,`1/(x*sqrt(x^2-${A}))`,String(a),String(2*a),`pi/${3*a}`,
      `Use $x=${a}sec(θ)$ on the positive branch. The transformed differential is $dθ/${a}$.`,
      `Take the lower limit as $θ$ approaches zero from above. At $x=${2*a}$, $θ=pi/3$.`);
    primitive("4.3","shifted",7,`1/sqrt(${A}-(x-1)^2)`,`arcsin((x-1)/${a})`,
      `Shift the variable by one, then set $x-1=${a}sin(θ)$. The cosine in $dx$ cancels the radical.`,
      `The remaining primitive is $θ=arcsin((x-1)/${a})$.`);
    primitive("5.1","arctangent",5,`arctan(${a}x)`,`x*arctan(${a}x)-ln(1+${A}x^2)/${2*a}`,
      `Choose $u=arctan(${a}x)$ and $v=x$. The remaining integrand is $${a}x/(1+${A}x^2)$.`,
      `Its primitive is $ln(1+${A}x^2)/${2*a}$. Subtract it from $u v$.`);
    primitive("5.1","linear-sin",6,`x*sin(${a}x)`,`-x*cos(${a}x)/${a}+sin(${a}x)/${A}`,
      `Differentiate $x$ and integrate the sine to $-cos(${a}x)/${a}$. The remaining cosine integrates to $sin(${a}x)/${a}$.`);
    primitive("5.2","quadratic-exp",7,`x^2*e^(${a}x)`,`e^(${a}x)*(x^2/${a}-2x/${A}+2/${a**3})`,
      `Integrate the exponential and differentiate $x^2$ twice. Its successive derivatives are $2x$ and $2$.`,
      `Alternate the signs. Each integration of the exponential contributes another factor of $1/${a}$.`);
    primitive("5.2","quadratic-cos",7,`x^2*cos(${a}x)`,`x^2*sin(${a}x)/${a}+2x*cos(${a}x)/${A}-2sin(${a}x)/${a**3}`,
      `Choose $u=x^2$ and integrate the cosine. Apply parts again to the remaining $x sin(${a}x)$.`,
      `The successive primitives of the trig factor are $sin(${a}x)/${a}$, $-cos(${a}x)/${A}$ and $-sin(${a}x)/${a**3}$. Alternate signs in the parts formula.`);
    primitive("5.3","cycle",8,`e^(${a}x)*sin(x)`,`e^(${a}x)*(${a}sin(x)-cos(x))/${A+1}`,
      `Integrate the exponential twice by parts, differentiating sine each time. The original integral returns with coefficient $-1/${A}$.`,
      `Move it to the left and divide by $1+1/${A}$.`);
    definite("5.3","log-moment",6,`x^${a}*ln(x)`,"1","e",`(e^${b}*${a}+1)/${b*b}`,
      `Set $u=ln(x)$, $v=x^${b}/${b}$. The primitive is $x^${b}(ln(x)/${b}-1/${b*b})$.`,
      "Evaluate at $e$ and subtract the value at $1$.");
    primitive("6.1","odd-power",6,`sin(x)^3*cos(x)^${a}`,`-cos(x)^${b}/${b}+cos(x)^${a+3}/${a+3}`,
      `Reserve one sine for $du$ with $u=cos(x)$. Replace the other two by $1-u^2$.`,
      `Integrate $-u^${a}+u^${a+2}$ term by term.`);
    definite("6.1","even-power",7,`sin(${a}x)^2*cos(${a}x)^2`,"0",`pi/${2*a}`,`pi/${16*a}`,
      `Use $sin(${a}x)^2 cos(${a}x)^2=(1-cos(${4*a}x))/8$. The cosine integrates to zero over these limits.`);
    primitive("6.2","sec-even",6,`tan(x)^${a}*sec(x)^4`,`tan(x)^${b}/${b}+tan(x)^${a+3}/${a+3}`,
      `Set $u=tan(x)$, reserving $sec(x)^2 dx$ for $du$. The remaining secant square is $1+u^2$.`,
      `Integrate $u^${a}+u^${a+2}$.`);
    primitive("6.2","tan-odd",7,`sec(x)^${a}*tan(x)^3`,`sec(x)^${a+2}/${a+2}-sec(x)^${a}/${a}`,
      `Set $u=sec(x)$ and reserve $sec(x)tan(x) dx$. Replace $tan(x)^2$ by $u^2-1$.`,
      `The transformed polynomial is $u^${a+1}-u^${a-1}$.`);
    primitive("6.3","sum-frequencies",5,`sin(${a}x)*cos(x)`,`-cos(${b}x)/${2*b}-cos(${a-1}x)/${2*(a-1)}`,
      `The product equals $(sin(${b}x)+sin(${a-1}x))/2$. Divide by each frequency when integrating.`);
    definite("6.3","orthogonality",7,`cos(${a}x)*cos(${b}x)`,"0","pi","0",
      `The product equals $(cos(x)+cos(${2*a+1}x))/2$. The two primitives are multiples of sine at integer multiples of $pi$, so both endpoint differences vanish.`);
    primitive("7.1","square",5,`1/(x^2+${2*a}x+${A+1})`,`arctan(x+${a})`,
      `Complete the square to get $(x+${a})^2+1$. Set $u=x+${a}$ and use the inverse tangent rule.`);
    primitive("7.1","split-numerator",7,`(x+${b})/(x^2+${A})`,`ln(x^2+${A})/2+${b}*arctan(x/${a})/${a}`,
      `The $x$ term is half the derivative of the denominator and integrates to half its logarithm.`,
      `The constant term contributes $${b} arctan(x/${a})/${a}$.`);
    primitive("7.2","division",6,`x^3/(x^2+${a})`,`x^2/2-${a}ln(x^2+${a})/2`,
      `Division gives $x-${a}x/(x^2+${a})$. The remainder integrates by the logarithmic derivative rule.`);
    primitive("7.2","quartic",7,`x^4/(x^2+${A})`,`x^3/3-${A}x+${a**3}arctan(x/${a})`,
      `Divide to obtain $x^2-${A}+${A*A}/(x^2+${A})$. Apply the power rule to the quotient and inverse tangent to the remainder.`);
    primitive("7.3","linear-factors",6,`1/((x+${a})*(x+${b}))`,`ln|x+${a}|-ln|x+${b}|`,
      `The poles are one unit apart. Subtract $1/(x+${b})$ from $1/(x+${a})$ to recover the original fraction. Integrate each term.`);
    primitive("7.3","repeated-factor",8,`1/(x*(x+${a})^2)`,`(ln|x|-ln|x+${a}|)/${A}+1/(${a}*(x+${a}))`,
      `Clearing denominators gives the decomposition $(1/x-1/(x+${a}))/${A}-1/(${a}(x+${a})^2)$.`,
      `Integrate the first two terms as logarithms. The double pole contributes $1/(${a}(x+${a}))$.`);
    definite("8.1","half-angle-cos",7,`1/(${A+1}+${A-1}cos(x))`,"0","pi/2",`arctan(1/${a})/${a}`,
      `Set $t=tan(x/2)$. As $x$ runs to $pi/2$, $t$ runs from zero to one. Use $cos(x)=(1-t^2)/(1+t^2)$ and $dx=2 dt/(1+t^2)$.`,
      `After cancellation integrate $1/(${A}+t^2)$ and evaluate at the new limits.`);
    definite("8.1","half-angle-sin",8,`1/(${a}*(1+sin(x)))`,"0","pi/2",`1/${a}`,
      `Set $t=tan(x/2)$ and use $sin(x)=2t/(1+t^2)$. The transformed integral runs from zero to one with integrand $2/(${a}(1+t)^2)$.`,
      `Its primitive is $-2/(${a}(1+t))$.`);
    primitive("8.2","binomial",7,`x^3*sqrt(${a}+x^2)`,`(${a}+x^2)^(5/2)/5-${a}*(${a}+x^2)^(3/2)/3`,
      `Choose $u=sqrt(${a}+x^2)$ so $x dx=u du$ and $x^2=u^2-${a}$.`,
      `The polynomial becomes $u^4-${a}u^2$. Integrate and undo the substitution.`);
    definite("8.2","reciprocal-binomial",9,`1/(x^2*sqrt(x^2+${A}))`,"1",String(a),`(sqrt(1+${A})-sqrt(2))/${A}`,
      `On this interval $u=sqrt(1+${A}/x^2)=sqrt(x^2+${A})/x$. Differentiation gives $du=-${A} dx/(x^2 sqrt(x^2+${A}))$.`,
      `The endpoints become $sqrt(1+${A})$ and $sqrt(2)$. Subtract in reverse order and divide by $${A}$.`);
    definite("8.3","odd-part",6,`x^3*e^(x^2)+${a}`,String(-a),String(a),String(2*A),
      `The first term is odd, so its integral on the symmetric interval is zero. Multiply the remaining constant $${a}$ by the width $${2*a}$.`);
    definite("8.3","reflection",8,`sin(x)^${a}/(sin(x)^${a}+cos(x)^${a})`,"0","pi/2","pi/4",
      "Reflect the interval using $u=pi/2-x$. Sine and cosine exchange roles. Adding the original and reflected integrands gives $1$.",
      "Twice the requested integral is the interval length $pi/2$.");
    definite("9.1","infinite-decay",5,`e^(-${a}x)`,"0","\\infty",`1/${a}`,
      `Integrate to a finite upper endpoint $b$. The result is $(1-e^(-${a}b))/${a}$. As $b$ increases without bound, the exponential vanishes.`);
    definite("9.1","log-tail",7,`1/(x*ln(x)^${a})`,"e","\\infty",`1/${a-1}`,
      `At a finite upper endpoint $b$, substitute $u=ln(x)$. The result is $(1-ln(b)^(1-${a}))/${a-1}$. The negative power tends to zero.`);
    definite("9.2","endpoint",6,`1/sqrt(${a}-x)`,"0",String(a),`2sqrt(${a})`,
      `Integrate to $b<${a}$ to get $2sqrt(${a})-2sqrt(${a}-b)$. Take the limit as $b$ approaches $${a}$ from below.`);
    definite("9.2","interior",8,`1/sqrt(abs(x-${a}))`,"0",String(a+1),`2sqrt(${a})+2`,
      `Split the integral at $${a}$. On the left, use $u=${a}-x$. On the right, use $u=x-${a}$.`,
      `The primitive $2sqrt(u)$ tends to zero at the singularity. The two one-sided areas are $2sqrt(${a})$ and $2$.`);
    definite("9.3","p-tail",6,`1/x^((${a}+1)/${a})`,"1","\\infty",String(a),
      `The exponent $${b}/${a}$ exceeds one. The primitive $-${a}x^(-1/${a})$ tends to zero at infinity and is $-${a}$ at the lower limit.`);
    definite("9.3","p-boundary",7,`1/x^(1/${a})`,"1","\\infty","\\infty",
      `The exponent $1/${a}$ is below one. The finite upper endpoint term is proportional to $b^(${a-1}/${a})$, which grows without bound.`);
    numeric("9.4","limit-compare",7,"Enter 1 if this improper integral converges, or 0 if it diverges.",displayedIntegral(`(x^${a}+1)/(x^${a+2}+x)`,"1","\\infty"),"1",
      `Compare with $1/x^2$. Divide the integrand by $1/x^2$ and divide numerator and denominator by $x^${a+2}$. The ratio tends to one.`,
      "Both integrands are positive and the comparison integral converges.");
    numeric("9.4","lower-bound",8,"Enter 1 if this improper integral converges, or 0 if it diverges.",displayedIntegral(`(2+sin(${a}x))/x`,"1","\\infty"),"0",
      `Since $2+sin(${a}x)≥1$, the integrand is at least $1/x$ on the entire interval. The harmonic integral diverges, so the larger integral diverges too.`);
    primitive("10.1","recognize-log",6,`(2x+${a})/sqrt(x^2+${a}x+${A})`,`2sqrt(x^2+${a}x+${A})`,
      `The numerator is the derivative of the expression under the root. Substitute $u=x^2+${a}x+${A}$ and integrate $1/sqrt(u)$.`);
    primitive("10.1","recognize-division",7,`x^2/(x^2+${A})`,`x-${a}arctan(x/${a})`,
      `Subtract and add $${A}$ in the numerator. The quotient is $1-${A}/(x^2+${A})$. Integrate the second term using inverse tangent.`);
    primitive("10.2","sub-then-parts",8,`2x*ln(x^2+${a})`,`(x^2+${a})*(ln(x^2+${a})-1)`,
      `Set $u=x^2+${a}$, so $du=2x dx$. Use integration by parts on $ln(u)$ to obtain $u ln(u)-u$.`);
    primitive("10.2","log-rational",8,`2x/((x^2+${a})*(x^2+${b}))`,`ln(x^2+${a})-ln(x^2+${b})`,
      `Substitute $u=x^2$. The remaining fraction equals $1/(u+${a})-1/(u+${b})$. Integrate the two logarithmic derivatives.`);
    definite("10.3","mixed-tail",9,`x^3*e^(-${a}x^2)`,"0","\\infty",`1/(2*${A})`,
      `Use $u=x^2$ at a finite upper limit. The new integrand is $u e^(-${a}u)/2$.`,
      `By parts its primitive is $-e^(-${a}u)(u/${a}+1/${A})/2$. At infinity this tends to zero. At zero it is $-1/(2*${A})$.`);
    definite("10.3","nested-parts",10,`x^3*ln(${a}+x^2)`,"0","1",`((1-${A})*ln(${b})+${A}*ln(${a}))/4+${2*a-1}/8`,
      `Set $u=x^2$, then integrate $u ln(${a}+u)/2$ by parts on the unit interval. The boundary term is $ln(${b})/4$.`,
      `Subtract one quarter of the integral of $u^2/(u+${a})=u-${a}+${A}/(u+${a})$. Evaluate its polynomial and logarithmic parts at one and zero.`);
    numeric("11.1","parametric-slope",5,`Find the slope at $t=${a}$.`,model("x=t^2", "y=t^3-t"),`(${3*A}-1)/${2*a}`,
      "For a parametric curve, divide the vertical velocity by the horizontal velocity.",
      `The slope is $(3t^2-1)/(2t)$. Substitute $t=${a}$.`);
    numeric("11.1","polar-sector",7,"Find the area swept out over the indicated angles.",model(`r=${a}sin(θ)`, "0≤θ≤pi/2"),`${A}pi/8`,
      `Use the polar area integrand $r^2/2=${A}sin(θ)^2/2$. The half-angle identity gives an integral of $pi/4$ for the sine square on this interval.`);
    numeric("11.2","bounded-area",6,"Find the area enclosed by the two curves.",model(`y=${a}x`, "y=x^2"),`${a**3}/6`,
      `Solving $x^2=${a}x$ gives intersections at $0$ and $${a}$. The line lies above the parabola between them.`,
      `Integrate $${a}x-x^2$. Evaluate $${a}x^2/2-x^3/3$ at the endpoints.`);
    numeric("11.2","crossing",7,"Find the total area between the curve and the horizontal axis on the indicated interval.",model(`y=x^2-${A}`, `0≤x≤${2*a}`),`2*${a**3}`,
      `Split at $x=${a}$. Before the crossing integrate $${A}-x^2$. After it integrate $x^2-${A}$.`,
      `The two contributions are $2*${a**3}/3$ and $4*${a**3}/3$.`);
    numeric("11.3","washers",7,"Rotate the region between these curves about the horizontal axis. Find its volume.",model(`y=${a}x`, "y=x^2"),`2pi*${a**5}/15`,
      `On $0≤x≤${a}$ the washer radii are $${a}x$ and $x^2$. Integrate $pi(${A}x^2-x^4)$.`,
      `The endpoint difference is $pi(${a**5}/3-${a**5}/5)$.`);
    numeric("11.3","shells",8,"Rotate the region under the curve and above the horizontal axis about the vertical axis. Find its volume.",model(`y=${a}-x`, `0≤x≤${a}`),`pi*${a**3}/3`,
      `Shell radius is $x$ and height is $${a}-x$. Integrate $2pi x(${a}-x)$ from zero to $${a}$.`,
      `Evaluate $2pi(${a}x^2/2-x^3/3)$ at the endpoints.`);
    numeric("11.4","parametric-length",7,"Find the length of this parametric curve.",model("x=3t^2", "y=2t^3", `0≤t≤${a}`),`2*((1+${A})^(3/2)-1)`,
      `The speed is $sqrt((6t)^2+(6t^2)^2)=6t sqrt(1+t^2)$ on this interval.`,
      `Set $u=1+t^2$. The length is the integral of $3sqrt(u)$ from $1$ to $${1+A}$.`);
    numeric("11.4","graph-length",9,"Find the arc length of the graph.",model("y=x^3/6+1/(2x)", `1≤x≤${a}`),`(${a**3}-1)/6+(1-1/${a})/2`,
      `The derivative is $x^2/2-1/(2x^2)$. Adding one to its square gives $(x^2/2+1/(2x^2))^2$.`,
      `The positive square root integrates to $x^3/6-1/(2x)$. Subtract its value at one from its value at $${a}$.`);
    numeric("11.5","cone-surface",7,"Rotate the line segment about the horizontal axis. Find the lateral surface area.",model(`y=${a}x`, "0≤x≤1"),`pi*${a}*sqrt(1+${A})`,
      `The radius is $${a}x$ and arc length contributes $sqrt(1+${A}) dx$. Multiply them by $2pi$ and integrate from zero to one.`);
    numeric("11.5","paraboloid",9,"Rotate the graph about the vertical axis. Find the curved surface area.",model("y=x^2", `0≤x≤${a}`),`pi*((1+${4*A})^(3/2)-1)/6`,
      `The area integrand is $2pi x sqrt(1+4x^2)$. Set $u=1+4x^2$ and $du=8x dx$.`,
      `The transformed integral is $pi/4$ times the integral of $sqrt(u)$ from $1$ to $${1+4*A}$.`);
    // Additional mixed problems revisit the chapter method in a different setting.
    numeric("2.3","arctangent-sum",7,"Evaluate the limit.",sum("1/(1+("+a+"*k/n)^2)",a+"/n"),`arctan(${a})`,
      `Use the mesh width $${a}/n$ on the interval from $0$ to $${a}$. The sum integrates $1/(1+x^2)$.`,
      `Subtract $arctan(0)$ from $arctan(${a})$.`);
    definite("3.3","nested-bounds",7,`1/(x*(1+ln(x))^${a})`,"1","e",`(1-2^(1-${a}))/${a-1}`,
      `Set $u=1+ln(x)$. As $x$ goes from $1$ to $e$, $u$ goes from $1$ to $2$ and $du=dx/x$.`,
      `Evaluate the primitive $u^(1-${a})/(1-${a})$ at the new limits.`);
    definite("4.3","shifted-quarter",7,`sqrt(${A}-(x-1)^2)`,"1",String(b),`pi*${A}/4`,
      `After the shift $u=x-1$, use $u=${a}sin(θ)$. The transformed differential is $${A}cos(θ)^2 dθ$ on $0≤θ≤pi/2$.`,
      "The double-angle term integrates to zero. The constant term gives half the interval length.");
    definite("5.3","endpoint-cycle",8,`e^x*cos(${a}x)`,"0","pi",`(${a%2?"-":""}e^pi-1)/${A+1}`,
      `Integrating by parts twice and collecting the original integral gives $e^x(cos(${a}x)+${a}sin(${a}x))/${A+1}$.`,
      `Both sine endpoint values vanish. The cosine is $1$ at zero and $${a%2?-1:1}$ at the upper endpoint.`);
    primitive("6.1","odd-cosine",6,`cos(x)^3*sin(x)^${a}`,`sin(x)^${b}/${b}-sin(x)^${a+3}/${a+3}`,
      `Set $u=sin(x)$, reserving one cosine for $du$. Replace the cosine square by $1-u^2$, then integrate $u^${a}-u^${a+2}$.`);
    primitive("7.3","quadratic-factor",8,`1/(x*(x^2+${A}))`,`(ln|x|-ln(x^2+${A})/2)/${A}`,
      `Decompose the integrand as $(1/x-x/(x^2+${A}))/${A}$. Use $u=x^2+${A}$ for the second term.`,
      "The second numerator contributes half a logarithm. Retain the absolute value in the first logarithm.");
    numeric("8.2","elementary-test",8,"Use Chebyshev’s theorem. Enter 1 if an elementary antiderivative exists, or 0 otherwise.",
      M.wrap(M.integral(`x^${a}*(1+x^4)^(1/2)`)),a%2?"1":"0",
      `For a differential binomial the three tests are the outer power $1/2$, the ratio $(${a}+1)/4$, and their sum $(${a}+3)/4$. An integer in any of the three positions is necessary and sufficient.`,
      a%2?`One of $${b}/4$ and $${a+3}/4$ is an integer. The primitive is elementary.`:"None of these three numbers is an integer, so the primitive is not elementary.");
    numeric("9.2","two-tails",8,"Does this integral converge in the ordinary improper sense? Enter 1 for yes or 0 for no.",
      displayedIntegral(`1/(x-${a})`,String(a-1),String(a+1)),"0",
      `Split at $x=${a}$ and integrate each side separately using $ln|x-${a}|$. The left integral tends to negative infinity and the right to positive infinity.`,
      "Both one-sided integrals must converge separately. Symmetric cancellation gives only a principal value.");
    definite("10.3","oscillatory-tail",9,`e^(-x)*sin(${a}x)`,"0","\\infty",`${a}/${A+1}`,
      `Twice integrating by parts gives the primitive $-e^(-x)(sin(${a}x)+${a}cos(${a}x))/${A+1}$.`,
      `At a finite upper endpoint the trigonometric factor stays bounded, so its product with the exponential tends to zero. Subtract the value $-${a}/${A+1}$ at zero.`);
    numeric("11.1","parametric-area",7,"Find the area under the parametric arc and above the horizontal axis.",model("x=t^2", `y=${a}t`, "0≤t≤1"),`${2*a}/3`,
      `Since $x=t^2$ increases, use $dx=2t dt$. Multiply the height by this differential and integrate $${2*a}t^2$ from zero to one.`);
  }
}
