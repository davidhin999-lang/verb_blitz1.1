import { useState, useEffect, useRef, useCallback } from "react";

// ══════════════════════════════════════════════════════════════════════════════
// ── A2 Verb Pairs with example sentences ─────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════════
const VERB_PAIRS = [
  { base:'play',   past:'played',   regular:true,  sentence:'She ___ football with her friends.' },
  { base:'walk',   past:'walked',   regular:true,  sentence:'They ___ to school every day.' },
  { base:'talk',   past:'talked',   regular:true,  sentence:'We ___ about the movie for hours.' },
  { base:'watch',  past:'watched',  regular:true,  sentence:'He ___ a great film last night.' },
  { base:'cook',   past:'cooked',   regular:true,  sentence:'My mum ___ pasta for dinner.' },
  { base:'clean',  past:'cleaned',  regular:true,  sentence:'I ___ my room on Saturday.' },
  { base:'call',   past:'called',   regular:true,  sentence:'She ___ her best friend after class.' },
  { base:'help',   past:'helped',   regular:true,  sentence:'He ___ me with my homework.' },
  { base:'live',   past:'lived',    regular:true,  sentence:'They ___ in London for two years.' },
  { base:'love',   past:'loved',    regular:true,  sentence:'She ___ the birthday present.' },
  { base:'use',    past:'used',     regular:true,  sentence:'I ___ a dictionary in the exam.' },
  { base:'open',   past:'opened',   regular:true,  sentence:'He ___ the window because it was hot.' },
  { base:'close',  past:'closed',   regular:true,  sentence:'She ___ the door quietly.' },
  { base:'start',  past:'started',  regular:true,  sentence:'The lesson ___ at nine o\'clock.' },
  { base:'finish', past:'finished', regular:true,  sentence:'We ___ the project on time.' },
  { base:'visit',  past:'visited',  regular:true,  sentence:'They ___ their grandparents last weekend.' },
  { base:'dance',  past:'danced',   regular:true,  sentence:'We ___ at the party all night.' },
  { base:'work',   past:'worked',   regular:true,  sentence:'My dad ___ in a hospital.' },
  { base:'listen', past:'listened', regular:true,  sentence:'She ___ to music on the bus.' },
  { base:'travel', past:'traveled', regular:true,  sentence:'They ___ to Spain last summer.' },
  { base:'study',  past:'studied',  regular:true,  sentence:'He ___ English for three years.' },
  { base:'try',    past:'tried',    regular:true,  sentence:'I ___ sushi for the first time.' },
  { base:'carry',  past:'carried',  regular:true,  sentence:'She ___ the heavy bags home.' },
  { base:'wait',   past:'waited',   regular:true,  sentence:'We ___ for the bus for 30 minutes.' },
  { base:'arrive', past:'arrived',  regular:true,  sentence:'The train ___ late again.' },
  { base:'move',   past:'moved',    regular:true,  sentence:'They ___ to a new house in July.' },
  { base:'ask',    past:'asked',    regular:true,  sentence:'She ___ the teacher a question.' },
  { base:'answer', past:'answered', regular:true,  sentence:'He ___ all the questions correctly.' },
  { base:'stop',   past:'stopped',  regular:true,  sentence:'The rain ___ in the afternoon.' },
  { base:'plan',   past:'planned',  regular:true,  sentence:'We ___ a surprise party for her.' },
  { base:'go',     past:'went',     regular:false, sentence:'I ___ to the cinema on Friday.' },
  { base:'come',   past:'came',     regular:false, sentence:'She ___ home late yesterday.' },
  { base:'see',    past:'saw',      regular:false, sentence:'We ___ a beautiful rainbow.' },
  { base:'eat',    past:'ate',      regular:false, sentence:'They ___ pizza for lunch.' },
  { base:'drink',  past:'drank',    regular:false, sentence:'He ___ orange juice at breakfast.' },
  { base:'run',    past:'ran',      regular:false, sentence:'She ___ five kilometres this morning.' },
  { base:'swim',   past:'swam',     regular:false, sentence:'We ___ in the sea on holiday.' },
  { base:'sing',   past:'sang',     regular:false, sentence:'He ___ a song at the concert.' },
  { base:'sit',    past:'sat',      regular:false, sentence:'She ___ next to me in class.' },
  { base:'stand',  past:'stood',    regular:false, sentence:'They ___ in line for an hour.' },
  { base:'give',   past:'gave',     regular:false, sentence:'He ___ her a present.' },
  { base:'take',   past:'took',     regular:false, sentence:'I ___ a photo of the sunset.' },
  { base:'make',   past:'made',     regular:false, sentence:'She ___ a cake for the party.' },
  { base:'do',     past:'did',      regular:false, sentence:'We ___ our homework after school.' },
  { base:'get',    past:'got',      regular:false, sentence:'He ___ a new phone for his birthday.' },
  { base:'find',   past:'found',    regular:false, sentence:'She ___ a twenty-euro note on the street.' },
  { base:'know',   past:'knew',     regular:false, sentence:'I ___ the answer immediately.' },
  { base:'think',  past:'thought',  regular:false, sentence:'He ___ the exam was easy.' },
  { base:'say',    past:'said',     regular:false, sentence:'She ___ goodbye and left.' },
  { base:'tell',   past:'told',     regular:false, sentence:'He ___ me a funny story.' },
  { base:'feel',   past:'felt',     regular:false, sentence:'I ___ happy after the good news.' },
  { base:'leave',  past:'left',     regular:false, sentence:'She ___ the house at eight.' },
  { base:'buy',    past:'bought',   regular:false, sentence:'They ___ new shoes at the mall.' },
  { base:'bring',  past:'brought',  regular:false, sentence:'He ___ sandwiches to the picnic.' },
  { base:'sleep',  past:'slept',    regular:false, sentence:'I ___ for ten hours last night.' },
  { base:'meet',   past:'met',      regular:false, sentence:'We ___ at the café after work.' },
  { base:'write',  past:'wrote',    regular:false, sentence:'She ___ a letter to her pen pal.' },
  { base:'read',   past:'read',     regular:false, sentence:'He ___ three books last month.' },
  { base:'speak',  past:'spoke',    regular:false, sentence:'She ___ to the teacher after class.' },
  { base:'drive',  past:'drove',    regular:false, sentence:'My dad ___ us to the airport.' },
  { base:'fly',    past:'flew',     regular:false, sentence:'We ___ to Paris last summer.' },
];

const LEVEL_POOLS = [
  ['play','walk','cook','call','go','come','eat','see','do'],
  ['talk','watch','live','help','clean','run','get','give','make','take','find','say'],
  ['work','dance','study','visit','start','open','close','know','think','feel','sleep','buy','bring','leave'],
  ['try','carry','stop','plan','arrive','move','use','answer','listen','write','speak','drive','fly','meet','read'],
  VERB_PAIRS.map(v => v.base),
];

const VERB_MAP = Object.fromEntries(VERB_PAIRS.map(v => [v.base, v]));

// Boss words — tricky irregulars that appear as special encounters
const BOSS_VERBS = ['think','buy','bring','drink','swim','drive','fly','write','speak','stand'];

// ── Challenge mode types ─────────────────────────────────────────────────────
// DESTROY: see base → type past (classic)
// REVERSE: see past → type base
// SORT:    see word → press R (regular) or I (irregular)
// SENTENCE: see sentence with blank → type missing past tense
const CHALLENGE_MODES = ['destroy','reverse','sort','sentence'];

// Which modes unlock at each level
const MODE_UNLOCK = {
  1: ['destroy'],
  2: ['destroy','reverse'],
  3: ['destroy','reverse','sort'],
  4: ['destroy','reverse','sort','sentence'],
  5: ['destroy','reverse','sort','sentence'],
};

// Mode weights per level (higher = more likely to spawn)
const MODE_WEIGHTS = {
  1: { destroy:1 },
  2: { destroy:3, reverse:1 },
  3: { destroy:3, reverse:2, sort:1 },
  4: { destroy:2, reverse:2, sort:1, sentence:1 },
  5: { destroy:2, reverse:2, sort:2, sentence:2 },
};

// Grammar tips shown between levels
const GRAMMAR_TIPS = [
  { title:'REGULAR VERBS', tip:'Most regular verbs: just add -ed\nplay → played, walk → walked' },
  { title:'SPELLING RULE', tip:'Verb ends in -e? Just add -d\nlive → lived, dance → danced' },
  { title:'DOUBLING RULE', tip:'Short verb + consonant? Double it + -ed\nstop → stopped, plan → planned' },
  { title:'-Y RULE', tip:'Verb ends in consonant + y? Change y → ied\nstudy → studied, try → tried' },
  { title:'IRREGULAR VERBS', tip:'No rules — you must memorize them!\ngo → went, see → saw, eat → ate' },
  { title:'COMMON PATTERNS', tip:'Some irregulars follow patterns:\ndrink → drank, swim → swam, sing → sang' },
  { title:'TRICKY ONES', tip:'Some past tenses sound different:\nbuy → bought, think → thought, bring → brought' },
  { title:'SAME FORM', tip:'A few verbs don\'t change at all!\nread → read, put → put, cut → cut' },
];

// Power-up types
const POWER_UPS = {
  SLOWMO:   { streak:3, duration:180, label:'SLOW-MO', color:'#38bdf8', icon:'⏳' },
  EMP:      { streak:5, duration:1,   label:'EMP BLAST', color:'#c084fc', icon:'💥' },
  SHIELD:   { streak:8, duration:1,   label:'SHIELD +1', color:'#4ade80', icon:'🛡️' },
};

const LEVEL_CFG = [
  { speed:0.09, spawnMs:5500, maxWords:2, nextScore:120,      name:'CALM',   desc:'classic mode · gentle pace'       },
  { speed:0.16, spawnMs:4200, maxWords:3, nextScore:320,      name:'RISING', desc:'reverse mode unlocks'             },
  { speed:0.26, spawnMs:3200, maxWords:4, nextScore:650,      name:'SURGE',  desc:'sort mode · identify verb types'  },
  { speed:0.42, spawnMs:2200, maxWords:5, nextScore:1200,     name:'FRENZY', desc:'sentence mode · full arsenal'     },
  { speed:0.62, spawnMs:1400, maxWords:7, nextScore:Infinity, name:'CHAOS',  desc:'all modes · maximum speed'        },
];

const STREAK_LABELS = ['','','NICE!','GREAT!','AMAZING!','ON FIRE!','UNSTOPPABLE!','LEGENDARY!'];

const PALETTE = [
  { word:'#7dd3fc', glow:'#38bdf8', bg1:'#02080f', bg2:'#04101e', ship:'#38bdf8' },
  { word:'#c084fc', glow:'#a855f7', bg1:'#060212', bg2:'#0b0318', ship:'#a855f7' },
  { word:'#4ade80', glow:'#22c55e', bg1:'#020d05', bg2:'#031408', ship:'#22c55e' },
  { word:'#fb923c', glow:'#f97316', bg1:'#0f0400', bg2:'#180600', ship:'#f97316' },
  { word:'#f472b6', glow:'#ec4899', bg1:'#120007', bg2:'#1c000c', ship:'#ec4899' },
];

