function addMixedPractice(bank){
  function add(section,family,rank,task,answer,solution,challengeOnly=false){
    bank.push({section,id:section+"/"+family,rank,task,answer,challengeOnly,kind:"scalar",
      steps:[[solution,Formula.render(answer)]]});
  }
  add("0.2","folded-wave",7,
    "Find the area under $abs(sin(x)+cos(x))$ from zero to π.","2*sqrt(2)",
    "The sum changes sign at $3pi/4$. Its primitive is $sin(x)-cos(x)$. The first arc contributes $sqrt(2)+1$ and the reflected last arc contributes $sqrt(2)-1$.",true);
  add("0.3","triple-tone",8,
    "Integrate $sin(2x)*sin(3x)*cos(x)$ from zero to π.","pi/4",
    "The first two factors give half the difference of $cos(x)$ and $cos(5x)$. The mixed cosine product integrates to zero by product-to-sum. Half the integral of the squared cosine gives π/4.",true);
  add("1.2","moving-window",9,
    "F is the integral of $ln(1+t^2)$ from x to $x^2$. Find $F″(1)$.","2*ln(2)+3",
    "The endpoint rule gives $F′(x)=2x*ln(1+x^4)-ln(1+x^2)$. Differentiate again. At one the three terms contribute $2ln(2)$, 4 and −1.",true);
  add("1.5","recover-weight",9,
    "For every positive x, the integral of $t*f(t)$ from 1 to x equals $x^2*ln(x)$. Find the integral of f from 1 to e.","e+1",
    "Differentiate to get $x*f(x)=2x*ln(x)+x$. Divide by x and use the primitive $2x*ln(x)-x$. Its endpoint values are e and −1.",true);
  add("2.1","mesh-bias",8,
    "On the unit interval, let M be the n-panel midpoint sum for $x^2$. Find the limit of $n^2$ times the difference between one third and M as n grows.","1/12",
    "On a panel of width h centered at c, integrate $(c+u)^2$ over symmetric limits. The odd term cancels and the midpoint error is $h^3/12$. Sum over n panels with $h=1/n$.",true);
  add("2.3","log-product",9,
    "Take the product of $e^((k/n)*ln(1+k/n)/n)$ over k from 1 to n. Find its limit.","e^(1/4)",
    "The logarithm is a Riemann sum for $x*ln(1+x)$ on the unit interval. Integration by parts gives $ln(2)/2$ minus half the integral of $x^2/(1+x)$. Divide to obtain $x-1+1/(1+x)$, whose integral is $ln(2)-1/2$. Exponentiate.",true);
  add("3.2","log-layers",8,
    "Evaluate the integral of $ln(ln(x))/(x*ln(x))$ from e to $e^(e^2)$.","2",
    "Set $u=ln(x)$ and then $v=ln(u)$. The limits for v are zero and two, and the transformed integral is that of v.",true);
  add("3.3","turning-map",9,
    "Integrate $abs(2x-2)*e^(x^2-2x)$ from zero to three.","1+e^3-2/e",
    "Set $u=x^2-2x$. The absolute derivative requires splitting at the turning point 1. Integrate the exponential over u from −1 to 0 for the first piece and from −1 to 3 for the second.",true);
  add("4.1","radical-moment",9,
    "Integrate $x^4/sqrt(4-x^2)$ from zero to two.","3*pi",
    "Set $x=2sin(t)$, giving $16sin(t)^4$ from zero to π/2. Twice applying the half-angle formula gives $sin(t)^4=(3-4cos(2t)+cos(4t))/8$. Only the constant survives.",true);
  add("4.2","tangent-moment",9,
    "Integrate $x^2/(1+x^2)^3$ from zero to infinity.","pi/16",
    "Set $x=tan(t)$. The transformed product is $sin(t)^2*cos(t)^2=(1-cos(4t))/8$. Evaluate from zero to the limiting angle π/2.",true);
  add("5.2","third-log",9,
    "Integrate $x*ln(x)^3$ from zero to one.","-3/8",
    "For an integer k above zero, integration by parts lowers the log power by one and multiplies the integral by $-k/2$. The boundary terms vanish. Apply this for 3, 2 and 1, then multiply by the base integral $1/2$.",true);
  add("5.3","cyclic-moment",9,
    "Evaluate the integral of $x*e^x*cos(x)$ from zero to π.","-(pi*e^pi)/2",
    "A primitive of the exponential cosine is $e^x*(sin(x)+cos(x))/2$. Integrate by parts with the derivative on x. The remainder has primitive $e^x*sin(x)/2$, which vanishes at both endpoints.",true);
  add("6.1","even-powers",9,
    "Integrate $sin(x)^4*cos(x)^2$ from zero to π/2.","pi/32",
    "Write the integrand as the fourth sine power minus the sixth. By integration by parts, the integral of an even sine power k on this interval is $(k-1)/k$ times that for power k−2. The fourth and sixth integrals are $3pi/16$ and $5pi/32$.",true);
  add("6.2","sec-fifth",9,
    "Integrate $sec(x)^5$ from zero to π/4.","7*sqrt(2)/8+3*ln(1+sqrt(2))/8",
    "Integrating by parts with $dv=sec(x)^2 dx$ reduces the fifth-power integral to the endpoint term $sec(x)^3*tan(x)/4$ plus three quarters of the cubic integral. The cubic integral is $(sqrt(2)+ln(1+sqrt(2)))/2$. Combine terms.",true);
  add("7.3","two-double-poles",9,
    "Integrate $1/(x^2*(x+1)^2)$ from 1 to 2.","2/3+2*ln(3/4)",
    "Decompose into $1/x^2+1/(x+1)^2-2/x+2/(x+1)$. The reciprocal squares contribute $1/2+1/6$. The logarithms contribute $2ln(3/4)$.",true);
  add("7.1","conjugate-quadratics",9,
    "Integrate $(1+x^2)/(1+x^4)$ from zero to one.","pi/(2*sqrt(2))",
    "For positive x set $u=x-1/x$. Division by $x^2$ transforms the integral to that of $1/(u^2+2)$ from negative infinity to zero. Evaluate the arctangent at both limits.",true);
  add("8.1","half-angle-square",9,
    "Integrate $1/(1+sin(x))^2$ from zero to π/2.","2/3",
    "With $u=tan(x/2)$ the integrand becomes $2*(1+u^2)/(1+u)^4$ on the unit interval. Shift to $v=1+u$. A primitive is $-2/v+2/v^2-4/(3v^3)$. Subtract its values at one and two.",true);
  add("8.3","weighted-reflection",10,
    "Evaluate the integral of $x/(sin(x/2)+cos(x/2))^2$ from zero to π.","pi",
    "Reflection about π/2 swaps the sine and cosine. Adding the reflected integral replaces x by π. The unweighted integrand equals $1/(1+sin(x))$. The half-angle substitution transforms it to $2/(1+u)^2$ from zero to infinity, with integral 2. Multiply by π/2.",true);
  add("9.2","two-singularities",9,
    "Integrate $1/sqrt(x*(1-x))$ from zero to one.","pi",
    "Split at one half before taking either endpoint limit. Set $x=sin(t)^2$ on each piece. The transformed integrand is 2, and the intervals meet at π/4. Both pieces converge and together span zero to π/2.",true);
  add("9.4","critical-log",10,
    "How many integers k from −3 through 6 make the integral of $1/(x*ln(x)^k)$ from 1 to e plus the integral of $1/(x*ln(x)^(k+3))$ from e to infinity converge?","2",
    "Put $u=ln(x)$ in both integrals. The condition at zero is $k<1$, and at infinity it is $k+3>1$. Their intersection contains −1 and 0.",true);
  add("10.2","nested-parts",9,
    "Integrate $x^3*arctan(x^2)$ from zero to one.","pi/8-1/4",
    "Set $u=x^2$. The result is half the integral of $u*arctan(u)$. By parts this is $pi/16$ minus one quarter of the integral of $u^2/(1+u^2)$. The latter integral is $1-pi/4$.",true);
  add("10.3","tail-cancellation",10,
    "Evaluate the integral of $1/(x*(1+x))-1/(x*(1+2x))$ from zero to infinity.","ln(2)",
    "Combine the fractions before taking limits. The difference equals $1/((1+x)*(1+2x))$. A primitive is $ln(1+2x)-ln(1+x)$. Its endpoint values are ln(2) and zero.",true);
  add("11.3","split-washers",9,
    "Rotate the region between $y=x^2$ and $y=4$ for $0≤x≤2$ about $y=1$. Find the volume.","(18-38/15)*pi",
    "For $0≤x≤1$ the slice crosses the axis and gives a disk of radius 3. From 1 to 2 subtract the hole of radius $x^2-1$. The volume divided by π is 18 minus the integral of $(x^2-1)^2$ from 1 to 2. Evaluate $x^5/5-2x^3/3+x$ at the endpoints.",true);
  add("11.5","parametric-shell-area",10,
    "Revolve $x=t^2$, $y=2t^3/3$ about the y-axis for $0≤t≤1$. Find the surface area.","2*pi*(2^(5/2)/5-2^(3/2)/3+2/15)*2",
    "The speed is $2t*sqrt(1+t^2)$. Multiplying by $2pi*t^2$ and setting $u=1+t^2$ gives $2pi$ times the integral of $u^(3/2)-u^(1/2)$ from 1 to 2. Evaluate the power primitives.",true);
  add("0.1","initial-value",2,
    "Find F(2) given $F′(x)=3x^2-2$ and $F(0)=4$.","8",
    "Integrating gives $F(x)=x^3-2x+C$. The initial value gives $C=4$. Substitute 2.");
  add("0.2","identity-average",4,
    "Find the average of $(sin(x)+cos(x))^2$ on $0≤x≤pi/2$.","1+2/pi",
    "Expand the square to $1+sin(2x)$. Its integral is $pi/2+1$. Divide by the interval length.");
  add("0.3","frequency-isolation",5,
    "Find the integral of $(cos(3x)+2cos(5x))*cos(5x)$ from zero to π.","pi",
    "The mixed product becomes half the sum of cosines of frequencies 2 and 8. Both integrate to zero. The remaining term is $1+cos(10x)$ and contributes π.");
  add("0.4","quarter-disk-moment",6,
    "Evaluate the integral of $x^2/sqrt(9-x^2)$ from zero to three.","9*pi/4",
    "Set $x=3sin(t)$. Up to the limiting endpoint π/2 the integrand with its differential becomes $9sin(t)^2 dt$. Its integral is $9pi/4$ by the half-angle identity.");
  add("0.5","complete-square-area",5,
    "Evaluate the integral of $1/(x^2-4x+8)$ from zero to four.","pi/4",
    "Complete the square to get $(x-2)^2+4$. Set $u=(x-2)/2$. The integral is half the change in arctangent from −1 to 1.");
  add("1.1","net-change",4,
    "A tank contains 10 units at time zero. Its net inflow is $3t^2-6t$ units per hour. Find the amount after three hours.","10",
    "The change is the endpoint difference of $t^3-3t^2$. Both endpoints give zero, so add zero to the initial amount.");
  add("1.2","second-chain",6,
    "Let F be the integral of $e^(t^2)$ from zero to $sin(x)$. Find $F″(0)$.","0",
    "The first derivative is $e^(sin(x)^2)*cos(x)$. Differentiating gives two terms, each containing $sin(x)$, so both vanish at zero.");
  add("1.3","integral-cancellation",7,
    "Divide the integral of $cos(t)-1$ from zero to x by $x^3$. Find the limit at zero.","-1/6",
    "The integral equals $sin(x)-x$. Three applications of L’Hôpital’s rule leave $-cos(x)/6$ at zero.");
  add("1.4","global-maximum",6,
    "F is the integral of $(t-1)*(t-3)$ from zero to x. Find its maximum value on $0≤x≤3$.","4/3",
    "The derivative is positive up to 1 and negative from 1 to 3. Evaluate the primitive $x^3/3-2x^2+3x$ at the maximum point 1.");
  add("1.5","recover-kink",6,
    "A continuous function F has derivative −2 for x below 1 and derivative $2x$ above 1. Given $F(3)=10$, find $F(-1)$.","6",
    "Working backward from 3 to 1 subtracts $9-1=8$, giving $F(1)=2$. Moving two units left at slope −2 adds 4.");
  add("2.1","midpoint-error",7,
    "For $f(x)=x^2$ on the unit interval, find the smallest number of equal panels whose midpoint sum has error at most $1/1200$.","10",
    "On a panel centered at c with width h, integrating $(c+u)^2$ gives $c^2*h+h^3/12$. Summing n errors with $h=1/n$ gives $1/(12n^2)$. Thus $n^2≥100$.");
  add("2.2","telescoping-mesh",7,
    "Find the limit as n grows of the sum from k = 1 through n of $n/((n+k-1)*(n+k))$.","1/2",
    "Each summand is $n*(1/(n+k-1)-1/(n+k))$. Interior terms cancel. Even before taking the limit the sum equals $n*(1/n-1/(2n))$.");
  add("2.3","nonuniform-mesh",7,
    "Partition the unit interval at $(k/n)^2$ for k from zero to n. Find the limit of the right-endpoint sums for $f(x)=sqrt(x)$.","2/3",
    "The largest width is $(2n-1)/n^2$, which tends to zero. Continuity gives the integral of the square root on the unit interval, equal to $2/3$.");
  add("3.1","absolute-substitution",6,
    "Evaluate the integral of $2x*abs(x^2-1)$ from zero to two.","5",
    "Set $u=x^2-1$. Split at zero on the transformed interval from −1 to 3. The two triangle areas are $1/2$ and $9/2$.");
  add("3.2","nested-log-bounds",7,
    "Find the positive b for which the integral of $1/(x*ln(x))$ from e to b equals 1.","e^e",
    "Set $u=ln(x)$. The endpoint equation is $ln(ln(b))=1$. Exponentiating twice gives the upper bound.");
  add("3.3","decreasing-map",6,
    "Evaluate the integral of $sin(x)/(2+cos(x))^2$ from zero to π.","2/3",
    "Set $u=2+cos(x)$. The minus sign reverses bounds 3 and 1. Integrate $1/u^2$ from 1 to 3.");
  add("4.1","circular-segment",7,
    "Find the area between $y=sqrt(4-x^2)$ and $y=1$ above the line and inside the upper semicircle.","4*pi/3-sqrt(3)",
    "The intersections have x-coordinates ±√3. Set $x=2sin(t)$ in the integral of the semicircle height; the bounds are ±π/3. Integrating $4cos(t)^2$ gives $4pi/3+sqrt(3)$. Subtract the rectangle of width $2sqrt(3)$.");
  add("4.2","rational-angle",7,
    "Evaluate the integral of $x^2/(1+x^2)^2$ from zero to one.","pi/8-1/4",
    "Set $x=tan(t)$. The transformed integrand is $sin(t)^2$ from zero to π/4. Evaluate $t/2-sin(2t)/4$ at the endpoints.");
  add("4.3","shifted-secant",8,
    "Evaluate the integral of $sqrt((x-1)^2-4)/(x-1)$ from 3 to 5.","2*sqrt(3)-2*pi/3",
    "Set $x-1=2sec(t)$. The integral becomes that of $2tan(t)^2$ from zero to π/3. Use the primitive $2tan(t)-2t$.");
  add("5.1","inverse-area",6,
    "Evaluate the integral of $arcsin(x)$ from zero to one.","pi/2-1",
    "Integrate by parts with the derivative on the inverse sine. The remaining integral of $x/sqrt(1-x^2)$ is 1. Subtract it from the boundary term π/2.");
  add("5.2","log-square",8,
    "Evaluate the integral of $ln(x)^2$ from 1 to e.","e-2",
    "Integration by parts gives $x*ln(x)^2$ minus twice the integral of $ln(x)$. Use $x*ln(x)-x$ for the latter; its change from 1 to e is 1.");
  add("5.3","moment-recurrence",8,
    "Evaluate the integral of $x^3*cos(x)$ from zero to π.","12-3*pi^2",
    "The sine boundary term vanishes, leaving −3 times the integral of $x^2*sin(x)$. Another integration by parts gives π squared plus twice the integral of $x*cos(x)$. That last integral equals −2, giving the result.");
  add("6.1","quartic-harmonic",7,
    "Evaluate the integral of $(sin(x)^2-cos(x)^2)^2$ from zero to π/4.","pi/8",
    "The inner difference is $-cos(2x)$. Its square is $(1+cos(4x))/2$. The oscillatory term integrates to zero.");
  add("6.2","secant-reduction",8,
    "Evaluate the integral of $tan(x)^4$ from zero to π/4.","pi/4-2/3",
    "Rewrite the fourth power as $tan(x)^2*sec(x)^2-tan(x)^2$. The first term integrates to $tan(x)^3/3$. The second integrates to $tan(x)-x$. Substitute the endpoints.");
  add("6.3","triple-resonance",8,
    "Evaluate the integral of $cos(x)*cos(2x)*cos(3x)$ from zero to π.","pi/4",
    "Pair the first two cosines to get half the sum of $cos(x)$ and $cos(3x)$. The mixed product integrates to zero. The remaining squared cosine contributes half of π/2.");
  add("7.1","quadratic-split",7,
    "Integrate $(x+2)/(x^2+2x+5)$ from −1 to 1.","ln(2)/2+pi/8",
    "Split the numerator into $x+1$ and 1. The first integral gives half the logarithm of the endpoint ratio $8/4$. Completing the square in the second gives half the change of $arctan((x+1)/2)$.");
  add("7.2","division-average",7,
    "Find the average of $(x^3+1)/(x+1)$ on $0≤x≤3$.","5/2",
    "Divide to obtain $x^2-x+1$. Its integral from zero to three is $9-9/2+3$. Divide by the interval length 3.");
  add("7.3","double-pole",8,
    "Integrate $1/(x*(x+1)^2)$ from 1 to 2.","ln(4/3)-1/6",
    "The decomposition is $1/x-1/(x+1)-1/(x+1)^2$. Evaluate $ln(x)-ln(x+1)+1/(x+1)$ at the endpoints.");
  add("8.1","half-angle-definite",8,
    "Integrate $1/(2+sin(x))$ from zero to π.","2*pi/(3*sqrt(3))",
    "Set $t=tan(x/2)$. The transformed expression is $1/(t^2+t+1)$ on the positive half-line. Completing the square gives the primitive $2arctan((2t+1)/sqrt(3))/sqrt(3)$. Subtract the lower angle π/6 from π/2.");
  add("8.2","elementary-pair",9,
    "For how many integers k from zero through five do both $x^k*sqrt(1+x^4)$ and $x^k*(1+x^3)^(1/3)$ have elementary primitives?","2",
    "The square root condition allows odd k. The cube root requires either $(k+1)/3$ or $(k+2)/3$ to be integral. Among 1, 3 and 5 only 1 and 5 pass.");
  add("8.3","reflection-log",8,
    "Integrate $ln(x)/(x*(1+ln(x)^2))$ from $1/e$ to e.","0",
    "Put $u=ln(x)$. The interval becomes symmetric from −1 to 1, and the transformed integrand $u/(1+u^2)$ is odd.");
  add("9.1","exponential-tail",8,
    "Find the positive b such that the integral of $x*e^(-x^2)$ from b to infinity equals $1/(2e^4)$.","2",
    "The tail is $e^(-b^2)/2$ by substitution. Equality requires $b^2=4$. Take the positive root.");
  add("9.2","removable-hole",7,
    "Evaluate the improper integral of $(x^2-1)/(x-1)$ from zero to two.","4",
    "Away from 1 the integrand is $x+1$. Split at 1 and take the one-sided limits. The two integrals are $3/2$ and $5/2$.");
  add("9.3","two-end-test",9,
    "For how many integers k from −2 through 6 does the integral of $x^k/(1+x)^5$ over the positive half-line converge?","4",
    "At zero convergence requires $k>-1$. At infinity it requires $k-5<-1$. The integers satisfying both are 0, 1, 2 and 3.");
  add("9.4","cancelled-leading",9,
    "Find the largest integer k for which the integral of $x^k*(1-cos(1/x))$ from 1 to infinity converges.","0",
    "Since $(1-cos(u))/u^2$ tends to one half at zero, the integrand is asymptotic to $x^(k-2)/2$. The power test requires $k<1$.");
  add("10.1","hidden-log",8,
    "Evaluate the integral of $(1+1/x)/(x+ln(x))$ from 1 to e.","ln(e+1)",
    "The denominator is positive on the interval and its derivative is the numerator. Integrate its logarithmic derivative and subtract $ln(1)$.");
  add("10.2","substitute-parts",8,
    "Integrate $x^3*ln(1+x^2)$ from zero to one.","1/8",
    "Put $u=x^2$ to obtain half the integral of $u*ln(1+u)$. By parts this is $ln(2)/4$ minus one quarter of the integral of $u^2/(1+u)$. Divide to get $u-1+1/(1+u)$; its integral is $ln(2)-1/2$.");
  add("10.3","logistic-tail",9,
    "Integrate $x*e^x/(1+e^x)^2$ over the positive half-line.","ln(2)",
    "Integrate by parts using $-1/(1+e^x)$ as the primitive of the exponential factor. The endpoint product vanishes. In the remaining integral set $u=e^(-x)$ to integrate $1/(1+u)$ from zero to one.");
  add("11.1","loop-area",8,
    "Find the area enclosed by the loop $x=t^2$, $y=t^3-t$.","8/15",
    "The loop closes at parameters ±1. Above each x between zero and one the branch separation is $2sqrt(x)*(1-x)$. Integrate this height to get $4/3-4/5$.");
  add("11.2","unsigned-area",7,
    "Find the total area between $y=x^3$ and $y=x$ from −1 to 1.","1/2",
    "The curves exchange order at zero. Symmetry gives twice the integral of $x-x^3$ from zero to one, or $2*(1/2-1/4)$.");
  add("11.3","shifted-shell",8,
    "Rotate the region under $y=x*(2-x)$ from zero to two about the vertical line $x=-1$. Find its volume.","16*pi/3",
    "Use shells of radius $x+1$ and height $2x-x^2$. Their product is $-x^3+x^2+2x$. Integrate from zero to two and multiply by $2pi$.");
  add("11.4","inverse-length",8,
    "The arc of $y=ln(cos(x))$ from zero to b has length $ln(3)$, where $0<b<pi/2$. Find $sin(b)$.","4/5",
    "The speed is $sec(x)$, so $sec(b)+tan(b)=3$. Its reciprocal is $sec(b)-tan(b)=1/3$. Adding and subtracting gives secant 5/3 and tangent 4/3. Their quotient gives the sine.");
  add("11.5","cone-frustum",7,
    "Rotate the line segment joining (0, 1) and (4, 4) about the x-axis. Find the lateral surface area.","25*pi",
    "The slope is $3/4$ and the arc length factor is $5/4$. The average radius is $5/2$ over a horizontal width of 4. Multiply the resulting radius integral by $2pi*(5/4)$.");
}
