'use strict';

// Starter dish catalog. Energy ranges and tags are supplied household estimates.
const categories = ["Dal & Kadhi","Dry Sabzi","Gravy & Paneer","Egg & Non-Veg","Rice & Khichdi","Roti & Paratha","Light / Quick"];
const dishes = [
  {"id":1,"name":"Dal Tadka","hi":"दाल तड़का","diet":"Veg","cat":0,"kcal":"~180–220 kcal","ing":["toor dal","onion","tomato","oil"],"tags":["high protein","comfort"]},
  {"id":2,"name":"Dal Fry","hi":"दाल फ्राई","diet":"Veg","cat":0,"kcal":"~200–240 kcal","ing":["toor dal","onion","tomato","ghee"],"tags":["comfort"]},
  {"id":3,"name":"Moong Dal","hi":"मूंग दाल","diet":"Veg","cat":0,"kcal":"~140–170 kcal","ing":["moong dal","tomato","ghee"],"tags":["light","high protein"]},
  {"id":4,"name":"Masoor Dal","hi":"मसूर दाल","diet":"Veg","cat":0,"kcal":"~150–180 kcal","ing":["masoor dal","onion","tomato","oil"],"tags":["light","quick"]},
  {"id":5,"name":"Rajma","hi":"राजमा","diet":"Veg","cat":0,"kcal":"~240–280 kcal","ing":["rajma","onion","tomato","oil"],"tags":["high protein","filling"]},
  {"id":6,"name":"Chole","hi":"छोले","diet":"Veg","cat":0,"kcal":"~260–300 kcal","ing":["chana","onion","tomato","oil"],"tags":["high protein","filling"]},
  {"id":7,"name":"Kadhi Pakora","hi":"कढ़ी पकोड़ा","diet":"Veg","cat":0,"kcal":"~220–270 kcal","ing":["curd","besan","onion","oil"],"tags":["comfort"]},
  {"id":8,"name":"Aloo Gobi","hi":"आलू गोभी","diet":"Veg","cat":1,"kcal":"~140–170 kcal","ing":["potato","cauliflower","oil"],"tags":["normal"]},
  {"id":9,"name":"Aloo Jeera","hi":"जीरा आलू","diet":"Veg","cat":1,"kcal":"~160–200 kcal","ing":["potato","oil"],"tags":["quick","comfort"]},
  {"id":10,"name":"Bhindi Masala","hi":"भिंडी मसाला","diet":"Veg","cat":1,"kcal":"~110–140 kcal","ing":["bhindi","onion","oil"],"tags":["light","low oil"]},
  {"id":11,"name":"Aloo Beans","hi":"आलू बीन्स","diet":"Veg","cat":1,"kcal":"~120–150 kcal","ing":["potato","beans","oil"],"tags":["light"]},
  {"id":12,"name":"Aloo Shimla Mirch","hi":"आलू शिमला मिर्च","diet":"Veg","cat":1,"kcal":"~130–160 kcal","ing":["potato","capsicum","oil"],"tags":["normal"]},
  {"id":13,"name":"Baingan Bharta","hi":"बैंगन भर्ता","diet":"Veg","cat":1,"kcal":"~110–140 kcal","ing":["brinjal","onion","tomato","oil"],"tags":["light","low oil"]},
  {"id":14,"name":"Cabbage Matar","hi":"पत्ता गोभी मटर","diet":"Veg","cat":1,"kcal":"~100–130 kcal","ing":["cabbage","peas","oil"],"tags":["light","low oil"]},
  {"id":15,"name":"Soya Chunks Sabzi","hi":"सोया चंक्स","diet":"Veg","cat":1,"kcal":"~170–210 kcal","ing":["soya","onion","tomato","oil"],"tags":["high protein","low oil"]},
  {"id":16,"name":"Palak Paneer","hi":"पालक पनीर","diet":"Veg","cat":2,"kcal":"~250–300 kcal","ing":["spinach","paneer","onion","tomato"],"tags":["high protein","light"]},
  {"id":17,"name":"Matar Paneer","hi":"मटर पनीर","diet":"Veg","cat":2,"kcal":"~270–320 kcal","ing":["paneer","peas","onion","tomato"],"tags":["high protein","filling"]},
  {"id":18,"name":"Paneer Bhurji","hi":"पनीर भुर्जी","diet":"Veg","cat":2,"kcal":"~280–330 kcal","ing":["paneer","onion","tomato","oil"],"tags":["high protein","quick"]},
  {"id":19,"name":"Kadai Paneer","hi":"कढ़ाई पनीर","diet":"Veg","cat":2,"kcal":"~290–340 kcal","ing":["paneer","capsicum","onion","tomato"],"tags":["high protein"]},
  {"id":20,"name":"Aloo Matar","hi":"आलू मटर","diet":"Veg","cat":2,"kcal":"~160–200 kcal","ing":["potato","peas","onion","tomato"],"tags":["comfort"]},
  {"id":21,"name":"Mix Veg","hi":"मिक्स वेज","diet":"Veg","cat":2,"kcal":"~140–180 kcal","ing":["potato","carrot","beans","peas"],"tags":["light","normal"]},
  {"id":22,"name":"Mushroom Masala","hi":"मशरूम मसाला","diet":"Veg","cat":2,"kcal":"~130–160 kcal","ing":["mushroom","onion","tomato","oil"],"tags":["light","low oil"]},
  {"id":23,"name":"Egg Curry","hi":"अंडा करी","diet":"Egg","cat":3,"kcal":"~240–290 kcal","ing":["eggs","onion","tomato","oil"],"tags":["high protein"]},
  {"id":24,"name":"Egg Bhurji","hi":"अंडा भुर्जी","diet":"Egg","cat":3,"kcal":"~210–250 kcal","ing":["eggs","onion","tomato","oil"],"tags":["high protein","quick"]},
  {"id":25,"name":"Chicken Curry","hi":"चिकन करी","diet":"Non-Veg","cat":3,"kcal":"~280–340 kcal","ing":["chicken","onion","tomato","oil"],"tags":["high protein","filling"]},
  {"id":26,"name":"Kadai Chicken","hi":"कढ़ाई चिकन","diet":"Non-Veg","cat":3,"kcal":"~300–360 kcal","ing":["chicken","capsicum","onion","tomato"],"tags":["high protein"]},
  {"id":27,"name":"Chicken Do Pyaza","hi":"चिकन दो प्याजा","diet":"Non-Veg","cat":3,"kcal":"~290–350 kcal","ing":["chicken","onion","curd","oil"],"tags":["high protein"]},
  {"id":28,"name":"Pepper Chicken","hi":"पेपर चिकन","diet":"Non-Veg","cat":3,"kcal":"~230–270 kcal","ing":["chicken","onion","oil"],"tags":["high protein","low oil"]},
  {"id":29,"name":"Fish Curry","hi":"मछली करी","diet":"Non-Veg","cat":3,"kcal":"~220–270 kcal","ing":["fish","onion","tomato","oil"],"tags":["high protein","light"]},
  {"id":30,"name":"Moong Dal Khichdi","hi":"मूंग दाल खिचड़ी","diet":"Veg","cat":4,"kcal":"~240–290 kcal","ing":["rice","moong dal","ghee"],"tags":["light","comfort"]},
  {"id":31,"name":"Palak Khichdi","hi":"पालक खिचड़ी","diet":"Veg","cat":4,"kcal":"~250–300 kcal","ing":["rice","moong dal","spinach"],"tags":["light","high protein"]},
  {"id":32,"name":"Veg Pulao","hi":"वेज पुलाव","diet":"Veg","cat":4,"kcal":"~280–330 kcal","ing":["rice","peas","carrot","onion"],"tags":["quick","filling"]},
  {"id":33,"name":"Jeera Rice","hi":"जीरा राइस","diet":"Veg","cat":4,"kcal":"~220–260 kcal","ing":["rice","ghee"],"tags":["quick","comfort"]},
  {"id":34,"name":"Egg Fried Rice","hi":"एग फ्राइड राइस","diet":"Egg","cat":4,"kcal":"~320–380 kcal","ing":["rice","eggs","onion","oil"],"tags":["quick","high protein"]},
  {"id":35,"name":"Chicken Pulao","hi":"चिकन पुलाव","diet":"Non-Veg","cat":4,"kcal":"~360–420 kcal","ing":["rice","chicken","onion","curd"],"tags":["high protein","filling"]},
  {"id":36,"name":"Curd Rice","hi":"दही चावल","diet":"Veg","cat":4,"kcal":"~210–250 kcal","ing":["rice","curd","oil"],"tags":["light","quick"]},
  {"id":37,"name":"Roti","hi":"रोटी","diet":"Veg","cat":5,"kcal":"~80–100 kcal","ing":["atta"],"tags":["normal"]},
  {"id":38,"name":"Aloo Paratha","hi":"आलू पराठा","diet":"Veg","cat":5,"kcal":"~240–290 kcal","ing":["atta","potato","oil"],"tags":["comfort","filling"]},
  {"id":39,"name":"Gobi Paratha","hi":"गोभी पराठा","diet":"Veg","cat":5,"kcal":"~210–250 kcal","ing":["atta","cauliflower","oil"],"tags":["filling"]},
  {"id":40,"name":"Paneer Paratha","hi":"पनीर पराठा","diet":"Veg","cat":5,"kcal":"~280–330 kcal","ing":["atta","paneer","oil"],"tags":["high protein","filling"]},
  {"id":41,"name":"Sattu Paratha","hi":"सत्तू पराठा","diet":"Veg","cat":5,"kcal":"~250–300 kcal","ing":["atta","sattu","onion","oil"],"tags":["high protein","filling"]},
  {"id":42,"name":"Besan Chilla","hi":"बेसन चीला","diet":"Veg","cat":6,"kcal":"~200–240 kcal","ing":["besan","onion","tomato","oil"],"tags":["high protein","light"]},
  {"id":43,"name":"Oats / Dalia Khichdi","hi":"दलिया खिचड़ी","diet":"Veg","cat":6,"kcal":"~210–250 kcal","ing":["dalia","moong dal","oil"],"tags":["light","low oil"]},
  {"id":44,"name":"Poha","hi":"पोहा","diet":"Veg","cat":6,"kcal":"~220–260 kcal","ing":["poha","onion","potato","oil"],"tags":["light","quick"]},
  {"id":45,"name":"Upma","hi":"उपमा","diet":"Veg","cat":6,"kcal":"~210–250 kcal","ing":["suji","onion","oil"],"tags":["light","quick"]},
  {"id":46,"name":"Sprouts Chaat / Salad","hi":"स्प्राउट्स चाट","diet":"Veg","cat":6,"kcal":"~140–180 kcal","ing":["sprouts","onion","tomato"],"tags":["high protein","low oil"]}
];

