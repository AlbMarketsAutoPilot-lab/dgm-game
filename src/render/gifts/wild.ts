// The Gifts (M7, owner-approved 30 Nov 2026): Wild Aesthetic. Each picture is a sticker on the 100 × 100 grid; `id` makes its
// gradients and clip paths unique on the page.
// @ts-nocheck: drawing data (SVG strings built from numbers); test/render-gifts.test.ts checks every picture.
import { INK, S, S2, S3, sticker as st, spark, shine, fit, grad } from "./kit";
let K=.96; const sticker=(a,b)=>fit(K,st(a,b));
const rg=(id,stops,cx=.35,cy=.35)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".75">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;

// ---- Mushroom: a red cap with cream spots, moss and a tiny sprout ----
const mushroom=(id)=>{ K=.96;
  const sil=`<path d="M8 52Q8 12 50 10Q92 12 92 52Q92 60 50 60Q8 60 8 52Z"/><path d="M36 56Q34 84 30 90H70Q66 84 64 56Z"/><ellipse cx="50" cy="90" rx="38" ry="7"/>`;
  return sticker(sil,
    `<ellipse cx="50" cy="90" rx="38" ry="7" fill="#7cc24f" ${S2}/><path d="M18 88q3-4 6 0M30 92q3-4 6 0M64 92q3-4 6 0M76 88q3-4 6 0" fill="none" stroke="#4e9a35" stroke-width="1.4" stroke-linecap="round"/>`
   +`<path d="M36 56Q35 82 31 90H69Q65 82 64 56Z" fill="#f7efdc" ${S}/><path d="M58 58Q60 80 64 90H69Q65 82 64 56Z" fill="#e2d2ae"/>`
   +`<path d="M40 64q2 10 0 20M48 66q1 10 0 20" stroke="#e2d2ae" stroke-width="1.2" fill="none"/>`
   +`<path d="M14 56Q30 64 50 64Q70 64 86 56Q70 58 50 58Q30 58 14 56Z" fill="#efe2c4" ${S2}/>`
   +`<path d="M8 52Q8 12 50 10Q92 12 92 52Q92 60 50 60Q8 60 8 52Z" fill="#d8433b" ${S}/><path d="M66 16Q90 28 91 50Q90 58 72 59Q84 40 66 16Z" fill="#a8302b" opacity=".6"/>`
   +[[30,28,6],[52,22,5],[70,34,6.4],[22,46,4],[44,42,4.6],[62,50,3.4],[80,48,3.6]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.8}" fill="#fff4e4" ${S3}/>`).join("")
   +shine("M18 36q6-16 22-22",2.6,.7)
   +`<path d="M84 90v-8" ${S3}/><path d="M84 84q-6-4-8 0q4 3 8 0zM84 84q6-4 8 0q-4 3-8 0z" fill="#7cc24f" ${S3}/>`
   +spark(92,14,4.4)+spark(8,76,3.2));
};

// ---- Monstera Leaf: a big split leaf, deep green, with a soft sheen ----
const monstera=(id)=>{ K=.96;
  const leaf="M48 92Q44 74 46 62Q20 64 10 44Q6 24 26 12Q42 4 60 8Q86 14 92 38Q96 62 72 70Q58 72 50 66Q50 78 54 92Z";
  return sticker(`<path d="${leaf}"/>`,
    `<defs>${grad(id+"l",[[0,"#5cb85c"],[1,"#2f7a45"]])}<clipPath id="${id}c"><path d="${leaf}"/></clipPath></defs>`
   +`<path d="${leaf}" fill="url(#${id}l)" ${S}/>`
   +`<g clip-path="url(#${id}c)">`
   +[[-1,22,24],[-1,16,38],[-1,24,52],[1,74,20],[1,82,36],[1,76,54]].map(([s,x,y])=>`<path d="M${50+s*9} ${y+4}L${x-s*6} ${y}" stroke="#f7f1e3" stroke-width="4.6" stroke-linecap="round"/>`).join("")
   
   +`<path d="M48 90Q46 50 52 12" fill="none" stroke="#9fd17f" stroke-width="2.2" stroke-linecap="round"/>`
   +`<path d="M50 30L30 20M49 44L26 40M50 58L34 60M51 28L70 20M51 42L76 38M50 56L70 62" stroke="#3f8f4a" stroke-width="1.2"/>`
   +`<path d="M20 30Q30 14 48 10" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".4"/></g>`
   +`<path d="${leaf}" fill="none" ${S}/>`
   +spark(88,84,4.4)+spark(12,70,3.2));
};

