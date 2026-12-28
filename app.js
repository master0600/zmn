/* ZMN — Stories that stay */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={items:[],user:null,active:null,lang:localStorage.getItem('zmn_lang')||'ar',visitor:localStorage.getItem('zmn_visitor')||crypto.randomUUID().replaceAll('-',''),history:[],watchlist:[],ratings:{},activity:null,heroIndex:0,heroItems:[],browseOffset:0,browseTotal:0,pendingAction:null,seasons:[],currentSeason:null,currentEpisode:null,commentCache:{},ratingCache:{},detailData:null};
localStorage.setItem('zmn_visitor',state.visitor);

const dict={
ar:{navHome:'الرئيسية',navMovies:'أفلام',navSeries:'مسلسلات',navAnime:'أنمي',navTrailers:'إعلانات',navList:'قائمتي',heroEyebrow:'حكايات مختارة من زَمَن',discover:'اكتشف الآن',details:'التفاصيل',welcome:'مرحباً بك في عالم',intro:'من الحكايات الخالدة إلى الاكتشافات الجديدة، وقتك يستحق الأفضل.',continue:'تابع المشاهدة',trending:'الأكثر رواجاً',trendingSub:'الأعمال التي يتحدث عنها الجميع',series:'مسلسلات تستحق وقتك',seriesSub:'رحلات لا تنتهي بحلقة واحدة',animeTitle:'عالم آخر،<br><em>حكايات بلا حدود.</em>',animeSub:'اكتشف عوالم الأنمي المختارة في مكان واحد.',exploreAnime:'استكشف الأنمي ↗',anime:'أنمي مختار',animeSub2:'عوالم وشخصيات لا تُنسى',new:'وصل حديثاً',newSub:'أحدث الإضافات إلى مكتبة زَمَن',genresTitle:'اختر الحكاية التي تناسب مزاجك',mylist:'قائمتي',mylistSub:'احتفظ بما تريد مشاهدته لاحقاً',viewAll:'عرض الكل ↗',watch:'مشاهدة',share:'مشاركة',rateThis:'قيّم هذا العمل',comments:'التعليقات',sendComment:'إرسال التعليق',related:'قد يعجبك أيضاً',nextEpisode:'الحلقة التالية ⏭',loginToWatch:'سجّل الدخول لمشاهدة هذا المحتوى',loginRequired:'يجب تسجيل الدخول أولاً لمشاهدة المحتوى',filterAll:'الكل',filterAllGenres:'كل التصنيفات',filterAllYears:'كل السنوات',sortLatest:'الأحدث',sortPopular:'الأكثر مشاهدة',sortRating:'الأعلى تقييماً',sortTitle:'حسب الاسم',loadMore:'عرض المزيد',login:'دخول',profileHistoryTab:'سجل المشاهدة',logout:'تسجيل الخروج',saved:'أُضيف إلى قائمتي',removed:'أُزيل من قائمتي',empty:'لا يوجد محتوى هنا بعد.',noResults:'لا توجد نتائج مطابقة',episodes:'الحلقات',season:'الموسم',commentLogin:'سجّل الدخول لتكتب تعليقاً',ratingLogin:'سجّل الدخول لتقييم العمل',copyLink:'تم نسخ الرابط',welcomeBack:'أهلاً بعودتك',guestBanner:'سجّل الدخول لمشاهدة الأفلام والمسلسلات وحفظ قائمتك',loginAction:'تسجيل الدخول',browseEyebrow:'ZMN COLLECTION',browseAll:'المكتبة الكاملة',browseAllSub:'كل الأعمال في عالم زَمَن',browseMovies:'الأفلام',browseMoviesSub:'حكايات تستحق أمسيتك',browseSeries:'المسلسلات',browseSeriesSub:'رحلات لا تنتهي بحلقة واحدة',browseAnime:'عالم الأنمي',browseAnimeSub:'عوالم وشخصيات لا تُنسى',browseTrailers:'الإعلانات',browseTrailersSub:'لقطات أولى من عالم زَمَن',browseMyList:'قائمتي',browseMyListSub:'الأعمال التي حفظتها للمشاهدة لاحقاً',browseSearch:'نتائج البحث',browseGenre:'تصنيف',footer:'كل حكاية تستحق وقتاً. شكراً لأنك اخترت زَمَن.'},
en:{navHome:'Home',navMovies:'Movies',navSeries:'Series',navAnime:'Anime',navTrailers:'Trailers',navList:'My List',heroEyebrow:'CURATED STORIES FROM ZMN',discover:'Discover',details:'Details',welcome:'Welcome to the world of',intro:'From timeless tales to new discoveries, your time deserves the best.',continue:'Continue Watching',trending:'Trending Now',trendingSub:'Stories everyone is talking about',series:'Series Worth Your Time',seriesSub:'Journeys that go beyond one episode',animeTitle:'Another world,<br><em>endless stories.</em>',animeSub:'Discover the best anime worlds in one place.',exploreAnime:'Explore Anime ↗',anime:'Featured Anime',animeSub2:'Worlds and characters you never forget',new:'Just Arrived',newSub:'The latest additions to ZMN',genresTitle:'Find a story that fits your mood',mylist:'My List',mylistSub:'Save what you want to watch later',viewAll:'View All ↗',watch:'Watch',share:'Share',rateThis:'Rate this title',comments:'Comments',sendComment:'Post Comment',related:'You May Also Like',nextEpisode:'Next Episode ⏭',loginToWatch:'Sign in to watch this title',loginRequired:'Please sign in first to watch content',filterAll:'All',filterAllGenres:'All Genres',filterAllYears:'All Years',sortLatest:'Latest',sortPopular:'Most Watched',sortRating:'Top Rated',sortTitle:'A–Z',loadMore:'Load More',login:'Sign In',profileHistoryTab:'Watch History',logout:'Sign Out',saved:'Added to My List',removed:'Removed from My List',empty:'No content here yet.',noResults:'No matching titles',episodes:'Episodes',season:'Season',commentLogin:'Sign in to post a comment',ratingLogin:'Sign in to rate',copyLink:'Link copied',welcomeBack:'Welcome back',guestBanner:'Sign in to watch movies, series and save your list',loginAction:'Sign In',browseEyebrow:'ZMN COLLECTION',browseAll:'Full Library',browseAllSub:'Every title in the ZMN universe',browseMovies:'Movies',browseMoviesSub:'Stories worth your evening',browseSeries:'Series',browseSeriesSub:'Journeys beyond a single episode',browseAnime:'Anime Universe',browseAnimeSub:'Worlds and characters you never forget',browseTrailers:'Trailers',browseTrailersSub:'First glimpses from ZMN',browseMyList:'My List',browseMyListSub:'Titles saved for later',browseSearch:'Search Results',browseGenre:'Genre',footer:'Every story deserves time. Thank you for choosing ZMN.'}
};

