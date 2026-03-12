// ══════════════════════════════════════════════════════════════════════════════
// ── Constants — verb data, palettes, level config, device config ────────────
// ══════════════════════════════════════════════════════════════════════════════

export const VERB_PAIRS = [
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

// LEVEL_POOLS — arrays of base verb strings (NOT objects)
export const LEVEL_POOLS = [
  ['play','walk','cook','call','go','come','eat','see','do'],
  ['talk','watch','live','help','clean','run','get','give','make','take','find','say'],
  ['work','dance','study','visit','start','open','close','know','think','feel','sleep','buy','bring','leave'],
  ['try','carry','stop','plan','arrive','move','use','answer','listen','write','speak','drive','fly','meet','read'],
  VERB_PAIRS.map(v => v.base),
];

export const VERB_MAP = Object.fromEntries(VERB_PAIRS.map(v => [v.base, v]));

export const BOSS_VERBS = ['think','buy','bring','drink','swim','drive','fly','write','speak','stand'];

export const CHALLENGE_MODES = ['destroy','reverse','sort','sentence'];

export const MODE_UNLOCK = {
  1: ['destroy'],
  2: ['destroy','reverse'],
  3: ['destroy','reverse','sort'],
  4: ['destroy','reverse','sort','sentence'],
  5: ['destroy','reverse','sort','sentence'],
};

export const MODE_WEIGHTS = {
  1: { destroy:1 },
  2: { destroy:3, reverse:1 },
  3: { destroy:3, reverse:2, sort:1 },
  4: { destroy:2, reverse:2, sort:1, sentence:1 },
  5: { destroy:2, reverse:2, sort:2, sentence:2 },
};

export const GRAMMAR_TIPS = [
  { title:'REGULAR VERBS', tip:'Most regular verbs: just add -ed\nplay → played, walk → walked' },
  { title:'SPELLING RULE', tip:'Verb ends in -e? Just add -d\nlive → lived, dance → danced' },
  { title:'DOUBLING RULE', tip:'Short verb + consonant? Double it + -ed\nstop → stopped, plan → planned' },
  { title:'-Y RULE', tip:'Verb ends in consonant + y? Change y → ied\nstudy → studied, try → tried' },
  { title:'IRREGULAR VERBS', tip:'No rules — you must memorize them!\ngo → went, see → saw, eat → ate' },
  { title:'COMMON PATTERNS', tip:'Some irregulars follow patterns:\ndrink → drank, swim → swam, sing → sang' },
  { title:'TRICKY ONES', tip:'Some past tenses sound different:\nbuy → bought, think → thought, bring → brought' },
  { title:'SAME FORM', tip:'A few verbs don\'t change at all!\nread → read, put → put, cut → cut' },
];

export const POWER_UPS = {
  SLOWMO: { streak:3, duration:8000, label:'SLOW-MO', color:'#38bdf8', icon:'⏳' },
  EMP:    { streak:5, duration:1,    label:'EMP BLAST', color:'#c084fc', icon:'💥' },
  SHIELD: { streak:8, duration:1,    label:'SHIELD +1', color:'#4ade80', icon:'🛡️' },
};

export const LEVEL_CFG = [
  { speed:0.09, spawnMs:5500, maxWords:2, nextScore:120,      name:'CALM',   desc:'classic mode · gentle pace'       },
  { speed:0.16, spawnMs:4200, maxWords:3, nextScore:320,      name:'RISING', desc:'reverse mode unlocks'             },
  { speed:0.26, spawnMs:3200, maxWords:4, nextScore:650,      name:'SURGE',  desc:'sort mode · identify verb types'  },
  { speed:0.42, spawnMs:2200, maxWords:5, nextScore:1200,     name:'FRENZY', desc:'sentence mode · full arsenal'     },
  { speed:0.62, spawnMs:1400, maxWords:7, nextScore:Infinity, name:'CHAOS',  desc:'all modes · maximum speed'        },
];

export const STREAK_LABELS = ['','','NICE!','GREAT!','AMAZING!','ON FIRE!','UNSTOPPABLE!','LEGENDARY!'];

export const PALETTE = [
  { word:'#7dd3fc', glow:'#38bdf8', bg1:'#02080f', bg2:'#04101e', ship:'#38bdf8' },
  { word:'#c084fc', glow:'#a855f7', bg1:'#060212', bg2:'#0b0318', ship:'#a855f7' },
  { word:'#4ade80', glow:'#22c55e', bg1:'#020d05', bg2:'#031408', ship:'#22c55e' },
  { word:'#fb923c', glow:'#f97316', bg1:'#0f0400', bg2:'#180600', ship:'#f97316' },
  { word:'#f472b6', glow:'#ec4899', bg1:'#120007', bg2:'#1c000c', ship:'#ec4899' },
];

export const BOSS_TRIGGER_EVERY = 8;

// ── Device-adaptive config ──
export function getDeviceConfig(isMobile, isLowEnd) {
  return {
    isMobile,
    isLowEnd,
    // Asteroids
    asteroidRadiusBase:   isMobile ? 40  : 28,
    asteroidRadiusByChar: isMobile ? 3.5 : 3.2,
    // Typography
    fontSizeVerb:    isMobile ? 14 : 17,
    fontSizePrompt:  isMobile ? 7  : 9,
    fontSizeHUD:     isMobile ? 11 : 13,
    // Gameplay
    maxWordsFactor:  isMobile ? 0.7 : 1.0,
    speedFactor:     isMobile ? 0.8 : 1.0,
    // Particles
    maxParticles:    isLowEnd ? 60  : isMobile ? 100 : 150,
    dotBurstCount:   isLowEnd ? 12  : isMobile ? 20  : 30,
    // Boss
    tentacleSegments: isLowEnd ? 4 : 6,
    tentacleCount:    (lv) => (isLowEnd ? 3 + lv : 5 + lv),
    // Glow
    shadowBlurMax:    isLowEnd ? 12 : 28,
    shadowBlurBoss:   isLowEnd ? 18 : 46,
    shadowBlurShip:   isLowEnd ? 10 : 18,
    // Parallax
    starsFarCount:   isLowEnd ? 60  : isMobile ? 80  : 120,
    starsMidCount:   isLowEnd ? 30  : isMobile ? 45  : 60,
  };
}
