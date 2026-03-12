// Verb data and game constants

export const VERB_PAIRS = [
  {base:'play',past:'played',regular:true,sentence:'I ___ football every weekend.'},
  {base:'work',past:'worked',regular:true,sentence:'She ___ hard on the project.'},
  {base:'study',past:'studied',regular:true,sentence:'We ___ for the exam last night.'},
  {base:'visit',past:'visited',regular:true,sentence:'They ___ the museum yesterday.'},
  {base:'watch',past:'watched',regular:true,sentence:'He ___ a movie on Sunday.'},
  {base:'cook',past:'cooked',regular:true,sentence:'I ___ dinner for my family.'},
  {base:'clean',past:'cleaned',regular:true,sentence:'She ___ her room this morning.'},
  {base:'walk',past:'walked',regular:true,sentence:'We ___ in the park after school.'},
  {base:'talk',past:'talked',regular:true,sentence:'They ___ on the phone for hours.'},
  {base:'listen',past:'listened',regular:true,sentence:'I ___ to music on the bus.'},
  {base:'open',past:'opened',regular:true,sentence:'He ___ the door carefully.'},
  {base:'close',past:'closed',regular:true,sentence:'She ___ the window when it got cold.'},
  {base:'start',past:'started',regular:true,sentence:'We ___ the meeting at 9 AM.'},
  {base:'finish',past:'finished',regular:true,sentence:'They ___ the homework late.'},
  {base:'help',past:'helped',regular:true,sentence:'I ___ my mom with the groceries.'},
  {base:'ask',past:'asked',regular:true,sentence:'She ___ the teacher a question.'},
  {base:'answer',past:'answered',regular:true,sentence:'He ___ the email immediately.'},
  {base:'call',past:'called',regular:true,sentence:'We ___ you yesterday evening.'},
  {base:'show',past:'showed',regular:true,sentence:'They ___ us their new photos.'},
  {base:'try',past:'tried',regular:true,sentence:'I ___ the new restaurant last week.'},
  {base:'stay',past:'stayed',regular:true,sentence:'She ___ at home last weekend.'},
  {base:'look',past:'looked',regular:true,sentence:'We ___ for the keys everywhere.'},
  {base:'wait',past:'waited',regular:true,sentence:'He ___ for the bus for 20 minutes.'},
  {base:'dance',past:'danced',regular:true,sentence:'They ___ at the party all night.'},
  {base:'paint',past:'painted',regular:true,sentence:'I ___ the walls last month.'},
  {base:'wash',past:'washed',regular:true,sentence:'She ___ her car this morning.'},
  {base:'enjoy',past:'enjoyed',regular:true,sentence:'We ___ the concert very much.'},
  {base:'relax',past:'relaxed',regular:true,sentence:'He ___ on the beach all day.'},
  {base:'exercise',past:'exercised',regular:true,sentence:'I ___ at the gym today.'},
  {base:'travel',past:'traveled',regular:true,sentence:'They ___ to Japan last year.'},
  {base:'plan',past:'planned',regular:true,sentence:'We ___ our vacation carefully.'},
  {base:'dream',past:'dreamed',regular:true,sentence:'She ___ about flying last night.'},
  {base:'learn',past:'learned',regular:true,sentence:'He ___ to play guitar.'},
  {base:'teach',past:'taught',regular:false,sentence:'She ___ us how to swim.'},
  {base:'buy',past:'bought',regular:false,sentence:'I ___ a new phone yesterday.'},
  {base:'sell',past:'sold',regular:false,sentence:'We ___ our old car last month.'},
  {base:'bring',past:'brought',regular:false,sentence:'He ___ flowers to his mother.'},
  {base:'think',past:'thought',regular:false,sentence:'She ___ about the problem all day.'},
  {base:'catch',past:'caught',regular:false,sentence:'They ___ the ball quickly.'},
  {base:'throw',past:'threw',regular:false,sentence:'I ___ the paper in the trash.'},
  {base:'drink',past:'drank',regular:false,sentence:'We ___ coffee this morning.'},
  {base:'eat',past:'ate',regular:false,sentence:'He ___ pizza for dinner.'},
  {base:'sleep',past:'slept',regular:false,sentence:'She ___ for eight hours last night.'},
  {base:'drive',past:'drove',regular:false,sentence:'I ___ to work yesterday.'},
  {base:'ride',past:'rode',regular:false,sentence:'We ___ our bikes in the park.'},
  {base:'write',past:'wrote',regular:false,sentence:'They ___ letters to their friends.'},
  {base:'read',past:'read',regular:false,sentence:'She ___ a book last week.'},
  {base:'speak',past:'spoke',regular:false,sentence:'He ___ English very well.'},
  {base:'break',past:'broke',regular:false,sentence:'I ___ a glass this morning.'},
  {base:'take',past:'took',regular:false,sentence:'We ___ photos at the party.'},
  {base:'give',past:'gave',regular:false,sentence:'She ___ me a gift for my birthday.'},
  {base:'make',past:'made',regular:false,sentence:'He ___ a cake for the celebration.'},
  {base:'do',past:'did',regular:false,sentence:'They ___ their homework after school.'},
  {base:'go',past:'went',regular:false,sentence:'I ___ to the store this afternoon.'},
  {base:'come',past:'came',regular:false,sentence:'She ___ to the meeting on time.'},
  {base:'see',past:'saw',regular:false,sentence:'We ___ a movie last night.'},
  {base:'know',past:'knew',regular:false,sentence:'He ___ the answer immediately.'},
  {base:'get',past:'got',regular:false,sentence:'She ___ a new job last month.'},
  {base:'put',past:'put',regular:false,sentence:'I ___ the books on the shelf.'},
  {base:'run',past:'ran',regular:false,sentence:'We ___ in the race last Saturday.'},
  {base:'fly',past:'flew',regular:false,sentence:'They ___ to Paris for vacation.'},
  {base:'swim',past:'swam',regular:false,sentence:'He ___ across the pool.'},
  {base:'win',past:'won',regular:false,sentence:'She ___ the tennis match.'},
  {base:'lose',past:'lost',regular:false,sentence:'I ___ my keys yesterday.'},
  {base:'find',past:'found',regular:false,sentence:'We ___ a wallet on the street.'},
  {base:'keep',past:'kept',regular:false,sentence:'He ___ the secret for years.'},
  {base:'leave',past:'left',regular:false,sentence:'They ___ the house early.'},
  {base:'feel',past:'felt',regular:false,sentence:'I ___ sick this morning.'},
  {base:'hear',past:'heard',regular:false,sentence:'She ___ a strange noise.'},
  {base:'meet',past:'met',regular:false,sentence:'We ___ our new neighbors yesterday.'},
  {base:'pay',past:'paid',regular:false,sentence:'He ___ the bills on time.'},
  {base:'say',past:'said',regular:false,sentence:'They ___ goodbye to their friends.'},
  {base:'send',past:'sent',regular:false,sentence:'I ___ an email to my boss.'},
  {base:'spend',past:'spent',regular:false,sentence:'She ___ all her money shopping.'},
  {base:'stand',past:'stood',regular:false,sentence:'We ___ in line for tickets.'},
  {base:'tell',past:'told',regular:false,sentence:'He ___ us an interesting story.'},
  {base:'understand',past:'understood',regular:false,sentence:'They ___ the lesson perfectly.'},
  {base:'wear',past:'wore',regular:false,sentence:'I ___ my new dress to the party.'},
  {base:'begin',past:'began',regular:false,sentence:'She ___ working at 8 AM.'},
  {base:'sing',past:'sang',regular:false,sentence:'We ___ at the concert last night.'},
  {base:'sit',past:'sat',regular:false,sentence:'They ___ on the bench and talked.'},
  {base:'wake',past:'woke',regular:false,sentence:'He ___ up early this morning.'},
  {base:'become',past:'became',regular:false,sentence:'She ___ a doctor last year.'},
  {base:'build',past:'built',regular:false,sentence:'We ___ a sandcastle on the beach.'},
  {base:'burn',past:'burned',regular:true,sentence:'I ___ the toast this morning.'},
  {base:'climb',past:'climbed',regular:true,sentence:'She ___ the mountain yesterday.'},
  {base:'carry',past:'carried',regular:true,sentence:'He ___ the heavy bags.'},
  {base:'hurry',past:'hurried',regular:true,sentence:'We ___ to catch the train.'},
  {base:'marry',past:'married',regular:true,sentence:'They ___ in June last year.'},
  {base:'reply',past:'replied',regular:true,sentence:'I ___ to your message immediately.'},
  {base:'study',past:'studied',regular:true,sentence:'She ___ for three hours.'},
  {base:'worry',past:'worried',regular:true,sentence:'He ___ about the test results.'},
  {base:'copy',past:'copied',regular:true,sentence:'We ___ the notes from the board.'},
  {base:'cry',past:'cried',regular:true,sentence:'The baby ___ all night.'},
  {base:'dry',past:'dried',regular:true,sentence:'She ___ her hair with a towel.'},
  {base:'fry',past:'fried',regular:true,sentence:'I ___ eggs for breakfast.'},
  {base:'hurry',past:'hurried',regular:true,sentence:'They ___ to the hospital.'},
  {base:'marry',past:'married',regular:true,sentence:'He ___ his childhood sweetheart.'},
  {base:'study',past:'studied',regular:true,sentence:'You ___ very hard for this exam.'},
  {base:'try',past:'tried',regular:true,sentence:'She ___ the new recipe.'},
  {base:'worry',past:'worried',regular:true,sentence:'Don\'t ___ about it.'},
  {base:'blow',past:'blew',regular:false,sentence:'The wind ___ strongly all night.'},
  {base:'draw',past:'drew',regular:false,sentence:'I ___ a picture for my friend.'},
  {base:'fall',past:'fell',regular:false,sentence:'She ___ off her bike yesterday.'},
  {base:'grow',past:'grew',regular:false,sentence:'We ___ vegetables in our garden.'},
  {base:'hide',past:'hid',regular:false,sentence:'The children ___ under the bed.'},
  {base:'hold',past:'held',regular:false,sentence:'He ___ her hand tightly.'},
  {base:'lie',past:'lay',regular:false,sentence:'She ___ down to rest.'},
  {base:'shine',past:'shone',regular:false,sentence:'The sun ___ brightly this morning.'},
  {base:'shoot',past:'shot',regular:false,sentence:'They ___ the movie until midnight.'},
  {base:'tear',past:'tore',regular:false,sentence:'I ___ the paper accidentally.'},
  {base:'fight',past:'fought',regular:false,sentence:'The brothers ___ over the toy.'},
  {base:'forget',past:'forgot',regular:false,sentence:'I ___ my homework at home.'},
  {base:'freeze',past:'froze',regular:false,sentence:'The lake ___ in winter.'},
  {base:'choose',past:'chose',regular:false,sentence:'She ___ the red dress.'},
  {base:'rise',past:'rose',regular:false,sentence:'The sun ___ at 6 AM.'},
  {base:'steal',past:'stole',regular:false,sentence:'Someone ___ my wallet.'},
  {base:'wake',past:'woke',regular:false,sentence:'The baby ___ up crying.'},
];

