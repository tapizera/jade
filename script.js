(function(){
var $=function(i){return document.getElementById(i)};
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
/* configuração pessoal (fica só no navegador) */
function sx(x,m){return typeof x==="string"?x.slice(0,m):""}
function ux(x){x=sx(x,500);return /^https:\/\//i.test(x)?x:""}
function clean(c){c=c||{};return{name:sx(c.name,40),
  drawers:(Array.isArray(c.drawers)?c.drawers:[]).slice(0,12).map(function(d){d=d||{};return{e:sx(d.e,8),n:sx(d.n,40),d:sx(d.d,60),u:ux(d.u)}}),
  apps:(Array.isArray(c.apps)?c.apps:[]).slice(0,20).map(function(a){a=a||{};return{f:sx(a.f,50),a:sx(a.a,50),u:ux(a.u)}}),
  out:sx(c.out,300)}}
var DEF={name:"",drawers:[{e:"📥",n:"Entrada",d:"Captura rápida",u:""},{e:"📚",n:"Estudos",d:"Cursos e anotações",u:""},{e:"🧠",n:"Ideias",d:"Princípios e reflexões",u:""},{e:"⚙️",n:"Sistema",d:"Regras e apps",u:""}],
  apps:[{f:"📅 Prazos",a:"🗓️ Agenda"},{f:"⏰ Hábitos",a:"📱 App de hábitos"},{f:"🛎️ Lembretes",a:"🔔 App de lembretes"},{f:"📝 Notas",a:"📝 App de notas"}],out:""};
var CFG=clean(load("jade.cfg",null)||DEF);
var BG_J=load("jade.bg","");if(typeof BG_J!=="string"||BG_J.indexOf("data:image/")!==0)BG_J="";
var BG_S=load("safira.bg","");if(typeof BG_S!=="string"||BG_S.indexOf("data:image/")!==0)BG_S="";
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* tema */
var root=document.documentElement;
function setTheme(t){root.setAttribute("data-theme",t);var h1=document.querySelector(".brand h1");if(h1)h1.textContent=t==="jade"?"Jade":"Safira";var th=$("theme");if(th)th.innerHTML=t==="jade"?'🫧 <span class="lt">Safira</span>':'🌲 <span class="lt">Jade</span>';var bi=$("b-theme");if(bi&&bi.querySelector("i"))bi.querySelector("i").textContent=t==="jade"?"🫧":"🌲";save("jv.theme2",t);applyBg()}
setTheme(load("jv.theme2","jade")==="safira"?"safira":"jade");
function toggleTheme(){var nx=root.getAttribute("data-theme")==="jade"?"safira":"jade";setTheme(nx);sfx(nx);buildSettings()}
if($("theme"))$("theme").onclick=toggleTheme;
if($("b-theme"))$("b-theme").onclick=toggleTheme;
var brEl=document.querySelector(".brand");if(brEl)brEl.onclick=function(){if(!matchMedia("(max-width:699px)").matches)toggleTheme()};

/* barra de navegação (celular): uma config só */
var NAV_DEF={m:"pill",txt:false,hud:"bar",op:50,blur:10,s:30,h:66};
var NAV=Object.assign({},NAV_DEF,load("jv.nav2",{}));
/* sistema de XP */
var XP=load("jv.xp",{t:0});if(!XP||typeof XP.t!=="number")XP={t:0};
var XP_DEF={tar:10,sub:5,hab:15,habW:50,tm:1,tmOn:true};
var XPC=Object.assign({},XP_DEF,load("jv.xpc",{}));
function xpcSave(){save("jv.xpc",XPC)}

/* === MOTOR CENTRAL DE EFEITOS SONOROS (SFX) === */
var SFX_ON=load("jv.sfx",true)!==false,SFX_POOL={},SFX_IDX={};
var SFX_VAR={
  tarefa: 3  // <- toca tarefa1 -> tarefa2 -> tarefa3 em loop!
};

var SFX_WAV={ajustes:1,cap_afflemdes:1,deletar:1,editar:1,entrar:1,jade:1,levelup:1,mes_passar:1,roleta_win:1,safira:1,sair:1,sfx_off:1,sfx_on:1};

function sfx(nome,force){
  if(!SFX_ON&&!force)return;
  var qtd=SFX_VAR[nome]||1,chave=nome;
  if(qtd>1){
    var n=(SFX_IDX[nome]||0)+1;
    if(n>qtd)n=1;
    SFX_IDX[nome]=n;
    chave=nome+n;
  }
  try{
    var a=SFX_POOL[chave];
    if(a){a.currentTime=0;a.volume=0.65;a.play().catch(function(){});return}
    var ext=SFX_WAV[chave]?".wav":".mp3";
    a=new Audio("sons/"+chave+ext);
    a.volume=0.65;
    SFX_POOL[chave]=a;
    a.play().catch(function(){});
  }catch(e){}
}

function xpInfo(){var t=Math.max(0,Math.floor(XP.t)),lv=1,need=100;while(t>=need){t-=need;lv++;need=lv*100}return{lv:lv,cur:t,need:need,pct:Math.round(t/need*100)}}

var XPH=load("jv.xph",[]);if(!Array.isArray(XPH))XPH=[];

function xpHistOpen(){
  var all=[],seen={},yr=new Date().getFullYear();
  function pushUniq(key,p,m,at,ord){
    if(!p||p<=0||seen[key])return;
    seen[key]=true;
    all.push({p:p,m:String(m||"XP").slice(0,80),at:at||"Anteriores",ord:ord||0});
  }
  function parseOrd(at){
    var m=/^(\d{2})\/(\d{2})(?:\s+(\d{2}):(\d{2}))?/.exec(String(at||""));
    if(!m)return 0;
    return new Date(yr,+m[2]-1,+m[1],+(m[3]||0),+(m[4]||0)).getTime();
  }
  function fmtXPLbl(m){
    var s=String(m||"XP");
    if(/^Tarefa:\s*/i.test(s))return "✅ "+s.replace(/^Tarefa:\s*/i,"");
    if(/^Subitem:\s*/i.test(s))return "☑️ "+s.replace(/^Subitem:\s*/i,"");
    if(/^Hábito 100% semana:\s*/i.test(s)){
      var nm=s.replace(/^Hábito 100% semana:\s*/i,"");
      var hb=(typeof HB!=="undefined"&&HB&&HB.h||[]).find(function(x){return x.n===nm});
      return "🏆 "+(hb&&hb.e?hb.e+" ":"")+nm+" (100% semana)";
    }
    if(/^Hábito:\s*/i.test(s)){
      var nm2=s.replace(/^Hábito:\s*/i,"");
      var hb2=(typeof HB!=="undefined"&&HB&&HB.h||[]).find(function(x){return x.n===nm2});
      return "📅 "+(hb2&&hb2.e?hb2.e+" ":"")+nm2;
    }
    return s;
  }
  XPH.forEach(function(x,idx){
    if(!x||x.p<=0||/^Desmarcou/i.test(x.m||""))return;
    if(x.m==="Tarefa: última vez q fiz cada coisa, n sei como implementar isso aq no jade")return;
    var lbl=fmtXPLbl(x.m);
    pushUniq(lbl+"|"+x.at,x.p,lbl,x.at,parseOrd(x.at)-(idx*0.001));
  });
  (lists||[]).forEach(function(l,li){
    (l.i||[]).forEach(function(it,ii){
      if(it.d){
        var lbl="✅ "+it.t;
        var pt=it.xpGot!==undefined?it.xpGot:(it.xp!==undefined?it.xp:XPC.tar);
        var at=it.doneAt?it.doneAt.replace(" · "," "):"Anteriores";
        pushUniq(lbl+"|"+at,pt,lbl,at,parseOrd(at)-(li*100+ii)*0.0001);
      }
      (it.s||[]).forEach(function(y,si){
        if(y.d){
          var slbl="☑️ "+y.t;
          var spt=y.xpGot!==undefined?y.xpGot:XPC.sub;
          var sat=it.doneAt?it.doneAt.replace(" · "," "):"Anteriores";
          pushUniq(slbl+"|"+sat,spt,slbl,sat,parseOrd(sat)-(li*100+ii*10+si)*0.0001);
        }
      });
    });
  });
  if(typeof HB!=="undefined"&&HB&&HB.log){
    var wks={};
    Object.keys(HB.log).sort().forEach(function(dk){
      var dt=dk.slice(8,10)+"/"+dk.slice(5,7);
      var ord=new Date(dk+"T12:00:00").getTime();
      (HB.h||[]).forEach(function(h){
        var v=HB.log[dk][h.id];
        if(!v||v==="p")return;
        var pts=hCalcXP(h,v);
        if(pts>0){
          var hlbl="📅 "+(h.e?h.e+" ":"")+h.n;
          pushUniq(hlbl+"|"+dt,pts,hlbl,dt,ord);
        }
        var dObj=new Date(dk+"T12:00:00"),mObj=new Date(dObj);
        mObj.setDate(mObj.getDate()-((mObj.getDay()+6)%7));
        var wkKey=h.id+"|"+hKey(mObj);
        if(!wks[wkKey]&&hWeekFull(h,dk)){
          wks[wkKey]=true;
          var wlbl="🏆 "+(h.e?h.e+" ":"")+h.n+" (100% semana)";
          pushUniq(wlbl+"|"+dt,XPC.habW,wlbl,dt,ord+1);
        }
      });
    });
  }
  all.sort(function(a,b){return b.ord-a.ord});
  XPH=all.map(function(x){return{p:x.p,m:x.m,at:x.at}});
  save("jv.xph",XPH);
  var o=mk("div","ov"),bx=mk("div","rbox hq-box"),xb=mk("button","hx","✕"),i=xpInfo();bx.id="xph-box";o.appendChild(bx);
  sfx("xp_abrir");
  o._close=function(){if(o.parentNode){sfx("xp_fechar");o.remove()}};
  o._hxHooked=true;
  o.onclick=function(e){if(e.target===o)o._close()};
  document.body.appendChild(o);
  xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o._close()};bx.appendChild(xb);
  bx.appendChild(mk("div","hbig","🔮"));
  bx.appendChild(mk("b","hnm","Nível "+i.lv+" · "+XP.t+" XP total"));
  bx.appendChild(mk("small","note",i.cur+"/"+i.need+" XP para o próximo nível"));
  var ul=mk("ul");ul.style.cssText="width:100%;text-align:left";
  if(!all.length)bx.appendChild(mk("p","note","Nenhum registro de XP ainda."));
  var groups={},gOrder=[];
  all.forEach(function(it){
    var pts=String(it.at||"").split(" "),dt=pts[0]||"Anteriores",hm=pts[1]||"";
    if(!groups[dt]){groups[dt]=[];gOrder.push(dt)}
    groups[dt].push({m:it.m,p:it.p,hm:hm});
  });
  gOrder.forEach(function(dt){
    var tot=groups[dt].reduce(function(s,it){return s+it.p},0);
    var hd=mk("li","xph-day"),items=[];
    hd.appendChild(mk("span","",dt));
    hd.appendChild(mk("b","","+"+tot+" XP"));
    hd.onclick=function(){
      var hide=!hd.classList.toggle("shut");
      sfx(hide?"lista_abrir":"lista_fechar");
      items.forEach(function(el){el.hidden=!hide});
    };
    ul.appendChild(hd);
    groups[dt].forEach(function(it){
      var li=mk("li","it");
      li.appendChild(mk("span","",it.m));
      var r=mk("div","xph-r");
      if(it.hm)r.appendChild(mk("small","",it.hm));
      r.appendChild(mk("b","","(+"+it.p+" XP)"));
      li.appendChild(r);ul.appendChild(li);
      items.push(li);
    });
  });
  bx.appendChild(ul);
}

function xpRender(){
  var cr=document.querySelector(".hero .core");if(!cr)return;
  var box=$("xphud");
  if(!box){
    box=mk("div","xphud");box.id="xphud";
    box.innerHTML='<div class="xptop"><span id="xplv"></span><span id="xpnum"></span></div><div class="xptrack"><div class="xpfill" id="xpbar"></div></div>';
    box.onclick=function(e){e.stopPropagation();xpHistOpen()};
    cr.appendChild(box);
  }
  var i=xpInfo();
  $("xplv").textContent="🔮 Nível "+i.lv;
  $("xpnum").textContent=i.cur+"/"+i.need+" XP";
  $("xpbar").style.width=i.pct+"%";
}

function xpToast(txt){
  var el=mk("div","",txt);
  el.style.cssText="position:fixed;top:24px;left:50%;transform:translateX(-50%);background:var(--card,#10261b);color:var(--ink,#fff);border:2px solid var(--acc,#4cc07a);padding:12px 24px;border-radius:999px;font-weight:800;font-size:20px;letter-spacing:.3px;white-space:nowrap;z-index:9999;pointer-events:none;box-shadow:0 10px 28px rgba(0,0,0,.55);transition:opacity .25s,transform .25s";
  document.body.appendChild(el);
  setTimeout(function(){el.style.opacity="0";el.style.transform="translate(-50%,-12px)"},1100);
  setTimeout(function(){el.remove()},1400);
}

function addXP(pts,som,mot){
  if(!pts)return;
  var prevLv=xpInfo().lv;
  XP.t=Math.max(0,XP.t+pts);save("jv.xp",XP);
  if(pts>0){
    var nw=new Date(),dt=("0"+nw.getDate()).slice(-2)+"/"+("0"+(nw.getMonth()+1)).slice(-2)+" "+("0"+nw.getHours()).slice(-2)+":"+("0"+nw.getMinutes()).slice(-2);
    XPH.unshift({p:pts,m:(mot||"XP").slice(0,80),at:dt});
    XPH=XPH.slice(0,150);save("jv.xph",XPH);
  }else if(mot){
    var alvo=mot.replace(/^Desmarcou( subitem)?:\s*/i,"");
    var idx=XPH.findIndex(function(x){return x.m&&x.m.indexOf(alvo)>-1});
    if(idx>-1){XPH.splice(idx,1);save("jv.xph",XPH)}
  }
  xpRender();
  if(pts>0){
    var up=xpInfo().lv>prevLv;
    xpToast("+"+pts+" XP"+(up?" · 🔮 Nível "+xpInfo().lv+"!":""));
    if(up)sfx("levelup");
    else if(som)sfx(som);
  }
}

function applyNav(){var r=root.style;root.setAttribute("data-nav",NAV.m);root.setAttribute("data-txt",NAV.txt?"1":"0");root.setAttribute("data-hud",NAV.hud==="ring"?"ring":"bar");r.setProperty("--nav-op",NAV.op+"%");r.setProperty("--nav-blur",NAV.blur+"px");r.setProperty("--nav-icon",NAV.s+"px");r.setProperty("--nav-h",NAV.h+"px");save("jv.nav2",NAV)}
applyNav();
(function(){
  var cr=document.querySelector(".hero .core");
  if(cr)cr.onclick=function(){
    NAV.hud=NAV.hud==="ring"?"bar":"ring";
    applyNav();
    sfx("anel");
    if($("v-ajustes")&&!$("v-ajustes").hidden)buildSettings();
  };
})();

/* abas */ 
function on(id,fn){var e=$(id);if(e)e.onclick=fn}
var VIEWS=["painel","ajustes","foco","relaxar","cartas","habitos","diario","ocarina","metas"];
addEventListener("hashchange",function(){if(location.hash==="#metas")metaViewRender()});
var hdEl=document.querySelector("header");
if(hdEl)hdEl.addEventListener("click",function(e){if(location.hash==="#metas"&&!e.target.closest(".brand,.right"))toPainel()});
addEventListener("keydown",function(e){if(e.key==="Escape"&&location.hash==="#metas"&&!document.querySelector(".ov"))toPainel()});
function view(){var h=location.hash.slice(1);if(VIEWS.indexOf(h)<0)h="painel";
  VIEWS.forEach(function(v){var s=$("v-"+v);if(s)s.hidden=v!==h;var t=$("t-"+v);if(t)t.setAttribute("aria-selected",String(v===h));var b=$("b-"+v);if(b)b.setAttribute("aria-selected",String(v===h))});
  VIEWS.forEach(function(v){document.body.classList.toggle("v-"+v,v===h||(v==="foco"&&h==="cartas"))});
  on("exit",toPainel)}

VIEWS.forEach(function(v){
  var fn=function(){
    location.hash=v;
    if(v==="foco"||v==="relaxar"||v==="cartas")sfx("entrar");
    else sfx(v);
  };
  var t=$("t-"+v);if(t)t.onclick=fn;
  var b=$("b-"+v);if(b)b.onclick=fn;
});
document.querySelectorAll('#v-painel .side .timer').forEach(function(el){
  el.addEventListener("click",function(){sfx("entrar")});
});
  
["t-painel","b-painel"].forEach(function(id){var e=$(id),f=e&&e.onclick;if(e)e.onclick=function(){f();scrollTo({top:0,behavior:"smooth"})}});
function toPainel(){
  var h=location.hash.slice(1);
  if(h==="foco"||h==="relaxar"||h==="cartas")sfx("sair");
  else sfx("painel");
  location.hash="painel";
}


// $("exit").onclick=toPainel;
$("fback").onclick=toPainel;
$("b-exit").onclick=toPainel;
$("b-back").onclick=toPainel;
addEventListener("keydown",function(e){if(e.key==="Escape"&&(location.hash==="#relaxar"||location.hash==="#foco"))toPainel()});
addEventListener("hashchange",view);view();

/* relógio */ /*
function tick(){
  var d=new Date(),h=d.getHours();
  $("clk").textContent=d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
  $("dt").textContent=d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
  $("greet").textContent=(h<5?"Boa madrugada":h<12?"Bom dia":h<18?"Boa tarde":"Boa noite")+(CFG.name?", "+CFG.name:"")}
tick();setInterval(tick,20000); 
*/

/* relógio */
function tick(){
  var d=new Date(),h=d.getHours();
  $("clk").textContent=d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
  if(matchMedia("(max-width:699px)").matches){
    var wd=d.toLocaleDateString("pt-BR",{weekday:"short"}).replace(".",""),mo=d.toLocaleDateString("pt-BR",{month:"short"}).replace(".","");
    $("dt").textContent=wd+", "+d.getDate()+" "+mo}
  else $("dt").textContent=d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
  $("greet").textContent=(h<5?"Boa madrugada":h<12?"Bom dia":h<18?"Boa tarde":"Boa noite")+(CFG.name?", "+CFG.name:"")}
tick();setInterval(tick,20000);addEventListener("resize",tick);

/* frases com glitch */
var Q=[
["O descanso só é prazeroso quando ele é o resultado do dever cumprido","Matheus Menucci"],
["Disciplina é regra, não sentimento",""],
["Pra quebrar a inércia, aja sem pensar",""],
["Nada começa perfeito, começa rabiscando",""],
["Aceita a bagunça e elimina fazendo!",""],
["Foco = consequência da falta de distrações",""],
["Não foque na ferramenta, foque no objetivo",""],
["Descansar é um pedaço essencial da produtividade",""],
["Analise oq já funcionou e replique",""],
["Tudo oq vc quer está do outro lado do medo",""],
["Não precisa ser perfeito, basta ser feito",""],
["Quer? Só começa",""],
["Foque no agora, aja agora, o momento perfeito… é agora!","Mark Tillbury"],
["Vai passar, tá passando, e já passou",""],
["A vida é simples",""],
["Seja quem você precisava quando era mais jovem",""],
["Você já sobreviveu a dias piores, siga",""],
["Não espere a chuva passar, aprenda a dançar encharcado",""],
["A vida é uma jornada, não uma corrida",""],
["Seus erros são degraus necessários para melhorar",""],
["Posso não ter chegado lá ainda, mas estou mais perto do que estava ontem",""],
["Descartar é mais fácil do que coletar",""],
["Estudar é saber o quanto eu sei sobre algo","LumberGeek"],
["Produza algo para alguém, assim vc se esforça para garantir o conhecimento","Corre de PhD"],
["Todo mundo quer o topo, mas ninguém quer escalar até lá",""],
["Transforme a dificuldade em diversão",""],
["Os programadores de amanhã são os magos do futuro","Gabe Newell"]
];
var Q_DEF=Q.slice();
var Q_USR=load("jv.quotes",[]);
if(!Array.isArray(Q_USR))Q_USR=[];
Q_USR=Q_USR.filter(function(x){return Array.isArray(x)&&typeof x[0]==="string"&&x[0].trim()}).map(function(x){return[sx(x[0].trim(),240),sx(String(x[1]||"").trim(),80)]});
function qAll(){return Q_DEF.concat(Q_USR)}
function qSave(){save("jv.quotes",Q_USR)}
var SHOW_Q=load("jv.quote",true)!==false;
function applyQuote(){var bx=$("qt")&&$("qt").parentNode;if(bx)bx.hidden=!SHOW_Q}
var qi=-1;
function setQ(i){var all=qAll();if(!all.length)return;if(i>=all.length)i=0;$("qt").textContent="“"+all[i][0]+"”";$("qa").textContent=all[i][1]?"— "+all[i][1]:""}
function nextQ(){
  var all=qAll();
  if(!SHOW_Q||!all.length)return;
  var n;do{n=Math.floor(Math.random()*all.length)}while(n===qi&&all.length>1);qi=n;
  var box=$("qt").parentNode;
  if(reduce){setQ(n);return}
  box.classList.remove("gl");void box.offsetWidth;box.classList.add("gl");
  setTimeout(function(){setQ(n)},280);
  setTimeout(function(){box.classList.remove("gl")},700)}
applyQuote();nextQ();setInterval(nextQ,18000);$("qt").onclick=function(){sfx("glitch");nextQ()};


/* listas (cópia do Notion, 15/11) */
var SEED=[
{n:"🧠 Decisões e perguntas",i:[]},{n:"📥 Inbox",i:[]},{n:"🔍 Pesquisar",i:[]},{n:"🎞️ Assistir",i:[]},{n:"💵 Dinheiro",i:[]},{n:"❔ Curiosidade e outros",i:[]}
];
var lists=load("jv.lists3",null);
if(!lists){lists=SEED.map(function(l){return{n:l.n,i:l.i.map(function(x){return{t:x[0],d:!!x[1]}})}})}
var openIdx=[0];
var editing=false;
var hideDone=load("jv.hidedone",false)===true;
var showDoneAt=load("jv.doneat",true)===true;
function applyHideDone(){
  var b=$("lists");if(b)b.classList.toggle("hide-done",hideDone);
}


function ib(t,fn){var b=document.createElement("button");b.type="button";b.className="x";b.textContent=t;b.onclick=fn;return b}
function commit(){if(!save("jv.lists3",lists))alert("Sem espaço no navegador! Remova ou diminua o fundo em Ajustes.");render()}

/* troquei a função render pra subitens e link */

/*function units(l){var u=0,d=0;l.i.forEach(function(it){if(it.s&&it.s.length){u+=it.s.length;d+=it.s.filter(function(y){return y.d}).length}else{u++;if(it.d)d++}});return[u,d]}*/

function units(l){var a=l.i.filter(function(x){return !x.skip});return[a.length,a.filter(function(x){return x.d}).length]}

function render(){
  var sel=$("sel"),cur=sel.value||"0";sel.textContent="";
  lists.forEach(function(l,k){var o=document.createElement("option");o.value=k;o.textContent=l.n;sel.appendChild(o)});
  sel.value=cur<lists.length?cur:"0";
  var box=$("lists");box.textContent="";var total=0,done=0;
  if(!lists.length){
    var emL=mk("div","hvazio jvazio");
    emL.appendChild(mk("b","","+ Nova lista"));
    emL.onclick=function(){lists.push({n:"📥 Nova lista",i:[]});openIdx=[0];commit();if(!edL)togL()};
    box.appendChild(emL);
  }
  lists.forEach(function(l,k){
    var d=document.createElement("details");d.className="lst";d.open=openIdx.indexOf(k)>-1;
    var u=units(l),dn=u[1],tl=u[0];total+=tl;done+=dn;
    if(l.i.length&&l.i.every(function(x){return x.d||x.skip}))d.classList.add("all-done");
    var s=document.createElement("summary");
    var a=document.createElement("span");a.textContent=l.n;
    var c=document.createElement("span");c.className="cnt";

    var pc=tl?Math.round(dn/tl*100):0;
    var c1=document.createElement("span");c1.textContent=dn+"/"+tl;
    var pb=document.createElement("span");pb.className="pb";var pf=document.createElement("i");pf.style.width=pc+"%";pb.appendChild(pf);
    var c2=document.createElement("span");c2.textContent=tl?pc+"%":"";
    c.appendChild(c1);c.appendChild(pb);c.appendChild(c2);

    s.appendChild(a);s.appendChild(c);d.appendChild(s);
    s.onclick=function(){var abrindo=!d.open,p=openIdx.indexOf(k);if(abrindo&&p<0)openIdx.push(k);if(!abrindo&&p>-1)openIdx.splice(p,1);sfx(abrindo?"lista_abrir":"lista_fechar")};
                                  
    var ul=document.createElement("ul");
    l.i.forEach(function(it,n){
      var li=document.createElement("li");li.className="it"+(it.d?" done":"")+(it.skip?" skip":"");
      var cb=document.createElement("input");cb.type="checkbox";cb.checked=it.d;
      
      var t=document.createElement("span");t.textContent=it.t;
      li.appendChild(cb);li.appendChild(t);
      if(showDoneAt&&it.d&&it.doneAt){var da=document.createElement("small");da.className="done-at";da.textContent="✓ "+it.doneAt;li.appendChild(da)}
      cb.onchange=function(){
        if(cb.checked&&!it.d){var pt=it.xp!==undefined?it.xp:XPC.tar;it.xpGot=pt;addXP(pt,"tarefa","Tarefa: "+it.t);var nw=new Date();it.doneAt=("0"+nw.getDate()).slice(-2)+"/"+("0"+(nw.getMonth()+1)).slice(-2)+" · "+("0"+nw.getHours()).slice(-2)+":"+("0"+nw.getMinutes()).slice(-2)}
        if(!cb.checked&&it.d){addXP(-(it.xpGot!==undefined?it.xpGot:XPC.tar),"","Desmarcou: "+it.t);delete it.xpGot;delete it.doneAt}
        it.d=cb.checked;if(it.s)it.s.forEach(function(y){if(!y.skip)y.d=cb.checked});commit()};
      if(it.s&&it.s.length){
        if(it.so===false)li.classList.add("sub-fold");
        var bg=document.createElement("small");bg.className="sc";
        bg.textContent=(it.so===false?"▸ ":"▾ ")+it.s.filter(function(y){return y.d}).length+"/"+it.s.length;
        bg.onclick=function(){it.so=it.so===false;sfx(it.so?"lista_abrir":"lista_fechar");commit()};
        li.appendChild(bg);
      }
      var mb=ib("⋯",function(){amOpen(l,it,n)});mb.setAttribute("aria-label","Mais opções");li.appendChild(mb);
      if(it.desc){var ds=document.createElement("div");ds.className="dsc";ds.textContent=it.desc;li.appendChild(ds)}
      if(it.link){var la=mk("a","lk","🔗 "+it.link.replace(/^https:\/\//,"").slice(0,45));la.href=it.link;la.target="_blank";la.rel="noopener";li.appendChild(la)}
      if(it.img){var im=mk("img","tim");im.src=it.img;im.alt="Anexo";im.onclick=function(){imgView(it.img)};li.appendChild(im)}
      if(it.s&&it.s.length){
        var sl=document.createElement("ul");sl.className="sub";
        it.s.forEach(function(y,m){
          var sb=document.createElement("li");sb.className="sb"+(y.d?" done":"")+(y.skip?" skip":"");
          var c2=document.createElement("input");c2.type="checkbox";c2.checked=y.d;
          c2.onchange=function(){
            if(c2.checked)delete y.skip;
            if(c2.checked&&!y.d){y.xpGot=XPC.sub;addXP(y.xpGot,"tarefa","Subitem: "+y.t)}
            if(!c2.checked&&y.d){addXP(-(y.xpGot!==undefined?y.xpGot:XPC.sub),"","Desmarcou subitem: "+y.t);delete y.xpGot}
            y.d=c2.checked;var act=it.s.filter(function(z){return !z.skip});it.d=act.length>0&&act.every(function(z){return z.d});commit()};
          var t2=document.createElement("span");t2.textContent=y.t;
          sb.appendChild(c2);sb.appendChild(t2);
          var sm=ib("⋯",function(){amOpenSub(l,it,y,m)});sm.setAttribute("aria-label","Mais opções");sb.appendChild(sm);
          sb.appendChild(ib("✕",function(){sfx("lixeira");it.s.splice(m,1);if(!it.s.length)delete it.s;else it.d=it.s.every(function(z){return z.d});commit()}));
          sl.appendChild(sb)});
        li.appendChild(sl)}
      ul.appendChild(li)});
    d.appendChild(ul);box.appendChild(d)});
  var open=total-done;
  $("bar").style.strokeDashoffset=490.1*(1-(total?done/total:1));
  $("bar").style.stroke=open?"var(--warm)":"var(--ok)";
    var pct=total?Math.round(done/total*100):0;
  $("num").textContent=pct+"%";
  var cr=document.querySelector(".hero .core");
  if(cr)cr.style.setProperty("--pct",pct+"%");
  var st=$("status");
  st.textContent=done+"/"+total+" feitos";
  st.className=open?"status warn":"status good";
  if(cr)cr.dataset.pct=pct+"%"}

  
function addListLines(raw){
  var k=parseInt($("sel").value,10)||0,added=0;
  var lines=String(raw||"").split(/\r?\n/).map(function(l){
    return l.replace(/^\s*(?:[-*•+]|\d+[.)]|\[[ xX]?\])\s*/,"").trim().slice(0,300);
  }).filter(Boolean);
  for(var i=lines.length-1;i>=0;i--){lists[k].i.unshift({t:lines[i],d:false});added++}
  if(added){if(openIdx.indexOf(k)<0)openIdx.push(k);$("in").value="";sfx("capturar");commit()}
}
$("in").onpaste=function(e){
  var txt=(e.clipboardData||window.clipboardData).getData("text");
  if(txt&&/\r?\n/.test(txt)){e.preventDefault();addListLines(txt)}
};
$("form").onsubmit=function(e){e.preventDefault();addListLines($("in").value)};


var trash=load("jv.trash",[]);if(!Array.isArray(trash))trash=[];
function tsave(){save("jv.trash",trash)}

function trender(){
  $("trn").textContent=trash.length;
  var ul=$("trl");ul.textContent="";
  trash.forEach(function(e,n){
    var li=document.createElement("li");li.className="it";
    var t=document.createElement("span");t.textContent=e.t;
    var f=document.createElement("small");f.className="sc";f.textContent=e.from||"";
    li.appendChild(t);li.appendChild(f);
    li.appendChild(ib("↩️",function(){
      var k=lists.map(function(l){return l.n}).indexOf(e.from);if(k<0)k=0;
      var it={t:e.t,d:!!e.d};if(e.s)it.s=e.s;if(e.desc)it.desc=e.desc;if(e.link)it.link=e.link;if(e.img)it.img=e.img;
      lists[k].i.splice(Math.min(e.p||0,lists[k].i.length),0,it);trash.splice(n,1);tsave();trender();commit()}));
    li.appendChild(ib("🔥",function(){jConfirm("Apagar de vez?",function(){sfx("esvaziar");trash.splice(n,1);tsave();trender()})}));
    ul.appendChild(li)})
    applyHideDone()
}
$("tre").onclick=function(){if(trash.length)jConfirm("Esvaziar a lixeira?",function(){sfx("esvaziar");trash=[];tsave();trender()})};


var MVB=true; /* true = botões (B) · false = select (A) */
var mvL=null,mvN=0;

function amOpenSub(l,it,y,m){
  var b=$("amb");b.textContent="";
  $("amt").textContent=y.t.slice(0,60);
  function add(label,fn,dis){var q=mk("button","pill",label);q.type="button";q.disabled=!!dis;q.onclick=function(){$("am").hidden=true;fn()};b.appendChild(q)}
  add("✏️ Renomear",function(){var v=prompt("Renomear subitem",y.t);if(v&&v.trim()){y.t=v.trim().slice(0,300);commit()}});
  add(y.skip?"↩️ Despular":"⊘ Pular",function(){y.skip=!y.skip;if(y.skip)y.d=false;var act=it.s.filter(function(z){return !z.skip});it.d=act.length>0&&act.every(function(z){return z.d});commit()});
  add("▲ Subir",function(){it.s.splice(m-1,0,it.s.splice(m,1)[0]);commit()},m===0);
  add("▼ Descer",function(){it.s.splice(m+1,0,it.s.splice(m,1)[0]);commit()},m===it.s.length-1);
  $("am").hidden=false}

function amOpen(l,it,n){
  var b=$("amb");b.textContent="";
  $("amt").textContent=it.t.slice(0,60);
  function add(label,fn,dis){var q=mk("button","pill",label);q.type="button";q.disabled=!!dis;q.onclick=function(){$("am").hidden=true;fn()};b.appendChild(q)}
  add("✏️ Renomear",function(){var v=prompt("Renomear item",it.t);if(v&&v.trim()){it.t=v.trim().slice(0,300);commit()}});
  add("📝 Descrição",function(){var v=prompt("Descrição do item",it.desc||"");if(v!==null){v=v.trim().slice(0,1000);if(v)it.desc=v;else delete it.desc;commit()}});
  add("🔗 Link",function(){var v=prompt("Link (https://...)",it.link||"");if(v===null)return;v=v.trim();if(v&&!ux(v)){alert("Só links que começam com https://");return}if(v)it.link=v;else delete it.link;commit()});
  add("🖼️ Imagem",function(){imgPick(function(d){it.img=d;commit()})});
  if(it.img)add("🗑️ Tirar imagem",function(){sfx("lixeira");delete it.img;commit()});
  add("📤 Mover",function(){mvOpen(l,n)});
  add("➕ Subitem",function(){var v=prompt("Novo subitem");if(v&&v.trim()){(it.s=it.s||[]).push({t:v.trim().slice(0,300),d:false});it.d=false;commit()}});
  add("▲ Subir",function(){l.i.splice(n-1,0,l.i.splice(n,1)[0]);commit()},n===0);
  add("▼ Descer",function(){l.i.splice(n+1,0,l.i.splice(n,1)[0]);commit()},n===l.i.length-1);
  add(it.skip?"↩️ Despular":"⊘ Pular",function(){it.skip=!it.skip;if(it.skip)it.d=false;commit()});
  add("🗑️ Excluir",function(){sfx("lixeira");trash.unshift({t:it.t,d:it.d,s:it.s,from:l.n,p:n,desc:it.desc,link:it.link,img:it.img});trash=trash.slice(0,200);tsave();trender();l.i=l.i.filter(function(y){return y!==it});commit()});
  sfx("open");$("am").hidden=false}
if($("amx"))$("amx").onclick=function(){sfx("close");$("am").hidden=true};
if($("am"))$("am").onclick=function(e){if(e.target===$("am")){sfx("close");$("am").hidden=true}};

function mvDo(j){
  if(!mvL||isNaN(j)||lists[j]===mvL)return;
  lists[j].i.unshift(mvL.i.splice(mvN,1)[0]);if(openIdx.indexOf(j)<0)openIdx.push(j);
  $("mv").hidden=true;mvL=null;commit()}
function mvOpen(l,n){
  var s=$("mvs"),b=$("mvb"),first=-1;s.textContent="";b.textContent="";
  lists.forEach(function(l2,j){
    var o=document.createElement("option");o.value=j;o.textContent=l2.n;if(l2===l)o.disabled=true;else if(first<0)first=j;s.appendChild(o);
    var q=document.createElement("button");q.type="button";q.className="pill";q.textContent=l2.n;q.disabled=(l2===l);q.onclick=function(){mvDo(j)};b.appendChild(q)});
  if(first<0)return;
  s.value=first;mvL=l;mvN=n;
  s.hidden=$("mvgo").hidden=MVB;b.hidden=!MVB;
  $("mvt").textContent="Mover “"+l.i[n].t.slice(0,40)+"” para:";
  sfx("open");$("mv").hidden=false}
if($("mvgo")){
  $("mvgo").onclick=function(){mvDo(parseInt($("mvs").value,10))};
  $("mvx").onclick=function(){sfx("close");$("mv").hidden=true;mvL=null};
  $("mv").onclick=function(e){if(e.target===$("mv")){sfx("close");$("mv").hidden=true;mvL=null}};
}

var rbusy=false,ritems=[];
function rpool(){var v=$("rsel").value,p=[];
  lists.forEach(function(l,k){if(v==="all"||+v===k)l.i.forEach(function(it){if(!it.d)p.push({t:it.t,l:l.n})})});
  return p}


function rdraw(items,win){
  var x=$("wc").getContext("2d"),s=getComputedStyle(root),n=items.length,a=2*Math.PI/n,R=150,g=function(k){return s.getPropertyValue(k)};
  x.clearRect(0,0,300,300);
  items.forEach(function(it,i){
    var odd=n%2&&i===n-1;
    x.beginPath();x.moveTo(R,R);x.arc(R,R,R,i*a-Math.PI/2,(i+1)*a-Math.PI/2);x.closePath();
    x.fillStyle=i===win?g("--warm"):odd?g("--line"):i%2?g("--track"):g("--acc");x.fill();x.strokeStyle=g("--bg");x.lineWidth=2;x.stroke();
    x.save();x.translate(R,R);x.rotate((i+.5)*a-Math.PI/2);x.textAlign="right";
    x.fillStyle=(i===win||(!odd&&i%2===0))?g("--bg"):g("--ink");x.font="700 15px Nunito,sans-serif";
    x.fillText(it.t.length>16?it.t.slice(0,15)+"…":it.t,R-12,5);x.restore()})}


function rprep(){
  var p=rpool().sort(function(){return Math.random()-.5}),c=$("wc");ritems=p.slice(0,10);
  c.style.transition="none";c.style.transform="rotate(0deg)";void c.offsetWidth;c.style.transition="";
  if(ritems.length)rdraw(ritems);else c.getContext("2d").clearRect(0,0,300,300);
  $("rres").textContent=ritems.length?"Pronto para girar":"Nada pendente 🎉"}
$("roll").onclick=function(){
  var s=$("rsel"),cur=s.value||"all";s.textContent="";
  var o=document.createElement("option");o.value="all";o.textContent="🎡 Todas as listas";s.appendChild(o);
  lists.forEach(function(l,k){var q=document.createElement("option");q.value=k;q.textContent=l.n;s.appendChild(q)});
  s.value=cur;sfx("entrar");$("rl").hidden=false;rprep()};
$("rsel").onchange=rprep;
$("rx").onclick=function(){sfx("sair");$("rl").hidden=true};
if($("rl"))$("rl").onclick=function(e){if(e.target===$("rl")){sfx("sair");$("rl").hidden=true}};
  
function rTick(){
  if(!SFX_ON)return;
  try{
    var ac=new(window.AudioContext||window.webkitAudioContext)(),o=ac.createOscillator(),g=ac.createGain();
    o.type="triangle";o.frequency.setValueAtTime(950,ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(280,ac.currentTime+0.025);
    g.gain.setValueAtTime(0.28,ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.03);
    o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+0.035);
  }catch(e){}
}

$("rgo").onclick=function(){
  if(rbusy)return;rprep();if(!ritems.length)return;
  rbusy=true;var n=ritems.length,w=Math.floor(Math.random()*n),a=360/n;
  var tot=1800+360-(w+.5)*a;
  $("wc").style.transform="rotate("+tot+"deg)";$("rres").textContent="🎡 ...";
  var t0=performance.now(),lastPin=-1;
  var iv=setInterval(function(){
    var p=Math.min(1,(performance.now()-t0)/4100);
    var ease=1-Math.pow(1-p,3);
    var pin=Math.floor((tot*ease)/a);
    if(pin!==lastPin){lastPin=pin;rTick()}
    if(p>=1)clearInterval(iv);
  },16);
  setTimeout(function(){clearInterval(iv);rbusy=false;sfx("roleta_win");rdraw(ritems,w);$("rres").textContent="👉 "+ritems[w].t+" ("+ritems[w].l+")"},4100)};

/* timer */
var tmin=load("jv.tmin",25);if(typeof tmin!=="number"||tmin<1||tmin>180)tmin=25;
var tTotal=tmin*60,tLeft=tTotal,tEnd=0,tRun=null,tDone=false,CIRC=552.92;
function tfmt(s){var m=Math.floor(s/60),x=s%60;return(m<10?"0":"")+m+":"+(x<10?"0":"")+x}
function tdraw(){
  var part=tLeft<tTotal&&tLeft>0;
  $("tt").textContent=tfmt(tLeft);
  $("tbar").style.strokeDashoffset=CIRC*(1-(tTotal?tLeft/tTotal:0));
  $("tgo").textContent=tRun?"Pausar":(part?"Continuar":"Iniciar");
  $("tlabel").textContent=tDone?"Acabou! 🎉":"Foco de "+tmin+" min";
  $("tmin").value=tmin;
  $("mini").textContent=tRun?"⏱️ "+tfmt(tLeft)+" rodando":(part?"⏸️ "+tfmt(tLeft)+" pausado":(tDone?"Acabou! 🎉":"Pronto: "+tmin+" min"));
  document.title=tRun?tfmt(tLeft)+" · Jade":"Jade"}
function beep(){try{var ac=new(window.AudioContext||window.webkitAudioContext)(),o=ac.createOscillator(),g=ac.createGain();
  o.connect(g);g.connect(ac.destination);o.frequency.value=660;g.gain.setValueAtTime(.001,ac.currentTime);
  g.gain.exponentialRampToValueAtTime(.3,ac.currentTime+.05);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+1.2);
  o.start();o.stop(ac.currentTime+1.3)}catch(e){}
  try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}}
function tstop(){clearInterval(tRun);tRun=null}
function tstep(){tLeft=Math.max(0,Math.round((tEnd-Date.now())/1000));if(tLeft<=0){tstop();tDone=true;if(XPC.tmOn&&XPC.tm>0)addXP(Math.round(tmin*XPC.tm),"tarefa","Foco de "+tmin+" min");beep()}tdraw()}
function tstart(){if(tLeft<=0)tLeft=tTotal;tDone=false;tEnd=Date.now()+tLeft*1000;tRun=setInterval(tstep,250);tdraw()}
function setMin(m){m=Math.min(180,Math.max(1,Math.round(Number(m))||25));
  if((tRun||(tLeft<tTotal&&tLeft>0))&&!confirm("Mudar o tempo reinicia o timer. Continuar?")){tdraw();return}
  tstop();tmin=m;tTotal=m*60;tLeft=tTotal;tDone=false;save("jv.tmin",m);tdraw()}
$("tgo").onclick=function(){if(tRun){tstop();tdraw()}else tstart()};
$("trs").onclick=function(){if((tRun||(tLeft<tTotal&&tLeft>0))&&!confirm("Resetar o timer?"))return;tstop();tLeft=tTotal;tDone=false;tdraw()};
$("tmin").onchange=function(){setMin(this.value)};
document.querySelectorAll(".pre").forEach(function(b){b.onclick=function(){setMin(b.dataset.m)}});

/* painel: gavetas (cards ou tabela) */
var G_TABLE=load("jv.gtable",false)===true;
if(Array.isArray(CFG.apps)&&CFG.apps.length){
  CFG.apps.forEach(function(a){
    var nm=String(a.a||a.f||"").trim();
    if(!nm||CFG.drawers.length>=12)return;
    if(!CFG.drawers.some(function(d){return d.n===nm||(a.u&&d.u===a.u)})){
      CFG.drawers.push({e:"",n:nm.slice(0,40),d:String(a.f||"").slice(0,60),u:ux(a.u||"")});
    }
  });
  CFG.apps=[];
  save("jade.cfg",CFG);
}
function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
function renderPanel(){
  var g=$("drawers"),gv=$("gView");
  if(gv){gv.textContent=G_TABLE?"🗂️":"🗄️";gv.title=G_TABLE?"Ver em Gavetas":"Ver em Tabela"}
  g.textContent="";
  g.classList.toggle("as-table",G_TABLE);
  if(!CFG.drawers.length){
    var emG=mk("div","hvazio jvazio");
    emG.appendChild(mk("b","","+ Nova gaveta"));
    emG.onclick=function(){if(!edG)togG();CFG.drawers.unshift({e:"📁",n:"Nova gaveta",d:"",u:""});saveCfg();renderPanel();fillDrawersEd($("drawersEd"))};
    g.appendChild(emG);
    return;
  }
  if(G_TABLE){
    var tb=mk("table");
    CFG.drawers.forEach(function(d){
      var r=mk("tr","clickable");
      r.appendChild(mk("td","",(d.e?d.e+" ":"")+d.n));
      r.appendChild(mk("td","",d.d||(d.u?d.u.replace(/^https:\/\//,"").slice(0,32):"")));
      r.onclick=function(){if(d.u)window.open(d.u,"_blank","noopener");else if(!edG)togG()};
      tb.appendChild(r);
    });
    g.appendChild(tb);
    return;
  }
  CFG.drawers.forEach(function(d){
    var c=mk("div","dr");c.setAttribute("role","link");c.tabIndex=0;
    c.appendChild(mk("b","",(d.e?d.e+" ":"")+d.n));c.appendChild(mk("span","",d.d));
    function go(){if(d.u)window.open(d.u,"_blank","noopener");else if(!edG)togG()}
    c.onclick=go;c.onkeydown=function(e){if(e.key==="Enter")go()};g.appendChild(c)});
}
function saveCfg(){save("jade.cfg",CFG)}

function applyBg(){
  var s=root.getAttribute("data-theme")==="safira",img=s?(BG_S||"fundo/safira.gif"):(BG_J||"fundo/jade.gif"),el=$("bgimg");
  el.style.backgroundImage=(s?"linear-gradient(rgba(0,2,42,.55),rgba(0,2,42,.78))":"linear-gradient(rgba(6,18,12,.55),rgba(6,18,12,.74))")+',url("'+img+'")';
  el.style.display="block";
}

/* ajustes */
var COMPACT=true,AJ_COLS=load("jv.ajcols",false)===true;

function fitAll(){var a=document.querySelectorAll("#set textarea, .edbox textarea");for(var q=0;q<a.length;q++){if(!a[q].offsetParent)continue;a[q].style.height="auto";a[q].style.height=a[q].scrollHeight+"px"}}


function sl(label,val,min,max,unit,fn){
  var w=mk("div","nsl"),h=mk("div","nsl-h"),o=mk("span","note",val+unit),i=mk("input");
  i.type="range";i.min=min;i.max=max;i.value=val;
  i.oninput=function(){o.textContent=i.value+unit;fn(+i.value)};
  h.appendChild(mk("span","note",label));h.appendChild(o);w.appendChild(h);w.appendChild(i);return w}

function navAjustes(){
  var g=sec("Barra de navegação (celular)");
  g.appendChild(rw([
    btn(NAV.m==="pill"?"💊 Pílula":"📱 Padrão",function(){NAV.m=NAV.m==="pill"?"classic":"pill";applyNav();buildSettings()}),
    btn(NAV.txt?"✅ Texto":"❌ Texto",function(){NAV.txt=!NAV.txt;applyNav();buildSettings()}),
    btn("↩️ Resetar",function(){if(!confirm("Resetar os ajustes da barra de navegação?"))return;NAV=Object.assign({},NAV_DEF);applyNav();buildSettings()})
  ]));
  var nd=mk("details","lst"),ndSm=mk("summary","","🎚️ Ajustar");
  ndSm.onclick=function(){sfx(!nd.open?"ajustes_abrir":"ajustes_fechar")};
  nd.appendChild(ndSm);
  nd.appendChild(sl("Transparência",NAV.op,20,90,"%",function(x){NAV.op=x;applyNav()}));
  nd.appendChild(sl("Desfoque",NAV.blur,0,30,"px",function(x){NAV.blur=x;applyNav()}));
  nd.appendChild(sl("Tamanho dos ícones",NAV.s,16,34,"px",function(x){NAV.s=x;applyNav()}));
  nd.appendChild(sl("Espessura da barra",NAV.h,40,70,"px",function(x){NAV.h=x;applyNav()}));
  g.appendChild(nd);
  return g }

addEventListener("hashchange",fitAll);addEventListener("resize",fitAll);
function pairUp(s){var rows=[].slice.call(s.querySelectorAll(":scope>.rw"));for(var q=0;q+1<rows.length;q+=2){var c=mk("div","cell");s.insertBefore(c,rows[q]);c.appendChild(rows[q]);c.appendChild(rows[q+1])}}
function inp(ph,val,cls,fn){
  if(!COMPACT){var i=mk("input",cls);i.type="text";i.placeholder=ph;i.value=val;i.oninput=function(){fn(i.value)};return i}
  var t=mk("textarea",cls);t.rows=1;t.placeholder=ph;t.value=val;
  t.oninput=function(){var v=t.value.replace(/\n/g," ");if(v!==t.value)t.value=v;fitAll();fn(v)};
  t.onkeydown=function(e){if(e.key==="Enter")e.preventDefault()};
  setTimeout(fitAll,0);return t}
function btn(t,fn){var b=mk("button","pill",t);b.type="button";b.onclick=fn;return b}
function rw(kids){var r=mk("div","rw");kids.forEach(function(k){r.appendChild(k)});return r}
function sec(t){var d=mk("div","sec");d.appendChild(mk("h2","",t));return d}

function buildSettings(){
  var S=$("set");S.textContent="";S.className="compact"+(AJ_COLS?" cols2":"");
  var vAj=$("v-ajustes"),hdAj=vAj&&vAj.querySelector("h2");
  if(hdAj){
    var oldCp=$("b-compact");if(oldCp)oldCp.remove();
    var bCl=$("b-cols");
    if(!bCl){bCl=btn("",function(){AJ_COLS=!AJ_COLS;save("jv.ajcols",AJ_COLS);sfx(AJ_COLS?"ajustes_abrir":"ajustes_fechar");buildSettings()});bCl.id="b-cols";hdAj.appendChild(bCl)}
    bCl.textContent=AJ_COLS?"✅ Expandir":"❌ Expandir";
  }
  var c1=mk("div","aj-col"),c2=mk("div","aj-col");
  S.appendChild(c1);S.appendChild(c2);
  var a=sec("Você");
  var isSaf0=root.getAttribute("data-theme")==="safira";
  a.appendChild(rw([inp("Seu nome",CFG.name,"",function(v){CFG.name=v;saveCfg();tick()}),btn(isSaf0?"🌲 Mudar para Jade":"🫧 Mudar para Safira",toggleTheme)]));
  c1.appendChild(a);

  var isSaf=root.getAttribute("data-theme")==="safira";
  var curBG=isSaf?BG_S:BG_J;
  var b=sec("Fundo ("+(isSaf?"tema Safira":"tema Jade")+")");
  var f=mk("input");f.type="file";f.accept="image/*";f.hidden=true;
  f.onchange=function(){var x=f.files[0];if(!x)return;
    if(!/^image\//.test(x.type)){alert("Escolha uma imagem");return}
    if(x.size>3*1024*1024){alert("Imagem grande demais (máximo 3 MB)");return}
    var r=new FileReader();r.onload=function(){
      try{localStorage.setItem(isSaf?"safira.bg":"jade.bg",JSON.stringify(r.result))}catch(e){alert("Não coube no armazenamento do navegador");return}
      if(isSaf)BG_S=r.result;else BG_J=r.result;
      applyBg();pv.src=r.result;pv.hidden=false;st.textContent="Imagem aplicada ✓"};r.onerror=function(){alert("Não consegui ler o arquivo")};r.readAsDataURL(x)};
  var st=mk("p","note",curBG?"Imagem personalizada ativa neste tema.":"Nenhuma imagem personalizada neste tema.");
  var pv=mk("img");pv.alt="Prévia";pv.style.cssText="max-width:180px;border-radius:10px;margin:6px 0";pv.hidden=!curBG;if(curBG)pv.src=curBG;
  b.appendChild(rw([btn("Escolher",function(){f.click()}),btn("Remover",function(){
    if(isSaf){BG_S="";save("safira.bg","")}else{BG_J="";save("jade.bg","")}
    applyBg();pv.hidden=true;st.textContent="Nenhuma imagem personalizada neste tema."}),f]));
  b.appendChild(pv);b.appendChild(st);b.appendChild(mk("p","note","GIF ou imagem de até 3 MB. Cada tema guarda o seu próprio fundo."));
  c1.appendChild(b);
  c2.appendChild(extraAjustes());
  var nv=navAjustes();nv.classList.add("aj-nav");c2.appendChild(nv);

  var xps=sec("Sistema de XP");
  var xpd=mk("details","lst"),xpdSm=mk("summary","","🔮 Configurar");
  xpdSm.onclick=function(){sfx(!xpd.open?"ajustes_abrir":"ajustes_fechar")};
  xpd.appendChild(xpdSm);
  function xpRow(lb,key){
    var i=mk("input");i.type="number";i.min="0";i.max="9999";i.step="1";i.value=XPC[key];
    i.onchange=function(){XPC[key]=Math.max(0,Math.round(Number(i.value))||0);i.value=XPC[key];xpcSave()};
    return rw([mk("span","",lb),i]);
  }
  xpd.appendChild(xpRow("Tarefa concluída:", "tar"));
  xpd.appendChild(xpRow("Subitem concluído:", "sub"));
  xpd.appendChild(xpRow("Hábito concluído:", "hab"));
  xpd.appendChild(xpRow("Hábito (semana 100%):", "habW"));
  xpd.appendChild(xpRow("Timer (XP por minuto):", "tm"));
  xpd.appendChild(rw([btn(XPC.tmOn?"⏱️ XP no Timer: ON":"⏱️ XP no Timer: OFF",function(){XPC.tmOn=!XPC.tmOn;xpcSave();buildSettings()}),btn("↩️ Resetar XP padrão",function(){if(!confirm("Voltar os valores de XP pro padrão?"))return;XPC=Object.assign({},XP_DEF);xpcSave();buildSettings()})]));
  xps.appendChild(xpd);
  c2.appendChild(xps);

  var z=sec("Backup");

  var imp=mk("input");imp.type="file";imp.accept="application/json";imp.hidden=true;
  var fi=mk("input");fi.type="file";fi.accept=".md,.txt,text/markdown,text/plain";fi.hidden=true;
  fi.onchange=function(){var fl=fi.files[0];fi.value="";if(!fl)return;var r=new FileReader();
    r.onload=function(){var L=mdImport(r.result);
      if(!L.length){alert("Não achei nenhuma lista nesse arquivo");return}
      var c=L.reduce(function(s,l){return s+l.i.length},0);
      if(!confirm("Importar "+c+" itens em "+L.length+" lista(s)? Eles são somados às suas listas atuais."))return;
      L.forEach(function(l){var j=-1;lists.forEach(function(x,q){if(x.n===l.n)j=q});
        if(j<0){if(lists.length>=12)j=0;else{lists.push({n:l.n,i:[]});j=lists.length-1}}
        lists[j].i=lists[j].i.concat(l.i)});
      sfx("backup_importar");commit()};
    r.readAsText(fl)};
  var qMd=btn("❔",function(){
    var o=ov(true),bx=mk("div","rbox hq-box"),xb=mk("button","hx","✕");o.appendChild(bx);
    xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};
    bx.appendChild(xb);bx.appendChild(mk("div","hbig","📝"));bx.appendChild(mk("b","hnm","Backup Notion (.md)"));
    bx.appendChild(mk("p","note","O Notion não deixa sites soltos conversarem direto com ele (bloqueio de segurança), então a ponte é por arquivo: exporte aqui (⬆️ .md) e arraste pra dentro de uma página do Notion. Pra trazer de lá, exporte a página como Markdown e importe aqui (⬇️ .md)."));
  });
  qMd.setAttribute("aria-label","Ajuda sobre backup Notion");
  z.appendChild(rw([btn("⬆️ Exportar",function(){
      sfx("backup_exportar");
      var nw=new Date(),ts=nw.getFullYear()+"-"+("0"+(nw.getMonth()+1)).slice(-2)+"-"+("0"+nw.getDate()).slice(-2)+"_"+("0"+nw.getHours()).slice(-2)+"-"+("0"+nw.getMinutes()).slice(-2);
      var data=JSON.stringify({v:2,cfg:CFG,lists:lists,bg:BG_J,bgS:BG_S,cards:kc,trash:trash,hab:HB,dia:DI,xp:XP,xpc:XPC,quotes:Q_USR},null,2);
      var a=mk("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download="jade-backup-"+ts+".json";
      document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)}),
    btn("⬇️ Importar",function(){imp.click()}),imp]));
  z.appendChild(rw([btn("⬆️ (.md)",function(){sfx("backup_exportar");mdExport()}),btn("⬇️ (.md)",function(){fi.click()}),qMd,fi]));
  imp.onchange=function(){var fl=imp.files[0];if(!fl)return;var r=new FileReader();
    r.onload=function(){try{
      var o=JSON.parse(r.result);if(!o||!Array.isArray(o.lists))throw 0;
      var ok=o.lists.every(function(l){return l&&typeof l.n==="string"&&Array.isArray(l.i)&&l.i.every(function(x){return x&&typeof x.t==="string"})});
      if(!ok)throw 0;

      var mode=confirm("OK = MESCLAR (juntar com os dados deste aparelho sem perder nada)\nCancelar = SUBSTITUIR tudo pelo arquivo")?"merge":"replace";
      if(mode==="replace"&&!confirm("Tem certeza que deseja APAGAR tudo deste aparelho e substituir pelo arquivo?"))return;

      function cleanItem(x){var r={t:sx(x.t,300),d:!!x.d};if(x.skip)r.skip=true;if(typeof x.xp==="number"&&isFinite(x.xp)&&x.xp>=0)r.xp=Math.round(x.xp);if(typeof x.xpGot==="number")r.xpGot=x.xpGot;if(typeof x.doneAt==="string")r.doneAt=sx(x.doneAt,20);if(Array.isArray(x.s)&&x.s.length)r.s=x.s.filter(function(y){return y&&typeof y.t==="string"}).slice(0,30).map(function(y){var sy={t:sx(y.t,300),d:!!y.d};if(y.skip)sy.skip=true;return sy});if(typeof x.desc==="string"&&x.desc)r.desc=sx(x.desc,1000);if(typeof x.link==="string"&&ux(x.link))r.link=ux(x.link);if(typeof x.img==="string"&&x.img.indexOf("data:image/")===0&&x.img.length<700000)r.img=x.img;return r}
      var incLists=o.lists.slice(0,12).map(function(l){return{n:sx(l.n,60),i:l.i.map(cleanItem)}});

      if(mode==="replace"){
        lists=incLists;
        CFG=clean(o.cfg||DEF);saveCfg();
        if(Array.isArray(o.cards)){kc=o.cards.filter(function(c){return c&&typeof c.se==="string"&&typeof c.en==="string"}).slice(0,200).map(function(c){return{se:sx(c.se,120),en:sx(c.en,400),w:sx(c.w,80),e:sx(c.e,8)}});kSave();kReset();ki=0;ke=false;kr=false;kRender()}
        if(Array.isArray(o.trash)){trash=o.trash.filter(function(x){return x&&typeof x.t==="string"}).slice(0,200);tsave();trender()}
        if(o.hab){HB=hClean(o.hab);hSave();hRender()}
        if(o.dia){DI=dClean(o.dia);dSave();dRender()}
        if(Array.isArray(o.quotes)){Q_USR=o.quotes.filter(function(x){return Array.isArray(x)&&typeof x[0]==="string"&&x[0].trim()}).map(function(x){return[sx(x[0].trim(),240),sx(String(x[1]||"").trim(),80)]});qSave();nextQ()}
        if(o.xp&&typeof o.xp.t==="number"){XP={t:o.xp.t};save("jv.xp",XP);xpRender()}
        if(o.xpc&&typeof o.xpc==="object"){XPC=Object.assign({},XP_DEF,o.xpc);xpcSave()}
        BG_J=(typeof o.bg==="string"&&o.bg.indexOf("data:image/")===0&&o.bg.length<4500000)?o.bg:"";save("jade.bg",BG_J);
        BG_S=(typeof o.bgS==="string"&&o.bgS.indexOf("data:image/")===0&&o.bgS.length<4500000)?o.bgS:"";save("safira.bg",BG_S);
      }else{
        incLists.forEach(function(nl,pos){
          if(!nl.i.length)return;
          var idx=lists.findIndex(function(el){return el.n===nl.n});
          if(idx<0){
            if(lists.length<12)lists.unshift(nl);
            return;
          }
          if(idx!==pos&&pos<lists.length){
            lists.splice(pos,0,lists.splice(idx,1)[0]);
            idx=pos;
          }
          nl.i.forEach(function(ni,ipos){
            var curIdx=lists[idx].i.findIndex(function(ei){return ei.t===ni.t});
            if(curIdx<0)lists[idx].i.splice(Math.min(ipos,lists[idx].i.length),0,ni);
            else{
              var ex=lists[idx].i[curIdx];
              if(ni.d&&!ex.d){ex.d=true;if(ni.doneAt)ex.doneAt=ni.doneAt}
              if(ni.skip)ex.skip=true;
              if(!ex.desc&&ni.desc)ex.desc=ni.desc;
              if(!ex.link&&ni.link)ex.link=ni.link;
              if(!ex.img&&ni.img)ex.img=ni.img;
              if(curIdx!==ipos&&ipos<lists[idx].i.length)lists[idx].i.splice(Math.min(ipos,lists[idx].i.length-1),0,lists[idx].i.splice(curIdx,1)[0]);
            }
          });
        });
        if(o.cfg){
          var nc=clean(o.cfg);
          if(!CFG.name&&nc.name)CFG.name=nc.name;
          nc.drawers.slice().reverse().forEach(function(nd){var i=CFG.drawers.findIndex(function(ed){return ed.n===nd.n});if(i>-1)CFG.drawers[i]=nd;else if(CFG.drawers.length<12)CFG.drawers.unshift(nd)});
          nc.apps.slice().reverse().forEach(function(na){var i=CFG.apps.findIndex(function(ea){return ea.f===na.f});if(i>-1)CFG.apps[i]=na;else if(CFG.apps.length<20)CFG.apps.unshift(na)});
          saveCfg();
        }
        if(Array.isArray(o.cards)){
          o.cards.filter(function(c){return c&&typeof c.se==="string"&&typeof c.en==="string"}).reverse().forEach(function(c){
            if(kc.length<200&&!kc.some(function(ec){return ec.se===c.se&&ec.en===c.en}))kc.unshift({se:sx(c.se,120),en:sx(c.en,400),w:sx(c.w,80),e:sx(c.e,8)});
          });
          kSave();kReset();kRender();
        }
        if(Array.isArray(o.trash)){
          o.trash.filter(function(x){return x&&typeof x.t==="string"}).reverse().forEach(function(x){
            if(trash.length<200&&!trash.some(function(et){return et.t===x.t&&et.from===x.from}))trash.unshift(x);
          });
          tsave();trender();
        }
        if(o.hab){
          var nh=hClean(o.hab);
          nh.h.slice().reverse().forEach(function(h){if(HB.h.length<40&&!HB.h.some(function(eh){return eh.id===h.id||eh.n===h.n}))HB.h.unshift(h)});
          Object.keys(nh.log).forEach(function(dt){
            HB.log[dt]=HB.log[dt]||{};
            Object.keys(nh.log[dt]).forEach(function(id){
              var v1=HB.log[dt][id],v2=nh.log[dt][id];
              if(!v1)HB.log[dt][id]=v2;
              else if(typeof v1==="number"&&typeof v2==="number")HB.log[dt][id]=Math.max(v1,v2);
            });
          });
          hSave();hRender();
        }
        if(o.dia){
          var nd=dClean(o.dia);
          Object.keys(nd.notes).forEach(function(dt){
            if(!DI.notes[dt])DI.notes[dt]=nd.notes[dt];
            else nd.notes[dt].forEach(function(m){if(!DI.notes[dt].some(function(em){return em.id===m.id||(em.t===m.t&&em.at===m.at&&((em.imgs&&em.imgs.length)||0)===((m.imgs&&m.imgs.length)||0))}))DI.notes[dt].push(m)});
          });
          nd.rem.slice().reverse().forEach(function(r){if(DI.rem.length<300&&!DI.rem.some(function(er){return er.id===r.id||(er.t===r.t&&er.at===r.at)}))DI.rem.unshift(r)});
          nd.aff.slice().reverse().forEach(function(a){
            var ea=DI.aff.find(function(x){return x.id===a.id||x.t===a.t});
            if(!ea&&DI.aff.length<30)DI.aff.unshift(a);
            else if(ea)Object.assign(ea.r,a.r);
          });
          (nd.des||[]).slice().reverse().forEach(function(ds){
            var ed=DI.des.find(function(x){return x.id===ds.id||x.t===ds.t});
            if(!ed&&DI.des.length<80)DI.des.unshift(ds);
            else if(ed){var mg=Array.from(new Set([].concat(ed.h||[],ds.h||[]))).sort().reverse();ed.h=mg;if(mg[0])ed.at=mg[0]}
          });
          dSave();dRender();
        }
        if(Array.isArray(o.quotes)){
          o.quotes.filter(function(x){return Array.isArray(x)&&typeof x[0]==="string"&&x[0].trim()}).forEach(function(x){
            var f=sx(x[0].trim(),240),au=sx(String(x[1]||"").trim(),80);
            if(!Q_USR.some(function(e){return e[0]===f}))Q_USR.push([f,au]);
          });
          qSave();
        }
        if(o.xp&&typeof o.xp.t==="number"){XP.t=Math.max(XP.t,o.xp.t);save("jv.xp",XP);xpRender()}
        if(!BG_J&&typeof o.bg==="string"&&o.bg.indexOf("data:image/")===0&&o.bg.length<4500000){BG_J=o.bg;save("jade.bg",BG_J)}
        if(!BG_S&&typeof o.bgS==="string"&&o.bgS.indexOf("data:image/")===0&&o.bgS.length<4500000){BG_S=o.bgS;save("safira.bg",BG_S)}
      }

      save("jv.lists3",lists);
      sfx("backup_importar");
      applyBg();commit();renderPanel();buildSettings();tick()}catch(err){alert("Arquivo inválido")}imp.value=""};
    r.readAsText(fl)};
  z.appendChild(mk("p","note","Todos os seus dados ficam salvos no seu navegador, para sincronizar com celular/computador exporte de um para importar no outro."));
  c2.appendChild(z)}


/* edição no Painel: gavetas, apps e listas */
var edG=false,edA=false,edL=false;
function on(id,fn){var e=$(id);if(e)e.onclick=fn}
function mvIn(arr,k,d){var j=k+d;if(j<0||j>=arr.length)return false;arr.splice(j,0,arr.splice(k,1)[0]);return true}
function fillDrawersEd(c){
  c.textContent="";
  CFG.drawers.forEach(function(w,k){
    var cell=mk("div","cell");
    cell.appendChild(rw([
      inp("🗄️",w.e,"sm",function(v){w.e=v.slice(0,8);saveCfg();renderPanel()}),
      inp("Nome",w.n,"",function(v){w.n=v.slice(0,40);saveCfg();renderPanel()}),
      inp("Descrição",w.d,"",function(v){w.d=v.slice(0,60);saveCfg();renderPanel()})]));
    cell.appendChild(rw([
      inp("Link (https://...)",w.u,"",function(v){w.u=ux(v);saveCfg();renderPanel()}),
      btn("▲",function(){if(mvIn(CFG.drawers,k,-1)){saveCfg();renderPanel();fillDrawersEd(c)}}),
      btn("▼",function(){if(mvIn(CFG.drawers,k,1)){saveCfg();renderPanel();fillDrawersEd(c)}}),
      btn("✕",function(){jConfirm("Apagar a gaveta “"+(w.n||"sem nome")+"”?",function(){sfx("lixeira");CFG.drawers.splice(k,1);saveCfg();renderPanel();fillDrawersEd(c)})})]));
    c.appendChild(cell)});
  if(CFG.drawers.length<12)c.appendChild(btn("+ Adicionar gaveta",function(){CFG.drawers.unshift({e:"📁",n:"Nova gaveta",d:"",u:""});saveCfg();renderPanel();fillDrawersEd(c)}));
  c.appendChild(mk("p","note","Link opcional, só https. Sem link, tocar na gaveta abre este editor."));
  var ft=mk("div","rw ctr"),ok=mk("button","btn","Pronto");ok.type="button";ok.onclick=togG;ft.appendChild(ok);c.appendChild(ft)}
function fillAppsEd(c){
  c.textContent="";
  CFG.apps.forEach(function(p,k){
    var cell=mk("div","cell");
    cell.appendChild(rw([
      inp("Categoria (ex.: 📅 Prazos)",p.f,"",function(v){p.f=v;saveCfg();renderPanel()}),
      inp("Atalho (ex.: 🗓️ Agenda)",p.a,"",function(v){p.a=v;saveCfg();renderPanel()})]));
    cell.appendChild(rw([
      inp("Link (https://...)",p.u||"","",function(v){p.u=ux(v);saveCfg();renderPanel()}),
      btn("▲",function(){if(mvIn(CFG.apps,k,-1)){saveCfg();renderPanel();fillAppsEd(c)}}),
      btn("▼",function(){if(mvIn(CFG.apps,k,1)){saveCfg();renderPanel();fillAppsEd(c)}}),
      btn("✕",function(){CFG.apps.splice(k,1);saveCfg();renderPanel();fillAppsEd(c)})]));
    c.appendChild(cell)});
  if(CFG.apps.length<20)c.appendChild(btn("+ Adicionar atalho",function(){CFG.apps.push({f:"",a:""});saveCfg();renderPanel();fillAppsEd(c)}));
  c.appendChild(rw([inp("Observação ou links extras (texto livre)",CFG.out,"",function(v){CFG.out=v;saveCfg();renderPanel()})]))}

function swapL(a,b){var tmp=lists[a];lists[a]=lists[b];lists[b]=tmp;openIdx=openIdx.map(function(x){return x===a?b:(x===b?a:x)});commit();fillListsEd($("listsEd"))}

function fillListsEd(c){
  c.textContent="";
  var top=mk("div","ed-top");
  var b1=btn("",function(){
    hideDone=!hideDone;
    save("jv.hidedone",hideDone);
    sfx(hideDone?"sfx_off":"sfx_on");
    applyHideDone();
    fillListsEd(c);
  });
  b1.innerHTML=hideDone?"✅ Mostrar<br>concluídos":"✔️ Ocultar<br>concluídos";
  var b2=btn("",function(){
    showDoneAt=!showDoneAt;
    save("jv.doneat",showDoneAt);
    sfx(showDoneAt?"sfx_on":"sfx_off");
    render();
    fillListsEd(c);
  });
  b2.innerHTML=showDoneAt?"⌚ Ocultar<br>data e hora":"🕒 Mostrar<br>data e hora";
  top.appendChild(b1);top.appendChild(b2);c.appendChild(top);

  lists.forEach(function(l,k){
    c.appendChild(rw([
      inp("Nome da lista",l.n,"",function(v){l.n=v;save("jv.lists3",lists);render()}),
      btn("▲",function(){if(k>0)swapL(k,k-1)}),
      btn("▼",function(){if(k<lists.length-1)swapL(k,k+1)}),
      btn("✕",function(){jConfirm("Apagar a lista “"+l.n+"”"+(l.i.length?" e os "+l.i.length+" itens dela":"")+"?",function(){sfx("lixeira");lists.splice(k,1);commit();fillListsEd($("listsEd"))})})]))});
  var ft=mk("div","rw ctr"),ok=mk("button","btn","Pronto");ok.type="button";ok.onclick=togL;ft.appendChild(ok);c.appendChild(ft);
}
function togG(){sfx("editar");edG=!edG;$("drawers").hidden=edG;$("drawersEd").hidden=!edG;$("edG").textContent=edTxt(edG);if(edG)fillDrawersEd($("drawersEd"))}
function togA(){sfx("editar");edA=!edA;$("apps").hidden=edA;$("appsEd").hidden=!edA;$("edA").textContent=edA?"✅":"✏️";if(edA)fillAppsEd($("appsEd"))}

function edTxt(on){return on?"✅ Pronto":"✏️ Editar"}
function edListTxt(on){var m=matchMedia("(max-width:699px)").matches;return on?(m?"✅":"✅ Pronto"):(m?"✏️":"✏️ Editar")}
function syncEdBtns(){
  if($("edL"))$("edL").textContent=edListTxt(edL);
  if($("edG"))$("edG").textContent=edTxt(edG);
  if($("hedit"))$("hedit").textContent=edTxt(typeof hEd!=="undefined"&&hEd);
}
syncEdBtns();addEventListener("resize",syncEdBtns);
function togL(){sfx("editar");edL=!edL;$("lists").hidden=edL;$("listsEd").hidden=!edL;$("form").hidden=edL;if($("roll"))$("roll").style.display=edL?"none":"";$("edL").textContent=edListTxt(edL);if(edL)fillListsEd($("listsEd"))}

if($("addL")){$("addL").textContent="+";$("addL").parentNode.appendChild($("addL"));}
on("addL",function(){sfx("mais");if(lists.length>=25){alert("Limite de 25 listas atingido!");return}var nm=prompt("Nome da nova lista:");if(!nm||!nm.trim())return;lists.unshift({n:nm.trim().slice(0,60),i:[]});openIdx=openIdx.map(function(x){return x+1});openIdx.unshift(0);commit();if(edL)fillListsEd($("listsEd"))});

if($("gView"))$("gView").style.marginLeft="auto";
on("gView",function(){G_TABLE=!G_TABLE;save("jv.gtable",G_TABLE);sfx("feed_trocar");renderPanel()});
on("edG",togG);on("edL",togL);

var kc=load("jv.cards",[]);if(!Array.isArray(kc))kc=[];
kc=kc.filter(function(c){return c&&typeof c.se==="string"&&typeof c.en==="string"}).slice(0,200).map(function(c){return{se:sx(c.se,120),en:sx(c.en,400),w:sx(c.w,80),e:sx(c.e,8)}});
var ki=0,kr=false,ke=false,kn={},km=load("jv.view",0),kfl=false;if([0,1,2].indexOf(km)<0)km=0;
function kSave(){save("jv.cards",kc)}
function kReset(){$("cst").textContent="";kn={}}
function kIn(ph,v,m,fn){var t=mk("textarea","ci");t.placeholder=ph;t.value=v;t.maxLength=m;t.rows=2;t.oninput=function(){fn(t.value);kSave()};t.onclick=function(e){e.stopPropagation()};return t}
function kNew(){if(kc.length>=200)return;kc.push({se:"",en:"",w:""});kReset();ki=kc.length-1;kr=true;ke=true;kRender();var t=$("cst").querySelector("textarea");if(t)t.focus()}

function kFill(e,i,o){
  var c=kc[i],ed=o===0&&ke,h=mk("div","ch"),b=mk("div","cb");e.textContent="";
  var hl=mk("div","hl");hl.appendChild(mk("small","","SE"));
  if(ed){var ei=kIn("✨",c.e||"",8,function(v){c.e=v});ei.rows=1;ei.classList.add("em-in");hl.appendChild(ei)}
  else if(c.e)hl.appendChild(mk("span","em",c.e));
  h.appendChild(hl);b.appendChild(mk("small","","ENTÃO"));
  if(ed){h.appendChild(kIn("SE…",c.se,120,function(v){c.se=v}));b.appendChild(kIn("ENTÃO…",c.en,400,function(v){c.en=v}))}
  else{h.appendChild(mk("span","",c.se||"…"));b.appendChild(mk("span","",c.en||"…"))}
  e.className="cc m"+(ed?0:km)+((km===2&&o===0&&kr&&!ed)?" gold":"");
  if(km===2&&!ed){var fc=(o===0&&kr)?b:h;e.appendChild(fc);if(kfl&&o===0)fc.classList.add("fl")}
  else{e.appendChild(h);e.appendChild(b)}
  e.onclick=function(){if(o!==0)kGo(i);else if(km===2&&!ed){kr=!kr;kfl=true;kRender();kfl=false}}}

function kRender(){
  var st=$("cst"),n=kc.length,seen={};
  $("cnum").textContent=n?(ki+1)+"/"+n:"0/0";
  [0,1,-1,2,-2].forEach(function(o){if(!n)return;var i=((ki+o)%n+n)%n;if(seen[i]!==undefined)return;seen[i]=o;
    var e=kn[i];if(!e){e=mk("div","cc");kn[i]=e;st.appendChild(e)}
    e.setAttribute("data-o",o);kFill(e,i,o)});
  Object.keys(kn).forEach(function(k){if(seen[k]===undefined){kn[k].remove();delete kn[k]}});
  $("cedit").hidden=$("cdel").hidden=!n;$("cedit").textContent=ke?"✔️":"✏️"}

function kGo(n){var t=Math.max(1,kc.length);ki=((n%t)+t)%t;kr=false;ke=false;kRender()}

function kFind(from){var q=$("csr").value.trim().toLowerCase();if(!q||!kc.length)return;
  for(var j=0;j<kc.length;j++){var i=(from+j)%kc.length,c=kc[i];
    if((c.se+" "+c.en+" "+c.w).toLowerCase().indexOf(q)>-1){kGo(i);return}}}
$("cback").onclick=toPainel;

/*
$("cprev").onclick=function(){kGo(ki-1)};
$("cnext").onclick=function(){kGo(ki+1)};
*/

$("cnew").onclick=kNew;
if($("crnd"))$("crnd").onclick=function(){var n=kc.length;if(n<2)return;var j;do{j=Math.floor(Math.random()*n)}while(j===ki);kGo(j)};
function kV(){$("cview").textContent=["📄","⚖️","🔄"][km];$("cview").title=["Padrão","Metade","Virar"][km]}
$("cview").onclick=function(){km=(km+1)%3;save("jv.view",km);kr=false;kV();kRender()};
kV();
$("cst").onclick=function(){if(!kc.length)kNew()};
$("csr").oninput=function(){kFind(0)};
$("csr").onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();kFind(ki+1)}};
$("cedit").onclick=function(){sfx("editar");ke=!ke;kr=true;
  if(!ke){var c=kc[ki];if(c&&!c.se&&!c.en&&!c.w){kc.splice(ki,1);kSave();kReset();if(ki>=kc.length)ki=Math.max(0,kc.length-1)}}
  kRender()};
$("cdel").onclick=function(){if(!kc.length)return;jConfirm("Apagar esta carta?",function(){sfx("lixeira");kc.splice(ki,1);kSave();ke=false;kr=false;kReset();if(ki>=kc.length)ki=Math.max(0,kc.length-1);kRender()})};
addEventListener("keydown",function(e){if(location.hash!=="#cartas")return;var t=e.target.tagName;
  if(t==="TEXTAREA"||t==="INPUT"){if(e.key==="Escape")e.target.blur();return}
  if(e.key==="ArrowLeft")kGo(ki-1);else if(e.key==="ArrowRight")kGo(ki+1);else if(e.key==="Escape")toPainel()});
kRender();

/* barra flutuante só com ícones (PC) */
(function(){
  var tabs=document.querySelector(".tabs");if(!tabs||!window.IntersectionObserver)return;
  var f=document.createElement("div");f.id="fnav";f.setAttribute("aria-label","Navegação rápida");document.body.appendChild(f);
  var items=["theme","t-diario","t-painel","t-habitos","t-ajustes"].map(function(id){var o=$(id),el;if(!o)return null;
    if(o.tagName==="A"){el=document.createElement("a");el.href=o.getAttribute("href");if(o.getAttribute("href").charAt(0)!=="#"){el.target="_blank";el.rel="noopener"}}
    else{el=document.createElement("button");el.type="button";el.onclick=function(){o.click()}}
    el.className="pill";f.appendChild(el);return{o:o,el:el}}).filter(Boolean);
  function sync(){items.forEach(function(it){var t=it.o.textContent.trim();it.el.textContent=t.split(" ")[0];it.el.title=t;it.el.setAttribute("aria-label",t);it.el.setAttribute("aria-selected",it.o.getAttribute("aria-selected")||"false")})}
  sync();
  new MutationObserver(sync).observe(tabs,{attributes:true,subtree:true,childList:true,characterData:true});
  new IntersectionObserver(function(e){f.classList.toggle("show",!e[0].isIntersecting)}).observe(tabs);
})();


/* hábitos (visão semanal) */
var HCOR = ["#4c8dff","#9b6bff","#ef6a63","#f39c45","#4cc07a","#2fc4b2","#e970b0","#8a94a8"];
var HDIA = ["SEG","TER","QUA","QUI","SEX","SÁB","DOM"],HDIAL=["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];
var HMES = ["jan.","fev.","mar.","abr.","mai.","jun.","jul.","ago.","set.","out.","nov.","dez."];
function hNum(x){x=parseFloat(String(x).replace(",","."));return isFinite(x)?Math.min(9999999,Math.max(0,Math.round(x*100)/100)):0}
function hFmt(x){return String(x).replace(".",",")}
function hSonoDef(){return{id:"h_sono",n:"Sono",e:"😴",c:"#9b6bff",d:[true,true,true,true,true,true,true],q:true,tp:"s",u:"h",m:8,sMax:90,wMin:480,wMax:600,st:"a"}}
function hClean(o){o=o||{};var out={h:[],log:{}};
  (Array.isArray(o.h)?o.h:[]).slice(0,40).forEach(function(x){if(!x||typeof x.id!=="string")return;
    var d=Array.isArray(x.d)?x.d.slice(0,7).map(function(v){return !!v}):[];while(d.length<7)d.push(true);
    var tp=(x.tp==="h"||x.tp==="r"||x.tp==="s"||x.tp==="l")?x.tp:"n";
    var xpObj={id:sx(x.id,30),n:sx(x.n,60),e:sx(x.e,12),c:/^#[0-9a-f]{6}$/i.test(x.c)?x.c:HCOR[0],d:d,q:!!x.q,tp:tp,hd:x.hd==="after"?"after":"before",u:sx(x.u,20),m:tp==="h"?Math.min(1439,hNum(x.m)):(hNum(x.m)||1),st:(x.st==="p"||x.st==="x")?x.st:"a"};
    if(tp==="l"){xpObj.it=(Array.isArray(x.it)?x.it:[]).slice(0,20).map(function(s){return sx(s,80)}).filter(Boolean);xpObj.num=!!x.num}
    if(tp==="s"){
      xpObj.mx=typeof x.mx==="number"&&x.mx>=xpObj.m?Math.min(18,x.mx):10;
      xpObj.sMd=(x.sMd==="after"||x.sMd==="between")?x.sMd:"before";
      xpObj.sMin=typeof x.sMin==="number"?x.sMin:1380;
      xpObj.sMax=typeof x.sMax==="number"?x.sMax:90;
      xpObj.wMd=(x.wMd==="before"||x.wMd==="after")?x.wMd:"between";
      xpObj.wMin=typeof x.wMin==="number"?x.wMin:480;
      xpObj.wMax=typeof x.wMax==="number"?x.wMax:600;
    }
    if(typeof x.xp==="number"&&isFinite(x.xp)&&x.xp>=0)xpObj.xp=Math.round(x.xp);
    out.h.push(xpObj)});
  if(!o.noSono&&!out.h.some(function(x){return x.tp==="s"}))out.h.unshift(hSonoDef());
  var L=(o.log&&typeof o.log==="object")?o.log:{};
  Object.keys(L).slice(0,4000).forEach(function(k){if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!L[k]||typeof L[k]!=="object")return;
    var r={};Object.keys(L[k]).forEach(function(id){var v=L[k][id]==="p"?"p":hNum(L[k][id]);if(v)r[sx(id,30)]=v});
    if(Object.keys(r).length)out.log[k]=r});
  out.noSono=!!o.noSono;
  return out}
var HB=hClean(load("jv.hab",null)),hwk=0;
var hEd=false;
function hSave(){if(!save("jv.hab",HB))alert("Sem espaço no navegador!")}
function hKey(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function hMon(){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)+hwk*7);return d}
function hDay(m,i){var d=new Date(m);d.setDate(d.getDate()+i);return d}
function hIso(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);return Math.ceil(((t-new Date(Date.UTC(t.getUTCFullYear(),0,1)))/864e5+1)/7)}
function hVal(h,k){var r=HB.log[k],v=r&&r[h.id];return typeof v==="number"?v:0}
function hSkip(h,k){var r=HB.log[k];return !!(r&&r[h.id]==="p")}
function hSonoDec(v){if(!v||v<=0)return null;var s=Math.floor((v-1)/1440),w=(v-1)%1440,dur=w>=s?(w-s):(1440-s+w);return{s:s,w:w,dur:dur,hrs:dur/60}}
function hSonoRuleOk(m,md,a,b,isNight){
  function n(x){return isNight&&x<720?x+1440:x}
  var mm=n(m),aa=n(a),bb=n(b);
  if(md==="after")return mm>=aa;
  if(md==="between")return bb>=aa?(mm>=aa&&mm<=bb):(mm>=aa||mm<=bb);
  return mm<=bb;
}
function hHoraOk(h,m){return h.hd==="after"?m>=h.m:m<=h.m}
function hSonoHrsOk(h,hrs){var mn=h.m||8,mx=h.mx!=null?h.mx:10;return hrs>=mn&&hrs<=mx}
function hListCount(h,v){var tot=(h.it&&h.it.length)||0,dn=0;if(typeof v==="number"&&v>0)for(var i=0;i<tot;i++)if(v&(1<<i))dn++;return[dn,tot]}
function hDone(h,v){if(h.tp==="l"){var c=hListCount(h,v);return c[1]>0&&c[0]>=c[1]}if(h.tp==="s"){var d=hSonoDec(v);return !!d&&hSonoHrsOk(h,d.hrs)}if(h.tp==="r")return v===1;if(h.tp==="h")return v>0&&hHoraOk(h,v-1);return h.q?v>=h.m:v>0}
function hMiss(h,v){if(h.tp==="s"){var d=hSonoDec(v);return !!d&&!hSonoHrsOk(h,d.hrs)}if(h.tp==="r")return v===2;return h.tp==="h"&&v>0&&!hHoraOk(h,v-1)}
function hMin(s){var m=/^(\d{1,2}):(\d{2})$/.exec(String(s).trim());if(!m)return -1;var a=+m[1],b=+m[2];return a>23||b>59?-1:a*60+b}
function hHM(x){x=Math.round(x);return ("0"+Math.floor(x/60)).slice(-2)+":"+("0"+(x%60)).slice(-2)}

// agr dá XP
function hWeekFull(h,k){
  var d=new Date(k+"T12:00:00"),m=new Date(d),tk=hKey(new Date());
  m.setDate(m.getDate()-((m.getDay()+6)%7));
  var prev=0,feitos=0;
  for(var i=0;i<7;i++){
    var dk=hKey(hDay(m,i)),sk=hSkip(h,dk),fut=h.tp==="r"&&dk>tk;
    if(h.d[i]&&!sk){prev++;if(!fut&&hDone(h,hVal(h,dk)))feitos++}
  }
  return prev>0&&feitos===prev;
}

function hCalcXP(h,v){
  if(v==="p"||!v||v<=0||(h.tp==="r"&&v!==1))return 0;
  var base=(typeof h.xp==="number")?h.xp:XPC.hab;
  if(h.tp==="l"){var c=hListCount(h,v);return c[1]?Math.ceil(Math.min(1,c[0]/c[1])*base):0}
  if(h.tp==="s"){var d=hSonoDec(v);if(!d)return 0;var mn=h.m||8,mx=h.mx!=null?h.mx:10;return d.hrs>mx?Math.ceil(Math.max(0,mx/d.hrs)*base):Math.ceil(Math.min(1,d.hrs/mn)*base)}
  if(h.tp==="h")return hHoraOk(h,v-1)?base:0;
  if(h.q)return Math.ceil((v/h.m)*base);
  return base;
}

function hSet(h,k,v){
  var prevV=hVal(h,k),prevPts=hCalcXP(h,prevV),prevW=hWeekFull(h,k);
  v=v==="p"?"p":hNum(v);
  if(v){(HB.log[k]=HB.log[k]||{})[h.id]=v}
  else if(HB.log[k]){delete HB.log[k][h.id];if(!Object.keys(HB.log[k]).length)delete HB.log[k]}
  var nowPts=hCalcXP(h,v),nowW=hWeekFull(h,k);
  var bonus=(!prevW&&nowW)?XPC.habW:((prevW&&!nowW)?-XPC.habW:0);
  var diff=(nowPts-prevPts)+bonus;
  if(diff!==0)addXP(diff,(!prevW&&nowW)?"habito_semana":"habito",(!prevW&&nowW)?"Hábito 100% semana: "+h.n:"Hábito: "+h.n);
  hSave();hRender();
}

function ov(fora,noSfx){
  if(!noSfx)sfx("open");
  var o=mk("div","ov");
  o._close=function(){if(o.parentNode){sfx("close");o.remove()}};
  if(fora)o.onclick=function(e){if(e.target===o)o._close()};
  document.body.appendChild(o);
  return o;
}
function jConfirm(msg,okFn,okTxt,noTxt){
  var o=ov(true),bx=mk("div","rbox hq-box"),xb=mk("button","hx","✕");
  bx.style.zIndex="60";o.style.zIndex="60";o.appendChild(bx);
  xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o._close()};bx.appendChild(xb);
  bx.appendChild(mk("div","hbig","⚠️"));
  bx.appendChild(mk("p","note",msg));
  bx.lastChild.style.cssText="text-align:center;color:var(--ink);font-size:16px;font-weight:700;margin:4px 0";
  var r=mk("div","hbt");
  var bOk=btn(okTxt||"✓ Sim",function(){if(o.parentNode)o.remove();if(okFn)okFn()});
  bOk.className+=" hno";
  var bNo=btn(noTxt||"Cancelar",function(){o._close()});
  r.appendChild(bNo);r.appendChild(bOk);bx.appendChild(r);
}
function jDatePick(opt){
  opt=opt||{};
  var tk=hKey(new Date()),raw=String(opt.val||tk);
  var selD=raw.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(selD))selD=tk;
  var selT=raw.length>=16?raw.slice(11,16):"09:00";
  var curM=new Date(selD+"T12:00:00");
  var o=ov(true),bx=mk("div","rbox hq-box jdp-box"),xb=mk("button","hx","✕");
  o.appendChild(bx);
  xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o._close()};bx.appendChild(xb);
  bx.appendChild(mk("b","hnm",opt.onlyTime?"⏰ Escolher horário":(opt.withTime?"📅 Data e hora":"📅 Escolher data")));
  var calBox=mk("div","jdp-cal");
  function drawCal(){
    calBox.textContent="";
    if(opt.onlyTime)return;
    var y=curM.getFullYear(),m=curM.getMonth(),n=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7;
    var nav=mk("div","hh-nav"),ar=mk("div","hh-arr");
    nav.appendChild(btn("Hoje",function(){if(opt.max&&tk>opt.max)return;curM=new Date();selD=tk;sfx("hoje");drawCal()}));
    nav.appendChild(mk("b","",DMES[m]+" "+y));
    ar.appendChild(btn("‹",function(){curM=new Date(y,m-1,1);sfx("mes_passar");drawCal()}));
    ar.appendChild(btn("›",function(){curM=new Date(y,m+1,1);sfx("mes_passar");drawCal()}));
    nav.appendChild(ar);calBox.appendChild(nav);
    var g=mk("div","dgrid jdp-grid");
    HDIA.forEach(function(d){g.appendChild(mk("small","dwd",d))});
    for(var i=0;i<off;i++)g.appendChild(mk("span"));
    for(var d=1;d<=n;d++)(function(day){
      var k=y+"-"+("0"+(m+1)).slice(-2)+"-"+("0"+day).slice(-2);
      var dis=opt.max&&k>opt.max;
      var c=mk("button","dc"+(k===tk?" hoje":"")+(k===selD?" sel":""));
      c.type="button";c.textContent=String(day);c.disabled=!!dis;
      if(dis)c.style.opacity="0.3";
      c.onclick=function(){selD=k;drawCal()};
      g.appendChild(c);
    })(d);
    calBox.appendChild(g);
  }
  drawCal();
  bx.appendChild(calBox);
  var ti=null;
  if(opt.withTime){
    var tr=mk("div","rw ctr");tr.style.marginTop="6px";
    tr.appendChild(mk("span","note","⏰ Horário:"));
    ti=mk("input");ti.type="time";ti.value=selT;ti.style.cssText="width:auto;font-size:24px;padding:6px 12px";
    tr.appendChild(ti);bx.appendChild(tr);
  }
  var ft=mk("div","hbt");
  var bOk=btn("✓ Confirmar",function(){
    var res=opt.withTime?(selD+"T"+(ti&&ti.value?ti.value:selT)):selD;
    o._close();
    if(opt.onPick)opt.onPick(res);
  });
  bOk.className+=" hok";
  ft.appendChild(bOk);
  ft.appendChild(btn("Cancelar",function(){o._close()}));
  bx.appendChild(ft);
}
document.addEventListener("click",function(e){
  var b=e.target&&e.target.closest&&e.target.closest(".ov .hx");
  if(b){
    var o=b.closest(".ov");
    if(o&&!o._hxHooked){o._hxHooked=true;sfx("close")}
  }
},true);
addEventListener("keydown",function(e){if(e.key!=="Escape")return;var o=document.querySelectorAll(".ov");if(o.length){var last=o[o.length-1];last._close?last._close():last.remove()}});

