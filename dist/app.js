(() => {
  'use strict';
  const STORAGE_KEY = 'moa-brand-calendar-v1';
  const state = loadState();
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const monthNames = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
  const weekNames = ['일','월','화','수','목','금','토'];
  const colors = ['','mint','peach'];
  const PROFILE_PHOTOS = {
    '3hreeto8ighty':'/assets/brand-avatars/3hreeto8ighty.jpg',
    'threetimess':'/assets/brand-avatars/threetimess.jpg',
    'mschf':'/assets/brand-avatars/mschf.jpg',
    'pleasenofollow_official':'/assets/brand-avatars/pleasenofollow_official.jpg'
  };
  const SAFARISPOT_PROFILE_PHOTO = "data:image/jpeg;base64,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";
  let shownMonth = getKoreaToday();
  let calendarMode = 'month';
  let toastTimer;
  let remoteReady = false;
  let remoteTimer;
  let remoteSave = Promise.resolve(false);
  const photosLoading = new Set();
  const photoRetryAt = new Map();

  function loadState() {
    const empty = { brands: [], events: [], runs: [], dismissedNotice: false };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved || typeof saved !== 'object') return empty;
      return { ...empty, ...saved, brands: Array.isArray(saved.brands) ? saved.brands : [], events: Array.isArray(saved.events) ? saved.events : [], runs: Array.isArray(saved.runs) ? saved.runs : [] };
    } catch { return empty; }
  }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
    catch { toast('저장 공간이 부족해요. 큰 이미지 파일을 줄여 주세요.'); return false; }
    finally { if (remoteReady) queueRemoteSave(); }
  }
  function queueRemoteSave() {
    clearTimeout(remoteTimer);
    remoteTimer=setTimeout(flushRemoteSave,220);
  }
  function flushRemoteSave() {
    clearTimeout(remoteTimer);
    remoteTimer = undefined;
    remoteSave = remoteSave.then(async () => {
      try {
        const response = await fetch('/api/data', {
          method:'PUT', headers:{'content-type':'application/json'}, body:JSON.stringify(state), cache:'no-store'
        });
        if (!response.ok) throw new Error('저장 응답 오류');
        setStorageStatus(true);
        return true;
      } catch {
        setStorageStatus(false);
        return false;
      }
    });
    return remoteSave;
  }
  function setStorageStatus(connected) {
    const desc=$('#storage-description'),status=$('#storage-status');if(!desc||!status)return;
    if(connected){desc.textContent='비공개 사이트 저장소와 동기화됩니다.';status.textContent='브랜드와 행사 데이터는 계정별로 서버에 저장되고, 근거 사진은 파일 저장소에 보관됩니다. 인스타그램 자동 확인 연결은 별도로 필요합니다.';}
    else{desc.textContent='이 브라우저의 저장 공간을 사용합니다.';status.textContent='서버 저장소에 연결할 수 없어 이 브라우저에만 저장됩니다. 인스타그램 자동 확인은 별도의 계정 연결이 필요합니다. 계정 비밀번호를 이 사이트에 입력하지 마세요.';}
  }
  async function syncRemote() {
    try {
      const response=await fetch('/api/data',{cache:'no-store'});if(!response.ok)throw new Error('원격 저장소 연결 실패');const payload=await response.json();const remote=payload.data;
      if(!remote||!Array.isArray(remote.brands)||!Array.isArray(remote.events)||!Array.isArray(remote.runs))throw new Error('저장 데이터 형식 오류');
      const localHasData=state.brands.length||state.events.length||state.runs.length;
      const remoteHasData=remote.brands.length||remote.events.length||remote.runs.length;
      let eventDetailsMigrated=false;
      if(remoteHasData||!localHasData){state.brands=remote.brands;state.events=remote.events;state.runs=remote.runs;state.dismissedNotice=Boolean(remote.dismissedNotice);for(const event of state.events){if(event.title==='사파리스팟 스웨터 & 후디 단독 할인'&&event.date==='2026-11-23'&&/오전\s*11시/.test(event.note||'')){if(!event.endTime){event.endTime='11:00';eventDetailsMigrated=true;}if(!event.couponDiscount){event.couponDiscount=10;eventDetailsMigrated=true;}}}persist();}
      remoteReady=true;setStorageStatus(true);if(eventDetailsMigrated)persist();if(localHasData&&!remoteHasData)queueRemoteSave();renderAll();void loadMissingBrandPhotos();
    } catch { remoteReady=false;setStorageStatus(false); }
  }
  function id() { return (globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`); }
  function esc(value = '') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function getKoreaToday() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
    return new Date(Number(parts.find(p => p.type === 'year').value), Number(parts.find(p => p.type === 'month').value) - 1, Number(parts.find(p => p.type === 'day').value));
  }
  function koreaDateKey(value) {
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(value));
    return `${parts.find(p=>p.type==='year').value}-${parts.find(p=>p.type==='month').value}-${parts.find(p=>p.type==='day').value}`;
  }
  function nextKoreaCheckLabel() {
    const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
    const hour=Number(parts.find(p=>p.type==='hour').value);const next=getKoreaToday();
    if(hour>=6)next.setDate(next.getDate()+1);
    return `다음 실행은 ${fmtDate(dateKey(next))} 오전 6:00이에요. 공개 페이지에서 확인할 수 없는 스토리와 접근 제한은 실행 이력에 남깁니다.`;
  }
  function dateKey(date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
  function parseDate(key) { if (!key) return null; const [y,m,d] = key.split('-').map(Number); return new Date(Date.UTC(y,m-1,d,12)); }
  function fmtDate(key, opts = {}) { const d = parseDate(key); return d ? new Intl.DateTimeFormat('ko-KR', { timeZone:'Asia/Seoul', month:'long', day:'numeric', weekday:opts.weekday ? 'short' : undefined }).format(d) : '날짜 미정'; }
  function fmtStamp(value) { const d = new Date(value); return new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:true}).format(d); }
  function showModal(html) { $('#modal-content').innerHTML = html; $('#modal-backdrop').classList.remove('hidden'); document.body.style.overflow = 'hidden'; const first = $('input,select,textarea,button', $('#modal-content')); if (first) setTimeout(() => first.focus(), 40); }
  function closeModal() { $('#modal-backdrop').classList.add('hidden'); document.body.style.overflow = ''; }
  function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }
  function logRun(title, detail, kind = 'info') { state.runs.unshift({ id:id(), title, detail, kind, at:new Date().toISOString() }); state.runs = state.runs.slice(0,100); persist(); renderActivity(); }
  function brandName(brandId) { return state.brands.find(b => b.id === brandId)?.name || '알 수 없는 브랜드'; }
  function activeEvents() { return state.events.filter(event => event.status === 'confirmed'); }
  function pendingEvents() { return state.events.filter(event => event.status === 'pending'); }
  function validDay(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
    const d = new Date(value + 'T00:00:00Z');
    return Number.isFinite(+d) && d.toISOString().slice(0,10) === value;
  }
  function eventPeriod(event) {
    if (!validDay(event.date)) return null;
    if (validDay(event.endDate) && event.endDate >= event.date) return { start:event.date, end:event.endDate };
    if (event.endDate === event.date) return { start:event.date, end:event.date };
    const match = String(event.note || '').match(/(\d{4}-\d{2}-\d{2})(?:[ T]\d{2}:\d{2})?\s*(?:~|～|–|—|부터)\s*(\d{4}-\d{2}-\d{2})(?!\d)/);
    if (match && validDay(match[1]) && validDay(match[2]) && match[1] <= match[2] && (event.date === match[1] || event.date === match[2])) {
      return { start:match[1], end:match[2] };
    }
    return { start:event.date, end:event.date };
  }
  function eventDateSort(a,b) {
    return (eventPeriod(a)?.start || '9999-99-99').localeCompare(eventPeriod(b)?.start || '9999-99-99');
  }
  function formatEventPeriod(event) {
    const period = eventPeriod(event);
    if (!period) return '날짜 미정';
    return period.start === period.end ? fmtDate(period.start,{weekday:true}) : `${fmtDate(period.start)} ~ ${fmtDate(period.end)}`;
  }
  function overlapsMonth(event) {
    const period = eventPeriod(event);
    const year = shownMonth.getFullYear(), month = shownMonth.getMonth();
    return period && period.start <= dateKey(new Date(year,month+1,0)) && period.end >= dateKey(new Date(year,month,1));
  }
  function eventEndTime(event){if(/^([01]\d|2[0-3]):[0-5]\d$/.test(String(event.endTime||'')))return event.endTime;const match=String(event.note||'').match(/(오전|오후)\s*(\d{1,2})시\s*(?:까지|종료)/);if(!match)return '';let hour=Number(match[2])%12;if(match[1]==='오후')hour+=12;return `${String(hour).padStart(2,'0')}:00`;}
  function displayKoreanTime(value,suffix=''){const [hourText,minuteText]=String(value||'').split(':');if(!/^\d{1,2}$/.test(hourText||''))return '';const hour=Number(hourText),minute=Number(minuteText||0),period=hour<12?'오전':'오후',hour12=hour%12||12;return `${period} ${hour12}시${minute?` ${String(minute).padStart(2,'0')}분`:''}${suffix}`;}

  function renderAll() {
    if (state.dismissedNotice) $('#connection-notice').classList.add('hidden');
    renderCalendar(); renderUpcoming(); renderBrands(); renderReview(); renderActivity(); updateCounters(); renderCheckStatus();
  }
  function renderCheckStatus() {
    const card=$('#sidebar-check-status');if(!card)return;
    const dayKey=koreaDateKey(new Date());
    const latest=state.runs.filter(run=>(run.title==='인스타그램 정기 확인'||['running','success','partial','blocked','failed'].includes(run.status))&&koreaDateKey(run.at)===dayKey).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
    if(!latest){card.dataset.state='idle';$('#sidebar-check-title').textContent='오늘 확인 전';$('#sidebar-check-detail').textContent='실제 확인이 시작되면 상태가 여기에 표시됩니다.';return;}
    const attempted=Array.isArray(latest.brandsChecked)?latest.brandsChecked.length:0;
    if(latest.status==='running'){
      const age=Date.now()-Date.parse(latest.lastActivityAt||latest.at);
      if(age>90*60*1000){card.dataset.state='stale';$('#sidebar-check-title').textContent='확인 응답이 오래 없어요';$('#sidebar-check-detail').textContent=`${fmtStamp(latest.at)} 시작 · 실행 이력에서 확인해 주세요.`;}
      else{card.dataset.state='running';$('#sidebar-check-title').textContent='브랜드 확인 중';$('#sidebar-check-detail').textContent=`${fmtStamp(latest.at)} 시작${attempted?` · ${attempted}개 계정 확인 시도`:''}`;}
      return;
    }
    const successful=latest.status==='success';card.dataset.state=successful?'done':'issue';
    $('#sidebar-check-title').textContent=successful?'오늘 확인 완료':'확인에 문제가 있어요';
    $('#sidebar-check-detail').textContent=`${fmtStamp(latest.finishedAt||latest.at)}${attempted?` · ${attempted}개 계정`:''}${latest.status==='success'?'':' · 실행 이력 확인'}`;
  }
  async function refreshCheckStatus() {
    if(!remoteReady)return;
    try{const response=await fetch('/api/data',{cache:'no-store'});if(!response.ok)return;const payload=await response.json();if(Array.isArray(payload.data?.runs)){state.runs=payload.data.runs;try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{}renderCheckStatus();renderActivity();updateCounters();}}catch{}
  }
  function updateCounters() {
    const pending = pendingEvents().length;
    $('#brand-nav-count').textContent = state.brands.length;
    $('#review-nav-count').textContent = pending;
    $('#stat-brands').textContent = state.brands.length;
    $('#stat-review').textContent = pending;
    $('#pending-count').textContent = pending;
    $('#review-total').textContent = `${pending}건`;
    $('#stat-month').textContent = activeEvents().filter(overlapsMonth).length;
    $('#brand-total').textContent = `${state.brands.length}개 브랜드`;
    $('#activity-total').textContent = `${state.runs.length}회 기록`;
  }
  function renderCalendar() {
    $('#month-title').textContent = `${shownMonth.getFullYear()}년 ${monthNames[shownMonth.getMonth()]}`;
    const grid = $('#calendar-grid');
    grid.innerHTML = '';
    const first = new Date(shownMonth.getFullYear(),shownMonth.getMonth(),1);
    const start = new Date(first); start.setDate(first.getDate() - first.getDay());
    const today = dateKey(getKoreaToday());
    const visible = activeEvents().filter(e => eventPeriod(e)).sort(eventDateSort);
    const periods = visible.map(event => ({event,...eventPeriod(event)}));
    for (let week = 0; week < 6; week++) {
      const days = Array.from({length:7}, (_, column) => {
        const day = new Date(start);
        day.setDate(start.getDate() + week * 7 + column);
        return day;
      });
      const keys = days.map(dateKey);
      const lanes = [];
      const segments = [];
      for (const period of periods) {
        if (period.end < keys[0] || period.start > keys[6]) continue;
        const first = keys.findIndex(key => key >= period.start);
        const after = keys.findIndex(key => key > period.end);
        const last = after < 0 ? 6 : after - 1;
        let lane = lanes.findIndex(end => end < first);
        if (lane < 0) lane = lanes.length;
        lanes[lane] = last;
        segments.push({...period,first,last,lane});
      }
      const row = document.createElement('div');
      row.className = 'calendar-week';
      row.style.setProperty('--event-lanes',lanes.length);
      days.forEach((day,column) => {
        const key = keys[column];
        const cell = document.createElement('div');
        cell.className = `calendar-day${day.getMonth() !== shownMonth.getMonth() ? ' outside' : ''}${key === today ? ' today' : ''}`;
        cell.style.gridColumn = String(column + 1);
        cell.innerHTML = `<span class="day-number">${day.getDate()}</span>`;
        cell.addEventListener('click',() => openEventForm(key));
        row.appendChild(cell);
      });
      for (const {event,end,first,last,lane} of segments) {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = `day-event${event.type === 'popup' ? ' popup' : ''}`;
        item.style.gridColumn = `${first + 1} / ${last + 2}`;
        item.style.setProperty('--event-lane',lane);
        item.setAttribute('aria-label',`${event.title} · ${formatEventPeriod(event)} · 상세 보기`);
        item.title = `${event.title} · ${formatEventPeriod(event)}`;
        const time = end === keys[last] ? eventEndTime(event) : '';
        item.innerHTML = `<span class="day-event-title">${esc(event.title)}${Number(event.discount)>=50?'<span class="tiny-star">★</span>':''}</span>${time?`<small class="day-event-time">${esc(displayKoreanTime(time,'까지'))}</small>`:''}`;
        item.addEventListener('click',() => openEvent(event.id));
        row.appendChild(item);
      }
      grid.appendChild(row);
    }
    const list = $('#calendar-list');
    const monthEvents = visible.filter(overlapsMonth);
    list.innerHTML = monthEvents.length ? monthEvents.map(e => listEventHTML(e)).join('') : emptyHTML('이번 달에는 등록된 행사가 없어요','확인한 행사나 직접 입력한 행사가 이곳에 보여요.','▦');
    $$('.list-event',list).forEach(el => el.addEventListener('click',()=>openEvent(el.dataset.id)));
    $('#calendar-grid').classList.toggle('hidden',calendarMode==='list');
    $('.calendar-weekdays').classList.toggle('hidden',calendarMode==='list');
    $('#calendar-list').classList.toggle('hidden',calendarMode!=='list');
    updateCounters();
  }
  function listEventHTML(event) {
    const d=parseDate(eventPeriod(event)?.start); const weekday=d?weekNames[d.getUTCDay()]:'?';
    return `<div class="list-event" data-id="${esc(event.id)}"><div class="list-event-date${event.type==='popup'?' popup':''}"><strong>${d?d.getUTCDate():'?'}</strong><small>${weekday}요일</small></div><div class="list-event-main"><strong>${esc(event.title)} ${Number(event.discount)>=50?'<span class="legend-star">★</span>':''}</strong><small>${esc(brandName(event.brandId))} · ${esc(formatEventPeriod(event))} · ${event.type==='popup'?'팝업스토어':'일반 행사'}${eventEndTime(event)?` · ${esc(displayKoreanTime(eventEndTime(event),'까지'))}`:''}</small></div><span class="list-event-tag">${event.discount?`${esc(event.discount)}% 할인`:'행사'}${Number(event.couponDiscount)>0?` + ${esc(event.couponDiscount)}% 쿠폰`:''}</span></div>`;
  }
  function emptyHTML(title, body, symbol='✳', action='') { return `<div class="empty-state"><div class="empty-state-icon">${symbol}</div><strong>${esc(title)}</strong><p>${esc(body)}</p>${action}</div>`; }
  function renderUpcoming() {
    const today = dateKey(getKoreaToday());
    const events=activeEvents().filter(e=>(eventPeriod(e)?.end||'')>=today).sort(eventDateSort).slice(0,4);
    $('#upcoming-events').innerHTML=events.length?events.map(e=>{const d=parseDate(eventPeriod(e).start);return `<button class="event-mini" data-id="${esc(e.id)}"><span class="event-date-box${e.type==='popup'?' popup':''}"><strong>${d.getUTCDate()}</strong><small>${monthNames[d.getUTCMonth()]}</small></span><span class="event-mini-copy"><strong>${esc(e.title)}</strong><small>${esc(brandName(e.brandId))} · ${e.type==='popup'?'팝업스토어':'일반 행사'}${eventEndTime(e)?` · ${esc(displayKoreanTime(eventEndTime(e),'까지'))}`:''}</small></span>${Number(e.discount)>=50?'<span class="mini-star">★</span>':''}</button>`}).join(''):emptyMini('아직 예정된 행사가 없어요','브랜드를 추가하거나 행사를 직접 등록해 보세요.','✳');
    $$('.event-mini').forEach(el=>el.addEventListener('click',()=>openEvent(el.dataset.id)));
    const pending=pendingEvents().sort(eventDateSort).slice(0,2);
    $('#pending-preview').innerHTML=pending.length?pending.map(e=>`<button class="pending-line" type="button" data-id="${esc(e.id)}"><span><strong>${esc(e.title)}</strong><small>${esc(brandName(e.brandId))} · ${fmtDate(e.date)}</small></span></button>`).join(''):emptyMini('확인할 행사 없음','불확실한 내용은 확인 목록에 모여요.','✓');
    $$('.pending-line').forEach(el=>el.addEventListener('click',()=>openEvent(el.dataset.id)));
  }
  function emptyMini(title,body,symbol) { return `<div class="empty-mini"><span class="mini-icon">${symbol}</span>${esc(title)}<br>${esc(body)}</div>`; }
  function brandPhoto(brand) {
    if (typeof brand.avatarPhoto === 'string' && /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(brand.avatarPhoto)) return brand.avatarPhoto;
    const handle = String(brand.handle || '').toLowerCase();
    return handle === 'safarispot' ? SAFARISPOT_PROFILE_PHOTO : Object.hasOwn(PROFILE_PHOTOS,handle) ? PROFILE_PHOTOS[handle] : '';
  }
  function brandAvatarHTML(brand,index) {
    const photo = brandPhoto(brand);
    if (photo) return `<img class="brand-avatar profile-photo" src="${photo}" alt="${esc(brand.name)} 인스타그램 프로필 사진" loading="lazy">`;
    return `<div class="brand-avatar ${colors[index%colors.length]}" title="${esc(photosLoading.has(brand.id)?'프로필 사진 확인 중':brand.avatarPhotoError||'프로필 사진 없음')}">${esc(brand.name.slice(0,1).toUpperCase()||'◎')}</div>`;
  }
  async function loadBrandPhoto(brand, { retry = false, saveBrand = false } = {}) {
    if (!remoteReady || !brand || brandPhoto(brand) || photosLoading.has(brand.id)) return;
    if (!retry && (photoRetryAt.get(brand.id) || 0) > Date.now()) return;
    photosLoading.add(brand.id);
    renderBrands($('#brand-search')?.value||'');
    try {
      if (saveBrand && !await flushRemoteSave()) throw new Error('브랜드를 서버에 저장하지 못했어요. 다시 시도해 주세요.');
      const response = await fetch('/api/profile-photo',{
        method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({brandId:brand.id}),cache:'no-store'
      });
      const payload = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(payload.error || `사진을 가져오지 못했습니다 (${response.status}).`);
      if (typeof payload.imageDataUrl !== 'string' || !/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(payload.imageDataUrl)) throw new Error('사진 형식이 올바르지 않습니다.');
      const current = state.brands.find(item=>item.id===brand.id && item.handle===brand.handle);
      if (!current) return;
      current.avatarPhoto = payload.imageDataUrl;
      delete current.avatarPhotoError;
      delete current.avatarPhotoAttemptedAt;
      photoRetryAt.delete(brand.id);
      persist();
    } catch (error) {
      const current = state.brands.find(item=>item.id===brand.id && item.handle===brand.handle);
      if (!current) return;
      const message = String(error?.message||'사진을 가져오지 못했습니다.').slice(0,240);
      if (!current.avatarPhotoError || current.avatarPhotoError !== message) {
        current.avatarPhotoError = message;
        persist();
      }
      photoRetryAt.set(brand.id,Date.now()+10*60*1000);
    } finally {
      photosLoading.delete(brand.id);
      renderBrands($('#brand-search')?.value||'');
    }
  }
  async function loadMissingBrandPhotos() {
    for (const brand of [...state.brands]) await loadBrandPhoto(brand);
  }
  function renderBrands(query='') {
    const q=query.trim().toLocaleLowerCase('ko');
    const brands=state.brands.filter(b=>!q||b.name.toLocaleLowerCase('ko').includes(q)||b.handle.toLocaleLowerCase('ko').includes(q));
    $('#brand-list').innerHTML=brands.length?brands.map((b,i)=>`<article class="brand-card"><div class="brand-card-top">${brandAvatarHTML(b,i)}<div class="brand-card-name"><strong>${esc(b.name)}</strong><small>@${esc(b.handle)}</small></div><span class="brand-status" title="목록에 등록됨"></span></div><div class="brand-card-foot"><span>${photosLoading.has(b.id)?'프로필 사진 확인 중':!brandPhoto(b)&&b.avatarPhotoError?`프로필 사진을 못 불러왔어요 <button class="photo-retry" data-photo-retry="${esc(b.id)}" type="button">다시 시도</button>`:'자동 확인 대상'}</span><div><a href="https://www.instagram.com/${encodeURIComponent(b.handle)}/" target="_blank" rel="noopener noreferrer">계정 보기 ↗</a><button class="brand-remove" data-id="${esc(b.id)}" aria-label="${esc(b.name)} 삭제">×</button></div></div></article>`).join(''):emptyHTML(q?'검색 결과가 없어요':'아직 등록한 브랜드가 없어요',q?'다른 이름이나 계정명을 검색해 보세요.':'브랜드를 추가하고 공식 인스타그램 계정을 확인해 목록을 시작해 보세요.','◎',q?'':'<button class="button button-primary" data-action="add-brand">＋ 브랜드 추가</button>');
    $$('.brand-remove').forEach(btn=>btn.addEventListener('click',()=>removeBrand(btn.dataset.id)));
    $$('[data-photo-retry]').forEach(btn=>btn.addEventListener('click',()=>{const brand=state.brands.find(item=>item.id===btn.dataset.photoRetry);void loadBrandPhoto(brand,{retry:true,saveBrand:true});}));
    $('[data-action="add-brand"]')?.addEventListener('click',openBrandForm);
  }
  function renderReview() {
    const list=pendingEvents().sort(eventDateSort);
    $('#review-list').innerHTML=list.length?list.map(e=>`<article class="review-card" data-id="${esc(e.id)}"><div class="review-card-info"><strong>${esc(e.title)} ${Number(e.discount)>=50?'<span class="legend-star">★</span>':''}</strong><p>${esc(brandName(e.brandId))} · ${e.date?fmtDate(e.date):'날짜 미정'} · ${esc(e.note||'확인 전 정보')}</p></div><input class="review-date-input" type="date" aria-label="행사 날짜 확인" value="${esc(e.date||'')}"><div class="review-actions"><button class="button-small approve">확인 후 등록</button><button class="button-small reject">삭제</button></div></article>`).join(''):emptyHTML('지금은 확인할 행사가 없어요','확인이 필요한 내용이 생기면 이곳에서 확인할 수 있어요.','✓');
    $$('.review-card').forEach(card=>{card.querySelector('.approve').addEventListener('click',()=>approveEvent(card.dataset.id,card.querySelector('input').value));card.querySelector('.reject').addEventListener('click',()=>removeEvent(card.dataset.id));});
  }
  function renderActivity() {
    $('#activity-list').innerHTML=state.runs.length?state.runs.map(r=>`<article class="activity-row"><div class="activity-icon ${r.kind==='success'?'success':r.kind==='info'?'info':''}">${r.kind==='success'?'✓':r.kind==='info'?'i':'!'}</div><div><strong>${esc(r.title)}</strong><p>${esc(r.detail)}</p></div><time>${fmtStamp(r.at)}</time></article>`).join(''):emptyHTML('아직 실행 기록이 없어요','실행 기록은 자동 확인 기능이 연결된 뒤 결과가 발생할 때 표시됩니다. 지금은 직접 등록한 브랜드와 행사를 관리할 수 있어요.','↗');
  }

  function openBrandForm() {
    showModal(`<div class="modal-kicker">ADD A BRAND</div><h2 id="modal-title">브랜드 추가하기</h2><p class="modal-subtitle">브랜드와 공식 인스타그램 계정을 확인한 뒤 추적 목록에 추가해요.</p><form id="brand-form"><div class="form-field"><label for="brand-name">브랜드 이름</label><input id="brand-name" name="name" maxlength="60" placeholder="예: 오브젝트" required></div><div class="form-field"><label for="brand-handle">인스타그램 계정</label><input id="brand-handle" name="handle" maxlength="30" placeholder="예: object_seoul" required><span class="form-hint">인스타그램에서 공식 계정을 확인한 뒤 계정명을 입력해 주세요.</span></div><a class="button button-soft" id="open-instagram" href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">인스타그램에서 계정 확인 ↗</a><div class="account-preview"><div class="brand-avatar" id="brand-preview-avatar">◎</div><div><strong id="brand-preview-name">계정 이름</strong><small id="brand-preview-handle">@계정명</small></div><span class="verified-label">확인 후 추가</span></div><label class="check-label"><input type="checkbox" name="verified" required><span>브랜드의 공식 계정이 맞는지 확인했어요.</span></label><div class="modal-note"><span>ⓘ</span><span>브랜드명으로 계정을 자동 검색하지 않아요. 공식 프로필을 확인한 뒤 계정명을 입력해 주세요. 첫 확인은 다음 정기 실행에서 우선 처리됩니다. 로그인해야 보이는 콘텐츠는 확인할 수 없어요.</span></div><div class="modal-actions"><button type="button" class="button button-soft" data-modal-cancel>취소</button><button type="submit" class="button button-primary">추적 목록에 추가</button></div></form>`);
    const name=$('#brand-name'), handle=$('#brand-handle'), open=$('#open-instagram');
    const update=()=>{const n=name.value.trim(),h=handle.value.trim().replace(/^@/,'');$('#brand-preview-name').textContent=n||'계정 이름';$('#brand-preview-handle').textContent=h?`@${h}`:'@계정명';$('#brand-preview-avatar').textContent=n?n[0].toUpperCase():'◎';open.href=h?`https://www.instagram.com/${encodeURIComponent(h)}/`:'https://www.instagram.com/';};
    name.addEventListener('input',update);handle.addEventListener('input',update);
    $('#brand-form').addEventListener('submit',e=>{e.preventDefault();const n=name.value.trim(),h=handle.value.trim().replace(/^@/,'');if(!n||!h)return;if(state.brands.some(b=>b.handle.toLowerCase()===h.toLowerCase())){toast('이미 추가된 계정이에요.');return;}const brand={id:id(),name:n,handle:h,addedAt:new Date().toISOString()};state.brands.unshift(brand);persist();logRun(`${n} 계정을 추적 목록에 추가했어요`,`@${h} · 이후 매일 오전 6시 정기 확인 대상에 포함됩니다.`,'info');closeModal();renderAll();toast(`${n}을(를) 추가했어요. 매일 오전 6시에 확인합니다.`);void loadBrandPhoto(brand,{saveBrand:true});});
  }
  function removeBrand(brandId) { const brand=state.brands.find(b=>b.id===brandId);if(!brand)return;if(!confirm(`${brand.name}을(를) 추적 목록에서 삭제할까요? 관련 행사 기록은 유지됩니다.`))return;state.brands=state.brands.filter(b=>b.id!==brandId);persist();logRun(`${brand.name} 계정을 목록에서 삭제했어요`,`@${brand.handle} · 기존 행사 기록은 유지됩니다.`,'info');renderAll();toast('브랜드를 삭제했어요.'); }

  function openEventForm(date='') {
    const brandOptions=state.brands.map(b=>`<option value="${esc(b.id)}">${esc(b.name)} (@${esc(b.handle)})</option>`).join('');
    showModal(`<div class="modal-kicker">SAVE AN EVENT</div><h2 id="modal-title">행사 직접 추가</h2><p class="modal-subtitle">확인한 행사 정보를 입력하세요. 날짜가 불확실하면 확인 목록에 보관할 수 있어요.</p><form id="event-form"><div class="form-grid"><div class="form-field"><label for="event-title">행사 이름</label><input id="event-title" name="title" maxlength="80" placeholder="예: 겨울 팝업스토어" required></div><div class="form-field"><label for="event-brand">브랜드</label><select id="event-brand" name="brandId" ${state.brands.length?'required':''}><option value="">${state.brands.length?'브랜드 선택':'브랜드 미등록'}</option>${brandOptions}</select></div></div><div class="form-grid"><div class="form-field"><label for="event-date">시작일</label><input id="event-date" name="date" type="date" value="${esc(date)}"></div><div class="form-field"><label for="event-type">행사 유형</label><select id="event-type" name="type"><option value="event">일반 행사</option><option value="popup">팝업스토어</option></select></div></div><div class="form-grid"><div class="form-field"><label for="event-discount">할인율 (%)</label><input id="event-discount" name="discount" type="number" min="0" max="100" placeholder="예: 50"></div><div class="form-field"><label for="event-link">원문 링크</label><input id="event-link" name="link" type="url" placeholder="https://www.instagram.com/..."></div></div><div class="form-field"><label for="event-image">근거 캡처 사진</label><input id="event-image" name="image" type="file" accept="image/*"><span class="form-hint">근거 사진은 로그인한 계정별 파일 저장소에 보관됩니다. 작은 이미지 파일을 권장해요.</span></div><div class="form-field"><label for="event-note">메모 / 확인할 내용</label><textarea id="event-note" name="note" maxlength="300" placeholder="기간이나 할인 조건 등"></textarea></div><label class="check-label"><input type="checkbox" name="uncertain"><span>정보 확인이 필요해요. 확인 목록에 먼저 저장합니다.</span></label><div class="modal-actions"><button type="button" class="button button-soft" data-modal-cancel>취소</button><button type="submit" class="button button-primary">행사 저장</button></div></form>`);
    const dateField = $('#event-date');
    const endField = document.createElement('div');
    endField.className = 'form-field';
    endField.innerHTML = '<label for="event-end-date">종료일 (선택)</label><input id="event-end-date" name="endDate" type="date">';
    dateField.closest('.form-field').after(endField);
    const timingAndCoupon=document.createElement('div');timingAndCoupon.className='form-grid';timingAndCoupon.innerHTML='<div class="form-field"><label for="event-end-time">종료 시각 (한국 시간)</label><input id="event-end-time" name="endTime" type="time"></div><div class="form-field"><label for="event-coupon">쿠폰 할인율 (%)</label><input id="event-coupon" name="couponDiscount" type="number" min="0" max="100" placeholder="예: 10"></div>';$('#event-form').querySelectorAll('.form-grid')[2].after(timingAndCoupon);
    $('#event-form').addEventListener('submit', async e=>{e.preventDefault();const f=e.currentTarget,fd=new FormData(f);const title=String(fd.get('title')||'').trim();let brandId=String(fd.get('brandId')||'');const date=String(fd.get('date')||'');const endDate=String(fd.get('endDate')||'');if(endDate&&(!date||endDate<date)){toast('종료일은 시작일과 같거나 이후여야 해요.');return;}const uncertain=fd.get('uncertain')==='on';if(!title)return;if(!state.brands.length){brandId='';}else if(!brandId){toast('브랜드를 선택해 주세요.');return;}if(!date&&!uncertain){toast('날짜를 입력하거나 확인이 필요하다고 표시해 주세요.');return;}if(!date&&!uncertain){return;}
      const link=String(fd.get('link')||'').trim();if(link&&!/^https?:\/\//i.test(link)){toast('원문 링크는 http 또는 https 주소로 입력해 주세요.');return;}
      const file=$('#event-image').files[0];let image='';if(file){if(file.size>1200000){toast('사진이 너무 커요. 1.2MB 이하 이미지를 선택해 주세요.');return;}try{image=await readDataURL(file);}catch{toast('사진을 불러오지 못했어요.');return;}}
      const event={id:id(),title,brandId,date,endDate,endTime:String(fd.get('endTime')||''),couponDiscount:Number(fd.get('couponDiscount')||0),type:String(fd.get('type')||'event'),discount:Number(fd.get('discount')||0),link,image,note:String(fd.get('note')||'').trim(),status:uncertain?'pending':'confirmed',createdAt:new Date().toISOString()};state.events.push(event);persist();logRun(uncertain?'확인할 행사 정보를 저장했어요':`${title} 행사를 캘린더에 추가했어요`,`${brandId?brandName(brandId):'브랜드 미지정'} · ${date?fmtDate(date):'날짜 미정'} · 사용자가 직접 입력한 정보입니다.`,'info');closeModal();renderAll();toast(uncertain?'확인 목록에 저장했어요.':'캘린더에 행사를 추가했어요.');});
  }
  function readDataURL(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file);});}
  function approveEvent(eventId,dateValue) {const e=state.events.find(item=>item.id===eventId);if(!e)return;if(!dateValue){toast('캘린더에 등록하려면 날짜를 확인해 주세요.');return;}e.date=dateValue;e.status='confirmed';e.reviewedAt=new Date().toISOString();persist();logRun(`${e.title} 행사를 확인하고 캘린더에 추가했어요`,`${brandName(e.brandId)} · ${fmtDate(e.date)} · 사용자가 날짜를 확인했습니다.`,'success');renderAll();toast('확인한 행사를 캘린더에 추가했어요.');}
  function removeEvent(eventId){const e=state.events.find(item=>item.id===eventId);if(!e)return;if(!confirm(`“${e.title}” 행사를 삭제할까요?`))return;state.events=state.events.filter(item=>item.id!==eventId);persist();logRun(`${e.title} 행사를 삭제했어요`,`${brandName(e.brandId)} · 캘린더에서 제거했습니다.`,'info');closeModal();renderAll();toast('행사를 삭제했어요.');}
  function openEvent(eventId) {const e=state.events.find(item=>item.id===eventId);if(!e)return;const brand=state.brands.find(b=>b.id===e.brandId);const date=formatEventPeriod(e);const source=e.link&&/^https?:\/\//i.test(e.link)?`<a class="button button-soft" href="${esc(e.link)}" target="_blank" rel="noopener noreferrer">원문 보기 ↗</a>`:'';
    const endTime=eventEndTime(e);
    showModal(`<div class="modal-kicker">EVENT DETAILS</div><h2 id="modal-title">${esc(e.title)} ${Number(e.discount)>=50?'<span class="legend-star">★</span>':''}</h2><p class="modal-subtitle">${esc(brand?.name||'브랜드 미지정')} · ${e.status==='pending'?'확인 대기 중':'캘린더에 등록됨'}</p><div class="detail-meta"><div><span>행사 기간</span><strong>${esc(date)}</strong></div><div><span>행사 유형</span><strong>${e.type==='popup'?'팝업스토어':'일반 행사'}</strong></div><div><span>할인 혜택</span><strong>${e.discount?`${esc(e.discount)}% 할인${Number(e.discount)>=50?' · 높은 할인':''}`:'정보 없음'}${Number(e.couponDiscount)>0?` + ${esc(e.couponDiscount)}% 쿠폰`:''}</strong></div><div><span>종료 시각</span><strong>${endTime?esc(displayKoreanTime(endTime,'까지')):'원문에 없음'}</strong></div></div>${e.note?`<div class="modal-note"><span>메모</span><span>${esc(e.note)}</span></div>`:''}${e.image?`<div class="form-field"><label>근거 캡처</label><img class="evidence-preview" src="${esc(e.image)}" alt="행사 근거 캡처"></div>`:'<div class="empty-mini">저장된 근거 사진이 없어요.</div>'}<div class="modal-actions">${source}<button type="button" class="button button-soft" id="event-edit-period">기간 수정</button><button type="button" class="button button-soft" id="event-delete">삭제</button>${e.status==='pending'?'<button type="button" class="button button-primary" id="event-approve">확인 후 등록</button>':''}</div>`);
    $('#event-edit-period').addEventListener('click',()=>openPeriodForm(e));
    $('#event-delete').addEventListener('click',()=>removeEvent(e.id));$('#event-approve')?.addEventListener('click',()=>{if(!e.date){closeModal();const card=$(`.review-card[data-id="${CSS.escape(e.id)}"]`);if(card){card.scrollIntoView({behavior:'smooth',block:'center'});card.querySelector('input').focus();}else{goView('review');}toast('확인 목록에서 날짜를 입력해 주세요.');return;}approveEvent(e.id,e.date);closeModal();});
  }

  function openPeriodForm(event) {
    const period = eventPeriod(event);
    showModal(`<h2 id="modal-title">행사 기간 수정</h2><p class="modal-subtitle">${esc(event.title)}</p><form id="period-form"><div class="form-grid"><div class="form-field"><label for="period-start">시작일</label><input id="period-start" name="start" type="date" value="${esc(period?.start||'')}" required></div><div class="form-field"><label for="period-end">종료일 (선택)</label><input id="period-end" name="end" type="date" value="${esc(period?.end!==period?.start?period?.end||'':'')}"></div></div><div class="modal-actions"><button type="button" class="button button-soft" data-modal-cancel>취소</button><button type="submit" class="button button-primary">저장</button></div></form>`);
    $('#period-form').addEventListener('submit',e=>{
      e.preventDefault();
      const fields = new FormData(e.currentTarget);
      const start = String(fields.get('start')||''), end = String(fields.get('end')||'');
      if (!validDay(start) || (end && (!validDay(end) || end < start))) {
        toast('종료일은 시작일과 같거나 이후여야 해요.');
        return;
      }
      event.date = start;
      event.endDate = end || start;
      persist();
      renderAll();
      openEvent(event.id);
      toast('행사 기간을 저장했어요.');
    });
  }

  function goView(name) { $$('.nav-item[data-view]').forEach(n=>n.classList.toggle('active',n.dataset.view===name)); $$('.view-panel').forEach(v=>v.classList.toggle('active',v.id===`view-${name}`)); $('#breadcrumb-current').textContent=({calendar:'캘린더',brands:'추적 브랜드',review:'확인이 필요한 행사',activity:'실행 이력',settings:'설정'})[name]||'캘린더';$('#sidebar').classList.remove('mobile-open');window.scrollTo({top:0,behavior:'smooth'}); }

  $$('.nav-item[data-view]').forEach(btn=>btn.addEventListener('click',()=>goView(btn.dataset.view)));
  $$('[data-go-view]').forEach(btn=>btn.addEventListener('click',()=>goView(btn.dataset.goView)));
  $('#mobile-menu').addEventListener('click',()=>$('#sidebar').classList.toggle('mobile-open'));
  $('#prev-month').addEventListener('click',()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()-1,1);renderCalendar();});
  $('#next-month').addEventListener('click',()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()+1,1);renderCalendar();});
  $('#today-button').addEventListener('click',()=>{shownMonth=getKoreaToday();renderCalendar();});
  $$('.view-toggle').forEach(btn=>btn.addEventListener('click',()=>{$$('.view-toggle').forEach(b=>b.classList.toggle('selected',b===btn));calendarMode=btn.dataset.calendarMode;renderCalendar();}));
  $('#add-brand-open').addEventListener('click',openBrandForm);$('#brands-add-open').addEventListener('click',openBrandForm);
  $('#add-event-open').addEventListener('click',()=>openEventForm());
  $('#brand-search').addEventListener('input',e=>renderBrands(e.target.value));
  $('#all-events-button').addEventListener('click',()=>{$('.view-toggle[data-calendar-mode="list"]').click();});
  $('#dismiss-notice').addEventListener('click',()=>{state.dismissedNotice=true;persist();$('#connection-notice').classList.add('hidden');});
  const instagramCallbackUrl = `${location.origin}/api/instagram/callback`;
  async function refreshInstagramStatus() {
    const box=$('#instagram-connection-status'), connect=$('#instagram-connect'), disconnect=$('#instagram-disconnect'), accounts=$('#instagram-connected-accounts');
    try {
      const response=await fetch('/api/instagram/status',{cache:'no-store'}), info=await response.json();
      if(!response.ok)throw new Error(info.error||'연결 상태를 확인하지 못했어요.');
      const title=info.connected?'Instagram 프로 계정 연결됨':info.configured?'Meta 계정 연결 대기 중':'Meta 앱 설정이 더 필요해요';
      const expiry=info.connected&&info.expiresAt?` · 만료 ${new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium'}).format(new Date(info.expiresAt))}`:'';
      const detail=info.connected?`${(info.accounts||[]).map(a=>`@${esc(a.username)}`).join(' / ')||'연결된 계정'}${expiry}`:info.message;
      box.innerHTML=`<i style="background:${info.connected?'#55b498':'#e8ad66'}"></i><div><strong>${esc(title)}</strong><span>${esc(detail)}</span></div>`;
      accounts.innerHTML=info.connected?`<div class="modal-note" style="margin:8px 0">연결한 Facebook 계정은 Meta 권한으로만 사용합니다. 비밀번호는 사이트에 저장하지 않습니다.</div>`:'';
      connect.disabled=!info.configured||info.connected;connect.textContent=info.connected?'연결 완료':info.configured?'Meta 계정 연결':'Meta 설정 필요';
      disconnect.hidden=!info.connected;
    } catch(error) {
      box.innerHTML=`<i></i><div><strong>연결 상태를 확인하지 못했어요</strong><span>${esc(error.message||'잠시 후 다시 시도해 주세요.')}</span></div>`;
      connect.disabled=true;disconnect.hidden=true;
    }
  }
  $('#instagram-connect').addEventListener('click',async()=>{
    const button=$('#instagram-connect');button.disabled=true;
    try {const response=await fetch('/api/instagram/connect',{method:'POST',cache:'no-store'}),result=await response.json();if(!response.ok)throw new Error(result.error||'Meta 로그인을 시작하지 못했어요.');location.assign(result.authorizeUrl);}
    catch(error){toast(error.message||'Meta 연결을 시작하지 못했어요.');await refreshInstagramStatus();}
  });
  $('#instagram-disconnect').addEventListener('click',async()=>{
    if(!confirm('사이트에 저장된 Instagram 연결을 해제할까요?'))return;
    try {const response=await fetch('/api/instagram/connection',{method:'DELETE',cache:'no-store'}),result=await response.json();if(!response.ok)throw new Error(result.error||'연결 해제에 실패했어요.');toast('Instagram 연결을 해제했어요.');await refreshInstagramStatus();}
    catch(error){toast(error.message||'연결 해제에 실패했어요.');}
  });
  $('#copy-instagram-callback').addEventListener('click',async()=>{
    try {await navigator.clipboard.writeText(instagramCallbackUrl);toast('Meta 콜백 주소를 복사했어요.');}
    catch {showModal(`<div class="modal-kicker">OAUTH CALLBACK</div><h2 id="modal-title">Meta 콜백 주소</h2><p class="modal-subtitle">아래 주소를 Meta 앱의 유효한 OAuth 리디렉션 URI에 등록해 주세요.</p><div class="modal-note"><span>${esc(instagramCallbackUrl)}</span></div><div class="modal-actions"><button class="button button-primary" data-modal-cancel>확인</button></div>`);}
  });
  const instagramParams=new URLSearchParams(location.search),instagramResult=instagramParams.get('instagram'),instagramStage=instagramParams.get('instagram_stage');
  const instagramMessages={connected:'Instagram 계정을 연결했어요.',account_required:'로그인은 완료됐지만 공유된 Instagram 프로 계정을 찾지 못했어요. Unified Login 구성에서 계정을 선택하고 비즈니스 자산을 공유했는지 확인해 주세요.',denied:'Meta 계정 연결이 취소되었어요.',state_expired:'연결 요청 시간이 지나갔어요. moa 설정에서 다시 연결해 주세요.',state_error:'연결 요청을 확인하지 못했어요. moa 설정에서 다시 시작해 주세요.',permission_error:'Meta 로그인을 마쳤지만 필요한 권한을 받지 못했어요. Unified Login 구성의 권한을 확인해 주세요.',oauth_error:({token_exchange:'Meta 로그인은 돌아왔지만 인증 코드를 액세스 토큰으로 바꾸지 못했어요. 앱 ID와 앱 시크릿 짝, 리디렉션 주소를 확인해 주세요.',business_lookup:'토큰은 받았지만 Meta 비즈니스 정보를 조회하지 못했어요. Unified Login 구성의 비즈니스 권한을 확인해 주세요.',account_lookup:'토큰은 받았지만 공유된 Instagram 계정 목록을 읽지 못했어요. Unified Login 구성에서 프로 계정 자산을 선택·공유했는지 확인해 주세요.',save_connection:'Meta 계정 조회는 성공했지만 moa에 연결 정보를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.'}[instagramStage]||'Meta 연결을 마치지 못했어요. 로그인 구성 또는 권한 확인이 필요합니다.')};
  if(instagramResult){toast(instagramMessages[instagramResult]||'Instagram 연결 결과를 확인해 주세요.');history.replaceState({},'',location.pathname);}
  void refreshInstagramStatus();
  function openConnectionInfo(){showModal(`<div class="modal-kicker">CHECKING SCOPE</div><h2 id="modal-title">정기 확인 범위</h2><p class="modal-subtitle">공개 프로필에서 확인할 수 있는 콘텐츠를 한국 시간 기준 매일 오전 6시에 확인하도록 예약했어요.</p><div class="modal-note"><span>①</span><span>비공개 계정, 로그인해야 보이는 스토리, 접근 제한 콘텐츠는 확인할 수 없어요.</span></div><div class="modal-note" style="margin-top:8px"><span>②</span><span>확실한 날짜와 출처가 있는 행사는 캘린더에 기록하고, 불확실한 내용은 확인 목록에 둡니다.</span></div><div class="modal-note" style="margin-top:8px"><span>③</span><span>확인할 수 없었던 계정이나 스토리는 실행 이력에 남겨요. 계정 비밀번호는 저장하거나 입력하지 않습니다.</span></div><div class="modal-actions"><button class="button button-primary" data-modal-cancel>알겠어요</button></div>`);}
  $('#help-button').addEventListener('click',openConnectionInfo);$('#notice-details').addEventListener('click',openConnectionInfo);
  $('#clear-activity').addEventListener('click',()=>{if(!state.runs.length){toast('지울 이력이 없어요.');return;}if(!confirm('실행 이력을 모두 지울까요?'))return;state.runs=[];persist();renderActivity();updateCounters();toast('실행 이력을 지웠어요.');});
  $('#reset-all').addEventListener('click',()=>{if(!confirm('이 브라우저에 저장된 브랜드, 행사, 실행 이력을 모두 삭제할까요?'))return;state.brands=[];state.events=[];state.runs=[];state.dismissedNotice=false;persist();$('#connection-notice').classList.remove('hidden');renderAll();goView('calendar');toast('저장 데이터를 초기화했어요.');});
  $('#modal-close').addEventListener('click',closeModal);$('#modal-backdrop').addEventListener('click',e=>{if(e.target.id==='modal-backdrop')closeModal();});document.addEventListener('click',e=>{if(e.target.closest('[data-modal-cancel]'))closeModal();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  $('#calendar-grid').addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  renderAll();
  $('#next-check-text').textContent=nextKoreaCheckLabel();
  syncRemote();
  setInterval(()=>void refreshCheckStatus(),20*1000);
  setInterval(()=>{if(remoteReady)void loadMissingBrandPhotos();},10*60*1000);
})();
