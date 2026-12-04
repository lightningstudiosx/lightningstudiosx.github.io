/* Deck Press: card model + renderer + print files. Card units: 750 x 1050 (MPC poker trim). */
const DP=(()=>{
const TW=750,TH=1050,BL=36;
const INKS={black:['Soot black','#1d1a17'],red:['Press red','#c8302c'],blue:['Navy','#2c5aa0'],green:['Felt green','#2f8a3e'],
  gold:['Pirate gold','#c9a13b'],pink:['Royal pink','#e0609a'],purple:['Plum','#6b3fa0'],orange:['Tangerine','#e07a1f'],
  teal:['Zorp teal','#1f9a94'],silver:['Silver','#9aa3ab'],white:['Ghost white','#f4f1ea'],brown:['Cocoa','#7a4a2a'],cream:['Cream','#f3e6c4'],sky:['Sky','#7fb6e6']};
const PAPERS={white:['Snow','#ffffff'],cream:['Cream','#f6efdd'],kraft:['Kraft','#d6b98e'],black:['Midnight','#1b1a1d'],mint:['Mint','#d8efe2'],blush:['Blush','#f7dbe3'],sky:['Sky','#dbe9f6']};
const FONTS={classic:['Classic','"Playfair Display",Georgia,serif',900,1],hand:['Handwritten','Caveat,"Segoe Print",cursive',700,1.15],
  type:['Typewriter','"Special Elite","Courier New",monospace',400,.95],pixel:['Pixel','"Press Start 2P",monospace',400,.62],
  gothic:['Gothic','UnifrakturMaguntia,serif',400,1],western:['Western','Rye,serif',400,.9],poster:['Poster','"Abril Fatface",Impact,serif',400,1]};
const BACKS={solid:'Plain',stripes:'Stripes',checks:'Checks',lattice:'Lattice',dots:'Polka',waves:'Waves',grid:'Circuit grid',spiral:'Spiral',suits:'Your suits',sunburst:'Sunburst',damask:'Damask'};
const FINISH={plain:'Plain',linen:'Linen',foil:'Gold foil',glow:'Glow in the dark'};
const RECIPES={standard:'Standard 54',force:'Forcing deck (54 × A♠)'};
const SYMS={none:'Off',mirror:'Mirror',quad:'4-way',six:'Kaleido 6'};
const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],RNAME=['Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Jack','Queen','King'];
const SNAMES=['Spades','Hearts','Diamonds','Clubs'];
const hex=k=>k==='__n'?'#b9ffd0':(INKS[k]||PAPERS[k]||['', k])[1];
const papHex=k=>(PAPERS[k]||['','#fff'])[1];
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};

