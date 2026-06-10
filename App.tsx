import React, { useState, useEffect, useRef } from "react";
import { 
  BookOpen, 
  Volume2, 
  Brain, 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  ArrowRight, 
  Info, 
  Users, 
  Sparkles, 
  ChevronRight, 
  Languages, 
  Check, 
  BookMarked,
  User,
  Zap,
  VolumeX,
  Smile,
  Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { 
  paragraphSentences, 
  futuroSimpleVerbs, 
  futuroPerfectoVerbs, 
  quizGame1, 
  quizGame2,
  Sentence,
  VerbItem,
  QuizQuestion
} from "./data";

// Synthetic sound helper using Web Audio API
function playQuizSound(type: "correct" | "wrong" | "click" | "victory") {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    if (type === "click") {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.setValueAtTime(450, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } else if (type === "correct") {
      // Pleasant high double tone
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
      osc1.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.08); // E5
      
      osc2.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.04); // G5
      
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      
      osc1.start();
      osc2.start();
      osc1.stop(audioCtx.currentTime + 0.35);
      osc2.stop(audioCtx.currentTime + 0.35);
    } else if (type === "wrong") {
      // Low sliding buzz sound
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.frequency.setValueAtTime(180, audioCtx.currentTime);
      osc.frequency.linearRampToValueAtTime(90, audioCtx.currentTime + 0.3);
      
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === "victory") {
      // Triad trumpet-like fanfare
      const freqs = [261.63, 329.63, 392.00, 523.25, 659.25, 1046.50];
      freqs.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.connect(g);
        g.connect(audioCtx.destination);
        
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + idx * 0.06);
        g.gain.setValueAtTime(0.06, audioCtx.currentTime + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + idx * 0.06 + 0.4);
        
        osc.start(audioCtx.currentTime + idx * 0.06);
        osc.stop(audioCtx.currentTime + idx * 0.06 + 0.4);
      });
    }
  } catch (error) {
    console.debug("Web Audio API not supported/permitted until user gesture:", error);
  }
}