function hRow(h,mon,tk){
  var r=mk("div","hrow"),inf=mk("div","hinfo"),ds=mk("div","hdays"),feitos=0,prev=0,tm=h.tp==="h",rv=h.tp==="r",sn=h.tp==="s",ls=h.tp==="l";
  [0,1,2,3,4,5,6].forEach(function(i){
    var dd=hDay(mon,i),k=hKey(dd),v=hVal(h,k),sk=hSkip(h,k),on=h.d[i],fut=rv&&k>tk,ok=!sk&&!fut&&hDone(h,v),ms=!sk&&!fut&&hMiss(h,v),lc=ls?hListCount(h,v):[0,0];
    var c=mk("button","hc"+(sn?" sono-c":"")+(on?"":" off")+(k===tk?" hoje":"")+(ok?" full":"")+(ms?" miss":"")+(sk?" skip":""));c.type="button";
    c.style.setProperty("--c",h.c);
    c.style.setProperty("--f",ls?(lc[1]?Math.round(lc[0]/lc[1]*100)+"%":"0%"):((tm||rv||sn)?(ok?"100%":"0%"):Math.round((h.q?Math.min(1,v/h.m):(v>0?1:0))*100)+"%"));
    c.setAttribute("aria-label",h.n+", "+HDIAL[i]+" "+dd.getDate()+(ok?", feito":ms?(rv?", recaiu":", fora da meta"):""));
    if(on&&!sk){prev++;if(ok)feitos++}
    var sp=mk("span","");
    if(sk)sp.textContent="⊘";
    else if(sn){
      var sd=hSonoDec(v);
      if(sd){
        var okS=hSonoRuleOk(sd.s,h.sMd||"before",h.sMin!=null?h.sMin:1380,h.sMax!=null?h.sMax:90,true);
        var okW=hSonoRuleOk(sd.w,h.wMd||"between",h.wMin!=null?h.wMin:480,h.wMax!=null?h.wMax:600,false);
        sp.appendChild(mk("small",okS?"ok":"no",hHM(sd.s)));
        sp.appendChild(mk("b","",Math.floor(sd.dur/60)+"h"+("0"+(sd.dur%60)).slice(-2)));
        sp.appendChild(mk("small",okW?"ok":"no",hHM(sd.w)));
      }
    }
    else if(ls)sp.textContent=ok?"✓":(lc[0]?lc[0]+"/"+lc[1]:"");
    else if(rv)sp.textContent=ms?"✕":(ok?"✓":"");
    else if(tm)sp.textContent=v?hHM(v-1):"";
    else if(h.q)sp.textContent=v?hFmt(v):"";
    else sp.textContent=ok?"✓":"";
    c.appendChild(sp);
    c.onclick=function(){if(ls)hList(h,k,dd);else if(sn)hSono(h,k);else if(tm)hTime(h,k);else if(rv)hRev(h,k);else if(h.q)hQtd(h,k);else hSet(h,k,v?0:1)};
    ds.appendChild(c)});
  var ic=mk("button","hic",h.e||"•");ic.type="button";ic.setAttribute("aria-label","Editar "+h.n);ic.onclick=function(){hEdit(h)};
  var tx=mk("div","htx");tx.onclick=function(){hEdit(h)};tx.appendChild(mk("b","",h.n||"Sem nome"));
  if(ls&&h.it&&h.it.length)tx.appendChild(mk("small","",h.it.length+(h.it.length===1?" item":" itens")));
  else if(h.q){
    var snTxt="";
    if(sn){
      var sLbl=h.sMd==="between"?hHM(h.sMin!=null?h.sMin:1380)+"-"+hHM(h.sMax):(h.sMd==="after"?"≥":"≤")+hHM(h.sMd==="after"?(h.sMin!=null?h.sMin:1380):h.sMax);
      var wLbl=h.wMd==="before"?"≤"+hHM(h.wMax):(h.wMd==="after"?"≥"+hHM(h.wMin):hHM(h.wMin)+"-"+hHM(h.wMax));
      var mxV=h.mx!=null?h.mx:10;
      snTxt="meta "+hFmt(h.m)+"h–"+hFmt(mxV)+"h · dormir "+sLbl+" · acordar "+wLbl;
    }
    tx.appendChild(mk("small","",sn?snTxt:(tm?(h.hd==="after"?"depois de ":"antes de ")+hHM(h.m):"meta "+hFmt(h.m)+(h.u?" "+h.u:""))));
  }

  var pr=mk("div","hpr"),pb=mk("span","pb"),pf=mk("i");pf.style.width=(prev?Math.round(feitos/prev*100):0)+"%";pf.style.background=h.c;
  pb.appendChild(pf);pr.appendChild(pb);pr.appendChild(mk("span","",feitos+"/"+prev));

if(prev&&feitos===prev){r.classList.add("hall");r.style.setProperty("--c",h.c)}
  
if(hEd){var ar=mk("div","hmv"),p=HB.h.indexOf(h),up=mk("button","pill","▲"),dn=mk("button","pill","▼");up.onclick=function(){if(p>0){HB.h.splice(p-1,0,HB.h.splice(p,1)[0]);hSave();hRender()}};dn.onclick=function(){if(p<HB.h.length-1){HB.h.splice(p+1,0,HB.h.splice(p,1)[0]);hSave();hRender()}};ar.appendChild(up);ar.appendChild(dn);r.appendChild(ar);r.classList.add("hedit")}
  inf.appendChild(ic);inf.appendChild(tx);inf.appendChild(pr);r.appendChild(inf);r.appendChild(ds);return r}

