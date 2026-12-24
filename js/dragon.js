// Dragon sequences are painted by the same animation loop as the combat effects.
(function () {
  const scenes = [
    { id: 1, titulo: "1ª corrente", name: "Rugido do inverno", color: "#71eaff", duration: 2.25 },
    { id: 2, titulo: "2ª corrente", name: "Chamas gêmeas", color: "#ff963c", duration: 2.35 },
    { id: 3, titulo: "3ª corrente", name: "Asas da liberdade", color: "#77ffd6", duration: 2.6 },
    { id: 4, titulo: "Ataque final", name: "Chama do Solstício", color: "#ffcf54", duration: 3.65 }
  ];
  const clamp = n => Math.min(1, Math.max(0, n));
  const tau = 2 * Math.PI;
  let current;

  function play(id, onBreak, onImpact) {
    return new Promise(resolve => {
      current = { ...scenes[id-1], start: performance.now(), onBreak, onImpact, resolve };
    });
  }

  function draw(ctx, width, height) {
    if (!current) return;
    const { id, color, duration, start } = current;
    const t = (performance.now() - start) / 1000;
    const final = id === 4;
    const impactTime = [0, 1.14, 1.24, .82, 1.74][id];
    if (!final && t >= .32 && current.onBreak) {
      current.onBreak();
      current.onBreak = null;
    }
    if (t >= impactTime && current.onImpact) {
      current.onImpact();
      current.onImpact = null;
    }
    if (t >= duration) {
      current.resolve();
      current = null;
      return;
    }

    const scale = width / 390, H = height / scale;
    // Match the centered cover crop of the dragon layer and its CSS motion.
    const art = document.getElementById("scene-img");
    const ratio = art.naturalWidth / art.naturalHeight || 9/16;
    const layer = document.getElementById("dragon-layer");
    const pose = new DOMMatrixReadOnly(getComputedStyle(layer).transform);
    const mouth = [
      195 + (.332 - .5) * Math.max(390, H * ratio) * pose.a + pose.e / scale,
      H * .28 + (H * .22 - .205 * Math.max(H, 390 / ratio)) * pose.d + pose.f / scale
    ];
    const fade = clamp((duration - t) * 3);
    ctx.save();
    ctx.scale(scale,scale);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(5,9,24," + (.34 * fade * clamp(t*6)) + ")";
    ctx.fillRect(0,0,390,H);
    ctx.globalCompositeOperation = "lighter";

    function glow(x,y,r,c,opacity=1) {
      if (r<=0 || opacity<=0) return;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,c);
      g.addColorStop(1,c+"00");
      ctx.globalAlpha=clamp(opacity)*fade;
      ctx.fillStyle=g;
      ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    function ring(x,y,rx,ry,c,w,opacity) {
      ctx.globalAlpha=clamp(opacity)*fade;
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,0,0,tau);
      ctx.strokeStyle=c;
      ctx.lineWidth=w;
      ctx.stroke();
    }
    function sparks(x,y,age,speed,c,count) {
      if (age<0 || age>1.15) return;
      ctx.lineCap="round";
      ctx.globalAlpha=clamp(1-age*.89)*fade;
      for(let k=0;k<count;k++){
        const angle=k*2.4;
        const vx=Math.sin(angle)*speed*(.63+.36*Math.sin(k*18));
        const vy=Math.cos(angle)*speed*(.7+.27*Math.sin(k*7));
        const px=x+vx*age, py=y+vy*age+95*age*age;
        ctx.lineWidth=1+k%3;
        ctx.strokeStyle=k%4?c:"#fff6c6";
        ctx.beginPath();
        ctx.moveTo(px,py);
        ctx.lineTo(px-vx*.044,py-(vy+190*age)*.044);
        ctx.stroke();
      }
    }

    // Alternating flat and edge-on links split, recoil and fall under gravity.
    function breakChain() {
      const age=t-.32;
      if(age>.85) return;
      const y=H*.274, fall=Math.max(0,age);
      const steel=ctx.createLinearGradient(0,-9,0,9);
      ["#ffeabe","#68748b","#2e3a4b","#ffefbe"].forEach((c,i)=>steel.addColorStop(i/3,c));
      ctx.save();
      ctx.globalCompositeOperation="source-over";
      ctx.translate(195+Math.sin(80*t)*clamp(-age*10)*3,y);
      ctx.rotate((id-2)*.18);
      const alpha=clamp(t*10)*clamp(1.6-fall*2);
      for(const side of [-1,1]){
        for(let k=0;k<8;k++){
          ctx.save();
          const x=side*(14+k*23+fall*(160+15*k));
          ctx.translate(x,Math.sin(k*.43)*13+fall*(500*fall-120+35*Math.cos(k)));
          ctx.rotate(fall*side*(4+k%4));
          const radius=k%2?3:8;
          ring(0,0,15,radius,"#10131a",9,alpha);
          ring(0,0,15,radius,steel,5,alpha);
          ctx.restore();
        }
      }
      ctx.restore();
      glow(195,y,75,color,1-Math.abs(age)*4);
      glow(195,y,32,"#fffdec",1-Math.abs(age)*6);
      sparks(195,y,age,245,color,46);
    }

    function panorama(age, bottom) {
      const img=document.getElementById("dragon-src");
      const open=clamp(age*6)*clamp((1.18-age)*5);
      if(!open || !img.naturalWidth) return;
      ctx.save();
      ctx.globalCompositeOperation="source-over";
      ctx.globalAlpha=open;
      ctx.translate(195,H*.445);
      ctx.rotate(bottom?-.075:.045);
      const r=70*open;
      ctx.beginPath();
      ctx.rect(-215,-r,430,2*r);
      ctx.clip();
      ctx.drawImage(img,0,bottom?img.naturalHeight/2+2:1,img.naturalWidth,img.naturalHeight/2-3,-215,-71,430,142);
      ctx.restore();
      for(const sign of [-1,1]){
        const y=H*.445+sign*70*open;
        const slope=bottom?-15:9;
        ctx.globalAlpha=open;
        ctx.strokeStyle=color;ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(0,y-slope);ctx.lineTo(390,y+slope);ctx.stroke();
      }
    }

    function breath(age, tx,ty, bend, size) {
      const reach=clamp(age/.43);
      const tail=clamp((age-(final?1.08:.74))/.4);
      if(reach<=tail) return;
      const [x,y]=mouth;
      let previous;
      for(let i=0;i<=34;i++){
        const u=tail+(reach-tail)*i/34;
        const phase=u*18-t*23;
        const px=x+(tx-x)*u+bend*Math.sin(u*Math.PI)+Math.sin(phase)*u*8;
        const py=y+(ty-y)*u+Math.cos(phase)*u*6;
        const r=(6+u*size)*(.9+.15*Math.sin(phase*2));
        if(previous){
          ctx.lineCap="round";
          ctx.lineWidth=r*.65;
          ctx.strokeStyle="#ff6b0a";
          ctx.globalAlpha=.7*fade;
          ctx.beginPath();
          ctx.moveTo(...previous);
          ctx.lineTo(px,py);
          ctx.stroke();
        }
        previous=[px,py];
        glow(px,py,r*1.5,"#ff3303",.54);
        glow(px,py,r*.68,"#ffac21",.74);
        if(i%2===0) glow(px,py,r*.38,"#fff6ac",.83);
        const offset=Math.sin(phase*.87)*r;
        glow(px+offset,py-offset*.3,r*.34,"#ff6f05",.8);
      }
    }

    if(!final) breakChain();
    const h=t-impactTime;
    if(id===1){
      glow(...mouth,48,color,clamp((t-.35)*6)*clamp(1.65-t));
      for(let j=0;j<4;j++){
        const u=(t-.44-j*.18)/.78;
        if(u<0 || u>1.1) continue;
        const x=mouth[0]-32*u,y=mouth[1]+H*.307*u;
        ctx.save();
        ctx.translate(x,y);ctx.rotate(.14);
        ctx.shadowBlur=11;ctx.shadowColor=color;
        ring(0,0,13+84*u,6+23*u,color,4,1.12-u);
        ring(0,0,10+84*u,3+23*u,"#ffffff",1,1.12-u);
        ctx.restore();
      }
      for(const x of [92,323]){
        sparks(x,H*.61,h,117,color,23);
        if(h>=0) for(let k=0;k<3;k++){
          const a=h*7+k*tau/3;
          ctx.save();
          ctx.translate(x+26*Math.cos(a),H*.55+7*Math.sin(a));
          ctx.rotate(a*.5);
          ctx.globalAlpha=fade;ctx.fillStyle="#ffe76c";
          ctx.beginPath();
          for(let n=0;n<10;n++){
            const r=n%2?3:8;ctx.lineTo(Math.cos(n*tau/10)*r,Math.sin(n*tau/10)*r);
          }
          ctx.fill();ctx.restore();
        }
      }
    } else if(id===2){
      glow(...mouth,61,color,clamp((t-.42)*4)*clamp(1.7-t));
      for(const side of [-1,1]){
        const x=195+side*123;
        breath(t-.81,x,H*.593,side*80,25);
        sparks(x,H*.59,h,180,"#ff9231",34);
        glow(x,H*.59,78,"#ff7309",clamp(h*10)*clamp(1-h));
        if(h>=0)for(let k=0;k<6;k++){
          const a=h*2+k*tau/6;
          ctx.save();
          ctx.translate(195+Math.cos(a)*(48+h*112),H*.48+Math.sin(a)*(48+h*102)+h*h*100);
          ctx.rotate(side*a*3);
          ctx.globalAlpha=clamp(1-1.45*h);
          ctx.fillStyle="#88dcff";ctx.beginPath();
          ctx.moveTo(0,-12);ctx.lineTo(5,5);ctx.lineTo(-7,9);ctx.fill();
          ctx.restore();
        }
      }
    } else if(id===3){
      for(let k=0;k<24;k++){
        const a=k*tau/24;
        const r=clamp((t-.35)*1.2)*280;
        const x=195+Math.cos(a)*r, y=H*.31+Math.sin(a)*r;
        glow(x,y,22,k%2?color:"#ffdc53",.82);
      }
      sparks(195,H*.29,h,312,"#ffe96c",64);
      panorama(t-.62,false);
      if(h>.68){
        glow(195,H*.29,155,"#ffce46",.6);
        for(let i=0;i<3;i++){
          const u=clamp((h-.68-i*.14)*1.4);
          ring(195,H*.29,192*u,125*u,i%2?color:"#ffda64",3,1-u);
        }
      }
    } else {
      panorama(t,true);
      glow(...mouth,76,color,clamp((t-.83)*3)*clamp(2.55-t));
      breath(t-1.31,195,H*.492,10,49);
      if(h>=0){
        glow(195,H*.49,183,"#ff7b02",clamp(1.35-h));
        glow(195,H*.49,102,"#ffea8e",clamp(1-h));
        const u=Math.sqrt(clamp(h*1.55));
        ring(195,H*.49,238*u,238*u,"#ffe089",7,1-u);
        sparks(195,H*.49,h,360,"#ffbc21",88);
        ["#ff5172","#56e6ac","#ffc951","#8aefff","#fff594"].forEach((c,k)=>{
          const x=[71,317,180,94,310][k];
          const y=H*[.31,.39,.22,.58,.64][k];
          sparks(x,y,h-.38-k*.155,159,c,34);
        });
      }
    }
    ctx.restore();
  }

  window.DragonScenes = { scenes, play, draw };
})();
