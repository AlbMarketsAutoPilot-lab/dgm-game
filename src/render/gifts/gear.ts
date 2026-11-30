// The Gifts (M7, owner-approved 30 Nov 2026): Street Gear. Each picture is a sticker on the 100 × 100 grid; `id` makes its
// gradients and clip paths unique on the page.
// @ts-nocheck: drawing data (SVG strings built from numbers); test/render-gifts.test.ts checks every picture.
import { INK, S, S2, S3, sticker as st, spark, shine, fit, grad } from "./kit";
let K=.96; const sticker=(a,b)=>fit(K,st(a,b));

// ---- Headphones: over-ear, a lilac band, soft cushions, music in the air ----
const headphones=(id)=>{ K=.96;
  const sil=`<path d="M18 60C18 12 82 12 82 60" stroke-width="16" fill="none"/><rect x="8" y="46" width="26" height="38" rx="11"/><rect x="66" y="46" width="26" height="38" rx="11"/>`;
  const cup=(x,flip)=>`<rect x="${x}" y="46" width="24" height="38" rx="11" fill="url(#${id}c)" ${S}/>`
    +`<rect x="${flip?x-4:x+18}" y="50" width="10" height="30" rx="5" fill="#3a2f45" ${S2}/>`
    +`<circle cx="${x+12}" cy="65" r="7" fill="#fbf8f2" ${S2}/><circle cx="${x+12}" cy="65" r="3.6" fill="url(#${id}l)"/>`
    +`<path d="M${x+4} 56q0-6 6-7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
  return sticker(sil,
    `<defs>${grad(id+"c",[[0,"#a08ef0"],[1,"#6c4fc9"]])}${grad(id+"b",[[0,"#f29ac0"],[1,"#7fc8f8"]],false)}${grad(id+"l",[[0,"#2aa198"],[1,"#7fc8f8"]])}</defs>`
   +`<path d="M18 58C18 14 82 14 82 58" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M18 58C18 14 82 14 82 58" fill="none" stroke="url(#${id}b)" stroke-width="7.4" stroke-linecap="round"/>`
   +`<path d="M30 30C40 20 60 20 70 30" fill="none" stroke="#3a2f45" stroke-width="7" stroke-linecap="round"/><path d="M30 30C40 20 60 20 70 30" fill="none" stroke="#5a4a6e" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="3 2.4"/>`
   +`<rect x="15" y="40" width="6" height="9" rx="1.6" fill="#c9cdd6" ${S3}/><rect x="79" y="40" width="6" height="9" rx="1.6" fill="#c9cdd6" ${S3}/>`
   +cup(8,false)+cup(68,true)+shine("M24 30q4-10 12-14",2.2,.8)
   +`<path d="M46 52v-9l9-2v9" fill="none" ${S2}/><circle cx="44" cy="52.5" r="2.6" fill="${INK}"/><circle cx="53" cy="50.5" r="2.6" fill="${INK}"/><path d="M46 43l9-2" stroke="${INK}" stroke-width="2.6"/>`
   +spark(50,70,4.4)+spark(40,88,2.8));
};

