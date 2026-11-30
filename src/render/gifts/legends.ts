// The Gifts (M7, owner-approved 30 Nov 2026): Legends. Each picture is a sticker on the 100 × 100 grid; `id` makes its
// gradients and clip paths unique on the page.
// @ts-nocheck: drawing data (SVG strings built from numbers); test/render-gifts.test.ts checks every picture.
import { INK, S, S2, S3, sticker as st, spark, shine, fit, grad } from "./kit";
let K=.96; const sticker=(a,b)=>fit(K,st(a,b));
const rg=(id,stops,cx=.35,cy=.35)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".75">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;
const goldEye=(x,y,r=3.6,flip=1)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.9}" fill="#f6c94a" ${S3}/><ellipse cx="${x}" cy="${y}" rx="${r*.36}" ry="${r*.8}" fill="#2b1d33"/><circle cx="${x+r*.35*flip}" cy="${y-r*.4}" r="${r*.28}" fill="#fff"/>`;

// ---- Kitsune: a white fox spirit, red markings, three flame-tipped tails, blue foxfire ----
const kitsune=(id)=>{ K=.8;
  const tail=(rot)=>`<g transform="rotate(${rot} 50 76)"><path d="M50 76Q32 46 44 14Q50 4 56 14Q68 46 50 76Z" fill="#f39b2b" ${S2}/><path d="M44 22Q50 4 56 22Q52 28 50 34Q48 28 44 22Z" fill="#fff4e4"/><path d="M50 70Q42 50 46 30" fill="none" stroke="#ffc56a" stroke-width="2" stroke-linecap="round"/></g>`;
  const head="M22 34L28 8L44 28H56L72 8L78 34Q88 48 76 62L50 82L24 62Q12 48 22 34Z";
  const fire=(x,y)=>`<path d="M${x} ${y+6}q-6-2-4-9q2 3 4 2q-2-6 3-10q0 6 4 8q2 6-3 9z" fill="#7fc8f8" ${S3}/><path d="M${x+1} ${y+3}q-2-2 0-5q2 2 2 4z" fill="#e8fbff"/>`;
  return sticker(`<g transform="rotate(-38 50 76)"><path d="M50 76Q32 46 44 14Q50 4 56 14Q68 46 50 76Z"/></g><g transform="rotate(38 50 76)"><path d="M50 76Q32 46 44 14Q50 4 56 14Q68 46 50 76Z"/></g><g transform="rotate(-14 50 76)"><path d="M50 76Q32 46 44 14Q50 4 56 14Q68 46 50 76Z"/></g><g transform="rotate(14 50 76)"><path d="M50 76Q32 46 44 14Q50 4 56 14Q68 46 50 76Z"/></g><path d="${head}"/>`,
    tail(-38)+tail(38)+tail(-14)+tail(14)
   +`<path d="${head}" fill="#fbf8f2" ${S}/><path d="M60 30Q80 36 80 48Q78 60 60 72Q72 52 60 30Z" fill="#e4dfd3"/>`
   +`<path d="M29 14L40 28H33Z" fill="#f29ac0"/><path d="M71 14L60 28H67Z" fill="#f29ac0"/>`
   +`<path d="M30 40q6-6 14-2M70 40q-6-6-14-2" fill="none" stroke="#d8433b" stroke-width="3" stroke-linecap="round"/>`
   +`<path d="M31 48Q38 42 45 48Q38 52 31 48Z" fill="#2b1d33"/><path d="M69 48Q62 42 55 48Q62 52 69 48Z" fill="#2b1d33"/><circle cx="40" cy="47" r="1.2" fill="#f6c94a"/><circle cx="60" cy="47" r="1.2" fill="#f6c94a"/>`
   +`<path d="M29 50l-5 3M71 50l5 3" stroke="#d8433b" stroke-width="2.4" stroke-linecap="round"/>`
   +`<path d="M50 30q-4 4 0 8q4-4 0-8z" fill="#f6c94a" ${S3}/>`
   +`<path d="M46.4 64h7.2l-3.6 4z" fill="#2b1d33"/><path d="M50 68q-3 3-6 1M50 68q3 3 6 1" fill="none" stroke="#2b1d33" stroke-width="1.3" stroke-linecap="round"/>`
   +`<path d="M36 60q-6 0-10-2M64 60q6 0 10-2" stroke="#c9c2b6" stroke-width="1" stroke-linecap="round"/>`
   +fire(10,74)+fire(84,74)+spark(50,92,3.4)+spark(10,20,3.6));
};