// Dinner planner
const el=id=>document.getElementById(id);
const icon=name=>'<svg class="ic" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const day=()=>new Date().toDateString();
const mobile=matchMedia('(max-width:860px)');
const key='aaj-kya.v2';
const sides=[{id:47,cat:8,name:'Dahi',hi:'दही',diet:'Veg',tags:[],ing:['curd']},{id:48,cat:8,name:'Chawal',hi:'चावल',diet:'Veg',tags:[],ing:['rice']}];
const combinations=[
 [1,33],[18,37],[31,47],[5,48],[10,37],[16,37],[6,33],[8,37],[30,47],[3,48],[19,37],[32,47],
 [11,37],[17,33],[4,48],[13,37],[7,48],[14,37],[22,37],[38,47],[2,33],[15,37],[42,47],[21,37],[40,47]
];
const featured=[1,5,16,18,7,3,10,8];
const catalogOrder=[...featured.map(id=>dishes[id-1]),...dishes.filter(d=>!featured.includes(d.id))];
const defaults={date:day(), home:'Our flat',names:['Me','Roommate'],absent:[],guests:0,lang:'en',saved:[],custom:[],recent:[],last:null,
  menu:{items:[],rotis:0,manual:false,notes:'',oil:false,chilli:false},goal:'all',shown:[0,1,2],start:0};
