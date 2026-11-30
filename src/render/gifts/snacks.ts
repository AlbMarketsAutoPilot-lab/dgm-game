// The Gifts (M7, owner-approved 30 Nov 2026): Cozy Snacks. Each picture is a sticker on the 100 × 100 grid; `id` makes its
// gradients and clip paths unique on the page.
// @ts-nocheck: drawing data (SVG strings built from numbers); test/render-gifts.test.ts checks every picture.
import { INK, S, S2, S3, sticker, spark, shine, steam, grad } from "./kit";

// ---- Ramen Bowl: a red bowl with a wave pattern, golden broth, egg, narutomaki, nori, chopsticks lifting noodles ----
const ramen=(id)=>{
  const bowl="M13 52H87Q86 79 62 86H38Q14 79 13 52Z";
  const sil=`<path d="${bowl}"/><ellipse cx="50" cy="52" rx="37" ry="9"/><path d="M53 50L80 9L84 11.5L60 51Z"/><path d="M62 49L88 15L91 18L68 50Z"/><path d="M18 50l4-17 13 3-3 15z"/><rect x="37" y="84" width="26" height="6" rx="2"/>`;
  return sticker(sil,
    `<defs><clipPath id="${id}b"><path d="${bowl}"/></clipPath><clipPath id="${id}s"><ellipse cx="50" cy="52" rx="35" ry="7.6"/></clipPath></defs>`
   +steam(30,38,1)+steam(40,34,.8)
   +`<path d="M18 50l4-17 13 3-3 15z" fill="#2f4a3a" ${S2}/><path d="M21.6 37l10 2.3" stroke="#4f7058" stroke-width="1.4"/><path d="M20.6 41l10 2.3" stroke="#4f7058" stroke-width="1.4"/>`
   +`<rect x="37" y="83" width="26" height="6.5" rx="2" fill="#9e2f2b" ${S2}/>`
   +`<path d="${bowl}" fill="#d0413a"/><g clip-path="url(#${id}b)">`
   +[20,34,48,62,76].map((x,i)=>`<g transform="translate(${x} ${i%2?72:76})"><path d="M-8 6a8 8 0 0 1 16 0" fill="none" stroke="#fff" stroke-width="1.4" opacity=".9"/><path d="M-5 6a5 5 0 0 1 10 0" fill="none" stroke="#fff" stroke-width="1.2" opacity=".9"/><path d="M-2 6a2 2 0 0 1 4 0" fill="none" stroke="#fff" stroke-width="1" opacity=".9"/></g>`).join("")
   +`<path d="M13 61Q50 70 87 61" fill="none" stroke="#f6d55c" stroke-width="2.2"/><path d="M70 55Q78 70 64 86H90V50Z" fill="#a52e29" opacity=".45"/></g>`
   +`<path d="${bowl}" fill="none" ${S}/>`
   +`<ellipse cx="50" cy="52" rx="36" ry="8.4" fill="#f0b45c" ${S2}/><g clip-path="url(#${id}s)">`
   +`<path d="M16 51q6-3 10 0t10 0 10 0 10 0 10 0 10 0M18 55q6-3 10 0t10 0 10 0 10 0 10 0 10 0" fill="none" stroke="#fbe6a6" stroke-width="2" stroke-linecap="round"/>`
   +`<ellipse cx="33" cy="51" rx="9" ry="5.2" fill="#fffdf6" ${S3}/><ellipse cx="34" cy="51.2" rx="4.2" ry="3" fill="#f39b2b" ${S3}/><path d="M32 50.2q1-1 2.4-1" stroke="#fff" stroke-width="1" fill="none"/>`
   +`<ellipse cx="50" cy="54" rx="6.4" ry="4" fill="#fffdf6" ${S3}/><path d="M50 54q2-.4 1.8-1.4q-.4-1.4-2.6-1q-2.6.6-2 2.6q.8 2.4 4.4 2" fill="none" stroke="#f08bb4" stroke-width="1.3" stroke-linecap="round"/>`
   +[[60,49],[64,52],[57,55],[42,48],[67,56]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.7" fill="#7fbf4f" stroke="#3e7a33" stroke-width=".9"/><circle cx="${x}" cy="${y}" r=".6" fill="#d7f0b0"/>`).join("")+`</g>`
   // chopsticks lifting noodles
   +`<path d="M70 50q-3-10 0-19M73 50q-2-10 1.6-19M76 50q-1-10 3-19" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M70 50q-3-10 0-19M73 50q-2-10 1.6-19M76 50q-1-10 3-19" fill="none" stroke="#fbe6a6" stroke-width="2" stroke-linecap="round"/>`
   +`<path d="M53 50L80 9L84 11.5L60 51" fill="#c98a4b" ${S2}/><path d="M62 49L88 15L91 18L68 50" fill="#c98a4b" ${S2}/><path d="M80 9l4 2.5-1.6 2.4-4-2.6zM88 15l3 3-1.8 1.9-3-2.8z" fill="#7a4a2a"/>`
   +shine("M19 58q2 9 9 15",2.2,.7));
};

// ---- Dumplings: a bamboo steamer with three pleated dumplings, steam rising ----
const dumplings=(id)=>{
  const sil=`<path d="M12 56H88V80Q88 89 50 89Q12 89 12 80Z"/><ellipse cx="50" cy="56" rx="38" ry="10"/><path d="M24 54q4-22 26-22t26 22z"/>`;
  const dump=(x,y,k,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-k:k} ${k})"><path d="M-15 4Q-15 -13 0 -13Q15 -13 15 4Q0 8 -15 4Z" fill="#f7efdc" ${S2}/>`
    +`<path d="M-9 -9q2 4 1 10M-3 -12q1.4 5 .6 12M3 -12q-.4 6 .6 12M9 -9q-2 4-1 10" fill="none" stroke="#c9b48c" stroke-width="1.3" stroke-linecap="round"/>`
    +`<path d="M-11 -2q1-7 6-9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M6 2Q12 0 14 -4L15 4Q8 6 6 2Z" fill="#e2d2ae" opacity=".7"/></g>`;
  return sticker(sil,
    steam(36,30,.9)+steam(52,26,1.1)+steam(66,32,.8)
   +`<path d="M12 56V80Q12 89 50 89Q88 89 88 80V56Z" fill="#d9b072" ${S}/>`
   +`<path d="M12 66Q50 74 88 66M12 76Q50 84 88 76" fill="none" stroke="#a87a3e" stroke-width="2"/>`
   +[22,32,42,52,62,72,80].map(x=>`<path d="M${x} ${x<50?66+(50-x)*.06:66+(x-50)*.06}v8" stroke="#b98a4c" stroke-width="1.2"/>`).join("")
   +`<path d="M70 58Q76 72 72 88Q86 86 88 80V56Z" fill="#a87a3e" opacity=".35"/>`
   +`<ellipse cx="50" cy="56" rx="38" ry="10" fill="#e7c48a" ${S}/><ellipse cx="50" cy="56" rx="33" ry="7.4" fill="#b78a50" stroke="#8f6634" stroke-width="1.2"/>`
   +[-24,-12,0,12,24].map(d=>`<path d="M${50+d} 49.4v13.2" stroke="#d8b47a" stroke-width="1.2" opacity=".7"/>`).join("")
   +dump(37,50,1,false)+dump(63,50,1,true)+dump(50,58,1.08,false)
   +shine("M16 62q0 10 6 16",2.2,.6)+spark(84,36,4.6));
};