const t=k=>dict[state.lang]?.[k]||dict.ar[k]||k;
const I18N_NODES=$$('[data-t]');
function applyLang(){
  document.documentElement.lang=state.lang;
  document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';
  localStorage.setItem('zmn_lang',state.lang);
  $('#langBtn').textContent=state.lang==='ar'?'EN':'ع';
  I18N_NODES.forEach(el=>el.textContent=t(el.dataset.t));
  $('#searchInput').placeholder=state.lang==='ar'?'ابحث عن فيلم أو مسلسل...':'Search movies, series, anime...';
  renderHero();
}
function toast(msg){const e=$('#toast');e.textContent=msg;e.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>e.classList.remove('show'),3200);}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function typeLabel(type){return ({movie:t('navMovies'),series:t('navSeries'),anime:t('navAnime'),trailer:t('navTrailers')})[type]||type;}
function posterURL(x){return x?.poster||x?.backdrop||'';}
async function api(path,opts={}){
  const res=await fetch(path,{credentials:'same-origin',headers:{'Content-Type':'application/json',...(opts.headers||{})},...opts,body:opts.body?JSON.stringify(opts.body):undefined});
  let d={};try{d=await res.json();}catch{}
  if(!res.ok){const err=new Error(d.error||`HTTP ${res.status}`);err.status=res.status;throw err;}
  return d;
}
function openModal(el){el.classList.add('open');el.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
function closeModal(el){el.classList.remove('open');el.setAttribute('aria-hidden','true');document.body.style.overflow='';}
function closeAll(){$$('.modal.open').forEach(closeModal);$('#playerMount').innerHTML='';}

/* ---------- Initial load ---------- */
async function init(){
  applyLang();
  bindUI();
  await Promise.allSettled([loadCatalog(),loadSession()]);
  renderAll();
  route();
  if(new URL(location.href).searchParams.get('reset')){
    openModal($('#resetModal'));
  }
  window.addEventListener('popstate',route);
}
async function loadCatalog(){
  const d=await api('/api/catalog?limit=100');
  state.items=d.items||[];
  state.heroItems=state.items.filter(x=>x.featured&&x.backdrop).slice(0,5);
  if(!state.heroItems.length)state.heroItems=state.items.filter(x=>x.backdrop).slice(0,5);
  if(!state.heroItems.length)state.heroItems=state.items.slice(0,5);
}
async function loadSession(){
  try{const d=await api('/api/auth/me');state.user=d.user||null;}
  catch{state.user=null;}
  if(state.user){
    const [wl,hi,act]=await Promise.allSettled([api('/api/user/watchlist'),api('/api/user/history'),api('/api/user/activity')]);
    state.watchlist=wl.status==='fulfilled'?(wl.value.items||[]):[];
    state.history=hi.status==='fulfilled'?(hi.value.items||[]):[];
    state.activity=act.status==='fulfilled'?act.value:null;
  }else{state.watchlist=[];state.history=[];state.activity=null;}
  renderProfile();
  updateGuestBanner();
  if(currentRoute?.view==='browse')fetchBrowse();
}
function updateGuestBanner(){
  const el=$('#guestBanner');if(!el)return;
  el.hidden=Boolean(state.user);
}

/* ---------- Auth gating ---------- */
function requireLogin(action){
  if(state.user)return true;
  state.pendingAction=action||null;
  $('#authHint').hidden=false;
  $('#authHint').textContent=state.lang==='ar'?'سجّل الدخول أو أنشئ حساباً لمشاهدة المحتوى وحفظ قائمتك':'Sign in or create an account to watch and save titles';
  openModal($('#authModal'));
  return false;
}
async function authSubmit(form,kind){
  const btn=form.querySelector('button[type="submit"]');btn.disabled=true;
  try{
    const fd=new FormData(form),body=Object.fromEntries(fd.entries());
    const d=await api(`/api/auth/${kind}`,{method:'POST',body});
    state.user=d.user;toast(`${t('welcomeBack')}، ${d.user.username}`);
    closeModal($('#authModal'));
    await loadSession();
    renderAll();
    if(state.pendingAction){const fn=state.pendingAction;state.pendingAction=null;fn();}
  }catch(err){toast(err.message);}
  finally{btn.disabled=false;}
}

/* ---------- Rendering ---------- */
function card(item){
  const img=posterURL(item);
  const pct=state.history.find(h=>h.id===item.id);
  const progress=pct&&pct.duration_seconds>0?Math.min(100,Math.round(pct.progress_seconds/pct.duration_seconds*100)):0;
  const saved=state.watchlist.some(w=>w.id===item.id);
  return `<article class="poster-card" data-id="${esc(item.id)}" tabindex="0" role="button" aria-label="${esc(item.title)}">
    <div class="poster-image-wrap">${img?`<img class="poster-image" src="${esc(img)}" alt="${esc(item.title)}" loading="lazy">`:`<div class="poster-fallback"><span>ز</span><b>${esc(String(item.title||'').slice(0,2))}</b></div>`}
      ${item.rating?`<span class="poster-rating">★ ${esc(item.rating)}</span>`:''}
      <span class="poster-type">${esc(typeLabel(item.type))}</span>
      ${saved?'<span class="poster-saved" title="قائمتي">✓</span>':''}
      ${progress>0?`<div class="poster-progress"><i style="width:${progress}%"></i></div>`:''}
      <div class="poster-hover"><button class="poster-play" data-play="${esc(item.id)}" aria-label="${t('watch')}">▶</button></div>
    </div>
    <h3 class="poster-title">${esc(item.title)}</h3>
    <div class="poster-sub"><span>${esc(item.year||'')}</span><span>${esc((item.genre||'').split(',')[0])}</span></div>
  </article>`;
}
function shelfHTML(id,items){const el=$(id);if(!el)return;el.innerHTML=items.map(x=>card(x)).join('')||`<p class="empty-state">${t('empty')}</p>`;}
function renderAll(){
  renderHero();
  const list=state.items;
  shelfHTML('#trendingCards',[...list].sort((a,b)=>b.views_count-a.views_count||b.featured-a.featured).slice(0,12));
  shelfHTML('#seriesCards',list.filter(x=>x.type==='series').slice(0,12));
  shelfHTML('#animeCards',list.filter(x=>x.type==='anime').slice(0,12));
  shelfHTML('#newCards',[...list].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).slice(0,12));
  shelfHTML('#myListCards',state.watchlist);
  shelfHTML('#continueCards',state.history);
  $('#continueShelf').hidden=!state.history.length;
  renderGenres();
  renderProfile();
}
function renderGenres(){
  const el=$('#genres');if(!el)return;
  const all=[...new Set(state.items.flatMap(x=>String(x.genre||'').split(',').map(s=>s.trim()).filter(Boolean)))].slice(0,10);
  if(!all.length)return;
  el.innerHTML=all.map(g=>`<button data-genre="${esc(g)}">${esc(g)} <b>↗</b></button>`).join('');
}
function renderHero(){
  const wrap=$('#heroBackdrop'),title=$('#heroTitle'),desc=$('#heroDesc'),meta=$('#heroMeta'),inds=$('#heroIndicators');
  const item=state.heroItems[state.heroIndex%Math.max(1,state.heroItems.length)];
  if(item){
    const bg=item.backdrop||item.poster;
    wrap.innerHTML=bg?`<img src="${esc(bg)}" alt="">`:'';
    title.innerHTML=`<span class="hero-kicker">${esc(typeLabel(item.type))} · ${esc(item.year||'')}</span>${esc(item.title)}`;
    desc.textContent=item.description||t('intro');
    meta.innerHTML=`<span>${esc(item.rating||'ZMN')}</span><span>${esc((item.genre||'ZMN').split(',')[0])}</span><span>${esc(item.duration||'')}</span>`;
  }else{
    wrap.innerHTML='';
    title.innerHTML=state.lang==='ar'?'كل حكاية<br><em>تترك أثراً.</em>':'Every story<br><em>leaves a mark.</em>';
    desc.textContent=t('intro');
    meta.innerHTML='<span>ZMN</span><span>Stories that stay</span>';
  }
  inds.innerHTML=state.heroItems.length>1?state.heroItems.map((_,i)=>`<button class="${i===state.heroIndex?'active':''}" data-hero="${i}" aria-label="${i+1}"></button>`).join(''):'';
}

