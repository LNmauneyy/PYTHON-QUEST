import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Clock,
  Sparkles,
  HelpCircle,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Home,
  Check,
  ChevronUp,
  ChevronDown,
  Code2,
  Lightbulb,
} from 'lucide-react';
import { Question, PlayerProfile, AnswerLog, StudentRecord } from '../types';
import { QUESTION_BANK, AVATAR_OPTIONS, GAME_BADGES } from '../data/questionBank';
import { soundManager } from '../utils/audio';
import { saveGameProgress, clearSavedProgress } from '../utils/storage';

interface GameplayScreenProps {
  playerProfile: PlayerProfile;
  onFinishGame: (record: StudentRecord) => void;
  onExitToMenu: () => void;
  savedState?: {
    currentStage: number;
    score: number;
    hearts: number;
    questionIndex: number;
  } | null;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  playerProfile,
  onFinishGame,
  onExitToMenu,
  savedState,
}) => {
  // Game session questions setup: Pick 12 questions (4 per stage)
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(savedState?.questionIndex || 0);

  const [score, setScore] = useState(savedState?.score || 0);
  const [hearts, setHearts] = useState(
    savedState?.hearts ?? (playerProfile.mode === 'normal' ? 3 : 2)
  );
  const maxHearts = playerProfile.mode === 'normal' ? 3 : 2;
  const initialTimePerQuestion = playerProfile.mode === 'normal' ? 60 : 30;

  const [timeLeft, setTimeLeft] = useState(initialTimePerQuestion);
  const [comboCount, setComboCount] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);

  // User input states for different question types
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [codeFillText, setCodeFillText] = useState('');
  const [reorderedItems, setReorderedItems] = useState<string[]>([]);

  // UI Flow States
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Answer tracking logs
  const [answerLogs, setAnswerLogs] = useState<AnswerLog[]>([]);
  const [startTime] = useState<string>(new Date().toLocaleString('th-TH'));
  const sessionStartRef = useRef<number>(Date.now());

  // Initialize questions on mount
  useEffect(() => {
    const s1 = QUESTION_BANK.filter((q) => q.stageId === 1).sort(() => 0.5 - Math.random()).slice(0, 4);
    const s2 = QUESTION_BANK.filter((q) => q.stageId === 2).sort(() => 0.5 - Math.random()).slice(0, 4);
    const s3 = QUESTION_BANK.filter((q) => q.stageId === 3).sort(() => 0.5 - Math.random()).slice(0, 4);

    const gameSet = [...s1, ...s2, ...s3];
    setQuestions(gameSet);
  }, []);

  const currentQuestion = questions[currentIndex];

  // Set up reorder choices when question changes
  useEffect(() => {
    if (currentQuestion) {
      setSelectedChoice(null);
      setCodeFillText('');
      setIsAnswered(false);
      setShowHint(false);
      setTimeLeft(initialTimePerQuestion);

      if (currentQuestion.type === 'code-reorder' && Array.isArray(currentQuestion.choices)) {
        // Shuffle choices for code reordering
        const shuffled = [...currentQuestion.choices].sort(() => 0.5 - Math.random());
        setReorderedItems(shuffled);
      }
    }
  }, [currentIndex, currentQuestion, initialTimePerQuestion]);

  // Timer countdown hook
  useEffect(() => {
    if (isAnswered || isPaused || !currentQuestion) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAnswered, isPaused, currentIndex, currentQuestion]);

  // Auto-save progress
  useEffect(() => {
    if (currentQuestion) {
      saveGameProgress({
        player: playerProfile,
        currentStage: currentQuestion.stageId,
        score,
        hearts,
        questionIndex: currentIndex,
        timestamp: new Date().toISOString(),
      });
    }
  }, [currentIndex, score, hearts, playerProfile, currentQuestion]);

  // Handle timeout (treated as wrong answer)
  const handleTimeOut = () => {
    if (isAnswered) return;

    soundManager.playWrong();
    setIsAnswered(true);
    setIsCorrect(false);
    setComboCount(0);
    setHearts((prev) => Math.max(0, prev - 1));

    logAnswer('', false, 0);
  };

  // Move code item up/down in reordering
  const moveItem = (index: number, direction: 'up' | 'down') => {
    soundManager.playClick();
    const newItems = [...reorderedItems];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;
    setReorderedItems(newItems);
  };

  // Submit Answer Logic
  const handleSubmitAnswer = () => {
    if (!currentQuestion || isAnswered) return;

    let userAns: string | string[] = '';
    let correct = false;

    if (currentQuestion.type === 'multiple-choice' || currentQuestion.type === 'true-false' || currentQuestion.type === 'scenario') {
      if (!selectedChoice) return;
      userAns = selectedChoice;
      correct = selectedChoice === currentQuestion.correctAnswer;
    } else if (currentQuestion.type === 'code-fill') {
      if (!codeFillText.trim()) return;
      userAns = codeFillText.trim();
      correct = codeFillText.trim().toLowerCase() === (currentQuestion.correctAnswer as string).toLowerCase();
    } else if (currentQuestion.type === 'code-reorder') {
      userAns = reorderedItems;
      const targetOrder = currentQuestion.correctAnswer as string[];
      correct = JSON.stringify(reorderedItems) === JSON.stringify(targetOrder);
    }

    setIsAnswered(true);
    setIsCorrect(correct);

    let earned = 0;
    if (correct) {
      soundManager.playCorrect();
      const newCombo = comboCount + 1;
      setComboCount(newCombo);
      if (newCombo > maxCombo) setMaxCombo(newCombo);

      // Speed bonus
      const speedBonus = Math.floor((timeLeft / initialTimePerQuestion) * 50);
      const comboMultiplier = newCombo >= 3 ? 1.5 : 1;
      earned = Math.round((currentQuestion.points + speedBonus) * comboMultiplier);

      if (playerProfile.mode === 'challenge') {
        earned = Math.round(earned * 1.5);
      }

      setPointsEarned(earned);
      setScore((prev) => prev + earned);
    } else {
      soundManager.playWrong();
      setComboCount(0);
      setHearts((prev) => Math.max(0, prev - 1));
      setPointsEarned(0);
    }

    logAnswer(userAns, correct, earned);
  };

  const logAnswer = (userAns: string | string[], correct: boolean, earned: number) => {
    const timeSpent = initialTimePerQuestion - timeLeft;
    const log: AnswerLog = {
      questionId: currentQuestion.id,
      questionText: currentQuestion.questionText,
      topicCategory: currentQuestion.topicCategory,
      userAnswer: userAns,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect: correct,
      timeSpentSeconds: timeSpent,
      pointsEarned: earned,
    };
    setAnswerLogs((prev) => [...prev, log]);
  };

  // Next Question or Finish Game
  const handleNextQuestion = () => {
    soundManager.playClick();
    if (hearts <= 0) {
      finishGameSession();
      return;
    }

    if (currentIndex + 1 < questions.length) {
      // Check if entering a new stage
      const nextQ = questions[currentIndex + 1];
      if (nextQ.stageId > currentQuestion.stageId) {
        soundManager.playLevelUp();
      }
      setCurrentIndex((prev) => prev + 1);
    } else {
      finishGameSession();
    }
  };

  const finishGameSession = () => {
    clearSavedProgress();
    soundManager.playFanfare();

    const endTime = new Date().toLocaleString('th-TH');
    const totalDuration = Math.round((Date.now() - sessionStartRef.current) / 1000);

    const correctCount = answerLogs.filter((a) => a.isCorrect).length + (isCorrect ? 1 : 0);
    const wrongCount = questions.length - correctCount;
    const maxPossibleScore = questions.reduce((acc, q) => acc + q.points + 50, 0);

    const percentage = Math.round((score / maxPossibleScore) * 100);

    // Calculate stages completed
    let stagesCompleted = 1;
    if (currentIndex >= 4) stagesCompleted = 2;
    if (currentIndex >= 8) stagesCompleted = 3;

    // Determine unlocked badges
    const unlockedBadges: string[] = [];
    if (stagesCompleted >= 1) unlockedBadges.push('badge_novice');
    if (stagesCompleted >= 2 && percentage >= 70) unlockedBadges.push('badge_problem_solver');
    if (stagesCompleted >= 3 && percentage >= 85) unlockedBadges.push('badge_python_expert');
    if (maxCombo >= 3) unlockedBadges.push('badge_speed_runner');

    let grade: StudentRecord['performanceGrade'] = 'Trainee Apprentice';
    if (percentage >= 85) grade = 'Python Master';
    else if (percentage >= 70) grade = 'Code Specialist';
    else if (percentage >= 50) grade = 'Code Developer';

    const isPassed = percentage >= 60 || stagesCompleted >= 3;

    const record: StudentRecord = {
      id: `REC-${Date.now().toString().slice(-6)}`,
      playerId: `PL-${playerProfile.studentId}`,
      fullName: playerProfile.fullName,
      studentId: playerProfile.studentId,
      classroom: playerProfile.classroom,
      nickname: playerProfile.nickname,
      avatarId: playerProfile.avatarId,
      gameMode: playerProfile.mode,
      startTime,
      endTime,
      totalDurationSeconds: totalDuration,
      totalScore: score,
      maxScore: maxPossibleScore,
      scorePercentage: percentage,
      correctCount,
      wrongCount,
      stagesCompleted,
      unlockedBadges,
      performanceGrade: grade,
      isPassed,
      answerLogs,
    };

    onFinishGame(record);
  };

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        กำลังโหลดระบบภารกิจ Cyber Quest...
      </div>
    );
  }

  const avatar = AVATAR_OPTIONS.find((a) => a.id === playerProfile.avatarId) || AVATAR_OPTIONS[0];

  return (
    <div className="min-h-screen bg-[#050505] text-[#E2E8F0] flex flex-col justify-between font-sans relative overflow-hidden">
      {/* High Density Top Navbar */}
      <header className="h-16 border-b border-[#1E293B] bg-[#0F172A] px-4 sm:px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded flex items-center justify-center font-extrabold text-white text-lg shadow-md">
            P
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold leading-none tracking-tight text-white flex items-center gap-2">
              <span>PYTHON QUEST</span>
              <span className="text-xs">{avatar.icon}</span>
            </h1>
            <p className="text-[10px] text-blue-400 font-mono tracking-widest uppercase mt-1">
              Mission: {playerProfile.nickname} [{playerProfile.classroom}]
            </p>
          </div>
        </div>

        {/* Stats & Actions Header Group */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Hearts Display */}
          <div className="text-center">
            <p className="text-[10px] text-slate-500 uppercase font-semibold font-mono">Hearts</p>
            <div className="flex items-center gap-1 mt-0.5">
              {Array.from({ length: maxHearts }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 transition-all ${
                    i < hearts ? 'text-rose-500 fill-rose-500 scale-110' : 'text-slate-700 fill-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Time Remaining */}
          <div className="text-center">
            <p className="text-[10px] text-slate-500 uppercase font-semibold font-mono">Time</p>
            <p className={`text-sm font-mono font-bold ${timeLeft <= 10 ? 'text-rose-400 animate-pulse' : 'text-yellow-400'}`}>
              {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
            </p>
          </div>

          {/* Score Counter */}
          <div className="text-center hidden sm:block">
            <p className="text-[10px] text-slate-500 uppercase font-semibold font-mono">Score</p>
            <p className="text-sm font-mono text-emerald-400 font-bold tracking-tight">
              {score.toLocaleString().padStart(6, '0')}
            </p>
          </div>

          {/* Pause Button */}
          <button
            onClick={() => {
              soundManager.playClick();
              setIsPaused(true);
            }}
            id="btn-pause-game"
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs font-bold transition-all border border-slate-700 text-slate-200 cursor-pointer"
            title="พักการเล่น"
          >
            EXIT GAME
          </button>
        </div>
      </header>

      {/* Stage Progress Ribbon */}
      <div className="bg-[#0F172A]/80 border-b border-[#1E293B] px-4 sm:px-6 py-2 flex items-center justify-between text-xs z-10 shrink-0">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 bg-blue-600/20 text-blue-400 border border-blue-600/30 text-[10px] font-bold uppercase tracking-wider rounded font-mono">
            STAGE {currentQuestion.stageId}: {
              currentQuestion.stageId === 1
                ? 'SYNTAX & RECOGNITION'
                : currentQuestion.stageId === 2
                ? 'CONTROL FLOW & LOGIC'
                : 'FUNCTIONS & APPLICATION'
            }
          </span>
          <span className="text-slate-400 text-[11px] font-mono">
            CHALLENGE {String(currentIndex + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          {comboCount >= 2 && (
            <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono font-bold rounded">
              COMBO x{comboCount}
            </span>
          )}
          <span className="text-slate-400 hidden sm:inline font-mono">{currentQuestion.topicCategory}</span>
          <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${
            currentQuestion.difficulty === 'easy'
              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
              : currentQuestion.difficulty === 'medium'
              ? 'bg-amber-950 text-amber-400 border border-amber-800/50'
              : 'bg-rose-950 text-rose-400 border border-rose-800/50'
          }`}>
            {currentQuestion.difficulty} ({currentQuestion.points}PTS)
          </span>
        </div>
      </div>

      {/* Main Gameplay Screen Body */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-between z-10 overflow-y-auto space-y-4">
        {/* Question Header & Hint */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-bold font-mono uppercase tracking-widest">
              MISSION TARGET: SYNTAX GATE #{currentIndex + 1}
            </span>
            <button
              onClick={() => {
                soundManager.playClick();
                setShowHint(true);
                setHintsUsed((prev) => prev + 1);
              }}
              disabled={showHint || isAnswered}
              id="btn-use-hint"
              className="flex items-center gap-1.5 text-amber-400 hover:text-amber-300 disabled:opacity-40 text-xs font-mono font-bold transition-colors cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5 fill-amber-400/20" />
              <span>HINT DISPATCH 💡</span>
            </button>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
            {currentQuestion.questionText}
          </h2>

          <AnimatePresence>
            {showHint && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3 bg-amber-950/40 border border-amber-800/60 rounded text-xs text-amber-200 font-mono"
              >
                <div className="font-bold text-amber-300 mb-1 flex items-center gap-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  <span>SYSTEM HINT:</span>
                </div>
                <p>{currentQuestion.hint}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* High Density Code Editor Block */}
        <div className="bg-[#121214] rounded-xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
          <div className="h-8 bg-slate-800 flex items-center px-4 justify-between border-b border-slate-700/60">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
              <span className="text-[10px] font-mono text-slate-400 ml-2">gate_controller.py</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500 uppercase">PYTHON 3.11</span>
          </div>

          <div className="p-4 sm:p-5 font-mono text-xs sm:text-sm leading-relaxed text-slate-200 overflow-x-auto">
            {currentQuestion.codeSnippet ? (
              <pre className="text-cyan-300">{currentQuestion.codeSnippet}</pre>
            ) : (
              <div className="text-slate-500 italic"># Analyze logic and select the optimal execution sequence below</div>
            )}
          </div>
        </div>

        {/* Answer Options Container */}
        <div className="space-y-3 pt-2">
          {/* Format 1: Multiple Choice / True-False / Scenario */}
          {(currentQuestion.type === 'multiple-choice' ||
            currentQuestion.type === 'true-false' ||
            currentQuestion.type === 'scenario') &&
            currentQuestion.choices && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.choices.map((choice, idx) => {
                  const isSelected = selectedChoice === choice;
                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        if (isAnswered) return;
                        soundManager.playClick();
                        setSelectedChoice(choice);
                      }}
                      disabled={isAnswered}
                      id={`choice-${idx}`}
                      className={`flex items-center justify-start p-3 bg-[#0F172A] border rounded-lg group transition-all text-left cursor-pointer ${
                        isSelected
                          ? 'border-blue-500 bg-blue-950/40 text-white shadow-lg shadow-blue-500/10'
                          : 'border-[#1E293B] hover:border-blue-500/80 text-slate-300'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded flex items-center justify-center font-mono font-bold text-xs mr-3 shrink-0 ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-blue-400'
                      }`}>
                        {letter}
                      </div>
                      <span className="text-xs sm:text-sm font-semibold leading-normal">{choice}</span>
                    </button>
                  );
                })}
              </div>
            )}

          {/* Format 2: Code Fill-in-the-blank */}
          {currentQuestion.type === 'code-fill' && (
            <div className="space-y-3">
              <input
                type="text"
                value={codeFillText}
                onChange={(e) => setCodeFillText(e.target.value)}
                disabled={isAnswered}
                placeholder="Type Python syntax command here..."
                id="input-code-fill"
                className="w-full bg-[#121214] border border-slate-800 rounded-lg px-4 py-3 text-sm text-cyan-300 font-mono placeholder-slate-600 focus:outline-none focus:border-blue-500"
              />
              {currentQuestion.choices && (
                <div className="flex flex-wrap gap-2">
                  <span className="text-[11px] font-mono text-slate-500 self-center uppercase">Quick Tokens:</span>
                  {currentQuestion.choices.map((chip, cIdx) => (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setCodeFillText(chip);
                      }}
                      disabled={isAnswered}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-xs font-mono text-cyan-400 cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Format 3: Code Reorder */}
          {currentQuestion.type === 'code-reorder' && (
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-slate-400 uppercase">
                Reorder Code Sequence (Use arrow controls):
              </label>
              <div className="space-y-2">
                {reorderedItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-lg bg-[#121214] border border-slate-800 text-xs font-mono text-slate-200"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-slate-600 font-bold">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="text-cyan-300">{item}</span>
                    </div>
                    {!isAnswered && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 'down')}
                          disabled={idx === reorderedItems.length - 1}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Submit Button */}
          {!isAnswered && (
            <button
              onClick={handleSubmitAnswer}
              disabled={
                (currentQuestion.type === 'multiple-choice' ||
                  currentQuestion.type === 'true-false' ||
                  currentQuestion.type === 'scenario') &&
                !selectedChoice
              }
              id="btn-submit-answer"
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 rounded text-xs font-bold uppercase tracking-widest text-white transition-all cursor-pointer flex items-center justify-center gap-2 border border-blue-400/30"
            >
              <span>SUBMIT CODE ANALYSIS</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {/* Answer Feedback Drawer */}
          <AnimatePresence>
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`p-4 rounded-lg border space-y-3 ${
                  isCorrect
                    ? 'bg-emerald-950/80 border-emerald-700/80 text-emerald-100'
                    : 'bg-rose-950/80 border-rose-700/80 text-rose-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span>ACCESS GRANTED: SYNTAX OK 🎉</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-rose-400" />
                        <span>SYNTAX ERROR DETECTED ❌</span>
                      </>
                    )}
                  </div>
                  {isCorrect && (
                    <span className="px-2.5 py-0.5 rounded bg-emerald-900 border border-emerald-600 font-mono font-bold text-xs text-emerald-300">
                      +{pointsEarned} PTS
                    </span>
                  )}
                </div>

                <div className="text-xs space-y-1.5 leading-relaxed font-sans">
                  <p><strong className="text-white">คำอธิบายเฉลย: </strong>{currentQuestion.explanation}</p>
                  <p className="font-mono text-[11px] text-amber-300">💡 Key Concept: {currentQuestion.keyTakeaway}</p>
                </div>

                <button
                  onClick={handleNextQuestion}
                  id="btn-next-question"
                  className={`w-full py-2.5 rounded font-bold uppercase tracking-wider text-xs transition-all cursor-pointer ${
                    isCorrect
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      : 'bg-rose-600 hover:bg-rose-500 text-white'
                  }`}
                >
                  {currentIndex + 1 < questions.length && hearts > 0
                    ? 'PROCEED TO NEXT CHALLENGE ➔'
                    : 'FINISH MISSION & VIEW EVALUATION ➔'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* High Density Footer Bar */}
      <footer className="h-12 bg-[#0F172A] border-t border-[#1E293B] px-4 sm:px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex gap-1.5">
            {questions.map((_, idx) => (
              <div
                key={idx}
                className={`w-4 h-4 rounded-sm flex items-center justify-center text-[9px] font-mono font-bold border ${
                  idx < currentIndex
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    : idx === currentIndex
                    ? 'bg-blue-500/30 border-blue-400 text-blue-300 animate-pulse'
                    : 'bg-slate-800/80 border-slate-700 text-slate-600'
                }`}
              >
                {idx < currentIndex ? '✓' : idx + 1}
              </div>
            ))}
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase font-mono hidden sm:inline">
            CHAPTER PROGRESS: {Math.round(((currentIndex + 1) / questions.length) * 100)}%
          </span>
        </div>

        <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono">
          <span>LIVES: <span className="text-red-500">{Array.from({ length: hearts }).map(() => '❤️').join('')}</span></span>
          <span>COMBO: <span className="text-yellow-400 font-bold">X{comboCount}</span></span>
        </div>
      </footer>

      {/* Pause Dialog Modal */}
      {isPaused && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0F172A] border border-[#1E293B] p-6 rounded-xl max-w-sm w-full space-y-4 text-center">
            <h3 className="text-lg font-bold text-white uppercase tracking-wider font-mono">GAME PAUSED</h3>
            <p className="text-xs text-slate-400">ระบบสแตนด์บายเวลาชั่วคราวแล้ว คุณต้องการทำอย่างไรต่อ?</p>
            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  soundManager.playClick();
                  setIsPaused(false);
                }}
                className="w-full py-2.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider"
              >
                RESUME MISSION
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  setIsPaused(false);
                  onExitToMenu();
                }}
                className="w-full py-2.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 border border-slate-700"
              >
                <Home className="w-4 h-4" />
                <span>EXIT TO MAIN MENU</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