function hRev(h,k){
  var o=ov(true),bx=mk("div","rbox hq-box"),v=hVal(h,k),sk=hSkip(h,k);o.appendChild(bx);
  var xb=mk("button","hx","✕");xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};bx.appendChild(xb);
  bx.appendChild(mk("div","hbig",h.e||"•"));
  bx.appendChild(mk("b","hnm",h.n));
  bx.appendChild(mk("small","note",k.slice(8)+"/"+k.slice(5,7)));
  bx.appendChild(mk("p","hst "+(v===2?"no":(v===1?"ok":"")),sk?"Dia pulado":(v===1?"✓ Venceu o dia sem usar!":(v===2?"✕ Recaída registrada":"Ainda não marcado"))));
  var r1=mk("div","hbt"),b1=btn("✓ Consegui",function(){hSet(h,k,1);o.remove()}),b2=btn("✕ Recaí",function(){hSet(h,k,2);o.remove()});
  b1.className+=" hok";b2.className+=" hno";
  r1.appendChild(b1);r1.appendChild(b2);bx.appendChild(r1);
  var r2=mk("div","hbt"),bp=btn(sk?"Reativar dia":"⊘ Pular dia",function(){hSet(h,k,sk?0:"p");o.remove()});
  bp.className+=" hpu";
  r2.appendChild(bp);
  r2.appendChild(btn("↺ Reiniciar",function(){hSet(h,k,0);o.remove()}));bx.appendChild(r2);
}

