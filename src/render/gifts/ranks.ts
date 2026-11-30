// The Gifts (M7, owner-approved 30 Nov 2026): Rank Emblems. Each picture is a sticker on the 100 × 100 grid; `id` makes its
// gradients and clip paths unique on the page.
// @ts-nocheck: drawing data (SVG strings built from numbers); test/render-gifts.test.ts checks every picture.
import { INK, S, S2, S3, sticker as st, spark, shine, fit, grad } from "./kit";
let K=.96; const sticker=(a,b)=>fit(K,st(a,b));
const METAL={bronze:["#f2b27a","#c07a3e","#8a4f24"],silver:["#ffffff","#c9cdd6","#8d95a6"],gold:["#fff1a8","#f2c230","#c98a1a"],plat:["#ffffff","#d9e4ec","#9fb2c2"]};
const mg=(id,m)=>grad(id,[[0,METAL[m][0]],[.55,METAL[m][1]],[1,METAL[m][2]]]);
const star5=(cx,cy,r,fill)=>{let d="";for(let i=0;i<10;i++){const a=(i*36-90)*Math.PI/180,rr=i%2?r*.45:r;d+=(i?"L":"M")+(cx+rr*Math.cos(a)).toFixed(1)+" "+(cy+rr*Math.sin(a)).toFixed(1);}return `<path d="${d}Z" fill="${fill}" ${S2}/>`;};
const laurel=(s,col="#5cae5a")=>`<g transform="translate(50 0) scale(${s} 1) translate(-50 0)"><path d="M40 88Q18 80 14 52" fill="none" stroke="${INK}" stroke-width="2"/>`
  +[[16,56,-30],[19,65,-45],[24,73,-60],[31,80,-75],[38,86,-88]].map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="3.4" ry="6.4" transform="rotate(${a} ${x} ${y})" fill="${col}" ${S3}/>`).join("")+`</g>`;
const shield="M50 6L84 16V46Q84 76 50 94Q16 76 16 46V16Z";

// ---- Bronze Badge (1,000): a bronze shield with a star and a ribbon ----
const bronze=(id)=>{ K=.96;
  return sticker(`<path d="${shield}"/><path d="M12 70H88V86H12Z"/>`,
    `<defs>${mg(id+"m","bronze")}${grad(id+"i",[[0,"#c07a3e"],[1,"#7a4420"]])}</defs>`
   +`<path d="${shield}" fill="url(#${id}m)" ${S}/><path d="M50 14L76 22V46Q76 70 50 84Q24 70 24 46V22Z" fill="url(#${id}i)" ${S2}/>`
   +star5(50,44,15,"#f6c48a")+`<path d="M44 38l4-4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`
   +`<path d="M10 72H90L84 79L90 86H10L16 79Z" fill="#b8452f" ${S2}/><path d="M22 76H78" stroke="#e8866e" stroke-width="1.6"/>`
   +shine("M22 20L26 46",2.4,.6)+spark(88,10,4.6)+spark(12,12,3.2));
};

// ---- Silver Badge (2,000): a scalloped silver medal on a blue ribbon ----
const silver=(id)=>{ K=.96;
  let sc="";for(let i=0;i<16;i++){const a=i*22.5*Math.PI/180;sc+=`<circle cx="${(50+Math.cos(a)*30).toFixed(1)}" cy="${(58+Math.sin(a)*30).toFixed(1)}" r="5.4"/>`;}
  return sticker(`<path d="M30 4H48L56 34H38ZM70 4H52L44 34H62Z"/><circle cx="50" cy="58" r="36"/>`,
    `<defs>${mg(id+"m","silver")}</defs>`
   +`<path d="M28 4H46L56 34H38Z" fill="#3d74c4" ${S2}/><path d="M72 4H54L44 34H62Z" fill="#5a8fd8" ${S2}/><path d="M33 6l9 26M67 6l-9 26" stroke="#fff" stroke-width="1.6" opacity=".6"/>`
   +`<g fill="url(#${id}m)" ${S}>${sc}</g><g fill="url(#${id}m)">${sc}</g>`
   +`<circle cx="50" cy="58" r="24" fill="url(#${id}m)" ${S2}/><circle cx="50" cy="58" r="19" fill="none" stroke="#8d95a6" stroke-width="1.4"/>`
   +star5(50,58,13,"#fbfcff")+`<circle cx="50" cy="58" r="3" fill="#7fc8f8" ${S3}/>`
   +shine("M32 48q4-10 14-12",2.4,.9)+spark(90,30,4.6)+spark(10,40,3.2));
};