/* ---------- stamps: parts in a 100 box. [d] fill main | ['p',d] paper cut-out | ['s',d,w] stroke main | ['ps',d,w] stroke paper ---------- */
const C=(cx,cy,r)=>`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const E=(cx,cy,rx,ry)=>`M${cx-rx} ${cy}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
const rays=(n,r0,r1,w)=>{let s='';for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=w/r0;const p=(r,t)=>`${(50+Math.cos(t)*r).toFixed(1)} ${(50+Math.sin(t)*r).toFixed(1)}`;s+=`M${p(r0,a-b)}L${p(r1,a)}L${p(r0,a+b)}Z`}return s};
const spiral=()=>{let s='M50 50';for(let t=0;t<6*Math.PI;t+=.25){const r=2+t*2.3;s+=`L${(50+Math.cos(t)*r).toFixed(1)} ${(50+Math.sin(t)*r).toFixed(1)}`}return s};
const ST={
 spade:{n:'Spade',p:[['M50 5C35 25 8 40 8 60C8 74 19 82 31 82C38 82 44 79 47 74C45 84 40 90 33 95H67C60 90 55 84 53 74C56 79 62 82 69 82C81 82 92 74 92 60C92 40 65 25 50 5Z']]},
 heart:{n:'Heart',p:[['M50 92C20 68 5 52 5 33C5 18 17 8 30 8C40 8 47 14 50 22C53 14 60 8 70 8C83 8 95 18 95 33C95 52 80 68 50 92Z']]},
 diamond:{n:'Diamond',p:[['M50 3L86 50L50 97L14 50Z']]},
 club:{n:'Club',p:[[C(50,27,19)+C(27,57,19)+C(73,57,19)+C(50,50,12)+'M46 55Q46 84 33 95H67Q54 84 54 55Z']]},
 star:{n:'Star',p:[['M50 5L61 37H95L67 57L78 91L50 70L22 91L33 57L5 37H39Z']]},
 crown:{n:'Crown',p:[['M8 76L12 26L32 50L50 14L68 50L88 26L92 76Z'],['M8 80H92V93H8Z'],['p',C(50,63,6)+C(29,65,4.5)+C(71,65,4.5)]]},
 skull:{n:'Skull',p:[['M50 7C26 7 11 24 11 45C11 58 18 67 28 72V86C28 90 31 93 35 93H65C69 93 72 90 72 86V72C82 67 89 58 89 45C89 24 74 7 50 7Z'],['p',C(34,47,10)+C(66,47,10)+'M50 58L43 71H57Z'],['ps','M42 80V93M50 80V93M58 80V93',3]]},
 fish:{n:'Fish',p:[['M8 50C24 24 56 22 72 42L93 25V75L72 58C56 78 24 76 8 50Z'],['p',C(27,46,5)],['ps','M48 34Q56 50 48 66',3]]},
 anchor:{n:'Anchor',p:[['s',C(50,15,9),7],['s','M50 24V90M30 38H70M13 62Q16 90 50 90Q84 90 87 62',8],['M5 68L13 52L22 66Z'],['M95 68L87 52L78 66Z']]},
 parrot:{n:'Parrot',p:[['M58 8C75 8 86 21 86 34L97 45L82 47C80 61 72 71 62 77L67 95H56L52 81C39 83 26 77 20 65L5 72L15 55C13 30 34 8 58 8Z'],['p',C(66,28,5)],['ps','M30 52Q44 66 60 56',3]]},
 moon:{n:'Moon',p:[['M60 5A45 45 0 1 0 95 70A37 37 0 1 1 60 5Z']]},
 sun:{n:'Sun',p:[[C(50,50,22)+rays(12,26,47,.22)]]},
 bat:{n:'Bat',p:[['M50 40C47 33 44 28 42 24L40 36C30 28 15 27 3 38C11 42 15 50 15 60C21 55 29 55 34 61C38 55 44 55 50 64C56 55 62 55 66 61C71 55 79 55 85 60C85 50 89 42 97 38C85 27 70 28 60 36L58 24C56 28 53 33 50 40Z']]},
 ghost:{n:'Ghost',p:[['M17 93V44C17 21 31 7 50 7C69 7 83 21 83 44V93L72 83L61 93L50 83L39 93L28 83Z'],['p',E(38,42,6,8)+E(62,42,6,8)+E(50,64,7,9)]]},
 cat:{n:'Cat',p:[['M12 90C12 62 14 46 18 36L22 6L42 26C47 25 53 25 58 26L78 6L82 36C86 46 88 62 88 90Z'],['p',E(35,56,7,9)+E(65,56,7,9)+'M45 70H55L50 76Z'],['ps','M8 70L30 74M8 80L30 78M92 70L70 74M92 80L70 78',2.5]]},
 eye:{n:'Eye',p:[['M3 50Q50 0 97 50Q50 100 3 50Z'],['p',C(50,50,20)],[C(50,50,10)]]},
 flower:{n:'Flower',p:[[C(50,23,17)+C(76,42,17)+C(66,73,17)+C(34,73,17)+C(24,42,17)],['p',C(50,50,13)],[C(50,50,6)]]},
 mushroom:{n:'Mushroom',p:[['M5 54C5 27 26 8 50 8C74 8 95 27 95 54Z'],['M36 54H64L68 92H32Z'],['p',C(29,35,7)+C(55,24,6)+C(73,41,6)]]},
 dino:{n:'Dino',p:[['M5 84C12 62 26 54 39 56L48 30C53 17 66 11 79 15C89 18 96 26 93 33L79 35L77 41H85L81 47H70C66 61 70 75 62 83L64 95H55L51 85H40L38 95H29L29 84C20 86 12 86 5 84Z'],['p',C(80,24,3.5)],['s','M44 60L40 70M52 58L50 70',4]]},
 tophat:{n:'Top hat',p:[['M27 10H73V72H27Z'],['M5 70H95Q95 84 80 84H20Q5 84 5 70Z'],['p','M27 56H73V65H27Z']]},
 moustache:{n:'Moustache',p:[['M50 44C40 28 21 28 13 41C8 50 3 50 2 45C-1 62 18 72 33 63C41 58 47 54 50 50C53 54 59 58 67 63C82 72 101 62 98 45C97 50 92 50 87 41C79 28 60 28 50 44Z']]},
 bolt:{n:'Bolt',p:[['M58 3L17 57H46L36 97L83 38H54L66 3Z']]},
 rocket:{n:'Rocket',p:[['M50 3C67 18 73 41 71 68H29C27 41 33 18 50 3Z'],['M29 48L12 76L29 71Z'],['M71 48L88 76L71 71Z'],['M37 72H63L50 97Z'],['p',C(50,36,9)]]},
 spiral:{n:'Spiral',p:[['s',spiral(),7]]},
 bone:{n:'Bone',p:[[C(18,32,13)+C(18,58,13)+C(82,32,13)+C(82,58,13)+'M18 36H82V54H18Z']]},
 key:{n:'Key',p:[['s',C(26,50,16),9],['M40 45H95V55H40Z'],['M74 55H82V70H74Z'],['M86 55H94V66H86Z']]},
};
const P2={};const path=d=>P2[d]||(P2[d]=new Path2D(d));
/* draw stamp id centred at (cx,cy), box size sz, rotation r (deg) */
function stamp(x,id,cx,cy,sz,r,col,pap){const s=ST[id];if(!s)return;x.save();x.translate(cx,cy);if(r)x.rotate(r*Math.PI/180);x.scale(sz/100,sz/100);x.translate(-50,-50);
  for(const q of s.p){if(q.length===1){x.fillStyle=col;x.fill(path(q[0]))}
    else if(q[0]==='p'){x.fillStyle=pap;x.fill(path(q[1]))}
    else if(q[0]==='s'||q[0]==='ps'){x.strokeStyle=q[0]==='s'?col:pap;x.lineWidth=q[2];x.lineCap='round';x.lineJoin='round';x.stroke(path(q[1]))}}
  x.restore()}