function hSono(h,k,dd){
  dd=dd||new Date(k+"T12:00:00");
  var o=ov(true),bx=mk("div","rbox hq-box"),hj=k===hKey(new Date());o.appendChild(bx);
  var xb=mk("button","hx","✕");xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};bx.appendChild(xb);
  bx.appendChild(mk("div","hbig",h.e||"😴"));
  bx.appendChild(mk("b","hnm",h.n));
  bx.appendChild(mk("small","note",hj?"Hoje":HDIAL[(dd.getDay()+6)%7]+", "+dd.getDate()+" "+HMES[dd.getMonth()]));
  var v0=hVal(h,k),s0=v0?Math.floor((v0-1)/1440):90,w0=v0?(v0-1)%1440:540;
  var rIn=mk("div","hbt"),c1=mk("div",""),c2=mk("div","");
  c1.appendChild(mk("small","note","🌙 Dormi às"));
  var t1=mk("input","hq");t1.type="time";t1.value=hHM(s0);c1.appendChild(t1);
  c2.appendChild(mk("small","note","⛅ Acordei às"));
  var t2=mk("input","hq");t2.type="time";t2.value=hHM(w0);c2.appendChild(t2);
  rIn.appendChild(c1);rIn.appendChild(c2);bx.appendChild(rIn);
  var st=mk("p","hst");bx.appendChild(st);
  var cnd=mk("small","note","");cnd.style.textAlign="center";bx.appendChild(cnd);
  function calc(){
    var m1=hMin(t1.value),m2=hMin(t2.value);
    if(m1<0||m2<0){st.textContent="";cnd.textContent="";return -1}
    var dur=m2>=m1?(m2-m1):(1440-m1+m2),hrs=dur/60,ok=hSonoHrsOk(h,hrs),mxV=h.mx!=null?h.mx:10;
    st.className="hst "+(ok?"ok":"no");
    st.textContent=(ok?"✅ ":"❌ ")+Math.floor(dur/60)+"h"+("0"+(dur%60)).slice(-2)+" dormidas (meta "+hFmt(h.m)+"h–"+hFmt(mxV)+"h)";
    var okS=hSonoRuleOk(m1,h.sMd||"before",h.sMin!=null?h.sMin:1380,h.sMax!=null?h.sMax:90,true);
    var okW=hSonoRuleOk(m2,h.wMd||"between",h.wMin!=null?h.wMin:480,h.wMax!=null?h.wMax:600,false);
    cnd.textContent=(okS?"🌙 Dormiu no horário ✓":"🌙 Dormiu fora ✓".replace("✓","✕"))+" · "+(okW?"⛅ Acordou na janela ✓":"⛅ Acordou fora ✕");
    return m1*1440+m2+1;
  }
  t1.oninput=t2.oninput=calc;calc();
  var r1=mk("div","hbt"),sv=btn("✓ Salvar",function(){var code=calc();if(code<0){alert("Preencha os dois horários");return}hSet(h,k,code);o.remove()});
  sv.className+=" hok";r1.appendChild(sv);r1.appendChild(btn("Continuo depois",function(){o.remove()}));bx.appendChild(r1);
  var r2=mk("div","hbt");
  r2.appendChild(btn("⊘ Pular "+(hj?"hoje":"este dia"),function(){hSet(h,k,"p");o.remove()}));
  r2.appendChild(btn("↺ Reiniciar",function(){hSet(h,k,0);o.remove()}));bx.appendChild(r2);
}

function hHora(h,k,dd){
  dd=dd||new Date(k+"T12:00:00");
  var o=ov(true),bx=mk("div","rbox hq-box"),hj=k===hKey(new Date());o.appendChild(bx);
  var xb=mk("button","hx","✕");xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};bx.appendChild(xb);
  bx.appendChild(mk("div","hbig",h.e||"•"));
  bx.appendChild(mk("b","hnm",h.n));
  bx.appendChild(mk("small","note",hj?"Hoje":HDIAL[(dd.getDay()+6)%7]+", "+dd.getDate()+" "+HMES[dd.getMonth()]));
  bx.appendChild(mk("small","note",(h.hd==="after"?"Depois de ":"Antes de ")+hHM(h.m)));
  var ti=mk("input","hq");ti.type="time";var v0=hVal(h,k);ti.value=v0?hHM(v0-1):"";ti.setAttribute("aria-label","Horário registrado");
  bx.appendChild(ti);
  var st=mk("p","hst");bx.appendChild(st);
  function prev(m){var ok=hHoraOk(h,m);st.className="hst "+(m<0?"":(ok?"ok":"no"));st.textContent=m<0?"":(ok?"✅ Dentro da meta":"❌ Fora da meta")}
  ti.oninput=function(){prev(hMin(ti.value))};
  prev(hMin(ti.value));
  var r1=mk("div","hbt"),sv=btn("✓ Salvar",function(){var m=hMin(ti.value);if(m<0){alert("Escolha um horário");return}hSet(h,k,m+1);o.remove()});
  sv.className+=" hok";r1.appendChild(sv);r1.appendChild(btn("Continuo depois",function(){o.remove()}));bx.appendChild(r1);
  var r2=mk("div","hbt");
  r2.appendChild(btn("⊘ Pular "+(hj?"hoje":"este dia"),function(){hSet(h,k,"p");o.remove()}));
  r2.appendChild(btn("↺ Reiniciar",function(){hSet(h,k,0);o.remove()}));bx.appendChild(r2)}

function hQtd(h,k,dd){
  dd=dd||new Date(k+"T12:00:00");
  var o=ov(true),bx=mk("div","rbox hq-box"),hj=k===hKey(new Date()),u=h.u?" "+h.u:"";o.appendChild(bx);
  var xb=mk("button","hx","✕");xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};bx.appendChild(xb);
  bx.appendChild(mk("div","hbig",h.e||"•"));
  bx.appendChild(mk("b","hnm",h.n));
  bx.appendChild(mk("small","note",hj?"Hoje, até agora":HDIAL[(dd.getDay()+6)%7]+", "+dd.getDate()+" "+HMES[dd.getMonth()]));
  var nb=mk("div","hnum"),pb=mk("span","pb big"),pf=mk("i"),fl=mk("small","note");
  pf.style.background=h.c;pb.appendChild(pf);
  function draw(){var v=hVal(h,k);nb.textContent="";nb.appendChild(mk("b","",hFmt(v)));nb.appendChild(mk("span","",(h.u?h.u+" ":"")+"de "+hFmt(h.m)));
    pf.style.width=Math.min(100,Math.round(v/h.m*100))+"%";
    var extra=Math.round((v-h.m)*100)/100;
    fl.textContent=v>=h.m?(extra>0?"Meta batida 🎉 (+"+hFmt(extra)+u+")":"Meta batida 🎉"):"faltam "+hFmt(Math.round((h.m-v)*100)/100)+u}
  function add(n){hSet(h,k,Math.max(0,hVal(h,k)+n));draw()}
  bx.appendChild(nb);bx.appendChild(pb);bx.appendChild(fl);
  var r1=mk("div","hbt p4");
  [0.5,1,2].forEach(function(n){r1.appendChild(btn("+ "+hFmt(n)+u,function(){add(n)}))});
  var mn=btn("−",function(){add(-1)});mn.className+=" hm";mn.setAttribute("aria-label","Diminuir 1");r1.appendChild(mn);
  bx.appendChild(r1);
  var r2=mk("div","hbt in"),ot=mk("input");ot.type="text";ot.inputMode="decimal";ot.placeholder="outro valor";ot.setAttribute("aria-label","Outro valor");
  function somar(){var n=parseFloat(String(ot.value).replace(",","."));if(isFinite(n)&&n){add(n);ot.value=""}}
  ot.onkeydown=function(e){if(e.key==="Enter")somar()};
  r2.appendChild(ot);r2.appendChild(btn("+ Somar",somar));bx.appendChild(r2);
  var r3=mk("div","hbt"),mt=btn("✓ Bati a meta",function(){if(hVal(h,k)<h.m)hSet(h,k,h.m);o.remove()});mt.className+=" hok";
  r3.appendChild(mt);r3.appendChild(btn("Continuo depois",function(){o.remove()}));bx.appendChild(r3);
  var r4=mk("div","hbt");
  var sk=btn("⊘ Pular "+(hj?"hoje":"este dia"),function(){hSet(h,k,"p");o.remove()});
  r4.appendChild(sk);r4.appendChild(btn("↺ Reiniciar",function(){hSet(h,k,0);o.remove()}));bx.appendChild(r4);
  draw()}


function hList(h,k,dd){
  dd=dd||new Date(k+"T12:00:00");
  var o=ov(true),bx=mk("div","rbox hq-box"),hj=k===hKey(new Date()),items=h.it||[];o.appendChild(bx);
  var xb=mk("button","hx","✕");xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};bx.appendChild(xb);
  bx.appendChild(mk("div","hbig",h.e||"☑️"));
  bx.appendChild(mk("b","hnm",h.n));
  bx.appendChild(mk("small","note",hj?"Hoje":HDIAL[(dd.getDay()+6)%7]+", "+dd.getDate()+" "+HMES[dd.getMonth()]));
  var pb=mk("span","pb big"),pf=mk("i"),fl=mk("small","note"),ul=mk("ul");
  pf.style.background=h.c;pb.appendChild(pf);ul.style.cssText="width:100%;text-align:left;margin:4px 0;max-height:42vh;overflow-y:auto;padding-right:4px";
  function draw(){
    var mask=hVal(h,k),dn=0;ul.textContent="";
    items.forEach(function(txt,idx){
      var on=!!(mask&(1<<idx));if(on)dn++;
      var li=mk("li","it"+(on?" done":"")),cb=mk("input");cb.type="checkbox";cb.checked=on;
      cb.onchange=function(){var m2=hVal(h,k);m2=cb.checked?(m2|(1<<idx)):(m2&~(1<<idx));hSet(h,k,m2);draw()};
      li.appendChild(cb);li.appendChild(mk("span","",(h.num?(idx+1)+". ":"")+txt));ul.appendChild(li);
    });
    pf.style.width=(items.length?Math.round(dn/items.length*100):0)+"%";
    fl.textContent=dn>=items.length?"Tudo concluído 🎉":dn+" de "+items.length+" feitos";
  }
  bx.appendChild(pb);bx.appendChild(fl);bx.appendChild(ul);
  var r1=mk("div","hbt"),mt=btn("✓ Marcar tudo",function(){hSet(h,k,(1<<items.length)-1);o.remove()});mt.className+=" hok";
  r1.appendChild(mt);r1.appendChild(btn("Continuo depois",function(){o.remove()}));bx.appendChild(r1);
  var r2=mk("div","hbt");
  r2.appendChild(btn("⊘ Pular "+(hj?"hoje":"este dia"),function(){hSet(h,k,"p");o.remove()}));
  r2.appendChild(btn("↺ Reiniciar",function(){hSet(h,k,0);o.remove()}));bx.appendChild(r2);
  draw();
}

function hEdit(h,noSfx){
  var nw=!h,d=nw?{id:"h"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),n:"",e:"✅",c:HCOR[HB.h.length%HCOR.length],d:[true,true,true,true,true,true,true],q:false,tp:"n",u:"",m:1,after:false,st:"a"}:JSON.parse(JSON.stringify(h));
  var o=ov(true,noSfx),bx=mk("div","rbox hed");o.appendChild(bx);
  var xb=mk("button","hx","✕");xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};bx.appendChild(xb);
  bx.appendChild(mk("h2","",nw?"Novo hábito":"Editar hábito"));
  var top=mk("div","rw");
  var ei=mk("input","sm");ei.type="text";ei.maxLength=12;ei.value=d.e;ei.placeholder="💧";ei.setAttribute("aria-label","Emoji");ei.oninput=function(){d.e=ei.value};
  var ni=mk("input");ni.type="text";ni.maxLength=60;ni.value=d.n;ni.placeholder="Nome do hábito";ni.setAttribute("aria-label","Nome do hábito");ni.oninput=function(){d.n=ni.value};
  top.appendChild(ei);top.appendChild(ni);bx.appendChild(top);
  bx.appendChild(mk("p","hlb","Quais dias?"));
  var pr=mk("div","rw ctr"),dw=mk("div","hdsel");
  function paint(){dw.textContent="";HDIAL.forEach(function(n,i){var b=mk("button","hdb"+(d.d[i]?" on":""),n);b.type="button";b.onclick=function(){d.d[i]=!d.d[i];paint()};dw.appendChild(b)})}
  [["Todo dia",[1,1,1,1,1,1,1]],["Dias úteis",[1,1,1,1,1,0,0]],["Fim de semana",[0,0,0,0,0,1,1]]].forEach(function(p){pr.appendChild(btn(p[0],function(){d.d=p[1].map(Boolean);paint()}))});
  bx.appendChild(pr);bx.appendChild(dw);paint();
  if(d.tp==="s"){
    bx.appendChild(mk("p","hlb","Regras do Sono"));
    var c1=mk("div","sn-card"),sr1=mk("div","rw"),smi=mk("input","sm"),smx=mk("input","sm");
    smi.type="text";smi.inputMode="decimal";smi.value=hFmt(d.m||8);smi.style.cssText="width:46px;min-width:0;padding:8px 4px;text-align:center";smi.setAttribute("aria-label","Mínimo de horas");
    smx.type="text";smx.inputMode="decimal";smx.value=hFmt(d.mx!=null?d.mx:10);smx.style.cssText="width:46px;min-width:0;padding:8px 4px;text-align:center";smx.setAttribute("aria-label","Máximo de horas");
    function syncH(){var a=hNum(smi.value)||8,b=hNum(smx.value)||10;if(b<a)b=a;d.m=a;d.mx=b}
    smi.oninput=smx.oninput=syncH;
    sr1.appendChild(mk("span","","Meta de horas:"));sr1.appendChild(smi);sr1.appendChild(mk("span","note","até"));sr1.appendChild(smx);
    c1.appendChild(sr1);bx.appendChild(c1);

    function makeModeSel(val,onChg){
      var s=mk("select","sn-sel");
      [["before","antes de"],["after","depois de"],["between","entre"]].forEach(function(op){
        var o=document.createElement("option");o.value=op[0];o.textContent=op[1];s.appendChild(o);
      });
      s.value=val;s.onchange=function(){onChg(s.value)};return s;
    }

    var sMd=d.sMd||"before";
    var c2=mk("div","sn-card"),sr2=mk("div","rw"),sp2=mk("div","sn-pair"),st1=mk("input"),st2=mk("input");
    st1.type=st2.type="time";
    st1.value=hHM(d.sMin!=null?d.sMin:1380);
    st2.value=hHM(d.sMax!=null?d.sMax:90);
    st1.oninput=function(){var x=hMin(st1.value);if(x>=0)d.sMin=x};
    st2.oninput=function(){var x=hMin(st2.value);if(x>=0)d.sMax=x};
    function syncS(){
      d.sMd=sMd;
      st1.hidden=(sMd==="before");
      st2.hidden=(sMd==="after");
      sp2.classList.toggle("one",sMd!=="between");
    }
    syncS();
    sr2.appendChild(mk("span","","🌙 Dormir"));
    sr2.appendChild(makeModeSel(sMd,function(v){sMd=v;syncS()}));
    sp2.appendChild(st1);sp2.appendChild(st2);
    c2.appendChild(sr2);c2.appendChild(sp2);bx.appendChild(c2);

    var wMd=d.wMd||"between";
    var c3=mk("div","sn-card"),sr3=mk("div","rw"),sp3=mk("div","sn-pair"),w1=mk("input"),w2=mk("input");
    w1.type=w2.type="time";
    w1.value=hHM(d.wMin!=null?d.wMin:480);
    w2.value=hHM(d.wMax!=null?d.wMax:600);
    w1.oninput=function(){var x=hMin(w1.value);if(x>=0)d.wMin=x};
    w2.oninput=function(){var x=hMin(w2.value);if(x>=0)d.wMax=x};
    function syncW(){
      d.wMd=wMd;
      w1.hidden=(wMd==="before");
      w2.hidden=(wMd==="after");
      sp3.classList.toggle("one",wMd!=="between");
    }
    syncW();
    sr3.appendChild(mk("span","","⛅ Acordar"));
    sr3.appendChild(makeModeSel(wMd,function(v){wMd=v;syncW()}));
    sp3.appendChild(w1);sp3.appendChild(w2);
    c3.appendChild(sr3);c3.appendChild(sp3);bx.appendChild(c3);
  }else{
    bx.appendChild(mk("p","hlb","Como acompanhar?"));
    var md=mk("div","rw"),qr=mk("div","rw"),tr=mk("div","rw"),lr=mk("div",""),bs={};
    d.it=Array.isArray(d.it)?d.it.slice():[];
    var ui=mk("input");ui.type="text";ui.maxLength=20;ui.value=d.u;ui.placeholder="Unidade (copos, páginas, km)";ui.setAttribute("aria-label","Unidade");ui.oninput=function(){d.u=ui.value};
    var mi=mk("input","sm");mi.type="text";mi.inputMode="decimal";mi.value=hFmt(d.m);mi.placeholder="Meta";mi.setAttribute("aria-label","Meta");mi.oninput=function(){d.m=hNum(mi.value)};
    var ti=mk("input");ti.type="time";ti.value=hHM(d.m);ti.setAttribute("aria-label","Horário limite");ti.oninput=function(){var x=hMin(ti.value);if(x>=0)d.m=x};
    var hdBtn=btn(d.hd==="after"?"⏭️ Depois de":"⏮️ Antes de",function(){d.hd=d.hd==="after"?"before":"after";hdBtn.textContent=d.hd==="after"?"⏭️ Depois de":"⏮️ Antes de"});
    qr.appendChild(mi);qr.appendChild(ui);tr.appendChild(ti);tr.appendChild(hdBtn);

    var lList=mk("div",""),lIn=mk("input"),lAddRow=mk("div","rw");
    lIn.type="text";lIn.maxLength=80;lIn.placeholder="Novo subitem (ex.: Escovar dentes)";
    function drawSubEd(){
      lList.textContent="";
      d.it.forEach(function(txt,idx){
        var si=mk("input");si.type="text";si.maxLength=80;si.value=txt;si.oninput=function(){d.it[idx]=si.value};
        lList.appendChild(rw([
          si,
          btn("▲",function(){if(idx>0){d.it.splice(idx-1,0,d.it.splice(idx,1)[0]);drawSubEd()}}),
          btn("▼",function(){if(idx<d.it.length-1){d.it.splice(idx+1,0,d.it.splice(idx,1)[0]);drawSubEd()}}),
          btn("✕",function(){d.it.splice(idx,1);drawSubEd()})
        ]));
      });
    }
    function addSubLines(raw){
      String(raw||"").split(/\r?\n/).forEach(function(line){
        var v=line.replace(/^\s*(?:[-*•+]|\d+[.)]|\[[ xX]?\])\s*/,"").trim().slice(0,80);
        if(v&&d.it.length<20)d.it.push(v);
      });
      drawSubEd();
    }
    function addSubItem(){if(!lIn.value.trim())return;addSubLines(lIn.value);lIn.value=""}
    lIn.onpaste=function(e){
      var txt=(e.clipboardData||window.clipboardData).getData("text");
      if(txt&&/\r?\n/.test(txt)){e.preventDefault();addSubLines(txt);lIn.value=""}
    };
    lIn.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();addSubItem()}};
    var numBtn=btn(d.num?"🔢 Numerar: ON":"🔢 Numerar: OFF",function(){d.num=!d.num;numBtn.textContent=d.num?"🔢 Numerar: ON":"🔢 Numerar: OFF"});
    numBtn.classList.add("hopt");
    lAddRow.appendChild(lIn);lAddRow.appendChild(btn("＋",addSubItem));
    lr.appendChild(lList);lr.appendChild(lAddRow);drawSubEd();

    function modo(){var t=(d.tp==="h"||d.tp==="r"||d.tp==="l")?d.tp:(d.q?"q":"n");qr.hidden=t!=="q";tr.hidden=t!=="h";lr.hidden=t!=="l";numBtn.hidden=t!=="l";Object.keys(bs).forEach(function(x){bs[x].classList.toggle("on",x===t)})}
    function setM(t){
      if(t==="h"&&d.tp!=="h"){d.m=420;ti.value=hHM(420)}
      if(t==="q"&&d.tp==="h"){d.m=1;mi.value=hFmt(1)}
      d.tp=(t==="h"||t==="r"||t==="l")?t:"n";d.q=(t==="q"||t==="h");modo()}
    [["n","✅ Só Check"],["q","🔢 Quantidade"],["h","⏰ Horário"],["r","🚫 Abandonar"],["l","☑️ Lista"]].forEach(function(x){var b=btn(x[1],function(){setM(x[0])});b.classList.add("hopt");bs[x[0]]=b;md.appendChild(b)});
    md.appendChild(numBtn);
    modo();
    bx.appendChild(md);bx.appendChild(qr);bx.appendChild(tr);bx.appendChild(lr);
    bx.appendChild(mk("p","note","🔢 Quantidade: vários toques. ⏰ Horário: antes ou depois do limite. 🚫 Abandonar: ✓ ou ✕. ☑️ Lista: vários subitens recorrentes."));
  }
  bx.appendChild(mk("p","hlb","Recompensa (XP ao concluir 100%)"));
  var xpr=mk("div","rw"),xpi=mk("input","sm");
  xpi.type="number";xpi.min="0";xpi.max="9999";xpi.step="1";
  xpi.placeholder=String(XPC.hab);
  xpi.value=(typeof d.xp==="number")?d.xp:"";
  xpi.setAttribute("aria-label","XP do hábito");
  xpi.oninput=function(){var val=xpi.value.trim();if(val==="")delete d.xp;else d.xp=Math.max(0,Math.round(Number(val))||0)};
  xpr.appendChild(xpi);
  xpr.appendChild(mk("small","note","Personalize quanto de você recebe por cada hábito ("+XPC.hab+" XP). Caso não consiga 100%, tudo bem, é calculado o progresso de forma  proporcional à meta estabelecida, arredondado pra cima."));
  bx.appendChild(xpr);
  bx.appendChild(mk("p","hlb","Cor"));
  var cr=mk("div","rw"),ci=mk("input");ci.type="color";ci.value=d.c;ci.setAttribute("aria-label","Cor personalizada");
  var sw=HCOR.map(function(c){var b=mk("button","hsw");b.type="button";b.style.background=c;b.setAttribute("aria-label","Cor "+c);b.onclick=function(){d.c=c;ci.value=c;mark()};cr.appendChild(b);return b});
  function mark(){sw.forEach(function(b,i){b.classList.toggle("on",d.c.toLowerCase()===HCOR[i])})}
  ci.oninput=function(){d.c=ci.value;mark()};cr.appendChild(ci);mark();bx.appendChild(cr);
  function fim(st){
    if(st)d.st=st;d.n=d.n.trim();d.e=d.e.trim();d.u=d.u.trim();if(d.tp!=="h")d.m=d.m||1;if(d.tp==="s")d.mx=Math.max(d.m,d.mx!=null?d.mx:10);
    if(d.tp==="l"){d.it=(d.it||[]).map(function(s){return s.trim()}).filter(Boolean);if(!d.it.length){alert("Adicione pelo menos 1 subitem");return}}else delete d.it;
    if(!d.n){alert("Dê um nome ao hábito");return}
    if(!d.d.some(Boolean)){alert("Escolha pelo menos um dia");return}
    if(nw)HB.h.push(d);else HB.h[HB.h.indexOf(h)]=d;
    sfx("salvar_item");hSave();o.remove();hRender()}
  if(!nw){
    bx.appendChild(mk("p","hlb","Situação"));
    var sr=mk("div","rw");
    if(d.st==="a"){sr.appendChild(btn("⏸️ Pausar",function(){fim("p")}));sr.appendChild(btn("📦 Arquivar",function(){fim("x")}))}
    else sr.appendChild(btn("▶️ Retomar",function(){fim("a")}));
    sr.appendChild(btn("🗑️ Excluir",function(){
      jConfirm("Apagar de vez? O histórico dele também some. (Pausar ou arquivar guarda tudo.)",function(){
        sfx("lixeira");
        if(h.tp==="s")HB.noSono=true;
        HB.h=HB.h.filter(function(y){return y!==h});
        Object.keys(HB.log).forEach(function(k){delete HB.log[k][h.id];if(!Object.keys(HB.log[k]).length)delete HB.log[k]});
        hSave();o.remove();hRender();
      });
    }));

    bx.appendChild(sr);
    if(d.tp==="s"){
      var csvIn=mk("input");csvIn.type="file";csvIn.accept=".csv,.txt,text/csv";csvIn.hidden=true;
      csvIn.onchange=function(){var fl=csvIn.files[0];if(!fl)return;var fr=new FileReader();fr.onload=function(){
        var mon=10,yr=2026,cnt=0,mm={janeiro:1,fevereiro:2,marco:3,março:3,abril:4,maio:5,junho:6,julho:7,agosto:8,setembro:9,outubro:10,novembro:11,dezembro:12};
        String(fr.result).split(/\r?\n/).forEach(function(ln){
          var ms=/~\s*([a-zç]+)/i.exec(ln);if(ms&&mm[ms[1].toLowerCase()]){mon=mm[ms[1].toLowerCase()];return}
          var cols=ln.match(/(".*?"|[^,]+)/g);if(!cols||cols.length<4)return;
          var dm=/(\d{1,2})/.exec(cols[0]);if(!dm)return;
          var s=hMin(cols[1].replace(/"/g,"")),w=hMin(cols[3].replace(/"/g,""));if(s<0||w<0)return;
          var dk=yr+"-"+("0"+mon).slice(-2)+"-"+("0"+parseInt(dm[1],10)).slice(-2);
          (HB.log[dk]=HB.log[dk]||{})[d.id]=s*1440+w+1;cnt++;
        });
        hSave();o.remove();hRender();alert(cnt+" dias importados da planilha! 🎉");
      };fr.readAsText(fl)};
      var csvOut=btn("📤 Exportar",function(){
        var ks=Object.keys(HB.log).filter(function(k){return HB.log[k]&&HB.log[k][d.id]&&HB.log[k][d.id]!=="p"}).sort();
        if(!ks.length){alert("Ainda não há registros de sono pra exportar.");return}
        var lastM="",lines=["Dia,Dormiu,Duração,Acordou"];
        ks.forEach(function(k){
          var sd=hSonoDec(HB.log[k][d.id]);if(!sd)return;
          var mIdx=parseInt(k.slice(5,7),10)-1,mNm=DMES[mIdx]||"";
          if(mNm!==lastM){lastM=mNm;lines.push("~ "+mNm+",,,,")}
          var dur=Math.floor(sd.dur/60)+"h"+("0"+(sd.dur%60)).slice(-2);
          lines.push(parseInt(k.slice(8,10),10)+","+hHM(sd.s)+","+dur+","+hHM(sd.w));
        });
        dl("jade-sono.csv","\uFEFF"+lines.join("\n"),"text/csv;charset=utf-8");
      });
      bx.appendChild(mk("p","hlb","Converter pra planilha (.csv)"));
      bx.appendChild(rw([csvOut,btn("📥 Importar",function(){csvIn.click()}),csvIn]));
    }
    bx.appendChild(mk("p","note","Pausar ou arquivar tira o hábito da semana, mas o histórico fica salvo."))}
  var ft=mk("div","rw ctr"),ok=mk("button","btn","Salvar");ok.type="button";ok.onclick=function(){fim()};
  ft.appendChild(ok);bx.appendChild(ft)}


function hRender(){
  var g=$("hgrid"),mon=hMon(),now=new Date(),tk=hKey(now),wi=(now.getDay()+6)%7,sch=0,dn=0;
  var act=HB.h.filter(function(h){return h.st==="a"}),oth=HB.h.filter(function(h){return h.st!=="a"});
  var a=hDay(mon,0),b=hDay(mon,6);
  $("hwk").textContent=a.getDate()+" "+HMES[a.getMonth()]+" – "+b.getDate()+" "+HMES[b.getMonth()];
  act.forEach(function(h){if(h.d[wi]&&!hSkip(h,tk)){sch++;if(hDone(h,hVal(h,tk)))dn++}});
  $("hhoje").textContent=now.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
  var pg=$("hpg"),pc=sch?Math.round(dn/sch*100):0;pg.textContent="";
  if(!sch)pg.textContent="Nada previsto hoje";
  else{var pb=mk("span","pb"),pf=mk("i");pf.style.width=pc+"%";pb.appendChild(pf);pg.appendChild(mk("span","",dn+"/"+sch));pg.appendChild(pb);pg.appendChild(mk("span","",pc+"%"))}
  g.textContent="";
  if(!act.length){var em=mk("div","hvazio");em.appendChild(mk("b","","+ Novo Hábito"));em.onclick=function(){hEdit(null)};g.appendChild(em)}
  else{
    var hd=mk("div","hrow hhead"),dh=mk("div","hdays");hd.appendChild(mk("div","hinfo"));
    for(var i=0;i<7;i++){var dd=hDay(mon,i),s=mk("span","hdl"+(hKey(dd)===tk?" hoje":""));s.appendChild(mk("small","",HDIA[i]));s.appendChild(mk("b","",String(dd.getDate())));dh.appendChild(s)}
    hd.appendChild(dh);g.appendChild(hd);
    act.forEach(function(h){g.appendChild(hRow(h,mon,tk))})}
  var rSono=$("h-rest-sono");
  if(!HB.h.some(function(x){return x.tp==="s"})){
    if(!rSono){rSono=btn("😴 + Restaurar hábito Sono",function(){HB.noSono=false;HB.h.unshift(hSonoDef());hSave();hRender()});rSono.id="h-rest-sono";rSono.style.marginTop="8px";g.parentNode.appendChild(rSono)}
    rSono.hidden=false;
  }else if(rSono)rSono.hidden=true;
  var mo=$("hmore"),ul=$("hml");mo.hidden=!oth.length;$("hmn").textContent=oth.length;ul.textContent="";
  if(mo&&!mo._sfx){mo._sfx=true;var mSm=mo.querySelector("summary");if(mSm)mSm.onclick=function(){sfx(!mo.open?"lista_abrir":"lista_fechar")}}
  oth.forEach(function(h){
    var li=mk("li","it");li.appendChild(mk("span","",(h.e?h.e+" ":"")+h.n+" · "+(h.st==="p"?"pausado":"arquivado")));
    li.appendChild(ib(h.st==="p"?"▶️ Retomar":"📦 Restaurar",function(){h.st="a";hSave();hRender()}));
    li.appendChild(ib("✏️",function(){hEdit(h)}));ul.appendChild(li)})}
$("hnew").onclick=function(){sfx("mais");hEdit(null,true)};
if($("hedit"))$("hedit").textContent=edTxt(false);
$("hedit").onclick=function(){sfx("editar");hEd=!hEd;this.textContent=edTxt(hEd);hRender()};
$("hprev").onclick=function(){hwk--;sfx("mes_passar");hRender()};
$("hnext").onclick=function(){hwk++;sfx("mes_passar");hRender()};
$("hhoj").onclick=function(){hwk=0;sfx("hoje");hRender()};
addEventListener("hashchange",function(){if(location.hash==="#habitos"){hwk=0;hRender()}});
hRender();

/* ===== EXTRAS: anexos, sons, diário, lembretes, afirmações, tutorial, Notion ===== */
function dl(nome,txt,tipo){var a=mk("a");a.href=URL.createObjectURL(new Blob([txt],{type:tipo}));a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)}