/* ---------- Routing / dedicated pages ---------- */
const ROUTES={
  '/':{view:'home'},
  '/browse':{view:'browse',title:'browseAll',sub:'browseAllSub',eyebrow:'ZMN LIBRARY'},
  '/movies':{view:'browse',type:'movie',title:'browseMovies',sub:'browseMoviesSub',eyebrow:'MOVIES / ZMN'},
  '/series':{view:'browse',type:'series',title:'browseSeries',sub:'browseSeriesSub',eyebrow:'SERIES / ZMN'},
  '/anime':{view:'browse',type:'anime',title:'browseAnime',sub:'browseAnimeSub',eyebrow:'ANIME / ZMN'},
  '/trailers':{view:'browse',type:'trailer',title:'browseTrailers',sub:'browseTrailersSub',eyebrow:'TRAILERS / ZMN'},
  '/mylist':{view:'browse',mylist:true,title:'browseMyList',sub:'browseMyListSub',eyebrow:'MY LIST / ZMN'},
  '/search':{view:'browse',search:true,title:'browseSearch',sub:'',eyebrow:'SEARCH / ZMN'}
};
let currentRoute=ROUTES['/'];
function parseRoute(){
  const path=location.pathname.replace(/\/+$/,'')||'/';
  if(ROUTES[path])return {...ROUTES[path],path};
  if(path.startsWith('/genre/'))return {view:'browse',genre:decodeURIComponent(path.slice(7)),title:'browseGenre',sub:'',eyebrow:'GENRE / ZMN',path};
  if(path.startsWith('/title/'))return {view:'browse',id:decodeURIComponent(path.slice(7)),title:'browseAll',sub:'',eyebrow:'TITLE / ZMN',path};
  return {...ROUTES['/'],path:'/'};
}
function go(url){
  const target=url.includes('?')?url:url+'?v=2';
  if(location.pathname+location.search===target){route();return;}
  history.pushState({},'',target);route();window.scrollTo({top:0,behavior:'smooth'});
}
function route(){
  closeAll();
  currentRoute=parseRoute();
  const home=$('#homeView'),browse=$('#browseView');
  home.hidden=currentRoute.view!=='home';
  browse.hidden=currentRoute.view!=='browse';
  $$('#mainNav a').forEach(a=>{
    const href=new URL(a.getAttribute('href'),location.origin).pathname.replace(/\/+$/,'')||'/';
    a.classList.toggle('active',href===currentRoute.path);
  });
  const pageTitle=currentRoute.view==='browse'?(currentRoute.genre||t(currentRoute.title||'browseAll')):'زَمَن | ZMN';
  document.title=pageTitle==='زَمَن | ZMN'?pageTitle:`${pageTitle} | زَمَن ZMN`;
  if(currentRoute.view==='browse'){
    $('#browseEyebrow').textContent=currentRoute.eyebrow||'ZMN COLLECTION';
    $('#browseTitle').textContent=currentRoute.genre?`${currentRoute.genre}`:t(currentRoute.title||'browseAll');
    $('#browseSubtitle').textContent=t(currentRoute.sub||'browseAllSub');
    $('#typeChips').hidden=Boolean(currentRoute.mylist||currentRoute.id);
    $('#genreSelect').hidden=Boolean(currentRoute.genre||currentRoute.mylist||currentRoute.id);
    $('#yearSelect').hidden=Boolean(currentRoute.mylist||currentRoute.id);
    $$('#typeChips button').forEach(b=>b.classList.toggle('active',b.dataset.type===(currentRoute.type||'')));
    if(currentRoute.id){setTimeout(()=>openDetails(currentRoute.id),120);}
    fetchBrowse();
  }else renderAll();
}
async function fetchBrowse(loadMore=false){
  if(!loadMore)state.browseOffset=0;
  const r=currentRoute;
  let items,total;
  if(r.mylist){items=state.watchlist;total=items.length;}
  else{
    const p=new URLSearchParams({limit:'24',offset:String(state.browseOffset),sort:$('#sortSelect').value||'latest'});
    if(r.type)p.set('type',r.type);
    if(r.genre)p.set('genre',r.genre);
    const g=$('#genreSelect').value;if(g&&!r.genre)p.set('genre',g);
    const y=$('#yearSelect').value;if(y)p.set('year',y);
    const q=$('#searchInput').value.trim();if(q)p.set('q',q);
    try{const d=await api('/api/catalog?'+p);items=d.items||[];total=d.total||0;}
    catch{items=[];total=0;}
  }
  if(loadMore){state.browseOffset+=24;$('#browseGrid').innerHTML+=(items.map(x=>card(x))).join('');}
  else{$('#browseGrid').innerHTML=items.map(x=>card(x)).join('')||`<p class="empty-state">${t('noResults')}</p>`;}
  $('#resultsCount').textContent=`${total} ${state.lang==='ar'?'عمل':'titles'}`;
  $('#loadMoreBtn').hidden=items.length<24||(state.browseOffset+items.length)>=total||Boolean(r.mylist);
}

