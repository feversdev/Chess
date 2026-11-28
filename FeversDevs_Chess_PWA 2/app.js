import { Chess } from "/vendor/chess.js";

const $ = id => document.getElementById(id);
const pieces = {p:"♟",r:"♜",n:"♞",b:"♝",q:"♛",k:"♚"};
let chess = new Chess(), selected = null, legal = [], flipped = false, started = false, botBusy = false;
let stats = JSON.parse(localStorage.getItem("fd_stats") || '{"wins":0,"losses":0,"draws":0,"elo":1200}');
const profile = JSON.parse(localStorage.getItem("fd_profile") || '{"name":"FeversDevs","avatar":""}');
$("nickname").value = profile.name || "FeversDevs";
if(profile.avatar) $("avatar").src = profile.avatar;
function save(){localStorage.setItem("fd_stats",JSON.stringify(stats));localStorage.setItem("fd_profile",JSON.stringify({name:$("nickname").value.trim()||"FeversDevs",avatar:profile.avatar}));}
function updateStats(){$("elo").textContent=stats.elo;$("wins").textContent=stats.wins;$("losses").textContent=stats.losses;$("draws").textContent=stats.draws;}
function render(){
  const board = chess.board(); $("board").innerHTML="";
  const rows = [...Array(8).keys()], cols=[...Array(8).keys()];
  if(flipped){rows.reverse();cols.reverse();}
  for(const r of rows) for(const c of cols){
    const sq=(String.fromCharCode(97+c)+(8-r)), p=board[r][c], el=document.createElement("button");
    el.className="sq "+((r+c)%2?"dark":"light");el.dataset.square=sq;el.setAttribute("role","gridcell");
    if(selected===sq)el.classList.add("selected");
    if(legal.some(m=>m.to===sq))el.classList.add(p?"capture":"target");
    if(p){const span=document.createElement("span");span.className="piece "+(p.color==="w"?"white":"black");span.textContent=pieces[p.type];el.append(span);}
    el.addEventListener("click",()=>tap(sq));$("board").append(el);
  }
  $("undo").disabled=!started||chess.history().length<1||botBusy;
  $("resign").disabled=!started||chess.isGameOver()||botBusy;
}
function say(t){$("status").textContent=t;}
function tap(sq){
 if(!started||botBusy||chess.turn()!==$("side").value)return;
 const piece=chess.get(sq);
 if(selected && legal.some(m=>m.to===sq)){
   try{chess.move({from:selected,to:sq,promotion:"q"});selected=null;legal=[];afterPlayer();}catch(e){selected=null;legal=[];render();}return;
 }
 if(piece&&piece.color===$("side").value){selected=sq;legal=chess.moves({square:sq,verbose:true});}
 else{selected=null;legal=[];}
 render();
}
function afterPlayer(){render();if(finishIfOver())return;$("turnText").textContent="Ход соперника";setTimeout(botMove,260);}
function value(type){return ({p:100,n:320,b:330,r:500,q:900,k:20000})[type]||0;}
function botMove(){
 if(!started||chess.isGameOver())return;botBusy=true;render();
 const level=$("bot").value, moves=chess.moves({verbose:true});
 let chosen;
 if(level==="rookie") chosen=moves[Math.floor(Math.random()*moves.length)];
 else{
   const scored=moves.map(m=>{
     let score=(m.captured?value(m.captured)*0.8:0)+(m.promotion?800:0)+(Math.random()*(level==="club"?100:level==="pro"?35:10));
     return {m,score};
   }).sort((a,b)=>b.score-a.score);
   const pool=level==="club"?scored.slice(0,Math.min(5,scored.length)):level==="pro"?scored.slice(0,2):scored.slice(0,1);
   chosen=pool[Math.floor(Math.random()*pool.length)].m;
 }
 if(chosen)chess.move({from:chosen.from,to:chosen.to,promotion:"q"});
 botBusy=false;render();finishIfOver();$("turnText").textContent="Твой ход";
}
function finishIfOver(){
 if(!chess.isGameOver())return false;
 let side=$("side").value;
 if(chess.isCheckmate()){
   const won=chess.turn()!==side;
   if(won){stats.wins++;stats.elo+=12;say("Мат! Ты победил. Отличная партия!");}
   else{stats.losses++;stats.elo=Math.max(100,stats.elo-10);say("Мат. В этот раз бот оказался сильнее.");}
 }else{stats.draws++;stats.elo+=2;say("Ничья! Хорошая борьба.");}
 save();updateStats();$("turnText").textContent="Партия завершена";render();return true;
}
function start(){
 chess=new Chess();selected=null;legal=[];flipped=$("side").value==="b";started=true;botBusy=false;
 $("opponent").textContent=$("bot").selectedOptions[0].text+" · бот";
 $("turnText").textContent=$("side").value==="w"?"Твой ход":"Ход соперника";
 say("Партия началась. Удачи!");
 render();if($("side").value==="b")setTimeout(botMove,350);
}
$("newGame").addEventListener("click",start);
$("flip").addEventListener("click",()=>{flipped=!flipped;render();});
$("undo").addEventListener("click",()=>{if(!chess.history().length||botBusy)return;chess.undo();if(chess.history().length)chess.undo();selected=null;legal=[];render();say("Последние ходы отменены.");});
$("resign").addEventListener("click",()=>{if(!started||chess.isGameOver())return;stats.losses++;stats.elo=Math.max(100,stats.elo-10);save();updateStats();started=false;say("Ты завершил партию сдачей.");render();});
$("nickname").addEventListener("change",save);
$("avatarInput").addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{profile.avatar=reader.result;$("avatar").src=profile.avatar;save();};reader.readAsDataURL(f);});
updateStats();render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));