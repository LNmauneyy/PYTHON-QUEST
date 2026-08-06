import React from 'react';
import { motion } from 'motion/react';
import { Play, HelpCircle, BarChart3, ShieldCheck, Terminal, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface HomeScreenProps {
  onStart: () => void;
  onViewInstructions: () => void;
  onViewDashboard: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  savedProgress: boolean;
  onResumeGame?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onStart,
  onViewInstructions,
  onViewDashboard,
  isMuted,
  onToggleMute,
  savedProgress,
  onResumeGame,
}) => {
  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E2E8F0] flex flex-col justify-between relative overflow-hidden font-sans">
      {/* High Density Top Header Bar */}
      <header className="h-16 border-b border-[#1E293B] bg-[#0F172A] px-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center font-extrabold text-xl text-white shadow-lg">
            P
          </div>
          <div>
            <h1 className="text-base font-bold leading-none tracking-tight text-white uppercase">
              PYTHON QUEST
            </h1>
            <p className="text-[10px] text-blue-400 font-mono tracking-widest uppercase mt-1">
              Mission: Syntax Sanctuary v2.0
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              soundManager.playClick();
              onToggleMute();
            }}
            id="btn-sound-toggle"
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded text-xs font-bold transition-all border border-slate-700 text-slate-300 cursor-pointer"
            title={isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-blue-400" />}
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onViewDashboard();
            }}
            id="btn-home-dashboard"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded text-xs font-bold transition-all border border-slate-700 text-slate-200 flex items-center gap-2 cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
            <span>TEACHER ANALYTICS</span>
          </button>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 max-w-4xl mx-auto px-6 py-8 flex flex-col items-center justify-center text-center z-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-6"
        >
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-600/20 text-blue-400 border border-blue-600/30 text-[10px] font-bold uppercase tracking-widest rounded font-mono">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>PYTHON PROGRAMMING REVIEW MISSION</span>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-none uppercase">
              PYTHON QUEST
            </h1>
            <p className="text-sm sm:text-base text-blue-400 font-mono tracking-wide uppercase">
              ภารกิจกู้วิกฤตโค้ดไพทอนแห่ง Cyber Citadel
            </p>
          </div>

          {/* Code IDE Card Preview */}
          <div className="max-w-2xl mx-auto bg-[#121214] rounded-xl border border-[#1E293B] p-4 text-left font-mono text-xs text-slate-300 shadow-2xl space-y-2">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-[10px] text-slate-500">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/60"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/60"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/60"></span>
              <span className="ml-2 font-mono">mission_briefing.py</span>
            </div>
            <p className="text-slate-400 leading-relaxed font-sans text-xs sm:text-sm pt-1">
              ระบบเซิร์ฟเวอร์กลางถูกไวรัสโค้ดปริศนาแทรกแซง! ร่วมปฏิบัติการในฐานะ <span className="text-blue-400 font-bold font-mono">Cyber Agent</span> ไขปริศนาไวยากรณ์ เงื่อนไข ลูป และฟังก์ชัน Python ใน 3 ด่านภารกิจเพื่อสะสมเหรียญเกียรติยศ
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {savedProgress && onResumeGame && (
              <button
                onClick={() => {
                  soundManager.playClick();
                  onResumeGame();
                }}
                id="btn-resume-game"
                className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-400 rounded text-xs font-extrabold uppercase tracking-widest text-slate-950 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>RESUME SAVED QUEST</span>
              </button>
            )}

            <button
              onClick={() => {
                soundManager.playClick();
                onStart();
              }}
              id="btn-start-game"
              className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded text-xs font-extrabold uppercase tracking-widest text-white flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-600/20 border border-blue-400/30"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{savedProgress ? 'START NEW QUEST' : 'LAUNCH MISSION'}</span>
            </button>

            <button
              onClick={() => {
                soundManager.playClick();
                onViewInstructions();
              }}
              id="btn-view-instructions"
              className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded text-xs font-bold uppercase tracking-widest text-slate-200 border border-slate-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-blue-400" />
              <span>HOW TO PLAY</span>
            </button>
          </div>

          {/* High Density Inventory Features Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto pt-4 text-left">
            <div className="p-3 bg-[#0F172A] rounded border border-[#1E293B]">
              <div className="text-xs font-bold font-mono text-blue-400">03 STAGES</div>
              <div className="text-[11px] text-slate-400 mt-1">จำ ➔ เข้าใจ ➔ ประยุกต์</div>
            </div>
            <div className="p-3 bg-[#0F172A] rounded border border-[#1E293B]">
              <div className="text-xs font-bold font-mono text-emerald-400">20+ QUESTS</div>
              <div className="text-[11px] text-slate-400 mt-1">คลังข้อสอบสุ่มแบบฝึก</div>
            </div>
            <div className="p-3 bg-[#0F172A] rounded border border-[#1E293B]">
              <div className="text-xs font-bold font-mono text-amber-400">BADGES</div>
              <div className="text-[11px] text-slate-400 mt-1">4 ระดับเหรียญเกียรติยศ</div>
            </div>
            <div className="p-3 bg-[#0F172A] rounded border border-[#1E293B]">
              <div className="text-xs font-bold font-mono text-purple-400">ANALYTICS</div>
              <div className="text-[11px] text-slate-400 mt-1">ส่งออกรายงาน CSV</div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* High Density Footer */}
      <footer className="h-12 bg-[#0F172A] border-t border-[#1E293B] px-6 flex items-center justify-between text-[10px] text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>PYTHON CYBER QUEST • STUDENT LEARNING TRACKER</span>
        </div>
        <div>SYSTEM STATUS: ONLINE</div>
      </footer>
    </div>
  );
};