// ---- Phoenix: wings of flame, a golden crest and long burning plumes ----
const phoenix=(id)=>{ K=.94;
  const feather=(rot,len,c)=>`<g transform="rotate(${rot} 50 54)"><path d="M50 54Q40 ${54-len*.55} 50 ${54-len}Q60 ${54-len*.55} 50 54Z" fill="${c}" ${S2}/></g>`;
  const wing=(s)=>[-80,-62,-44,-26].map((a,i)=>feather(a*s,38-i*2,["#f6d55c","#f39b2b","#e8562f","#d8433b"][i])).join("");
  const sil=`<circle cx="50" cy="46" r="40"/><path d="M40 60Q30 90 18 96H82Q70 90 60 60Z"/>`;
  return sticker(sil,
    `<defs>${grad(id+"b",[[0,"#f6d55c"],[1,"#e8562f"]])}</defs>`
   +`<path d="M46 62Q36 82 20 92Q34 92 44 80Q40 92 34 98Q48 92 50 76Q52 92 66 98Q60 92 56 80Q66 92 80 92Q64 82 54 62Z" fill="#e8562f" ${S2}/><path d="M48 66Q44 80 34 90M52 66Q56 80 66 90M50 66V90" fill="none" stroke="#f6d55c" stroke-width="1.6" stroke-linecap="round"/>`
   +wing(1)+wing(-1)
   +`<path d="M50 30Q60 36 60 52Q60 66 50 70Q40 66 40 52Q40 36 50 30Z" fill="url(#${id}b)" ${S}/>`
   +`<path d="M44 52q6 4 12 0M45 58q5 3 10 0" fill="none" stroke="#fff4c4" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`
   +`<circle cx="50" cy="28" r="9" fill="#f39b2b" ${S}/>`
   +`<path d="M46 20Q40 8 44 4Q48 10 49 19M50 19Q50 6 54 2Q56 10 53 20M54 21Q60 10 64 10Q62 18 56 23" fill="#f6d55c" ${S2}/>`
   +`<path d="M50 30l-4 4h8z" fill="#f6d55c" ${S3}/>`+goldEye(46.4,26.4,2.4,-1)+goldEye(53.6,26.4,2.4)
   +spark(12,82,3.6)+spark(88,82,3.6));
};

// ---- Dragon: a jade dragon with golden antlers, flowing whiskers and a flame mane ----
const dragon=(id)=>{ K=.96;
  const head="M26 40Q26 22 50 20Q74 22 74 40Q80 52 76 64Q72 78 50 80Q28 78 24 64Q20 52 26 40Z";
  return sticker(`<path d="M30 22L18 6L28 10L24 2L36 14Z"/><path d="M70 22L82 6L72 10L76 2L64 14Z"/><circle cx="50" cy="50" r="38"/><path d="M14 66Q4 80 8 92L20 72ZM86 66Q96 80 92 92L80 72Z"/>`,
    `<defs>${grad(id+"h",[[0,"#5fc4a0"],[1,"#2a8a72"]])}</defs>`
   // the mane of red flames behind the head
   +[...Array(9)].map((_,i)=>{const a=-160+i*17.5,r=Math.PI*a/180;const x=50+Math.cos(r)*36,y=50+Math.sin(r)*36;return `<path d="M50 50L${(50+Math.cos(r-.18)*30).toFixed(1)} ${(50+Math.sin(r-.18)*30).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(50+Math.cos(r+.1)*40).toFixed(1)} ${(50+Math.sin(r+.1)*40).toFixed(1)}L${(50+Math.cos(r+.22)*30).toFixed(1)} ${(50+Math.sin(r+.22)*30).toFixed(1)}Z" fill="${i%2?"#e8562f":"#d8433b"}" ${S2}/>`;}).join("")
   +`<path d="M32 26L22 10L30 14L26 4L38 18" fill="#f6c94a" ${S2}/><path d="M68 26L78 10L70 14L74 4L62 18" fill="#f6c94a" ${S2}/>`
   +`<path d="${head}" fill="url(#${id}h)" ${S}/>`
   +`<path d="M34 30q16-8 32 0" fill="none" stroke="#9fe0c6" stroke-width="2" stroke-linecap="round"/><path d="M38 36q12-5 24 0" fill="none" stroke="#9fe0c6" stroke-width="1.6" stroke-linecap="round"/>`
   +`<path d="M26 42L30 34L34 38L38 32L42 37L47 36L46 43Q36 40 26 42Z" fill="#f6c94a" ${S2}/><path d="M74 42L70 34L66 38L62 32L58 37L53 36L54 43Q64 40 74 42Z" fill="#f6c94a" ${S2}/>`+[[44,26],[50,24],[56,26],[47,30],[53,30]].map(([x,y])=>`<path d="M${x-3} ${y}q3 3 6 0" fill="none" stroke="#1f6e5a" stroke-width="1.2"/>`).join("")
   +goldEye(38,47,4.6)+goldEye(62,47,4.6,-1)
   +`<path d="M34 62Q50 54 66 62Q66 74 50 76Q34 74 34 62Z" fill="#7fd6b4" ${S2}/>`
   +`<path d="M42 64q-2-5 3-5q3 1 1 4" fill="none" stroke="#1f5e50" stroke-width="2" stroke-linecap="round"/><path d="M58 64q2-5-3-5q-3 1-1 4" fill="none" stroke="#1f5e50" stroke-width="2" stroke-linecap="round"/>`
   +`<path d="M40 70Q50 74 60 70" fill="none" stroke="#1f5e50" stroke-width="1.6" stroke-linecap="round"/><path d="M41 70l2.4 5 2.4-4.4M59 70l-2.4 5-2.4-4.4" fill="#fff" ${S3}/>`
   +`<path d="M36 64Q20 66 14 78Q10 86 14 90" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M36 64Q20 66 14 78Q10 86 14 90" fill="none" stroke="#f6c94a" stroke-width="2" stroke-linecap="round"/>`
   +`<path d="M64 64Q80 66 86 78Q90 86 86 90" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M64 64Q80 66 86 78Q90 86 86 90" fill="none" stroke="#f6c94a" stroke-width="2" stroke-linecap="round"/>`
   +spark(50,8,3.6)+spark(92,40,3.2));
};

