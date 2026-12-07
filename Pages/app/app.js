const SUPABASE_URL='https://bhwvuukvnnolpenachjv.supabase.co';
// Public anon key (safe in client code; access is enforced by RLS).
const SUPABASE_ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJod3Z1dWt2bm5vbHBlbmFjaGp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxOTc2MTMsImV4cCI6MjA5MTc3MzYxM30.9veooJ0318mjomqOiMqPFOLsBAfD2ezJXFU49GattZI';
const SITE='https://thingshare.ca';
const db=supabase.createClient(SUPABASE_URL,SUPABASE_ANON);
const CATS=[['','All','✨'],['Photography','Photography','📷'],['Outdoors','Outdoors','🏕️'],['Tools','Tools','🔨'],['Music','Music','🎵'],['Sports','Sports','🚲'],['Gaming','Gaming','🎮'],['Events','Events','🎪'],['Other','Other','📦']];
const EMOJI={Photography:'📷',Outdoors:'🏕️',Tools:'🔨',Music:'🎵',Sports:'🚲',Gaming:'🎮',Events:'🎪'};
const $=s=>document.querySelector(s),view=$('#view');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+Number(n||0).toFixed(Number(n)%1?2:0);
const safeImg=u=>/^https:\/\//.test(u||'')?u:null;
let session=null,state={q:'',cat:''};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2800)}
function setHeader(title,back){$('#title').textContent=title;$('#back').hidden=!back}
$('#back').onclick=()=>history.length>1?history.back():(location.hash='#/');
function setTab(t){document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.tab===t))}
function photo(it,cls=''){const u=safeImg(it.photos&&it.photos[0]);return `<div class="ph ${cls}">${u?`<img src="${esc(u)}" alt="${esc(it.title)}" loading="lazy">`:(EMOJI[it.category]||'📦')}<span class="badge">${esc(it.category||'Other')}</span></div>`}

/* ---------- Browse ---------- */
async function browse(){
  setHeader('ThingShare',false);setTab('browse');
  view.innerHTML=`<h2>Rent from your neighbours</h2><input class="search" id="q" type="search" placeholder="Search cameras, tools, kayaks…" value="${esc(state.q)}" enterkeyhint="search">
  <div class="chips">${CATS.map(c=>`<button class="chip ${state.cat===c[0]?'on':''}" data-c="${c[0]}">${c[2]} ${c[1]}</button>`).join('')}</div><div id="list" class="grid"><div class="skeleton"></div><div class="skeleton"></div></div>`;
  view.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{state.cat=b.dataset.c;browse()});
  let h;$('#q').oninput=e=>{clearTimeout(h);h=setTimeout(()=>{state.q=e.target.value.trim();load()},300)};
  load();
  async function load(){
    let q=db.from('listings').select('id,title,category,location,price_day,photos,condition').order('created_at',{ascending:false}).limit(60);
    if(state.cat)q=q.eq('category',state.cat);
    if(state.q)q=q.ilike('title','%'+state.q.replace(/[%,]/g,' ')+'%');
    const {data,error}=await q,el=$('#list');if(!el)return;
    if(error){el.innerHTML=`<div class="empty"><div class="big">📡</div>Couldn't load listings. Check your connection and pull to retry.<br><br><button class="btn ghost" onclick="route()">Try again</button></div>`;return}
    if(!data.length){el.innerHTML=`<div class="empty" style="grid-column:1/-1"><div class="big">🔎</div>Nothing here yet${state.q||state.cat?' for that search':''}.<br>Own something people could borrow? <a href="${SITE}/thingshare-list-item.html" target="_blank" rel="noopener">List it in 2 minutes</a>.</div>`;return}
    el.innerHTML=data.map(it=>`<a class="card" href="#/item/${esc(it.id)}">${photo(it)}<div class="cb"><h3>${esc(it.title)}</h3><div class="muted">📍 ${esc(it.location||'Location not set')}</div><div class="price">${money(it.price_day)} <small>/ day</small></div></div></a>`).join('');
  }
}

