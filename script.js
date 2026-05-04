const activities=['工作','创作','散步','吃饭','休息','通勤'];
const statuses=['专注','平静','放松','一般','疲惫'];
const quotes=[['慢慢来，也是一种认真。','佚名'],['行到水穷处，坐看云起时。','王维'],['日日行，不怕千万里。','格言联璧'],['The future depends on what you do today.','Mahatma Gandhi']];
let selectedActivity='创作', selectedStatus='专注', quoteIndex=0;
const key=()=>{const d=new Date();return `daily-nest-${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
let entries=JSON.parse(localStorage.getItem(key())||'null')||[
  {hour:9,activity:'咖啡',status:'平静',note:'',plan:'',actual:''},
  {hour:10,activity:'工作',status:'专注',note:'',plan:'',actual:''},
  {hour:11,activity:'散步',status:'放松',note:'',plan:'',actual:''},
  {hour:12,activity:'午饭',status:'一般',note:'',plan:'',actual:''}
];
const $=id=>document.getElementById(id);
function fmtDate(){const d=new Date(), w=['周日','周一','周二','周三','周四','周五','周六'];return `${d.getMonth()+1}月${d.getDate()}日 ${w[d.getDay()]}`}
function hour(offset=0){let h=new Date().getHours()+offset;if(h<0)h=23;if(h>23)h=0;return h}
function hourRange(){const h=hour(), n=(h+1)%24;return `${String(h).padStart(2,'0')}:00 - ${String(n).padStart(2,'0')}:00`}
function save(){localStorage.setItem(key(),JSON.stringify(entries))}
function chips(id,vals,sel,cb){$(id).innerHTML='';vals.forEach(v=>{const b=document.createElement('button');b.className='chip '+(v===sel?'active':'');b.textContent=v;b.onclick=()=>cb(v);$(id).appendChild(b)})}
function timeline(id,limit){$(id).innerHTML='';const list=[...entries].sort((a,b)=>a.hour-b.hour);(limit?list.slice(-limit):list).forEach(e=>{const row=document.createElement('div');row.className='row';row.innerHTML=`<div>${String(e.hour).padStart(2,'0')}:00</div><div><span class="dot"></span>${e.activity}</div><div class="state">${e.status}</div>`;$(id).appendChild(row)})}
function stats(){const deep=entries.filter(e=>['工作','创作'].includes(e.activity)).length;const rec=entries.filter(e=>['散步','休息','吃饭','午饭'].includes(e.activity)).length;const drift=entries.filter(e=>e.plan&&e.actual&&e.plan!==e.actual).length;$('deep').textContent=deep+'h';$('recover').textContent=rec+'h';$('drift').textContent=drift+'次'}
function pva(){const e=[...entries].reverse().find(x=>x.plan||x.actual);$('pva').innerHTML=e?`计划：${e.plan||'—'}<br>实际：${e.actual||'—'}`:'还没有计划与实际记录。'}
function review(){const best=entries.find(e=>e.status==='专注')||entries[0];const calm=entries.find(e=>e.status==='放松')||entries[0];$('review').innerHTML=`<li>今天状态最好的时段：${best?String(best.hour).padStart(2,'0')+':00':'—'}</li><li>今天最适合恢复的时段：${calm?String(calm.hour).padStart(2,'0')+':00':'—'}</li><li>明天想保护的时间：${best?String(best.hour).padStart(2,'0')+':00':'—'} 这一段</li>`}
function quote(){const q=quotes[quoteIndex%quotes.length];$('quote').textContent='“'+q[0]+'”';$('quoteMeta').textContent='—— '+q[1]+' / 来源已缓存'}
function render(){ $('date').textContent=fmtDate();$('hourRange').textContent=hourRange();chips('activities',activities,selectedActivity,v=>{selectedActivity=v;render()});chips('statuses',statuses,selectedStatus,v=>{selectedStatus=v;render()});timeline('preview',4);timeline('full');stats();pva();review();quote() }
function saveHour(offset=0){const h=hour(offset);const rec={hour:h,activity:selectedActivity,status:selectedStatus,note:$('note').value.trim(),plan:$('plan').value.trim(),actual:$('actual').value.trim()};const i=entries.findIndex(e=>e.hour===h);if(i>=0)entries[i]=rec;else entries.push(rec);entries.sort((a,b)=>a.hour-b.hour);save();render();alert(String(h).padStart(2,'0')+':00 已保存')}
function tab(name){$('overview').classList.toggle('active',name==='overview');$('hourly').classList.toggle('active',name==='hourly');$('tabOverview').classList.toggle('active',name==='overview');$('tabHour').classList.toggle('active',name==='hourly')}
function generate(){const q=quotes[quoteIndex%quotes.length];const lines=[...entries].sort((a,b)=>a.hour-b.hour).map(e=>`${String(e.hour).padStart(2,'0')}:00 ${e.activity} / ${e.status}${e.note?' / '+e.note:''}`).join('\n');$('draft').value=`标题：把今天按小时记录下来\n\n今日灵感：${q[0]} —— ${q[1]}\n\n今天的时间切片：\n${lines}\n\n回头看才发现，时间不是消失了，而是变成了一些具体的小时。\n\n#日常记录 #时间管理 #生活复盘`; $('dialog').showModal()}
$('tabOverview').onclick=()=>tab('overview');$('tabHour').onclick=()=>tab('hourly');$('viewAll').onclick=()=>tab('hourly');$('saveHour').onclick=()=>saveHour();$('saveDay').onclick=()=>{save();alert('今日内容已保存在本地浏览器')};$('newQuote').onclick=()=>{quoteIndex++;quote()};$('useQuote').onclick=()=>{$('note').value=quotes[quoteIndex%quotes.length][0]};$('genNote').onclick=generate;$('backfill').onclick=()=>saveHour(-1);$('recordNow').onclick=()=>tab('overview');$('close').onclick=()=>$('dialog').close();$('copy').onclick=async()=>{await navigator.clipboard.writeText($('draft').value);alert('已复制')};
render();