/* ---------- Details ---------- */
async function openDetails(cid){
  try{
    const d=await api('/api/content/'+encodeURIComponent(cid));
    state.detailData=d;state.active=d.item;state.seasons=d.seasons||[];
    const x=d.item;
    $('#detailCover').style.backgroundImage=x.backdrop||x.poster?`url("${esc(x.backdrop||x.poster)}")`:'none';
    $('#detailTitle').textContent=x.title+(x.title_en?`  /  ${x.title_en}`:'');
    $('#detailMeta').innerHTML=[typeLabel(x.type),x.year,x.rating?`★ ${esc(x.rating)}`:'',x.duration,x.genre].filter(Boolean).map(s=>`<span>${esc(s)}</span>`).join('');
    $('#detailDescription').textContent=x.description||t('intro');
    $('#detailLockNote').hidden=Boolean(d.canWatch);
    $('#detailSeasons').hidden=!state.seasons.length;
    renderSeasons();
    $('#detailRelated').hidden=!(d.related||[]).length;
    $('#relatedCards').innerHTML=(d.related||[]).map(y=>card(y)).join('');
    renderRating();renderComments();
    openModal($('#detailsModal'));
  }catch(err){toast(err.message);}
}
function renderSeasons(){
  const el=$('#detailSeasons');if(!state.seasons.length){el.hidden=true;return;}
  el.hidden=false;
  if(!state.currentSeason||!state.seasons.some(s=>s.id===state.currentSeason))state.currentSeason=state.seasons[0].id;
  const season=state.seasons.find(s=>s.id===state.currentSeason);
  el.innerHTML=`<div class="season-head"><h3>${t('episodes')}</h3><div class="season-tabs">${state.seasons.map(s=>`<button class="${s.id===state.currentSeason?'active':''}" data-season="${esc(s.id)}">${t('season')} ${s.season_number}</button>`).join('')}</div></div>
  <div class="episode-list">${(season.episodes||[]).map((ep,i)=>`<button class="episode-row" data-episode="${esc(ep.id)}" data-ep-index="${i}"><span class="ep-num">${String(ep.episode_number).padStart(2,'0')}</span><span class="ep-info"><b>${esc(ep.title)}</b>${ep.description?`<small>${esc(ep.description)}</small>`:''}</span><span class="ep-dur">${esc(ep.duration||'')}</span><span class="ep-play">▶</span></button>`).join('')||`<p class="empty-state">${t('empty')}</p>`}</div>`;
}
async function renderRating(){
  const cid=state.active?.id;if(!cid)return;
  if(!state.ratingCache[cid]){try{state.ratingCache[cid]=await api('/api/ratings?content_id='+encodeURIComponent(cid));}catch{state.ratingCache[cid]={average:0,count:0};}}
  const r=state.ratingCache[cid];
  $('#ratingAverage').textContent=r.average?`★ ${r.average} (${r.count})`:'—';
  $('#ratingButtons').innerHTML=Array.from({length:10},(_,i)=>`<button data-score="${i+1}" class="${state.ratings[cid]===i+1?'selected':''}">${i+1}</button>`).join('');
}
async function renderComments(){
  const cid=state.active?.id;if(!cid)return;
  if(!state.commentCache[cid]){try{state.commentCache[cid]=(await api('/api/comments?content_id='+encodeURIComponent(cid))).items||[];}catch{state.commentCache[cid]=[];}}
  const list=state.commentCache[cid];
  $('#commentList').innerHTML=list.map(c=>`<div class="comment-item"><strong>${esc(c.username)}</strong><time>${esc(String(c.created_at||'').slice(0,16))}</time><p>${esc(c.body)}</p></div>`).join('')||`<p class="empty-state">${t('empty')}</p>`;
}
async function toggleSave(cid){
  if(!requireLogin(()=>toggleSave(cid)))return;
  const has=state.watchlist.some(w=>w.id===cid);
  try{
    await api('/api/user/watchlist',{method:has?'DELETE':'POST',body:{content_id:cid}});
    state.watchlist=has?state.watchlist.filter(w=>w.id!==cid):[...await api('/api/user/watchlist').then(d=>d.items||[]),];
    if(!has){const d=await api('/api/user/watchlist');state.watchlist=d.items||[];}
    toast(has?t('removed'):t('saved'));renderAll();
  }catch(err){toast(err.message);}
}