/* ---------- drawings ---------- pad units: width 1000, height per kind */
const PAD={suit:1000,court:790,joker:1578,back:1000};
const emptyD=(fill=false)=>({s:[],m:[],sym:'none',fill});
const drawn=d=>!!d&&(d.s.length+d.m.length)>0;
const strokes=d=>d?d.s.length:0;
function symM(sym,h){const cx=500,cy=h/2,I=[1,0,0,1,0,0];
  if(sym==='mirror')return[I,[-1,0,0,1,1000,0]];
  if(sym==='quad')return[I,[-1,0,0,1,1000,0],[1,0,0,-1,0,h],[-1,0,0,-1,1000,h]];
  if(sym==='six'){const o=[];for(let k=0;k<6;k++){const a=k*Math.PI/3,c=Math.cos(a),s=Math.sin(a);o.push([c,s,-s,c,cx-c*cx+s*cy,cy-s*cx-c*cy])}return o}
  return[I]}
const ap=(m,X,Y)=>[m[0]*X+m[2]*Y+m[4],m[1]*X+m[3]*Y+m[5]];
function trace(x,p){x.beginPath();const n=p.length/2;if(n===1){x.moveTo(p[0],p[1]);x.lineTo(p[0]+.1,p[1]);return}
  x.moveTo(p[0],p[1]);for(let i=1;i<n-1;i++){const mx=(p[2*i]+p[2*i+2])/2,my=(p[2*i+1]+p[2*i+3])/2;x.quadraticCurveTo(p[2*i],p[2*i+1],mx,my)}x.lineTo(p[2*n-2],p[2*n-1])}
/* o: {mono:css|gradient, pap:css} ; draws in pad units at current transform */
function drawD(x,d,h,o){if(!d)return;const ms=symM(d.sym,h);
  for(const m of ms){x.save();x.transform(...m);
    for(const st of d.s){const col=o.mono||hex(st.c);x.strokeStyle=col;x.fillStyle=col;x.lineWidth=st.w;x.lineCap='round';x.lineJoin='round';trace(x,st.p);
      if(d.fill&&st.p.length>4){x.closePath();x.fill()}x.stroke()}
    for(const s of d.m)stamp(x,s.id,s.x,s.y,s.z,s.r,o.mono||hex(s.c),o.pap);
    x.restore()}}
function bbox(d,h){let a=1e9,b=1e9,c=-1e9,e=-1e9;const ms=symM(d.sym,h);const add=(m,X,Y)=>{const[p,q]=ap(m,X,Y);a=Math.min(a,p);b=Math.min(b,q);c=Math.max(c,p);e=Math.max(e,q)};
  for(const m of ms){for(const st of d.s){const w=st.w/2;for(let i=0;i<st.p.length;i+=2){add(m,st.p[i]-w,st.p[i+1]-w);add(m,st.p[i]+w,st.p[i+1]+w)}}
    for(const s of d.m){const r=s.z*.5*(s.r?1.42:1);add(m,s.x-r,s.y-r);add(m,s.x+r,s.y+r)}}
  return a>c?[0,0,1000,h]:[a,b,c-a,e-b]}
