()=>{const o=[];const ids=Object.keys(SKILL_TRAITS);ids.forEach((id,k)=>{const nm=WEAPONS[id].name;for(const lv of [2,3,4])o.push(['Lv'+lv,id,nm,'',{kind:'basic',id,lv}]);const b=k%3,bn=(SKILL_TRAITS[id][b]||[])[0]||('갈래'+(b+1));for(const lv of [5,6,7])o.push(['Lv'+lv,id,nm,bn,{kind:'basic',id,lv,branch:b}])});
 const fs=Object.entries(FUSIONS).filter(([i,f])=>!f.origin127),aw=Object.entries(FUSIONS).filter(([i,f])=>f.origin127);
 fs.filter((_,i)=>i%4===0).forEach(([id,f])=>{for(const lv of [1,2,3,4])o.push(['융합'+lv,id,f.name,'',{kind:'fusion',id,lv}])});
 aw.filter((_,i)=>i%8===0).forEach(([id,f])=>{for(const alv of [2,3,4,5])o.push(['각성'+alv,id,f.name,FUSIONS[f.origin127].name,{kind:'awake',id,alv,alone:true}])});return o}
