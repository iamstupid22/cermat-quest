const $ = s => document.querySelector(s);
const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const STORE = 'quest.cermat.v2';
const defaults = () => ({version:2,name:'Student',xp:0,coins:0,streak:0,lastPractice:'',total:0,correct:0,bySubject:{math:{total:0,correct:0},cz:{total:0,correct:0}},topics:{},daily:{date:today(),math:0,cz:0,mix:0},sessions:0,bestTime:0,achievements:[],theme:'light',history:[]});
let state;
try { state = {...defaults(), ...JSON.parse(localStorage.getItem(STORE)||'{}')}; } catch { state=defaults(); }
const base=defaults();
state.name=typeof state.name==='string'&&state.name.trim()?state.name.trim().slice(0,20):'Student';
state.bySubject={math:{...base.bySubject.math,...(state.bySubject?.math||{})},cz:{...base.bySubject.cz,...(state.bySubject?.cz||{})}};
state.topics=state.topics&&typeof state.topics==='object'?state.topics:{};
state.achievements=Array.isArray(state.achievements)?state.achievements:[];
state.history=Array.isArray(state.history)?state.history:[];
state.theme=state.theme==='dark'?'dark':'light';
state.daily={...base.daily,...(state.daily||{})};
if(state.daily.date!==today()) state.daily={date:today(),math:0,cz:0,mix:0};
let page='home', session=null, toastTimer;
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(state));}catch{notify('Postup se nepodařilo uložit. Zkontroluj nastavení prohlížeče.');}};
const level=()=>Math.floor(Math.sqrt(state.xp/100))+1;
const levelFloor=()=>100*(level()-1)**2;
const levelCeil=()=>100*level()**2;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const subjectName=s=>s==='math'?'Matematika':'Český jazyk';
const notify=msg=>{const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)};
const updateShell=()=>{
  $('#topStreak').textContent=state.streak;$('#topXP').textContent=state.xp;
  $('#sideName').textContent=state.name;$('#sideLevel').textContent='Úroveň '+level();$('#sideAvatar').textContent=(state.name||'S')[0].toUpperCase();
  document.documentElement.dataset.theme=state.theme;
  document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===page));
};
const topics={
 math:['Zlomky','Procenta','Rovnice','Poměr','Jednotky','Mocniny a odmocniny','Geometrie','Pythagorova věta','Slovní úlohy','Průměr a statistika'],
 cz:['Vyjmenovaná slova','Slovní druhy','Skladba','Stavba slova','Slovotvorba','Pravopis','Čárky ve větě','Význam slov','Čtení s porozuměním','Literatura']
};
const mathGenerators=[
 ()=>{let n=20*ri(2,15),p=ri(5,18)*5;return q('Procenta',`Kolik je ${p} % z čísla ${n}?`,n*p/100,`${p} % = ${p}/100. Výpočet: ${n} · ${p}/100 = ${fmt(n*p/100)}.`)},
 ()=>{let d=pick([2,3,4,5,6,8,10]),a=ri(1,d-1),b=d*ri(3,12);return q('Zlomky',`Kolik je ${a}/${d} z čísla ${b}?`,a*b/d,`Nejprve ${b} : ${d} = ${b/d}. Potom ${b/d} · ${a} = ${a*b/d}.`)},
 ()=>{let x=ri(2,18),a=ri(2,9),b=ri(1,20);return q('Rovnice',`Vyřeš rovnici: ${a}x + ${b} = ${a*x+b}.`,x,`Odečteme ${b}: ${a}x = ${a*x}. Vydělíme ${a}: x = ${x}.`)},
 ()=>{let a=ri(2,9),b=ri(2,9);while(b===a)b=ri(2,9);let k=ri(3,15);return q('Poměr',`Částky jsou v poměru ${a} : ${b}. Menší část je ${Math.min(a,b)*k} Kč. Kolik je celkem?`,(a+b)*k,`Jeden díl je ${k} Kč. Celkem je ${a+b} dílů, tedy ${(a+b)*k} Kč.`)},
 ()=>{let m=ri(1,9),cm=ri(1,9)*10;return q('Jednotky',`Kolik centimetrů je ${m} m ${cm} cm?`,m*100+cm,`${m} m = ${m*100} cm. Přičteme ${cm} cm: ${m*100+cm} cm.`)},
 ()=>{let a=ri(2,12),n=pick([2,3]);return q('Mocniny a odmocniny',`Kolik je ${a}${n===2?'²':'³'}?`,a**n,`${Array(n).fill(a).join(' · ')} = ${a**n}.`)},
 ()=>{let a=ri(3,14),b=ri(3,14);return q('Geometrie',`Obdélník má strany ${a} cm a ${b} cm. Jaký je jeho obsah v cm²?`,a*b,`Obsah obdélníku: S = a · b = ${a} · ${b} = ${a*b} cm².`)},
 ()=>{let tri=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),k=ri(1,2);return q('Pythagorova věta',`Pravoúhlý trojúhelník má odvěsny ${tri[0]*k} cm a ${tri[1]*k} cm. Jak dlouhá je přepona?`,tri[2]*k,`c² = ${tri[0]*k}² + ${tri[1]*k}² = ${(tri[0]**2+tri[1]**2)*k*k}. Přepona je ${tri[2]*k} cm.`)},
 ()=>{let a=ri(4,18),b=ri(4,18),c=ri(4,18),avg=Number(((a+b+c)/3).toFixed(2));return q('Průměr a statistika',`Urči aritmetický průměr čísel ${a}, ${b} a ${c}.`,avg,`Sečteme hodnoty a vydělíme jejich počtem: (${a} + ${b} + ${c}) : 3 = ${fmt(avg)}.`)},
 ()=>{let v=ri(2,9)*10,t=ri(2,6);return q('Slovní úlohy',`Cyklista jede průměrnou rychlostí ${v} km/h po dobu ${t} hodin. Kolik kilometrů ujede?`,v*t,`Dráha = rychlost · čas = ${v} · ${t} = ${v*t} km.`)}
];
const czBank=[
['Vyjmenovaná slova','Doplň správně: b_lina',['i','y'],1,'Slovo bylina patří mezi vyjmenovaná slova po B.'],
['Vyjmenovaná slova','Doplň správně: v_dra',['i','y'],1,'Vydra patří mezi vyjmenovaná slova po V.'],
['Vyjmenovaná slova','Které slovo je příbuzné ke slovu „myslet“?',['miska','myšlenka','místo','miskař'],1,'Myšlenka je příbuzná ke slovu myslet.'],
['Vyjmenovaná slova','Která možnost je napsána správně?',['sýrová omáčka','sírová omáčka','sýrová omáčka i sírová omáčka podle významu','syrová omáčka'],2,'Sýrová (od sýr) i sírová (od síra) jsou správně, ale mají jiný význam.'],
['Slovní druhy','Jaký slovní druh je slovo „rychle“ ve větě Auto jede rychle?',['přídavné jméno','příslovce','podstatné jméno','sloveso'],1,'Slovo rychle vyjadřuje způsob děje. Je to příslovce.'],
['Slovní druhy','Urči slovní druh slova „jejich“.',['zájmeno','číslovka','předložka','spojka'],0,'Jejich je přivlastňovací zájmeno.'],
['Slovní druhy','Které slovo je příslovce?',['rychlý','rychlost','rychle','zrychlit'],2,'Rychle je příslovce; vyjadřuje okolnost děje.'],
['Slovní druhy','Jaký slovní druh je „pět“?',['podstatné jméno','číslovka','zájmeno','částice'],1,'Pět je základní číslovka.'],
['Skladba','Jaký je podmět ve větě „Na zahradě kvetou růže“?',['zahradě','kvetou','růže','na'],2,'Ptáme se: Co kvete? Růže.'],
['Skladba','Který pád má slovo „psa“ ve větě „Vidím psa“?',['2. pád','3. pád','4. pád','7. pád'],2,'Ptáme se koho, co vidím? Psa – 4. pád.'],
['Skladba','Kolik vět je v souvětí „Přišel, uviděl, zvítězil“?',['1','2','3','4'],2,'Jsou zde tři slovesa v určitém tvaru, tedy tři věty.'],
['Skladba','Ve které větě je několikanásobný podmět?',['Petr běžel domů.','Petr a Jana běželi domů.','Venku pršelo.','Zazvonil zvonek.'],1,'Podmět tvoří dvě jména spojená spojkou a: Petr a Jana.'],
['Stavba slova','Který je kořen slova „zahradník“?',['za','hrad','ník','zahrad'],3,'Slovo lze rozdělit zahrad-ník. Kořenem je zahrad.'],
['Stavba slova','Která část slova „nešťastný“ je předpona?',['ne-','šťast','-ný','šťastný'],0,'Předpona ne- stojí před kořenem slova.'],
['Slovotvorba','Které slovo vzniklo přidáním předpony?',['učitel','přebarvit','kvítek','lesní'],1,'Přebarvit vzniklo přidáním předpony pře- ke slovu barvit.'],
['Slovotvorba','Jakým způsobem vzniklo slovo „lesník“?',['skládáním','zkracováním','odvozováním','přechylováním'],2,'Lesník je odvozen od slova les pomocí přípony -ník.'],
['Pravopis','Která věta je napsána správně?',['Děti běželi domů.','Děti běžely domů.','Děti běžela domů.','Děti běžel domů.'],1,'Podmět děti je rodu ženského v množném čísle, proto běžely.'],
['Pravopis','Vyber správný tvar: Bez ___ se neobejdu.',['brýle','brýlí','brýlům','brýlích'],1,'Předložka bez se pojí s 2. pádem: bez brýlí.'],
['Čárky ve větě','Která věta má správnou interpunkci?',['Přišel jsem, protože jsem chtěl.','Přišel jsem protože, jsem chtěl.','Přišel, jsem protože jsem chtěl.','Přišel jsem protože jsem, chtěl.'],0,'Před vedlejší větou uvozenou spojkou protože píšeme čárku.'],
['Čárky ve větě','Doplň čárku: „Až přijdeš zavolej mi.“',['Až, přijdeš zavolej mi.','Až přijdeš, zavolej mi.','Až přijdeš zavolej, mi.','Bez čárky'],1,'Vedlejší věta časová „Až přijdeš“ se odděluje čárkou.'],
['Význam slov','Které slovo je synonymem slova „důležitý“?',['malý','významný','pomalý','prázdný'],1,'Významný má podobný význam jako důležitý.'],
['Význam slov','Které slovo je antonymem slova „štědrý“?',['lakomý','hodný','bohatý','tichý'],0,'Antonymum je slovo opačného významu. Opakem štědrého je lakomý.'],
['Význam slov','Co znamená rčení „házet flintu do žita“?',['spěchat','vzdávat se','něco hledat','oslavovat'],1,'Rčení znamená vzdávat se, ztrácet naději.'],
['Čtení s porozuměním','Text: „Karel přišel až po poledni, protože zmeškal autobus.“ Proč přišel pozdě?',['Zaspal.','Zmeškal autobus.','Byl nemocný.','Ztratil klíče.'],1,'Důvod je výslovně uveden za spojkou protože.'],
['Čtení s porozuměním','„Venku lilo a Eva si vzala deštník.“ Co z textu vyplývá?',['Eva nemá ráda slunce.','Venku pršelo.','Eva je ve škole.','Deštník byl rozbitý.'],1,'Sloveso lilo znamená, že pršelo.'],
['Literatura','Které spojení je přirovnání?',['zlatá doba','bílý jako sníh','srdce z kamene','věčný student'],1,'Přirovnání často využívá spojku jako.'],
['Literatura','Který literární žánr obvykle spojuje lyrické a epické prvky?',['balada','komedie','román bez lyrických prvků','reportáž'],0,'Balada kombinuje příběhovost s lyrickými prvky.'],
['Gramatické kategorie','Urči osobu a číslo slovesa „píšeme“.',['1. osoba jednotného čísla','2. osoba množného čísla','1. osoba množného čísla','3. osoba množného čísla'],2,'Píšeme = my píšeme, tedy 1. osoba množného čísla.'],
['Gramatické kategorie','Jaký je rod podstatného jména „kuře“?',['mužský životný','ženský','střední','mužský neživotný'],2,'Kuře je podstatné jméno rodu středního, vzor kuře.'],
['Skladba','Jaký druh vedlejší věty je ve větě „Nevím, kde bydlí“?',['podmětná','předmětná','přívlastková','příslovečná časová'],1,'Ptáme se: Nevím co? Kde bydlí – vedlejší věta předmětná.'],
['Slovní druhy','Které slovo je spojka?',['pod','ale','její','zítra'],1,'Ale spojuje větné členy nebo věty, je to spojka.'],
['Pravopis','Doplň správný tvar: „Dej ___ prosím vědět.“',['mě','mně','mnou','já'],1,'Sloveso dát se pojí s otázkou komu, čemu? Dej mně – 3. pád.'],
['Význam slov','Co je homonymum?',['slovo opačného významu','slovo stejně znějící, ale s jiným významem','slovo podobného významu','slovo citově zabarvené'],1,'Homonyma mají stejnou podobu, ale odlišný význam.'],
['Skladba','Která věta je jednočlenná?',['Petr čte knihu.','Prší.','Maminka vaří.','Děti si hrají.'],1,'Ve větě Prší nelze určit podmět; jde o jednočlennou větu.'],
['Čtení s porozuměním','Co je hlavní myšlenkou textu, který popisuje příčiny a následky sucha?',['Pouze vzhled krajiny','Vztah mezi suchem a jeho dopady','Životopis autora','Návod na zalévání'],1,'Hlavní myšlenka shrnuje, o čem text především pojednává.'],
['Slovotvorba','Které slovo vzniklo skládáním?',['lesník','zeměkoule','přepsat','mladost'],1,'Zeměkoule vznikla spojením dvou slovních základů.'],
['Gramatické kategorie','Jaký pád má slovo „kamarádovi“ ve větě „Dal jsem dárek kamarádovi“?',['1.','2.','3.','4.'],2,'Ptáme se komu, čemu jsem dal dárek? Kamarádovi – 3. pád.'],
['Literatura','Který z uvedených výrazů je metafora?',['bílý jako sníh','moře hvězd','běžel rychle','velmi vysoký'],1,'Moře hvězd je obrazné pojmenování založené na podobnosti.'],
['Čárky ve větě','Kde patří čárka? „Myslím že to zvládnu.“',['Myslím, že to zvládnu.','Myslím že, to zvládnu.','Myslím že to, zvládnu.','Nikde'],0,'Vedlejší věta uvozená spojkou že se odděluje čárkou.']
];
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function pick(a){return a[ri(0,a.length-1)]}
function fmt(n){return Number.isInteger(n)?String(n):String(Number(n.toFixed(2))).replace('.',',')}
function q(topic,text,answer,ex){return {id:'m-'+Math.random().toString(36).slice(2),s:'math',topic,text,answer,ex,type:'number',difficulty:ri(1,3)}}
function makeMath(){return pick(mathGenerators)()}
function makeCZ(topic=null){let pool=topic?czBank.filter(x=>x[0]===topic):czBank;let x=pick(pool.length?pool:czBank),order=x[2].map((_,i)=>i).sort(()=>Math.random()-.5);return {id:'c-'+Math.random().toString(36).slice(2),s:'cz',topic:x[0],text:x[1],options:order.map(i=>x[2][i]),answer:order.indexOf(x[3]),ex:x[4],type:'choice',difficulty:ri(1,3)}}
function makeQuestion(subject,topic){if(subject==='cz')return makeCZ(topic);if(topic){for(let i=0;i<100;i++){let x=makeMath();if(x.topic===topic)return x;}}return makeMath()}
function accuracy(){return state.total?Math.round(state.correct/state.total*100):0}
function mastery(topic){let t=state.topics[topic];return t&&t.total?Math.round(t.correct/t.total*100):0}
function getWeak(){return Object.entries(state.topics).filter(([,v])=>v.total>=2).sort((a,b)=>(a[1].correct/a[1].total)-(b[1].correct/b[1].total)).slice(0,3)}
function startSession(subject='mix',count=10,mode='practice',seconds=0,topic=null){
 session={subject,count:seconds?9999:count,mode,seconds,started:Date.now(),end:seconds?Date.now()+seconds*1000:0,index:0,correct:0,answered:0,xp:0,questions:[],current:null,locked:false,topic};
 session.current=nextQuestion();page='session';render();
 if(seconds)session.timer=setInterval(()=>{let el=$('#timer');if(!session)return;if(Date.now()>=session.end){finishSession();}else if(el)el.textContent=Math.ceil((session.end-Date.now())/1000)+' s';},250);
}
function nextQuestion(){
 let sub=session.subject==='mix'?(Math.random()<.5?'math':'cz'):session.subject;
 let topic=session.mode==='topic'?session.topic:null;
 if(session.mode==='adaptive'&&session.subject==='mix'){let weak=getWeak();if(weak.length&&Math.random()<.55){topic=weak[0][0];sub=topics.math.includes(topic)?'math':'cz';}}
 return makeQuestion(sub,topic);
}
function submitAnswer(value){
 if(!session||session.locked)return;
 const q=session.current;let ok;
 if(q.type==='choice')ok=Number(value)===q.answer;
 else {let v=String(value).trim().replace(/\s/g,'').replace(',','.');ok=v!==''&&Number.isFinite(Number(v))&&Math.abs(Number(v)-q.answer)<1e-8;}
 session.locked=true;session.answered++;if(ok)session.correct++;
 const xp=ok?10+q.difficulty*3:2;session.xp+=xp;state.xp+=xp;state.coins+=ok?2:0;
 state.total++;if(ok)state.correct++;
 let s=state.bySubject[q.s];s.total++;if(ok)s.correct++;
 let t=state.topics[q.topic]||(state.topics[q.topic]={total:0,correct:0});t.total++;if(ok)t.correct++;
 if(q.s==='math')state.daily.math++;else state.daily.cz++;
 const feedback={ok,value,correct:q.type==='choice'?q.options[q.answer]:fmt(q.answer)};
 session.questions.push({topic:q.topic,s:q.s,ok});
 save();renderQuestionFeedback(feedback);
}
function renderQuestionFeedback(f){
 const q=session.current,box=$('#feedbackBox');
 box.innerHTML=`<div class="feedback ${f.ok?'':'incorrect'}"><b>${f.ok?'✓ Správně!':'Ještě ne. Správná odpověď: '+esc(f.correct)}</b><p>${esc(q.ex)}</p></div>`;
 $('#questionActions').innerHTML=`<button class="btn btn-primary" id="nextQuestion">${session.index+1>=session.count?'Zobrazit výsledek':'Pokračovat'} <span>→</span></button>`;
 $('#nextQuestion').onclick=()=>{session.index++;if(session.index>=session.count|| (session.seconds&&Date.now()>=session.end)){finishSession();return;}session.current=nextQuestion();session.locked=false;render();};
 $('#answerArea').querySelectorAll('button,input').forEach(el=>el.disabled=true);
}
function finishSession(){
 if(!session)return;clearInterval(session.timer);
 const s=session;state.sessions++;state.xp+=10;state.coins+=5;s.xp+=10;
 const todayKey=today();if(state.lastPractice!==todayKey){const d=new Date();d.setDate(d.getDate()-1);const yesterday=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;state.streak=state.lastPractice===yesterday?state.streak+1:1;state.lastPractice=todayKey;}
 if(s.subject==='mix')state.daily.mix++;
 state.history.unshift({date:todayKey,correct:s.correct,total:s.answered,xp:s.xp,subject:s.subject});state.history=state.history.slice(0,30);
 checkAchievements();save();session={...s,finished:true};page='result';render();
}
function checkAchievements(){
 const defs=[['first','První krok','Dokonči první otázku.','✦',state.total>=1],['fifty','Rozjezd','Vyřeš 50 otázek.','⚡',state.total>=50],['hundred','Stovka','Vyřeš 100 otázek.','◈',state.total>=100],['perfect','Bez chyby','Zvládni session bez chyby.','◎',session&&session.answered>0&&session.correct===session.answered],['math','Matematik','Vyřeš 50 úloh z matematiky.','∑',state.bySubject.math.total>=50],['cz','Jazykovědec','Vyřeš 50 otázek z češtiny.','文',state.bySubject.cz.total>=50],['streak','Týden v tahu','Udrž sérii 7 dní.','♨',state.streak>=7],['sessions','Pět tréninků','Dokonči 5 tréninků.','ϟ',state.sessions>=5]];
 defs.forEach(d=>{if(d[4]&&!state.achievements.includes(d[0])){state.achievements.push(d[0]);notify('Nový achievement: '+d[1]);}});
}
function render(){
 updateShell();const root=$('#view');
 if(page==='session'){root.innerHTML=sessionMarkup();wireQuestion();return;}
 if(page==='result'){root.innerHTML=resultMarkup();$('#againBtn').onclick=()=>startSession(session.subject,session.count,session.mode,session.seconds,session.topic);$('#homeBtn').onclick=()=>go('home');return;}
 const views={home:homeMarkup,practice:practiceMarkup,challenges:challengesMarkup,progress:progressMarkup,profile:profileMarkup};
 root.innerHTML=(views[page]||homeMarkup)();
 wirePage();
}
function pageHead(kicker,title,sub,extra=''){return `<div class="page-head"><div><div class="eyebrow">${kicker}</div><h1 class="page-title">${title}</h1><p class="page-sub">${sub}</p></div><div class="date-label">${extra}</div></div>`}
function homeMarkup(){
 let l=level(),pct=Math.round((state.xp-levelFloor())/(levelCeil()-levelFloor())*100),weak=getWeak();
 const missions=[['∑','Matematika',state.daily.math,5,'math'],['文','Čeština',state.daily.cz,5,'cz'],['◈','Smíšená výzva',state.daily.mix,1,'mix']];
 return `${pageHead('PŘEHLED',`Ahoj, ${esc(state.name)} 👋`,'Každý vyřešený příklad tě posouvá blíž k cíli.','DNES · '+new Date().toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'long'}))}
 <section class="hero"><div class="hero-copy"><div class="hero-kicker">TVŮJ DALŠÍ LEVEL ZAČÍNÁ TADY</div><h2>Chvilka soustředění.<br>Velký náskok.</h2><p>Dej si krátký trénink a posuň svoje znalosti zase o kousek dál.</p><div class="hero-actions"><button class="btn btn-primary" data-action="start-mix">Začít trénink&nbsp; →</button><button class="btn btn-ghost" data-nav="practice">Vybrat téma</button></div></div><div class="hero-stat"><div class="hero-stat-top"><span>TVŮJ PROGRES</span><span>LVL ${l}</span></div><div class="hero-stat-num">${state.xp}<span> XP</span></div><div class="progress-track"><i style="width:${pct}%"></i></div><small>${levelCeil()-state.xp} XP do další úrovně</small></div></section>
 <div class="section-row"><h3>Dnešní mise</h3><button class="text-link" data-nav="challenges">Všechny výzvy →</button></div>
 <section class="panel mission-list">${missions.map(m=>`<div class="mission"><div class="mission-icon">${m[0]}</div><div class="mission-copy"><b>${m[1]} · ${m[2]>=m[3]?'Hotovo!':'Odpověz na '+m[3]+' otázek'}</b><div class="mission-progress"><i style="width:${Math.min(100,m[2]/m[3]*100)}%"></i></div></div><div class="mission-count">${Math.min(m[2],m[3])}/${m[3]}</div></div>`).join('')}</section>
 <div class="section-row"><h3>Rychlý start</h3><button class="text-link" data-nav="practice">Všechna témata →</button></div>
 <div class="subject-cards"><button class="subject-card" data-action="start-math"><span class="subject-arrow">↗</span><span class="subject-icon math-icon">∑</span><b>Matematika</b><small>${state.bySubject.math.total} vyřešených úloh</small></button><button class="subject-card" data-action="start-cz"><span class="subject-arrow">↗</span><span class="subject-icon cz-icon">文</span><b>Český jazyk</b><small>${state.bySubject.cz.total} zodpovězených otázek</small></button></div>
 <div class="section-row"><h3>Na čem zapracovat</h3><button class="text-link" data-nav="progress">Detail postupu →</button></div>
 <section class="panel">${weak.length?`<div class="weak-list">${weak.map(([name,v])=>`<div class="weak-item"><b>${esc(name)}</b><small>${Math.round(v.correct/v.total*100)} % úspěšnost</small><div class="weak-bar"><i style="width:${Math.round(v.correct/v.total*100)}%"></i></div></div>`).join('')}</div>`:`<p class="empty-note">Zatím nemáme dost dat. Dej si pár otázek a tady uvidíš témata, která stojí za zopakování.</p>`}</section>`;
}
function practiceMarkup(){
 return `${pageHead('TRÉNINK','Vyber si, co potrénuješ','Krátké bloky, jasný cíl a okamžitá zpětná vazba.')}
 <div class="section-row"><h3>Rychlé tréninky</h3></div><div class="mode-grid">
 <button class="mode-card" data-action="start-math"><span class="mode-symbol">∑</span><b>Matematika</b><p>Počítání, logika a geometrie.</p></button>
 <button class="mode-card" data-action="start-cz"><span class="mode-symbol">文</span><b>Český jazyk</b><p>Pravopis, skladba a porozumění.</p></button>
 <button class="mode-card" data-action="start-mix"><span class="mode-symbol">◈</span><b>Mix předmětů</b><p>Trocha od každého. 10 otázek.</p></button>
 <button class="mode-card" data-action="start-adaptive"><span class="mode-symbol">✧</span><b>Chytrý trénink</b><p>Víc otázek z oblastí, které ti nejdou.</p></button></div>
 <div class="section-row"><h3>Procvičovat konkrétní téma</h3></div><div class="subject-tabs"><button class="active" data-subject-tab="math">Matematika</button><button data-subject-tab="cz">Čeština</button></div><div id="topicGrid" class="topic-grid">${topicButtons('math')}</div>`;
}
function topicButtons(s){return topics[s].map((t,i)=>`<button class="topic-button" data-topic="${esc(t)}" data-subject="${s}"><span class="topic-symbol">${s==='math'?'∑':'文'}</span><span><b>${esc(t)}</b><small>${state.topics[t]?state.topics[t].total+' otázek · '+mastery(t)+' % úspěšnost':'Začít procvičovat'}</small></span></button>`).join('')}
function challengesMarkup(){
 return `${pageHead('VÝZVY','Změň tempo','Někdy stačí minuta. Jindy je čas otestovat, co v tobě je.')}
 <div class="mode-grid">
 <button class="mode-card" data-action="time-60"><span class="mode-symbol">ϟ</span><b>Time attack · 60 s</b><p>Kolik správných odpovědí zvládneš za minutu?</p></button>
 <button class="mode-card" data-action="time-180"><span class="mode-symbol">◷</span><b>Time attack · 3 min</b><p>Rychlost je fajn. Přesnost ještě víc.</p></button>
 <button class="mode-card" data-action="boss"><span class="mode-symbol">♜</span><b>Boss challenge</b><p>15 otázek. Obtížnost postupně roste.</p></button>
 <button class="mode-card" data-action="exam"><span class="mode-symbol">▤</span><b>Mini simulace</b><p>20 otázek bez nápovědy. Jako u zkoušky.</p></button></div>
 <div class="section-row"><h3>Dnešní skóre</h3></div><div class="panel quick-stats"><div class="stat-tile"><strong>${state.daily.math+state.daily.cz}</strong><span>OTÁZEK DNES</span></div><div class="stat-tile"><strong>${state.streak} 🔥</strong><span>DENNÍ SÉRIE</span></div><div class="stat-tile"><strong>${state.bestTime}</strong><span>REKORD TIME ATTACK</span></div></div>
 <p class="empty-note" style="margin-top:14px">Tip: Série se počítá za den, kdy dokončíš alespoň jeden trénink. Vynechaný den ti nesmaže dosažené znalosti.</p>`;
}
function progressMarkup(){
 let math=state.bySubject.math,cz=state.bySubject.cz,weak=Object.entries(state.topics).sort((a,b)=>(a[1].correct/Math.max(1,a[1].total))-(b[1].correct/Math.max(1,b[1].total)));
 return `${pageHead('TVŮJ POSUN','Můj postup','Data, která ukazují, co už umíš a co se vyplatí potrénovat.')}
 <div class="panel quick-stats" style="margin-bottom:17px"><div class="stat-tile"><strong>${state.total}</strong><span>VYŘEŠENÝCH OTÁZEK</span></div><div class="stat-tile"><strong>${accuracy()} %</strong><span>CELKOVÁ ÚSPĚŠNOST</span></div><div class="stat-tile"><strong>${state.sessions}</strong><span>DOKONČENÝCH TRÉNINKŮ</span></div></div>
 <div class="progress-layout"><section class="panel"><div class="section-row" style="margin-top:0"><h3>Předměty</h3></div>${[['Matematika',math],['Český jazyk',cz]].map(([n,v])=>`<div style="margin:18px 0"><div class="topic-progress-row"><b>${n}</b><small>${v.total?Math.round(v.correct/v.total*100):0} % · ${v.correct}/${v.total}</small><div class="bar"><i style="width:${v.total?Math.round(v.correct/v.total*100):0}%"></i></div></div></div>`).join('')}</section>
 <section class="panel"><div class="section-row" style="margin-top:0"><h3>Poslední tréninky</h3></div>${state.history.length?state.history.slice(0,6).map(h=>`<div class="settings-row"><span>${new Date(h.date+'T12:00:00').toLocaleDateString('cs-CZ',{day:'numeric',month:'short'})} · ${h.subject==='mix'?'Mix':subjectName(h.subject)}</span><b>${h.correct}/${h.total} správně</b></div>`).join(''):'<p class="empty-note">Až dokončíš první trénink, objeví se tu tvoje historie.</p>'}</section></div>
 <div class="section-row"><h3>Přehled témat</h3></div><section class="panel topic-progress">${weak.length?weak.map(([n,v])=>`<div class="topic-progress-row"><b>${esc(n)}</b><small>${v.correct}/${v.total} · ${Math.round(v.correct/v.total*100)} %</small><div class="bar"><i style="width:${Math.round(v.correct/v.total*100)}%"></i></div></div>`).join(''):'<p class="empty-note">Tady se postupně zobrazí tvoje úspěšnost v jednotlivých tématech.</p>'}</section>
 <div class="section-row"><h3>Achievementy</h3></div><div class="achievement-grid">${achievementCards()}</div>`;
}
function achievementCards(){
 const defs=[['first','První krok','Dokonči první otázku.','✦',state.total>=1],['fifty','Rozjezd','Vyřeš 50 otázek.','⚡',state.total>=50],['hundred','Stovka','Vyřeš 100 otázek.','◈',state.total>=100],['perfect','Bez chyby','Dokonči bezchybný trénink.','◎',state.achievements.includes('perfect')],['math','Matematik','Vyřeš 50 úloh z matematiky.','∑',state.bySubject.math.total>=50],['cz','Jazykovědec','Vyřeš 50 otázek z češtiny.','文',state.bySubject.cz.total>=50],['streak','Týden v tahu','Udrž sérii 7 dní.','♨',state.streak>=7],['sessions','Pět tréninků','Dokonči 5 tréninků.','ϟ',state.sessions>=5]];
 return defs.map(d=>`<div class="achievement ${d[4]?'unlocked':''}"><div class="achievement-icon">${d[3]}</div><b>${d[1]}</b><small>${d[2]}</small></div>`).join('');
}
function profileMarkup(){
 return `${pageHead('NASTAVENÍ','Tvůj profil','Uprav si prostředí a spravuj svůj postup.')}
 <div class="progress-layout"><section class="panel"><div class="section-row" style="margin-top:0"><h3>Osobní údaje</h3></div><div class="profile-form"><label>Přezdívka<input id="nameInput" maxlength="20" value="${esc(state.name)}"></label><button class="btn btn-primary" id="saveName">Uložit změny</button></div></section>
 <section class="panel"><div class="section-row" style="margin-top:0"><h3>Statistiky účtu</h3></div><div class="settings-row"><span>Úroveň</span><b>${level()}</b></div><div class="settings-row"><span>Celkem XP</span><b>${state.xp}</b></div><div class="settings-row"><span>Mince</span><b>${state.coins}</b></div><div class="settings-row"><span>Achievementy</span><b>${state.achievements.length}</b></div></section></div>
 <div class="section-row"><h3>Data a soukromí</h3></div><section class="panel"><div class="settings-row"><span>Exportovat můj postup</span><button class="text-link" id="exportData">Stáhnout JSON ↓</button></div><div class="settings-row"><span>Vzhled aplikace</span><button class="text-link" id="toggleTheme">${state.theme==='dark'?'Tmavý':'Světlý'} · Přepnout</button></div><div class="settings-row"><span class="danger">Smazat veškerý postup</span><button class="text-link danger" id="resetData">Resetovat</button></div></section>
 <p class="empty-note" style="margin-top:16px">Quest ukládá postup pouze v tomto prohlížeči. Původní procvičovací otázky nejsou oficiálním zadáním CERMAT.</p>`;
}
function sessionMarkup(){
 const q=session.current,progress=session.index/session.count*100;
 return `<div class="session-wrap"><div class="session-top"><button class="session-exit" id="exitSession">← Ukončit trénink</button><div class="date-label">${session.mode==='time'?'ČASOVKA':session.mode==='boss'?'BOSS CHALLENGE':session.mode==='exam'?'MINI SIMULACE':'TRÉNINK'}</div><b id="timer" class="date-label">${session.seconds?Math.ceil((session.end-Date.now())/1000)+' s':`${session.index+1} / ${session.count}`}</b></div><div class="session-progress"><i style="width:${progress}%"></i></div><div class="question-card"><div class="question-meta"><span class="tag">${subjectName(q.s)}</span><span class="tag">${esc(q.topic)}</span><span class="difficulty">● ${'★'.repeat(q.difficulty)}${'☆'.repeat(3-q.difficulty)}</span></div><h2>${esc(q.text)}</h2><div id="answerArea">${q.type==='choice'?`<div class="answer-list">${q.options.map((o,i)=>`<button class="answer-option" data-answer="${i}"><span class="answer-key">${String.fromCharCode(65+i)}</span>${esc(o)}</button>`).join('')}</div>`:`<input id="numericAnswer" class="answer-input" inputmode="decimal" placeholder="Napiš výsledek…"><div style="margin-top:12px"><button class="btn btn-primary" id="submitNumeric">Zkontrolovat odpověď</button></div>`}</div><div id="feedbackBox"></div><div class="question-footer"><small>✦ Správná odpověď = XP navíc</small><div id="questionActions"></div></div></div></div>`;
}
function resultMarkup(){
 let pct=session.answered?Math.round(session.correct/session.answered*100):0;
 if(session.mode==='time'&&session.correct>state.bestTime){state.bestTime=session.correct;save();}
 return `<div class="session-wrap"><section class="panel result-card"><div class="result-medal">✦</div><div class="eyebrow">TRÉNINK DOKONČEN</div><h2>${pct>=80?'Skvělá práce!':pct>=50?'Dobrý posun!':'Každý pokus se počítá.'}</h2><p>Hotovo. Tohle je tvůj dnešní posun.</p><div class="result-score">${pct}<span style="font-size:19px;color:var(--muted)"> %</span></div><div class="result-breakdown"><div><b>${session.correct}/${session.answered}</b><small>SPRÁVNĚ</small></div><div><b>+${session.xp}</b><small>ZÍSKANÉ XP</small></div><div><b>+5</b><small>MINCÍ</small></div></div><p>${pct>=80?'Tuhle oblast máš pěkně rozjetou. Udrž tempo.':'Mrkni na vysvětlení a zkus si téma zopakovat. Právě tak se zlepšuješ.'}</p><div class="hero-actions" style="justify-content:center"><button class="btn btn-primary" id="againBtn">Ještě jeden trénink ↗</button><button class="btn btn-ghost" id="homeBtn">Zpět na přehled</button></div></section></div>`;
}
function wireQuestion(){
 $('#exitSession').onclick=()=>{if(confirm('Opravdu ukončit tento trénink?')){clearInterval(session.timer);session=null;go('home');}};
 document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>submitAnswer(b.dataset.answer));
 const input=$('#numericAnswer');if(input){$('#submitNumeric').onclick=()=>submitAnswer(input.value);input.addEventListener('keydown',e=>{if(e.key==='Enter')submitAnswer(input.value);});input.focus();}
}
function wirePage(){
 document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>go(b.dataset.nav));
 document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>action(b.dataset.action));
 document.querySelectorAll('[data-subject-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-subject-tab]').forEach(x=>x.classList.toggle('active',x===b));$('#topicGrid').innerHTML=topicButtons(b.dataset.subject);wireTopics();});
 wireTopics();
 if($('#saveName'))$('#saveName').onclick=()=>{state.name=$('#nameInput').value.trim()||'Student';save();updateShell();notify('Jméno bylo uloženo.');};
 if($('#exportData'))$('#exportData').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.download='quest-postup.json';a.click();URL.revokeObjectURL(a.href);};
 if($('#resetData'))$('#resetData').onclick=()=>{if(confirm('Opravdu smazat celý postup? Tuto akci nelze vrátit.')){state=defaults();save();go('home');notify('Postup byl resetován.');}};
 if($('#toggleTheme'))$('#toggleTheme').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';save();render();};
}
function wireTopics(){document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>startSession(b.dataset.subject,10,'topic',0,b.dataset.topic));}
function action(a){
 if(a==='start-math')startSession('math',10);
 if(a==='start-cz')startSession('cz',10);
 if(a==='start-mix')startSession('mix',10);
 if(a==='start-adaptive')startSession('mix',10,'adaptive');
 if(a==='time-60')startSession('mix',0,'time',60);
 if(a==='time-180')startSession('mix',0,'time',180);
 if(a==='boss')startSession('mix',15,'boss');
 if(a==='exam')startSession('mix',20,'exam');
}
function go(p){if(session&&!session.finished&&page==='session'){clearInterval(session.timer);session=null;}page=p;render();}
$('#themeToggle').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';save();render();};
if('serviceWorker' in navigator && location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
render();
