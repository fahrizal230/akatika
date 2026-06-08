import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Home,
  Lightbulb,
  Medal,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { stages } from "./data/questions";
import { usePianoMusic } from "./hooks/usePianoMusic";

const encouragements = [
  "Mantap, otak detektifmu menyala!",
  "Sip! Langkah hitungmu makin rapi.",
  "Keren, lanjutkan petualangannya!",
  "Hebat! Kamu membaca soal dengan teliti.",
];

const retryMessages = [
  "Hampir! Coba lihat petunjuknya pelan-pelan.",
  "Belum pas, tapi ini bagian serunya belajar.",
  "Ayo cek lagi operasi hitungnya.",
  "Tidak apa-apa, detektif matematika juga butuh latihan.",
];

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

function getBestScore(stageId) {
  if (typeof window === "undefined") return 0;
  return Number(window.localStorage.getItem(`math-adventure-best-stage-${stageId}`) || 0);
}

function saveBestScore(stageId, score) {
  if (typeof window === "undefined") return;
  const previous = getBestScore(stageId);
  if (score > previous) {
    window.localStorage.setItem(`math-adventure-best-stage-${stageId}`, String(score));
  }
}

function percent(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function App() {
  const { enabled, toggleMusic, playClick, playCorrect, playWrong } = usePianoMusic();
  const [screen, setScreen] = useState("home");
  const [activeStageId, setActiveStageId] = useState(1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [bestScores, setBestScores] = useState({});

  useEffect(() => {
    const scores = Object.fromEntries(stages.map((stage) => [stage.id, getBestScore(stage.id)]));
    setBestScores(scores);
  }, []);

  const activeStage = useMemo(
    () => stages.find((stage) => stage.id === activeStageId) ?? stages[0],
    [activeStageId],
  );

  const currentQuestion = activeStage.questions[questionIndex];
  const progress = percent(questionIndex + (answered ? 1 : 0), activeStage.questions.length);
  const correctCount = answers.filter((answer) => answer.correct).length;
  const resultPercent = percent(correctCount, activeStage.questions.length);

  function goHome() {
    playClick();
    setScreen("home");
    setQuestionIndex(0);
    setSelectedIndex(null);
    setAnswered(false);
    setShowHint(false);
    setAnswers([]);
  }

  function startStage(stageId) {
    playClick();
    setActiveStageId(stageId);
    setQuestionIndex(0);
    setSelectedIndex(null);
    setAnswered(false);
    setShowHint(false);
    setAnswers([]);
    setScreen("play");
  }

  function selectOption(index) {
    if (answered) return;
    playClick();
    setSelectedIndex(index);
  }

  function submitAnswer() {
    if (selectedIndex === null || answered) return;

    const correct = selectedIndex === currentQuestion.answerIndex;
    const nextAnswers = [
      ...answers,
      {
        questionId: currentQuestion.id,
        selectedIndex,
        correct,
      },
    ];

    setAnswered(true);
    setAnswers(nextAnswers);

    if (correct) {
      playCorrect();
      confetti({
        particleCount: 70,
        spread: 72,
        origin: { y: 0.72 },
      });
    } else {
      playWrong();
    }
  }

  function goNext() {
    playClick();
    const isLast = questionIndex === activeStage.questions.length - 1;

    if (isLast) {
      const finalCorrect = answers.filter((answer) => answer.correct).length;
      const finalScore = percent(finalCorrect, activeStage.questions.length);
      saveBestScore(activeStage.id, finalScore);
      setBestScores((previous) => ({
        ...previous,
        [activeStage.id]: Math.max(previous[activeStage.id] || 0, finalScore),
      }));
      setScreen("result");
      if (finalScore >= 80) {
        confetti({ particleCount: 140, spread: 100, origin: { y: 0.65 } });
      }
      return;
    }

    setQuestionIndex((value) => value + 1);
    setSelectedIndex(null);
    setAnswered(false);
    setShowHint(false);
  }

  function retryStage() {
    startStage(activeStage.id);
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-5 text-amber-950 sm:px-6 lg:px-8">
      <Decorations />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-40px)] max-w-7xl flex-col">
        <Header enabled={enabled} toggleMusic={toggleMusic} screen={screen} goHome={goHome} />

        <AnimatePresence mode="wait">
          {screen === "home" && (
            <HomeScreen
              key="home"
              startStage={startStage}
              bestScores={bestScores}
              enabled={enabled}
              toggleMusic={toggleMusic}
            />
          )}

          {screen === "play" && currentQuestion && (
            <PlayScreen
              key={`${activeStage.id}-${questionIndex}`}
              stage={activeStage}
              question={currentQuestion}
              questionIndex={questionIndex}
              progress={progress}
              selectedIndex={selectedIndex}
              answered={answered}
              showHint={showHint}
              setShowHint={setShowHint}
              selectOption={selectOption}
              submitAnswer={submitAnswer}
              goNext={goNext}
              correctCount={correctCount}
            />
          )}

          {screen === "result" && (
            <ResultScreen
              key="result"
              stage={activeStage}
              answers={answers}
              resultPercent={resultPercent}
              correctCount={correctCount}
              retryStage={retryStage}
              goHome={goHome}
              startStage={startStage}
              bestScore={bestScores[activeStage.id] || 0}
            />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function Header({ enabled, toggleMusic, screen, goHome }) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-white/70 bg-white/60 p-3 shadow-xl shadow-amber-900/5 backdrop-blur-xl">
      <button
        type="button"
        onClick={goHome}
        className="group inline-flex items-center gap-3 rounded-full bg-amber-950 px-4 py-3 text-sm font-black text-white shadow-lg shadow-amber-900/20 transition hover:-translate-y-0.5 hover:bg-amber-800"
      >
        {screen === "home" ? <Sparkles className="h-5 w-5" /> : <Home className="h-5 w-5" />}
        Math Adventure SD
      </button>

      <div className="flex flex-wrap items-center gap-2">
        
        <button
          type="button"
          onClick={toggleMusic}
          className={classNames(
            "inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-black shadow-lg transition hover:-translate-y-0.5",
            enabled
              ? "bg-sky-500 text-white shadow-sky-500/30"
              : "bg-white text-amber-900 shadow-amber-900/10",
          )}
          aria-label={enabled ? "Matikan musik piano" : "Nyalakan musik piano"}
        >
          {enabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          {enabled ? "Musik On" : "Musik Off"}
        </button>
      </div>
    </header>
  );
}

function HomeScreen({ startStage, bestScores, enabled, toggleMusic }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35 }}
      className="grid flex-1 items-top gap-6 lg:grid-cols-[1.05fr_0.95fr]"
    >
      <div className="rounded-[2.5rem] border border-white/70 bg-white/70 p-6 shadow-2xl shadow-amber-900/10 backdrop-blur-xl sm:p-8 lg:p-10">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-black text-amber-800">
          <Medal className="h-5 w-5" />
          Game pemecahan masalah matematika kelas IV
        </div>
        <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-amber-950 sm:text-5xl lg:text-6xl">
          AKATIKA
        </h1>
        <h5 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-amber-500 sm:text-5xl lg:text-4xl">
          Aku Jago Matematika
        </h5>
        <p className="mt-5 max-w-2xl text-lg font-semibold leading-8 text-amber-900/80">
          Bantu para karakter menyelesaikan misi jenang, batik, pasar tradisional,
          permainan egrang, gobak sodor, dan ruang pameran budaya. Pilih jawaban,
          pakai petunjuk saat buntu, lalu kumpulkan bintang!
        </p>

        

        <button
          type="button"
          onClick={enabled ? undefined : toggleMusic}
          className="mt-7 inline-flex items-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-black text-amber-950 shadow-lg shadow-amber-900/10 transition hover:-translate-y-0.5"
        >
          {enabled ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          {enabled ? "Piano sudah menemani" : "Nyalakan piano sebelum mulai"}
        </button>
      </div>

      <div className="grid gap-4">
        {stages.map((stage) => (
          <motion.article
            key={stage.id}
            whileHover={{ y: -5, scale: 1.01 }}
            className="card-glow overflow-hidden rounded-[2rem] border border-white/80 bg-white/75 shadow-xl backdrop-blur-xl"
          >
            <div className="batik-pattern border-b border-amber-100 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex rounded-full bg-amber-950 px-3 py-1 text-xs font-black uppercase tracking-wider text-white">
                    {stage.badge}
                  </span>
                  <h2 className="mt-3 text-2xl font-black text-amber-950">{stage.title}</h2>
                  <p className="mt-1 font-bold text-amber-800">{stage.subtitle}</p>
                </div>
                <div className="rounded-2xl bg-white/80 p-4 text-center shadow-lg">
                  <Trophy className="mx-auto h-7 w-7 text-amber-500" />
                  <p className="mt-1 text-xs font-black text-amber-700">Best</p>
                  <p className="text-xl font-black text-amber-950">{bestScores[stage.id] || 0}%</p>
                </div>
              </div>
            </div>

            <div className="p-5">
              <p className="min-h-12 text-sm font-semibold leading-6 text-amber-900/75">
                {stage.description}
              </p>
              <button
                type="button"
                onClick={() => startStage(stage.id)}
                className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-4 text-base font-black text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                Mulai {stage.title.split(":")[0]}
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </motion.section>
  );
}

function FeatureCard({ icon, title, text }) {
  return (
    <div className="rounded-3xl border border-white/80 bg-white/65 p-4 shadow-lg shadow-amber-900/5">
      <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
        {icon}
      </div>
      <h3 className="font-black text-amber-950">{title}</h3>
      <p className="mt-1 text-sm font-semibold text-amber-900/70">{text}</p>
    </div>
  );
}

function PlayScreen({
  stage,
  question,
  questionIndex,
  progress,
  selectedIndex,
  answered,
  showHint,
  setShowHint,
  selectOption,
  submitAnswer,
  goNext,
  correctCount,
}) {
  const message = answered
    ? selectedIndex === question.answerIndex
      ? encouragements[questionIndex % encouragements.length]
      : retryMessages[questionIndex % retryMessages.length]
    : "Baca cerita dulu, lalu pilih jawaban yang paling tepat.";

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3 }}
      className="mx-auto grid w-full max-w-5xl flex-1 content-center gap-5"
    >
      <div className="rounded-[2rem] border border-white/70 bg-white/70 p-4 shadow-xl shadow-amber-900/5 backdrop-blur-xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-black uppercase tracking-widest text-sky-700">{stage.title}</p>
            <h2 className="text-2xl font-black text-amber-950">
              Soal {questionIndex + 1} dari {stage.questions.length}
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-black text-amber-800">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            Benar: {correctCount}
          </div>
        </div>
        <div className="h-4 overflow-hidden rounded-full bg-white shadow-inner">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.45 }}
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.86fr_1.14fr]">
        <aside className="rounded-[2rem] border border-white/75 bg-white/75 p-5 shadow-xl shadow-amber-900/5 backdrop-blur-xl">
          <div className="mb-4 inline-flex rounded-full bg-sky-100 px-4 py-2 text-xs font-black uppercase tracking-wider text-sky-800">
            Indikator
          </div>
          <h3 className="text-xl font-black leading-tight text-amber-950">{question.indicator}</h3>
          <p className="mt-3 rounded-3xl bg-amber-50 p-4 text-sm font-bold leading-6 text-amber-900/75">
            {question.source}
          </p>

          <div className="mt-5 rounded-[1.5rem] bg-gradient-to-br from-amber-400 to-orange-500 p-5 text-white shadow-lg shadow-orange-500/20">
            <p className="text-sm font-black uppercase tracking-widest opacity-80">Misi kecil</p>
            <p className="mt-2 text-lg font-black leading-7">Cari langkahnya, bukan cuma jawabannya.</p>
          </div>
        </aside>

        <section className="rounded-[2rem] border border-white/75 bg-white/80 p-5 shadow-2xl shadow-amber-900/10 backdrop-blur-xl sm:p-6">
          <div className="rounded-[1.8rem] bg-gradient-to-br from-white to-amber-50 p-5 shadow-inner">
            <p className="text-base font-bold leading-8 text-amber-950 sm:text-lg">{question.story}</p>
            <p className="mt-4 rounded-2xl bg-sky-100 p-4 text-base font-black leading-7 text-sky-950">
              {question.ask}
            </p>
          </div>

          {stage.id === 1 && question.polyaSteps && (
            <PolyaGuide key={question.id} steps={question.polyaSteps} />
          )}

          <div className="mt-5 grid gap-3">
            {question.options.map((option, index) => {
              const isSelected = selectedIndex === index;
              const isCorrect = question.answerIndex === index;
              const optionState = answered
                ? isCorrect
                  ? "correct"
                  : isSelected
                    ? "wrong"
                    : "idle"
                : isSelected
                  ? "selected"
                  : "idle";

              return (
                <button
                  type="button"
                  key={option}
                  onClick={() => selectOption(index)}
                  className={classNames(
                    "flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left font-black shadow-sm transition",
                    optionState === "selected" &&
                      "border-sky-400 bg-sky-50 text-sky-950 shadow-sky-100",
                    optionState === "correct" &&
                      "border-emerald-400 bg-emerald-50 text-emerald-950 shadow-emerald-100",
                    optionState === "wrong" && "border-rose-400 bg-rose-50 text-rose-950 shadow-rose-100",
                    optionState === "idle" &&
                      "border-white bg-white text-amber-950 hover:-translate-y-0.5 hover:border-amber-200 hover:bg-amber-50",
                  )}
                  disabled={answered}
                >
                  <span
                    className={classNames(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-sm font-black",
                      optionState === "correct" && "bg-emerald-500 text-white",
                      optionState === "wrong" && "bg-rose-500 text-white",
                      optionState === "selected" && "bg-sky-500 text-white",
                      optionState === "idle" && "bg-amber-100 text-amber-800",
                    )}
                  >
                    {answered && isCorrect ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : answered && isSelected ? (
                      <XCircle className="h-5 w-5" />
                    ) : (
                      String.fromCharCode(65 + index)
                    )}
                  </span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
         

            {answered ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-950 px-5 py-3 text-sm font-black text-white shadow-lg shadow-amber-900/20 transition hover:-translate-y-0.5 hover:bg-amber-800"
              >
                {questionIndex === stage.questions.length - 1 ? "Lihat hasil" : "Soal berikutnya"}
                <ArrowRight className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={submitAnswer}
                disabled={selectedIndex === null}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none"
              >
                Cek jawaban
                <CheckCircle2 className="h-5 w-5" />
              </button>
            )}
          </div>

          <AnimatePresence>
            {(showHint || answered) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-5 rounded-[1.5rem] border border-amber-200 bg-amber-50 p-4"
              >
                <p className="font-black text-amber-950">{message}</p>
                {showHint && <p className="mt-2 font-semibold leading-7 text-amber-900/80">💡 {question.hint}</p>}
                {answered && (
                  <p className="mt-2 font-semibold leading-7 text-amber-900/80">
                    ✅ Pembahasan: {question.explanation}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </motion.section>
  );
}


function PolyaGuide({ steps }) {
  const [visibleCount, setVisibleCount] = useState(1);
  const visibleSteps = steps.slice(0, visibleCount);
  const allVisible = visibleCount >= steps.length;

  function handleNextStep() {
    setVisibleCount((count) => (count >= steps.length ? 1 : count + 1));
  }

  return (
    <div className="mt-5 overflow-hidden rounded-[1.75rem] border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-amber-50 p-4 shadow-lg shadow-sky-900/5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-black uppercase tracking-wider text-sky-800">
            <Sparkles className="h-4 w-4" />
            Panduan Polya
          </div>
          <h4 className="mt-2 text-xl font-black text-amber-950">Buka langkahnya satu per satu</h4>
          <p className="mt-1 text-sm font-semibold leading-6 text-amber-900/75">
            Anak diajak membaca soal seperti detektif: diketahui, ditanyakan, rencana, hitung, lalu cek jawaban.
          </p>
        </div>
        <div className="rounded-2xl bg-white px-4 py-3 text-center shadow-md shadow-amber-900/5">
          <p className="text-xs font-black uppercase tracking-widest text-amber-700">Langkah</p>
          <p className="text-2xl font-black text-amber-950">
            {visibleCount}/{steps.length}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <AnimatePresence initial={false}>
          {visibleSteps.map((step, index) => (
            <motion.article
              key={`${step.title}-${index}`}
              initial={{ opacity: 0, x: -18, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 18, scale: 0.98 }}
              transition={{ duration: 0.28, delay: index * 0.03 }}
              className="group rounded-3xl border border-white bg-white/85 p-4 shadow-md shadow-amber-900/5"
            >
              <div className="flex gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-500 text-2xl shadow-lg shadow-sky-500/20">
                  {step.icon}
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-sky-700">
                    {index + 1}. {step.title}
                  </p>
                  <h5 className="mt-1 font-black text-amber-950">{step.label}</h5>
                  <p className="mt-1 text-sm font-semibold leading-6 text-amber-900/80">{step.detail}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={handleNextStep}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 px-4 py-3 text-sm font-black text-white shadow-lg shadow-sky-500/25 transition hover:-translate-y-0.5 hover:bg-sky-600 sm:w-auto"
      >
        {allVisible ? "Ulangi" : `Tampilkan ${steps[visibleCount].title}`}
        {allVisible ? <RotateCcw className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
      </button>
    </div>
  );
}

function ResultScreen({
  stage,
  answers,
  resultPercent,
  correctCount,
  retryStage,
  goHome,
  startStage,
  bestScore,
}) {
  const grade = resultPercent >= 80 ? "Juara Hitung!" : resultPercent >= 60 ? "Bagus, lanjut latih!" : "Ayo coba lagi!";
  const nextStage = stages.find((item) => item.id !== stage.id && item.id > stage.id);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mx-auto grid w-full max-w-6xl flex-1 content-center gap-5 lg:grid-cols-[0.8fr_1.2fr]"
    >
      <div className="rounded-[2.5rem] border border-white/75 bg-white/75 p-6 text-center shadow-2xl shadow-amber-900/10 backdrop-blur-xl">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-xl shadow-orange-500/25">
          <Trophy className="h-12 w-12" />
        </div>
        <p className="mt-5 text-sm font-black uppercase tracking-widest text-sky-700">{stage.title}</p>
        <h2 className="mt-2 text-4xl font-black text-amber-950">{grade}</h2>
        <p className="mt-3 text-lg font-bold text-amber-900/75">
          Kamu menjawab benar {correctCount} dari {stage.questions.length} soal.
        </p>

        <div className="mx-auto mt-6 flex h-36 w-36 items-center justify-center rounded-full bg-white shadow-inner ring-8 ring-amber-100">
          <span className="text-4xl font-black text-amber-950">{resultPercent}%</span>
        </div>
        <p className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-black text-amber-900">
          Skor terbaik stage ini: {bestScore}%
        </p>

        <div className="mt-6 grid gap-3">
          {nextStage && (
            <button
              type="button"
              onClick={() => startStage(nextStage.id)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-4 font-black text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5"
            >
              Lanjut ke Stage 2
              <ArrowRight className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={retryStage}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-950 px-5 py-4 font-black text-white shadow-lg shadow-amber-900/20 transition hover:-translate-y-0.5 hover:bg-amber-800"
          >
            <RotateCcw className="h-5 w-5" />
            Ulangi stage ini
          </button>
          <button
            type="button"
            onClick={goHome}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 font-black text-amber-950 shadow-lg shadow-amber-900/10 transition hover:-translate-y-0.5"
          >
            <Home className="h-5 w-5" />
            Kembali ke beranda
          </button>
        </div>
      </div>

      <div className="rounded-[2.5rem] border border-white/75 bg-white/75 p-5 shadow-2xl shadow-amber-900/10 backdrop-blur-xl sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-black uppercase tracking-widest text-amber-700">Review Jawaban</p>
            <h3 className="text-2xl font-black text-amber-950">Cek lagi langkah hitungmu</h3>
          </div>
          <Sparkles className="h-8 w-8 text-amber-500" />
        </div>

        <div className="max-h-[600px] space-y-3 overflow-y-auto pr-1">
          {stage.questions.map((question, index) => {
            const answer = answers.find((item) => item.questionId === question.id);
            const correct = answer?.correct;
            const selected = answer ? question.options[answer.selectedIndex] : "Belum dijawab";
            const expected = question.options[question.answerIndex];

            return (
              <article key={question.id} className="rounded-3xl bg-white p-4 shadow-md shadow-amber-900/5">
                <div className="flex items-start gap-3">
                  <div
                    className={classNames(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white",
                      correct ? "bg-emerald-500" : "bg-rose-500",
                    )}
                  >
                    {correct ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-black text-amber-950">
                      Soal {index + 1} • {question.indicator}
                    </p>
                    <p className="mt-1 text-sm font-semibold leading-6 text-amber-900/75">
                      Jawabanmu: {selected}
                    </p>
                    {!correct && (
                      <p className="mt-1 text-sm font-semibold leading-6 text-emerald-800">
                        Jawaban benar: {expected}
                      </p>
                    )}
                    <p className="mt-2 text-sm font-semibold leading-6 text-amber-900/80">
                      {question.explanation}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}

function Decorations() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="animated-blob absolute -left-20 top-20 h-56 w-56 rounded-full bg-amber-300/30 blur-3xl" />
      <div className="animated-blob absolute -right-16 top-28 h-72 w-72 rounded-full bg-sky-300/35 blur-3xl" />
      <div className="absolute bottom-8 left-10 hidden text-6xl opacity-70 float-slow sm:block">🎋</div>
      <div className="absolute right-12 top-32 hidden text-6xl opacity-70 float-delay md:block">🧮</div>
      <div className="sparkle absolute left-[48%] top-24 hidden text-4xl md:block">✨</div>
      <div className="absolute bottom-16 right-[18%] hidden text-6xl opacity-70 float-slow lg:block">🎪</div>
    </div>
  );
}

export default App;
