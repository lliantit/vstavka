'use strict';
const list = s => s.split('|').map(v=>v.trim()).filter(Boolean);
// Вбудований контент: усі теми та слова доступні офлайн.
const TOPICS = {
 monologue: list(`Проспав недільне служіння|Перший день у християнському таборі|Виправдання перед пастором|Як я випадково став ведучим молодіжки|Моя подорож до церковної кухні|Як я шукав своє місце в хорі|Загубив Біблію перед домашньою групою|Я вперше пішов на нічну молитву|Як я готувався до водного хрещення|Найдивніший спосіб дістатися до церкви|Як я пояснював притчу дитині|Мій день без телефону в таборі|Як я переплутав час репетиції|Чому мій пиріг на церковному ярмарку зник|Як я ледь не забув слова пісні прославлення|Моя історія про несподівану гостинність|Як ми будували декорації для різдвяної вистави|Мій перший досвід волонтерства|Як я узявся вести біблійний квіз|Найкумедніший сніданок у таборі|Як я намагався вставати на ранкову зарядку|Моя несподівана зустріч із давнім другом|Як я готував свідчення в останню хвилину|Пригода під час церковного пікніка`),
 dialogue: list(`Двоє друзів пізно прийшли на молодіжку і шукають виправдання|Кухар і помічник готують вечерю на весь табір|Ведучий табору пояснює новачкові правила кімнати|Двоє учасників сперечаються, хто розпалює вогнище|Музикант і звукорежисер готують прославлення|Друг переконує друга записатися у волонтери|Двоє друзів шукають втрачений мікрофон|Організатор ретриту й учасник обговорюють список речей|Вчитель недільної школи пояснює дитині притчу|Двоє сусідів ділять останній шматочок піци після служіння|Диригент і новий співак перед репетицією|Двоє гравців біблійного квізу вимагають реваншу|Гість і господар домашньої групи шукають чайник|Двоє чергових виявили несподіване завдання|Лідер групи й учасник планують похід у гори|Двоє акторів забули сюжет різдвяної вистави|Друзі обирають подарунок для наставника|Двоє волонтерів пояснюють, чому коробки переплуталися|Пастор і підліток обговорюють правила табірної вечірки|Двоє відповідальних за ігри вигадують конкурс|Двоє пасажирів дорогою на конференцію|Сім’я обговорює, хто готуватиме недільний обід|Двоє фотографів шукають місце для спільного фото|Лідер загону і сонний учасник під час підйому|
 Проповідник за кафедрою помічає в залі людей, про яких розповідає. Один із них просить слова|
 Регенти сперечаються, хто краще підготувався до ранкового великоднього служіння — хор чи скрипковий оркестр|
 Співак збився й заспівав ще гучніше. Регент лагідно пояснює, що піаніст не помилився ні в ритмі, ні в мелодії|
 Учитель недільної школи питає, де Біблія, зошит і ручка. Дитина вигадує, чому знову все забула|
 Двоє друзів планують поїздку молодіжки. Один кличе до Одеси, інший — до Києва`),
};
const WORDS = list(`ковчег|манна|фарисей|псалом|гірчиця|голуб|олива|терен|сурма|лоза|пастух|кадило|сувій|талант|перлина|субота|скинія|єрихон|глечик|митар|мандрівник|притча|вінець|скиба|мідь|стовп|пшениця|гранат|кедр|сандалі|гімн|марево|пустеля|світанок|харчі|плащ|ангел|сіяч|лепта|перепілка|свічник|камінь|заповіт|пророк|верблюд|фінік|смирна|бальзам|вівтар|диякон|хор|проповідь|молитовник|дзвін|хліб|перфоратор|кабачок|авокадо|самокат|борщ|павербанк|тапочки|каструля|пилосос|скотч|парасолька|будильник|капці|валіза|пакет|фен|пральня|щітка|ложка|піднос|бідон|рушник|рукавичка|клей|шкарпетки|балкон|пательня|батон|пельмені|вареник|морква|бублик|огірок|томат|кавун|баклажан|йогурт|халва|мандарин|круасан|пончик|попкорн|шоколад|лимонад|чайник|компот|часник|гречка|сирник|оладки|макарони|хрін|сметана|вафля|гранола|майонез|кокос|термос|намет|ліхтарик|каремат|сірник|компас|вогнище|сокира|штопор|гамак|комар|дятел|їжак|бобер|жаба|равлик|кенгуру|пінгвін|шпак|хом’як|краб|восьминіг|жираф|лама|альпака|панда|хмаринка|калюжа|піщина|цеглина|ліфт|сходинка|світлофор|трамвай|трактор|скейтборд|ракетка|телескоп|мікроскоп|радар|магніт|кабель|роутер|піксель|флешка|гарнітура|навушники|дрон|робот|клавіатура|принтер|скриншот|мем|емодзі|плейлист|пароль|супутник|лазер|мікрофон|проєктор|таймер|екран|брелок|рюкзак|кнопка|замок|скриня|конструктор|пазл|кубик|бульбашка|карусель|клоун|конфеті|парашут|фокус|чоботи|шнурівка|котушка|циркуль|калькулятор|штамп|квиток|чек|маркер|фломастер|олівець|гумка|блокнот|листівка|плакат|джемпер|піжама|капелюх|окуляри|кепка|жилетка|фартух|портфель|вентилятор|холодильник|тостер|вафельниця|сітка|лійка|відро|кущ|граблі|лопата|пеньок|веселка|сніжинка|кульбаба|верес|жолудь|кактус|соняшник|орігамі|монетка|дельфін|павич|мішень|пилок|бумеранг|медуза|крила`);
const MODES = {
 monologue:{name:'Монолог',count:3,points:1,prompt:'Один гравець розповідає історію й непомітно вставляє три слова.',action:'Розкажіть історію'},
 dialogue:{name:'Мініатюра',count:3,points:2,prompt:'Двоє гравців розігрують сценку та разом вставляють три слова.',action:'Розіграйте сценку'}
};
const DURATIONS=[30,60,90,120];
const DEFAULT_DURATION=90;
const ROUND_COUNTS=[0,1,2,3,4];
const MODE_KEYS=['monologue','dialogue'];
const maxRounds=MODE_KEYS.length*Math.max(...ROUND_COUNTS);
const validTotal=n=>Number.isInteger(n)&&n>=1&&n<=maxRounds;
const validRoundCount=n=>ROUND_COUNTS.includes(n);
const validDuration=n=>DURATIONS.includes(n);
function readDurations({durations,duration,timer}={}){
 // Versions with one shared duration used seconds in settings and milliseconds in the timer.
 const active=timer?.duration/1000;
 const fallback=validDuration(duration)?duration:validDuration(active)?active:DEFAULT_DURATION;
 return Object.fromEntries(MODE_KEYS.map(key=>[key,validDuration(durations?.[key])?durations[key]:fallback]));
}
const DEFAULT_NAMES=['Світло','Сіль','Надія','Віра','Радість','Милість'];
const BIBLE_TEAM_NAMES=list(`
 Ковчег Ноя|Сини Грому|Праща Давида|Сурми Єрихона|Сіль землі|Світло світу|Леви Юди|Рибалки людей|Кедри Лівану|Вогняна колісниця|
 Сад Едему|Ребро Адама|Голуб Ноя|Оливкова гілка|Веселка завіту|Зорі Авраама|Криниця Ревеки|Драбина Якова|Шати Йосипа|Сім колосків|
 Кошик Мойсея|Неопалима купина|Жезл Аарона|Червоне море|Манна небесна|Скрижалі завіту|Стовп вогню|Мідний змій|Вода зі скелі|Плоди Ханаану|
 Триста Гедеона|Сила Самсона|Колоски Рут|Арфа Давида|Щит Саула|Стріли Йонатана|Мудрість Соломона|Варта Неемії|Відвага Естер|Стійкість Йова|
 Ворони Іллі|Плащ Єлисея|Леви Даниїла|Кит Йони|Гора Кармел|Ріка Йордан|Брама Сіону|Вежа Давида|Псалми Асафа|Лілії долин|
 Зірка Вифлеєма|Дари мудреців|Пастухи Юдеї|Кана Галілейська|Сіті Петра|Човен учнів|П’ять хлібів|Дві рибини|Криниця Якова|Виноградна лоза|
 Добрі самаряни|Гірчичне зерно|Мудрі діви|Десять драхм|Скарб на полі|Перлина Царства|Дім на скелі|Вірні слуги|Сіячі слова|Добра земля|
 Плід Духа|Щит віри|Меч Духа|Шолом спасіння|Пояс правди|Броня праведності|Живе каміння|Вісники миру|Якір надії|Новий Єрусалим
`);
const STORAGE_KEY='vstavka-pwa-v1';
const defaults=()=>({settings:{names:[...DEFAULT_NAMES],teamCount:2,roundCounts:{dialogue:0,monologue:1},firstMode:'dialogue',durations:readDurations(),sound:true},game:null,view:'home'});
const app=document.querySelector('#app');
const indices=n=>Array.from({length:n},(_,i)=>i);
const clampTeams=n=>Number.isInteger(n)?Math.max(2,Math.min(6,n)):2;
const validMode=m=>Object.hasOwn(MODES,m);
const validView=v=>['home','setup','rules','game'].includes(v);
const validPhase=p=>['pass','peek','timer','guess','score','roundResult','result'].includes(p);
let storageOK=true,state=defaults();
function validGame(g){
 if(!g||g.version!==2||!Array.isArray(g.names)||g.names.length!==clampTeams(g.names.length)||!g.names.every(n=>typeof n==='string'))return false;
 const n=g.names.length;
 return Array.isArray(g.rounds)&&validTotal(g.rounds.length/n)&&g.rounds.every((r,i)=>r.team===i%n&&validMode(r.mode)&&typeof r.topic==='string'&&Array.isArray(r.words)&&r.words.length===MODES[r.mode].count&&r.words.every(w=>typeof w==='string'))&&Number.isInteger(g.index)&&g.index>=0&&g.index<g.rounds.length&&Array.isArray(g.scores)&&g.scores.length===n&&g.scores.every(Number.isFinite)&&Array.isArray(g.checkedByTeam)&&g.checkedByTeam.length===n&&g.checkedByTeam.every(a=>Array.isArray(a)&&a.every(i=>Number.isInteger(i)&&i>=0&&i<3))&&validPhase(g.phase)&&(g.phase!=='roundResult'||((g.index+1)%n===0&&g.index+1<g.rounds.length))&&(g.phase!=='timer'||(g.timer&&Number.isFinite(g.timer.duration)&&g.timer.duration>0&&Number.isFinite(g.timer.deadline)&&Number.isFinite(g.timer.remaining)));
}
function migrateGame(g,names){
 if(!g||g.version!==1||!Array.isArray(g.rounds)||g.rounds.length!==2||!g.rounds.every(r=>validMode(r.mode)))return null;
 const migrated={version:2,names:names.slice(0,2),rounds:g.rounds,index:g.index,scores:g.scores,phase:g.phase,timer:g.timer,checkedByTeam:[[],[]]};
 if(g.phase==='score'&&Array.isArray(g.checked)&&g.rounds[g.index])migrated.checkedByTeam[1-g.rounds[g.index].team]=g.checked;
 return validGame(migrated)?migrated:null;
}
try{
 const raw=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
 if(raw?.settings){
  if(Array.isArray(raw.settings.names)){
   state.settings.names=DEFAULT_NAMES.map((n,i)=>typeof raw.settings.names[i]==='string'?raw.settings.names[i]:n);
  }
  state.settings.teamCount=clampTeams(raw.settings.teamCount??raw.settings.names?.length);
  const {roundCounts,firstMode,format,roundCount}=raw.settings;
  state.settings.durations=readDurations(raw.settings);
  if(validMode(firstMode))state.settings.firstMode=firstMode;
  if(MODE_KEYS.every(key=>validRoundCount(roundCounts?.[key]))&&roundCounts.dialogue+roundCounts.monologue>0){
   state.settings.roundCounts={dialogue:roundCounts.dialogue,monologue:roundCounts.monologue};
  }else if(validMode(format)){
   // Older saves used a single mode for every round.
   state.settings.roundCounts={dialogue:0,monologue:0};
   state.settings.roundCounts[format]=validRoundCount(roundCount)&&roundCount>0?roundCount:1;
  }
  if(typeof raw.settings.sound==='boolean')state.settings.sound=raw.settings.sound;
 }
 state.game=validGame(raw?.game)?raw.game:migrateGame(raw?.game,state.settings.names);
 if(state.game){
  state.game.roundCount=state.game.rounds.length/state.game.names.length;
  state.game.durations=readDurations(state.game);
  delete state.game.duration;
 }
 if(validView(raw?.view))state.view=raw.view;
 else if(state.game)state.view='game';
 if(state.view==='game'&&!state.game)state.view='home';
}catch{storageOK=false;}
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const game=()=>state.game,current=()=>game().rounds[game().index],name=i=>esc(game().names[i]);
const mode=()=>MODES[current().mode],teams=()=>indices(game().names.length),opponents=()=>teams().filter(i=>i!==current().team);
const blankChecks=n=>indices(n).map(()=>[]);
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}}
function shuffle(array){const a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function roundModes({roundCounts,firstMode}){
 const order=firstMode===MODE_KEYS[0]?MODE_KEYS:[...MODE_KEYS].reverse();
 return order.flatMap(key=>Array(roundCounts[key]).fill(key));
}
function plan(settings){
 return roundModes(settings).flatMap(mode=>indices(settings.teamCount).map(team=>({mode,team})));
}
function normalizedName(n){return n.trim().toLocaleLowerCase('uk').normalize('NFC');}
function setupError(message){if(state.view!=='setup'){state.view='setup';render();}const el=document.getElementById('setup-error');if(el)el.textContent=message;}
function beginGame(){
 unlockAudio();
 const names=state.settings.names.slice(0,state.settings.teamCount).map((n,i)=>n.trim().slice(0,28)||DEFAULT_NAMES[i]);
 if(new Set(names.map(normalizedName)).size!==names.length){setupError('Введіть різні назви всіх команд.');return;}
 const turns=plan(state.settings);
 const roundCount=turns.length/names.length;
 if(!validTotal(roundCount)){setupError('Виберіть хоча б один раунд.');return;}
 if(game()&&game().phase!=='result'&&!window.confirm('Почати нову гру? Поточний рахунок буде замінено.'))return;
 names.forEach((n,i)=>state.settings.names[i]=n);
 const pool=shuffle([...new Set(WORDS)]);
 const topics=Object.fromEntries(MODE_KEYS.map(key=>[key,shuffle([...new Set(TOPICS[key])])]));
 const wordsNeeded=turns.reduce((sum,turn)=>sum+MODES[turn.mode].count,0);
 if(pool.length<wordsNeeded||MODE_KEYS.some(key=>topics[key].length<state.settings.roundCounts[key]*names.length)){
  setupError('Недостатньо тем або слів для такої кількості раундів.');return;
 }
 const rounds=turns.map(({mode,team})=>({mode,team,topic:topics[mode].pop(),words:pool.splice(0,MODES[mode].count)}));
 state.game={version:2,names,rounds,roundCount,durations:{...state.settings.durations},index:0,scores:names.map(()=>0),phase:'pass',checkedByTeam:blankChecks(names.length),timer:null};
 state.view='game';save();render();
}
function phase(p){game().phase=p;save();render();}
function advanceTurn(){
 const g=game();if(!g||g.index+1>=g.rounds.length)return;
 g.index++;g.checkedByTeam=blankChecks(g.names.length);g.timer=null;phase('pass');
}
function nextRound(){
 const g=game();if(g.index===g.rounds.length-1){phase('result');return;}
 if((g.index+1)%g.names.length===0){phase('roundResult');return;}
 advanceTurn();
}
function startNextRound(){if(state.view==='game'&&game()?.phase==='roundResult')advanceTurn();}
function suspendTimer(){const t=game()?.timer;if(game()?.phase==='timer'&&t&&!t.paused){t.remaining=Math.max(0,t.deadline-Date.now());t.paused=true;}}
function goHome(){hideWords();suspendTimer();state.view='home';save();render();}
function openSetup(){suspendTimer();state.view='setup';save();render();}
function openRules(){state.view='rules';save();render();}
function continueGame(){
 if(!game())return;
 unlockAudio();const t=game().timer;
 if(game().phase==='timer'&&t?.paused){t.deadline=Date.now()+t.remaining;t.paused=false;lastSecond=null;}
 state.view='game';save();render();tick();
}
// Deal names without replacement until the library is exhausted.
let nameDeck=[];
function randomizeTeamNames(){
 const {names,teamCount}=state.settings;
 const excluded=new Set(names.map(normalizedName));
 for(let i=0;i<teamCount;){
  if(!nameDeck.length)nameDeck=shuffle(BIBLE_TEAM_NAMES);
  const next=nameDeck.pop(),key=normalizedName(next);
  if(excluded.has(key))continue;
  names[i++]=next;
  excluded.add(key);
 }
 save();
 refreshSetup('randomize-names');
}
function setTeamCount(n){state.settings.teamCount=clampTeams(n);save();refreshSetup('count-'+n);}
function setFirstMode(format){if(!validMode(format))return;state.settings.firstMode=format;save();refreshSetup('format-summary');}
function setDuration(key,seconds){
 if(!validMode(key)||!validDuration(seconds))return;
 state.settings.durations[key]=seconds;
 save();refreshSetup('duration-'+key+'-'+seconds);
}
function setRoundCount(key,n){
 if(!validMode(key)||!validRoundCount(n))return;
 const counts=state.settings.roundCounts;
 if(n===0&&MODE_KEYS.every(m=>m===key||counts[m]===0)){
  document.getElementById('format-info').textContent='Залиште хоча б один раунд. Щоб змінити режим, спершу виберіть раунди іншого режиму.';
  return;
 }
 counts[key]=n;
 save();refreshSetup('round-'+key+'-'+n);
}
function setSound(sound){state.settings.sound=!!sound;unlockAudio();save();refreshSetup(sound?'sound-on':'sound-off');}
function refreshSetup(focusId){const screen=app.querySelector('.screen');const scroll=screen?.scrollTop||0;render();const next=app.querySelector('.screen');if(next)next.scrollTop=scroll;document.getElementById(focusId)?.focus({preventScroll:true});}

// Синтезовані звуки таймера, доступні офлайн.
let audioCtx,lastSecond=null;
function unlockAudio(){if(!state.settings.sound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audioCtx||=new C();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});}catch{}}
function tone(f,delay,duration,gain,type='sine'){
 if(!state.settings.sound||!audioCtx||audioCtx.state!=='running')return;
 try{const t=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),a=audioCtx.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(gain,t+.015);a.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(a);a.connect(audioCtx.destination);o.start(t);o.stop(t+duration+.02);}catch{}
}
function gong(){tone(220,0,1.2,.18);tone(330,0,.9,.12,'triangle');tone(440,.04,.65,.09);}
function startTimer(){unlockAudio();const duration=game().durations[current().mode]*1000;game().timer={duration,deadline:Date.now()+duration,remaining:duration,paused:false};lastSecond=null;phase('timer');}
function leftMs(){const t=game()?.timer;return t?Math.max(0,t.paused?t.remaining:t.deadline-Date.now()):0;}
function finishTimer(){if(state.view!=='game'||game()?.phase!=='timer')return;game().timer=null;gong();phase('guess');}
function tick(){
 const g=game();if(state.view!=='game'||g?.phase!=='timer'||!g.timer||g.timer.paused)return;
 const ms=leftMs(),sec=Math.ceil(ms/1000),track=document.querySelector('#timer');
 if(track){
  const remaining=100*ms/g.timer.duration;
  track.style.setProperty('--remain',remaining+'%');
  track.setAttribute('aria-valuenow',Math.round(remaining));
  track.classList.toggle('urgent',sec<=5);
 }
 if(sec!==lastSecond){lastSecond=sec;if(sec>0&&sec<=5)tone(760,0,.11,.12,'triangle');}
 if(ms<=0)finishTimer();
}
function awardFor(team){return new Set(game().checkedByTeam[team]).size*mode().points;}
function submitScore(){const g=game();if(state.view!=='game'||g?.phase!=='score')return;opponents().forEach(i=>g.scores[i]+=awardFor(i));nextRound();}
function setChecked(team,word,checked){
 if(game()?.phase!=='score'||!opponents().includes(team)||!Number.isInteger(word)||word<0||word>=current().words.length)return;
 const selection=new Set(game().checkedByTeam[team]);checked?selection.add(word):selection.delete(word);game().checkedByTeam[team]=[...selection];
 const award=document.getElementById(`award-${team}`);if(award)award.textContent=`+${awardFor(team)}`;save();
}

