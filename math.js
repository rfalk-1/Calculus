/* A restricted LaTeX grammar shared by typesetting and answer checking. */
const Formula = (() => {
  const names = new Set("sin cos tan cot sec csc asin acos atan arcsin arccos arctan ln log exp abs sqrt frac dfrac tfrac pi e x C".split(" "));
  const aliases = {asin:"arcsin", acos:"arccos", atan:"arctan", log:"ln", dfrac:"frac", tfrac:"frac"};
  const inverse = {sin:"arcsin", cos:"arccos", tan:"arctan"};
  // Symbols used only by authored lesson text, outside the answer grammar.
  const lessonSymbol=/^(?:[abcfFghknrtuvyOθ∞][′″‴]?|d[xutvθ])$/;
  function parse(source,lesson=false,ode=false) {
    if (source.length > 350) throw Error("Length");
    if(ode) source=source.replace(/([xe])([Cc])(?=_?[12]|_\{[12]\})/g,"$1 $2");
    const input = source.trim().replace(/^\$(.*)\$$/,"$1").replace(/\\(?:left|right)(?![a-z])/g,"")
      .replace(/\\(?:cdot|times)(?![a-zA-Z])|[×·⋅]/g,"*").replace(/\\(?:lvert|rvert|vert)\b/g,"|")
      .replace(/\\(?:mathrm|operatorname)\{(C|e|sin|cos|tan|cot|sec|csc|arcsin|arctan|ln|exp|abs)\}/g," $1 ")
      .replace(/\\[,;! ]|\\(?:quad|qquad)\b/g," ").replace(/−/g,"-").replace(/π/g,"\\pi");
    const tokens = [];
    const lex = /\s+|\\[a-zA-Z]+|[a-zA-Zθ]+[′″‴]?|∞|\d+(?:\.\d*)?|\.\d+|[-+*/^(){}|]/gy;
    const parameter=/[Cc](?:_\{([12])\}|_?([12]))(?!\d)/y;
    for (let i=0; i<input.length;) {
      if(ode){
        parameter.lastIndex=i;
        const p=parameter.exec(input);
        if(p){tokens.push("C"+(p[1]||p[2]));i=parameter.lastIndex;continue}
      }
      lex.lastIndex=i;
      const match=lex.exec(input);
      if (!match) throw Error("Token");
      let s=match[0].replace(/^\\/,"");
      if (/^[a-z]+$/i.test(s) && !names.has(s) && !(lesson && lessonSymbol.test(s))) {
        // Juxtaposed single-letter variables, e.g. Cx.
        if (/^[xeC]+$/.test(s)) tokens.push(...s);
        else throw Error("Name");
      } else if (s.trim()) tokens.push(aliases[s] || s);
      i=lex.lastIndex;
    }
    let i=0;
    const op=(type,...args)=>[type,...args];
    const peek=()=>tokens[i];
    const eat=(s)=>{if(peek()===s){i++;return true}return false};
    function group(close, stopBar) {
      const v=sum(stopBar);
      if (!eat(close)) throw Error("Group");
      return v;
    }
    function arg() {
      if(eat("{")) return group("}",false);
      if(eat("(")) return group(")",false);
      // TeX consumes one character for an unbraced fraction argument.
      if(/^\d{2,}$/.test(peek() || "")) {
        const n=peek(); tokens[i]=n.slice(1); return op("num",Number(n[0]));
      }
      return atom(false);
    }
    function atom(stopBar) {
      if(eat("{")) return group("}",false);
      if(eat("(")) return group(")",false);
      if(eat("|")) return op("abs",group("|",true));
      const t=tokens[i++];
      if(ode && (t==="C1" || t==="C2")) return op("parameter",Number(t[1]));
      if(ode && t==="C") throw Error("Use C_1 or C_2");
      if(t==="x" || t==="C" || t==="pi" || t==="e") return op(t);
      if(lesson && t && lessonSymbol.test(t)){
        if(/^[fFgOhy]/.test(t) && peek()==="(") return op("call",t,arg());
        return op("symbol",t);
      }
      if(t && /^(?:\d|\.)/.test(t)) return op("num",Number(t));
      if(t==="frac") return op("/",arg(),arg());
      if(t==="sqrt") return op("sqrt",arg());
      if(!names.has(t)) throw Error("Term");
      const exponent=eat("^") ? (peek()==="{" ? arg() : signedExponent()) : null;
      let value;
      if(peek()==="(" || peek()==="{") value=arg();
      else if(peek()==="|") value=atom(stopBar);
      else value=power(stopBar);
      if(exponent && inverse[t] && constantValue(exponent)===-1) return op(inverse[t],value);
      return exponent ? op("^",op(t,value),exponent) : op(t,value);
    }
    function signedExponent(){
      if(eat("-")) return op("neg",arg());
      eat("+"); return arg();
    }
    function power(stopBar){
      const a=atom(stopBar);
      return eat("^") ? op("^",a,unary(stopBar)) : a;
    }
    function unary(stopBar){
      if(eat("-")) return op("neg",unary(stopBar));
      if(eat("+")) return unary(stopBar);
      return power(stopBar);
    }
    function product(stopBar){
      let a=unary(stopBar);
      while(peek() && !["+", "-", ")", "}"].includes(peek()) && !(stopBar && peek()==="|")){
        const operation=eat("/") ? "/" : (eat("*"),"*");
        a=op(operation,a,unary(stopBar));
      }
      return a;
    }
    function sum(stopBar){
      let a=product(stopBar);
      while(peek()==="+" || peek()==="-") a=op(tokens[i++],a,product(stopBar));
      return a;
    }
    const tree=sum(false);
    if(i!==tokens.length) throw Error("Trailing input");
    return tree;
  }
  // Forward-mode differentiation computes value and slope in one pass.
  function dual(n,x,c=0){
    const [k,a,b]=n;
    if(k==="num") return [a,0];
    if(k==="x") return [x,1];
    if(k==="C") return [c,0];
    if(k==="parameter") return [c[a-1],0];
    if(k==="pi") return [Math.PI,0];
    if(k==="e") return [Math.E,0];
    const [u,du]=dual(a,x,c);
    if(b){
      const [v,dv]=dual(b,x,c);
      if(k==="+") return [u+v,du+dv];
      if(k==="-") return [u-v,du-dv];
      if(k==="*") return [u*v,du*v+u*dv];
      if(k==="/") return [u/v,(du*v-u*dv)/(v*v)];
      const y=u**v;
      return [y,dv===0 ? (v===0 ? 0 : v*u**(v-1)*du) : y*(dv*Math.log(u)+v*du/u)];
    }
    const trig=Math;
    switch(k){
      case "neg": return [-u,-du];
      case "abs": return [Math.abs(u),Math.sign(u)*du];
      case "sqrt": return [Math.sqrt(u),du/(2*Math.sqrt(u))];
      case "ln": return [Math.log(u),du/u];
      case "exp": return [Math.exp(u),Math.exp(u)*du];
      case "sin": return [trig.sin(u),trig.cos(u)*du];
      case "cos": return [trig.cos(u),-trig.sin(u)*du];
      case "tan": return [trig.tan(u),du/trig.cos(u)**2];
      case "cot": return [1/trig.tan(u),-du/trig.sin(u)**2];
      case "sec": return [1/trig.cos(u),du*trig.tan(u)/trig.cos(u)];
      case "csc": return [1/trig.sin(u),-du/(trig.tan(u)*trig.sin(u))];
      case "arctan": return [trig.atan(u),du/(1+u*u)];
      case "arcsin": return [trig.asin(u),du/Math.sqrt(1-u*u)];
      case "arccos": return [trig.acos(u),-du/Math.sqrt(1-u*u)];
    }
    throw Error("Function");
  }
  function contains(n,k){return n[0]===k || n.slice(1).some(v=>Array.isArray(v) && contains(v,k))}
  function constantValue(n){return contains(n,"x") || contains(n,"C") ? NaN : dual(n,0)[0]}
  // C may be added, subtracted, or scaled by a nonzero numeric constant.
  function cCoefficient(n){
    if(!contains(n,"C")) return 0;
    const [k,a,b]=n;
    if(k==="C") return 1;
    if(k==="neg") return -cCoefficient(a);
    if(k==="+") return cCoefficient(a)+cCoefficient(b);
    if(k==="-") return cCoefficient(a)-cCoefficient(b);
    if(k==="/") return cCoefficient(a)/constantValue(b);
    if(k==="*") return contains(a,"C") ? cCoefficient(a)*constantValue(b) : constantValue(a)*cCoefficient(b);
    return NaN;
  }
  function correct(answer,integrand){
    try{
      const tree=parse(answer), reference=parse(integrand), c=cCoefficient(tree);
      if(!Number.isFinite(c) || c===0) return false;
      // Probe both signs and multiple trig branches; skip outside the question's domain.
      const probes=[-6.43,-4.78,-3.11,-2.37,-1.34,-.97,-.69,-.33,-.079,0,.081,.31,.67,.96,1.31,2.45,3.18,4.65,6.31];
      for(let i=0;i<10;i++) probes.push((Math.random()-.5)*(i%2 ? 2 : 12));
      return probes.every(x=>{
        const expected=dual(reference,x)[0];
        if(!Number.isFinite(expected) || Math.abs(expected)>1e10) return true;
        const [value,slope]=dual(tree,x);
        return Number.isFinite(value) && Number.isFinite(slope) && Math.abs(slope-expected)<=1e-9*Math.max(1,Math.abs(expected));
      });
    }catch{return false}
  }
  const fence=s=>"<mrow><mo>(</mo>"+s+"<mo>)</mo></mrow>";
  const prec={"+":1,"-":1,"*":2,neg:3,"^":4};
  const powerOnName=new Set(["sin","cos","tan","cot","sec","csc","ln"]);
  function functionMarkup(name,arg,exponent){
    let label="<mi mathvariant='normal'>"+name+"</mi>";
    if(exponent) label="<msup>"+label+markup(exponent)+"</msup>";
    return "<mrow>"+label+"<mo>⁡</mo>"+(arg[0]==="abs"?markup(arg):fence(markup(arg)))+"</mrow>";
  }
  function productSign(right){
    // A power starts visually with its base. A stacked fraction can read as a mixed number.
    const leading=right[0]==="^" ? right[1][0] : right[0];
    return ["num","/","*","neg"].includes(leading) ? "⋅" : "⁢";
  }
  function markup(n,outer=0){
    const [k,a,b]=n;
    if(k==="parameter") return "<msub><mi>C</mi><mn>"+a+"</mn></msub>";
    if(k==="symbol" || k==="call"){
      if(a.startsWith("d")) return "<mrow><mi mathvariant='normal'>d</mi><mi>"+a[1]+"</mi></mrow>";
      const base="<mi>"+a[0]+"</mi>";
      const name=a.length===1 ? base : "<msup>"+base+"<mo>"+a[1]+"</mo></msup>";
      return k==="call" ? "<mrow>"+name+"<mo>⁡</mo>"+fence(markup(b))+"</mrow>" : name;
    }
    if(k==="num") return "<mn>"+a+"</mn>";
    if(["x","e","C","pi"].includes(k)) return "<mi>"+(k==="pi"?"π":k)+"</mi>";
    let s;
    if(k==="/") return "<mfrac>"+markup(a)+markup(b)+"</mfrac>";
    if(k==="sqrt") return "<msqrt>"+markup(a)+"</msqrt>";
    if(k==="abs") return "<mrow><mo>|</mo>"+markup(a)+"<mo>|</mo></mrow>";
    if(k==="^"){
      // Reserve function-name superscripts for positive integer powers; tan⁻¹ denotes arctan.
      if(powerOnName.has(a[0]) && b[0]==="num" && Number.isInteger(b[1]) && b[1]>0)
        s=functionMarkup(a[0],a[1],b);
      else {
        const base=a[0]==="/" || powerOnName.has(a[0]) ? fence(markup(a)) : markup(a,5);
        s="<msup>"+base+markup(b)+"</msup>";
      }
    }
    else if(k==="neg") s="<mrow><mo>−</mo>"+markup(a,3)+"</mrow>";
    else if(b){
      const symbol=k==="*" ? productSign(b) : k==="-"?"−":"+";
      const right=k==="*" && b[0]==="neg" ? fence(markup(b)) : markup(b,prec[k]+(k==="-"?1:0));
      s="<mrow>"+markup(a,prec[k])+"<mo>"+symbol+"</mo>"+right+"</mrow>";
    }else return functionMarkup(k,a);
    return prec[k]<outer ? fence(s) : s;
  }
  const wrap=s=>"<math displaystyle='true'><mrow>"+s+"</mrow></math>";
  // Remove unit factors on the display tree before deciding signs and parentheses.
  const one=t=>t[0]==="num" && t[1]===1;
  function displayTree(node){
    const parts=node.map(part=>Array.isArray(part)?displayTree(part):part);
    const [kind,a,b]=parts;
    if(kind==="*"){
      if(one(a)) return b;
      if(one(b)) return a;
      if(a[0]==="neg" && one(a[1])) return ["neg",b];
      if(b[0]==="neg" && one(b[1])) return ["neg",a];
    }
    return parts;
  }
  const typeset=(s,outer=0,lesson=false)=>markup(displayTree(parse(s,lesson)),outer);
  const body=s=>typeset(s);
  const isInfinity=s=>/^\+?\s*(?:\\infty|∞)$/.test(s.trim().replace(/^\$(.*)\$$/,"$1").trim());
  const scalarBody=s=>isInfinity(s)?"<mo>∞</mo>":body(s);
  // Dollar-delimited fragments in trusted question-bank prose use the same MathML layout.
  function prose(text){
    const operators={"<":"&lt;",">":"&gt;","=":"=","≠":"≠","≥":"≥","≤":"≤"};
    return text.replace(/\$([^$]+)\$/g,(_,expr)=>wrap(expr.split(/([=<>≠≥≤])/).map(part=>
      Object.hasOwn(operators,part)?"<mo>"+operators[part]+"</mo>":typeset(part.trim(),0,true)
    ).join("")));
  }
  function integral(s,bounds,variable="x"){
    const sign=bounds?"<msubsup><mo>∫</mo>"+bounds.map(scalarBody).join("")+"</msubsup>":"<mo>∫</mo>";
    const integrand=typeset(s,2).replaceAll("<mi>x</mi>","<mi>"+variable+"</mi>");
    return sign+integrand+"<mspace width='0.16em'/><mi mathvariant='normal'>d</mi><mi>"+variable+"</mi>";
  }
  function correctValue(answer,expected){
    if(isInfinity(expected)) return isInfinity(answer);
    try{
      const actual=constantValue(parse(answer)), value=constantValue(parse(expected));
      return Number.isFinite(actual) && Math.abs(actual-value)<=1e-9*Math.max(1,Math.abs(value));
    }catch{return false}
  }
  function correctExpression(answer,expected,positive=false){
    try{
      const actual=parse(answer),target=parse(expected);
      if(contains(actual,"C")) return false;
      const points=[-2.37,-1,-0.53,0,0.27,0.81,1,1.73,2.19];
      for(let i=0;i<7;i++) points.push(0.05+Math.random()*2.8);
      return points.filter(x=>!positive || x>0).every(x=>{
        const value=dual(target,x)[0],given=dual(actual,x)[0];
        return !Number.isFinite(value) || (Number.isFinite(given) && Math.abs(given-value)<=1e-9*Math.max(1,Math.abs(value)));
      });
    }catch{return false}
  }
  const parseODE=s=>parse(s,false,true);
  const renderODE=s=>wrap(markup(displayTree(parseODE(s))));
  // A general solution must span the full two-parameter affine family.
  function linearParameters(tree){
    if(!contains(tree,"parameter")) return true;
    const [op,a,b]=tree;
    if(op==="parameter") return true;
    if(op==="neg") return linearParameters(a);
    if(op==="+" || op==="-") return linearParameters(a) && linearParameters(b);
    if(op==="*") return !(contains(a,"parameter") && contains(b,"parameter")) && linearParameters(a) && linearParameters(b);
    return op==="/" && !contains(b,"parameter") && linearParameters(a);
  }
  function correctODE(answer,expected){
    try{
      const actual=parseODE(answer),target=parseODE(expected);
      if(!linearParameters(actual)) return false;
      const samples=[[0,0],[1,0],[0,1]];
      const sub=([x,y],[u,v])=>[x-u,y-v];
      const det=([x,y],[u,v])=>x*v-y*u;
      function initialData(tree){
        const [p,a,b]=samples.map(c=>dual(tree,0,c));
        return [p,sub(a,p),sub(b,p)];
      }
      const [p,a,b]=initialData(target),[,u,v]=initialData(actual);
      if(!(Math.abs(det(u,v))>1e-12*Math.hypot(...u)*Math.hypot(...v))) return false;
      // Match each trial's initial value and slope in the reference basis.
      // This accepts swapped or rescaled constants and shifted particular solutions.
      const probes=[-1.3,-0.67,-0.21,0.31,0.83,1.4];
      for(let i=0;i<5;i++) probes.push(Math.random()*2-1);
      return samples.every(c=>{
        const delta=sub(dual(actual,0,c),p);
        const ref=[det(delta,b)/det(a,b),det(a,delta)/det(a,b)];
        return probes.every(x=>{
          const given=dual(actual,x,c);
          return dual(target,x,ref).every((value,i)=>Number.isFinite(value) && Number.isFinite(given[i]) &&
            Math.abs(given[i]-value)<=1e-8*Math.max(1,Math.abs(value)));
        });
      });
    }catch{return false}
  }
  return {parse,correct,correctValue,correctExpression,correctODE,renderODE,body,lessonBody:s=>typeset(s,0,true),wrap,integral,prose,render:s=>wrap(scalarBody(s))};
})();
