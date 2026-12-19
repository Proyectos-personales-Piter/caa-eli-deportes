const L=require('./logic.js'); const DB=require('./data.json');
const exp={BM:{grupos:{A:['Civil Industrial','Metalúrgica','ELO-TEL','Comercial'],B:['Eléctrica','ICCC','IDP','Física'],C:['Informática','IQAB','Matemáticas']},oro:{GI:['ICCC','Civil Industrial','IQAB'],GII:['Informática','Metalúrgica','Eléctrica']}},
BB:{grupos:{A:['ELO-TEL','Civil Industrial','ICCC'],B:['IQAB','Informática','Matemáticas'],C:['Mecánica','Eléctrica','Comercial'],D:['IDP','Metalúrgica','Física']}},
FS:{grupos:{GA:['Civil','Eléctrica','Informática','Física'],GB:['Civil Industrial','IDP','Telemática'],GC:['Metalúrgica','Mecánica','IQAB'],GD:['Comercial','Electrónica','Matemáticas']}},
VB:{grupos:{A:['IDP','ICCC','ELO-TEL','Civil Industrial'],B:['IQAB','Comercial','Informática','Metalúrgica'],C:['Física','Eléctrica','Matemáticas']},oro:{GI:['IDP','Comercial','Eléctrica'],GII:['ICCC','IQAB','Física']}}};
let bad=0;
for(const sp of DB.sports){ for(const k of Object.keys(exp[sp.id])){ const st=L.standings(sp,k);
  for(const g of Object.keys(exp[sp.id][k])){ const got=(st[g]||[]).map(r=>r.team); const want=exp[sp.id][k][g];
    const ok=want.every((w,i)=>got[i]&&got[i].toLowerCase().includes(w.toLowerCase().replace('é','e').slice(0,5))||got[i]&&got[i].toLowerCase().includes(w.toLowerCase()));
    if(!ok){bad++;console.log('DIFF',sp.id,k,g,'got',got.join(' | '),'want',want.join(' | '))} else console.log('ok',sp.id,k,g, (st[g].find(r=>L.isELI(r.team))||{}).pts); } } }
console.log('mismatches',bad);
for(const sp of DB.sports) console.log(sp.id,JSON.stringify(L.eliStatus(sp)).slice(0,90));
console.log(L.eliRecord(DB));
console.log(L.cleanTeam('1A Ing. Civil Industrial'),'|',L.cleanTeam('Gan 8vos I Eléctrica'),'|',L.cleanTeam('1 GI ICCC'),'|',L.cleanTeam('Ganador Semi II IQAB'),'|',L.seedOf('1 GI ICCC'),L.seedOf('1A X'),L.seedOf('Gan 4tos II Ing. Metalúrgica'));
