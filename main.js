const $=s=>document.querySelector(s), I=k=>icons[k]||'', esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(title,action,cls='',name='')=>'<button type="button" class="'+cls+'" onclick="'+action+'" aria-label="'+esc(name||title.replace(/<[^>]*>/g,'').trim())+'">'+title+'</button>'
const icon=(k,a,name,c='ghost')=>btn(I(k),a,c,name)
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),today=()=>key(new Date()),at=d=>new Date(d+'T12:00:00'),shift=(d,n)=>{let a=at(d);a.setDate(a.getDate()+n);return key(a)},fmt=d=>at(d).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
let db=JSON.parse(localStorage.getItem('tempo1')||'null')||{weights:{},meals:{},foods:[],sessions:[],templates:[],rest:90,goal:0},day=today(),tab=0
const save=()=>{try{localStorage.setItem('tempo1',JSON.stringify(db))}catch{alert('Storage unavailable. Export a backup before leaving.')}},update=()=>{save();draw()},go=n=>{tab=n;draw();scrollTo(0,0)},choose=d=>{if(d&&d<=today()){day=d;draw()}}
const dlg=$('dialog')
function modal(title,html,submit,label='Save'){
 dlg.innerHTML='<div class=row><h2>'+esc(title)+'</h2>'+icon('x','dlg.close()','Close')+'</div>'+(submit?'<form>'+html+'<button class="primary wide">'+label+'</button></form>':html)
 if(submit)$('form').onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));dlg.close();submit(f);update()}
 dlg.showModal();dlg.scrollTop=0
}
function field(label,name,value='',type='number',attrs='min="0.01" step="any" required'){return '<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>'}
const title=['Overview','Weight','Food','Workout'],nav=['Home','Weight','Food','Train'],sym=['chart-no-axes-combined','scale','utensils','dumbbell']
function draw(){
 $('nav').innerHTML=nav.map((n,i)=>btn(I(sym[i])+n,'go('+i+')',i===tab?'lime':'')).join('')
 let html='<h1>'+title[tab]+'</h1><div class=row>'+icon('chevron-left',"choose(shift(day,-1))","Previous day")+'<button class="date ghost">'+I('calendar-days')+(day===today()?'Today · ':'')+fmt(day)+' '+day.slice(0,4)+'<input aria-label="Select date" type=date value="'+day+'" max="'+today()+'" onchange="choose(this.value)"></button>'+(day<today()?icon('chevron-right','choose(shift(day,1))','Next day'):'<span style="width:40px"></span>')+'</div>'
 if(day<today())html+=btn('Return to today','choose(today())','wide ghost lime')
 $('main').innerHTML=html+[()=>foodCard()+weightCard()+trainingCard(),weightPage,foodPage,workPage][tab]()
 tick()
}
function average(start){
 const v=Array.from({length:7},(_,i)=>db.weights[shift(start,i)]).filter(Boolean)
 return v.length?v.reduce((a,b)=>a+b,0)/v.length:null
}
function week(){
 const start=shift(day,-((at(day).getDay()+6)%7)),avg=average(start),prev=average(shift(start,-7)),delta=avg&&prev?+(avg-prev).toFixed(2):null
 return {start,avg,prev,change:delta===null?'Need logs in both weeks':(delta>0?'+':'')+delta+' kg vs last week'}
}
function weightCard(){
 const {avg,change}=week()
 return '<section><div class=row><b class="row blue">'+I('scale')+' Weekly average</b>'+icon('plus','weigh()','Log weight','pill')+'</div><div class=row><div><div class=big>'+(avg?avg.toFixed(2):'—')+' <span class=unit>kg</span></div><small>'+change+'</small></div>'+icon('chevron-right','go(1)','Weight details')+'</div></section>'
}
function weigh(){modal('Log weight',field(fmt(day)+' · kg','kg',db.weights[day]||''),f=>db.weights[day]=+f.kg)}
function weightPage(){
 const {avg,prev,start,change}=week(),days=Array.from({length:7},(_,i)=>shift(start,i)),v=days.map(d=>db.weights[d]).filter(Boolean),min=Math.min(...v),range=Math.max(...v)-min
 return '<section><small>'+fmt(start)+' – '+fmt(days[6])+' · '+v.length+' weigh-ins</small><div class="big blue">'+(avg?avg.toFixed(2):'—')+' kg</div><p>'+change+'</p><div class=bars>'+days.map((d,i)=>{let w=db.weights[d];return '<div style="align-self:end">'+(w||'')+'<b style="height:'+(w?30+65*(w-min)/(range||1):3)+'px"></b>'+'MTWTFSS'[i]+'</div>'}).join('')+'</div><small>Last week · '+(prev?prev.toFixed(2)+' kg':'No entries')+'</small></section>'+btn((db.weights[day]?'Edit':'Log')+' weight · '+fmt(day),'weigh()','wide primary')+'<h2>Weigh-ins</h2>'+Object.keys(db.weights).sort().reverse().map(d=>'<div class="row line">'+btn(fmt(d)+' '+d.slice(0,4),"choose(\''+d+'\');weigh()",'ghost')+'<b>'+db.weights[d]+' kg</b>'+icon('trash-2',"removeWeight(\''+d+'\')",'Delete weight')+'</div>').join('')
}
function removeWeight(d){if(confirm('Delete this weigh-in?')){delete db.weights[d];update()}}
const staples=Object.entries({'Apple':52,'Banana':89,'Orange':47,'Grapes':69,'Dates':282,'Mango':60,'Strawberries':32,'Avocado':160,'Watermelon':30,'Chicken breast, roasted':165,'Chicken thigh, roasted':209,'Beef, ground, cooked':250,'Salmon, cooked':206,'Tuna in water, drained':116,'Egg, boiled':155,'Egg white':52,'Milk, whole':61,'Yogurt, plain':61,'Greek yogurt, nonfat':59,'Cheddar':403,'Feta':264,'Cottage cheese':98,'Rice, white, cooked':130,'Rice, brown, cooked':123,'Pasta, cooked':158,'Oats, dry':379,'Bread, white':266,'Pita bread':275,'Potato, boiled':87,'Sweet potato, baked':90,'Lentils, cooked':116,'Chickpeas, cooked':164,'Fava beans, cooked':110,'Hummus':166,'Falafel':333,'Cucumber':15,'Tomato':18,'Broccoli':34,'Carrot':41,'Peanut butter':588,'Almonds':579,'Walnuts':654,'Olive oil':884,'Butter':717,'Honey':304,'Sugar':387,'Dark chocolate':598}).map(([name,kcal])=>({name,kcal}))
const meals=()=>db.meals[day]||[]
function foodCard(){
 let total=meals().reduce((n,m)=>n+m.kcal,0)
 return '<section class=hero><b class=row style="justify-content:start">'+I('flame')+' Calories</b><div class=big>'+total.toLocaleString()+' <span class=unit>kcal</span></div>'+(db.goal?'<progress value="'+total+'" max="'+db.goal+'"></progress><small>'+Math.abs(db.goal-total)+(db.goal>=total?' remaining':' over')+' · Goal '+db.goal+'</small>':'')+'<div class=row style="margin-top:14px">'+btn(I('plus')+' Add food','foods()')+btn(db.goal?'Food diary':'Set goal',db.goal?'go(2)':'prefs()','ghost')+'</div></section>'
}
function foodPage(){return foodCard()+'<h2>Food diary</h2>'+(meals().map((m,i)=>'<div class="row line"><div class=grow>'+esc(m.name)+'<small>'+m.grams+' g</small></div>'+m.kcal+' kcal'+icon('trash-2','deleteMeal('+i+')','Remove food')+'</div>').join('')||'<p>No food logged for this day.</p>')+btn('Quick add calories','custom(true)','wide')}
function deleteMeal(i){if(confirm('Remove this food?')){meals().splice(i,1);update()}}
function foods(){
 modal('Add food','<input placeholder="Search foods" oninput="filterFoods(this.value)">'+btn('+ Custom food','custom(false)','wide')+btn('Quick add calories','custom(true)','wide ghost lime')+'<p>Estimates per 100 g. Check the label for packaged foods.</p><div id=results></div>')
 filterFoods('')
}
function filterFoods(q){$('#results').innerHTML=db.foods.concat(staples).map((m,i)=>m.name.toLowerCase().includes(q.toLowerCase())?btn('<span class=grow>'+esc(m.name)+'<small>'+Math.round(m.kcal)+' kcal / 100 g</small></span>'+I('plus'),'portion('+i+')','tile'):'').join('')||'<p>No match. Add a custom food above.</p>'}
function logFood(name,grams,kcal){(db.meals[day]??=[]).push({name,grams,kcal:Math.round(kcal)});tab=2}
function portion(i){let m=db.foods.concat(staples)[i];modal(m.name,field('Weight in grams','grams',100)+'<p id=estimate></p>',f=>logFood(m.name,+f.grams,m.kcal*f.grams/100),'Add to diary');let g=$('[name=grams]');g.oninput=()=>$('#estimate').textContent=Math.round(m.kcal*g.value/100)+' kcal';g.oninput()}
function custom(quick){modal(quick?'Quick add':'Custom food',field('Name','name',quick?'Quick add':'','text','required maxlength=70')+field('Calories in this portion','kcal')+(quick?'':field('Portion in grams','grams',100)+'<small>Saved to your food list for next time.</small>'),f=>{if(!quick)db.foods.unshift({name:f.name,kcal:100*f.kcal/f.grams});logFood(f.name,quick?'—':+f.grams,+f.kcal)},'Add to diary')}
const exercises=["Back squat","Barbell curl","Barbell row","Bench press","Bulgarian split squat","Cable crossover","Calf raise","Chest fly","Chest press","Chin-up","Crunch","Deadlift","Dip","Dumbbell bench press","Dumbbell curl","Dumbbell row","Face pull","Front squat","Glute bridge","Goblet squat","Hack squat","Hammer curl","Hanging leg raise","Hip thrust","Incline dumbbell press","Lat pulldown","Lateral raise","Leg curl","Leg extension","Leg press","Lunge","Overhead press","Pull-up","Push-up","Rear delt fly","Romanian deadlift","Seated cable row","Shoulder press","Shrug","Sit-up","Skull crusher","Triceps pushdown"]

