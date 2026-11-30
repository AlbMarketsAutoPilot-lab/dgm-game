// The Gifts (M7, owner-approved 30 Nov 2026): Space Trip. Each picture is a sticker on the 100 × 100 grid; `id` makes its
// gradients and clip paths unique on the page.
// @ts-nocheck: drawing data (SVG strings built from numbers); test/render-gifts.test.ts checks every picture.
import { INK, S, S2, S3, sticker as st, spark, shine, fit, grad } from "./kit";
let K=.96; const sticker=(a,b)=>fit(K,st(a,b));
const rg=(id,stops,cx=.35,cy=.35)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".75">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;

// ---- Rocket: white and red, a round window, a bright flame ----
const rocket=(id)=>{ K=.96;
  const sil=`<g transform="rotate(40 50 50)"><path d="M50 4Q66 20 66 50V70H34V50Q34 20 50 4Z"/><path d="M34 52L20 72V80L34 72ZM66 52L80 72V80L66 72Z"/><path d="M40 70Q50 104 60 70Z"/></g>`;
  return sticker(sil,
    `<g transform="rotate(40 50 50)">`
   +`<path d="M40 70Q42 88 50 98Q58 88 60 70Z" fill="#f39b2b" ${S2}/><path d="M44 70Q46 82 50 88Q54 82 56 70Z" fill="#f6d55c"/>`
   +`<path d="M34 52L20 72V80L34 72Z" fill="#d8433b" ${S2}/><path d="M66 52L80 72V80L66 72Z" fill="#d8433b" ${S2}/>`
   +`<path d="M50 4Q66 20 66 50V70H34V50Q34 20 50 4Z" fill="#fbf8f2" ${S}/><path d="M58 14Q66 26 66 50V70H58Q62 40 58 14Z" fill="#e4dfd3"/>`
   +`<path d="M50 4Q60 12 63 24H37Q40 12 50 4Z" fill="#d8433b" ${S2}/>`
   +`<path d="M34 64H66V70H34Z" fill="#d8433b" ${S2}/><path d="M50 52V70" stroke="#c9cdd6" stroke-width="1.4"/>`
   +`<circle cx="50" cy="40" r="9" fill="#c9cdd6" ${S2}/><circle cx="50" cy="40" r="6" fill="#7fc8f8" ${S3}/><path d="M46.6 38q1-3 4-3.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`
   +shine("M40 30Q40 18 46 12",2.4,.8)+`</g>`
   +spark(18,22,4.6)+spark(84,68,4)+spark(30,8,2.8));
};

// ---- Ringed Planet: coral to violet bands, a golden ring, a small moon ----
const planet=(id)=>{ K=.94;
  const sil=`<circle cx="50" cy="50" r="30"/><ellipse cx="50" cy="52" rx="48" ry="14" transform="rotate(-18 50 52)"/><circle cx="86" cy="18" r="8"/>`;
  const ring=(half)=>`<g transform="rotate(-18 50 52)"><path d="${half==="back"?"M3 52A47 13 0 0 1 97 52":"M97 52A47 13 0 0 1 3 52"}" fill="none" stroke="${INK}" stroke-width="10"/><path d="${half==="back"?"M3 52A47 13 0 0 1 97 52":"M97 52A47 13 0 0 1 3 52"}" fill="none" stroke="#f6d55c" stroke-width="7"/><path d="${half==="back"?"M6 52A44 11 0 0 1 94 52":"M94 52A44 11 0 0 1 6 52"}" fill="none" stroke="#e8b33a" stroke-width="1.6"/></g>`;
  return sticker(sil,
    `<defs>${rg(id+"p",[[0,"#ffb38a"],[.55,"#e0608f"],[1,"#7c4fc0"]])}<clipPath id="${id}c"><circle cx="50" cy="50" r="29"/></clipPath></defs>`
   +ring("back")+`<circle cx="50" cy="50" r="29" fill="url(#${id}p)" ${S}/>`
   +`<g clip-path="url(#${id}c)" fill="none" stroke-linecap="round"><path d="M18 40Q50 30 82 38" stroke="#fff" stroke-width="3" opacity=".35"/><path d="M18 56Q50 46 84 54" stroke="#5a2f8a" stroke-width="3.4" opacity=".3"/><path d="M22 66Q50 58 80 64" stroke="#fff" stroke-width="2" opacity=".3"/></g>`
   +`<circle cx="50" cy="50" r="29" fill="none" ${S}/>`+ring("front")
   +shine("M30 34q6-10 16-12",2.4,.85)
   +`<circle cx="86" cy="18" r="7" fill="#e4dfd3" ${S2}/><circle cx="84" cy="16" r="1.8" fill="#c9c2b6"/><circle cx="88.6" cy="20.6" r="1.2" fill="#c9c2b6"/>`
   +spark(12,18,4.4)+spark(84,86,3.4));
};

