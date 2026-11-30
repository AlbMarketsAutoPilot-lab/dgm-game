// The Gifts' sticker kit (M7): the ink, the outlines, the sticker edge, sparkles, shine, steam, gradients.
// @ts-nocheck: drawing data (SVG strings built from numbers); test/render-gifts.test.ts checks every picture.
export const INK="#4b2377";
export const S=`stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
export const S2=`stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
export const S3=`stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"`;
/** A sticker: the white die-cut edge and soft shadow round `sil` (shapes, no fill/stroke attributes), then the art. */
export const sticker=(sil,art)=>`<g transform="translate(1.8 2.6)" opacity=".16" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">${sil}</g>`
 +`<g fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">${sil}</g>`+art;
/** A four-point sparkle. */
export const spark=(x,y,r,fill="#fff6c9")=>`<path d="M${x} ${y-r}Q${x+r*.18} ${y-r*.18} ${x+r} ${y}Q${x+r*.18} ${y+r*.18} ${x} ${y+r}Q${x-r*.18} ${y+r*.18} ${x-r} ${y}Q${x-r*.18} ${y-r*.18} ${x} ${y-r}Z" fill="${fill}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`;
export const shine=(d,w=2.4,o=.85)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
export const steam=(x,y,k=1)=>`<path d="M${x} ${y}q${-3*k} ${-4*k} 0 ${-8*k}t0 ${-8*k}" fill="none" stroke="#c9c2d9" stroke-width="2.2" stroke-linecap="round"/>`;
export const grad=(id,stops,v=true)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${v?0:1}" y2="${v?1:0}">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
/** Shrinks a picture around the centre so its sticker edge stays inside the box. */
export const fit=(k,svg)=>`<g transform="translate(50 50) scale(${k}) translate(-50 -50)">${svg}</g>`;