// ---- Griffin: an eagle's head of white and gold, a lion's mane, wings raised ----
const griffin=(id)=>{ K=.96;
  const wing=(s)=>`<g transform="translate(50 0) scale(${s} 1) translate(-50 0)"><path d="M54 56Q70 20 92 10Q96 24 90 34Q96 36 94 46Q88 46 84 50Q88 56 82 62Q74 60 66 66Z" fill="#c98a3e" ${S2}/><path d="M70 30Q80 22 90 16M76 40Q84 36 92 34M76 52Q82 50 86 50" fill="none" stroke="#8a5a2a" stroke-width="1.4" stroke-linecap="round"/></g>`;
  return sticker(`<path d="M50 60L6 8Q4 40 18 62ZM50 60L94 8Q96 40 82 62Z"/><circle cx="50" cy="56" r="30"/>`,
    wing(1)+wing(-1)
   +[...Array(10)].map((_,i)=>{const a=(200+i*16)*Math.PI/180;return `<path d="M50 58L${(50+Math.cos(a-.12)*22).toFixed(1)} ${(58-Math.sin(a-.12)*22).toFixed(1)}L${(50+Math.cos(a)*32).toFixed(1)} ${(58-Math.sin(a)*32).toFixed(1)}L${(50+Math.cos(a+.12)*22).toFixed(1)} ${(58-Math.sin(a+.12)*22).toFixed(1)}Z" fill="${i%2?"#b8762e":"#d99a48"}" ${S2}/>`;}).join("")
   +`<path d="M30 50Q30 30 50 28Q70 30 70 50Q70 66 50 70Q30 66 30 50Z" fill="#fbf8f2" ${S}/>`
   +`<path d="M32 30l-4-10 10 6M68 30l4-10-10 6" fill="#fbf8f2" ${S2}/>`
   +`<path d="M36 44Q42 38 48 44M64 44Q58 38 52 44" fill="none" stroke="#3a2f45" stroke-width="2.4" stroke-linecap="round"/>`
   +goldEye(41,48,3.6)+goldEye(59,48,3.6,-1)
   +`<path d="M44 54Q50 50 56 54Q58 64 50 72Q42 64 44 54Z" fill="#f2c230" ${S2}/><path d="M50 66Q54 70 50 76Q46 70 50 66Z" fill="#d99a20" ${S3}/><path d="M46 57h8" stroke="#c98a1a" stroke-width="1"/>`
   +shine("M36 34q6-6 14-6",2.2,.7)+spark(50,10,4.6)+spark(12,80,3.2)+spark(88,80,3.2));
};