/* anexos nas tarefas */
function imgPick(cb,max){
  var f=mk("input");f.type="file";f.accept="image/*";f.hidden=true;if(max&&max>1)f.multiple=true;document.body.appendChild(f);
  f.onchange=function(){var fl=[].slice.call(f.files||[]).filter(function(x){return /^image\//.test(x.type)}).slice(0,max||1);f.remove();
    fl.forEach(function(x){
      var r=new FileReader();r.onload=function(){var im=new Image();
        im.onload=function(){var s=Math.min(1,720/Math.max(im.width,im.height)),c=document.createElement("canvas"),g;
          c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
          cb(c.toDataURL("image/jpeg",.72))};
        im.onerror=function(){alert("Não consegui abrir essa imagem")};im.src=r.result};
      r.readAsDataURL(x);
    })};
  f.click()}
function imgView(src){var o=ov(true),i=mk("img");i.src=src;i.alt="Anexo";i.style.cssText="max-width:96vw;max-height:90vh;border-radius:14px";o.appendChild(i)}

/* sons ambiente (aba Relaxar) */
var AC=null,AM=null,SND={},SV=load("jv.svol",.5);if(typeof SV!=="number"||SV<0||SV>1)SV=.5;
function crack(){
  if(!AC||Math.random()<.45)return;
  var m=Math.floor(AC.sampleRate*.012),bf=AC.createBuffer(1,m,AC.sampleRate),d=bf.getChannelData(0),i,s=AC.createBufferSource(),h=AC.createBiquadFilter(),g=AC.createGain();
  for(i=0;i<m;i++)d[i]=(Math.random()*2-1)*(1-i/m);
  s.buffer=bf;h.type="highpass";h.frequency.value=1200;g.gain.value=.4+Math.random()*.9;
  s.connect(h);h.connect(g);g.connect(AM);s.start()}
function snd(k,on){
  if(!on){if(SND[k]){SND[k]();delete SND[k]}return}
  if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();AM=AC.createGain();AM.gain.value=SV;AM.connect(AC.destination)}
  if(AC.state==="suspended")AC.resume();
  var n=AC.sampleRate*4,bf=AC.createBuffer(1,n,AC.sampleRate),d=bf.getChannelData(0),l=0,br=(k==="waves"||k==="fire"),i,w;
  for(i=0;i<n;i++){w=Math.random()*2-1;if(br){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}
  var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),parts=[s],tm=0;
  s.buffer=bf;s.loop=true;
  function lfo(p,hz,amt){var o=AC.createOscillator(),a=AC.createGain();o.frequency.value=hz;a.gain.value=amt;o.connect(a);a.connect(p);o.start();parts.push(o)}
  if(k==="rain"){f.type="bandpass";f.frequency.value=3500;f.Q.value=.35;g.gain.value=.35}
  else if(k==="waves"){f.type="lowpass";f.frequency.value=700;g.gain.value=.55;lfo(g.gain,.11,.4)}
  else if(k==="wind"){f.type="bandpass";f.frequency.value=700;f.Q.value=1.2;g.gain.value=.8;lfo(f.frequency,.07,350)}
  else{f.type="lowpass";f.frequency.value=450;g.gain.value=.7;tm=setInterval(crack,230)}
  s.connect(f);f.connect(g);g.connect(AM);s.start();
  SND[k]=function(){parts.forEach(function(x){try{x.stop()}catch(e){}});clearInterval(tm);g.disconnect()}}
document.querySelectorAll(".snd").forEach(function(b){b.onclick=function(){var k=b.dataset.k,on=!SND[k];snd(k,on);b.classList.toggle("on",on)}});
if($("svol")){$("svol").value=Math.round(SV*100);$("svol").oninput=function(){SV=this.value/100;if(AM)AM.gain.value=SV;save("jv.svol",SV)}}

/* === SIMULADOR OCARINA OF TIME === */
var OCA_INSTS=[
  {id:"Ocarina",lb:"⌛ Ocarina",hold:true},
  {id:"Harp",lb:"🪉 Harpa",hold:false},
  {id:"Whistle",lb:"🌬️ Assobio",hold:false},
  {id:"Voice",lb:"🐎 Epona",hold:true},
  {id:"MusicBox",lb:"🎶 Music Box",hold:true},
  {id:"Frog",lb:"🐸 Sapo",hold:false},
  {id:"Flute",lb:"🪈 Flauta",hold:true}
];
var OCA_CUR=load("jv.ocainst","Ocarina"),OCA_CTX=null,OCA_BUF={},OCA_ACT={},OCA_HIST=[],OCA_TM=null,OCA_SEMI=0,OCA_SEL=0,OCA_REC=[],OCA_LAST=0,OCA_PRAC=null,OCA_BEND=load("jv.ocabend",true)!==false;

/* CONTROLES:
Z: = ♭ Bemol (-1 bemol)           D = A / L (RéG)
R: = # Sustenido (+1 semiton)    F = ▼ / R (Fá)
O: = 8ª Oitava (+12 semitons)    A = ► / A (Lá)
G: = -2 semitons (Stick ⬇)       B = ◄ / Y (Si)
U: = +2 semitons (Stick ⬆)      D2 = ▲ / X (RéA)
_ = 0.7s pausa */

var OCA_SONGS=[
  {seq:"B:4, D2:2, A:4, B:4, D2:2, A:4",full:[
    "#PARTE 1",
    "B:4","D2:2","A:4",
    "G:A","A","B:4","D2:2","A:6","|",
    "B:4","D2:2","O:A:4","|",
    "O:U:F:2","D2:4","R:B","B","A:6", 

    "#PARTE 2", 
    "B:4","D2:2","A:4",
    "G:A","A","B:4","D2:2","A:6","|", 
    "Z:G:D:4","D:2","A:4","G:A:2","D2:6","_","_","|",
    
    "#PARTE 3", 
    "D2:4","G:D2","B","R:B","B","G:A:4","|",
    "R:B:4","B","A","U:A","A","U:D:4","|",
    "D2:4","G:D2","B","R:B","B","G:A:2","|",
    "G:D2:2","O:G:A:6","_"
  ], 
  extra:{lb:"Grave",arr:[
    "#PARTE 1",
    "U:D:4","U:F:2","D:4",
    "G:D","D","U:D:4","U:F:2","D:6","|",
    "U:D:4","U:F:2","D2:4","|",
    "R:B:2","U:F:4","F","Z:F","D:6","|",

    "#PARTE 2",
    "U:D:4","U:F:2","D:4",
    "G:D","D","U:D:4","U:F:2","D:6","|",
    "U:D:4","U:F:2","D2:4","R:B:2","U:F:6","_","_","|",

    "#PARTE 3",
    "U:F:4","F","U:D","F","U:D","G:D:4","|",
    "F:4","U:D","D","U:D","D","D:4","|",
    "U:F:4","F","U:D","F","U:D","G:D:2","|",
    "F:2","R:B:6","_"
  ]},nm:"✨ Zelda's Lullaby"},

  {seq:"D2:1.3, B:1.3, A:5.2, D2:1.3, B:1.3, A:5.2",full:[
    "#PARTE 1",
    "D2:1.3","B:1.3","A:5.2","D2:1.3","B:1.3","A:5.2","|",
    "D2:1.3","B:1.3","A:2.8","B:2.3","A:5","_","|",
    "R:F:3","F:3","R:F:2.5","U:B:1.6","D2:1.6","B:5","|", 
    "D2:4.7","D2:4","U:B:1.6","B:1.6","A:4.5","_","|",

    "#PARTE 2", 
    "D2:1.3","B:1.3","A:5.2","D2:1.3","B:1.3","A:5.2","|",
    "D2:1.3","B:1.3","A:2.8","B:2.3","A:4.5","_","|",
    "R:F:2.6","F:2.6","R:F:2.8",
    "B:1.3","U:B:1.3","D2:4.4","_","|",
    "D2:4.5","U:D2:2.8","D2:4.5","_","|", 
    
    "#PARTE 3", 
    "R:A:1.4","R:A:1.3","R:A:2.6","R:A:2.6","R:A:2.6",
    "R:B:2.6","G:R:B:2.6","R:A:1.6","A:1.2","A:2.6","R:B:2.6","F:4","_","|", 
    "U:F:1.4","U:F:1.3","U:F:2.6","U:F:2.6","U:F:2.6","A:2.6","R:A:2.6","A:6","_","|", 

    "#PARTE 4", 
    "R:A:1.4","R:A:1.3","R:A:2.6","R:A:2.6","R:A:2.6", "R:B:2.6","R:A:2.4", 
    "R:A:2","A","A:2.6", "R:B:2.6","F:5","|",
    "U:F:1.6","U:F","U:F:1.6","U:F","U:F:2","F:2","Z:F:1.2","F:6","|",  
    // ultimos 3 foi minha finalizacao estilo mario agua
  ],nm:"🐎 Epona's Song"},

  {seq:"F:0.8, A:0.8, B:1.8, F:0.8, A:0.8, B:1.8",full:[
    "#PARTE 1",
    "F:0.8","A:0.8","B:1.8",
    "F:0.8","A:0.8","B:1.8","|",
    "F:0.8","A:0.8","B:0.8","U:D2:0.8","D2:1.8","|",
    "B:0.8","R:B:0.8","B:0.8","G:A:0.8","Z:F:2","_","|",
    "D:0.8","Z:F:0.8","G:A:0.8","Z:F:2.2","_",
    
    "#PARTE 2",
    "F:0.8","A:0.8","B:1.8",
    "F:0.8","A:0.8","B:1.8","|",
    "F:0.8","A:0.8","B:0.8","U:D2","D2:1.8","|",
    "B:0.8","R:B:0.8","U:D2","B:0.8","G:A:2","_","|",
    "B:0.8","G:A:0.8","D:0.8","Z:F:2.2","_",
    
    "#PARTE 3",
    "D:0.8","Z:F:0.8","F:1.8",
    "G:A:0.8","A:0.8","B:1.8","|",
    "R:B:0.8","B:0.8","Z:F:5","|",

    "D:0.8","Z:F:0.8","F:1.8",
    "G:A:0.8","A:0.8","B:1.8","|",
    "R:B:0.8","D2:0.8","U:D2:5","|",

    "D:0.8","Z:F:0.8","F:1.8",
    "G:A:0.8","A:0.8","B:1.8","|",
    "R:B:0.8","B:0.8","Z:F:5","|",
    
    "#PARTE 4",
    "D:0.8","G:D:0.8","F:0.8","Z:F:0.8",
    "G:A:0.8","F:0.8","A:0.8","G:A:0.8","|",
    "B:0.8","A:0.8","R:B:0.8","B:0.8","D2:0.8","R:B:0.8","|",
    "U:D2:0.5","R:U:D2:0.8","D2:0.5","U:D2:3.5","_",
    "U:D2:0.8","U:D2:0.8","U:D2:0.8","U:D2:0.8"
  ],nm:"🌲 Saria's Song"},

  {seq:"A:2,D:4,F:2,A:2,D:4,F:4",full:[
    "A:2","D:4","F:2","A:2","D:4","F:2","|",
    "A","G:D2","U:A:2","U:F:2","|",
    "F","U:F","A:2","|",
    "D:2","G:D","U:D","D:4"
  ],nm:"⏳ Song of Time"},

  {seq:"D:0.5,F:0.5,D2:2.5,D:0.5,F:0.5,D2:2.5",full:[
    "D:0.5","F:0.5","D2:2.5",
    "D:0.5","F:0.5","D2:2.5","|",
    "U:D2:1.5","O:F:0.5","U:D2:0.5","O:F:0.5","U:D2:0.5","R:B:0.5","A:3","|",
    "A","D","F:0.5","R:F:0.5","A:3","|",
    "A","D","F:0.5","U:F:0.5","U:D:3"
  ],nm:"⛈️ Song of Storms"},

  {seq:"A:0.7,F:0.7,D2:2.3,A:0.7,F:0.7,D2:2.3",full:[
    "A:0.7","F:0.7","D2:3",
    "A:0.7","F:0.7","D2:3","|",
    "A:0.5","D2:0.5","O:F:0.5","O:R:F:0.5","O:A:2"
  ],nm:"☀️ Sun's Song"},

  {seq:"D2,A:3,D2,A,B,D2:3",full:[
    "D2","A:3","D2","A","B","D2:3"
  ],nm:"☀️ Prelude of Light"},

  {seq:"D:1.5,D2:1.5,B:4,A:1.5,B:1.5,A:4",full:[
    "D:1.5","D2:1.5","B:4",
    "A:1.5","B:1.5","A:4"
  ],nm:"🌿 Minuet of Forest"},

  {seq:"F,D,F,D,A,F,A,F",full:[
    "F","D","F","D","A","F","A","F"
  ],nm:"🔥 Bolero of Fire"},

  {seq:"D:2,F:2,A:2,A:2,B:2.5",full:[
    "D:2","F:2","A:2","A:2","B:2.5"
  ],nm:"💧 Serenade of Water"},

  {seq:"B:1.8,A:1.8,A,D,B,A,F:2.5",full:[
    "B:1.8","A:1.8","A","D","B","A","F:2.5"
  ],nm:"👻 Nocturne of Shadow"},

  {seq:"D:2.5,F:1.5,D:1.5,A:2.5,F:2.5,D:2.5",full:[
    "D:2.5","F:1.5","D:1.5",
    "A:2.5","F:2.5","D:2.5"
  ],nm:"🏜️ Requiem of Spirit"},

  {seq:"U:F:0.7,U:F:0.7,U:D2:1.2,B:1.7,Z:B:1.2,A:1.2,G:A:1.2,Z:F:0.7,G:A:0.7,A:0.7",full:[
    "U:F:0.7","U:F:0.7","U:D2:1.2","B:1.7","Z:B:1.2","A:1.2","G:A:1.2","Z:F:0.7","G:A:0.7","A:0.7","|",
    "D:0.7","D:0.7","U:D2:1.2","B:1.7","Z:B:1.2","A:1.2","G:A:1.2","Z:F:0.7","G:A:0.7","A:0.7","|",
    "Z:D:0.7","Z:D:0.7","U:D2:1.2","B:1.7","Z:B:1.2","A:1.2","G:A:1.2","Z:F:0.7","G:A:0.7","A:0.7","|",
    "G:D:0.7","G:D:0.7","U:D2:1.2","B:1.7","Z:B:1.2","A:1.2","G:A:1.2","Z:F:0.7","G:A:0.7","A:0.7",
  ],extra:[
    {lb:"+Rápido",arr:[
      "U:F:0.5","U:F:0.5","U:D2:1","B:1.4","Z:B:1","A:1","G:A:1","Z:F:0.5","G:A:0.5","A:0.5","|",
      "D:0.5","D:0.5","U:D2:1","B:1.4","Z:B:1","A:1","G:A:1","Z:F:0.5","G:A:0.5","A:0.5","|",
      "Z:D:0.5","Z:D:0.5","U:D2:1","B:1.4","Z:B:1","A:1","G:A:1","Z:F:0.5","G:A:0.5","A:0.5","|",
      "G:D:0.5","G:D:0.5","U:D2:1","B:1.4","Z:B:1","A:1","G:A:1","Z:F:0.5","G:A:0.5","A:0.5"
    ]},
    {lb:"Alt",arr:[
      "U:F","U:D2","B","Z:B","Z:B","A","G:A:2","|",
      "D","U:D2","B","Z:B","Z:B","A","G:A","Z:F","|",
      "Z:D","U:D2","B","Z:B","Z:B","A","G:A:2","|",
      "G:D","U:D2","B","D","R:A:2","A:2","Z:F:3"
    ]}
  ],nm:"☠️ Megalovania"}
];

/* CONTROLES:
Z: = ♭ Bemol (-1 bemol)           D = A / L (RéG)
R: = # Sustenido (+1 semiton)    F = ▼ / R (Fá)
O: = 8ª Oitava (+12 semitons)    A = ► / A (Lá)
G: = -2 semitons (Stick ⬇)       B = ◄ / Y (Si)
U: = +2 semitons (Stick ⬆)      D2 = ▲ / X (RéA)
_ = 0.7s pausa */

var OCA_NMAP={D:["A","a"],F:["▼","c"],A:["►","c"],B:["","c"],D2:["▲","c"]};

function ocaFile(inst,n){
  var suf=inst==="Frog"?"":(inst==="Harp"||inst==="Ocarina"?"_long":"_med");
  return "ocarina/OOT_Notes_"+inst+"_"+n+suf+".wav";
}

function ocaPreload(inst){
  if(!OCA_CTX)OCA_CTX=new(window.AudioContext||window.webkitAudioContext)();
  OCA_INSTS.forEach(function(it){
    ["D","F","A","B","D2"].forEach(function(n){
      var k=it.id+"_"+n;if(OCA_BUF[k])return;
      OCA_BUF[k]="loading";
      fetch(ocaFile(it.id,n)).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(ab){
        return OCA_CTX.decodeAudioData(ab);
      }).then(function(buf){OCA_BUF[k]=buf}).catch(function(){delete OCA_BUF[k]});
    });
  });
}
function ocaKill(cur){
  var t=OCA_CTX.currentTime;
  cur.g.gain.cancelScheduledValues(t);
  cur.g.gain.setValueAtTime(cur.g.gain.value,t);
  cur.g.gain.exponentialRampToValueAtTime(0.001,t+0.08);
  setTimeout(function(){try{cur.s.stop()}catch(e){}},90);
}
function ocaBend(){
  if(!OCA_CTX||!OCA_BEND)return;
  var rate=Math.pow(2,OCA_SEMI/12),t=OCA_CTX.currentTime;
  Object.keys(OCA_ACT).forEach(function(k){
    if(OCA_ACT[k]&&OCA_ACT[k].s){
      OCA_ACT[k].s.playbackRate.cancelScheduledValues(t);
      OCA_ACT[k].s.playbackRate.setTargetAtTime(rate,t,0.02);
    }
  });
}
function ocaStop(n){
  var last=OCA_REC[OCA_REC.length-1];
  if(last&&typeof last==="object"&&last.k.slice(-n.length)===n&&last.dur===1){
    last.dur=Math.max(0.4,Math.round(((performance.now()-last.t0)/250)*10)/10);
  }
  var cur=OCA_ACT[n];if(!cur)return;
  delete OCA_ACT[n];

  var el=performance.now()-cur.t0;
  if(el<340)cur.kt=setTimeout(function(){ocaKill(cur)},340-el);
  else ocaKill(cur);
}
function ocaPlay(n){
  if(!OCA_CTX||OCA_CTX.state==="closed"){OCA_CTX=new(window.AudioContext||window.webkitAudioContext)();OCA_BUF={}}
  if(OCA_CTX.state==="suspended"){OCA_CTX.resume().then(function(){ocaPlay(n)});return}
  if(OCA_ACT[n]){clearTimeout(OCA_ACT[n].kt);ocaKill(OCA_ACT[n]);delete OCA_ACT[n]}
  var k=OCA_CUR+"_"+n,buf=OCA_BUF[k];
  if(!buf||buf==="loading"||!(buf instanceof AudioBuffer)){ocaPreload(OCA_CUR);return}

  var s=OCA_CTX.createBufferSource(),g=OCA_CTX.createGain();
  s.buffer=buf;

  var obj=OCA_INSTS.filter(function(x){return x.id===OCA_CUR})[0];
  if(obj&&obj.hold){s.loop=true;s.loopStart=buf.duration*0.25;s.loopEnd=buf.duration*0.75}

  if(OCA_SEMI)s.playbackRate.value=Math.pow(2,OCA_SEMI/12);
  g.gain.value=0.85;
  s.connect(g);g.connect(OCA_CTX.destination);
  s.start(0);

  var now=performance.now();
  if(OCA_LAST&&now-OCA_LAST>450)OCA_REC.push("_");
  var pfx=OCA_SEMI===12?"O:":(OCA_SEMI===2?"U:":(OCA_SEMI===1?"R:":(OCA_SEMI===-2?"G:":(OCA_SEMI===-1?"Z:":""))));
  OCA_REC.push({k:pfx+n,t0:now,dur:1});
  OCA_LAST=now;
  if(obj&&obj.hold)OCA_ACT[n]={s:s,g:g,t0:now};
  if(OCA_PRAC){
    var cur=OCA_PRAC.steps[OCA_PRAC.idx];
    var okSemi=cur&&(cur.semi===OCA_SEMI||(cur.semi===14&&OCA_SEMI===12)||(cur.semi===10&&OCA_SEMI===12));
    if(cur&&cur.k===n&&okSemi)ocaPracHit();
  }
  OCA_HIST.push(n);if(OCA_HIST.length>8)OCA_HIST.shift();
  var h=OCA_HIST.join(",");
  OCA_SONGS.some(function(sg){
    if(h.slice(-sg.seq.length)===sg.seq){
      $("oca-song").textContent=sg.nm+"!";
      clearTimeout(OCA_TM);OCA_TM=setTimeout(function(){$("oca-song").textContent="🎶 Toque livre"},3500);
      OCA_HIST=[];return true;
    }
    return false;
  });
}

var OCA_DEMO_TM=[];
function ocaDemoStop(){
  OCA_DEMO_TM.forEach(clearTimeout);OCA_DEMO_TM=[];
  Object.keys(OCA_ACT).forEach(function(k){clearTimeout(OCA_ACT[k].kt);ocaKill(OCA_ACT[k]);delete OCA_ACT[k]});
  document.querySelectorAll("#n64-pad .hit").forEach(function(b){b.classList.remove("hit")});

  OCA_SEMI=0;
  var pad=$("n64-pad");if(pad)pad.querySelectorAll(".n64-mod").forEach(function(q){q.classList.remove("on")});
  var sg=$("oca-song");if(sg&&sg.dataset.demo){delete sg.dataset.demo;sg.textContent="🎶 Toque livre"}
  var pb=$("oca-prac-play");if(pb)pb.textContent=OCA_PRAC&&OCA_PRAC.win?"↺":"▶";
}
function ocaDemo(arr){
  ocaDemoStop();
  if(!OCA_CTX)OCA_CTX=new(window.AudioContext||window.webkitAudioContext)();
  if(OCA_CTX.state==="suspended")OCA_CTX.resume();
  ocaPreload(OCA_CUR);
  var ready=["D","F","A","B","D2"].every(function(n){var b=OCA_BUF[OCA_CUR+"_"+n];return b&&b!=="loading"});
  if(!ready){setTimeout(function(){ocaDemo(arr)},120);return}
  var sg=$("oca-song");
  if(sg){
    sg.dataset.demo="1";sg.textContent="";
    var sb=btn("⏹️ Parar demo (➖)",ocaDemoStop);
    sb.style.cssText="height:30px;padding:0 12px;font-size:13px";
    sg.appendChild(sb);
  }
  var pb=$("oca-prac-play");if(pb)pb.textContent=OCA_DEMO_TM.length?"⏹️ (➖)":"▶️ (➖)";
  var t=0,pad=$("n64-pad");
  
  arr.forEach(function(raw){
    var p=raw.split(":"),last=p[p.length-1],mul=1;
    if(/^\d+(\.\d+)?$/.test(last)){mul=parseFloat(last);p.pop()}
    var dur=Math.round(250*mul),hold=Math.max(130,dur-70);
    if(raw[0]==="#")return;
    var mod=p.slice(0,-1).join(""),k=p[p.length-1];
    if(k==="|"||raw[0]==="@")return;
    if(k==="_"){t+=700;return}
    var semi=(mod.indexOf("O")>-1?12:0)+(mod.indexOf("U")>-1?2:0)+(mod.indexOf("R")>-1?1:0)+(mod.indexOf("G")>-1?-2:0)+(mod.indexOf("Z")>-1?-1:0);
    OCA_DEMO_TM.push(setTimeout(function(){
      OCA_SEMI=semi;
      if(pad)pad.querySelectorAll(".n64-mod").forEach(function(q){
        q.classList.toggle("on",(semi===-1&&q.classList.contains("z"))||(semi===1&&q.classList.contains("r"))||(semi===2&&q.classList.contains("st-up"))||(semi===-2&&q.classList.contains("st-dn"))||(semi===12&&q.classList.contains("oct")));
      });
      var b=document.querySelector('#n64-pad [data-n="'+k+'"]');if(b)b.classList.add("hit");
      ocaPlay(k);
    },t));
    OCA_DEMO_TM.push(setTimeout(function(){
      var b=document.querySelector('#n64-pad [data-n="'+k+'"]');if(b)b.classList.remove("hit");
      ocaStop(k);
    },t+hold));
    t+=dur;
  });
  OCA_DEMO_TM.push(setTimeout(ocaDemoStop,t+100));
}

var OCA_3DS=false;
function setOcaMode(is3ds){
  OCA_3DS=is3ds;
  $("v-ocarina").classList.toggle("n64",!is3ds);
  var om=$("oca-mode");if(om)om.textContent=is3ds?"🎮 Modo 3DS (➖)":"🕹️ Modo N64 (➖)";

    // Botões controles baixo cima esquerda direita tudo
  OCA_NMAP=is3ds?{D:["L","a"],F:["R","c"],A:["A","c"],B:["Y","c"],D2:["X","c"]}:{D:["A","a"],F:["▼","c"],A:["▶","c"],B:["◀","c"],D2:["▲","c"]};
  var lb=is3ds?{".n64-a":"L",".n64-cu":"X",".n64-cl":"Y",".n64-cr":"A",".n64-cd":"R"}:{".n64-a":"A",".n64-cu":"▲",".n64-cl":"◀",".n64-cr":"▶",".n64-cd":"▼"};

  Object.keys(lb).forEach(function(s){var el=$("n64-pad").querySelector(s);if(el)el.textContent=lb[s]});
  var pad=$("n64-pad");
  if(pad){
    var bz=pad.querySelector(".n64-mod.z"),br=pad.querySelector(".n64-mod.r");
    if(bz)bz.textContent="♭ ZL";
    if(br)br.textContent="♯ ZR";
  }
  if(OCA_PRAC)ocaPracRender();
}

setOcaMode(false);

function ocaParsePages(arr){
  var pages=[],cur=[],steps=[],idx=0,maxPerPage=window.innerWidth<700?6:8;
  function pushPage(){if(cur.length){pages.push(cur);cur=[]}}
  arr.forEach(function(raw){
    if(!raw||raw[0]==="#"||raw[0]==="@"){pushPage();return}
    var p=raw.split(":");
    if(/^\d+(\.\d+)?$/.test(p[p.length-1]))p.pop();
    var mod=p.slice(0,-1).join(""),k=p[p.length-1];
    if(k==="_"||k==="|"){pushPage();return}
    var semi=(mod.indexOf("O")>-1?12:0)+(mod.indexOf("U")>-1?2:0)+(mod.indexOf("R")>-1?1:0)+(mod.indexOf("G")>-1?-2:0)+(mod.indexOf("Z")>-1?-1:0);
    var lastStep=steps[steps.length-1];
    if(lastStep&&lastStep.k===k&&lastStep.mod===mod&&cur.length&&lastStep.page===pages.length&&lastStep.group===cur[cur.length-1]){
      lastStep.group.total++;
      steps.push({k:k,mod:mod,semi:semi,page:lastStep.page,group:lastStep.group});
      return;
    }
    if(cur.length>=maxPerPage)pushPage();
    var grp={k:k,mod:mod,semi:semi,idx:idx++,page:pages.length,total:1,done:0};
    cur.push(grp);
    steps.push({k:k,mod:mod,semi:semi,page:grp.page,group:grp});
  });
  pushPage();
  return{pages:pages,steps:steps};
}

function ocaPracPage(d){
  if(!OCA_PRAC)return;
  var p=(OCA_PRAC.page+d+OCA_PRAC.pages.length)%OCA_PRAC.pages.length;
  OCA_PRAC.page=p;
  for(var i=0;i<OCA_PRAC.steps.length;i++){
    if(OCA_PRAC.steps[i].page===p){OCA_PRAC.idx=i;break}
  }
  OCA_PRAC.pages.forEach(function(pg){pg.forEach(function(g){g.done=g.page<p?g.total:0})});
  ocaPracRender();
}
function ocaPracRender(){
  var sec=$("v-ocarina");if(!sec)return;
  var st=$("oca-staff");
  if(!OCA_PRAC){if(st)st.hidden=true;if($("oca-prac-bar"))$("oca-prac-bar").hidden=true;return}
  if(!st){
    st=mk("div","");st.id="oca-staff";
    sec.insertBefore(st,$("oca-song"));
  }
  st.hidden=false;st.textContent="";
  st.classList.remove("fade-out");
  st.classList.toggle("win",!!OCA_PRAC.win);
  var totP=OCA_PRAC.pages.length,p=OCA_PRAC.page;
  var top=mk("div","oh-top");
  var title=mk("span","oh-title",OCA_PRAC.nm+(totP>1&&!OCA_PRAC.win?" · "+(p+1)+"/"+totP:""));
  var xBtn=btn("✕",function(){ocaDemoStop();clearTimeout(OCA_PRAC.winTm);clearTimeout(OCA_PRAC.fadeTm);OCA_PRAC=null;ocaPracRender()});
  xBtn.className+=" oh-close";
  top.appendChild(title);
  if(OCA_PRAC.win){
    var rActs=mk("div","");
    rActs.style.cssText="display:flex;align-items:center;gap:6px";
    var rBtn=btn("🔄 (R3)",function(){
      ocaDemoStop();
      clearTimeout(OCA_PRAC.winTm);clearTimeout(OCA_PRAC.fadeTm);
      OCA_PRAC.win=false;OCA_PRAC.idx=0;OCA_PRAC.page=0;
      OCA_PRAC.pages.forEach(function(pg){pg.forEach(function(g){g.done=0})});
      ocaPracRender();
    });
    rBtn.className+=" oca-prac-rst";
    rBtn.style.cssText="height:28px;padding:0 10px;font-size:13px;white-space:nowrap";
    rActs.appendChild(rBtn);
    rActs.appendChild(xBtn);
    top.appendChild(rActs);
    st.appendChild(top);
    if($("oca-prac-bar"))$("oca-prac-bar").hidden=true;
    st.appendChild(mk("div","oh-win","✨ Concluído! ✨"));
    return;
  }
  top.appendChild(xBtn);
  st.appendChild(top);
  var curStep=OCA_PRAC.steps[OCA_PRAC.idx];
  var curGrp=curStep?curStep.group:null;
  var tr=mk("div","oh-track oh-bubbles");
  OCA_PRAC.pages[p].forEach(function(it){
    var isDone=it.done>=it.total;
    var isCur=it===curGrp;
    var m=OCA_NMAP[it.k];
    var hasO=it.mod.indexOf("O")>-1,hasU=it.mod.indexOf("U")>-1,hasG=it.mod.indexOf("G")>-1;
    var pre=hasO?(hasU?"↗":(hasG?"↘":"")):(hasU?"↑":(hasG?"↓":""));
    var suf=(hasO&&!hasU&&!hasG?"8ª":"")+(it.mod.indexOf("R")>-1?"♯":"")+(it.mod.indexOf("Z")>-1?"♭":"");
    var sp=mk("span","oca-n "+m[1]+(isDone?" done":"")+(isCur?" cur":""),pre+m[0]+suf);
    if(isCur&&OCA_PRAC.pulse){
      sp.classList.add("pulse");
      OCA_PRAC.pulse=false;
    }
    if(it.total>1){
      var rem=Math.max(1,it.total-it.done);
      var lbl=isDone?(it.total+"x"):((isCur&&it.done>0)?(it.done+"/"+it.total):(rem+"x"));
      sp.appendChild(mk("sub","oca-rep",lbl));
    }
    tr.appendChild(sp);
  });
  st.appendChild(tr);
  var actRow=mk("div","oh-act-row");
  var leftActs=mk("div","oh-act-l");
  var eyeB=btn("👁️ (L3)",function(){ocaSheet(OCA_PRAC.nm,OCA_PRAC.arr)});
  eyeB.className+=" oca-prac-eye";
  leftActs.appendChild(eyeB);
  var pBtn=btn(OCA_DEMO_TM.length?"⏹️ (➖)":"▶️ (➖)",function(){
    if(OCA_DEMO_TM.length)ocaDemoStop();
    else ocaDemo(OCA_PRAC.arr);
  });
  pBtn.id="oca-prac-play";
  leftActs.appendChild(pBtn);
  var rstB=btn("🔄 (R3)",function(){
    ocaDemoStop();
    OCA_PRAC.idx=0;OCA_PRAC.page=0;
    OCA_PRAC.pages.forEach(function(pg){pg.forEach(function(g){g.done=0})});
    ocaPracRender();
  });
  rstB.className+=" oca-prac-rst";
  leftActs.appendChild(rstB);
  actRow.appendChild(leftActs);
  if(totP>1){
    var pgRow=mk("div","oh-pg-row");
    pgRow.appendChild(btn("‹",function(){ocaPracPage(-1)}));
    pgRow.appendChild(btn("›",function(){ocaPracPage(1)}));
    actRow.appendChild(pgRow);
  }
  st.appendChild(actRow);
}
function ocaPracStart(nm,arr){
  var parsed=ocaParsePages(arr);
  if(!parsed.steps.length)return;
  OCA_PRAC={nm:nm,arr:arr,pages:parsed.pages,steps:parsed.steps,idx:0,page:0};
  ocaPracRender();
}
function ocaPracHit(){
  var st=OCA_PRAC.steps[OCA_PRAC.idx];
  if(st&&st.group){st.group.done++;OCA_PRAC.pulse=true}
  OCA_PRAC.idx++;
  if(OCA_PRAC.idx>=OCA_PRAC.steps.length){
    OCA_PRAC.win=true;
    sfx("roleta_win");
    var ref=OCA_PRAC;
    ref.fadeTm=setTimeout(function(){if(OCA_PRAC===ref&&OCA_PRAC.win){var st=$("oca-staff");if(st)st.classList.add("fade-out")}},3800);
    ref.winTm=setTimeout(function(){if(OCA_PRAC===ref&&OCA_PRAC.win){OCA_PRAC=null;ocaPracRender()}},4500);
  }else{
    OCA_PRAC.page=OCA_PRAC.steps[OCA_PRAC.idx].page;
  }
  ocaPracRender();
}

