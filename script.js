/* ================= NAV ================= */
const order = ['home','learn','signs','test','cert'];
let progressState = {learn:false, signs:false, test:false, passed:false};

function goTo(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.stop').forEach(s=>s.classList.remove('active'));
  const idx = order.indexOf(id);
  document.querySelector(`.stop[data-idx="${idx}"]`).classList.add('active');
  updateRoute(idx);
  window.scrollTo({top:0, behavior:'smooth'});
  if(id==='cert') renderCert();
}

function updateRoute(idx){
  document.querySelectorAll('.stop').forEach((s,i)=>{
    if(i < idx) s.classList.add('done');
  });
  const pct = (idx/(order.length-1))*100;
  document.getElementById('routeFill').style.width = pct+'%';
}

document.querySelectorAll('.stop').forEach(s=>{
  s.addEventListener('click', ()=> goTo(s.dataset.screen));
});

/* ================= LEARN MODULE ================= */
const rules = [
  {ic:'🚦', t:'Obey Traffic Signals', d:'Stop fully on red, prepare on yellow, proceed only when clear on green. Never jump a red light.'},
  {ic:'⚡', t:'Follow Speed Limits', d:'Stick to posted limits — 50 km/h in cities, lower near schools and hospitals. Speed is a factor in most fatal crashes.'},
  {ic:'🪖', t:'Helmets & Seat Belts', d:'Mandatory for riders and drivers. A helmet reduces head injury risk by nearly 70% in a crash.'},
  {ic:'🚫', t:'No Drunk Driving', d:'Driving with a blood alcohol level above the legal limit is a criminal offence, not just a fine.'},
  {ic:'↔️', t:'Lane Discipline', d:'Stay in your lane, signal before changing, and never overtake from the wrong side.'},
  {ic:'🚑', t:'Give Way to Emergency Vehicles', d:'Ambulances, fire trucks, and police vehicles with sirens always get right of way — pull over safely.'},
  {ic:'📄', t:'Carry Your Documents', d:'Driving licence, RC, insurance, and PUC certificate must be carried at all times.'},
  {ic:'📵', t:'No Mobile Phones', d:'Using a handheld phone while driving is banned and a major cause of distracted-driving accidents.'},
];

document.getElementById('ruleGrid').innerHTML = rules.map(r=>`
  <div class="rule-card">
    <h4><span class="ic">${r.ic}</span> ${r.t}</h4>
    <p>${r.d}</p>
  </div>
`).join('');