// ---- Mochi: a skewer of three dango (pink, white, green) with a sweet glaze and a cherry blossom ----
const mochi=(id)=>{
  const sil=`<path d="M17 90L83 10" stroke-width="4"/><circle cx="35" cy="68" r="14"/><circle cx="50.5" cy="49.5" r="14"/><circle cx="66" cy="31" r="14"/><circle cx="80" cy="74" r="10"/>`;
  const ball=(x,y,fill,dark)=>`<circle cx="${x}" cy="${y}" r="13" fill="${fill}" ${S}/><path d="M${x+3} ${y+12.4}a13 13 0 0 0 9.6-12" fill="none" stroke="${dark}" stroke-width="3.6" opacity=".55"/><path d="M${x-8} ${y-3}q2-7 9-8.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/><circle cx="${x+4}" cy="${y-6}" r="1.1" fill="#fff"/>`;
  const petal=(a)=>`<path transform="rotate(${a} 80 74)" d="M80 74q-5-6-2-11q2 1.2 2 2.4q0-1.2 2-2.4q3 5-2 11z" fill="#f9c6d6" ${S3}/>`;
  return sticker(sil,
    `<path d="M17 90L83 10" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="M17 90L83 10" stroke="#e0b878" stroke-width="2" stroke-linecap="round"/>`
   +ball(35,68,"#f7b8cb","#d47e9c")+ball(50.5,49.5,"#fbf4ea","#d9cdb8")+ball(66,31,"#b5d27f","#7da24a")
   +`<path d="M27 58q8 4 16 1q-2 6 3 10q-6 3-6 9q-6-3-12 0q2-6-1-10q4-4 0-10z" fill="#c9762e" opacity="0"/>`
   +`<path d="M41 44q9-4 19 1" fill="none" stroke="#c98a3e" stroke-width="2.6" stroke-linecap="round" opacity=".7"/><path d="M44 45q2 5-1 8M55 46q2 4 0 7" fill="none" stroke="#c98a3e" stroke-width="2" stroke-linecap="round" opacity=".6"/>`
   +[0,72,144,216,288].map(petal).join("")+`<circle cx="80" cy="74" r="2.6" fill="#f6d55c" ${S3}/>`
   +`<path d="M15 34q6-8 14-6q-4 7-14 6z" fill="#7cb35a" ${S3}/><path d="M16 33.6q5-3 11-5" stroke="#4f8a3a" stroke-width="1" fill="none"/>`
   +spark(22,18,4.6)+spark(88,50,3.4));
};

