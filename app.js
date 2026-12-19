'use strict';
const list = s => s.split('|').map(v=>v.trim()).filter(Boolean);
const KEYS={
 settings:'vstavka-settings-v2', game:'vstavka-game-v2',
 dictionary:'vstavka-dict-cache-v1', legacy:'vstavka-pwa-v1'
};
let storageOK=true;
function readStored(key,fallback=null){
 let value;
 try{value=localStorage.getItem(key);}catch{storageOK=false;return fallback;}
 if(value===null)return fallback;
 try{return JSON.parse(value);}catch{return null;}
}
function writeStored(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}
}
function readDictionary(){
 const validList=values=>Array.isArray(values)&&values.length>0&&values.every(v=>typeof v==='string'&&v.trim());
 const usable=data=>validList(data?.topics?.monologue)&&validList(data?.topics?.dialogue)&&validList(data?.words);
 if(typeof VSTAVKA_DICTIONARY!=='undefined'&&usable(VSTAVKA_DICTIONARY)){
  writeStored(KEYS.dictionary,VSTAVKA_DICTIONARY);
  return VSTAVKA_DICTIONARY;
 }
 const backup=readStored(KEYS.dictionary);
 return usable(backup)?backup:{topics:{monologue:[],dialogue:[]},words:[]};
}
const {topics:TOPICS,words:WORDS}=readDictionary();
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
const defaults=()=>({settings:{names:[...DEFAULT_NAMES],teamCount:2,roundCounts:{dialogue:0,monologue:1},firstMode:'dialogue',durations:readDurations(),sound:true},game:null,view:'home'});
const app=document.querySelector('#app');
const indices=n=>Array.from({length:n},(_,i)=>i);
const clampTeams=n=>Number.isInteger(n)?Math.max(2,Math.min(6,n)):2;
const validMode=m=>MODE_KEYS.includes(m);
const validPhase=p=>['pass','peek','timer','guess','score','roundResult','result'].includes(p);
const state=defaults();
function validGame(g){
 if(!g||g.version!==2||!Array.isArray(g.names)||g.names.length!==clampTeams(g.names.length)||!g.names.every(n=>typeof n==='string'))return false;
 const n=g.names.length;
 return Array.isArray(g.rounds)&&validTotal(g.rounds.length/n)&&g.rounds.every((r,i)=>r&&r.team===i%n&&validMode(r.mode)&&typeof r.topic==='string'&&Array.isArray(r.words)&&r.words.length===MODES[r.mode].count&&r.words.every(w=>typeof w==='string'))&&Number.isInteger(g.index)&&g.index>=0&&g.index<g.rounds.length&&Array.isArray(g.scores)&&g.scores.length===n&&g.scores.every(Number.isFinite)&&Array.isArray(g.checkedByTeam)&&g.checkedByTeam.length===n&&g.checkedByTeam.every(a=>Array.isArray(a)&&a.every(i=>Number.isInteger(i)&&i>=0&&i<3))&&validPhase(g.phase)&&(g.phase!=='roundResult'||((g.index+1)%n===0&&g.index+1<g.rounds.length))&&(g.phase!=='timer'||(g.timer&&Number.isFinite(g.timer.duration)&&g.timer.duration>0&&Number.isFinite(g.timer.deadline)&&Number.isFinite(g.timer.remaining)));
}
function migrateGame(g,names){
 if(!g||g.version!==1||!Array.isArray(g.rounds)||g.rounds.length!==2||!g.rounds.every(r=>r&&validMode(r.mode)))return null;
 const migrated={version:2,names:names.slice(0,2),rounds:g.rounds,index:g.index,scores:g.scores,phase:g.phase,timer:g.timer,checkedByTeam:[[],[]]};
 if(g.phase==='score'&&Array.isArray(g.checked)&&g.rounds[g.index])migrated.checkedByTeam[1-g.rounds[g.index].team]=g.checked;
 return validGame(migrated)?migrated:null;
}
function restore(){
 const legacy=readStored(KEYS.legacy);
 const settings=readStored(KEYS.settings,legacy?.settings);
 const savedGame=readStored(KEYS.game,legacy?.game);
 if(settings&&typeof settings==='object'){
  if(Array.isArray(settings.names)){
   state.settings.names=DEFAULT_NAMES.map((n,i)=>typeof settings.names[i]==='string'?settings.names[i]:n);
  }
  state.settings.teamCount=clampTeams(settings.teamCount??settings.names?.length);
  const {roundCounts,firstMode,format,roundCount}=settings;
  state.settings.durations=readDurations(settings);
  if(validMode(firstMode))state.settings.firstMode=firstMode;
  if(MODE_KEYS.every(key=>validRoundCount(roundCounts?.[key]))&&roundCounts.dialogue+roundCounts.monologue>0){
   state.settings.roundCounts={dialogue:roundCounts.dialogue,monologue:roundCounts.monologue};
  }else if(validMode(format)){
   // Older saves used a single mode for every round.
   state.settings.roundCounts={dialogue:0,monologue:0};
   state.settings.roundCounts[format]=validRoundCount(roundCount)&&roundCount>0?roundCount:1;
  }
  if(typeof settings.sound==='boolean')state.settings.sound=settings.sound;
 }
 state.game=validGame(savedGame)?savedGame:migrateGame(savedGame,state.settings.names);
 if(state.game){
  state.game.roundCount=state.game.rounds.length/state.game.names.length;
  state.game.durations=readDurations(state.game);
  delete state.game.duration;
 }
 // Після запуску завжди показуємо меню. Партію можна продовжити з тієї ж черги.
 suspendTimer();
 if(legacy?.settings&&(!legacy.game||state.game)&&save()){
  try{localStorage.removeItem(KEYS.legacy);}catch{}
 }
}
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const game=()=>state.game,current=()=>game().rounds[game().index],name=i=>esc(game().names[i]);
const mode=()=>MODES[current().mode],teams=()=>indices(game().names.length),opponents=()=>teams().filter(i=>i!==current().team);
const blankChecks=n=>indices(n).map(()=>[]);
function save(){
 const persist=()=>writeStored(KEYS.game,state.game)&&writeStored(KEYS.settings,state.settings);
 storageOK=persist();
 if(!storageOK){
  // У разі нестачі місця партія важливіша за резервну копію словника.
  try{localStorage.removeItem(KEYS.dictionary);}catch{}
  storageOK=persist();
 }
 return storageOK;
}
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
function confirmAction(title,message,label,onConfirm){
 if(app.querySelector('.confirm-dialog'))return;
 const dialog=document.createElement('dialog');
 dialog.className='confirm-dialog';
 dialog.setAttribute('aria-labelledby','confirm-title');
 dialog.setAttribute('aria-describedby','confirm-description');
 dialog.innerHTML=`<div class="confirm-content"><h2 id="confirm-title">${esc(title)}</h2>
  <p id="confirm-description">${esc(message)}</p>
  <div class="confirm-buttons">${btn('Скасувати','cancel-action','secondary')}${btn(label,'confirm-action')}</div></div>`;
 const trigger=document.activeElement;
 const dismiss=()=>{
  if(dialog.open)dialog.close();
  dialog.remove();
  trigger?.focus({preventScroll:true});
 };
 dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
 dialog.addEventListener('click',event=>{if(event.target===dialog)dismiss();});
 const cancel=dialog.querySelector('#cancel-action');
 cancel.addEventListener('click',dismiss);
 dialog.querySelector('#confirm-action').addEventListener('click',()=>{dismiss();onConfirm();});
 app.append(dialog);
 if(dialog.showModal)dialog.showModal();
 else dialog.setAttribute('open','');
 cancel.focus({preventScroll:true});
}
function requestGame(){
 if(!game()||game().phase==='result')return beginGame();
 confirmAction('Почати нову гру?','Поточний рахунок обнулиться. Продовжити цю партію вже не вдасться.','Почати заново',beginGame);
}
function requestFinish(){
 confirmAction('Завершити виступ?','Час зупиниться, і суперники зможуть вгадувати слова.','Завершити',finishTimer);
}
function beginGame(){
 unlockAudio();
 const names=state.settings.names.slice(0,state.settings.teamCount).map((n,i)=>n.trim().slice(0,28)||DEFAULT_NAMES[i]);
 if(new Set(names.map(normalizedName)).size!==names.length){setupError('Введіть різні назви всіх команд.');return;}
 const turns=plan(state.settings);
 const roundCount=turns.length/names.length;
 if(!validTotal(roundCount)){setupError('Виберіть хоча б один раунд.');return;}
 if(!WORDS.length){setupError('Не вдалося завантажити словник. Відкрийте гру ще раз із доступом до інтернету.');return;}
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
// Keep a single game entry across turns, with a second one only while timing.
// Chrome can skip entries created inside popstate without a new user gesture.
function performing(){
 return state.view==='game'&&game()?.phase==='timer'&&!game().timer.paused;
}
function trackScreen(){
 if(state.view==='home'||!window.history)return;
 const previous=history.state?.vstavka;
 try{
  if(previous==='running'){
   if(!performing())history.back();
   return;
  }
  if(!previous)history.pushState({vstavka:state.view},'');
  else if(previous!==state.view)history.replaceState({vstavka:state.view},'');
  if(performing())history.pushState({vstavka:'running'},'');
 }catch{} // Some embedded browsers disable same-document history.
}
function goHome(){
 hideWords();suspendTimer();state.view='home';save();render();
 const currentEntry=window.history?.state?.vstavka;
 if(currentEntry==='running')history.go(-2);
 else if(currentEntry)history.back();
}
function pausePerformance(){
 if(!performing())return;
 suspendTimer();save();render();
}
function navigateBack(){
 const cancel=document.getElementById('cancel-action');
 const dropdown=app.querySelector('.dropdown[open]');
 if(cancel){cancel.click();trackScreen();return;}
 if(dropdown){dropdown.open=false;trackScreen();return;}
 if(performing())pausePerformance();
 else if(state.view!=='home')goHome();
}
window.addEventListener('popstate',event=>{
 const target=event.state?.vstavka;
 if(!target){navigateBack();return;}
 if(target==='game'&&performing()){navigateBack();return;}
 if(target==='running'){
  if(state.view==='game'&&game()?.phase==='timer')continueGame();
  else history.back();
  return;
 }
 if(state.view==='home'&&(target==='rules'||target==='setup'||(target==='game'&&game()))){
  state.view=target;render();
 }
});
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
 <h2>Керування однією рукою</h2><p>Проведіть по картці вправо, щоб перейти далі, або вліво, щоб повернутися в меню. Під час виступу свайп вліво чи системна кнопка «Назад» ставить гру на паузу. Повторне «Назад» відкриває меню. Секретні слова відкриваються тільки під час утримання картки, а бали зараховуються кнопкою.</p>
 <h2>Перемога</h2><p>Бали отримують команди, які вгадали секретні слова. Після кожного раунду показується загальний рахунок. Перемагає команда з найбільшою кількістю балів після всіх виступів.</p></article></section>${footer(btn('У головне меню','rules-home','secondary'))}`;}
function gameFooter(label,id){return footer(`${btn(label,id)}${btn('У головне меню','footer-home','secondary')}`,'game-footer');}
function topic(){
 const text=current().topic;
 return `<section class="topic round-topic${text.length>64?' long-topic':''}" data-swipe="${game().phase==='timer'?'end':'ready'}"><h2>${esc(text)}</h2></section>`;
}
function pass(){
 const team=current().team,role=current().mode==='dialogue'?'Двоє гравців беруть телефон.':'Один гравець бере телефон.';
 return `<section class="screen center handoff-screen"><div class="pass-content handoff-card" data-swipe="pass"><span class="eyebrow">${game().roundCount>1?`Раунд ${Math.floor(game().index/game().names.length)+1} із ${game().roundCount} · ${mode().name}`:'Передайте телефон команді'}</span><h1>${name(team)}</h1><p>${role} Інші команди, не підглядайте!</p></div></section>${gameFooter('Телефон передано','pass')}`;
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
function timer(){
 if(game().timer.paused){
  return `<section class="screen center handoff-screen"><div class="pass-content handoff-card" data-swipe="resume">
   <span class="eyebrow">Пауза</span><h1>${name(current().team)}</h1>
   <p>Час зупинено. Коли будете готові, продовжте виступ.</p>
  </div></section>${gameFooter('Продовжити','resume')}`;
 }
 return `<section class="screen round-screen performance-screen">${timerStatus()}${topic()}${secretCard()}</section>${gameFooter('Завершити','end')}`;
}
function guess(){
 const many=opponents().length>1;
 return `<section class="screen center"><div class="pass-content" data-swipe="verify"><h1>Час вгадувати!</h1><p>${many?'Кожна команда суперників окремо записує три слова, які вважає секретними.':'Команда суперників називає три слова, які вважає секретними.'} Не відкривайте картку, доки всі не зафіксують відповіді.</p><div class="panel"><strong>${mode().points} ${mode().points===1?'бал':'бали'} за кожне вгадане слово</strong></div></div></section>${gameFooter('Відповіді готові · Звірити','verify')}`;
}
function scoring(){
 const g=game();return `<section class="screen"><h1>Що вгадали?</h1><p class="muted">Позначте правильні слова окремо для кожної команди суперників.</p><div class="score-groups">${opponents().map(team=>`<section class="score-team team-${team}" aria-label="Відповіді команди ${name(team)}"><div class="row between score-team-heading"><strong><i class="dot"></i>${name(team)}</strong><b id="award-${team}">+${awardFor(team)}</b></div><div class="score-options">${current().words.map((w,i)=>`<label class="score-word"><input type="checkbox" data-check-team="${team}" data-check-word="${i}" ${g.checkedByTeam[team].includes(i)?'checked':''} aria-label="${esc(w)} — ${name(team)}"><span>${esc(w)}</span></label>`).join('')}</div></section>`).join('')}</div></section>${gameFooter('Зарахувати бали','score')}`;
}
function roundResult(){
 const g=game(),round=Math.floor(g.index/g.names.length)+1,ranked=teams().sort((a,b)=>g.scores[b]-g.scores[a]);
 return `<section class="screen center result-screen round-result-screen"><div class="result-heading"><span class="eyebrow">Загальний рахунок</span><h1>Раунд ${round} завершено</h1><p class="muted">Далі — ${MODES[g.rounds[g.index+1].mode].name}</p></div><div class="result-scores" data-swipe="next-round">${ranked.map(i=>`<div class="result-line team-${i}"><strong><i class="dot"></i>${name(i)}</strong><b>${g.scores[i]}</b></div>`).join('')}</div></section>${gameFooter('Почати наступний раунд','next-round')}`;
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
// Leave 24 pixels at either edge for Android/iOS Back. Never swipe the hidden words.
let swipe=null;
function clearSwipe(){
 if(!swipe)return;
 const {card}=swipe;
 card.style.transform='';
 card.classList.remove('dragging','swipe-forward','swipe-back');
 swipe=null;
}
app.addEventListener('pointerdown',event=>{
 if(swipe){clearSwipe();return;}
 const card=event.target.closest('[data-swipe]');
 if(!card||event.button!==0||!event.isPrimary||activeReveal||app.querySelector('.confirm-dialog'))return;
 if(event.clientX<24||event.clientX>window.innerWidth-24)return;
 swipe={card,id:event.pointerId,x:event.clientX,y:event.clientY};
 try{card.setPointerCapture(event.pointerId);}catch{}
});
app.addEventListener('pointermove',event=>{
 if(!swipe||swipe.id!==event.pointerId)return;
 const {card,x,y}=swipe,dx=event.clientX-x,dy=event.clientY-y;
 if(Math.abs(dy)>12&&Math.abs(dy)>=Math.abs(dx)){clearSwipe();return;}
 if(Math.abs(dx)<12&&!card.classList.contains('dragging'))return;
 const shift=Math.max(-60,Math.min(60,dx*.55));
 card.classList.add('dragging');
 card.style.transform=`translateX(${shift}px) rotate(${shift/18}deg)`;
 card.classList.toggle('swipe-forward',dx>65);
 card.classList.toggle('swipe-back',dx< -65);
});
app.addEventListener('pointerup',event=>{
 if(!swipe||swipe.id!==event.pointerId)return;
 const {card,x,y}=swipe,dx=event.clientX-x,dy=event.clientY-y;
 clearSwipe();
 if(Math.abs(dx)<=65||Math.abs(dx)<=Math.abs(dy)||activeReveal||app.querySelector('.confirm-dialog'))return;
 if(dx>0)document.getElementById(card.dataset.swipe)?.click();
 else navigateBack();
});
app.addEventListener('pointercancel',clearSwipe);
app.addEventListener('lostpointercapture',clearSwipe);
window.addEventListener('blur',clearSwipe);

function render(){
 clearSwipe();
 trackScreen();
 app.classList.toggle('game-view',state.view==='game');
 hideWords();
 if(state.view==='home'){
  app.innerHTML=home();bind('continue',continueGame);bind('new-game',requestGame);bind('settings',openSetup);bind('rules',openRules);
  bind('install',async()=>{if(installEvent){try{await installEvent.prompt();}catch{}installEvent=null;render();}});return;
 }
 if(state.view==='setup'){
  app.innerHTML=setup();bind('home',goHome);bind('save',()=>{const names=state.settings.names.slice(0,state.settings.teamCount).map((n,i)=>n.trim().slice(0,28)||DEFAULT_NAMES[i]);if(new Set(names.map(normalizedName)).size!==names.length){setupError('Введіть різні назви всіх команд.');return;}names.forEach((n,i)=>state.settings.names[i]=n);goHome();});bind('begin',requestGame);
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
 bind('pass',()=>phase('peek'));bindCard();bind('ready',startTimer);bind('resume',continueGame);bind('end',requestFinish);bind('verify',()=>phase('score'));bind('score',submitScore);bind('next-round',startNextRound);
 document.querySelectorAll('[data-check-team]').forEach(el=>el.addEventListener('change',()=>setChecked(Number(el.dataset.checkTeam),Number(el.dataset.checkWord),el.checked)));
 bind('new-game',openSetup);
}
function backgroundGame(){
 clearSwipe();hideWords();pausePerformance();
}
window.addEventListener('blur',hideWords);
document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundGame();else tick();});
window.addEventListener('pagehide',backgroundGame);

// iOS може ігнорувати maximum-scale. Звичайне прокручування одним пальцем залишаємо.
function preventZoom(event){if(event.cancelable)event.preventDefault();}
document.addEventListener('gesturestart',preventZoom,{passive:false});
document.addEventListener('touchmove',event=>{if(event.touches.length>1)preventZoom(event);},{passive:false});
document.addEventListener('wheel',event=>{if(event.ctrlKey)preventZoom(event);},{passive:false});
window.addEventListener('pointerdown',unlockAudio,{passive:true});window.addEventListener('keydown',unlockAudio);
document.addEventListener('click',e=>{document.querySelectorAll('.dropdown[open]').forEach(d=>{if(!d.contains(e.target))d.open=false;});});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.dropdown[open]').forEach(d=>{d.open=false;d.querySelector('summary')?.focus();});}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;const b=document.querySelector('#install');if(b)b.hidden=false;});window.addEventListener('appinstalled',()=>{installEvent=null;const b=document.querySelector('#install');if(b)b.hidden=true;});
if(location.protocol==='https:'||location.protocol==='http:'){
 window.addEventListener('load',async()=>{
  try{
   const worker=navigator.serviceWorker;
   if(!worker)return;
   if(worker.controller)worker.addEventListener('controllerchange',()=>{
    if(state.view==='home'&&!app.querySelector('.confirm-dialog'))location.reload();
   },{once:true});
   await worker.register('./sw.js',{updateViaCache:'none'});
  }catch(error){console.warn('Офлайн-кеш недоступний:',error);}
 });
}
restore();
render();
tick();
setInterval(tick,150);
