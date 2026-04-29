// ===== DATA =====
const COLORS = ['#D4845A','#7A9E8A','#9B8AB8','#D4847A','#7A9DB8','#C4A45A'];
const TAG_COLORS = {
  '日常':'#7A9E8A','學業':'#7A9DB8','心情':'#9B8AB8','食物':'#D4845A',
  '人際':'#D4847A','音樂':'#C4A45A','壓力':'#9B8AB8','焦慮':'#D4847A',
  '放鬆':'#7A9E8A','天氣':'#7A9DB8','未來':'#9B8AB8','回憶':'#C4A45A'
};

const SEED_POSTS = [
  {id:1,name:'小雨',initials:'雨',color:'#7A9E8A',time:'2分鐘前',body:'今天圖書館好安靜好安靜，坐在窗邊看書，陽光灑進來，突然感覺一切都很美好。',tags:['日常','心情'],likes:12,liked:false,ai:'這篇文章主要呈現「日常放鬆」與「正向心情」主題。'},
  {id:2,name:'阿哲',initials:'哲',color:'#7A9DB8',time:'5分鐘前',body:'期末快到了，每次複習都覺得自己根本沒學過這些東西，明明當時有上課的…',tags:['學業','壓力'],likes:47,liked:false,ai:'學業焦慮是這篇文章的核心主題，伴隨「自我懷疑」情緒。'},
  {id:3,name:'Lily',initials:'L',color:'#9B8AB8',time:'15分鐘前',body:'下課去便利商店買了一杯熱可可，喝了一口，寒冷的天氣突然不那麼討厭了。',tags:['食物','日常'],likes:31,liked:false,ai:'「食物帶來慰藉」是核心主題，屬於日常小確幸類型。'},
  {id:4,name:'小志',initials:'志',color:'#D4845A',time:'22分鐘前',body:'在捷運上聽到一首老歌，想起國中的某個下午，說不清楚是哪裡不一樣了。',tags:['音樂','回憶'],likes:28,liked:false,ai:'懷舊情緒與音樂記憶交織，呈現「過去 vs 現在」的主題對比。'},
  {id:5,name:'曉晴',initials:'晴',color:'#C4A45A',time:'35分鐘前',body:'室友今天突然說不想繼續合租了，完全沒有預警，我現在腦子一片空白不知道怎麼辦。',tags:['人際','焦慮'],likes:19,liked:false,ai:'突發人際衝突帶來的「失控感」與焦慮是主要主題。'},
];

let posts = [...SEED_POSTS];
let myPosts = [];
let currentFilter = 'all';
let writeTimer = null;
let isAnalyzing = false;

// ===== NAVIGATION =====
function goTo(page) {
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById('s-'+page).classList.add('active');
  const navEl = document.getElementById('nav-'+page);
  if(navEl) navEl.classList.add('active');
  // Show/hide bottom nav based on page
  document.getElementById('bottom-nav').style.display = (page==='login') ? 'none' : 'flex';
  if(page==='topics') renderTopics();
  if(page==='profile') renderProfile();
  if(page==='feed') renderFeed();
  if(page==='write') {
    document.getElementById('write-input').focus();
  }
}
window.goTo = goTo;

function skipLogin() {
  goTo('feed');
}
window.skipLogin = skipLogin;

// ===== FEED =====
function renderFeed() {
  const list = document.getElementById('feed-list');
  const filtered = currentFilter==='all' ? posts : posts.filter(p=>p.tags.includes(currentFilter));
  list.innerHTML = filtered.map(p=>postHTML(p)).join('');
}

function postHTML(p) {
  const tagHTML = p.tags.map(t=>`<span class="tag" style="background:${tagColor(t)}22;color:${tagColor(t)};">${t}</span>`).join('');
  const likeColor = p.liked ? 'var(--pink)' : 'var(--muted)';
  return `<div class="post fade-in">
    <div class="post-header">
      <div class="post-av" style="background:${p.color};">${p.initials}</div>
      <div>
        <div class="post-name">${p.name}</div>
        <div class="post-time">${p.time}</div>
      </div>
    </div>
    <div class="post-body">${escapeHtml(p.body)}</div>
    <div class="post-tags">${tagHTML}</div>
    <div class="post-footer">
      <button class="like-btn ${p.liked?'liked':''}" onclick="toggleLike(${p.id})" style="color:${likeColor};">
        ${p.liked?'♥':'♡'} ${p.likes}
      </button>
    </div>
    ${p.ai?`<div class="ai-hint">✦ AI 洞察：${escapeHtml(p.ai)}</div>`:''}
  </div>`;
}