// ---- Pancake Stack: four fluffy pancakes, a pat of butter, maple syrup running down, blueberries ----
const pancakes=(id)=>{
  const sil=`<ellipse cx="50" cy="82" rx="40" ry="9"/><path d="M15 36H85V74Q85 80 50 80Q15 80 15 74Z"/><ellipse cx="50" cy="36" rx="35" ry="8"/><rect x="42" y="20" width="16" height="12" rx="2"/>`;
  const cake=(y)=>`<path d="M15 ${y}Q15 ${y+10} 50 ${y+10}Q85 ${y+10} 85 ${y}V${y-2}Q85 ${y+6} 50 ${y+6}Q15 ${y+6} 15 ${y-2}Z" fill="#c9843e"/>`
    +`<path d="M15 ${y-2}Q15 ${y+6} 50 ${y+6}Q85 ${y+6} 85 ${y-2}V${y-8}Q85 ${y} 50 ${y}Q15 ${y} 15 ${y-8}Z" fill="#f0c27a" ${S2}/>`;
  return sticker(sil,
    `<ellipse cx="50" cy="82" rx="40" ry="9" fill="#fffdf6" ${S2}/><ellipse cx="50" cy="81" rx="31" ry="5.6" fill="none" stroke="#e4dfd3" stroke-width="1.6"/>`
   +[74,64,54,44].map(y=>`<path d="M15 ${y-8}Q15 ${y} 50 ${y}Q85 ${y} 85 ${y-8}V${y-2}Q85 ${y+6} 50 ${y+6}Q15 ${y+6} 15 ${y-2}Z" fill="#e6a85a" ${S2}/><path d="M17 ${y-3}Q50 ${y+6} 83 ${y-3}" fill="none" stroke="#f6d08f" stroke-width="1.6" opacity=".8"/><path d="M70 ${y+1}Q82 ${y-1} 85 ${y-6}V${y-2}Q83 ${y+4} 66 ${y+5}Z" fill="#b8763a" opacity=".5"/>`).join("")
   +`<ellipse cx="50" cy="36" rx="35" ry="8" fill="#f2c47c" ${S2}/>`
   // syrup on top and running down
   +`<path d="M24 35q2-6 26-7q24 1 26 7q-2 4-6 4q-2 8-5 9q-3-1-3-9q-6 2-12 1q-1 14-5 15q-4-1-4-15q-5 0-8-2q-1 6-4 6q-3 0-3-6q-3-1-2-3z" fill="#b0601e" ${S3}/>`
   +`<path d="M31 33q8-3 18-3" fill="none" stroke="#e7a14e" stroke-width="2" stroke-linecap="round"/><path d="M45 47q-.6 4 .4 6" stroke="#e7a14e" stroke-width="1.3" stroke-linecap="round"/>`
   +`<path d="M42 30l2-9h14l-2 9z" fill="#fff1a8" ${S2}/><path d="M42 30h14l2-9" fill="none"/><path d="M56 30l2-9v6l-2 3z" fill="#f2d873" ${S3}/><path d="M45 23.5h8" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`
   +[[24,84,"#3b4f9e"],[31,87,"#2f3f86"],[76,85,"#3b4f9e"],[64,31,"#2f3f86"],[70,34,"#3b4f9e"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="3.6" fill="${c}" ${S3}/><path d="M${x-.8} ${y-2.4}l.8 1 .8-1" stroke="#9fb1e6" stroke-width=".9" fill="none"/><circle cx="${x-1.3}" cy="${y-.6}" r=".8" fill="#fff" opacity=".8"/>`).join("")
   +`<path d="M78 26q5-5 10-2q-4 5-10 2z" fill="#6fb45a" ${S3}/>`+spark(16,22,4.4));
};

// ---- Taco: a crisp shell with spiced filling, lettuce, tomato and cheese ----
const taco=(id)=>{
  const at=(t,dr)=>{const a=Math.PI*(1-t);return [50+(42+dr)*Math.cos(a),80-(32+dr)*Math.sin(a)];};
  const ts=[...Array(15)].map((_,i)=>0.04+i*0.0657);
  const sil=`<path d="M2 80A48 40 0 0 1 98 80Z"/>`;
  let lettuce="",meat="",bits="";
  ts.forEach((t,i)=>{const [x,y]=at(t,5.5);lettuce+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.6"/>`;const [mx,my]=at(t,1.5);meat+=`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4.4"/>`;});
  [0.12,0.3,0.5,0.68,0.86].forEach((t,i)=>{const [x,y]=at(t,4.5);bits+=`<rect x="${(x-3).toFixed(1)}" y="${(y-3).toFixed(1)}" width="6" height="5.4" rx="1.2" transform="rotate(${i*23-30} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#e8453a" ${S3}/><path d="M${(x-1.6).toFixed(1)} ${(y-1.4).toFixed(1)}h2" stroke="#fff" stroke-width=".9"/>`;});
  [0.2,0.4,0.6,0.78,0.94,0.06].forEach((t,i)=>{const [x,y]=at(t,7);bits+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="8" height="2.2" rx="1.1" transform="rotate(${i*37-40} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#f6d55c" ${S3}/>`;});
  return `<g transform="translate(6 4) scale(.88)">`+sticker(sil,
    `<g fill="#7cc24f" ${S2}>${lettuce}</g><g fill="#7cc24f">${lettuce.replace(/r="5.6"/g,'r="4.2"')}</g>`
   +ts.map(t=>{const [x,y]=at(t,6);return `<path d="M${(x-2).toFixed(1)} ${(y+1).toFixed(1)}q2-3 4 0" fill="none" stroke="#4e9a35" stroke-width="1.1"/>`}).join("")
   +`<g fill="#8a4a2c" ${S3}>${meat}</g><g fill="#8a4a2c">${meat.replace(/r="4.4"/g,'r="3.2"')}</g>`+bits
   +`<path d="M8 80A42 32 0 0 1 92 80Z" fill="#f3c157" ${S}/>`
   +`<path d="M14 80A36 26 0 0 1 86 80" fill="none" stroke="#e8a83e" stroke-width="2"/>`
   +[[30,70],[44,62],[58,63],[70,71],[38,76],[54,73],[66,77],[24,76],[50,67],[80,77]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.4" ry="1" fill="#c9862c" opacity=".8"/>`).join("")
   +`<path d="M70 52Q88 62 92 80H80Q80 64 68 55Z" fill="#c9862c" opacity=".3"/>`
   +shine("M17 72q5-12 17-17",2.4,.8)+spark(88,30,4.4)+spark(12,36,3.2))+`</g>`;
};

// ---- Donut: a pink-glazed ring donut with rainbow sprinkles ----
const donut=(id)=>{
  const sil=`<ellipse cx="50" cy="54" rx="40" ry="31"/>`;
  const sp=[[30,40,20,"#f6d55c"],[42,34,-40,"#7fc8f8"],[58,33,30,"#fff"],[70,40,-20,"#7cc24f"],[76,52,60,"#f6d55c"],[70,64,10,"#7fc8f8"],[56,70,-50,"#fff"],[40,70,40,"#7cc24f"],[28,62,-10,"#9b59b6"],[24,50,70,"#fff"],[36,48,-60,"#9b59b6"],[64,47,80,"#e8562f"],[48,40,10,"#e8562f"],[62,60,-30,"#9b59b6"],[44,62,0,"#f6d55c"]];
  return sticker(sil,
    `<defs><clipPath id="${id}h"><ellipse cx="50" cy="51" rx="10.5" ry="7.2"/></clipPath></defs>`
   +`<ellipse cx="50" cy="56" rx="40" ry="29" fill="#d08a45" ${S}/><path d="M10.6 58Q14 82 50 85Q86 82 89.4 58Q86 76 50 79Q14 76 10.6 58Z" fill="#b06e32" opacity=".6"/>`
   +`<path d="M14 50Q14 26 50 24Q86 26 86 50Q87 58 82 60Q80 66 74 63Q70 70 64 66Q58 73 52 68Q45 74 40 68Q32 72 30 65Q22 68 21 61Q13 60 14 50Z" fill="#f49ac1" ${S2}/>`
   +`<path d="M66 28Q84 34 85 48Q84 56 80 58Q78 44 66 28Z" fill="#d6709e" opacity=".55"/>`
   +`<ellipse cx="50" cy="51" rx="10.5" ry="7.2" fill="#d08a45" ${S2}/><g clip-path="url(#${id}h)"><ellipse cx="50" cy="56" rx="10" ry="6" fill="#8f5525"/></g>`
   +sp.map(([x,y,a,c])=>`<rect x="${x}" y="${y}" width="6.4" height="2.2" rx="1.1" transform="rotate(${a} ${x+3.2} ${y+1.1})" fill="${c}" ${S3}/>`).join("")
   +shine("M22 40q6-10 18-12",3,.85)+shine("M56 31.5l4 .6",2,.8)+spark(86,22,4.6)+spark(12,76,3.2));
};

// ---- Boba Tea (approved first, 30 Nov 2026) ----
const CUP="M27 33H73L67.2 84.5Q66.6 89.5 61.6 89.5H38.4Q33.4 89.5 32.8 84.5Z";
const DOME="M25.5 31.5Q26 15 50 14.5Q74 15 74.5 31.5Z";
const STRAW="M53.5 40L60 3.6L68.4 5.1L62 41.5Z";
const bstar=(x,y,r,cls="")=>`<path d="M${x} ${y-r}Q${x+r*.18} ${y-r*.18} ${x+r} ${y}Q${x+r*.18} ${y+r*.18} ${x} ${y+r}Q${x-r*.18} ${y+r*.18} ${x-r} ${y}Q${x-r*.18} ${y-r*.18} ${x} ${y-r}Z" fill="#fff6c9" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"${cls}/>`;
// Boba Tea: a brown-sugar milk tea in a clear cup, tapioca pearls, a domed lid, a wide pink straw; sticker art
const boba=(id="bb", extras=true)=>
  `<defs><clipPath id="${id}c"><path d="${CUP}"/></clipPath><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dcb4"/><stop offset=".45" stop-color="#deac74"/><stop offset="1" stop-color="#c58450"/></linearGradient></defs>`
 // the sticker: a white die-cut edge and its soft shadow
 +`<g transform="translate(1.8 2.6)" opacity=".18" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="${CUP}"/><path d="${DOME}"/><path d="${STRAW}"/></g>`
 +`<g fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"><path d="${CUP}"/><path d="M24 33H76V29H24z"/><path d="${DOME}"/><path d="${STRAW}"/></g>`
 // the straw (behind the clear dome)
 +`<path d="${STRAW}" fill="#f29ac0" ${S2}/><path d="M55.6 37.5L61.3 5.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/><path d="M60 3.6l8.4 1.5" stroke="#d9709f" stroke-width="2.4"/>`
 // the tea in the cup
 +`<path d="${CUP}" fill="#fbf8f2"/><g clip-path="url(#${id}c)">`
 +`<path d="M20 41q7-3 15 0t15 0 15 0 15 0V95H20Z" fill="url(#${id}t)"/>`
 +`<path d="M20 41q7-3 15 0t15 0 15 0 15 0v4q-8 2.6-15 0t-15 0-15 0-15 0z" fill="#fbe9cc" opacity=".9"/>`
 // brown-sugar "tiger stripes" down the inside of the cup
 +`<g fill="none" stroke="#8b4a26" stroke-linecap="round" opacity=".55"><path d="M31 46q4 6 1 13t2 12" stroke-width="3.2"/><path d="M40 45q-3 7 1 12t-1 10" stroke-width="2.2"/><path d="M62 46q-4 6-1 12t-3 13" stroke-width="3"/><path d="M69 47q-3 5 0 10" stroke-width="2"/></g>`
 // tapioca pearls, each with its shine
 +[[38,85],[45.5,86],[53,86],[60.5,85.4],[34.6,79],[41.8,79.4],[49.2,79.8],[56.6,79.4],[63.6,78.8],[45.6,73.6],[53,73.8],[38.6,73.4],[60.4,73]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.7" fill="${i%3?"#3b2332":"#47293a"}" stroke="${INK}" stroke-width="1.1"/><circle cx="${x-1.2}" cy="${y-1.3}" r="1" fill="#fff" opacity=".85"/>`).join("")
 // the glass: a long shine, a softer one, drops of cold water
 +`<path d="M31.5 37L35.8 84" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".8"/><path d="M37 37.5l.8 8" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`
 +`<path d="M66 52q1.2 1.6 0 2.8q-1.2-1.2 0-2.8z" fill="#fff" opacity=".85"/><path d="M63 62q1 1.4 0 2.4q-1-1-0-2.4z" fill="#fff" opacity=".75"/><path d="M45 50q1 1.4 0 2.4q-1-1 0-2.4z" fill="#fff" opacity=".6"/>`
 +`</g><path d="${CUP}" fill="none" ${S}/>`
 // the rim and the clear dome lid
 +`<rect x="23.5" y="29.4" width="53" height="4.6" rx="2.3" fill="#fbf8f2" ${S2}/>`
 +`<path d="${DOME}" fill="#e8f4ff" fill-opacity=".45" ${S2}/><path d="M32 27q2-8 11-10" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`
 +`<path d="M44.6 15.2Q50 13.4 55.4 15.2" fill="none" ${S2}/>`
 +(extras?`<g class="tw1">${bstar(18,22,5.2)}</g><g class="tw2">${bstar(82.5,48,4)}</g><circle cx="20.5" cy="38" r="1.5" fill="#f29ac0"/>`:"")
 +`<ellipse cx="50" cy="96" rx="20" ry="2.6" fill="${INK}" opacity=".12"/>`;

/** Cozy Snacks: each gift's picture, by gift id. */
export const ART: Record<string, (id: string) => string> = {
  "boba-tea": boba,
  "ramen-bowl": ramen,
  "dumplings": dumplings,
  "mochi": mochi,
  "pancake-stack": pancakes,
  "taco": taco,
  "donut": donut,
};
