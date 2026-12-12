(()=>{
const realNow=performance.now.bind(performance);let virt=false;window.__vt=0;
performance.now=()=>virt?window.__vt:realNow();
const rAF=window.requestAnimationFrame.bind(window);const q=[];
window.requestAnimationFrame=cb=>{if(virt){q.push(cb);return q.length}return rAF(cb)};
window.__virt=on=>{virt=on;if(on)window.__vt=realNow()};
window.__step=ms=>{window.__vt+=ms;const cbs=q.splice(0);for(const cb of cbs){try{cb(window.__vt)}catch(e){console.warn('frame',e)}}};
})();
