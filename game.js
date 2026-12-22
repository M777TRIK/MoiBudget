(()=>{'use strict';
const $=id=>document.getElementById(id);
const today=()=>new Date().toLocaleDateString('en-CA');
const defaults={money:120,rep:0,xp:0,pc:0,skill:0,plan:'free',planUntil:0,model:'deepseek',used:0,day:today(),completed:0,daily:false,jobs:[],lastEvent:0,achievements:[]};
let s=load(),toastTimer;
const plans=[
{id:'free',name:'Free',price:0,limit:25,models:['chatgpt','gemini','deepseek','qwen'],features:['25 запросов ИИ в день','Базовые модели','Обычная скорость'],label:'Стартовый тариф'},
{id:'plus',name:'Plus',price:900,limit:100,models:['chatgpt','gemini','deepseek','qwen','claude','grok'],features:['100 запросов ИИ в день','Все популярные модели','Бонус к качеству кода'],label:'Для активных кодеров'},
{id:'pro',name:'Pro',price:2400,limit:300,models:['chatgpt','gemini','deepseek','qwen','claude','grok'],features:['300 запросов ИИ в день','Все модели и приоритет','Максимальный бонус к качеству'],label:'Для серьёзных проектов'}
];
const models=[
{id:'chatgpt',name:'ChatGPT',icon:'🤖',desc:'Универсальный напарник: интерфейсы, логика и объяснения.',strength:'Универсальность',cost:1,quality:13,plan:'free',speed:'быстрая'},
{id:'gemini',name:'Gemini',icon:'💎',desc:'Хорошо держит в голове большой проект и много контекста.',strength:'Большой контекст',cost:1,quality:11,plan:'free',speed:'очень быстрая'},
{id:'claude',name:'Claude',icon:'🧠',desc:'Аккуратный код, архитектура и поиск сложных ошибок.',strength:'Качество кода',cost:2,quality:24,plan:'plus',speed:'средняя'},
{id:'deepseek',name:'DeepSeek',icon:'🐋',desc:'Сильный бюджетный кодер. Хороший выбор на каждый день.',strength:'Цена / качество',cost:1,quality:16,plan:'free',speed:'быстрая'},
{id:'qwen',name:'Qwen',icon:'🌐',desc:'Быстрый помощник для небольших задач и прототипов.',strength:'Быстрые задачи',cost:1,quality:9,plan:'free',speed:'очень быстрая'},
{id:'grok',name:'Grok',icon:'⚡',desc:'Экспериментальный помощник с нестандартными идеями.',strength:'Креативность',cost:2,quality:14,plan:'plus',speed:'быстрая'}
];
const jobs=[
{id:1,icon:'🌐',name:'Сайт кофейни',client:'Кофейня «Бодрый кот»',desc:'Одностраничный сайт с меню, адресом и кнопкой заказа. Клиент очень любит котов.',diff:'Лёгкий',cost:5,pay:180,rep:8,xp:35,bugs:1},
{id:2,icon:'📱',name:'Трекер привычек',client:'Аня, начинающий предприниматель',desc:'Приложение: список привычек, отметки выполнения и красивый прогресс.',diff:'Средний',cost:9,pay:360,rep:15,xp:60,bugs:2},
{id:3,icon:'🎮',name:'Мини-игра для стримера',client:'Стример PixelMax',desc:'Браузерная игра с очками, рекордами и таблицей результатов.',diff:'Сложный',cost:13,pay:620,rep:25,xp:95,bugs:3},
{id:4,icon:'🛒',name:'Интернет-магазин',client:'Мастерская подарков',desc:'Каталог товаров, корзина и адаптивная мобильная версия.',diff:'Сложный',cost:15,pay:750,rep:30,xp:110,bugs:3},
{id:5,icon:'🤖',name:'Бот-помощник',client:'Маленький стартап',desc:'Бот отвечает на частые вопросы и сохраняет заявки клиентов.',diff:'Средний',cost:8,pay:420,rep:17,xp:65,bugs:2},
{id:6,icon:'📊',name:'Панель аналитики',client:'Онлайн-школа',desc:'Графики продаж, карточки показателей и фильтр по датам.',diff:'Эксперт',cost:19,pay:1100,rep:45,xp:160,bugs:4}
];
const upgrades=[
{id:'pc',icon:'💻',name:'Новый компьютер',desc:'Увеличивает шанс успешной сдачи проектов.',cost:450,stat:'Мощность +1',max:3},
{id:'skill',icon:'📚',name:'Курсы программирования',desc:'Твои навыки помогают находить больше ошибок.',cost:350,stat:'Навык +1',max:5}
];
function load(){try{const a=JSON.parse(localStorage.getItem('vibecoderSave')||'{}');return {...defaults,...a,jobs:Array.isArray(a.jobs)?a.jobs:[]}}catch{return {...defaults,jobs:[]}}}
function save(){localStorage.setItem('vibecoderSave',JSON.stringify(s))}
function plan(){if(s.plan!=='free'&&s.planUntil<Date.now()){s.plan='free';s.planUntil=0;save()}const p=plans.find(x=>x.id===s.plan)||plans[0];if(!p.models.includes(s.model)){s.model='deepseek';save()}return p}
function dailyReset(){if(s.day!==today()){s.day=today();s.used=0;save()}}
function limit(){return plan().limit}
function rank(){return s.xp<100?'Стажёр':s.xp<300?'Junior':s.xp<650?'Middle':s.xp<1200?'Senior':s.xp<2200?'Tech Lead':'Основатель студии'}
function nextXp(){return s.xp<100?100:s.xp<300?300:s.xp<650?650:s.xp<1200?1200:s.xp<2200?2200:3000}
function fmt(n){return Math.floor(n).toLocaleString('ru-RU')}
function notify(t){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),2100)}
function currentModel(){return models.find(m=>m.id===s.model)||models[3]}
const achievements=[
{id:'first',icon:'🚀',name:'Первый релиз',desc:'Выполни первый заказ',test:()=>s.completed>=1},
{id:'busy',icon:'🧑‍💻',name:'В потоке',desc:'Выполни 3 заказа',test:()=>s.completed>=3},
{id:'reputation',icon:'⭐',name:'Своё имя',desc:'Набери 50 репутации',test:()=>s.rep>=50},
{id:'rich',icon:'💰',name:'Первый капитал',desc:'Накопи $1 000',test:()=>s.money>=1000},
{id:'level',icon:'🎓',name:'Уже не новичок',desc:'Получи 300 XP',test:()=>s.xp>=300},
{id:'studio',icon:'🏢',name:'Студийный босс',desc:'Накопи $5 000',test:()=>s.money>=5000}
];
function renderAchievements(){
 const unlocked=new Set(s.achievements||[]);let changed=false;
 achievements.forEach(a=>{if(!unlocked.has(a.id)&&a.test()){unlocked.add(a.id);changed=true;notify('Достижение: '+a.name+'!')}});
 s.achievements=[...unlocked];
 $('achievementCount').textContent=unlocked.size+' / '+achievements.length;
 $('achievementList').innerHTML=achievements.map(a=>'<article class="achievement '+(unlocked.has(a.id)?'':'locked')+'"><div class="achievement-icon">'+(unlocked.has(a.id)?a.icon:'🔒')+'</div><div><b>'+a.name+'</b><small>'+a.desc+'</small></div></article>').join('');
 if(changed)save();
}
function render(){dailyReset();const p=plan(),m=currentModel();renderAchievements();$('money').textContent='$'+fmt(s.money);$('quota').textContent=fmt(Math.max(0,limit()-s.used))+' / '+fmt(limit());$('rep').textContent=fmt(s.rep);$('xp').textContent=fmt(s.xp)+' XP';$('rank').textContent=rank();const prev=s.xp<100?0:s.xp<300?100:s.xp<650?300:s.xp<1200?650:s.xp<2200?1200:2200;$('xpbar').style.width=Math.min(100,(s.xp-prev)/(nextXp()-prev)*100)+'%';$('xptext').textContent=fmt(s.xp-prev)+' / '+fmt(nextXp()-prev)+' XP';$('pcName').textContent=['Старенький ноутбук','Игровой ноутбук','Рабочая станция','AI-суперстанция'][s.pc];$('power').textContent=(s.pc+1)+'x';$('speed').textContent=['обычная','быстрая','турбо','космическая'][s.pc];$('dailyClaim').disabled=!s.completed||s.daily;$('dailyClaim').textContent=s.daily?'Награда получена':s.completed?'Забрать бонус +$50':'Сначала выполни заказ';$('studioProgress').textContent='$'+fmt(s.money)+' / $5 000';$('studioBar').style.width=Math.min(100,s.money/50)+'%';$('modelStatus').textContent='Активна: '+m.name;$('planStatus').textContent='Тариф: '+p.name;$('jobCount').textContent=jobs.filter(j=>!s.jobs.includes(j.id)).length;renderJobs();renderModels();renderPlans();renderUpgrades()}
function renderJobs(){const arr=jobs.filter(j=>!s.jobs.includes(j.id));$('jobList').innerHTML=arr.length?arr.map(j=>'<article class="job-card"><div class="job-icon">'+j.icon+'</div><div class="job-copy"><h3>'+j.name+' <span class="tag">'+j.diff+'</span></h3><p>'+j.desc+'</p><div class="meta"><span>👤 '+j.client+'</span><span>⚡ '+j.cost+' запросов</span><span>⭐ '+j.rep+' реп.</span></div></div><div class="action"><strong>+$'+j.pay+'</strong><button class="primary" data-job="'+j.id+'">Взять заказ</button></div></article>').join(''):'<article class="card" style="padding:20px">Все доступные заказы выполнены. Скоро появятся новые!</article>';$('jobList').querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>startJob(+b.dataset.job))}
function renderModels(){const p=plan();$('modelList').innerHTML=models.map(m=>{const allowed=p.models.includes(m.id),active=s.model===m.id;return '<article class="model-card '+(active?'selected':'')+'"><div class="model-icon">'+m.icon+'</div><div class="model-copy"><h3>'+m.name+' '+(active?'<span class="tag">ВЫБРАНА</span>':'')+'</h3><p>'+m.desc+'</p><div class="meta"><span class="strength">'+m.strength+'</span><span>⚡ '+m.speed+'</span><span>Расход: '+m.cost+' ед.</span></div></div><div class="action">'+(allowed?'<button class="primary" data-model="'+m.id+'" '+(active?'disabled':'')+'>'+(active?'Активна':'Выбрать')+'</button>':'<span class="tag">Нужен '+(m.plan==='plus'?'Plus':'Pro')+'</span>')+'</div></article>'}).join('');$('modelList').querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>{s.model=b.dataset.model;save();render();notify('Выбрана модель '+currentModel().name)})}
function renderPlans(){$('planList').innerHTML=plans.map(p=>{const active=s.plan===p.id;const until=active&&p.id!=='free'?' · до '+new Date(s.planUntil).toLocaleDateString('ru-RU'):'';return '<article class="plan-card '+(p.id==='plus'?'featured':'')+'"><div class="plan-label">'+p.label+'</div><h3>'+p.name+'</h3><div class="plan-price">'+(p.price?'$'+fmt(p.price):'Бесплатно')+' <small>'+(p.price?'/ 30 дней':'навсегда')+'</small></div><ul>'+p.features.map(x=>'<li>'+x+'</li>').join('')+'</ul><button class="primary '+(active?'current':'')+'" data-plan="'+p.id+'" '+(active?'disabled':'')+'>'+(active?'Текущий тариф'+until:p.price?'Подключить за $'+fmt(p.price):'Перейти на Free')+'</button></article>'}).join('');$('planList').querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>buyPlan(b.dataset.plan))}
function buyPlan(id){const p=plans.find(x=>x.id===id);if(!p||id===s.plan)return;if(id==='free'){s.plan='free';s.planUntil=0;if(!p.models.includes(s.model))s.model='deepseek';save();render();notify('Перешёл на Free');return}if(s.money<p.price){notify('Не хватает игровых денег: нужно $'+fmt(p.price));return}showModal('Подписка '+p.name,'Подключить тариф '+p.name+' на 30 дней? С баланса спишется $'+fmt(p.price)+'. Реальные деньги не списываются.',['Лимит: '+p.limit+' запросов в день','Стоимость: $'+fmt(p.price)+' игровых денег','Срок: 30 дней'],()=>{s.money-=p.price;s.plan=id;s.planUntil=Date.now()+30*24*60*60*1000;s.used=0;save();render();notify('Тариф '+p.name+' активирован!')})}
function renderUpgrades(){$('upgradeList').innerHTML=upgrades.map(u=>{const lv=u.id==='pc'?s.pc:s.skill,done=lv>=u.max,cost=u.cost*(lv+1);return '<article class="upgrade-item"><div class="upgrade-icon">'+u.icon+'</div><div class="upgrade-copy"><h3>'+u.name+' · уровень '+lv+'/'+u.max+'</h3><p>'+u.desc+'</p><small>'+u.stat+'</small></div><div class="action"><button class="primary" data-up="'+u.id+'" '+(done||s.money<cost?'disabled':'')+'>'+(done?'MAX':'$'+fmt(cost))+'</button></div></article>'}).join('');$('upgradeList').querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>upgrade(b.dataset.up))}
function startJob(id){const j=jobs.find(x=>x.id===id),m=currentModel();if(!j)return;if(limit()-s.used<j.cost){notify('Лимит запросов исчерпан. Подожди сброса или выбери тариф выше.');return}showModal(j.icon+' '+j.name,'Заказчик: '+j.client+'. ИИ-модель '+m.name+' потратит '+j.cost+' запросов. Готов приступить?', ['Оплата: +$'+j.pay,'Репутация: +'+j.rep,'Опыт: +'+j.xp+' XP'],()=>finishJob(j))}
function finishJob(j){
 const m=currentModel();
 s.used+=j.cost;s.jobs.push(j.id);save();render();
 const terminal=$('terminalText');
 const steps=['Анализирую техническое задание…','Подбираю архитектуру проекта…','Генерирую компоненты и стили…','Запускаю тесты и проверку…'];
 $('modalContent').innerHTML='<div class="kicker">AI BUILD PROCESS</div><h2>ИИ пишет код<span class="build-dots">…</span></h2><p id="buildStep">Подключаю '+m.name+' и готовлю проект.</p><div class="progress"><div id="buildBar" style="width:0%"></div></div><div class="terminal" style="margin-top:14px"><div class="terminal-head">build.log</div><div id="buildLog" class="terminal-text">> init project<br>> connect '+m.name+'</div></div>';
 $('modal').classList.remove('hidden');buildRunning=true;$('closeModal').style.display='none';
 let step=0;const timer=setInterval(()=>{step++;const bar=$('buildBar');if(bar)bar.style.width=(step/steps.length*100)+'%';const label=$('buildStep');if(label)label.textContent=steps[Math.min(step-1,steps.length-1)];const log=$('buildLog');if(log)log.innerHTML+=' <br>> '+steps[Math.min(step-1,steps.length-1)];if(step>=steps.length){clearInterval(timer);beginDebug()}},650);
 function beginDebug(){
  const quality=Math.min(.96,.56+m.quality/100+s.pc*.055+s.skill*.045+(s.plan==='pro'?.08:s.plan==='plus'?.04:0));
  const hasBug=Math.random()>(quality);
  if(!hasBug){finish(true,true);return}
  const puzzles=[
   {q:'Тест упал: кнопка не реагирует на нажатие. Что проверим первым?',opts:['Обработчик события click','Цвет фона страницы','Название папки проекта'],correct:0,why:'У кнопки должен быть подключён обработчик события click.'},
   {q:'На телефоне блок вылезает за экран. Где искать проблему?',opts:['В адаптивной ширине и overflow','В тексте заголовка','В имени переменной'],correct:0,why:'Проверяем ширину контейнера, media queries и overflow.'},
   {q:'После обновления страницы данные пропадают. Что добавить?',opts:['Сохранение в localStorage или базу','Ещё одну анимацию','Тень для карточек'],correct:0,why:'Данные нужно сохранять между перезагрузками.'},
   {q:'В консоли ошибка: Cannot read properties of null. Что делать?',opts:['Проверить, найден ли элемент DOM','Увеличить шрифт','Поменять иконку'],correct:0,why:'Селектор не нашёл элемент: проверяем id и момент запуска скрипта.'}
  ];
  const base=puzzles[Math.floor(Math.random()*puzzles.length)];const order=[0,1,2].sort(()=>Math.random()-.5);const q={...base,opts:order.map(i=>base.opts[i]),correct:order.indexOf(base.correct)};
  $('modalContent').innerHTML='<div class="kicker">DEBUG CHALLENGE · '+m.name+'</div><h2>🐛 Нашёлся баг!</h2><p>'+q.q+'</p><div class="debug-options">'+q.opts.map((x,i)=>'<button class="debug-option" data-answer="'+i+'">'+x+'</button>').join('')+'</div><p class="hint">Выбери правильное решение. За успешный дебаг получишь полную оплату.</p>';
  $('modalContent').querySelectorAll('[data-answer]').forEach(btn=>btn.onclick=()=>{const ok=+btn.dataset.answer===q.correct;finish(ok,false,q.why)});
 }
 function finish(solved,noBug,why){
  buildRunning=false;$('closeModal').style.display='block';
  const success=solved||noBug;
  const bonus=Math.floor(j.pay*(success?1:.35));
  const rep=success?j.rep:Math.floor(j.rep*.3),xp=success?j.xp:Math.floor(j.xp*.45);
  s.money+=bonus;s.rep+=rep;s.xp+=xp;s.completed++;
  terminal.innerHTML='<span class="green">coder@home</span>:~$ deploy '+j.name+'<br><span class="'+(success?'green':'muted')+'">'+(noBug?'✓ Все тесты пройдены!':success?'✓ Баг исправлен: '+why:'⚠ Баг остался. Клиент принял проект с замечаниями.')+'</span>';
  save();render();
  showModal(noBug?'🚀 Релиз без ошибок':success?'🛠️ Баг исправлен!':'🐛 Проект с замечаниями',noBug?'ИИ собрал проект, все тесты прошли.':success?'Ты нашёл решение и успешно исправил ошибку.':why+' Попробуй прокачать навык или выбрать другую модель в следующем заказе.',['Оплата: +$'+bonus,'Репутация: +'+rep,'Опыт: +'+xp+' XP'],null);
 }
}
function upgrade(id){const u=upgrades.find(x=>x.id===id),lv=id==='pc'?s.pc:s.skill,cost=u.cost*(lv+1);if(lv>=u.max||s.money<cost)return;s.money-=cost;if(id==='pc')s.pc++;else s.skill++;save();render();notify(u.name+' улучшено!')}
function showModal(title,body,items,action){$('modalContent').innerHTML='<div class="kicker">ПОДТВЕРЖДЕНИЕ</div><h2>'+title+'</h2><p>'+body+'</p><div class="modal-result">'+items.map(x=>'<span class="reward-pill">'+x+'</span>').join('')+'</div><button id="modalAction" class="btn primary">'+(action?'Подтвердить':'Отлично')+'</button>';$('modal').classList.remove('hidden');$('modalAction').onclick=()=>{$('modal').classList.add('hidden');if(action)action()}}
let buildRunning=false;
$('closeModal').onclick=()=>{if(!buildRunning)$('modal').classList.add('hidden')};
$('modal').onclick=e=>{if(e.target===$('modal')&&!buildRunning)$('modal').classList.add('hidden')};
async function requestLandscape(){
 try{
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape');
  notify('Поворачиваю экран…');
 }catch(e){notify('Поверни телефон вручную — автоповорот недоступен в этом браузере.')}
}
$('tryLandscape').onclick=requestLandscape;
window.addEventListener('orientationchange',()=>{if(window.matchMedia('(orientation:landscape)').matches)notify('Горизонтальный режим включён')});
$('dailyClaim').onclick=()=>{if(!s.completed||s.daily)return;s.daily=true;s.money+=50;s.xp+=25;save();render();notify('Бонус получен: +$50 и 25 XP')};
const events=[['☕','Кофе остывает, дедлайн горит','Перерыв восстановил силы. Ты снова готов кодить.'],['🐛','Баг на ровном месте','Ты нашёл ошибку до того, как её заметил клиент. +5 репутации!'],['💡','Внезапное озарение','Новая идея помогла улучшить навык. +10 XP!'],['📨','Клиент прислал ТЗ','В ТЗ всего 2 строчки. Приложение должно быть как Uber, только лучше.'],['🧯','Прод упал','К счастью, это учебный сервер. Ничего страшного не произошло.']];
$('eventBtn').onclick=()=>{const e=events[Math.floor(Math.random()*events.length)];$('eventIcon').textContent=e[0];$('eventTitle').textContent=e[1];$('eventText').textContent=e[2];if(e[1].startsWith('Баг'))s.rep+=5;if(e[1].startsWith('Внезапное'))s.xp+=10;save();render();notify('Событие: '+e[1])};
$('refreshJobs').onclick=()=>{if(s.jobs.length<jobs.length){notify('Сначала выполни оставшиеся заказы.');return}s.jobs=[];save();render();notify('Новая неделя! Заказы снова доступны.');};document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab,.view').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(b.dataset.tab).classList.add('active')});
$('reset').onclick=()=>showModal('Сбросить прогресс?','Все деньги, опыт, заказы и подписка будут удалены.',['Это действие нельзя отменить'],()=>{localStorage.removeItem('vibecoderSave');s={...defaults,jobs:[]};render();notify('Прогресс сброшен')});
dailyReset();render();save();
})();