import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Trophy,
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  BarChart3,
  Download,
  BookOpen,
  Share2,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { StudentRecord } from '../types';
import { AVATAR_OPTIONS, GAME_BADGES } from '../data/questionBank';
import { soundManager } from '../utils/audio';
import { exportRecordsToCSV, saveStudentRecord } from '../utils/storage';

interface ResultScreenProps {
  record: StudentRecord;
  onPlayAgain: () => void;
  onViewDashboard: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  record,
  onPlayAgain,
  onViewDashboard,
}) => {
  const [showLogs, setShowLogs] = React.useState(false);

  // Trigger confetti on mount if passed or high score!
  useEffect(() => {
    saveStudentRecord(record);

    if (record.isPassed) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [record]);

  const avatar = AVATAR_OPTIONS.find((a) => a.id === record.avatarId) || AVATAR_OPTIONS[0];

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m} นาที ${s} วินาที`;
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E2E8F0] flex flex-col justify-between p-4 sm:p-6 font-sans relative overflow-hidden">
      {/* Main Container */}
      <main className="w-full max-w-3xl mx-auto py-4 z-10 space-y-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6 shadow-2xl space-y-5"
        >
          {/* Top Pass/Grade Banner */}
          <div className="text-center space-y-2 border-b border-slate-800 pb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#121214] border border-[#1E293B] text-xs font-mono">
              <span className="text-xl">{avatar.icon}</span>
              <span className="text-slate-200 font-bold">{record.fullName} ({record.nickname})</span>
              <span className="text-blue-400 font-bold">[{record.classroom}]</span>
            </div>

            <h2 className="text-2xl font-extrabold text-white tracking-tight uppercase">
              {record.isPassed ? '🎉 MISSION ACCOMPLISHED / ภารกิจสำเร็จ' : '💪 MISSION INCOMPLETE / พยายามอีกครั้ง'}
            </h2>

            <div className="inline-block px-4 py-1.5 rounded bg-[#121214] border border-[#1E293B]">
              <div className="text-[10px] text-slate-400 uppercase font-mono">PERFORMANCE GRADE</div>
              <div className="text-xl font-black text-blue-400 font-mono">{record.performanceGrade}</div>
            </div>
          </div>

          {/* Core Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* Score Box */}
            <div className="bg-[#121214] p-3 rounded border border-slate-800 text-center space-y-0.5">
              <Trophy className="w-4 h-4 text-amber-400 mx-auto" />
              <div className="text-[10px] font-mono text-slate-400 uppercase">TOTAL SCORE</div>
              <div className="text-lg font-black font-mono text-amber-400">{record.totalScore.toLocaleString()}</div>
              <div className="text-[9px] font-mono text-slate-500">MAX: {record.maxScore.toLocaleString()}</div>
            </div>

            {/* Percentage Box */}
            <div className="bg-[#121214] p-3 rounded border border-slate-800 text-center space-y-0.5">
              <Sparkles className="w-4 h-4 text-blue-400 mx-auto" />
              <div className="text-[10px] font-mono text-slate-400 uppercase">ACCURACY</div>
              <div className="text-lg font-black font-mono text-blue-400">{record.scorePercentage.toFixed(1)}%</div>
              <div className="text-[9px] font-mono text-slate-500">{record.isPassed ? 'PASSED (≥60%)' : 'FAILED (<60%)'}</div>
            </div>

            {/* Correct/Wrong Box */}
            <div className="bg-[#121214] p-3 rounded border border-slate-800 text-center space-y-0.5">
              <div className="flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <XCircle className="w-3.5 h-3.5 text-rose-400" />
              </div>
              <div className="text-[10px] font-mono text-slate-400 uppercase">RIGHT / WRONG</div>
              <div className="text-lg font-black font-mono text-white">
                <span className="text-emerald-400">{record.correctCount}</span>
                <span className="text-slate-600"> / </span>
                <span className="text-rose-400">{record.wrongCount}</span>
              </div>
              <div className="text-[9px] font-mono text-slate-500">{record.answerLogs.length} QUESTS</div>
            </div>

            {/* Duration Box */}
            <div className="bg-[#121214] p-3 rounded border border-slate-800 text-center space-y-0.5">
              <Clock className="w-4 h-4 text-purple-400 mx-auto" />
              <div className="text-[10px] font-mono text-slate-400 uppercase">TOTAL TIME</div>
              <div className="text-xs font-black font-mono text-purple-300 pt-1">
                {formatDuration(record.totalDurationSeconds)}
              </div>
              <div className="text-[9px] font-mono text-slate-500">STAGES: {record.stagesCompleted}/3</div>
            </div>
          </div>

          {/* Badges Earned Section */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-300 uppercase">
              <Award className="w-4 h-4 text-amber-400" />
              <span>เหรียญเกียรติยศ (UNLOCKED BADGES)</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GAME_BADGES.map((b) => {
                const isUnlocked = record.unlockedBadges.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`p-2.5 rounded border text-center space-y-1 ${
                      isUnlocked
                        ? 'bg-amber-950/40 border-amber-500/80 text-amber-100'
                        : 'bg-[#121214] border-slate-800 text-slate-600 opacity-40'
                    }`}
                  >
                    <div className="text-2xl">{b.icon}</div>
                    <div className="text-[11px] font-bold font-mono truncate">{b.titleTh}</div>
                    <div className="text-[9px] text-slate-400 leading-tight">{b.criteria}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommendations for Further Learning */}
          <div className="p-3.5 rounded bg-[#121214] border border-slate-800 space-y-1.5 text-xs">
            <div className="flex items-center gap-2 font-mono font-bold text-blue-400 uppercase">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span>คำแนะนำสำหรับการพัฒนา (LEARNING FEEDBACK)</span>
            </div>
            <p className="text-slate-300 leading-relaxed font-sans text-[11px]">
              {record.scorePercentage >= 85
                ? '🌟 ยอดเยี่ยมมาก! คุณมีความเชี่ยวชาญภาษา Python เป็นอย่างดี ควรมองหาความท้าทายในระดับสูง เช่น การเขียน Object-Oriented Programming (OOP) หรือ Data Science'
                : record.scorePercentage >= 70
                ? '👍 ผลการเรียนดีมาก! แนะนำให้ทบทวนเรื่องการเขียนฟังก์ชัน (def) และการจัดการชนิดข้อมูลลิสต์ (List) เพื่อเพิ่มความคล่องตัว'
                : '💡 ควรทบทวนไวยากรณ์พื้นฐาน เช่น ชนิดข้อมูล การใช้ if-elif-else และการวนลูป for/while เพื่อสร้างความเข้าใจที่มั่นคงก่อนลงมือแก้โจทย์ถัดไป'}
            </p>
          </div>

          {/* Detailed Question Review Toggle */}
          {record.answerLogs.length > 0 && (
            <div className="pt-1">
              <button
                onClick={() => {
                  soundManager.playClick();
                  setShowLogs(!showLogs);
                }}
                className="w-full py-2 px-3 rounded bg-[#121214] hover:bg-slate-800 border border-slate-800 text-xs font-mono font-bold text-slate-300 flex items-center justify-between transition-colors cursor-pointer uppercase"
              >
                <span>REVIEW QUESTION LOGS ({record.answerLogs.length} ITEMS)</span>
                {showLogs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showLogs && (
                <div className="mt-2 space-y-2 max-h-60 overflow-y-auto pr-1">
                  {record.answerLogs.map((log, lIdx) => (
                    <div
                      key={lIdx}
                      className={`p-2.5 rounded border text-xs space-y-1 font-mono ${
                        log.isCorrect
                          ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-200'
                          : 'bg-rose-950/30 border-rose-800/40 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>Q{lIdx + 1}: {log.questionText}</span>
                        <span>{log.isCorrect ? '✅ CORRECT' : '❌ INCORRECT'}</span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        ANSWER:{' '}
                        <span className="text-slate-200">
                          {Array.isArray(log.userAnswer) ? log.userAnswer.join(' -> ') : log.userAnswer || 'N/A'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              onClick={() => {
                soundManager.playClick();
                onPlayAgain();
              }}
              id="btn-play-again"
              className="py-3 px-4 rounded bg-blue-600 hover:bg-blue-500 text-white font-extrabold font-mono text-xs uppercase tracking-widest flex items-center justify-center gap-2 border border-blue-400/30 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>REPLAY MISSION</span>
            </button>

            <button
              onClick={() => {
                soundManager.playClick();
                exportRecordsToCSV([record]);
              }}
              id="btn-download-record-csv"
              className="py-3 px-4 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold font-mono text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>EXPORT CSV</span>
            </button>

            <button
              onClick={() => {
                soundManager.playClick();
                onViewDashboard();
              }}
              id="btn-result-dashboard"
              className="py-3 px-4 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold font-mono text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-blue-400" />
              <span>ANALYTICS</span>
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
