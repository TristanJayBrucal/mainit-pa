// The Pinoy slang: what the game and the rivals say. Words only, friendly for all ages. {n} {who} are filled in.
const SLANG = (() => {
  const L = {
    dogs: ['Nahuli ka, boy!', 'Huli ka, boy!', 'Lagot ka, boy!', 'Yari ka, boy!', 'Nasakote ka, boy!'],
    dogsLine: ['Busog ang mga aso. Ubos ang pandesal mo!', 'Ayan, may libreng almusal ang mga askal.', 'Olats! Naunahan ka ng mga askal.', 'Kalma lang, boy. Bawi next run!'],
    crash: ['Aray ko po!', 'Nakanto, yawa!', 'Bangga, boy!', 'Naku po!', 'Semplang!', 'Hoy! Yung pandesal ko!'],
    crashLine: ['Jeep \'yan, boy, hindi pinto!', 'Para po! Ay, huli na.', 'Sumakay ka na lang sana.', 'Sabi ng driver: barya lang po sa umaga.', 'Tingin-tingin din sa daan, boy!', 'Grabe ka na, 2027!', 'Na para bang... hindi mo nakita ang jeep.'],
    record: ['Lodi! Bagong record!', 'Petmalu! Bagong record!', 'Lupet mo, boy! Record!', 'Naol! Bagong record!', 'Bigla kang sumakses! Record!'],
    trip: ['Hala, andyan na sila!', 'Takbo, boy! Takbo!', 'Ingat, boy! Ang lapit na!', 'Takbo habang may lupa!', 'Kalma lang, aso lang \'yan!'],
    close: ['Muntik na maging kwento!', 'Muntik na, boy!', 'Whew, lusot!', 'Ang nipis nun!', 'Swabe!', 'Smooth, lodi!', 'Ulti agad!'],
    saved: ['Buti na lang may payong!', 'Salamat, payong!', 'Opopop, muntik na!'],
    payong: ['Naks, payong! Saves you from one crash', 'Payong, boy! Saves you from one crash'],
    magnet: ['Astig, bilao! Pandesal flies to you', 'Sanaol may bilao! Pandesal flies to you'],
    taho: ['Tahooo! Smash through everything', 'Uholol! Smash everything'],
    far: ['{n} m! Lupet mo, boy!', '{n} m! Lodi!', '{n} m! Petmalu!', '{n} m! Walang preno!', '{n} m! Sige pa, boy!', '{n} m! Over naman sa bilis!'],
    past: ['Bagong record \'to, boy!', 'Lampas ka na sa best mo, Buseng!'],
    fall: ['Aray ko!', 'Hala!', 'Naku po!', 'Oops, bawi lang!', 'Semplang, boy!'],
    gold: ['Gold, lodi! Ang lupet!', 'Petmalu! Gold medal!', 'Gold \'yan, boy!'], silver: ['Naks, silver!', 'Silver! Konti na lang, boy!'], bronze: ['Uy, tanso! Nice one!', 'Bronze! Pwede na, boy!', 'Bronze! Okay na \'to!'],
    hot: ['Mainit pa, boy!', 'Swak! Mainit pa!'], warm: ['Maligamgam, boy', 'Pwede na, maligamgam'], cold: ['Ay, malamig na!', 'Lamig na, boy!'],
    parol: ['Ayun, may parol! {n} of 3', 'Nice one, boy! Parol {n} of 3'], parols: ['Kumpleto na, lodi! The gate is open from your next run'], allfound: ['Kumpleto na, lodi! All 3 parols found. +100 pandesal'],
    ulan: ['Ulan, boy! The road is slippery', 'Madulas ngani! The road is slippery'], brownout: ['Ay, brownout sa Mindoro na to! Pandesal counts double', 'Brownout ngani! Pandesal counts double!', 'Brownout na naman! Pandesal counts double'], parada: ['Parada! Libreng pandesal, boy!', 'Fiesta na! Pandesal everywhere!'],
    lolahot: ['Lola: “Ay, mainit pa! Ang galing mo, apo!”', 'Lola: “Salamat, apo! Ang bango!”'], lolawarm: ['Lola: “Pwede na \'to, apo. Kain tayo!”', 'Lola: “Salamat, apo! Magkape muna tayo.”'], lolacold: ['Lola: “Malamig na, apo, pero love pa rin kita!”', 'Lola: “Saan ka galing, apo? Painit natin!”'],
    mission: ['Ayos! Mission done: +{n} pandesal', 'Lodi! Mission done: +{n} pandesal'], poor: ['Kulang pa, boy!', 'Ipon muna, boy!'], bought: ['Sulit, boy!', 'Angas!', 'Bagay sa \'yo, lodi!'],
    drillok: ['Swabe!', 'Ayos!', 'Galing!', 'Lupet!'], drillno: ['Oops! Isa pa.', 'Konti na lang, isa pa.'], drilldogs: ['Ayan na ang mga aso! Ready ka na!'], ready: ['Ready ka na, boy!'],
    endless: ['Hanggang saan ka aabot, boy? The street dogs want your pandesal, and the road keeps getting faster.', 'Takbo na, lodi! The street dogs want your pandesal, and the road keeps getting faster.']
  };
  // who: [waiting for you to race, going past you, when you go past, when they win, when you win]
  const R = {
    bunso: [['Bleh! Habulin mo ako!', 'Bata lang ako, pero mabilis!'], ['Bleh! Una na ako!'], ['Hoy, daya!', 'Isusumbong kita kay Lola!'], ['Bleh! Talo ka sa bata!', 'Hala, ang bagal naman!'], ['Huhu, isa pa!', 'Pinagbigyan lang kita!']],
    boyet: [['Laban tayo, boy? Ready ako.', 'Warm-up lang \'to, boy.'], ['Excuse me po, dadaan!'], ['Uy, teka lang, boy!'], ['Kain ka muna ng kanin, boy!', 'Tulog ka pa yata, boy!'], ['Sumakit lang tuhod ko, boy.', 'Lakas mo, boy! Isa pa nga.']],
    jen: [['Kaya mo ba \'to, bes?', 'Hindi ako naghihintay, ha.'], ['Babay, bes!'], ['Ay, wow! Sige nga, bes!'], ['Ganda ng view sa likod, \'no?', 'Next time, bes. Promise.'], ['Chamba lang \'yan, bes!', 'Sige na nga, ikaw na!']],
    tomas: [['Iho, iha, dahan-dahan lang, ha.', 'Noong panahon ko, mas mabilis kami.'], ['Tabi, dadaan ang matanda!'], ['Aba, mabilis ang batang \'to!'], ['Matanda na ako niyan, ha!', 'Magkape ka muna!'], ['Aba, magaling! Mana sa akin.', 'Rayuma lang \'to, babawi ako.']],
    tita: [['Anak, kumain ka na ba? Sige, karera tayo.', 'Zumba lang ang sikreto, anak.'], ['Excuse me, may sale sa palengke!'], ['Hoy! Hintayin mo si Tita!'], ['Ay, pawis ka na, anak?', 'Naka-tsinelas pa ako niyan!'], ['Ay, ang galing! Ang laki mo na, anak!', 'Sige, ikaw na ang bida, anak!']],
    kap: [['Ayon sa ordinansa, bawal mabagal!', 'Barangay, handa na ba kayo?'], ['Tabi po, may meeting si Kap!'], ['Hoy, overspeeding ka!'], ['Ipatatawag kita sa barangay!', 'Boto mo, Kap mabilis!'], ['Bibigyan kita ng barangay clearance!', 'Aba, tanod material ka!']],
    friend: [['Kaya mo ba \'to?', 'Laban na, boy!'], ['Babay, boy!'], ['Hoy, teka lang!'], ['Bawi ka na lang, boy!', 'Ez lang, boy!'], ['Isa pa nga! Rematch!', 'Chamba lang \'yan, boy!']]
  };
  // kids mode leaves these out, on the screen and in the voice; it stays on until someone says no kid is playing
  const RUDE = /yawa|nakanto|uholol|tado|esmeringhoy|shunga/i; let kid = true;
  const clean = l => { const q = kid ? l.filter(t => !RUDE.test(t)) : l; return q.length ? q : ['Naku po!']; };
  const last = {}, pick = (k, l) => { let i = Math.floor(Math.random() * l.length); if (l.length > 1 && i === last[k]) i = (i + 1) % l.length; last[k] = i; return l[i]; };
  let me = CAST.of(0); const own = t => me.nick === 'boy' ? t : t.replace(/\bboy\b/g, me.nick); // the crowd calls each runner something else
  const say = (k, n) => { const mine = me[k] && Math.random() < .6, t = own(k === 'close' && Math.random() < .4 ? L.close[0] : mine ? pick(me.id + k, clean(me[k])) : pick(k, clean(L[k]))).replace('{n}', n); return me.id === 'lola' && /^lola/.test(k) ? t.replace('Lola:', 'Lolo:').replace(/\bapo\b/g, 'mahal') : t; }, tease = (r, when) => { const i = ['wait', 'pass', 'passed', 'win', 'lose'].indexOf(when); return `${r.name}: “${pick(r.name + i, (R[r.name === 'Kapitan' ? 'kap' : r.id] || R.friend)[i])}”`; }, as = i => { me = CAST.of(i); };
  return { say, tease, as, clean, kids: on => { kid = on; } };
})();
