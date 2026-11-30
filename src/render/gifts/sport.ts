// The Gifts (M7, owner-approved 30 Nov 2026): Game Day. Each picture is a sticker on the 100 × 100 grid; `id` makes its
// gradients and clip paths unique on the page.
// @ts-nocheck: drawing data (SVG strings built from numbers); test/render-gifts.test.ts checks every picture.
import { INK, S, S2, S3, sticker as st, spark, shine, fit, grad } from "./kit";
let K=.96; const sticker=(a,b)=>fit(K,st(a,b));
const rg=(id,stops,cx=.35,cy=.35)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".75">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;

// ---- Basketball: orange leather, black seams, a swish of motion ----
const basketball=(id)=>{ K=.96;
  return sticker(`<circle cx="52" cy="50" r="38"/>`,
    `<defs>${rg(id+"b",[[0,"#ffb070"],[.7,"#ec7a2c"],[1,"#c9561a"]])}<clipPath id="${id}c"><circle cx="52" cy="50" r="36"/></clipPath></defs>`
   +`<path d="M4 34h10M2 46h8M6 58h8" stroke="#f39b2b" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`
   +`<circle cx="52" cy="50" r="36" fill="url(#${id}b)" ${S}/>`
   +`<g clip-path="url(#${id}c)" fill="none" stroke="#3a2030" stroke-width="2.4"><path d="M16 50H88M52 14V86"/><path d="M26 22Q40 50 26 78"/><path d="M78 22Q64 50 78 78"/></g>`
   +[[30,36],[40,64],[64,34],[70,62],[58,72],[38,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".8" fill="#b85418" opacity=".7"/>`).join("")
   +`<circle cx="52" cy="50" r="36" fill="none" ${S}/>`+shine("M28 30q8-12 22-15",3,.6)+spark(88,12,4.6)+spark(90,88,3.2));
};

// ---- Soccer Ball: classic panels, crisp white and deep ink, a grass tuft ----
const soccer=(id)=>{ K=.96;
  const pent=(cx,cy,r,rot)=>{let d="";for(let i=0;i<5;i++){const a=(rot+i*72-90)*Math.PI/180;d+=(i?"L":"M")+(cx+r*Math.cos(a)).toFixed(1)+" "+(cy+r*Math.sin(a)).toFixed(1);}return d+"Z";};
  return sticker(`<circle cx="50" cy="48" r="38"/><ellipse cx="50" cy="88" rx="34" ry="7"/>`,
    `<defs>${rg(id+"w",[[0,"#ffffff"],[.75,"#f1eee6"],[1,"#d4cfc4"]])}<clipPath id="${id}c"><circle cx="50" cy="48" r="36"/></clipPath></defs>`
   +`<path d="M16 88q4-8 8 0q4-10 8 0q4-8 8 0q4-6 8 0q4-10 8 0q4-8 8 0q4-8 8 0q4-6 6 0" fill="#7cc24f" ${S2}/>`
   +`<circle cx="50" cy="48" r="36" fill="url(#${id}w)" ${S}/>`
   +`<g clip-path="url(#${id}c)"><path d="${pent(50,46,11,0)}" fill="#2f2a45"/>`
   +[0,72,144,216,288].map(a=>{const r=Math.PI*(a-90)/180,x=50+Math.cos(r)*30,y=46+Math.sin(r)*30;return `<path d="${pent(x,y,10,a+36)}" fill="#2f2a45"/><path d="M${(50+Math.cos(r)*11).toFixed(1)} ${(46+Math.sin(r)*11).toFixed(1)}L${(50+Math.cos(r)*21).toFixed(1)} ${(46+Math.sin(r)*21).toFixed(1)}" stroke="#2f2a45" stroke-width="1.6"/>`;}).join("")
   +`<path d="M22 30q12 4 18 0M60 26q8 6 18 2M24 66q8-4 14 4M62 70q8-8 16-4" fill="none" stroke="#b8b2a6" stroke-width="1.4"/></g>`
   +`<circle cx="50" cy="48" r="36" fill="none" ${S}/>`+shine("M24 34q6-12 18-16",3,.8)+spark(90,14,4.6)+spark(10,14,3.2));
};

// ---- Surfboard: a long board in sunset colours with a wave behind it ----
const surfboard=(id)=>{ K=.96;
  const board="M50 4Q66 20 66 54Q66 84 50 96Q34 84 34 54Q34 20 50 4Z";
  return sticker(`<g transform="rotate(24 50 50)"><path d="${board}"/></g><path d="M4 80Q20 56 40 64Q56 70 62 86H4Z"/>`,
    `<defs>${grad(id+"s",[[0,"#f07b6a"],[.5,"#f6d55c"],[1,"#2aa198"]])}<clipPath id="${id}c"><path d="${board}"/></clipPath></defs>`
   +`<path d="M2 86Q14 58 36 62Q54 66 60 86Z" fill="#3d74c4" ${S}/><path d="M8 84Q16 64 34 66Q46 68 50 76Q40 70 32 76Q28 70 20 74Q14 78 12 86Z" fill="#7fc8f8"/>`
   +`<path d="M30 64q-4 6 2 10q6 2 6-4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`
   +`<g transform="rotate(24 50 50)"><path d="${board}" fill="url(#${id}s)" ${S}/>`
   +`<g clip-path="url(#${id}c)"><path d="M44 0V100" stroke="#fff" stroke-width="2.4" opacity=".8"/><path d="M56 0V100" stroke="#fff" stroke-width="1.2" opacity=".6"/>`
   +`<path d="M34 38L66 30V36L34 44Z" fill="#fff" opacity=".85"/></g>`
   +`<path d="M50 76l3.2 6.4 7 1-5 5 1.2 7-6.4-3.4-6.4 3.4 1.2-7-5-5 7-1z" transform="translate(0 -12) scale(1)" fill="#fff6c9" ${S3}/>`
   +shine("M40 22Q38 40 39 60",2.4,.6)+`</g>`
   +spark(86,14,4.6)+spark(86,64,3.2));
};

// ---- BMX: a teal frame, chunky tyres, pegs and a high handlebar ----
const bmx=(id)=>{ K=.96;
  const wheel=(x)=>`<circle cx="${x}" cy="66" r="18" fill="#3a2f45" ${S}/><circle cx="${x}" cy="66" r="12.4" fill="#f7f1e3" ${S2}/>`+[0,30,60,90,120,150].map(a=>`<path d="M${x} 66l${(12*Math.cos(a*Math.PI/180)).toFixed(1)} ${(12*Math.sin(a*Math.PI/180)).toFixed(1)}M${x} 66l${(-12*Math.cos(a*Math.PI/180)).toFixed(1)} ${(-12*Math.sin(a*Math.PI/180)).toFixed(1)}" stroke="#9aa3b3" stroke-width=".9"/>`).join("")+`<circle cx="${x}" cy="66" r="3" fill="#f6d55c" ${S3}/>`;
  const tube=(d)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#2aa198" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  return sticker(`<circle cx="22" cy="66" r="20"/><circle cx="78" cy="66" r="20"/><path d="M22 66L40 44H72L78 66Z"/><path d="M66 22H84V30H66Z"/><path d="M30 34H48V40H30Z"/>`,
    wheel(22)+wheel(78)
   +tube("M22 66L40 46L52 66L22 66M40 46H70L52 66M70 46L78 66M70 46L74 28")
   +`<path d="M64 24Q74 18 84 26" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M64 24Q74 18 84 26" fill="none" stroke="#3a2f45" stroke-width="2.8" stroke-linecap="round"/><path d="M80 23l6 4" stroke="#f07b6a" stroke-width="3.4" stroke-linecap="round"/>`
   +`<path d="M40 46L37 38" ${S2}/><path d="M30 36Q38 32 46 36L44 40H32Z" fill="#3a2f45" ${S2}/>`
   +`<circle cx="52" cy="66" r="5" fill="#c9cdd6" ${S2}/><path d="M52 66l5 6h4" fill="none" ${S2}/>`
   +`<rect x="14" y="64" width="8" height="4" rx="2" fill="#f07b6a" ${S3}/><rect x="78" y="64" width="8" height="4" rx="2" fill="#f07b6a" ${S3}/>`
   +spark(50,14,4.6)+spark(12,30,3.2)+spark(92,92,2.8));
};

// ---- Snowboard: a mountain graphic on the board, bindings, flying snow ----
const snowboard=(id)=>{ K=.96;
  const board="M40 2H60Q67 2 67 12V88Q67 98 60 98H40Q33 98 33 88V12Q33 2 40 2Z";
  return sticker(`<g transform="rotate(-38 50 50)"><path d="${board}"/></g>`,
    `<defs>${grad(id+"b",[[0,"#3d74c4"],[1,"#9b59b6"]])}<clipPath id="${id}c"><path d="${board}"/></clipPath></defs>`
   +`<g transform="rotate(-38 50 50)"><path d="${board}" fill="url(#${id}b)" ${S}/>`
   +`<g clip-path="url(#${id}c)"><path d="M30 76L42 56L48 63L56 48L70 70V100H30Z" fill="#fff" opacity=".92"/><path d="M42 56l-3 5 3-2 3 3zM56 48l-4 7 4-3 4 3z" fill="#7fc8f8"/>`
   +`<circle cx="56" cy="22" r="5" fill="#f6d55c"/><path d="M30 82Q50 74 70 82" fill="none" stroke="#7fc8f8" stroke-width="2"/></g>`
   +[30,64].map(y=>`<rect x="31" y="${y}" width="38" height="8" rx="4" fill="#3a2f45" ${S2}/><rect x="35" y="${y+2.2}" width="30" height="3.6" rx="1.8" fill="#f07b6a"/>`).join("")
   +shine("M38 10Q37 40 37.6 76",2,.6)+`</g>`
   +[[14,74],[20,84],[86,22],[80,12],[90,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#fff" ${S3}/>`).join("")+spark(16,18,4.6)+spark(86,82,3.4));
};

// ---- Boxing Gloves: a red pair laced together, hanging ----
const gloves=(id)=>{ K=.96;
  const glove=(x,tilt,fill,dark)=>`<g transform="rotate(${tilt} ${x} 50)"><path d="M${x-15} 52Q${x-18} 24 ${x} 22Q${x+18} 22 ${x+17} 46Q${x+18} 66 ${x+8} 72H${x-10}Q${x-16} 66 ${x-15} 52Z" fill="${fill}" ${S}/>`
    +`<path d="M${x-15} 52Q${x-24} 48 ${x-22} 38Q${x-18} 34 ${x-14} 40" fill="${fill}" ${S2}/>`
    +`<path d="M${x+6} 26Q${x+18} 32 ${x+16} 50Q${x+16} 64 ${x+8} 70Q${x+12} 50 ${x+6} 26Z" fill="${dark}" opacity=".55"/>`
    +`<rect x="${x-12}" y="70" width="22" height="14" rx="3" fill="#fbf8f2" ${S2}/><path d="M${x-12} 76h22" stroke="#e4dfd3" stroke-width="1.6"/>`
    +`<path d="M${x-8} 30q4-6 12-6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"/></g>`;
  return sticker(`<path d="M34 6Q50 0 66 6V20H34Z"/><circle cx="32" cy="48" r="26"/><circle cx="68" cy="48" r="26"/><path d="M18 64H82V88H18Z"/>`,
    `<path d="M32 24Q36 4 50 4Q64 4 68 24" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M32 24Q36 4 50 4Q64 4 68 24" fill="none" stroke="#fbf8f2" stroke-width="2" stroke-linecap="round"/>`
   +glove(32,-10,"#d8433b","#a8302b")+glove(68,10,"#d8433b","#a8302b")
   +`<path d="M24 82l4 0M66 84l4 0" stroke="#d8433b" stroke-width="2" stroke-linecap="round"/>`
   +spark(10,14,4.4)+spark(90,14,3.4)+spark(50,92,2.8));
};

// ---- Racing Helmet: glossy white with a speed stripe and a tinted visor ----
const racing=(id)=>{ K=.96;
  const shell="M14 60Q12 20 50 16Q86 16 90 48L92 66Q92 76 82 78H30Q14 78 14 60Z";
  return sticker(`<path d="${shell}"/><path d="M28 76H86V86H28Z"/>`,
    `<defs>${grad(id+"v",[[0,"#3a2f45"],[.5,"#5a3fb8"],[1,"#2aa198"]],false)}<clipPath id="${id}c"><path d="${shell}"/></clipPath></defs>`
   +`<path d="M30 76H86V82Q86 86 82 86H34Q30 86 30 82Z" fill="#3a2f45" ${S2}/>`
   +`<path d="${shell}" fill="#fbf8f2" ${S}/>`
   +`<g clip-path="url(#${id}c)"><path d="M10 40Q40 22 70 18L74 24Q42 30 12 50Z" fill="#d8433b"/><path d="M12 54Q40 34 74 26L76 30Q44 40 14 60Z" fill="#f6d55c"/>`
   +`<path d="M14 64Q30 76 46 78H10Z" fill="#e4dfd3"/></g>`
   +`<path d="M48 40Q60 32 84 36Q92 40 92 52Q92 60 84 62H56Q46 60 46 50Q46 44 48 40Z" fill="url(#${id}v)" ${S}/>`
   +`<path d="M54 42q10-4 24-3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/><path d="M58 56l18-1" stroke="#fff" stroke-width="1.2" opacity=".4"/>`
   +`<circle cx="50" cy="52" r="2.4" fill="#c9cdd6" ${S3}/>`
   +shine("M22 40q8-16 26-20",3,.7)
   +`<path d="M2 30h8M0 40h6M4 50h6" stroke="#7fc8f8" stroke-width="2.4" stroke-linecap="round" opacity="0"/>`
   +spark(90,14,4.6)+spark(10,86,3.2));
};

/** Game Day: each gift's picture, by gift id. */
export const ART: Record<string, (id: string) => string> = {
  "basketball": basketball,
  "soccer-ball": soccer,
  "surfboard": surfboard,
  "bmx": bmx,
  "snowboard": snowboard,
  "boxing-gloves": gloves,
  "racing-helmet": racing,
};
