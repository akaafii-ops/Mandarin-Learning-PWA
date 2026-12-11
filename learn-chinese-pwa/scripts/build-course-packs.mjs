import fs from 'node:fs/promises'
import path from 'node:path'

// Original teaching sequence: examples, dialogues, grammar notes and exercises are authored for this app.
// The official-syllabus vocabulary bank is fetched separately and retains its own attribution.
const readingPassages = {
  hsk1: '今天是星期六。小明早上七点起床。他和妈妈去商店买水果。中午他们在家吃米饭。下午小明看书。',
  hsk2: '上个星期，王先生去了上海。他坐火车去，住在朋友家。他们一起吃饭，也参观了一个博物馆。王先生觉得这次旅行很有意思。',
  hsk3: '李华最近开始学习中文写作。她每天先读一篇短文章，然后记下新的词语。遇到不懂的地方，她会查词典，也会向老师请教。她觉得进步需要时间，但是每天练习很重要。'
}

const courses = {
  foundation: [
    ['Pinyin and the four tones','Read pinyin syllables and hear the difference between Mandarin tones.','Mandarin has four main tones plus a neutral tone; tone changes meaning.',[['妈','mā','mother (tone 1 example)'],['麻','má','hemp (tone 2 example)'],['马','mǎ','horse (tone 3 example)'],['骂','mà','to scold (tone 4 example)'],['吗','ma','question particle (neutral tone)']],['一声平，二声扬。','三声拐弯，四声降。','先听清楚，再慢慢说。','声调不同，意思可能不同。']],
    ['Initials and finals','Recognise common initials and finals and combine them into syllables.','A pinyin syllable is usually an initial plus a final, with a tone.',[['b','b','initial sound b'],['p','p','initial sound p'],['m','m','initial sound m'],['f','f','initial sound f'],['a','a','final sound a']],['先读声母，再读韵母。','把声母和韵母合起来。','慢慢读，不要着急。','多听几次，再跟着说。']],
    ['Tone changes and rhythm','Notice common tone changes and speak in short rhythm groups.','A third tone often changes before another third tone; 不 and 一 also change tone in context.',[['你好','nǐ hǎo','hello'],['很好','hěn hǎo','very good'],['不是','bú shì','is not'],['一个','yí ge','one; a'],['一点儿','yìdiǎnr','a little']],['你好！你好吗？','我很好，谢谢。','这不是我的书。','我要一点儿水。']],
    ['Characters and radicals','Understand that characters carry meaning and are built from components.','Characters are not alphabetic spellings; learn common components and stroke direction.',[['人','rén','person'],['口','kǒu','mouth'],['日','rì','sun; day'],['月','yuè','moon; month'],['木','mù','wood; tree']],['这个字怎么读？','这个字读 rén。','它是什么意思？','意思是“人”。']]
  ],
  hsk1: [
    ['Greetings and names','Meet someone, exchange names and use polite greetings.','吗 creates a yes/no question; 吗 is placed at the end of the statement.',[['你好','nǐ hǎo','hello'],['您好','nín hǎo','hello (polite)'],['再见','zàijiàn','goodbye'],['谢谢','xièxie','thank you'],['名字','míngzi','name']],['你好！你叫什么名字？','我叫安娜。你呢？','我叫大卫。很高兴认识你！','我也很高兴认识你！']],
    ['Countries and languages','Say where you are from and identify languages.','用 是 to identify; use 哪国 to ask which country.',[['中国','Zhōngguó','China'],['美国','Měiguó','United States'],['英国','Yīngguó','United Kingdom'],['人','rén','person'],['中文','Zhōngwén','Chinese language']],['你是哪国人？','我是巴基斯坦人。','你会说中文吗？','我会说一点儿中文。']],
    ['Numbers and age','Count, ask age and understand simple quantities.','几 asks about a small number; 岁 is the age measure word.',[['零','líng','zero'],['一','yī','one'],['两','liǎng','two (before measure words)'],['十','shí','ten'],['岁','suì','years of age']],['你今年多大？','我四十八岁。','你有几个孩子？','我有五个孩子。']],
    ['Family and people','Talk about immediate family and people around you.','的 marks possession; 有 expresses having/existence.',[['家','jiā','home; family'],['爸爸','bàba','dad'],['妈妈','māma','mum'],['儿子','érzi','son'],['女儿','nǚ’ér','daughter']],['你家有几口人？','我家有五口人。','你有儿子吗？','有，我有四个儿子和一个女儿。']],
    ['Food and drink','Order basic food and drinks politely.','要 expresses want; 来 can be used to order something.',[['水','shuǐ','water'],['茶','chá','tea'],['米饭','mǐfàn','cooked rice'],['面条','miàntiáo','noodles'],['吃','chī','to eat']],['你想喝什么？','我要一杯茶。','你吃米饭吗？','吃，谢谢。']],
    ['Time and days','Ask the time and talk about days and routines.','点 marks the hour; 半 means half past.',[['今天','jīntiān','today'],['明天','míngtiān','tomorrow'],['昨天','zuótiān','yesterday'],['现在','xiànzài','now'],['点','diǎn','o’clock']],['现在几点？','现在三点半。','你明天有时间吗？','有，我们明天见。']],
    ['Places and directions','Name familiar places and ask where something is.','在 + place indicates location; 哪里 asks where.',[['学校','xuéxiào','school'],['医院','yīyuàn','hospital'],['商店','shāngdiàn','shop'],['这里','zhèlǐ','here'],['那里','nàlǐ','there']],['请问，医院在哪里？','医院在学校旁边。','商店远吗？','不远，走路五分钟。']],
    ['Everyday actions','Describe simple daily actions.','Time expressions usually come before the verb; 不 negates verbs.',[['去','qù','to go'],['来','lái','to come'],['看','kàn','to look; watch'],['听','tīng','to listen'],['说','shuō','to speak']],['你今天去学校吗？','不去，我在家看书。','你会说中文吗？','我会说一点儿。']],
    ['Shopping and prices','Ask prices and buy simple items.','多少钱 asks the price; 个 is a common measure word.',[['钱','qián','money'],['多少','duōshao','how many; how much'],['块','kuài','yuan (colloquial)'],['个','gè','general measure word'],['买','mǎi','to buy']],['这个多少钱？','二十块。','我要买两个。','好的，一共四十块。']],
    ['Weather and preferences','Describe basic weather and express likes.','很 often links a subject and adjective; 喜欢 means like.',[['天气','tiānqì','weather'],['热','rè','hot'],['冷','lěng','cold'],['好','hǎo','good'],['喜欢','xǐhuan','to like']],['今天天气怎么样？','今天很热。','你喜欢夏天吗？','我喜欢春天，不太喜欢热天。']]
  ],
  hsk2: [
    ['Daily routine and frequency','Describe routines and how often you do things.','常常/有时候 express frequency and usually precede the verb.',[['每天','měitiān','every day'],['常常','chángcháng','often'],['有时候','yǒushíhou','sometimes'],['早上','zǎoshang','morning'],['晚上','wǎnshang','evening']],['你每天几点起床？','我早上六点起床。','你晚上常常做什么？','我有时候看书，有时候运动。']],
    ['Travel and transport','Talk about transport, destinations and travel plans.','坐 + transport means take/ride; 从…到… marks from…to….', [['火车','huǒchē','train'],['飞机','fēijī','airplane'],['汽车','qìchē','car'],['机场','jīchǎng','airport'],['旅行','lǚxíng','to travel']],['你怎么去机场？','我坐出租车去。','从这里到机场要多久？','大概四十分钟。']],
    ['Health and body','Describe simple symptoms and ask for help.','有点儿 softens a negative description; 应该 gives advice.',[['身体','shēntǐ','body; health'],['生病','shēngbìng','to fall ill'],['医生','yīshēng','doctor'],['药','yào','medicine'],['休息','xiūxi','to rest']],['你怎么了？','我有点儿不舒服。','你应该去看医生。','好，我先休息一下。']],
    ['Work and study','Discuss work, study and ability.','会 is learned ability; 能 expresses possibility or permission.',[['工作','gōngzuò','work; job'],['学习','xuéxí','to study'],['考试','kǎoshì','exam'],['问题','wèntí','question; problem'],['帮助','bāngzhù','to help']],['你最近忙吗？','有一点儿，我要准备考试。','需要我帮助你吗？','谢谢，我想先自己做。']],
    ['Comparisons','Compare people, objects and experiences.','A 比 B + adjective makes a comparison; 没有 can express “not as…as”.',[['比','bǐ','than; compared with'],['更','gèng','even more'],['高','gāo','tall; high'],['便宜','piányi','cheap'],['一样','yíyàng','the same']],['这件衣服怎么样？','这件比那件便宜。','颜色一样吗？','不一样，这件更好看。']],
    ['Plans and invitations','Make plans, invite someone and accept or decline.','想 expresses intention; 一起 means together.',[['打算','dǎsuàn','to plan'],['准备','zhǔnbèi','to prepare'],['一起','yìqǐ','together'],['见面','jiànmiàn','to meet'],['参加','cānjiā','to attend; participate']],['周末你有什么打算？','我打算去看电影。','我们一起去吧？','好啊，几点见面？']],
    ['Home and living','Describe rooms, furniture and household activities.','在 + verb can indicate an action in progress; 把 is introduced as a basic object-fronting pattern.',[['房间','fángjiān','room'],['厨房','chúfáng','kitchen'],['桌子','zhuōzi','table'],['椅子','yǐzi','chair'],['干净','gānjìng','clean']],['你的房间大吗？','不太大，但是很干净。','桌子在哪里？','在窗户旁边。']],
    ['Past experiences','Talk about completed actions and experiences.','了 marks a completed change/action; 过 marks experience.',[['已经','yǐjīng','already'],['刚才','gāngcái','just now'],['以前','yǐqián','before; formerly'],['后来','hòulái','later'],['开始','kāishǐ','to begin']],['你去过北京吗？','去过一次。','你什么时候去的？','去年夏天去的。']],
    ['Shopping and services','Handle a more detailed purchase or service request.','可以 asks permission/can; 还是 offers a choice in questions.',[['服务','fúwù','service'],['选择','xuǎnzé','to choose'],['尺寸','chǐcùn','size'],['颜色','yánsè','colour'],['换','huàn','to exchange']],['这件有大一点儿的吗？','有，您要黑色还是蓝色？','可以试一下吗？','当然可以。']],
    ['Opinions and reasons','Give opinions and simple reasons.','因为…所以… links a reason and result; 觉得 introduces an opinion.',[['觉得','juéde','to feel; think'],['因为','yīnwèi','because'],['所以','suǒyǐ','therefore'],['重要','zhòngyào','important'],['容易','róngyì','easy']],['你觉得中文难吗？','有一点儿难。','为什么还要学习？','因为很有意思，所以我想继续。']]
  ],
  hsk3: [
    ['Explaining a process','Explain steps and sequence clearly.','先…然后…最后… structures a sequence.',[['首先','shǒuxiān','first of all'],['然后','ránhòu','then'],['最后','zuìhòu','finally'],['过程','guòchéng','process'],['完成','wánchéng','to complete']],['这个工作怎么做？','首先准备材料，然后检查数据。','最后呢？','最后把结果发给经理。']],
    ['Workplace communication','Discuss responsibilities and workplace coordination.','除了…以外… adds information; 对…负责 means be responsible for.',[['负责','fùzé','to be responsible for'],['部门','bùmén','department'],['会议','huìyì','meeting'],['安排','ānpái','to arrange'],['联系','liánxì','to contact']],['谁负责这个项目？','工程部门负责。','会议安排好了吗？','安排好了，我会联系大家。']],
    ['News and information','Understand reports, notices and information.','According to / source framing: 根据 + source; 被 introduces a passive construction.',[['消息','xiāoxi','news; message'],['新闻','xīnwén','news'],['报道','bàodào','report'],['根据','gēnjù','according to'],['发生','fāshēng','to happen']],['你看到今天的新闻了吗？','看到了，报道说发生了一件重要的事。','消息可靠吗？','根据官方通知，应该可靠。']],
    ['Problems and solutions','Describe a problem, causes and possible solutions.','如果…就… expresses a condition and result; 只要…就… expresses a sufficient condition.',[['解决','jiějué','to solve'],['办法','bànfǎ','method; solution'],['原因','yuányīn','reason; cause'],['影响','yǐngxiǎng','influence; impact'],['结果','jiéguǒ','result']],['这个问题怎么解决？','如果我们先检查原因，就能找到办法。','时间够吗？','只要大家合作，就来得及。']],
    ['Experiences and change','Describe changes over time and personal experience.','越来越 + adjective indicates increasing degree; 不但…而且… adds emphasis.',[['变化','biànhuà','change'],['提高','tígāo','to improve; raise'],['经验','jīngyàn','experience'],['习惯','xíguàn','habit'],['适应','shìyìng','to adapt']],['你的中文有什么变化？','听力越来越好了。','你怎么提高的？','我不但每天听，而且常常开口练习。']],
    ['Education and ideas','Discuss learning strategies and abstract ideas.','对…来说 frames a perspective; 无论…都… means regardless of.',[['知识','zhīshi','knowledge'],['能力','nénglì','ability'],['方法','fāngfǎ','method'],['理解','lǐjiě','to understand'],['提高','tígāo','to improve']],['对你来说，什么最重要？','对我来说，持续练习最重要。','为什么？','因为无论学什么，都需要时间和方法。']],
    ['Travel and culture','Discuss cultural experiences and travel impressions.','虽然…但是… expresses concession; 不仅…还… adds a second point.',[['文化','wénhuà','culture'],['历史','lìshǐ','history'],['传统','chuántǒng','tradition'],['风景','fēngjǐng','scenery'],['参观','cānguān','to visit']],['你喜欢中国文化吗？','喜欢，尤其喜欢历史和传统。','旅行时你做什么？','我不仅参观博物馆，还喜欢看当地风景。']],
    ['Technology and daily life','Talk about digital tools and everyday technology.','通过 + method means by means of; 越…越… expresses correlation.',[['技术','jìshù','technology; technique'],['信息','xìnxī','information'],['网络','wǎngluò','internet; network'],['使用','shǐyòng','to use'],['方便','fāngbiàn','convenient']],['你怎么学习汉语？','我通过手机应用练习。','网络学习方便吗？','很方便，用得越多，越熟悉。']],
    ['Opinions and discussion','State a position and support it with reasons.','一方面…另一方面… presents two sides; 不过 introduces contrast.',[['观点','guāndiǎn','viewpoint'],['意见','yìjiàn','opinion'],['同意','tóngyì','to agree'],['不同','bùtóng','different'],['讨论','tǎolùn','to discuss']],['你同意这个观点吗？','一方面我同意，另一方面还有一些问题。','你的意见是什么？','我认为应该继续讨论。']],
    ['Goals and future plans','Describe goals, priorities and future intentions.','为了 + goal states purpose; 只要…就… reinforces a plan.',[['目标','mùbiāo','goal'],['计划','jìhuà','plan'],['机会','jīhuì','opportunity'],['努力','nǔlì','to work hard'],['成功','chénggōng','success']],['你今年的目标是什么？','我的目标是通过HSK三级。','你怎么实现？','为了成功，我会每天坚持学习。']]
  ]
}