/* draw d fitted into a size x size box at cx,cy */
function fitD(x,d,h,cx,cy,size,o){const[bx,by,bw,bh]=bbox(d,h),k=size/Math.max(bw,bh);x.save();x.translate(cx,cy);x.scale(k,k);x.translate(-bx-bw/2,-by-bh/2);drawD(x,d,h,o);x.restore()}

/* ---------- deck ---------- */
function newDeck(){return{v:1,name:'Untitled deck',
  suits:SNAMES.map((n,i)=>({name:n,ink:i===1||i===2?'red':'black',d:emptyD(true)})),
  courts:{J:emptyD(),Q:emptyD(),K:emptyD()},joker:emptyD(),
  back:{pat:'lattice',a:'red',b:'white',border:true,d:emptyD()},
  paper:'white',font:'classic',idx:'normal',corner:'round',border:'none',finish:'plain',recipe:'standard'}}
const clone=o=>JSON.parse(JSON.stringify(o));
const isClassic=(dk,si)=>!drawn(dk.suits[si].d);
const CLASSIC=['spade','heart','diamond','club'];

function inkStyle(x,dk,col,x0,y0,x1,y1){if(dk.finish!=='foil')return col;const g=x.createLinearGradient(x0,y0,x1,y1);
  g.addColorStop(0,shade(col,.55));g.addColorStop(.35,col);g.addColorStop(.5,shade(col,.8));g.addColorStop(.65,shade(col,-.35));g.addColorStop(1,shade(col,.4));return g}
function shade(h,t){let n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.round(t>0?v+(255-v)*t:v*(1+t));return`rgb(${f(r)},${f(g)},${f(b)})`}

/* pip of suit si centred at (cx,cy) with size sz, optional flip */
function pip(x,dk,si,cx,cy,sz,flip,o={}){const S=dk.suits[si],col=o.col||inkStyle(x,dk,hex(S.ink),cx-sz/2,cy-sz/2,cx+sz/2,cy+sz/2),pap=o.pap||papHex(dk.paper);
  x.save();x.translate(cx,cy);if(flip)x.rotate(Math.PI);
  if(isClassic(dk,si))stamp(x,CLASSIC[si],0,0,sz,0,col,pap);else fitD(x,S.d,PAD.suit,0,0,sz,{mono:col,pap});
  x.restore()}
const L=235,M=375,R=515;
const PIPS=[null,[[1,0],[1,1]],[[1,0],[1,.5],[1,1]],[[0,0],[2,0],[0,1],[2,1]],[[0,0],[2,0],[1,.5],[0,1],[2,1]],[[0,0],[2,0],[0,.5],[2,.5],[0,1],[2,1]],
  [[0,0],[2,0],[1,.25],[0,.5],[2,.5],[0,1],[2,1]],[[0,0],[2,0],[1,.25],[0,.5],[2,.5],[1,.75],[0,1],[2,1]],
  [[0,0],[2,0],[0,1/3],[2,1/3],[1,.5],[0,2/3],[2,2/3],[0,1],[2,1]],[[0,0],[2,0],[1,1/6],[0,1/3],[2,1/3],[0,2/3],[2,2/3],[1,5/6],[0,1],[2,1]]];
const IDX={small:[74,44,96],normal:[100,58,112],huge:[150,82,138]};
function font(dk,px){const f=FONTS[dk.font]||FONTS.classic;return`${f[2]} ${Math.round(px*f[3])}px ${f[1]}`}

function index(x,dk,si,txt,col){const[fs,ps,mw]=IDX[dk.idx]||IDX.normal,cx=dk.idx==='huge'?112:100;
  for(const flip of[0,1]){x.save();if(flip){x.translate(TW,TH);x.rotate(Math.PI)}
    x.fillStyle=col;x.textAlign='center';x.textBaseline='alphabetic';x.font=font(dk,fs);const base=58+fs*.84;
    if(txt==='JOKER'){const lh=fs*.62;x.font=font(dk,fs*.6);for(let i=0;i<5;i++)x.fillText('JOKER'[i],cx-8,58+lh*(i+1),mw*.6)}
    else{x.fillText(txt,cx,base,mw);if(si>=0)pip(x,dk,si,cx,base+18+ps/2,ps,0)}
    x.restore()}}

function frameBox(x,dk,col){if(dk.border==='none')return;x.save();x.strokeStyle=col;x.lineWidth=5;const r=(a)=>{x.beginPath();x.roundRect(a,a,TW-2*a,TH-2*a,28);x.stroke()};
  if(dk.border==='line')r(52);if(dk.border==='double'){r(50);x.lineWidth=2.5;r(64)}
  if(dk.border==='ornate'){x.setLineDash([2,12]);x.lineWidth=7;r(54);x.setLineDash([]);x.lineWidth=2.5;r(66);x.fillStyle=col;for(const[a,b]of[[66,66],[TW-66,66],[66,TH-66],[TW-66,TH-66]]){x.beginPath();x.arc(a,b,10,0,7);x.fill()}}
  x.restore()}