/* ---------- Player (login required) ---------- */
function playVideo(url,kind,title,episodeId){
  if(!requireLogin(()=>playVideo(url,kind,title,episodeId)))return;
  if(!url){toast('لا يوجد رابط فيديو لهذا العمل بعد');return;}
  const mount=$('#playerMount');
  const safe=esc(url);
  const isEmbed=/youtube|youtu\.be|vimeo|iframe|embed/i.test(url);
  mount.innerHTML=isEmbed
    ?`<iframe src="${safe}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="no-referrer"></iframe>`
    :`<video src="${safe}" controls autoplay playsinline></video>`;
  $('#playerTitle').textContent=title||'';
  $('#nextEpisodeBtn').hidden=!episodeId;
  openModal($('#playerModal'));
  const cid=state.active?.id;
  if(cid){
    api('/api/views',{method:'POST',body:{content_id:cid,visitor_id:state.visitor}}).catch(()=>{});
    const vid=mount.querySelector('video');
    if(vid){
      let last=0;
      vid.addEventListener('timeupdate',()=>{
        const now=Math.floor(vid.currentTime);
        if(now-last>=10){last=now;api('/api/user/history',{method:'POST',body:{content_id:cid,progress_seconds:now,duration_seconds:Math.floor(vid.duration)||0}}).catch(()=>{});}
      });
      vid.addEventListener('ended',()=>{api('/api/user/history',{method:'POST',body:{content_id:cid,progress_seconds:0,duration_seconds:Math.floor(vid.duration)||0}}).catch(()=>{});});
    }
  }
}
function playTitle(cid){
  const x=state.items.find(i=>i.id===cid)||state.detailData?.item;
  if(!x)return;
  if(!requireLogin(()=>playTitle(cid)))return;
  openDetails(cid).then(async()=>{
    const d=state.detailData;if(!d||!d.canWatch)return;
    if(state.seasons.length){
      const season=state.seasons.find(s=>s.id===state.currentSeason)||state.seasons[0];
      const ep=(season.episodes||[])[0];
      if(ep){closeModal($('#detailsModal'));state.currentEpisode=0;playVideo(ep.video_url,ep.video_kind,`${x.title} — ${ep.title}`,ep.id);return;}
    }
    closeModal($('#detailsModal'));
    playVideo(d.item.video_url,d.item.video_kind,x.title,null);
  });
}
function nextEpisode(){
  const season=state.seasons.find(s=>s.id===state.currentSeason);
  if(!season)return;
  const eps=season.episodes||[],next=(state.currentEpisode??-1)+1;
  if(next<eps.length){state.currentEpisode=next;const ep=eps[next];playVideo(ep.video_url,ep.video_kind,`${state.active?.title||''} — ${ep.title}`,ep.id);}
  else{toast(state.lang==='ar'?'انتهت الحلقات':'No more episodes');closeModal($('#playerModal'));}
}

