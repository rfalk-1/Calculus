// A projected Gaussian surface. Opaque mesh strips provide hidden-line removal.
function drawSurface(canvas) {
  const {width,height}=canvas.getBoundingClientRect();
  if(!width || !height) return;
  const dpr=Math.min(devicePixelRatio || 1,2);
  canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
  const ctx=canvas.getContext("2d");
  const scale=Math.min(width/640,height/465);
  ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*(width-640*scale)/2,dpr*(height-465*scale)/2);
  const project=(x,y,z=0)=>[314+44*x+32*y,315+14*x-20*y-75*z];
  const field=(x,y)=>3.12*Math.exp(-(.54*(x-.85)**2+.52*(y-.7)**2))+
    1.88*Math.exp(-(.62*(x+1.6)**2+.58*(y+.6)**2))+.18*Math.exp(-.3*(x*x+y*y));
  function line(points,stroke,width=1,dashed=[]){
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(const point of points.slice(1))ctx.lineTo(...point);
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dashed);ctx.stroke();ctx.setLineDash([]);
  }
  const thin="#b5b9b5", blue="#384fd5";
  for(let k=-3;k<=3;k++){
    line([project(k,-3.65),project(k,3.65)],thin,.65,[2,4]);
    line([project(-3.65,k),project(3.65,k)],thin,.65,[2,4]);
  }
  line([project(-3.3,-3.3),project(-3.3,-3.3,3.1)],thin,.9);
  for(let z=0;z<=3;z++) {
    const [x,y]=project(-3.3,-3.3,z);
    line([[x-3,y],[x+3,y]],thin,.9);
  }
  line([project(-3.3,-3.3),project(3.85,-3.3)],thin);
  line([project(3.3,-3.3),project(3.3,3.85)],thin);
  const count=48,span=3.25,inc=2*span/count;
  const mesh=(x,y)=>project(x,y,field(x,y));
  for(let j=count-1;j>=0;j--){
    const y=-span+j*inc;
    const back=[],front=[];
    for(let i=0;i<=count;i++){
      const x=-span+i*inc;
      back.push(mesh(x,y+inc));front.push(mesh(x,y));
    }
    ctx.beginPath();ctx.moveTo(...back[0]);
    for(const p of back.slice(1))ctx.lineTo(...p);
    for(let i=count;i>=0;i--)ctx.lineTo(...front[i]);
    ctx.closePath();ctx.fillStyle="#f8f8f2";ctx.fill();
    line(back,blue,.9);
    for(let i=0;i<=count;i++)line([back[i],front[i]],blue,.82);
    if(j===0)line(front,blue,1.2);
  }
  ctx.font="italic 18px Georgia";ctx.fillStyle="#61645d";
  for(const [label,point] of [["x",project(4.05,-3.35)],["y",project(3.35,4.08)],["z",project(-3.4,-3.3,3.25)]])ctx.fillText(label,...point);
  const summit=mesh(.85,.7);
  line([[summit[0]+6,summit[1]-2],[summit[0]+32,summit[1]-25],[summit[0]+66,summit[1]-25]],blue,.8);
  ctx.fillStyle=blue;ctx.font="italic 20px Georgia";ctx.fillText("f (x, y)",summit[0]+72,summit[1]-20);
}