/* default court figure in pad units (1000 x 790) */
function defaultCourt(x,dk,rk,si){const ink=hex(dk.suits[si].ink),blk='#1d1a17',skin='#f1cfae',gold='#d9a92e',pap=papHex(dk.paper);x.save();x.lineWidth=14;x.lineJoin='round';x.lineCap='round';x.strokeStyle=blk;
  const P=(d,f)=>{const p=path(d);x.fillStyle=f;x.fill(p);x.stroke(p)};
  P('M120 790C140 600 290 535 500 535C710 535 860 600 880 790Z',ink);
  P('M380 540L500 670L620 540Z',pap);
  if(rk==='Q')P('M330 420C300 560 330 650 300 720L420 600C390 520 380 470 370 420ZM670 420C700 560 670 650 700 720L580 600C610 520 620 470 630 420Z','#6b3b23');
  x.beginPath();x.arc(500,380,140,0,7);x.fillStyle=skin;x.fill();x.stroke();
  x.fillStyle=blk;for(const ex of[450,550]){x.beginPath();x.arc(ex,370,13,0,7);x.fill()}
  x.beginPath();x.arc(500,410,52,.25,Math.PI-.25);x.stroke();
  if(rk==='K'){P('M395 450C400 560 450 600 500 600C550 600 600 560 605 450C570 480 540 470 500 470C460 470 430 480 395 450Z','#8a5a35');x.save();x.translate(-50,-40);stamp(x,'crown',550,250,260,0,gold,ink);x.restore()}
  if(rk==='Q'){stamp(x,'crown',500,215,190,0,gold,ink);x.strokeStyle='#c8302c';x.beginPath();x.arc(500,425,24,.2,Math.PI-.2);x.stroke()}
  if(rk==='J'){P('M340 300C350 190 650 190 660 300Z',ink);P('M640 250C720 170 760 120 790 80C760 160 730 220 660 280Z',gold)}
  pip(x,dk,si,500,705,110,0,{col:pap,pap:ink});
  x.restore()}
function defaultJoker(x,dk){const blk='#1d1a17',red=hex(dk.suits[1].ink),gold='#d9a92e',skin='#f1cfae',pap=papHex(dk.paper);x.save();x.lineWidth=14;x.lineJoin='round';x.lineCap='round';x.strokeStyle=blk;
  const P=(d,f)=>{const p=path(d);x.fillStyle=f;x.fill(p);x.stroke(p)};
  P('M160 1578C170 1180 330 1060 500 1060C670 1060 830 1180 840 1578Z',red);
  P('M330 1080L400 1180L460 1090L500 1200L540 1090L600 1180L670 1080Z',gold);
  P('M290 700C200 560 120 520 90 600C200 590 240 660 300 760ZM710 700C800 560 880 520 910 600C800 590 760 660 700 760ZM400 600C420 420 470 360 500 300C530 360 580 420 600 600Z',blk);
  for(const[a,b]of[[90,600],[910,600],[500,300]]){x.beginPath();x.arc(a,b,40,0,7);x.fillStyle=gold;x.fill();x.stroke()}
  x.beginPath();x.arc(500,820,250,0,7);x.fillStyle=skin;x.fill();x.stroke();
  x.fillStyle=blk;for(const ex of[410,590]){x.beginPath();x.arc(ex,780,22,0,7);x.fill()}
  x.beginPath();x.arc(500,840,140,.15,Math.PI-.15);x.stroke();
  x.fillStyle=red;x.beginPath();x.arc(500,850,38,0,7);x.fill();x.stroke();
  stamp(x,'star',380,1380,150,-12,pap,blk);stamp(x,'star',620,1380,150,12,pap,blk);
  x.restore()}

const COURT={x:150,y:175,w:450,h:700};
function roundClip(x,o,r=38){if(o.square)return;x.beginPath();x.roundRect(0,0,TW,TH,r);x.clip()}
function linen(x,col){x.save();x.globalAlpha=.07;x.strokeStyle=col;x.lineWidth=1.2;for(let i=-TH;i<TW;i+=7){x.beginPath();x.moveTo(i,0);x.lineTo(i+TH,TH);x.stroke();x.beginPath();x.moveTo(i+TH,0);x.lineTo(i,TH);x.stroke()}x.restore()}