function trainingCard(){let n=db.sessions.filter(s=>s.date===day).length
 return btn('<span class=orange>'+I('dumbbell')+'</span><span class=grow>'+(db.active?'Resume '+esc(db.active.name):'Workout')+'<small>'+(n?n+' completed':'Use a template or train freestyle')+'</small></span>'+I('arrow-up-right'),'go(3)','tile')}
let draft=null
function copyPlan(t){
 // Older templates stored only a name and exercise names.
 if(Array.isArray(t))return {name:t[0],items:t.slice(1).map(name=>({name,sets:[blank()]}))}
 return {name:t.name,items:t.items.map(e=>({name:e.name,sets:e.sets.length?e.sets.map(s=>({...s,done:false})):[blank()]}))}
}
function start(i){
 db.active={...(i<0?{name:'Freestyle',items:[]}:copyPlan(db.templates[i])),date:day}
 update()
}
function editPlan(i=-1){
 draft={...(i<0?{name:'',items:[]}:copyPlan(db.templates[i])),index:i}
 draw();scrollTo(0,0)
}
function closePlan(){draft=null;update();scrollTo(0,0)}
function deletePlan(){
 if(confirm('Delete this template? Completed workouts will stay in history.')){
  db.templates.splice(draft.index,1);closePlan()
 }
}
function savePlan(){
 draft.name=draft.name.trim()
 if(!draft.name)return alert('Name your template first.')
 if(!draft.items.length)return alert('Add at least one exercise.')
 if(draft.items.some(e=>!e.sets.length||e.sets.some(s=>+s.kg<0||(s.reps!==''&&(!Number.isInteger(+s.reps)||+s.reps<1)))))return alert('Each exercise needs a set. Leave targets blank or enter non-negative kg and positive whole reps.')
 db.templates[draft.index<0?db.templates.length:draft.index]=copyPlan(draft)
 closePlan()
}
function templateList(){
 return '<h2>My templates</h2>'+btn(I('plus')+' Create template','editPlan()','wide')+
 db.templates.map((t,i)=>{
  const {name,items}=copyPlan(t)
  return '<div class=row>'+btn('<span class=grow>'+esc(name)+'<small>'+esc(items.map(e=>e.name).join(' · '))+'</small></span>'+I('play'),'start('+i+')','tile','Start '+name)+icon('pencil','editPlan('+i+')','Edit '+name)+'</div>'
 }).join('')
}
function current(){return draft||db.active}
function blank(){return {kg:'',reps:'',done:false}}
function workPage(){
 if(current())return workout()
 return btn(I('plus')+' Start empty workout','start(-1)','primary wide')+templateList()+'<h2>History</h2>'+(db.sessions.map((s,i)=>'<details><summary>'+esc(s.name)+' · '+fmt(s.date)+' '+s.date.slice(0,4)+'</summary>'+s.items.map(x=>'<b>'+esc(x.name)+'</b><p>'+x.sets.map(y=>(y.kg?y.kg+' kg':'Bodyweight')+' × '+y.reps).join(', ')+'</p>').join('')+btn('Delete workout','deleteWorkout('+i+')','wide')+'</details>').join('')||'<p>Finished workouts will appear here.</p>')
}
function deleteWorkout(i){if(confirm('Delete this workout?')){db.sessions.splice(i,1);update()}}
function workout(){
 let a=current()
 const header=draft?'<h2>'+(draft.index<0?'Create template':'Edit template')+'</h2><label>Template name<input maxlength=40 placeholder="e.g. Upper body" oninput="draft.name=this.value" value="'+esc(draft.name)+'"></label><p>Add exercises in order. Weight and rep targets are optional.</p>':'<h2>'+esc(a.name)+' · '+fmt(a.date)+'</h2><p>Leave kg blank for bodyweight. Check a set to start resting.</p>'+btn(I('timer')+' Rest · '+db.rest+'s','rest(db.rest)','wide')
 const sets=a.items.map((e,i)=>{
 let prev=db.sessions.flatMap(s=>s.items).find(x=>x.name===e.name)
 return '<section><div class=row><b class=grow>'+esc(e.name)+'</b>'+icon('x','drop('+i+')','Remove exercise')+'</div>'+(prev?'<small>Previous · '+prev.sets.map(y=>(y.kg?y.kg+' kg':'BW')+' × '+y.reps).join(', ')+'</small>':'')+'<div class=set><small>#</small><small>kg</small><small>Reps</small></div>'+e.sets.map((s,j)=>'<div class=set>'+(j+1)+['kg','reps'].map(k=>'<input aria-label="'+k+'" type=number min=0 step="'+(k==='kg'?'any':'1')+'" inputmode="'+(k==='kg'?'decimal':'numeric')+'" value="'+s[k]+'" '+(s.done?'disabled':'')+' oninput="current().items['+i+'].sets['+j+'].'+k+'=this.value;save()">').join('')+(draft?'<span></span>':icon('check','complete('+i+','+j+')','Complete set',s.done?'selected':''))+icon('minus','drop('+i+','+j+')','Remove set')+'</div>').join('')+btn('+ Set','addSet('+i+')','wide ghost lime')+'</section>'
 }).join('')+btn('+ Add exercise','pick()','wide')
 if(draft)return header+sets+btn('Save template','savePlan()','wide primary')+btn('Cancel','closePlan()','wide ghost')+(draft.index<0?'':btn('Delete template','deletePlan()','wide ghost orange'))
 return header+sets+btn('Save as template','template()','wide')+btn('Finish workout','finish()','wide primary')+btn('Discard workout','discard()','wide ghost')
}
function addSet(i){let a=current().items[i].sets;a.push({...blank(),...a.at(-1),done:false});update()}
function drop(i,j){let items=current().items;if(j===undefined){if(confirm('Remove exercise?'))items.splice(i,1)}else if(!items[i].sets[j].done||confirm('Remove completed set?'))items[i].sets.splice(j,1);update()}
function pick(){modal('Add exercise','<input placeholder="Search or enter exercise" id=query oninput="filterExercises(this.value)">'+btn('+ Use typed name','addExercise(document.getElementById(\'query\').value)','wide primary')+'<div id=results></div>');filterExercises('')}
function filterExercises(q){$('#results').innerHTML=exercises.map((n,i)=>n.toLowerCase().includes(q.toLowerCase())?btn(n,'addExercise(exercises['+i+'])','wide'):'').join('')}
function addExercise(n){if(n.trim()){current().items.push({name:n.trim(),sets:[blank()]});dlg.close();update()}}
function template(){if(!db.active.items.length)return alert('Add an exercise first.');modal('Save template',field('Template name','name','','text','required maxlength=40'),f=>{db.templates.push(copyPlan({...db.active,name:f.name}));db.active.name=f.name})}
function complete(i,j){let s=db.active.items[i].sets[j];if(!Number.isInteger(+s.reps)||+s.reps<1||+s.kg<0)return alert('Enter positive whole reps and a non-negative weight.');s.done=!s.done;if(s.done)rest(db.rest);update()}
function finish(){let a=db.active,items=a.items.map(e=>({...e,sets:e.sets.filter(s=>s.done)})).filter(e=>e.sets.length)
 if(!items.length)return alert('Check off a set first.')
 if(!confirm('Save completed sets and finish?'))return
 db.sessions.unshift({...a,items});end()}
