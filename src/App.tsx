import { useCallback, useEffect, useRef, useState } from 'react'
import { countries, type Country } from './countries'
import './App.css'

type GameLength = 10 | 20 | 25 | 'all'
type Question = Country & { choices: string[] }
type GamePhase = 'ready' | 'playing' | 'complete'

const QUESTION_SECONDS = 15

function shuffle<T>(items: T[]) {
  const shuffled = [...items]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }

  return shuffled
}

function makeQuestions(length: GameLength): Question[] {
  const selected = shuffle(countries).slice(0, length === 'all' ? countries.length : length)
  const capitals = countries.map((country) => country.capital)

  return selected.map((country) => {
    const wrongAnswers = shuffle(capitals.filter((capital) => capital !== country.capital)).slice(0, 3)

    return { ...country, choices: shuffle([country.capital, ...wrongAnswers]) }
  })
}

function flagEmoji(code: string) {
  return [...code.toUpperCase()]
    .map((letter) => String.fromCodePoint(letter.charCodeAt(0) + 127397))
    .join('')
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0')
  const remainder = (seconds % 60).toString().padStart(2, '0')
  return `${minutes}:${remainder}`
}

function App() {
  const [gameLength, setGameLength] = useState<GameLength>(25)
  const [phase, setPhase] = useState<GamePhase>('ready')
  const [questions, setQuestions] = useState<Question[]>([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [score, setScore] = useState(0)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [streak, setStreak] = useState(0)
  const [hasAnswered, setHasAnswered] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const advanceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  const startGame = () => {
    if (advanceTimeout.current) clearTimeout(advanceTimeout.current)
    setQuestions(makeQuestions(gameLength))
    setQuestionIndex(0)
    setSecondsLeft(QUESTION_SECONDS)
    setElapsedSeconds(0)
    setScore(0)
    setCorrectAnswers(0)
    setStreak(0)
    setHasAnswered(false)
    setSelectedAnswer(null)
    setPhase('playing')
  }

  const advanceQuestion = useCallback(() => {
    if (advanceTimeout.current) {
      clearTimeout(advanceTimeout.current)
      advanceTimeout.current = null
    }

    if (questionIndex + 1 >= questions.length) {
      setPhase('complete')
      return
    }

    setQuestionIndex((current) => current + 1)
    setSecondsLeft(QUESTION_SECONDS)
    setSelectedAnswer(null)
    setHasAnswered(false)
  }, [questionIndex, questions.length])

  const submitAnswer = useCallback((answer: string | null) => {
    const question = questions[questionIndex]
    if (!question || hasAnswered) return

    setHasAnswered(true)
    setSelectedAnswer(answer)
    if (answer === question.capital) {
      const nextStreak = streak + 1
      setCorrectAnswers((current) => current + 1)
      setScore((current) => current + 100 + Math.min(streak, 4) * 25)
      setStreak(nextStreak)
    } else {
      setStreak(0)
    }

    advanceTimeout.current = setTimeout(advanceQuestion, 3000)
  }, [advanceQuestion, hasAnswered, questionIndex, questions, streak])

  useEffect(() => {
    if (phase !== 'playing' || hasAnswered) return

    const timer = setTimeout(() => {
      if (secondsLeft <= 1) {
        submitAnswer(null)
      } else {
        setSecondsLeft((current) => current - 1)
      }
    }, 1000)

    return () => clearTimeout(timer)
  }, [hasAnswered, phase, secondsLeft, submitAnswer])

  useEffect(() => {
    if (phase !== 'playing') return

    const timer = setInterval(() => setElapsedSeconds((current) => current + 1), 1000)
    return () => clearInterval(timer)
  }, [phase])

  useEffect(() => () => {
    if (advanceTimeout.current) clearTimeout(advanceTimeout.current)
  }, [])

  const question = questions[questionIndex]
  const progress = questions.length ? ((questionIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100 : 0
  const timerUrgent = secondsLeft <= 5
  const answeredQuestions = Math.min(questions.length, questionIndex + (hasAnswered ? 1 : 0))

  const choiceClass = (choice: string) => {
    if (!hasAnswered) return 'answer-option'
    if (choice === question?.capital) return 'answer-option is-correct'
    if (choice === selectedAnswer) return 'answer-option is-wrong'
    return 'answer-option is-muted'
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <span className="brand">
          <span className="brand-globe" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" /><ellipse cx="18" cy="18" rx="6" ry="14" /><path d="M4 18h28M7 10h22M7 26h22" /></svg></span>
          Capital cities
        </span>
        <span className="brand-note">WORLD QUIZ</span>
      </header>
      <section className="game-section" aria-label="Capital cities quiz">
        {phase === 'ready' && (
          <div className="game-card setup-card">
            <div className="setup-illustration" aria-hidden="true">
              <span className="globe-orbit orbit-a" /><span className="globe-orbit orbit-b" />
              <div className="setup-globe">
                <svg viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="47" />
                  <ellipse cx="60" cy="60" rx="20" ry="47" />
                  <path d="M13 60h94M20 39h80M20 81h80" />
                  <path className="land-shape" d="m35 31 8-7 12 3 4 8-6 5-2 9-8 2-4 9-8-4 2-9-5-7 3-6zm33 3 9-5 11 5 4 10-7 5-2 11-7 2-2 9-7-5-2-10-6-5 3-8-4-5zM48 77l8-5 7 5-2 11-6 9-5-5z" />
                </svg>
              </div>
              <span className="globe-spark spark-a">✦</span><span className="globe-spark spark-b">✦</span>
            </div>
            <h1>Capital cities quiz</h1>
            <div className="length-label">Questions</div>
              <div className="length-options" role="group" aria-label="Number of questions">
                {([10, 20, 25, 'all'] as const).map((length) => (
                  <button key={length} className={`length-option ${gameLength === length ? 'is-selected' : ''}`} onClick={() => setGameLength(length)}>
                    {length === 'all' ? 'All 195' : length}
                  </button>
                ))}
              </div>
            <button className="primary-button" onClick={startGame}>Start quiz</button>
          </div>
        )}

        {phase === 'playing' && question && (
          <div key={questionIndex} className="game-card quiz-card">
            <div className="quiz-topline"><span>{questionIndex + 1} / {questions.length}</span><span className={timerUrgent ? 'timer-urgent' : ''}>Time&nbsp; 00:{secondsLeft.toString().padStart(2, '0')}</span><span>Score&nbsp; {score.toLocaleString()}</span></div>
            <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
            <div className="quiz-content">
              <div className="question-block">
                <div className="country-flag" aria-hidden="true">{flagEmoji(question.code)}</div>
                <h3>What is the capital of {question.name}?</h3>
              </div>
              <div className="answer-grid">
                {question.choices.map((choice, index) => (
                  <button key={choice} className={choiceClass(choice)} onClick={() => submitAnswer(choice)} disabled={hasAnswered}>
                    <span className="choice-letter">{String.fromCharCode(65 + index)}</span><span>{choice}</span>
                    {hasAnswered && choice === question.capital && <span className="answer-mark">✓</span>}
                    {hasAnswered && choice === selectedAnswer && choice !== question.capital && <span className="answer-mark">×</span>}
                  </button>
                ))}
              </div>
              {hasAnswered && (
                <div className={`feedback-line ${selectedAnswer === question.capital ? 'feedback-correct' : 'feedback-wrong'}`} role="status" aria-live="polite">
                  <span className="feedback-icon" aria-hidden="true">{selectedAnswer === question.capital ? '✓' : '!'}</span>
                  <span className="feedback-copy">
                    <strong>{selectedAnswer === question.capital ? 'Correct!' : selectedAnswer ? 'Not quite' : "Time's up"}</strong>
                    <span>The correct answer is: <b>{question.capital}</b></span>
                  </span>
                </div>
              )}
            </div>
            <div className="quiz-actions">
              <button className="secondary-button" onClick={() => {
                if (advanceTimeout.current) clearTimeout(advanceTimeout.current)
                setPhase('ready')
              }}>← Back</button>
              <button className="next-button" onClick={advanceQuestion} disabled={!hasAnswered}>
                {questionIndex + 1 === questions.length ? 'Finish' : 'Next'} <span aria-hidden="true">→</span>
              </button>
              <button className="quit-button" onClick={() => {
                if (advanceTimeout.current) clearTimeout(advanceTimeout.current)
                setPhase('complete')
              }}>Quit</button>
            </div>
          </div>
        )}

        {phase === 'complete' && (
          <div className="game-card results-card">
            <h2>Quiz complete</h2>
            <div className="results-stats">
              <div><span>Score</span><strong>{score.toLocaleString()}</strong></div>
              <div><span>Correct</span><strong>{correctAnswers}{answeredQuestions > 0 && ` / ${answeredQuestions}`}</strong></div>
              <div><span>Time</span><strong>{formatTime(elapsedSeconds)}</strong></div>
            </div>
            <button className="primary-button" onClick={startGame}>Play again</button>
          </div>
        )}
      </section>
    </main>
  )
}

export default App