// ── Glitch Title Component ─────────────────────────────────────────────────────
function GlitchTitle() {
  const [glitch, setGlitch] = useState(false);

  useEffect(()=>{
    const scheduleGlitch=()=>{
      const delay=1800+Math.random()*3000;
      return setTimeout(()=>{
        setGlitch(true);
        setTimeout(()=>setGlitch(false),120+Math.random()*200);
        t=scheduleGlitch();
      },delay);
    };
    let t=scheduleGlitch();
    return ()=>clearTimeout(t);
  },[]);

  const baseStyle={
    fontFamily:"'Courier New',monospace",
    fontSize:'clamp(52px,10vw,88px)',
    fontWeight:900,
    letterSpacing:'-1px',
    lineHeight:1,
    position:'relative',
    display:'inline-block',
  };

  return (
    <div style={{position:'relative',display:'inline-block',textAlign:'center'}}>
      {/* Back glow layers */}
      <div style={{...baseStyle,position:'absolute',top:0,left:0,right:0,
        color:'#ffe44d',filter:'blur(18px)',opacity:0.5,userSelect:'none'}}>
        VERB<br/>BLITZ
      </div>
      <div style={{...baseStyle,position:'absolute',top:0,left:0,right:0,
        color:'#38bdf8',filter:'blur(8px)',opacity:0.35,userSelect:'none'}}>
        VERB<br/>BLITZ
      </div>

      {/* Glitch clone R */}
      {glitch&&<div style={{...baseStyle,position:'absolute',top:`${(Math.random()-0.5)*6}px`,
        left:`${2+Math.random()*4}px`,color:'#ff4d4d',opacity:0.7,
        clipPath:`inset(${Math.random()*60}% 0 ${Math.random()*30}% 0)`,
        userSelect:'none'}}>VERB<br/>BLITZ</div>}

      {/* Glitch clone C */}
      {glitch&&<div style={{...baseStyle,position:'absolute',top:`${(Math.random()-0.5)*4}px`,
        left:`${-2-Math.random()*3}px`,color:'#00ffff',opacity:0.5,
        clipPath:`inset(${Math.random()*30}% 0 ${Math.random()*60}% 0)`,
        userSelect:'none'}}>VERB<br/>BLITZ</div>}

      {/* Main text */}
      <div style={{...baseStyle,position:'relative',
        background:'linear-gradient(160deg,#ffffff 0%,#e0f2fe 35%,#ffe44d 65%,#ffffff 100%)',
        WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',
        filter:glitch?'brightness(1.8)':'brightness(1.05)',
      }}>
        VERB<br/>
        <span style={{
          background:'linear-gradient(160deg,#ffe44d 0%,#fbbf24 40%,#f97316 70%,#ffe44d 100%)',
          WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',
        }}>BLITZ</span>
      </div>

      {/* Electric underline */}
      <div style={{
        position:'absolute',bottom:-6,left:'5%',right:'5%',height:'2px',
        background:'linear-gradient(90deg,transparent,#ffe44d,#7dd3fc,#ffe44d,transparent)',
        boxShadow:'0 0 12px #ffe44d, 0 0 24px #fbbf2480',
        animation:'elUnderline 2s ease-in-out infinite',
      }}/>
      <style>{`
        @keyframes elUnderline{0%,100%{opacity:0.7;transform:scaleX(0.8)}50%{opacity:1;transform:scaleX(1)}}
      `}</style>
    </div>
  );
}

// ── Bolt Button ───────────────────────────────────────────────────────────────
function BoltButton({ onClick, children, color='#ffe44d', glow='#fbbf24' }) {
  const [hov, setHov] = useState(false);
  const [spark, setSpark] = useState(false);

  const handleEnter=()=>{setHov(true);setSpark(true);setTimeout(()=>setSpark(false),300);};
  return (
    <button onClick={onClick} onMouseEnter={handleEnter} onMouseLeave={()=>setHov(false)}
      style={{
        position:'relative',background:hov?`${color}18`:'rgba(255,255,255,0.04)',
        border:`1.5px solid ${hov?color:color+'60'}`,
        color:hov?color:color+'aa',
        fontSize:13,letterSpacing:6,padding:'16px 52px',
        cursor:'pointer',borderRadius:4,fontFamily:"'Courier New',monospace",
        boxShadow:hov?`0 0 40px ${glow}55, 0 0 80px ${glow}20`:`0 0 20px ${glow}20`,
        transition:'all 0.18s',overflow:'hidden',
      }}>
      {/* Corner sparks on hover */}
      {spark&&['0,0','100%,0','0,100%','100%,100%'].map((pos,i)=>(
        <span key={i} style={{
          position:'absolute',left:pos.split(',')[0],top:pos.split(',')[1],
          width:6,height:6,
          background:color,borderRadius:'50%',
          boxShadow:`0 0 8px ${color}`,
          animation:'sparkPop 0.3s ease forwards',
          transform:'translate(-50%,-50%)',
        }}/>
      ))}
      <style>{`@keyframes sparkPop{0%{transform:translate(-50%,-50%) scale(0);opacity:1}100%{transform:translate(-50%,-50%) scale(3);opacity:0}}`}</style>
      <span style={{position:'relative',zIndex:1}}>{children}</span>
    </button>
  );
}

