import { TRACK_IDS as KEYS, STORAGE_KEY as key, emptyData, dateKey, getRecord, completedCount, hasRecord as recordExists, yearStats, parseBackup } from './model.js';

const TRACKS = [
['多益英文','English','A','#9dbdff','單字、刷題、精聽與錯題複習','分鐘、模考分數、錯題'],
['AI 實操','AI Engineering','✳','#c6a0ff','LLM、RAG、Agent 實作與測試','分鐘、Commit、測試或 Demo'],
['系統設計','System Design','▣','#7eebc2','架構、分散式系統與技術取捨','分鐘、架構圖、測試與技術取捨'],
['口才與說服','Communication','◉','#ffc785','錄音、即興表達、提案與聆聽','分鐘、練習情境與回饋'],
['成熟感情','Relationships','♡','#ff9db9','情緒覺察、溝通、互惠與界線','互動反思、感受、需求與界線']];
const QUARTERS=[
['Q1｜基礎建設',['多益模考挑戰 600','RAG 原型及 30 題測試集','架構案例一：API、資料庫、Docker','6 次錄音、3 次實戰表達','整理價值觀、需求與界線']],
['Q2｜實戰應用',['多益模考 680–700，正式測驗','AI 專案 A：設備維運知識助手','架構案例二：事件驅動與冪等','6 次錄音、3 次提案或主持','練習直接表達、聆聽與尊重']],
['Q3｜能力整合',['正式多益挑戰 730–750','AI 專案 B：工作流代理與權限','架構案例三：一致性、觀測與壓測','6 次錄音、3 次跨角色溝通','練習衝突處理與感受表達']],
['Q4｜成果驗收',['正式多益 730–750，英文專案介紹','兩個 AI 作品集、Demo、評估','案例四、整合型部署系統、模擬面試','6 次錄音、3 次模擬簡報或面試','年度關係反思及生活平衡']]];
const MONTHS=['建立五軸基線、模考、錄音、RAG 環境','RAG 原型、服務與資料庫設計','RAG 測試集、案例一與 Q1 檢討','維運助手 MVP、訊息佇列','維運助手評估、可靠事件處理','專案 A Demo、架構案例二、多益檢測','AI 工具調用、權限與審核','工作流代理、錯誤處理與壓測','專案 B、案例三、多益檢測','系統整合、作品集與面試','架構案例四、Demo','年度驗收、2028 行動方案'];
let storageOK = true;
let data = emptyData();
try {
  const raw = localStorage.getItem(key);
  if (raw) data = parseBackup(raw);
} catch {
  storageOK = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    toast('無法儲存：請確認瀏覽器儲存空間');
    return false;
  }
}
let selected = dateKey();
let view = 'today';
let month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
const screen = document.getElementById('screen');
const esc = s => String(s ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
function record(day = selected) { return getRecord(data, day); }
function ensure() {
  data.records[selected] ??= { tasks: {}, review: '' };
  return data.records[selected];
}
function count(day) { return completedCount(data, day); }
function hasRecord(day) { return recordExists(data, day); }
function niceDate(date) {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('zh-TW', { month: 'long', day: 'numeric', weekday: 'long' })
    .format(new Date(year, month - 1, day));
}
function stats() {
  const {days, streak, hours} = yearStats(data);
  return [days, streak, hours];
}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2400)}
function go(v){view=v;render();window.scrollTo({top:0,behavior:'instant'})}
function render(){document.getElementById('page-title').textContent=({today:'今日',history:'紀錄',roadmap:'目標',settings:'設定'})[view];document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.go===view);if(b.dataset.go===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});screen.innerHTML=({today,history,roadmap,settings}[view])();if(!storageOK)screen.insertAdjacentHTML('afterbegin','<p class="card danger">這個瀏覽環境無法存取本機紀錄。請改用 Safari 並允許網站儲存資料。</p>')}
function recentDays() {
  const [y,m,d]=selected.split('-').map(Number);
  const day=new Date(y,m-1,d);
  return Array.from({length:7},(_,i)=>{
    const date=new Date(day);date.setDate(date.getDate()-6+i);
    const dk=dateKey(date),c=count(dk);
    return '<button class="week-day '+(dk===selected?'current':'')+'" data-day="'+dk+'" aria-label="'+dk+'，'+c+'項完成"><span>'+['日','一','二','三','四','五','六'][date.getDay()]+'</span><div class="week-meter">'+Array.from({length:5},(_,j)=>'<i class="'+(j<c?'filled':'')+'"></i>').join('')+'</div><b>'+date.getDate()+'</b></button>';
  }).join('');
}
function today(){
  const c=count(selected),r=record(),s=stats(),actual=dateKey();
  const minutes=KEYS.reduce((sum,k)=>sum+Number(r.tasks[k]?.minutes||0),0);
  const cards=TRACKS.map((t,i)=>{
    const k=KEYS[i],v=r.tasks[k]||{};
    const info=[v.minutes? v.minutes+' 分鐘':'',v.score?'TOEIC '+v.score:'',v.note].filter(Boolean).join(' · ');
    return '<article class="task '+(v.done?'done':'')+'"><div class="glyph track-'+i+'" aria-hidden="true">'+t[2]+'</div><div class="task-copy"><h3>'+t[0]+'</h3><p>'+t[4]+'</p>'+(info?'<small class="task-note">'+esc(info)+'</small>':'')+'</div><button class="log-button" data-edit="'+k+'" aria-label="新增或編輯'+t[0]+'紀錄">'+(info?'編輯':'＋ 紀錄')+'</button><button aria-label="'+t[0]+(v.done?'取消完成':'標記完成')+'" aria-pressed="'+!!v.done+'" class="tick '+(v.done?'yes':'')+'" data-toggle="'+k+'">'+(v.done?'✓':'')+'</button></article>';
  }).join('');
  return '<div class="page-heading"><div><h1>'+(selected===actual?'今日成長':'每日紀錄')+'</h1><p>'+niceDate(selected)+'</p></div><div class="datebar"><input aria-label="選擇紀錄日期" type="date" id="day-select" value="'+selected+'"></div></div>'+
  '<section class="overview card"><div class="overview-main"><div class="eyebrow">今日進度</div><div class="big">'+c+'<span> / 5</span></div><div class="segments">'+KEYS.map(k=>'<i class="'+(r.tasks[k]?.done?'filled':'')+'"></i>').join('')+'</div><p class="small m0">'+(c===5?'今日五項目標皆已完成':'已完成 '+c+' 個成長項目')+'</p></div><div class="overview-metrics"><div class="metric"><small>今日投入</small><b>'+minutes+'<em> min</em></b></div><div class="metric"><small>連續紀錄</small><b>'+s[1]+'<em> 天</em></b></div><div class="metric"><small>年度紀錄</small><b>'+s[0]+'<em> 天</em></b></div><div class="metric"><small>年度投入</small><b>'+s[2]+'<em> h</em></b></div></div></section>'+
  '<div class="dashboard-grid"><div><section class="task-panel card"><div class="panel-heading"><h2>成長項目</h2><small>'+c+' / 5 完成</small></div>'+cards+'</section></div><div class="right-column"><section class="card activity"><div class="panel-heading"><h2>近七日</h2><button class="subtle" data-go="history">全部紀錄 ›</button></div><div class="week-grid">'+recentDays()+'</div></section>'+
  '<section class="card review-panel"><div class="panel-heading"><h2>每日反思</h2></div><label for="review">今天學到什麼？明天的首要任務？</label><textarea class="field" id="review" placeholder="寫下成果、困難或新的想法…">'+esc(r.review)+'</textarea><button class="primary" data-save-review>儲存反思</button></section></div></div>';
}
function history(){let y=month.getFullYear(),m=month.getMonth(),start=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate(),prefix=y+'-'+String(m+1).padStart(2,'0');let cells=['日','一','二','三','四','五','六'].map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(start);
for(let d=1;d<=last;d++){let dk=prefix+'-'+String(d).padStart(2,'0'),c=count(dk);cells+='<button class="'+(dk===dateKey()?'today ':'')+(hasRecord(dk)?'has ':'')+(c===5?'full ':'')+(dk===selected?'selected':'')+'" data-day="'+dk+'" aria-label="'+dk+' '+c+'項完成">'+d+'</button>'}
let days=Object.keys(data.records).filter(d=>d.startsWith(prefix)&&hasRecord(d)).sort().reverse(),total=days.reduce((s,d)=>s+count(d),0);
let rows=days.map(d=>'<button class="card historyrow" data-day="'+d+'"><div><b>'+niceDate(d)+'</b><br><small>'+count(d)+' / 5 完成</small></div><div class="dots">'+KEYS.map(k=>'<i class="'+(record(d).tasks[k]?.done?'on':'')+'"></i>').join('')+'</div></button>').join('');
let bars=TRACKS.map((t,i)=>{let n=days.filter(d=>record(d).tasks[KEYS[i]]?.done).length;return '<div class="mt15"><div class="row"><span>'+t[0]+'</span><small class="muted">'+n+' 天</small></div><div class="bar mt7"><div class="width-'+Math.round(n/last*100)+'"></div></div></div>'}).join('');
return '<div class="page-heading"><div><h1>成長紀錄</h1><p>按日期檢視、補登或修改紀錄。</p></div></div><div class="history-grid"><div><div class="card"><div class="row mb15"><button class="monthnav" data-month="-1" aria-label="上個月">‹</button><b>'+y+' 年 '+(m+1)+' 月</b><button class="monthnav" data-month="1" aria-label="下個月">›</button></div><div class="cal">'+cells+'</div></div><div class="statrow"><div class="stat"><b>'+days.length+'</b><small>紀錄天數</small></div><div class="stat"><b>'+total+'</b><small>完成項目</small></div><div class="stat"><b>'+days.filter(d=>count(d)===5).length+'</b><small>全軸完成</small></div></div></div><div><h2>本月各軸</h2><div class="card">'+bars+'</div><h2>紀錄明細</h2>'+(rows||'<div class="card"><p class="m0">本月尚未有紀錄。選擇日期開始打卡。</p></div>')+'</div></div>'}
function roadmap(){const done=Object.values(data.goals).filter(Boolean).length;return '<div class="page-heading"><div><h1>年度目標</h1><p>從 EMS 工程師成長為能落地 AI、設計系統並引導決策的人才。</p></div></div><div class="card"><div class="row"><b>年度里程碑</b><b class="purple">'+done+' / 20</b></div><div class="bar mt12"><div class="width-'+done*5+'"></div></div></div><div class="quarter-grid">'+QUARTERS.map((q,i)=>'<section class="card quarter"><h3>'+q[0]+'</h3>'+q[1].map((g,j)=>{let k=i+'-'+j;return '<div class="goal-item"><input type="checkbox" id="g'+k+'" data-goal="'+k+'" '+(data.goals[k]?'checked':'')+'><label for="g'+k+'">'+g+'</label></div>'}).join('')+'</section>').join('')+'</div><h2>每月交付成果</h2><div class="month-grid">'+MONTHS.map((m,i)=>'<div class="card row"><div><h3>'+(i+1)+' 月</h3><p class="small mt5 m0-bottom">'+m+'</p></div><button class="tick '+(data.months[i]?'yes':'')+'" data-month-goal="'+i+'" aria-label="標記 '+(i+1)+' 月成果" aria-pressed="'+!!data.months[i]+'">'+(data.months[i]?'✓':'')+'</button></div>').join('')+'</div>'}
function settings(){return '<div class="page-heading"><div><h1>設定</h1><p>提醒、安裝與本機資料管理。</p></div></div><div class="settings-grid"><div class="card"><h3>每日提醒</h3><p class="mt8">選擇時間，下載重複行事曆事件，加入 iOS 行事曆並允許通知。從 2027/1/1 至 12/31 每天提醒你檢視 PHOENIX。</p><label for="reminder-time">提醒時間（台灣時間）</label><input id="reminder-time" type="time" class="field" value="'+esc(data.reminder)+'"><button class="primary" data-calendar>加入每日行事曆提醒</button><p class="muted mt12 m0-bottom">需在 iPhone 開啟 .ics 並完成加入行事曆；App 本身不會在關閉時發出背景推播。</p></div><div class="card"><h3>安裝到 iPhone</h3><p class="mt8">使用 Safari 開啟本頁，點分享 → 加入主畫面 → 新增。即可像 App 一樣從主畫面開啟。</p></div><div class="card"><h3>資料與備份</h3><p class="mt8">紀錄儲存在本裝置的瀏覽器，沒有自動跨裝置同步。清除網站資料前請先備份。</p><button class="secondary" data-export>匯出 JSON 備份</button><button class="secondary" data-import>匯入備份</button><input type="file" id="restore" accept="application/json,.json" hidden></div></div>'}
function openEdit(k){const t=TRACKS[KEYS.indexOf(k)],r=record().tasks[k]||{},dlg=document.createElement('dialog');dlg.innerHTML='<form id="logform"><div class="row"><h2 class="m0">'+t[0]+'紀錄</h2><button type="button" class="round" data-close aria-label="關閉">×</button></div><p class="muted mt12">'+niceDate(selected)+'</p><label for="minutes">投入時間（分鐘，可留空）</label><input id="minutes" class="field" type="number" min="0" max="1440" inputmode="numeric" value="'+esc(r.minutes??'')+'">'+(k==='english'?'<label for="score">多益測驗分數（可留空）</label><input class="field" id="score" type="number" min="10" max="990" value="'+esc(r.score??'')+'">':'')+'<label for="note">成果與反思</label><textarea id="note" class="field" placeholder="'+t[5]+'">'+esc(r.note)+'</textarea><button class="primary" type="submit">儲存紀錄</button></form>';document.body.appendChild(dlg);dlg.addEventListener('close',()=>dlg.remove());dlg.querySelector('[data-close]').onclick=()=>dlg.close();dlg.querySelector('form').onsubmit=e=>{e.preventDefault();ensure().tasks[k]={...r,minutes:dlg.querySelector('#minutes').value===''?null:Number(dlg.querySelector('#minutes').value),score:dlg.querySelector('#score')?.value||null,note:dlg.querySelector('#note').value};if(save()){dlg.close();render();toast('紀錄已儲存')}};dlg.showModal()}
function download(content,name,type){let a=document.createElement('a'),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),10000)}
function calendar(){let t=(document.getElementById('reminder-time').value||'21:30').replace(':','')+'00';download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PHOENIX//Growth System//ZH','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:phoenix-2027-daily-growth@volt','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART;TZID=Asia/Taipei:20270101T'+t,'DURATION:PT5M','RRULE:FREQ=DAILY;COUNT=365','SUMMARY:PHOENIX 每日成長打卡','DESCRIPTION:檢視多益、AI、系統設計、口才與感情成長紀錄。','URL:'+new URL('./',location.href).href,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:開啟 PHOENIX 完成今天的回顧','TRIGGER:-PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')+'\r\n','PHOENIX-2027-reminder.ics','text/calendar;charset=utf-8');toast('已產生行事曆提醒')}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;
if(b.dataset.go){go(b.dataset.go);return}
if(b.dataset.toggle){const k=b.dataset.toggle,r=ensure();r.tasks[k]={...(r.tasks[k]||{}),done:!r.tasks[k]?.done};save();render();return}
if(b.dataset.edit){openEdit(b.dataset.edit);return}
if(b.hasAttribute('data-save-review')){ensure().review=document.getElementById('review').value;if(save())toast('反思已儲存');return}
if(b.dataset.day){selected=b.dataset.day;go('today');return}
if(b.dataset.month){month=new Date(month.getFullYear(),month.getMonth()+Number(b.dataset.month),1);render();return}
if(b.dataset.monthGoal!==undefined){let k=b.dataset.monthGoal;data.months[k]=!data.months[k];save();render();return}
if(b.hasAttribute('data-calendar')){calendar();return}
if(b.hasAttribute('data-export')){download(JSON.stringify(data,null,2),'PHOENIX-growth-backup-'+dateKey()+'.json','application/json');return}
if(b.hasAttribute('data-import')){document.getElementById('restore').click()}
});
document.addEventListener('change',async e=>{const t=e.target;if(t.id==='day-select'&&t.value){selected=t.value;render()}if(t.hasAttribute('data-goal')){data.goals[t.dataset.goal]=t.checked;save();render()}if(t.id==='reminder-time'){data.reminder=t.value||'21:30';save();toast('提醒時間已儲存')}if(t.id==='restore'&&t.files[0]){try{const v = parseBackup(await t.files[0].text());if(confirm('匯入會覆蓋這個裝置的現有紀錄，確定繼續？')){data = v;if(save()){render();toast('備份已還原')}}}catch{toast('無法匯入：備份格式錯誤')}t.value=''}});
document.addEventListener('input',e=>{if(e.target.id==='review'){ensure().review=e.target.value;save()}});
render();