/* ---------- Listing detail ---------- */
async function item(id){
  setHeader('Listing',true);setTab('browse');
  view.innerHTML='<div class="skeleton"></div>';
  const {data:it,error}=await db.from('listings').select('*').eq('id',id).maybeSingle();
  if(error||!it){view.innerHTML='<div class="empty"><div class="big">🤷</div>This listing is no longer available.</div>';return}
  setHeader(it.title.length>22?it.title.slice(0,21)+'…':it.title,true);
  const rows=[['Per day',it.price_day],['Per week',it.price_week],['Per month',it.price_month]].filter(r=>Number(r[1])>0);
  view.innerHTML=`<div class="card">${photo(it)}</div><h2 style="margin-top:14px">${esc(it.title)}</h2><div class="muted">📍 ${esc(it.location||'Location not set')}${it.condition?' · '+esc(it.condition):''}</div>
  <div class="box">${rows.map(r=>`<div class="kv"><span>${r[0]}</span><b>${money(r[1])}</b></div>`).join('')||'<div class="muted">Price on request</div>'}${Number(it.deposit)>0?`<div class="kv"><span>Deposit set by owner</span><b>${money(it.deposit)}</b></div>`:''}</div>
  ${it.description?`<h3>About this item</h3><p>${esc(it.description).replace(/\n/g,'<br>')}</p>`:''}
  ${it.rules?`<h3>Owner's rules</h3><p>${esc(it.rules).replace(/\n/g,'<br>')}</p>`:''}
  ${it.cancel_policy?`<h3>Cancellation</h3><p>${esc(it.cancel_policy)}</p>`:''}
  <div class="note">Sending a request is free. No payment is taken in the app yet; you and the owner confirm the details together.</div>
  <a class="btn" href="#/book/${esc(it.id)}">Request to book</a>`;
}

/* ---------- Booking request ---------- */
async function book(id){
  setHeader('Request to book',true);setTab('browse');
  const {data:it}=await db.from('listings').select('id,title,price_day,deposit,location').eq('id',id).maybeSingle();
  if(!it){view.innerHTML='<div class="empty">Listing not found.</div>';return}
  const u=session?.user,today=new Date().toISOString().slice(0,10);
  view.innerHTML=`<h2>${esc(it.title)}</h2><div class="muted">📍 ${esc(it.location||'')} · ${money(it.price_day)}/day</div>
  <form id="f" novalidate>
   <div class="row"><div><label for="s">From</label><input id="s" type="date" min="${today}" required></div><div><label for="e">To</label><input id="e" type="date" min="${today}" required></div></div>
   <label for="n">Your name</label><input id="n" autocomplete="name" required value="${esc(u?.user_metadata?.full_name||'')}">
   <label for="m">Email</label><input id="m" type="email" autocomplete="email" inputmode="email" required value="${esc(u?.email||'')}">
   <label for="p">Phone (optional)</label><input id="p" type="tel" autocomplete="tel" inputmode="tel">
   <label for="g">Message to the owner</label><textarea id="g" placeholder="What will you use it for?"></textarea>
   <div class="box" id="sum" hidden></div>
   <div class="note">Estimate only. The owner sees your name, email and phone to reply. No payment is taken yet.</div>
   <button class="btn" id="go">Send request</button><div class="err" id="err"></div></form>`;
  const calc=()=>{const s=$('#s').value,e=$('#e').value,b=$('#sum');if(!s||!e||e<s){b.hidden=true;return null}
    const d=Math.round((new Date(e)-new Date(s))/864e5)+1;b.hidden=false;
    b.innerHTML=`<div class="kv"><span>${d} day${d>1?'s':''} × ${money(it.price_day)}</span><b>${money(d*it.price_day)}</b></div><div class="muted">Final amount is confirmed with the owner.</div>`;return d};
  $('#s').onchange=()=>{if($('#e').value<$('#s').value)$('#e').value=$('#s').value;$('#e').min=$('#s').value;calc()};$('#e').onchange=calc;
  $('#f').onsubmit=async ev=>{ev.preventDefault();const err=$('#err');err.textContent='';
    const v={s:$('#s').value,e:$('#e').value,n:$('#n').value.trim(),m:$('#m').value.trim(),p:$('#p').value.trim(),g:$('#g').value.trim()};
    if(!v.s||!v.e||v.e<v.s)return err.textContent='Choose valid dates.';
    if(!v.n)return err.textContent='Please enter your name.';
    if(!/^\S+@\S+\.\S+$/.test(v.m))return err.textContent='Enter a valid email.';
    const btn=$('#go');btn.disabled=true;btn.textContent='Sending…';
    const {error}=await db.rpc('create_booking_request',{p_listing_id:id,p_renter_name:v.n,p_renter_email:v.m,p_renter_phone:v.p||null,p_message:v.g||null,p_start:v.s,p_end:v.e});
    if(error){btn.disabled=false;btn.textContent='Send request';err.textContent=error.message||'Could not send. Try again.';return}
    view.innerHTML=`<div class="empty"><div class="big">🎉</div><h2>Request sent</h2>The owner will review it and contact you at <b>${esc(v.m)}</b>.<br><br><a class="btn sage" href="#/">Keep browsing</a></div>`;};
}

/* ---------- Account ---------- */
function account(){
  setHeader('Account',false);setTab('account');
  if(session){const u=session.user;
    view.innerHTML=`<h2>Hi${u.user_metadata?.full_name?', '+esc(u.user_metadata.full_name.split(' ')[0]):''} 👋</h2><div class="muted">${esc(u.email)}</div>
    <div class="box"><a class="btn sage" href="#/requests">Booking requests for my items</a><a class="btn ghost" href="${SITE}/thingshare-list-item.html" target="_blank" rel="noopener">List an item (website)</a><a class="btn ghost" href="${SITE}/thingshare-dashboard.html" target="_blank" rel="noopener">Manage listings (website)</a></div>
    <button class="btn ghost" id="out">Sign out</button>
    <p class="muted" style="text-align:center;margin-top:24px"><a href="${SITE}/thingshare-terms.html" target="_blank" rel="noopener">Terms</a> · <a href="${SITE}/thingshare-privacy.html" target="_blank" rel="noopener">Privacy</a> · <a href="${SITE}/thingshare-support.html" target="_blank" rel="noopener">Support</a></p>`;
    $('#out').onclick=async()=>{await db.auth.signOut();toast('Signed out')};return}
  let mode='in';
  const draw=()=>{view.innerHTML=`<h2>${mode==='in'?'Welcome back':'Create your account'}</h2><div class="muted">Sign in to see requests on your items.</div>
  <form id="a" novalidate>${mode==='up'?'<label for="fn">Full name</label><input id="fn" autocomplete="name">':''}
   <label for="em">Email</label><input id="em" type="email" autocomplete="email" inputmode="email" required>
   <label for="pw">Password</label><input id="pw" type="password" autocomplete="${mode==='in'?'current-password':'new-password'}" minlength="8" required>
   <button class="btn" id="sb" style="margin-top:18px">${mode==='in'?'Sign in':'Create account'}</button><div class="err" id="ae"></div></form>
   <button class="btn ghost" id="sw" style="margin-top:12px">${mode==='in'?'New here? Create an account':'Have an account? Sign in'}</button>
   ${mode==='in'?'<p style="text-align:center"><a href="#" id="fg">Forgot password?</a></p>':''}
   <p class="muted" style="text-align:center">By continuing you agree to the <a href="${SITE}/thingshare-terms.html" target="_blank" rel="noopener">Terms</a> and <a href="${SITE}/thingshare-privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.</p>`;
   $('#sw').onclick=()=>{mode=mode==='in'?'up':'in';draw()};
   const fg=$('#fg');if(fg)fg.onclick=async e=>{e.preventDefault();const em=$('#em').value.trim();if(!em)return $('#ae').textContent='Enter your email first.';
     const {error}=await db.auth.resetPasswordForEmail(em,{redirectTo:SITE+'/thingshare-login.html'});$('#ae').textContent='';toast(error?error.message:'Reset link sent if the email exists')};
   $('#a').onsubmit=async e=>{e.preventDefault();const em=$('#em').value.trim(),pw=$('#pw').value,ae=$('#ae');ae.textContent='';
     if(!/^\S+@\S+\.\S+$/.test(em))return ae.textContent='Enter a valid email.';if(pw.length<8)return ae.textContent='Password must be at least 8 characters.';
     const b=$('#sb');b.disabled=true;
     const r=mode==='in'?await db.auth.signInWithPassword({email:em,password:pw}):await db.auth.signUp({email:em,password:pw,options:{data:{full_name:($('#fn')?.value||'').trim()}}});
     b.disabled=false;if(r.error)return ae.textContent=r.error.message;
     if(mode==='up'&&!r.data.session){view.innerHTML='<div class="empty"><div class="big">📬</div><h2>Check your email</h2>Confirm your address, then sign in.</div>';return}
     toast('Signed in');};};
  draw();
}

