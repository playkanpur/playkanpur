'use strict';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = value => '₹' + Number(value).toLocaleString('en-IN', {maximumFractionDigits:2});
const splitLabel = (total, n) => total % n ? `${money(Math.floor(total/n))}–${money(Math.ceil(total/n))}` : money(total/n);
const splitDetail = (total, n) => total % n ? `${total%n} pay ${money(Math.ceil(total/n))} · ${n-total%n} pay ${money(Math.floor(total/n))}` : `${n} players pay ${money(total/n)} each`;
const today = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const dateLabel = date => new Intl.DateTimeFormat('en-IN', {weekday:'short',day:'numeric',month:'short',timeZone:'Asia/Kolkata'}).format(new Date(date + 'T12:00:00+05:30'));
const read = (key, fallback) => {try {return JSON.parse(localStorage.getItem('playkanpur.'+key)) ?? fallback;} catch {return fallback;}};
const write = (key, value) => {try {localStorage.setItem('playkanpur.'+key, JSON.stringify(value));} catch {toast('Browser storage is unavailable. Changes last for this visit.');}};
const photos = {
  turf:'assets/turf.jpg',
  football:'assets/football.jpg',
  cricket:'assets/cricket.jpg',
  badminton:'assets/badminton.jpg'
};
const venues = [
 {id:'green-yard',name:'The Green Yard',area:'Kalyanpur',sports:['cricket','football'],price:800,photo:'turf',alt:'Close-up of a green football pitch with white field markings',amenities:['Floodlights','6v6','Parking'],description:'A spacious neighbourhood ground for big hits and late-evening kick-offs. This is a sample venue created to demonstrate the PlayKanpur experience.'},
 {id:'boundary-house',name:'Boundary House',area:'Kidwai Nagar',sports:['cricket'],price:650,photo:'cricket',alt:'Cricket ground with players on the outfield',amenities:['Box cricket','Equipment','Washroom'],description:'Make room for a quick game with your regulars. Explore this sample box-cricket venue and try picking a slot.'},
 {id:'arena-eleven',name:'Arena Eleven',area:'Swaroop Nagar',sports:['football','cricket'],price:1000,photo:'football',alt:'Football resting on a green artificial turf',amenities:['Floodlights','5v5','Parking'],description:'A sample spot for competitive five-a-side and friendly box-cricket sessions. Bring your best team talk.'},
 {id:'pitch-side',name:'Pitchside Social',area:'Kakadeo',sports:['football'],price:750,photo:'turf',alt:'Green football turf with white sideline markings',amenities:['5v5','Drinking water','Floodlights'],description:'A sample football venue for after-class games and weekend catch-ups. All listed prices and slots are illustrative.'},
 {id:'shuttle-club',name:'The Shuttle Club',area:'Shastri Nagar',sports:['badminton'],price:450,photo:'badminton',alt:'Sports court with a net and painted court lines',amenities:['Indoor court','Equipment','Parking'],description:'A sample indoor court for doubles, singles and that one rematch. Try a booking to see how the flow works.'},
 {id:'last-over',name:'Last Over Arena',area:'Kalyanpur',sports:['cricket'],price:700,photo:'cricket',alt:'Open cricket field and stadium seating',amenities:['Box cricket','Floodlights','Washroom'],description:'Evening cricket, the neighbourhood way. This sample listing helps you explore booking and squad cost splitting.'}
];
const games = [
 {id:'g1',sport:'cricket',title:'Evening box-cricket crew',area:'Kalyanpur',time:'6:00 PM',spots:2,players:10,contribution:80},
 {id:'g2',sport:'football',title:'Five-a-side, anyone?',area:'Swaroop Nagar',time:'7:00 PM',spots:3,players:10,contribution:100},
 {id:'g3',sport:'badminton',title:'A friendly doubles session',area:'Shastri Nagar',time:'5:00 PM',spots:1,players:4,contribution:113}
];
const sportNames = {cricket:'Box cricket',football:'Football',badminton:'Badminton'};
let saved = read('saved', []), bookings = read('bookings', []), joined = read('joined', []);
if (!Array.isArray(saved)) saved=[]; if (!Array.isArray(bookings)) bookings=[]; if (!Array.isArray(joined)) joined=[];
joined=joined.map(j=>typeof j==='string'?{id:j,date:today}:j).filter(j=>j&&j.id&&j.date);
const hasJoined = id => joined.some(j=>j.id===id&&j.date===today);
let filterSport='all', selectedDate=today, bookingState=null, toastTimer;
$('#year').textContent=new Date().getFullYear();
$('#hero-date').value=today; $('#hero-date').min=today;
function toast(message) {const el=$('#toast'); clearTimeout(toastTimer); el.textContent=message; el.classList.add('show'); toastTimer=setTimeout(()=>el.classList.remove('show'),3700);}
function renderVenues() {
 const area=$('#area-filter').value, sort=$('#sort-filter').value;
 let list=venues.filter(v=>(filterSport==='all'||v.sports.includes(filterSport))&&(area==='all'||v.area===area)&&(sort!=='saved'||saved.includes(v.id)));
 if(sort==='price-asc')list.sort((a,b)=>a.price-b.price);
 if(sort==='price-desc')list.sort((a,b)=>b.price-a.price);
 $('#results-note').textContent=`${list.length} sample ${list.length===1?'venue':'venues'} ${area==='all'?'across Kanpur':'in '+area} · ${dateLabel(selectedDate)}`;
 $('#venue-grid').innerHTML=list.map(v=>`<article class="venue-card"><div class="venue-image"><img src="${photos[v.photo]}" alt="${v.alt}" loading="lazy"><span class="venue-label">${v.sports.map(s=>sportNames[s]).join(' + ').toUpperCase()}</span><button class="favorite ${saved.includes(v.id)?'saved':''}" data-save="${v.id}" aria-pressed="${saved.includes(v.id)}" aria-label="${saved.includes(v.id)?'Unsave':'Save'} ${v.name}">${icon('heart')}</button></div><div class="venue-body"><h3>${v.name}</h3><p class="venue-locality">${icon('pin')}${v.area}, Kanpur</p><div class="amenities">${v.amenities.map(a=>`<span>${a}</span>`).join('')}</div><div class="venue-bottom"><span class="price">${money(v.price)} <small>/ hour</small></span><button data-book="${v.id}">View slots</button></div></div></article>`).join('');
 $('#empty-venues').hidden=list.length>0;
}
function renderGames() {
 $('#games-list').innerHTML=games.map(g=>`<article class="game-card"><span class="game-avatar">${icon(g.sport==='football'?'ball':g.sport==='cricket'?'bat':'people')}</span><div class="game-info"><p class="game-sport">${sportNames[g.sport]}</p><h3>${g.title}</h3><p>${g.area} · ${dateLabel(today)} · ${g.time}</p><span class="game-spots">${hasJoined(g.id)?'You’re in the demo squad':g.spots+' '+(g.spots===1?'spot':'spots')+' open'} · ${money(g.contribution)} / player</span></div><button class="game-join" data-game="${g.id}">${hasJoined(g.id)?'View squad':'Join game'}</button></article>`).join('');
}
function updateCount() {const count=bookings.filter(b=>!b.cancelled).length; $('#booking-count').hidden=!count; $('#booking-count').textContent=count;}
function openDialog(content) {$('#dialog-content').innerHTML=content;const dialog=$('#main-dialog');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;}
function closeDialog() {$('#main-dialog').close();}
function slotIsUnavailable(venueId,date,hour) {
 if ([9,15].includes(hour)) return true;
 if (date===today && Date.now()>=new Date(`${date}T${String(hour).padStart(2,'0')}:00:00+05:30`).getTime()) return true;
 return bookings.some(b=>!b.cancelled&&b.venueId===venueId&&b.date===date&&b.hour===hour);
}
function slotText(hour) {return `${hour%12||12}:00 ${hour>=12?'PM':'AM'}`;}
function renderSlots() {
 const {venue,date}=bookingState;
 $('#slot-list').innerHTML=[6,7,8,9,10,11,15,16,17,18,19,20,21].map(h=>`<button type="button" class="slot ${bookingState.hour===h?'selected':''}" data-slot="${h}" aria-pressed="${bookingState.hour===h}" ${slotIsUnavailable(venue.id,date,h)?'disabled':''}>${slotText(h)}</button>`).join('');
 updateSummary();
}
function updateSummary() {
 const s=bookingState;if(!s)return;
 $('#summary-date').textContent=dateLabel(s.date);
 $('#summary-time').textContent=s.hour===null?'Choose a slot':`${slotText(s.hour)} – ${slotText(s.hour+1)}`;
 $('#split-answer').innerHTML=`${splitLabel(s.venue.price,s.players)} <small>per player</small><small style="display:block;margin-top:5px">${splitDetail(s.venue.price,s.players)}</small>`;
 $('#review-booking').disabled=s.hour===null;
 $('#booking-sport-label').textContent=sportNames[s.sport];
}
function openBooking(id) {
 const v=venues.find(v=>v.id===id);if(!v)return;
 bookingState={venue:v,date:selectedDate,hour:null,players:10,sport:filterSport!=='all'&&v.sports.includes(filterSport)?filterSport:v.sports[0]};
 openDialog(`<img class="modal-banner" src="${photos[v.photo]}" alt="${v.alt}"><div class="modal-head"><p class="eyebrow">YOUR NEXT GAME STARTS HERE</p><h2 id="dialog-title">${v.name}</h2><p>${v.area}, Kanpur · Sample venue</p></div><div class="modal-content"><div class="booking-layout"><div><p class="venue-details">${v.description}</p><label class="form-field"><span>Your sport</span><select id="booking-sport">${v.sports.map(s=>`<option value="${s}" ${s===bookingState.sport?'selected':''}>${sportNames[s]}</option>`).join('')}</select></label><label class="form-field"><span>Pick a day</span><input type="date" id="booking-date" min="${today}" value="${selectedDate}" required></label><p class="modal-label">Pick a one-hour slot</p><div class="slots" id="slot-list" role="group" aria-label="One-hour game slots"></div><p class="slot-caption">Grey slots are unavailable. Times shown in IST.</p><div class="preview-note">Demo availability. This flow saves a sample booking on this browser. No venue reservation or payment is made.</div></div><aside class="booking-summary"><h3>Your game plan</h3><div class="summary-line"><span>Sport</span><strong id="booking-sport-label"></strong></div><div class="summary-line"><span>Day</span><strong id="summary-date"></strong></div><div class="summary-line"><span>Time</span><strong id="summary-time"></strong></div><div class="summary-line"><span>Duration</span><strong>1 hour</strong></div><div class="summary-line summary-total"><span>Total</span><strong>${money(v.price)}</strong></div><p class="modal-label">Split it with your squad</p><label class="split-row"><span style="font-size:12px">Number of players</span><select id="split-players" aria-label="Number of players to split the cost">${[2,3,4,5,6,7,8,9,10,11,12,14,16,20,22].map(n=>`<option ${n===10?'selected':''}>${n}</option>`).join('')}</select></label><p class="split-answer" id="split-answer"></p><button class="button dark" id="review-booking" disabled>Review demo booking</button></aside></div></div>`);
 renderSlots();
 $('#booking-date').addEventListener('change',e=>{if(!e.target.value||e.target.value<today){e.target.value=bookingState.date;return;}bookingState.date=e.target.value;bookingState.hour=null;renderSlots();});
 $('#booking-sport').addEventListener('change',e=>{bookingState.sport=e.target.value;updateSummary();});
 $('#split-players').addEventListener('change',e=>{bookingState.players=Number(e.target.value);updateSummary();});
 $('#review-booking').addEventListener('click',reviewBooking);
}
function reviewBooking() {
 if(!bookingState||bookingState.hour===null)return;
 const s=bookingState;
 openDialog(`<div class="modal-head"><p class="eyebrow">ONE LAST TEAM HUDDLE</p><h2 id="dialog-title">Review your game.</h2><p>${s.venue.name} · ${s.venue.area}</p></div><div class="modal-content"><div class="preview-note">This is a demo. No money is collected and no slot is reserved with a venue. Your booking is saved only on this browser.</div><div class="saved-booking"><h3>${sportNames[s.sport]} at ${s.venue.name}</h3><p>${dateLabel(s.date)} · ${slotText(s.hour)} – ${slotText(s.hour+1)} IST</p><p><strong>${money(s.venue.price)} total</strong> · ${s.players} players · ${splitLabel(s.venue.price,s.players)} each (${splitDetail(s.venue.price,s.players)})</p></div><form id="confirm-booking-form"><div class="form-grid"><label class="form-field"><span>Your name</span><input name="name" autocomplete="name" required maxlength="60" placeholder="Squad captain’s name"></label><label class="form-field"><span>Mobile number</span><input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" title="Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9" placeholder="10-digit mobile number" required></label></div><p class="slot-caption">Saved on this browser only. No calls or messages are sent.</p><button class="button dark" type="submit">Save demo booking</button> <button class="button light" type="button" id="booking-back">Back to slots</button></form></div>`);
 $('#booking-back').addEventListener('click',()=>{const keep={...bookingState};openBooking(keep.venue.id);bookingState=keep;$('#booking-date').value=keep.date;$('#booking-sport').value=keep.sport;$('#split-players').value=keep.players;renderSlots();});
 $('#confirm-booking-form').addEventListener('submit',e=>{e.preventDefault();if(!e.currentTarget.reportValidity())return;if(slotIsUnavailable(s.venue.id,s.date,s.hour)){toast('That demo slot is no longer available. Please choose another.');openBooking(s.venue.id);return;}const form=new FormData(e.currentTarget);const name=String(form.get('name')).trim();if(!name){toast('Please enter your name.');return;}const booking={id:'PK-'+Date.now().toString(36).toUpperCase(),venueId:s.venue.id,date:s.date,hour:s.hour,players:s.players,sport:s.sport,total:s.venue.price,name,phone:String(form.get('phone')),cancelled:false};bookings.push(booking);write('bookings',bookings);updateCount();openDialog(`<div class="success-view"><span class="success-icon">${icon('check')}</span><p class="eyebrow">YOUR GAME PLAN IS SAVED</p><h2 id="dialog-title">That’s a plan, ${escapeHTML(name.split(' ')[0])}.</h2><p>Your demo booking is ready in My games. This is a preview, so please contact a real venue directly to reserve a ground.</p><div class="success-detail"><p><strong>${s.venue.name}</strong></p><p>${dateLabel(s.date)} · ${slotText(s.hour)} IST</p><p>${money(s.venue.price)} · ${s.players} players</p><p>Reference: ${booking.id}</p></div><div><button class="button dark" id="view-bookings-success">View my games</button><button class="button light" data-close>Keep exploring</button></div></div>`);$('#view-bookings-success').addEventListener('click',openBookings);});
}
function openBookings() {
 const active=bookings.filter(b=>!b.cancelled);
 openDialog(`<div class="modal-head"><p class="eyebrow">MAKE TIME FOR PLAY</p><h2 id="dialog-title">My games.</h2><p>Your demo bookings and joined squads, saved on this browser.</p></div><div class="modal-content">${!active.length&&!joined.length?`<div class="empty-state"><h3>Your next game is waiting.</h3><p>Explore a turf and try booking your first demo slot.</p><button class="button dark" data-close>Explore turfs</button></div>`:''}${active.map(b=>{const v=venues.find(v=>v.id===b.venueId);if(!v)return '';return `<article class="saved-booking"><h3>${v.name}</h3><p>${sportNames[b.sport]} · ${v.area}, Kanpur</p><p>${dateLabel(b.date)} · ${slotText(b.hour)} – ${slotText(b.hour+1)} IST</p><p><strong>${money(b.total)}</strong> · ${b.players} players · ${splitLabel(b.total,b.players)} / player</p><div class="saved-booking-bottom"><small>${escapeHTML(b.id)} · Demo booking only</small><button class="text-button" data-cancel="${escapeHTML(b.id)}">Cancel demo booking</button></div></article>`;}).join('')}${joined.length?'<p class="modal-label">Your demo squads</p>':''}${joined.map(j=>{const g=games.find(g=>g.id===j.id);return g?`<article class="saved-booking"><h3>${g.title}</h3><p>${g.area} · ${dateLabel(j.date)} · ${g.time} IST · ${money(g.contribution)} / player</p><div class="saved-booking-bottom"><small>Sample squad · No messages sent</small><button class="text-button" data-leave="${g.id}:${j.date}">Leave demo squad</button></div></article>`:'';}).join('')}</div>`);
}
function openGame(id) {
 const g=games.find(g=>g.id===id);if(!g)return;
 if(hasJoined(id)){openBookings();return;}
 openDialog(`<div class="modal-head"><p class="eyebrow">THERE’S ROOM FOR YOU</p><h2 id="dialog-title">${g.title}</h2><p>${sportNames[g.sport]} · All skill levels welcome</p></div><div class="modal-content simple-form"><div class="saved-booking"><p><strong>${g.area}, Kanpur</strong></p><p>${dateLabel(today)} · ${g.time} IST</p><p>${g.spots} ${g.spots===1?'spot':'spots'} open · ${money(g.contribution)} per player</p></div><div class="preview-note">This is a sample game. Joining saves your interest on this browser. No real player or organiser is contacted.</div><form id="join-form"><label class="form-field"><span>What should the squad call you?</span><input name="name" required maxlength="60" placeholder="Your name" autocomplete="given-name"></label><button class="button dark">Join demo squad</button></form></div>`);
 $('#join-form').addEventListener('submit',e=>{e.preventDefault();const name=String(new FormData(e.currentTarget).get('name')).trim();if(!name){toast('Please enter your name.');return;}if(!hasJoined(id))joined.push({id,date:today});write('joined',joined);renderGames();openDialog(`<div class="success-view"><span class="success-icon">${icon('people')}</span><h2 id="dialog-title">Welcome to the line-up.</h2><p>${escapeHTML(name)}, you’ve joined the demo squad for ${g.title.toLowerCase()}. Find it anytime in My games. No real game has been arranged.</p><button class="button dark" data-close>Back to the action</button></div>`);});
}
function openOwnerForm() {
 openDialog(`<div class="modal-head"><p class="eyebrow">LET’S GET KANPUR PLAYING</p><h2 id="dialog-title">Put your ground on the map.</h2><p>Tell us about your venue and preview the onboarding flow.</p></div><div class="modal-content simple-form"><div class="preview-note">Preview form: your enquiry is saved on this browser only. It is not sent to a team or published as a listing.</div><form id="owner-form"><label class="form-field"><span>Venue name</span><input name="venue" required maxlength="100" placeholder="Your turf or sports arena"></label><div class="form-grid"><label class="form-field"><span>Neighbourhood</span><input name="area" required maxlength="80" placeholder="e.g. Kalyanpur"></label><label class="form-field"><span>Sport</span><select name="sport"><option>Box cricket</option><option>Football</option><option>Cricket + Football</option><option>Badminton</option><option>Other sports</option></select></label></div><div class="form-grid"><label class="form-field"><span>Contact name</span><input name="name" required maxlength="60" autocomplete="name"></label><label class="form-field"><span>Mobile number</span><input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="10-digit mobile number" required></label></div><button class="button dark">Save sample enquiry</button></form></div>`);
 $('#owner-form').addEventListener('submit',e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));if(!data.venue.trim()||!data.area.trim()||!data.name.trim()){toast('Please fill in all venue and contact details.');return;}const existing=read('enquiries',[]);write('enquiries',[...(Array.isArray(existing)?existing:[]),{...data,createdAt:new Date().toISOString()}]);openDialog(`<div class="success-view"><span class="success-icon">${icon('check')}</span><h2 id="dialog-title">A good place to start.</h2><p>The sample enquiry for ${escapeHTML(data.venue)} is saved on this browser. No submission has been sent and your venue has not been listed.</p><button class="button dark" data-close>Done</button></div>`);});
}
document.addEventListener('click', e=>{
 const saveButton=e.target.closest('[data-save]');if(saveButton){const id=saveButton.dataset.save;saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];write('saved',saved);saveButton.classList.toggle('saved',saved.includes(id));saveButton.setAttribute('aria-pressed',String(saved.includes(id)));saveButton.setAttribute('aria-label',`${saved.includes(id)?'Unsave':'Save'} ${venues.find(v=>v.id===id).name}`);if($('#sort-filter').value==='saved')renderVenues();toast(saved.includes(id)?'Turf saved. Find it using the Saved turfs filter.':'Turf removed from saved.');}
 const bookButton=e.target.closest('[data-book]');if(bookButton)openBooking(bookButton.dataset.book);
 const slot=e.target.closest('[data-slot]');if(slot&&!slot.disabled){bookingState.hour=Number(slot.dataset.slot);renderSlots();}
 const game=e.target.closest('[data-game]');if(game)openGame(game.dataset.game);
 const close=e.target.closest('[data-close]');if(close)closeDialog();
 const cancel=e.target.closest('[data-cancel]');if(cancel){const b=bookings.find(b=>b.id===cancel.dataset.cancel);if(b){openDialog(`<div class="modal-head"><h2 id="dialog-title">Cancel this demo booking?</h2><p>Your sample slot will become available again.</p></div><div class="modal-content"><button class="button dark" id="confirm-cancel">Yes, cancel demo booking</button> <button class="button light" id="keep-booking">Keep my game</button></div>`);$('#confirm-cancel').onclick=()=>{b.cancelled=true;write('bookings',bookings);updateCount();openBookings();toast('Demo booking cancelled.');};$('#keep-booking').onclick=openBookings;}}
 const leave=e.target.closest('[data-leave]');if(leave){joined=joined.filter(x=>`${x.id}:${x.date}`!==leave.dataset.leave);write('joined',joined);renderGames();openBookings();toast('You left the demo squad.');}
});
$('.dialog-close').addEventListener('click',closeDialog);
$('#main-dialog').addEventListener('click',e=>{if(e.target===$('#main-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}});
$$('.sport-tab').forEach(button=>button.addEventListener('click',()=>{filterSport=button.dataset.sport;$$('.sport-tab').forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',String(b===button));});$('#hero-sport').value=filterSport;renderVenues();}));
$('#area-filter').addEventListener('change',()=>{$('#hero-area').value=$('#area-filter').value;renderVenues();});
$('#sort-filter').addEventListener('change',renderVenues);
$('#reset-filters').addEventListener('click',()=>{$('[data-sport="all"]').click();$('#area-filter').value='all';$('#hero-area').value='all';$('#sort-filter').value='featured';renderVenues();});
$('#turf-search').addEventListener('submit',e=>{e.preventDefault();if(!e.currentTarget.reportValidity())return;selectedDate=$('#hero-date').value;const sport=$('#hero-sport').value;$('#area-filter').value=$('#hero-area').value;$(`[data-sport="${sport}"]`).click();if($('#sort-filter').value==='saved'){$('#sort-filter').value='featured';renderVenues();}$('#discover').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
$('#my-bookings').addEventListener('click',openBookings);
$('#owner-open').addEventListener('click',openOwnerForm);
$('#about-preview').addEventListener('click',()=>openDialog(`<div class="modal-head"><p class="eyebrow">KANPUR FIRST. MORE TO COME.</p><h2 id="dialog-title">A first look at PlayKanpur.</h2></div><div class="modal-content about-copy"><p>This independent concept explores a sports-booking platform for Kanpur, inspired by TurfBuddie’s discovery and squad features and your cricket design reference.</p><p>All six venue names, prices, time slots and community games are sample content. Venue photographs are illustrative stock imagery from Unsplash. No venue partnership or live availability is represented.</p><p>You can filter grounds, save favourites, calculate squad costs, create and cancel demo bookings, join demo squads and try the venue-owner form. Data stays on this browser.</p><p>Live launch needs verified venue inventory, shared booking storage, user accounts, notifications and a payment provider. No payments, WhatsApp messages, reservations or enquiries are sent by this preview.</p><button class="button dark" data-close>Let’s play</button></div>`));
$('.mobile-menu').addEventListener('click',()=>{const open=$('header nav').classList.toggle('open');$('.mobile-menu').setAttribute('aria-expanded',String(open));$('.mobile-menu').setAttribute('aria-label',open?'Close navigation':'Open navigation');});
$$('header nav a').forEach(a=>a.addEventListener('click',()=>{$('header nav').classList.remove('open');$('.mobile-menu').setAttribute('aria-expanded','false');$('.mobile-menu').setAttribute('aria-label','Open navigation');}));
renderVenues();renderGames();updateCount();

window.PlayKanpurUI = {openDialog, toast, escapeHTML, money, today};

// A failed booking bundle must never expose the old browser-only demo as live inventory.
if (window.PLAYKANPUR_CONFIG?.enabled) {
 $('#discover').hidden=true; $('#squad').hidden=true;
 const note=document.createElement('section');note.id='live-boot';note.className='shell section';
 note.innerHTML='<p role="status">Loading PlayKanpur bookings… If this message remains, refresh the page or try again shortly.</p>';
 $('#discover').before(note);
 document.addEventListener('click',e=>{
  if(!window.PLAYKANPUR_LIVE_READY&&e.target.closest('#my-bookings,#owner-open,#about-preview,[data-book],[data-game]')){
   e.preventDefault();e.stopImmediatePropagation();toast('Booking system is loading. Refresh the page or try again shortly.');
  }
 },true);
 document.addEventListener('submit',e=>{
  if(!window.PLAYKANPUR_LIVE_READY&&e.target.id==='turf-search'){
   e.preventDefault();e.stopImmediatePropagation();toast('Booking system is loading. Refresh the page or try again shortly.');
  }
 },true);
}
