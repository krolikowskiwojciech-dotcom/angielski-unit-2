// Speaking practice has its own progress. Microphone data is never put into storage.
paths.mic='M8 5a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8'
const speechModes=['Powtarzam','Czytam samodzielnie','Mówię z pamięci']
const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition
let mic=null,localURL=null
function releaseMic(){
 const old=mic
 mic=null
 if(old){
  clearTimeout(old.timeout)
  try{old.recognition?.abort()}catch{}
  if(old.recorder?.state==='recording')old.recorder.stop()
  old.stream?.getTracks().forEach(t=>t.stop())
 }
 if(localURL){URL.revokeObjectURL(localURL);localURL=null}
}
function speakMenu(){
 const v=s.voice
 const n=s.spoken?.length||0
 const pending=s.practice?.length||0
 let body='<header><div class="line"><span class="tile">'+icon('mic',24)+'</span>Wymowa</div><span class="tag">Unit 2 · Klasa 4</span></header>'
 body+='<h1>Powiedz to po angielsku</h1><p>Pięć krótkich prób w rundzie. Możesz zacząć od dowolnego etapu.</p>'
 if(v)body+=button('Kontynuuj · '+speechModes[v.mode],'speakCard()')
 body+='<div class="speechModes">'+speechModes.map((name,i)=>button('<span class="tile t'+i+'">'+(i+1)+'</span><span>'+name+'<small>'+['Słucham i powtarzam za lektorem.','Widzę tekst. Najpierw mówię sama.','Widzę polską wskazówkę lub słyszę pytanie.'][i]+'</small></span>'+icon('next',16),'beginSpeech('+i+')','row')).join('')+'</div>'
 body+='<div class="line"><h2>Moje powtórki</h2><small>'+n+' / 46 z pamięci</small></div>'
 if(pending)body+=button('Przećwicz ponownie ('+pending+')','beginSpeech(2,true)','secondary')
 else body+='<p>Tu wrócą słowa i zdania do przećwiczenia.</p>'
 body+='<h2>Ćwicz jeden temat</h2><div class="list">'+units.map((g,i)=>button('<span class="tile t'+i+'"></span><span>'+titles[i]+'<small>'+g.length+' prób · '+subs[i]+'</small></span>'+icon('next',16),'speechTopic('+i+')','row')).join('')+'</div>'
 show(body+resetControl()+nav(3))
}
function speechTopic(i){
 show('<header><button aria-label="Wróć" onclick="home(3)">'+icon('back')+'</button>Wymowa<span></span></header><h1>'+titles[i]+'</h1>'+speechModes.map((m,j)=>button(m,'beginSpeech('+j+',false,'+i+')',j?'secondary':'primary')).join(''))
}
function beginSpeech(mode,review=false,topic=-1){
 const pool=topic<0?all:units[topic]
 let items
 if(review)items=shuffle(s.practice).slice(0,5)
 else{
  const fresh=shuffle(pool).filter(d=>topic>=0||!s.lastSpeech?.includes(d.id))
  items=fresh.slice(0,topic<0?5:pool.length).map(d=>{
   s.speechVersions??={}
   const variant=s.speechVersions[d.id]===0?1:0
   s.speechVersions[d.id]=variant
   return {id:d.id,variant}
  })
  s.lastSpeech=items.map(x=>x.id)
 }
 launchSpeech(items,mode,topic)
}
function launchSpeech(items,mode,topic){
 s.voice={items,mode,topic,pos:0,done:0}
 speakCard()
}
function speechItem(){
 const v=s.voice,item=v.items[v.pos],d=all.find(x=>x.id===item.id)
 return item.variant?{...d,...d.variant}:d
}
function speechHeader(){
 const {mode,items,pos}=s.voice
 return '<header><button aria-label="Wróć do wymowy" onclick="home(3)">'+icon('back')+'</button><span class="heading">'+speechModes[mode]+'</span><small>'+(pos+1)+' / '+items.length+'</small>'+muteIcon()+'</header><div class="bar"><div style="width:'+100*pos/items.length+'%"></div></div>'
}
function speechView(html,...clips){
 show(html,...clips)
 for(const line of main.querySelectorAll('.speechLine')){
  markWords(line.querySelector('.big'),line.dataset.key)
 }
}
function speechLine(text,clip){
 return '<div class="speechLine" data-key="'+clip+'"><div class="big" lang="en">'+text+'</div>'+listen(clip,'Posłuchaj po angielsku')+'</div>'
}
function speakCard(){
 const d=speechItem(),v=s.voice
 const recall=v.mode===2,model=v.mode===0,dialog=!!d.ask
 let body=speechHeader()+'<div class="tag">'+(model?'Posłuchaj i powtórz':recall?(dialog?'Odpowiedz krótko':'Powiedz po angielsku'):'Przeczytaj na głos')+'</div><div class="box">'
 if(dialog){
  body+=recall?'<div class="line"><b>Pytanie lektora</b>'+listen(d.ask,'Odtwórz pytanie')+'</div>':speechLine(d.q,d.ask)
  if(recall)body+='<div class="big">'+(d.a.startsWith('Yes')?'✓ Odpowiedz twierdząco':'✕ Odpowiedz przecząco')+'</div>'
 }
 if(dialog&&!recall)body+='<small>Twoja odpowiedź</small>'
 if(!recall)body+=model?speechLine(d.e,d.en):'<div class="big" lang="en">'+d.e+'</div>'
 if(!dialog||!recall)body+='<p class="'+(recall?'big':'sub')+'">'+d.m+'</p>'
 if(recall&&d.i===2)body+=distance([1,2,6,7].includes(d.j))
 body+='</div><div id="speechControls"></div>'
 speechView(body,model||recall?d.ask:null,model?d.en:null)
 speechControls()
}
function speechControls(message=''){
 const el=main.querySelector('#speechControls')
 if(!el)return
 const automatic=!!Recognizer&&location.protocol!=='file:'
 const local=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder)
 el.innerHTML=(message?'<p role="status" class="coach">'+message+'</p>':'')+
 (automatic?button(icon('mic')+' Mówię i sprawdzam','openMic(true)')+'<p class="privacy">Telefon rozpozna słowa. Przeglądarka może wysłać głos do swojej usługi rozpoznawania mowy.</p>':'')+
 (local?button(icon('mic')+' Nagram i porównam','openMic(false)',automatic?'secondary':'primary')+'<p class="privacy">Nagranie zostaje na urządzeniu do zmiany karty.</p>':'')+
 button('Mówię bez mikrofonu · pokaż wzór','speechResult(null)','secondary')
}
function setMicText(t,action){
 const el=main.querySelector('#speechControls')
 el.innerHTML='<p role="status" class="coach">'+t+'</p>'+button(action?'Zakończ':'Anuluj',action||'cancelMic()','primary')
 main.querySelectorAll('.play,.voice').forEach(b=>b.disabled=true)
}
function cancelMic(message=''){
 releaseMic()
 main.querySelectorAll('.play,.voice').forEach(b=>b.disabled=false)
 speechControls(message)
}
function finishMic(){
 const m=mic
 if(!m)return
 if(m.recorder?.state==='recording')m.recorder.stop()
 if(m.recognition){
  clearTimeout(m.timeout)
  m.timeout=setTimeout(()=>{if(mic===m)cancelMic('Nie udało się rozpoznać słów. Nagraj się i porównaj ze wzorem.')},4500)
  try{m.recognition.stop()}catch{}
 }
}
async function openMic(auto){
 if(mic)return
 stop();releaseMic()
 const m=mic={}
 const fail=reason=>{
  if(mic!==m)return
  const denied=['NotAllowedError','not-allowed','service-not-allowed','SecurityError'].includes(reason)
  cancelMic(denied?'Brak dostępu do mikrofonu. Możesz ćwiczyć bez niego.':'Nie udało się usłyszeć słów. Spróbuj ponownie lub porównaj głosy samodzielnie.')
 }
 setMicText('Włączam mikrofon…')
 try{
  if(auto){
   const rec=m.recognition=new Recognizer()
   rec.lang='en-GB';rec.interimResults=false;rec.continuous=false;rec.maxAlternatives=1
   rec.onstart=()=>{
    if(mic!==m)return
    setMicText('Słucham. Mów teraz.','finishMic()')
    m.timeout=setTimeout(()=>{if(mic===m)finishMic()},15000)
   }
   rec.onresult=e=>{
    if(mic!==m)return
    const text=Array.from(e.results).map(x=>x[0].transcript).join(' ').trim()
    if(!text)return fail()
    releaseMic();speechResult(text)
   }
   rec.onerror=e=>fail(e.error)
   rec.onend=()=>fail()
   rec.start()
  }else{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(mic!==m){stream.getTracks().forEach(t=>t.stop());return}
   m.stream=stream
   const recorder=m.recorder=new MediaRecorder(stream),chunks=[]
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onerror=()=>fail()
   recorder.onstop=()=>{
    if(mic!==m)return
    if(!chunks.length)return fail()
    const blob=new Blob(chunks,{type:recorder.mimeType||chunks[0].type})
    releaseMic()
    speechResult(null,blob)
   }
   recorder.start()
   setMicText('Nagrywam. Powiedz odpowiedź i dotknij „Zakończ”.','finishMic()')
   m.timeout=setTimeout(()=>{if(mic===m)finishMic()},15000)
  }
 }catch(e){fail(e.name)}
}
function spokenWords(t){
 return t.toLowerCase().replace(/[’‘]/g,"'").replace(/\bt-shirt\b|\btee shirt\b|\btshirt\b/g,'t shirt')
 .replace(/\b(what|who|where|it|he|she|that|name)'s\b/g,'$1 is')
 .replace(/\bi'm\b/g,'i am').replace(/\baren't\b/g,'are not').replace(/\bisn't\b/g,'is not')
 .replace(/\b(they|we|you)'re\b/g,'$1 are').replace(/\b10\b/g,'ten').replace(/\b11\b/g,'eleven').replace(/\b6\b/g,'six')
 .replace(/favorite/g,'favourite').replace(/color/g,'colour').replace(/[^a-z0-9 ]/g,'').trim().split(/\s+/)
}
function speechResult(text,blob){
 const d=speechItem(),goal=spokenWords(d.e),said=text?spokenWords(text):[]
 const ok=text&&(goal.join(' ')===said.join(' ')||(d.i===3&&goal.length===1&&['a','an'].includes(said[0])&&said.slice(1).join(' ')===goal[0]&&![1,5].includes(d.j)))
 let title=ok?'✓ Dobrze!':text?'Porównajmy słowa':'Porównaj ze wzorem'
 let html=speechHeader()+'<div role="status" class="'+(ok?'ok':'coach')+'">'+title+'</div><div class="box">'
 if(text)html+='<small>Telefon usłyszał</small><p lang="en">'+escapeText(text)+'</p>'
 if(blob)html+='<small>Twój głos</small><audio id="myVoice" controls playsinline></audio>'
 html+='<small>Wzór</small>'+speechLine(d.e,d.en)+'<p class="sub">'+d.m+'</p></div>'
 if(text&&!ok){
  let j=0
  while(j<goal.length&&goal[j]===said[j])j++
  const target=goal[j],heard=said[j]
  if(target)html+='<div class="example">We wzorze <strong lang="en">'+escapeText(target)+'</strong>'+(heard?' · telefon usłyszał <b lang="en">'+escapeText(heard)+'</b>':'')+'</div>'
  html+='<p>Telefon mógł usłyszeć inaczej. Porównaj ze wzorem i zdecyduj, czy powtórzyć.</p>'
 }
 html+=button(ok?'Dalej':'Udało mi się','speechNext(true)',ok?'primary':'secondary')+button('Spróbuję ponownie','speakCard()',ok?'secondary':'primary')+button('Zostaw do powtórki','speechNext(false)','secondary')
 speechView(html,ok?guides[0].feedback[0].clip:null,d.en)
 if(blob){
  const voice=main.querySelector('#myVoice')
  localURL=URL.createObjectURL(blob);voice.src=localURL
  voice.onplay=()=>stop()
 }
}
function speechNext(done){
 const v=s.voice,item=v.items[v.pos]
 s.practice=(s.practice||[]).filter(x=>x.id!==item.id)
 if(!done)s.practice.push(item)
 else{
  v.done++
  if(v.mode===2)s.spoken=[...new Set([...(s.spoken||[]),item.id])]
 }
 if(++v.pos<v.items.length)return speakCard()
 const {mode,items,topic}=v
 delete s.voice
 window.previousSpeech={mode,items,topic}
 let html='<div class="tag">Koniec rundy</div><h1>'+v.done+' z '+items.length+' gotowe</h1><p>Do powtórki w tej rundzie · '+(items.length-v.done)+'</p>'
 if(mode<2)html+=button('Dalej · '+speechModes[mode+1],'launchSpeech(shuffle(previousSpeech.items),previousSpeech.mode+1,previousSpeech.topic)')
 html+=button('Nowa runda','beginSpeech(previousSpeech.mode,false,previousSpeech.topic)',mode===2?'primary':'secondary')+button('Wróć do wymowy','home(3)','secondary')
 speechView(html)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mic)cancelMic()})
window.addEventListener('pagehide',()=>{if(mic)cancelMic()})
home(r&&r.stage!=='end'?r.tab:0)