function escapeHtml(s){return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

function tagColor(t) {
  return TAG_COLORS[t] || '#8A7A6E';
}

function toggleLike(id) {
  const p = posts.find(x=>x.id===id);
  if(!p) return;
  p.liked = !p.liked;
  p.likes += p.liked ? 1 : -1;
  renderFeed();
}
window.toggleLike = toggleLike;

function filterFeed(el, tag) {
  document.querySelectorAll('.pill').forEach(p=>{p.classList.remove('on');p.classList.add('off');});
  el.classList.add('on'); el.classList.remove('off');
  currentFilter = tag;
  renderFeed();
}
window.filterFeed = filterFeed;

// ===== WRITE =====
function onWriteInput() {
  const val = document.getElementById('write-input').value.trim();
  document.getElementById('post-btn').disabled = val.length < 5;
  clearTimeout(writeTimer);
  if(val.length >= 15) {
    writeTimer = setTimeout(()=>analyzeText(val), 900);
  } else {
    document.getElementById('ai-section').style.display='none';
  }
}
window.onWriteInput = onWriteInput;

function toggleMood(el) {
  el.classList.toggle('selected');
}
window.toggleMood = toggleMood;

// NOTE: Calling Anthropic API directly from a mobile client is NOT recommended
// for production (API key exposure). For Prototype we fall back to a local mock.
async function analyzeText(text) {
  if(isAnalyzing) return;
  isAnalyzing = true;
  const sec = document.getElementById('ai-section');
  const result = document.getElementById('ai-result');
  const tagsEl = document.getElementById('ai-tags');
  sec.style.display='block';
  result.innerHTML = '<span class="spinner"></span> 分析中…';
  tagsEl.innerHTML = '';

  // Local mock for Prototype — replace with your own backend endpoint later
  await new Promise(r=>setTimeout(r, 800));
  const mockTopics = pickMockTopics(text);
  result.textContent = `主題：${mockTopics.join('・')}（模擬分析）`;
  tagsEl.innerHTML = mockTopics.map(t=>`<span class="ai-tag" style="background:${tagColor(t)}22;color:${tagColor(t)};">${t}</span>`).join('');
  isAnalyzing = false;
}

function pickMockTopics(text) {
  const rules = [
    {kw:['書','讀','期末','考試','課'], tag:'學業'},
    {kw:['吃','喝','便當','咖啡','可可','飯'], tag:'食物'},
    {kw:['焦慮','煩','壓力','怕','慌'], tag:'焦慮'},
    {kw:['朋友','室友','家人','她','他'], tag:'人際'},
    {kw:['歌','音樂','旋律'], tag:'音樂'},
    {kw:['記得','以前','回想','童年'], tag:'回憶'},
  ];
  const found = rules.filter(r=>r.kw.some(k=>text.includes(k))).map(r=>r.tag);
  if(found.length===0) return ['日常','心情'];
  return found.slice(0,2).concat(found.length===1?['心情']:[]);
}

function submitPost() {
  const text = document.getElementById('write-input').value.trim();
  if(!text) return;
  const tagsEl = document.getElementById('ai-tags');
  const tags = Array.from(tagsEl.querySelectorAll('.ai-tag')).map(t=>t.textContent);
  const selectedMoods = Array.from(document.querySelectorAll('.mood-chip.selected')).map(m=>m.textContent.slice(2));

  const newPost = {
    id: Date.now(), name:window._user?.displayName || '我', initials:'我', color:'#D4845A',
    time:'剛剛', body:text,
    tags: tags.length ? tags : (selectedMoods.length ? selectedMoods : ['日常']),
    likes:0, liked:false,
    ai: document.getElementById('ai-result').textContent || ''
  };
  posts.unshift(newPost);
  myPosts.unshift(newPost);
  document.getElementById('write-input').value='';
  document.getElementById('ai-section').style.display='none';
  document.getElementById('post-btn').disabled=true;
  document.querySelectorAll('.mood-chip.selected').forEach(c=>c.classList.remove('selected'));
  showToast('已發布 ✓');
  goTo('feed');
}
window.submitPost = submitPost;

// ===== TOPICS =====
const TOPIC_DATA = [
  {name:'日常心情',pct:34,color:'#7A9E8A',size:22},
  {name:'學業壓力',pct:28,color:'#7A9DB8',size:20},
  {name:'人際關係',pct:18,color:'#9B8AB8',size:17},
  {name:'音樂藝術',pct:10,color:'#C4A45A',size:14},
  {name:'食物美食',pct:9,color:'#D4845A',size:14},
  {name:'回憶情懷',pct:7,color:'#D4847A',size:13},
  {name:'未來規劃',pct:6,color:'#7A9DB8',size:13},
  {name:'天氣自然',pct:4,color:'#7A9E8A',size:12},
];

function renderTopics() {
  const cloud = document.getElementById('cloud-tags');
  cloud.innerHTML = TOPIC_DATA.map(t=>`
    <span class="cloud-tag" style="font-size:${t.size}px;background:${t.color}22;color:${t.color};border:1px solid ${t.color}33;" onclick="filterByTopic('${t.name}')">${t.name}</span>
  `).join('');
  const bar = document.getElementById('bar-chart');
  bar.innerHTML = TOPIC_DATA.slice(0,6).map(t=>`
    <div class="bar-row">
      <div class="bar-label">${t.name.slice(0,2)}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${t.pct}%;background:${t.color};"></div></div>
      <div class="bar-pct">${t.pct}%</div>
    </div>
  `).join('');
  document.getElementById('trend-up').innerHTML = ['焦慮','期末','孤獨'].map(t=>`<span class="tag" style="background:${tagColor(t)||'#D4845A'}22;color:${tagColor(t)||'#D4845A'};">${t} ↑</span>`).join('');
  document.getElementById('trend-stable').innerHTML = ['日常','心情','食物','天氣'].map(t=>`<span class="tag">${t}</span>`).join('');
}

function filterByTopic(name) {
  const short = name.slice(0,2);
  const key = Object.keys(TAG_COLORS).find(k=>name.includes(k)) || short;
  currentFilter = key;
  goTo('feed');
}
window.filterByTopic = filterByTopic;

function switchTab(el, tab) {
  document.querySelectorAll('.tab').forEach(t=>{t.classList.remove('on');});
  el.classList.add('on');
  ['cloud','rank','trend'].forEach(t=>document.getElementById('tab-'+t).style.display='none');
  document.getElementById('tab-'+tab).style.display='block';
}
window.switchTab = switchTab;

// ===== PROFILE =====
function renderProfile() {
  document.getElementById('stat-posts').textContent = myPosts.length;
  if (window._user) {
    document.getElementById('profile-name').textContent = window._user.displayName || '使用者';
    document.getElementById('profile-bio').textContent = window._user.email || '';
    if (window._user.photoURL) {
      document.getElementById('profile-avatar').innerHTML = `<img src="${window._user.photoURL}" alt="">`;
      document.getElementById('header-avatar').innerHTML = `<img src="${window._user.photoURL}" alt="">`;
    }
  }
  const list = document.getElementById('my-posts');
  if(myPosts.length===0) {
    list.innerHTML = `<div style="padding:32px;text-align:center;color:var(--muted);font-size:14px;">還沒有喃喃自語<br><span style="font-size:12px;">去寫第一篇吧</span></div>`;
  } else {
    list.innerHTML = myPosts.map(p=>`
      <div class="my-post">
        <div class="my-post-text">${escapeHtml(p.body)}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">${p.tags.map(t=>`<span class="tag" style="background:${tagColor(t)}22;color:${tagColor(t)};">${t}</span>`).join('')}</div>
      </div>
    `).join('');
  }
}

// ===== UTILS =====
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2000);
}
window.showToast = showToast;

// Init: stay on login until auth.js decides
document.addEventListener('DOMContentLoaded', () => {
  // auth.js handles the routing
});