export const VERB_MAP = Object.fromEntries(VERB_PAIRS.map(v=>[v.base,{past:v.past,regular:v.regular,sentence:v.sentence}]));

export const BOSS_VERBS = [
  'go','come','see','know','get','put','run','fly','swim','win','lose','find','keep','leave','feel','hear','meet','pay','say','send','spend','stand','tell','understand','wear','begin','sing','sit','wake','become','build','blow','draw','fall','grow','hide','hold','lie','shine','shoot','tear','fight','forget','freeze','choose','rise','steal','teach','buy','sell','bring','think','catch','throw','drink','eat','sleep','drive','ride','write','read','speak','break','take','give','make','do'
];

export const CHALLENGE_MODES = ['destroy','reverse','sort','sentence'];
export const MODE_UNLOCK = {
  1:['destroy'],
  2:['destroy','reverse'],
  3:['destroy','reverse','sort'],
  4:['destroy','reverse','sort','sentence'],
  5:['destroy','reverse','sort','sentence']
};

export const MODE_WEIGHTS = {
  1:{destroy:1},
  2:{destroy:0.7,reverse:0.3},
  3:{destroy:0.5,reverse:0.3,sort:0.2},
  4:{destroy:0.4,reverse:0.3,sort:0.2,sentence:0.1},
  5:{destroy:0.35,reverse:0.25,sort:0.2,sentence:0.2}
};