// ---- Skateboard: a sunset-gradient deck with a wave graphic, trucks and mint wheels ----
const skateboard=(id)=>{ K=.94;
  const deck="M22 86Q12 82 16 72L66 14Q74 8 82 14Q88 20 84 28L34 86Q28 92 22 86Z";
  const wheel=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="5" fill="#9fe0d6" ${S2}/><ellipse cx="${x}" cy="${y}" rx="2.4" ry="2" fill="#2aa198"/>`;
  return sticker(`<path d="${deck}"/><circle cx="25.5" cy="64.6" r="7"/><circle cx="42.5" cy="78.6" r="7"/><circle cx="61.5" cy="21.4" r="7"/><circle cx="78.5" cy="35.4" r="7"/>`,
    `<defs>${grad(id+"d",[[0,"#f6d55c"],[.5,"#f07b6a"],[1,"#9b59b6"]])}<clipPath id="${id}k"><path d="${deck}"/></clipPath></defs>`
   +`<path d="M25.5 64.6L42.5 78.6M61.5 21.4L78.5 35.4" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M25.5 64.6L42.5 78.6M61.5 21.4L78.5 35.4" stroke="#c9cdd6" stroke-width="3.6" stroke-linecap="round"/>`
   +wheel(25.5,64.6)+wheel(42.5,78.6)+wheel(61.5,21.4)+wheel(78.5,35.4)
   +`<path d="${deck}" fill="url(#${id}d)" ${S}/>`
   +`<g clip-path="url(#${id}k)"><path d="M10 64q10-8 18-2t18-2 18-2 18-2" transform="rotate(-48 50 50)" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/><path d="M10 72q10-8 18-2t18-2 18-2 18-2" transform="rotate(-48 50 50)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`
   +`<circle cx="62" cy="34" r="7" fill="#fff1a8" opacity=".9"/><path d="M70 20Q78 16 80 22" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/></g>`
   +`<path d="M24 82L74 24" stroke="${INK}" stroke-width="1.4" opacity=".25"/>`
   +shine("M21 76L60 30",2.2,.6)+spark(88,64,4.6)+spark(14,24,3.6));
};