// ---- Gold Badge (3,000, a year of math): a golden shield with wings and a laurel ----
const gold=(id)=>{ K=.96;
  const wing=(s)=>`<g transform="translate(50 0) scale(${s} 1) translate(-50 0)"><path d="M30 30Q14 22 2 26Q6 32 12 34Q4 36 2 42Q10 46 16 44Q10 50 10 56Q20 56 30 48Z" fill="#fff1a8" ${S2}/><path d="M28 34Q16 30 8 30M28 40Q18 40 10 42M28 46Q20 48 14 52" fill="none" stroke="#d9a520" stroke-width="1.2"/></g>`;
  return sticker(`<path d="M30 30Q14 22 2 26Q4 42 10 56Q20 56 30 48ZM70 30Q86 22 98 26Q96 42 90 56Q80 56 70 48Z"/><path d="M50 10L76 18V44Q76 70 50 86Q24 70 24 44V18Z"/><ellipse cx="50" cy="86" rx="36" ry="10"/>`,
    `<defs>${mg(id+"m","gold")}${grad(id+"r",[[0,"#e8562f"],[1,"#a8302b"]])}</defs>`
   +wing(1)+wing(-1)+laurel(1,"#e8b33a")+laurel(-1,"#e8b33a")
   +`<path d="M50 10L76 18V44Q76 70 50 86Q24 70 24 44V18Z" fill="url(#${id}m)" ${S}/><path d="M50 18L68 24V44Q68 64 50 76Q32 64 32 44V24Z" fill="url(#${id}r)" ${S2}/>`
   +star5(50,44,12,"#fff1a8")+`<circle cx="50" cy="10" r="4" fill="#7fc8f8" ${S2}/>`
   +shine("M30 22L33 46",2.4,.7)+spark(90,82,4.6)+spark(10,82,3.4)+spark(50,96,2.6));
};