function ocaSheet(nm,arr){
  var o=mk("div","ov oca-focus");
  document.body.appendChild(o);
  var card=mk("div","oca-item");
  var xb=mk("button","pill","✕");xb.type="button";
  xb.style.cssText="position:absolute;top:10px;right:10px;padding:2px 8px;font-size:12px;z-index:2";
  xb.onclick=function(){o.remove()};
  card.appendChild(xb);
  var chd=mk("div","oca-card-hd");
  chd.appendChild(mk("b","",nm));
  card.appendChild(chd);
  var ns=mk("div","oca-notes"),grp=[];
  arr.forEach(function(raw){
    if(raw[0]==="#"){grp.push({lbl:raw.slice(1)});return}
    var p=raw.split(":");
    if(/^\d+(\.\d+)?$/.test(p[p.length-1]))p.pop();
    var key=p.join(":");
    if(key==="_"){grp.push({sep:true});return}
    if(key==="|"){grp.push({br:true});return}
    var last=grp[grp.length-1];
    if(last&&!last.br&&last.key===key)last.n++;
    else grp.push({key:key,p:p,n:1});
  });
  grp.forEach(function(it){
    if(it.sep)return;
    if(it.lbl){ns.appendChild(mk("span","oca-sec",it.lbl));return}
    if(it.br){var br=mk("span","");br.style.cssText="flex-basis:100%;height:2px";ns.appendChild(br);return}
    var p=it.p,mod=p.slice(0,-1).join(""),k=p[p.length-1],m=OCA_NMAP[k];
    var hasO=mod.indexOf("O")>-1,hasU=mod.indexOf("U")>-1,hasG=mod.indexOf("G")>-1;
    var pre=hasO?(hasU?"↗":(hasG?"↘":"")):(hasU?"↑":(hasG?"↓":""));
    var suf=(hasO&&!hasU&&!hasG?"8ª":"")+(mod.indexOf("R")>-1?"♯":"")+(mod.indexOf("Z")>-1?"♭":"");
    var sp=mk("span","oca-n "+m[1],pre+m[0]+suf);
    if(it.n>1)sp.appendChild(mk("sub","oca-rep",it.n+"x"));
    ns.appendChild(sp);
  });
  card.appendChild(ns);
  o.appendChild(card);
}
var OCA_CARDS=load("jv.ocacards",true)!==false;

function ocaGuide(){
  var old=document.querySelector(".ov:has(.oca-list)");if(old){old.remove();return}
  var o=ov(true),bx=mk("div","rbox"),xb=mk("button","hx","✕");
  o.style.background="rgba(5,12,8,.55)";

  xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};
  var hd=mk("div","oca-hd");
  var bView=btn(OCA_CARDS?"📋":"🃏",function(){
    OCA_CARDS=!OCA_CARDS;
    save("jv.ocacards",OCA_CARDS);
    bView.textContent=OCA_CARDS?"📋":"🃏";
    bView.title=OCA_CARDS?"Ver em Lista":"Ver em Cartas";
    ls.classList.toggle("mode-cards",OCA_CARDS);
    bPrev.style.display=bNext.style.display=OCA_CARDS?"grid":"none";
    navRow.style.display=OCA_CARDS?"flex":"none";
    paintSel();
  });
  bView.title=OCA_CARDS?"Ver em Lista":"Ver em Cartas";
  bView.style.cssText="position:absolute;left:4px;top:50%;transform:translateY(-50%);width:36px;height:36px;padding:0;font-size:17px;display:grid;place-items:center";
  var bDemo=btn("🎶 Ouvir (L3)",function(){if(rows[OCA_SEL])rows[OCA_SEL].play()});
  var bPrac=btn("🎼 Praticar (R3)",function(){if(rows[OCA_SEL])rows[OCA_SEL].prac()});
  bDemo.className+=" oca-act";bPrac.className+=" oca-act";
  var h2=mk("h2","","📜 Músicas");
  h2.className="oca-title";
  var bPrev=mk("button","pill","‹"),bNext=mk("button","pill","›");
  bPrev.type=bNext.type="button";
  bPrev.style.cssText=bNext.style.cssText="width:34px;height:34px;padding:0;font-size:20px;line-height:1;display:grid;place-items:center";
  bPrev.hidden=bNext.hidden=!OCA_CARDS;
  bPrev.onclick=function(){o._ocaNav.move(-1)};
  bNext.onclick=function(){o._ocaNav.move(1)};
  xb.style.cssText="position:absolute;right:4px;top:50%;transform:translateY(-50%);width:36px;height:36px;display:grid;place-items:center";
  hd.appendChild(bView);hd.appendChild(bDemo);hd.appendChild(bPrev);hd.appendChild(h2);hd.appendChild(bNext);hd.appendChild(bPrac);hd.appendChild(xb);

  var tip=mk("div","oca-tip","❖ D-Pad: ◂▸ navega | ▴▾ versão | ➖ visualização");
  bx.appendChild(hd);bx.appendChild(tip);

  var ls=mk("div","oca-list"+(OCA_CARDS?" mode-cards":"")),rows=[];

  OCA_SONGS.forEach(function(sg){
    var row=mk("div","oca-item"),ns=mk("div","oca-notes"),step=0;
    var base=sg.seq.split(",").map(function(x){return x.trim()}),full=sg.full||base;
    var hasMore=sg.full&&sg.full.filter(function(x){return x!=="_"&&x!=="|"&&x[0]!=="#"}).length>base.length;
    var modes=[{lb:"Base",arr:hasMore?base:full}];
    if(hasMore)modes.push({lb:"Completa",arr:full});
    if(sg.extra)(Array.isArray(sg.extra)?sg.extra:[sg.extra]).forEach(function(ex){modes.push({lb:ex.lb,arr:ex.arr})});
    var chd=mk("div","oca-card-hd");
    chd.appendChild(mk("b","",sg.nm));
    var tag=modes.length>1?mk("span","oca-tag","Base"):null;
    if(tag)chd.appendChild(tag);
    row.appendChild(chd);

    function addNotes(box,arr){
      var grp=[];
      arr.forEach(function(raw){
        if(raw[0]==="#"){grp.push({lbl:raw.slice(1)});return}
        var p=raw.split(":");
        if(/^\d+(\.\d+)?$/.test(p[p.length-1]))p.pop();
        var key=p.join(":");
        if(key==="_"){grp.push({sep:true});return}
        if(key==="|"){grp.push({br:true});return}
        var last=grp[grp.length-1];
        if(last&&!last.br&&last.key===key)last.n++;
        else grp.push({key:key,p:p,n:1});
      });
      grp.forEach(function(it){
        if(it.sep)return;
        if(it.lbl){
          var lb=mk("span","oca-sec",it.lbl);
          box.appendChild(lb);return;
        }
        if(it.br){
          var br=mk("span","");br.style.flexBasis="100%";br.style.height="2px";
          box.appendChild(br);return;
        }
        var p=it.p,mod=p.slice(0,-1).join(""),k=p[p.length-1],m=OCA_NMAP[k];
        var hasO=mod.indexOf("O")>-1,hasU=mod.indexOf("U")>-1,hasG=mod.indexOf("G")>-1;
        var pre=hasO?(hasU?"↗":(hasG?"↘":"")):(hasU?"↑":(hasG?"↓":""));
        var suf=(hasO&&!hasU&&!hasG?"8ª":"")+(mod.indexOf("R")>-1?"♯":"")+(mod.indexOf("Z")>-1?"♭":"");
        var sp=mk("span","oca-n "+m[1],pre+m[0]+suf);
        if(it.n>1)sp.appendChild(mk("sub","oca-rep",it.n+"x"));
        box.appendChild(sp);
      });
    }
    function draw(m){
      ns.textContent="";
      var r1=mk("div","oca-notes");
      addNotes(r1,m.split?m.arr.slice(0,m.split):m.arr);
      ns.appendChild(r1);
      if(m.split){
        var r2=mk("div","oca-notes");
        r2.style.marginTop="6px";
        addNotes(r2,m.arr.slice(m.split));
        ns.appendChild(r2);
      }
    }
    draw(modes[0]);
    var myIdx=rows.length;
    function cycleMode(){
      if(modes.length<=1)return;
      step=(step+1)%modes.length;
      tag.textContent=modes[step].lb;
      tag.classList.toggle("full",modes[step].lb==="Completa");
      tag.classList.toggle("grave",modes[step].lb==="Grave");
      tag.classList.toggle("mais-grave",modes[step].lb==="Grave+");
      draw(modes[step]);
    }
    row.onclick=function(){
      if(OCA_CARDS&&OCA_SEL!==myIdx){partIdx=-1;OCA_SEL=myIdx;paintSel();return}
      OCA_SEL=myIdx;
      cycleMode();
    };
    row.appendChild(ns);ls.appendChild(row);
    rows.push({el:row,toggle:cycleMode,play:function(){o.remove();ocaDemo(modes[step].arr)},prac:function(){o.remove();ocaPracStart(sg.nm+" ("+modes[step].lb+")",modes[step].arr)}});
  });

  var partIdx=-1;
  function paintSel(){
    var n=rows.length;
    if(cnt)cnt.textContent=(OCA_SEL+1)+"/"+n;
    rows.forEach(function(r,i){
      if(OCA_CARDS){
        r.el.style.outline="none";
        var d=i-OCA_SEL;
        if(d>n/2)d-=n;
        if(d<-n/2)d+=n;
        if(Math.abs(d)<=2)r.el.setAttribute("data-o",String(d));
        else r.el.removeAttribute("data-o");
      }else{
        r.el.removeAttribute("data-o");
        r.el.style.outline=i===OCA_SEL?"2px solid var(--acc)":"none";
        if(i===OCA_SEL&&partIdx<0)r.el.scrollIntoView({block:"nearest",behavior:"smooth"});
      }
    });
    bx.querySelectorAll(".oca-sec").forEach(function(s){s.classList.remove("on")});
    if(partIdx>=0){
      var secs=rows[OCA_SEL].el.querySelectorAll(".oca-sec");
      if(secs[partIdx]){
        secs[partIdx].classList.add("on");
        secs[partIdx].scrollIntoView({behavior:"smooth",block:"center"});
      }
    }
  }
  paintSel();
  o._ocaNav={
    move:function(d){
      partIdx=-1;
      OCA_SEL=(OCA_SEL+d+rows.length)%rows.length;
      paintSel();
    },
    hasParts:function(){return rows[OCA_SEL].el.querySelectorAll(".oca-sec").length>0},
    scroll:function(d){
      var secs=rows[OCA_SEL].el.querySelectorAll(".oca-sec");
      if(secs.length){
        var nx=(partIdx<0)?(d>0?0:secs.length-1):partIdx+d;
        if(nx>=0&&nx<secs.length){partIdx=nx;paintSel();return}
        if(d>0){partIdx=-1;rows[OCA_SEL].toggle();paintSel();return}
      }
      rows[OCA_SEL].el.scrollBy({top:d*110,behavior:"smooth"});
    },
    toggle:function(){partIdx=-1;rows[OCA_SEL].toggle();paintSel()},
    play:function(){rows[OCA_SEL].play()},
    prac:function(){rows[OCA_SEL].prac()}
  };
  var navRow=mk("div","oca-cnt-row");
  var bPrevM=mk("button","pill oca-mnav","‹"),bNextM=mk("button","pill oca-mnav","›");
  bPrevM.type=bNextM.type="button";
  bPrevM.onclick=function(){o._ocaNav.move(-1)};
  bNextM.onclick=function(){o._ocaNav.move(1)};
  var cnt=mk("div","",(OCA_SEL+1)+"/"+OCA_SONGS.length);
  cnt.style.cssText="text-align:center;font-size:15px;font-weight:800;color:var(--acc2);letter-spacing:1px";
  navRow.style.display=OCA_CARDS?"flex":"none";
  navRow.appendChild(bPrevM);navRow.appendChild(cnt);navRow.appendChild(bNextM);
  bx.appendChild(ls);bx.appendChild(navRow);o.appendChild(bx);
}

function ocaStepInst(d){
  var idx=OCA_INSTS.map(function(x){return x.id}).indexOf(OCA_CUR);
  OCA_CUR=OCA_INSTS[(idx+d+OCA_INSTS.length)%OCA_INSTS.length].id;
  save("jv.ocainst",OCA_CUR);ocaPreload(OCA_CUR);ocaBuild();
}
function ocaBuild(){
  var box=$("oca-insts");if(!box)return;
  box.textContent="";
  var curIdx=Math.max(0,OCA_INSTS.map(function(x){return x.id}).indexOf(OCA_CUR));
  var curObj=OCA_INSTS[curIdx];
  var prevB=btn("‹",function(){ocaStepInst(-1)});
  var mainB=btn("",function(){ocaStepInst(1)});
  mainB.innerHTML=curObj.lb+' <small style="color:var(--mute);font-weight:700;margin-left:4px">'+(curIdx+1)+"/"+OCA_INSTS.length+"</small>";
  var nextB=btn("›",function(){ocaStepInst(1)});
  mainB.style.minWidth="146px"; // largura do botão dos insturmento
  prevB.style.padding=nextB.style.padding="8px 13px";
  box.appendChild(prevB);box.appendChild(mainB);box.appendChild(nextB);

  // botões da nova linha com modo, músicas, bend e ?
  var secO=$("v-ocarina");
  if(secO&&!$("oca-help")){
    var bar=mk("div","rw ctr");
    bar.style.cssText="margin:0 auto 12px;gap:8px;align-items:center";
    var mb=btn(OCA_3DS?"🎮 Modo 3DS (➖)":"🕹️ Modo N64 (➖)",function(){setOcaMode(!OCA_3DS)});
    mb.id="oca-mode";
    mb.style.cssText="height:34px;padding:0 14px;font-size:14px;display:inline-flex;align-items:center;justify-content:center";
    var mg=btn("📜 Músicas (➕)",ocaGuide);
    mg.style.cssText="height:34px;padding:0 14px;font-size:14px;display:inline-flex;align-items:center;justify-content:center";
    var hp=mk("button","pill","❔");
    hp.type="button";hp.id="oca-help";hp.setAttribute("aria-label","Ajuda dos controles");
    hp.style.cssText="height:34px;padding:0 12px;font-size:14px;display:inline-flex;align-items:center;margin:0!important";


    hp.onclick=function(){
      var o=ov(true),bx=mk("div","rbox hq-box"),xb=mk("button","hx","✕");
      bx.style.width="min(640px,94vw)"; 
      /* <-- mude 640px pra largura que preferir */

      bx.style.cssText="width:min(340px,94vw);padding-top:14px";
      xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};

      var hd=mk("div","");
      hd.style.cssText="display:flex;align-items:center;justify-content:space-between;width:100%;margin-bottom:6px";
      var sp=mk("span","");sp.style.width="25px"; 
      /* mude style.width 16px p 0px se quiser o título mais à esquerda */

      var h2=mk("h2","","🎮 Como funciona?");
      h2.style.cssText="margin:-2px;text-align:center;font-size:18px;transform:translateY(-1px)";
      /* mude translateY 0px, pra subir -2px, e pra descer 2px */

      xb.style.cssText="position:static;width:34px;height:34px;display:flex;align-items:center;justify-content:center;transform:translateY(-1px)"; 
      /* mude translateY 0px, pra subir -2px, e pra descer 2px */

      hd.appendChild(sp);hd.appendChild(h2);hd.appendChild(xb);
      bx.appendChild(hd);

      var rows=OCA_3DS?[
        ["🔵 L","LB"],
        ["🟡 X / Y / A / R","Y / X / B / RB (ou A)"],
        ["⬛ ✚▼ ♭ / ✚▲ ♯","ZL / ZR ou D-Pad ⬇ / ⬆"],
        ["🕹️ +2 / -2 / +8ª","Analógico ⬆ / ⬇ / ◄►"],
        ["➕ Start","Abrir/fechar Músicas (ou fechar pauta)"],
        ["➖ Select","Base/Completa (no guia) · Modo 3DS/N64"],
        ["🕹️ L3 / R3","🎶 Ouvir / 🎼 Praticar (no guia)"],
        ["⬅️➡️ D-Pad ◄►","Instrumento (ou pág. pauta)"]
      ]:[
        ["🔵 A","LB"],
        ["🟡 ▲ / ◄ / ► / ▼","Y / X / B / A (ou RB)"],
        ["⬛ ✚▼ ♭ / ✚▲ ♯","ZL / ZR ou D-Pad ⬇ / ⬆"],
        ["🕹️ +2 / -2 / +8ª","Analógico ⬆ / ⬇ / ◄►"],
        ["➕ Start","Músicas / 🎼 Praticar / Fechar pauta"],
        ["➖ Select","Modo N64/3DS / 🎶 Ouvir"],
        ["🔽 / ▶️ (no guia)","Base/Completa · Fechar menu"],
        ["⬅️➡️ D-Pad ◄►","Instrumento (ou pág. pauta)"]
      ];
      var tb=mk("table","");tb.style.cssText="width:100%;font-size:14px;text-align:left";
      tb.innerHTML="<tr><th style='color:var(--acc);padding-bottom:4px'>No Guia</th><th style='color:var(--acc);padding-bottom:4px'>No Controle</th></tr>"+
      rows.map(function(r){return"<tr><td style='color:var(--ink);font-weight:700'>"+r[0]+"</td><td style='color:var(--mute)'>"+r[1]+"</td></tr>"}).join("");
      bx.appendChild(tb);o.appendChild(bx);
    };
    var bb=btn(OCA_BEND?"🎚️ Bend: ON":"🎚️ Bend: OFF",function(){
      OCA_BEND=!OCA_BEND;
      save("jv.ocabend",OCA_BEND);
      bb.textContent=OCA_BEND?"🎚️ Bend: ON":"🎚️ Bend: OFF";
      sfx(OCA_BEND?"sfx_on":"sfx_off");
    });
    bb.id="oca-bend";
    bb.style.cssText="height:34px;padding:0 12px;font-size:14px;display:inline-flex;align-items:center;justify-content:center";
    bar.appendChild(mb);bar.appendChild(mg);
    secO.insertBefore(bar,$("oca-song"));
    var bar2=mk("div","rw ctr");bar2.id="oca-sub-bar";
    bar2.style.cssText="margin:12px auto 10px;gap:10px;align-items:center";
    bar2.appendChild(bb);bar2.appendChild(hp);
    secO.insertBefore(bar2,$("oca-back"));
  }
}

if($("oca-go")){
  ocaBuild();
  var pad=$("n64-pad");
  if(pad&&!pad.querySelector(".n64-mod")){
    [["♭ ↓",-1,"z"],["♯ ↑",1,"r"],["+2 ↑",2,"st-up"],["-2 ↓",-2,"st-dn"],["◄+8ª►",12,"oct"]].forEach(function(x){

      var b=mk("button","n64-mod "+x[2],x[0]),tDown=0,wasOn=false;b.type="button";
      function syncMods(){
        pad.querySelectorAll(".n64-mod").forEach(function(q){q.classList.remove("on")});
        if(OCA_SEMI===x[1])b.classList.add("on");
      }
      b.addEventListener("pointerdown",function(e){
        e.preventDefault();tDown=performance.now();wasOn=(OCA_SEMI===x[1]);
        OCA_SEMI=x[1];ocaBend();syncMods();
      });
      ["pointerup","pointerleave","pointercancel"].forEach(function(ev){
        b.addEventListener(ev,function(){
          if(!tDown)return;
          var held=performance.now()-tDown>220;tDown=0;
          if(held||wasOn){OCA_SEMI=0;ocaBend();syncMods()}
        });
      });
      pad.appendChild(b);
    });
    setOcaMode(OCA_3DS);
  }

  $("oca-go").onclick=function(){sfx("entrar");ocaPreload(OCA_CUR);location.hash="ocarina"};
  $("oca-back").onclick=function(){sfx("sair");Object.keys(OCA_ACT).forEach(ocaStop);location.hash="relaxar"};
  document.querySelectorAll("#n64-pad .n64-btn").forEach(function(b){
    var n=b.dataset.n;
    b.addEventListener("pointerdown",function(e){e.preventDefault();b.classList.add("hit");ocaPlay(n)});
    ["pointerup","pointerleave","pointercancel"].forEach(function(ev){
      b.addEventListener(ev,function(){b.classList.remove("hit");ocaStop(n)});
    });
  });
  var KMAP={a:"D",A:"D",ArrowDown:"F",ArrowRight:"A",ArrowLeft:"B",ArrowUp:"D2"};
  addEventListener("keydown",function(e){
    if(location.hash!=="#ocarina"||e.repeat)return;
    if(e.key==="Escape"){sfx("sair");Object.keys(OCA_ACT).forEach(ocaStop);location.hash="relaxar";return}
    if(/^[1-7]$/.test(e.key)){
      var it=OCA_INSTS[parseInt(e.key,10)-1];
      if(it&&OCA_CUR!==it.id){OCA_CUR=it.id;save("jv.ocainst",OCA_CUR);ocaPreload(OCA_CUR);ocaBuild()}
      return;
    }
    var n=KMAP[e.key];if(!n)return;
    e.preventDefault();
    var b=document.querySelector('#n64-pad [data-n="'+n+'"]');if(b)b.classList.add("hit");
    ocaPlay(n);
  });
  addEventListener("keyup",function(e){
    var n=KMAP[e.key];if(!n)return;
    var b=document.querySelector('#n64-pad [data-n="'+n+'"]');if(b)b.classList.remove("hit");
    ocaStop(n);
  });
  var GP_PREV={},GP_MOD=0,GP_DP=0;
  function gpBtn(n,on){
    if(!!GP_PREV[n]===on)return;
    GP_PREV[n]=on;
    var b=document.querySelector('#n64-pad [data-n="'+n+'"]');
    if(b)b.classList.toggle("hit",on);
    if(on)ocaPlay(n);else ocaStop(n);
  }
  function gpLoop(){
    if(location.hash==="#ocarina"&&navigator.getGamepads){
      var gps=navigator.getGamepads(),gp=null;
      for(var i=0;i<gps.length;i++)if(gps[i]){gp=gps[i];break}
      if(gp){
        var B=gp.buttons,A=gp.axes||[],pr=function(k){return !!(B[k]&&B[k].pressed)};
        var ovM=document.querySelector(".ov");
        var st=pr(9),slc=pr(8),du=pr(12),dd=pr(13),dl=pr(14),dr=pr(15),bDir=pr(1),bBai=pr(0);
        
        if(ovM&&ovM._ocaNav){
          var isMob=window.innerWidth<700;
          if(!isMob||OCA_CARDS){
            if(OCA_CARDS&&dd&&!GP_PREV.dd&&ovM._ocaNav.hasParts())ovM._ocaNav.scroll(1);
            else if((du&&!GP_PREV.du)||(dd&&!GP_PREV.dd))ovM._ocaNav.toggle();
            if(dl&&!GP_PREV.dl)ovM._ocaNav.move(-1);
            if(dr&&!GP_PREV.dr)ovM._ocaNav.move(1);
          }else{
            if(du&&!GP_PREV.du)ovM._ocaNav.move(-1);
            if(dd&&!GP_PREV.dd)ovM._ocaNav.move(1);
            if((dl&&!GP_PREV.dl)||(dr&&!GP_PREV.dr))ovM._ocaNav.toggle();
          }
          if(slc&&!GP_PREV.slc){var vb=ovM.querySelector(".oca-hd button");if(vb)vb.click()}
          var l3=pr(10),r3=pr(11);
          if(l3&&!GP_PREV.l3)ovM._ocaNav.play();
          if(r3&&!GP_PREV.r3)ovM._ocaNav.prac();
          if(st&&!GP_PREV.st)ovM.remove();
          GP_PREV.du=du;GP_PREV.dd=dd;GP_PREV.dl=dl;GP_PREV.dr=dr;GP_PREV.slc=slc;GP_PREV.st=st;GP_PREV.l3=l3;GP_PREV.r3=r3;
        }else{
          var l3=pr(10),r3=pr(11);
          if(l3&&!GP_PREV.l3&&OCA_PRAC){var fc=document.querySelector(".ov.oca-focus");if(fc)fc.remove();else{var eb=document.querySelector(".oca-prac-eye");if(eb)eb.click()}}
          if(r3&&!GP_PREV.r3&&OCA_PRAC){var rb=document.querySelector(".oca-prac-rst");if(rb)rb.click()}
          GP_PREV.l3=l3;GP_PREV.r3=r3;

          if(st&&!GP_PREV.st){
            if(ovM&&ovM._prac)ovM._prac();
            else if(ovM){if(ovM._onClose)ovM._onClose();ovM.remove()}
            else if(OCA_PRAC){OCA_PRAC=null;ocaPracRender()}
            else ocaGuide();
          }
          GP_PREV.st=st;

          if(slc&&!GP_PREV.slc){
            if(OCA_DEMO_TM.length)ocaDemoStop();
            else if(OCA_PRAC)ocaDemo(OCA_PRAC.arr);
            else setOcaMode(!OCA_3DS);
          }
          GP_PREV.slc=slc;
          var dp=dl?-1:(dr?1:0);
          if(dp&&dp!==GP_DP){
            if(OCA_PRAC)ocaPracPage(dp);
            else{
              var idx=OCA_INSTS.map(function(x){return x.id}).indexOf(OCA_CUR);
              OCA_CUR=OCA_INSTS[(idx+dp+OCA_INSTS.length)%OCA_INSTS.length].id;
              save("jv.ocainst",OCA_CUR);ocaPreload(OCA_CUR);ocaBuild();
            }
          }
          GP_DP=dp;
        }
        if((!ovM||ovM._ocaNav)&&!OCA_DEMO_TM.length){
          var sZ=(pr(6)||(!ovM&&dd))?-1:0;
          var sR=(pr(7)||(!ovM&&du))?1:0;
          var sU=((A[1]||0)<-0.55)?2:0;
          var sD=((A[1]||0)>0.55)?-2:0;
          var sO=(Math.abs(A[0]||0)>0.55)?12:0;
          var mod=sO+sZ+sR+sU+sD;

          if(mod!==GP_MOD){
            GP_MOD=mod;OCA_SEMI=mod;ocaBend();
            if(pad)pad.querySelectorAll(".n64-mod").forEach(function(q){
              q.classList.toggle("on",(!!sZ&&q.classList.contains("z"))||(!!sR&&q.classList.contains("r"))||(!!sU&&q.classList.contains("st-up"))||(!!sD&&q.classList.contains("st-dn"))||(!!sO&&q.classList.contains("oct")));
            });
          }
          gpBtn("D",pr(4));
          gpBtn("D2",pr(3)||(A[3]||0)<-0.55);
          gpBtn("F",pr(0)||pr(5)||(A[3]||0)>0.55);
          gpBtn("B",pr(2)||(A[2]||0)<-0.55);
          gpBtn("A",pr(1)||(A[2]||0)>0.55);
        }
      }
    }
    requestAnimationFrame(gpLoop);
  }
  addEventListener("gamepadconnected",function(){
    if(location.hash==="#ocarina")$("oca-song").textContent="🎮 Controle conectado!";
  });
  gpLoop();
}

/* diário: calendário, notas, lembretes, afirmações */
var DMES=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

function dClean(o){o=o||{};var r={notes:{},rem:[],aff:[],des:[]},N=(o.notes&&typeof o.notes==="object")?o.notes:{},uid=function(p){return p+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)};
  (Array.isArray(o.des)?o.des:[]).slice(0,80).forEach(function(x){
    if(!x||typeof x.t!=="string"||typeof x.at!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(x.at))return;
    var hs=Array.isArray(x.h)?x.h.filter(function(d){return/^\d{4}-\d{2}-\d{2}$/.test(d)}).slice(0,50):[x.at];
    r.des.push({id:sx(x.id,30)||uid("s"),t:sx(x.t,160),at:x.at,h:hs.length?hs:[x.at]});
  });

  Object.keys(N).slice(0,2000).forEach(function(k){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!N[k])return;
    if(typeof N[k]==="string")r.notes[k]=[{id:uid("n"),t:sx(N[k],5000),at:""}];
    else if(Array.isArray(N[k])){
      var a=N[k].filter(function(x){
        var hasIm=(Array.isArray(x.imgs)&&x.imgs.length)||(typeof x.img==="string"&&x.img.indexOf("data:image/")===0);
        return x&&((typeof x.t==="string"&&x.t.trim())||hasIm);
      }).map(function(x){
        var o2={id:sx(x.id,30)||uid("n"),t:sx(x.t,5000),at:sx(x.at,10)};
        var ims=Array.isArray(x.imgs)?x.imgs:(typeof x.img==="string"?[x.img]:[]);
        ims=ims.filter(function(u){return typeof u==="string"&&u.indexOf("data:image/")===0&&u.length<700000}).slice(0,4);
        if(ims.length)o2.imgs=ims;
        return o2;
      });
      if(a.length)r.notes[k]=a;
    }
  });
  (Array.isArray(o.rem)?o.rem:[]).slice(0,300).forEach(function(x){
    if(!x||typeof x.t!=="string"||typeof x.at!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(x.at))return;
    var item={id:sx(x.id,30)||uid("r"),t:sx(x.t,200),at:x.at,d:!!x.d,f:!!x.f};
    if(["d","u","w","x"].indexOf(x.rp)>-1){item.rp=x.rp;if(x.rp==="x")item.rx=Math.min(365,Math.max(1,Math.round(+x.rx)||2))}
    r.rem.push(item);
  });
  (Array.isArray(o.aff)?o.aff:[]).slice(0,30).forEach(function(x){if(!x||typeof x.t!=="string")return;var v={};
    if(x.r&&typeof x.r==="object")Object.keys(x.r).slice(0,1500).forEach(function(k){var n=Math.round(+x.r[k]);if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&n>=0&&n<=10)v[k]=n});
    r.aff.push({id:sx(x.id,30)||uid("a"),t:sx(x.t,200),r:v})});
  return r}
var DI=dClean(load("jv.diario",null)),dTab="cal",dMes=new Date(),dSel=hKey(new Date()),dFeedAll=false;
function dSave(){if(!save("jv.diario",DI))alert("Sem espaço no navegador!")}
function dHm(n){return ("0"+n.getHours()).slice(-2)+":"+("0"+n.getMinutes()).slice(-2)}
function dRpLbl(r){return r.rp==="d"?"🔁 Todo dia":r.rp==="u"?"🔁 Dias úteis":r.rp==="w"?"🔁 Semanal":r.rp==="x"?"🔁 A cada "+(r.rx||2)+"d":""}
function dNextAt(r){
  var dt=new Date(r.at.slice(0,10)+"T12:00:00"),hm=r.at.slice(11);
  if(r.rp==="d")dt.setDate(dt.getDate()+1);
  else if(r.rp==="w")dt.setDate(dt.getDate()+7);
  else if(r.rp==="x")dt.setDate(dt.getDate()+(r.rx||2));
  else if(r.rp==="u"){do{dt.setDate(dt.getDate()+1)}while(dt.getDay()===0||dt.getDay()===6)}
  return hKey(dt)+"T"+hm;
}
function dDoneRem(r,done){
  if(done&&r.rp){
    DI.rem.push({id:"r"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),t:r.t,at:r.at,d:true,f:true});
    r.at=dNextAt(r);r.d=false;r.f=false;
  }else{r.d=done}
}
function dRemRow(r,full){
  var li=mk("li","it"+(r.d?" done":"")),cb=mk("input"),atr=r.at.slice(0,10)<hKey(new Date())&&!r.d;
  cb.type="checkbox";cb.checked=r.d;cb.setAttribute("aria-label","Feito");cb.onchange=function(){dDoneRem(r,cb.checked);dSave();dRender()};
  li.appendChild(cb);li.appendChild(mk("span","",r.t));
  var rp=dRpLbl(r);
  li.appendChild(mk("small","sc",(full?r.at.slice(8,10)+"/"+r.at.slice(5,7)+" ":"")+r.at.slice(11)+(rp?" · "+rp:"")+(atr?" · atrasado":"")));
  li.appendChild(ib("✕",function(){jConfirm("Apagar este lembrete?",function(){sfx("lixeira");DI.rem=DI.rem.filter(function(y){return y!==r});dSave();dRender()})}));return li}