// ---- Cactus: a round cactus in a terracotta pot, a pink flower on top ----
const cactus=(id)=>{ K=.96;
  const sil=`<path d="M30 60Q26 20 50 16Q74 20 70 60Z"/><path d="M30 46Q14 46 16 30Q24 28 30 36ZM70 40Q86 40 84 24Q76 22 70 30Z"/><path d="M24 58H76L70 92H30Z"/><circle cx="50" cy="12" r="8"/>`;
  return sticker(sil,
    `<path d="M32 46Q16 48 15 32Q15 26 20 26Q24 27 24 34Q25 40 32 38Z" fill="#5cae5a" ${S2}/>`
   +`<path d="M68 40Q84 42 85 26Q85 20 80 20Q76 21 76 28Q75 34 68 32Z" fill="#5cae5a" ${S2}/>`
   +`<path d="M30 62Q26 20 50 18Q74 20 70 62Z" fill="#6bbd66" ${S}/><path d="M60 22Q72 30 70 62H62Q66 40 60 22Z" fill="#4e9a4c" opacity=".7"/>`
   +`<path d="M40 22Q36 40 38 62M50 18V62M60 22Q64 40 62 62" fill="none" stroke="#3f8a40" stroke-width="1.6"/>`
   +[[38,30],[39,44],[50,26],[50,40],[50,54],[61,32],[62,46],[44,52],[56,48]].map(([x,y])=>`<path d="M${x-1.6} ${y}h3.2M${x} ${y-1.6}v3.2" stroke="#fff4e4" stroke-width="1" stroke-linecap="round"/>`).join("")
   +[0,72,144,216,288].map(a=>`<ellipse cx="50" cy="8" rx="3.4" ry="5" transform="rotate(${a} 50 13)" fill="#f29ac0" ${S3}/>`).join("")+`<circle cx="50" cy="13" r="2.6" fill="#f6d55c" ${S3}/>`
   +`<path d="M22 58H78V66H22Z" fill="#d97a4a" ${S}/><path d="M25 66H75L70 92H30Z" fill="#e8925e" ${S}/><path d="M62 66H75L70 92H62Z" fill="#c9683c" opacity=".6"/>`
   +`<path d="M36 76q6-4 12 0t12 0" fill="none" stroke="#fff4e4" stroke-width="1.8" stroke-linecap="round"/>`
   +shine("M36 30q2-8 8-10",2.2,.7)+spark(88,52,4.4)+spark(12,70,3.2));
};

