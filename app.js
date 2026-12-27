import {scale,ranks,events,themes,units} from './data.js'
import {Planet,frame,stars,clamp} from './globe.js'
import {sources} from './sources.js'
const $=s=>document.querySelector(s),id=s=>$('#'+s)
const paths={
 free:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-2 6-6 2 2-6z',
 tour:'M6 8a3 3 0 1 0-.01 0 M18 22a3 3 0 1 0-.01 0 M9 5h8a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h8',
 compare:'M10 4H3v16h7z M14 4h7v16h-7z',
 discover:'M10 10H3V3h7z M21 10h-7V3h7z M10 21H3v-7h7z M21 21h-7v-7h7z',
 lang:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 more:'M3 12h17m-7-7 7 7-7 7',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 graph:'M3 3v18h18M7 15l4-5 4 3 6-8',
 prev:'M5 5v14M19 5 8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',
 play:'M6 4 20 12 6 20Z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',down:'M6 9l6 6 6-6',
 close:'M5 5l14 14M19 5 5 19',in:'M18 10a8 8 0 1 0-16 0 8 8 0 1 0 16 0M16 16l6 6M6 10h8M10 6v8',
 out:'M18 10a8 8 0 1 0-16 0 8 8 0 1 0 16 0M16 16l6 6M6 10h8',
 hand:'M8 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8q0 6-6 6h-2q-3 0-5-3l-4-6q1-3 5 0'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['prev','next','play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
let en=localStorage.lang==='en',t=0,other=250,duo=false,guide=false,playing=false,rate=1,flat=false,limits=null
const tr=s=>s.split('|')[+en]||s.split('|')[0]
const num=n=>n.toLocaleString(en?'en-GB':'pt-PT',{maximumFractionDigits:6})
const age=n=>n===0?tr('Hoje|Today'):n<1?num(Math.round(n*1e6))+' '+tr('anos|yr'):num(+n.toFixed(3))+' Ma'
const btn=(k,name,content=icon(k))=>{const b=id(k);b.title=tr(name);b.setAttribute('aria-label',tr(name));b.innerHTML=content}
const modal=$('dialog'),panel=id('panel')
const earth=new Planet(id('earth'),(...args)=>region(t,...args)),past=new Planet(id('past'),(...args)=>region(other,...args))
const planets=f=>[earth,past].forEach(f)
const cuts=[4540,4031,2500,538.8,251.902,66,0]
const colors=['#884f52','#986440','#887445','#367961','#2e7286','#5365a1']
const range=()=>limits||cuts
const boundaries=()=>[range()[0],range().at(-1)]
function fraction(x,rows=range()){
 const j=rows.findIndex((a,i)=>i&&a<=x)||1,i=j<1?rows.length-1:j
 return (i-1+(rows[i-1]-x)/(rows[i-1]-rows[i]))/(rows.length-1)
}
function fromFraction(v){
 const a=range(),n=v*(a.length-1),i=Math.min(a.length-2,Math.floor(n))
 return +(a[i]+(a[i+1]-a[i])*(n-i)).toFixed(6)
}
function rail(){
 const [a,b]=boundaries()
 const ticks=limits?Array.from({length:5},(_,i)=>fromFraction(i/4)):cuts
 id('ticks').innerHTML=ticks.map((x,i)=>'<span style="left:'+100*i/(ticks.length-1)+'%">'+(innerWidth<600&&x>=1?num(Math.round(x)):(innerWidth<600&&x>0?num(Math.round(x*1e6)):age(x)))+'</span>').join('')
 const labels=limits?[tr(units((a+b)/2).filter(Boolean).at(-1).name)]:[...scale[0].slice(0,3),...scale[1].slice(-3)].map(x=>tr(x[1]))
 id('bands').innerHTML=labels.map((v,i)=>'<div style="--color:'+colors[limits?Math.floor(fraction((a+b)/2,cuts)*6):i]+'">'+(!limits&&innerWidth<650?v.slice(0,3)+'.':v)+'</div>').join('')
 id('out').disabled=!limits
 id('in').disabled=a-b<.000005
 btn('range','Escala temporal|Time scale',(limits?tr('Intervalo|Interval'):tr('Toda a história|All time'))+icon('down'))
}
function context(x){
 const u=units(x),deep=u.filter(Boolean).at(-1)
 const last=events.findLast(e=>e.age>=x)
 const exact=events.find(e=>e.age===x)
 const current=guide&&exact
 const level=x<=66?deep:u[2]||deep
 return {u,level,last,current}
}
function mapName(x){
 const k=frame(x)
 return typeof k==='string'?tr('Ilustração conceptual|Concept illustration'):k===0?'NASA · Blue Marble (2004)':'PALEOMAP · '+age(k)
}
function render(){
 const {u,level,last,current}=context(t)
 const title=tr(current?current.title:level.name)
 $('h1').textContent=title
 $('h1').className=title.length>11?'long':''
 id('eyebrow').textContent=current?tr('Viagem guiada|Guided tour')+'   /   '+(events.indexOf(last)+1)+' · '+events.length:u.slice(0,u.indexOf(level)).filter(Boolean).slice(-2).map(x=>tr(x.name)).join('   /   ')||tr('Terra primitiva|Early Earth')
 id('duration').innerHTML=icon('clock')+(current?tr(level.name)+' · '+age(t):age(level.start)+' — '+age(level.end))
 id('summary').textContent=(t===0&&!guide?tr('A nossa época geológica. Um período interglaciar marcado pela expansão das civilizações e pela transformação do planeta pela humanidade.|Our geological epoch. An interglacial interval marked by the spread of civilisations and human transformation of the planet.'):(guide||last.age===t?'':('≈ '+age(last.age)+' · '))+tr(last.body))
 const label=tr(guide?'Ver acontecimento|View event':level===u[3]?'Explorar época|Explore epoch':level===u[2]?'Explorar período|Explore period':'Explorar intervalo|Explore interval')
 btn('more',label,label+icon('more'))
 earth.set(t)
 if(duo)past.set(other)
 id('caption').innerHTML=duo?'A · '+age(t)+icon('down')+'<small>'+mapName(t)+'</small>':icon('hand')+tr(flat?'Arraste para deslocar|Drag to pan':'Arraste para rodar|Drag to rotate')+'  ·  '+mapName(t)
 id('caption2').innerHTML='B · '+age(other)+icon('down')+'<small>'+mapName(other)+'</small>'
 id('now').innerHTML=(t?age(t):tr('Actualidade|Present day'))+icon('down')
 const pos=clamp(fraction(t),0,1)
 id('rail').style.setProperty('--pos',pos*100+'%')
 id('time').value=pos*100000
 id('time').setAttribute('aria-valuetext',age(t))
 id('prev').disabled=t>=4540;id('next').disabled=t<=0
 for(const [k,on] of Object.entries({tour:guide,compare:duo,free:!duo&&!guide}))id(k).classList.toggle('on',on)
 document.body.classList.toggle('duo',duo)
 document.body.classList.toggle('map',flat)
}
function labels(){
 document.documentElement.lang=en?'en':'pt-PT'
 for(const [k,s] of Object.entries({free:'Explorar|Explore',tour:'Viagem guiada|Guided tour',compare:'Comparar|Compare',discover:'Descobrir|Discover',lang:'PT|EN'}))btn(k,s,icon(k)+tr(s))
 for(const [k,s] of Object.entries({info:'Metodologia e fontes|Methods and sources',plus:'Ampliar|Zoom in',minus:'Reduzir|Zoom out',reset:'Recentrar|Recenter',graph:'Indicadores|Indicators',prev:'Acontecimento anterior|Previous event',next:'Acontecimento seguinte|Next event',out:'Alargar intervalo|Widen interval',in:'Ampliar intervalo|Zoom into interval',close:'Fechar|Close'}))btn(k,s)
 btn('flat',flat?'3D':'2D',flat?'3D':'2D')
 btn('play',playing?'Pausa|Pause':'Reproduzir|Play',icon(playing?'pause':'play'))
 id('speed').title=tr('Velocidade|Speed')
 id('now').title=tr('Escolher data|Choose date')
 id('time').setAttribute('aria-label',tr('Tempo geológico|Geologic time'))
 planets(p=>p.c.setAttribute('aria-label',tr('Terra. Use as setas para rodar e Enter para seleccionar.|Earth. Use arrows to rotate and Enter to select.')))
 rail();render()
}
function go(x,second=false){
 if(second)other=x
 else{
 t=clamp(x,0,4540)
 const [a,b]=boundaries()
 if(t>a||t<b){limits=null;rail()}
 }
 render()
}
let timer
function pause(){
 clearInterval(timer);playing=false;btn('play','Reproduzir|Play')
}
function step(dir){
 const e=dir>0?events.find(e=>e.age<t):events.findLast(e=>e.age>t)
 if(e)go(e.age)
}
function play(){
 pause()
 const [a,b]=boundaries()
 if(t<=b)go(a)
 let progress=fraction(t)
 playing=true;btn('play','Pausa|Pause',icon('pause'))
 let elapsed=0
 timer=setInterval(()=>{
 elapsed+=rate
 if(guide){
 if(elapsed>=80){step(1);elapsed=0}
 }else {progress=Math.min(1,progress+rate/1200);go(fromFraction(progress))}
 if(t<=b)pause()
 },100)
}
const click=(k,f)=>id(k).onclick=f
click('lang',()=>{en=!en;localStorage.lang=en?'en':'pt';labels()})
click('plus',()=>planets(p=>p.zoom(1.25)))
click('minus',()=>planets(p=>p.zoom(.8)))
click('reset',()=>planets(p=>p.reset()))
click('flat',()=>{flat=!flat;planets(p=>{p.flat=flat;p.reset()});labels()})
click('play',()=>playing?pause():play())
click('next',()=>{pause();step(1)})
click('prev',()=>{pause();step(-1)})
click('speed',()=>{rate=rate===4?.5:rate*2;id('speed').textContent=num(rate)+'×'})
click('free',()=>{pause();guide=duo=false;render()})
click('tour',()=>{pause();duo=false;guide=true;limits=null;rail();go(4540);play()})
click('compare',()=>{pause();guide=false;duo=!duo;render()})
id('time').oninput=e=>{pause();guide=false;go(fromFraction(e.target.value/100000))}
function zoom(f){
 pause();guide=false
 const [a,b]=boundaries(),d=Math.min(4540,(a-b)*f),end=clamp(t-d/2,0,4540-d)
 limits=d>=4540?null:[+(end+d).toFixed(6),+end.toFixed(6)];rail();render()
}
click('in',()=>zoom(.1));click('out',()=>zoom(10))
function open(title,html=''){
 pause()
 $('h2').textContent=tr(title);panel.innerHTML=html
 modal.showModal();modal.scrollTop=0
}
function action(name,fn,small='',where=panel){
 const b=document.createElement('button')
 b.innerHTML=tr(name)+(small?'<small>'+small+'</small>':icon('more'))
 b.onclick=fn;where.append(b);return b
}
click('close',()=>modal.close())
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
function choose(second=false,interval=false){
 open(interval?'Escala temporal|Time scale':'Escolher data|Choose date','<p>'+tr('Ma = milhões de anos antes do presente. A escala geral dá a mesma largura a seis intervalos desiguais. Cada ampliação usa uma escala linear.|Ma = million years ago. The overview gives equal width to six unequal intervals. Zoomed ranges are linear.')+'</p>')
 const jump=x=>{guide=false;go(x,second);modal.close()}
 if(!interval){
 panel.insertAdjacentHTML('beforeend','<form><label>'+tr('Idade em Ma|Age in Ma')+' <input required type="number" step="0.000001" min="0" max="4540" value="'+(second?other:t)+'"></label><button>'+tr('Ir para a data|Go to date')+'</button></form>')
 $('form').onsubmit=e=>{e.preventDefault();jump(+$('form input').value)}
 }
 const set=(a,b)=>{limits=a===4540&&b===0?null:[a,b];rail();jump(t<=a&&t>=b?t:a)}
 if(interval){
 action('Toda a história|All time',()=>set(4540,0))
 for(const a of [538.8,66,2.58,.0117,.000144])action(age(a)+' — '+age(0),()=>set(a,0))
 }else action('Actualidade|Present day',()=>jump(0))
 ranks.forEach((rank,i)=>{
 const details=document.createElement('details');details.innerHTML='<summary><h3 style="display:inline-block">'+tr(rank)+'</h3></summary>';panel.append(details)
 scale[i].forEach(([a,n],j)=>action(n,()=>interval?set(a,scale[i][j+1]?.[0]||0):jump(a),age(a),details))
 })
}
click('range',()=>choose(false,true));click('now',()=>choose());click('caption2',()=>choose(true))
click('caption',()=>duo?choose():region(t,earth.lon,earth.lat))
function region(x,lon,lat){
 const degrees=a=>Math.round(a*180/Math.PI)
 const y=degrees(lat),z=((degrees(lon)+180)%360+360)%360-180
 const belt=Math.abs(y)>66?'Região polar|Polar region':Math.abs(y)<=23?'Região tropical|Tropical region':'Latitudes médias|Middle latitudes'
 open(belt,'<div class="tag">'+mapName(x)+'</div><h3>'+Math.abs(y)+'° '+(y<0?'S':'N')+' · '+Math.abs(z)+'° '+(z<0?'W':'E')+'</h3><p>'+tr(Math.abs(y)>66?'A duração do dia varia muito ao longo do ano. A presença de gelo depende também do clima global.|Day length varies strongly with the seasons. Ice cover also depends on global climate.':Math.abs(y)<=23?'A luz solar incide quase na vertical durante parte do ano. Nos mares quentes pouco profundos podem formar-se recifes.|Sunlight falls nearly vertically for part of the year. Reefs can form in warm shallow seas.':'O ângulo de incidência do Sol varia com as estações. Ventos de oeste dominam hoje grande parte desta faixa.|The Sun’s angle changes with the seasons. Westerly winds dominate much of this belt today.')+'</p><p>'+tr('Coordenadas aproximadas na imagem. As latitudes usam a obliquidade actual. Não identificam uma placa através do tempo.|Approximate image coordinates. Belts use modern axial tilt. They do not track a plate through time.')+'</p>')
 action('Metodologia|Methods',methods)
}
function card(e){
 open(e.title,'<div class="tag">≈ '+age(e.age)+' · '+tr(themes[e.k])+'</div><p>'+tr(e.body)+'</p><img alt="'+mapName(e.age)+'" src="maps/'+frame(e.age)+(frame(e.age)===0?'.jpg':'.webp')+'"><p>'+mapName(e.age)+'</p>')
 action('Ver na cronologia|Show on timeline',()=>{guide=duo=false;go(e.age);modal.close()})
 action('Fontes|Sources',methods)
}
function list(rows){rows.forEach(e=>action(e.title,()=>card(e),age(e.age)))}
function details(){
 const {u,level,last}=context(t)
 open(level.name,'<div class="tag">'+age(t)+'</div><p>'+u.filter(Boolean).map(x=>tr(x.name)).join(' › ')+'</p><p>'+mapName(t)+'</p>')
 action('Indicadores planetários|Planetary indicators',graph)
 action('Ampliar intervalo|Zoom into interval',()=>{guide=false;limits=[level.start,level.end];rail();render();modal.close()})
 panel.insertAdjacentHTML('beforeend','<h3>'+tr('Acontecimento anterior ou coincidente|Event at or before this date')+'</h3>')
 list([last])
 const rest=events.filter(e=>e!==last&&e.age<=level.start&&e.age>level.end)
 if(rest.length){panel.insertAdjacentHTML('beforeend','<h3>'+tr('Neste intervalo|In this interval')+'</h3>');list(rest)}
 action('Metodologia e fontes|Methods and sources',methods)
}
click('more',details)
function tree(){
 open('Árvore da vida|Tree of life','<p>'+tr('Selecção de parentescos. Os ramos não representam tempo. A origem dos eucariontes envolve também a incorporação de bactérias.|Selected relationships. Branch lengths do not encode time. Eukaryote origins also involve bacterial endosymbiosis.')+'</p>')
 function branch(obj,parent){
 const ul=document.createElement('ul');ul.className='tree';parent.append(ul)
 for(const [n,v] of Object.entries(obj)){
 const li=document.createElement('li');ul.append(li)
 if(typeof v==='number')action(n,()=>card(events.find(e=>e.age===v)),'',li)
 else{li.textContent=tr(n);branch(v,li)}
 }
 }
 branch({'Bactérias|Bacteria':2700,'Arqueias e eucariontes|Archaea and eukaryotes':{'Arqueias|Archaea':{},'Eucariontes|Eukaryotes':{'Plantas|Plants':470,'Opistocontes|Opisthokonts':{'Fungos|Fungi':{},'Animais|Animals':{'Artrópodes|Arthropods':530,'Vertebrados|Vertebrates':{'Tetrápodes|Tetrapods':{'Mamíferos|Mammals':60,'Dinossauros e aves|Dinosaurs and birds':150}}}}}}},panel)
}
click('discover',()=>{
 open('Descobrir|Discover')
 action('Árvore da vida|Tree of life',tree)
 themes.forEach((name,i)=>action(name,()=>{open(name);list(events.filter(e=>e.k===i))},String(events.filter(e=>e.k===i).length)))
 action('Todos os acontecimentos|All events',()=>{open('Acontecimentos|Events');list(events)})
})
function methods(){open('Metodologia e fontes|Methods and sources',sources(tr))}
click('info',methods)
const climate=fetch('./climate.json').then(r=>r.json())
async function graph(index=1){
 const rows=await climate
 const names=['','Anomalia térmica global|Global temperature anomaly','CO₂ · Mauna Loa','Nível do mar|Sea level']
 const suffix=['',' °C',' ppm',' mm'][index]
 const vals=rows.filter(r=>r[index]!=null),lo=Math.min(...vals.map(r=>r[index])),hi=Math.max(...vals.map(r=>r[index]))
 const x=r=>(r[0]-vals[0][0])/(2024-vals[0][0])*440,y=r=>125-(r[index]-lo)/(hi-lo)*115
 const current=2024-Math.round(t*1e6)
 const active=vals.find(r=>r[0]===current)
 open('Indicadores|Indicators','<select aria-label="'+tr('Série|Series')+'">'+names.slice(1).map((n,i)=>'<option value="'+(i+1)+'" '+(index===i+1?'selected':'')+'>'+tr(n)+'</option>').join('')+'</select><p>'+tr(['','NASA GISTEMP · Ref. 1951–1980','NOAA · '+tr('Média de 12 meses|12-month mean'),'NOAA · Ref. 1993'][index])+'</p><div class="tag" id="value">'+(active?current+' · '+num(active[index])+suffix:tr('Sem dados para esta data|No data for this date'))+'</div><svg id="plot" viewBox="-3 0 446 136"><path stroke="#80ead1" stroke-width="2" fill="none" d="'+vals.map((r,i)=>(i&&r[0]===vals[i-1][0]+1?'L':'M')+x(r)+' '+y(r)).join(' ')+'"/><circle id="dot" r="5" fill="#fff" visibility="hidden"/></svg><input aria-label="'+tr('Ano|Year')+'" type="range" min="'+vals[0][0]+'" max="2024" value="'+(active?current:2024)+'"><div class="bar">'+vals[0][0]+'<span>2024</span></div><p>'+tr('Estimativas anuais a partir de observações. Desloque o cursor para sincronizar a cronologia. O presente instrumental termina em 2024.|Annual estimates from observations. Move the slider to synchronise the timeline. The observational present ends in 2024.')+'</p>')
 $('select').onchange=e=>graph(+e.target.value)
 function show(r){
 id('dot').setAttribute('visibility',r?'visible':'hidden')
 if(r){id('dot').setAttribute('cx',x(r));id('dot').setAttribute('cy',y(r))}
 }
 show(active)
 $('#panel input').oninput=e=>{
 const year=+e.target.value,r=vals.find(r=>r[0]===year)
 guide=false;go((2024-year)/1e6);show(r)
 id('value').textContent=year+' · '+(r?num(r[index])+suffix:tr('Sem dados|No data'))
 }
 panel.insertAdjacentHTML('beforeend','<p>'+tr('O₂ actual ≈ 20,95% do ar seco. Não incluímos séries globais de oxigénio ou biodiversidade. As crises biológicas estão assinaladas em Descobrir.|Modern O₂ ≈ 20.95% of dry air. Global oxygen and biodiversity series are omitted. Biological crises appear under Discover.')+'</p>')
 action('Fontes|Sources',methods)
}
click('graph',()=>graph())
window.onresize=()=>{stars();rail()}
stars();labels()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