export const GRAMMAR_TIPS = [
  {title:'Double the Consonant',tip:'For short verbs ending in\nconsonant-vowel-consonant,\ndouble the final consonant:\nstop → stopped\nrun → ran (irregular)'},
  {title:'Drop the -e',tip:'Verbs ending in -e drop the -e\nbefore adding -ed:\nlike → liked\nmove → moved'},
  {title:'Change -y to -ied',tip:'Verbs ending in consonant + -y\nchange -y to -ied:\ncry → cried\nstudy → studied\nplay → played (vowel + -y)'},
  {title:'Irregular Patterns',tip:'Many irregular verbs follow\npatterns:\nring → rang → rung\nsing → sang → sung\nswim → swam → swum'},
  {title:'Memory Tricks',tip:'Make sentences to remember:\nI ate a late date.\nHe broke the joke.\nShe chose the rose.'}
];

export const POWER_UPS = {
  SLOWMO:{icon:'⏱',label:'SLOW-MO',color:'#60a5fa',duration:3000},
  EMP:{icon:'💥',label:'EMP BLAST',color:'#c084fc'},
  SHIELD:{icon:'🛡',label:'SHIELD +1',color:'#4ade80'}
};

export const LEVEL_POOLS = [
  VERB_PAIRS.filter(v=>v.regular).slice(0,25),
  VERB_PAIRS.filter(v=>v.regular).slice(0,35),
  VERB_PAIRS.filter(v=>v.regular).slice(0,45).concat(VERB_PAIRS.filter(v=>!v.regular).slice(0,10)),
  VERB_PAIRS.filter(v=>v.regular).slice(0,50).concat(VERB_PAIRS.filter(v=>!v.regular).slice(0,20)),
  VERB_PAIRS
];

