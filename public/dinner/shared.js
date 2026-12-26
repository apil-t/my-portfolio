'use strict';
// Private membership in this browser. Access keys and join links never go in API URLs.
window.DinnerRoom=(()=>{
  const endpoint=location.origin==='http://127.0.0.1:4188'?
    'http://127.0.0.1:8789/v1':'https://aaj-kya-households.roamly-app.workers.dev/v1';
  const authKey='dinner.membership.v1';
  const base=new URL('./',location.href).href;
  const session=()=>{
    try{return JSON.parse(localStorage.getItem(authKey))}catch{return null}
  };
  let credentials=null, state=null, offset=0, updated=0, healthy=false, sending=false, loading=false;
  let invite='',link='',lastRendered='',lastAttempt=0,dayChanging=false;
  const mine=()=>state.members.find(m=>m.id===state.me);
  const preference=()=>mine().diet||'Veg';
  const allowed=id=>preference()==='Non-Veg'||lookup(id).diet==='Veg'||(preference()==='Egg'&&lookup(id).diet==='Egg');
  function pendingRoommates(){
    if(!isCurrent()||!owner()||state.locked)return [];
    const left=state.deadline-now();
    if(left<=0||left>30*60000)return [];
    const voters=new Set(state.choices.flatMap(c=>c.voters));
    return state.members.filter(m=>m.eating&&m.id!==state.me&&!voters.has(m.id));
  }
  function reminderText(pending){
    const names=new Intl.ListFormat('en-IN').format(pending.map(m=>m.name));
    return 'Hey '+names+', please vote for dinner by '+closeAt(state.deadline)+' IST or mark yourself as skipping.\n'+base;
  }
  function updateActions(){
    const pending=pendingRoommates(),n=pending.length;
    el('remindRoom').hidden=!n;
    el('reopenRoom').hidden=!isCurrent()||!owner()||!state.locked;
    const label=el('remindRoom').querySelector('span');
    const text='Remind '+n+' roommate'+(n===1?'':'s')+' on WhatsApp';
    if(n&&label.textContent!==text)label.textContent=text;
    if(!el('sharing').open||!el('reminderMessage'))return;
    const preview=el('reminderMessage'),send=el('openReminder');
    const draft=n?reminderText(pending):!isCurrent()?'Reconnect to check the latest votes.':
      state.locked||now()>=state.deadline?'Voting has closed.':
      state.deadline-now()>30*60000?'Reminders open 30 minutes before the cutoff.':'Everyone else has voted or is skipping.';
    if(preview.textContent!==draft)preview.textContent=draft;
    send.hidden=!n;
    el('reminderHint').hidden=!n;
  }
  function progress(){
    const voting=state.members.filter(m=>m.eating);
    const voted=new Set(state.choices.flatMap(c=>c.voters));
    return voting.length?voted.size+' of '+voting.length+' voted':'Review skip';
  }
  const dietField=(initial='Veg')=>'<label>What do you eat?<select id="memberDiet" required>'+
    ['Veg','Egg','Non-Veg'].map((d,i)=>'<option value="'+d+'" '+(d===initial?'selected':'')+'>'+['Vegetarian','Vegetarian and eggs','Non-veg, eggs and vegetarian'][i]+'</option>').join('')+'</select></label>';
  function backupField(value=0){
    return '<label>Vegetarian backup<select id="vegBackup"><option value="0">Choose later if needed</option>'+
      dishes.filter(d=>d.diet==='Veg'&&![33,37].includes(d.id)).map(d=>'<option value="'+d.id+'" '+(value===d.id?'selected':'')+'>'+esc(d.name)+'</option>').join('')+'</select></label>';
  }
  const backupHint='<p>Used only if a separate vegetarian main is needed and nobody picked one.</p>';
  const owner=()=>state.owner===state.me;
  const now=()=>Date.now()+offset;
  const closeAt=ts=>new Date(ts).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'}).toUpperCase();
  const changedDate=()=>state&&now()>=state.nextDay;
  const isCurrent=()=>state&&healthy&&Date.now()-updated<45000&&!changedDate();
  const canVote=()=>isCurrent()&&!state.locked&&now()<state.deadline&&mine().eating;
  const canSend=()=>Boolean(isCurrent()&&state.locked&&state.result.reason!=='empty');
  const voted=id=>Boolean(state?.choices.some(c=>c.dish===id&&c.voters.includes(state.me)));
  const localKey=()=>authKey+'.local.'+credentials.room;
  function localSave(){
    if(!state)return;
    const {saved,lang,goal,start,shown,menu:draft}=data;
    localStorage.setItem(localKey(),JSON.stringify({date:state.date,people:state.result.people,saved,lang,goal,start,shown,draft}));
  }
  function readDraft(s){
    let local;
    try{local=JSON.parse(localStorage.getItem(localKey()))}catch{}
    data=structuredClone(defaults);
    data.saved=local?.saved||[];
    data.lang=local?.lang||solo.lang;
    data.date=s.date;
    menu=data.menu;
    Object.assign(menu,{items:[],rotis:0});
    if(local?.date===s.date){
      data.shown=local.shown;
      data.goal=local.goal;
      data.start=local.start;
      Object.assign(menu,local.draft);
      if(local.people!=null&&local.people!==s.result.people)menu.manual=false;
    }
  }
  function accept(s){
    if(state&&s.rev<state.rev)return;
    const first=!state, reset=first||state.date!==s.date, previous=state;
    updated=Date.now();offset=s.now-updated;
    const refreshUI=reset||!healthy||previous.rev!==s.rev;
    healthy=true;dayChanging=false;
    if(reset){
      discard();
      readDraft(s);
      if(!first)toast('New dinner poll. Everyone starts as eating.');
    }
    state=s;
    if(!refreshUI){clock();return}
    if(!reset&&previous.locked&&!s.locked&&s.reopened){
      toast('Voting reopened. Check attendance and votes.');
    }
    data.home=s.home;
    const ids=s.result.dishes;
    const people=s.result.people;
    if(previous?.result.people!==people&&previous)menu.manual=false;
    if(!ids.includes(37)){menu.rotis=0;menu.manual=false}
    else if(!menu.manual||!menu.rotis)menu.rotis=people*2;
    menu.items=ids.filter(id=>id!==37);
    document.body.classList.add('shared');
    document.querySelector('[data-open="custom"]').hidden=true;
    el('connection').hidden=true;
    if(first)changeView('today');
    render();
    if(el('info').open){
      const id=Number(el('info').querySelector('[data-toggle]')?.dataset.toggle);
      if(id)showInfo(id);
    }
    if(el('sharing').open&&el('memberList'))updateMemberList();
    clock();
  }
  async function api(action,body={},auth=credentials){
    const ctrl=new AbortController();
    const timeout=setTimeout(()=>ctrl.abort(),12000);
    try{
      const headers={'Content-Type':'application/json'};
      if(auth)headers.Authorization='Bearer '+auth.key;
      const res=await fetch(endpoint,{method:'POST',mode:'cors',credentials:'omit',
        cache:'no-store',referrerPolicy:'no-referrer',headers,signal:ctrl.signal,
        body:JSON.stringify({...body,room:auth?.room,action})});
      const reply=await res.json();
      if(!res.ok)throw Object.assign(Error(reply.error||'Please try again.'),{status:res.status});
      return reply;
    }catch(e){
      if(e.status)throw e;
      throw Error('Couldn’t reach the household. Check your connection and refresh.');
    }finally{clearTimeout(timeout)}
  }
  function notice(t){
    const open=document.querySelector('dialog[open]');
    if(open===el('sharing'))el('sharingError').textContent=t;
    else if(open===el('tray'))el('tip').textContent=t;
    else toast(t);
  }
  function connectionProblem(e){
    healthy=false;
    const revoked=e.status===401||e.status===404;
    if(revoked){
      if(credentials)localStorage.removeItem(authKey);
      sessionStorage.setItem('dinner.expired','1');
      window.location.reload();
      return;
    }
    el('connection').hidden=false;
    el('connection').innerHTML='<span>'+(state?'Last synced menu. Reconnect to vote or send.':'Household unavailable. Check your connection.')+'</span><button class="link" data-room="retry">Retry</button><button class="link" data-room="solo">Solo</button>';
    if(state){render();clock()}
  }
  async function refresh(){
    if(!credentials||loading||sending||document.hidden)return;
    const current=credentials;
    loading=true;lastAttempt=Date.now();
    try{
      const r=await api('read');
      if(current===credentials)accept(r.state);
    }catch(e){if(current===credentials)connectionProblem(e)}
    finally{loading=false}
  }
  // Re-read immediately before handing a draft to another app. A poll may be up to 12 seconds old.
  async function syncForSharing(){
    if(!credentials||sending)return false;
    const current=credentials;
    setBusy(true);
    try{
      const r=await api('read');
      if(credentials!==current)return false;
      accept(r.state);
      return isCurrent();
    }catch(e){
      if(current===credentials)connectionProblem(e);
      return false;
    }finally{setBusy(false)}
  }
  async function verifyMenu(){
    if(!canSend())return false;
    const before=JSON.stringify(state.result),day=state.date;
    const fresh=await syncForSharing();
    if(!fresh||!canSend()||day!==state.date||before!==JSON.stringify(state.result)){
      notice(fresh?'Dinner changed. Review it again before sharing.':'Reconnect to confirm the final menu.');
      return false;
    }
    return true;
  }
  function setBusy(value){
    sending=value;
    document.body.classList.toggle('roomBusy',value);
    if(el('sharing').open)el('sharingError').textContent='';
  }
  async function mutate(action,fields={}){
    if(sending||!state)return;
    setBusy(true);
    const current=credentials;
    try{
      const r=await api(action,{...fields,date:state.date,rev:state.rev});
      if(credentials!==current)return;
      if(r.left){
        localStorage.removeItem(localKey());
        localStorage.removeItem(authKey);
        location.reload();
        return;
      }
      accept(r.state);
      return r;
    }catch(e){
      if(!e.status||[401,404].includes(e.status))connectionProblem(e);
      if(e.status===409)setTimeout(refresh,20);
      notice(e.message);
    }finally{setBusy(false)}
  }
  function disableShared(){
    const saved=session();
    if(saved)localStorage.setItem(authKey,JSON.stringify({...saved,enabled:false}));
    location.reload();
  }
  function clock(){
    if(!state)return;
    const remaining=state.deadline-now();
    const min=Math.max(0,Math.ceil(remaining/60000)),sec=Math.max(0,Math.ceil(remaining/1000));
    const left=remaining<=60000?sec+'s':min>=60?Math.floor(min/60)+'h '+min%60+'m':min+'m';
    const closed=state.locked;
    const title=closed?'Voting closed at '+closeAt(state.result.at):(state.reopened?'Reopened until ':'Vote by ')+closeAt(state.deadline);
    updateActions();
    const line=title+' IST · '+(closed?(state.result.reason==='empty'?'Pending':'Final'):remaining<=0?'Closing…':left+' left');
    if(lastRendered!==line||!el('cutLabel').textContent)el('cutLabel').textContent=line;
    lastRendered=line;
    el('syncState').textContent=healthy?(closed?(state.result.reason==='empty'?'Dinner needs a choice':'Final for today'):(mine().eating?'Tap your name to skip':'Tap your name to eat')+' · Updates every 12s'):'Offline · Last known votes';
  }
  function rollover(){
    if(!state)return false;
    const due=changedDate()||(!state.locked&&now()>=state.deadline);
    if(due&&!dayChanging){dayChanging=true;renderButtons();refresh()}
    return due;
  }
  function tieNote(r){
    if(!r.ties?.length)return '';
    const roles=r.ties.map(t=>t==='vegetarian'?'vegetarian main':t);
    return 'First pick won the '+roles.join(' and ')+' tie.';
  }
  function reason(){
    const r=state.result;
    if(!isCurrent())return 'Refresh to confirm the latest votes.';
    if(r.issue==='diet')return state.locked?'No main fits the current diets. The host can extend voting.':'Check your diet in household settings before voting.';
    if(r.issue==='main')return state.locked?'Only sides received votes. Extend voting to pick a main.':'A main is still needed. Sides can’t win alone.';
    if(r.issue==='backup'){
      const lead=lookup(r.main).name;
      return state.locked?lead+' won. The host must choose a separate vegetarian main for '+r.separate+' before sending.':
        lead+' leads. Pick a vegetarian main for '+r.separate+' or ask the host to set a backup.';
    }
    if(r.reason==='skip')return 'Everyone is skipping dinner.';
    if(!state.locked)return r.reason==='open'?(r.issue==='none'?'No votes yet. Pick a dish to get started.':'The top main and side win separately at the cutoff.'):'Everyone approved this menu. '+tieNote(r);
    if(r.reason==='empty')return 'No main was selected. The host can extend voting.';
    return [r.unanimous?'Approved by everyone eating.':'Selected by votes at the cutoff.',tieNote(r),r.usedBackup?'Includes the host’s vegetarian backup.':''].filter(Boolean).join(' ');
  }
  function pendingMessage(){
    if(!isCurrent()||state.locked)return reason();
    if(state.result.reason==='open')return 'No dish has everyone’s approval yet.';
    return 'Sending unlocks at the cutoff or when the host closes voting.';
  }
  function plate(){
    const r=state.result;
    el('plateState').hidden=false;
    el('plateState').textContent=reason();
    const missing=r.issue==='backup',waiting=r.reason==='open'||r.reason==='empty';
    el('menuTitle').textContent=state.locked?(waiting?'Dinner needs a choice':'Final menu'):waiting?progress():'Approved so far';
    el('editMenu').hidden=true;
    const entries=missing&&state.locked?[r.main,r.side].filter(Boolean):r.dishes;
    el('plate').innerHTML=entries.map(id=>{
      const split=r.separate&&(id===r.main||id===r.extraMain);
      const portion=split?(id===r.main?'For '+(r.people-r.separate):'Veg for '+r.separate):'';
      return '<div class="approvedDish">'+photo(id)+'<div><strong>'+esc(lookup(id).name)+'</strong><small lang="hi">'+esc(lookup(id).hi)+'</small></div>'+
        (portion?'<span class="portion">'+portion+'</span>':icon('check'))+'</div>';
    }).join('');
    document.querySelector('.roti').hidden=!r.dishes.includes(37);
    const finish=owner()&&!state.locked&&(r.unanimous||r.reason==='agreed'||r.reason==='skip')&&isCurrent();
    let button='';
    if(!isCurrent())button='<button class="link" data-room="retry">Retry connection</button>';
    else if(finish)button='<button class="primary wide" data-room="finish">Close voting &amp; finalise</button>';
    else if(missing&&owner())button='<button class="primary wide" data-room="backup">Choose vegetarian main</button>';
    else if(owner()&&state.locked&&r.reason==='empty')button='<button class="link" data-room="manage">Extend cutoff</button>';
    else if(!state.locked&&r.reason==='open')button='<button class="link" data-view="dishes">View dishes '+icon('right')+'</button>';
    if(isCurrent()&&state.locked&&owner())button+='<button class="link soft" data-room="reopen">Reopen voting</button>';
    el('finishRow').hidden=!button;
    el('finishRow').innerHTML=button;
  }

  function voteButton(id,large=false){
    const yes=voted(id);
    const restricted=!allowed(id)&&!yes;
    const label=state.locked?'Closed':!isCurrent()?'Offline':!mine().eating?'Skipping':restricted?'Outside diet':yes?'Voted':'Approve';
    return '<button class="'+(large?'primary wide':'toggle')+'" data-toggle="'+id+'" aria-pressed="'+yes+'" aria-label="'+(restricted?'Outside your diet · ':yes?'Undo vote for ':'Approve ')+esc(lookup(id).name)+'" '+(!canVote()||restricted?'disabled':'')+'>'+icon(yes?'check':'plus')+label+'</button>';
  }
  function people(){
    el('homeName').textContent=state.home;
    el('count').textContent=state.result.people+' of '+state.members.length+' eating';
    el('voting').hidden=false;
    el('ideaHint').hidden=state.locked||!mine().eating;
    el('people').innerHTML=state.members.map(m=>{
      const me=m.id===state.me;
      const inner='<span class="dot">'+icon('check')+'</span>'+esc(m.name)+(me?' (you)':'')+'<span class="dietFlag">'+esc(m.eating?m.diet||'Veg':'Skipping')+'</span>';
      return me?'<button data-room="attendance" aria-pressed="'+m.eating+'" '+(state.locked||!isCurrent()?'disabled':'')+'>'+inner+'</button>':
        '<span class="roommate '+(m.eating?'':'away')+'">'+inner+'</span>';
    }).join('');
    el('connect').innerHTML=icon('guests')+(owner()?'Invite &amp; settings':'Household settings')+icon('next');
    const browse=!state.locked&&mine().eating;
    for(const id of ['goals','ideas','shuffle'])el(id).hidden=!browse;
    document.querySelector('.ideasHead').hidden=!browse;
    document.querySelector('.under').hidden=!browse;
    el('skipNote').hidden=true;
    el('voting').querySelector('[data-view]').hidden=!browse;
    el('ballot').innerHTML=state.choices.map(c=>{
      const count=c.voters.length;
      const win=state.result.dishes.includes(c.dish);
      const names=c.voters.map(id=>state.members.find(m=>m.id===id)?.name).filter(Boolean);
      const food=lookup(c.dish);
      return '<div class="voteItem '+(win?'winner':'')+'">'+photo(c.dish)+
        '<div class="voteText"><strong>'+esc(food.name)+'</strong><span>'+([33,37,47,48].includes(c.dish)?'Side':'Main')+' · '+count+'/'+state.result.people+' · '+esc(names.join(', '))+'</span>'+
        (win?'<small>'+icon('check')+(state.locked?'Selected':'All approved')+'</small>':'')+'</div>'+
        (state.locked?'':voteButton(c.dish))+'</div>';
    }).join('')||'<div class="noVotes">'+(state.locked?reason():!mine().eating?'You’re skipping dinner. Tap your name to join in.':'Pick a dish or tap a dinner idea below. Your pick counts as your vote.')+'</div>';
    el('rule').textContent=state.locked?(state.choices.length?reason():''):!mine().eating?'Only people eating can vote.':
      'The top main and side win separately. A tie goes to the first pick. Tap Voted to withdraw.';
    if(!state.locked&&state.result.issue==='backup')el('rule').textContent=reason();
    clock();
  }
  async function vote(ids){
    if(!canVote()){notice('Check your attendance, connection and cutoff.');return}
    const yes=!ids.every(voted);
    const r=await mutate('vote',{dishes:ids,yes});
    if(r&&view!=='today')toast(yes?'Added your approval':'Removed your approval');
  }
  function dialog(title,content){
    const other=document.querySelector('dialog[open]');
    if(other&&other!==el('sharing'))closeModal(other);
    el('sharingTitle').textContent=title;
    el('sharingBody').innerHTML=content;
    el('sharingError').textContent='';
    if(!el('sharing').open)el('sharing').showModal();
    el('sharing').scrollTop=0;
  }
  function setup(){
    if(state)return manage();
    if(session()){
      dialog('Your household','<p>Your membership is saved on this device. Your solo menu stays separate.</p>'+
        '<button class="primary wide" data-room="resume">Open shared household</button><button class="link wide" data-room="forget">Forget membership on this phone</button>');
      return;
    }
    dialog('Plan with roommates',
      '<p>Create a shared home, then send a private link to each roommate. Already invited? Open their link on this phone.</p>'+
      '<form id="createHome"><label>Household name<input id="groupName" maxlength="25" required value="'+esc(solo.home)+'"></label>'+
      '<label>Your display name<input id="displayName" maxlength="25" placeholder="Your name" required></label>'+
      dietField()+'<label>Daily cutoff · India time<input id="deadline" type="time" value="19:00" required></label>'+
      '<p>Everyone starts as eating each day. Tap your name to skip. Names, food preferences, attendance and votes are shared on Cloudflare. Notes and audio stay on your phone.</p>'+
      '<button class="primary wide">Create household</button></form>');
  }
  function join(token){
    if(session()){
      dialog('Already connected','<p>This browser has a membership. Use a different browser for a second person, or leave the existing household first.</p><button class="primary wide" data-close>Got it</button>');
      return;
    }
    invite=token;
    dialog('Join dinner planning',
      '<p>Only join if you trust the person who invited you. People in this home will see your name, food preference, attendance and votes, stored on Cloudflare. You can switch back to solo anytime.</p>'+
      '<form id="joinHome"><label>Your display name<input id="displayName" maxlength="25" placeholder="Your name" required></label>'+dietField()+'<button class="primary wide">Join household</button></form>');
  }
  function updateMemberList(){
    el('memberList').innerHTML=state.members.map(m=>'<div class="row"><span>'+esc(m.name)+(m.id===state.me?' (you)':'')+
      (m.id===state.owner?' · Host':'')+'</span>'+(owner()&&m.id!==state.me?'<button class="link" data-room="remove" data-id="'+m.id+'">Remove</button>':'')+'</div>').join('');
  }
  function manage(){
    if(!state)return setup();
    dialog(state.home,'<div id="memberList"></div>'+(!state.locked?'<form id="dietForm">'+dietField(preference())+'<button class="link">Save my diet</button></form>':'')+
      (owner()?'<button class="primary wide" data-room="invite">'+icon('guests')+'Invite one roommate</button>'+
       '<div id="inviteTools" hidden><label>One-use link · Expires in 24 hours<input readonly id="roomLink"></label>'+
       '<div class="row"><button class="link" data-room="copyLink">'+icon('copy')+'Copy link</button><button class="link" data-room="shareLink">'+icon('wa')+'Share invite</button></div>'+
       '<p>Creating a new link cancels the previous one. Wait until each roommate joins.</p></div>'+
       '<button class="link wide soft" data-room="backup">Vegetarian backup · '+(state.backup?esc(lookup(state.backup).name):'Choose')+'</button>'+
       '<form id="timeForm"><label>Daily cutoff · India time<input id="deadline" type="time" value="'+state.time+'" required></label>'+
       '<button class="link">Save time'+(state.locked&&(state.result.reason!=='empty'||state.result.issue==='backup')?' for tomorrow':'')+'</button></form>':
       '<p>The host sets the daily cutoff. A new vote starts at midnight in India.</p>')+
      '<p>Your membership is saved in this browser. Clearing browser data removes access. Households expire after 30 days of inactivity.</p>'+
      '<button class="link wide" data-room="solo">Switch to solo mode</button>'+
      '<button class="link wide soft" data-room="'+(owner()?'delete':'leave')+'">'+(owner()?'Delete household':'Leave household')+'</button>');
    updateMemberList();
    if(link&&owner()){el('inviteTools').hidden=false;el('roomLink').value=link}
  }
  async function signUp(action){
    if(sending)return;
    setBusy(true);
    try{
      localStorage.setItem('dinner.check','1');localStorage.removeItem('dinner.check');
      const [id,key]=invite.split('.');
      const fields={name:el('displayName').value.trim(),diet:el('memberDiet').value};
      if(action==='create'){
        fields.home=el('groupName').value;fields.time=el('deadline').value;
      }
      const result=await api(action,fields,action==='join'?{room:id,key}:null);
      credentials={...result.credentials,enabled:true};
      localStorage.setItem(authKey,JSON.stringify(credentials));
      closeModal(el('sharing'));
      accept(result.state);
      if(action==='create')manage();else toast('Joined '+state.home);
    }catch(e){notice(e.message)}
    finally{setBusy(false)}
  }

  async function act(b){
    const action=b.dataset.room;
    if(sending)return;
    if(action==='dismiss'){el('connection').hidden=true;return}
    if(action==='connect')return setup();
    if(action==='manage')return manage();
    if(action==='retry')return refresh();
    if(action==='solo')return disableShared();
    if(action==='resume'){
      credentials=session();
      if(!credentials)return;
      credentials.enabled=true;localStorage.setItem(authKey,JSON.stringify(credentials));
      closeModal(el('sharing'));
      return refresh();
    }
    if(action==='forget'){
      if(confirm('Forget your membership? This browser will lose access. A host cannot recover access without the original browser.')){
        localStorage.removeItem(authKey);location.reload();
      }
      return;
    }
    if(action==='backup'){
      const missing=state.result.issue==='backup'&&state.locked;
      dialog('Vegetarian backup','<form id="backupForm">'+
        (missing?'<p>'+esc(reason())+'</p>':'')+backupField(state.backup)+backupHint+
        '<p>This preference is saved for future dinners too.</p>'+
        '<button class="primary wide">'+(missing?'Confirm separate main':'Save backup')+'</button></form>');
      return;
    }
    if(action==='invite'){
      const r=await mutate('invite');
      if(r){
        link=base+'?v=5#join='+r.invite;
        if(el('inviteTools')){el('inviteTools').hidden=false;el('roomLink').value=link}
      }
      return;
    }
    if(action==='copyLink'){
      try{await navigator.clipboard.writeText(link);b.textContent='Copied'}
      catch{el('roomLink').select();notice('Copy the selected link.')}
      return;
    }
    if(action==='shareLink'){
      try{
        if(navigator.share)await navigator.share({title:'Join our dinner plan',text:'Join our dinner plan',url:link});
        else window.open('https://wa.me/?text='+encodeURIComponent('Join our dinner plan '+link),'_blank','noopener,noreferrer');
      }catch(e){if(e.name!=='AbortError')notice('You can copy the link instead.')}
      return;
    }
    if(action==='remind'){
      if(!pendingRoommates().length)return;
      dialog('Remind roommates','<p id="reminderMessage" aria-live="polite"></p>'+
        '<p id="reminderHint">Choose your household chat in WhatsApp, then tap Send. Only the names above are in the draft.</p>'+
        '<button id="openReminder" data-room="openReminder" class="send">'+icon('wa')+'Open WhatsApp</button>');
      updateActions();
      await syncForSharing();
      return;
    }
    if(action==='openReminder'){
      const before=el('reminderMessage').textContent;
      if(!await syncForSharing()||!b.isConnected||!el('sharing').open||b.hidden)return;
      const pending=pendingRoommates();
      if(!pending.length)return;
      const draft=reminderText(pending);
      if(before!==draft){notice('Votes changed. Check the updated reminder.');return}
      location.assign('https://wa.me/?text='+encodeURIComponent(draft));
      return;
    }
    if(action==='reopen'){
      if(!owner()||!state.locked||!isCurrent())return;
      const current=now(),latest=state.nextDay-60000;
      if(current>=latest){alert('A new vote starts at midnight IST. It’s too late to reopen tonight.');return}
      const timing=current<state.deadline?'The cutoff stays at '+closeAt(state.deadline)+' IST.':
        current+15*60000>latest?'Voting will close at 11:59 PM IST before the daily reset.':
        'You’ll have 15 more minutes to vote today.';
      if(!confirm('Reopen voting? Everyone keeps their votes and can update attendance. '+timing+
        '\n\nAlready messaged Didi? You’ll need to send the new menu too.'))return;
      const result=await mutate('reopen');
      if(result)changeView('today');
      return;
    }
    if(action==='attendance'&&isCurrent())return mutate(action,{eating:!mine().eating});
    if(action==='finish'&&confirm('Close voting for today? Attendance and the menu will be locked. You still choose when to send the WhatsApp message.'))return mutate('finish');
    const prompt={remove:'Remove this member and their access?',leave:'Leave this household and lose access?',delete:'Delete this shared household for everyone? This can’t be undone.'}[action];
    if(prompt&&confirm(prompt))await mutate(action,{id:b.dataset.id});
  }
  function init(){
    let accessEnded=false;
    try{accessEnded=sessionStorage.getItem('dinner.expired')}catch{}
    if(accessEnded){
      sessionStorage.removeItem('dinner.expired');
      el('connection').hidden=false;
      el('connection').innerHTML='<span>Shared access ended. Ask the host for a new invitation. You’re in solo mode.</span><button class="link" data-room="dismiss">Dismiss</button>';
    }
    const match=location.hash.match(/^#join=([0-9a-f]{32}\.[0-9a-f]{32})$/);
    if(match)history.replaceState(null,'',location.pathname);
    window.addEventListener('hashchange',()=>{
      const found=location.hash.match(/^#join=([0-9a-f]{32}\.[0-9a-f]{32})$/);
      if(found){history.replaceState(null,'',location.pathname);join(found[1])}
    });
    const saved=session();
    if(saved?.enabled){
      credentials=saved;
      el('connection').hidden=false;
      el('connection').textContent='Opening your shared household…';
      refresh();
    }else if(saved)el('connect').querySelector('span').textContent='Open shared household';
    if(match)join(match[1]);
    el('refreshHouse').onclick=refresh;
    document.addEventListener('click',e=>{
      const b=e.target.closest('button[data-room]');
      if(b)act(b);
    });
    el('sharing').addEventListener('submit',async e=>{
      e.preventDefault();
      if(e.target.id==='backupForm'){
        const id=Number(el('vegBackup').value);
        if(!id&&state.locked&&state.result.issue==='backup'){notice('Choose a vegetarian main for tonight.');return}
        const updated=await mutate('backup',{backup:id});
        if(updated){
          closeModal(el('sharing'));
          if(state.locked&&state.result.usedBackup&&mobile.matches)showModal('tray');
          else toast('Vegetarian backup saved');
        }
      }else if(e.target.id==='dietForm'){
        const res=await mutate('diet',{diet:el('memberDiet').value});
        if(res){closeModal(el('sharing'));toast('Diet saved. Incompatible votes removed.')}
      }else if(e.target.id==='timeForm'){
        const res=await mutate('time',{time:el('deadline').value});
        if(res){closeModal(el('sharing'));toast('Cutoff saved')}
      }else await signUp(e.target.id==='joinHome'?'join':'create');
    });
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden||!credentials)return;
      if(state&&Date.now()-updated>30000){healthy=false;renderButtons()}
      refresh();
    });
    window.addEventListener('online',refresh);
    window.addEventListener('offline',()=>{if(credentials)connectionProblem({})});
    window.addEventListener('storage',e=>{if(e.key===authKey)location.reload()});
    setInterval(()=>{
      if(document.hidden||!credentials)return;
      if(state){
        clock();
        rollover();
      }
      if(Date.now()-lastAttempt>=12000)refresh();
    },1000);
  }
  return {get active(){return Boolean(state)},get ready(){return isCurrent()},get state(){return state},
    init,localSave,refresh,rollover,manage,plate,people,vote,voteButton,voted,canSend,verifyMenu,pendingMessage,preference,progress};
})();