// ---- Platinum Badge (5,000): a platinum hexagon with a teal gem in a silver laurel ----
const platinum=(id)=>{ K=.96;
  const hex="M50 8L84 28V68L50 88L16 68V28Z";
  return sticker(`<path d="${hex}"/><circle cx="50" cy="50" r="44"/>`,
    `<defs>${mg(id+"m","plat")}${grad(id+"g",[[0,"#c8fff2"],[.5,"#2aa198"],[1,"#1a6e66"]])}</defs>`
   +laurel(1,"#c9d6e2")+laurel(-1,"#c9d6e2")+`<g transform="translate(0 -40) scale(1 1)">${""}</g>`
   +`<path d="${hex}" fill="url(#${id}m)" ${S}/><path d="M50 16L77 32V64L50 80L23 64V32Z" fill="none" stroke="#9fb2c2" stroke-width="1.6"/>`
   +`<path d="M50 30L64 42L50 68L36 42Z" fill="url(#${id}g)" ${S2}/><path d="M36 42H64M50 30L44 42L50 68L56 42Z" fill="none" stroke="#1a6e66" stroke-width="1"/><path d="M44 36l-3 5h6z" fill="#fff" opacity=".8"/>`
   +[[50,22],[72,50],[28,50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#fbfcff" ${S3}/>`).join("")
   +shine("M22 34L22 60",2.4,.8)+spark(88,12,4.6)+spark(12,12,3.4));
};

// ---- Diamond Badge (7,500): a brilliant-cut diamond throwing rays of light ----
const diamond=(id)=>{ K=.96;
  return sticker(`<circle cx="50" cy="50" r="44"/>`,
    `<defs>${grad(id+"a",[[0,"#e8fbff"],[1,"#7fc8f8"]])}${grad(id+"b",[[0,"#bfe6ff"],[1,"#4f9fd6"]])}<radialGradient id="${id}r"><stop offset="0" stop-color="#fff6c9"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/></radialGradient></defs>`
   +`<circle cx="50" cy="50" r="44" fill="#3a2f6e" ${S}/><circle cx="50" cy="50" r="40" fill="none" stroke="#a582e8" stroke-width="1.4"/>`
   +[...Array(12)].map((_,i)=>`<path d="M50 50L${(50+Math.cos((i*30-90)*Math.PI/180-.08)*40).toFixed(1)} ${(50+Math.sin((i*30-90)*Math.PI/180-.08)*40).toFixed(1)}L${(50+Math.cos((i*30-90)*Math.PI/180+.08)*40).toFixed(1)} ${(50+Math.sin((i*30-90)*Math.PI/180+.08)*40).toFixed(1)}Z" fill="#fff6c9" opacity=".22"/>`).join("")
   +`<circle cx="50" cy="50" r="30" fill="url(#${id}r)"/>`
   +`<path d="M30 38L38 28H62L70 38L50 74Z" fill="url(#${id}a)" ${S}/>`
   +`<path d="M30 38H70M38 28L44 38L50 28L56 38L62 28M44 38L50 74L56 38" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
   +`<path d="M56 38L70 38L50 74Z" fill="url(#${id}b)" opacity=".8"/><path d="M38 28L44 38H30Z" fill="#fff" opacity=".8"/><path d="M50 28L56 38H44Z" fill="#fff" opacity=".5"/>`
   +`<path d="M30 38L38 28H62L70 38L50 74Z" fill="none" ${S}/>`
   +spark(30,62,3.6,"#fff")+spark(70,22,3,"#fff")+spark(72,64,2.4,"#fff")+spark(90,10,4.4)+spark(10,90,3.4));
};

// ---- Legend Crown (10,000): a golden crown set with jewels, on violet velvet, in a laurel ----
const crown=(id)=>{ K=.96;
  const c="M18 72L14 34L32 50L50 22L68 50L86 34L82 72Z";
  return sticker(`<path d="${c}"/><circle cx="14" cy="32" r="6"/><circle cx="50" cy="20" r="7"/><circle cx="86" cy="32" r="6"/><path d="M14 68H86V86H14Z"/><ellipse cx="50" cy="88" rx="40" ry="8"/>`,
    `<defs>${mg(id+"m","gold")}</defs>`
   +laurel(1,"#e8b33a")+laurel(-1,"#e8b33a")
   +`<path d="M24 66Q50 56 76 66V72H24Z" fill="#7c4fc0" ${S2}/>`
   +`<path d="${c}" fill="url(#${id}m)" ${S}/>`
   +`<path d="M22 66L20 46L32 56L50 34L68 56L80 46L78 66Z" fill="none" stroke="#c98a1a" stroke-width="1.2" opacity=".8"/>`
   +`<rect x="14" y="68" width="72" height="14" rx="4" fill="url(#${id}m)" ${S}/>`
   +[[26,75,"#d8433b"],[38,75,"#7fc8f8"],[50,75,"#7cc24f"],[62,75,"#7fc8f8"],[74,75,"#d8433b"]].map(([x,y,col],i)=>i%2?`<circle cx="${x}" cy="${y}" r="3" fill="${col}" ${S3}/>`:`<path d="M${x} ${y-4.4}L${x+3.6} ${y}L${x} ${y+4.4}L${x-3.6} ${y}Z" fill="${col}" ${S3}/>`).join("")
   +`<circle cx="14" cy="32" r="4.4" fill="#fbfcff" ${S2}/><circle cx="50" cy="20" r="5.4" fill="#d8433b" ${S2}/><circle cx="86" cy="32" r="4.4" fill="#fbfcff" ${S2}/>`
   +`<path d="M50 40L54 50L50 58L46 50Z" fill="#7fc8f8" ${S3}/><circle cx="31" cy="58" r="2.6" fill="#7cc24f" ${S3}/><circle cx="69" cy="58" r="2.6" fill="#7cc24f" ${S3}/>`
   +`<path d="M48.4 18.4q1-1.6 2.6-1.4" stroke="#fff" stroke-width="1.2" fill="none"/>`
   +shine("M22 40L24 64",2.4,.7)+spark(30,10,4.6)+spark(72,8,3.6)+spark(94,58,3)+spark(6,58,3));
};

/** Rank Emblems: each gift's picture, by gift id. */
export const ART: Record<string, (id: string) => string> = {
  "bronze-badge": bronze,
  "silver-badge": silver,
  "gold-badge": gold,
  "platinum-badge": platinum,
  "diamond-badge": diamond,
  "legend-crown": crown,
};