/* ---------- Events ---------- */
function bindUI(){
  document.addEventListener('click',e=>{
    const close=e.target.closest('[data-close]');if(close){closeAll();return;}
    const link=e.target.closest('a[data-link]');if(link){e.preventDefault();go(link.getAttribute('href'));return;}
    const play=e.target.closest('[data-play]');if(play){e.stopPropagation();playTitle(play.dataset.play);return;}
    const cardEl=e.target.closest('.poster-card');if(cardEl){openDetails(cardEl.dataset.id);return;}
    const heroDot=e.target.closest('[data-hero]');if(heroDot){state.heroIndex=Number(heroDot.dataset.hero);renderHero();return;}
    const genre=e.target.closest('[data-genre]');if(genre){go('/genre/'+encodeURIComponent(genre.dataset.genre));return;}
    const typeChip=e.target.closest('#typeChips button');if(typeChip){
      const map={movie:'/movies?v=2',series:'/series?v=2',anime:'/anime?v=2',trailer:'/trailers?v=2','':'/browse?v=2'};
      go(map[typeChip.dataset.type]||'/browse?v=2');return;
    }
    const seasonBtn=e.target.closest('[data-season]');if(seasonBtn){state.currentSeason=seasonBtn.dataset.season;renderSeasons();return;}
    const epBtn=e.target.closest('[data-episode]');if(epBtn){state.currentEpisode=Number(epBtn.dataset.epIndex);const ep=state.seasons.find(s=>s.id===state.currentSeason)?.episodes?.[state.currentEpisode];if(ep){closeModal($('#detailsModal'));playVideo(ep.video_url,ep.video_kind,`${state.active?.title||''} — ${ep.title}`,ep.id);}return;}
    const score=e.target.closest('[data-score]');if(score){
      if(!requireLogin(()=>score.click()))return;
      api('/api/ratings',{method:'POST',body:{content_id:state.active.id,score:Number(score.dataset.score)}}).then(()=>{state.ratings[state.active.id]=Number(score.dataset.score);delete state.ratingCache[state.active.id];renderRating();toast(state.lang==='ar'?'تم حفظ تقييمك':'Rating saved');}).catch(err=>toast(err.message));
      return;
    }
    const authTab=e.target.closest('[data-auth-tab]');if(authTab){
      $$('[data-auth-tab]').forEach(b=>b.classList.toggle('selected',b===authTab));
      $('#loginForm').hidden=authTab.dataset.authTab!=='login';$('#registerForm').hidden=authTab.dataset.authTab!=='register';$('#recoverForm').hidden=authTab.dataset.authTab!=='recover';return;
    }
    const profTab=e.target.closest('[data-profile-tab]');if(profTab){
      $$('[data-profile-tab]').forEach(b=>b.classList.toggle('active',b===profTab));renderProfileList(profTab.dataset.profileTab);return;
    }
    if(e.target.closest('#detailPlay')){playTitle(state.active?.id);return;}
    if(e.target.closest('#detailSave')){toggleSave(state.active?.id);return;}
    if(e.target.closest('#detailShare')){const u=location.origin+'/title/'+encodeURIComponent(state.active?.id||'');navigator.clipboard?.writeText(u).catch(()=>{});toast(t('copyLink'));return;}
    if(e.target.closest('#heroPlay')){const x=state.heroItems[state.heroIndex%Math.max(1,state.heroItems.length)];playTitle(x?.id);return;}
    if(e.target.closest('#heroInfo')){const x=state.heroItems[state.heroIndex%Math.max(1,state.heroItems.length)];if(x)openDetails(x.id);return;}
    if(e.target.closest('#guestLoginBtn')){requireLogin();return;}
    if(e.target.closest('#profileBtn')){
      if(state.user){openModal($('#profileModal'));renderProfileList('history');}
      else requireLogin();
      return;
    }
    if(e.target.closest('#logoutBtn')){api('/api/auth/logout',{method:'POST'}).finally(()=>{state.user=null;state.watchlist=[];state.history=[];closeAll();loadSession();renderAll();toast(state.lang==='ar'?'تم تسجيل الخروج':'Signed out');});return;}
    if(e.target.closest('#nextEpisodeBtn')){nextEpisode();return;}
    if(e.target.closest('#mobileMenu')){$('#mainNav').classList.toggle('open');return;}
    if(e.target.closest('#langBtn')){state.lang=state.lang==='ar'?'en':'ar';applyLang();renderAll();return;}
    if(e.target.closest('#loadMoreBtn')){fetchBrowse(true);return;}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')closeAll();
    if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#searchInput').focus();}
  });
  let searchTimer;$('#searchInput').addEventListener('input',()=>{
    clearTimeout(searchTimer);
    searchTimer=setTimeout(()=>{
      const q=$('#searchInput').value.trim();
      if(q&&currentRoute.view==='home'){go('/search?v=2&q='+encodeURIComponent(q));return;}
      if(currentRoute.view==='browse')fetchBrowse();
    },300);
  });
  $('#loginForm').addEventListener('submit',e=>{e.preventDefault();authSubmit(e.currentTarget,'login');});
  $('#registerForm').addEventListener('submit',e=>{e.preventDefault();authSubmit(e.currentTarget,'register');});
  $('#recoverForm').addEventListener('submit',async e=>{
    e.preventDefault();const btn=e.currentTarget.querySelector('button[type="submit"]');btn.disabled=true;
    try{const d=await api('/api/auth/recovery',{method:'POST',body:Object.fromEntries(new FormData(e.currentTarget).entries())});toast(d.message||'تم إرسال الطلب');e.currentTarget.reset();closeModal($('#authModal'));}
    catch(err){toast(err.message);}finally{btn.disabled=false;}
  });
  $('#resetForm').addEventListener('submit',async e=>{
    e.preventDefault();const fd=new FormData(e.currentTarget),password=String(fd.get('password')||''),confirm=String(fd.get('confirm')||'');
    if(password!==confirm){toast('كلمتا المرور غير متطابقتين');return;}
    const token=new URL(location.href).searchParams.get('reset')||'';if(!token){toast('رابط الاستعادة غير صالح');return;}
    try{await api('/api/auth/recovery?token='+encodeURIComponent(token),{method:'PUT',body:{password}});toast('تم تحديث كلمة المرور، سجّل الدخول الآن');closeAll();history.replaceState({},'',location.pathname);requireLogin();}
    catch(err){toast(err.message);}
  });
  $('#commentForm').addEventListener('submit',async e=>{
    e.preventDefault();if(!requireLogin(()=>$('#commentForm').requestSubmit()))return;
    const body=$('#commentText').value.trim();if(!body)return;
    try{await api('/api/comments',{method:'POST',body:{content_id:state.active.id,body}});$('#commentText').value='';delete state.commentCache[state.active.id];renderComments();toast(state.lang==='ar'?'تم نشر تعليقك':'Comment posted');}
    catch(err){toast(err.message);}
  });
  ['#genreSelect','#yearSelect','#sortSelect'].forEach(s=>$(s).addEventListener('change',()=>fetchBrowse()));
  $('#heroIndicators').addEventListener('click',()=>{});
  setInterval(()=>{if(state.heroItems.length>1&&currentRoute.view==='home'&&!document.hidden){state.heroIndex=(state.heroIndex+1)%state.heroItems.length;renderHero();}},7000);
}
function renderProfile(){
  const u=state.user;
  $('#profileLabel').textContent=u?u.username:t('login');
  $('#avatarMini').textContent=u?(u.username[0]||'ز').toUpperCase():'ز';
  if(u){
    const c=state.activity?.counts||{};
    $('#profileName').textContent=u.username;$('#profileEmail').textContent=u.email||'';$('#profileAvatar').textContent=(u.username[0]||'ز').toUpperCase();
    $('#profileStats').innerHTML=`<div><b>${c.watched??state.history.length}</b><span>${t('profileHistoryTab')}</span></div><div><b>${c.saved??state.watchlist.length}</b><span>${t('navList')}</span></div><div><b>${c.rated??0}</b><span>تقييماتي</span></div><div><b>${c.commented??0}</b><span>تعليقاتي</span></div><div><b>${esc(u.role)}</b><span>Role</span></div>`;
    renderProfileList('history');
  }
}
function renderProfileList(tab){
  const act=state.activity||{};
  let html='';
  if(tab==='history'){
    const items=act.history||state.history;
    html=items.map(x=>`<button class="history-row" data-id="${esc(x.id)}"><span class="history-thumb">${posterURL(x)?`<img src="${esc(posterURL(x))}" alt="">`:'ز'}</span><span><b>${esc(x.title)}</b><small>${esc(typeLabel(x.type))} · ${esc(x.year||'')}${x.watched_at?' · '+esc(String(x.watched_at).slice(0,10)):''}</small></span><span class="history-arrow">↗</span></button>`).join('');
  }else if(tab==='watchlist'){
    const items=act.watchlist||state.watchlist;
    html=items.map(x=>`<button class="history-row" data-id="${esc(x.id)}"><span class="history-thumb">${posterURL(x)?`<img src="${esc(posterURL(x))}" alt="">`:'ز'}</span><span><b>${esc(x.title)}</b><small>${esc(typeLabel(x.type))} · ${esc(x.year||'')}</small></span><span class="history-arrow">↗</span></button>`).join('');
  }else if(tab==='ratings'){
    html=(act.ratings||[]).map(x=>`<button class="history-row" data-id="${esc(x.id)}"><span class="history-thumb">${posterURL(x)?`<img src="${esc(posterURL(x))}" alt="">`:'ز'}</span><span><b>${esc(x.title)}</b><small>★ ${esc(x.score)}/10 · ${esc(String(x.rated_at||'').slice(0,10))}</small></span><span class="history-arrow">↗</span></button>`).join('');
  }else if(tab==='comments'){
    html=(act.comments||[]).map(x=>`<button class="history-row" data-id="${esc(x.content_id)}"><span class="history-thumb">ت</span><span><b>${esc(x.title)}</b><small>${esc(String(x.created_at||'').slice(0,16))} · ${x.status==='hidden'?'مخفي':'ظاهر'}</small><p style="margin:4px 0 0">${esc(x.body)}</p></span><span class="history-arrow">↗</span></button>`).join('');
  }
  $('#profileList').innerHTML=html||`<p class="empty-state">${t('empty')}</p>`;
  $$('#profileList .history-row').forEach(b=>b.addEventListener('click',()=>{closeModal($('#profileModal'));openDetails(b.dataset.id);}));
}

init();