let installEvent=null,activeReveal=null;
const btn=(label,id,kind='')=>`<button class="btn ${kind}" id="${id}" type="button">${label}</button>`;
const tag=team=>`<span class="tag team-${team}"><i class="dot"></i>${name(team)}</span>`;
const footer=(content,kind='')=>`<footer class="footer ${kind}">${content}</footer>`;
const pageHeader=(title,extra='')=>`<header class="window-header"><button type="button" id="home" class="back-button" aria-label="Головне меню"></button><h2>${title}</h2><span class="window-extra">${extra}</span></header>`;
function storageNotice(){return !storageOK?'<p class="error">Збереження недоступне: гра працюватиме до закриття сторінки.</p>':'';}
function home(){
 const hasGame=!!game(),finished=game()?.phase==='result';
 return `<section class="screen center home-screen"><div class="hero"><h1>Вставка</h1></div><div class="menu-actions">${hasGame?btn(finished?'Результати гри':'Продовжити гру','continue'):''}${btn('Нова гра','new-game',hasGame?'secondary':'')}${btn('Правила гри','rules','secondary')}${btn('Налаштування','settings','secondary')}</div></section>${footer(`<button class="install" id="install" ${installEvent?'':'hidden'}>＋ Встановити на телефон</button>${storageNotice()}<p class="author-credit">created by <a href="https://www.instagram.com/qwerty_illia" target="_blank" rel="noopener noreferrer">ILLIA Mykhaliuk</a></p>`,'home-footer')}`;
}
function pill(label,id,selected){return `<button id="${id}" class="pill ${selected?'selected':''}" type="button" aria-pressed="${selected}">${label}</button>`;}
function dropdown(id,label,selected,options){
 return `<div class="field dropdown-field"><span class="field-label" id="${id}-label">${label}</span><details class="dropdown"><summary id="${id}-summary" aria-label="${label}: ${esc(options.find(o=>o.value===selected).label)}"><span>${esc(options.find(o=>o.value===selected).label)}</span><i class="chevron" aria-hidden="true"></i></summary><div class="dropdown-options" aria-labelledby="${id}-label">${options.map(o=>`<button type="button" class="dropdown-option ${o.value===selected?'selected':''}" data-format="${o.value}" aria-pressed="${o.value===selected}"><span>${esc(o.label)}</span>${o.value===selected?'<span aria-hidden="true">✓</span>':''}</button>`).join('')}</div></details></div>`;
}
function roundField(key){
 const label=key==='dialogue'?'Раунди мініатюри':'Раунди монологу';
 const selected=state.settings.roundCounts[key];
 return `<div class="field"><span class="field-label" id="label-${key}">${label}</span>
 <div class="pills round-count-pills" role="group" aria-labelledby="label-${key}">
 ${ROUND_COUNTS.map(n=>pill(n,'round-'+key+'-'+n,selected===n)).join('')}
 </div></div>`;
}
function durationField(key){
 const label=key==='monologue'?'Тривалість монологу':'Тривалість мініатюри';
 return `<div class="field"><span class="field-label" id="duration-${key}-label">${label}</span>
 <div class="pills duration-pills" role="group" aria-labelledby="duration-${key}-label">
 ${DURATIONS.map(n=>pill(n+' с','duration-'+key+'-'+n,state.settings.durations[key]===n)).join('')}
 </div></div>`;
}
function formatDescription(){
 const modes=roundModes(state.settings);
 const summary=`Раундів: ${modes.length} · Виступів: ${modes.length*state.settings.teamCount}`;
 if(modes[0]===modes[modes.length-1])return MODES[modes[0]].prompt+' '+summary;
 const split=state.settings.roundCounts[modes[0]];
 const range=(start,end)=>start===end?String(start):start+'–'+end;
 return `${range(1,split)} — ${MODES[modes[0]].name} · ${range(split+1,modes.length)} — ${MODES[modes[split]].name}. ${summary}`;
}
function setup(){
 const n=state.settings.teamCount;
 return `${pageHeader('Налаштування')}<section class="screen setup-screen"><section class="stack panel settings-panel">
 <div class="field"><span class="field-label">Кількість команд</span><div class="pills count-pills" role="group" aria-label="Кількість команд">${[2,3,4,5,6].map(i=>pill(i,'count-'+i,n===i)).join('')}</div></div>
 <div class="field">
  <div class="row between team-name-header">
   <span class="field-label" id="team-names-label">Назви команд</span>
   <button type="button" id="randomize-names" class="btn link" aria-controls="team-names"><span aria-hidden="true">🎲</span> Інші назви</button>
  </div>
  <div class="setup-grid" id="team-names" role="group" aria-labelledby="team-names-label">
   ${indices(n).map(i=>`<input id="team${i}" aria-label="Команда ${i+1}" maxlength="28" autocomplete="off" spellcheck="false" value="${esc(state.settings.names[i])}" placeholder="${DEFAULT_NAMES[i]}">`).join('')}
  </div>
 </div>
 ${MODE_KEYS.map(roundField).join('')}
 ${MODE_KEYS.every(key=>state.settings.roundCounts[key]>0)?dropdown('format','Перший режим',state.settings.firstMode,MODE_KEYS.map(value=>({value,label:MODES[value].name}))):''}
 <p class="format-info" id="format-info" aria-live="polite">${esc(formatDescription())}</p>
 ${MODE_KEYS.map(durationField).join('')}
 <div class="field"><span class="field-label">Звук</span><div class="pills two-pills" role="group" aria-label="Звук">${pill('Увімкнено','sound-on',state.settings.sound)}${pill('Вимкнено','sound-off',!state.settings.sound)}</div></div>
 <p class="error" role="alert" id="setup-error"></p></section></section>${footer(`${btn('Зберегти','save','secondary')}${btn('Почати гру','begin')}`,'split-footer')}`;
}
function rules(){return `${pageHeader('Правила гри')}<section class="screen rules-screen"><article class="panel stack rules-panel">
 <h2>Мета гри</h2><p>Вставте три секретні слова у виступ так, щоб суперники не змогли їх вгадати.</p>
 <h2>Підготовка</h2><p>Оберіть 2–6 команд. Для монологу й мініатюри окремо задайте тривалість виступу (30, 60, 90 або 120 секунд) і кількість раундів від 0 до 4. Нуль вимикає режим. Якщо граєте в обох режимах, виберіть, з якого почати. Після всіх раундів першого режиму гра перейде до другого. У кожному раунді всі команди виступають по черзі.</p>
 <h2>Режими гри</h2><div class="rule-modes"><div class="rule-mode"><strong>Монолог</strong><p>Один гравець розповідає історію на задану тему.</p><span class="rule-points">1 бал за вгадане слово</span></div><div class="rule-mode"><strong>Мініатюра</strong><p>Двоє гравців розігрують сценку на задану тему.</p><span class="rule-points">2 бали за вгадане слово</span></div></div>
 <h2>Хід гри</h2><ol class="rule-steps"><li>Команда, яка виступає, отримує тему та три секретні слова.</li><li>Натисніть «Почати» й використайте слова під час виступу. Якщо забули слово, утримуйте секретну картку.</li><li>Після завершення кожна команда суперників окремо називає або записує свої здогадки, не підглядаючи.</li><li>Відкрийте правильні слова та позначте вгадані відповіді кожної команди.</li></ol>
 <h2>Перемога</h2><p>Бали отримують команди, які вгадали секретні слова. Після кожного раунду показується загальний рахунок. Перемагає команда з найбільшою кількістю балів після всіх виступів.</p></article></section>${footer(btn('У головне меню','rules-home','secondary'))}`;}
