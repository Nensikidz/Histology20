(function(){
var app=document.getElementById('app');
var TESTS=[
 {id:1,name:'Тест 1. Ранние этапы эмбриогенеза',sub:'Тема 31, 41 вопрос',pool:function(){return DATA[31]}},
 {id:2,name:'Тест 2. Оболочки плода',sub:'Тема 32, 23 вопроса',pool:function(){return DATA[32]}},
 {id:3,name:'Тест 3. Обе темы вместе',sub:'20 случайных вопросов из 64',pool:function(){return DATA[31].concat(DATA[32])},limit:20}
];
var S;
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function menu(){
 var h='<h1>Гистология: эмбриогенез</h1><p class="mut">Вопросы и варианты ответов каждый раз идут в новом порядке. Выбери тест.</p><div class="menu">';
 TESTS.forEach(function(t){h+='<button class="test" data-t="'+t.id+'"><b>'+t.name+'</b><span>'+t.sub+'</span></button>'});
 app.innerHTML=h+'</div>';
 app.querySelectorAll('.test').forEach(function(b){b.onclick=function(){start(+b.dataset.t)}});
}
function start(id){
 var t=TESTS.filter(function(x){return x.id===id})[0],qs=shuffle(t.pool());
 if(t.limit)qs=qs.slice(0,t.limit);
 qs=qs.map(function(q){return{src:q,opts:shuffle(q.options),multi:q.multi}});
 S={t:t,qs:qs,i:0,score:0,errs:[]};show();
}
function show(){
 var q=S.qs[S.i],n=S.qs.length;q.sel=[];q.done=false;q.hinted=false;
 var h='<div class="top"><button id="exit">← В меню</button><span>'+(S.i+1)+' из '+n+'</span></div><div class="bar"><i style="width:'+(S.i/n*100)+'%"></i></div>'+
 '<h2>'+esc(q.src.q)+'</h2>'+(q.multi?'<p class="mut">Выбери все верные варианты, затем нажми «Ответить».</p>':'')+
 '<div class="opts">'+q.opts.map(function(o,i){return'<button class="opt" data-i="'+i+'"><span class="k">'+'абвгдежз'[i]+'.</span><span>'+esc(o.t)+'</span></button>'}).join('')+'</div>'+
 '<div id="fb"></div><div class="row" id="ctl"></div>';
 app.innerHTML=h;window.scrollTo(0,0);
 document.getElementById('exit').onclick=function(){if(confirm('Выйти из теста? Прогресс будет потерян.'))menu()};
 app.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){pick(+b.dataset.i)}});
 ctl();
}
function btn(id,txt,cls){return'<button class="btn '+(cls||'')+'" id="'+id+'">'+txt+'</button>'}
function ctl(){
 var q=S.qs[S.i],c=document.getElementById('ctl');
 if(q.done){c.innerHTML=btn('next',S.i+1<S.qs.length?'Дальше':'Показать итог');document.getElementById('next').onclick=function(){S.i++;S.i<S.qs.length?show():finish()};return}
 c.innerHTML=(q.multi?btn('ans','Ответить'):'')+btn('hint','💡 Подсказка','sec');
 if(q.multi){var a=document.getElementById('ans');a.disabled=!q.sel.length;a.onclick=function(){check()}}
 var hb=document.getElementById('hint');hb.disabled=q.hinted;hb.onclick=hint;
}
function hint(){
 var q=S.qs[S.i];q.hinted=true;
 var wrong=[];q.opts.forEach(function(o,i){if(!o.ok&&q.sel.indexOf(i)<0)wrong.push(i)});
 var cnt=q.opts.filter(function(o){return o.ok}).length,msg=q.multi?'Верных вариантов: '+cnt+'.':'Верный вариант один.';
 if(wrong.length>1){var w=wrong[Math.floor(Math.random()*wrong.length)];app.querySelector('.opt[data-i="'+w+'"]').classList.add('gone');msg+=' Один неверный вариант убран.'}
 document.getElementById('fb').innerHTML='<div class="note"><b>Подсказка</b>'+msg+'</div>';ctl();
}
function pick(i){
 var q=S.qs[S.i];if(q.done)return;
 if(!q.multi){q.sel=[i];check();return}
 var k=q.sel.indexOf(i);k<0?q.sel.push(i):q.sel.splice(k,1);
 app.querySelectorAll('.opt')[i].classList.toggle('sel',k<0);ctl();
}
function check(){
 var q=S.qs[S.i];q.done=true;var right=true;
 app.querySelectorAll('.opt').forEach(function(b,i){
  var o=q.opts[i],s=q.sel.indexOf(i)>=0;b.disabled=true;b.classList.remove('sel','gone');
  if(o.ok&&s)b.classList.add('ok');else if(o.ok){b.classList.add('miss');right=false}else if(s){b.classList.add('bad');right=false}
 });
 var fb=document.getElementById('fb');
 if(right){S.score++;fb.innerHTML='<div class="note ok"><b>Верно!</b></div>'}
 else{S.errs.push(q.src);fb.innerHTML='<div class="note bad"><b>Неверно. Шпаргалка</b>'+esc(q.src.tip)+'</div>'}
 ctl();
}
function finish(){
 var n=S.qs.length,p=Math.round(S.score/n*100);
 var h='<h1>Результат</h1><div class="score">'+S.score+' из '+n+'</div><p class="mut">Правильно: '+p+'%.'+(S.errs.length?' Ниже вопросы, в которых были ошибки.':' Ошибок нет.')+'</p>';
 S.errs.forEach(function(q){
  var ok=q.options.filter(function(o){return o.ok}).map(function(o){return esc(o.t)}).join('; ');
  h+='<div class="err"><p><b>'+esc(q.q)+'</b></p><p>Верно: '+ok+'</p><p class="mut">'+esc(q.tip)+'</p></div>';
 });
 h+='<div class="row"><button class="btn" id="again">Пройти ещё раз</button><button class="btn sec" id="home">В меню</button></div>';
 app.innerHTML=h;window.scrollTo(0,0);
 document.getElementById('again').onclick=function(){start(S.t.id)};document.getElementById('home').onclick=menu;
}
menu();
})();