let data;
try{data=JSON.parse(localStorage.getItem(key))}catch{}
if(!Array.isArray(data?.menu?.items)||!Array.isArray(data?.names)) data=structuredClone(defaults);
// Retire an untouched draft saved by the old first-run screen. Preserve custom menus.
if(!data.emptyStart&&data.menu.items.join(',')==='1,33'&&!data.menu.manual&&!data.menu.rotis&&
   !data.menu.notes&&!data.menu.oil&&!data.menu.chilli&&!data.last&&!data.recent?.length&&
   !data.saved?.length&&!data.custom?.length&&!data.guests&&!data.absent?.length&&
   data.home===defaults.home&&data.names.join()===defaults.names.join()&&data.shown?.join()==='0,1,2'){
  data.menu.items=[];
}
data.emptyStart=true;
const solo=data;
let menu=data.menu;
const room=window.DinnerRoom;
let view='today', diet='All', cat=-1, recState='idle', recording=null, audioURL, recorder, timer, take=0, toastTimer;
const status=msg=>el('status').textContent=msg;
function toast(msg){
  clearTimeout(toastTimer);
  el('toast').textContent=msg;
  toastTimer=setTimeout(()=>el('toast').textContent='',2400);
}
function persist(){
  try{
    if(room.active) room.localSave();
    else localStorage.setItem(key,JSON.stringify(solo));
  }
  catch{status('Browser storage is unavailable. Changes will clear when you reload.')}
}
const allFoods=()=>[...dishes,...data.custom];
const lookup=id=>dishes[id-1]||sides.find(d=>d.id===id)||data.custom.find(d=>d.id===id);
const selected=id=>room.active?room.voted(id):id===37?menu.rotis>0:menu.items.includes(id);
const headcount=()=>room.active?room.state.result.people:data.names.filter(n=>!data.absent.includes(n)).length+data.guests;
const menuIds=()=>menu.rotis?[...menu.items,37]:[...menu.items];
function photo(id){
  if(id>48)return '<span class="photo custom" aria-hidden="true">'+icon('bowl')+'</span>';
  const idx=id-1, atlas=Math.floor(idx/12), x=idx%4, y=Math.floor((idx%12)/4);
  return '<span aria-hidden="true" class="photo" style="--img:url(photos/food-'+atlas+'.webp);--pos:'+(x/3*100)+'% '+(y*50)+'%"></span>';
}
function tags(food){
  return '<span class="tags">'+food.tags.map(t=>{
    const cls=['comfort','filling','quick'].includes(t)?'warm':['normal','low oil'].includes(t)?'neutral':'';
    return '<span class="tag '+cls+'">'+esc(t==='normal'?'Everyday':cap(t))+'</span>';
  }).join('')+'</span>';
}
function humanList(list,hi){
  if(list.length<2) return list.join('');
  return list.slice(0,-1).join(', ')+(hi?' और ':' aur ')+list.at(-1);
}
function message(){
  if(room.active && (room.state.result.reason==='empty'||!room.ready))return '';
  const hi=data.lang==='hi',count=headcount();
  if(!count) return hi?'दीदी, आज रात खाना नहीं बनाना है। धन्यवाद!':'Didi, aaj raat khana nahi banana hai. Thank you!';
  const names=menu.items.map(lookup).filter(Boolean).map(d=>hi&&d.hi?d.hi:d.name);
  if(menu.rotis)names.push(menu.rotis+(hi?(menu.rotis===1?' रोटी':' रोटियाँ'):' roti'));
  if(!names.length)return '';
  const r=room.active?room.state.result:null;
  const items=humanList(names,hi);
  const low=humanList([menu.oil&&(hi?'तेल':'Tel'),menu.chilli&&(hi?'मिर्च':menu.oil?'mirch':'Mirch')].filter(Boolean),hi);
  const text=hi?'दीदी, आज रात '+count+(count===1?' व्यक्ति':' लोगों')+' के लिए '+items+' बना दीजिए।'
    :'Didi, aaj raat '+count+(count===1?' person':' logon')+' ke liye '+items+' bana dijiye.';
  let request=text;
  if(r?.separate && r.extraMain){
    const main=lookup(r.main),veg=lookup(r.extraMain),regular=count-r.separate;
    const side=menu.items.find(id=>id!==r.main&&id!==r.extraMain);
    const sideText=side?(hi?lookup(side).hi:lookup(side).name):menu.rotis?menu.rotis+(hi?(menu.rotis===1?' रोटी':' रोटियाँ'):' roti'):'';
    request=hi
      ? 'दीदी, आज रात '+count+' लोगों के लिए खाना बना दीजिए।\n'+main.hi+' '+regular+' के लिए और '+veg.hi+' '+r.separate+' के लिए अलग से शाकाहारी बना दीजिए।'+(sideText?'\nसाथ में '+sideText+' बना दीजिए।':'')
      : 'Didi, aaj raat '+count+' logon ke liye khana bana dijiye.\n'+main.name+' '+regular+' ke liye aur '+veg.name+' '+r.separate+' ke liye alag se veg bana dijiye.'+(sideText?'\nSaath mein '+sideText+' bana dijiye.':'');
  }
  return [request,low?low+(hi?' थोड़ा कम रखिएगा।':' thoda kam rakhiyega.'):'',menu.notes.trim()].filter(Boolean).join('\n');
}
function remember(){
  if(room.active)return;
  if(!headcount()||!message())return;
  data.last={items:[...menu.items],rotis:menu.rotis};
  persist();renderButtons();
}
function nextIdeas(first=false){
  const eligible=combinations.map((_,idx)=>idx).filter(idx=>data.goal==='all'||lookup(combinations[idx][0]).tags.includes(data.goal));
  if(data.goal==='high protein')eligible.push(...eligible.splice(0,3));
  const past=idx=>data.recent.includes(combinations[idx].join('|'));
  const order=eligible.filter(n=>!past(n)).concat(eligible.filter(past));
  const start=first?0:(data.start+3)%order.length;
  data.start=start;
  data.shown=order.slice(start).concat(order.slice(0,start)).slice(0,3);
}
function choose(idx){
  const pair=combinations[idx];
  menu.items=pair.filter(id=>id!==37);
  menu.rotis=pair.includes(37)?Math.max(1,headcount())*2:0;
  menu.manual=false;
}
function adjustForCount(){
  if(!menu.manual && menu.rotis>0) menu.rotis=Math.max(1,headcount())*2;
}
function toggle(id){
  if(room.active)return room.vote([id]);
  if(!headcount()&&!selected(id)){changeView('today');toast('Select someone who’s eating first.');return}
  const was=selected(id);
  if(id===37){menu.rotis=was?0:Math.max(1,headcount())*2;menu.manual=false}
  else if(was)menu.items=menu.items.filter(n=>n!==id);
  else menu.items.push(id);
  render();
  if(view!=='today'&&!el('tray').open)toast(lookup(id).name+(was?' removed':' added to dinner'));
}
function renderPeople(){
  if(room.active)return room.people();
  el('homeName').textContent=data.home;
  el('count').textContent=headcount()?headcount()+' of '+(data.names.length+data.guests):'No dinner tonight';
  for(const target of ['goals','ideas','shuffle','editMenu'])el(target).hidden=!headcount();
  document.querySelector('.ideasHead h2').textContent=headcount()?'Dinner ideas':'No one’s eating tonight';
  el('skipNote').hidden=!!headcount();
  document.querySelector('.under').hidden=!headcount();
  el('people').innerHTML=data.names.map((n,k)=>
   '<button data-person="'+k+'" aria-pressed="'+!data.absent.includes(n)+'"><span class="dot">'+icon('check')+'</span>'+esc(n)+'</button>'
  ).join('')+'<button class="guests" data-open="house">'+icon('plus')+(data.guests?data.guests+(data.guests===1?' guest':' guests'):'Guest')+'</button>';
}
function renderIdeas(){
  document.querySelectorAll('[data-goal]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.goal===data.goal));
  el('ideas').innerHTML=data.shown.map(index=>{
    const pair=combinations[index],a=lookup(pair[0]),b=lookup(pair[1]);
    const active=(room.active||menuIds().length===pair.length)&&pair.every(selected);
    return '<button class="combo" data-combo="'+index+'" aria-pressed="'+active+'">'+photo(a.id)+
    '<span><span class="comboTitle">'+a.name+' &amp; '+b.name+'</span><span class="hindi" lang="hi">'+a.hi+' और '+b.hi+'</span>'+tags(a)+'</span>'+
    '<span class="dot">'+icon('check')+'</span></button>';
  }).join('');
}
function renderPlate(){
  const picked=headcount()?menuIds():[];
  for(const btn of document.querySelectorAll('button.review')){
    const voting=room.active&&!room.state.locked;
    const caption=voting?room.progress():picked.length?'Review ('+picked.length+')':'Review';
    btn.querySelector('.reviewText').textContent=caption;
    btn.classList.toggle('polling',voting);
    let thumbs=btn.querySelector('.reviewThumbs');
    if(!thumbs){
      thumbs=document.createElement('span');
      thumbs.className='reviewThumbs';
      btn.prepend(thumbs);
    }
    thumbs.innerHTML=picked.slice(0,voting?1:2).map(photo).join('');
    btn.setAttribute('aria-label','Review menu · '+caption+(picked.length?' · '+picked.map(id=>lookup(id)?.name).join(', '):''));
  }
  if(room.active)room.plate();else{
  el('plateState').hidden=Boolean(picked.length)||!headcount();
  el('plateState').textContent='Choose a dinner idea or add a dish to start your menu.';
  el('plate').innerHTML=!headcount()?'<button class="link" data-view="today">Everyone is skipping · Change</button>':
    menuIds().map(id=>'<button class="item pictured" aria-label="Remove '+esc(lookup(id).name)+'" data-toggle="'+id+'">'+photo(id)+esc(lookup(id).name)+icon('close')+'</button>').join('');
  if(el('tray').open&&headcount())el('plate').insertAdjacentHTML('beforeend','<button class="link" data-view="dishes">'+icon('plus')+'Add dish</button>');
  if(headcount()&&menuIds().length)el('plate').insertAdjacentHTML('beforeend','<button class="clear" data-clear>Clear</button>');
  document.querySelector('.roti').hidden=!headcount();
  }
  el('rotis').value=menu.rotis;
  el('fewer').disabled=!menu.rotis||(room.active&&menu.rotis===1);
  el('more').disabled=menu.rotis>=60;
  const ready=!room.active||room.ready;
  el('instructions').hidden=(!headcount()||!picked.length||!ready)&&!recording&&recState==='idle';
  el('privateNote').hidden=!room.active||el('instructions').hidden;
  for(const id of ['oil','chilli'])el(id).setAttribute('aria-pressed',menu[id]);
  for(const id of ['en','hi'])el(id).setAttribute('aria-pressed',data.lang===id);
  if(el('notes').value!==menu.notes) el('notes').value=menu.notes;
  renderButtons();
}
function canShareAudio(){
  if(!recording||!navigator.share||!navigator.canShare||!headcount())return false;
  try{return navigator.canShare({files:[recording]})}catch{return false}
}
function renderButtons(){
  const text=message(),busy=recState!=='idle',canShare=canShareAudio(),ok=!room.active||room.canSend();
  const wa=el('whatsapp');
  el('sendTools').hidden=!text;
  el('message').textContent=text||(room.active?room.pendingMessage():'Choose a dish or add rotis to prepare the message.');
  el('message').lang=text&&data.lang==='hi'?'hi':'en-IN';
  el('copy').disabled=!text||!ok;
  el('repeat').hidden=room.active||!data.last||(menu.rotis===data.last.rotis && menu.items.join('|')===data.last.items.join('|'));
  if(text&&!busy&&ok)wa.href='https://wa.me/?text='+encodeURIComponent(text);
  else wa.removeAttribute('href');
  wa.setAttribute('aria-disabled',String(!text||busy||!ok));
  el('waText').textContent=recording?'Open text only in WhatsApp':'Open in WhatsApp';
  wa.classList.toggle('secondary',canShare);
  el('share').hidden=!canShare;
  el('share').disabled=!text||busy||!ok;
  el('clip').hidden=!recording;
  el('record').hidden=!!recording;
  el('record').disabled=busy&&recState!=='live';
  el('record').classList.toggle('live',recState==='live');
  el('micText').textContent={idle:'Record voice note',pending:'Waiting for mic…',live:'Stop recording',saving:'Preparing audio…'}[recState];
  if(!busy)el('timer').textContent='30s max';
  el('tip').textContent=busy?'Finish recording before opening WhatsApp.':
    !ok?room.pendingMessage():!text?'':!headcount()?'This tells Didi to skip dinner.':
    !recording?'Choose the chat and tap send.':
    canShare?'Select WhatsApp and check that both text and audio appear.':'Save the audio file to attach it in WhatsApp.';
}
function rememberFocus(){
  const origin=document.activeElement;
  if(!origin?.matches('button'))return ()=>{};
  const field=['combo','toggle','person','save','detail','room'].find(k=>origin.dataset[k]!=null);
  if(!field)return ()=>{};
  const container=origin.closest('#ballot,#plate,#cards,#people,#ideas,dialog')||document;
  return ()=>{
    if(origin.isConnected||!container.isConnected)return;
    const dest=container.querySelector('[data-'+field+'="'+CSS.escape(origin.dataset[field])+'"]');
    if(dest)dest.focus({preventScroll:true});
  };
}
function render(){
  const restore=rememberFocus();
  el('date').textContent=new Date(room.active?room.state.now:Date.now()).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',...(room.active?{timeZone:'Asia/Kolkata'}:{})});
  renderPeople();
  renderIdeas();
  renderPlate();
  if(view!=='today')renderCatalog();
  persist();restore();
}
function favorite(id){
  const saved=data.saved.includes(id);
  return '<button class="heart" data-save="'+id+'" aria-pressed="'+saved+'" aria-label="Save '+esc(lookup(id).name)+'">'+icon('heart')+'</button>';
}
function dishButton(id,large=false){
  if(room.active)return room.voteButton(id,large);
  const active=selected(id);
  return '<button class="'+(large?'primary wide':'toggle')+'" data-toggle="'+id+'" aria-label="'+(active?'Remove ':'Add ')+esc(lookup(id).name)+'" aria-pressed="'+active+'">'+icon(active?'check':'plus')+(active?(large?'Remove from menu':'Added'):(large?'Add to dinner':'Add'))+'</button>';
}
function dishCard(d){
  const name=esc(d.name),dietClass=d.diet==='Veg'?'':d.diet==='Egg'?'egg':'non';
  return '<article class="food '+(selected(d.id)?'chosen':'')+'"><button class="openInfo" aria-label="Details for '+name+'" data-detail="'+d.id+'">'+photo(d.id)+
   '<span class="cardText"><span class="name"><small role="img" aria-label="'+d.diet+'" class="'+dietClass+'"></small>'+name+'</span>'+
   '<span class="hindi" lang="hi">'+esc(d.hi||'')+'</span>'+tags(d)+'</span></button>'+favorite(d.id)+
   '<div class="cardFoot"><span>'+esc(d.kcal||d.diet)+'</span>'+dishButton(d.id)+'</div></article>';
}
function renderCatalog(){
  const restore=rememberFocus();
  const saved=view==='saved',q=el('query').value.trim().toLocaleLowerCase();
  const source=saved?data.saved.map(lookup).filter(Boolean):[...catalogOrder,...(room.active?sides:[]),...data.custom];
  const result=source.filter(d=>(cat===-1||cat===d.cat||(room.active&&cat===7&&[33,37,47,48].includes(d.id)))&&(diet==='All'||diet===d.diet)&&
    [d.name,d.hi,...d.ing,...d.tags,d.id===37?'chapati phulka':''].some(x=>x.toLocaleLowerCase().includes(q)));
  el('libraryTitle').textContent=saved?'Saved dishes':'Explore dishes';
  document.querySelectorAll('[data-diet]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.diet===diet));
  const cats=[...categories];
  if(room.active)cats.push('Sides');else if(data.custom.length)cats.push('My dishes');
  const info=el('catalogNote');
  info.hidden=room.active?room.state.locked:!!headcount();
  info.textContent=room.active?'Your diet · '+room.preference()+'. Change it in household settings.':'Choose who’s eating on Today before adding a dish.';
  if(el('categories').children.length!==cats.length+1){
    el('categories').innerHTML=['All dishes',...cats].map((name,k)=>'<button data-cat="'+(k-1)+'">'+esc(name)+'</button>').join('');
    updateScrollHint();
  }
  document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.cat)===cat));
  const title=q?'Search results':cat!==-1?cats[cat]:diet!=='All'?diet+' dishes':saved?'Favourites':'All dishes';
  el('resultLabel').innerHTML=esc(title)+' <span>('+result.length+')</span>';
  el('cards').innerHTML=result.map(dishCard).join('');restore();
  el('reset').hidden=!q&&diet==='All'&&cat===-1;
  el('empty').hidden=!!result.length;
  if(!result.length){
    el('empty').innerHTML=!source.length?icon('heart')+'<h2>Your favourites go here</h2><p>Tap the heart on any dish to save it here.</p><button class="primary" data-view="dishes">Explore dishes '+icon('right')+'</button>':
      icon('search')+'<h2>No dishes found</h2><p>Try a different ingredient or clear your filters.</p><button class="primary" data-reset>Clear filters</button>';
  }
}
function showInfo(id,confirm=false){
  const d=lookup(id);
  const serving=[23,24].includes(id)?'2 eggs':d.cat===5?'1 piece':id===42?'2 pieces':'a home-style serving';
  el('details').innerHTML=photo(id)+'<button data-close class="icon" aria-label="Close details">'+icon('close')+'</button>'+
   '<div class="infoBody"><h2 id="infoTitle">'+esc(d.name)+'</h2><span class="hindi" lang="hi">'+esc(d.hi)+'</span>'+tags(d)+
   '<div class="detailLine"><strong>'+esc(d.diet)+'</strong>'+esc(d.cat===8?'Sides':categories[d.cat]||'My dishes')+'</div>'+
   (d.ing.length?'<p>Key ingredients include '+esc(humanList(d.ing,false).replace(' aur ',' and '))+'.</p>':'')+
   (d.kcal?'<p>'+esc(d.kcal)+' for '+serving+'. This estimate varies by recipe and portion.</p>':'')+
   dishButton(id,true)+(d.cat===7?'<button class="link wide" data-delete="'+id+'" data-confirm="'+confirm+'">'+(confirm?'Confirm deletion':'Delete custom dish')+'</button>':'')+'</div>';
  if(!el('info').open)el('info').showModal();
}
function resetFilters(){
  diet='All';cat=-1;el('query').value='';
  el('categories').scrollLeft=0;
  renderCatalog();
}
// A single menu and recorder move between the large screen sidebar and phone review sheet.
function positionPanels(){
  const open=el('tray').open;
  const root=open?el('tray'):el('side');
  if(el('menu').parentElement!==root)root.append(el('menu'));
  const separate=!open&&mobile.matches;
  if(separate&&el('instructions').parentElement!==el('noteSlot'))el('noteSlot').append(el('instructions'));
  if(!separate&&el('instructions').parentElement!==el('menu'))el('noteAnchor').before(el('instructions'));
  renderPlate();
}
function closeModal(modal){
  if(!modal?.open)return;
  modal.close();
  if(modal===el('tray'))positionPanels();
}
function changeView(next){
  closeModal(document.querySelector('dialog[open]'));
  view=next;
  const home=view==='today';
  document.body.classList.toggle('browsing',!home);
  el('today').hidden=!home;
  el('explore').hidden=home;
  if(!home)resetFilters();
  document.querySelectorAll('nav [data-view]').forEach(b=>{
    if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  });
  document.title='Aaj kya? · '+(home?'Today’s dinner':el('libraryTitle').textContent);
  positionPanels();
  window.scrollTo(0,0);
}
function showModal(id){
  if(room.active&&id==='house')return room.manage();
  if(room.active&&id==='tray')room.refresh();
  if(id==='house'){
    el('houseName').value=data.home;el('names').value=data.names.join(', ');updateGuests(data.guests);
  }
  if(id==='custom')el('customForm').reset();
  if(id==='tray')el('tray').append(el('menu'));
  el(id).showModal();
  if(id==='tray')positionPanels();
  el(id).scrollTop=0;
}
function updateGuests(val){
  el('guests').value=Math.min(12,Math.max(0,val));
  el('guestDown').disabled=Number(el('guests').value)<=0;
  el('guestUp').disabled=Number(el('guests').value)>=12;
}
el('guestUp').onclick=()=>updateGuests(+el('guests').value+1);
el('guestDown').onclick=()=>updateGuests(+el('guests').value-1);
el('houseForm').onsubmit=e=>{
  e.preventDefault();
  const names=Array.from(new Set(el('names').value.split(',').map(n=>n.trim()).filter(Boolean)));
  const ok=validate(el('names'),names.length>=1&&names.length<=12,'Enter 1 to 12 names, separated by commas.');
  if(!ok||!validate(el('houseName'),el('houseName').value.trim(),'Enter a home name.'))return;
  data.home=el('houseName').value.trim();
  data.names=names;
  data.absent=data.absent.filter(n=>names.includes(n));
  data.guests=Number(el('guests').value);
  adjustForCount();
  closeModal(el('house'));
  render();
};
function validate(input,ok,msg){
  input.setCustomValidity(ok?'':msg);
  input.oninput=()=>input.setCustomValidity('');
  return input.reportValidity();
}
el('customForm').onsubmit=e=>{
  e.preventDefault();
  const name=el('newDish').value.trim().replace(/\s+/g,' ');
  if(!validate(el('newDish'),name,'Enter a dish name.'))return;
  let dish=allFoods().find(d=>d.name.toLowerCase()===name.toLowerCase()||d.hi===name);
  if(!dish){
    dish={id:Math.max(48,...data.custom.map(d=>d.id))+1,cat:7,hi:el('newHindi').value.trim(),diet:el('newDiet').value,name,tags:['homemade'],ing:[]};
    data.custom.push(dish);
  }
  closeModal(el('custom'));
  if(!headcount())toast('Dish saved. Choose who’s eating before adding it.');
  else if(!selected(dish.id))toggle(dish.id);else toast('Already on the menu');
  changeView('dishes');
  if(dish.cat===7){cat=7;renderCatalog();el('categories').scrollLeft=el('categories').scrollWidth}
};
el('query').oninput=renderCatalog;
function updateScrollHint(){
  const c=el('categories');
  el('moreCats').hidden=c.scrollLeft+c.clientWidth>=c.scrollWidth-4;
}
el('categories').addEventListener('scroll',updateScrollHint);
el('categories').addEventListener('focusin',e=>{
  const shelf=el('categories'),area=shelf.getBoundingClientRect(),b=e.target.getBoundingClientRect();
  const end=area.right-6;
  if(b.right>end)shelf.scrollLeft+=b.right-end;
  if(b.left<area.left+6)shelf.scrollLeft-=area.left+6-b.left;
});
window.addEventListener('resize',updateScrollHint);
el('moreCats').onclick=()=>el('categories').scrollBy({left:el('categories').clientWidth*.72,behavior:'smooth'});
el('reset').onclick=resetFilters;
el('shuffle').onclick=()=>{nextIdeas();render()};
el('repeat').onclick=()=>{menu.items=[...data.last.items];menu.rotis=data.last.rotis;menu.manual=true;render()};
for(const id of ['fewer','more'])el(id).onclick=()=>{menu.rotis+=id==='more'?1:-1;menu.manual=true;render()};
for(const id of ['oil','chilli'])el(id).onclick=()=>{menu[id]=!menu[id];renderPlate();persist()};
for(const id of ['en','hi'])el(id).onclick=()=>{data.lang=id;renderPlate();persist()};
el('notes').oninput=()=>{menu.notes=el('notes').value;renderButtons();persist()};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const x=b.dataset;
  if(x.view)return changeView(x.view);
  if(x.open)return showModal(x.open);
  if('close' in x)return closeModal(b.closest('dialog'));
  if('reset' in x)return resetFilters();
  if('clear' in x){
    menu.items=[];menu.rotis=0;menu.manual=false;
    render();return;
  }
  if(x.diet){
    diet=x.diet;cat=-1;el('categories').scrollLeft=0;renderCatalog();return;
  }
  if(x.cat){
    cat=Number(x.cat);renderCatalog();
    b.scrollIntoView({inline:'nearest',block:'nearest'});return;
  }
  if(x.detail)return showInfo(+x.detail);
  if(x.goal){
    if(data.goal===x.goal)return;
    data.goal=x.goal;
    nextIdeas(true);
    render();return;
  }
  if(x.combo){if(room.active)return room.vote(combinations[+x.combo]);choose(+x.combo);render();return}
  if(x.person){
    const name=data.names[+x.person];
    if(data.absent.includes(name))data.absent=data.absent.filter(n=>n!==name);
    else data.absent.push(name);
    adjustForCount();render();return;
  }
  if(x.toggle){
    closeModal(el('info'));
    toggle(+x.toggle);return;
  }
  if(x.save){
    const id=+x.save;
    if(data.saved.includes(id))data.saved=data.saved.filter(n=>n!==id);
    else data.saved.unshift(id);
    persist();renderCatalog();return;
  }
  if(x.delete){
    const id=+x.delete;
    if(x.confirm!=='true')return showInfo(id,true);
    data.custom=data.custom.filter(d=>d.id!==id);
    data.saved=data.saved.filter(n=>n!==id);
    menu.items=menu.items.filter(n=>n!==id);
    if(data.last?.items.includes(id))data.last=null;
    closeModal(el('info'));
    if(!data.custom.length&&cat===7)cat=-1;
    render();
  }
});
for(const modal of document.querySelectorAll('dialog')){
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal(modal);
  });
}
el('tray').addEventListener('close',positionPanels);
mobile.addEventListener('change',positionPanels);
el('copy').onclick=async()=>{
  if(refreshDay()||!message()||(room.active&&!room.canSend()))return;
  if(room.active&&!await room.verifyMenu())return;
  let copied=false;
  try{await navigator.clipboard.writeText(message());copied=true}
  catch{
    const sel=window.getSelection();
    sel.selectAllChildren(el('message'));
    try{copied=document.execCommand('copy')}catch{}
    if(copied)sel.removeAllRanges();
  }
  if(copied){
    remember();el('copy').innerHTML=icon('check');el('tip').textContent='Message copied.';
    setTimeout(()=>{el('copy').innerHTML=icon('copy');renderButtons()},2000);
  }else el('tip').textContent='Select the message and use Copy on your device.';
};
el('whatsapp').onclick=async e=>{
  if(refreshDay()||!message()||recState!=='idle'){e.preventDefault();return}
  if(!room.active){remember();return}
  e.preventDefault();
  const link=el('whatsapp').getAttribute('href');
  if(link&&await room.verifyMenu()&&el('whatsapp').getAttribute('href')===link)location.assign(link);
};
function refreshDay(){
  if(room.active)return room.rollover();
  if(data.date===day())return false;
  discard();
  if(headcount()&&menuIds().length){
    remember();
    data.recent=[menuIds().join('|'),...data.recent].slice(0,3);
  }
  data.absent=[];data.guests=0;data.date=day();
  menu.notes='';menu.oil=menu.chilli=false;
  nextIdeas();menu.items=[];menu.rotis=0;menu.manual=false;render();
  toast('New day. Choose tonight’s dinner.');
  return true;
}
function start(){
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(recState==='live')stopMic();
      if(recState==='pending')discard();
    }else refreshDay();
  });
  window.addEventListener('pagehide',()=>{if(recState!=='idle')discard()});
  window.addEventListener('pageshow',refreshDay);
  setInterval(refreshDay,30000);
  if(!refreshDay())render();
  changeView('today');
  room.init();
  if(['https:','http:'].includes(location.protocol)){
    if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }
}