// ── Audio Engine ──────────────────────────────────────────────────────────────
function createAudio() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.value = 0.28;
  master.connect(ctx.destination);
  const reverbNode = ctx.createConvolver();
  const reverbGain = ctx.createGain();
  reverbGain.gain.value = 0.28;
  const iLen = ctx.sampleRate * 2.5;
  const impulse = ctx.createBuffer(2, iLen, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const ch = impulse.getChannelData(c);
    for (let i = 0; i < iLen; i++) ch[i] = (Math.random()*2-1)*Math.pow(1-i/iLen,1.8);
  }
  reverbNode.buffer = impulse;
  reverbNode.connect(reverbGain); reverbGain.connect(master);
  const pads = [110,131,165,220].map(freq => {
    const osc = ctx.createOscillator(); const g = ctx.createGain();
    osc.type='sine'; osc.frequency.value=freq; g.gain.value=0.04;
    osc.connect(g); g.connect(reverbNode); osc.start();
    return {osc,gain:g};
  });
  let beatTimer=null, beatStep=0;
  let currentBpm=75, beatStartTime=0, beatIntervalMs=800;
  function playBeat(level) {
    if (beatTimer) clearInterval(beatTimer);
    beatStep=0;
    currentBpm=[72,92,112,138,172][level-1]||72;
    beatIntervalMs=(60000/currentBpm)/2;
    beatStartTime=ctx.currentTime;
    beatTimer=setInterval(()=>{
      const s=beatStep%16; beatStep++;
      const now=ctx.currentTime;
      if([1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0][s]){
        const o=ctx.createOscillator(),g=ctx.createGain();
        o.type='sine';o.frequency.setValueAtTime(160,now);o.frequency.exponentialRampToValueAtTime(35,now+0.14);
        g.gain.setValueAtTime(level>=4?0.85:0.5,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.25);
        o.connect(g);g.connect(master);o.start();o.stop(now+0.25);
      }
      if([0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0][s]&&level>=2){
        const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
        o.type='sawtooth';o.frequency.value=220;f.type='bandpass';f.frequency.value=2000;f.Q.value=1.5;
        g.gain.setValueAtTime(level>=4?0.38:0.22,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.12);
        o.connect(f);f.connect(g);g.connect(master);o.start();o.stop(now+0.12);
      }
      const hhPat=level>=4?[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0];
      if(hhPat[s]&&level>=2){
        const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
        o.type='square';o.frequency.value=7000+Math.random()*3000;f.type='highpass';f.frequency.value=5500;
        g.gain.setValueAtTime(level>=5?0.2:0.1,now);g.gain.exponentialRampToValueAtTime(0.001,now+(level>=4?0.04:0.07));
        o.connect(f);f.connect(g);g.connect(master);o.start();o.stop(now+0.07);
      }
      if(level>=3){
        const n=[0,0,0,2,0,0,1,0,0,3,0,0,0,1,0,4][s];
        if(n>0){
          const freqs=[0,440,523,587,659];
          const o=ctx.createOscillator(),g=ctx.createGain();
          o.type=level>=5?'sawtooth':'triangle';o.frequency.value=freqs[n]*(level>=4?2:1);
          g.gain.setValueAtTime(0.13,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.2);
          o.connect(g);g.connect(reverbNode);g.connect(master);o.start();o.stop(now+0.2);
        }
      }
      if(level>=2&&[1,0,0,1,0,0,1,0,1,0,0,0,0,1,0,0][s]){
        const bassF=[55,55,65,55,49,55,58,55];
        const o=ctx.createOscillator(),g=ctx.createGain();
        o.type='sawtooth';o.frequency.value=bassF[s%bassF.length];
        g.gain.setValueAtTime(level>=4?0.3:0.18,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.22);
        o.connect(g);g.connect(master);o.start();o.stop(now+0.22);
      }
    },beatIntervalMs);
  }
  function getBeatPhase(){const elapsed=ctx.currentTime-beatStartTime;const beatDur=60/currentBpm;return(elapsed%beatDur)/beatDur;}
  function getBpm(){return currentBpm;}
  function setPadVolume(level){const vol=[0.06,0.05,0.04,0.03,0.015][level-1]||0.06;pads.forEach(p=>p.gain.gain.setTargetAtTime(vol,ctx.currentTime,0.8));}
  function playHit(level){
    const rootFreqs=[220,261,329,392,523];
    const f=rootFreqs[Math.floor(Math.random()*rootFreqs.length)];
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=level>=4?'sawtooth':'triangle';o.frequency.value=f;
    g.gain.setValueAtTime(0.4,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.35);
    o.connect(g);g.connect(reverbNode);g.connect(master);o.start();o.stop(ctx.currentTime+0.35);
    const o2=ctx.createOscillator(),g2=ctx.createGain();
    o2.type='sine';o2.frequency.value=f*1.5;
    g2.gain.setValueAtTime(0.18,ctx.currentTime);g2.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.25);
    o2.connect(g2);g2.connect(master);o2.start();o2.stop(ctx.currentTime+0.25);
    const o3=ctx.createOscillator(),g3=ctx.createGain();
    o3.type='sine';o3.frequency.value=f*2;
    g3.gain.setValueAtTime(0.1,ctx.currentTime+0.05);g3.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.3);
    o3.connect(g3);g3.connect(reverbNode);o3.start(ctx.currentTime+0.05);o3.stop(ctx.currentTime+0.3);
  }
  function playMiss(){
    const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
    o.type='sawtooth';o.frequency.value=88;f.type='lowpass';f.frequency.value=280;
    g.gain.setValueAtTime(0.5,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.5);
    o.connect(f);f.connect(g);g.connect(master);o.start();o.stop(ctx.currentTime+0.5);
  }
  function playLevelUp(){
    [261,329,392,523,659].forEach((f,i)=>{
      const t=ctx.currentTime+i*0.11;
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='triangle';o.frequency.value=f;
      g.gain.setValueAtTime(0.38,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.28);
      o.connect(g);g.connect(reverbNode);g.connect(master);o.start(t);o.stop(t+0.28);
    });
  }
  function playEMP(){
    [200,400,800,1600].forEach((f,i)=>{
      const t=ctx.currentTime+i*0.04;
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*0.2,t+0.25);
      g.gain.setValueAtTime(0.3,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.3);
      o.connect(g);g.connect(reverbNode);g.connect(master);o.start(t);o.stop(t+0.3);
    });
  }
  function playSlowmo(){
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type='sine';o.frequency.setValueAtTime(880,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(220,ctx.currentTime+0.6);
    g.gain.setValueAtTime(0.2,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.8);
    o.connect(g);g.connect(reverbNode);g.connect(master);o.start();o.stop(ctx.currentTime+0.8);
  }
  function playShield(){
    [523,659,784].forEach((f,i)=>{
      const t=ctx.currentTime+i*0.08;
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='triangle';o.frequency.value=f;
      g.gain.setValueAtTime(0.25,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.3);
      o.connect(g);g.connect(reverbNode);g.connect(master);o.start(t);o.stop(t+0.3);
    });
  }
  function playBeam(){
    const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
    o.type='sawtooth';o.frequency.setValueAtTime(2000,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(800,ctx.currentTime+0.12);
    f.type='bandpass';f.frequency.value=1500;f.Q.value=2;
    g.gain.setValueAtTime(0.15,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.15);
    o.connect(f);f.connect(g);g.connect(master);o.start();o.stop(ctx.currentTime+0.15);
  }
  function playSort(correct){
    const f=correct?660:150;const t2=correct?'triangle':'sawtooth';
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=t2;o.frequency.value=f;
    g.gain.setValueAtTime(0.3,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.2);
    o.connect(g);g.connect(master);o.start();o.stop(ctx.currentTime+0.2);
  }
  function playBossAppear(){
    [110,165,220,330,440].forEach((f,i)=>{
      const t=ctx.currentTime+i*0.06;
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sawtooth';o.frequency.value=f;
      g.gain.setValueAtTime(0.2,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.15);
      o.connect(g);g.connect(master);o.start(t);o.stop(t+0.15);
    });
  }
  function destroy(){if(beatTimer)clearInterval(beatTimer);try{ctx.close();}catch(e){}}
  return {ctx,playBeat,setPadVolume,playHit,playMiss,playLevelUp,getBeatPhase,getBpm,playEMP,playSlowmo,playShield,playBeam,playSort,playBossAppear,destroy};
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function VerbBlitz() {
  const canvasRef=useRef(null),menuCanvasRef=useRef(null);
  const inputRef=useRef(null),gameRef=useRef(null);
  const audioRef=useRef(null),rafRef=useRef(null),spawnTimerRef=useRef(null);
  const [screen,setScreen]=useState('menu');
  const [ui,setUi]=useState({score:0,level:1,lives:5,startLevel:1,streak:0,bestStreak:0});
  const [inputVal,setInputVal]=useState('');
  const [levelFlash,setLevelFlash]=useState(null);
  const [selectedStart,setSelectedStart]=useState(1);
  const [lastHit,setLastHit]=useState(null);
  const [sentenceFlash,setSentenceFlash]=useState(null);
  const [powerFlash,setPowerFlash]=useState(null);
  const [gameStats,setGameStats]=useState({hits:[],misses:[],regCorrect:0,regTotal:0,irrCorrect:0,irrTotal:0});

  // Hook up menu canvas
  const menuCleanup = useRef(null);
  useEffect(()=>{
    if (screen !== 'menu') return;
    const canvas = menuCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let bolts=[], sparks=[];
    let orbs=[
      {x:0.18,y:0.22,phase:0,   speed:0.008},
      {x:0.82,y:0.18,phase:2.1, speed:0.011},
      {x:0.50,y:0.70,phase:4.2, speed:0.007},
      {x:0.12,y:0.78,phase:1.3, speed:0.009},
      {x:0.88,y:0.62,phase:3.5, speed:0.010},
      {x:0.35,y:0.45,phase:5.1, speed:0.013},
    ];

    function resize(){canvas.width=canvas.offsetWidth;canvas.height=canvas.offsetHeight;}
    resize();
    window.addEventListener('resize',resize);

    function makeBolt(x1,y1,x2,y2,jag=0.38,depth=0){
      if(depth>6)return[[x1,y1],[x2,y2]];
      const d=Math.hypot(x2-x1,y2-y1);
      const mx=(x1+x2)/2+(Math.random()-0.5)*jag*d;
      const my=(y1+y2)/2+(Math.random()-0.5)*jag*d;
      return[...makeBolt(x1,y1,mx,my,jag*0.6,depth+1),...makeBolt(mx,my,x2,y2,jag*0.6,depth+1)];
    }

    function spawnBolt(){
      const W=canvas.width,H=canvas.height;
      const a=orbs[Math.floor(Math.random()*orbs.length)];
      const b=Math.random()>0.25?orbs[Math.floor(Math.random()*orbs.length)]:{x:Math.random(),y:Math.random()};
      if(a===b)return;
      const x1=a.x*W,y1=a.y*H,x2=b.x*W,y2=b.y*H;
      const pts=makeBolt(x1,y1,x2,y2,0.42);
      const colors=['#e0f2fe','#fde68a','#ffffff','#a5f3fc'];
      const color=colors[Math.floor(Math.random()*colors.length)];
      bolts.push({pts,alpha:1,decay:0.035+Math.random()*0.04,color,width:0.8+Math.random()*1.8});
      for(let i=0;i<14;i++){const a2=Math.random()*Math.PI*2,spd=1.5+Math.random()*5;sparks.push({x:x1,y:y1,vx:Math.cos(a2)*spd,vy:Math.sin(a2)*spd,life:20+Math.random()*25,maxLife:45,color});}
      for(let i=0;i<10;i++){const a2=Math.random()*Math.PI*2,spd=1+Math.random()*3.5;sparks.push({x:x2,y:y2,vx:Math.cos(a2)*spd,vy:Math.sin(a2)*spd,life:15+Math.random()*18,maxLife:33,color});}
    }

    function draw(ts){
      const W=canvas.width,H=canvas.height;
      ctx.fillStyle='#06080f';ctx.fillRect(0,0,W,H);
      // Vignette
      const vign=ctx.createRadialGradient(W/2,H/2,H*0.08,W/2,H/2,H*0.9);
      vign.addColorStop(0,'rgba(0,5,20,0)');vign.addColorStop(1,'rgba(0,0,0,0.92)');
      ctx.fillStyle=vign;ctx.fillRect(0,0,W,H);
      // Grid
      ctx.strokeStyle='rgba(20,60,140,0.12)';ctx.lineWidth=0.4;
      for(let x=0;x<W;x+=36){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
      for(let y=0;y<H;y+=36){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
      // Orbs
      orbs.forEach(o=>{
        o.phase+=o.speed;
        o.x=Math.max(0.06,Math.min(0.94,o.x+Math.sin(o.phase*1.4)*0.0007));
        o.y=Math.max(0.06,Math.min(0.94,o.y+Math.cos(o.phase*0.9)*0.0005));
        const ox=o.x*W,oy=o.y*H;
        const pulse=0.5+Math.sin(o.phase*2.8)*0.3;
        const r1=ctx.createRadialGradient(ox,oy,0,ox,oy,70+pulse*35);
        r1.addColorStop(0,`rgba(120,210,255,${0.15+pulse*0.1})`);
        r1.addColorStop(0.5,`rgba(40,100,220,${0.06})`);
        r1.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=r1;ctx.fillRect(ox-150,oy-150,300,300);
        ctx.beginPath();ctx.arc(ox,oy,2+pulse*1.8,0,Math.PI*2);
        ctx.fillStyle=`rgba(200,240,255,${0.8+pulse*0.2})`;
        ctx.shadowColor='#7dd3fc';ctx.shadowBlur=14+pulse*12;ctx.fill();ctx.shadowBlur=0;
      });
      // Spawn bolts
      if(Math.random()<0.05)spawnBolt();
      // Bolts
      bolts=bolts.filter(b=>b.alpha>0.02);
      bolts.forEach(b=>{
        b.alpha*=(1-b.decay);
        ctx.beginPath();ctx.moveTo(b.pts[0][0],b.pts[0][1]);
        b.pts.slice(1).forEach(p=>ctx.lineTo(p[0],p[1]));
        ctx.strokeStyle=`rgba(180,230,255,${b.alpha*0.25})`;ctx.lineWidth=b.width*3.5;ctx.stroke();
        ctx.strokeStyle=`rgba(255,255,255,${b.alpha})`;ctx.lineWidth=b.width*0.55;ctx.stroke();
      });
      // Sparks
      sparks=sparks.filter(s=>{
        s.x+=s.vx;s.y+=s.vy;s.vy+=0.18;s.life--;
        const a=s.life/s.maxLife;
        ctx.beginPath();ctx.arc(s.x,s.y,1.8*a,0,Math.PI*2);
        ctx.fillStyle=`rgba(255,245,180,${a*0.95})`;ctx.fill();
        return s.life>0;
      });
      // Scan
      const scanY=(ts*0.045)%H;
      const sg=ctx.createLinearGradient(0,scanY-10,0,scanY+10);
      sg.addColorStop(0,'rgba(120,210,255,0)');
      sg.addColorStop(0.5,'rgba(120,210,255,0.035)');
      sg.addColorStop(1,'rgba(120,210,255,0)');
      ctx.fillStyle=sg;ctx.fillRect(0,scanY-10,W,20);
      raf=requestAnimationFrame(draw);
    }
    raf=requestAnimationFrame(draw);
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);};
  },[screen]);

  // Helper: pick challenge mode weighted by level
  function pickMode(level){
    const w=MODE_WEIGHTS[level]||MODE_WEIGHTS[1];
    const entries=Object.entries(w);
    const total=entries.reduce((s,e)=>s+e[1],0);
    let r=Math.random()*total;
    for(const [mode,weight] of entries){r-=weight;if(r<=0)return mode;}
    return 'destroy';
  }

  const makeGame=(startLevel=1)=>({
    words:[],particles:[],lightning:[],beatWords:[],sentenceBubbles:[],beams:[],
    stars:Array.from({length:180},()=>({x:Math.random()*900,y:Math.random()*700,r:Math.random()*1.5+0.3,phase:Math.random()*Math.PI*2,speed:Math.random()*0.22+0.06})),
    score:0,lives:5,level:startLevel,shake:0,idCounter:0,currentInput:'',active:true,_lastTs:null,
    streak:0,bestStreak:0,combo:1,
    hits:[],misses:[],regCorrect:0,regTotal:0,irrCorrect:0,irrTotal:0,
    // Ship state
    shipX:0.5, shipTargetX:0.5, // normalized 0-1
    // Power-up state
    slowmoTimer:0, empFlash:0, shieldFlash:0,
    powerUpReady:null, // which power-up is next available
    lastPowerStreak:0, // streak when last power-up was given
    // Boss
    wordsSinceLastBoss:0, bossActive:false,
    // Challenge mode stats
    modeStats:{destroy:{hit:0,miss:0},reverse:{hit:0,miss:0},sort:{hit:0,miss:0},sentence:{hit:0,miss:0}},
    // Interlude
    interlude:null, interludeTimer:0,
  });

  const scheduleSpawn=useCallback(()=>{
    if(spawnTimerRef.current)clearTimeout(spawnTimerRef.current);
    const tick=()=>{
      const g=gameRef.current;if(!g||!g.active||g.interlude)return;
      const cfg=LEVEL_CFG[g.level-1];
      if(g.words.filter(w=>!w.exploding).length<cfg.maxWords){
        const pool=LEVEL_POOLS[Math.min(g.level-1,LEVEL_POOLS.length-1)];
        const existing=new Set(g.words.map(w=>w.base));
        const available=pool.filter(b=>!existing.has(b)&&VERB_MAP[b]);
        if(available.length>0){
          const canvas=canvasRef.current;
          if(canvas){
            const pal=PALETTE[g.level-1];
            // Check for boss spawn
            g.wordsSinceLastBoss++;
            const isBoss=!g.bossActive&&g.wordsSinceLastBoss>=18&&g.level>=2;
            let base,verbData;
            if(isBoss){
              const bossPool=BOSS_VERBS.filter(b=>!existing.has(b)&&VERB_MAP[b]);
              base=bossPool.length>0?bossPool[Math.floor(Math.random()*bossPool.length)]:available[Math.floor(Math.random()*available.length)];
              verbData=VERB_MAP[base];
              g.wordsSinceLastBoss=0;g.bossActive=true;
              audioRef.current?.playBossAppear();
            }else{
              base=available[Math.floor(Math.random()*available.length)];
              verbData=VERB_MAP[base];
            }
            const isIrr=!verbData.regular;
            const mode=isBoss?'destroy':pickMode(g.level);
            // Build word object based on challenge mode
            let display,answer,prompt;
            if(mode==='destroy'){
              display=base; answer=verbData.past;
              prompt=isIrr?'→ type past (irr.)':'→ type past (-ed)';
            }else if(mode==='reverse'){
              display=verbData.past; answer=base;
              prompt='→ type base form';
            }else if(mode==='sort'){
              display=base; answer=isIrr?'i':'r';
              prompt='press R (regular) or I (irregular)';
            }else{ // sentence
              display=verbData.sentence.replace('___','____');
              answer=verbData.past;
              prompt='→ fill the blank';
            }
            const wordColor=isBoss?'#ff6b6b':isIrr?'#fde68a':pal.word;
            const wordGlow=isBoss?'#ff4444':isIrr?'#fbbf24':pal.glow;
            const speedMult=isBoss?0.5:mode==='sentence'?0.6:1;
            g.words.push({
              id:g.idCounter++,base,past:verbData.past,regular:verbData.regular,
              sentence:verbData.sentence,mode,isBoss,
              display,answer,prompt,
              x:80+Math.random()*(canvas.width-160),y:-45,
              speed:cfg.speed*(0.78+Math.random()*0.44)*speedMult*(g.slowmoTimer>0?0.35:1),
              color:wordColor,glow:wordGlow,
              matched:0,exploding:false,opacity:1,wobble:Math.random()*Math.PI*2,
              size:isBoss?28:mode==='sentence'?14:20,
            });
          }
        }
      }
      spawnTimerRef.current=setTimeout(tick,LEVEL_CFG[(gameRef.current?.level??1)-1].spawnMs);
    };
    spawnTimerRef.current=setTimeout(tick,LEVEL_CFG[(gameRef.current?.level??1)-1].spawnMs);
  },[]);

  // ── Ship drawing helper ──
  function drawShip(ctx,sx,sy,size,color,glow,thrust){
    ctx.save();
    ctx.translate(sx,sy);
    // Thrust flame
    if(thrust){
      ctx.beginPath();
      ctx.moveTo(-size*0.3,size*0.4);
      ctx.lineTo(0,size*0.4+size*(0.3+Math.random()*0.4));
      ctx.lineTo(size*0.3,size*0.4);
      ctx.closePath();
      ctx.fillStyle=`rgba(255,${150+Math.random()*100},50,${0.5+Math.random()*0.3})`;
      ctx.fill();
    }
    // Body
    ctx.beginPath();
    ctx.moveTo(0,-size*0.55);
    ctx.lineTo(size*0.38,size*0.35);
    ctx.lineTo(size*0.15,size*0.42);
    ctx.lineTo(-size*0.15,size*0.42);
    ctx.lineTo(-size*0.38,size*0.35);
    ctx.closePath();
    ctx.fillStyle=color+'cc';
    ctx.shadowColor=glow;ctx.shadowBlur=18;
    ctx.fill();ctx.shadowBlur=0;
    // Cockpit
    ctx.beginPath();ctx.arc(0,0,size*0.12,0,Math.PI*2);
    ctx.fillStyle='rgba(255,255,255,0.8)';ctx.fill();
    // Wing accents
    ctx.strokeStyle=glow;ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(-size*0.35,size*0.3);ctx.lineTo(-size*0.1,-size*0.1);ctx.stroke();
    ctx.beginPath();ctx.moveTo(size*0.35,size*0.3);ctx.lineTo(size*0.1,-size*0.1);ctx.stroke();
    ctx.restore();
  }

  // ── Rounded rect helper ──
  function rrect(ctx,x,y,w,h,r){
    ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
    ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
    ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
  }

  const renderLoop=useCallback((ts)=>{
    const canvas=canvasRef.current,g=gameRef.current;
    if(!canvas||!g||!g.active)return;
    const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
    if(!g._lastTs)g._lastTs=ts;
    const dt=Math.min(ts-g._lastTs,50);g._lastTs=ts;
    const lv=g.level,pal=PALETTE[lv-1];
    const beatPhase=audioRef.current?.getBeatPhase()??0;
    const kickPulse=1-Math.min(beatPhase,1-beatPhase)*2;

    // Power-up timers
    if(g.slowmoTimer>0){g.slowmoTimer-=dt/16;if(g.slowmoTimer<=0)g.slowmoTimer=0;}
    if(g.empFlash>0)g.empFlash-=dt/16;
    if(g.shieldFlash>0)g.shieldFlash-=dt/16;

    // Ship smooth follow
    g.shipX+=(g.shipTargetX-g.shipX)*0.12*(dt/16);
    const shipPx=Math.max(30,Math.min(W-30,g.shipX*W));
    const shipY=H-55;

    let ox=0,oy=0;
    if(g.shake>0){ox=(Math.random()-0.5)*g.shake;oy=(Math.random()-0.5)*g.shake;g.shake=Math.max(0,g.shake-g.shake*0.14-0.25);}
    ctx.save();ctx.translate(ox,oy);

    // Background
    const bgGrad=ctx.createLinearGradient(0,0,0,H);
    bgGrad.addColorStop(0,pal.bg1);bgGrad.addColorStop(1,pal.bg2);
    ctx.fillStyle=bgGrad;ctx.fillRect(-20,-20,W+40,H+40);

    // Grid at higher levels
    if(lv>=3){
      const alpha=Math.min((lv-2)*0.07,0.18);
      const gc=lv>=4?'255,80,40':'60,255,120';
      ctx.strokeStyle=`rgba(${gc},${alpha})`;ctx.lineWidth=0.5;
      for(let x=0;x<W;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
      for(let y=0;y<H;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    }

    // Stars
    g.stars.forEach(star=>{
      star.phase+=0.02;
      star.y+=star.speed*(lv>=5?2.5:lv>=4?1.8:lv>=3?1.3:1)*(dt/16)*(g.slowmoTimer>0?0.3:1);
      if(star.y>H+5){star.y=-5;star.x=Math.random()*W;}
      ctx.beginPath();ctx.arc(star.x,star.y,star.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(255,255,255,${0.18+Math.sin(star.phase)*0.22})`;ctx.fill();
    });

    // Lightning at level 5
    if(lv>=5){
      if(Math.random()<0.032)g.lightning.push({x:Math.random()*W,alpha:0.9,color:Math.random()>0.5?'#f472b6':'#818cf8'});
      g.lightning=g.lightning.filter(l=>l.alpha>0.04);
      g.lightning.forEach(l=>{
        l.alpha*=0.78;
        ctx.strokeStyle=`${l.color}${Math.floor(l.alpha*180).toString(16).padStart(2,'0')}`;
        ctx.lineWidth=1.5;let cx=l.x,cy=0;ctx.beginPath();ctx.moveTo(cx,cy);
        while(cy<H){cx+=(Math.random()-0.5)*50;cy+=25;ctx.lineTo(cx,cy);}ctx.stroke();
      });
    }

    // Slowmo visual overlay
    if(g.slowmoTimer>0){
      ctx.fillStyle=`rgba(56,189,248,${0.03+Math.sin(ts*0.005)*0.015})`;
      ctx.fillRect(0,0,W,H);
    }

    // EMP flash
    if(g.empFlash>0){
      ctx.fillStyle=`rgba(192,132,252,${g.empFlash/20*0.3})`;
      ctx.fillRect(0,0,W,H);
    }

    // ── Draw falling words ──
    const inp=g.currentInput||'';
    const toRemove=[];
    const speedMod=g.slowmoTimer>0?0.35:1;

    g.words.forEach(w=>{
      if(w.exploding){w.opacity-=0.08*(dt/16);return;}
      w.y+=w.speed*speedMod*(dt/16);w.wobble+=0.012;
      const wx=lv>=4?Math.sin(w.wobble)*6:lv>=3?Math.sin(w.wobble)*2.5:0;

      // Match progress (only for typing modes)
      if(w.mode!=='sort'){
        let ml=0;
        for(let i=0;i<Math.min(inp.length,w.answer.length);i++){if(inp[i]===w.answer[i])ml++;else break;}
        w.matched=ml;
      }

      const inDanger=w.y>shipY-100;
      const pulse=inDanger?0.55+Math.abs(Math.sin(ts*0.009))*0.45:1;
      const fontSize=w.size||20;
      ctx.font=`bold ${fontSize}px 'Courier New',monospace`;
      const tw=ctx.measureText(w.display).width;
      const startX=w.x+wx-tw/2;

      // Boss glow ring
      if(w.isBoss){
        ctx.save();
        ctx.beginPath();ctx.arc(w.x+wx,w.y-2,tw*0.7,0,Math.PI*2);
        ctx.strokeStyle=`rgba(255,107,107,${0.15+Math.sin(ts*0.008)*0.1})`;
        ctx.lineWidth=2;ctx.stroke();
        ctx.fillStyle=`rgba(255,50,50,${0.04+Math.sin(ts*0.006)*0.02})`;ctx.fill();
        ctx.restore();
        // BOSS label
        ctx.font=`bold 8px 'Courier New',monospace`;
        ctx.fillStyle='rgba(255,107,107,0.6)';
        const bl=ctx.measureText('★ BOSS ★').width;
        ctx.fillText('★ BOSS ★',w.x+wx-bl/2,w.y-fontSize*0.8);
        ctx.font=`bold ${fontSize}px 'Courier New',monospace`;
      }

      // Mode badge
      const modeColors={destroy:'#7dd3fc',reverse:'#c084fc',sort:'#fde68a',sentence:'#4ade80'};
      const modeLabels={destroy:'DESTROY',reverse:'REVERSE',sort:'SORT',sentence:'FILL-IN'};
      if(!w.isBoss){
        ctx.font=`bold 7px 'Courier New',monospace`;
        const mLabel=modeLabels[w.mode];
        const mlW=ctx.measureText(mLabel).width;
        ctx.fillStyle=(modeColors[w.mode]||'#fff')+'70';
        ctx.fillText(mLabel,w.x+wx-mlW/2,w.y-fontSize*0.6);
        ctx.font=`bold ${fontSize}px 'Courier New',monospace`;
      }

      // Main word text
      ctx.shadowColor=inDanger?'#ff4444':w.glow;ctx.shadowBlur=inDanger?18:12;
      ctx.fillStyle=w.color+(Math.floor(w.opacity*pulse*200).toString(16).padStart(2,'0'));
      ctx.fillText(w.display,startX,w.y);

      // Prompt below
      ctx.font=`9px 'Courier New',monospace`;ctx.shadowBlur=0;
      if(w.prompt){
        const pw=ctx.measureText(w.prompt).width;
        ctx.fillStyle=w.color+(Math.floor(w.opacity*pulse*80).toString(16).padStart(2,'0'));
        ctx.fillText(w.prompt,w.x+wx-pw/2,w.y+fontSize*0.7);
      }

      // Typing progress for non-sort modes
      if(w.mode!=='sort'&&inp.length>0&&w.matched>0){
        ctx.font=`bold 13px 'Courier New',monospace`;
        ctx.shadowColor=w.glow;ctx.shadowBlur=12;
        const typedStr=inp.slice(0,w.matched);
        const typedW=ctx.measureText(typedStr).width;
        ctx.fillStyle=`rgba(255,255,255,${0.9*w.opacity})`;
        ctx.fillText(typedStr,w.x+wx-typedW/2,w.y+fontSize*0.7+14);
        ctx.shadowBlur=0;
      }
      ctx.shadowBlur=0;

      // Word hits bottom — miss!
      if(w.y>H-15){
        toRemove.push(w.id);g.lives-=1;g.shake=lv>=4?14:lv>=3?8:4;
        g.streak=0;g.combo=1;
        g.misses.push({base:w.base,past:w.past,regular:w.regular,mode:w.mode});
        if(w.regular)g.regTotal++;else g.irrTotal++;
        if(w.mode&&g.modeStats[w.mode])g.modeStats[w.mode].miss++;
        if(w.isBoss)g.bossActive=false;
        audioRef.current?.playMiss();
        setUi(u=>({...u,lives:g.lives,streak:0}));
        setGameStats(s=>({...s,misses:[...g.misses],regTotal:g.regTotal,irrTotal:g.irrTotal}));
        if(g.lives<=0){g.active=false;setScreen('gameover');}
      }
    });
    if(toRemove.length)g.words=g.words.filter(w=>!toRemove.includes(w.id)&&!(w.exploding&&w.opacity<=0));

    // ── Draw beams (ship → word laser) ──
    g.beams=g.beams.filter(b=>{
      b.life-=dt/16;if(b.life<=0)return false;
      const a=b.life/b.maxLife;
      ctx.save();ctx.globalAlpha=a;
      ctx.strokeStyle=b.color;ctx.lineWidth=2+a*3;ctx.shadowColor=b.color;ctx.shadowBlur=15;
      ctx.beginPath();ctx.moveTo(b.x1,b.y1);ctx.lineTo(b.x2,b.y2);ctx.stroke();
      // Thinner bright core
      ctx.strokeStyle='#fff';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(b.x1,b.y1);ctx.lineTo(b.x2,b.y2);ctx.stroke();
      ctx.restore();
      return true;
    });

    // ── Beat words ──
    g.beatWords=g.beatWords.filter(bw=>{
      bw.life-=(dt/16);bw.y-=0.6*(dt/16);
      if(bw.life<=0)return false;
      const lr=bw.life/bw.maxLife;
      const size=bw.startSize*(0.88+kickPulse*0.28)*lr;
      const alpha=Math.min(lr*2,1)*0.92;
      ctx.save();ctx.globalAlpha=alpha;
      ctx.font=`900 ${size}px 'Courier New',monospace`;ctx.textAlign='center';
      ctx.shadowColor=bw.color;ctx.shadowBlur=30+kickPulse*40;
      ctx.translate(bw.x,bw.y);ctx.scale(1+kickPulse*0.12,1+kickPulse*0.12);
      ctx.fillStyle=bw.color;ctx.fillText(bw.text,0,0);
      ctx.strokeStyle='rgba(255,255,255,0.28)';ctx.lineWidth=1.5;ctx.strokeText(bw.text,0,0);
      ctx.restore();ctx.textAlign='left';
      return true;
    });

    // ── Sentence bubbles ──
    g.sentenceBubbles=g.sentenceBubbles.filter(sb=>{
      sb.life-=(dt/16);sb.y-=0.35*(dt/16);
      if(sb.life<=0)return false;
      const lr=sb.life/sb.maxLife;
      const fadeAlpha=Math.min(lr*1.8,1)*0.9;
      ctx.save();ctx.globalAlpha=fadeAlpha;ctx.textAlign='left';
      ctx.font=`12px 'Courier New',monospace`;
      const tw=ctx.measureText(sb.text).width;
      const px=14,py=7;
      const rx=sb.x-tw/2-px,ry=sb.y-12-py,rw=tw+px*2,rh=20+py*2;
      ctx.fillStyle='rgba(0,0,0,0.6)';
      rrect(ctx,rx,ry,rw,rh,8);ctx.fill();
      ctx.strokeStyle=sb.color+'55';ctx.lineWidth=1;ctx.stroke();
      const idx=sb.text.indexOf(sb.verb);
      const sx2=sb.x-tw/2;
      if(idx>=0){
        const before=sb.text.slice(0,idx);
        const after=sb.text.slice(idx+sb.verb.length);
        const bw=ctx.measureText(before).width;
        const vw=ctx.measureText(sb.verb).width;
        ctx.fillStyle='rgba(255,255,255,0.55)';ctx.fillText(before,sx2,sb.y);
        ctx.fillStyle=sb.color;ctx.font=`bold 13px 'Courier New',monospace`;
        ctx.shadowColor=sb.color;ctx.shadowBlur=10;
        ctx.fillText(sb.verb,sx2+bw,sb.y);ctx.shadowBlur=0;
        ctx.font=`12px 'Courier New',monospace`;ctx.fillStyle='rgba(255,255,255,0.55)';
        ctx.fillText(after,sx2+bw+vw,sb.y);
      }else{
        ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillText(sb.text,sx2,sb.y);
      }
      ctx.restore();
      return true;
    });

    // ── Particles ──
    g.particles=g.particles.filter(p=>{
      p.x+=p.vx*(dt/16);p.y+=p.vy*(dt/16);p.vy+=0.10*(dt/16);p.life-=dt/16;p.opacity=p.life/p.maxLife;
      if(p.opacity<=0)return false;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r*p.opacity,0,Math.PI*2);
      ctx.fillStyle=p.color+Math.floor(p.opacity*220).toString(16).padStart(2,'0');
      ctx.shadowColor=p.color;ctx.shadowBlur=5;ctx.fill();ctx.shadowBlur=0;
      return p.life>0;
    });

    // ── Draw ship ──
    drawShip(ctx,shipPx,shipY,26,pal.ship,pal.glow,true);

    // Shield segments around ship
    const maxLives=5;
    for(let i=0;i<maxLives;i++){
      const angle=-Math.PI/2+((i-(maxLives-1)/2)*0.35);
      const sr=38;
      const sx2=shipPx+Math.cos(angle)*sr;
      const sy2=shipY+Math.sin(angle)*sr;
      ctx.beginPath();ctx.arc(sx2,sy2,3,0,Math.PI*2);
      if(i<g.lives){
        ctx.fillStyle=g.shieldFlash>0?'#4ade80':pal.ship;
        ctx.shadowColor=pal.glow;ctx.shadowBlur=8;
      }else{
        ctx.fillStyle='rgba(255,255,255,0.08)';ctx.shadowBlur=0;
      }
      ctx.fill();ctx.shadowBlur=0;
    }

    ctx.restore();
    rafRef.current=requestAnimationFrame(renderLoop);
  },[]);

  // ── Shared hit processing ──
  function processHit(g,hit,mode){
    hit.exploding=true;
    const lv=g.level;const canvas=canvasRef.current;
    const W=canvas?canvas.width:600;const H=canvas?canvas.height:500;
    // Streak & combo
    g.streak++;
    if(g.streak>g.bestStreak)g.bestStreak=g.streak;
    g.combo=Math.min(1+Math.floor(g.streak/3)*0.5,4);
    const basePts=(8+hit.answer.length*4+(hit.regular?0:5)+(hit.isBoss?20:0))*lv;
    const pts=Math.round(basePts*g.combo);
    g.score+=pts;
    // Stats
    g.hits.push({base:hit.base,past:hit.past,regular:hit.regular,mode});
    if(hit.regular){g.regCorrect++;g.regTotal++;}else{g.irrCorrect++;g.irrTotal++;}
    if(g.modeStats[mode])g.modeStats[mode].hit++;
    if(hit.isBoss)g.bossActive=false;
    setGameStats({hits:[...g.hits],misses:[...g.misses],regCorrect:g.regCorrect,regTotal:g.regTotal,irrCorrect:g.irrCorrect,irrTotal:g.irrTotal});
    // Beam from ship to word
    const shipPx=Math.max(30,Math.min(W-30,g.shipX*W));
    const shipSy=H-55;
    g.beams.push({x1:shipPx,y1:shipSy-15,x2:hit.x,y2:hit.y,color:hit.isBoss?'#ff6b6b':hit.regular?PALETTE[lv-1].word:'#fde68a',life:12,maxLife:12});
    audioRef.current?.playBeam();
    // Particles
    const pal=PALETTE[lv-1];
    const count=16+lv*5;
    for(let i=0;i<count;i++){
      const angle=(Math.PI*2*i)/count+Math.random()*0.4,spd=1.2+Math.random()*4;
      g.particles.push({x:hit.x,y:hit.y,vx:Math.cos(angle)*spd,vy:Math.sin(angle)*spd-2,r:1.5+Math.random()*2.5,color:hit.regular?pal.word:'#fde68a',life:30+Math.random()*22,maxLife:52,opacity:1});
    }
    if(lv>=3){
      g.shake=Math.max(g.shake,lv>=4?10:5);
      for(let i=0;i<10;i++){
        const a=Math.random()*Math.PI*2;
        g.particles.push({x:hit.x+(Math.random()-0.5)*20,y:hit.y+(Math.random()-0.5)*15,vx:Math.cos(a)*(0.5+Math.random()*1.5),vy:Math.sin(a)*(0.5+Math.random()*1.5)-0.8,r:0.7+Math.random()*1.2,color:'#ffffff',life:15+Math.random()*12,maxLife:28,opacity:1});
      }
    }
    // Beat word
    const cx=W/2+(Math.random()-0.5)*100;
    const cy=H*0.42+(Math.random()-0.5)*80;
    const bsz=lv>=4?68:lv>=3?58:lv>=2?50:44;
    const bwText=mode==='reverse'?hit.base.toUpperCase():hit.past.toUpperCase();
    g.beatWords.push({text:bwText,x:cx,y:cy,startSize:bsz,color:hit.regular?pal.word:'#fde68a',life:52,maxLife:52});
    // Sentence bubble
    if(hit.sentence){
      const sentenceText=hit.sentence.replace('___',hit.past);
      g.sentenceBubbles.push({text:sentenceText,verb:hit.past,x:W/2,y:H*0.55,color:hit.regular?pal.word:'#fde68a',life:90,maxLife:90});
    }
    audioRef.current?.playHit(lv,hit.regular);
    // Power-ups
    if(g.streak===3&&g.lastPowerStreak<3){g.slowmoTimer=POWER_UPS.SLOWMO.duration;g.lastPowerStreak=3;audioRef.current?.playSlowmo();setPowerFlash({type:'SLOWMO',label:POWER_UPS.SLOWMO.label,icon:POWER_UPS.SLOWMO.icon,color:POWER_UPS.SLOWMO.color});setTimeout(()=>setPowerFlash(null),1500);}
    if(g.streak===5&&g.lastPowerStreak<5){
      // EMP: destroy all words on screen
      g.lastPowerStreak=5;g.empFlash=20;audioRef.current?.playEMP();
      g.words.forEach(w=>{if(!w.exploding){w.exploding=true;
        for(let i=0;i<8;i++){const a2=Math.random()*Math.PI*2,spd2=2+Math.random()*3;g.particles.push({x:w.x,y:w.y,vx:Math.cos(a2)*spd2,vy:Math.sin(a2)*spd2,r:1+Math.random()*2,color:'#c084fc',life:20+Math.random()*15,maxLife:35,opacity:1});}
        g.score+=5*lv;
      }});
      setPowerFlash({type:'EMP',label:POWER_UPS.EMP.label,icon:POWER_UPS.EMP.icon,color:POWER_UPS.EMP.color});setTimeout(()=>setPowerFlash(null),1500);
    }
    if(g.streak===8&&g.lastPowerStreak<8){g.lives=Math.min(g.lives+1,5);g.lastPowerStreak=8;g.shieldFlash=30;audioRef.current?.playShield();setPowerFlash({type:'SHIELD',label:POWER_UPS.SHIELD.label,icon:POWER_UPS.SHIELD.icon,color:POWER_UPS.SHIELD.color});setTimeout(()=>setPowerFlash(null),1500);}
    // Level up check
    const newScore=g.score;
    const nextThreshold=LEVEL_CFG[lv-1].nextScore;
    const streakLabel=STREAK_LABELS[Math.min(g.streak,STREAK_LABELS.length-1)]||'';
    if(newScore>=nextThreshold&&lv<5){
      g.level++;g.shake=22;const newLv=g.level;
      audioRef.current?.setPadVolume(newLv);audioRef.current?.playBeat(newLv);audioRef.current?.playLevelUp();
      // Grammar tip interlude
      const tip=GRAMMAR_TIPS[Math.floor(Math.random()*GRAMMAR_TIPS.length)];
      setLevelFlash({name:LEVEL_CFG[newLv-1].name,tip});
      setTimeout(()=>setLevelFlash(null),3000);
      setUi(u=>({...u,score:newScore,level:newLv,lives:g.lives,streak:g.streak,bestStreak:g.bestStreak}));
    } else {setUi(u=>({...u,score:newScore,lives:g.lives,streak:g.streak,bestStreak:g.bestStreak}));}
    setLastHit({base:hit.base,past:hit.past,regular:hit.regular,pts,combo:g.combo,streakLabel,mode});
    setTimeout(()=>setLastHit(null),1600);
    return pts;
  }

  // ── Type input handler (destroy, reverse, sentence modes) ──
  const handleType=useCallback((e)=>{
    const val=e.target.value.toLowerCase().replace(/[^a-z]/g,'');
    setInputVal(val);
    const g=gameRef.current;if(!g||!g.active)return;
    g.currentInput=val;
    // Find matching word (non-sort modes only)
    const hit=g.words.find(w=>!w.exploding&&w.mode!=='sort'&&w.answer===val);
    if(!hit)return;
    processHit(g,hit,hit.mode);
    setInputVal('');g.currentInput='';
  },[]);

  // ── Sort key handler (R/I keys) ──
  const handleSortKey=useCallback((key)=>{
    const g=gameRef.current;if(!g||!g.active)return;
    // Find the lowest sort-mode word on screen
    const sortWords=g.words.filter(w=>!w.exploding&&w.mode==='sort').sort((a,b)=>b.y-a.y);
    if(sortWords.length===0)return;
    const target=sortWords[0];
    if(target.answer===key){
      // Correct classification
      processHit(g,target,'sort');
      audioRef.current?.playSort(true);
    }else{
      // Wrong classification
      target.exploding=true;
      g.lives-=1;g.shake=6;g.streak=0;g.combo=1;g.lastPowerStreak=0;
      g.misses.push({base:target.base,past:target.past,regular:target.regular,mode:'sort'});
      if(target.regular)g.regTotal++;else g.irrTotal++;
      g.modeStats.sort.miss++;
      audioRef.current?.playSort(false);
      setUi(u=>({...u,lives:g.lives,streak:0}));
      setGameStats(s=>({...s,misses:[...g.misses],regTotal:g.regTotal,irrTotal:g.irrTotal}));
      if(g.lives<=0){g.active=false;setScreen('gameover');}
    }
  },[]);

  // ── Ship mouse/touch tracking ──
  const handleMouseMove=useCallback((e)=>{
    const g=gameRef.current;if(!g)return;
    const canvas=canvasRef.current;if(!canvas)return;
    const rect=canvas.getBoundingClientRect();
    g.shipTargetX=(e.clientX-rect.left)/rect.width;
  },[]);

  const startGame=useCallback((startLv)=>{
    if(audioRef.current)audioRef.current.destroy();
    audioRef.current=createAudio();
    audioRef.current.setPadVolume(startLv);audioRef.current.playBeat(startLv);
    gameRef.current=makeGame(startLv);
    setUi({score:0,level:startLv,lives:5,startLevel:startLv,streak:0,bestStreak:0});
    setGameStats({hits:[],misses:[],regCorrect:0,regTotal:0,irrCorrect:0,irrTotal:0});
    setInputVal('');setLevelFlash(null);setLastHit(null);setSentenceFlash(null);setPowerFlash(null);setScreen('playing');
  },[]);

  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas)return;
    const resize=()=>{canvas.width=canvas.offsetWidth;canvas.height=canvas.offsetHeight;};
    resize();window.addEventListener('resize',resize);
    return()=>window.removeEventListener('resize',resize);
  },[]);

  useEffect(()=>{
    if(screen==='playing'){
      rafRef.current=requestAnimationFrame(renderLoop);scheduleSpawn();
      setTimeout(()=>inputRef.current?.focus(),100);
    }
    return()=>{if(rafRef.current)cancelAnimationFrame(rafRef.current);if(spawnTimerRef.current)clearTimeout(spawnTimerRef.current);};
  },[screen,renderLoop,scheduleSpawn]);

  // Keyboard handler for sort mode + ship arrows
  useEffect(()=>{
    const handler=(e)=>{
      if(screen!=='playing')return;
      const g=gameRef.current;if(!g||!g.active)return;
      const key=e.key.toLowerCase();
      if(key==='r'||key==='i'){
        // Check if there are sort words — if so, handle sort; otherwise let typing handle it
        const hasSortWords=g.words.some(w=>!w.exploding&&w.mode==='sort');
        if(hasSortWords){e.preventDefault();handleSortKey(key);return;}
      }
      // Arrow keys move ship
      if(key==='arrowleft'){g.shipTargetX=Math.max(0.05,g.shipTargetX-0.06);}
      if(key==='arrowright'){g.shipTargetX=Math.min(0.95,g.shipTargetX+0.06);}
    };
    window.addEventListener('keydown',handler);
    return()=>window.removeEventListener('keydown',handler);
  },[screen,handleSortKey]);

  useEffect(()=>()=>{if(audioRef.current)audioRef.current.destroy();},[]);

  const pal=PALETTE[ui.level-1];
  const lvCfg=LEVEL_CFG[ui.level-1];
  const prevThr=LEVEL_CFG[ui.level-2]?.nextScore||0;
  const pct=ui.level<5?Math.min(((ui.score-prevThr)/((lvCfg.nextScore||1)-prevThr))*100,100):100;

  return (
    <div style={{width:'100%',height:'100vh',background:'#06080f',position:'relative',overflow:'hidden',fontFamily:"'Courier New',monospace",userSelect:'none'}}>

      {/* ── MENU CANVAS (electric bg) ── */}
      <canvas ref={menuCanvasRef} style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:screen==='menu'?1:0,pointerEvents:screen==='menu'?'auto':'none'}}/>
      {/* ── GAME CANVAS ── */}
      <canvas ref={canvasRef} onMouseMove={handleMouseMove} onTouchMove={(e)=>{
        const g=gameRef.current;if(!g)return;const canvas=canvasRef.current;if(!canvas)return;
        const rect=canvas.getBoundingClientRect();const t=e.touches[0];
        g.shipTargetX=(t.clientX-rect.left)/rect.width;
      }} style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:screen==='playing'?1:0,pointerEvents:screen==='playing'?'auto':'none',cursor:'none'}}/>

      {/* ── HUD ── */}
      {screen==='playing'&&(
        <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',pointerEvents:'none'}}>
          <style>{`
            @keyframes streakPulse{0%,100%{opacity:0.8;transform:scale(1)}50%{opacity:1;transform:scale(1.05)}}
            @keyframes hitFadeUp{0%{opacity:0;transform:translateY(10px)}15%{opacity:1;transform:translateY(0)}80%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}
            @keyframes streakBounce{0%{transform:scale(0.5) translateY(5px);opacity:0}60%{transform:scale(1.15) translateY(-2px);opacity:1}100%{transform:scale(1) translateY(0);opacity:1}}
            @keyframes powerPop{0%{opacity:0;transform:scale(0.3)}30%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:scale(1.5) translateY(-30px)}}
          `}</style>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',padding:'12px 18px',background:'linear-gradient(to bottom,rgba(0,0,0,0.65),transparent)'}}>
            {/* Left: Score + Streak */}
            <div>
              <div style={{color:pal.word,fontSize:8,letterSpacing:4,opacity:0.5,marginBottom:2}}>SCORE</div>
              <div style={{color:'#fff',fontSize:26,fontWeight:900,lineHeight:1,textShadow:`0 0 20px ${pal.glow}`}}>{ui.score}</div>
              {ui.streak>=2&&(
                <div style={{marginTop:3,display:'flex',alignItems:'center',gap:5}}>
                  <span style={{color:'#fde68a',fontSize:9,letterSpacing:2,textShadow:'0 0 10px #fbbf24',animation:'streakPulse 0.6s ease infinite'}}>
                    {ui.streak} STREAK
                  </span>
                  {ui.streak>=3&&<span style={{color:'#ff6b6b',fontSize:8,fontWeight:900}}>
                    x{(Math.min(1+Math.floor(ui.streak/3)*0.5,4)).toFixed(1)}
                  </span>}
                </div>
              )}
              {/* Power-up progress */}
              <div style={{marginTop:4,display:'flex',gap:6}}>
                {[{s:3,p:POWER_UPS.SLOWMO},{s:5,p:POWER_UPS.EMP},{s:8,p:POWER_UPS.SHIELD}].map((pu,i)=>(
                  <div key={i} style={{
                    fontSize:7,letterSpacing:1,padding:'2px 5px',borderRadius:3,
                    background:ui.streak>=pu.s?pu.p.color+'20':'rgba(255,255,255,0.03)',
                    border:`1px solid ${ui.streak>=pu.s?pu.p.color+'60':'rgba(255,255,255,0.06)'}`,
                    color:ui.streak>=pu.s?pu.p.color:'rgba(255,255,255,0.15)',
                    transition:'all 0.3s',
                  }}>
                    {pu.p.icon} {pu.s}
                  </div>
                ))}
              </div>
            </div>
            {/* Center: Level + modes */}
            <div style={{textAlign:'center'}}>
              <div style={{color:pal.word,fontSize:8,letterSpacing:4,opacity:0.5,marginBottom:2}}>LEVEL {ui.level}</div>
              <div style={{color:pal.word,fontSize:15,letterSpacing:3,textShadow:`0 0 14px ${pal.glow}`}}>{lvCfg.name}</div>
              <div style={{width:100,height:3,background:'rgba(255,255,255,0.08)',borderRadius:2,marginTop:4,overflow:'hidden'}}>
                <div style={{width:`${pct}%`,height:'100%',background:pal.word,borderRadius:2,boxShadow:`0 0 8px ${pal.glow}`,transition:'width 0.4s ease'}}/>
              </div>
              {/* Active modes */}
              <div style={{display:'flex',gap:4,justifyContent:'center',marginTop:5}}>
                {MODE_UNLOCK[ui.level].map(m=>(
                  <span key={m} style={{fontSize:6,letterSpacing:1,padding:'1px 4px',borderRadius:2,
                    background:({destroy:'#7dd3fc',reverse:'#c084fc',sort:'#fde68a',sentence:'#4ade80'})[m]+'15',
                    color:({destroy:'#7dd3fc',reverse:'#c084fc',sort:'#fde68a',sentence:'#4ade80'})[m]+'99',
                    border:`1px solid ${({destroy:'#7dd3fc',reverse:'#c084fc',sort:'#fde68a',sentence:'#4ade80'})[m]}25`,
                  }}>{m.toUpperCase()}</span>
                ))}
              </div>
            </div>
            {/* Right: Shield/Lives */}
            <div style={{textAlign:'right'}}>
              <div style={{color:pal.word,fontSize:8,letterSpacing:4,opacity:0.5,marginBottom:2}}>SHIELD</div>
              <div style={{fontSize:16}}>
                {'♥'.repeat(ui.lives).split('').map((h,i)=><span key={i} style={{color:'#ff6b6b',textShadow:'0 0 10px #ff4444',marginLeft:i>0?2:0}}>{h}</span>)}
                {'♡'.repeat(Math.max(0,5-ui.lives)).split('').map((h,i)=><span key={`e${i}`} style={{color:'#2a2a2a',marginLeft:2}}>{h}</span>)}
              </div>
              <div style={{fontSize:7,color:'rgba(255,255,255,0.2)',letterSpacing:2,marginTop:3}}>
                MOVE: MOUSE / ARROWS
              </div>
            </div>
          </div>

          {/* Hit feedback */}
          {lastHit&&(
            <div key={lastHit.pts+'-'+Date.now()} style={{position:'absolute',left:18,bottom:100,animation:'hitFadeUp 1.6s ease forwards'}}>
              <div>
                <span style={{color:lastHit.regular?pal.word:'#fde68a',fontSize:11,letterSpacing:2,textShadow:`0 0 12px ${lastHit.regular?pal.glow:'#fbbf24'}`}}>
                  {lastHit.base} → {lastHit.past}
                </span>
                <span style={{color:'#ffffff40',fontSize:8,marginLeft:6}}>{lastHit.mode}</span>
                <span style={{color:'#4ade80',fontSize:10,marginLeft:6,fontWeight:900}}>+{lastHit.pts}</span>
                {lastHit.combo>1&&<span style={{color:'#fde68a',fontSize:8,marginLeft:3}}>x{lastHit.combo.toFixed(1)}</span>}
              </div>
              {lastHit.streakLabel&&(
                <div style={{color:'#fde68a',fontSize:13,fontWeight:900,letterSpacing:3,marginTop:2,textShadow:'0 0 16px #fbbf24',animation:'streakBounce 0.4s ease'}}>
                  {lastHit.streakLabel}
                </div>
              )}
            </div>
          )}

          {/* Legend */}
          <div style={{position:'absolute',right:16,bottom:100,textAlign:'right'}}>
            <div style={{fontSize:7,letterSpacing:1,color:pal.word+'55',marginBottom:2}}><span style={{color:pal.word+'77'}}>■</span> regular → +ed</div>
            <div style={{fontSize:7,letterSpacing:1,color:'#fde68a77',marginBottom:2}}><span style={{color:'#fde68a88'}}>■</span> irregular → memorize</div>
            <div style={{fontSize:7,letterSpacing:1,color:'#ff6b6b66'}}><span style={{color:'#ff6b6b77'}}>★</span> boss → 3x pts</div>
          </div>

          {/* Input bar at bottom */}
          <div style={{flex:1}}/>
          <div style={{padding:'0 0 18px',display:'flex',justifyContent:'center',pointerEvents:'all',background:'linear-gradient(to top,rgba(0,0,0,0.55),transparent)'}}>
            <div style={{width:'88%',maxWidth:420,background:'rgba(255,255,255,0.04)',border:`1.5px solid ${pal.word}50`,borderRadius:6,padding:'9px 16px',display:'flex',alignItems:'center',gap:10,boxShadow:`0 0 22px ${pal.glow}28`}}>
              <span style={{color:pal.word,opacity:0.45,fontSize:13}}>▸</span>
              <input ref={inputRef} value={inputVal} onChange={handleType}
                onKeyDown={e=>{if(e.key==='Escape'){setInputVal('');if(gameRef.current)gameRef.current.currentInput='';}}}
                style={{background:'transparent',border:'none',outline:'none',color:'#fff',fontSize:17,width:'100%',letterSpacing:2,caretColor:pal.word,fontFamily:"'Courier New',monospace"}}
                placeholder="type the answer…"
                autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="none"
              />
              <span style={{color:'rgba(255,255,255,0.12)',fontSize:8,letterSpacing:1,whiteSpace:'nowrap'}}>ESC clear</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Power-up activation flash ── */}
      {powerFlash&&(
        <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none',zIndex:12,animation:'powerPop 1.5s ease forwards'}}>
          <div style={{textAlign:'center'}}>
            <div style={{fontSize:48}}>{powerFlash.icon}</div>
            <div style={{color:powerFlash.color,fontSize:24,fontWeight:900,letterSpacing:6,textShadow:`0 0 40px ${powerFlash.color}`,marginTop:4}}>{powerFlash.label}</div>
          </div>
        </div>
      )}

      {/* ── Level up flash with grammar tip ── */}
      {levelFlash&&(
        <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none',zIndex:10,animation:'fadeInOut 3s ease forwards'}}>
          <style>{`@keyframes fadeInOut{0%{opacity:0;transform:scale(0.7)}15%{opacity:1;transform:scale(1.05)}75%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.1)}}`}</style>
          <div style={{textAlign:'center',maxWidth:380}}>
            <div style={{color:'#fff',fontSize:11,letterSpacing:8,opacity:0.6,marginBottom:6}}>LEVEL UP</div>
            <div style={{color:pal.word,fontSize:48,fontWeight:900,letterSpacing:4,textShadow:`0 0 60px ${pal.glow},0 0 120px ${pal.glow}50`}}>{levelFlash.name}</div>
            {levelFlash.tip&&(
              <div style={{marginTop:16,background:'rgba(0,0,0,0.6)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,padding:'12px 18px',textAlign:'left'}}>
                <div style={{color:'#fde68a',fontSize:9,letterSpacing:4,marginBottom:6}}>DID YOU KNOW?</div>
                <div style={{color:'#fde68a',fontSize:10,fontWeight:700,marginBottom:4}}>{levelFlash.tip.title}</div>
                {levelFlash.tip.tip.split('\n').map((line,i)=>(
                  <div key={i} style={{color:'rgba(255,255,255,0.6)',fontSize:11,lineHeight:1.6}}>{line}</div>
                ))}
              </div>
            )}
            {/* New modes unlocked */}
            {ui.level>=2&&ui.level<=4&&(
              <div style={{marginTop:10,color:'rgba(255,255,255,0.4)',fontSize:9,letterSpacing:3}}>
                NEW MODE: <span style={{color:({2:'#c084fc',3:'#fde68a',4:'#4ade80'})[ui.level],fontWeight:700}}>
                  {({2:'REVERSE',3:'SORT',4:'FILL-IN'})[ui.level]}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          ── ELECTRIC MENU ──
      ══════════════════════════════════════════ */}
      {screen==='menu'&&(
        <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:0}}>
          <style>{`
            @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
            @keyframes fadeUp2{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
            @keyframes chargeFlicker{0%,100%{opacity:1}92%{opacity:1}93%{opacity:0.3}94%{opacity:1}96%{opacity:0.6}97%{opacity:1}}
            @keyframes pulseRing{0%{transform:scale(0.96);opacity:0.6}50%{transform:scale(1.02);opacity:1}100%{transform:scale(0.96);opacity:0.6}}
            @keyframes arcLine{0%{stroke-dashoffset:1000}100%{stroke-dashoffset:0}}
            @keyframes elUnderline{0%,100%{opacity:0.6;transform:scaleX(0.82)}50%{opacity:1;transform:scaleX(1)}}
            @keyframes sparkPop{0%{transform:translate(-50%,-50%) scale(0);opacity:1}100%{transform:translate(-50%,-50%) scale(3.5);opacity:0}}
            .lvbtn2{transition:all 0.16s!important;}
            .lvbtn2:hover{transform:scale(1.07) translateY(-2px)!important;}
          `}</style>

          {/* ── HEADER SECTION ── */}
          <div style={{position:'relative',textAlign:'center',marginBottom:18,animation:'fadeUp 0.5s ease both'}}>

            {/* Badge */}
            <div style={{display:'inline-flex',alignItems:'center',gap:8,marginBottom:14,
              background:'rgba(255,228,77,0.08)',border:'1px solid rgba(255,228,77,0.25)',
              borderRadius:20,padding:'5px 14px',
            }}>
              <span style={{color:'#ffe44d',fontSize:9,letterSpacing:4}}>⚡ A2 ENGLISH</span>
              <span style={{color:'rgba(255,255,255,0.2)',fontSize:8}}>·</span>
              <span style={{color:'rgba(255,255,255,0.35)',fontSize:9,letterSpacing:3}}>PAST TENSE</span>
            </div>

            {/* Title */}
            <GlitchTitle />

            {/* Subtitle */}
            <div style={{marginTop:18,color:'rgba(255,255,255,0.3)',fontSize:11,letterSpacing:4,
              animation:'chargeFlicker 4s ease-in-out infinite'}}>
              PILOT YOUR SHIP · DESTROY VERB ASTEROIDS
            </div>

            {/* Verb type legend */}
            <div style={{display:'flex',justifyContent:'center',gap:20,marginTop:14}}>
              <div style={{display:'flex',alignItems:'center',gap:6,
                background:'rgba(125,211,252,0.08)',border:'1px solid rgba(125,211,252,0.2)',
                borderRadius:4,padding:'4px 10px'}}>
                <div style={{width:6,height:6,borderRadius:'50%',background:'#7dd3fc',boxShadow:'0 0 8px #38bdf8'}}/>
                <span style={{color:'#7dd3fc',fontSize:9,letterSpacing:2}}>REGULAR → +ed</span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:6,
                background:'rgba(253,230,138,0.08)',border:'1px solid rgba(253,230,138,0.2)',
                borderRadius:4,padding:'4px 10px'}}>
                <div style={{width:6,height:6,borderRadius:'50%',background:'#fde68a',boxShadow:'0 0 8px #fbbf24'}}/>
                <span style={{color:'#fde68a',fontSize:9,letterSpacing:2}}>IRREGULAR → memorize!</span>
              </div>
            </div>
          </div>

          {/* ── LEVEL SELECTOR ── */}
          <div style={{position:'relative',textAlign:'center',marginBottom:22,animation:'fadeUp 0.7s ease both',animationDelay:'0.1s',opacity:0,animationFillMode:'forwards'}}>
            <div style={{color:'rgba(255,255,255,0.2)',fontSize:8,letterSpacing:6,marginBottom:12}}>
              SELECT STARTING LEVEL
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>
              {LEVEL_CFG.map((l,i)=>{
                const p=PALETTE[i],sel=selectedStart===i+1;
                return(
                  <button key={i} className="lvbtn2" onClick={()=>setSelectedStart(i+1)} style={{
                    position:'relative',
                    background:sel?`linear-gradient(135deg,${p.word}18,${p.glow}10)`:'rgba(255,255,255,0.025)',
                    border:`1.5px solid ${sel?p.word:p.word+'25'}`,
                    color:sel?p.word:p.word+'55',
                    padding:'11px 15px',borderRadius:6,minWidth:80,
                    fontFamily:"'Courier New',monospace",
                    boxShadow:sel?`0 0 22px ${p.glow}35, inset 0 1px 0 ${p.word}20`:'none',
                    overflow:'hidden',
                  }}>
                    {/* Selected corner accent */}
                    {sel&&<>
                      <div style={{position:'absolute',top:0,left:0,width:10,height:2,background:p.word,boxShadow:`0 0 6px ${p.glow}`}}/>
                      <div style={{position:'absolute',top:0,left:0,width:2,height:10,background:p.word,boxShadow:`0 0 6px ${p.glow}`}}/>
                      <div style={{position:'absolute',bottom:0,right:0,width:10,height:2,background:p.word,boxShadow:`0 0 6px ${p.glow}`}}/>
                      <div style={{position:'absolute',bottom:0,right:0,width:2,height:10,background:p.word,boxShadow:`0 0 6px ${p.glow}`}}/>
                    </>}
                    <div style={{fontSize:22,fontWeight:900,marginBottom:2,lineHeight:1}}>{i+1}</div>
                    <div style={{fontSize:8,letterSpacing:2,marginBottom:5}}>{l.name}</div>
                    <div style={{fontSize:7,opacity:sel?0.7:0.4,lineHeight:1.6}}>{l.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── START BUTTON ── */}
          <div style={{animation:'fadeUp 0.9s ease both',animationDelay:'0.2s',opacity:0,animationFillMode:'forwards',display:'flex',flexDirection:'column',alignItems:'center',gap:8}}>
            <BoltButton
              onClick={()=>startGame(selectedStart)}
              color='#ffe44d'
              glow='#fbbf24'
            >
              ⚡  PLAY FROM LV {selectedStart}
            </BoltButton>
            <div style={{color:'rgba(255,255,255,0.15)',fontSize:8,letterSpacing:3}}>
              AUTO-SCALES AFTER EACH LEVEL
            </div>
          </div>

          {/* ── BOTTOM VERB MARQUEE ── */}
          <div style={{
            position:'absolute',bottom:0,left:0,right:0,
            padding:'10px 0',
            borderTop:'1px solid rgba(255,255,255,0.05)',
            background:'rgba(0,0,0,0.5)',
            overflow:'hidden',
            display:'flex',gap:0,
          }}>
            <div style={{display:'flex',gap:32,animation:'marquee 22s linear infinite',whiteSpace:'nowrap',willChange:'transform'}}>
              <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
              {[...VERB_PAIRS,...VERB_PAIRS].map((v,i)=>(
                <span key={i} style={{
                  fontSize:10,letterSpacing:2,
                  color:v.regular?'rgba(125,211,252,0.35)':'rgba(253,230,138,0.35)',
                }}>
                  {v.base} → {v.past}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── GAME OVER with VERB REVIEW ── */}
      {screen==='gameover'&&(
        <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',background:'rgba(0,0,0,0.88)',backdropFilter:'blur(10px)',overflowY:'auto',padding:'30px 20px'}}>
          <style>{`@keyframes goFadeIn{from{opacity:0;transform:translateY(15px)}to{opacity:1;transform:translateY(0)}}`}</style>

          {/* Title */}
          <div style={{textAlign:'center',marginBottom:18,animation:'goFadeIn 0.5s ease both'}}>
            <div style={{color:'#ff6b6b',fontSize:'clamp(28px,5vw,44px)',fontWeight:900,letterSpacing:4,textShadow:'0 0 50px #ff6b6b80'}}>GAME OVER</div>
          </div>

          {/* Stats row */}
          <div style={{display:'flex',gap:20,textAlign:'center',flexWrap:'wrap',justifyContent:'center',marginBottom:18,animation:'goFadeIn 0.6s ease both',animationDelay:'0.1s',opacity:0,animationFillMode:'forwards'}}>
            <div style={{minWidth:70}}>
              <div style={{color:'rgba(125,211,252,0.5)',fontSize:8,letterSpacing:3}}>SCORE</div>
              <div style={{color:'#fff',fontSize:30,fontWeight:900,textShadow:'0 0 20px #7dd3fc'}}>{ui.score}</div>
            </div>
            <div style={{minWidth:70}}>
              <div style={{color:'rgba(125,211,252,0.5)',fontSize:8,letterSpacing:3}}>LEVEL</div>
              <div style={{color:PALETTE[ui.level-1].word,fontSize:30,fontWeight:900,textShadow:`0 0 20px ${PALETTE[ui.level-1].glow}`}}>LV {ui.level}</div>
            </div>
            <div style={{minWidth:70}}>
              <div style={{color:'rgba(253,230,138,0.5)',fontSize:8,letterSpacing:3}}>BEST STREAK</div>
              <div style={{color:'#fde68a',fontSize:30,fontWeight:900,textShadow:'0 0 20px #fbbf24'}}>{ui.bestStreak}</div>
            </div>
          </div>

          {/* Accuracy bars */}
          <div style={{display:'flex',gap:16,marginBottom:20,animation:'goFadeIn 0.7s ease both',animationDelay:'0.2s',opacity:0,animationFillMode:'forwards',flexWrap:'wrap',justifyContent:'center'}}>
            <div style={{background:'rgba(125,211,252,0.06)',border:'1px solid rgba(125,211,252,0.15)',borderRadius:8,padding:'10px 18px',minWidth:140,textAlign:'center'}}>
              <div style={{color:'#7dd3fc',fontSize:8,letterSpacing:3,marginBottom:6}}>REGULAR VERBS</div>
              <div style={{color:'#fff',fontSize:22,fontWeight:900}}>{gameStats.regCorrect}/{gameStats.regTotal}</div>
              <div style={{width:'100%',height:3,background:'rgba(255,255,255,0.08)',borderRadius:2,marginTop:6,overflow:'hidden'}}>
                <div style={{width:`${gameStats.regTotal>0?Math.round(gameStats.regCorrect/gameStats.regTotal*100):0}%`,height:'100%',background:'#7dd3fc',borderRadius:2,boxShadow:'0 0 8px #38bdf8',transition:'width 0.6s ease'}}/>
              </div>
              <div style={{color:'rgba(255,255,255,0.3)',fontSize:9,marginTop:4}}>{gameStats.regTotal>0?Math.round(gameStats.regCorrect/gameStats.regTotal*100):0}% correct</div>
            </div>
            <div style={{background:'rgba(253,230,138,0.06)',border:'1px solid rgba(253,230,138,0.15)',borderRadius:8,padding:'10px 18px',minWidth:140,textAlign:'center'}}>
              <div style={{color:'#fde68a',fontSize:8,letterSpacing:3,marginBottom:6}}>IRREGULAR VERBS</div>
              <div style={{color:'#fff',fontSize:22,fontWeight:900}}>{gameStats.irrCorrect}/{gameStats.irrTotal}</div>
              <div style={{width:'100%',height:3,background:'rgba(255,255,255,0.08)',borderRadius:2,marginTop:6,overflow:'hidden'}}>
                <div style={{width:`${gameStats.irrTotal>0?Math.round(gameStats.irrCorrect/gameStats.irrTotal*100):0}%`,height:'100%',background:'#fde68a',borderRadius:2,boxShadow:'0 0 8px #fbbf24',transition:'width 0.6s ease'}}/>
              </div>
              <div style={{color:'rgba(255,255,255,0.3)',fontSize:9,marginTop:4}}>{gameStats.irrTotal>0?Math.round(gameStats.irrCorrect/gameStats.irrTotal*100):0}% correct</div>
            </div>
          </div>

          {/* Verb Review */}
          <div style={{width:'100%',maxWidth:520,animation:'goFadeIn 0.8s ease both',animationDelay:'0.3s',opacity:0,animationFillMode:'forwards'}}>
            {/* Missed verbs — study these! */}
            {gameStats.misses.length>0&&(
              <div style={{marginBottom:14}}>
                <div style={{color:'#ff6b6b',fontSize:9,letterSpacing:4,marginBottom:8,textAlign:'center'}}>❌ STUDY THESE — YOU MISSED THEM</div>
                <div style={{display:'flex',flexWrap:'wrap',gap:6,justifyContent:'center'}}>
                  {[...new Map(gameStats.misses.map(m=>[m.base,m])).values()].map((m,i)=>(
                    <div key={i} style={{
                      background:'rgba(255,107,107,0.08)',border:'1px solid rgba(255,107,107,0.25)',
                      borderRadius:6,padding:'6px 12px',textAlign:'center',
                    }}>
                      <div style={{color:m.regular?'#7dd3fc':'#fde68a',fontSize:12,fontWeight:700}}>{m.base}</div>
                      <div style={{color:'#ff6b6b',fontSize:11,fontWeight:900}}>→ {m.past}</div>
                      <div style={{color:'rgba(255,255,255,0.25)',fontSize:7,letterSpacing:1,marginTop:2}}>{m.regular?'REGULAR':'IRREGULAR'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Correct verbs */}
            {gameStats.hits.length>0&&(
              <div style={{marginBottom:14}}>
                <div style={{color:'#4ade80',fontSize:9,letterSpacing:4,marginBottom:8,textAlign:'center'}}>✓ WELL DONE — YOU GOT THESE RIGHT</div>
                <div style={{display:'flex',flexWrap:'wrap',gap:4,justifyContent:'center'}}>
                  {[...new Map(gameStats.hits.map(h=>[h.base,h])).values()].map((h,i)=>(
                    <div key={i} style={{
                      background:'rgba(74,222,128,0.05)',border:'1px solid rgba(74,222,128,0.12)',
                      borderRadius:4,padding:'4px 8px',textAlign:'center',
                    }}>
                      <span style={{color:h.regular?'#7dd3fc':'#fde68a',fontSize:10}}>{h.base}</span>
                      <span style={{color:'rgba(255,255,255,0.2)',fontSize:10,margin:'0 4px'}}>→</span>
                      <span style={{color:'#4ade80',fontSize:10,fontWeight:700}}>{h.past}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div style={{display:'flex',gap:10,marginTop:12,animation:'goFadeIn 0.9s ease both',animationDelay:'0.4s',opacity:0,animationFillMode:'forwards'}}>
            <BoltButton onClick={()=>startGame(ui.startLevel)} color='#ffe44d' glow='#fbbf24'>
              ↺  RETRY LV {ui.startLevel}
            </BoltButton>
            <button onClick={()=>setScreen('menu')} style={{background:'transparent',border:'1.5px solid rgba(255,255,255,0.15)',color:'rgba(255,255,255,0.35)',fontSize:11,letterSpacing:4,padding:'12px 28px',cursor:'pointer',borderRadius:4,fontFamily:"'Courier New',monospace",transition:'all 0.2s'}}
              onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,0.06)';e.currentTarget.style.color='#fff';}}
              onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='rgba(255,255,255,0.35)';}}>
              ← MENU
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
