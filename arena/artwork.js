"use strict";
// Artwork ready to draw. A picture arrives compressed and the browser unpacks it
// the first time it is painted, on the same thread that moves the game: up to a
// quarter of a second per sheet on a phone, right when a blow or a power starts.
// Here the pictures of the next fight are unpacked beforehand, out of that thread,
// and every drawImage that asks for one of them receives the ready copy. Sheets are
// kept as separate tiles, so that one spark does not drag a whole sheet along.
// Where the browser cannot do it, everything is painted as always.
const artwork = (() => {
  const supported=typeof createImageBitmap==='function'&&typeof fetch==='function'&&typeof CanvasRenderingContext2D==='function';
  const entries=new Map(); // picture -> {ready, whole, tiles}
  const id=t=>t[0]+','+t[1]+','+t[2]+','+t[3];

  async function unpack(entry,image,tiles){
    const response=await fetch(image.src,{cache:'force-cache'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const whole=await createImageBitmap(await response.blob());
    if(!tiles){entry.whole=whole;return;}
    for(const t of tiles)entry.tiles.set(id(t),{x:t[0],y:t[1],w:t[2],h:t[3],picture:await createImageBitmap(whole,...t)});
    whole.close();
  }
  function discard(entry){entry.whole?.close();for(const t of entry.tiles.values())t.picture.close();}
  // `tiles` are the [x,y,width,height] cells of a sheet; without them it stays whole.
  function prepare(image,tiles){
    if(!supported||!image?.src)return Promise.resolve();
    let entry=entries.get(image);
    if(!entry){
      entries.set(image,entry={ready:false,whole:null,tiles:new Map()});
      entry.done=unpack(entry,image,tiles).then(()=>{
        if(entries.get(image)===entry)entry.ready=true;else discard(entry);
      }).catch(()=>{if(entries.get(image)===entry)entries.delete(image);discard(entry);}); // painted as always
    }
    return entry.done;
  }
  // Keeps these pictures ready, [picture, tiles] each, and lets go of the rest.
  function keep(list){
    const wanted=new Set(list.map(([image])=>image));
    for(const [image,entry] of entries)if(!wanted.has(image)){entries.delete(image);if(entry.ready)discard(entry);}
    return Promise.all(list.map(([image,tiles])=>prepare(image,tiles)));
  }
  const waiting=image=>{const entry=entries.get(image);return !!entry&&!entry.ready;};
  const pending=()=>{for(const entry of entries.values())if(!entry.ready)return true;return false;};

  if(supported){
    const paint=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
      const entry=entries.get(image);
      if(!entry?.ready)return paint.call(this,image,...a);
      if(entry.whole)return paint.call(this,entry.whole,...a);
      if(a.length!==8)return paint.call(this,image,...a);
      const [sx,sy,sw,sh]=a,exact=entry.tiles.get(id(a));
      if(exact)return paint.call(this,exact.picture,a[4],a[5],a[6],a[7]);
      for(const t of entry.tiles.values()){ // a slice of a tile, or one that ends less than a pixel past it
        const x=sx-t.x,y=sy-t.y;
        if(x>-1&&y>-1&&x+sw<t.w+1&&y+sh<t.h+1)
          return paint.call(this,t.picture,Math.max(0,Math.min(x,t.w-sw)),Math.max(0,Math.min(y,t.h-sh)),sw,sh,a[4],a[5],a[6],a[7]);
      }
      return paint.call(this,image,...a);
    };
  }
  return {supported,prepare,keep,waiting,pending};
})();
