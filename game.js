(() => {
  const $ = id => document.getElementById(id);
  const defs = [
    {id:"cafe",name:"Пляжное кафе",icon:"🥥",desc:"Гости отдыхают с коктейлями",base:1,cost:60},
    {id:"bungalow",name:"Бунгало",icon:"🏡",desc:"Уютные домики у океана",base:3,cost:180},
    {id:"park",name:"Аквапарк",icon:"🛝",desc:"Горки и веселье для всех",base:8,cost:650},
    {id:"port",name:"Морской порт",icon:"⛵",desc:"Экскурсии и морские прогулки",base:20,cost:2200},
    {id:"garden",name:"Тропический сад",icon:"🌺",desc:"Цветы и прогулочные дорожки",base:55,cost:8500},
    {id:"hotel",name:"Отель «Лагуна»",icon:"🏨",desc:"Роскошный отдых на берегу",base:140,cost:30000}
  ];
  const tasks = [
    {id:"cafe2",ok:s=>s.levels[0]>=2,text:"Улучши пляжное кафе",sub:"Сделай первый шаг к процветанию",reward:80},
    {id:"bungalow1",ok:s=>s.levels[1]>=1,text:"Построй первое бунгало",sub:"Гостям нужно где-то остановиться",reward:150},
    {id:"earn1000",ok:s=>s.lifetime>=1000,text:"Заработай 1 000 монет",sub:"Доход острова постепенно растёт",reward:200}
  ];
  const defaults = {coins:250,lifetime:250,levels:[1,0,0,0,0,0],last:Date.now(),taps:0,sound:false,claimed:[]};
  let s = load(), toastTimer;
  function load(){
    try {
      const saved=JSON.parse(localStorage.getItem("islandDreamSave")||"{}");
      return {...defaults,...saved,levels:Array.isArray(saved.levels)?[...defaults.levels,...saved.levels].slice(0,defs.length):defaults.levels,claimed:Array.isArray(saved.claimed)?saved.claimed:[]};
    } catch { return {...defaults,levels:[...defaults.levels],claimed:[]}; }
  }
  function save(){s.last=Date.now();localStorage.setItem("islandDreamSave",JSON.stringify(s));$("saveState").textContent="● Сохранено"}
  function rate(){return defs.reduce((n,d,i)=>n+d.base*s.levels[i],0)}
  function cost(i){return Math.floor(defs[i].cost*Math.pow(1.48,s.levels[i]))}
  function fmt(n){if(n>=1e9)return (n/1e9).toFixed(2)+" млрд";if(n>=1e6)return (n/1e6).toFixed(2)+" млн";if(n>=1e3)return Math.floor(n).toLocaleString("ru-RU");return Math.floor(n).toString()}
  function level(){return Math.max(1,Math.floor(Math.sqrt(s.lifetime/500))+1)}
  function title(){const l=level();return l<3?"Тихий берег":l<5?"Уютный курорт":l<8?"Остров приключений":l<12?"Жемчужина океана":"Легендарный рай"}
  function earn(n){s.coins+=n;s.lifetime+=n}
  function notify(t){const el=$("toast");el.textContent=t;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1900)}
  function render(){
    const r=rate();
    $("coins").textContent=fmt(s.coins);$("lifetime").textContent=fmt(s.lifetime);$("income").textContent="+"+fmt(r)+" / сек";$("totalRate").textContent="+"+fmt(r)+" мон./сек";$("islandLevel").textContent=level();$("islandTitle").textContent=title();$("tapReward").textContent="+"+fmt(Math.max(5,Math.floor(r*5)));
    $("buildings").innerHTML=defs.map((d,i)=>{const c=cost(i),lv=s.levels[i];return `<article class="building"><div class="building-icon">${d.icon}</div><div class="building-info"><h3>${d.name}</h3><p>${d.desc}</p><small>Ур. ${lv} · +${fmt(d.base*lv)} мон./сек</small></div><button class="upgrade" data-up="${i}" ${s.coins<c?"disabled":""}>⬆ ${fmt(c)}</button></article>`}).join("");
    $("tasks").innerHTML=tasks.map(t=>{const done=t.ok(s),claimed=s.claimed.includes(t.id);return `<div class="task ${claimed?"done":""}"><span class="check">${claimed?"✓":done?"★":"☆"}</span><div class="task-copy"><b>${t.text}</b><small>${claimed?"Награда получена":done?"Задание выполнено — забери награду":t.sub}</small></div>${done&&!claimed?`<button class="task-claim" data-claim="${t.id}">+${t.reward} 💰</button>`:""}</div>`}).join("");
    $("taskProgress").textContent=s.claimed.length+" / "+tasks.length;
    document.querySelectorAll("[data-up]").forEach(b=>b.addEventListener("click",()=>upgrade(+b.dataset.up)));
    document.querySelectorAll("[data-claim]").forEach(b=>b.addEventListener("click",()=>claim(b.dataset.claim)));
  }
  function upgrade(i){const c=cost(i);if(s.coins<c)return;s.coins-=c;s.levels[i]++;save();render();notify(defs[i].name+" улучшено!")}
  function claim(id){const t=tasks.find(x=>x.id===id);if(!t||s.claimed.includes(id)||!t.ok(s))return;s.claimed.push(id);earn(t.reward);save();render();notify("Награда: +"+t.reward+" монет!")}
  $("collectBtn").addEventListener("click",()=>{const bonus=Math.max(5,Math.floor(rate()*5));earn(bonus);s.taps++;save();render();notify("+"+fmt(bonus)+" монет в копилку!")});
  $("soundBtn").addEventListener("click",()=>{s.sound=!s.sound;$("soundBtn").textContent=s.sound?"♪":"♫";notify("Звук пока в разработке")});
  const away=Math.min(8*3600,Math.max(0,Math.floor((Date.now()-s.last)/1000)));
  if(away>60){const bonus=away*rate();earn(bonus);$("offlineNote").hidden=false;$("offlineNote").textContent="🌙 Пока тебя не было ("+Math.floor(away/60)+" мин.), остров заработал "+fmt(bonus)+" монет."}
  save();render();
  let lastSave=Date.now();
  setInterval(()=>{earn(rate());$("coins").textContent=fmt(s.coins);$("lifetime").textContent=fmt(s.lifetime);$("islandLevel").textContent=level();$("islandTitle").textContent=title();if(Date.now()-lastSave>=5000){save();lastSave=Date.now()}},1000);
  window.addEventListener("beforeunload",save);
})();