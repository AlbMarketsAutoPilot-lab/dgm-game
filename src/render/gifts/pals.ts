// The Gifts (M7, owner-approved 30 Nov 2026): Pocket Pals. Each picture is a sticker on the 100 × 100 grid; `id` makes its
// gradients and clip paths unique on the page.
// @ts-nocheck: drawing data (SVG strings built from numbers); test/render-gifts.test.ts checks every picture.
import { INK, S, S2, S3, sticker as st, spark, shine, fit } from "./kit";
let K=1; const sticker=(a,b)=>fit(K,st(a,b));
const eye=(x,y,r=3.4)=>`<ellipse cx="${x}" cy="${y}" rx="${r*.82}" ry="${r}" fill="#2b1d33"/><circle cx="${x+r*.3}" cy="${y-r*.4}" r="${r*.36}" fill="#fff"/><circle cx="${x-r*.3}" cy="${y+r*.4}" r="${r*.16}" fill="#fff" opacity=".8"/>`;
const blush=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="4.4" ry="2.4" fill="#f28fa7" opacity=".55"/>`;
const closed=(x,y)=>`<path d="M${x-4} ${y}q4 3.6 8 0" fill="none" stroke="#2b1d33" stroke-width="1.8" stroke-linecap="round"/>`;

// ---- Capybara: the calmest friend, eyes closed, a yuzu on its head ----
const capybara=()=>{ K=.96;
  const sil=`<path d="M18 94Q14 64 50 60Q86 64 82 94Z"/><rect x="18" y="24" width="64" height="50" rx="24"/><circle cx="50" cy="16" r="11"/>`;
  return sticker(sil,
    `<path d="M18 94Q14 64 50 60Q86 64 82 94Z" fill="#9c6638" ${S}/><path d="M36 94Q36 76 50 74Q64 76 64 94Z" fill="#b98250" opacity=".7"/>`
   +`<ellipse cx="36" cy="92" rx="7" ry="4" fill="#7a4c2a" ${S2}/><ellipse cx="64" cy="92" rx="7" ry="4" fill="#7a4c2a" ${S2}/>`
   +`<ellipse cx="25" cy="30" rx="6.4" ry="6" fill="#8a5a33" ${S2}/><ellipse cx="75" cy="30" rx="6.4" ry="6" fill="#8a5a33" ${S2}/><ellipse cx="25.6" cy="31" rx="3" ry="2.8" fill="#d99a8a"/><ellipse cx="74.4" cy="31" rx="3" ry="2.8" fill="#d99a8a"/>`
   +`<rect x="18" y="26" width="64" height="48" rx="23" fill="#b37b49" ${S}/><path d="M66 30Q82 36 81 52Q80 66 70 72Q78 56 66 30Z" fill="#8f5c33" opacity=".45"/>`
   +`<path d="M28 34q4-4 10-3M62 31q6-1 10 3" fill="none" stroke="#8a5a33" stroke-width="1.6" stroke-linecap="round"/>`
   +closed(34,45)+closed(66,45)
   +`<rect x="33" y="51" width="34" height="19" rx="9.5" fill="#94613a"/><rect x="36" y="52.6" width="28" height="6" rx="3" fill="#a87447"/>`
   +`<path d="M42 56q2 2 4 0M54 56q2 2 4 0" fill="none" stroke="#2b1d33" stroke-width="1.8" stroke-linecap="round"/><path d="M45 64q5 3.4 10 0" fill="none" stroke="#2b1d33" stroke-width="1.6" stroke-linecap="round"/>`
   +blush(26,55)+blush(74,55)
   +`<circle cx="50" cy="16" r="10" fill="#f6a623" ${S}/><path d="M43 12q3-5 9-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`
   +[[46,18],[53,20],[50,13],[56,15]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".8" fill="#d9821a"/>`).join("")
   +`<path d="M50 6.4q4-6 11-4q-3 6-11 4z" fill="#6fb45a" ${S3}/><path d="M50 6.4v-2" ${S3}/>`
   +shine("M24 40q0-8 6-12",2.4,.6)+spark(88,24,4.4)+spark(12,66,3.2));
};

// ---- Axolotl: pink, frilly gills, a wide smile ----
const axolotl=()=>{ K=.86;
  const gill=(side,y,len,rot)=>{const s=side;const x=50+s*30;return `<g transform="rotate(${rot*s} ${x} ${y})"><path d="M${x} ${y}q${s*len*.5} -6 ${s*len} -2" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M${x} ${y}q${s*len*.5} -6 ${s*len} -2" fill="none" stroke="#e0608f" stroke-width="4.6" stroke-linecap="round"/>`
    +[.35,.6,.85].map(t=>`<path d="M${x+s*len*t} ${y-4*t}l${s*2} -5" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M${x+s*len*t} ${y-4*t}l${s*2} -5" stroke="#f28fb3" stroke-width="1.6" stroke-linecap="round"/>`).join("")+`</g>`;};
  const sil=`<ellipse cx="50" cy="50" rx="46" ry="30"/><path d="M26 92Q24 70 50 68Q76 70 74 92Z"/>`;
  return sticker(sil,
    gill(-1,40,18,-28)+gill(-1,48,20,-6)+gill(-1,56,17,16)+gill(1,40,18,-28)+gill(1,48,20,-6)+gill(1,56,17,16)
   +`<path d="M28 92Q26 70 50 68Q74 70 72 92Z" fill="#f4a0bf" ${S}/><path d="M40 92Q40 78 50 76Q60 78 60 92Z" fill="#fbd0df"/>`
   +`<path d="M30 84q-6 2-6 8h10zM70 84q6 2 6 8H66z" fill="#f4a0bf" ${S2}/>`
   +`<ellipse cx="50" cy="52" rx="31" ry="23" fill="#f7b0c9" ${S}/><path d="M64 34Q82 42 80 56Q78 68 64 74Q76 58 64 34Z" fill="#e88aae" opacity=".5"/>`
   +eye(34,49,3.4)+eye(66,49,3.4)
   +`<path d="M40 60q10 7 20 0" fill="none" stroke="#2b1d33" stroke-width="1.8" stroke-linecap="round"/>`
   +blush(28,58)+blush(72,58)
   +[[44,38],[56,36],[50,42]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.5" fill="#e0608f" opacity=".7"/>`).join("")
   +shine("M28 42q4-10 14-13",2.4,.8)+spark(50,12,4.4)+spark(90,82,3.2));
};

