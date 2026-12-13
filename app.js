const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const todayISO = (d=new Date()) => { const x=new Date(d); x.setHours(12,0,0,0); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`; };
const dateFrom = s => new Date(`${s}T12:00:00`);
const shiftDate = (s,n) => { const d=dateFrom(s); d.setDate(d.getDate()+n); return todayISO(d); };
const fmt = s => dateFrom(s).toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
const dayShort = s => dateFrom(s).toLocaleDateString(undefined,{weekday:"short"});
const key = "kimi-life-os-v1";
const defaultTasks = [
  {id:"fajr",group:"Faith",title:"Fajr prayer",time:"Fajr"},
  {id:"morning",group:"Personal",title:"Get ready + breakfast",time:"Morning"},
  {id:"school",group:"Family",title:"Drop niece at school",time:"8:15 AM"},
  {id:"aptech",group:"Study",title:"Aptech Garden — 3rd semester",time:"9:00 AM"},
  {id:"office",group:"Work",title:"SWITCH STUDIOS work",time:"10:45 AM–8:30 PM"},
  {id:"prayers",group:"Faith",title:"Other prayers according to local timetable",time:"During day"},
  {id:"family",group:"Family",title:"Dinner + family responsibilities",time:"After work"},
  {id:"winddown",group:"Personal",title:"Prepare for tomorrow + wind down",time:"Before sleep"}
];
const defaultHabits = [
  {id:"gym",name:"Gym / movement",category:"Fitness"},
  {id:"tkd",name:"Taekwondo practice",category:"Fitness"},
  {id:"sketch",name:"Sketching",category:"Creativity"},
  {id:"code",name:"Coding / portfolio",category:"Learning"},
  {id:"freelance",name:"Online work / freelancing",category:"Learning"},
  {id:"anime",name:"Anime with a planned stop time",category:"Personal"},
  {id:"sleep",name:"Protect sleep routine",category:"Personal"}
];
let state = load();
let selectedDate = todayISO();
function load(){try{const s=JSON.parse(localStorage.getItem(key));if(s)return {...s,tasks:s.tasks||{},habits:s.habits||defaultHabits,journal:s.journal||{},customTasks:s.customTasks||[],settings:s.settings||{name:"Kimi"}}}catch(e){}return {tasks:{},habits:defaultHabits,journal:{},customTasks:[],settings:{name:"Kimi"}}}
function save(){localStorage.setItem(key,JSON.stringify(state));}
function dayTasks(date){return [...defaultTasks,...state.customTasks].map(t=>({...t,done:!!(state.tasks[date]||{})[t.id]}))}
function taskCount(date){const a=dayTasks(date);return {done:a.filter(t=>t.done).length,total:a.length}}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1900)}
function showView(name){$$(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${name}`));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));if(name==="home")renderHome();if(name==="today")renderChecklist();if(name==="habits")renderHabits();if(name==="journal")renderJournal();if(name==="reports")renderReports();window.scrollTo({top:0,behavior:"smooth"})}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.goto)));
$("#todayDate").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});
function renderHome(){
 const c=taskCount(todayISO()),pct=c.total?Math.round(c.done/c.total*100):0;
 $("#completionStat").textContent=pct+"%";$("#completionBar").style.width=pct+"%";$("#completionHint").textContent=pct===100?"Everything on today's list is done.":pct?`${c.total-c.done} tasks left — keep going.`:"Start with one task.";
 $("#tasksStat").innerHTML=`${c.done}<span class="stat-unit"> / ${c.total}</span>`;$("#habitsStat").textContent=state.habits.length;$("#streakStat").innerHTML=streak()+`<span class="stat-unit"> days</span>`;
 $("#homeTasks").innerHTML=dayTasks(todayISO()).slice(0,5).map(t=>`<div class="preview-row ${t.done?"done":""}"><span class="check-dot ${t.done?"done":""}"></span><span class="preview-text">${esc(t.title)}</span></div>`).join("");
 $("#weekBars").innerHTML=weekDates().map(d=>{let x=taskCount(d),p=x.total?x.done/x.total*100:0;return `<div class="week-day"><div class="bar-track"><div class="bar-fill" style="height:${p}%"></div></div><small>${dayShort(d)}</small></div>`}).join("");
 $("#weekTotal").textContent=weekDates().reduce((n,d)=>n+taskCount(d).done,0)+" tasks completed this week";
}
function weekDates(){let d=dateFrom(todayISO());let day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return Array.from({length:7},(_,i)=>todayISO(new Date(d.getFullYear(),d.getMonth(),d.getDate()+i,12)))}
function streak(){let n=0,d=todayISO();while(taskCount(d).done>0){n++;d=shiftDate(d,-1);if(n>365)break}return n}
function renderChecklist(){
 $("#checkDate").textContent=fmt(selectedDate);$("#checkSub").textContent=selectedDate===todayISO()?"YOUR DAILY PLAN":"HISTORICAL CHECKLIST";
 const groups={};dayTasks(selectedDate).forEach(t=>(groups[t.group]??=[]).push(t));
 $("#checklistGroups").innerHTML=Object.entries(groups).map(([g,ts])=>`<div class="group-block"><div class="group-title">${esc(g.toUpperCase())}</div>${ts.map(t=>`<div class="check-row ${t.done?"done":""}"><input type="checkbox" data-task="${esc(t.id)}" ${t.done?"checked":""}><label>${esc(t.title)}</label><span class="task-time">${esc(t.time||"")}</span>${t.custom?`<button class="delete-task" data-delete="${esc(t.id)}" title="Delete">×</button>`:""}</div>`).join("")}</div>`).join("");
 const c=taskCount(selectedDate),p=c.total?Math.round(c.done/c.total*100):0;$("#dayPercent").textContent=p+"%";$("#dayBar").style.width=p+"%";
 $$("[data-task]").forEach(el=>el.addEventListener("change",()=>{state.tasks[selectedDate]??={};state.tasks[selectedDate][el.dataset.task]=el.checked;save();renderChecklist();renderHome()}));
 $$("[data-delete]").forEach(el=>el.addEventListener("click",()=>{state.customTasks=state.customTasks.filter(t=>t.id!==el.dataset.delete);save();renderChecklist()}));
}
$("#prevDay").onclick=()=>{selectedDate=shiftDate(selectedDate,-1);renderChecklist()};
$("#nextDay").onclick=()=>{selectedDate=shiftDate(selectedDate,1);renderChecklist()};
$("#todayBtn").onclick=()=>{selectedDate=todayISO();renderChecklist()};
$("#addTaskBtn").onclick=()=>{let v=$("#newTaskInput").value.trim();if(!v)return toast("Write a task first.");let id="custom_"+Date.now();state.customTasks.push({id,group:$("#newTaskGroup").value,title:v,time:"",custom:true});save();$("#newTaskInput").value="";renderChecklist();toast("Task added.")};
function renderHabits(){
 const dates=weekDates(),checks=Object.values(state.habits).reduce((n,h)=>n+dates.filter(d=>state.habitChecks?.[d]?.[h.id]).length,0),total=state.habits.length*7;
 $("#habitDone").textContent=checks;$("#habitCount").textContent=state.habits.length;$("#habitRate").textContent=(total?Math.round(checks/total*100):0)+"%";
 $("#habitList").innerHTML=state.habits.map(h=>{let done=dates.filter(d=>state.habitChecks?.[d]?.[h.id]).length;return `<article class="habit-card"><div class="habit-top"><div><h3>${esc(h.name)}</h3><span class="habit-cat">${esc(h.category.toUpperCase())}</span></div><span class="tag">${done}/7 THIS WEEK</span></div><div class="habit-days">${dates.map(d=>`<div class="habit-day"><span>${dayShort(d).slice(0,1)}</span><button class="${state.habitChecks?.[d]?.[h.id]?"on":""}" data-habit="${esc(h.id)}" data-date="${d}">${state.habitChecks?.[d]?.[h.id]?"✓":"+"}</button></div>`).join("")}</div><div class="habit-bottom"><span>${Math.round(done/7*100)}% weekly consistency</span><button data-remove-habit="${esc(h.id)}">Remove</button></div></article>`}).join("");
 $$("[data-habit]").forEach(b=>b.onclick=()=>{state.habitChecks??={};state.habitChecks[b.dataset.date]??={};let o=state.habitChecks[b.dataset.date];o[b.dataset.habit]=!o[b.dataset.habit];save();renderHabits();renderReports()});
 $$("[data-remove-habit]").forEach(b=>b.onclick=()=>{if(confirm("Remove this habit? Past check-ins remain in your backup.")){state.habits=state.habits.filter(h=>h.id!==b.dataset.removeHabit);save();renderHabits()}});
}
$("#addHabitBtn").onclick=()=>{let n=$("#habitName").value.trim();if(!n)return toast("Add a habit name.");state.habits.push({id:"h_"+Date.now(),name:n,category:$("#habitCategory").value});save();$("#habitName").value="";renderHabits();toast("Habit added.")};
function renderJournal(){
 $("#journalDate").textContent=fmt(todayISO());let j=state.journal[todayISO()]||{};$("#journalWin").value=j.win||"";$("#journalHard").value=j.hard||"";$("#journalChange").value=j.change||"";$("#journalTomorrow").value=j.tomorrow||"";
 let entries=Object.entries(state.journal).filter(([d,j])=>Object.values(j).some(v=>v&&v.trim())).sort((a,b)=>b[0].localeCompare(a[0]));
 $("#journalHistory").innerHTML=entries.length?entries.slice(0,12).map(([d,j])=>`<div class="history-item"><strong>${fmt(d)}</strong>${j.change?`<p>${esc(j.change)}</p>`:j.win?`<p>${esc(j.win)}</p>`:""}</div>`).join(""):"<p class='muted'>Your reflections will appear here. Start with a few honest lines.</p>";
}
$("#saveJournal").onclick=()=>{state.journal[todayISO()]={win:$("#journalWin").value,hard:$("#journalHard").value,change:$("#journalChange").value,tomorrow:$("#journalTomorrow").value};save();$("#journalSaved").textContent="Saved ✓";renderJournal();toast("Reflection saved.")};
function renderReports(){
 const range=Number($("#reportRange").value),dates=Array.from({length:range},(_,i)=>shiftDate(todayISO(),i-(range-1)));
 let done=0,total=0,hchecks=0;dates.forEach(d=>{let c=taskCount(d);done+=c.done;total+=c.total;hchecks+=state.habits.reduce((n,h)=>n+(state.habitChecks?.[d]?.[h.id]?1:0),0)});
 $("#reportDone").textContent=done;$("#reportRate").textContent=(total?Math.round(done/total*100):0)+"%";$("#reportJournals").textContent=dates.filter(d=>state.journal[d]&&Object.values(state.journal[d]).some(v=>v&&v.trim())).length;$("#reportHabitChecks").textContent=hchecks;
 const last=Array.from({length:7},(_,i)=>shiftDate(todayISO(),i-6)),prev=Array.from({length:7},(_,i)=>shiftDate(todayISO(),i-13));
 const sum=arr=>arr.reduce((n,d)=>n+taskCount(d).done,0),a=sum(last),b=sum(prev),diff=a-b;
 $("#comparison").innerHTML=[["Tasks completed",a,b],["Difference",diff>0?`+${diff}`:String(diff),"—"],["Journal entries",last.filter(d=>state.journal[d]&&Object.values(state.journal[d]).some(v=>v&&v.trim())).length,prev.filter(d=>state.journal[d]&&Object.values(state.journal[d]).some(v=>v&&v.trim())).length]].map(r=>`<div class="compare-row"><span>${r[0]}</span><strong>${r[1]}</strong><strong>${r[2]}</strong></div>`).join("")+`<p class="muted">First number: last 7 days. Second number: previous 7 days. A low week is feedback, not a judgement.</p>`;
 let changes=dates.filter(d=>state.journal[d]?.change?.trim()).reverse().slice(-5);
 $("#changeHighlights").innerHTML=changes.length?changes.map(d=>`<div class="change-item"><small>${fmt(d)}</small>${esc(state.journal[d].change)}</div>`).join(""):"<p class='muted'>Write about a change in Life journal to see it highlighted here.</p>";
 $("#reportBars").innerHTML=dates.map(d=>{let c=taskCount(d),p=c.total?c.done/c.total*100:0;return `<div class="report-bar-item" title="${fmt(d)}: ${c.done}/${c.total}"><div style="height:${p}%"></div><small>${dateFrom(d).getDate()}</small></div>`}).join("");
}
$("#reportRange").onchange=renderReports;
function download(name,content,type){let blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$("#exportJson").onclick=()=>download(`kimi-life-os-backup-${todayISO()}.json`,JSON.stringify(state,null,2),"application/json");
$("#exportCsv").onclick=()=>{let rows=[["Date","Group","Task","Completed"]];Object.keys(state.tasks).sort().forEach(d=>dayTasks(d).forEach(t=>rows.push([d,t.group,t.title,t.done?"Yes":"No"])));let csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");download(`kimi-life-os-tasks-${todayISO()}.csv`,csv,"text/csv")};
$("#printReport").onclick=()=>{showView("reports");window.print()};
$("#importBtn").onclick=()=>$("#importFile").click();
$("#importFile").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!x||typeof x!=="object"||!x.tasks||!x.habits)throw Error();if(confirm("Import this backup and replace current app data? Export current data first if you need a backup.")){state={...state,...x};save();renderReports();renderHome();toast("Backup imported.")}}catch(err){toast("Could not read this backup file.")}e.target.value=""};
$("#settingsBtn").onclick=()=>{$("#displayName").value=state.settings.name||"Kimi";$("#settingsModal").classList.remove("hidden")};
$("#closeSettings").onclick=()=>$("#settingsModal").classList.add("hidden");
$("#saveSettings").onclick=()=>{state.settings.name=$("#displayName").value.trim()||"Kimi";save();$("#settingsModal").classList.add("hidden");toast("Settings saved.")};
$("#resetData").onclick=()=>{if(confirm("This permanently clears this browser's Life OS data. Export a backup first. Continue?")){localStorage.removeItem(key);state=load();$("#settingsModal").classList.add("hidden");renderHome();toast("App data reset.")}};
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
renderHome();