// ---- a horse's head in profile, facing left (Pegasus and Unicorn) ----
const HORSE="M58 22L60 6L68 20Q82 28 84 46L88 92H44Q46 72 40 62Q34 56 28 58Q16 62 11 54Q7 46 13 40Q24 28 40 22Q48 18 58 22Z";
const horse=(id,coat,shade,mane,extra,behind="")=>
  behind+`<path d="${HORSE}" fill="${coat}" ${S}/>`
 +`<path d="M66 30Q80 40 82 60L84 92H70Q74 60 66 30Z" fill="${shade}" opacity=".6"/>`
 +`<path d="M61 10L64 20L59 21Z" fill="#f29ac0"/>`
 +mane
 +`<path d="M37 30Q42 26 48 30Q44 36 38 34Z" fill="#2b1d33"/><circle cx="45" cy="30" r="1.1" fill="#fff"/><path d="M36 28l-3-2M37 26l-2-3" stroke="#2b1d33" stroke-width="1.2" stroke-linecap="round"/>`
 +`<ellipse cx="16" cy="46" rx="2.6" ry="1.6" fill="#8a7a90"/><path d="M12 54Q18 56 24 54" fill="none" stroke="#8a7a90" stroke-width="1.4" stroke-linecap="round"/>`
 +`<ellipse cx="34" cy="44" rx="4" ry="2.4" fill="#f28fa7" opacity=".45"/>`+extra;