// Keep native AAC if available. Convert other microphone formats locally for sharing.
async function prepareFile(blob){
  const type=blob.type.split(';')[0].toLowerCase();
  if(type==='audio/mp4' || type==='audio/x-m4a'){
    return new File([blob],'dinner.m4a',{type:'audio/mp4'});
  }
  try {
    const ctx=new OfflineAudioContext(1,1,24000);
    const decoded=await ctx.decodeAudioData(await blob.arrayBuffer());
    const input=decoded.getChannelData(0);
    const size=Math.min(input.length,30*decoded.sampleRate);
    const encoder=new lamejs.Mp3Encoder(1,decoded.sampleRate,64);
    const frames=[];
    for(let offset=0;offset<size;offset+=1152){
      const block=new Int16Array(Math.min(1152,size-offset));
      for(let i=0;i<block.length;i++) block[i]=Math.round(32767*Math.max(-1,Math.min(1,input[offset+i])));
      const frame=encoder.encodeBuffer(block);
      if(frame.length) frames.push(frame);
    }
    frames.push(encoder.flush());
    return new File(frames,'dinner.mp3',{type:'audio/mpeg'});
  } catch {
    const ext={'audio/ogg':'ogg','audio/mpeg':'mp3','audio/wav':'wav'}[type] || 'webm';
    return new File([blob],'dinner.'+ext,{type:type || 'audio/webm'});
  }
}
function stopMic(){
  clearInterval(timer);
  if(recorder?.state==='recording'){
    recState='saving';
    el('timer').textContent='';
    renderButtons();
    recorder.stop();
    recorder.stream.getTracks().forEach(t=>t.stop());
  }
}
function discard(){
  take++;
  stopMic();
  recState='idle';
  recorder=null;
  el('player').pause();
  el('player').removeAttribute('src');
  el('player').load();
  el('save').removeAttribute('href');
  if(audioURL) URL.revokeObjectURL(audioURL);
  recording=null;
  audioURL=null;
  status('');
  renderButtons();
}
el('remove').onclick = discard;
el('record').onclick = async () => {
  if(recState==='live') return stopMic();
  if(refreshDay()) return;
  if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder){
    status('Recording needs a supported browser on HTTPS or localhost. You can also use the WhatsApp mic.');
    return;
  }
  const current=++take;
  let stream;
  recState='pending';
  el('timer').textContent='';
  status('');
  renderButtons();
  try {
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const release=()=>stream.getTracks().forEach(t=>t.stop());
    if(take!==current){ release(); return }
    const mimeType=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm;codecs=opus','audio/ogg;codecs=opus']
      .find(t=>MediaRecorder.isTypeSupported?.(t));
    const mic=recorder=new MediaRecorder(stream,mimeType?{mimeType}:{});
    const chunks=[];
    mic.ondataavailable = e => { if(e.data.size) chunks.push(e.data) };
    mic.onerror = () => {
      release();
      if(current!==take) return;
      discard();
      status('Recording interrupted. Try again or use the mic in WhatsApp.');
    };
    mic.onstop = async () => {
      release();
      if(current!==take) return;
      clearInterval(timer);
      recState='saving';
      renderButtons();
      try {
        if(!chunks.length) throw new Error('empty');
        const blob=new Blob(chunks,{type:chunks[0].type || mic.mimeType});
        const file=await prepareFile(blob);
        if(current!==take) return;
        if(!file.size) throw new Error('empty');
        recording=file;
        audioURL=URL.createObjectURL(file);
        el('player').src=audioURL;
        el('save').href=audioURL;
        el('save').download=file.name;
      } catch {
        status('No audio captured. Try recording again.');
      } finally {
        if(current===take){
          recState='idle';
          recorder=null;
          renderButtons();
        }
      }
    };
    mic.start();
    const started=performance.now();
    el('timer').textContent='0 / 30s';
    recState='live';
    renderButtons();
    timer=setInterval(()=>{
      const elapsed= Math.floor((performance.now()-started)/1000);
      el('timer').textContent=elapsed+' / 30s';
      if(elapsed>=30) stopMic();
    },100);
  } catch {
    stream?.getTracks().forEach(t=>t.stop());
    if(current!==take) return;
    recState='idle';
    renderButtons();
    status('Microphone unavailable. Check permission or record a voice note directly in WhatsApp.');
  }
};
el('share').onclick=async () => {
  if(refreshDay() || !recording || !message() || (room.active&&!room.canSend())) return;
  if(room.active&&(!await room.verifyMenu()||!recording))return;
  try {
    await navigator.share({files:[recording], text:message()});
    remember();
    status('Check the chat for both audio and text. You can send the menu separately.');
  } catch(e){
    if(e.name!=='AbortError') status('Couldn’t share both together. Use Save audio and send the menu separately.');
  }
};

start();
