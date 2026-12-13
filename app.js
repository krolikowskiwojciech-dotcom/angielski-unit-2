const main=document.querySelector('main'),audio=document.querySelector('audio'),key='english2.v1'
const titles=['Pytania','Krótkie odpowiedzi','Blisko czy daleko?','Ubrania','Poznajmy się','Słowa w zdaniach']
const subs=['Am, is, are','Yes i No','This, that, these, those','Nazwy i pisownia','Imię, wiek i zainteresowania','Co pasuje do luki?']
const paths={home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',repeat:'M3 11a9 9 0 1 1 2 7M3 4v7h7',pen:'M4 16 17 3 21 7 8 20 3 21ZM14 6l4 4',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',check:'M4 12l5 5L20 6',pause:'M8 5V19M16 5V19',close:'M5 5L19 19M5 19L19 5'}
function icon(i,n=21){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'}
const art=['M42 8Q50 18 58 8L64 32 81 85Q50 98 19 85L36 32Z M36 32H64M43 40L35 88M57 40L65 88','M25 9H75L79 90H55L50 40 45 90H21ZM25 18H75M50 18V32M26 31Q39 29 38 18M74 31Q61 29 62 18','M13 57Q14 19 50 21Q82 22 82 56L95 66Q85 71 59 64L45 59Q27 61 13 57ZM45 59Q41 29 53 22M45 59L82 56','M29 20H71L89 78Q50 88 11 78ZM27 28H73M38 28L29 81M62 28L71 81M50 28V82','M32 13H40Q50 45 60 13H68Q66 36 78 39L72 84H28L22 39Q34 36 32 13Z','M9 42L24 35Q31 47 44 38L60 57 87 65Q96 70 92 80H9ZM9 72H93M47 44L40 50M54 51L47 57M60 57L54 64','M32 15L40 9H60L68 15 83 21 95 73 81 77 69 43V85H31V43L19 77 5 73 17 21ZM32 15L50 36 68 15M50 36V85M36 67L44 59M64 67L56 59','M35 10H65L82 20 90 65 78 68 69 39 76 94H24L31 39 22 68 10 65 18 20ZM35 10L50 39 65 10M50 39V94M40 49H42M58 49H60M40 63H42M58 63H60']
const all=units.flatMap((g,i)=>g.map((d,j)=>Object.assign(d,{i,j,id:i+'-'+j})))
const freshState=()=>({good:[],miss:[],run:null})
let s=freshState(),r,playing
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
r=s.run
function save(){s.run=r;try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
const pairs=["8dc21b2be95e", "9ae67ed15eb3", "cbe009c82dc0", "ee7d09770e09", "632c9790cfee", "d850547cd321", "6c5cb868e58e", "3af0d9cde5e0", "a61756e67d1a"];
paths.muted='M3 9H7L12 5V19L7 15H3ZM16 9l6 6m0-6-6 6'
let narration=[],token=0
let frame=0,lit=[]
function clearLight(){
 cancelAnimationFrame(frame)
 for(const node of lit)node.classList.remove('lit')
 lit=[]
}
function markWords(el,key){
 if(!el||!key)return
 let idx=0
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
 const texts=[]
 while(walker.nextNode())if(!walker.currentNode.parentElement.closest('small,button'))texts.push(walker.currentNode)
 for(const text of texts){
  const frag=document.createDocumentFragment()
  for(const word of text.data.split(/(\s+)/)){
   if(!word.trim()){frag.append(word);continue}
   const part=document.createElement('span')
   part.textContent=word;part.dataset.word=idx++;part.dataset.clip=key
   frag.append(part)
  }
  text.replaceWith(frag)
 }
}
function prepareWords(){
 if(main.querySelector('.speechLine,#speechControls'))return
 if(!r||main.className!=='lesson')return
 const get=sel=>main.querySelector(sel),d=current(),g=guides[r.i]
 if(r.stage==='intro')markWords(get('.hint'),g.pl)
 if(r.stage==='demo'){
  const ex=r.demo?g.more[r.demo-1]:g
  markWords(get('.sample'),ex.en);markWords(get('.hint'),ex.explain)
 }
 if(!d)return
 markWords(get('.reason'),d.pl)
 markWords(get('.heard'),d.en)
 markWords(get('.ask'),d.ask)
}
function follow(k){
 const times=timings[k]||[0],words=[...main.querySelectorAll('[data-clip="'+k+'"]')]
 const targets=[...main.querySelectorAll('[data-say="'+k+'"]')]
 let last=-1
 function tick(){
  if(audio.ended)return
  let idx=0
  while(idx+1<times.length&&audio.currentTime>=times[idx+1])idx++
  if(last!==idx){
   last=idx
   for(const node of lit)node.classList.remove('lit')
   lit=[...targets]
   if(words.length){
    const focus=Math.min(idx,words.length-1)
    lit.push(words[focus])
    if(words[focus].closest('.reason,.hint')){
     let first=focus,lastWord=focus
     while(first>0&&!/[.!?,]$/.test(words[first-1].textContent)&&focus-first<5)first--
     while(lastWord+1<words.length&&!/[.!?,]$/.test(words[lastWord].textContent)&&lastWord-focus<5)lastWord++
     lit.push(...words.slice(first,lastWord+1))
    }
   }
   let selector=''
   if(r?.stage==='intro'&&r.i===0&&k===guides[0].pl)selector=idx>=17?'.fare':idx>=11?'.fis':idx>=6?'.fam':''
   if(r?.stage==='demo'&&r.i===0&&!r.demo&&k===guides[0].explain)selector=idx<8?'.sample p:first-of-type b,.sample p:first-of-type strong':idx<14?'.sample p:last-of-type strong,.sample p:last-of-type b':'.sample p:last-of-type [data-word="5"]'
   if(r&&k===current()?.pl&&main.querySelector('.reason')){
    const split=main.querySelector('.reason').textContent.match(/^.*?[.?!] /)?.[0].trim().split(/\s+/).length||0
    selector=idx<split?'.clue':'.solution strong'
   }
   if(selector)lit.push(...main.querySelectorAll(selector))
   for(const node of lit)node.classList.add('lit')
  }
  frame=requestAnimationFrame(tick)
 }
 tick()
}

function stop(){clearLight();
 token++;audio.onended=null;audio.pause()
 if(playing)playing.innerHTML=icon('sound')
 playing=null
}
function play(btn,k,...rest){
 main.querySelector('#myVoice')?.pause()
 const same=btn&&playing===btn
 stop()
 if(same||!k)return
 let id=token
 playing=btn
 if(btn)btn.innerHTML=icon('pause')
 audio.src='audio/'+k+'.mp3'
 audio.onended=()=>{if(token===id)play(null,...rest)}
 follow(k);audio.play().catch(()=>{if(id===token){stop();document.querySelector('#notice').innerHTML=button(icon('sound'),'play(null,...narration)','secondary')+' Kliknij głośnik, aby włączyć dźwięk.'}})
}
function listen(k,t='Odtwórz'){return '<button class="play" aria-label="'+t+'" onclick="play(this,\''+k+'\')">'+icon('sound')+'</button>'}
function muteIcon(){return '<button class="voice" aria-label="'+(s.muted?'Włącz':'Wycisz')+' lektora" onclick="toggleVoice()">'+icon(s.muted?'muted':'sound')+'</button>'}
function toggleVoice(){
 s.muted=!s.muted;save();stop()
 document.querySelector('.voice').outerHTML=muteIcon()
 if(!s.muted)play(null,...narration)
}
function show(html,...clips){
 releaseMic()
 stop();narration=clips.filter(Boolean)
 main.className=html.includes('<nav>')?'dashboard':'lesson'
 main.innerHTML=html+'<p role="status" id="notice"></p>'
 prepareWords();window.scrollTo(0,0);save()
 if(!s.muted&&narration.length)play(null,...narration)
}
function button(t,action,c='primary'){return '<button class="'+c+'" onclick="'+action.replaceAll('"','&quot;')+'">'+t+'</button>'}
const nav=i=>'<nav>'+['Lekcje','Powtórki','Pisanie','Wymowa'].map((t,j)=>button(icon(['home','repeat','pen','mic'][j])+t,'home('+j+')',i===j?'active':'')).join('')+'</nav>'
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function home(tab=0){
if(tab===3)return speakMenu()
let next=units.findIndex(g=>g.some(x=>!s.good.includes(x.id))),resume=r&&r.stage!=='end'&&r.tab===tab
let html='<header><div class="line"><span class="tile">'+icon('book',24)+'</span>Angielski</div><span class="tag">Unit 2 · Klasa 4</span></header>'
if(tab===0)html+='<section class="hero"><div class="tag">'+(resume?'Wróć do lekcji':next<0?'Wszystkie działy':'Lekcja '+(next+1)+' z 6')+'</div><h1>'+(resume?r.title:next===0?'Jak układać pytania?':next<0?'Sprawdź się':titles[next])+'</h1>'+button((resume?'Kontynuuj':next<0?'Losuj 5':'Zaczynamy')+icon('next',17),resume?'render()':next<0?'start(-1,0)':'start('+next+',0)','')+'</section><div class="line"><h2>Plan nauki</h2><small>'+s.good.length+' / 46 poprawnie</small></div>'
else{
html+='<h1>'+(tab===1?'Powtórki':'Pisanie z pamięci')+'</h1><p>'+(tab===1?'Wróć do pomyłek lub wylosuj pięć pytań ze wszystkich działów.':'Wpisuj odpowiedzi bez wyboru z listy. Wielkość liter nie ma znaczenia.')+'</p>'
if(resume)html+=button('Kontynuuj · '+r.title,'render()')
if(s.miss.length)html+=button('Moje błędy ('+s.miss.length+')','start(-2,'+tab+')',resume?'secondary':'primary')
else if(tab===1)html+='<div class="box">Na razie nie ma błędów do poprawy.</div>'
html+=button('Losuj 5 pytań','start(-1,'+tab+')','secondary')+'<h2>Wybierz dział</h2>'}
html+='<div class="list">'+units.map((g,i)=>{let n=g.filter(x=>s.good.includes(x.id)).length;return button('<span class="tile t'+i+'"></span><span>'+titles[i]+'<small>'+subs[i]+'</small><span class="meter"><i style="width:'+100*n/g.length+'%"></i></span><small>'+n+' / '+g.length+'</small></span>'+icon('next',16),'start('+i+','+tab+')','row')}).join('')+'</div>'
show(html+resetControl()+nav(tab))}
function resetControl(){
 return `<button class="resetLink" onclick="document.getElementById('resetDialog').showModal()">${icon('repeat',18)} Wyzeruj postępy</button>
 <dialog id="resetDialog" aria-labelledby="resetTitle" aria-describedby="resetInfo">
 <h2 id="resetTitle">Wyzerować postępy?</h2>
 <p id="resetInfo">Znikną wszystkie wyniki z Unit 2, błędy do powtórki, historia pytań, postępy w wymowie i rozpoczęte rundy. Lektor będzie znów włączony.</p>
 <p>Zmiana dotyczy tylko tej wersji lekcji w tej przeglądarce. Nie można jej cofnąć.</p>
 <button class="secondary" autofocus onclick="this.closest('dialog').close()">Anuluj</button>
 <button class="primary" onclick="resetLesson()">Tak, wyzeruj wszystko</button>
 </dialog>`
}
function resetLesson(){
 window.previousSpeech=null
 document.getElementById('resetDialog')?.close()
 s=freshState();r=null
 home()
 const note=document.createElement('p')
 note.className='ok';note.setAttribute('role','status')
 note.textContent='Postępy wyzerowane. Zaczynamy od początku!'
 main.querySelector('header').after(note)
 try{
  if(localStorage.getItem(key)!==JSON.stringify(s))throw Error()
 }catch{
  note.textContent='Postępy wyzerowano tylko w tej karcie. Przeglądarka nie zapisała zmiany.'
 }
}
window.addEventListener('storage',event=>{
 if(event.key===key&&event.newValue===JSON.stringify(freshState())&&event.newValue===localStorage.getItem(key)){
  resetLesson()
 }
})
function chooseVariants(ids,review){
 s.last??={};s.failed??={}
 const versions={}
 for(const id of ids){
  versions[id]=review?(s.failed[id]??0):s.last[id]===undefined?(s.good.includes(id)||s.miss.includes(id)?1:0):1-s.last[id]
 }
 return versions
}
function start(i,tab,skip=false){
 let ids=shuffle((i<0?all:units[i]).map(x=>x.id))
 if(i===-2)ids=shuffle(s.miss)
 if(i===-1){
  const recent=s.recent||[]
  ids=ids.filter(id=>!recent.includes(id)).slice(0,5);s.recent=ids
 }
 const versions=chooseVariants(ids,i===-2)
 r={tab,i,ids,versions,demo:0,title:i===-1?'Losowe pytania':i===-2?'Moje błędy':titles[i],stage:!skip&&tab===0&&i>=0?'intro':'q',pos:0,wrong:[]};render()
}
function current(){
 const d=all.find(x=>x.id===r.ids[r.pos])
 return d&&r.versions?.[d.id]?{...d,...d.variant,changed:true}:d
}
function another(){if(r.i===-2||r.review){r.pos=0;r.wrong=[];r.ids=shuffle(r.ids);go('q')}else start(r.i,r.tab,true)}
function changeDemo(n){r.demo=n;go('demo')}
const go=stage=>{r.stage=stage;render()}
function guide(i){
 const g=guides[i]
 const lists=[
 [['I','ja','am',pairs[0]],['you','ty','are',pairs[4]],['he / she / it','on / ona / ono','is','he-she-it'],['we','my','are',pairs[5]],['you','wy','are',pairs[4]],['they','oni / one','are',pairs[6]]],
 [['Nicolas','chłopiec','he'],['Emma','dziewczynka','she'],['book','książka','it'],['jeans','dżinsy','they'],['you and I','ty i ja','we']],
 [['This','jedna rzecz','blisko'],['These','kilka rzeczy','blisko'],['That','jedna rzecz','daleko'],['Those','kilka rzeczy','daleko']],
 [['jacket','kurtka','ck'],['skirt','spódnica','sk'],['trainers','buty sportowe','ai'],['trousers','spodnie','ou']],
 [['How old…?','','Ile lat?'],['Where … from?','','Skąd?'],['Who…?','','Kto?'],['What…?','','Co? Jaki?']],
 [['too long','','za długie'],['too small','','za małe'],['mountain bike','','rower górski'],['mobile phone','','komórka']]]
 let title=['Kiedy am, is, are?','Krótsze odpowiedzi','Ile i jak daleko?','Litery w nazwach ubrań','O co pytasz?','Słowa, które tworzą pary'][i]
 let rows=lists[i].map(([en,pl,form,clip],j)=>{
   if(i!==0){
     const arrow=i===2?distance(form==='daleko'):''
     const word=i===3?en.replace(form,'<strong>'+form+'</strong>'):en
     return '<div class="pair"><b>'+word+'</b><small>'+pl+'</small><em class="f">'+arrow+form+'</em></div>'
   }
   const section=j%3===0?'<div class="numberTitle">Liczba '+(j===0?'pojedyncza':'mnoga')+'</div>':''
   return section+'<div class="pair person"><span class="ordinal">'+(j%3+1)+'.</span><span class="pronoun"><b lang="en">'+en+'</b><small>'+pl+'</small></span><em class="f'+form+'">'+form+'</em>'+listen(clip,j===2?'he is, she is, it is':en+' '+form)+'</div>'
 }).join('')
 const sample=['<small>Zdanie</small><p><b>They</b> <strong>are</strong> brothers.</p><hr><small>Pytanie</small><p><strong>Are</strong> <b>they</b> brothers?</p>','Is Ben at home?<br><strong>No, he isn’t.</strong>','This cap. That cap.<br>These caps. Those caps.','A jacket. A skirt. Trainers.','How old are you?<br><strong>I’m ten years old.</strong>','My trousers are <strong>too long.</strong>'][i]
 if(r.stage==='demo'){
  const pos=r.demo||0,x=pos?g.more[pos-1]:g
  const heading=pos?x.title:['Jak powstaje pytanie?','Czy Ben jest w domu?','Jedna czapka i kilka czapek','Trzy nazwy ubrań','Pytanie o wiek','Za długie spodnie'][i]
  const content=pos?'<p>'+x.a+'</p><hr><p>'+x.b+'</p>':sample
  return ['<div class="tag">Przykład '+(pos+1)+' z 3</div><h1>'+heading+'</h1><div class="box sample" lang="en">'+content+'</div><p class="hint">'+x.note+'</p>'+button('Ćwiczę'+icon('next'),"go('q')")+(pos<2?button('Kolejny przykład','changeDemo('+(pos+1)+')','secondary'):'')+button(pos?'Poprzedni przykład':'Wróć do zasady',pos?'changeDemo('+(pos-1)+')':"go('intro')",'secondary'),x.en,x.explain]
 }
 return ['<div class="tag">Zasada</div><h1>'+title+'</h1><p class="hint">'+g.h+'</p><div class="pairs">'+rows+'</div>'+button('Dalej'+icon('next'),'changeDemo(0)'),g.pl]
}
function distance(far){
 const w=far?74:31
 return '<svg aria-hidden="true" width="'+w+'" height="16" viewBox="0 0 '+w+' 16"><path stroke="#114bb7" stroke-width="3" fill="none" d="M1 8H'+(w-3)+'l-6-6m0 12 6-6"/></svg>'
}
function cue(d){
if(d.i===0)return 'Użyj podpowiedzi <b lang="en">('+['they','he','my T-shirt','you','I','it','we','she'][d.j]+')</b>'
if(d.i===1)return d.a.startsWith('Yes')?'✓ Odpowiedz twierdząco':'✕ Odpowiedz przecząco'
if(d.i===2){let far=[1,2,6,7].includes(d.j);return distance(far)+(r.tab===2?'':far?' Daleko':' Blisko')}
if(d.i===3)return (d.changed?'<span>'+d.m+'</span>':'')+'<svg class="art" viewBox="0 0 100 100"><path d="'+art[d.j]+'" fill="#d2caff" stroke="#382998" stroke-width="2.6" stroke-linejoin="round"/></svg>'
return d.m
}
const escapeText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const norm=t=>t.toLowerCase().replace(/[.,!?]/g,'').replace(/[’‘`´]/g,"'").trim().replace(/\s+/g,' ').replace(/ isn't$/,' is not').replace(/ aren't$/,' are not').replace(/'s not$/,' is not').replace(/'re not$/,' are not')
function answer(t){
 if(!t.trim()||r.stage!=='q')return
 const d=current(),ok=norm(d.a)===norm(t)||(d.i===3&&!d.changed&&norm(t)==='a '+norm(d.a)&&![1,5].includes(d.j))
 r.ok=ok;r.input=t;r.detail=false
 s.failed??={};s.last??={};s.last[d.id]=r.versions?.[d.id]||0
 const fixed=r.wrong.includes(d.id)
 r.feedback=ok?(fixed?6:(s.praise||0)%3):t==='…'?5:3+(s.coach||0)%2
 if(ok)s.praise=(s.praise||0)+1
 else if(t!=='…')s.coach=(s.coach||0)+1
 s.miss=s.miss.filter(id=>id!==d.id);s.good=s.good.filter(id=>id!==d.id)
 if(ok){s.good.push(d.id);delete s.failed[d.id];r.wrong=r.wrong.filter(id=>id!==d.id)}
 else{s.miss.push(d.id);s.failed[d.id]=s.last[d.id];if(!fixed)r.wrong.push(d.id)}
 go('why')
}
function details(){r.detail=true;go('why')}
function next(){r.pos++;go(r.pos===r.ids.length?'end':'q')}
function retry(){r.review=true;r.ids=shuffle(r.wrong);r.wrong=[];r.pos=0;go('q')}
function dIndex(){return current()?.i??Math.max(0,r.i)}
function render(){
let d=current(),n=r.ids.length,top='<header><button aria-label="Wróć do menu" onclick="home(r.tab)">'+icon('back')+'</button><span class="topic tile t'+dIndex()+'"></span><span class="heading">'+r.title+'</span><small>'+(r.stage==='intro'||r.stage==='demo'?'':Math.min(r.pos+1,n)+' / '+n)+'</small>'+muteIcon()+'</header><div class="bar"><div style="width:'+100*(r.pos+(['why','example'].includes(r.stage)?1:0))/n+'%"></div></div>'
if(['intro','demo'].includes(r.stage)){let [body,...clips]=guide(r.i);return show(top+body,...clips)}
if(r.stage==='end')return show(top+'<div class="tag">Koniec rundy</div><h1>'+(n-r.wrong.length)+' z '+n+' poprawnie</h1><p>'+(r.wrong.length?'Przećwicz teraz tylko pytania, które sprawiły trudność.':'Wszystkie odpowiedzi w tej rundzie są poprawne.')+'</p>'+(r.wrong.length?button('Popraw błędy ('+r.wrong.length+')','retry()'):r.tab===0&&r.i>=0&&r.i<5?button('Dalej · '+titles[r.i+1],'start(r.i+1,0)'):button('Losuj 5 pytań','start(-1,r.tab)'))+button(r.review||r.i===-2?'Powtórz rundę':'Nowa runda','another()','secondary')+button('Wróć do menu','home(r.tab)','secondary'))
let {i,j,a,q,e,m}=d
if(r.stage==='q'){
s.last??={};s.last[d.id]=r.versions?.[d.id]||0
let instruction=['Uzupełnij pytanie','Odpowiedz krótko','Uzupełnij lukę','Jak to jest po angielsku?','Uzupełnij wypowiedź','Uzupełnij zdanie'][i]
if(i===3&&d.changed)instruction=r.tab===2?'Wpisz nazwę ubrania':'Wybierz nazwę ubrania'
let options=shuffle([a,...d.b])
show(top+'<div class="tag">'+instruction+'</div><div class="box"><div>'+cue(d)+'</div><div class="big" lang="'+(i===3&&!d.changed?'pl':'en')+'">'+q.replace('___','<span class="blank" aria-label="luka"></span>')+'</div>'+(d.ask?listen(d.ask,'Posłuchaj pytania'):i===3&&!d.changed?listen(d.en,'Posłuchaj słowa'):'')+'</div>'+(r.tab===2?'<form><label for="entry">'+(i===1?'Wpisz krótką odpowiedź z Yes lub No':i===3?'Wpisz nazwę ubrania':'Wpisz tylko brakującą część')+'</label><input id="entry" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" required enterkeyhint="done"><button class="primary">Sprawdź</button></form>':'<div class="list '+(i===2?'grid':'')+'">'+options.map(t=>button(t,'answer(this.textContent)','choice')).join('')+'</div>')+button('Nie wiem · pokaż mi','answer("…")','secondary'))
if(r.tab===2)main.querySelector('form').onsubmit=event=>{event.preventDefault();answer(main.querySelector('input').value)}
return}
if(r.stage==='why'){
const context=i===1?'<p lang="en">'+q+'</p>':i===2?distance([1,2,6,7].includes(j)):i===3&&!d.changed?'<p>'+q+'</p>':''
const solution=q.includes('___')?q.replace('___','<strong>'+a+'</strong>'):'<strong>'+a+'</strong>'
let extra=''
let rule=[
['They are → Are they','He is → Is he','My T-shirt is → Is my T-shirt','You are → Are you','I am → Am I','What + is + it','We are → Are we','She is → Is she'],
['Nicolas → he','this book → it','you and your friend → we','these jeans → they','you → I','Emma → she','those shoes → they','it → it'],
['te · blisko','tamte · daleko','tamta · daleko','ta · blisko','te · blisko','ten · blisko','tamte · daleko','tamta · daleko'],
['dre<strong>ss</strong>','tr<strong>ou</strong>sers','c<strong>a</strong>p','<strong>sk</strong>irt','t<strong>o</strong>p','tr<strong>ai</strong>ners','ja<strong>ck</strong>et','c<strong>oa</strong>t'],
['my name','Where … from?','How old …?','eleven years old','Who → kto','What → jaki','What → jakie'],
['mobile phone','too small','mountain bike','isn’t boring','today → new','books → backpack','too long']][i][j]
if(!r.ok&&r.input!=='…'){
if(i===2&&d.b.includes(r.input))extra=({This:'jedna rzecz blisko',That:'jedna rzecz daleko',These:'kilka blisko',Those:'kilka daleko'})[r.input]
if(i===0&&['They are','He is','My T-shirt is','You are','I am','it is','We are','She is'].includes(r.input))extra='To szyk zwykłego zdania.'
if(i===1&&/n’t/.test(a)!==/n’t/.test(r.input)&&d.b.includes(r.input))extra='Początek i koniec tej odpowiedzi sobie przeczą.'
}
const f=guides[0].feedback[r.feedback??(r.ok?0:3)]
const advance=button((r.pos+1===n?'Zobacz wynik':'Następne pytanie')+icon('next'),'next()',r.ok?'primary':'secondary')
const status='<div role="status" data-say="'+f.clip+'" class="'+(r.ok?'ok':'coach')+'">'+(r.ok?'✓ ':'')+f.label+'</div>'
if(r.ok&&!r.detail){
 return show(top+status+'<div class="box success">'+(d.ask?'<p class="ask" lang="en">'+q+'</p>':'')+'<div class="big heard" lang="en">'+(q.includes('___')?solution:e)+'</div><p>'+m+'</p></div>'+advance+button('Dlaczego tak?','details()','secondary'),f.clip,d.ask,d.en)
}
const mistake=!r.ok&&r.input!=='…'?'<p class="previous">Twoja odpowiedź · '+escapeText(r.input)+(extra?'<br>'+extra:'')+'</p>':''
const clue=d.rule||rule
const markup=i===0&&clue.includes(' → ')?clue.replace(/^(.+) → (.+)$/,'<span class="clue">$1</span> → <b>$2</b>'):'<span class="clue">'+clue+'</span>'
const diagram=i===0&&j===0?'<span class="clue">They</span> are → <b>Are they</b>':markup
return show(top+status+'<div class="box">'+context+'<div class="big solution" lang="en">'+solution+'</div>'+(i<3?'<small>'+m+'</small>':'')+'<div class="example">'+diagram+'</div><p class="reason">'+d.h+'</p>'+mistake+'</div>'+(r.ok?'':button('Spróbuję ponownie',"go('q')"))+button('Powtórzę na głos',"go('example')",'secondary')+advance,r.detail?null:f.clip,d.pl)}
show(top+'<div class="tag">Powtórz na głos</div><div class="box">'+(d.ask?'<p class="ask" lang="en">'+q+'</p>':'')+'<div class="big heard" lang="en">'+(q.includes('___')?q.replace('___','<strong>'+a+'</strong>'):e)+'</div><p class="sub">'+m+'</p></div>'+(r.ok?'':button('Spróbuję ponownie',"go('q')"))+button(r.pos+1===n?'Zobacz wynik':'Następne pytanie','next()',r.ok?'primary':'secondary')+button('Wróć do wyjaśnienia','details()','secondary'),d.ask,d.en)}

