/* ZMN — Stories that stay */
const $=s=>document.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const state={
  items:[],user:null,active:null,lang:localStorage.getItem('zmn_lang')||'ar',
  visitor:localStorage.getItem('zmn_visitor')||crypto.randomUUID().replaceAll('-',''),
  history:[],watchlist:[],ratings:{},activity:null,heroIndex:0,heroItems:[],
  browseOffset:0,browseTotal:0,pendingAction:null,seasons:[],currentSeason:null,
  currentEpisode:null,commentCache:{},ratingCache:{},detailData:null,
  episodeData:null,movieData:null,currentEpisodeId:null,social:{},customCategories:[],activeProfileTab:'history',
  seriesRatingCache:{},pendingDownload:'',gateVisited:'',sort:'latest',searchTimer:null,allItemsLoaded:false,profileShowAll:false
};
localStorage.setItem('zmn_visitor',state.visitor);

const dict={
  ar:{navHome:'الرئيسية',navMovies:'أفلام',navSeries:'مسلسلات',navAnime:'أنمي',navList:'قائمتي',heroEyebrow:'حكايات مختارة من زَمَن',discover:'اكتشف الآن',details:'التفاصيل',welcome:'مرحباً بك في عالم',intro:'من الحكايات الخالدة إلى الاكتشافات الجديدة، وقتك يستحق الأفضل.',continue:'تابع المشاهدة',trending:'الأكثر رواجاً',trendingSub:'الأعمال التي يتحدث عنها الجميع',series:'مسلسلات تستحق وقتك',seriesSub:'رحلات لا تنتهي بحلقة واحدة',animeTitle:'عالم آخر،<br><em>حكايات بلا حدود.</em>',animeSub:'اكتشف عوالم الأنمي المختارة في مكان واحد.',exploreAnime:'استكشف الأنمي ↗',anime:'أنمي مختار',animeSub2:'عوالم وشخصيات لا تُنسى',new:'وصل حديثاً',newSub:'أحدث الإضافات إلى مكتبة زَمَن',genresTitle:'اختر الحكاية التي تناسب مزاجك',categoriesSub:'مجموعات تجمع الأنمي والمسلسلات تحت رابط واحد.',mylist:'قائمتي',mylistSub:'احتفظ بما تريد مشاهدته لاحقاً',viewAll:'عرض الكل ↗',watch:'مشاهدة',share:'مشاركة',rateThis:'قيّم هذا العمل',rateEpisode:'قيّم هذه الحلقة',comments:'التعليقات',episodeComments:'تعليقات هذه الحلقة',sendComment:'إرسال التعليق',related:'قد يعجبك أيضاً',nextEpisode:'الحلقة التالية ⏭',loginToWatch:'سجّل الدخول لمشاهدة هذا المحتوى',loginRequired:'يجب تسجيل الدخول أولاً لمشاهدة المحتوى',filterAll:'الكل',filterAllGenres:'كل التصنيفات',filterAllYears:'كل السنوات',sortLatest:'الأحدث',sortPopular:'الأكثر مشاهدة',sortRating:'الأعلى تقييماً',sortTitle:'حسب الاسم',sortYear:'حسب السنة',loadMore:'عرض المزيد',login:'دخول',profileHistoryTab:'سجل المشاهدة',profileWatchlist:'قائمتي',profileRatings:'تقييماتي',profileComments:'تعليقاتي',logout:'تسجيل الخروج',saved:'أُضيف إلى قائمتي',removed:'أُزيل من قائمتي',addToList:'أضف لقائمتي',inList:'في قائمتي',empty:'لا يوجد محتوى هنا بعد.',noResults:'لا توجد نتائج مطابقة',episodes:'الحلقات',season:'الموسم',commentLogin:'سجّل الدخول لتكتب تعليقاً',ratingLogin:'سجّل الدخول لتقييم العمل',ratingHint:'اختر عدد النجوم (1 إلى 5)',copyLink:'تم نسخ الرابط',welcomeBack:'أهلاً بعودتك',guestBanner:'سجّل الدخول لمشاهدة الأفلام والمسلسلات وحفظ قائمتك',loginAction:'تسجيل الدخول',browseEyebrow:'ZMN COLLECTION',browseAll:'المكتبة الكاملة',browseAllSub:'كل الأعمال في عالم زَمَن',browseMovies:'الأفلام',browseMoviesSub:'حكايات تستحق أمسيتك',browseSeries:'المسلسلات',browseSeriesSub:'رحلات لا تنتهي بحلقة واحدة',browseAnime:'عالم الأنمي',browseAnimeSub:'عوالم وشخصيات لا تُنسى',browseMyList:'قائمتي',browseMyListSub:'الأعمال التي حفظتها للمشاهدة لاحقاً',browseSearch:'نتائج البحث',browseGenre:'تصنيف',backToSeries:'العودة إلى العمل',prevEpisode:'الحلقة السابقة',allEpisodes:'كل الحلقات',downloadEpisode:'تحميل الحلقة',ratingOf:'تقييمك',seriesAverage:'متوسط المسلسل',seriesRatingHint:'متوسط تقييم الحلقات',ratingSaved:'تم حفظ تقييمك',commentPosted:'تم نشر تعليقك',seriesComments:'تعليقات العمل',footer:'كل حكاية تستحق وقتاً. شكراً لأنك اخترت زَمَن.',topRated:'أعلى 10 أعمال تقييماً',topRatedSub:'الأعمال الأعلى تقييماً من مستخدمي زَمَن',gateTitle:'زيارة القناة قبل التحميل',gateMsg:'لتحميل الحلقة، يرجى زيارة قناتنا أولاً ثم الضغط على زر التحميل.',visitChannel:'↗ زيارة القناة',gateVisitFirst:'يجب زيارة القناة أولاً لتفعيل التحميل',gateReady:'تم تسجيل الزيارة — يمكنك التحميل الآن',searchAll:'عرض كل النتائج',searchEmpty:'لا توجد نتائج مطابقة',comingSoon:'قريباً سيعرض',comingSoonBadge:'قريباً',comingSoonNote:'قريباً سيعرض — لم يُطرح بعد',rateMovie:'قيّم هذا الفيلم',movieComments:'تعليقات هذا الفيلم',downloadMovie:'تحميل الفيلم',showMore:'إظهار المزيد',showLess:'إظهار أقل'},
  en:{navHome:'Home',navMovies:'Movies',navSeries:'Series',navAnime:'Anime',navList:'My List',heroEyebrow:'CURATED STORIES FROM ZMN',discover:'Discover',details:'Details',welcome:'Welcome to the world of',intro:'From timeless tales to new discoveries, your time deserves the best.',continue:'Continue Watching',trending:'Trending Now',trendingSub:'Stories everyone is talking about',series:'Series Worth Your Time',seriesSub:'Journeys that go beyond one episode',animeTitle:'Another world,<br><em>endless stories.</em>',animeSub:'Discover the best anime worlds in one place.',exploreAnime:'Explore Anime ↗',anime:'Featured Anime',animeSub2:'Worlds and characters you never forget',new:'Just Arrived',newSub:'The latest additions to ZMN',genresTitle:'Find a story that fits your mood',categoriesSub:'Explore anime and series together through one collection link.',mylist:'My List',mylistSub:'Save what you want to watch later',viewAll:'View All ↗',watch:'Watch',share:'Share',rateThis:'Rate this title',rateEpisode:'Rate this episode',comments:'Comments',episodeComments:'Episode discussion',sendComment:'Post Comment',related:'You May Also Like',nextEpisode:'Next Episode ⏭',loginToWatch:'Sign in to watch this title',loginRequired:'Please sign in first to watch content',filterAll:'All',filterAllGenres:'All Genres',filterAllYears:'All Years',sortLatest:'Latest',sortPopular:'Most Watched',sortRating:'Top Rated',sortTitle:'A–Z',sortYear:'By Year',loadMore:'Load More',login:'Sign In',profileHistoryTab:'Watch History',profileWatchlist:'My List',profileRatings:'My Ratings',profileComments:'My Comments',logout:'Sign Out',saved:'Added to My List',removed:'Removed from My List',addToList:'Add to My List',inList:'In My List',empty:'No content here yet.',noResults:'No matching titles',episodes:'Episodes',season:'Season',commentLogin:'Sign in to post a comment',ratingLogin:'Sign in to rate',ratingHint:'Choose 1 to 5 stars',copyLink:'Link copied',welcomeBack:'Welcome back',guestBanner:'Sign in to watch movies, series and save your list',loginAction:'Sign In',browseEyebrow:'ZMN COLLECTION',browseAll:'Full Library',browseAllSub:'Every title in the ZMN universe',browseMovies:'Movies',browseMoviesSub:'Stories worth your evening',browseSeries:'Series',browseSeriesSub:'Journeys beyond a single episode',browseAnime:'Anime Universe',browseAnimeSub:'Worlds and characters you never forget',browseMyList:'My List',browseMyListSub:'Titles saved for later',browseSearch:'Search Results',browseGenre:'Genre',backToSeries:'Back to title',prevEpisode:'Previous Episode',allEpisodes:'All Episodes',downloadEpisode:'Download episode',ratingOf:'Your rating',seriesAverage:'Series average',seriesRatingHint:'Average of episode ratings',ratingSaved:'Rating saved',commentPosted:'Comment posted',seriesComments:'Title comments',footer:'Every story deserves time. Thank you for choosing ZMN.',topRated:'Top 10 Rated Titles',topRatedSub:'The highest rated titles on ZMN',gateTitle:'Visit our channel before downloading',gateMsg:'Please visit our channel first, then press the download button.',visitChannel:'↗ Visit Channel',gateVisitFirst:'Visit the channel first to unlock downloading',gateReady:'Visit recorded — you can download now',searchAll:'View all results',searchEmpty:'No matching titles',comingSoon:'Coming Soon',comingSoonBadge:'Soon',comingSoonNote:'Coming Soon — not released yet',rateMovie:'Rate this movie',movieComments:'Movie discussion',downloadMovie:'Download movie',showMore:'Show more',showLess:'Show less'}
};