function dCapBtn(fn,lbl){
  var b=mk("button","dcap-btn");b.type="button";b.setAttribute("aria-label",lbl);b.onclick=fn;
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
  return b;
}
function dRemForm(date){
  var f=mk("div","rw drem"),r2=mk("div","drem-row2"),t=mk("input"),sel=mk("select"),xd=mk("input"),n=new Date(Date.now()+36e5);
  var curAt=date?(date+"T09:00"):(hKey(n)+"T"+("0"+n.getHours()).slice(-2)+":00");
  t.type="text";t.placeholder="Novo lembrete…";t.maxLength=200;t.setAttribute("aria-label","Texto do lembrete");
  var wBtn=btn(date?"⏰":"📅",function(){
    jDatePick({val:curAt,withTime:true,onlyTime:!!date,onPick:function(v){
      curAt=v;
      wBtn.title=v.replace("T"," ");
      wBtn.classList.add("hok");
    }});
  });
  wBtn.className+=" des-dt-btn";
  wBtn.title=curAt.replace("T"," ");
  [["","Uma vez"],["d","Todo dia"],["u","Dias úteis"],["w","Semanal"],["x","A cada X dias"]].forEach(function(op){
    var o=document.createElement("option");o.value=op[0];o.textContent=op[1];sel.appendChild(o);
  });
  sel.setAttribute("aria-label","Repetição");
  xd.type="number";xd.min="1";xd.max="365";xd.value="2";xd.hidden=true;xd.title="Intervalo em dias";xd.setAttribute("aria-label","Dias");
  sel.onchange=function(){xd.hidden=sel.value!=="x"};
  function add(){var v=t.value.trim(),at=curAt;
    if(!v||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(at))return;
    var item={id:"r"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),t:v,at:at,d:false,f:false};
    if(sel.value){item.rp=sel.value;if(sel.value==="x")item.rx=Math.min(365,Math.max(1,Math.round(+xd.value)||2))}
    DI.rem.push(item);sfx("cap_afflemdes");dSave();dRender()}
  t.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();add()}};
  var ad=dCapBtn(add,"Adicionar lembrete");
  f.appendChild(t);
  r2.appendChild(sel);r2.appendChild(xd);r2.appendChild(wBtn);r2.appendChild(ad);
  f.appendChild(r2);return f}
function dMsgCard(m,arr,idx,kk){
  var card=mk("div","dmsg"),hd=mk("div","dmsg-hd"),acts=mk("div","dmsg-acts");
  hd.appendChild(mk("span","",m.at||"Nota"));
  var body=mk("div","dmsg-ed");
  function showView(){
    body.textContent="";
    var ims=Array.isArray(m.imgs)?m.imgs:(m.img?[m.img]:[]);
    if(ims.length){
      var g=mk("div","dmsg-imgs");
      ims.forEach(function(src){var im=mk("img","dmsg-img");im.src=src;im.alt="Foto";im.onclick=function(){imgView(src)};g.appendChild(im)});
      body.appendChild(g);
    }
    if(m.t)body.appendChild(mk("div","dmsg-tx",m.t));
  }
  acts.appendChild(ib("✏️",function(){
    sfx("editar");
    body.textContent="";
    var ta=mk("textarea","dnote");ta.maxLength=5000;ta.value=m.t||"";
    var curImgs=(Array.isArray(m.imgs)?m.imgs:(m.img?[m.img]:[])).slice();
    var pBox=mk("div","dprev");
    function drawEdImgs(){
      pBox.textContent="";pBox.hidden=!curImgs.length;
      curImgs.forEach(function(src,i2){
        var w=mk("div","dprev-it"),im=mk("img");im.src=src;im.alt="Foto";
        w.appendChild(im);
        w.appendChild(ib("✕",function(){curImgs.splice(i2,1);drawEdImgs();bAdd.textContent="🖼️ Foto ("+curImgs.length+"/4)"}));
        pBox.appendChild(w);
      });
    }
    drawEdImgs();
    var bAdd=btn("🖼️ Foto ("+curImgs.length+"/4)",function(){
      if(curImgs.length>=4){alert("Máximo de 4 fotos por anotação.");return}
      imgPick(function(d){if(curImgs.length<4){curImgs.push(d);bAdd.textContent="🖼️ Foto ("+curImgs.length+"/4)";drawEdImgs()}},4-curImgs.length);
    });
    var bOk=btn("✓ Salvar",function(){
      var nt=ta.value.trim();
      if(!nt&&!curImgs.length){alert("A anotação precisa ter texto ou foto.");return}
      m.t=nt;
      if(curImgs.length)m.imgs=curImgs.slice(0,4);else delete m.imgs;
      delete m.img;
      dSave();dRender();
    });
    bOk.className+=" hok";
    var bCan=btn("Cancelar",showView);
    var rActs=mk("div","rw");rActs.style.justifyContent="space-between";
    var rRight=mk("div","rw");rRight.style.marginBottom="0";
    rRight.appendChild(bCan);rRight.appendChild(bOk);
    rActs.appendChild(bAdd);rActs.appendChild(rRight);
    body.appendChild(ta);body.appendChild(pBox);body.appendChild(rActs);
    ta.focus();
  }));
  acts.appendChild(ib("✕",function(){jConfirm("Apagar esta anotação?",function(){sfx("lixeira");arr.splice(idx,1);if(!arr.length)delete DI.notes[kk];dSave();dRender()})}));
  hd.appendChild(acts);
  card.appendChild(hd);
  showView();
  card.appendChild(body);
  return card;
}
function dCal(b){
  var y=dMes.getFullYear(),m=dMes.getMonth(),n=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7,tk=hKey(new Date()),i;
  var nav=mk("div","hh-nav"),ar=mk("div","hh-arr");
  nav.appendChild(btn("Hoje",function(){dMes=new Date();dSel=tk;sfx("hoje");dRender()}));
  nav.appendChild(mk("b","",DMES[m]+" "+y));
  ar.appendChild(btn("‹",function(){dMes=new Date(y,m-1,1);sfx("mes_passar");dRender()}));
  ar.appendChild(btn("›",function(){dMes=new Date(y,m+1,1);sfx("mes_passar");dRender()}));
  nav.appendChild(ar);b.appendChild(nav);
    if(dFeedAll){
    var pfx=y+"-"+("0"+(m+1)).slice(-2)+"-";
    var ks=Object.keys(DI.notes).filter(function(k){return k.indexOf(pfx)===0&&Array.isArray(DI.notes[k])&&DI.notes[k].length}).sort().reverse();
    var mf=mk("div","dmonth-feed");
    if(!ks.length){
      var ft=mk("div","dfeed-top");
      ft.appendChild(btn("📅 Calendário",function(){dFeedAll=false;sfx("feed_trocar");dRender()}));
      b.appendChild(ft);
      mf.appendChild(mk("p","note dfeed-empty","Nenhuma anotação"));
    }
    ks.forEach(function(k,idx){
      var dt=new Date(k+"T12:00:00"),sec=mk("div","dm-day");
      var hTxt=HDIAL[(dt.getDay()+6)%7]+", "+dt.getDate()+" "+HMES[dt.getMonth()]+(k===tk?" · hoje":"");
      if(idx===0){
        var hdR=mk("div","dm-hd");
        hdR.appendChild(mk("h3","",hTxt));
        hdR.appendChild(btn("📅 Calendário",function(){dFeedAll=false;sfx("feed_trocar");dRender()}));
        sec.appendChild(hdR);
      }else{
        sec.appendChild(mk("h3","",hTxt));
      }
      var arr=DI.notes[k];
      for(var j=arr.length-1;j>=0;j--)sec.appendChild(dMsgCard(arr[j],arr,j,k));
      mf.appendChild(sec);
    });
    b.appendChild(mf);
    return;
  }
  var g=mk("div","dgrid");
  HDIA.forEach(function(d){g.appendChild(mk("small","dwd",d))});
  for(i=0;i<off;i++)g.appendChild(mk("span"));
  for(i=1;i<=n;i++)(function(d){
    var k=y+"-"+("0"+(m+1)).slice(-2)+"-"+("0"+d).slice(-2),c=mk("button","dc"+(k===tk?" hoje":"")+(k===dSel?" sel":"")),ds=mk("span","dd");
    c.type="button";c.appendChild(mk("b","",String(d)));c.setAttribute("aria-label",d+" de "+DMES[m]);
    if(DI.notes[k])ds.appendChild(mk("i","dot n"));
    if(DI.rem.some(function(r){return r.at.slice(0,10)===k}))ds.appendChild(mk("i","dot r"));
    c.appendChild(ds);c.onclick=function(){dSel=k;dRender()};g.appendChild(c)})(i);
    b.appendChild(g);
  var kk=dSel,dt=new Date(kk+"T12:00:00"),p=mk("div","dday");
  var hdRow=mk("div","dday-hd");
  hdRow.appendChild(mk("h2","",HDIAL[(dt.getDay()+6)%7]+", "+dt.getDate()+" "+HMES[dt.getMonth()]));
  hdRow.appendChild(btn("📜 Feed do mês",function(){dFeedAll=true;sfx("feed_trocar");dRender()}));

  p.appendChild(hdRow);
  var feed=mk("div","dfeed"),arr=Array.isArray(DI.notes[kk])?DI.notes[kk]:[];
  for(var j=arr.length-1;j>=0;j--)feed.appendChild(dMsgCard(arr[j],arr,j,kk));
  p.appendChild(feed);
  var sndBox=mk("div","dsend"),ta=mk("textarea","dnote"),pendImgs=[];
  ta.placeholder="✍️ Escreva uma anotação… (Ctrl+Enter envia)";ta.maxLength=5000;
  var prevBox=mk("div","dprev");prevBox.hidden=true;
  function renderPrev(){
    prevBox.textContent="";
    prevBox.hidden=!pendImgs.length;
    pendImgs.forEach(function(src,idx){
      var wrap=mk("div","dprev-it"),im=mk("img");im.src=src;im.alt="Prévia";
      wrap.appendChild(im);
      wrap.appendChild(ib("✕",function(){pendImgs.splice(idx,1);renderPrev();bImg.textContent="🖼️ Foto ("+pendImgs.length+"/4)"}));
      prevBox.appendChild(wrap);
    });
  }
  function sendNote(){
    var txt=ta.value.trim();if(!txt&&!pendImgs.length)return;
    var nw=new Date(),hm=("0"+nw.getHours()).slice(-2)+":"+("0"+nw.getMinutes()).slice(-2);
    if(!Array.isArray(DI.notes[kk]))DI.notes[kk]=[];
    var obj={id:"n"+Date.now().toString(36),t:txt,at:hm};
    if(pendImgs.length)obj.imgs=pendImgs.slice(0,4);
    DI.notes[kk].push(obj);
    dSave();sfx("salvar_nota");dRender();
  }
  ta.onkeydown=function(e){if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();sendNote()}};
  var rowB=mk("div","rw");rowB.style.justifyContent="space-between";
  var bImg=btn("🖼️ Foto (0/4)",function(){
    if(pendImgs.length>=4){alert("Máximo de 4 fotos por anotação.");return}
    imgPick(function(d){if(pendImgs.length<4){pendImgs.push(d);bImg.textContent="🖼️ Foto ("+pendImgs.length+"/4)";renderPrev()}},4-pendImgs.length);
  });
  var bSend=btn("Enviar ➤",sendNote);bSend.className+=" hok";
  rowB.appendChild(bImg);rowB.appendChild(bSend);
  sndBox.appendChild(ta);sndBox.appendChild(prevBox);sndBox.appendChild(rowB);p.appendChild(sndBox);
  b.appendChild(p)}
var dRemEd=false;
function dSecHead(b,ttl,isEd,onTog,extraBtn){
  var hd=mk("div","d-sec-hd");
  hd.appendChild(mk("h2","d-mob-title",ttl));
  var acts=mk("div","daf-acts");
  if(extraBtn)acts.appendChild(extraBtn);
  var eb=btn(edTxt(isEd),function(){sfx("editar");onTog()});
  eb.classList.add("d-ed-btn");
  acts.appendChild(eb);
  hd.appendChild(acts);
  b.appendChild(hd);
}
function dRem(b){
  dSecHead(b,"🔔 Lembretes",dRemEd,function(){dRemEd=!dRemEd;dRender()});
  var st=mk("p","note"),ok="Notification" in window,P=ok?Notification.permission:"";
  st.textContent=!ok?"Este navegador não tem avisos do sistema. O Jade avisa dentro do app, com som.":P==="granted"?"🔔 Avisos do sistema ativados. Eles tocam enquanto o Jade estiver aberto (aba ou app instalado).":P==="denied"?"🔕 Avisos do sistema bloqueados no navegador. O Jade ainda avisa dentro do app, com som.":"Ative os avisos do sistema pra ser lembrado mesmo com outra aba na frente. Eles tocam enquanto o Jade estiver aberto.";
  b.appendChild(st);
  if(ok&&P==="default")b.appendChild(btn("🔔 Ativar avisos",function(){Notification.requestPermission().then(dRender)}));
  b.appendChild(dRemForm(null));
  var pend=DI.rem.filter(function(r){return !r.d});
  var A=dRemEd?pend:pend.slice().sort(function(r1,r2){return r1.at<r2.at?-1:1}),Z=DI.rem.filter(function(r){return r.d}).sort(function(r1,r2){return r1.at<r2.at?1:-1}).slice(0,10),ul=mk("ul");
  A.forEach(function(r,idx){
    if(dRemEd){
      var li=mk("li","it"),ei=mk("input");ei.type="text";ei.maxLength=200;ei.value=r.t;
      ei.onchange=function(){var nv=ei.value.trim();if(nv){r.t=nv;dSave()}};
      var mv=mk("div","d-mv");
      mv.appendChild(btn("▲",function(){var p=DI.rem.indexOf(r);if(idx>0){var p2=DI.rem.indexOf(A.slice(idx-1,idx).pop());var x=DI.rem.splice(p,1).pop();DI.rem.splice(p2,0,x);dSave();dRender()}}));
      mv.appendChild(btn("▼",function(){var p=DI.rem.indexOf(r);if(idx<A.length-1){var p2=DI.rem.indexOf(A.slice(idx+1,idx+2).pop());var x=DI.rem.splice(p,1).pop();DI.rem.splice(p2,0,x);dSave();dRender()}}));
      mv.appendChild(ib("✕",function(){jConfirm("Apagar este lembrete?",function(){sfx("lixeira");DI.rem=DI.rem.filter(function(y){return y!==r});dSave();dRender()})}));
      li.appendChild(ei);li.appendChild(mv);ul.appendChild(li);
    }else ul.appendChild(dRemRow(r,true));
  });
  if(!A.length)b.appendChild(mk("p","note","Nenhum lembrete pendente 🎉"));
  b.appendChild(ul);
  if(Z.length){var d=mk("details","lst"),sm=mk("summary","","✅ Feitos ("+Z.length+")"),u2=mk("ul");sm.onclick=function(){sfx(!d.open?"lista_abrir":"lista_fechar")};d.appendChild(sm);Z.forEach(function(r){u2.appendChild(dRemRow(r,true))});d.appendChild(u2);b.appendChild(d)}}
function dFmt(k){return k.slice(8)+"/"+k.slice(5,7)}
function dSpark(a,ks){
  var W=320,H=96,PX=22,PT=20,PB=22,NS="http"+"://www."+"w3.org/2000/svg",s=document.createElementNS(NS,"svg"),T=function(k){return new Date(k+"T12:00:00").getTime()},t0=T(ks.slice(0,1).pop()),sp=(T(ks.slice(-1).pop())-t0)||1;
  s.setAttribute("viewBox","0 0 "+W+" "+H);s.setAttribute("class","dspark");
  var pts=ks.map(function(k){return{x:ks.length>1?PX+(T(k)-t0)/sp*(W-2*PX):W/2,y:H-PB-(a.r.hasOwnProperty(k)?a.r[k]:0)/10*(H-PT-PB),k:k,v:a.r.hasOwnProperty(k)?a.r[k]:0}});
  var pl=document.createElementNS(NS,"polyline");pl.setAttribute("points",pts.map(function(p){return p.x+","+p.y}).join(" "));pl.setAttribute("fill","none");pl.setAttribute("stroke","var(--acc)");pl.setAttribute("stroke-width","2.5");pl.setAttribute("stroke-linejoin","round");s.appendChild(pl);
  pts.forEach(function(p){
    var c=document.createElementNS(NS,"circle");c.setAttribute("cx",p.x);c.setAttribute("cy",p.y);c.setAttribute("r","4.5");c.setAttribute("fill","var(--acc)");s.appendChild(c);
    var tv=document.createElementNS(NS,"text");tv.setAttribute("x",p.x);tv.setAttribute("y",Math.max(12,p.y-8));tv.setAttribute("text-anchor","middle");tv.setAttribute("fill","var(--ink)");tv.setAttribute("font-size","11");tv.setAttribute("font-weight","800");tv.textContent=String(p.v);s.appendChild(tv);
    var td=document.createElementNS(NS,"text");td.setAttribute("x",p.x);td.setAttribute("y",H-5);td.setAttribute("text-anchor","middle");td.setAttribute("fill","var(--mute)");td.setAttribute("font-size","10");td.textContent=dFmt(p.k);s.appendChild(td);
  });
  return s}
var dAffDesc=load("jv.affdesc",false)===true,dAffEd=false;
function dAffPick(a,tk){
  var o=ov(true),bx=mk("div","rbox hq-box"),xb=mk("button","hx","✕");o.appendChild(bx);
  xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};bx.appendChild(xb);
  bx.appendChild(mk("div","hbig","👀"));
  bx.appendChild(mk("b","hnm",a.t));
  bx.appendChild(mk("small","note","Quanto você concorda hoje?"));
  var cur=a.r.hasOwnProperty(tk)?a.r[tk]:5,lastV=cur;
  var cols=["#3b82f6","#2596be","#14b8a6","#10b981","#22c55e","#84cc16","#eab308","#f59e0b","#f97316","#ea580c","#ef4444"];
  var num=mk("div","daf-sval",String(cur));
  var sbox=mk("div","daf-sbox"),sl=mk("input","daf-sl"),tks=mk("div","daf-sticks");
  sl.type="range";sl.min="0";sl.max="10";sl.step="1";sl.value=String(cur);
  function upd(v){num.textContent=String(v);num.style.color=cols[v]||"var(--ink)"}
  upd(cur);
  sl.oninput=function(){
    var nv=parseInt(sl.value,10),steps=Math.abs(nv-lastV);
    upd(nv);
    for(var s=0;s<steps;s++)setTimeout(rTick,s*35);
    lastV=nv;
  };
  for(var i=0;i<=10;i++)tks.appendChild(mk("span","",String(i)));
  sbox.appendChild(sl);sbox.appendChild(tks);
  bx.appendChild(num);bx.appendChild(sbox);
  var sv=btn("✓ Salvar nota",function(){a.r[tk]=parseInt(sl.value,10);sfx("persp_score");dSave();o.remove();dRender()});
  sv.className+=" hok";sv.style.width="100%";
  bx.appendChild(sv);
}
function dAff(b){
  var bOrd=null;
  if(dAffEd&&DI.aff.length>1){
    bOrd=btn(dAffDesc?"⬇️":"⬆️",function(){dAffDesc=!dAffDesc;save("jv.affdesc",dAffDesc);sfx("reordenar");dRender()});
    bOrd.className+=" daf-ord";
    bOrd.title=dAffDesc?"Mais recentes primeiro":"Mais antigas primeiro";
  }
  dSecHead(b,"👀 Perspectiva",dAffEd,function(){dAffEd=!dAffEd;dRender()},bOrd);
  var tk=hKey(new Date()),f=mk("div","rw"),t=mk("input");
  b.appendChild(mk("p","note","Escreva uma frase sobre como você enxerga algo hoje e dê uma nota de 0 a 10. Volte de tempos em tempos e compare como sua perspectiva mudou."));
  t.type="text";t.maxLength=200;t.placeholder="Nova perspectiva…";t.setAttribute("aria-label","Nova perspectiva");
  function add(){var v=t.value.trim();if(!v||DI.aff.length>=30)return;DI.aff.push({id:"a"+Date.now().toString(36),t:v,r:{}});sfx("cap_afflemdes");dSave();dRender()}
  t.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();add()}};
  f.appendChild(t);f.appendChild(dCapBtn(add,"Adicionar perspectiva"));
  b.appendChild(f);
  (dAffDesc?DI.aff.slice().reverse():DI.aff).forEach(function(a){ 
    var c=mk("div","daf"),h=mk("div","hl"),ks=Object.keys(a.r).sort(),realIdx=DI.aff.indexOf(a);
    if(dAffEd){
      var er=mk("div","rw"),ei=mk("input");ei.type="text";ei.maxLength=200;ei.value=a.t;
      ei.onchange=function(){var nv=ei.value.trim();if(nv){a.t=nv;dSave()}};
      var mv=mk("div","d-mv");
      mv.appendChild(btn("▲",function(){if(realIdx>0){var x=DI.aff.splice(realIdx,1).pop();DI.aff.splice(realIdx-1,0,x);dSave();dRender()}}));
      mv.appendChild(btn("▼",function(){if(realIdx<DI.aff.length-1){var x=DI.aff.splice(realIdx,1).pop();DI.aff.splice(realIdx+1,0,x);dSave();dRender()}}));
      mv.appendChild(ib("✕",function(){jConfirm("Apagar esta perspectiva e o histórico dela?",function(){sfx("lixeira");DI.aff=DI.aff.filter(function(y){return y!==a});dSave();dRender()})}));
      er.appendChild(ei);er.appendChild(mv);c.appendChild(er);
      if(ks.length){
        c.appendChild(mk("small","note","Apagar datas marcadas:"));
        var pl=mk("div","daf-pts");
        ks.forEach(function(k){
          var tg=mk("span","daf-pt",dFmt(k)+": "+(a.r.hasOwnProperty(k)?a.r[k]:0));
          tg.appendChild(ib("✕",function(){sfx("lixeira");delete a.r[k];dSave();dRender()}));
          pl.appendChild(tg);
        });
        c.appendChild(pl);
      }
    }else{
      h.appendChild(mk("b","",a.t));
      c.appendChild(h);
    }
    if(!dAffEd){
      var rRow=mk("div","daf-rate-row"),hasHoje=a.r.hasOwnProperty(tk);
      rRow.appendChild(mk("small","note","Quanto você concorda hoje?"));
      var bRate=btn(hasHoje?"Nota: "+a.r[tk]:"Dar nota",function(){dAffPick(a,tk)});
      bRate.className+=" daf-rate-btn"+(hasHoje?" has":"");
      rRow.appendChild(bRate);
      c.appendChild(rRow);
      if(ks.length){
        c.appendChild(dSpark(a,ks));
        var p0=ks.slice(0,1).pop(),p1=ks.slice(-1).pop(),v0=a.r.hasOwnProperty(p0)?a.r[p0]:0,v1=a.r.hasOwnProperty(p1)?a.r[p1]:0,df=v1-v0,med=Math.round(ks.reduce(function(s,k){return s+(a.r.hasOwnProperty(k)?a.r[k]:0)},0)/ks.length*10)/10;
        c.appendChild(mk("small","note",ks.length>1?"Começou em "+v0+" ("+dFmt(p0)+") e agora está em "+v1+" ("+dFmt(p1)+") · "+(df>0?"subiu "+df:df<0?"caiu "+(-df):"igual")+" · média "+String(med).replace(".",","):"Primeira nota registrada. Volte outro dia pra comparar."))}
    }
    b.appendChild(c)})}
function dAgoTxt(dk){
  var tk=hKey(new Date()),d0=new Date(dk+"T12:00:00"),d1=new Date(tk+"T12:00:00");
  var diff=Math.round((d1-d0)/86400000);
  if(diff<=0)return"Hoje";
  if(diff===1)return"Ontem";
  if(diff<30)return"Há "+diff+" dias";
  var m=Math.floor(diff/30),r=diff%30;
  return"Há "+m+(m===1?" mês":" meses")+(r>0?" e "+r+"d":"");
}
var dDesEd=false;
var dDesAsc=load("jv.desasc",false)===true;
function dDes(b){
  if(!Array.isArray(DI.des))DI.des=new Array();
  var bOrd=null;
  if(dDesEd&&DI.des.length>1){
    bOrd=btn(dDesAsc?"⬆️":"⬇️",function(){dDesAsc=!dDesAsc;save("jv.desasc",dDesAsc);sfx("reordenar");dRender()});
    bOrd.className+=" daf-ord";
    bOrd.title=dDesAsc?"Mais antigos primeiro":"Mais recentes primeiro";
  }
  dSecHead(b,"⏳ Desde",dDesEd,function(){dDesEd=!dDesEd;dRender()},bOrd);
  var tk=hKey(new Date()),selDate=tk,f=mk("div","rw des-form"),t=mk("input");
  b.appendChild(mk("p","note","Registre a última vez que você fez algo importante ou esporádico (cortar o cabelo, limpar o PC, trocar filtro) e acompanhe há quanto tempo foi."));
  t.type="text";t.maxLength=160;t.placeholder="Ex.: Cortei o cabelo";t.setAttribute("aria-label","Ação");
  var dtBtn=btn("📅",function(){
    jDatePick({val:selDate,max:tk,withTime:false,onPick:function(v){
      selDate=v;
      dtBtn.title=v;
      dtBtn.classList.toggle("hok",v!==tk);
    }});
  });
  dtBtn.className+=" des-dt-btn";dtBtn.title=selDate;
  function add(){
    var v=t.value.trim(),d=selDate||tk;
    if(!v||!/^\d{4}-\d{2}-\d{2}$/.test(d)||DI.des.length>=80)return;
    DI.des.unshift({id:"s"+Date.now().toString(36),t:v,at:d,h:new Array(d)});
    sfx("cap_afflemdes");dSave();dRender();
  }
  t.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();add()}};
  f.appendChild(t);f.appendChild(dtBtn);f.appendChild(dCapBtn(add,"Registrar"));
  b.appendChild(f);
  if(!DI.des.length)b.appendChild(mk("p","note","Nenhum marco registrado ainda ⏳"));
  DI.des.slice().sort(function(a,b){return a.at===b.at?0:(dDesAsc?(a.at<b.at?-1:1):(a.at>b.at?-1:1))}).forEach(function(item){
    var c=mk("div","daf"),h=mk("div","hl"),realIdx=DI.des.indexOf(item);
    if(dDesEd){
      var er=mk("div","rw"),ei=mk("input");ei.type="text";ei.maxLength=160;ei.value=item.t;
      ei.onchange=function(){var nv=ei.value.trim();if(nv){item.t=nv;dSave()}};
      var mv=mk("div","d-mv");
      mv.appendChild(btn("▲",function(){if(realIdx>0){var x=DI.des.splice(realIdx,1).pop();DI.des.splice(realIdx-1,0,x);dSave();dRender()}}));
      mv.appendChild(btn("▼",function(){if(realIdx<DI.des.length-1){var x=DI.des.splice(realIdx,1).pop();DI.des.splice(realIdx+1,0,x);dSave();dRender()}}));
      mv.appendChild(ib("✕",function(){jConfirm("Apagar este registro?",function(){sfx("lixeira");DI.des=DI.des.filter(function(y){return y!==item});dSave();dRender()})}));
      er.appendChild(ei);er.appendChild(mv);c.appendChild(er);
      if(Array.isArray(item.h)&&item.h.length){
        c.appendChild(mk("small","note","Apagar datas do histórico:"));
        var pl=mk("div","daf-pts");
        item.h.forEach(function(d){
          var tg=mk("span","daf-pt",d.slice(8,10)+"/"+d.slice(5,7)+"/"+d.slice(2,4));
          tg.appendChild(ib("✕",function(){
            sfx("lixeira");
            item.h=item.h.filter(function(x){return x!==d});
            if(item.h.length)item.at=item.h.slice(0,1).pop();
            dSave();dRender();
          }));
          pl.appendChild(tg);
        });
        c.appendChild(pl);
      }
    }else{
      h.appendChild(mk("b","",item.t));
      c.appendChild(h);
    }
    if(!dDesEd){
      var row=mk("div","des-row"),left=mk("div","des-acts"),rActs=mk("div","des-acts");
      left.appendChild(mk("span","des-badge",dAgoTxt(item.at)));
      left.appendChild(mk("small","note","Última: "+item.at.slice(8,10)+"/"+item.at.slice(5,7)+"/"+item.at.slice(0,4)));
      var bHoje=btn("✓ Hoje",function(){
        var ntk=hKey(new Date());
        if(!Array.isArray(item.h))item.h=new Array(item.at);
        if(item.h.slice(0,1).pop()!==ntk)item.h.unshift(ntk);
        item.at=ntk;sfx("hoje");dSave();dRender();
      });
      if(item.at!==tk)bHoje.className+=" hok";
      var bEd=ib("📅",function(){
        jDatePick({val:item.at,max:tk,withTime:false,onPick:function(nv){
          item.at=nv;
          if(!Array.isArray(item.h))item.h=new Array();
          if(item.h.indexOf(item.at)<0)item.h.unshift(item.at);
          item.h.sort().reverse();
          dSave();dRender();
        }});
      });
      bEd.title="Editar data";
      rActs.appendChild(bHoje);rActs.appendChild(bEd);
      row.appendChild(left);row.appendChild(rActs);
      c.appendChild(row);
      if(Array.isArray(item.h)&&item.h.length>1){
        var histTxt=item.h.slice(0,8).map(function(d){return d.slice(8,10)+"/"+d.slice(5,7)+"/"+d.slice(2,4)}).join(" · ");
        c.appendChild(mk("div","des-hist","Histórico ("+item.h.length+"x): "+histTxt));
      }
    }
    b.appendChild(c);
  });
}
function dRender(){
  var b=$("dbody");if(!b)return;b.textContent="";
  document.querySelectorAll("#v-diario .dtabs .pill").forEach(function(x){x.classList.toggle("on",x.dataset.d===dTab)});
  (dTab==="rem"?dRem:dTab==="aff"?dAff:dTab==="des"?dDes:dTab==="cad"?dCad:dCal)(b);
  tutApply();
}
  
function dFire(r){
  r.f=true;dSave();beep();sfx("lembrete");
  if(document.hidden&&"Notification" in window&&Notification.permission==="granted"){
    try{var o={body:r.t,icon:"icons/icon-192.png",tag:r.id};
      if(navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(function(g){if(g)g.showNotification("🔔 Jade",o);else new Notification("🔔 Jade",o)});
      else new Notification("🔔 Jade",o)}catch(e){}}
  var ov1=ov(false),bx=mk("div","rbox hq-box"),r1=mk("div","hbt");ov1.appendChild(bx);
  bx.appendChild(mk("div","hbig","🔔"));bx.appendChild(mk("b","hnm",r.t));bx.appendChild(mk("small","note",r.at.slice(11)));
  r1.appendChild(btn("✓ Feito",function(){dDoneRem(r,true);dSave();ov1.remove();dRender()}));
  r1.appendChild(btn("⏰ +10 min",function(){var n=new Date(Date.now()+6e5);r.at=hKey(n)+"T"+dHm(n);r.f=false;dSave();ov1.remove();dRender()}));
  bx.appendChild(r1)}
function dCheck(){
  if(document.querySelector(".ov"))return;
  var n=new Date(),now=hKey(n)+"T"+dHm(n);
  DI.rem.some(function(r){if(!r.d&&!r.f&&r.at<=now){dFire(r);return true}return false})}

/* modo tutorial */
var TUT=load("jv.tut",false)===true;
var TUTL=[
 [".quote","Frase do dia","Uma frase pra te puxar pra ação, com efeito glitch. Toque nela pra trocar. Ela muda sozinha a cada 18 segundos.","🔮"],
 [".core","Anel de progresso","Mostra a porcentagem de itens concluídos somando todas as suas listas. Fica amarelo enquanto falta coisa e verde quando tudo está feito.","💎"],
 ["#v-painel .side .timer:nth-child(1)","Relaxar","Abre o modo imersivo com sons ambiente combináveis (Chuva, Ondas, Vento e Fogueira) e controle de volume.","🍃"],
 ["#v-painel .side .timer:nth-child(2)","Foco e Pausa","Cronômetro de foco com 5, 15, 25 e 50 min (ou o tempo que quiser). Avisa com som e vibração quando acaba.","⌛"],
 ["#v-painel .side .timer:nth-child(3)","Cartas Se-Então","Cartas de plano: SE acontecer tal coisa, ENTÃO eu faço tal ação. Toque na carta pra virar ou use 🎲 pra sortear uma.","🃏"],
 ["#v-painel .cols .col:nth-child(2)>.panel","Minhas listas","Capture ideias e tarefas rápido. Toque no ⋯ do item pra renomear, descrever, mover, criar subitem ou anexar link e imagem. A 🎡 Roleta sorteia uma tarefa pendente.","✅"],
 ["#v-painel .cols .col:nth-child(2) details.lst:has(#trl)","Lixeira","Tarefas apagadas ficam guardadas aqui até você esvaziar. Use ↩️ para restaurar pro lugar original ou 🔥 para apagar de vez.","🗑️"],
 ["#v-painel .cols .col:nth-child(3)>.panel:nth-child(1)","Gavetas","Seus links e áreas principais em um só lugar. Alterne entre visualização de Gavetas (cards) ou Tabela no botão do topo e use o ✏️ pra editar.","🗄️"],
 ["#v-habitos","Hábitos","Marque os quadradinhos de cada dia da semana. Hábitos podem ser só de marcar, de quantidade (ex.: copos d'água) ou de horário (ex.: acordar até as 7h).","📅"],
 ["#v-diario:has(.dgrid)","Diário · Calendário","Toque em qualquer dia do calendário para registrar anotações com horário e fotos no feed daquele dia.","📅"],
 ["#v-diario:has(.drem):not(:has(.dgrid))","Diário · Lembretes","Crie avisos com data e hora. Eles tocam som e enviam notificação no navegador mesmo se você estiver em outra aba.","🔔"],
 ["#v-diario:has(.daf), #v-diario:has(input[placeholder*='rotina'])","Diário · Afirmações","Escreva frases sobre você e dê notas de 0 a 10 de tempos em tempos para acompanhar sua evolução no gráfico.","👀"],
 ["#v-foco","Cronômetro de Foco","Escolha um preset (5, 15, 25, 50 min) ou digite qualquer tempo. O timer continua contando mesmo se você trocar de aba.","⏱️"],
 ["#v-cartas","Cartas Se-Então","Crie planos SE → ENTÃO, busque na barra, sorteie com 🎲 ou alterne o modo de exibição entre 📄 Padrão, ⚖️ Metade e 🔄 Virar ao tocar.","🃏"],
 ["#v-relaxar","Sons ambiente","Misture chuva, ondas, vento e fogueira ao mesmo tempo e ajuste o volume geral no controle deslizante.","🎶"],
 ["#v-ajustes","Ajustes","Nome, fundo próprio de cada tema, estilo e transparência da barra de navegação mobile, backup em .json e exportação/importação em Markdown (.md) para o Notion.","⚙️"]
];

function tutShow(t){var o=ov(true),bx=mk("div","rbox hq-box"),xb=mk("button","hx","✕");o.appendChild(bx);xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o.remove()};
  bx.appendChild(xb);bx.appendChild(mk("div","hbig",t[3]||"🎓"));bx.appendChild(mk("b","hnm",t[1]));bx.appendChild(mk("p","note",t[2]))}

