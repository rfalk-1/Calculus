/* Final RC, December 2026. The clock boundaries are absolute Beijing times. */
const FinalRC = (() => {
  const opens=Date.parse("2026-12-11T21:00:00+08:00");
  const ends=Date.parse("2026-12-15T21:00:00+08:00");
  const size=3, gems=60, gain=3, loss=2;
  const phase=(now=Date.now())=>now<opens?"upcoming":now<ends?"live":"past";
  const bank=[];
  const M=Formula, integral=(f,a,b)=>M.wrap(M.integral(f,[a,b]));
  const sum=(term,start=1)=>M.wrap('<munderover><mo>∑</mo><mrow><mi>n</mi><mo>=</mo><mn>'+start+'</mn></mrow><mo>∞</mo></munderover>'+M.lessonBody(term));
  const model=(...lines)=>lines.map(line=>M.prose("$"+line+"$")).join("<br>");
  function add(id,section,rank,task,prompt,answer,...work){
    bank.push({id,section,rank,task,prompt,answer,kind:"scalar",
      steps:[...work.map(line=>[line,""]),["The requested value is",M.render(answer)]]});
  }
  const cheb="Chebyshev binomial integrals";
  add("integer-power",cheb,8,"Evaluate the improper integral.",integral("1/(sqrt(x)*(1+x)^2)","0","1"),"1/2+pi/4",
    "The binomial power is the integer −2. Set $x=t^2$ to remove the fractional power. The new integrand is $2/(1+t^2)^2$ on the unit interval.",
    "It splits into the derivative of $t/(1+t^2)$ plus $1/(1+t^2)$. Evaluate $t/(1+t^2)+arctan(t)$ at one and zero.");
  add("integer-ratio",cheb,9,"Evaluate using a binomial substitution.",integral("x^5/(1+x^3)^(1/3)","0","7^(1/3)"),"47/10",
    "The ratio $(5+1)/3=2$ is integral. Set $u=(1+x^3)^(1/3)$, so $x^3=u^3-1$ and $x^2 dx=u^2 du$.",
    "The transformed integrand is $u^4-u$ from 1 to 2. Subtract the endpoint values of $u^5/5-u^2/2$.");
  add("integer-sum",cheb,10,"Evaluate the convergent improper integral.",integral("(1+x^3)^(1/3)/x^5","1","\\infty"),"(2^(4/3)-1)/4",
    "The ratio is $-4/3$ and adding the binomial power gives $-1$. Set $t=(1+x^(-3))^(1/3)$.",
    "On the positive axis the integrand is $t/x^4$, and $t^2 dt=-dx/x^4$. Integrate $-t^3$ from $2^(1/3)$ to 1.");
  add("sequence-limit","Sequence limits",9,"Find the limit as n tends to infinity.",model("n^2*((1+1/n)^n/e-1+1/(2n))"),"11/24",
    "Expand the logarithm to get $n*ln(1+1/n)=1-1/(2n)+1/(3n^2)+O(1/n^3)$.",
    "Exponentiating after subtracting 1 adds a quadratic term $1/(8n^2)$. The constant and first-order terms cancel, leaving $1/3+1/8$.");
  add("iteration","Recursive sequences",8,"Starting at zero, iterate the map below. Find the limit of the ratio of the new error to the old error, measured from the positive fixed point.",model("f(x)=sqrt(6+x)"),"1/6",
    "The fixed points of the squared equation are 3 and −2. From zero the iterates increase and stay below 3, since $x<sqrt(6+x)<3$ for $0≤x<3$. Their limit is 3.",
    "Rationalization gives $(3-f(x))/(3-x)=1/(3+sqrt(6+x))$. Take the limit as $x$ tends to 3.");
  add("log-tail","Integral test",9,"Let the tail start just after N for the series below. Find its limit after multiplication by ln(N).",sum("1/(n*ln(n)^2)",2),"1",
    "The terms decrease. The tail is trapped between the integrals of $1/(x*ln(x)^2)$ starting at N + 1 and at N, both ending at infinity.",
    "Those integrals are the reciprocals of the logarithms of their lower limits. Multiplication by ln(N) makes both bounds approach 1.");
  add("absolute","Absolute convergence",9,"How many integers k from 1 through 10 give conditional convergence?",sum("(-1)^n*n^(1/2)/(n+1)^(k/4)"),"4",
    "The magnitudes are asymptotic to $n^(1/2-k/4)$. They tend to zero and eventually decrease for $k>2$ (differentiate the logarithm of the magnitude).",
    "Absolute convergence requires $1/2-k/4<-1$, or $k>6$. Conditional convergence therefore occurs at 3, 4, 5 and 6.");
  add("root","Root test and endpoints",9,"Find the sum of the integer x-values for which the series converges.",sum("((x-3)*n/(2n+1))^n"),"9",
    "The nth root of the magnitude tends to $|x-3|/2$. The open interval is $1<x<5$.",
    "At either endpoint the magnitudes are $(1+1/(2n))^(-n)$ and tend to $e^(-1/2)$, so the terms fail to vanish. Sum the integers 2, 3 and 4.");
  add("radius","Lacunary power series",9,"Find the radius of convergence about 2.",sum("n^2*(x-2)^(3n)/(4^n*(n+1))"),"4^(1/3)",
    "The ratio of consecutive absolute terms tends to $|x-2|^3/4$. Convergence inside the radius requires this limit to be below one.",
    "Taking the cube root gives the distance from the center to either boundary.");
  add("endpoints","Intervals of convergence",9,"Find the sum of all integer x-values in the interval of convergence.",sum("(x+2)^n/(3^n*sqrt(n))"),"-15",
    "The ratio test gives $|x+2|<3$, with endpoints −5 and 1. At −5 the alternating series converges. At 1 the positive series diverges by the power test.",
    "The interval includes −5 and excludes 1. Add the integers from −5 through 0.");
  add("telescoping","Series sums",8,"Evaluate the infinite sum.",sum("1/(n*(n+1)*(n+2))"),"1/4",
    "Write each term as half the difference between $1/(n*(n+1))$ and $1/((n+1)*(n+2))$.",
    "All interior pairs cancel. The first fraction is $1/2$, and the final fraction tends to zero.");
  add("series-sum","Differentiating power series",9,"Evaluate the infinite sum.",sum("n^3/3^n"),"33/8",
    "Start with the geometric sum $1/(1-x)$ for $|x|<1$. Applying the operator that differentiates and then multiplies by x inserts a factor of n in every term.",
    "After one application the result is $x/(1-x)^2$, after two it is $x*(1+x)/(1-x)^3$, and after three it is $x*(1+4x+x^2)/(1-x)^4$. Substitute $x=1/3$.");
  add("taylor","Taylor coefficients",9,"Find the coefficient of the twelfth power in the Maclaurin expansion.",model("f(x)=ln(1+x^2)/(1-x^2)"),"37/60",
    "The logarithm has coefficient $(-1)^(k+1)/k$ at degree $2k$ for positive k. The geometric factor has coefficient one at each nonnegative even degree.",
    "At degree twelve the convolution gives $1-1/2+1/3-1/4+1/5-1/6=37/60$.");
  add("integrated-series","Integrating power series",9,"Find the coefficient of the twenty-second power in the Maclaurin expansion of this integral.",M.wrap(M.integral("arctan(x^2)/x",["0","x"],"t")),"-1/242",
    "The integrand has a removable singularity at zero. The arctangent expansion gives powers of t of degree $4k+1$ after division by t.",
    "Integration from zero produces only degrees $4k+2$. Degree 22 requires $k=5$. Its coefficient is $(-1)^5/(11*22)$.");
  add("loop","Parametric loops",9,"Find the area enclosed by the loop.",model("x=t^2","y=t^3-4t"),"256/15",
    "The loop meets itself at $t=-2$ and $t=2$. For $0≤x≤4$ its upper and lower branches have heights of opposite sign and magnitude $sqrt(x)*(4-x)$.",
    "Integrate $2sqrt(x)*(4-x)$ from 0 to 4. Its primitive is $16x^(3/2)/3-4x^(5/2)/5$.");
  add("second","Parametric differentiation",8,"Find the second derivative of y with respect to x on the branch $t>1$ where $x=5/2$.",model("x=t+1/t","y=t^3-3t"),"16",
    "Solving $t+1/t=5/2$ on this branch gives $t=2$. Dividing the derivatives simplifies the slope to $3t^2$.",
    "The derivative of the slope divided by the derivative of x is $6t/(1-1/t^2)$. At 2 this is 16.");
  add("polar-lens","Polar intersections",9,"Find the area common to the interiors of these two circles.",model("r=4*cos(θ)","r=4*sin(θ)"),"2*pi-4",
    "Their common region lies in the first quadrant. They meet away from the origin at $θ=pi/4$. The smaller radius is the sine curve before this angle and the cosine curve after it.",
    "Symmetry reduces the area to the integral of $16*sin(θ)^2$ from 0 to π/4. Use the double-angle identity.");
  add("polar-length","Polar arc length",9,"Find the length of the full cardioid, traced once.",model("r=3*(1-sin(θ))","0≤θ≤2*pi"),"24",
    "The polar speed is $3sqrt(2-2sin(θ))=6|sin(θ/2-pi/4)|$. Its sign inside the absolute value changes at π/2.",
    "With $u=θ/2-pi/4$, the integral becomes 12 times the integral of the absolute sine over a full period of its absolute value. That integral is 2.");
  add("polar-tangent","Polar tangents",8,"Find the Cartesian slope at the indicated angle.",model("r=2+cos(2θ)","θ=pi/4"),"0",
    "Differentiate $x=r*cos(θ)$ and $y=r*sin(θ)$. At π/4 the radius is 2 and its derivative is −2.",
    "The y derivative vanishes while the x derivative is $-2sqrt(2)$. Their ratio is zero.");
  add("cross-section","Volumes by cross-sections",8,"The base lies between these curves. Each cross-section perpendicular to the x-axis is an equilateral triangle whose side spans the base. Find the volume.",model("y=x^2","y=2-x^2"),"16*sqrt(3)/15",
    "The curves meet at $x=-1$ and $x=1$. The side length is $2-2x^2$, giving triangular area $sqrt(3)*(1-x^2)^2$.",
    "By evenness the volume is $2sqrt(3)*(1-2/3+1/5)$.");
  add("param-surface","Parametric surface area",9,"Revolve the arc about the x-axis. Find the surface area.",model("x=4t^3/3","y=t^2","0≤t≤1"),"pi/8*(2*(5^(5/2)-1)/5-2*(5^(3/2)-1)/3)",
    "The speed is $2t*sqrt(1+4t^2)$. Multiply by the circumference $2*pi*t^2$ and integrate over the parameter.",
    "With $u=1+4t^2$, use $t^3 dt=(u-1)du/32$. Integrate $pi*(u^(3/2)-u^(1/2))/8$ from 1 to 5.");
  add("reciprocal","Reciprocal substitutions",9,"Evaluate by pairing reciprocal arguments.",integral("(1+x^2)/(1+x^4)","1/2","2"),"sqrt(2)*arctan(3/(2*sqrt(2)))",
    "Divide numerator and denominator by the square of x. For $u=x-1/x$, the numerator becomes the derivative $1+1/x^2$ and the denominator becomes $u^2+2$.",
    "The limits are −3/2 and 3/2. Use evenness and the arctangent primitive.");
  add("gaussian","Gaussian moments",9,"Given that the integral of the Gaussian on the positive half-line is $sqrt(pi)/2$ for $e^(-x^2)$, evaluate the moment.",integral("x^4*e^(-4x^2)","0","\\infty"),"3*sqrt(pi)/256",
    "Set $u=2x$. This gives a factor of $1/32$ times the fourth moment of the unit Gaussian.",
    "Integration by parts, integrating the factor $u*e^(-u^2)$, reduces the fourth moment to 3/2 times the second, and the second to 1/2 times the zeroth. The boundary terms vanish.");
  add("hyperbolic","Hyperbolic substitution",9,"Use a hyperbolic substitution to evaluate the integral.",integral("x^2/sqrt(1+x^2)","0","sqrt(3)"),"sqrt(3)-ln(2+sqrt(3))/2",
    "Set x equal to the hyperbolic sine of t. Its derivative is the hyperbolic cosine, which cancels the radical. The upper limit becomes $ln(2+sqrt(3))$.",
    "The square of the hyperbolic sine is $(e^(2t)+e^(-2t)-2)/4$. Its primitive is $(e^(2t)-e^(-2t))/8-t/2$. Substituting both limits gives the value below.");
  add("cube-ratio",cheb,9,"Evaluate by rationalizing the binomial.",integral("x^3/(1+x^2)^(2/3)","0","sqrt(7)"),"33/8",
    "Set $u=(1+x^2)^(1/3)$, so $x^2=u^3-1$ and $2x dx=3u^2 du$. The limits become 1 and 2.",
    "Integrate $3*(u^3-1)/2$ between these limits to obtain $3*(15/4-1)/2$.");
  add("log-kernel","Rationalizing radicals",9,"Evaluate the improper integral.",integral("1/(sqrt(x)*(1+sqrt(x))*(2+sqrt(x)))","0","4"),"2*ln(3/2)",
    "Set $u=sqrt(x)$. The new limits are 0 and 2, and the integrand is $2/((u+1)*(u+2))$.",
    "Integrate $2/(u+1)-2/(u+2)$ to obtain $2ln((u+1)/(u+2))$. Take the difference of its endpoint values.");
  add("polar-offset","Polar conversion and area",9,"Convert the circle to polar form. Find the area inside both it and the unit disk.",model("x^2+y^2=2x"),"2*pi/3-sqrt(3)/2",
    "The given circle has polar radius $2cos(θ)$. It meets the unit circle at angles ±π/3. The overlap is symmetric about the x-axis.",
    "Integrate 1 from zero to π/3 and $4cos(θ)^2$ from π/3 to π/2. The factor of two from symmetry cancels the half in the polar area formula.");
  add("cheb-count",cheb,9,"For how many integers k from 0 through 11 does the displayed integrand have an elementary antiderivative on the positive axis?",model("x^k/(1+x^6)^(1/3)"),"4",
    "The outer power −1/3 is not an integer. Chebyshev’s theorem then requires either $(k+1)/6$ or $(k+1)/6-1/3$ to be an integer.",
    "The first condition gives 5 and 11. The second gives 1 and 7. The two lists have no common member.");
  add("factorial","Ratio test with factorials",9,"Find the radius of convergence about zero.",M.wrap('<munderover><mo>∑</mo><mrow><mi>n</mi><mo>=</mo><mn>1</mn></mrow><mo>∞</mo></munderover><mfrac><mrow><msup><mrow><mo>(</mo><mi>n</mi><mo>!</mo><mo>)</mo></mrow><mn>2</mn></msup><msup><mi>x</mi><mi>n</mi></msup></mrow><mrow><mo>(</mo><mn>2</mn><mi>n</mi><mo>)</mo><mo>!</mo></mrow></mfrac>'),"4",
    "The absolute ratio of successive terms is $|x|*(n+1)^2/((2n+2)*(2n+1))$. This approaches $|x|/4$.",
    "The series converges inside the radius and diverges outside it, giving radius 4.");
  add("alternating-error","Taylor approximation",8,"How many nonzero Maclaurin terms of arctan(1/2) suffice for the first time to put the alternating-series error bound below one ten-thousandth?",model("x=1/2"),"5",
    "After n terms the next magnitude is $(1/2)^(2n+1)/(2n+1)$. This decreases strictly, so two consecutive checks determine the least n.",
    "Four terms give a bound of $1/4608$, above the target. Five terms give $1/22528$, below it.");
  add("external-tangent","Tangents through a point",9,"Two distinct tangent lines to this parametric parabola pass through (0, −4). Find the product of their slopes.",model("x=t+1","y=t^2"),"-16",
    "At parameter t the slope is $2t$. Substituting the external point into the tangent line gives $-4=t^2-2t*(t+1)$.",
    "Thus the two parameters solve $t^2+2t-4=0$ and their product is −4. Multiplication of both slopes gives four times this value.");
  add("joint-test","Chebyshev binomial integrals",9,"Sum all integers k from 0 through 11 for which both integrands have elementary primitives.",model("x^k*(1+x^4)^(1/2)","x^k*(1+x^6)^(1/3)"),"28",
    "For the square root, the ratio or its sum with one half must be integral. This requires odd k.",
    "For the cube root, k must equal 5 or 3 modulo 6. The common values are 3, 5, 9 and 11.");
  add("inverse-bound","Chebyshev binomial integrals",9,"Find the positive upper bound b such that integrating the displayed function from zero to b gives one half.",model("x/(1+x^2)^(3/2)"),"sqrt(3)",
    "Set $u=1+x^2$. The endpoint difference is $1-1/sqrt(1+b^2)$.",
    "Equate this to one half. The square root equals 2, so the positive root is $sqrt(3)$.");
  add("log-moment","Advanced integration",9,"Evaluate the logarithmic moment.",integral("x^2*ln(x)^2","0","1"),"2/27",
    "Integrate by parts using the logarithm squared as the differentiated factor. The remaining integral has integrand $-2x^2*ln(x)/3$.",
    "Another integration by parts gives $2/9$ times the integral of $x^2$ on the unit interval. All boundary terms vanish.");
  add("reflection-pair","Advanced integration",9,"Evaluate by pairing reflected arguments.",integral("x*sin(x)/(1+cos(x)^2)","0","pi"),"pi^2/4",
    "Replace x by π minus x and add the two expressions. The linear factors sum to π and the sine and squared cosine are unchanged.",
    "In the remaining integral substitute $u=cos(x)$. The integral of $1/(1+u^2)$ from −1 to 1 is π/2. Multiply by π/2.");
  add("product-limit","Sequences and convergence tests",9,"Find the infinite product of the displayed factors starting at n = 2.",model("1-1/n^2"),"1/2",
    "Split each factor into $(n-1)/n$ and $(n+1)/n$. Through index k these products telescope separately to $1/k$ and $(k+1)/2$.",
    "Their product tends to one half.");
  add("reciprocal-recurrence","Sequences and convergence tests",9,"Start at one and iterate the map below. Find the limit of n times the nth iterate.",model("f(x)=x/(1+2x)"),"1/2",
    "Taking a reciprocal turns each iteration into addition of 2. After n iterations the reciprocal is $1+2n$.",
    "The requested sequence is $n/(1+2n)$, whose limit is one half.");
  add("ode-series","Power and Taylor series",9,"Find the coefficient of degree eight in the Maclaurin solution with initial value one.",model("y′=2x*y+x^3"),"1/16",
    "Matching the coefficients at degrees one and three gives quadratic coefficient 1 and quartic coefficient $3/4$.",
    "Matching degrees five and seven gives sixth-degree coefficient $2*(3/4)/6=1/4$ and eighth-degree coefficient $2*(1/4)/8=1/16$.");
  add("shifted-series","Power and Taylor series",9,"Find the coefficient of the fourth power of (x − 1) in the Taylor expansion about one.",model("f(x)=1/(x*(x+1))"),"31/32",
    "Split the function into $1/x-1/(x+1)$ and set $u=x-1$.",
    "The fourth-degree coefficients of $1/(1+u)$ and $1/(2+u)$ are 1 and $1/32$. Subtract.");
  add("cycloid-centroid","Parametric curves and solids",9,"Find the x-coordinate of the centroid of the uniform region between one arch and the x-axis.",model("x=t-sin(t)","y=1-cos(t)","0≤t≤2pi"),"pi",
    "Replacing t by $2pi-t$ preserves the height and replaces x by $2pi-x$.",
    "The vertical line through π bisects each pair of reflected area elements, so the centroid lies on that line.");
  add("travel-distance","Parametric curves and solids",9,"A particle moves along the x-axis. Find its total distance including reversals.",model("x=t^3-3t","-2≤t≤2"),"12",
    "The velocity $3t^2-3$ changes sign at −1 and 1. The endpoint and turning-point positions in order are −2, 2, −2 and 2.",
    "Add the three absolute displacements to get $4+4+4=12$.");
  add("rose-petal","Polar curves",9,"Find the area outside the unit disk and inside the petal centered on the positive x-axis.",model("r=2*cos(3θ)"),"pi/9+sqrt(3)/6",
    "The cap meets the unit circle at ±π/9. Symmetry cancels the one half in the polar area formula.",
    "Integrate $4*cos(3θ)^2-1=1+2cos(6θ)$ from zero to π/9. The endpoint contribution is $pi/9+sin(2pi/3)/3$.");
  add("spiral-sector","Polar curves",9,"Find the area between the first and second turns along rays from zero to π.",model("r=θ"),"3*pi^3",
    "On each ray the radii are θ and $θ+2pi$. Half the difference of squares is $2pi*θ+2pi^2$.",
    "Integrate from zero to π to obtain $pi^3+2pi^3$.");
  // MATH1560J lectures 13–14, HW 4.11, MidRC Part 2 and Final RC exercise 2.
  // Keep the original six IDs so saved runs and first clears remain valid.
  const odeIds=[];
  function ode(id,section,rank,equation,initial,answer,...work){
    const task=initial
      ? "Find $y(x)$ given $y(0)="+initial[0]+"$ and $y′(0)="+initial[1]+"$."
      : "Find the real general solution. Use "+M.renderODE("C_1")+" and "+M.renderODE("C_2")+" as independent constants.";
    const result=initial ? M.render(answer) : M.renderODE(answer);
    const [left,right]=equation.split("=");
    const prompt='<div class="ode-model">'+M.wrap(M.lessonBody(left)+"<mo>=</mo>")+model(right)+'</div>';
    odeIds.push(id);
    bank.push({id,section:"ODE · "+section,rank,task,prompt,
      answer,kind:initial?"expression":"ode",
      steps:[...work.map(line=>[line,""]),[initial?"The initial conditions give":"The real general solution is",result]]});
  }
  ode("final-mixed","Mixed forcing",10,"y″+6y′+13y=e^(-3x)*sin(2x)+cos(2x)",null,
    "e^(-3x)*(C_1*cos(2x)+C_2*sin(2x)-x*cos(2x)/4)+cos(2x)/25+4*sin(2x)/75",
    "The characteristic equation $(r+3)^2+4=0$ gives the real homogeneous part $e^(-3x)*(a*cos(2x)+b*sin(2x))$.",
    "For the first forcing term, set $y=e^(-3x)*u$. Then $u″+4u=sin(2x)$. Resonance requires a factor of $x$. Substituting $u=k*x*cos(2x)$ gives $-4k=1$.",
    "For the second term, substitute $f*cos(2x)+g*sin(2x)$. The coefficients satisfy $9f+12g=1$ and $9g-12f=0$, so $f=1/25$ and $g=4/75$. Add both particular solutions to the homogeneous part.");
  ode("resonance","Damped resonance",9,"y″+4y′+5y=e^(-2x)*sin(x)",[0,0],
    "e^(-2x)*(sin(x)-x*cos(x))/2",
    "The characteristic polynomial is $(r+2)^2+1$. Set $y=e^(-2x)*u$ to obtain $u″+u=sin(x)$. Both initial values for $u$ are zero.",
    "Since $sin(x)$ is a homogeneous solution, try $k*x*cos(x)$. Substitution gives $-2k=1$.",
    "Thus $u=a*cos(x)+b*sin(x)-x*cos(x)/2$. At zero the value is $a$ and the slope is $b-1/2$, giving $a=0$ and $b=1/2$. Restore the exponential.");
  ode("mixed-forcing","Undetermined coefficients",9,"y″+2y′+5y=3*cos(2x)+sin(2x)",null,
    "e^(-x)*(C_1*cos(2x)+C_2*sin(2x))+(13*sin(2x)-cos(2x))/17",
    "From $(r+1)^2+4=0$, the homogeneous part is $e^(-x)*(a*cos(2x)+b*sin(2x))$. The forcing lacks the exponential factor, so there is no resonance.",
    "Try $f*cos(2x)+g*sin(2x)$. Matching coefficients gives $f+4g=3$ and $g-4f=1$.",
    "Insert $g=1+4f$ into the first equation to get $17f=-1$. Thus $g=13/17$. Add this particular solution to the homogeneous part.");
  ode("repeated-root","Double resonance",9,"y″-4y′+4y=x*e^(2x)",null,
    "e^(2x)*(C_1+C_2*x+x^3/6)",
    "The characteristic equation $(r-2)^2=0$ has a double root. Its two homogeneous solutions are $e^(2x)$ and $x*e^(2x)$.",
    "Set $y=e^(2x)*u$. The left side reduces to $e^(2x)*u″$, so $u″=x$.",
    "Integrating twice gives $u′=x^2/2+b$ and $u=x^3/6+b*x+a$. Multiply by $e^(2x)$.");
  ode("dual-forcing","Superposition",9,"y″+y=cos(x)+cos(2x)",[0,0],
    "x*sin(x)/2+(cos(x)-cos(2x))/3",
    "The homogeneous basis is $cos(x)$ and $sin(x)$. For the resonant first term, substituting $a*x*sin(x)$ yields $2a*cos(x)$, hence $a=1/2$.",
    "The second term gives $-3b*cos(2x)=cos(2x)$ for the trial $b*cos(2x)$. Thus $b=-1/3$.",
    "The sum of the two particular solutions has value $-1/3$ and slope zero at the origin. Add $cos(x)/3$ to meet both conditions.");
  ode("terminal-position","Zero characteristic root",8,"y″+3y′=6*e^(-x)",[0,0],
    "2-3*e^(-x)+e^(-3x)",
    "Factoring $r*(r+3)=0$ gives the homogeneous part $a+b*e^(-3x)$, including the constant mode.",
    "For $k*e^(-x)$ the coefficient on the left is $-2k$. Thus $k=-3$.",
    "The value and slope at zero give $a+b-3=0$ and $-3b+3=0$. Hence $b=1$ and $a=2$.");
  ode("boundary-forcing","Constant forcing",8,"y″+y=2",[0,-2],
    "2-2*cos(x)-2*sin(x)",
    "The roots of $r^2+1=0$ give the basis $cos(x)$ and $sin(x)$. A constant trial gives the particular solution $2$.",
    "Write $y=2+a*cos(x)+b*sin(x)$. The first condition gives $2+a=0$. Since $y′=-a*sin(x)+b*cos(x)$, the second gives $b=-2$.");
  ode("hw-mixed","Mixed initial value problem",10,"y″+4y′+5y=e^(5x)+e^(-2x)*cos(x)",[1,2],
    "e^(-2x)*(49*cos(x)/50+193*sin(x)/50+x*sin(x)/2)+e^(5x)/50",
    "The characteristic polynomial $(r+2)^2+1$ has value $50$ at $r=5$. The first particular solution is $e^(5x)/50$.",
    "For the remaining equation, set $y=e^(-2x)*u$. Then $u″+u=cos(x)$, so $u=a*cos(x)+b*sin(x)+x*sin(x)/2$. The last term contributes $cos(x)$ after substitution.",
    "Restore the exponential and add the first particular solution. At zero, $a+1/50=1$ and $-2a+b+5/50=2$, giving $a=49/50$ and $b=193/50$.");
  ode("hw-double","Repeated root with initial data",8,"y″+4y′+4y=e^(-2x)",[1,2],
    "e^(-2x)*(1+4x+x^2/2)",
    "The characteristic equation $(r+2)^2=0$ suggests $y=e^(-2x)*u$. Substitution leaves $u″=1$.",
    "Integrate twice to get $u=a+b*x+x^2/2$. The original derivative is $y′=e^(-2x)*(u′-2u)$.",
    "The initial data give $a=1$ and $b-2a=2$, hence $b=4$.");
  ode("two-roots","Two resonant exponentials",9,"y″+y′-6y=5*e^(2x)+10*e^(-3x)",null,
    "(C_1+x)*e^(2x)+(C_2-2x)*e^(-3x)",
    "The characteristic equation factors as $(r-2)*(r+3)=0$. Both exponentials on the right are homogeneous solutions.",
    "Applying the left side to $x*e^(r*x)$ gives $e^(r*x)*((r^2+r-6)*x+2r+1)$. At a root only the factor $2r+1$ remains.",
    "That factor is $5$ at $r=2$ and $-5$ at $r=-3$. Divide the forcing coefficients by these factors to obtain $x*e^(2x)-2x*e^(-3x)$. Add both homogeneous modes.");
  ode("linear-exponential","Polynomial times exponential",10,"y″-y′-2y=(3x+2)*e^(2x)",null,
    "C_1*e^(-x)+e^(2x)*(C_2+x^2/2+x/3)",
    "The roots of $(r-2)*(r+1)=0$ are distinct. The factor $e^(2x)$ resonates once, so the polynomial trial needs an extra factor of $x$.",
    "With $y=e^(2x)*u$, the equation becomes $u″+3u′=3x+2$. For $u=a*x^2+b*x$ the left side is $6a*x+2a+3b$.",
    "Match $6a=3$ and $2a+3b=2$ to get $a=1/2$ and $b=1/3$. Restore the exponential and add the two homogeneous terms.");
  ode("trig-polynomial","Resonant polynomial forcing",10,"y″+4y=x*cos(2x)",null,
    "C_1*cos(2x)+C_2*sin(2x)+x^2*sin(2x)/8+x*cos(2x)/16",
    "The equation $r^2+4=0$ gives $cos(2x)$ and $sin(2x)$. To produce the linear factor on the right under resonance, start with $a*x^2*sin(2x)$.",
    "Differentiating twice and adding four times this trial gives $8a*x*cos(2x)+2a*sin(2x)$. Thus $a=1/8$.",
    "Cancel the unwanted sine by adding $b*x*cos(2x)$, which contributes $-4b*sin(2x)$. Solve $2a-4b=0$ for $b=1/16$ and add the homogeneous part.");
  ode("complex-shift","Exponential and trigonometric forcing",10,"y″-4y′+13y=e^(2x)*(cos(3x)+sin(x))",null,
    "e^(2x)*(C_1*cos(3x)+C_2*sin(3x)+x*sin(3x)/6+sin(x)/8)",
    "Complete the square to get $(r-2)^2+9=0$. Setting $y=e^(2x)*u$ gives $u″+9u=cos(3x)+sin(x)$.",
    "The homogeneous basis for $u$ is $cos(3x)$ and $sin(3x)$. The trial $a*x*sin(3x)$ gives $6a*cos(3x)$, so $a=1/6$.",
    "For the second term, $b*sin(x)$ gives $8b*sin(x)$, so $b=1/8$. Add all terms and multiply by $e^(2x)$.");
  ode("real-ivp","Distinct real roots",8,"y″+y′-6y=0",[1,0],
    "(2*e^(-3x)+3*e^(2x))/5",
    "Factoring $r^2+r-6=(r+3)*(r-2)$ gives $y=a*e^(-3x)+b*e^(2x)$.",
    "The value at zero gives $a+b=1$. Differentiating gives $y′=-3a*e^(-3x)+2b*e^(2x)$, so $-3a+2b=0$.",
    "Substitute $b=1-a$ to find $5a=2$, hence $a=2/5$ and $b=3/5$.");
  const topics=[
    {id:"binomials",name:"Chebyshev binomial integrals",ids:["integer-power","integer-ratio","integer-sum","cube-ratio","cheb-count","joint-test","inverse-bound"]},
    {id:"integrals",name:"Advanced integration",ids:["reciprocal","gaussian","hyperbolic","log-kernel","log-moment","reflection-pair"]},
    {id:"sequences",name:"Sequences and convergence tests",ids:["sequence-limit","iteration","log-tail","absolute","root","telescoping","product-limit","reciprocal-recurrence"]},
    {id:"expansions",name:"Power and Taylor series",ids:["radius","endpoints","series-sum","taylor","integrated-series","factorial","alternating-error","ode-series","shifted-series"]},
    {id:"odes",name:"ODE · Second-order linear equations",ids:odeIds},
    {id:"parametric",name:"Parametric curves and solids",ids:["loop","second","cross-section","param-surface","external-tangent","cycloid-centroid","travel-distance"]},
    {id:"polar",name:"Polar curves",ids:["polar-lens","polar-length","polar-tangent","polar-offset","rose-petal","spiral-sector"]}
  ];
  function deck(topic){
    const pool=topic.ids.slice(),ids=[];
    while(ids.length<size) ids.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    return ids;
  }
  return {phase,bank,topics,deck,size,gems,gain,loss,firstBonus:300,opens,ends};
})();