/* the card: i 0..51 = suit*13+rank, 52/53 jokers. o: {square, night} */
function drawFace(x,dk,i,W,H,o={}){if(dk.recipe==='force')i=0;
  x.save();x.scale(W/TW,H/TH);roundClip(x,o);
  const night=o.night&&dk.finish==='glow',pap=night?'#0d1712':papHex(dk.paper);x.fillStyle=pap;x.fillRect(0,0,TW,TH);
  if(dk.finish==='linen')linen(x,'#000');
  if(night){x.shadowColor='#9dffbf';x.shadowBlur=22}
  const nightInk=night?'#b9ffd0':null;
  const dkk=night?Object.assign(clone(dk),{suits:dk.suits.map(s=>Object.assign({},s,{ink:'__n'}))}):dk;
  if(i>=52){const col=nightInk||hex(i===52?dk.suits[0].ink:dk.suits[1].ink);frameBox(x,dkk,col);index(x,dkk,-1,'JOKER',col);
    x.save();x.translate(COURT.x,COURT.y);x.scale(COURT.w/1000,COURT.w/1000);x.beginPath();x.rect(0,0,1000,PAD.joker);x.clip();
    if(drawn(dk.joker))drawD(x,dk.joker,PAD.joker,{pap,mono:nightInk});else defaultJoker(x,dkk);x.restore();
    x.lineWidth=6;x.strokeStyle=col;x.strokeRect(COURT.x,COURT.y,COURT.w,COURT.h)}
  else{const si=(i/13)|0,r=i%13,S=dkk.suits[si],col=hex(S.ink),ink=inkStyle(x,dk,col,0,0,TW,TH);frameBox(x,dkk,col);index(x,dkk,si,RANKS[r],ink);
    if(r===0){pip(x,dkk,si,TW/2,TH/2-20,330,0);x.fillStyle=ink;x.textAlign='center';x.font=font(dk,42);x.fillText(('ACE OF '+S.name).toUpperCase(),TW/2,TH/2+250,470)}
    else if(r<10){const cols=dk.idx==='huge'?[262,375,488]:[L,M,R],y0=dk.idx==='huge'?250:235,y1=TH-y0,sz=dk.idx==='huge'?112:126;
      for(const[c,row]of PIPS[r])pip(x,dkk,si,cols[c],y0+row*(y1-y0),sz,row>.5)}
    else{const rk=RANKS[r],d=dk.courts[rk];for(const flip of[0,1]){x.save();if(flip){x.translate(TW,TH);x.rotate(Math.PI)}
        x.translate(COURT.x,COURT.y);x.scale(COURT.w/1000,COURT.w/1000);x.beginPath();x.rect(0,0,1000,PAD.court);x.clip();
        if(drawn(d))drawD(x,d,PAD.court,{pap,mono:nightInk});else defaultCourt(x,dkk,rk,si);x.restore()}
      x.lineWidth=6;x.strokeStyle=ink;x.strokeRect(COURT.x,COURT.y,COURT.w,COURT.h);x.beginPath();x.moveTo(COURT.x,TH/2);x.lineTo(COURT.x+COURT.w,TH/2);x.lineWidth=3;x.stroke();
      pip(x,dkk,si,COURT.x+48,COURT.y+48,62,0);pip(x,dkk,si,COURT.x+COURT.w-48,COURT.y+COURT.h-48,62,1)}}
  x.restore()}