function makeLesson(level, index, row) {
  const [title, objective, grammar, vocab, lines] = row
  const id = `${level}-lesson-${String(index + 1).padStart(2, '0')}`
  const vocabulary = vocab.map((v, i) => ({ id: `${id}-v${i+1}`, hanzi: v[0], pinyin: v[1], meaning: v[2], partOfSpeech: 'vocabulary', tags: [level, title.toLowerCase()], audio: { type: 'device-tts', text: v[0] }, source: { name: 'Original Learn Chinese teaching sequence', url: '', license: 'Original project content' } }))
  const dialogue = [{ id: `${id}-dialogue`, title: `${title}: practical conversation`, turns: lines.map((line, i) => ({ speaker: i % 2 ? 'B' : 'A', hanzi: line, pinyin: '', translation: '' })) }]
  const answer = vocab[0][0]
  const distractors = vocab.slice(1, 4).map(v => v[0])
  const activities = [
    { type: 'multiple-choice', prompt: `Which Chinese word means “${vocab[0][2]}”?`, options: [answer, ...distractors].sort(), answer, explanation: `${answer} (${vocab[0][1]}) means ${vocab[0][2]}.` },
    { type: 'listen-and-select', prompt: 'Listen to the Chinese word and choose what you hear.', audioText: vocab[1][0], options: vocab.slice(0,4).map(v => v[0]).sort(), answer: vocab[1][0], explanation: `Listen for the tones and syllables in ${vocab[1][0]} (${vocab[1][1]}).` },
    { type: 'multiple-choice', prompt: `What does ${vocab[2][0]} (${vocab[2][1]}) mean?`, options: [vocab[2][2], vocab[0][2], vocab[1][2], vocab[3][2]].sort(), answer: vocab[2][2], explanation: `The meaning is ${vocab[2][2]}.` },
    { type: 'listen-and-select', prompt: 'Listen and identify the phrase.', audioText: lines[0], options: [lines[0], lines[1], lines[2], lines[3]].sort(), answer: lines[0], explanation: 'Listen to the whole phrase, not just one familiar syllable.' },
    { type: 'multiple-choice', prompt: `Which word belongs to this lesson: ${title.toLowerCase()}?`, options: [vocab[4][0], '火车', '天气', '昨天'].sort(), answer: vocab[4][0], explanation: `${vocab[4][0]} means ${vocab[4][2]}.` }
  ]
  return { id, title, objectives: [objective, `Recognise and pronounce ${vocabulary.length} useful words`, `Use the target grammar in a short exchange`, 'Listen for key words and understand a practical dialogue'], vocabulary, grammar: [{ id: `${id}-grammar`, title: grammar.split(';')[0], explanation: grammar, examples: [lines[0], lines[1], lines[2]], level, reviewed: true }], dialogue, activities, estimatedMinutes: 18, lessonType: 'core', reviewSchedule: [1,3,7,14] }
}

