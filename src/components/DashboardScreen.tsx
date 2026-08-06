import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  Trophy,
  Clock,
  BarChart2,
  Download,
  Trash2,
  Search,
  ArrowLeft,
  Filter,
  Globe,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { StudentRecord } from '../types';
import {
  getStoredRecords,
  clearAllRecords,
  exportRecordsToCSV,
  getStoredGSheetUrl,
  setStoredGSheetUrl,
} from '../utils/storage';
import { AVATAR_OPTIONS } from '../data/questionBank';
import { soundManager } from '../utils/audio';

interface DashboardScreenProps {
  onBackToMenu: () => void;
  onStartNewGame: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onBackToMenu,
  onStartNewGame,
}) => {
  const [records, setRecords] = useState<StudentRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [selectedRecord, setSelectedRecord] = useState<StudentRecord | null>(null);

  // Google Sheets endpoint integration
  const [gSheetUrl, setGSheetUrl] = useState('');
  const [showGSheetConfig, setShowGSheetConfig] = useState(false);
  const [saveGSheetSuccess, setSaveGSheetSuccess] = useState(false);

  useEffect(() => {
    setRecords(getStoredRecords());
    setGSheetUrl(getStoredGSheetUrl());
  }, []);

  const handleClear = () => {
    if (window.confirm('คุณต้องการล้างประวัติผลการเรียนทั้งหมดในระบบใช่หรือไม่?')) {
      soundManager.playClick();
      clearAllRecords();
      setRecords([]);
    }
  };

  const handleSaveGSheet = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playClick();
    setStoredGSheetUrl(gSheetUrl.trim());
    setSaveGSheetSuccess(true);
    setTimeout(() => setSaveGSheetSuccess(false), 3000);
  };

  // Filtered records
  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.studentId.includes(searchQuery) ||
      r.nickname.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesClass = classFilter === 'all' || r.classroom === classFilter;
    return matchesSearch && matchesClass;
  });

  // Calculate Class Statistics
  const totalPlayers = records.length;
  const scores = records.map((r) => r.totalScore);
  const avgScore = totalPlayers > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / totalPlayers) : 0;
  const maxScore = totalPlayers > 0 ? Math.max(...scores) : 0;
  const minScore = totalPlayers > 0 ? Math.min(...scores) : 0;
  const avgDuration =
    totalPlayers > 0
      ? Math.round(records.map((r) => r.totalDurationSeconds).reduce((a, b) => a + b, 0) / totalPlayers)
      : 0;

  // Extract unique classrooms for dropdown filter
  const uniqueClassrooms = Array.from(new Set(records.map((r) => r.classroom))).filter(Boolean);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E2E8F0] flex flex-col justify-between p-4 sm:p-6 font-sans relative overflow-hidden">
      {/* Top Header */}
      <header className="w-full max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 z-10 pb-4 border-b border-[#1E293B]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundManager.playClick();
              onBackToMenu();
            }}
            id="btn-dashboard-back"
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-blue-400" />
          </button>
          <div>
            <h1 className="text-lg font-extrabold text-white flex items-center gap-2 uppercase tracking-tight">
              <BarChart2 className="w-5 h-5 text-blue-400" />
              <span>TEACHER ANALYTICS & STUDENT RECORD SYSTEM</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-mono">
              ระบบบันทึก วิเคราะห์ผลการเรียน และจัดส่งรายงาน CSV / Google Sheets
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => {
              soundManager.playClick();
              exportRecordsToCSV(records);
            }}
            disabled={records.length === 0}
            id="btn-export-csv"
            className="px-3.5 py-2 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-mono font-bold text-xs uppercase tracking-widest flex items-center gap-1.5 transition-colors cursor-pointer border border-emerald-400/30"
          >
            <Download className="w-4 h-4" />
            <span>EXPORT CSV</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setShowGSheetConfig(!showGSheetConfig);
            }}
            id="btn-toggle-gsheet"
            className="px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-blue-400" />
            <span>GSHEETS</span>
          </button>

          <button
            onClick={handleClear}
            disabled={records.length === 0}
            id="btn-clear-records"
            className="p-2 rounded bg-slate-800 hover:bg-rose-950/80 border border-slate-700 text-slate-400 hover:text-rose-400 disabled:opacity-40 transition-colors cursor-pointer"
            title="ล้างประวัติข้อมูล"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Dashboard Grid */}
      <main className="w-full max-w-6xl mx-auto py-4 z-10 space-y-4 flex-1">
        {/* Optional Google Sheets Integration Bar */}
        {showGSheetConfig && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleSaveGSheet}
            className="p-4 rounded bg-[#0F172A] border border-blue-800/60 space-y-2 font-mono"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                <Globe className="w-4 h-4" />
                <span>GOOGLE APPS SCRIPT WEBHOOK CONFIGURATION</span>
              </span>
              {saveGSheetSuccess && (
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> SAVED
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                value={gSheetUrl}
                onChange={(e) => setGSheetUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 bg-[#121214] border border-slate-800 rounded px-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase"
              >
                SAVE URL
              </button>
            </div>
          </motion.form>
        )}

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <div className="bg-[#0F172A] p-3 rounded border border-[#1E293B] space-y-0.5">
            <Users className="w-4 h-4 text-blue-400" />
            <div className="text-[10px] text-slate-400 uppercase font-mono">TOTAL AGENTS</div>
            <div className="text-xl font-black text-white font-mono">{totalPlayers} <span className="text-xs font-normal text-slate-500">STUDENTS</span></div>
          </div>

          <div className="bg-[#0F172A] p-3 rounded border border-[#1E293B] space-y-0.5">
            <BarChart2 className="w-4 h-4 text-emerald-400" />
            <div className="text-[10px] text-slate-400 uppercase font-mono">AVG SCORE</div>
            <div className="text-xl font-black font-mono text-emerald-400">{avgScore.toLocaleString()}</div>
          </div>

          <div className="bg-[#0F172A] p-3 rounded border border-[#1E293B] space-y-0.5">
            <Trophy className="w-4 h-4 text-amber-400" />
            <div className="text-[10px] text-slate-400 uppercase font-mono">MAX / MIN SCORE</div>
            <div className="text-lg font-black font-mono text-amber-400">
              {maxScore} <span className="text-slate-600 text-xs">/ {minScore}</span>
            </div>
          </div>

          <div className="bg-[#0F172A] p-3 rounded border border-[#1E293B] space-y-0.5">
            <Clock className="w-4 h-4 text-purple-400" />
            <div className="text-[10px] text-slate-400 uppercase font-mono">AVG TIME / SESSION</div>
            <div className="text-xl font-black font-mono text-purple-300">{Math.round(avgDuration / 60)} <span className="text-xs font-normal text-slate-500">MINS</span></div>
          </div>

          <div className="bg-[#0F172A] p-3 rounded border border-[#1E293B] space-y-0.5 col-span-2 sm:col-span-1">
            <Award className="w-4 h-4 text-indigo-400" />
            <div className="text-[10px] text-slate-400 uppercase font-mono">PASS RATE (≥60%)</div>
            <div className="text-xl font-black font-mono text-indigo-300">
              {totalPlayers > 0
                ? `${Math.round((records.filter((r) => r.isPassed).length / totalPlayers) * 100)}%`
                : '0%'}
            </div>
          </div>
        </div>

        {/* Filter and Search Section */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-[#0F172A] p-3 rounded border border-[#1E293B]">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อ, รหัส หรือชื่อเล่น..."
              id="input-search-records"
              className="w-full bg-[#121214] border border-slate-800 rounded pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-sans"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto font-mono text-xs">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              id="select-class-filter"
              className="bg-[#121214] border border-slate-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 w-full sm:w-auto"
            >
              <option value="all">แสดงทุกกลุ่มเรียน (ALL CLASSES)</option>
              {uniqueClassrooms.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Records Table */}
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden shadow-2xl">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold text-white flex items-center gap-2 uppercase">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>STUDENT LEADERBOARD & ACADEMIC LOGS ({filteredRecords.length} RECORDS)</span>
            </h3>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs font-mono">
              NO STUDENT RECORDS MATCHING THE FILTER CRITERIA
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-[#121214] text-slate-400 text-[10px] font-mono uppercase border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">RANK</th>
                    <th className="py-2.5 px-4">STUDENT NAME</th>
                    <th className="py-2.5 px-4">ID</th>
                    <th className="py-2.5 px-4">CLASS</th>
                    <th className="py-2.5 px-4">SCORE</th>
                    <th className="py-2.5 px-4">PERCENTAGE</th>
                    <th className="py-2.5 px-4">STAGES</th>
                    <th className="py-2.5 px-4">BADGES</th>
                    <th className="py-2.5 px-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {filteredRecords.map((r, rankIdx) => {
                    const av = AVATAR_OPTIONS.find((a) => a.id === r.avatarId) || AVATAR_OPTIONS[0];
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-bold">
                          {rankIdx === 0 ? '🥇 #1' : rankIdx === 1 ? '🥈 #2' : rankIdx === 2 ? '🥉 #3' : `#${rankIdx + 1}`}
                        </td>
                        <td className="py-3 px-4 font-semibold text-white flex items-center gap-2">
                          <span className="text-base">{av.icon}</span>
                          <div>
                            <div className="font-sans">{r.fullName}</div>
                            <div className="text-[10px] text-slate-400">({r.nickname})</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{r.studentId}</td>
                        <td className="py-3 px-4 font-sans">{r.classroom}</td>
                        <td className="py-3 px-4 font-bold text-blue-400">{r.totalScore.toLocaleString()}</td>
                        <td className="py-3 px-4 font-bold">{r.scorePercentage.toFixed(1)}%</td>
                        <td className="py-3 px-4 text-slate-400">{r.stagesCompleted}/3</td>
                        <td className="py-3 px-4">{r.unlockedBadges.length} BADGES</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              soundManager.playClick();
                              setSelectedRecord(r);
                            }}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-blue-400 transition-colors cursor-pointer border border-slate-700"
                          >
                            DETAILS
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 font-mono">
          <div className="bg-[#0F172A] border border-[#1E293B] p-5 rounded-xl max-w-md w-full space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-bold text-white text-xs uppercase">STUDENT PROFILE DETAIL</h3>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-slate-400 hover:text-white cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-1.5 text-slate-300">
              <div><strong>NAME:</strong> <span className="font-sans">{selectedRecord.fullName}</span> ({selectedRecord.nickname})</div>
              <div><strong>STUDENT ID:</strong> {selectedRecord.studentId}</div>
              <div><strong>CLASSROOM:</strong> <span className="font-sans">{selectedRecord.classroom}</span></div>
              <div><strong>GAME MODE:</strong> {selectedRecord.gameMode}</div>
              <div><strong>TOTAL SCORE:</strong> {selectedRecord.totalScore} / {selectedRecord.maxScore} ({selectedRecord.scorePercentage.toFixed(1)}%)</div>
              <div><strong>GRADE:</strong> {selectedRecord.performanceGrade}</div>
              <div><strong>TIMESTAMP:</strong> {selectedRecord.startTime} - {selectedRecord.endTime}</div>
            </div>
            <button
              onClick={() => setSelectedRecord(null)}
              className="w-full py-2 rounded bg-slate-800 hover:bg-slate-700 font-bold text-white uppercase cursor-pointer"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
