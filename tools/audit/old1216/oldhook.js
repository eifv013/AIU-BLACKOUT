window.__old={};
(function(){const DI=CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage=function(im){try{if(this.canvas&&this.canvas.isConnected&&window.__lab){const L=im instanceof HTMLImageElement?[window.__lab(im.src)]:(im&&im.__lbl?[...im.__lbl]:[]);
 if(L.some(l=>/districtFauna|residentAtlas|creatureAtlas|districtLieutenants|sourceAtlas|agentAtlas/.test(l))){const st=(new Error().stack||'').split('\n').slice(2,7).map(x=>(x.match(/at (\S+)/)||[])[1]).filter(Boolean).join('>');const k=L.filter(l=>l.startsWith('내장')).join('+')+' | '+st;window.__old[k]=(window.__old[k]||0)+1}}}catch(_){}return DI.apply(this,arguments)}})();