// ---- Red Panda: rusty fur, a white mask, a ringed tail curled beside it ----
const redPanda=()=>{ K=.96;
  const sil=`<path d="M66 92Q96 88 90 62Q86 48 76 52Q86 66 70 80Z"/><path d="M24 94Q20 66 50 62Q80 66 76 94Z"/><ellipse cx="50" cy="44" rx="31" ry="26"/><circle cx="24" cy="22" r="10"/><circle cx="76" cy="22" r="10"/>`;
  return sticker(sil,
    `<path d="M66 92Q96 88 90 62Q86 48 76 52Q86 66 70 80Z" fill="#c9562b" ${S}/>`
   +`<path d="M84 56q5 2 6 7M88 68q-4 1-6 0M84 78q-4-1-6-3M76 86q-3-2-4-5" fill="none" stroke="#7a2e18" stroke-width="4" stroke-linecap="round"/>`
   +`<path d="M24 94Q20 66 50 62Q80 66 76 94Z" fill="#4a2a24" ${S}/><path d="M36 94Q36 76 50 72Q64 76 64 94Z" fill="#6a3a2c"/>`
   +`<ellipse cx="38" cy="92" rx="6" ry="4" fill="#2e1c1a" ${S2}/><ellipse cx="62" cy="92" rx="6" ry="4" fill="#2e1c1a" ${S2}/>`
   +`<path d="M14 24Q16 10 30 14Q26 26 22 32Z" fill="#c9562b" ${S}/><path d="M86 24Q84 10 70 14Q74 26 78 32Z" fill="#c9562b" ${S}/><path d="M18 22q2-6 8-6q-2 6-4 10z" fill="#fff4e6"/><path d="M82 22q-2-6-8-6q2 6 4 10z" fill="#fff4e6"/>`
   +`<ellipse cx="50" cy="44" rx="31" ry="25" fill="#d0602f" ${S}/>`
   +`<path d="M22 48Q24 62 38 64Q46 58 42 50Q34 52 30 44Q24 44 22 48Z" fill="#fff4e6"/><path d="M78 48Q76 62 62 64Q54 58 58 50Q66 52 70 44Q76 44 78 48Z" fill="#fff4e6"/>`
   +`<path d="M40 66Q50 70 60 66Q60 56 50 54Q40 56 40 66Z" fill="#fff4e6"/>`
   +`<ellipse cx="35" cy="33" rx="5" ry="3" fill="#fff4e6"/><ellipse cx="65" cy="33" rx="5" ry="3" fill="#fff4e6"/>`
   +`<path d="M36 48q-2 8 2 14M64 48q2 8-2 14" fill="none" stroke="#8a3218" stroke-width="3" stroke-linecap="round" opacity=".7"/>`
   +eye(37,44,3.6)+eye(63,44,3.6)
   +`<path d="M46.4 55.6h7.2l-3.6 3.6z" fill="#2b1d33" ${S3}/><path d="M50 59v2.4m0 0q-3 2.6-5 0m5 0q3 2.6 5 0" fill="none" stroke="#2b1d33" stroke-width="1.4" stroke-linecap="round"/>`
   +blush(28,54)+blush(72,54)+shine("M26 36q4-10 14-12",2.4,.6)+spark(12,64,3.6)+spark(50,8,4));
};