for (const [level, rows] of Object.entries(courses)) {
  const units = rows.map((row, i) => ({ id: `${level}-unit-${String(i+1).padStart(2,'0')}`, title: row[0], description: row[1], lessons: [makeLesson(level, i, row)] }))
  if (level !== 'foundation') {
    const allWords = rows.flatMap(r => r[3]).filter((w, i, a) => a.findIndex(x => x[0] === w[0]) === i)
    const checkpointActivities = []
    for (let i = 0; i < 5; i++) {
      const word = allWords[i]
      const alternatives = allWords.filter(w => w[0] !== word[0]).slice(i + 1, i + 4)
      checkpointActivities.push({ type: 'listen-and-select', prompt: 'Listening checkpoint: choose the word you hear.', audioText: word[0], options: [word, ...alternatives].map(w => w[0]).sort(), answer: word[0], explanation: `${word[0]} (${word[1]}) means ${word[2]}.` })
    }
    for (let i = 5; i < 10; i++) {
      const word = allWords[i]
      const alternatives = allWords.filter(w => w[0] !== word[0] && w[2] !== word[2]).slice(i + 1, i + 4)
      checkpointActivities.push({ type: 'multiple-choice', prompt: `Choose the meaning of ${word[0]} (${word[1]}).`, options: [word, ...alternatives].map(w => w[2]).sort(), answer: word[2], explanation: `${word[0]} means ${word[2]}.` })
    }
    const grammarChecks = [
      { prompt: 'Choose the correct word: 我___中文。', options: ['学习', '昨天', '桌子', '机场'], answer: '学习', explanation: '学习 means to study; 我学习中文 means I study Chinese.' },
      { prompt: 'Choose the correct word: 因为下雨，___我不出去。', options: ['所以', '但是', '还是', '已经'], answer: '所以', explanation: '因为…所以… links a reason and its result.' },
      { prompt: 'Choose the correct word: 这本书___那本书贵。', options: ['比', '从', '给', '在'], answer: '比', explanation: 'A 比 B + adjective compares two things.' },
      { prompt: 'Choose the correct word: 我___去过北京。', options: ['以前', '马上', '正在', '如果'], answer: '以前', explanation: '以前 means before or formerly.' },
      { prompt: 'Choose the correct connector: ___你每天练习，中文就会进步。', options: ['只要', '虽然', '因为', '或者'], answer: '只要', explanation: '只要…就… expresses a sufficient condition.' }
    ]
    grammarChecks.forEach(q => checkpointActivities.push({ type: 'multiple-choice', ...q }))
    const passage = readingPassages[level]
    const readingChecks = level === 'hsk1' ? [
      ['小明星期几去商店？',['星期一','星期六','星期日','星期三'],'星期六','The passage says 今天是星期六.'],
      ['小明几点起床？',['六点','七点','八点','九点'],'七点','The passage says 早上七点起床.'],
      ['谁和小明一起去商店？',['爸爸','老师','妈妈','朋友'],'妈妈','The passage says 他和妈妈去商店.'],
      ['他们中午吃什么？',['面条','米饭','水果','饺子'],'米饭','The passage says 中午他们在家吃米饭.'],
      ['小明下午做什么？',['看书','看电影','运动','工作'],'看书','The passage says 下午小明看书.']
    ] : level === 'hsk2' ? [
      ['王先生什么时候去上海？',['上个星期','去年','明天','今天'],'上个星期','The passage begins 上个星期.'],
      ['王先生怎么去上海？',['坐飞机','坐火车','开车','坐公共汽车'],'坐火车','The passage says 他坐火车去.'],
      ['他住在哪里？',['酒店','朋友家','学校','办公室'],'朋友家','The passage says 住在朋友家.'],
      ['他们参观了什么？',['一个公园','一个学校','一个博物馆','一个商店'],'一个博物馆','The passage says 参观了一个博物馆.'],
      ['王先生觉得旅行怎么样？',['没有意思','很累','很有意思','很贵'],'很有意思','The passage says 觉得这次旅行很有意思.']
    ] : [
      ['李华最近开始学习什么？',['中文写作','数学','英语口语','历史'],'中文写作','The first sentence says she began learning Chinese writing.'],
      ['她每天先做什么？',['查词典','读一篇短文章','问老师','写一封信'],'读一篇短文章','The passage says 她每天先读一篇短文章.'],
      ['她把什么记下来？',['新的词语','电话号码','地址','考试成绩'],'新的词语','The passage says 记下新的词语.'],
      ['她遇到不懂的地方会怎么做？',['马上放弃','只问朋友','查词典或请教老师','不再学习'],'查词典或请教老师','The passage mentions looking up a dictionary and asking the teacher.'],
      ['文章最后强调什么？',['学习要很快','每天练习很重要','只需要考试','不用读文章'],'每天练习很重要','The final sentence says daily practice is important.']
    ]
    readingChecks.forEach(([question, options, answer, explanation]) => checkpointActivities.push({ type: 'multiple-choice', prompt: `阅读理解：${passage}\n\n${question}`, options, answer, explanation }))
    const examLesson = { id: `${level}-checkpoint-mock`, title: `${level.toUpperCase()} mixed checkpoint`, objectives: [`Review the ${level.toUpperCase()} guided course`, 'Practise listening and word recognition', 'Identify vocabulary gaps before moving on'], vocabulary: allWords.slice(0, 20).map((w, i) => ({ id: `${level}-exam-v${i+1}`, hanzi: w[0], pinyin: w[1], meaning: w[2], audio: { type: 'device-tts', text: w[0] } })), grammar: [{ title: 'Mixed-level review', explanation: 'Use the grammar patterns from this level. Read the prompt carefully and listen for the whole word, including its tone.', examples: [rows[0][4][0], rows[1][4][0], rows[2][4][0]] }], dialogue: [{ title: 'Checkpoint instructions', turns: [{ speaker: 'A', hanzi: '请听清楚，再选择正确的答案。' }, { speaker: 'B', hanzi: '我准备好了。' }] }], activities: checkpointActivities, estimatedMinutes: 25, lessonType: 'checkpoint', examBlueprint: 'practice-only; not an official examination paper', readingPassage: passage }
    units.push({ id: `${level}-unit-checkpoint`, title: 'Exam preparation', description: 'Mixed listening and vocabulary checkpoint.', lessons: [examLesson] })
  }
  const pack = { packId: level, title: `${level.toUpperCase()} — progressive course`, level, standard: 'HSK 3.0 (2025-11 examination syllabus)', contentType: 'original guided lessons and practice checkpoints', units }
  await fs.writeFile(path.resolve(`src/curriculum/packs/${level}.json`), JSON.stringify(pack, null, 2) + '\n')
}
console.log('Built 37 original lessons including Foundation, HSK 1–3 and three checkpoints.')