function tutApply(){
  document.querySelectorAll(".tq").forEach(function(x){x.remove()});
  if(!TUT)return;
  TUTL.forEach(function(t){var e=document.querySelector(t[0]);if(!e)return;e.classList.add("tqh");
    var b=mk("button","tq","❔");b.type="button";b.setAttribute("aria-label","O que é: "+t[1]);b.onclick=function(ev){ev.stopPropagation();tutShow(t)};e.appendChild(b)})}

/* Notion via Markdown */
function mdExport(){
  var o="# Jade - listas\n\n";
  lists.forEach(function(l){o+="## "+l.n+"\n\n";
    l.i.forEach(function(it){o+="- ["+(it.d?"x":" ")+"] "+it.t+(it.link?" ("+it.link+")":"")+"\n";
      if(it.desc)o+="  "+it.desc.replace(/\n/g,"\n  ")+"\n";
      (it.s||[]).forEach(function(y){o+="    - ["+(y.d?"x":" ")+"] "+y.t+"\n"})});
    o+="\n"});
  var ks=Object.keys(DI.notes).sort();
  if(ks.length){o+="# Jade - notas do diário\n\n";ks.forEach(function(k){var arr=Array.isArray(DI.notes[k])?DI.notes[k]:[{t:DI.notes[k],at:""}];o+="## "+k+"\n\n"+arr.map(function(m){return(m.at?"**"+m.at+"** — ":"")+m.t}).join("\n\n")+"\n\n"})}
  dl("jade-notion.md",o,"text/markdown")}
function mdImport(txt){
  var out=[],cur=null,last=null;
  String(txt).split(/\r?\n/).forEach(function(ln){
    var h=/^#{1,3}\s+(.+)/.exec(ln);
    if(h){cur={n:sx(h[1].trim(),60),i:[]};out.push(cur);last=null;return}
    var m=/^(\s*)(?:[-*+]|\d+\.)\s+(?:\[([ xX])\]\s+)?(.+)/.exec(ln);
    if(!m)return;
    if(!cur){cur={n:"📥 Importado",i:[]};out.push(cur)}
    var it={t:sx(m[3].trim(),300),d:/x/i.test(m[2]||"")};
    if(m[1].length>=2&&last)(last.s=last.s||[]).push(it);else{cur.i.push(it);last=it}});
  out.forEach(function(l){l.i.forEach(function(x){if(x.s){x.s=x.s.slice(0,30);x.d=x.s.every(function(y){return y.d})}})});
  return out.filter(function(l){return l.i.length})}

function extraAjustes(){
  var g=sec("Ativar / Desativar");
  g.appendChild(rw([
    btn(SFX_ON?"🔊 Sons":"🔇 Sons",function(){
      SFX_ON=!SFX_ON;
      save("jv.sfx",SFX_ON);
      sfx(SFX_ON?"sfx_on":"sfx_off",true);
      buildSettings();
    }),
    btn(TUT?"🎓 Tutorial":"❌ Tutorial",function(){
      TUT=!TUT;
      save("jv.tut",TUT);
      sfx(TUT?"sfx_on":"sfx_off");
      tutApply();
      buildSettings();
    }),
    btn(SHOW_Q?"💬 Frases":"🚫 Frases",function(){
      SHOW_Q=!SHOW_Q;
      save("jv.quote",SHOW_Q);
      applyQuote();
      sfx(SHOW_Q?"sfx_on":"sfx_off");
      buildSettings();
    })
  ]));
  var qd=mk("details","lst"),qdSm=mk("summary","","💬 Minhas frases ("+Q_USR.length+")");
  qdSm.onclick=function(){sfx(!qd.open?"ajustes_abrir":"ajustes_fechar")};
  qd.appendChild(qdSm);
  var qIn=inp("Nova frase…","","",function(){}),aIn=inp("Autor (opcional)","","",function(){});
  function addQ(){
    var f=qIn.value.trim();if(!f)return;
    var au=aIn.value.trim();
    Q_USR.unshift([sx(f,240),sx(au,80)]);
    qSave();qi=-1;setQ(Q_DEF.length);
    sfx("cap_afflemdes");buildSettings();
    var det=document.querySelector("#set details.lst:has(.q-ed)");if(det)det.open=true;
  }
  qd.appendChild(rw([qIn,aIn,btn("+ Adicionar",addQ)]));
  if(!Q_USR.length)qd.appendChild(mk("p","note","Suas frases entram na rotação junto com as "+Q_DEF.length+" frases originais."));
  Q_USR.forEach(function(item,idx){
    var row=rw([
      inp("Frase",item[0],"",function(v){item[0]=sx(v,240);qSave()}),
      inp("Autor",item[1],"",function(v){item[1]=sx(v,80);qSave()}),
      btn("✕",function(){sfx("lixeira");Q_USR.splice(idx,1);qSave();qi=-1;nextQ();buildSettings();var det=document.querySelector("#set details.lst:has(.q-ed)");if(det)det.open=true})
    ]);
    row.classList.add("q-ed");
    qd.appendChild(row);
  });
  g.appendChild(qd);
  return g}

document.querySelectorAll("#v-diario .dtabs .pill").forEach(function(x){x.onclick=function(){if(dTab!==x.dataset.d){dTab=x.dataset.d;dFeedAll=false;sfx(dTab);dRender()}else if(dTab==="cal"&&dFeedAll){dFeedAll=false;sfx("feed_trocar");dRender()}}});

addEventListener("hashchange",function(){if(location.hash==="#diario"){scrollTo(0,0);dRender()}});
dRender();tutApply();dCheck();setInterval(dCheck,15000);
if("serviceWorker" in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(function(){});
function welcomeCheck(){
  if(localStorage.getItem("jv.welcomed")||localStorage.getItem("jv.lists3")||localStorage.getItem("jade.cfg"))return;
  var o=ov(false),bx=mk("div","rbox hq-box");o.appendChild(bx);
  bx.appendChild(mk("div","hbig","💎"));
  bx.appendChild(mk("b","hnm","Bem-vindo ao Jade!"));
  bx.appendChild(mk("p","note","Como você prefere começar?"));
  var r1=mk("div","hbt");
  var bZero=btn("✨ Do zero",function(){
    localStorage.setItem("jv.welcomed","1");
    lists=[];CFG.drawers=[];CFG.apps=[];
    saveCfg();commit();renderPanel();o.remove();
  });
  var bMod=btn("📦 Modelo pronto",function(){
    localStorage.setItem("jv.welcomed","1");
    commit();renderPanel();o.remove();
  });
  bMod.className+=" hok";
  r1.appendChild(bZero);r1.appendChild(bMod);bx.appendChild(r1);
}

(function(){
  var mp=[
    ["#v-painel .cols>.col:nth-child(2)>.panel>h2","📌 "],
    ["#v-painel .cols>.col:nth-child(3)>.panel:has(#drawers)>h2","🗄️ "]
  ];
  mp.forEach(function(x){
    var h=document.querySelector(x[0]);
    if(h&&h.firstChild&&h.firstChild.nodeType===3&&h.firstChild.nodeValue.indexOf(x[1].trim())<0){
      h.firstChild.nodeValue=x[1]+h.firstChild.nodeValue.trim()+" ";
    }
  });
})();
document.addEventListener("pointerenter",function(e){
  if(e.pointerType==="mouse"&&e.target&&e.target.closest&&e.target.closest(".dr"))sfx("hover");
},true);
(function(){
  var pG=document.querySelector("#v-painel .cols>.col:nth-child(3)>.panel:has(#drawers)");
  if(!pG||$("addG"))return;
  var addG=mk("button","pill","+");addG.id="addG";addG.type="button";addG.setAttribute("aria-label","Adicionar gaveta");
  addG.onclick=function(){
    sfx("mais");
    if(CFG.drawers.length>=12){alert("Limite de 12 gavetas atingido!");return}
    var nm=prompt("Nome da nova gaveta:");
    if(!nm||!nm.trim())return;
    CFG.drawers.unshift({e:"📁",n:nm.trim().slice(0,40),d:"",u:""});
    saveCfg();renderPanel();
    if(!edG)togG();else fillDrawersEd($("drawersEd"));
  };
  var h2G=pG.querySelector("h2");
  if(h2G)h2G.appendChild(addG);
})();
/* === 🔥 METAS (FOCO REAL + ANTI-META + GATILHO) === */
var METAS=load("jv.metas",[]),edM=false;if(!Array.isArray(METAS))METAS=[];
function metaSave(){save("jv.metas",METAS)}
function togM(){
  sfx("editar");edM=!edM;
  if($("edM"))$("edM").textContent=edTxt(edM);
  metaRender();
}
function metaRender(){
  var pv=$("meta-prev");if(!pv)return;
  if($("edM"))$("edM").textContent=edTxt(edM);
  pv.textContent="";
  if(!METAS.length){
    edM=false;if($("edM"))$("edM").textContent=edTxt(false);
    var emM=mk("div","hvazio jvazio");
    emM.style.marginTop="2px";
    emM.appendChild(mk("b","","+ Nova meta"));
    pv.appendChild(emM);
    return;
  }
  if(edM){
    pv.style.maxHeight="none";
    METAS.forEach(function(m,k){
      var cell=mk("div","cell");cell.style.cssText="display:grid;gap:6px;padding:8px;border:1px solid var(--line);border-radius:12px;background:color-mix(in srgb,var(--bg) 35%,transparent)";
      cell.appendChild(rw([
        inp("🔥",m.e,"sm",function(v){m.e=v.slice(0,8);metaSave()}),
        inp("Nome da meta",m.t,"",function(v){m.t=v.slice(0,80);metaSave()}),
        btn("▲",function(){if(mvIn(METAS,k,-1)){metaSave();metaRender()}}),
        btn("▼",function(){if(mvIn(METAS,k,1)){metaSave();metaRender()}}),
        btn("✕",function(){jConfirm("Apagar a meta “"+(m.t||"sem nome")+"”?",function(){sfx("lixeira");METAS.splice(k,1);metaSave();metaRender()})})
      ]));
      pv.appendChild(cell);
    });
    var ft=mk("div","rw ctr");ft.style.marginTop="4px";
    var ok=mk("button","btn","Pronto");ok.type="button";ok.onclick=function(e){e.stopPropagation();togM()};
    ft.appendChild(ok);pv.appendChild(ft);
    return;
  }
  pv.style.maxHeight="";
  METAS.forEach(function(m){
    var r=mk("div","meta-prev-row");
    r.appendChild(mk("b","",(m.e||"🎯")+" "+m.t));
    r.appendChild(mk("span","","➔ "+(m.step||"Definir 1º passo")));
    pv.appendChild(r);
  });
}
var metaIdx=0;
function metaCreateOpen(editObj){
  var isEd=!!editObj,d=isEd?JSON.parse(JSON.stringify(editObj)):{id:"m"+Date.now().toString(36),e:"🔥",t:"",why:"",step:"",anti:"",trig:"",sub:[]};
  var o=ov(true),bx=mk("div","rbox hq-box"),xb=mk("button","hx","✕");
  bx.style.width="min(460px,94vw)";o.appendChild(bx);
  xb.type="button";xb.setAttribute("aria-label","Fechar");xb.onclick=function(){o._close()};bx.appendChild(xb);
  bx.appendChild(mk("div","hbig","🔥"));
  bx.appendChild(mk("b","hnm",isEd?"Editar Meta":"Nova Meta com Clareza"));
  var form=mk("div","");form.style.cssText="width:100%;display:grid;gap:8px;margin-top:4px";
  var r1=mk("div","rw"),ei=mk("input","sm"),ti=mk("input");
  ei.type="text";ei.maxLength=8;ei.value=d.e;ei.placeholder="🔥";
  ti.type="text";ti.maxLength=80;ti.value=d.t;ti.placeholder="Alvo principal (ex.: Publicar jogo no Roblox)";
  r1.appendChild(ei);r1.appendChild(ti);
  var wi=mk("input");wi.type="text";wi.maxLength=140;wi.value=d.why||"";wi.placeholder="🧭 Por que isso importa de verdade?";
  var si=mk("input");si.type="text";si.maxLength=120;si.value=d.step||"";si.placeholder="⚡ 1º passo de 2 min (ex.: Abrir o Studio e criar baseplate)";
  var ai=mk("input");ai.type="text";ai.maxLength=120;ai.value=d.anti||"";ai.placeholder="🚫 O que cortar/ignorar (ex.: Tutoriais infinitos sem codar)";
  var gi=mk("input");gi.type="text";gi.maxLength=120;gi.value=d.trig||"";gi.placeholder="💬 Gatilho mental (ex.: Feito vence perfeito)";
  var bAdd=btn(isEd?"✓ Salvar Alterações":"+ Salvar Meta",function(){
    var t=ti.value.trim();if(!t)return;
    d.e=ei.value.trim()||"🔥";d.t=t;d.why=wi.value.trim();d.step=si.value.trim();d.anti=ai.value.trim();d.trig=gi.value.trim();
    if(isEd)METAS[METAS.indexOf(editObj)]=d;
    else{METAS.unshift(d);metaIdx=0}
    metaSave();metaRender();if(location.hash==="#metas")metaViewRender();
    sfx("cap_afflemdes");o.remove();
  });
  bAdd.className+=" meta-save-btn";bAdd.style.width="100%";
  form.appendChild(r1);form.appendChild(wi);form.appendChild(si);form.appendChild(ai);form.appendChild(gi);form.appendChild(bAdd);
  bx.appendChild(form);
  ti.focus();
}
var META_ROWS_ORD=load("jv.metaord",["acoes","links","distracoes","frases"]);
function metaViewRender(){
  var box=$("metas-view");if(!box)return;
  box.textContent="";
  var top=mk("div","nf-top");
  top.appendChild(btn("↩️ Painel",toPainel));
  var tabs=mk("div","nf-tabs");
  METAS.forEach(function(m,i){
    var tb=mk("button","nf-tab"+(i===metaIdx?" on":""),(m.e||"🔥")+" "+m.t);
    tb.type="button";tb.onclick=function(){metaIdx=i;sfx("feed_trocar");metaViewRender()};
    tabs.appendChild(tb);
  });
  var bNewMeta=mk("button","nf-tab","+ Nova meta");
  bNewMeta.type="button";bNewMeta.style.borderStyle="dashed";
  bNewMeta.onclick=function(){sfx("mais");metaCreateOpen()};
  tabs.appendChild(bNewMeta);
  top.appendChild(tabs);
  box.appendChild(top);

  if(!METAS.length){
    var em=mk("div","hvazio");em.style.marginTop="12px";
    em.appendChild(mk("b","","+ Nova meta"));
    em.onclick=function(){metaCreateOpen()};
    box.appendChild(em);return;
  }
  if(metaIdx>=METAS.length)metaIdx=0;
  var cur=METAS[metaIdx];
  if(!Array.isArray(cur.acoes))cur.acoes=cur.step?[{t:cur.step,d:false}]:[];
  if(Array.isArray(cur.sub)&&cur.sub.length){cur.acoes=cur.acoes.concat(cur.sub);delete cur.sub;metaSave()}
  if(!Array.isArray(cur.distracoes))cur.distracoes=cur.anti?[cur.anti]:[];
  if(!Array.isArray(cur.frases))cur.frases=cur.trig?[cur.trig]:[];
  if(!Array.isArray(cur.links))cur.links=[];

  var hero=mk("div","nf-hero"),hL=mk("div","");
  hL.appendChild(mk("h3","",(cur.e||"🔥")+" "+cur.t));
  if(cur.why)hL.appendChild(mk("p","","“"+cur.why+"”"));
  var hActs=mk("div","rw");hActs.style.marginBottom="0";
  var bFoc=btn("⌛ Foco 25m",function(){sfx("entrar");location.hash="foco";if(!tRun)tstart()});
  bFoc.className+=" meta-save-btn";
  var bWin=btn("🏆 +100 XP",function(){
    jConfirm("Concluir a meta “"+cur.t+"” e ganhar +100 XP?",function(){
      addXP(100,"levelup","Meta concluída: "+cur.t);
      METAS.splice(metaIdx,1);metaIdx=0;metaSave();metaRender();metaViewRender();
    });
  });
  bWin.className+=" hok";
  hActs.appendChild(bFoc);
  hActs.appendChild(bWin);
  hActs.appendChild(btn("✏️",function(){sfx("editar");metaCreateOpen(cur)}));
  hActs.appendChild(btn("🗑️",function(){jConfirm("Apagar esta meta?",function(){sfx("lixeira");METAS.splice(metaIdx,1);metaIdx=0;metaSave();metaRender();metaViewRender()})}));
  hero.appendChild(hL);hero.appendChild(hActs);
  box.appendChild(hero);

  var rowsWrap=mk("div","nf-rows");
  var SEC_CFG={
    acoes:{title:"⚡ Ações & Próximos Passos",addLbl:"+ Nova ação",onAdd:function(){
      var v=prompt("Nova ação física:");if(!v||!v.trim())return;
      cur.acoes.unshift({t:v.trim().slice(0,140),d:false});
      if(!cur.step)cur.step=cur.acoes[0].t;
      metaSave();metaRender();sfx("capturar");metaViewRender();
    }},
    links:{title:"🔗 Atalhos & Ferramentas",addLbl:"+ Novo atalho",onAdd:function(){
      var nm=prompt("Nome do atalho (ex.: Roblox Studio, Docs):");if(!nm||!nm.trim())return;
      var u=prompt("Link (https://...):");if(!u||!ux(u.trim())){alert("Link inválido (use https://...)");return}
      cur.links.unshift({n:nm.trim().slice(0,50),u:ux(u.trim())});
      metaSave();sfx("capturar");metaViewRender();
    }},
    distracoes:{title:"🚫 Distrações para Cortar",addLbl:"+ Nova distração",onAdd:function(){
      var v=prompt("O que ignorar / cortar:");if(!v||!v.trim())return;
      cur.distracoes.unshift(v.trim().slice(0,140));
      metaSave();sfx("capturar");metaViewRender();
    }},
    frases:{title:"💬 Frases & Gatilhos",addLbl:"+ Nova frase",onAdd:function(){
      var v=prompt("Frase ou gatilho mental:");if(!v||!v.trim())return;
      cur.frases.unshift(v.trim().slice(0,160));
      metaSave();sfx("capturar");metaViewRender();
    }}
  };

  META_ROWS_ORD.forEach(function(key,rIdx){
    var cfg=SEC_CFG[key];if(!cfg)return;
    var sec=mk("div","nf-sec"),shd=mk("div","nf-sec-hd");
    shd.appendChild(mk("h4","",cfg.title));
    var ord=mk("div","nf-ord");
    if(rIdx>0)ord.appendChild(btn("▲",function(){META_ROWS_ORD.splice(rIdx-1,0,META_ROWS_ORD.splice(rIdx,1)[0]);save("jv.metaord",META_ROWS_ORD);sfx("reordenar");metaViewRender()}));
    if(rIdx<META_ROWS_ORD.length-1)ord.appendChild(btn("▼",function(){META_ROWS_ORD.splice(rIdx+1,0,META_ROWS_ORD.splice(rIdx,1)[0]);save("jv.metaord",META_ROWS_ORD);sfx("reordenar");metaViewRender()}));
    shd.appendChild(ord);sec.appendChild(shd);

    var rail=mk("div","nf-rail");
    var addCard=mk("div","nf-card add",cfg.addLbl);
    addCard.onclick=cfg.onAdd;
    rail.appendChild(addCard);

    if(key==="acoes"){
      cur.acoes.forEach(function(it,idx){
        var c=mk("div","nf-card"+(it.d?" done":""));
        c.appendChild(mk("b","",it.t));
        var ft=mk("div","nf-card-ft"),lb=mk("label","nf-chk"),cb=mk("input");
        cb.type="checkbox";cb.checked=!!it.d;
        cb.onchange=function(){
          it.d=cb.checked;
          if(cb.checked)addXP(XPC.sub,"tarefa","Ação da meta: "+it.t);
          metaSave();metaViewRender();
        };
        lb.appendChild(cb);lb.appendChild(mk("span","",it.d?"Feito":"Concluir"));
        ft.appendChild(lb);
        ft.appendChild(ib("✕",function(){cur.acoes.splice(idx,1);metaSave();metaViewRender()}));
        c.appendChild(ft);rail.appendChild(c);
      });
    }else if(key==="links"){
      cur.links.forEach(function(lk,idx){
        var c=mk("div","nf-card link");
        c.appendChild(mk("b","","🔗 "+lk.n));
        c.onclick=function(){window.open(lk.u,"_blank","noopener")};
        var ft=mk("div","nf-card-ft");
        ft.appendChild(mk("small","note",lk.u.replace(/^https:\/\//,"").slice(0,26)));
        ft.appendChild(ib("✕",function(e){e.stopPropagation();cur.links.splice(idx,1);metaSave();metaViewRender()}));
        c.appendChild(ft);rail.appendChild(c);
      });
    }else if(key==="distracoes"){
      cur.distracoes.forEach(function(txt,idx){
        var c=mk("div","nf-card anti");
        c.appendChild(mk("b","","🚫 "+txt));
        var ft=mk("div","nf-card-ft");ft.appendChild(mk("span",""));
        ft.appendChild(ib("✕",function(){cur.distracoes.splice(idx,1);metaSave();metaViewRender()}));
        c.appendChild(ft);rail.appendChild(c);
      });
    }else if(key==="frases"){
      cur.frases.forEach(function(txt,idx){
        var c=mk("div","nf-card trig");
        c.appendChild(mk("b","","“"+txt+"”"));
        var ft=mk("div","nf-card-ft");ft.appendChild(mk("span",""));
        ft.appendChild(ib("✕",function(){cur.frases.splice(idx,1);metaSave();metaViewRender()}));
        c.appendChild(ft);rail.appendChild(c);
      });
    }
    sec.appendChild(rail);rowsWrap.appendChild(sec);
  });
  box.appendChild(rowsWrap);
}
function metaOpen(){
  if(!METAS.length){metaCreateOpen();return}
  sfx("entrar");location.hash="metas";metaViewRender();
}
if($("meta-box"))$("meta-box").onclick=function(){if(!edM)metaOpen()};
if($("meta-open"))$("meta-open").onclick=function(e){e.stopPropagation();metaOpen()};
if($("edM"))$("edM").onclick=function(e){e.stopPropagation();togM()};
if($("meta-add"))$("meta-add").onclick=function(e){e.stopPropagation();sfx("mais");metaCreateOpen()};
if(typeof metaViewRender==="function"){
  var _mvOrig=metaViewRender;
  metaViewRender=function(){
    var s=$("v-metas");
    if(!s){
      s=mk("section","");s.id="v-metas";
      var mn=document.querySelector("main");if(mn)mn.appendChild(s);
    }
    if(!$("metas-view")){var d=mk("div","");d.id="metas-view";s.appendChild(d)}
    _mvOrig();
  };
  if(location.hash==="#metas"){view();metaViewRender();}
}
metaRender();

/* === 📖 CADERNO PAUTADO (5ª ABA DO DIÁRIO) === */
function cadNowStr(){
  var d=new Date(),ds=["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"];
  return("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)+" - "+("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+"/"+String(d.getFullYear()).slice(-2)+" - "+ds[d.getDay()];
}
function cadNewPage(){return{id:"p"+Date.now().toString(36),e:"📖",title:"",date:cadNowStr(),html:"<div><br></div>"}}
var CAD_RAW=load("jv.caderno",null);
var CAD=(CAD_RAW&&Array.isArray(CAD_RAW.pages)&&CAD_RAW.pages.length)?CAD_RAW:{cur:0,pages:[CAD_RAW&&typeof CAD_RAW==="object"&&CAD_RAW.html!==undefined?Object.assign({id:"p1"},CAD_RAW):cadNewPage()]};
function cadSave(){save("jv.caderno",CAD)}
function dCad(b){
  if(CAD.cur>=CAD.pages.length)CAD.cur=Math.max(0,CAD.pages.length-1);
  var pg=CAD.pages[CAD.cur];
  var wrap=mk("div","cad-wrap");

  var pgBar=mk("div","cad-pg"),pgActs=mk("div","cad-pg-acts");
  pgBar.appendChild(mk("b","","📄 Página "+(CAD.cur+1)+" de "+CAD.pages.length+(pg.title?" · "+pg.title:"")));
  var bPrev=btn("‹",function(){if(CAD.cur>0){CAD.cur--;cadSave();sfx("cad_voltar");dRender()}});
  bPrev.className+=" cad-arr";
  bPrev.disabled=CAD.cur===0;
  var bNext=btn("›",function(){if(CAD.cur<CAD.pages.length-1){CAD.cur++;cadSave();sfx("cad_avancar");dRender()}});
  bNext.className+=" cad-arr";
  bNext.disabled=CAD.cur>=CAD.pages.length-1;
  var bNew=btn("+ Nova página",function(){CAD.pages.push(cadNewPage());CAD.cur=CAD.pages.length-1;cadSave();sfx("mais");dRender()});
  pgActs.appendChild(bPrev);pgActs.appendChild(bNext);pgActs.appendChild(bNew);
  if(CAD.pages.length>1){
    var delArm=false,delT=0;
    var bDel=btn("🗑️",function(){
      if(!delArm){
        delArm=true;
        sfx("open");
        bDel.textContent="✕";
        bDel.classList.add("arm");
        clearTimeout(delT);
        delT=setTimeout(function(){delArm=false;bDel.textContent="🗑️";bDel.classList.remove("arm")},3000);
        return;
      }
      clearTimeout(delT);
      sfx("lixeira");
      CAD.pages.splice(CAD.cur,1);
      if(CAD.cur>=CAD.pages.length)CAD.cur=CAD.pages.length-1;
      cadSave();
      dRender();
    });
    pgActs.appendChild(bDel);
  }
  pgBar.appendChild(pgActs);
  wrap.appendChild(pgBar);

  var bar=mk("div","cad-bar");
  var gFmt=mk("div","cad-grp");
  function cmd(c,v){document.execCommand(c,false,v||null);ed.focus();pg.html=ed.innerHTML;cadSave()}
  [["B","bold","font-weight:900"],["I","italic","font-style:italic"],["S","underline","text-decoration:underline"],["R","strikeThrough","text-decoration:line-through"]].forEach(function(x){
    var bt=mk("button","cad-btn",x[0]);bt.type="button";bt.style.cssText=x[2];
    bt.onmousedown=function(e){e.preventDefault();cmd(x[1])};
    gFmt.appendChild(bt);
  });
  [["H1","H1"],["H2","H2"],["H3","H3"],["P","DIV"]].forEach(function(h){
    var bt=mk("button","cad-btn",h[0]);bt.type="button";
    bt.onmousedown=function(e){e.preventDefault();cmd("formatBlock",h[1])};
    gFmt.appendChild(bt);
  });
  var gCol=mk("div","cad-grp");
  ["#ffffff","#60a5fa","#f87171","#4ade80","#facc15"].forEach(function(cor){
    var cb=mk("button","cad-col");cb.type="button";cb.style.background=cor;
    cb.onmousedown=function(e){e.preventDefault();cmd("foreColor",cor)};
    gCol.appendChild(cb);
  });
  var bNow=btn("🕒 Agora",function(){
    pg.date=cadNowStr();
    dtIn.value=pg.date;cadSave();sfx("hoje");
  });
  bNow.style.cssText="height:38px;padding:0 13px;font-size:14.5px";
  gCol.appendChild(bNow);
  var cadSplit=load("jv.cadsplit",false)===true;
  var bLay=btn(cadSplit?"↔️ Lateral":"↕️ Centro",function(){
    cadSplit=!cadSplit;save("jv.cadsplit",cadSplit);sfx("feed_trocar");dRender();
  });
  bLay.style.cssText="height:38px;padding:0 13px;font-size:14.5px";
  gCol.appendChild(bLay);
  var bMore=mk("button","cad-more","•••");bMore.type="button";
  bMore.onmousedown=function(e){e.preventDefault();bar.classList.toggle("more");bMore.textContent=bar.classList.contains("more")?"‹":"•••";sfx("feed_trocar")};
  bar.appendChild(gFmt);bar.appendChild(gCol);bar.appendChild(bMore);

  var sheet=mk("div","cad-sheet"+(cadSplit?" hd-split split":""));
  var top=mk("div","cad-top"),tRow=mk("div","cad-title-row");
  var ttIn=mk("input","cad-title");ttIn.type="text";ttIn.placeholder="Título da folha…";ttIn.value=pg.title||"";
  ttIn.oninput=function(){pg.title=ttIn.value;cadSave()};
  var dtIn=mk("input","cad-date");dtIn.type="text";dtIn.value=pg.date||"";
  dtIn.oninput=function(){pg.date=dtIn.value;cadSave()};
  tRow.appendChild(ttIn);
  top.appendChild(tRow);top.appendChild(dtIn);
  var ed=mk("div","cad-body");ed.contentEditable="true";ed.innerHTML=pg.html||"<div><br></div>";
  ed.oninput=function(){pg.html=ed.innerHTML;cadSave()};
  sheet.appendChild(top);sheet.appendChild(ed);
  wrap.appendChild(bar);wrap.appendChild(sheet);
  b.appendChild(wrap);
}

applyBg();renderPanel();buildSettings();tick();tdraw();
render();applyHideDone();xpRender();welcomeCheck();
(function(){
  if(!SFX_ON)return;
  var ext=SFX_WAV.intro?".wav":".mp3";
  var a=new Audio("sons/intro"+ext);
  a.volume=0.65;
  SFX_POOL.intro=a;
  a.play().catch(function(){
    var destrava=function(){
      document.removeEventListener("pointerdown",destrava,true);
      document.removeEventListener("keydown",destrava,true);
      if(SFX_ON)a.play().catch(function(){});
    };
    document.addEventListener("pointerdown",destrava,true);
    document.addEventListener("keydown",destrava,true);
  });
})();
})();

/* mudar icone jade x safira ao trocar de tema */
const ICONES = {
  jade:   { fav: 'icons/favicon-32.png',        apple: 'icons/apple-touch-icon.png' },
  safira: { fav: 'icons/safira-favicon-32.png', apple: 'icons/safira-apple-touch-icon.png' }
};

function trocarIcone(tema) {
  const i = ICONES[tema] || ICONES.jade;
  const fav = document.getElementById('favicon');
  const apple = document.getElementById('apple-icon');
  if (fav) fav.href = i.fav;
  if (apple) apple.href = i.apple;
}

function temaAtual() {
  const txt = [document.documentElement, document.body]
    .map(e => e.className + ' ' + Object.values(e.dataset).join(' '))
    .join(' ').toLowerCase();
  return /safira|\bmar\b/.test(txt) ? 'safira' : 'jade';
}

const aoMudar = () => trocarIcone(temaAtual());
new MutationObserver(aoMudar).observe(document.documentElement, { attributes: true });
new MutationObserver(aoMudar).observe(document.body, { attributes: true });
aoMudar();

addEventListener("focusin",function(e){var t=e.target;if(t&&(t.isContentEditable||(t.matches&&t.matches("input,textarea,select")&&t.type!=="range")))document.body.dataset.kb="1"});
addEventListener("focusout",function(){setTimeout(function(){var a=document.activeElement;if(!a||(!a.isContentEditable&&(!a.matches||!a.matches("input,textarea,select"))))delete document.body.dataset.kb},150)});
