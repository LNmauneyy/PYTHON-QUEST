import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, CreditCard, Users, Sparkles, ArrowRight, ArrowLeft, Shield, Zap } from 'lucide-react';
import { PlayerProfile, GameMode } from '../types';
import { AVATAR_OPTIONS } from '../data/questionBank';
import { soundManager } from '../utils/audio';

interface RegisterScreenProps {
  onRegister: (profile: PlayerProfile) => void;
  onBack: () => void;
  initialProfile?: PlayerProfile | null;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onRegister,
  onBack,
  initialProfile,
}) => {
  const [fullName, setFullName] = useState(initialProfile?.fullName || '');
  const [studentId, setStudentId] = useState(initialProfile?.studentId || '');
  const [classroom, setClassroom] = useState(initialProfile?.classroom || '');
  const [nickname, setNickname] = useState(initialProfile?.nickname || '');
  const [avatarId, setAvatarId] = useState(initialProfile?.avatarId || AVATAR_OPTIONS[0].id);
  const [mode, setMode] = useState<GameMode>(initialProfile?.mode || 'normal');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('กรุณากรอกชื่อ-นามสกุลของผู้เรียน');
      return;
    }
    if (!studentId.trim()) {
      setErrorMsg('กรุณากรอกรหัสนักเรียน/รหัสนักศึกษา');
      return;
    }
    if (!classroom.trim()) {
      setErrorMsg('กรุณากรอกชั้นเรียนหรือกลุ่มเรียน');
      return;
    }
    if (!nickname.trim()) {
      setErrorMsg('กรุณากรอกชื่อเล่น (Avatar Name)');
      return;
    }

    setErrorMsg('');
    soundManager.playClick();
    onRegister({
      fullName: fullName.trim(),
      studentId: studentId.trim(),
      classroom: classroom.trim(),
      nickname: nickname.trim(),
      avatarId,
      mode,
    });
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E2E8F0] flex flex-col justify-between p-4 sm:p-6 font-sans relative overflow-hidden">
      {/* Top Header */}
      <div className="w-full max-w-3xl mx-auto flex items-center justify-between z-10">
        <button
          onClick={() => {
            soundManager.playClick();
            onBack();
          }}
          id="btn-register-back"
          className="flex items-center gap-2 text-slate-400 hover:text-white text-xs font-mono font-bold transition-colors cursor-pointer uppercase"
        >
          <ArrowLeft className="w-4 h-4 text-blue-400" />
          <span>BACK TO MAIN MENU</span>
        </button>
        <div className="text-[10px] text-blue-400 font-mono font-bold uppercase tracking-widest bg-[#0F172A] px-3 py-1 rounded border border-[#1E293B]">
          STEP 01 / 02: AGENT INITIALIZATION
        </div>
      </div>

      {/* Form Container */}
      <main className="w-full max-w-2xl mx-auto my-auto py-4 z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6 shadow-2xl space-y-5"
        >
          <div className="text-center space-y-1.5 border-b border-slate-800 pb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-blue-600/20 text-blue-400 border border-blue-600/30 text-[10px] font-mono font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>AGENT PROFILE REGISTRATION</span>
            </div>
            <h2 className="text-2xl font-extrabold text-white uppercase tracking-tight">ข้อมูลผู้เรียน / AGENT CREDENTIALS</h2>
            <p className="text-slate-400 text-xs">
              ข้อมูลนี้จะถูกบันทึกลงระบบแดชบอร์ดสรุปผลการเรียนสำหรับอาจารย์ผู้สอน
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-950/80 border border-rose-700 text-rose-200 text-xs font-mono rounded text-center font-bold">
              ⚠️ SYSTEM ERROR: {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold text-slate-300 mb-1 flex items-center gap-1.5 uppercase">
                  <User className="w-3.5 h-3.5 text-blue-400" />
                  <span>ชื่อ – นามสกุล *</span>
                </label>
                <input
                  type="text"
                  id="input-fullname"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="เช่น นายสมชาย ใจดี"
                  className="w-full bg-[#121214] border border-slate-800 rounded px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-slate-300 mb-1 flex items-center gap-1.5 uppercase">
                  <CreditCard className="w-3.5 h-3.5 text-blue-400" />
                  <span>รหัสนักเรียน / นักศึกษา *</span>
                </label>
                <input
                  type="text"
                  id="input-studentid"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="เช่น 6601001"
                  className="w-full bg-[#121214] border border-slate-800 rounded px-3 py-2 text-xs text-white font-mono placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-slate-300 mb-1 flex items-center gap-1.5 uppercase">
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  <span>ชั้นเรียน / กลุ่มเรียน *</span>
                </label>
                <input
                  type="text"
                  id="input-classroom"
                  value={classroom}
                  onChange={(e) => setClassroom(e.target.value)}
                  placeholder="เช่น ม.4/1 หรือ ปวช.2 คอม"
                  className="w-full bg-[#121214] border border-slate-800 rounded px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-slate-300 mb-1 flex items-center gap-1.5 uppercase">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>ชื่อเล่น (Avatar Name) *</span>
                </label>
                <input
                  type="text"
                  id="input-nickname"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="เช่น SomchaiCode"
                  className="w-full bg-[#121214] border border-slate-800 rounded px-3 py-2 text-xs text-white font-mono placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Avatar Selector */}
            <div className="pt-2">
              <label className="block text-[11px] font-mono font-bold text-slate-300 mb-2 uppercase">
                เลือกตัวละครประจำตัว (Select Cyber Avatar)
              </label>
              <div className="grid grid-cols-5 gap-2">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      setAvatarId(av.id);
                    }}
                    id={`avatar-select-${av.id}`}
                    className={`p-2.5 rounded border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      avatarId === av.id
                        ? 'bg-blue-950/80 border-blue-500 text-white shadow-md'
                        : 'bg-[#121214] border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-2xl">{av.icon}</span>
                    <span className="text-[10px] font-mono font-bold truncate w-full text-center">{av.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Selector */}
            <div className="pt-2">
              <label className="block text-[11px] font-mono font-bold text-slate-300 mb-2 uppercase">
                เลือกระดับความยาก (Difficulty Level)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setMode('normal');
                  }}
                  id="mode-normal"
                  className={`p-3 rounded text-left border transition-all cursor-pointer ${
                    mode === 'normal'
                      ? 'bg-emerald-950/60 border-emerald-500 text-white'
                      : 'bg-[#121214] border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 font-mono font-bold text-emerald-400 text-xs mb-1 uppercase">
                    <Shield className="w-3.5 h-3.5" />
                    <span>NORMAL MODE (60s / 3 Hearts)</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                    เหมาะสำหรับการทบทวนเนื้อหาแบบสบายๆ ไม่กดดัน
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setMode('challenge');
                  }}
                  id="mode-challenge"
                  className={`p-3 rounded text-left border transition-all cursor-pointer ${
                    mode === 'challenge'
                      ? 'bg-amber-950/60 border-amber-500 text-white'
                      : 'bg-[#121214] border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 font-mono font-bold text-amber-400 text-xs mb-1 uppercase">
                    <Zap className="w-3.5 h-3.5" />
                    <span>HARD CHALLENGE (30s / 2 Hearts)</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                    โบนัสคะแนน 1.5x สำหรับสายสปีดรัน!
                  </p>
                </button>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                id="btn-confirm-register"
                className="w-full py-3 px-6 rounded bg-blue-600 hover:bg-blue-500 text-white font-extrabold font-mono text-xs uppercase tracking-widest flex items-center justify-center gap-2 border border-blue-400/30 cursor-pointer"
              >
                <span>CONFIRM CREDENTIALS & VIEW RULES</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </motion.div>
      </main>

      <div className="w-full max-w-2xl mx-auto text-center text-[10px] font-mono text-slate-500 py-2 uppercase">
        SECURITY PROTOCOL: LOCAL DATA PERSISTENCE & CSV EXPORT READY
      </div>
    </div>
  );
};