// ---- Game Controller: two-tone, d-pad, two sticks, four bright buttons ----
const controller=(id)=>{ K=.96;
  const body="M26 30H74Q88 30 92 46L96 70Q98 84 86 84Q78 84 72 72L66 64H34L28 72Q22 84 14 84Q2 84 4 70L8 46Q12 30 26 30Z";
  return sticker(`<path d="${body}"/>`,
    `<defs>${grad(id+"g",[[0,"#8f7ae6"],[1,"#5a3fb8"]])}</defs>`
   +`<path d="M22 32l4-8h12l2 8M60 32l2-8h12l4 8" fill="#3a2f45" ${S2}/>`
   +`<path d="${body}" fill="url(#${id}g)" ${S}/><path d="M66 64L72 72Q78 84 86 84Q96 84 96 72Q88 78 80 70L74 60Z" fill="#46309a" opacity=".6"/>`
   +`<path d="M24 46h6v-6h6v6h6v6h-6v6h-6v-6h-6z" fill="#3a2f45" ${S2}/><path d="M31.4 42v3" stroke="#6a5a80" stroke-width="1.2"/>`
   +[[70,40,"#7cc24f"],[78,48,"#f07b6a"],[62,48,"#7fc8f8"],[70,56,"#f6d55c"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="4.4" fill="${c}" ${S2}/><circle cx="${x-1.3}" cy="${y-1.3}" r="1.2" fill="#fff" opacity=".8"/>`).join("")
   +[[38,62],[62,62]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.6" fill="#3a2f45" ${S2}/><circle cx="${x}" cy="${y}" r="4" fill="#5a4a6e"/><circle cx="${x-1}" cy="${y-1}" r="1.2" fill="#8a7aa0"/>`).join("")
   +`<rect x="44" y="40" width="5" height="3" rx="1.5" fill="#3a2f45"/><rect x="51" y="40" width="5" height="3" rx="1.5" fill="#3a2f45"/><circle cx="50" cy="50" r="3" fill="#f29ac0" ${S3}/>`
   +shine("M14 50q2-12 12-16",2.4,.75)+spark(50,16,4.6)+spark(12,18,3));
};

// ---- Instant Camera: mint body, a big lens, a fresh photo sliding out ----
const camera=(id)=>{ K=.96;
  const sil=`<rect x="10" y="30" width="80" height="58" rx="12"/><path d="M22 34L28 6L66 12L62 34Z"/>`;
  return sticker(sil,
    `<path d="M24 34L29 9L64 14L61 34Z" fill="#fbf8f2" ${S2}/><path d="M30.6 13L60.6 17.4L58.6 30L28.4 26Z" fill="#7fc8f8"/>`
   +`<path d="M28.4 26L40 18l7 6 5-4 6.6 10z" fill="#7cc24f"/><circle cx="52" cy="19" r="2.6" fill="#f6d55c"/>`
   +`<rect x="10" y="30" width="80" height="58" rx="12" fill="#a8e0cf" ${S}/><path d="M10 72H90V76Q90 88 78 88H22Q10 88 10 76Z" fill="#7cc7b2"/>`
   +`<rect x="10" y="30" width="80" height="58" rx="12" fill="none" ${S}/>`
   +`<rect x="16" y="36" width="14" height="9" rx="2.4" fill="#3a2f45" ${S2}/><path d="M18 38l4 4" stroke="#8a7aa0" stroke-width="1.4"/>`
   +`<rect x="70" y="36" width="14" height="9" rx="2" fill="#fff6c9" ${S2}/><path d="M72 40.5h10" stroke="#e8d28a" stroke-width="1"/>`
   +`<circle cx="76" cy="62" r="4" fill="#f07b6a" ${S2}/>`
   +`<path d="M14 80h18M68 80h18" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`
   +`<circle cx="48" cy="60" r="19" fill="#fbf8f2" ${S}/><circle cx="48" cy="60" r="14" fill="#3a2f45" ${S2}/><circle cx="48" cy="60" r="9" fill="#2b1d33"/><circle cx="48" cy="60" r="9" fill="none" stroke="#5a4a6e" stroke-width="1.6"/>`
   +`<circle cx="44" cy="56" r="3.4" fill="#fff" opacity=".85"/><circle cx="52" cy="64" r="1.4" fill="#7fc8f8"/><path d="M36 50q4-6 10-6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`
   +shine("M16 52q0-6 4-10",2.2,.7)+spark(88,18,4.6)+spark(10,14,3.2));
};

// ---- Smartwatch: a rounded face with activity rings, a sport band ----
const watch=(id)=>{ K=.96;
  const ring=(r,c,frac,w)=>{const L=2*Math.PI*r;return `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${c}" stroke-opacity=".25" stroke-width="${w}"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(L*frac).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/>`;};
  const sil=`<rect x="34" y="4" width="32" height="92" rx="10"/><rect x="22" y="22" width="56" height="56" rx="16"/>`;
  return sticker(sil,
    `<rect x="35" y="4" width="30" height="92" rx="10" fill="#f29ac0" ${S}/>`+[10,16,84,90].map(y=>`<circle cx="50" cy="${y}" r="1.6" fill="#c9628f"/>`).join("")
   +`<rect x="22" y="22" width="56" height="56" rx="16" fill="#c9cdd6" ${S}/><rect x="78" y="40" width="5" height="11" rx="2" fill="#a8aebb" ${S2}/>`
   +`<rect x="27" y="27" width="46" height="46" rx="12" fill="#2b1d33" ${S2}/>`
   +ring(16,"#f07b6a",.78,4.2)+ring(11,"#7cc24f",.6,4.2)+ring(6,"#7fc8f8",.9,4.2)
   +`<path d="M30 32q4-3 9-3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`
   +shine("M25 34q1-6 6-9",2,.8)+spark(88,20,4.6)+spark(12,80,3.2));
};

// ---- E-Scooter: teal deck, a tall stem, a bright headlight, speed lines ----
const scooter=(id)=>{ K=.94;
  const sil=`<path d="M66 14H86V20H74L72 80H22V70H66Z"/><circle cx="24" cy="82" r="11"/><circle cx="74" cy="82" r="11"/>`;
  const wheel=(x)=>`<circle cx="${x}" cy="82" r="10" fill="#3a2f45" ${S}/><circle cx="${x}" cy="82" r="5" fill="#c9cdd6" ${S2}/><circle cx="${x}" cy="82" r="1.6" fill="#3a2f45"/>`;
  return sticker(sil,
    `<path d="M8 52H22M4 60H18M10 68H22" stroke="#7fc8f8" stroke-width="2.6" stroke-linecap="round"/>`
   +`<path d="M68 18L73 80" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M68 18L73 80" stroke="#2aa198" stroke-width="4.4" stroke-linecap="round"/>`
   +`<path d="M60 16H86" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M60 16H86" stroke="#3a2f45" stroke-width="3.6" stroke-linecap="round"/><path d="M80 16h6" stroke="#f07b6a" stroke-width="3.6" stroke-linecap="round"/>`
   +`<rect x="64" y="26" width="9" height="7" rx="2.4" fill="#fff6c9" ${S2}/><path d="M73 29.5h10M73 27l9-3M73 32l9 3" stroke="#f6d55c" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`
   +`<path d="M20 72H72Q76 72 76 76V78H20Q16 78 16 75Q16 72 20 72Z" fill="#2aa198" ${S}/><path d="M22 74.6H70" stroke="#9fe0d6" stroke-width="1.4" stroke-linecap="round"/>`
   +`<path d="M14 72q2-6 8-6" fill="none" ${S2}/>`
   +wheel(24)+wheel(74)+shine("M66 30l3 40",1.6,.6)+spark(40,40,4.6)+spark(30,24,3));
};

// ---- Sneakers: a modern low-top in profile, toe to the right: chunky sole, laces, a star on the side ----
const sneakers=(id)=>{ K=.96;
  const upper="M8 70Q6 50 14 40Q22 32 30 36Q36 40 44 38L60 46Q76 50 86 58Q94 64 94 72H8Z";
  return sticker(`<path d="${upper}"/><path d="M4 68H96V86H4Z"/><path d="M14 40L18 28L32 30L30 38Z"/>`,
    `<defs><clipPath id="${id}u"><path d="${upper}"/></clipPath></defs>`
   // heel tab
   +`<path d="M14 42L17 28Q24 26 32 30L30 38Z" fill="#f07b6a" ${S2}/>`
   +`<path d="${upper}" fill="#fbf8f2" ${S}/>`
   +`<g clip-path="url(#${id}u)">`
   // toe cap and heel counter in coral, eyestay in teal
   +`<path d="M70 50Q86 54 94 66V74H68Q74 62 70 50Z" fill="#f07b6a"/><path d="M0 50Q14 52 20 74H0Z" fill="#f07b6a"/>`
   +`<path d="M30 36Q36 40 44 38L64 47L58 56Q46 50 34 46Z" fill="#2aa198"/>`
   +`<path d="M34 46Q46 50 58 56" fill="none" stroke="#1d7a72" stroke-width="1.2"/></g>`
   +`<path d="${upper}" fill="none" ${S}/><path d="M70 50Q74 62 68 72M20 72Q18 60 10 54" fill="none" stroke="${INK}" stroke-width="1.6"/>`
   // laces across the top
   +[[38,40],[45,42],[52,45],[59,48]].map(([x,y])=>`<path d="M${x-2} ${y-3}l7 5M${x+5} ${y-3}l-7 5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${x-2} ${y-3}l7 5M${x+5} ${y-3}l-7 5" stroke="#fbf8f2" stroke-width="1.5" stroke-linecap="round"/>`).join("")
   // the star on the side
   +`<path d="M42 54l2.8 5.6 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2-4.5-4.4 6.2-.9z" fill="#f6d55c" ${S2}/>`
   // chunky sole with a stripe and tread
   +`<path d="M4 70H96Q98 78 94 82Q90 86 84 86H14Q6 86 4 80Z" fill="#fbf8f2" ${S}/><path d="M6 76H96" stroke="#7fc8f8" stroke-width="3"/>`
   +`<path d="M12 86v-3M22 86v-3M32 86v-3M42 86v-3M52 86v-3M62 86v-3M72 86v-3M82 86v-3" stroke="${INK}" stroke-width="1.4"/>`
   +shine("M14 60q2-10 8-16",2.2,.7)+shine("M78 56q8 3 12 8",2,.7)
   +spark(86,30,4.6)+spark(60,20,3.2)+spark(8,14,2.8));
};

/** Street Gear: each gift's picture, by gift id. */
export const ART: Record<string, (id: string) => string> = {
  "headphones": headphones,
  "sneakers": sneakers,
  "skateboard": skateboard,
  "game-controller": controller,
  "instant-camera": camera,
  "smartwatch": watch,
  "e-scooter": scooter,
};