// ---- Rainbow Cloud: a soft cloud with a rainbow arching out of it ----
const rainbow=(id)=>{ K=.86;
  const arc=(r,c)=>`<path d="M${50-r} 62A${r} ${r} 0 0 1 ${50+r} 62" fill="none" stroke="${c}" stroke-width="6.4"/>`;
  const cloud=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16 8Q-24 8 -24 0Q-24 -8 -15 -8Q-14 -18 -3 -18Q6 -18 9 -10Q14 -14 19 -10Q24 -6 22 0Q28 2 26 8Z" fill="#fff" ${S}/><path d="M-20 4q20 6 42 0" fill="none" stroke="#e4e9f4" stroke-width="2.4"/></g>`;
  return sticker(`<path d="M6 62A44 44 0 0 1 94 62Z"/><ellipse cx="22" cy="68" rx="26" ry="16"/><ellipse cx="78" cy="68" rx="26" ry="16"/>`,
    `<path d="M25 62A25 25 0 0 1 75 62" fill="none" stroke="${INK}" stroke-width="35"/>`
   +arc(37,"#f07b6a")+arc(31,"#f6a623")+arc(25,"#f6d55c")+arc(19,"#7cc24f")+arc(13,"#7fc8f8")
   +`<path d="M41.2 62A8.8 8.8 0 0 1 58.8 62Z" fill="#fff"/>`
   +`<path d="M34 34q8-10 22-12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`
   +cloud(20,72,1.05)+cloud(80,72,1.05)
   +`<circle cx="14" cy="72" r="1.4" fill="#2b1d33"/><circle cx="24" cy="72" r="1.4" fill="#2b1d33"/><path d="M17 75q2 2 4 0" fill="none" stroke="#2b1d33" stroke-width="1.1" stroke-linecap="round"/>`
   +`<circle cx="74" cy="72" r="1.4" fill="#2b1d33"/><circle cx="84" cy="72" r="1.4" fill="#2b1d33"/><path d="M77 75q2 2 4 0" fill="none" stroke="#2b1d33" stroke-width="1.1" stroke-linecap="round"/>`
   +`<ellipse cx="10.4" cy="75" rx="2.4" ry="1.4" fill="#f28fa7" opacity=".5"/><ellipse cx="88" cy="75" rx="2.4" ry="1.4" fill="#f28fa7" opacity=".5"/>`
   +spark(50,10,4.6)+spark(88,30,3.4)+spark(10,32,2.8));
};