/* ================= ROAD SIGN RECOGNITION ================= */
function svgWrap(inner){
  return `<svg width="140" height="140" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}
const signs = [
  {
    name:'Stop', correct:'Come to a complete halt',
    svg: svgWrap(`<polygon points="70,8 118,30 132,70 118,110 70,132 22,110 8,70 22,30" fill="#E8552C" stroke="#1B2430" stroke-width="4"/><text x="70" y="80" font-family="Oswald" font-size="26" fill="#fff" text-anchor="middle" font-weight="700">STOP</text>`),
    options:['Come to a complete halt','Slow down and proceed','Sound your horn','No parking allowed']
  },
  {
    name:'No Entry', correct:'Vehicles are not allowed to enter',
    svg: svgWrap(`<circle cx="70" cy="70" r="58" fill="#E8552C" stroke="#1B2430" stroke-width="4"/><circle cx="70" cy="70" r="46" fill="#fff"/><rect x="30" y="60" width="80" height="20" fill="#E8552C"/>`),
    options:['Vehicles are not allowed to enter','One-way road ahead','Roundabout ahead','Speed limit ends']
  },
  {
    name:'Speed Limit 50', correct:'Maximum speed is 50 km/h',
    svg: svgWrap(`<circle cx="70" cy="70" r="58" fill="#fff" stroke="#E8552C" stroke-width="8"/><text x="70" y="82" font-family="Roboto Mono" font-size="34" fill="#1B2430" text-anchor="middle" font-weight="700">50</text>`),
    options:['Maximum speed is 50 km/h','Minimum speed is 50 km/h','Distance to next town: 50 km','Parking zone number 50']
  },
  {
    name:'Pedestrian Crossing', correct:'Watch for people crossing the road',
    svg: svgWrap(`<polygon points="70,8 132,132 8,132" fill="#fff" stroke="#1B2430" stroke-width="4"/><circle cx="60" cy="80" r="7" fill="#1B2430"/><rect x="55" y="88" width="10" height="26" fill="#1B2430"/><line x1="55" y1="95" x2="42" y2="105" stroke="#1B2430" stroke-width="4"/><line x1="65" y1="95" x2="78" y2="100" stroke="#1B2430" stroke-width="4"/><line x1="57" y1="114" x2="48" y2="128" stroke="#1B2430" stroke-width="4"/><line x1="63" y1="114" x2="72" y2="128" stroke="#1B2430" stroke-width="4"/>`),
    options:['Watch for people crossing the road','School zone ahead','Hospital nearby','Cyclists only']
  },
  {
    name:'School Ahead', correct:'School zone — drive slowly',
    svg: svgWrap(`<polygon points="70,8 132,132 8,132" fill="#F2B705" stroke="#1B2430" stroke-width="4"/><text x="70" y="95" font-family="Oswald" font-size="17" fill="#1B2430" text-anchor="middle" font-weight="700">SCHOOL</text>`),
    options:['School zone — drive slowly','Playground ahead','No children allowed','Sports complex']
  },
  {
    name:'No Parking', correct:'Parking is not permitted here',
    svg: svgWrap(`<circle cx="70" cy="70" r="58" fill="#fff" stroke="#E8552C" stroke-width="8"/><text x="70" y="82" font-family="Oswald" font-size="30" fill="#1B2430" text-anchor="middle" font-weight="700">P</text><line x1="24" y1="112" x2="116" y2="28" stroke="#E8552C" stroke-width="8"/>`),
    options:['Parking is not permitted here','Free parking zone','Paid parking only','Parking for 2 wheelers only']
  },
  {
    name:'Hospital', correct:'Hospital nearby — avoid honking',
    svg: svgWrap(`<rect x="16" y="16" width="108" height="108" rx="8" fill="#3FA34D" stroke="#1B2430" stroke-width="4"/><rect x="58" y="34" width="24" height="72" fill="#fff"/><rect x="34" y="58" width="72" height="24" fill="#fff"/>`),
    options:['Hospital nearby — avoid honking','Pharmacy ahead','First aid station','Fire station']
  },
  {
    name:'Roundabout', correct:'Give way to traffic already on the roundabout',
    svg: svgWrap(`<circle cx="70" cy="70" r="58" fill="#fff" stroke="#1B2430" stroke-width="4"/><path d="M70 40 a30 30 0 1 1 -21 9" fill="none" stroke="#1B2430" stroke-width="7"/><polygon points="49,40 63,40 56,54" fill="#1B2430"/>`),
    options:['Give way to traffic already on the roundabout','U-turn permitted here','Two-way traffic ahead','Merging lanes']
  }
];
let signIdx = 0;

function renderSign(){
  const s = signs[signIdx];
  document.getElementById('signProgress').textContent = `SIGN ${signIdx+1} / ${signs.length}`;
  document.getElementById('signCanvas').innerHTML = s.svg;
  document.getElementById('signFeedback').textContent = '';
  document.getElementById('signFeedback').className = 'feedback';
  const opts = document.getElementById('signOptions');
  const shuffled = [...s.options];
  opts.innerHTML = shuffled.map(o=>`<button class="opt-btn" data-val="${o}">${o}</button>`).join('');
  opts.querySelectorAll('.opt-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>handleSignAnswer(btn, s));
  });
}

function handleSignAnswer(btn, s){
  const opts = document.querySelectorAll('#signOptions .opt-btn');
  opts.forEach(b=>b.disabled = true);
  const fb = document.getElementById('signFeedback');
  if(btn.dataset.val === s.correct){
    btn.classList.add('correct');
    fb.textContent = 'Correct — ' + s.name + ' means: ' + s.correct;
    fb.className = 'feedback ok';
  } else {
    btn.classList.add('wrong');
    opts.forEach(b=>{ if(b.dataset.val === s.correct) b.classList.add('correct'); });
    fb.textContent = 'Not quite — this is a ' + s.name + ' sign: ' + s.correct;
    fb.className = 'feedback bad';
  }
  setTimeout(()=>{
    signIdx++;
    if(signIdx < signs.length){
      renderSign();
    } else {
      progressState.signs = true;
      document.getElementById('signCanvas').innerHTML = '';
      document.getElementById('signOptions').innerHTML = '';
      document.getElementById('signProgress').textContent = 'ALL SIGNS COMPLETE';
      fb.textContent = 'Nice work — you finished road sign recognition.';
      fb.className = 'feedback ok';
      setTimeout(()=>goTo('test'), 900);
    }
  }, 1300);
}
renderSign();

/* ================= MCQ TEST ================= */
const bank = [
  {cat:'Signals', q:'What should you do when you see a yellow traffic light?', o:['Speed up to cross before red','Prepare to stop, proceed only if unsafe to stop','Stop immediately in the middle of the road','Ignore it if no vehicles are nearby'], a:1},
  {cat:'Speed', q:'What is the general speed limit for cars in most Indian city areas?', o:['80 km/h','50 km/h','100 km/h','30 km/h always'], a:1},
  {cat:'Safety Gear', q:'Wearing a helmet primarily protects against which type of injury?', o:['Spinal injury','Head injury','Leg fracture','Sunburn'], a:1},
  {cat:'Law', q:'Driving under the influence of alcohol is:', o:['Allowed within a small limit only for short trips','A criminal offence','Only an issue on highways','Fine if no one else is on the road'], a:1},
  {cat:'Documents', q:'Which document is NOT mandatory to carry while driving?', o:['Driving Licence','Vehicle Registration Certificate (RC)','Insurance Certificate','Original purchase invoice'], a:3},
  {cat:'Right of Way', q:'When an ambulance with a siren approaches from behind, you should:', o:['Speed up to stay ahead of it','Pull over safely and let it pass','Stop wherever you are, even mid-lane','Ignore it if you are already at a signal'], a:1},
  {cat:'Signs', q:'A circular sign with a red border and a "P" struck through means:', o:['Paid parking only','No parking','Petrol pump ahead','Public parking zone'], a:1},
  {cat:'Lane Discipline', q:'Before changing lanes, a driver should:', o:['Just change quickly to save time','Check mirrors and signal in advance','Honk continuously','Flash headlights only'], a:1},
  {cat:'Pedestrians', q:'At a zebra crossing with pedestrians waiting, a driver should:', o:['Stop and let them cross','Slow down but keep moving','Honk so they move faster','Only stop if a signal is present'], a:0},
  {cat:'Mobile Use', q:'Using a handheld mobile phone while driving is:', o:['Allowed for calls under 1 minute','Banned by law','Allowed only in traffic jams','Allowed with one hand on the wheel'], a:1},
  {cat:'Signals', q:'A red traffic light means:', o:['Slow down and proceed carefully','Stop completely and wait','Proceed if turning left','Sound horn and go'], a:1},
  {cat:'Two-Wheelers', q:'On a two-wheeler, who is required to wear a helmet?', o:['Only the rider','Only the pillion (back seat) passenger','Both rider and pillion passenger','Neither, it is optional'], a:2},
  {cat:'Overtaking', q:'The correct side to overtake another vehicle in India is generally:', o:['From the right side','From the left side','From either side, whichever is free','Only from behind, never overtake'], a:0},
  {cat:'Signs', q:'A triangular sign with a red border is generally used to indicate:', o:['A mandatory instruction','A warning or caution','A prohibition','An informational service'], a:1},
  {cat:'Documents', q:'PUC certificate mainly certifies:', o:['Vehicle insurance validity','Emission/pollution levels are within limit','Road tax payment','Fitness of tyres'], a:1},
  {cat:'Junctions', q:'At a roundabout, vehicles already circulating generally have:', o:['No priority over entering vehicles','Priority over vehicles entering the roundabout','Priority only during the day','Priority only if signalling'], a:1},
  {cat:'Following Distance', q:'Maintaining a safe following distance behind another vehicle mainly helps:', o:['Save fuel','Give enough time to react and stop safely','Improve visibility of number plates','Avoid paying toll twice'], a:1},
  {cat:'Emergency', q:'If your vehicle breaks down on a highway, you should:', o:['Leave it in the lane and walk away','Move it to the shoulder and place a warning triangle if possible','Stop in the fastest lane for visibility','Reverse to the nearest exit'], a:1},
];

let testIdx = 0, score = 0, answered = false;
const PASS_PCT = 0.6;

function shuffleQuestion(qObj){
  const opts = qObj.o.map((text,i)=>({text, correct:i===qObj.a}));
  for(let i=opts.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [opts[i],opts[j]] = [opts[j],opts[i]];
  }
  return opts;
}

function renderQuestion(){
  answered = false;
  const q = bank[testIdx];
  document.getElementById('qCategory').textContent = q.cat.toUpperCase();
  document.getElementById('qText').textContent = q.q;
  document.getElementById('testCounter').textContent = `Question ${testIdx+1} / ${bank.length}`;
  document.getElementById('testScoreLive').textContent = `Score: ${score}`;
  document.getElementById('testFill').style.width = ((testIdx)/bank.length*100)+'%';

  const opts = shuffleQuestion(q);
  const box = document.getElementById('qOptions');
  box.innerHTML = opts.map(o=>`<button class="opt-btn" data-correct="${o.correct}">${o.text}</button>`).join('');
  box.querySelectorAll('.opt-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>handleTestAnswer(btn));
  });
}

function handleTestAnswer(btn){
  if(answered) return;
  answered = true;
  const isCorrect = btn.dataset.correct === 'true';
  const allBtns = document.querySelectorAll('#qOptions .opt-btn');
  allBtns.forEach(b=>b.disabled = true);
  if(isCorrect){
    btn.classList.add('correct');
    score++;
  } else {
    btn.classList.add('wrong');
    allBtns.forEach(b=>{ if(b.dataset.correct==='true') b.classList.add('correct'); });
  }
  setTimeout(()=>{
    testIdx++;
    if(testIdx < bank.length){
      renderQuestion();
    } else {
      finishTest();
    }
  }, 900);
}

function finishTest(){
  document.getElementById('testFill').style.width = '100%';
  document.getElementById('testActive').style.display = 'none';
  document.getElementById('testResult').style.display = 'block';
  const pct = score / bank.length;
  const passed = pct >= PASS_PCT;
  progressState.test = true;
  progressState.passed = passed;

  document.getElementById('resultScore').textContent = `${score}/${bank.length}`;
  document.getElementById('resultScore').className = 'result-score ' + (passed ? 'pass':'fail');
  document.getElementById('resultTag').textContent = passed ? 'PASSED' : 'NOT YET';
  document.getElementById('resultTag').className = 'result-tag ' + (passed ? 'pass':'fail');
  document.getElementById('resultMsg').textContent = passed
    ? 'You cleared the mock RTO test. Continue to generate your road safety awareness certificate.'
    : `You need at least ${Math.ceil(bank.length*PASS_PCT)}/${bank.length} to pass. Review the traffic rules and try again.`;
  document.getElementById('toCertBtn').style.display = passed ? 'inline-block' : 'none';

  window.finalScore = score;
  window.finalTotal = bank.length;
}

function restartTest(){
  testIdx = 0; score = 0; answered = false;
  document.getElementById('testActive').style.display = 'block';
  document.getElementById('testResult').style.display = 'none';
  renderQuestion();
}
renderQuestion();

/* ================= CERTIFICATE ================= */
function renderCert(){
  const locked = document.getElementById('certLocked');
  const unlocked = document.getElementById('certUnlocked');
  if(progressState.passed){
    locked.style.display = 'none';
    unlocked.style.display = 'block';
    document.getElementById('certScore').textContent = `SCORE: ${window.finalScore}/${window.finalTotal}`;
    const d = new Date();
    document.getElementById('certDate').textContent = 'DATE: ' + d.toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
  } else {
    locked.style.display = 'block';
    unlocked.style.display = 'none';
  }
}

function updateCertName(){
  const val = document.getElementById('certNameInput').value.trim();
  document.getElementById('certName').textContent = val.length ? val : 'Your Name';
}