export default function App() {
  // Navigation / Reading State
  const [selectedSentence, setSelectedSentence] = useState<Sentence | null>(null);
  const [readProgress, setReadProgress] = useState<string[]>([]);
  const [favoriteSentences, setFavoriteSentences] = useState<string[]>([]);
  const [textSpeaking, setTextSpeaking] = useState<string | null>(null);
  const [isTTSMuted, setIsTTSMuted] = useState(false);

  // Grammar Sidebar State
  const [grammarTab, setGrammarTab] = useState<"simple" | "perfecto" | "diff">("simple");

  // Multiplayer Game State
  const [player1Name, setPlayer1Name] = useState("Խաղացող 1");
  const [player2Name, setPlayer2Name] = useState("Խաղացող 2");
  const [isGameConfigured, setIsGameConfigured] = useState(false);
  
  const [currentGameId, setCurrentGameId] = useState<1 | 2>(1); // Game 1: Verabs, Game 2: Sentences
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [turn, setTurn] = useState<"p1" | "p2">("p1"); // alternates turns
  
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);

  // Timer state for quizzes
  const [timeLeft, setTimeLeft] = useState(15);
  const [timerActive, setTimerActive] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Confetti effect for victory
  const [confetti, setConfetti] = useState<{ id: number; x: number; y: number; color: string }[]>([]);

  // Initialize Speech Synthesis setting
  useEffect(() => {
    // Load tracking states from local storage
    const savedRead = localStorage.getItem("read_progress");
    if (savedRead) setReadProgress(JSON.parse(savedRead));

    const savedFavs = localStorage.getItem("fav_sentences");
    if (savedFavs) setFavoriteSentences(JSON.parse(savedFavs));
  }, []);

  // Save read progress
  const toggleReadProgress = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let updated: string[];
    if (readProgress.includes(id)) {
      updated = readProgress.filter((item) => item !== id);
    } else {
      updated = [...readProgress, id];
    }
    setReadProgress(updated);
    localStorage.setItem("read_progress", JSON.stringify(updated));
  };

  // Toggle favorite sentence
  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    let updated: string[];
    if (favoriteSentences.includes(id)) {
      updated = favoriteSentences.filter((item) => item !== id);
    } else {
      updated = [...favoriteSentences, id];
    }
    setFavoriteSentences(updated);
    localStorage.setItem("fav_sentences", JSON.stringify(updated));
  };

  // Speak voice synthesizer API
  const speakSpanish = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (isTTSMuted) return;

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "es-ES";
      utterance.rate = 0.85; // Slow down slightly for easier comprehension

      utterance.onstart = () => setTextSpeaking(text);
      utterance.onend = () => setTextSpeaking(null);
      utterance.onerror = () => setTextSpeaking(null);

      window.speechSynthesis.speak(utterance);
    } else {
      console.warn("Speech synthesis not supported in this browser.");
    }
  };

  // Calculate stats
  const totalSentencesCount = paragraphSentences.flat().length;
  const readPercentage = Math.round((readProgress.length / totalSentencesCount) * 100);

  // Game configuration setup
  const handleStartGame = () => {
    playQuizSound("click");
    setP1Score(0);
    setP2Score(0);
    setTurn("p1");
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsAnswerRevealed(false);
    setQuizComplete(false);
    setIsGameConfigured(true);
    startQuestionTimer();
  };

  // Timer functionality
  const startQuestionTimer = () => {
    setTimeLeft(15);
    setTimerActive(true);
  };

  useEffect(() => {
    if (timerActive && timeLeft > 0 && !isAnswerRevealed && isGameConfigured && !quizComplete) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && !isAnswerRevealed && isGameConfigured && !quizComplete) {
      // Time run out treats as incorrect
      handleAnswerClick("");
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timeLeft, timerActive, isAnswerRevealed, isGameConfigured, quizComplete]);

  const activeQuestionsPool = currentGameId === 1 ? quizGame1 : quizGame2;
  const currentQuestion: QuizQuestion = activeQuestionsPool[currentQuestionIndex];

  // Handle quiz answer
  const handleAnswerClick = (answer: string) => {
    if (isAnswerRevealed) return;
    
    setSelectedAnswer(answer);
    setIsAnswerRevealed(true);
    setTimerActive(false);

    const isCorrect = answer === currentQuestion.correctAnswer;
    
    if (isCorrect) {
      playQuizSound("correct");
      if (turn === "p1") {
        setP1Score((s) => s + 1);
      } else {
        setP2Score((s) => s + 1);
      }
    } else {
      playQuizSound("wrong");
    }
  };

  // Handle next question transition
  const handleNextQuestion = () => {
    playQuizSound("click");
    
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex >= activeQuestionsPool.length) {
      // Game over
      setQuizComplete(true);
      playQuizSound("victory");
      triggerVictoryConfetti();
    } else {
      // Go to next question, switch turn
      setCurrentQuestionIndex(nextIndex);
      setTurn(turn === "p1" ? "p2" : "p1");
      setSelectedAnswer(null);
      setIsAnswerRevealed(false);
      startQuestionTimer();
    }
  };

  // Dynamic flying confetti particles
  const triggerVictoryConfetti = () => {
    const colors = ["#f59e0b", "#ec4899", "#06b6d4", "#10b981", "#8b5cf6"];
    const arr = Array.from({ length: 65 }).map((_, idx) => ({
      id: idx,
      x: Math.random() * 100, // percentage x-axis
      y: Math.random() * 50 + 10, // vertical scattering
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    setConfetti(arr);
    setTimeout(() => {
      setConfetti([]);
    }, 6000);
  };

  // Fast reset parameters
  const resetGameSession = () => {
    playQuizSound("click");
    setIsGameConfigured(false);
    setQuizComplete(false);
    setSelectedAnswer(null);
    setIsAnswerRevealed(false);
    setP1Score(0);
    setP2Score(0);
    setTurn("p1");
    setCurrentQuestionIndex(0);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-pink-100 selection:text-pink-900 pb-12">
      {/* Visual Confetti Canvas */}
      {confetti.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {confetti.map((p) => (
            <motion.div
              key={p.id}
              className="absolute w-3 h-3 rounded-sm opacity-90"
              style={{
                top: `${p.y}%`,
                left: `${p.x}%`,
                backgroundColor: p.color,
              }}
              initial={{ scale: 0, rotate: 0 }}
              animate={{
                scale: [1, 1.2, 0.8, 0],
                rotate: [0, 180, 360],
                y: ["0%", "80%"],
              }}
              transition={{
                duration: 2.5 + Math.random() * 1.5,
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      )}

      {/* Top Header Row with status details */}
      <header className="sticky top-0 bg-white/85 backdrop-blur-md border-b border-slate-200/80 z-40 transition-all">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shadow-sm shadow-blue-50">
              <Languages className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-heading text-slate-800 tracking-tight flex items-center gap-2">
                <span className="text-blue-600 font-extrabold pr-0.5">Linguo</span>
                <span className="text-slate-800 font-normal">Studio ES/AM</span>
                <span className="text-slate-300 font-normal">|</span>
                <span className="text-slate-500 font-normal text-sm md:text-base">Un viaje a España</span>
              </h1>
              <p className="text-xs text-slate-500 tracking-wide font-medium">
                Ինտերակտիվ ընթերցանություն, քերականական բանալիներ և 2 խաղացողի դուելներ
              </p>
            </div>
          </div>

          {/* Progress Tracker */}
          <div className="flex items-center gap-6 self-start md:self-auto w-full md:w-auto">
            <div className="flex-1 md:flex-none md:w-56">
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>Կարդացված է.</span>
                <span>{readProgress.length} / {totalSentencesCount} ({readPercentage}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-blue-600 h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${readPercentage}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {/* Mute pronunciation toggle */}
            <button
              onClick={() => setIsTTSMuted(!isTTSMuted)}
              className={`p-2 rounded-lg border transition-all ${
                isTTSMuted 
                  ? "bg-red-50 text-red-500 border-red-100 hover:bg-red-100" 
                  : "bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100"
              }`}
              title={isTTSMuted ? "Միացնել ձայնը" : "Անջատել ձայնը"}
              id="tts-mute-button"
            >
              {isTTSMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 w-full flex-grow">
        
        {/* LEFT COMPONENT: The Interactive Reader Story (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6" id="reader-story-section">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            
            {/* Box Header */}
            <div className="bg-slate-50 px-6 py-5 border-b border-slate-200/80 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-slate-600" />
                <h2 className="font-bold text-slate-800 font-heading">
                  Texto para leer — Un viaje a España
                </h2>
              </div>
              <span className="text-[10px] uppercase font-mono font-bold px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-md tracking-wider">
                Սեղմի՛ր նախադասության վրա
              </span>
            </div>

            {/* Paragraph body */}
            <div className="px-6 py-6 md:py-8 space-y-6 md:space-y-8">
              {paragraphSentences.map((paragraph, pIdx) => (
                <div key={pIdx} className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-400 text-xs font-mono font-medium border-b border-slate-100 pb-1 mb-2">
                    <span>ՊԱՐԲԵՐՈՒԹՅՈՒՆ {pIdx + 1}</span>
                  </div>
                  
                  {/* Sentences wrapper */}
                  <div className="leading-relaxed text-slate-700 flex flex-wrap gap-x-1.5 gap-y-3">
                    {paragraph.map((sentence) => {
                      const isOpened = selectedSentence?.id === sentence.id;
                      const isRead = readProgress.includes(sentence.id);
                      const isFav = favoriteSentences.includes(sentence.id);
                      const isSpeaking = textSpeaking === sentence.spanish;

                      return (
                        <div key={sentence.id} className="w-full relative">
                          <motion.div
                            id={`sent-${sentence.id}`}
                            onClick={() => {
                              setSelectedSentence(isOpened ? null : sentence);
                              if (!isRead) {
                                toggleReadProgress(sentence.id);
                              }
                              playQuizSound("click");
                            }}
                            className={`group relative p-3.5 md:p-4 rounded-xl border cursor-pointer transition-all ${
                              isOpened 
                                ? "bg-blue-50/70 text-slate-950 border-blue-300 shadow-sm ring-2 ring-blue-100" 
                                : isRead
                                  ? "bg-slate-50 border-slate-200/60 text-slate-500 hover:bg-blue-50/20 hover:border-blue-200"
                                  : "bg-white border-slate-200 text-slate-800 hover:bg-blue-50/20 hover:border-blue-250"
                            }`}
                            whileHover={{ scale: 1.005 }}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <span className="text-base md:text-lg font-medium leading-relaxed">
                                {sentence.spanish}
                              </span>
                              
                              <div className="flex items-center gap-1.5 mt-1 shrink-0">
                                {/* TTS speaker inline */}
                                <button
                                  onClick={(e) => speakSpanish(sentence.spanish, e)}
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isSpeaking 
                                      ? "bg-blue-600 text-white" 
                                      : "text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                                  }`}
                                  title="Լսել արտասանությունը"
                                >
                                  <Volume2 className={`w-4.5 h-4.5 ${isSpeaking ? "animate-pulse" : ""}`} />
                                </button>

                                {/* Favorite button */}
                                <button
                                  onClick={(e) => toggleFavorite(sentence.id, e)}
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isFav 
                                      ? "text-amber-500" 
                                      : "text-slate-300 hover:text-amber-500 hover:bg-amber-50"
                                  }`}
                                  title="Պահել սիրելիներում"
                                >
                                  <BookMarked className="w-4.5 h-4.5 fill-current" />
                                </button>

                                {/* Check read toggle */}
                                <button
                                  onClick={(e) => toggleReadProgress(sentence.id, e)}
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isRead 
                                      ? "text-emerald-500" 
                                      : "text-slate-200 hover:text-emerald-500 hover:bg-emerald-50"
                                  }`}
                                  title={isRead ? "Նշել չընթերցված" : "Նշել ընթերցված"}
                                >
                                  <CheckCircle2 className="w-4.5 h-4.5 fill-current" />
                                </button>
                              </div>
                            </div>
                            
                            {/* Simple visual indicator at bottom if read */}
                            {isRead && !isOpened && (
                              <span className="absolute bottom-1 right-2 inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            )}
                          </motion.div>

                          {/* Reveal translation box directly below sentence */}
                          <AnimatePresence>
                            {isOpened && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden mt-2 z-10"
                              >
                                <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-4 md:p-5 text-slate-800 space-y-4 shadow-sm">
                                  {/* Armenian Sentence */}
                                  <div className="flex items-start gap-2.5">
                                    <div className="mt-1 bg-blue-100 text-blue-600 rounded-lg p-1 shrink-0">
                                      <Languages className="w-4 h-4" />
                                    </div>
                                    <div>
                                      <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 font-sans mb-1">
                                        Հայերեն թարգմանություն
                                      </h4>
                                      <p className="text-base md:text-[17px] font-medium leading-relaxed font-sans text-slate-900">
                                        {sentence.armenian}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Grammatical Highlights */}
                                  {sentence.highlightedVerbs.length > 0 && (
                                    <div className="pt-3 border-t border-blue-100/60">
                                      <h5 className="text-[11px] font-bold text-blue-700 uppercase tracking-widest mb-2 flex items-center gap-1">
                                        <Brain className="w-3.5 h-3.5" />
                                        Գտված ապառնի բայեր.
                                      </h5>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {sentence.highlightedVerbs.map((v, vIdx) => (
                                          <div 
                                            key={vIdx} 
                                            className={`p-2.5 rounded-lg text-xs flex flex-col gap-1 border ${
                                              v.type === 'perfecto' 
                                                ? "bg-indigo-50 border-indigo-100 text-indigo-900" 
                                                : "bg-blue-50 border-blue-100 text-blue-900"
                                            }`}
                                          >
                                            <div className="flex justify-between items-center">
                                              <span className="font-mono text-sm font-bold">{v.spanish}</span>
                                              <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                                                v.type === 'perfecto' ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'
                                              }`}>
                                                {v.type === 'perfecto' ? 'Futuro Perfecto' : 'Futuro Simple'}
                                              </span>
                                            </div>
                                            <span className="font-sans text-slate-700">{v.armenian}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* Explanatory context */}
                                  <div className="bg-slate-100/65 rounded-lg p-3 text-xs text-slate-600 flex items-start gap-2">
                                    <Info className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                                    <p className="font-sans leading-relaxed">
                                      <strong>Կառուցվածքային նշում.</strong> {sentence.contextNotes}
                                    </p>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick interactive vocab list from text */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center md:text-left">
              <h3 className="font-heading font-bold text-lg flex items-center justify-center md:justify-start gap-2">
                <Sparkles className="w-5 h-5 text-yellow-300 animate-spin" style={{ animationDuration: '3s' }} />
                Ինտերակտիվ ուսուցում
              </h3>
              <p className="text-xs text-white/90 max-w-md">
                Յուրաքանչյուր նախադասություն ունի իր սիրելի պահելու հնարավորությունը, արտասանության նվագարկիչը և օգտակար քերականական բանալիները:
              </p>
            </div>
            <button 
              onClick={() => {
                // Focus on games sector
                const gameSec = document.getElementById("games-arena-section");
                if (gameSec) gameSec.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-white text-slate-900 font-bold px-4 py-2.5 rounded-xl text-xs hover:bg-slate-100 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              id="header-duel-cta"
            >
              <Users className="w-4 h-4 text-blue-600" />
              Խաղալ 2 Խաղացողով
            </button>
          </div>
        </div>

        {/* RIGHT COMPONENT: Grammar Lounge explanations (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6" id="grammar-breakdowns-section">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex-grow flex flex-col">
            
            {/* Box Header */}
            <div className="bg-slate-50 px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-slate-600" />
                <h2 className="font-bold text-slate-800 font-heading">
                  Քերականության Բաժին
                </h2>
              </div>
            </div>

            {/* Explanations tab controllers */}
            <div className="flex border-b border-slate-100 bg-slate-50/50">
              <button
                onClick={() => { setGrammarTab("simple"); playQuizSound("click"); }}
                className={`flex-1 py-3 text-xs md:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  grammarTab === "simple"
                    ? "border-blue-500 text-blue-600 bg-white"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/40"
                }`}
                id="tab-btn-simple"
              >
                Futuro Simple
              </button>
              <button
                onClick={() => { setGrammarTab("perfecto"); playQuizSound("click"); }}
                className={`flex-1 py-3 text-xs md:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  grammarTab === "perfecto"
                    ? "border-blue-500 text-blue-600 bg-white"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/40"
                }`}
                id="tab-btn-perfect"
              >
                Futuro Perfecto
              </button>
              <button
                onClick={() => { setGrammarTab("diff"); playQuizSound("click"); }}
                className={`flex-1 py-3 text-xs md:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  grammarTab === "diff"
                    ? "border-blue-500 text-blue-600 bg-white"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/40"
                }`}
                id="tab-btn-diff"
              >
                Տարբերությունը
              </button>
            </div>

            {/* Explanation tabs body */}
            <div className="p-5 flex-grow overflow-y-auto max-h-[600px] space-y-5">
              
              {/* TAB 1: Futuro Simple */}
              {grammarTab === "simple" && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4">
                    <h3 className="font-bold text-blue-800 text-sm mb-1">
                      Futuro Simple (Պարզ Ապառնի)
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Ցույց է տալիս գործողություն, որը տեղի կունենա ապագայում։ Իսպաներենում կազմվում է՝ բայի ելակետային ձևին (infinitivo) ավելացնելով համապատասխան վերջավորությունները:
                    </p>
                  </div>

                  {/* Conjugation matrix */}
                  <div className="bg-slate-50 p-3 rounded-lg text-slate-700">
                    <h4 className="text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-2">
                      Կանոնավոր վերջավորությունները (Infinitivo +)
                    </h4>
                    <div className="grid grid-cols-3 gap-1.5 text-xs font-mono font-bold text-center">
                      <div className="bg-white p-1 rounded border border-slate-200">yo <span className="text-blue-600">-é</span></div>
                      <div className="bg-white p-1 rounded border border-slate-200">tú <span className="text-blue-600">-ás</span></div>
                      <div className="bg-white p-1 rounded border border-slate-200">él/ella <span className="text-blue-600">-á</span></div>
                      <div className="bg-white p-1 rounded border border-slate-200">nos. <span className="text-blue-600">-emos</span></div>
                      <div className="bg-white p-1 rounded border border-slate-200">vos. <span className="text-blue-600">-éis</span></div>
                      <div className="bg-white p-1 rounded border border-slate-200">ellos <span className="text-blue-600">-án</span></div>
                    </div>
                  </div>

                  {/* Verbs list from text */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-700">
                      Բայեր տեքստից (Միացնել ձայնը սեղմելով)
                    </h4>
                    <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                      {futuroSimpleVerbs.map((v, idx) => (
                        <div 
                           key={idx}
                           onClick={() => speakSpanish(v.spanish)}
                           className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-blue-50/50 hover:border-blue-200 border border-transparent cursor-pointer transition-all"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-800">{v.spanish}</span>
                            <span className="text-[10px] text-slate-400 font-mono">({v.infinitive})</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-600">
                            <span>{v.armenian}</span>
                            <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Futuro Perfecto */}
              {grammarTab === "perfecto" && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4">
                    <h3 className="font-bold text-indigo-800 text-sm mb-1">
                      Futuro Perfecto (Վաղակատար Ապառնի)
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Ցույց է տալիս ապագայում մի որոշակի պահից առաջ արդեն ավարտված գործողություն: Կազմվում է `haber` բայի ապառնի ձևով և անցյալ դերբայով (participio):
                    </p>
                  </div>

                  {/* Template rule */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-slate-700 text-xs">
                    <h4 className="text-[11px] font-bold uppercase text-slate-500 tracking-wider mb-2">
                      Կառուցվածքային սխեմա
                    </h4>
                    <div className="bg-white p-2 rounded border border-slate-200 text-center font-mono font-bold text-indigo-700 mb-2">
                      Haber (en Futuro) + Participio (-ado / -ido)
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                      <div>yo <span className="text-indigo-600">habré preparado</span></div>
                      <div>nosotros <span className="text-indigo-600">habremos comprado</span></div>
                      <div>tú <span className="text-indigo-600">habrás revisado</span></div>
                      <div>vosotros <span className="text-indigo-600">habréis conocido</span></div>
                      <div>él/ella <span className="text-indigo-600">habrá aprendido</span></div>
                      <div>ellos/ellas <span className="text-indigo-600">habrán practicado</span></div>
                    </div>
                  </div>

                  {/* Verbs list */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-700">
                      Բայեր տեքստից (Միացնել ձայնը սեղմելով)
                    </h4>
                    <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                      {futuroPerfectoVerbs.map((v, idx) => (
                        <div 
                          key={idx}
                          onClick={() => speakSpanish(v.spanish)}
                          className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-indigo-50/50 hover:border-indigo-200 border border-transparent cursor-pointer transition-all"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-800">{v.spanish}</span>
                            <span className="text-[10px] text-slate-400 font-mono">({v.infinitive})</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-600">
                            <span>{v.armenian}</span>
                            <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Difference */}
              {grammarTab === "diff" && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="bg-slate-100/80 border border-slate-200/60 rounded-xl p-4 text-xs space-y-2">
                    <h3 className="font-bold text-slate-800 text-sm">
                      Կարճ տարբերությունը
                    </h3>
                    <div className="space-y-3 pt-2">
                      <div className="space-y-1">
                        <span className="font-bold text-slate-700 block">✦ Futuro Simple</span>
                        <p className="text-slate-600">Գործողությունը պարզապես տեղի կունենա ապագայում առանց ժամկետների նշման:</p>
                        <p className="bg-white px-2 py-1 rounded font-mono border text-[11px] text-slate-800">
                          <strong>Viajarán a España.</strong> (Նրանք կճանապարհորդեն Իսպանիա։)
                        </p>
                      </div>
                      <div className="space-y-1 border-t border-slate-200 pt-2 || mt-2">
                        <span className="font-bold text-slate-700 block">✦ Futuro Perfecto</span>
                        <p className="text-slate-600">Ապագայում որոշակի պահին կամ պահից առաջ գործողությունն արդեն ավարտված կլինի:</p>
                        <p className="bg-white px-2 py-1 rounded font-mono border text-[11px] text-slate-800">
                          <strong>Habrán preparado la maleta.</strong> (Նրանք արդեն պատրաստած կլինեն ճամպրուկը։)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-2">
                    <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Հիմնական ժամանակային հուշիչներ.</span>
                    <ul className="list-disc list-inside space-y-1 text-slate-600">
                      <li><strong>Para el viernes</strong> - Մինչև ուրբաթ (Futuro Perfecto)</li>
                      <li><strong>Para entonces</strong> - Այդ ժամանակ արդեն (Futuro Perfecto)</li>
                      <li><strong>El próximo mes</strong> - Հաջորդ ամիս (Futuro Simple)</li>
                      <li><strong>Cuando lleguen</strong> - Երբ ժամանեն (զուգորդվում է ապառնիով)</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Saved favorite lists summary at bottom */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 text-xs">
              <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-1.5 font-sans">
                <BookMarked className="w-4 h-4 text-amber-500" />
                Իմ սիրելի նախադասությունները ({favoriteSentences.length})
              </h4>
              {favoriteSentences.length === 0 ? (
                <p className="text-slate-400 font-sans italic">Դեռևս չունեք պահված նախադասություններ։ Սեղմեք աստղիկի վրա տեքստում:</p>
              ) : (
                <div className="flex flex-wrap gap-1.5 mt-2 max-h-[120px] overflow-y-auto pr-1">
                  {paragraphSentences.flat()
                    .filter((s) => favoriteSentences.includes(s.id))
                    .map((s) => (
                      <span 
                        key={s.id} 
                        onClick={() => speakSpanish(s.spanish)} 
                        className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:bg-blue-50/40 rounded-lg cursor-pointer transition-all flex items-center gap-1 shrink-0 font-sans font-medium"
                      >
                        <span className="font-mono text-[10px] text-slate-400 font-bold">{s.id}</span>
                        <span className="truncate max-w-[150px]">{s.spanish}</span>
                      </span>
                    ))
                  }
                </div>
              )}
            </div>

          </div>
        </div>

      </main>

      {/* FOOTER-LEVEL GAMING ZONE: 2 PLAYER DUEL ARENA (Full width) */}
      <section className="max-w-6xl mx-auto px-4 mt-6 w-full" id="games-arena-section">
        <div className="bg-slate-950 rounded-3xl text-white shadow-xl overflow-hidden border border-slate-850 relative">
          
          {/* Futuristic ambient grid background */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.06),transparent_50%)] pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(99,102,241,0.06),transparent_50%)] pointer-events-none" />

          {/* Arena Header */}
          <div className="px-6 py-6 md:px-8 md:py-8 border-b border-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-blue-600 text-white text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full">
                  Multiplayer Arena
                </span>
                <span className="text-slate-400 font-mono text-xs">2-Player Duel</span>
              </div>
              <h2 className="text-2xl font-bold font-heading text-white tracking-tight flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-400" />
                Երկու Խաղացողների Ինտերակտիվ Վիկտորինա
              </h2>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Կազմակերպեք ընկերական մրցակցություն իսպաներենի ձեր գիտելիքները ստուգելու համար։
              </p>
            </div>

            {/* Game Setup buttons & score tracker */}
            {isGameConfigured && (
              <button 
                onClick={resetGameSession}
                className="bg-slate-900 text-slate-200 hover:bg-slate-800 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-slate-800 transition"
                id="btn-games-quit"
              >
                <RefreshCw className="w-4 h-4 text-blue-500" />
                Վերսկսել Կարգավորումը
              </button>
            )}
          </div>

          {/* STATE A: Game Settings/Selector Screen */}
          {!isGameConfigured ? (
            <div className="p-6 md:p-8 space-y-8 relative z-10">
              
              {/* Score Names inputs */}
              <div className="bg-slate-900/60 rounded-2xl p-6 border border-slate-905 max-w-3xl mx-auto space-y-6">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-500" />
                  Մուտքագրեք խաղացողների անունները
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      Խաղացող 1 (Կապույտ)
                    </label>
                    <input
                      type="text"
                      value={player1Name}
                      onChange={(e) => setPlayer1Name(e.target.value)}
                      placeholder="Անուն 1"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                      maxLength={15}
                      id="input-player-1"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-505 bg-indigo-500" />
                      Խաղացող 2 (Մանուշակագույն)
                    </label>
                    <input
                      type="text"
                      value={player2Name}
                      onChange={(e) => setPlayer2Name(e.target.value)}
                      placeholder="Անուն 2"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
                      maxLength={15}
                      id="input-player-2"
                    />
                  </div>
                </div>
              </div>

              {/* Game type selector with descriptions */}
              <div className="max-w-4xl mx-auto space-y-6">
                <h3 className="text-center font-bold font-heading text-lg text-slate-300">
                  Ընտրեք Խաղի Տեսակը
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* GAME 1 */}
                  <div 
                    onClick={() => { setCurrentGameId(1); playQuizSound("click"); }}
                    className={`p-6 rounded-2xl cursor-pointer border transition-all text-left space-y-3 ${
                      currentGameId === 1 
                        ? "bg-slate-900 border-blue-500 ring-2 ring-blue-500/50" 
                        : "bg-slate-900/40 border-slate-900 hover:bg-slate-900/70 hover:border-slate-800"
                    }`}
                    id="select-game-1"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
                        <Brain className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-mono tracking-widest font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">
                        ԽԱՂ 1
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-white text-base">
                        Բայերի Ճակատամարտ
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Ստուգեք Futuro Simple և Futuro Perfecto բայերի իմացությունը: Հարցերը հայերենից իսպաներեն են, որտեղ պետք է գտնել ճիշտ խոնարհումը:
                      </p>
                    </div>
                  </div>

                  {/* GAME 2 */}
                  <div 
                    onClick={() => { setCurrentGameId(2); playQuizSound("click"); }}
                    className={`p-6 rounded-2xl cursor-pointer border transition-all text-left space-y-3 ${
                      currentGameId === 2 
                        ? "bg-slate-900 border-indigo-500 ring-2 ring-indigo-500/50" 
                        : "bg-slate-900/40 border-slate-900 hover:bg-slate-900/70 hover:border-slate-800"
                    }`}
                    id="select-game-2"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
                        <Trophy className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-mono tracking-widest font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400">
                        ԽԱՂ 2
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-white text-base">
                        Նախադասությունների Վարպետ
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Հասկացողության և ամբողջական նախադասությունների թարգմանության մրցույթ՝ հիմնված տեքստի բովանդակության և շարահյուսության վրա:
                      </p>
                    </div>
                  </div>
                </div>

                {/* Confirm Settings CTA */}
                <div className="text-center pt-4">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleStartGame}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-10 py-4 rounded-xl text-sm shadow-md cursor-pointer flex items-center gap-2 mx-auto tracking-wide transition-all"
                    id="btn-start-quiz"
                  >
                    ՍԿՍԵԼ ԴՈՒԵԼԸ
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>

            </div>
          ) : (
            /* STATE B: Game Active screen */
            <div className="p-6 md:p-8 space-y-6 relative z-10">
              
              {/* Leaderboard gauges */}
              <div className="bg-slate-900/50 rounded-2xl p-4 md:p-6 border border-slate-900">
                <div className="grid grid-cols-5 items-center text-center gap-2">
                  
                  {/* Player 1 details */}
                  <div className="col-span-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-sm md:text-base font-bold text-white truncate max-w-[120px]">{player1Name}</span>
                      <span className={`w-3 h-3 rounded-full bg-blue-500 shrink-0 ${turn === "p1" && !quizComplete ? "animate-ping" : ""}`} />
                    </div>
                    <div className="text-2xl md:text-3xl font-black font-mono text-blue-400 mt-1">
                      {p1Score} <span className="text-xs text-slate-500">միավոր</span>
                    </div>
                  </div>

                  {/* VS center badge */}
                  <div className="col-span-1 flex flex-col items-center">
                    <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-black">VS</span>
                    <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded font-bold text-blue-400 uppercase tracking-wider">
                      ՓՈՒԼ {currentQuestionIndex + 1}/{activeQuestionsPool.length}
                    </span>
                  </div>

                  {/* Player 2 details */}
                  <div className="col-span-2 text-left">
                    <div className="flex items-center justify-start gap-2">
                      <span className={`w-3 h-3 rounded-full bg-indigo-500 shrink-0 ${turn === "p2" && !quizComplete ? "animate-ping" : ""}`} />
                      <span className="text-sm md:text-base font-bold text-white truncate max-w-[120px]">{player2Name}</span>
                    </div>
                    <div className="text-2xl md:text-3xl font-black font-mono text-indigo-400 mt-1">
                      {p2Score} <span className="text-xs text-slate-500">միավոր</span>
                    </div>
                  </div>

                </div>

                {/* Score balance level bar */}
                <div className="w-full h-2.5 bg-slate-900 rounded-full mt-4 overflow-hidden flex">
                  {/* P1 bar */}
                  <div 
                    className="bg-blue-500 h-full transition-all duration-300"
                    style={{ 
                      width: p1Score + p2Score === 0 ? "50%" : `${(p1Score / (p1Score + p2Score)) * 100}%` 
                    }}
                  />
                  {/* P2 bar */}
                  <div 
                    className="bg-indigo-500 h-full transition-all duration-300"
                    style={{ 
                      width: p1Score + p2Score === 0 ? "50%" : `${(p2Score / (p1Score + p2Score)) * 100}%` 
                    }}
                  />
                </div>
              </div>

              {/* Game Screen Content */}
              {!quizComplete ? (
                <div className="max-w-3xl mx-auto space-y-6">
                  
                  {/* Indicator whose turn it is */}
                  <div className="text-center">
                    <motion.div 
                      key={turn}
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`inline-flex items-center gap-2 px-5 py-2 rounded-full font-bold text-xs uppercase tracking-wider ${
                        turn === "p1" 
                          ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" 
                          : "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                      }`}
                    >
                      <User className="w-4 h-4" />
                      ԱՅԺՄ ՀԱՐՑԸ ՏՐՎՈՒՄ Է՝ {turn === "p1" ? player1Name : player2Name}
                    </motion.div>
                  </div>

                  {/* Question Box */}
                  <div className="bg-slate-900/60 rounded-3xl p-6 md:p-8 border border-slate-850 text-center space-y-4">
                    <div className="flex justify-between items-center text-slate-500 font-mono text-xs pb-3 border-b border-slate-900">
                      <span>{currentGameId === 1 ? "Բայերի ճակատամարտ" : "Նախադասությունների Վարպետ"}</span>
                      
                      {/* Timer details */}
                      <span className={`font-bold flex items-center gap-1.5 px-3 py-1 rounded-md ${
                        timeLeft <= 5 ? "bg-red-500/10 text-red-400 animate-pulse" : "text-slate-400"
                      }`}>
                        <Zap className="w-3.5 h-3.5" />
                        ԺԱՄԱՆԱԿ՝ {timeLeft}վ
                      </span>
                    </div>

                    <h3 className="text-lg md:text-xl font-medium leading-relaxed font-sans text-white py-4">
                      {currentQuestion.text}
                    </h3>

                    {/* Speakers optionally */}
                    {currentGameId === 1 && (
                      <button
                        onClick={() => speakSpanish(currentQuestion.correctAnswer)}
                        className="p-1 px-3 bg-slate-850 hover:bg-slate-800 rounded-full font-mono text-[10px] text-slate-400 inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        Լսել Ճիշտ արտասանությունը (սեղմիր)
                      </button>
                    )}
                  </div>

                  {/* Options Selector Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {currentQuestion.options.map((opt, oIdx) => {
                      const isSelected = selectedAnswer === opt;
                      const isCorrectAnswer = opt === currentQuestion.correctAnswer;
                      
                      let btnStyle = "bg-slate-900 border-slate-850 hover:bg-slate-900/80 hover:border-slate-700 text-slate-200 cursor-pointer";
                      
                      if (isAnswerRevealed) {
                        if (isCorrectAnswer) {
                          btnStyle = "bg-emerald-950/80 border-emerald-500 text-emerald-300 ring-2 ring-emerald-500";
                        } else if (isSelected) {
                          btnStyle = "bg-red-950/80 border-red-500 text-red-300 ring-2 ring-red-500";
                        } else {
                          btnStyle = "bg-slate-900/20 border-slate-900 text-slate-600 pointer-events-none";
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          id={`opt-${oIdx}`}
                          disabled={isAnswerRevealed}
                          onClick={() => handleAnswerClick(opt)}
                          className={`p-4 md:p-5 rounded-2xl border text-left text-sm font-semibold leading-relaxed transition-all flex items-center justify-between group ${btnStyle}`}
                        >
                          <span className="font-mono">{opt}</span>
                          <div className="shrink-0 pl-2">
                            {isAnswerRevealed && isCorrectAnswer && (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-950" />
                            )}
                            {isAnswerRevealed && isSelected && !isCorrectAnswer && (
                              <XCircle className="w-5 h-5 text-red-400 fill-red-950" />
                            )}
                            {!isAnswerRevealed && (
                              <div className="w-5 h-5 rounded-full border border-slate-700 group-hover:border-slate-500 transition-colors" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Feedback Explanation Block */}
                  <AnimatePresence>
                    {isAnswerRevealed && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="bg-slate-900 rounded-2xl p-5 border border-slate-850 text-xs space-y-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-lg bg-slate-800 text-amber-400">
                            <Info className="w-4 h-4" />
                          </span>
                          <span className="font-sans font-bold text-slate-300 text-sm">Պարզաբանում.</span>
                        </div>
                        <p className="font-sans text-slate-400 leading-relaxed pl-1">
                          {currentQuestion.explanation}
                        </p>

                        <button
                          onClick={handleNextQuestion}
                          className="w-full bg-slate-800 hover:bg-slate-750 text-white font-bold py-3.5 px-4 rounded-xl text-center text-xs flex items-center justify-center gap-1.5 transition mt-3 cursor-pointer"
                          id="btn-quiz-next"
                        >
                          <span>Շարունակել</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              ) : (
                /* STATE C: Quiz Complete End Result Screen */
                <div className="max-w-xl mx-auto text-center space-y-6 py-8">
                  
                  <div className="inline-flex p-4 bg-amber-500/10 text-amber-400 rounded-full mb-2">
                    <Award className="w-12 h-12" />
                  </div>

                  <h3 className="text-3xl font-bold font-heading">
                    Դուելն Ավարտվեց:
                  </h3>
                  
                  {/* Victor announcement content */}
                  <div className="bg-slate-900 border border-slate-850 rounded-3xl p-6 md:p-8 space-y-4">
                    {p1Score === p2Score ? (
                      <div className="space-y-1">
                        <span className="text-xl font-bold text-yellow-400">Ոչ-ոքի (Tie) 🤝</span>
                        <p className="text-slate-400 text-xs">
                          Երկու խաղացողն էլ հավասարապես գերազանց պատասխանեցին բոլոր հարցերին` {p1Score}-ական միավորներով։
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <span className="text-xs uppercase font-mono tracking-widest text-slate-500 block">ՀԱՂԹՈՂԸ 🎉</span>
                        <span className="text-2xl font-black text-white">
                          🏆 {p1Score > p2Score ? player1Name : player2Name}
                        </span>
                        <p className="text-slate-400 text-xs pt-1">
                          Արդյունքը` <span className="text-blue-400 font-bold font-mono">{p1Score}</span> vs <span className="text-indigo-400 font-bold font-mono">{p2Score}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Restarter button panel */}
                  <div className="flex flex-col sm:flex-row justify-center gap-3">
                    <button
                      onClick={handleStartGame}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow transition-colors cursor-pointer"
                      id="btn-quiz-replay"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Նույն Խաղը Կրկին
                    </button>
                    <button
                      onClick={resetGameSession}
                      className="bg-slate-800 text-slate-300 hover:bg-slate-700 font-bold py-3.5 px-6 rounded-xl text-xs border border-slate-700 cursor-pointer transition-colors"
                      id="btn-quiz-main-menu"
                    >
                      Գլխավոր Մենյու
                    </button>
                  </div>

                </div>
              )}

            </div>
          )}

        </div>
      </section>

      {/* Humble literal footer */}
      <footer className="max-w-6xl mx-auto px-4 mt-12 pb-12 pt-6 border-t border-slate-200/60 text-center">
        <p className="text-[11px] text-slate-400 font-mono">
          Իսպաներենի ինտերակտիվ վարժություններ | Գրականության ուսուցում հայերեն լեզվով
        </p>
      </footer>
    </div>
  );
}
