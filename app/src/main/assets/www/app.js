(() => {
  const $ = id => document.getElementById(id);
  const puzzles = ['2×2','3×3','4×4','5×5','Pyraminx'];
  const puzzleKeys = {'2×2':'222','3×3':'333','4×4':'444','5×5':'555','Pyraminx':'pyraminx'};
  let puzzleIndex = 1, solves = JSON.parse(localStorage.getItem('retroTimerSolves') || '[]');
  let state = 'idle', startedAt = 0, raf = 0, inspectionTimer = 0, inspectionRemaining = 15;
  let pending = null, penalty = '', holdTimer = 0, holdReady = false, pointerDown = false;
  let inspectionEnabled = localStorage.getItem('rtInspection') !== 'false';
  let soundEnabled = localStorage.getItem('rtSound') === 'true';
  let cubeEnabled = localStorage.getItem('rtCube') !== 'false';
  const moves = ['R','L','U','D','F','B'];
  const suffixes = ['',"'",'2'];

  function format(ms){ if(ms == null) return '—'; const t=Math.max(0,ms); const m=Math.floor(t/60000),s=Math.floor((t%60000)/1000),cs=Math.floor((t%1000)/10); return `${m}:${String(s).padStart(2,'0')}.${String(cs).padStart(2,'0')}`; }
  function effective(s){return s.penalty==='DNF'?Infinity:s.ms+(s.penalty==='+2'?2000:0)}
  function average(arr){const valid=arr.filter(x=>x.penalty!=='DNF').map(x=>effective(x));return valid.length?valid.reduce((a,b)=>a+b,0)/valid.length:null}
  function trimmedAverage(arr){if(arr.length<5)return null;const vals=arr.map(effective).sort((a,b)=>a-b);vals.shift();vals.pop();return vals.includes(Infinity)?Infinity:vals.reduce((a,b)=>a+b,0)/vals.length}
  function avgText(v){return v===Infinity?'DNF':v==null?'—':format(v)}
  function save(){localStorage.setItem('retroTimerSolves',JSON.stringify(solves));render()}
  function current(){return solves.filter(s=>s.puzzle===puzzles[puzzleIndex])}
  function render(){
    const list=current(); $('solveCount').textContent=list.length;
    const valid=list.filter(s=>s.penalty!=='DNF').map(effective);
    $('bestTime').textContent=valid.length?format(Math.min(...valid)):'—';
    $('avgTime').textContent=avgText(average(list));
    $('ao5').textContent=avgText(list.length>=5?trimmedAverage(list.slice(0,5)):null);
    $('ao12').textContent=avgText(list.length>=12?trimmedAverage(list.slice(0,12)):null);
    $('solveList').innerHTML=list.slice(0,50).map((s,i)=>`<div class="solve-item"><span>${list.length-i}.</span><b>${s.penalty==='DNF'?'DNF':format(s.ms+(s.penalty==='+2'?2000:0))}</b></div>`).join('')||'<div class="empty">Todavía no hay tiempos.<br>¡A romper ese PB!</div>';
    $('puzzleName').textContent=puzzles[puzzleIndex]; $('cube-art').style.display=cubeEnabled?'block':'none';
    $('fullHistory').innerHTML=solves.filter(s=>s.puzzle===puzzles[puzzleIndex]).map((s,i)=>`<div class="history-line"><span>${solves.filter(x=>x.puzzle===s.puzzle).length-i}.</span><b>${s.penalty==='DNF'?'DNF':format(s.ms+(s.penalty==='+2'?2000:0))}</b><span>${new Date(s.date).toLocaleDateString('es-AR')}</span><button data-delete="${s.id}">BORRAR</button></div>`).join('')||'<div class="empty">No hay solves guardados.</div>';
  }
  function makeScramble(){let out=[],prev='',len=puzzleIndex===0?9:puzzleIndex===4?11:puzzleIndex===2?40:puzzleIndex===3?60:20;for(let i=0;i<len;i++){let m;do{m=moves[Math.floor(Math.random()*moves.length)]}while(m===prev);prev=m;out.push(m+suffixes[Math.floor(Math.random()*suffixes.length)])}return out.join(' ')}
  function nextScramble(){$('scramble').textContent=makeScramble()}
  function beep(freq=660){if(!soundEnabled)return;try{const c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.frequency.value=freq;g.gain.value=.04;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.09)}catch(e){}}
  function setTimerText(t){$('timer').textContent=format(t)}
  function tick(){if(state==='running'){setTimerText(performance.now()-startedAt);raf=requestAnimationFrame(tick)}}
  function begin(){if(state==='running')return;clearInterval(inspectionTimer);state='running';startedAt=performance.now();$('timerHint').textContent='SOLTÁ PARA DETENER';$('timer').classList.add('running');$('statusText').textContent='RUNNING';beep(880);raf=requestAnimationFrame(tick)}
  function finish(){if(state!=='running')return;cancelAnimationFrame(raf);const ms=performance.now()-startedAt;state='stopped';pending={ms,puzzle:puzzles[puzzleIndex],date:Date.now()};penalty='';$('timer').classList.remove('running');setTimerText(ms);$('timerHint').textContent='SOLVE COMPLETADO';$('statusText').textContent='STOPPED';$('newSolveTime').textContent=format(ms);$('solveModal').classList.remove('hidden');beep(440)}
  function startInspection(){if(!inspectionEnabled){begin();return}state='inspection';inspectionRemaining=15;$('timerHint').textContent='INSPECCIÓN · 15';$('statusText').textContent='INSPECTION';$('timer').textContent='0:15';inspectionTimer=setInterval(()=>{inspectionRemaining--;if(inspectionRemaining<=0){clearInterval(inspectionTimer);$('timerHint').textContent='¡TIEMPO!';$('timer').textContent='0:00';$('statusText').textContent='READY';state='idle'}else{$('timer').textContent=`0:${String(inspectionRemaining).padStart(2,'0')}`;$('timerHint').textContent=`INSPECCIÓN · ${inspectionRemaining}`}},1000)}
  function pressStart(){if(state==='running')return;if(state==='stopped')return;if(state==='inspection'){begin();return}if(state==='idle'){startInspection()}}
  function savePending(){if(!pending)return;solves.unshift({...pending,id:Date.now()+Math.random(),penalty});save();pending=null;$('solveModal').classList.add('hidden');state='idle';$('timer').classList.remove('running');setTimerText(0);$('timerHint').textContent='MANTENÉ PARA PREPARAR';$('statusText').textContent='READY';nextScramble()}
  function holdStart(){if(pointerDown||state==='running'||state==='stopped')return;pointerDown=true;holdReady=false;$('timerHint').textContent='MANTENÉ…';holdTimer=setTimeout(()=>{holdReady=true;$('timerHint').textContent='SOLTÁ PARA INICIAR';$('timer').style.color='#83f0b2'},450)}
  function holdEnd(){if(!pointerDown)return;pointerDown=false;clearTimeout(holdTimer);$('timer').style.color='';if(holdReady){if(state==='idle')pressStart();else if(state==='inspection')begin();}else if(state==='inspection')begin();else $('timerHint').textContent='MANTENÉ PARA PREPARAR'}
  const timerArea=$('timer').parentElement;
  timerArea.addEventListener('pointerdown',e=>{e.preventDefault();holdStart()});window.addEventListener('pointerup',holdEnd);window.addEventListener('pointercancel',holdEnd);
  window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!e.target.matches('button,input')){e.preventDefault();holdStart()}});
  window.addEventListener('keyup',e=>{if(e.code==='Space'){e.preventDefault();holdEnd()}});
  $('prevPuzzle').onclick=()=>{puzzleIndex=(puzzleIndex+puzzles.length-1)%puzzles.length;render();nextScramble()};$('nextPuzzle').onclick=()=>{puzzleIndex=(puzzleIndex+1)%puzzles.length;render();nextScramble()};
  $('newScramble').onclick=nextScramble;$('copyScramble').onclick=async()=>{try{await navigator.clipboard.writeText($('scramble').textContent);$('copyScramble').textContent='✓';setTimeout(()=>$('copyScramble').textContent='▣',900)}catch(e){}};
  $('settingsBtn').onclick=()=>$('settingsModal').classList.remove('hidden');$('historyBtn').onclick=()=>$('historyModal').classList.remove('hidden');document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).classList.add('hidden'));
  $('inspectionToggle').checked=inspectionEnabled;$('soundToggle').checked=soundEnabled;$('cubeToggle').checked=cubeEnabled;
  $('inspectionToggle').onchange=e=>{inspectionEnabled=e.target.checked;localStorage.setItem('rtInspection',inspectionEnabled)};$('soundToggle').onchange=e=>{soundEnabled=e.target.checked;localStorage.setItem('rtSound',soundEnabled)};$('cubeToggle').onchange=e=>{cubeEnabled=e.target.checked;localStorage.setItem('rtCube',cubeEnabled);render()};
  $('plusTwo').onclick=()=>{penalty=penalty==='+2'?'':'+2';$('plusTwo').classList.toggle('primary',penalty==='+2')};$('dnf').onclick=()=>{penalty=penalty==='DNF'?'':'DNF';$('dnf').classList.toggle('danger',penalty==='DNF')};$('saveSolve').onclick=savePending;
  $('clearSession').onclick=()=>{if(confirm('¿Borrar todos los tiempos de este puzzle?')){solves=solves.filter(s=>s.puzzle!==puzzles[puzzleIndex]);save()}};
  $('fullHistory').addEventListener('click',e=>{const id=e.target.dataset.delete;if(id&&confirm('¿Eliminar este solve?')){solves=solves.filter(s=>String(s.id)!==id);save()}});
  if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  render();nextScramble();
})();