const t=k=>dict[state.lang]?.[k]||dict.ar[k]||k;
function applyLang(){
  document.documentElement.lang=state.lang;
  document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';
  localStorage.setItem('zmn_lang',state.lang);
  $('#langBtn').textContent=state.lang==='ar'?'EN':'ع';
  $$('[data-t]').forEach(el=>{const v=t(el.dataset.t);if(v.includes('<'))el.innerHTML=v;else el.textContent=v;});
  $('#searchInput').placeholder=state.lang==='ar'?'ابحث عن فيلم أو مسلسل...':'Search movies, series, anime...';
  renderHero();updateSaveUI();renderProfile();updateDownloadButton();
  if(state.active){
    $('#detailPlayLabel').textContent=state.active.coming_soon?t('comingSoon'):((state.active.type==='series'||state.active.type==='anime')?(state.lang==='ar'?'اختر الحلقة':'Choose Episode'):t('watch'));
    $('#detailPlay').disabled=Boolean(state.active.coming_soon);
  }
  updateWatchLabels();
  if(currentRoute?.view==='episode')loadEpisode(currentRoute.episodeId);
  if(currentRoute?.view==='movie')loadMovie(currentRoute.contentId);
}
function updateWatchLabels(){
  const movie=currentRoute?.view==='movie';
  const ar=state.lang==='ar';
  $('#watchRatingEyebrow').textContent=movie?'RATE THIS MOVIE':'RATE THIS EPISODE';
  $('#watchRatingHeading').textContent=movie?t('rateMovie'):t('rateEpisode');
  $('#watchCommentsEyebrow').textContent=movie?'MOVIE DISCUSSION':'EPISODE DISCUSSION';
  $('#watchCommentsHeading').textContent=movie?t('movieComments'):t('episodeComments');
  $('#episodeCommentText').placeholder=movie
    ?(ar?'شارك رأيك في هذا الفيلم باحترام...':'Share your thoughts on this movie respectfully...')
    :(ar?'شارك رأيك في هذه الحلقة باحترام...':'Share your thoughts on this episode respectfully...');
}
function toast(msg){const e=$('#toast');e.textContent=msg;e.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>e.classList.remove('show'),3200);}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function normAr(s){return String(s??'').toLowerCase().replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();}
function matchItem(item,q){
  const tokens=normAr(q).split(' ').filter(Boolean);
  if(!tokens.length)return true;
  const hay=normAr([item.title,item.title_en,item.genre,item.description,item.year,typeLabel(item.type)].join(' '));
  return tokens.every(tok=>hay.includes(tok));
}
function typeLabel(type){return ({movie:t('navMovies'),series:t('navSeries'),anime:t('navAnime')})[type]||type;}
function posterURL(x){return x?.poster||x?.backdrop||'';}
function avg5(v){return Number(v)>0?(Number(v)/2).toFixed(1):'—';}
function starText(score){return score?`★ ${avg5(score)} / 5`:'—';}
async function api(path,opts={}){
  const res=await fetch(path,{credentials:'same-origin',...opts,headers:{'Content-Type':'application/json',...(opts.headers||{})},body:opts.body?JSON.stringify(opts.body):undefined});
  let d={};try{d=await res.json();}catch{}
  if(!res.ok){const err=new Error(d.error||`HTTP ${res.status}`);err.status=res.status;throw err;}
  return d;
}
function openModal(el){el.classList.add('open');el.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
function closeModal(el){el.classList.remove('open');el.setAttribute('aria-hidden','true');document.body.style.overflow='';}
function closeAll(){$$('.modal.open').forEach(closeModal);$('#playerMount').innerHTML='';$('#modalServerBar').hidden=true;$('#modalPlayerStatus').hidden=true;}
function openReportModal(){const f=$('#reportForm'),episode=currentRoute.view==='episode'?state.episodeData:null,content=episode?.content||( $('#detailsModal').classList.contains('open')?state.active:null);f.reset();f.elements.content_id.value=content?.id||'';f.elements.episode_id.value=episode?.episode.id||'';f.elements.page_path.value=location.pathname;openModal($('#reportModal'))}

/* ---------- Initial load ---------- */
async function init(){
  applyLang();
  bindUI();
  await Promise.allSettled([loadCatalog(),loadSession(),loadSocial(),loadCustomCategories()]);
  renderAll();
  route();
  const resetToken=new URL(location.href).searchParams.get('reset')||'';
  if(resetToken){$('#resetCode').value=resetToken;openModal($('#resetModal'));verifyResetToken(resetToken);}
  window.addEventListener('popstate',route);
}
async function loadCatalog(){
  const d=await api('/api/catalog?limit=100');
  state.items=(d.items||[]).filter(x=>x.type!=='trailer');
  state.heroItems=state.items.filter(x=>x.featured&&x.backdrop).slice(0,5);
  if(!state.heroItems.length)state.heroItems=state.items.filter(x=>x.backdrop).slice(0,5);
  if(!state.heroItems.length)state.heroItems=state.items.slice(0,5);
  updateGenreOptions();
}
async function ensureAllItems(){
  if(state.allItemsLoaded)return;
  if(state.items.length<100){state.allItemsLoaded=true;return;}
  let offset=state.items.length,total=Infinity;
  while(offset<1000&&offset<total){
    try{
      const d=await api('/api/catalog?limit=100&offset='+offset);
      const rows=(d.items||[]).filter(x=>x.type!=='trailer');
      state.items.push(...rows);
      total=Number(d.total)||0;
      offset+=100;
      if(rows.length<100)break;
    }catch{break;}
  }
  state.allItemsLoaded=true;
  updateGenreOptions();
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
  renderProfile();updateSaveUI();updateGuestBanner();
  if(currentRoute?.view==='browse')fetchBrowse();
  if(currentRoute?.view==='episode')loadEpisode(currentRoute.episodeId);
  if(currentRoute?.view==='movie')loadMovie(currentRoute.contentId);
}
async function refreshActivity(){
  if(!state.user)return;
  try{state.activity=await api('/api/user/activity');renderProfile();renderProfileList(state.activeProfileTab);}catch{}
}
async function loadSocial(){
  try{state.social=await api('/api/settings');}catch{state.social={};}
  renderSocial();
}
async function loadCustomCategories(){
  try{state.customCategories=(await api('/api/categories')).items||[];}catch{state.customCategories=[];}
  updateGenreOptions();
}
function categoryURL(category){return `/category/${encodeURIComponent(category.id)}/${encodeURIComponent(category.name)}`}
function updateGenreOptions(){
  const select=$('#genreSelect');
  if(select){
    const selected=select.value,categoryNames=new Set(state.customCategories.map(x=>x.name.toLocaleLowerCase()));
    const legacy=[...new Set(state.items.flatMap(x=>String(x.genre||'').split(',').map(g=>g.trim()).filter(Boolean)))].filter(name=>!categoryNames.has(name.toLocaleLowerCase()));
    select.innerHTML=`<option value="" data-t="filterAllGenres">${esc(t('filterAllGenres'))}</option>`+
      state.customCategories.map(c=>`<option value="category:${esc(c.id)}">${esc(c.name)} · تصنيف</option>`).join('')+
      legacy.map(name=>`<option value="genre:${esc(name)}">${esc(name)}</option>`).join('');
    if([...select.options].some(option=>option.value===selected))select.value=selected;
  }
  updateYearOptions();
  renderGenres();
}
function updateYearOptions(){
  const select=$('#yearSelect');
  if(!select)return;
  const selected=select.value;
  const years=[...new Set(state.items.map(x=>Number(x.year)).filter(y=>y>=1888&&y<=2100))].sort((a,b)=>b-a);
  select.innerHTML=`<option value="" data-t="filterAllYears">${esc(t('filterAllYears'))}</option>`+
    years.map(y=>`<option value="${y}">${y}</option>`).join('');
  if([...select.options].some(option=>option.value===selected))select.value=selected;
}
const SOCIAL_META={tiktok:{icon:'♪',label:'تيك توك'},youtube:{icon:'▶',label:'يوتيوب'},telegram:{icon:'✈',label:'تيليجرام'}};
function renderSocial(){
  const el=$('#socialLinks');if(!el)return;
  el.innerHTML=Object.entries(SOCIAL_META).filter(([k])=>state.social?.[k])
    .map(([k,m])=>`<a class="social-pill" href="${esc(state.social[k])}" target="_blank" rel="noopener noreferrer" aria-label="${m.label}" title="${m.label}">${m.icon}</a>`).join('');
}
function applySiteSettings(){
  const s=state.social||{};
  if(/^#[0-9a-f]{6}$/i.test(s.brand_color||''))document.documentElement.style.setProperty('--red',s.brand_color);
  if(/^#[0-9a-f]{6}$/i.test(s.accent_color||''))document.documentElement.style.setProperty('--red2',s.accent_color);
  $('#siteTitle').textContent=s.site_title||'زَمَن.';
  $('#siteTagline').textContent=s.site_tagline||t('intro');
  $('#footerText').textContent=s.footer_text||t('footer');
  for(const name of ['series','genres','watchlist']){
    const el=$(`[data-site-section="${name}"]`);if(el)el.hidden=s[`show_${name}`]==='0';
  }
  $('#continueShelf').hidden=!state.history.length||s.show_continue==='0';
  for(const id of ['#commentForm','#episodeCommentForm']){const form=$(id);if(form)form.hidden=s.allow_comments==='0';}
  for(const id of ['#ratingButtons','#episodeStars']){const stars=$(id);if(stars)stars.hidden=s.allow_ratings==='0';}
  updateDownloadButton();
}
function updateGuestBanner(){const el=$('#guestBanner');if(el)el.hidden=Boolean(state.user);}

/* ---------- Views, watch history & download gate ---------- */
function gateConfig(){
  const s=state.social||{};
  const channel=['telegram','youtube','tiktok'].includes(s.download_gate_channel)?s.download_gate_channel:'telegram';
  const url=s.download_gate_url||s[channel]||'';
  return {enabled:s.download_gate_enabled==='1',channel,url,label:SOCIAL_META[channel]?.label||'تيليجرام'};
}
function updateDownloadButton(){
  const btn=$('#episodeDownloadBtn');if(!btn)return;
  const movie=currentRoute?.view==='movie';
  const url=movie?(state.movieData?.canWatch?(state.movieData.item?.download_url||''):''):(state.episodeData?.episode?.download_url||'');
  state.pendingDownload=movie?url:(state.episodeData?.canWatch?url:'');
  btn.hidden=!state.pendingDownload;
  btn.textContent=movie?t('downloadMovie'):t('downloadEpisode');
}
function handleDownloadClick(){
  const url=state.pendingDownload;if(!url)return;
  const gate=gateConfig();
  if(!gate.enabled||!gate.url){window.open(url,'_blank','noopener,noreferrer');return;}
  openDownloadGate(gate);
}
function openDownloadGate(gate){
  const key='zmn_gate:'+gate.url;
  state.gateVisited=sessionStorage.getItem(key)||'';
  $('#gateTitle').innerHTML=`${esc(t('gateTitle'))} <small>ZMN DOWNLOAD</small>`;
  $('#gateMessage').textContent=t('gateMsg');
  $('#gateChannelBtn').href=gate.url;
  $('#gateChannelBtn').textContent=`${SOCIAL_META[gate.channel]?.icon||'↗'} ${t('visitChannel')} (${gate.label})`;
  $('#gateNote').textContent=state.gateVisited===gate.url?t('gateReady'):t('gateVisitFirst');
  $('#gateNote').className='token-note '+(state.gateVisited===gate.url?'ok':'');
  $('#gateDownloadBtn').disabled=state.gateVisited!==gate.url;
  openModal($('#downloadGateModal'));
}
async function recordView(cid,epid=''){
  if(!cid)return;
  try{
    const d=await api('/api/views',{method:'POST',body:{content_id:cid,episode_id:epid,visitor_id:state.visitor}});
    if(d.counted){
      const x=state.items.find(i=>i.id===cid);
      if(x)x.views_count=(Number(x.views_count)||0)+1;
    }
  }catch{}
}
async function recordWatch(cid,progress=0,duration=0){
  if(!state.user||!cid)return;
  try{
    await api('/api/user/history',{method:'POST',body:{content_id:cid,progress_seconds:progress,duration_seconds:duration}});
    const d=await api('/api/user/history');
    state.history=d.items||[];
    if(state.activity)state.activity=await api('/api/user/activity').catch(()=>state.activity);
    $('#continueShelf').hidden=!state.history.length||state.social?.show_continue==='0';
    shelfHTML('#continueCards',state.history);
    renderProfile();
  }catch{}
}

/* ---------- Auth gating ---------- */
function requireLogin(action){
  if(state.user)return true;
  state.pendingAction=action||null;
  $('#authHint').hidden=false;
  $('#authHint').textContent=state.lang==='ar'?'سجّل الدخول أو أنشئ حساباً لمشاهدة المحتوى وحفظ قائمتك':'Sign in or create an account to watch and save titles';
  showAuthTab('login');
  openModal($('#authModal'));
  return false;
}
function showAuthTab(name){
  $$('[data-auth-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.authTab===name));
  $('#loginForm').hidden=name!=='login';$('#registerForm').hidden=name!=='register';$('#recoverForm').hidden=name!=='recover';
}
async function authSubmit(form,kind){
  const btn=form.querySelector('button[type="submit"]');btn.disabled=true;
  try{
    const body=Object.fromEntries(new FormData(form).entries());
    const d=await api(`/api/auth/${kind}`,{method:'POST',body});
    state.user=d.user;toast(`${t('welcomeBack')}، ${d.user.username}`);
    closeAll();
    await loadSession();
    renderAll();
    if(state.pendingAction){const fn=state.pendingAction;state.pendingAction=null;fn();}
  }catch(err){toast(err.message);}
  finally{btn.disabled=false;}
}

/* ---------- Rendering ---------- */
function card(item){
  const img=posterURL(item);
  const h=state.history.find(x=>x.id===item.id);
  const progress=h&&h.duration_seconds>0?Math.min(100,Math.round(h.progress_seconds/h.duration_seconds*100)):0;
  const saved=state.watchlist.some(w=>w.id===item.id);
  const avg=Number(item.average_rating)||0;
  return `<article class="poster-card" data-id="${esc(item.id)}" tabindex="0" role="button" aria-label="${esc(item.title)}">
    <div class="poster-image-wrap">${img?`<img class="poster-image" src="${esc(img)}" alt="${esc(item.title)}" loading="lazy">`:`<div class="poster-fallback"><span>ز</span><b>${esc(String(item.title||'').slice(0,2))}</b></div>`}
      ${avg>0?`<span class="poster-rating">★ ${avg5(avg)}</span>`:''}
      ${item.coming_soon?`<span class="poster-soon">${esc(t('comingSoonBadge'))}</span>`:''}
      <span class="poster-type">${esc(typeLabel(item.type))}</span>
      <button class="card-save ${saved?'saved':''}" data-save="${esc(item.id)}" aria-label="${saved?t('inList'):t('addToList')}" title="${saved?t('inList'):t('addToList')}">${saved?'✓':'＋'}</button>
      ${progress>0?`<div class="poster-progress"><i style="width:${progress}%"></i></div>`:''}
      <div class="poster-hover"><button class="poster-play ${item.coming_soon?'is-soon':''}" data-play="${esc(item.id)}" aria-label="${item.coming_soon?t('comingSoon'):t('watch')}" title="${item.coming_soon?t('comingSoon'):t('watch')}">${item.coming_soon?'🕒':'▶'}</button></div>
    </div>
    <h3 class="poster-title">${esc(item.title)}</h3>
    <div class="poster-sub"><span>${esc(item.year||'')}</span><span>${esc((item.genre||'').split(',')[0])}</span></div>
  </article>`;
}
function shelfHTML(id,items){const el=$(id);if(!el)return;el.innerHTML=items.map(x=>card(x)).join('')||`<p class="empty-state">${t('empty')}</p>`;}
function renderAll(){
  renderHero();
  const list=state.items;
  shelfHTML('#trendingCards',list.slice().sort((a,b)=>(Number(b.average_rating)||0)-(Number(a.average_rating)||0)||(Number(b.ratings_count)||0)-(Number(a.ratings_count)||0)||(Number(b.views_count)||0)-(Number(a.views_count)||0)).slice(0,10));
  shelfHTML('#seriesCards',list.filter(x=>x.type==='series').slice(0,12));
  shelfHTML('#myListCards',state.watchlist);
  shelfHTML('#continueCards',state.history);
  $('#continueShelf').hidden=!state.history.length||state.social?.show_continue==='0';
  renderGenres();
  applySiteSettings();
  renderProfile();
  updateSaveUI();
}
function updateSaveUI(){
  const has=id=>state.watchlist.some(w=>w.id===id);
  $$('[data-save]').forEach(b=>{const s=has(b.dataset.save);b.classList.toggle('saved',s);b.textContent=s?'✓':'＋';b.setAttribute('aria-label',s?t('inList'):t('addToList'));});
  const btn=$('#detailSave');
  if(btn&&state.active){const s=has(state.active.id);btn.classList.toggle('saved',s);btn.innerHTML=s?`✓ <span>${t('inList')}</span>`:`＋ <span>${t('addToList')}</span>`;}
  const epBtn=$('#episodeSaveBtn');
  if(epBtn&&state.episodeData){const s=has(state.episodeData.content.id);epBtn.classList.toggle('saved',s);epBtn.textContent=s?`✓ ${t('inList')}`:`＋ ${t('addToList')}`;}
}
function renderGenres(){
  const el=$('#genres');if(!el)return;
  const customNames=new Set(state.customCategories.map(c=>c.name.toLocaleLowerCase()));
  const legacy=[...new Set(state.items.flatMap(x=>String(x.genre||'').split(',').map(g=>g.trim()).filter(Boolean)))].filter(g=>!customNames.has(g.toLocaleLowerCase()));
  const categories=state.customCategories.slice(0,16).map(c=>{
    const count=Number(c.content_count)||0;
    return `<a class="category-link" data-link href="${esc(categoryURL(c))}"><span class="category-link-icon">✳</span><span class="category-link-copy"><b>${esc(c.name)}</b><small>${count} ${state.lang==='ar'?'عمل':'titles'}</small></span><i>↗</i></a>`;
  }).join('');
  const tags=legacy.slice(0,8).map(g=>`<button class="legacy-genre" data-genre="${esc(g)}">${esc(g)} <b>↗</b></button>`).join('');
  el.innerHTML=categories+tags;
}
function renderHero(){
  const wrap=$('#heroBackdrop'),title=$('#heroTitle'),desc=$('#heroDesc'),meta=$('#heroMeta'),inds=$('#heroIndicators');
  const item=state.heroItems[state.heroIndex%Math.max(1,state.heroItems.length)];
  if(item){
    const bg=item.backdrop||item.poster;
    wrap.style.backgroundImage=bg?`url("${String(bg).replace(/["\\]/g,'')}")`:'';
    wrap.innerHTML=bg?`<img class="hero-bg-img" src="${esc(bg)}" alt="">`:'';
    title.innerHTML=`<span class="hero-kicker">${esc(typeLabel(item.type))} · ${esc(item.year||'')}</span>${esc(item.title)}`;
    desc.textContent=item.description||t('intro');
    meta.innerHTML=`<span>${Number(item.average_rating)>0?'★ '+avg5(item.average_rating)+' / 5':esc(item.rating||'ZMN')}</span><span>${esc((item.genre||'ZMN').split(',')[0])}</span><span>${esc(item.duration||'')}</span>`;
  }else{
    wrap.style.backgroundImage='';
    wrap.innerHTML='';
    title.innerHTML=state.lang==='ar'?'كل حكاية<br><em>تترك أثراً.</em>':'Every story<br><em>leaves a mark.</em>';
    desc.textContent=t('intro');
    meta.innerHTML='<span>ZMN</span><span>Stories that stay</span>';
  }
  inds.innerHTML=state.heroItems.length>1?state.heroItems.map((_,i)=>`<button class="${i===state.heroIndex?'active':''}" data-hero="${i}" aria-label="${i+1}"></button>`).join(''):'';
}

/* ---------- Star rating UI ---------- */
function starsHTML(score,scope){
  const selected=Math.round((Number(score)||0)/2);
  return Array.from({length:5},(_,i)=>`<button type="button" class="star-btn ${i+1<=selected?'on':''}" data-score="${(i+1)*2}" data-scope="${scope}" aria-label="${i+1} / 5">★</button>`).join('');
}
function paintStars(container,score){
  const selected=Math.round((Number(score)||0)/2);
  $$('.star-btn',container).forEach(b=>b.classList.toggle('on',Number(b.dataset.score)/2<=selected));
}
function bindStarHover(container){
  if(container.dataset.hoverBound)return;
  container.dataset.hoverBound='1';
  container.addEventListener('mouseover',e=>{
    const b=e.target.closest('.star-btn');if(!b)return;
    const v=Number(b.dataset.score)/2;
    $$('.star-btn',container).forEach(x=>x.classList.toggle('preview',Number(x.dataset.score)/2<=v));
  });
  container.addEventListener('mouseleave',()=>$$('.star-btn',container).forEach(x=>x.classList.remove('preview')));
}
async function submitRating(score,scope){
  if(!requireLogin(()=>submitRating(score,scope)))return;
  const isEp=scope==='episode';
  const payload=isEp?{episode_id:state.currentEpisodeId,score}:{content_id:state.active?.id,score};
  if(!Object.values(payload)[0])return;
  try{
    const d=await api('/api/ratings',{method:'POST',body:payload});
    toast(t('ratingSaved'));
    if(isEp){
      state.episodeData.rating={average:d.average,count:d.count,my_score:score};
      state.ratings['ep:'+state.currentEpisodeId]=score;
      state.seriesRatingCache[state.episodeData.content.id]={average:d.series_average,count:d.series_count};
      renderWatchRating();
    }else if(currentRoute.view==='movie'&&state.movieData){
      state.ratings[state.movieData.item.id]=score;
      state.ratingCache[state.movieData.item.id]={average:d.average,count:d.count,my_score:score};
      renderWatchRating();
    }else{
      state.ratings[state.active.id]=score;
      delete state.ratingCache[state.active.id];delete state.seriesRatingCache[state.active.id];
      await renderRating();
    }
    refreshActivity();
    loadCatalog().then(renderAll);
  }catch(err){toast(err.message);}
}

/* ---------- Comments ---------- */
function commentHTML(c){
  const likes=Number(c.likes)||0,dislikes=Number(c.dislikes)||0,my=c.my_reaction||null;
  return `<div class="comment-item" data-comment="${esc(c.id)}">
    <div class="comment-head"><span class="comment-avatar">${esc((c.username||'ز')[0].toUpperCase())}</span><strong>${esc(c.username)}</strong><time>${esc(String(c.created_at||'').slice(0,16))}</time></div>
    <p>${esc(c.body)}</p>
    <div class="comment-actions">
      <button type="button" class="react-btn ${my==='like'?'active':''}" data-react="like" data-comment="${esc(c.id)}" aria-label="إعجاب">👍 <span class="cnt">${likes}</span></button>
      <button type="button" class="react-btn ${my==='dislike'?'active':''}" data-react="dislike" data-comment="${esc(c.id)}" aria-label="عدم إعجاب">👎 <span class="cnt">${dislikes}</span></button>
    </div>
  </div>`;
}
function renderCommentList(items,container,emptyText=t('empty')){
  if(!container)return;
  container.innerHTML=items.length?items.map(commentHTML).join(''):`<p class="empty-state">${emptyText}</p>`;
}
async function reactToComment(btn){
  if(!requireLogin(()=>btn.click()))return;
  const commentId=btn.dataset.comment,kind=btn.dataset.react;
  try{
    const r=await api('/api/comments/reactions',{method:'POST',body:{comment_id:commentId,kind}});
    Object.values(state.commentCache).forEach(list=>{
      const c=(list||[]).find(x=>x.id===commentId);
      if(c){c.likes=r.likes;c.dislikes=r.dislikes;c.my_reaction=r.my_reaction;}
    });
    $$(`[data-comment="${CSS.escape(commentId)}"] .comment-item, .comment-item[data-comment="${CSS.escape(commentId)}"]`).forEach(item=>{
      const like=item.querySelector('[data-react="like"]'),dislike=item.querySelector('[data-react="dislike"]');
      if(like){like.querySelector('.cnt').textContent=r.likes;like.classList.toggle('active',r.my_reaction==='like');}
      if(dislike){dislike.querySelector('.cnt').textContent=r.dislikes;dislike.classList.toggle('active',r.my_reaction==='dislike');}
    });
    renderComments();renderEpisodeComments();
  }catch(err){toast(err.message);}
}

/* ---------- Page analytics ---------- */
let trackedPath='',trackedSession='',trackedAt=0;
function sendAnalytics(seconds=0){
  const body={visitor_id:state.visitor,session_id:trackedSession,path:trackedPath,seconds,
    lang:navigator.language||'',screen:`${screen.width}x${screen.height}`,referer:document.referrer||''};
  api('/api/analytics',{method:'POST',body}).catch(()=>{});
}
function flushAnalytics(){
  if(!trackedPath||!trackedSession)return;
  const seconds=Math.min(45,Math.floor((Date.now()-trackedAt)/1000));
  trackedAt=Date.now();if(seconds>0)sendAnalytics(seconds);
}
function trackPage(){
  const path=location.pathname.slice(0,180)||'/';
  if(path===trackedPath)return;
  flushAnalytics();trackedPath=path;trackedSession=crypto.randomUUID().replaceAll('-','');trackedAt=Date.now();sendAnalytics(0);
}
setInterval(flushAnalytics,30000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushAnalytics();});
window.addEventListener('pagehide',flushAnalytics);

/* ---------- Routing / dedicated pages ---------- */
const ROUTES={
  '/':{view:'home'},
  '/browse':{view:'browse',title:'browseAll',sub:'browseAllSub',eyebrow:'ZMN LIBRARY'},
  '/movies':{view:'browse',type:'movie',title:'browseMovies',sub:'browseMoviesSub',eyebrow:'MOVIES / ZMN'},
  '/series':{view:'browse',type:'series',title:'browseSeries',sub:'browseSeriesSub',eyebrow:'SERIES / ZMN'},
  '/anime':{view:'browse',type:'anime',title:'browseAnime',sub:'browseAnimeSub',eyebrow:'ANIME / ZMN'},
  '/mylist':{view:'browse',mylist:true,title:'browseMyList',sub:'browseMyListSub',eyebrow:'MY LIST / ZMN'},
  '/search':{view:'browse',search:true,title:'browseSearch',sub:'',eyebrow:'SEARCH / ZMN'}
};
let currentRoute=ROUTES['/'];
function parseRoute(){
  const path=location.pathname.replace(/\/+$/,'')||'/';
  if(Object.hasOwn(ROUTES,path))return {...ROUTES[path],path};
  if(path.startsWith('/episode/'))return {view:'episode',episodeId:decodeURIComponent(path.slice(9)),path};
  if(path.startsWith('/movie/'))return {view:'movie',contentId:decodeURIComponent(path.slice(7)),path};
  if(path.startsWith('/category/')){
    const [categoryId,categoryName='']=path.slice(10).split('/');
    const requestedType=new URL(location.href).searchParams.get('type')||'';
    return {view:'browse',categoryId:decodeURIComponent(categoryId||''),categoryName:decodeURIComponent(categoryName||''),type:['movie','series','anime'].includes(requestedType)?requestedType:'',title:'browseAll',sub:'',eyebrow:'CATEGORY / ZMN',path};
  }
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
  const isWatch=parseRoute().view==='episode'||parseRoute().view==='movie';
  if(!isWatch){$('#episodePlayerMount').innerHTML='';$('#episodeServerBar').hidden=true;$('#episodePlayerStatus').hidden=true;}
  currentRoute=parseRoute();
  const home=$('#homeView'),browse=$('#browseView'),episode=$('#episodeView');
  home.hidden=currentRoute.view!=='home';
  browse.hidden=currentRoute.view!=='browse';
  episode.hidden=!isWatch;
  updateWatchLabels();
  if(currentRoute.view!=='movie')state.movieData=null;
  if(currentRoute.view!=='episode')state.episodeData=null;
  $('#searchResults').hidden=true;
  if(currentRoute.path==='/search')$('#topbar').classList.add('search-open');
  else{$('#topbar').classList.remove('search-open');$('#searchInput').value='';}
  $$('#mainNav a').forEach(a=>{
    const href=new URL(a.getAttribute('href'),location.origin).pathname.replace(/\/+$/,'')||'/';
    a.classList.toggle('active',href===currentRoute.path);
  });
  const params=new URL(location.href).searchParams;
  const q=params.get('q')||'';
  const requestedSort=params.get('sort')||'';
  currentRoute.sort=['latest','popular','rating','title','year'].includes(requestedSort)?requestedSort:'';
  if(currentRoute.view==='browse')$('#sortSelect').value=currentRoute.sort||'latest';
  if(currentRoute.path==='/search')$('#searchInput').value=q;
  if(currentRoute.view==='episode'){
    document.title=`${t('episodeComments')} | زَمَن ZMN`;
    loadEpisode(currentRoute.episodeId);
  }else if(currentRoute.view==='movie'){
    document.title=`${t('movieComments')} | زَمَن ZMN`;
    loadMovie(currentRoute.contentId);
  }else if(currentRoute.view==='browse'){
    const category=state.customCategories.find(c=>c.id===currentRoute.categoryId);
    const categoryTypes=String(category?.applies_to||'series,anime').split(',').filter(Boolean);
    const typeLabels=state.lang==='ar'?{movie:'الأفلام',series:'المسلسلات',anime:'الأنمي'}:{movie:'movies',series:'series',anime:'anime'};
    const categorySubtitle=categoryTypes.map(type=>typeLabels[type]).filter(Boolean).join(state.lang==='ar'?' و ':' + ');
    const pageTitle=category?.name||currentRoute.categoryName||currentRoute.genre||t(currentRoute.title||'browseAll');
    document.title=`${pageTitle} | زَمَن ZMN`;
    $('#browseEyebrow').textContent=currentRoute.eyebrow||'ZMN COLLECTION';
    $('#browseTitle').textContent=currentRoute.search&&q?`${t('browseSearch')}: «${q}»`:pageTitle;
    $('#browseSubtitle').textContent=currentRoute.categoryId?(state.lang==='ar'?`مجموعة تضم ${categorySubtitle}`:`A curated collection of ${categorySubtitle}`):t(currentRoute.sub||'browseAllSub');
    $('#typeChips').hidden=Boolean(currentRoute.mylist||currentRoute.id||currentRoute.search);
    $('#genreSelect').hidden=Boolean(currentRoute.genre||currentRoute.categoryId||currentRoute.mylist||currentRoute.id);
    $('#yearSelect').hidden=Boolean(currentRoute.mylist||currentRoute.id);
    $$('#typeChips button').forEach(b=>{
      b.classList.toggle('active',b.dataset.type===(currentRoute.type||''));
      b.hidden=Boolean(currentRoute.categoryId&&b.dataset.type&&!String(category?.applies_to||'series,anime').split(',').includes(b.dataset.type));
    });
    if(currentRoute.id){setTimeout(()=>openDetails(currentRoute.id),120);}
    fetchBrowse();
  }else{
    document.title='زَمَن | ZMN';
    renderAll();
  }
  trackPage();
  // Re-align ad iframes over the newly active view's slots (after content settles too)
  [40,500,1600,3500].forEach(ms=>setTimeout(()=>{window.__zmnPlaceAds&&window.__zmnPlaceAds();},ms));
}
/* Put the 320x50 browse ad directly under the first results row, or right below the
   empty-state message when there are no results. */
function placeBrowseAd(){
  const grid=$('#browseGrid'),slot=$('#s320BrowseSlot');
  if(!grid||!slot)return;
  const cards=grid.querySelectorAll('.poster-card');
  let anchor=null;
  if(cards.length){
    const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length||6;
    anchor=cards[Math.min(cols,cards.length)-1];
  }else anchor=grid.querySelector('.empty-state');
  if(anchor)anchor.after(slot);
  else grid.appendChild(slot);
  setTimeout(()=>{window.__zmnPlaceAds&&window.__zmnPlaceAds();},60);
}
async function fetchBrowse(loadMore=false){
  state.browseOffset=loadMore?state.browseOffset+24:0;
  const r=currentRoute,pageSize=24;
  let items,total;
  if(r.mylist){items=state.watchlist.slice(state.browseOffset,state.browseOffset+pageSize);total=state.watchlist.length;}
  else{
    const q=(new URL(location.href).searchParams.get('q')||$('#searchInput').value||'').trim().slice(0,80);
    if(r.search&&q){
      await ensureAllItems();
      let local=state.items.filter(x=>matchItem(x,q));
      if(r.sort==='rating'||(!r.sort&&$('#sortSelect').value==='rating'))local.sort((a,b)=>(Number(b.average_rating)||0)-(Number(a.average_rating)||0)||(Number(b.ratings_count)||0)-(Number(a.ratings_count)||0));
      items=local.slice(state.browseOffset,state.browseOffset+pageSize);
      total=local.length;
    }else{
      const p=new URLSearchParams({limit:String(pageSize),offset:String(state.browseOffset),sort:r.sort||$('#sortSelect').value||'latest'});
      if(r.type)p.set('type',r.type);
      if(r.genre)p.set('genre',r.genre);
      if(r.categoryId)p.set('category_id',r.categoryId);
      const genreSelect=$('#genreSelect'),yearSelect=$('#yearSelect');
      const selectedFilter=genreSelect.hidden?'':genreSelect.value;
      if(selectedFilter&&!r.genre&&!r.categoryId){
        if(selectedFilter.startsWith('category:'))p.set('category_id',selectedFilter.slice(9));
        else if(selectedFilter.startsWith('genre:'))p.set('genre',selectedFilter.slice(6));
      }
      if(!yearSelect.hidden){const y=yearSelect.value;if(y)p.set('year',y);}
      if(q)p.set('q',q);
      try{
        const d=await api('/api/catalog?'+p);
        items=(d.items||[]).filter(x=>x.type!=='trailer');
        total=d.total||0;
      }
      catch{items=[];total=0;}
    }
  }
  // Rescue the browse ad slot before replacing grid HTML (it lives inside the grid)
  const browseAdSlot=$('#s320BrowseSlot');
  if(browseAdSlot&&browseAdSlot.parentNode===$('#browseGrid'))$('#browseGrid').after(browseAdSlot);
  if(loadMore){$('#browseGrid').innerHTML+=items.map(x=>card(x)).join('');}
  else{$('#browseGrid').innerHTML=items.map(x=>card(x)).join('')||`<p class="empty-state">${t('noResults')}</p>`;}
  $('#resultsCount').textContent=`${total} ${state.lang==='ar'?'عمل':'titles'}`;
  $('#loadMoreBtn').hidden=items.length<pageSize||(state.browseOffset+items.length)>=total||Boolean(r.mylist);
  placeBrowseAd();
}

/* ---------- Details ---------- */
async function openDetails(cid){
  try{
    const d=await api('/api/content/'+encodeURIComponent(cid));
    state.detailData=d;state.active=d.item;state.seasons=d.seasons||[];state.currentSeason=null;
    const x=d.item;
    $('#detailCover').style.backgroundImage=x.backdrop||x.poster?`url("${esc(x.backdrop||x.poster)}")`:'none';
    $('#detailTitle').textContent=x.title+(x.title_en?`  /  ${x.title_en}`:'');
    $('#detailMeta').innerHTML=[typeLabel(x.type),x.year,x.rating?`★ ${esc(x.rating)}`:'',x.duration,x.genre].filter(Boolean).map(s=>`<span>${esc(s)}</span>`).join('');
    $('#detailDescription').textContent=x.description||t('intro');
    $('#detailLockNote').hidden=Boolean(d.canWatch)||Boolean(x.coming_soon);
    $('#detailSoonNote').hidden=!x.coming_soon;
    $('#detailPlay').disabled=Boolean(x.coming_soon);
    const isSeries=x.type==='series'||x.type==='anime';
    $('#detailPlayLabel').textContent=x.coming_soon?t('comingSoon'):(isSeries?(state.lang==='ar'?'اختر الحلقة':'Choose Episode'):t('watch'));
    $('#detailSeasons').hidden=!state.seasons.length;
    renderSeasons();
    $('#detailRelated').hidden=!(d.related||[]).length;
    $('#relatedCards').innerHTML=(d.related||[]).map(y=>card(y)).join('');
    updateSaveUI();
    await Promise.all([renderRating(),renderComments()]);
    openModal($('#detailsModal'));
  }catch(err){toast(err.message);}
}
function renderSeasons(){
  const el=$('#detailSeasons');if(!state.seasons.length){el.hidden=true;return;}
  el.hidden=false;
  if(!state.currentSeason||!state.seasons.some(s=>s.id===state.currentSeason))state.currentSeason=state.seasons[0].id;
  const season=state.seasons.find(s=>s.id===state.currentSeason);
  el.innerHTML=`<div class="season-head"><h3>${t('episodes')}</h3><div class="season-tabs">${state.seasons.map(s=>`<button class="${s.id===state.currentSeason?'active':''}" data-season="${esc(s.id)}">${t('season')} ${s.season_number}</button>`).join('')}</div></div>
  <div class="episode-list">${(season.episodes||[]).map(ep=>`<button class="episode-row" data-episode="${esc(ep.id)}"><span class="ep-num">${String(ep.episode_number).padStart(2,'0')}</span><span class="ep-info"><b>${esc(ep.title)}</b>${ep.description?`<small>${esc(ep.description)}</small>`:''}</span><span class="ep-dur">${esc(ep.duration||'')}</span><span class="ep-play">▶ ${esc(t('watch'))}</span></button>`).join('')||`<p class="empty-state">${t('empty')}</p>`}</div>`;
}
async function renderRating(){
  const cid=state.active?.id;if(!cid)return;
  if(!state.ratingCache[cid]){
    try{state.ratingCache[cid]=await api('/api/ratings?content_id='+encodeURIComponent(cid));}
    catch{state.ratingCache[cid]={average:0,count:0,my_score:0};}
  }
  const r=state.ratingCache[cid];
  const isSeries=state.active?.type==='series'||state.active?.type==='anime';
  $('#ratingAverage').innerHTML=`<b>${starText(r.average)}</b><small>${r.count||0} ${state.lang==='ar'?'تقييم':'ratings'}</small>`;
  $('#ratingSub').textContent=state.social?.allow_ratings==='0'?'التقييم مغلق من الإدارة':isSeries?t('seriesRatingHint'):'';
  $('#ratingButtons').hidden=state.social?.allow_ratings==='0';
  $('#ratingButtons').innerHTML=starsHTML(r.my_score||state.ratings[cid]||0,'series');
  bindStarHover($('#ratingButtons'));
}
async function renderComments(){
  const cid=state.active?.id;if(!cid)return;
  if(!state.commentCache[cid]){
    try{state.commentCache[cid]=(await api('/api/comments?content_id='+encodeURIComponent(cid))).items||[];}
    catch{state.commentCache[cid]=[];}
  }
  $('#commentsLabel').textContent=t('seriesComments');
  renderCommentList(state.commentCache[cid],$('#commentList'));
}
async function toggleSave(cid){
  if(!requireLogin(()=>toggleSave(cid)))return;
  const has=state.watchlist.some(w=>w.id===cid);
  try{
    await api('/api/user/watchlist',{method:has?'DELETE':'POST',body:{content_id:cid}});
    const d=await api('/api/user/watchlist');
    state.watchlist=d.items||[];
    toast(has?t('removed'):t('saved'));
    renderAll();
    if(currentRoute.view==='browse')fetchBrowse();
    refreshActivity();
  }catch(err){toast(err.message);}
}

/* ---------- Episode page ---------- */
async function loadEpisode(epid){
  if(!epid)return;
  $('#episodeHeading').textContent='…';
  $('#episodeDescription').textContent='';
  $('#episodeChips').innerHTML='';
  $('#episodePlayerMount').innerHTML='';
  const playerWrap=$('#episodePlayerMount').parentElement;
  playerWrap.style.aspectRatio='16 / 9';
  state.pendingDownload='';
  updateDownloadButton();
  $('#episodeLock').hidden=true;
  try{
    const d=await api('/api/episodes/'+encodeURIComponent(epid));
    if(currentRoute.view!=='episode'||currentRoute.episodeId!==epid)return;
    state.episodeData=d;state.active=d.content;state.currentEpisodeId=epid;
    const ep=d.episode,content=d.content;
    document.title=`${ep.title} — ${content.title} | زَمَن ZMN`;
    $('#episodeBackdrop').style.backgroundImage=content.backdrop||content.poster?`url("${esc(content.backdrop||content.poster)}")`:'none';
    $('#episodeCrumb').innerHTML=`<button type="button" data-open-title="${esc(content.id)}">${esc(content.title)}</button> <span>／</span> ${esc(ep.season_title||`${t('season')} ${ep.season_number}`)} <span>／</span> ${esc(t('episodes'))} ${ep.episode_number}`;
    $('#episodeHeading').textContent=`${t('episodes')} ${ep.episode_number}${ep.title?' — '+ep.title:''}`;
    $('#episodeDescription').textContent=ep.description||content.description||'';
    $('#episodeChips').innerHTML=[
      `<span class="ep-chip">${esc(typeLabel(content.type))}</span>`,
      ep.duration?`<span class="ep-chip">${esc(ep.duration)}</span>`:'',
      Number(content.average_rating)>0?`<span class="ep-chip gold">★ ${avg5(content.average_rating)} / 5 <small>${t('seriesAverage')}</small></span>`:'',
      `<button type="button" class="ep-chip chip-btn" id="episodeSaveBtn"></button>`
    ].filter(Boolean).join('');
    updateSaveUI();
    $('#prevEpisodeBtn').hidden=!d.prev;$('#nextEpisodeBtn').hidden=!d.next;
    recordView(content.id,epid);
    if(d.canWatch){
      if(state.user){try{localStorage.setItem('zmn_last_ep:'+state.user.id+':'+content.id,epid);}catch{}}
      mountPlayer($('#episodePlayerMount'),ep.video_url,`${content.title} — ${ep.title}`,content.id,epid,{
        servers:ep.servers,bar:$('#episodeServerBar'),status:$('#episodePlayerStatus'),playerWrap,
        videoWidth:ep.video_width,videoHeight:ep.video_height
      });
    }else{$('#episodeLock').hidden=false;$('#episodeServerBar').hidden=true;$('#episodePlayerStatus').hidden=true;}
    updateDownloadButton();
    const sk='ep:'+epid;
    state.commentCache[sk]=d.comments||[];
    state.seriesRatingCache[content.id]=await api('/api/ratings?content_id='+encodeURIComponent(content.id)).catch(()=>({average:0,count:0}));
    renderEpisodeRating();
    renderEpisodeComments();
  }catch(err){toast(err.message);$('#episodeHeading').textContent=t('noResults');}
}
/* Dedicated movie watch page (/movie/<id>): same clean watch experience as episodes,
   with its own URL, server bar, login lock, rating, comments and report button. */
async function loadMovie(cid){
  if(!cid)return;
  $('#episodeHeading').textContent='…';
  $('#episodeDescription').textContent='';
  $('#episodeChips').innerHTML='';
  $('#episodePlayerMount').innerHTML='';
  const playerWrap=$('#episodePlayerMount').parentElement;
  playerWrap.style.aspectRatio='16 / 9';
  state.pendingDownload='';
  updateDownloadButton();
  $('#episodeLock').hidden=true;
  $('#prevEpisodeBtn').hidden=true;
  $('#nextEpisodeBtn').hidden=true;
  $('#allEpisodesBtn').hidden=true;
  try{
    const d=await api('/api/content/'+encodeURIComponent(cid));
    if(currentRoute.view!=='movie'||currentRoute.contentId!==cid)return;
    state.movieData=d;state.episodeData=null;state.active=d.item;state.currentEpisodeId='';
    const x=d.item;
    document.title=`${x.title} | زَمَن ZMN`;
    $('#episodeBackdrop').style.backgroundImage=x.backdrop||x.poster?`url("${esc(x.backdrop||x.poster)}")`:'none';
    $('#episodeCrumb').innerHTML=`<button type="button" data-open-title="${esc(x.id)}">${esc(x.title)}</button> <span>／</span> ${esc(typeLabel(x.type))}`;
    $('#episodeHeading').textContent=x.title;
    $('#episodeDescription').textContent=x.description||t('intro');
    $('#episodeChips').innerHTML=[
      `<span class="ep-chip">${esc(typeLabel(x.type))}</span>`,
      x.year?`<span class="ep-chip">${esc(x.year)}</span>`:'',
      x.duration?`<span class="ep-chip">${esc(x.duration)}</span>`:'',
      x.genre?`<span class="ep-chip">${esc(String(x.genre).split(',')[0])}</span>`:'',
      Number(x.average_rating)>0?`<span class="ep-chip gold">★ ${avg5(x.average_rating)} / 5</span>`:'',
      `<button type="button" class="ep-chip chip-btn" id="episodeSaveBtn"></button>`
    ].filter(Boolean).join('');
    updateSaveUI();
    recordView(x.id);
    updateWatchLabels();
    if(d.canWatch&&state.user&&!x.coming_soon){
      mountPlayer($('#episodePlayerMount'),x.video_url,x.title,x.id,'',{
        servers:x.servers,bar:$('#episodeServerBar'),status:$('#episodePlayerStatus'),playerWrap,
        videoWidth:x.video_width,videoHeight:x.video_height
      });
    }else{$('#episodeLock').hidden=false;$('#episodeServerBar').hidden=true;$('#episodePlayerStatus').hidden=true;}
    updateDownloadButton();
    const key='movie:'+x.id;
    const [rating,comments]=await Promise.allSettled([
      api('/api/ratings?content_id='+encodeURIComponent(x.id)),
      api('/api/comments?content_id='+encodeURIComponent(x.id))
    ]);
    state.ratingCache[x.id]=rating.status==='fulfilled'?rating.value:{average:0,count:0,my_score:0};
    state.commentCache[key]=comments.status==='fulfilled'?(comments.value.items||[]):[];
    renderWatchRating();
    renderWatchComments();
  }catch(err){toast(err.message);$('#episodeHeading').textContent=t('noResults');}
}
function renderEpisodeRating(){renderWatchRating();}
function renderEpisodeComments(){renderWatchComments();}
function renderWatchRating(){
  const movie=currentRoute.view==='movie'&&state.movieData;
  if(!movie&&!state.episodeData)return;
  const isEp=!movie;
  const r=movie?(state.ratingCache[state.movieData.item.id]||{}):(state.episodeData.rating||{});
  const key=movie?state.movieData.item.id:'ep:'+state.episodeData.episode.id;
  const my=state.ratings[key]||r.my_score||0;
  $('#episodeRatingAverage').innerHTML=`<b>${starText(r.average)}</b><small>${r.count||0} ${state.lang==='ar'?'تقييم':'ratings'}</small>`;
  $('#episodeStars').hidden=state.social?.allow_ratings==='0';
  $('#episodeStars').innerHTML=starsHTML(my,isEp?'episode':'series');
  bindStarHover($('#episodeStars'));
  const sa=isEp?(state.seriesRatingCache[state.episodeData.content.id]?.average||0):0;
  $('#episodeRatingHint').textContent=state.social?.allow_ratings==='0'?'التقييم مغلق من الإدارة':my?`${t('ratingOf')}: ${avg5(my)} / 5${sa?` · ${t('seriesAverage')}: ${avg5(sa)} / 5`:''}`:t('ratingHint');
}
function renderWatchComments(){
  const movie=currentRoute.view==='movie'&&state.movieData;
  if(!movie&&!state.episodeData)return;
  const key=movie?('movie:'+state.movieData.item.id):('ep:'+state.episodeData.episode.id);
  const items=state.commentCache[key]||[];
  $('#episodeCommentCount').textContent=`${items.length} ${state.lang==='ar'?'تعليق':'comments'}`;
  renderCommentList(items,$('#episodeCommentList'));
}

/* ---------- Player (login required, multi-server with automatic failover) ---------- */
function normalizeServerList(servers,legacyUrl){
  const raw=Array.isArray(servers)?servers:[];
  const list=raw.filter(s=>s&&typeof s.url==='string'&&/^https:\/\//i.test(s.url)&&String(s.name||'').trim())
    .map(s=>({name:String(s.name).trim().slice(0,60),url:s.url.trim(),primary:Boolean(s.primary)}));
  if(!list.length&&legacyUrl&&/^https:\/\//i.test(legacyUrl)){
    list.push({name:state.lang==='ar'?'السيرفر الرئيسي':'Main server',url:legacyUrl,primary:true});
  }
  const pi=list.findIndex(s=>s.primary);
  if(pi>0){const [primary]=list.splice(pi,1);list.unshift(primary);}
  return list;
}
function mountPlayer(mount,url,title,cid,epid='',opts={}){
  const list=normalizeServerList(opts.servers,url);
  const bar=opts.bar||null,statusEl=opts.status||null,wrap=opts.playerWrap||null;
  if(bar){bar.hidden=!list.length;bar.innerHTML='';}
  if(statusEl){statusEl.hidden=true;statusEl.classList.remove('stopped');statusEl.innerHTML='';}
  if(!list.length){
    if(wrap){wrap.classList.add('is-embed');wrap.style.aspectRatio='16 / 9';}
    mount.innerHTML=`<div class="player-empty">${state.lang==='ar'?'لا يوجد رابط فيديو لهذا المحتوى بعد.':'No video available yet.'}</div>`;
    return;
  }
  let watchdog=null,current=-1,settled=false,stopped=false;
  const ar=state.lang==='ar';
  function setStatus(msg,isStopped=false){
    if(!statusEl)return;
    if(!msg){statusEl.hidden=true;statusEl.innerHTML='';statusEl.classList.remove('stopped');return;}
    statusEl.hidden=false;statusEl.classList.toggle('stopped',isStopped);
    statusEl.innerHTML=`<span>${esc(msg)}</span>`;
  }
  function stopAuto(){
    stopped=true;
    setStatus(ar?'توقّف التحويل التلقائي بعد آخر سيرفر — اختر سيرفراً آخر يدوياً أو أبلغ عن مشكلة.':'Automatic failover stopped after the last server — choose another server manually or report a problem.',true);
  }
  function updateButtons(){
    if(!bar)return;
    bar.querySelectorAll('.server-btn[data-server-idx]').forEach((b,i)=>{
      b.classList.toggle('active',i===current);
      b.setAttribute('aria-pressed',String(i===current));
    });
    const next=bar.querySelector('[data-srv-next]');
    if(next)next.hidden=current>=list.length-1;
  }
  function fail(auto){
    if(watchdog){clearTimeout(watchdog);watchdog=null;}
    const next=current+1;
    if(!auto){setStatus(ar?`تعذّر تشغيل «${list[current].name}» — جرّب سيرفراً آخر.`:`Failed to load "${list[current].name}" — try another server.`,true);return;}
    if(next<list.length&&!stopped){
      setStatus(ar?`تعذّر تشغيل «${list[current].name}» — جارٍ التحويل إلى «${list[next].name}»…`:`Could not load "${list[current].name}" — switching to "${list[next].name}"…`);
      activate(next,true);
    }else stopAuto();
  }
  function activate(i,auto=false){
    if(watchdog){clearTimeout(watchdog);watchdog=null;}
    current=i;settled=false;updateButtons();setStatus('');
    const s=list[i],isVideoFile=/\.(mp4|m4v|webm|ogg|mov|m3u8)(\?|$)/i.test(s.url);
    if(wrap){
      const vw=Number(opts.videoWidth)||0,vh=Number(opts.videoHeight)||0;
      wrap.classList.toggle('is-embed',!isVideoFile);
      wrap.style.aspectRatio=isVideoFile&&vw>0&&vh>0?`${vw} / ${vh}`:'16 / 9';
    }
    mount.innerHTML=isVideoFile
      ?`<video class="episode-video" src="${esc(s.url)}" controls autoplay playsinline></video>`
      :`<iframe class="episode-embed-iframe" src="${esc(s.url)}" title="${esc(title||s.name||'ZMN video player')}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="no-referrer"></iframe>`;
    const ok=()=>{if(settled)return;settled=true;if(watchdog){clearTimeout(watchdog);watchdog=null;}setStatus('');};
    const bad=()=>{if(settled)return;settled=true;fail(auto);};
    watchdog=setTimeout(bad,isVideoFile?15000:12000);
    if(isVideoFile){
      const vid=mount.querySelector('video');
      vid.addEventListener('error',bad);
      vid.addEventListener('loadeddata',ok);
      vid.addEventListener('playing',ok);
      if(cid){
        let last=0;
        vid.addEventListener('timeupdate',()=>{
          const now=Math.floor(vid.currentTime);
          if(now-last>=10){
            last=now;
            api('/api/user/history',{method:'POST',body:{content_id:cid,progress_seconds:now,duration_seconds:Math.floor(vid.duration)||0}}).catch(()=>{});
            if(now%30<10)recordWatch(cid,now,Math.floor(vid.duration)||0);
          }
        });
        vid.addEventListener('ended',()=>{recordWatch(cid,0,Math.floor(vid.duration)||0);});
      }
    }else{
      const frame=mount.querySelector('iframe');
      frame.addEventListener('load',ok);
      frame.addEventListener('error',bad);
    }
    if(cid){recordView(cid,epid);recordWatch(cid);}
  }
  if(bar){
    bar.innerHTML=list.map((s,i)=>`<button type="button" class="server-btn" data-server-idx="${i}" aria-pressed="false"><span class="srv-dot"></span>${esc(s.name)}</button>`).join('')
      +`<button type="button" class="server-btn server-next-btn" data-srv-next hidden>${ar?'السيرفر التالي ⟵':'Next server →'}</button>`;
    bar.onclick=e=>{
      const nextBtn=e.target.closest('[data-srv-next]');
      if(nextBtn){stopped=false;if(current+1<list.length)activate(current+1,true);else stopAuto();return;}
      const b=e.target.closest('[data-server-idx]');
      if(!b)return;
      stopped=false;activate(Number(b.dataset.serverIdx),true);
    };
  }
  activate(0,true);
}
function playVideo(url,kind,title,cid,servers=[]){
  if(!requireLogin(()=>playVideo(url,kind,title,cid,servers)))return;
  mountPlayer($('#playerMount'),url,title,cid,'',{servers,bar:$('#modalServerBar'),status:$('#modalPlayerStatus')});
  $('#playerTitle').textContent=title||'';
  openModal($('#playerModal'));
}
function focusEpisodes(){
  const el=$('#detailSeasons');if(!el||el.hidden)return;
  el.scrollIntoView({behavior:'smooth',block:'start'});
  el.classList.add('highlight');setTimeout(()=>el.classList.remove('highlight'),1600);
}
function playTitle(cid){
  const x=state.items.find(i=>i.id===cid)||state.detailData?.item;
  if(!x)return;
  if(x.coming_soon){toast(t('comingSoon'));openDetails(cid);return;}
  // المسلسلات والأنمي تفتح صفحة الوصف والمواسم؛ الاختيار يكون بضغط المستخدم على حلقة محددة
  if(x.type==='series'||x.type==='anime'){
    openDetails(cid).then(()=>focusEpisodes());
    return;
  }
  // الأفلام لها صفحة مشاهدة مستقلة بنفس تجربة صفحة الحلقات ورابط خاص (/movie/<id>)
  go('/movie/'+encodeURIComponent(cid));
}

/* ---------- Events ---------- */
function bindUI(){
  document.addEventListener('click',e=>{
    const close=e.target.closest('[data-close]');if(close){closeAll();return;}
    const reportButton=e.target.closest('[data-report-issue]');if(reportButton){openReportModal();return;}
    const link=e.target.closest('a[data-link]');if(link){e.preventDefault();go(link.getAttribute('href'));return;}
    const saveBtn=e.target.closest('[data-save]');if(saveBtn){e.stopPropagation();toggleSave(saveBtn.dataset.save);return;}
    const react=e.target.closest('[data-react]');if(react){e.stopPropagation();reactToComment(react);return;}
    const score=e.target.closest('[data-score]');if(score){e.stopPropagation();submitRating(Number(score.dataset.score),score.dataset.scope||'series');return;}
    const openTitle=e.target.closest('[data-open-title]');if(openTitle){openDetails(openTitle.dataset.openTitle);return;}
    const play=e.target.closest('[data-play]');if(play){e.stopPropagation();openDetails(play.dataset.play);return;}
    const cardEl=e.target.closest('.poster-card');if(cardEl){openDetails(cardEl.dataset.id);return;}
    const heroDot=e.target.closest('[data-hero]');if(heroDot){state.heroIndex=Number(heroDot.dataset.hero);renderHero();return;}
    const genre=e.target.closest('[data-genre]');if(genre){go('/genre/'+encodeURIComponent(genre.dataset.genre));return;}
    const typeChip=e.target.closest('#typeChips button');if(typeChip){
      if(currentRoute.categoryId){const url=new URL(location.href);if(typeChip.dataset.type)url.searchParams.set('type',typeChip.dataset.type);else url.searchParams.delete('type');go(url.pathname+url.search);return;}
      const map={movie:'/movies?v=2',series:'/series?v=2',anime:'/anime?v=2','':'/browse?v=2'};
      go(map[typeChip.dataset.type]||'/browse?v=2');return;
    }
    const seasonBtn=e.target.closest('[data-season]');if(seasonBtn){state.currentSeason=seasonBtn.dataset.season;renderSeasons();return;}
    const epBtn=e.target.closest('[data-episode]');if(epBtn){if(state.active?.coming_soon){toast(t('comingSoon'));return;}closeAll();go('/episode/'+encodeURIComponent(epBtn.dataset.episode));return;}
    const authTab=e.target.closest('[data-auth-tab]');if(authTab){showAuthTab(authTab.dataset.authTab);return;}
    const profTab=e.target.closest('[data-profile-tab]');if(profTab){
      state.profileShowAll=false;
      $$('[data-profile-tab]').forEach(b=>b.classList.toggle('active',b===profTab));renderProfileList(profTab.dataset.profileTab);return;
    }
    if(e.target.closest('#detailPlay')){
      const x=state.active;
      if(x&&(x.type==='series'||x.type==='anime')){focusEpisodes();return;}
      playTitle(state.active?.id);return;
    }
    if(e.target.closest('#detailSave')){toggleSave(state.active?.id);return;}
    if(e.target.closest('#detailShare')){const u=location.origin+'/title/'+encodeURIComponent(state.active?.id||'');navigator.clipboard?.writeText(u).catch(()=>{});toast(t('copyLink'));return;}
    if(e.target.closest('#heroPlay')){const x=state.heroItems[state.heroIndex%Math.max(1,state.heroItems.length)];if(x)openDetails(x.id);return;}
    if(e.target.closest('#guestLoginBtn')){requireLogin();return;}
    if(e.target.closest('#profileBtn')){
      if(state.user){openModal($('#profileModal'));renderProfileList(state.activeProfileTab);}
      else requireLogin();
      return;
    }
    if(e.target.closest('#logoutBtn')){api('/api/auth/logout',{method:'POST'}).finally(()=>{state.user=null;state.watchlist=[];state.history=[];state.activity=null;closeAll();loadSession();renderAll();toast(state.lang==='ar'?'تم تسجيل الخروج':'Signed out');});return;}
    if(e.target.closest('#mobileMenu')){$('#mainNav').classList.toggle('open');$('#topbar').classList.remove('search-open');return;}
    if(e.target.closest('#mobileSearchBtn')){
      const open=$('#topbar').classList.toggle('search-open');
      $('#mainNav').classList.remove('open');
      if(open)setTimeout(()=>$('#searchInput').focus(),60);
      return;
    }
    if(e.target.closest('#searchClose')){$('#searchResults').hidden=true;$('#topbar').classList.remove('search-open');$('#searchInput').blur();return;}
    if(e.target.closest('#langBtn')){state.lang=state.lang==='ar'?'en':'ar';applyLang();renderAll();return;}
    if(e.target.closest('#loadMoreBtn')){fetchBrowse(true);return;}
    if(e.target.closest('#episodeBack')){
      if(currentRoute.view==='movie'){if(state.movieData)openDetails(state.movieData.item.id);return;}
      const d=state.episodeData;if(d)openDetails(d.content.id);return;
    }
    if(e.target.closest('#allEpisodesBtn')){const d=state.episodeData;if(d)openDetails(d.content.id);return;}
    if(e.target.closest('#episodeLoginBtn')){
      if(currentRoute.view==='movie'){const id=state.movieData?.item.id;requireLogin(()=>loadMovie(id));return;}
      const id=state.currentEpisodeId;requireLogin(()=>loadEpisode(id));return;
    }
    if(e.target.closest('#prevEpisodeBtn')){const p=state.episodeData?.prev;if(p)go('/episode/'+encodeURIComponent(p.id));return;}
    if(e.target.closest('#nextEpisodeBtn')){const n=state.episodeData?.next;if(n)go('/episode/'+encodeURIComponent(n.id));return;}
    if(e.target.closest('#episodeSaveBtn')){
      if(currentRoute.view==='movie'){toggleSave(state.movieData?.item.id);return;}
      toggleSave(state.episodeData?.content.id);return;
    }
    if(e.target.closest('#episodeDownloadBtn')){handleDownloadClick();return;}
    if(e.target.closest('#gateChannelBtn')){
      const gate=gateConfig();sessionStorage.setItem('zmn_gate:'+gate.url,gate.url);
      $('#gateNote').textContent=t('gateReady');$('#gateNote').className='token-note ok';$('#gateDownloadBtn').disabled=false;
      return;
    }
    if(e.target.closest('#gateDownloadBtn')){
      const url=state.pendingDownload;closeModal($('#downloadGateModal'));
      if(url)window.open(url,'_blank','noopener,noreferrer');
      return;
    }
    const suggestion=e.target.closest('[data-search-result]');
    if(suggestion){$('#searchResults').hidden=true;openDetails(suggestion.dataset.searchResult);return;}
    if(!e.target.closest('#searchBox'))$('#searchResults').hidden=true;
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){closeAll();$('#mainNav').classList.remove('open');$('#searchResults').hidden=true;if(currentRoute.path!=='/search')$('#topbar').classList.remove('search-open');}
    if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#topbar').classList.add('search-open');$('#searchInput').focus();}
  });
  function renderSearchSuggestions(q){
    const box=$('#searchResults');
    if(!q){box.hidden=true;box.innerHTML='';return;}
    const matches=state.items.filter(x=>matchItem(x,q)).sort((a,b)=>(Number(b.average_rating)||0)-(Number(a.average_rating)||0)).slice(0,7);
    box.innerHTML=matches.length?`<div class="search-results-list">${matches.map(x=>`<button type="button" class="search-result-row" data-search-result="${esc(x.id)}"><span class="search-result-thumb">${posterURL(x)?`<img src="${esc(posterURL(x))}" alt="">`:'ز'}</span><span class="search-result-copy"><b>${esc(x.title)}</b><small>${esc(typeLabel(x.type))}${x.year?' · '+esc(x.year):''}${Number(x.average_rating)>0?' · ★ '+avg5(x.average_rating):''}</small></span><span class="search-result-arrow">↗</span></button>`).join('')}</div><button type="button" class="search-results-all" data-search-all>${esc(t('searchAll'))} «${esc(q)}» →</button>`:`<p class="search-empty">${esc(t('searchEmpty'))}</p>`;
    box.hidden=false;
    const all=box.querySelector('[data-search-all]');
    if(all)all.onclick=submitSearch;
  }
  function submitSearch(){
    const q=$('#searchInput').value.trim();
    $('#searchResults').hidden=true;
    const url=new URL(location.href);
    if(q){url.pathname='/search';url.searchParams.set('q',q);url.searchParams.delete('sort');}
    else if(url.pathname==='/search')url.searchParams.delete('q');
    else return;
    const target=url.pathname+url.search;
    if(target!==location.pathname+location.search){history.pushState({},'',target);route();}
    else fetchBrowse();
  }
  $('#searchInput').addEventListener('input',()=>{
    clearTimeout(state.searchTimer);
    const q=$('#searchInput').value.trim();
    renderSearchSuggestions(q);
    if(currentRoute.path==='/search'){
      state.searchTimer=setTimeout(()=>{
        const u=new URL(location.href);
        if(q)u.searchParams.set('q',q);else u.searchParams.delete('q');
        if(u.pathname+u.search!==location.pathname+location.search)history.replaceState({},'',u.pathname+u.search);
        fetchBrowse();
      },200);
    }
  });
  $('#searchInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitSearch();}});
  $('#loginForm').addEventListener('submit',e=>{e.preventDefault();authSubmit(e.currentTarget,'login');});
  $('#registerForm').addEventListener('submit',e=>{e.preventDefault();authSubmit(e.currentTarget,'register');});
  $('#recoverForm').addEventListener('submit',async e=>{
    e.preventDefault();const btn=e.currentTarget.querySelector('button[type="submit"]');btn.disabled=true;
    try{const d=await api('/api/auth/recovery',{method:'POST',body:Object.fromEntries(new FormData(e.currentTarget).entries())});toast(d.message||'تم إرسال الطلب');e.currentTarget.reset();closeModal($('#authModal'));}
    catch(err){toast(err.message);}finally{btn.disabled=false;}
  });
  $('#resetForm').addEventListener('submit',async e=>{
    e.preventDefault();const fd=new FormData(e.currentTarget),password=String(fd.get('password')||''),confirm=String(fd.get('confirm')||'');
    const token=String(fd.get('code')||new URL(location.href).searchParams.get('reset')||'').trim();
    if(!token){toast('أدخل رمز الاستعادة');return;}
    if(password!==confirm){toast('كلمتا المرور غير متطابقتين');return;}
    try{await api('/api/auth/recovery?token='+encodeURIComponent(token),{method:'PUT',body:{password}});toast('تم تحديث كلمة المرور، سجّل الدخول الآن');closeAll();history.replaceState({},'',location.pathname);requireLogin();}
    catch(err){toast(err.message);}
  });
  $('#reportForm').addEventListener('submit',async e=>{
    e.preventDefault();const form=e.currentTarget,button=form.querySelector('button[type="submit"]');button.disabled=true;
    try{const d=await api('/api/reports',{method:'POST',body:Object.fromEntries(new FormData(form).entries())});form.reset();closeModal($('#reportModal'));toast(d.message||'تم إرسال البلاغ');}
    catch(err){toast(err.message);}
    finally{button.disabled=false;}
  });
  $('#commentForm').addEventListener('submit',async e=>{
    e.preventDefault();if(!requireLogin(()=>$('#commentForm').requestSubmit()))return;
    const body=$('#commentText').value.trim();if(!body||!state.active?.id)return;
    try{const d=await api('/api/comments',{method:'POST',body:{content_id:state.active.id,body}});$('#commentText').value='';state.commentCache[state.active.id]=d.items||[];renderComments();refreshActivity();toast(t('commentPosted'));}
    catch(err){toast(err.message);}
  });
  $('#episodeCommentForm').addEventListener('submit',async e=>{
    e.preventDefault();if(!requireLogin(()=>$('#episodeCommentForm').requestSubmit()))return;
    const body=$('#episodeCommentText').value.trim();if(!body)return;
    const movie=currentRoute.view==='movie'&&state.movieData;
    const payload=movie?{content_id:state.movieData.item.id,body}:{episode_id:state.currentEpisodeId,body};
    if(!payload.content_id&&!payload.episode_id)return;
    try{
      const d=await api('/api/comments',{method:'POST',body:payload});
      $('#episodeCommentText').value='';
      state.commentCache[movie?('movie:'+state.movieData.item.id):('ep:'+state.currentEpisodeId)]=d.items||[];
      renderWatchComments();refreshActivity();toast(t('commentPosted'));
    }catch(err){toast(err.message);}
  });
  $('#genreSelect').addEventListener('change',()=>{
    const value=$('#genreSelect').value;
    if(value.startsWith('category:')){const category=state.customCategories.find(c=>c.id===value.slice(9));if(category)go(categoryURL(category));return;}
    if(value.startsWith('genre:')){go('/genre/'+encodeURIComponent(value.slice(6)));return;}
    fetchBrowse();
  });
  $('#yearSelect').addEventListener('change',()=>fetchBrowse());
  $('#sortSelect').addEventListener('change',()=>{currentRoute.sort=$('#sortSelect').value;fetchBrowse();});
  setInterval(()=>{if(state.heroItems.length>1&&currentRoute.view==='home'&&!document.hidden){state.heroIndex=(state.heroIndex+1)%state.heroItems.length;renderHero();}},7000);
}
async function verifyResetToken(token){
  const note=$('#resetTokenNote');if(!note)return;
  if(!token){note.textContent='';note.className='token-note';return;}
  try{await api('/api/auth/recovery?token='+encodeURIComponent(token));note.textContent='✓ الرمز صالح';note.className='token-note ok';}
  catch(err){note.textContent='✕ '+err.message;note.className='token-note bad';}
}

/* ---------- Profile ---------- */
function renderProfile(){
  const u=state.user;
  $('#profileLabel').textContent=u?u.username:t('login');
  $('#avatarMini').textContent=u?(u.username[0]||'ز').toUpperCase():'ز';
  if(u){
    const c=state.activity?.counts||{};
    $('#profileName').textContent=u.username;$('#profileEmail').textContent=u.email||'';$('#profileAvatar').textContent=(u.username[0]||'ز').toUpperCase();
    $('#profileStats').innerHTML=`<div><b>${c.watched??state.history.length}</b><span>${t('profileHistoryTab')}</span></div><div><b>${c.saved??state.watchlist.length}</b><span>${t('profileWatchlist')}</span></div><div><b>${c.rated??0}</b><span>${t('profileRatings')}</span></div><div><b>${c.commented??0}</b><span>${t('profileComments')}</span></div>`;
    renderProfileList(state.activeProfileTab);
  }
}
function profileRow({id,episodeId,thumb,title,sub,body,type='',arrow='↗'}){
  return `<button class="history-row" data-id="${esc(id)}" data-type="${esc(type)}" ${episodeId?`data-episode-id="${esc(episodeId)}"`:''}><span class="history-thumb">${thumb?`<img src="${esc(thumb)}" alt="">`:'ز'}</span><span class="history-copy"><b>${esc(title)}</b><small>${sub}</small>${body?`<p>${esc(body)}</p>`:''}</span><span class="history-arrow">${arrow}</span></button>`;
}
function renderProfileList(tab){
  const nextTab=tab||'history';
  if(nextTab!==state.activeProfileTab)state.profileShowAll=false;
  state.activeProfileTab=nextTab;
  $$('[data-profile-tab]').forEach(b=>b.classList.toggle('active',b.dataset.profileTab===state.activeProfileTab));
  const act=state.activity||{};
  let rows=[];
  if(state.activeProfileTab==='history'){
    rows=(state.history.length?state.history:(act.history||[])).map(x=>({id:x.id,type:x.type||'',thumb:posterURL(x),title:x.title,sub:`${typeLabel(x.type)} · ${x.year||''}${x.watched_at?' · '+String(x.watched_at).slice(0,10):''}`}));
  }else if(state.activeProfileTab==='watchlist'){
    rows=(act.watchlist||state.watchlist).map(x=>({id:x.id,type:x.type||'',thumb:posterURL(x),title:x.title,sub:`${typeLabel(x.type)} · ${x.year||''}`}));
  }else if(state.activeProfileTab==='ratings'){
    rows=(act.ratings||[]).map(x=>({id:x.id,episodeId:x.episode_id||'',thumb:posterURL(x),title:x.episode_title?`${x.title} — ${x.episode_title}`:x.title,sub:`★ ${avg5(x.score)} / 5 · ${String(x.rated_at||'').slice(0,10)}${x.episode_id?' · '+t('episodes'):''}`}));
  }else if(state.activeProfileTab==='comments'){
    rows=(act.comments||[]).map(x=>({id:x.content_id,episodeId:x.episode_id||'',thumb:null,title:x.episode_title?`${x.title} — ${x.episode_title}`:x.title,sub:`${String(x.created_at||'').slice(0,16)} · ${x.status==='hidden'?(state.lang==='ar'?'مخفي':'hidden'):(state.lang==='ar'?'ظاهر':'visible')}`,body:x.body}));
  }
  const shown=state.profileShowAll?rows:rows.slice(0,3);
  let html=shown.map(profileRow).join('');
  if(rows.length>3){
    const label=state.profileShowAll?t('showLess'):`${t('showMore')} (${rows.length-3})`;
    html+=`<button type="button" class="profile-more-btn" id="profileMoreBtn">${label} <span>${state.profileShowAll?'▴':'▾'}</span></button>`;
  }
  $('#profileList').innerHTML=html||`<p class="empty-state">${t('empty')}</p>`;
  $$('#profileList .history-row').forEach(b=>b.addEventListener('click',()=>{
    closeModal($('#profileModal'));
    if(b.dataset.episodeId){go('/episode/'+encodeURIComponent(b.dataset.episodeId));return;}
    if(b.dataset.type==='movie'){go('/movie/'+encodeURIComponent(b.dataset.id));return;}
    const last=state.user?localStorage.getItem('zmn_last_ep:'+state.user.id+':'+b.dataset.id):'';
    if(last){go('/episode/'+encodeURIComponent(last));return;}
    openDetails(b.dataset.id);
  }));
  const more=$('#profileMoreBtn');
  if(more)more.addEventListener('click',()=>{state.profileShowAll=!state.profileShowAll;renderProfileList(state.activeProfileTab);});
}

init();