// ---- Butterfly: blue and violet wings with gold patterns ----
const butterfly=(id)=>{ K=.96;
  const wings="M50 46Q36 10 14 14Q2 18 8 38Q14 50 34 50Q12 58 16 76Q22 90 40 80Q48 74 50 60Q52 74 60 80Q78 90 84 76Q88 58 66 50Q86 50 92 38Q98 18 86 14Q64 10 50 46Z";
  return sticker(`<path d="${wings}"/><path d="M44 12L50 30L56 12" stroke-width="3" fill="none"/>`,
    `<defs>${grad(id+"w",[[0,"#7fc8f8"],[.55,"#7c55cf"],[1,"#c9628f"]])}</defs>`
   +`<path d="${wings}" fill="url(#${id}w)" ${S}/>`
   +`<path d="M48 44Q36 20 16 20Q10 24 12 34Q18 46 46 48Z" fill="#fff" opacity=".18"/>`
   +[[22,28,5],[32,22,3],[16,40,3],[30,66,4.6],[24,76,2.6],[78,28,5],[68,22,3],[84,40,3],[70,66,4.6],[76,76,2.6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#f6d55c" ${S3}/>`).join("")
   +`<path d="M14 14q-6 2-6 10M86 14q6 2 6 10" fill="none" stroke="#2b1d33" stroke-width="3" stroke-linecap="round" opacity=".6"/>`
   +`<path d="M50 30Q44 50 50 80Q56 50 50 30Z" fill="#3a2f45" ${S2}/><circle cx="50" cy="28" r="4" fill="#3a2f45" ${S2}/>`
   +`<path d="M48 25Q44 16 40 12M52 25Q56 16 60 12" fill="none" ${S2}/><circle cx="40" cy="12" r="1.8" fill="${INK}"/><circle cx="60" cy="12" r="1.8" fill="${INK}"/>`
   +shine("M20 22q8-4 16 2",2,.7)+spark(90,88,4.4)+spark(10,88,3));
};

// ---- Sunflower: golden petals, a seed-patterned heart, two leaves ----
const sunflower=(id)=>{ K=.92;
  const pet=(a,r,c)=>`<ellipse cx="50" cy="${40-r}" rx="5.4" ry="${r*.6}" transform="rotate(${a} 50 40)" fill="${c}" ${S3}/>`;
  const sil=`<circle cx="50" cy="40" r="34"/><path d="M47 70H53V96H47Z"/><path d="M50 82Q34 70 22 78Q32 92 50 86ZM50 76Q66 64 78 72Q68 86 50 80Z"/>`;
  let seeds="";for(let i=0;i<40;i++){const r=1.6*Math.sqrt(i)*1.8,t=i*2.39996;seeds+=`<circle cx="${(50+r*Math.cos(t)).toFixed(1)}" cy="${(40+r*Math.sin(t)).toFixed(1)}" r="1" fill="#f2c27a" opacity=".85"/>`;}
  return sticker(sil,
    `<path d="M50 70V96" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M50 70V96" stroke="#5cae5a" stroke-width="3.4" stroke-linecap="round"/>`
   +`<path d="M50 84Q34 70 22 78Q32 92 50 86Z" fill="#6bbd66" ${S2}/><path d="M50 78Q66 64 78 72Q68 86 50 80Z" fill="#5cae5a" ${S2}/><path d="M48 84Q36 78 26 79M52 78Q64 72 74 73" fill="none" stroke="#3f8a40" stroke-width="1.1"/>`
   +[...Array(14)].map((_,i)=>pet(i*25.7+12,25,"#e8a92a")).join("")+[...Array(14)].map((_,i)=>pet(i*25.7,23,"#f6d55c")).join("")
   +`<circle cx="50" cy="40" r="15" fill="#7a4a2a" ${S2}/>${seeds}<circle cx="50" cy="40" r="15" fill="none" stroke="#5a3418" stroke-width="2" opacity=".6"/>`
   +`<path d="M41 34q4-6 10-6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`
   +spark(90,86,4.4)+spark(10,82,3.2));
};

// ---- Diamonds: three brilliant-cut gems, clear, pink and violet, glittering ----
const diamonds=(id)=>{ K=.96;
  const gem=(x,y,k,tint,deep)=>`<g transform="translate(${x} ${y}) scale(${k})">`
    +`<path d="M-20 -8L-12 -18H12L20 -8L0 22Z" fill="${tint}" ${S}/>`
    +`<path d="M6 -8L20 -8L0 22Z" fill="${deep}" opacity=".7"/><path d="M-12 -18L-6 -8H-20Z" fill="#fff" opacity=".85"/><path d="M0 -18L6 -8H-6Z" fill="#fff" opacity=".5"/>`
    +`<path d="M-20 -8H20M-12 -18L-6 -8L0 -18L6 -8L12 -18M-6 -8L0 22L6 -8" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
    +`<path d="M-20 -8L-12 -18H12L20 -8L0 22Z" fill="none" ${S}/></g>`;
  return sticker(`<path d="M8 50L18 36H44L54 50L31 84Z"/><path d="M46 52L56 38H82L92 52L69 86Z"/><path d="M26 30L36 14H64L74 30L50 66Z"/>`,
    `<ellipse cx="50" cy="90" rx="38" ry="5" fill="${INK}" opacity=".12"/>`
   +gem(31,54,1.15,"#ffd3e5","#e88aae")+gem(69,56,1.15,"#e4d7ff","#a582e8")+gem(50,32,1.3,"#e8fbff","#7fc8f8")
   +spark(50,20,3.4,"#fff")+spark(28,48,2.6,"#fff")+spark(74,50,2.6,"#fff")
   +spark(12,18,4.6)+spark(90,22,3.6)+spark(88,84,2.8));
};

/** Wild Aesthetic: each gift's picture, by gift id. */
export const ART: Record<string, (id: string) => string> = {
  "mushroom": mushroom,
  "monstera-leaf": monstera,
  "cactus": cactus,
  "diamonds": diamonds,
  "rainbow-cloud": rainbow,
  "butterfly": butterfly,
  "sunflower": sunflower,
};