/* ---------- back ---------- */
function drawBack(x,dk,W,H,o={}){const B=dk.back,A=hex(B.a),Bc=hex(B.b),pap=papHex(dk.paper);x.save();x.scale(W/TW,H/TH);roundClip(x,o);
  x.fillStyle=B.border?pap:A;x.fillRect(0,0,TW,TH);const m=B.border?56:0;x.save();x.beginPath();x.roundRect(m,m,TW-2*m,TH-2*m,B.border?22:0);x.clip();x.fillStyle=A;x.fillRect(0,0,TW,TH);
  x.fillStyle=Bc;x.strokeStyle=Bc;const P=B.pat;
  if(P==='stripes'){x.save();x.translate(TW/2,TH/2);x.rotate(-Math.PI/4);for(let i=-900;i<900;i+=56)x.fillRect(i,-900,24,1800);x.restore()}
  if(P==='checks'){for(let yy=0;yy<TH;yy+=62.5)for(let xx=0;xx<TW;xx+=62.5)if(((xx+yy)/62.5)%2<1)x.fillRect(xx,yy,62.5,62.5)}
  if(P==='lattice'){x.lineWidth=7;for(let i=-TH;i<TW+TH;i+=46){x.beginPath();x.moveTo(i,0);x.lineTo(i+TH,TH);x.stroke();x.beginPath();x.moveTo(i,0);x.lineTo(i-TH,TH);x.stroke()}}
  if(P==='dots'){for(let yy=0,k=0;yy<TH+40;yy+=48,k++)for(let xx=k%2?24:0;xx<TW+40;xx+=48){x.beginPath();x.arc(xx,yy,12,0,7);x.fill()}}
  if(P==='waves'){x.lineWidth=10;for(let yy=0;yy<TH+40;yy+=42){x.beginPath();for(let xx=0;xx<=TW;xx+=10)x.lineTo(xx,yy+Math.sin(xx/34)*12);x.stroke()}}
  if(P==='grid'){x.lineWidth=4;for(let v=25;v<TW;v+=50){x.beginPath();x.moveTo(v,0);x.lineTo(v,TH);x.stroke()}for(let v=25;v<TH;v+=50){x.beginPath();x.moveTo(0,v);x.lineTo(TW,v);x.stroke()}
    const rnd=mul(7);for(let n=0;n<70;n++){const a=25+50*((rnd()*15)|0),b=25+50*((rnd()*21)|0);x.fillRect(a-10,b-10,20,20)}}
  if(P==='spiral'){x.lineWidth=16;x.beginPath();for(let t=0;t<60;t+=.05){const r=t*11;x.lineTo(TW/2+Math.cos(t)*r,TH/2+Math.sin(t)*r)}x.stroke()}
  if(P==='sunburst'){x.save();x.translate(TW/2,TH/2);for(let k=0;k<32;k+=2){x.beginPath();x.moveTo(0,0);x.arc(0,0,1000,k*Math.PI/16,(k+1)*Math.PI/16);x.fill()}x.restore()}
  if(P==='suits'){for(let yy=0,k=0;yy<TH+60;yy+=88,k++)for(let xx=k%2?44:0,j=0;xx<TW+60;xx+=88,j++)pip(x,dk,(j+k)%4,xx,yy,46,0,{col:Bc,pap:A})}
  if(P==='damask'){for(let yy=0,k=0;yy<TH+120;yy+=130,k++)for(let xx=k%2?75:0;xx<TW+120;xx+=150){x.save();x.translate(xx,yy);x.lineWidth=5;
    for(let a=0;a<4;a++){x.rotate(Math.PI/2);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(10,-30,40,-40,30,-60);x.bezierCurveTo(20,-50,8,-40,0,-50);x.stroke()}x.beginPath();x.arc(0,0,9,0,7);x.fill();x.restore()}}
  x.restore();
  if(B.border){x.lineWidth=5;x.strokeStyle=A;x.beginPath();x.roundRect(m-12,m-12,TW-2*m+24,TH-2*m+24,30);x.stroke()}
  // medallion
  const R=150;x.beginPath();x.arc(TW/2,TH/2,R,0,7);x.fillStyle=pap;x.fill();x.lineWidth=12;x.strokeStyle=A;x.stroke();x.lineWidth=4;x.strokeStyle=Bc;x.beginPath();x.arc(TW/2,TH/2,R-16,0,7);x.stroke();
  x.save();x.beginPath();x.arc(TW/2,TH/2,R-22,0,7);x.clip();
  if(drawn(B.d)){x.translate(TW/2-(R-22),TH/2-(R-22));x.scale(2*(R-22)/1000,2*(R-22)/1000);drawD(x,B.d,PAD.back,{pap})}
  else{x.fillStyle=A;x.textAlign='center';x.textBaseline='middle';x.font=font(dk,170);x.fillText(((dk.name||'D').trim()[0]||'D').toUpperCase(),TW/2,TH/2+8,200)}
  x.restore();x.restore()}
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function face(dk,i,W,H,o){const c=canvas(W,H);drawFace(c.getContext('2d'),dk,i,W,H,o);return c}
function back(dk,W,H,o){const c=canvas(W,H);drawBack(c.getContext('2d'),dk,W,H,o);return c}
/* tuck box front: back art with a name label */
function box(dk,W,H){const c=back(dk,W,H,{square:true}),x=c.getContext('2d'),s=W/TW;x.save();x.scale(s,s);
  const y=TH*.72;x.fillStyle=papHex(dk.paper);x.strokeStyle='#1d1a17';x.lineWidth=6;x.beginPath();x.roundRect(70,y-70,TW-140,150,18);x.fill();x.stroke();
  x.fillStyle=hex(dk.suits[0].ink==='white'?'black':dk.suits[0].ink);x.textAlign='center';x.textBaseline='middle';x.font=font(dk,70);x.fillText(dk.name||'Untitled deck',TW/2,y+4,TW-190);
  x.font='400 30px "Special Elite",monospace';x.fillStyle='#1d1a17';x.fillText('PRINTED AT DECK PRESS',TW/2,y+62);x.restore();return c}
