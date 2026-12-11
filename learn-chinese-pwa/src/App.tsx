import { useEffect, useState, type ReactNode } from 'react'
import { BookOpen, Brain, ChartNoAxesColumnIncreasing, Check, ChevronLeft, ChevronRight, House, Menu, MessageCircle, Play, RotateCcw, Sparkles, Volume2, X } from 'lucide-react'
import { lessons as starterLessons } from './data/lessons'
import { loadCoursePack } from './curriculum/loader'
import { coursePackToLessons } from './curriculum/adapters'
import type { Lesson } from './types'
import { db, saveLessonResult } from './db/database'
import { speakMandarin, recognizeMandarin } from './services/speech'
import vocabularyData from './curriculum/data/hsk1-3-vocabulary.json'
import { askTutor, type ChatMessage } from './services/aiTutor'
import type { UserProgress } from './db/database'

type Tab = 'home' | 'learn' | 'review' | 'tutor' | 'profile'
type LearnMode = 'lessons' | 'words'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [activeLesson, setActiveLesson] = useState<string | null>(null)
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [selected, setSelected] = useState('')
  const [feedback, setFeedback] = useState('')
  const [progress, setProgress] = useState<UserProgress[]>([])
  const [lessonCatalog, setLessonCatalog] = useState<Lesson[]>(starterLessons)
  const [chat, setChat] = useState<ChatMessage[]>([{ role: 'assistant', content: '你好！ I’m Bao, your panda Mandarin tutor. Ask me a question or practise a short conversation.' }])
  const [chatInput, setChatInput] = useState('')
  const [chatBusy, setChatBusy] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<any>(null)
  const [notice, setNotice] = useState('')
  const [learnMode, setLearnMode] = useState<LearnMode>('lessons')
  const [vocabSearch, setVocabSearch] = useState('')
  const [vocabLevel, setVocabLevel] = useState('all')
  const [vocabLimit, setVocabLimit] = useState(250)
  const [speechResult, setSpeechResult] = useState('')

  const lesson = lessonCatalog.find(item => item.id === activeLesson)
  const exercise = lesson?.exercises[exerciseIndex]
  const completedCount = progress.filter(item => item.completed).length
  const totalAttempts = progress.reduce((sum, item) => sum + item.attempts, 0)
  const dueWords = 0
  const vocabulary = (vocabularyData as { words: Array<{ id: string; hanzi: string; pinyin: string; meaning: string; hskLevel: number; audio?: { text?: string } }> }).words
  const filteredVocabulary = vocabulary.filter(word => (vocabLevel === 'all' || word.hskLevel <= Number(vocabLevel)) && (!vocabSearch || `${word.hanzi} ${word.pinyin} ${word.meaning}`.toLowerCase().includes(vocabSearch.toLowerCase())))

  useEffect(() => {
    db.progress.toArray().then(setProgress).catch(() => setNotice('Local progress storage is unavailable in this browser.'))
    Promise.all(['foundation', 'hsk1', 'hsk2', 'hsk3'].map(loadCoursePack)).then(packs => {
      const packLessons = packs.flatMap(coursePackToLessons)
      if (packLessons.length) setLessonCatalog(packLessons)
    }).catch(() => setNotice('Some course packs could not be loaded; built-in lessons remain available.'))
    const handler = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  async function refreshProgress() {
    setProgress(await db.progress.toArray())
  }

  function startLesson(id: string) {
    setActiveLesson(id)
    setExerciseIndex(0)
    setCorrectCount(0)
    setSelected('')
    setFeedback('')
  }

  async function checkAnswer() {
    if (!exercise || !lesson) return
    if (selected === exercise.answer) {
      setCorrectCount(count => count + 1)
      setFeedback(`Correct! ${exercise.explanation}`)
    } else {
      setFeedback(`Not quite. ${exercise.explanation}`)
    }
  }

  async function nextExercise() {
    if (!lesson || !exercise) return
    if (exerciseIndex + 1 < lesson.exercises.length) {
      setExerciseIndex(i => i + 1)
      setSelected('')
      setFeedback('')
    } else {
      const finalCorrect = correctCount + (selected === exercise.answer ? 1 : 0)
      await saveLessonResult(lesson.id, Math.round((finalCorrect / lesson.exercises.length) * 100))
      await refreshProgress()
      setActiveLesson(null)
      setTab('home')
      setNotice('Lesson completed — great work!')
    }
  }

  async function sendMessage() {
    const prompt = chatInput.trim()
    if (!prompt || chatBusy) return
    const next = [...chat, { role: 'user' as const, content: prompt }]
    setChat(next)
    setChatInput('')
    setChatBusy(true)
    try {
      const reply = await askTutor(next)
      setChat([...next, { role: 'assistant', content: reply }])
    } catch {
      setChat([...next, { role: 'assistant', content: 'I couldn’t reach the tutor service. Check your connection or try again later.' }])
    } finally {
      setChatBusy(false)
    }
  }

  async function installApp() {
    if (!installPrompt) {
      setNotice('To install: open your browser menu and choose “Add to Home screen” or “Install app”.')
      return
    }
    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  if (lesson && exercise) {
    return <main className="lesson-shell">
      <header className="lesson-top">
        <button className="icon-button" onClick={() => setActiveLesson(null)} aria-label="Exit lesson"><ChevronLeft /></button>
        <div className="lesson-progress"><span style={{ width: `${((exerciseIndex + 1) / lesson.exercises.length) * 100}%` }} /></div>
        <span className="tiny-count">{exerciseIndex + 1}/{lesson.exercises.length}</span>
      </header>
      <div className="lesson-content">
        <div className="eyebrow">UNIT 1 · GREETINGS</div>
        <h1>{lesson.title}</h1>
        <p className="muted">{lesson.subtitle}</p>
        <section className="word-card">
          <div className="word-hanzi">{lesson.hanzi}</div>
          <div className="word-pinyin">{lesson.pinyin}</div>
          <div className="word-meaning">{lesson.meaning}</div>
          <div className="speech-actions"><button className="listen-button" onClick={() => { try { speakMandarin(lesson.audioText) } catch { setNotice('Speech playback is unavailable.') } }}><Volume2 size={18}/> Listen on device</button><button className="listen-button" onClick={async () => { try { setSpeechResult(await recognizeMandarin()) } catch (e) { setNotice(e instanceof Error ? e.message : 'Microphone practice unavailable.') } }}><span>🎙️</span> Say it</button></div>
          {speechResult && <div className="speech-result">You said: <strong>{speechResult}</strong><button onClick={() => setSpeechResult('')}>Clear</button></div>}
        </section>
        {lesson.vocabulary && <section className="lesson-vocabulary"><h2>Words in this lesson</h2><div className="lesson-word-grid">{lesson.vocabulary.map(word => <div className="lesson-word" key={`${word.hanzi}-${word.pinyin}`}><div><strong>{word.hanzi}</strong><small>{word.pinyin}</small><span>{word.meaning}</span></div><button onClick={() => { try { speakMandarin(word.hanzi) } catch { setNotice('Device speech is unavailable.') } }} aria-label={`Listen to ${word.hanzi}`}><Volume2 size={17}/></button></div>)}</div></section>}
        {lesson.grammarNotes?.map((note, i) => <section className="grammar-card" key={`${lesson.id}-grammar-${i}`}><h2>Grammar focus: {note.title}</h2><p>{note.explanation}</p>{note.examples?.map((example, j) => <button className="grammar-example" key={j} onClick={() => { try { speakMandarin(example) } catch { setNotice('Device speech is unavailable.') } }}>{example} <Volume2 size={14}/></button>)}</section>)}
        {lesson.dialogue?.map((dialogue, i) => <section className="dialogue-card" key={`${lesson.id}-dialogue-${i}`}><h2>{dialogue.title}</h2>{dialogue.turns.map((turn, j) => <div className="dialogue-turn" key={j}><span>{turn.speaker}</span><div><strong>{turn.hanzi}</strong>{turn.translation && <small>{turn.translation}</small>}</div><button onClick={() => { try { speakMandarin(turn.hanzi) } catch { setNotice('Device speech is unavailable.') } }} aria-label="Listen to dialogue line"><Volume2 size={16}/></button></div>)}</section>)}
        <div className="tip-box"><Sparkles size={18}/><span>{lesson.tip}</span></div>
        <h2 className="question">{exercise.prompt}</h2>
        <div className="answer-list">
          {exercise.options.map(option => <button key={option} className={`answer-option ${selected === option ? 'selected' : ''}`} onClick={() => { setSelected(option); setFeedback('') }}>
            <span>{option}</span>{selected === option && <Check size={18}/>}
          </button>)}
        </div>
        {feedback && <div className={`feedback ${selected === exercise.answer ? 'good' : 'try-again'}`}>{feedback}</div>}
        <div className="lesson-actions">
          {!feedback ? <button className="primary-button full" disabled={!selected} onClick={checkAnswer}>Check answer</button> :
            <button className="primary-button full" onClick={nextExercise}>{exerciseIndex + 1 === lesson.exercises.length ? 'Finish lesson' : 'Continue'} <ChevronRight size={18}/></button>}
        </div>
      </div>
    </main>
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark"><img src="/panda.svg" alt="Bao panda" /></div>
        <div><strong>Learn Chinese</strong><small>Mandarin made friendly</small></div>
      </div>
      <div className="top-actions">
        <div className="streak">🔥 <b>1</b><span>day</span></div>
        <button className="avatar-button" onClick={() => setTab('profile')}>A</button>
      </div>
    </header>

    {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')}><X size={16}/></button></div>}

    <main className="main-content">
      {tab === 'home' && <section className="page">
        <div className="welcome-row">
          <div><div className="eyebrow">YOUR LEARNING JOURNEY</div><h1>你好, learner!</h1><p className="muted">A little Mandarin every day goes a long way.</p></div>
          <img className="panda-hero" src="/panda.svg" alt="Bao the panda" />
        </div>
        <div className="stats-grid">
          <div className="stat-card"><span className="stat-icon orange">🔥</span><strong>1 day</strong><small>Daily streak</small></div>
          <div className="stat-card"><span className="stat-icon green">⭐</span><strong>{completedCount * 20} XP</strong><small>Learning points</small></div>
          <div className="stat-card"><span className="stat-icon purple"><BookOpen size={19}/></span><strong>{completedCount}/{lessonCatalog.length}</strong><small>Lessons done</small></div>
        </div>
        <section className="continue-card">
          <div className="continue-copy"><span className="pill">BEGINNER · UNIT 1</span><h2>Greetings & introductions</h2><p>Learn the words you need to meet someone.</p><button className="primary-button" onClick={() => startLesson(lessonCatalog.find(l => !progress.some(p => p.id === l.id && p.completed))?.id ?? lessonCatalog[0].id)}>Continue learning <ChevronRight size={17}/></button></div>
          <div className="continue-art">🐼<span>你好!</span></div>
        </section>
        <div className="section-heading"><div><h2>Your learning path</h2><p className="muted">Short lessons. Real progress.</p></div><button className="text-button" onClick={() => setTab('learn')}>See all</button></div>
        <div className="lesson-list">
          {lessonCatalog.map((item, index) => {
            const done = progress.some(p => p.id === item.id && p.completed)
            return <button className="lesson-row" key={item.id} onClick={() => startLesson(item.id)}>
              <span className={`lesson-number ${done ? 'done' : ''}`}>{done ? <Check size={18}/> : index + 1}</span>
              <span className="lesson-info"><strong>{item.title}</strong><small>{item.subtitle}</small></span>
              <ChevronRight size={19} className="row-chevron"/>
            </button>
          })}
        </div>
      </section>}

      {tab === 'learn' && <section className="page"><div className="eyebrow">CURRICULUM</div><h1>Learn Mandarin</h1><p className="muted">A progressive route from first sounds to HSK 3.0 Level 3.</p><div className="path-banner"><span>🐼</span><div><strong>Foundation → HSK 1 → HSK 2 → HSK 3</strong><small>30 guided lessons plus the cumulative vocabulary bank.</small></div></div><div className="learn-switch"><button className={learnMode === 'lessons' ? 'selected' : ''} onClick={() => setLearnMode('lessons')}>Guided lessons</button><button className={learnMode === 'words' ? 'selected' : ''} onClick={() => setLearnMode('words')}>Vocabulary ({vocabulary.length})</button></div>{learnMode === 'lessons' ? <>{lessonCatalog.map((item, index) => <button className="lesson-row bordered" key={item.id} onClick={() => startLesson(item.id)}><span className="lesson-number">{index + 1}</span><span className="lesson-info"><strong>{item.title}</strong><small>{item.subtitle}</small></span><Play size={17}/></button>)}</> : <><input className="vocab-search" value={vocabSearch} onChange={e => { setVocabSearch(e.target.value); setVocabLimit(250) }} placeholder="Search hanzi, pinyin or meaning…"/><div className="level-filters">{[['all','All'],['1','HSK 1'],['2','HSK 2'],['3','HSK 3']].map(([value,label]) => <button key={value} className={vocabLevel === value ? 'selected' : ''} onClick={() => { setVocabLevel(value); setVocabLimit(250) }}>{label}</button>)}</div><div className="vocab-count">Showing {filteredVocabulary.length} of {vocabulary.length} loaded words</div><div className="vocab-list">{filteredVocabulary.slice(0,vocabLimit).map(word => <div className="vocab-row" key={word.id}><div><strong>{word.hanzi}</strong><small>{word.pinyin} · {word.meaning}</small></div><span className="vocab-level">L{word.hskLevel}</span><button aria-label={`Speak ${word.hanzi}`} onClick={() => { try { speakMandarin(word.hanzi) } catch { setNotice('Device speech is unavailable.') } }}><Volume2 size={18}/></button></div>)}</div>{filteredVocabulary.length > vocabLimit && <button className="secondary-button full" onClick={() => setVocabLimit(limit => limit + 250)}>Show next 250 words</button>}<p className="vocab-attribution">Syllabus-derived vocabulary data: <a href="https://hearmandarin.com/datasets/" target="_blank" rel="noreferrer">HearMandarin · CC BY 4.0</a></p></>}</section>}

      {tab === 'review' && <section className="page"><div className="eyebrow">MAKE IT STICK</div><h1>Revision room</h1><p className="muted">Bring useful words back to mind at the right time.</p><div className="review-card"><Brain size={30}/><h2>Daily review</h2><p>Your saved vocabulary and spaced-repetition deck will appear here as you learn.</p><div className="review-count"><strong>{dueWords}</strong><span>words due today</span></div><button className="primary-button" onClick={() => setTab('learn')}>Learn your first words</button></div><div className="tip-box"><RotateCcw size={18}/><span>Revision will use a spaced-repetition schedule. Words you find difficult will return sooner.</span></div></section>}

      {tab === 'tutor' && <section className="page tutor-page"><div className="eyebrow">YOUR AI LANGUAGE PARTNER</div><h1>Chat with Bao</h1><p className="muted">Ask questions, practise Mandarin, or request a simpler explanation.</p><div className="chat-window">{chat.map((message, index) => <div className={`chat-message ${message.role}`} key={index}><div className="chat-avatar">{message.role === 'assistant' ? '🐼' : 'A'}</div><div className="chat-bubble">{message.content}</div></div>)}{chatBusy && <div className="muted typing">Bao is thinking…</div>}</div><form className="chat-compose" onSubmit={e => { e.preventDefault(); void sendMessage() }}><input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Ask Bao something…" /><button className="send-button" disabled={!chatInput.trim() || chatBusy}><ChevronRight/></button></form><div className="suggestions"><button onClick={() => setChatInput('Teach me how to introduce myself in Mandarin.')}>Introduce myself</button><button onClick={() => setChatInput('Explain the difference between nǐ hǎo and nín hǎo.')}>Explain a phrase</button></div></section>}

      {tab === 'profile' && <section className="page"><div className="eyebrow">YOUR ACCOUNT</div><h1>My progress</h1><div className="profile-card"><div className="profile-avatar">🐼</div><h2>Mandarin learner</h2><p className="muted">Foundation · HSK 1 · HSK 2 · HSK 3 pathway</p></div><div className="stats-grid"><div className="stat-card"><strong>{completedCount}</strong><small>Lessons completed</small></div><div className="stat-card"><strong>{totalAttempts}</strong><small>Lesson attempts</small></div></div><div className="settings-list"><div><span>Application version</span><b>1.0.0</b></div><div><span>Learning mode</span><b>Offline-first</b></div><div><span>Pronunciation</span><b>Device TTS + microphone where supported</b></div><div><span>Curriculum standard</span><b>HSK 3.0 Levels 1–3</b></div><div><span>AI tutor</span><b>Configurable</b></div></div><button className="secondary-button full" onClick={installApp}>Install Learn Chinese <ChevronRight size={17}/></button></section>}
    </main>

    <nav className="bottom-nav">
      <NavButton active={tab === 'home'} onClick={() => setTab('home')} icon={<House/>} label="Home"/>
      <NavButton active={tab === 'learn'} onClick={() => setTab('learn')} icon={<BookOpen/>} label="Learn"/>
      <NavButton active={tab === 'review'} onClick={() => setTab('review')} icon={<Brain/>} label="Review"/>
      <NavButton active={tab === 'tutor'} onClick={() => setTab('tutor')} icon={<MessageCircle/>} label="Tutor"/>
      <NavButton active={tab === 'profile'} onClick={() => setTab('profile')} icon={<ChartNoAxesColumnIncreasing/>} label="Progress"/>
    </nav>
    <button className="install-fab" onClick={installApp} aria-label="Install app"><Menu size={18}/></button>
  </div>
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: ReactNode; label: string }) {
  return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>{icon}<span>{label}</span></button>
}
