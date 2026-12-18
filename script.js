const $=id=>document.getElementById(id),tracks=['KICK','SNARE','HAT'],initial=[[0,6,11],[8],[0,2,4,6,8,10,12,14]],rate=44100,N=75600;
let pattern,ctx,source,t0,frame,active=-1;
const buttons=tracks.map((name,r)=>{
 let row=document.createElement('div');row.className='row';row.textContent=name;$('pads').append(row);
 return Array.from({length:16},(_,i)=>{let b=document.createElement('button');b.setAttribute('aria-label',name+' paso '+(i+1));b.onclick=()=>{pattern[r][i]=!pattern[r][i];update()};row.append(b);return b})
});
function reset(empty){pattern=initial.map(a=>Array.from({length:16},(_,i)=>!empty&&a.includes(i)));update()}
function update(){
 buttons.forEach((row,r)=>row.forEach((b,i)=>b.setAttribute('aria-pressed',pattern[r][i])));
 $('notes').textContent=tracks.map((n,r)=>n.padEnd(6)+pattern[r].map((v,i)=>(i&&i%4===0?' ':'')+(v?'●':'·')).join('')).join('\n');
 let data=mix(),d='';
 for(let i=0;i<256;i++){let h=1;for(let j=Math.floor(i*N/256);j<(i+1)*N/256;j+=3)h=Math.max(h,Math.abs(data[j])*52);d+='M'+2*i+' '+(50-h)+'v'+2*h}
 $('wave').innerHTML='<path stroke="#fc7469" stroke-width="1.35" d="'+d+'"/>';
 $('status').textContent='';if(source)start(true)
}
function mix(){
 let a=new Float32Array(N),seed=48,last=0;
 pattern.forEach((row,r)=>row.forEach((on,i)=>{if(!on)return;
 for(let j=0;j<rate*.42;j++){
 let t=j/rate,noise=(seed=seed*16807%2147483647)/1073741824-1;
 let sample=[.86*Math.sin(6.283*(49*t+2.4*(1-Math.exp(-44*t))))*Math.exp(-13*t),
 (.42*Math.sin(6.283*185*t)*Math.exp(-22*t)+.61*noise*Math.exp(-17*t)),
 .18*(noise-last)*Math.exp(-60*t)*(i%4===0?.65:1)][r];last=noise;
 a[(Math.round(i*N/16)+j)%N]+=sample
 }}));return a.map(v=>Math.tanh(v))
}
function highlight(i){if(active===i)return;active=i;buttons.forEach(row=>row.forEach((b,j)=>b.classList.toggle('now',i===j)))}
function stop(){if(source){source.stop();source.disconnect();source=null}cancelAnimationFrame(frame);highlight(-1);$('play').textContent='▶ Escuchar';$('state').textContent='● LISTO'}
function start(keep){
 let phase=keep?(ctx.currentTime-t0)%(N/rate):0;stop();
 let buf=ctx.createBuffer(1,N,rate);buf.copyToChannel(mix(),0);source=ctx.createBufferSource();source.buffer=buf;source.loop=true;source.connect(ctx.destination);t0=ctx.currentTime-phase;source.start(0,phase);
 $('play').textContent='■ Detener';$('state').textContent='● EN LOOP';
 function draw(){highlight(Math.floor((ctx.currentTime-t0)*rate*16/N)%16);frame=requestAnimationFrame(draw)}draw()
}
$('play').onclick=async()=>{if(source)return stop();try{ctx??=new AudioContext();await ctx.resume();start(false)}catch{$('state').textContent='Audio bloqueado'}};
$('reset').onclick=()=>reset(false);$('clear').onclick=()=>{stop();reset(true)};window.addEventListener('pagehide',stop);reset(false);
const daw=[
['Tu primer loop en FL Studio','Abrí un proyecto a 140 BPM. En el Channel Rack, cargá un kick, una caja y un hi-hat.','Creá un patrón de 16 pasos. Copiá los puntos de la grilla y escuchalo en modo Pattern.','Pasá a Song y dibujá cuatro copias en la Playlist. Hacé única la última y variá el final.'],
['Tu primer loop en Ableton Live','Fijá el tempo en 140 BPM. Creá una pista MIDI con Drum Rack y cargá tres sonidos en pads separados.','Creá un clip de un compás con grilla de 1/16. Poné una nota por cada punto de la fila correspondiente.','Activá Loop y escuchá. Duplicá el clip en Arrangement y cambiá los dos últimos golpes de la copia.']];
let tabs=document.querySelectorAll('.tabs button');tabs.forEach((b,i)=>b.onclick=()=>{tabs.forEach(t=>t.setAttribute('aria-pressed',t===b));$('daw').textContent=daw[i][0];$('steps').innerHTML=daw[i].slice(1).map(x=>'<li>'+x+'</li>').join('')});tabs[0].click();
const tasks=[
['Idea y estructura','Contá cuatro pulsos sobre el beat. Cada pulso ocupa cuatro pasos. La caja del paso 9 cae en el tercer pulso y da la sensación de medio tiempo.','Reiniciá el patrón. Escuchá dos vueltas, mové la caja del 9 al 5 y compará. Dejala donde más te guste.'],
['Drums y groove','El kick marca el peso y el hi-hat deja escuchar las subdivisiones. Los silencios entre golpes importan tanto como los ataques.','Probá hats en 1, 5, 9 y 13. Sumá 12 y 16. Exportá las dos versiones y alterná entre ellas en tu programa.'],
['Diseño de bajos','Empezá con una onda senoidal grave y otra de sierra una octava arriba en una pista distinta. Usá un filtro pasa bajos sobre la sierra para controlar el brillo.','Dibujá una nota de fa grave en el primer pulso. Automatizá la apertura del filtro durante medio compás. Conservá el subgrave estable.'],
['Drop y energía','Una frase de bajo puede funcionar como pregunta y otra como respuesta. Cambiá una sola cualidad para que se escuche el contraste.','Duplicá el primer compás. En el segundo acortá las notas del bajo y sumá un silencio antes de la caja. Alterná ambos durante ocho compases.'],
['Arreglo y dinámica','Separá el tema en bloques. Usá el mismo motivo con distinta instrumentación para que se reconozca al volver.','Armá ocho compases de intro, ocho de subida y dieciséis de drop. Quitá el kick el último pulso de la subida y compará el impacto.'],
['Mezcla','Si el bajo tapa el ataque del kick, escuchalos juntos y después por separado. Antes de ecualizar, ajustá sus niveles y la duración de las notas.','Bajá el volumen del bajo mientras suena el loop. Probá acortar su primera nota y compará a volumen bajo. Revisá que la salida no sature.'],
['Mastering','Un limitador reduce picos. Si lo exigís demasiado, puede quitarle pegada a la batería. Igualá el volumen al comparar para escuchar el efecto real.','Exportá la mezcla estéreo y una segunda versión con limitación suave. Compará la caja, el subgrave y los platos en auriculares y parlantes.'],
['Lanzamiento','Antes de distribuir, escuchá el archivo completo fuera del proyecto. Revisá el inicio, la cola del último efecto, los créditos y los permisos de los samples.','Guardá el WAV final, una copia del proyecto con sus audios y una ficha con título, artista, BPM y créditos. Anotá la fecha de la versión.']];
let done=new Set();try{done=new Set(JSON.parse(localStorage.getItem('da-progress-v1')||'[]'))}catch{}
function progress(){$('progress').textContent=done.size+' de 8 prácticas completadas'}
tasks.forEach(([title,body,exercise],i)=>{let el=document.createElement('details');el.innerHTML='<summary><b>0'+(i+1)+'</b>'+title+'</summary><p>'+body+'</p><p><strong>Práctica. </strong>'+exercise+'</p><label><input type="checkbox"> Práctica completada</label>';let box=el.querySelector('input');box.checked=done.has(i);box.onchange=()=>{box.checked?done.add(i):done.delete(i);try{localStorage.setItem('da-progress-v1',JSON.stringify([...done]))}catch{}progress()};$('lessons').append(el)});progress();
function download(name,blob){let a=document.createElement('a');a.download='DubstepAcademia-'+name;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
$('guide').onclick=()=>download('guia.txt',new Blob(['DubstepAcademia · Allen KS · 140 BPM\n\n'+$('notes').textContent+'\n\n'+[...daw,...tasks].map(x=>x.join('\n')).join('\n\n')],{type:'text/plain;charset=utf-8'}));
$('wav').onclick=()=>{if(!pattern.flat().some(Boolean)){$('status').textContent='Activá al menos un golpe en el Beat Lab antes de exportar.';return}
 let buf=new ArrayBuffer(44+N*2),v=new DataView(buf);function str(i,s){[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)))}
 str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data');[[4,N*2+36],[16,16],[24,rate],[28,rate*2],[40,N*2]].forEach(([i,n])=>v.setUint32(i,n,true));[[20,1],[22,1],[32,2],[34,16]].forEach(([i,n])=>v.setUint16(i,n,true));mix().forEach((x,i)=>v.setInt16(44+2*i,x*32767,true));download('140bpm.wav',new Blob([buf],{type:'audio/wav'}))};