export const LEVEL_CFG = [
  {name:'NEBULA',speed:0.8,spawnMs:2400,maxWords:6,nextScore:200,desc:'calm start'},
  {name:'PULSAR',speed:1.0,spawnMs:2100,maxWords:7,nextScore:500,desc:'faster flow'},
  {name:'QUASAR',speed:1.3,spawnMs:1800,maxWords:8,nextScore:900,desc:'mixed verbs'},
  {name:'SUPERNOVA',speed:1.6,spawnMs:1600,maxWords:9,nextScore:1400,desc:'intense'},
  {name:'BLACKHOLE',speed:2.0,spawnMs:1400,maxWords:10,nextScore:2000,desc:'extreme'}
];

export const PALETTE = [
  {word:'#7dd3fc',glow:'#38bdf8',bg:'#082f49'},
  {word:'#c084fc',glow:'#a855f7',bg:'#2e1065'},
  {word:'#fde68a',glow:'#fbbf24',bg:'#451a03'},
  {word:'#4ade80',glow:'#22c55e',bg:'#052e16'},
  {word:'#f87171',glow:'#ef4444',bg:'#450a0a'}
];

export const RANKED_SHRINK_EVERY = 5;
export const RANKED_SHRINK_AMT = 100;
export const RANKED_TIME_START = 8000;
export const RANKED_TIME_MIN = 2000;
export const COMP_SHRINK_EVERY = 5;
export const COMP_SHRINK_BY = 150;
export const COMP_TIME_START = 6000;
export const COMP_TIME_MIN = 1500;