function gameFooter(label,id){return footer(`${btn(label,id)}${btn('У головне меню','footer-home','secondary')}`,'game-footer');}
function topic(){
 const text=current().topic;
 return `<section class="topic round-topic${text.length>64?' long-topic':''}"><h2>${esc(text)}</h2></section>`;
}
function pass(){
 const team=current().team,role=current().mode==='dialogue'?'Двоє гравців беруть телефон.':'Один гравець бере телефон.';
 return `<section class="screen center handoff-screen"><div class="pass-content handoff-card"><span class="eyebrow">${game().roundCount>1?`Раунд ${Math.floor(game().index/game().names.length)+1} із ${game().roundCount} · ${mode().name}`:'Передайте телефон команді'}</span><h1>${name(team)}</h1><p>${role} Інші команди, не підглядайте!</p></div></section>${gameFooter('Телефон передано','pass')}`;
}
function secretCard(){
 return `<button type="button" id="word-card" class="word-card secret-card" aria-label="Утримуйте, щоб побачити секретні слова. Відпустіть, щоб сховати." aria-pressed="false"><span class="word-face word-front"><span class="eyebrow">Секретні слова</span><strong>Утримуйте, щоб побачити</strong></span><span class="word-face word-back back" aria-hidden="true"><span class="secret-list">${current().words.map(w=>`<span class="secret">${esc(w)}</span>`).join('')}</span></span></button>`;
}
function peek(){
 return `<section class="screen round-screen prep-screen"><div class="round-intro"><h2 class="team-heading">Команда ${name(current().team)}</h2></div>${topic()}${secretCard()}</section>${gameFooter('Почати','ready')}`;
}
function timerStatus(){
 const ms=leftMs(),remaining=100*ms/game().timer.duration;
 return `<section class="performance-status compact-performance">
  <h2 class="team-heading">Команда ${name(current().team)}</h2>
  <div id="timer" class="time-track${ms<=5000?' urgent':''}" role="progressbar" aria-label="Залишок часу" aria-valuenow="${Math.round(remaining)}" style="--remain:${remaining}%"><span class="time-fill"></span></div>
 </section>`;
}
function timer(){return `<section class="screen round-screen performance-screen">${timerStatus()}${topic()}${secretCard()}</section>${gameFooter('Завершити','end')}`;}
function guess(){
 const many=opponents().length>1;
 return `<section class="screen center"><div class="pass-content"><h1>Час вгадувати!</h1><p>${many?'Кожна команда суперників окремо записує три слова, які вважає секретними.':'Команда суперників називає три слова, які вважає секретними.'} Не відкривайте картку, доки всі не зафіксують відповіді.</p><div class="panel"><strong>${mode().points} ${mode().points===1?'бал':'бали'} за кожне вгадане слово</strong></div></div></section>${gameFooter('Відповіді готові · Звірити','verify')}`;
}
function scoring(){
 const g=game();return `<section class="screen"><h1>Що вгадали?</h1><p class="muted">Позначте правильні слова окремо для кожної команди суперників.</p><div class="score-groups">${opponents().map(team=>`<section class="score-team team-${team}" aria-label="Відповіді команди ${name(team)}"><div class="row between score-team-heading"><strong><i class="dot"></i>${name(team)}</strong><b id="award-${team}">+${awardFor(team)}</b></div><div class="score-options">${current().words.map((w,i)=>`<label class="score-word"><input type="checkbox" data-check-team="${team}" data-check-word="${i}" ${g.checkedByTeam[team].includes(i)?'checked':''} aria-label="${esc(w)} — ${name(team)}"><span>${esc(w)}</span></label>`).join('')}</div></section>`).join('')}</div></section>${gameFooter('Зарахувати бали','score')}`;
}
function roundResult(){
 const g=game(),round=Math.floor(g.index/g.names.length)+1,ranked=teams().sort((a,b)=>g.scores[b]-g.scores[a]);
 return `<section class="screen center result-screen round-result-screen"><div class="result-heading"><span class="eyebrow">Загальний рахунок</span><h1>Раунд ${round} завершено</h1><p class="muted">Далі — ${MODES[g.rounds[g.index+1].mode].name}</p></div><div class="result-scores">${ranked.map(i=>`<div class="result-line team-${i}"><strong><i class="dot"></i>${name(i)}</strong><b>${g.scores[i]}</b></div>`).join('')}</div></section>${gameFooter('Почати наступний раунд','next-round')}`;
}
function result(){
 const g=game(),max=Math.max(...g.scores),winners=teams().filter(i=>g.scores[i]===max),ranked=teams().sort((a,b)=>g.scores[b]-g.scores[a]);
 return `<section class="screen center result-screen"><div class="result-heading"><span class="eyebrow">Гру завершено</span><h1>${winners.length===1?'Перемога!':'Нічия!'}</h1><h2>${winners.length===g.names.length?'Усі команди набрали однаково балів':winners.map(name).join(' · ')}</h2></div><div class="result-scores">${ranked.map(i=>`<div class="result-line team-${i} ${winners.includes(i)?'winner':''}"><strong><i class="dot"></i>${name(i)}</strong><b>${g.scores[i]}</b></div>`).join('')}</div></section>${gameFooter('Нова гра','new-game')}`;
}
function hideWords(){if(activeReveal){activeReveal.classList.remove('revealed');activeReveal.setAttribute('aria-pressed','false');activeReveal.querySelector('.back')?.setAttribute('aria-hidden','true');activeReveal=null;}}
function bindCard(){
 const card=document.querySelector('#word-card');if(!card)return;
 const show=()=>{card.classList.add('revealed');card.setAttribute('aria-pressed','true');card.querySelector('.back').setAttribute('aria-hidden','false');activeReveal=card;};
 card.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();try{card.setPointerCapture(e.pointerId);}catch{}show();});
 ['pointerup','pointercancel','lostpointercapture','blur'].forEach(e=>card.addEventListener(e,hideWords));card.addEventListener('contextmenu',e=>e.preventDefault());
 card.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();show();}});card.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();hideWords();}});
}
function bind(id,fn){document.getElementById(id)?.addEventListener('click',fn);}
function render(){
 app.classList.toggle('game-view',state.view==='game');
 hideWords();
 if(state.view==='home'){
  app.innerHTML=home();bind('continue',continueGame);bind('new-game',beginGame);bind('settings',openSetup);bind('rules',openRules);
  bind('install',async()=>{if(installEvent){try{await installEvent.prompt();}catch{}installEvent=null;render();}});return;
 }
 if(state.view==='setup'){
  app.innerHTML=setup();bind('home',goHome);bind('save',()=>{const names=state.settings.names.slice(0,state.settings.teamCount).map((n,i)=>n.trim().slice(0,28)||DEFAULT_NAMES[i]);if(new Set(names.map(normalizedName)).size!==names.length){setupError('Введіть різні назви всіх команд.');return;}names.forEach((n,i)=>state.settings.names[i]=n);goHome();});bind('begin',beginGame);
  [2,3,4,5,6].forEach(n=>bind('count-'+n,()=>setTeamCount(n)));
  bind('randomize-names',randomizeTeamNames);
  MODE_KEYS.forEach(key=>{
   ROUND_COUNTS.forEach(n=>bind('round-'+key+'-'+n,()=>setRoundCount(key,n)));
   DURATIONS.forEach(n=>bind('duration-'+key+'-'+n,()=>setDuration(key,n)));
  });
  indices(state.settings.teamCount).forEach(i=>document.getElementById(`team${i}`)?.addEventListener('input',e=>{state.settings.names[i]=e.target.value;const err=document.getElementById('setup-error');if(err)err.textContent='';save();}));
  document.querySelectorAll('[data-format]').forEach(el=>el.addEventListener('click',()=>setFirstMode(el.dataset.format)));
  bind('sound-on',()=>setSound(true));bind('sound-off',()=>setSound(false));return;
 }
 if(state.view==='rules'){app.innerHTML=rules();bind('home',goHome);bind('rules-home',goHome);return;}
 const screens={pass,peek,timer,guess,score:scoring,roundResult,result};
 if(!game()||!screens[game().phase]){state.view='home';state.game=null;save();render();return;}
 app.innerHTML=screens[game().phase]();bind('footer-home',goHome);
 bind('pass',()=>phase('peek'));bindCard();bind('ready',startTimer);bind('end',()=>{if(window.confirm('Завершити час достроково?'))finishTimer();});bind('verify',()=>phase('score'));bind('score',submitScore);bind('next-round',startNextRound);
 document.querySelectorAll('[data-check-team]').forEach(el=>el.addEventListener('change',()=>setChecked(Number(el.dataset.checkTeam),Number(el.dataset.checkWord),el.checked)));
 bind('new-game',openSetup);
}
window.addEventListener('blur',hideWords);document.addEventListener('visibilitychange',()=>{hideWords();if(!document.hidden)tick();});window.addEventListener('pagehide',hideWords);
window.addEventListener('pointerdown',unlockAudio,{passive:true});window.addEventListener('keydown',unlockAudio);
document.addEventListener('click',e=>{document.querySelectorAll('.dropdown[open]').forEach(d=>{if(!d.contains(e.target))d.open=false;});});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.dropdown[open]').forEach(d=>{d.open=false;d.querySelector('summary')?.focus();});}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;const b=document.querySelector('#install');if(b)b.hidden=false;});window.addEventListener('appinstalled',()=>{installEvent=null;const b=document.querySelector('#install');if(b)b.hidden=true;});
if('serviceWorker' in navigator && location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(err=>console.warn('Офлайн-кеш недоступний:',err)));
if(state.view!=='game')suspendTimer();render();tick();setInterval(tick,150);