const cardName=i=>i>=52?'Joker '+(i-51):RNAME[i%13]+' of '+SNAMES[(i/13)|0];

/* ---------- print files (MPC poker: 750 x 1050 trim + 36 px bleed) ---------- */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let j=0;j<8;j++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c}return t})();
function crc32(u){let c=~0;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return(~c)>>>0}
function makeZip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  for(const f of files){const nm=enc.encode(f.name),crc=crc32(f.data),sz=f.data.length,h=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);h.setUint32(14,crc,true);h.setUint32(18,sz,true);h.setUint32(22,sz,true);h.setUint16(26,nm.length,true);parts.push(h,nm,f.data);
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint16(14,0x21,true);c.setUint32(16,crc,true);c.setUint32(20,sz,true);c.setUint32(24,sz,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cen.push(c,nm);
    off+=30+nm.length+sz}
  const cs=cen.reduce((a,p)=>a+p.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,e],{type:'application/zip'})}
const png=cv=>new Promise(res=>cv.toBlob(b=>b.arrayBuffer().then(a=>res(new Uint8Array(a))),'image/png'));
function bleed(cv){const o=canvas(TW+2*BL,TH+2*BL),x=o.getContext('2d');x.drawImage(cv,BL,BL,TW,TH);
  const strip=(sx,sy,sw,sh,dx,dy,fx,fy)=>{x.save();x.translate(dx+(fx?sw:0),dy+(fy?sh:0));x.scale(fx?-1:1,fy?-1:1);x.drawImage(cv,sx,sy,sw,sh,0,0,sw,sh);x.restore()};
  strip(0,0,BL,TH,0,BL,1,0);strip(TW-BL,0,BL,TH,BL+TW,BL,1,0);strip(0,0,TW,BL,BL,0,0,1);strip(0,TH-BL,TW,BL,BL,BL+TH,0,1);
  strip(0,0,BL,BL,0,0,1,1);strip(TW-BL,0,BL,BL,BL+TW,0,1,1);strip(0,TH-BL,BL,BL,0,BL+TH,1,1);strip(TW-BL,TH-BL,BL,BL,BL+TW,BL+TH,1,1);return o}
const slug=s=>(s||'deck').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'deck';
async function mpcZip(dk,progress){const dir=slug(dk.name)+'-mpc/',files=[];
  for(let i=0;i<54;i++){progress&&progress(i);files.push({name:dir+'front-'+String(i+1).padStart(2,'0')+'-'+slug(cardName(i))+'.png',data:await png(bleed(face(dk,i,TW,TH,{square:true})))});await new Promise(r=>setTimeout(r,0))}
  files.push({name:dir+'back.png',data:await png(bleed(back(dk,TW,TH,{square:true})))});
  files.push({name:dir+'box-front.png',data:await png(bleed(box(dk,TW,TH)))});
  files.push({name:dir+'README.txt',data:new TextEncoder().encode(`${dk.name}: files for MakePlayingCards (makeplayingcards.com)

Every image is 822 x 1122 px at 300 dpi: 2.5" x 3.5" poker size plus 36 px of bleed on each side.
The corners are square on purpose. MPC cuts and rounds them.

1. On makeplayingcards.com choose Playing Cards > Poker Size (2.5" x 3.5"), 54 cards.
2. Fronts: choose "different images" and upload front-01 to front-54 (they are in deck order).
3. Backs: choose "same image for all" and upload back.png.
4. Tuck box (optional): put box-front.png on the front panel of MPC's poker tuck box template.
5. Check MPC's preview, then order.

Designed by you at Deck Press, kaifun.fun/deckpress.html
`)});
  return makeZip(files)}
/* one big sheet of all 54 + back */
function sheet(dk,w=180){const h=w*1.4,cols=11,c=canvas(cols*w+12,5*h+12),x=c.getContext('2d');x.fillStyle='#2a221c';x.fillRect(0,0,c.width,c.height);
  for(let i=0;i<55;i++){const X=6+(i%cols)*w+4,Y=6+((i/cols)|0)*h+4;x.drawImage(i<54?face(dk,i,w-8,h-8):back(dk,w-8,h-8),X,Y)}return c}

return{TW,TH,INKS,PAPERS,FONTS,BACKS,FINISH,RECIPES,SYMS,ST,RANKS,RNAME,SNAMES,PAD,hex,papHex,emptyD,drawn,strokes,newDeck,clone,
  drawD,fitD,bbox,symM,stamp,pip,drawFace,drawBack,face,back,box,cardName,mpcZip,sheet,canvas,mul,slug}})();
