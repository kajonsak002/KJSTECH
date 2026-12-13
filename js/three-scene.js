// Orthographic renderer for the KJSTECH chip. Geometry in X,Z with Y up.
// Draw plates from bottom to top. The camera always stays above the chip.
(() => {
  const canvas = document.getElementById('processor');
  const ctx = canvas.getContext('2d');
  const motion = document.getElementById('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, visible = true, time = 0, last = 0, frame = 0;
  let angle = -.67, tilt = .49, drag, shift = 0, goal = 0;
  let ca, sa, ct, st;
  function point(x, z, y) {
    return [x*ca-z*sa, (z*ca+x*sa)*st-y*ct];
  }
  function path(points, fill, border, width=1, closed=true) {
    ctx.beginPath();
    for(const [x,y] of points) ctx.lineTo(x,y);
    if(closed) ctx.closePath();
    if(fill) {ctx.fillStyle=fill;ctx.fill();}
    if(border) {ctx.strokeStyle=border;ctx.lineWidth=width;ctx.stroke();}
  }
  function dot(x,y,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  }
  function glow(x,y,r,color) {
    const grad = ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,'#baff0000');
    dot(x,y,r,grad);
  }
  function paint(x,y,u,v,colors) {
    const g=ctx.createLinearGradient(x,y,u,v);
    colors.forEach((c,i) => g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function rim(size, y, bevel=17) {
    const s=size, e=s-bevel;
    return [[-e,-s],[e,-s],[s,-e],[s,e],[e,s],[-e,s],[-s,e],[-s,-e]].map(([x,z])=>point(x,z,y));
  }
  function plate(size,y,depth,kind) {
    const top=rim(size,y), bottom=rim(size,y-depth);
    const lit = kind==='light', cover=kind==='cover', mid=-y*ct;
    const chrome=paint(-230,mid,230,mid,['#6f797d','#20252a','#090b0e','#343b40','#788086','#202326','#080a0b','#313839','#8c9496']);
    const neon=paint(-220,0,220,0,['#75bb00','#e1ff42','#afff00','#f2ffb1','#caff15','#91f500','#e3ff74']);
    const topColor=paint(-130,mid-130,100,mid+151,['#646a70','#262b30','#13171b','#0e1215','#202628','#393e41']);
    if(lit) {ctx.shadowColor='#b4ff00';ctx.shadowBlur=20;}
    path(bottom,'#0a0c0d',lit?'#ccff40':'#82888b',1);
    for(let i=0;i<8;i++) {
      const j=(i+1)%8,a=top[i],b=top[j];
      if(a[0]<b[0]) continue;
      const strip=[a,b,bottom[j],bottom[i]];
      path(strip,lit?neon:chrome,lit?'#d0ff00':'#07080b',.7);
      if(!lit) {
        path(strip,i%2?'#ffffff1a':i<4?'#0006':'#0c11163d');
        path([a,bottom[i]],null,'#e6f5ff5c',.85,false);
        if(i%2===0 && depth>=16) {
          for(let n=1;n<77;n++){
            const f=n/78,x=a[0]+(b[0]-a[0])*f,v=a[1]+(b[1]-a[1])*f;
            const on=n>55 && n<65 && cover;
            path([[x,v+4],[x,v+depth*ct-4]],null,on?'#caff28':'#030708b0',on?1.8:1,false);
          }
        }
      }
    }
    ctx.shadowBlur=0;
    path(top,lit?neon:topColor,lit?'#f6ffb4':'#a7abaf',1.1);
    if(lit) return;
    path(rim(size-3,y),'#090c0e',chrome,2);
    path(rim(size-7,y),topColor,'#ffffff55',.65);
    if(!cover) {
      for(let n=16;n<size-8;n+=9) path(rim(size-n,y,10),null,n===34?'#c1ff29':'#bfff4844',.9);
      for(let n=-121;n<=121;n+=11) {
        for(const sign of [-1,1]) {
          path([point(n,sign*134,y),point(n,sign*77,y)],null,'#daff7c52',.7,false);
          path([point(sign*134,n,y),point(sign*77,n,y)],null,'#daff7c52',.7,false);
        }
      }
      glow(0,mid,170,'#adff00a6');
      return;
    }
    // Etched surface, edge highlights and raised K monogram.
    path(rim(size-13,y),null,'#aeb8b94d',.9);
    for(let x=-120;x<=120;x+=8) for(let z=-120;z<=120;z+=8) {
      if(Math.abs(x)<95 && Math.abs(z)<95) continue;
      dot(...point(x,z,y),.75,'#c5ccd04a');
    }
    for(const x of [-121,121]) for(const z of [-121,121]){
      const [u,v]=point(x,z,y);
      dot(u,v,3,'#060609');dot(u,v,1.6,'#c3fb36');
    }
    const mark = [[[-53,-65],[-17,-65],[-37,65],[-73,65]],[[31,-65],[77,-65],[17,0],[57,65],[13,65],[-27,0]]];
    for(const face of mark) {
      for(let n=0;n<=7;n++) {
        const pts=face.map(([x,z])=>point(x,z,y+n));
        if(n===7) {ctx.shadowColor='#bfff2380';ctx.shadowBlur=17;}
        path(pts,n===7?neon:'#688800',n===7?'#f0ffae':'#789900',.7);
        ctx.shadowBlur=0;
      }
    }
    const shine=paint(-180,mid,175,mid+120,['#fff0','#ffffff12','#fff0','#fff0']);
    path(rim(size-9,y),shine);
  }
  function draw() {
    const W=canvas.width,H=canvas.height;
    const scale=Math.min(W/680,H/536);
    ctx.setTransform(scale,0,0,scale,W/2,H*.495);
    ctx.clearRect(-W/scale,-H/scale,2*W/scale,2*H/scale);
    const az=angle+Math.sin(time*.48)*.115, el=tilt+.028*Math.sin(time*.5);
    ca=Math.cos(az);sa=Math.sin(az);st=Math.sin(el);ct=Math.cos(el);
    ctx.lineJoin='round';
    const wave=Math.sin(time*1.15), lift=wave*7;
    // Radial circuit traces and moving packets on the ground plane.
    glow(0,10,275,'#a3fa0017');
    for(let i=0;i<44;i++) {
      const s=i%2?1:-1,k=(Math.floor(i/2)%11-5)*24;
      const route=(x,z)=>i<22?point(s*x,z,-133):point(z,s*x,-133);
      const d=180+(i*37)%110;
      const line=[route(75,k),route(d,k),route(d+44,k+44),route(d+306,k+44)];
      path(line,null,i%5?'#c4f6af29':'#cbff4566',i%5?.7:1,false);
      dot(...line[1],1.6,'#cefb6a80');
      const p=(time*.22+i*.362)%1;
      const l=p*3|0, t=p*3-l;
      const [x,y]=line[l].map((v,n)=>v+(line[l+1][n]-v)*t);
      if(i%3===0) {glow(x,y,12,'#baff0066');dot(x,y,1.8,'#dcff77');}
    }
    for(let i=0;i<95;i++){
      const x=(i*191)%620-310, y=(i*137)%426-213;
      dot(x,y,1+Math.sin(time+i)*.55,i%4?'#d8ff9659':'#efffcbb0');
    }
    ctx.setLineDash([3,7]);
    for(let i=0;i<4;i++){
      const x=i%2?154:-154, z=i<2?154:-154;
      path([point(x,z,180),point(x,z,-138)],null,'#cefa8f55',.8,false);
      const [u,v]=point(x,z,180);path([[u-4,v],[u+4,v]],null,'#baff42');path([[u,v-4],[u,v+4]],null,'#baff42');
    }
    ctx.setLineDash([]);
    glow(0,112,200,'#b8ff002b');
    plate(150,-90,19,'base');
    plate(146,-83,5,'light');
    plate(150,-65,15,'base');
    plate(101,-34+lift,14,'core');
    plate(105,-27+lift,7,'light');
    plate(149,5+lift,11,'base');
    plate(146,14+lift,9,'light');
    plate(149,25+lift,11,'base');
    glow(0,0,160,'#beff0044');
    plate(94,52+lift,22,'light');
    const y=111+lift*2;
    plate(146,y-26,6,'light');
    plate(150,y,26,'cover');
  }
  function tick(now) {
    frame=0;
    if(!visible || document.hidden) return;
    if(now-last>=32 || paused) {
      if(!paused && !drag) time+=Math.min(.06,(now-last)/1000);
      last=now;
      const delta=(goal-shift)*.16;
      shift+=delta; angle+=delta;
      draw();
    }
    if(!paused || Math.abs(goal-shift)>.001) start();
  }
  function start(){ if(!frame && visible) frame=requestAnimationFrame(tick); }
  function update() {
    motion.classList.toggle('paused',paused);
    motion.setAttribute('aria-label',paused?'เล่นภาพเคลื่อนไหว':'หยุดภาพเคลื่อนไหว');
    start();
  }
  motion.onclick=()=>{paused=!paused;update();};
  reduced.onchange=()=>{paused=reduced.matches;update();};
  document.getElementById('rotate').onclick=()=>{
    if(paused || reduced.matches) {angle+=Math.PI/2;draw();}
    else {goal+=Math.PI/2;start();}
  };
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,a:angle};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(drag){angle=drag.a+(e.clientX-drag.x)*.009;start();}
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  new ResizeObserver(()=>{
    const dpr=Math.min(2,devicePixelRatio);
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    if(canvas.width && canvas.height) draw();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();}).observe(canvas);
  document.addEventListener('visibilitychange',start);
  update();
})();
