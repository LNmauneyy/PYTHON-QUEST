import React from 'react';
import { motion } from 'motion/react';
import { Play, ArrowLeft, Trophy, Heart, Clock, Target, Award, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PlayerProfile } from '../types';
import { AVATAR_OPTIONS } from '../data/questionBank';
import { soundManager } from '../utils/audio';

interface InstructionsScreenProps {
  playerProfile: PlayerProfile;
  onStartGameplay: () => void;
  onBackToRegister: () => void;
}

export const InstructionsScreen: React.FC<InstructionsScreenProps> = ({
  playerProfile,
  onStartGameplay,
  onBackToRegister,
}) => {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === playerProfile.avatarId) || AVATAR_OPTIONS[0];

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E2E8F0] flex flex-col justify-between p-4 sm:p-6 font-sans relative overflow-hidden">
      {/* Top Header Bar */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between z-10">
        <button
          onClick={() => {
            soundManager.playClick();
            onBackToRegister();
          }}
          id="btn-instructions-back"
          className="flex items-center gap-2 text-slate-400 hover:text-white text-xs font-mono font-bold transition-colors cursor-pointer uppercase"
        >
          <ArrowLeft className="w-4 h-4 text-blue-400" />
          <span>BACK TO PROFILE</span>
        </button>

        {/* Player Badge */}
        <div className="flex items-center gap-2 bg-[#0F172A] border border-[#1E293B] px-3 py-1.5 rounded text-xs font-mono">
          <span className="text-base">{avatar.icon}</span>
          <span className="font-bold text-white">{playerProfile.nickname}</span>
          <span className="text-[10px] bg-blue-900/60 text-blue-400 px-2 py-0.5 rounded uppercase font-bold border border-blue-800">
            {playerProfile.mode}
          </span>
        </div>
      </div>

      {/* Main Instructions Container */}
      <main className="w-full max-w-4xl mx-auto my-auto py-4 z-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6 shadow-2xl space-y-5"
        >
          <div className="text-center space-y-1 border-b border-slate-800 pb-4">
            <h2 className="text-2xl font-extrabold text-white uppercase tracking-tight">คู่มือปฏิบัติการ & กฎการเล่น</h2>
            <p className="text-slate-400 text-xs font-mono">
              MISSION RULES & SYSTEM OPERATIONAL PROTOCOLS
            </p>
          </div>

          {/* Grid of Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Box 1 */}
            <div className="bg-[#121214] p-3.5 rounded border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-xs font-mono uppercase">
                <Target className="w-4 h-4" />
                <span>1. เป้าหมายภารกิจ (3 STAGES)</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                กู้คืนระบบ Cyber Citadel ผ่าน 3 ด่านตามหลัก Bloom's Taxonomy:
              </p>
              <ul className="text-[11px] text-slate-400 space-y-1 font-mono list-disc list-inside">
                <li><strong className="text-blue-300">STAGE 1:</strong> การจดจำไวยากรณ์และชนิดข้อมูล</li>
                <li><strong className="text-purple-300">STAGE 2:</strong> ความเข้าใจเงื่อนไขและลูป</li>
                <li><strong className="text-emerald-300">STAGE 3:</strong> การประยุกต์และแก้โค้ด</li>
              </ul>
            </div>

            {/* Box 2 */}
            <div className="bg-[#121214] p-3.5 rounded border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs font-mono uppercase">
                <Trophy className="w-4 h-4" />
                <span>2. คะแนนและคอมโบ (SCORING)</span>
              </div>
              <ul className="text-[11px] text-slate-300 space-y-1.5">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>คะแนนโจทย์: 100 (ง่าย), 150 (กลาง), 200 (ยาก)</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span><strong>Speed Bonus:</strong> โบนัสตอบเร็วสูงสุด +50 คะแนน</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                  <span><strong>Combo Multiplier:</strong> ตอบถูกต่อเนื่องคูณคะแนน</span>
                </li>
              </ul>
            </div>

            {/* Box 3 */}
            <div className="bg-[#121214] p-3.5 rounded border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs font-mono uppercase">
                <Heart className="w-4 h-4" />
                <span>3. ชีวิตและเวลา (LIVES & TIMER)</span>
              </div>
              <ul className="text-[11px] text-slate-300 space-y-1 font-mono">
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-blue-400" /> เวลาต่อข้อ:
                  </span>
                  <span className="text-white font-bold">
                    {playerProfile.mode === 'normal' ? '60s' : '30s (CHALLENGE)'}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-rose-400">❤️ จำนวนหัวใจ:</span>
                  <span className="text-white font-bold">
                    {playerProfile.mode === 'normal' ? '3 HEARTS' : '2 HEARTS'}
                  </span>
                </li>
              </ul>
            </div>

            {/* Box 4 */}
            <div className="bg-[#121214] p-3.5 rounded border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs font-mono uppercase">
                <Award className="w-4 h-4" />
                <span>4. เกณฑ์ผ่านและเหรียญรางวัล</span>
              </div>
              <ul className="text-[11px] text-slate-300 space-y-1 font-mono">
                <li className="flex items-start gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>เกณฑ์ผ่าน: ได้คะแนนรวม ≥ 60%</span>
                </li>
                <li>👑 <strong>Diamond:</strong> ≥ 90% | 🥇 <strong>Gold:</strong> ≥ 80%</li>
                <li>🥈 <strong>Silver:</strong> ≥ 70% | 🥉 <strong>Bronze:</strong> ≥ 60%</li>
              </ul>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              onClick={() => {
                soundManager.playClick();
                onStartGameplay();
              }}
              id="btn-instructions-start-gameplay"
              className="w-full py-3.5 px-6 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold font-mono text-xs uppercase tracking-widest flex items-center justify-center gap-2 border border-emerald-400/30 cursor-pointer shadow-lg shadow-emerald-600/20 transition-all"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>LAUNCH STAGE 01 MISSION NOW</span>
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