function discard(){if(confirm('Discard this workout?'))end()}
function end(){delete db.active;rest(0);update();scrollTo(0,0)}
function rest(seconds){db.until=seconds>0?Date.now()+1000*seconds:0;save();tick()}
function tick(){let a=$('aside');a.hidden=!db.until;if(a.hidden)return
 let t=Math.max(0,Math.ceil((db.until-Date.now())/1000))
 a.innerHTML='<b class=lime>'+(t?'Rest '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'Rest done')+'</b>'+btn('+15 s','rest('+ (t+15)+')','ghost')+btn(t?'Skip':'Done','rest(0)','ghost')}
setInterval(tick,1000)
function prefs(){modal('Settings',field('Daily calorie goal · 0 disables','goal',db.goal,'number','min=0 required')+field('Rest timer · seconds','rest',db.rest,'number','min=1 max=3600 required')+'<p>Logs are stored only in this browser. Export before clearing site data or switching devices.</p>'+btn('Export backup','backup()','wide')+'<label>Restore backup<input type=file accept=".json" onchange="restore(this.files[0])"></label>',f=>{db.goal=+f.goal;db.rest=+f.rest})}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='tempo-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
async function restore(file){if(!file)return
 try{let x=JSON.parse(await file.text())
 const date=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&key(at(d))===d,num=n=>Number.isFinite(n)&&n>=0,valid=s=>date(s.date)&&s.items.every(e=>e.sets.every(y=>[y.kg,y.reps].every(v=>v===''||(/^\d*\.?\d+$/.test(v)&&num(+v)))))
 if(!num(x.goal)||!num(x.rest)||!Object.entries(x.weights).every(([d,w])=>date(d)&&num(w))||!Object.entries(x.meals).every(([d,m])=>date(d)&&m.every(y=>num(y.kcal)&&(num(y.grams)||y.grams==='—')))||!x.foods.every(f=>num(f.kcal))||!x.templates.every(t=>Array.isArray(t)?t.length>1&&t.every(n=>typeof n==='string'):valid({...t,date:today()}))||!x.sessions.every(valid)||(x.active&&!valid(x.active))||(x.until&&!num(x.until)))throw Error()
 if(confirm('Replace all local data with this backup?')){localStorage.setItem('tempo1',JSON.stringify(x));location.reload()}
 }catch{alert('Cannot load this backup.')}}
$('#settings').innerHTML=I('settings-2');$('#settings').onclick=prefs
draw()