// ---- UFO: a silver saucer, a glowing glass dome, a ring of lights and a beam ----
const ufo=(id)=>{ K=.96;
  const sil=`<ellipse cx="50" cy="48" rx="44" ry="15"/><path d="M28 44Q30 14 50 14Q70 14 72 44Z"/><path d="M34 58L22 94H78L66 58Z"/>`;
  return sticker(sil,
    `<defs>${grad(id+"b",[[0,"#fff6c9"],[1,"#fff6c9"]])}${grad(id+"m",[[0,"#e7eaf0"],[1,"#9aa3b3"]])}${rg(id+"d",[[0,"#e8fbff"],[.6,"#9fe0d6"],[1,"#5fb7c9"]])}</defs>`
   +`<path d="M36 58L24 92H76L64 58Z" fill="#fff6c9" opacity=".75" ${S3}/><path d="M30 80h40M27 88h46" stroke="#f6d55c" stroke-width="1.4" opacity=".8"/>`
   +`<path d="M28 44Q30 14 50 14Q70 14 72 44Z" fill="url(#${id}d)" ${S}/><path d="M36 30q4-10 12-11" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`
   +`<ellipse cx="50" cy="48" rx="44" ry="14" fill="url(#${id}m)" ${S}/><ellipse cx="50" cy="44" rx="36" ry="7" fill="#e7eaf0" ${S3}/>`
   +`<path d="M6 50Q50 66 94 50" fill="none" stroke="#6e7788" stroke-width="2" opacity=".6"/>`
   +[[18,52,"#f07b6a"],[32,56,"#f6d55c"],[50,58,"#7cc24f"],[68,56,"#7fc8f8"],[82,52,"#f29ac0"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="3" fill="${c}" ${S3}/><circle cx="${x-.8}" cy="${y-.8}" r=".9" fill="#fff"/>`).join("")
   +spark(88,22,4.6)+spark(12,26,3.4)+spark(90,82,2.8));
};

// ---- Astronaut Helmet: white shell, a golden visor reflecting the stars ----
const helmet=(id)=>{ K=.96;
  const sil=`<circle cx="50" cy="46" r="38"/><rect x="22" y="76" width="56" height="16" rx="6"/>`;
  return sticker(sil,
    `<defs>${grad(id+"v",[[0,"#ffd36b"],[.5,"#f39b2b"],[1,"#9b4fc0"]])}</defs>`
   +`<rect x="22" y="76" width="56" height="15" rx="6" fill="#c9cdd6" ${S}/><path d="M26 83H74" stroke="#9aa3b3" stroke-width="2"/>`
   +`<circle cx="50" cy="46" r="36" fill="#fbf8f2" ${S}/><path d="M74 20Q90 40 82 62Q76 74 62 80Q80 56 74 20Z" fill="#e4dfd3"/>`
   +`<rect x="8" y="38" width="8" height="18" rx="3" fill="#c9cdd6" ${S2}/><rect x="84" y="38" width="8" height="18" rx="3" fill="#c9cdd6" ${S2}/><circle cx="88" cy="44" r="2" fill="#f07b6a"/>`
   +`<path d="M22 44Q22 22 50 22Q78 22 78 44Q78 66 50 66Q22 66 22 44Z" fill="url(#${id}v)" ${S}/>`
   +`<path d="M30 36q6-10 18-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M28 44q0-3 1-5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`
   +`<circle cx="62" cy="48" r="2" fill="#fff"/><circle cx="56" cy="56" r="1.2" fill="#fff"/><circle cx="68" cy="40" r="1" fill="#fff"/>`+`<path d="M64 54l1.4 2.6 2.6 1.4-2.6 1.4-1.4 2.6-1.4-2.6-2.6-1.4 2.6-1.4z" fill="#fff"/>`
   +`<path d="M40 14h20" stroke="#f07b6a" stroke-width="3" stroke-linecap="round"/>`
   +spark(10,14,4.4)+spark(92,86,3.4));
};

// ---- Comet: an icy blue head and a long glowing tail ----
const comet=(id)=>{ K=.96;
  const sil=`<path d="M8 92Q30 60 66 30L82 46Q46 76 8 92Z"/><circle cx="72" cy="34" r="18"/>`;
  return sticker(sil,
    `<defs>${grad(id+"t",[[0,"#9b59b6"],[.6,"#7fc8f8"],[1,"#e8fbff"]],false)}${rg(id+"h",[[0,"#ffffff"],[.5,"#bfe6ff"],[1,"#5f9fe0"]])}</defs>`
   +`<path d="M8 92Q30 60 62 28Q74 34 82 46Q46 76 8 92Z" fill="url(#${id}t)" ${S}/>`
   +`<path d="M20 82Q40 62 64 40" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/><path d="M30 80Q50 66 70 50" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/><path d="M18 74Q32 58 50 42" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>`
   +`<circle cx="72" cy="34" r="16" fill="url(#${id}h)" ${S}/><circle cx="66" cy="30" r="3" fill="#9fc7ef" opacity=".7"/><circle cx="76" cy="40" r="2.2" fill="#9fc7ef" opacity=".7"/>`
   +shine("M62 28q3-7 10-8",2.4,.9)
   +spark(28,24,5)+spark(90,76,3.6)+spark(46,90,2.8)+spark(14,46,2.6));
};

// ---- Satellite: gold foil body, two blue solar wings, a dish listening to the stars ----
const satellite=(id)=>{ K=.94;
  const panel=(x)=>`<rect x="${x}" y="40" width="30" height="20" rx="2" fill="#3d74c4" ${S2}/>`+[1,2].map(i=>`<path d="M${x+i*10} 40v20" stroke="#7fc8f8" stroke-width="1.2"/>`).join("")+`<path d="M${x} 50h30" stroke="#7fc8f8" stroke-width="1.2"/><path d="M${x+3} 43l6 0" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
  const sil=`<rect x="4" y="38" width="92" height="24" rx="4"/><rect x="36" y="32" width="28" height="36" rx="5"/><path d="M50 32L60 8L76 16Z"/>`;
  return sticker(`<g transform="rotate(-20 50 50)">${sil}</g>`,
    `<g transform="rotate(-20 50 50)">`+panel(4)+panel(66)
   +`<path d="M34 50h4M62 50h4" stroke="${INK}" stroke-width="4"/><path d="M34 50h4M62 50h4" stroke="#c9cdd6" stroke-width="2"/>`
   +`<rect x="38" y="34" width="24" height="32" rx="5" fill="#f2c230" ${S}/><path d="M40 40l6 4-4 6 8 4-6 6M54 38l4 8-6 4 8 8" fill="none" stroke="#c9901a" stroke-width="1.2" opacity=".8"/>`
   +`<path d="M41 37q4-1 8-1" stroke="#fff6c9" stroke-width="2" stroke-linecap="round"/>`
   +`<path d="M50 34L56 22" stroke="${INK}" stroke-width="2"/><path d="M48 20Q58 4 76 14Q68 30 48 20Z" fill="#e7eaf0" ${S2}/><path d="M62 15l-6 5" ${S3}/><circle cx="56" cy="20.4" r="1.6" fill="#f07b6a"/>`
   +`</g>`+spark(14,20,4.6)+spark(84,80,3.6)+spark(24,84,2.8));
};

// ---- Galaxy: a spiral of violet, pink and blue light, full of stars ----
const galaxy=(id)=>{ K=.96;
  const arm=(rot,c,w)=>`<path transform="rotate(${rot} 50 50)" d="M50 50Q62 40 74 48Q88 60 78 76Q66 92 44 88" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  return sticker(`<ellipse cx="50" cy="50" rx="44" ry="40"/>`,
    `<defs>${rg(id+"g",[[0,"#fff6c9"],[.2,"#f29ac0"],[.6,"#7c4fc0"],[1,"#2b1d5a"]],.5,.5)}<clipPath id="${id}c"><ellipse cx="50" cy="50" rx="44" ry="40"/></clipPath></defs>`
   +`<ellipse cx="50" cy="50" rx="44" ry="40" fill="url(#${id}g)"/>`
   +`<g clip-path="url(#${id}c)">`+arm(0,"#f29ac0",7)+arm(180,"#7fc8f8",7)+arm(0,"#fff",2.2)+arm(180,"#fff",2.2)+arm(90,"#c9a8ff",4)+arm(270,"#c9a8ff",4)
   +[[22,30,1.4],[78,26,1.2],[30,74,1],[70,80,1.4],[16,54,1],[86,56,1.2],[40,20,1],[62,16,.9],[56,86,1]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join("")+`</g>`
   +`<circle cx="50" cy="50" r="7" fill="#fff6c9" opacity=".95"/><circle cx="50" cy="50" r="3.4" fill="#fff"/>`
   +`<ellipse cx="50" cy="50" rx="44" ry="40" fill="none" ${S}/>`
   +spark(76,22,4.6,"#fff")+spark(22,78,3.6,"#fff")+spark(26,24,2.6,"#fff"));
};

/** Space Trip: each gift's picture, by gift id. */
export const ART: Record<string, (id: string) => string> = {
  "rocket": rocket,
  "ringed-planet": planet,
  "ufo": ufo,
  "astronaut-helmet": helmet,
  "comet": comet,
  "satellite": satellite,
  "galaxy": galaxy,
};