// ---- Kraken: a violet giant rising from the waves, tentacles curling up ----
const kraken=(id)=>{ K=.96;
  const ten=(d)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#9b6ad6" stroke-width="7.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f2c6ff" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.1 6"/>`;
  return sticker(`<path d="M2 66Q14 30 22 22L32 30Q24 50 20 66ZM98 66Q86 30 78 22L68 30Q76 50 80 66Z"/><ellipse cx="50" cy="44" rx="26" ry="30"/><path d="M4 72H96V92H4Z"/>`,
    ten("M24 76Q8 62 12 40Q16 26 26 30Q32 34 26 40")+ten("M76 76Q92 62 88 40Q84 26 74 30Q68 34 74 40")
   +`<path d="M26 76Q22 32 50 14Q78 32 74 76Z" fill="#8f5fd0" ${S}/><path d="M62 24Q76 40 74 76H64Q70 46 62 24Z" fill="#6f42b0" opacity=".6"/>`
   +[[40,30,3],[56,26,2.4],[46,22,1.8],[60,38,2]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#b994ee"/>`).join("")
   +`<ellipse cx="40" cy="50" rx="7" ry="8" fill="#fff6c9" ${S2}/><ellipse cx="60" cy="50" rx="7" ry="8" fill="#fff6c9" ${S2}/><ellipse cx="40" cy="51" rx="2.6" ry="5.6" fill="#2b1d33"/><ellipse cx="60" cy="51" rx="2.6" ry="5.6" fill="#2b1d33"/><circle cx="41.6" cy="47.6" r="1.4" fill="#fff"/><circle cx="61.6" cy="47.6" r="1.4" fill="#fff"/>`
   +ten("M36 74Q30 60 38 60")+ten("M64 74Q70 60 62 60")
   +`<path d="M4 76q8-6 16 0t16 0 16 0 16 0 16 0 12 0V92H4Z" fill="#3d74c4" ${S2}/><path d="M8 84q6-4 12 0t12 0 12 0 12 0 12 0 12 0" fill="none" stroke="#7fc8f8" stroke-width="2" stroke-linecap="round"/>`
   +`<circle cx="18" cy="70" r="2" fill="#fff" ${S3}/><circle cx="84" cy="68" r="1.6" fill="#fff" ${S3}/>`
   +spark(50,4,3.6)+spark(92,14,3));
};

// ---- Unicorn: a pearly head, a spiral golden horn, a rainbow mane ----
const unicorn=(id)=>{ K=.96;
  const cols=["#f07b6a","#f6a623","#f6d55c","#7cc24f","#7fc8f8","#a582e8"];
  const C="M62 22Q76 26 80 42Q86 56 84 72Q88 84 86 92";
  const mane=`<path d="${C}" fill="none" stroke="${INK}" stroke-width="18" stroke-linejoin="round"/>`+cols.map((c,i)=>`<path d="${C}" transform="translate(${(i*2.6-6.5).toFixed(1)} 0)" fill="none" stroke="${c}" stroke-width="3"/>`).join("")
   +`<path d="M54 22Q52 14 58 12Q60 18 60 22Z" fill="#f07b6a" ${S2}/>`;
  const horn=`<path d="M48 22L36 0L56 18Z" fill="#f6d55c" ${S2}/><path d="M50 20L46 15M47 15L43 10M44 9L41 5" stroke="#d9a520" stroke-width="1.6" stroke-linecap="round"/><path d="M40 4l2 4" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`;
  return sticker(`<path d="${HORSE}"/><path d="M48 22L36 0L56 18Z"/><path d="M62 22Q76 26 80 42Q86 56 84 72Q88 84 86 92" stroke-width="18" fill="none"/>`,
    horse(id,"#fbf5ff","#e9defa",mane,horn+spark(14,14,4.4)+spark(24,84,3.2)+spark(94,12,3)));
};

// ---- Fenrir: the giant wolf of the old north, howling at a full moon, a broken chain at its neck ----
const fenrir=(id)=>{ K=.96;
  const wolf="M36 96Q30 74 40 60L32 56L40 52Q42 48 44 46L30 41L21 35L27 31.6L41 31L19 20Q12 17 13 12Q30 11 46 22Q52 21 58 20L62 4L72 22Q84 30 84 46L90 52L84 56L90 64L84 68L92 80L86 82L90 96Z";
  return sticker(`<circle cx="64" cy="38" r="32"/><path d="${wolf}"/>`,
    `<defs>${rg(id+"m",[[0,"#fffbe0"],[.7,"#f6e39a"],[1,"#e8c862"]],.4,.4)}${grad(id+"f",[[0,"#6f7fa3"],[1,"#3a4466"]])}${rg(id+"e",[[0,"#ffffff"],[.4,"#9fe8ff"],[1,"#3aa0e0"]],.5,.5)}</defs>`
   +`<circle cx="64" cy="38" r="31" fill="url(#${id}m)" ${S}/><circle cx="76" cy="30" r="4" fill="#e8c862" opacity=".6"/><circle cx="82" cy="46" r="2.6" fill="#e8c862" opacity=".6"/><circle cx="70" cy="58" r="3" fill="#e8c862" opacity=".5"/>`
   +`<path d="${wolf}" fill="url(#${id}f)" ${S}/>`
   +`<path d="M44 24Q50 22 58 20L62 8L66 20Q74 26 76 36Q66 30 56 30Q48 28 44 24Z" fill="#8a9bc0" opacity=".6"/>`
   +`<path d="M64 10L66 20L61 21Z" fill="#c9628f"/>`
   // the open jaw and the pale fur under it
   +`<path d="M41 31L27 31.6L19 20Z" fill="#2b1d33"/><path d="M22 23.6l3.4 1.4-1 2.6zM33 27.6l3 .6-1.4 2.4z" fill="#fff" ${S3}/><path d="M27 31.6l2.4-2.6.8 2.4z" fill="#fff" ${S3}/>`
   +`<path d="M44 46L40 52L32 56L40 60Q36 70 38 84L46 74L44 64L52 58Q50 50 44 46Z" fill="#c9d6e8" opacity=".85"/>`
   +`<ellipse cx="14.6" cy="13.4" rx="2.8" ry="2.2" fill="#2b1d33"/><path d="M14 12.6l1.6-.6" stroke="#8a9bc0" stroke-width=".9"/><path d="M18 14Q32 14 44 22" fill="none" stroke="#8a9bc0" stroke-width="1.4" opacity=".7"/>`
   // the glowing eye
   +`<path d="M48 28Q54 24 60 28Q54 31 48 28Z" fill="url(#${id}e)" ${S3}/><circle cx="54" cy="27.6" r="1.2" fill="#fff"/><path d="M46 26l-4-2" stroke="#9fe8ff" stroke-width="1.4" stroke-linecap="round"/>`
   +`<path d="M66 40q6 6 6 14M72 56q4 6 2 12M60 64q2 8 0 14" fill="none" stroke="#2e3654" stroke-width="1.6" stroke-linecap="round"/>`
   // the broken chain at its neck
   +`<path d="M44 78Q62 84 84 78" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M44 78Q62 84 84 78" fill="none" stroke="#9aa3b3" stroke-width="3" stroke-linecap="round"/>`
   +[[50,80],[60,82.4],[70,82],[80,79.4]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.4" fill="#c9cdd6" ${S3}/>`).join("")
   +`<ellipse cx="88" cy="86" rx="3.4" ry="2.2" transform="rotate(50 88 86)" fill="#c9cdd6" ${S3}/><ellipse cx="91" cy="92" rx="3.4" ry="2.2" transform="rotate(20 91 92)" fill="#c9cdd6" ${S3}/>`
   +`<path d="M84 82l2-4M86 84l3-2" stroke="#fff6c9" stroke-width="1.4" stroke-linecap="round"/>`
   +spark(10,40,4.4)+spark(22,62,3)+spark(8,86,2.6));
};

/** Legends: each gift's picture, by gift id. */
export const ART: Record<string, (id: string) => string> = {
  "kitsune": kitsune,
  "phoenix": phoenix,
  "dragon": dragon,
  "griffin": griffin,
  "fenrir": fenrir,
  "kraken": kraken,
  "unicorn": unicorn,
};