/* ---------- Requests (owner) ---------- */
async function requests(){
  setHeader('Requests',false);setTab('requests');
  if(!session){view.innerHTML='<div class="empty"><div class="big">🔒</div>Sign in to see booking requests on your items.<br><br><a class="btn sage" href="#/account">Sign in</a></div>';return}
  view.innerHTML='<div class="skeleton"></div>';
  const {data,error}=await db.from('bookings').select('id,renter_name,renter_email,renter_phone,message,start_date,end_date,days,total,status,created_at,listings(title)').eq('owner_id',session.user.id).order('created_at',{ascending:false});
  if(error){view.innerHTML=`<div class="empty">Couldn't load requests.<br><br><button class="btn ghost" onclick="route()">Try again</button></div>`;return}
  updateBadge(data);
  if(!data.length){view.innerHTML='<div class="empty"><div class="big">📭</div>No requests yet. When someone asks to rent one of your items, it shows up here.</div>';return}
  view.innerHTML=`<h2>Booking requests</h2>`+data.map(b=>`<div class="box" data-id="${esc(b.id)}"><div class="kv"><b>${esc(b.listings?.title||'Item')}</b><span class="tag ${esc(b.status)}">${esc(b.status)}</span></div>
   <div class="muted">${esc(b.start_date)} → ${esc(b.end_date)} · ${esc(b.days)} day${b.days>1?'s':''}${b.total!=null?' · est. '+money(b.total):''}</div>
   <p style="margin:8px 0 2px"><b>${esc(b.renter_name)}</b></p><div class="muted"><a href="mailto:${esc(b.renter_email)}">${esc(b.renter_email)}</a>${b.renter_phone?' · <a href="tel:'+esc(b.renter_phone)+'">'+esc(b.renter_phone)+'</a>':''}</div>
   ${b.message?`<p class="muted" style="font-style:italic">“${esc(b.message)}”</p>`:''}
   ${b.status==='pending'?`<div class="acts"><button class="btn sage" data-a="approved">Approve</button><button class="btn ghost" data-a="declined">Decline</button></div>`:''}</div>`).join('');
  view.querySelectorAll('[data-a]').forEach(btn=>btn.onclick=async()=>{const id=btn.closest('.box').dataset.id;btn.disabled=true;
    const {error}=await db.from('bookings').update({status:btn.dataset.a}).eq('id',id);
    if(error){btn.disabled=false;toast('Could not update: '+error.message)}else{toast('Marked '+btn.dataset.a);requests()}});
}
function updateBadge(rows){const n=(rows||[]).filter(b=>b.status==='pending').length,el=$('#badge');el.hidden=!n;el.textContent=n}
async function refreshBadge(){if(!session){$('#badge').hidden=true;return}const {data}=await db.from('bookings').select('status').eq('owner_id',session.user.id).eq('status','pending');updateBadge(data)}

/* ---------- Router ---------- */
function route(){
  const h=location.hash.replace(/^#/,'')||'/',p=h.split('/').filter(Boolean);window.scrollTo(0,0);
  if(!p.length)return browse();
  if(p[0]==='item'&&p[1])return item(p[1]);
  if(p[0]==='book'&&p[1])return book(p[1]);
  if(p[0]==='account')return account();
  if(p[0]==='requests')return requests();
  browse();
}
window.addEventListener('hashchange',route);
db.auth.onAuthStateChange((ev,s)=>{session=s;refreshBadge();if(['SIGNED_IN','SIGNED_OUT'].includes(ev)&&/account|requests/.test(location.hash))route()});
(async()=>{const {data}=await db.auth.getSession();session=data.session;refreshBadge();route()})();
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
