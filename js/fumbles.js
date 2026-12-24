// The sheet follows the original portrait order, independently of party selection.
(function () {
  const gags = {
    paladino: [0, "Classe de Armadura abaixo de zero."],
    ladino: [1, "Furtividade impecável. Até o tombo."],
    mago: [2, "Relâmpago em pisca-pisca!"],
    anao: [3, "O gelo ficou com o machado."],
    arqueira: [4, "Acerto crítico na decoração!"],
    tiefling: [5, "O cachecol falhou no teste de Destreza."],
    clerigo: [6, "Cura em área. Com marshmallow."],
    barbaro: [7, "A montanha gritou de volta."]
  };
  const tau = 2 * Math.PI;
  const clamp = n => Math.max(0, Math.min(1,n));
  let current;

  function play(id, origin, onReveal) {
    return new Promise(resolve => {
      current = { id, origin, onReveal, resolve, start: performance.now() };
    });
  }

  function draw(ctx, width, height) {
    if (!current) return;
    const { id, origin, start } = current;
    const t = (performance.now()-start)/1000;
    const age = t-.51;
    if (age >= 0 && current.onReveal) {
      current.onReveal();
      current.onReveal = null;
    }
    if (t >= 2.65) {
      current.resolve();
      current = null;
      return;
    }
    const [index, caption] = gags[id];
    const scale = width/390, H = height/scale;
    const fade = clamp((2.65-t)*5);
    ctx.save();
    ctx.globalCompositeOperation="source-over";
    ctx.scale(scale,scale);
    ctx.fillStyle="rgba(3,6,16," + .68*clamp(t*3)*fade + ")";
    ctx.fillRect(0,0,390,H);
    ctx.globalAlpha=fade;
    ctx.translate(195,H*.475);

    function line(color, stroke, ...points) {
      ctx.beginPath();
      for(let k=0;k<points.length;k+=2) ctx.lineTo(points[k],points[k+1]);
      ctx.strokeStyle=color;
      ctx.lineWidth=stroke;
      ctx.stroke();
    }
    function dot(x,y,r,c) {
      ctx.beginPath();
      ctx.arc(x,y,r,0,tau);
      ctx.fillStyle=c;
      ctx.fill();
    }
    function light(x,y,r,c) {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+"00");
      dot(x,y,r,g);
    }

    if (age>=0) {
      const open = clamp(age*6);
      const cardWidth=352, cardHeight=176;
      ctx.save();
      ctx.rotate((index%2 ? 1 : -1)*.035);
      ctx.translate(0,-18*Math.sin(open*Math.PI));
      ctx.globalAlpha=fade*open;
      ctx.fillStyle="#21121a";
      ctx.shadowColor="#000";
      ctx.shadowBlur=20;
      ctx.fillRect(-178,-90,356,218);
      ctx.shadowBlur=0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-176,-88,cardWidth,cardHeight);
      ctx.clip();
      const sheet=document.getElementById("fumbles-src");
      if(sheet.naturalWidth){
        const sw=sheet.naturalWidth/2, sh=sheet.naturalHeight/4;
        ctx.drawImage(sheet,(index%2)*sw+2,Math.floor(index/2)*sh+2,sw-4,sh-4,-176,-88,cardWidth,cardHeight);
      }

      // Local stage coordinates relative to the center of the illustration.
      if(id==="paladino"){
        for(let k=0;k<18;k++){
          const x=k*21-177;
          const len=(18+36*Math.abs(Math.sin(k*31)))*clamp(age*3-k*.044);
          ctx.fillStyle="#90e6ffbc";
          ctx.beginPath();ctx.moveTo(x-11,-88);ctx.lineTo(x,-88+len);ctx.lineTo(x+8,-88);ctx.fill();
          line("#e7ffff",2,x-9,-88,x,-88+len);
        }
        for(const side of [-1,1]){
          const x=side*74+4*Math.sin(age*53);
          line("#cefaff",3,x,-48,x+side*8,-36,x,-25,x+side*8,-13);
        }
      } else if(id==="ladino"){
        // The presents keep sliding long after the rogue has landed.
        for(let k=0;k<3;k++){
          const u=clamp((age-k*.29)/1.15);
          ctx.save();
          ctx.translate(209-437*u,65-86*Math.abs(Math.sin(u*8))*(1-u));
          ctx.rotate(-u*7);
          ctx.fillStyle=["#cb192b","#047653","#264782"][k];
          ctx.fillRect(-21,-20,42,40);
          line("#ffd666",6,-21,-4,21,-4);
          line("#ffe894",6,0,-20,0,20);
          for(const side of [-1,1]) line("#ffdc61",3,0,-20,side*10,-29,side*13,-23,0,-20);
          ctx.restore();
        }
      } else if(id==="mago"){
        const bulbs=[[-36,-48],[-13,-61],[13,-74],[72,-66],[86,-52],[94,-22],[81,4],[57,15],[27,28],[-7,19],[-23,-3],[-38,17],[-50,61],[14,78],[48,56],[87,70]];
        bulbs.forEach(([x,y],k)=>{
          if(Math.sin(k*2-age*12)>.1){
            light(x,y,18,["#ff2424","#55ff62","#00deff","#ffdd30"][k%4]);
            dot(x,y,2.6,"white");
          }
        });
        light(-93,-50,18+7*Math.sin(age*19),"#a4ecff");
      } else if(id==="anao"){
        const pull=clamp(age*2);
        for(let k=0;k<7;k++){
          const x=-35+(k-3)*54*pull;
          line("#cbeeff",2,-35,36,x*.6-16,48,x*.6-8,55,x,87);
        }
        for(let i=0;i<3;i++){
          const x=-40-i*12+4*Math.sin(age*41);
          line("#ffe49e",3,x,-45,x-4,-21);
        }
      } else if(id==="arqueira"){
        for(let k=0;k<16;k++){
          const u=age-.28-(k%3)*.1;
          if(u<=0) continue;
          const x=105+Math.sin(k*4)*u*115, y=-4-u*(60+55*Math.cos(k*5))+144*u*u;
          ctx.save();ctx.translate(x,y);ctx.rotate(u*k);
          ctx.fillStyle=k%3?"#d82135":"#ffcd49";
          ctx.beginPath();ctx.moveTo(-4,-6);ctx.lineTo(4,1);ctx.lineTo(0,8);ctx.fill();
          ctx.restore();
        }
        light(105,-5,59,"#fff695"+Math.round(255*clamp(1-Math.abs(age-.33)*5)).toString(16).padStart(2,"0"));
      } else if(id==="tiefling"){
        light(72,3,37+10*Math.sin(age*25),"#ff8616");
        for(let k=0;k<16;k++){
          const u=(age*1.35+k/16)%1;
          light(79+u*22*Math.sin(k*4+age*6),7-94*u,6+u*9,u<.5?"#ff9f1c":"#85777799");
        }
      } else if(id==="clerigo"){
        for(let k=0;k<3;k++){
          const u=(age*.9+k/3)%1;
          const x=46+52*Math.sin(u*6+k*9);
          const y=38-u*107;
          light(x,y,20,"#7cffb9");
          line("#fffee3",3,x-6,y,x+6,y);
          line("#fffee3",3,x,y-6,x,y+6);
        }
        for(let k=0;k<10;k++){
          const u=(age*.9+k*.1)%1;
          light(46+8*Math.sin(11*u-age*4),-40-54*u,8+8*u,"#fffbed75");
        }
      } else if(id==="barbaro"){
        for(let k=0;k<64;k++){
          const u=(age*.72+k*.079)%1;
          dot(-176+(k*97)%352+6*Math.sin(9*u+k),-100+197*u*u,1+k%5,"#f6fcffdc");
        }
        const u=clamp((age-.61)*2.4);
        const y=-124+98*u*u;
        for(let k=-2;k<=2;k++)dot(k*9,y+3*Math.abs(k),12-Math.abs(k),"#eefaff");
        for(let k=0;k<10 && age>1.02;k++){
          const a=age-1.02;
          dot((k-5)*a*42,-24-93*a+230*a*a,3,"#fff");
        }
      }
      ctx.restore();
      ctx.strokeStyle="#ffc96f";
      ctx.lineWidth=2;
      ctx.strokeRect(-177,-89,354,216);
      ctx.textAlign="center";
      ctx.fillStyle="#ffeabc";
      ctx.font="bold 16px Georgia,serif";
      ctx.fillText(caption,0,113,334);
      ctx.restore();
    }

    // Roll from the acting hero to the corner of the vignette.
    const u=clamp(t/.51);
    ctx.translate((origin[0]*390-195)*(1-u)-140*u,
      (origin[1]-.475)*H*(1-u)-100*u-85*Math.sin(Math.PI*u));
    ctx.rotate((u-1)*tau);
    const size=1+.6*Math.sin(Math.PI*u);
    ctx.scale(size,size);
    ctx.beginPath();
    for(let k=0;k<6;k++)ctx.lineTo(28*Math.sin(k*tau/6),-28*Math.cos(k*tau/6));
    ctx.closePath();
    ctx.fillStyle="#8b1424";ctx.fill();
    ctx.strokeStyle="#ffca7d";ctx.lineWidth=2;ctx.stroke();
    line("#e66958",1.5,-24,-14,24,-14,0,28,-24,-14,0,-28,24,-14);
    ctx.textAlign="center";
    ctx.font="bold 26px Georgia,serif";ctx.fillStyle="#fff7c4";
    ctx.fillText("1",0,9);
    if(age>=0){
      ctx.font="bold 15px system-ui,sans-serif";
      ctx.fillStyle="#ffdaa5";
      ctx.fillText("FALHA CRÍTICA!",144,-3);
    }
    ctx.restore();
  }
  window.FumbleScenes = { play, draw };
})();