// ---- Shiba: cream cheeks and brows, a red bandana ----
const shiba=()=>{ K=.96;
  const sil=`<path d="M22 94Q18 66 50 62Q82 66 78 94Z"/><path d="M14 46Q12 18 24 10Q36 18 38 26H62Q64 18 76 10Q88 18 86 46Q88 72 50 74Q12 72 14 46Z"/>`;
  return sticker(sil,
    `<path d="M22 94Q18 66 50 62Q82 66 78 94Z" fill="#e39a48" ${S}/><path d="M36 94Q36 76 50 72Q64 76 64 94Z" fill="#fff1dc"/>`
   +`<path d="M28 68Q50 82 72 68L66 84Q50 92 34 84Z" fill="#d8433b" ${S2}/><path d="M44 80l6 12 6-12" fill="#d8433b" ${S2}/>`
   +[[36,74],[50,80],[62,74],[42,84],[56,84]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.2" fill="#fff"/>`).join("")
   +`<path d="M14 46Q12 18 24 10Q36 18 38 26H62Q64 18 76 10Q88 18 86 46Q88 72 50 74Q12 72 14 46Z" fill="#e8a352" ${S}/>`
   +`<path d="M22 16q6 6 8 14l-8 4q-2-10 0-18zM78 16q-6 6-8 14l8 4q2-10 0-18z" fill="#fff1dc"/>`
   +`<path d="M18 50Q18 66 34 70Q44 70 46 60Q40 56 34 50Q24 46 18 50Z" fill="#fff4e4"/><path d="M82 50Q82 66 66 70Q56 70 54 60Q60 56 66 50Q76 46 82 50Z" fill="#fff4e4"/>`
   +`<path d="M38 62Q50 54 62 62Q62 74 50 74Q38 74 38 62Z" fill="#fff4e4"/>`
   +`<ellipse cx="34" cy="38" rx="4.6" ry="2.6" fill="#fff4e4"/><ellipse cx="66" cy="38" rx="4.6" ry="2.6" fill="#fff4e4"/>`
   +eye(35,47,3.4)+eye(65,47,3.4)
   +`<ellipse cx="50" cy="58" rx="4.6" ry="3.2" fill="#2b1d33"/><path d="M48.6 56.6q1.4-.8 2.6 0" stroke="#fff" stroke-width="1" fill="none"/>`
   +`<path d="M50 61v2q-4 4-7 0M50 63q4 4 7 0" fill="none" stroke="#2b1d33" stroke-width="1.5" stroke-linecap="round"/><path d="M46.6 64.8q3.4 4.4 6.8 0z" fill="#f08b9a"/>`
   +blush(24,58)+blush(76,58)+`<path d="M70 20Q84 28 84 46Q82 60 74 68Q80 48 70 20Z" fill="#c9823a" opacity=".45"/>`+spark(92,30,4)+spark(8,76,3.4));
};

// ---- Penguin: sleek and round, golden cheeks, a teal knitted scarf ----
const penguin=()=>{ K=.96;
  const sil=`<path d="M50 8Q84 10 84 54Q86 92 50 94Q14 92 16 54Q16 10 50 8Z"/><path d="M14 56l-8 18 14-6zM86 56l8 18-14-6z"/>`;
  return sticker(sil,
    `<path d="M18 56Q8 66 6 74Q14 74 22 66Z" fill="#2f2a45" ${S2}/><path d="M82 56Q92 66 94 74Q86 74 78 66Z" fill="#2f2a45" ${S2}/>`
   +`<path d="M50 8Q84 10 84 54Q86 92 50 94Q14 92 16 54Q16 10 50 8Z" fill="#2f2a45" ${S}/>`
   +`<path d="M50 30Q74 32 74 60Q74 88 50 90Q26 88 26 60Q26 32 50 30Z" fill="#fbf8f2"/><path d="M64 40Q74 50 72 66Q70 82 58 88Q68 70 64 40Z" fill="#e4dfd3"/>`
   +`<path d="M28 32q6-6 14-2q-6 8-12 8zM72 32q-6-6-14-2q6 8 12 8z" fill="#f6c94a"/>`
   +eye(39,38,3.2)+eye(61,38,3.2)
   +`<path d="M44 44Q50 40 56 44Q50 52 44 44Z" fill="#f39b2b" ${S2}/><path d="M45 44h10" stroke="#c9701a" stroke-width="1"/>`
   +blush(32,48)+blush(68,48)
   +`<path d="M22 56Q50 66 78 56L78 64Q50 74 22 64Z" fill="#2aa198" ${S2}/><path d="M60 64l4 20-8 1-2-18z" fill="#2aa198" ${S2}/>`
   +`<path d="M28 59q22 7 44 0M57 72l6-1M58 78l6-1" fill="none" stroke="#9fe0d6" stroke-width="1.6" stroke-linecap="round"/>`
   +`<path d="M55 85l2 4M58 85l1 4M61 84l1 4" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`
   +`<ellipse cx="40" cy="93" rx="7" ry="3" fill="#f39b2b" ${S2}/><ellipse cx="60" cy="93" rx="7" ry="3" fill="#f39b2b" ${S2}/>`
   +shine("M24 34q4-14 18-20",2.6,.5)+spark(88,22,4.4)+spark(10,40,3.2));
};

// ---- Otter: floating on its back, holding its favourite shell ----
const otter=()=>{ K=.96;
  const sil=`<ellipse cx="50" cy="80" rx="44" ry="12"/><path d="M20 84Q16 56 50 52Q84 56 80 84Z"/><ellipse cx="50" cy="40" rx="27" ry="23"/>`;
  return sticker(sil,
    `<ellipse cx="50" cy="80" rx="44" ry="12" fill="#7fc8f8" ${S2}/><path d="M14 80q6-3 12 0t12 0 12 0 12 0 12 0 12 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>`
   +`<path d="M22 82Q18 58 50 54Q82 58 78 82Q50 88 22 82Z" fill="#8a5a3a" ${S}/><path d="M36 82Q36 66 50 64Q64 66 64 82Z" fill="#c69a72"/>`
   +`<ellipse cx="30" cy="20" rx="5" ry="4.6" fill="#7a4c2e" ${S2}/><ellipse cx="70" cy="20" rx="5" ry="4.6" fill="#7a4c2e" ${S2}/>`
   +`<ellipse cx="50" cy="40" rx="26" ry="22" fill="#946240" ${S}/>`
   +`<path d="M30 46Q32 62 50 62Q68 62 70 46Q62 40 50 44Q38 40 30 46Z" fill="#e8d2b4"/>`
   +eye(39,36,3.2)+eye(61,36,3.2)
   +`<ellipse cx="50" cy="46" rx="4.4" ry="3" fill="#2b1d33"/><path d="M50 49v2q-3 3-6 0M50 51q3 3 6 0" fill="none" stroke="#2b1d33" stroke-width="1.4" stroke-linecap="round"/>`
   +`<path d="M36 48h-10M36 51l-9 2M64 48h10M64 51l9 2" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".9"/>`
   +blush(31,50)+blush(69,50)
   // the shell in its paws
   +`<path d="M40 74Q38 62 50 60Q62 62 60 74Z" fill="#f9c6b6" ${S2}/>`+[-6,-3,0,3,6].map(d=>`<path d="M50 74L${50+d*1.4} 62.6" stroke="#d98c7a" stroke-width="1"/>`).join("")+`<rect x="46" y="72" width="8" height="4" rx="1.4" fill="#f9c6b6" ${S3}/>`
   +`<ellipse cx="38" cy="70" rx="5.4" ry="4" fill="#7a4c2e" ${S2}/><ellipse cx="62" cy="70" rx="5.4" ry="4" fill="#7a4c2e" ${S2}/>`
   +shine("M28 32q4-8 12-10",2.2,.6)+spark(88,30,4.4)+spark(12,50,3.2));
};

// ---- Sloth: hanging from a branch, taking it slow, with a smile ----
const sloth=()=>{ K=.9;
  const sil=`<path d="M4 14H96V24H4z"/><path d="M26 22Q20 46 26 60Q20 90 50 92Q80 90 74 60Q80 46 74 22Z"/>`;
  return sticker(sil,
    `<path d="M2 18Q50 13 98 18" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M2 18Q50 13 98 18" fill="none" stroke="#8a5a3a" stroke-width="5.6" stroke-linecap="round"/><path d="M12 17q10-2 18-1" stroke="#b07a4c" stroke-width="1.4" fill="none"/>`
   +`<path d="M84 16q6-10 12-8q-2 8-12 8z" fill="#6fb45a" ${S3}/><path d="M76 17q-2-10 4-12q2 8-4 12z" fill="#7cc24f" ${S3}/>`
   +`<path d="M28 20Q22 40 30 54L40 50Q34 36 36 20Z" fill="#a8977c" ${S2}/><path d="M72 20Q78 40 70 54L60 50Q66 36 64 20Z" fill="#a8977c" ${S2}/>`
   +`<path d="M26 16q2 6 2 8M30 16q1 6 1 8M34 16q0 6 0 8M66 16q0 6 0 8M70 16q-1 6-1 8M74 16q-2 6-2 8" stroke="#e8e0cc" stroke-width="2" stroke-linecap="round"/>`
   +`<path d="M30 56Q24 90 50 92Q76 90 70 56Q60 48 50 48Q40 48 30 56Z" fill="#b5a58a" ${S}/><path d="M40 90Q40 70 50 66Q60 70 60 90Z" fill="#cbbd9f" opacity=".8"/>`
   +`<ellipse cx="50" cy="58" rx="22" ry="17" fill="#b5a58a" ${S}/>`
   +`<ellipse cx="50" cy="60" rx="18" ry="12.4" fill="#f1e6cc"/>`
   +`<path d="M32 56q4-6 12-2q-2 6-8 7q-4 0-4-5zM68 56q-4-6-12-2q2 6 8 7q4 0 4-5z" fill="#5a4636"/>`
   +eye(38.6,57,2.6)+eye(61.4,57,2.6)
   +`<ellipse cx="50" cy="62" rx="3.4" ry="2.4" fill="#2b1d33"/><path d="M45 66q5 4 10 0" fill="none" stroke="#2b1d33" stroke-width="1.5" stroke-linecap="round"/>`
   +blush(36,66)+blush(64,66)+`<path d="M66 46Q74 54 72 66" fill="none" stroke="#968366" stroke-width="2" opacity=".6"/>`
   +spark(12,40,4.4)+spark(90,44,3.4)+spark(86,80,2.8));
};

/** Pocket Pals: each gift's picture, by gift id. */
export const ART: Record<string, (id: string) => string> = {
  "capybara": capybara,
  "axolotl": axolotl,
  "red-panda": redPanda,
  "shiba": shiba,
  "penguin": penguin,
  "otter": otter,
  "sloth": sloth,
};
