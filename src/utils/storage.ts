import { StudentRecord, PlayerProfile } from '../types';

const RECORDS_STORAGE_KEY = 'python_quest_records_v1';
const SAVED_PROGRESS_KEY = 'python_quest_saved_progress_v1';
const GOOGLE_SHEET_URL_KEY = 'python_quest_gsheet_url_v1';

export function getStoredRecords(): StudentRecord[] {
  try {
    const data = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!data) {
      const defaultSamples = generateSampleRecords();
      localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(defaultSamples));
      return defaultSamples;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to load student records:', err);
    return [];
  }
}

export function saveStudentRecord(record: StudentRecord): void {
  try {
    const records = getStoredRecords();
    records.unshift(record); // newest first
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));

    // Send to optional Google Sheet endpoint if configured
    const gSheetUrl = getStoredGSheetUrl();
    if (gSheetUrl) {
      sendToGoogleSheet(gSheetUrl, record).catch(console.error);
    }
  } catch (err) {
    console.error('Failed to save student record:', err);
  }
}

export function clearAllRecords(): void {
  localStorage.removeItem(RECORDS_STORAGE_KEY);
}

export function saveGameProgress(progress: {
  player: PlayerProfile;
  currentStage: number;
  score: number;
  hearts: number;
  questionIndex: number;
  timestamp: string;
}) {
  try {
    localStorage.setItem(SAVED_PROGRESS_KEY, JSON.stringify(progress));
  } catch (err) {
    console.error('Failed to save progress:', err);
  }
}

export function getSavedProgress() {
  try {
    const data = localStorage.getItem(SAVED_PROGRESS_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function clearSavedProgress() {
  localStorage.removeItem(SAVED_PROGRESS_KEY);
}

export function getStoredGSheetUrl(): string {
  return localStorage.getItem(GOOGLE_SHEET_URL_KEY) || '';
}

export function setStoredGSheetUrl(url: string): void {
  localStorage.setItem(GOOGLE_SHEET_URL_KEY, url);
}

export async function sendToGoogleSheet(endpointUrl: string, record: StudentRecord) {
  try {
    await fetch(endpointUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
  } catch (e) {
    console.warn('Google Sheet webhook error:', e);
  }
}

export function exportRecordsToCSV(records: StudentRecord[]): void {
  if (records.length === 0) return;

  const headers = [
    'Player ID',
    'Full Name',
    'Student ID',
    'Classroom',
    'Nickname',
    'Game Mode',
    'Start Time',
    'End Time',
    'Duration (sec)',
    'Total Score',
    'Max Score',
    'Percentage (%)',
    'Correct Count',
    'Wrong Count',
    'Stages Cleared',
    'Badges Earned',
    'Grade Level',
    'Pass Status',
  ];

  const rows = records.map((r) => [
    `"${r.id}"`,
    `"${r.fullName}"`,
    `"${r.studentId}"`,
    `"${r.classroom}"`,
    `"${r.nickname}"`,
    `"${r.gameMode}"`,
    `"${r.startTime}"`,
    `"${r.endTime}"`,
    r.totalDurationSeconds,
    r.totalScore,
    r.maxScore,
    r.scorePercentage.toFixed(1),
    r.correctCount,
    r.wrongCount,
    r.stagesCompleted,
    `"${r.unlockedBadges.join(', ')}"`,
    `"${r.performanceGrade}"`,
    r.isPassed ? 'Passed' : 'Not Passed',
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Python_Quest_Student_Report_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function generateSampleRecords(): StudentRecord[] {
  const now = new Date();
  const formatTime = (minutesAgo: number) => new Date(now.getTime() - minutesAgo * 60000).toLocaleString('th-TH');

  return [
    {
      id: 'REC-001',
      playerId: 'PL-101',
      fullName: 'สมชาย ใจดี',
      studentId: '6601001',
      classroom: 'ม.4/1',
      nickname: 'AgentSomchai',
      avatarId: 'agent_cyber',
      gameMode: 'normal',
      startTime: formatTime(60),
      endTime: formatTime(48),
      totalDurationSeconds: 720,
      totalScore: 1850,
      maxScore: 2000,
      scorePercentage: 92.5,
      correctCount: 11,
      wrongCount: 1,
      stagesCompleted: 3,
      unlockedBadges: ['badge_novice', 'badge_problem_solver', 'badge_python_expert', 'badge_speed_runner'],
      performanceGrade: 'Python Master',
      isPassed: true,
      answerLogs: [],
    },
    {
      id: 'REC-002',
      playerId: 'PL-102',
      fullName: 'วิภาวี สุขใจ',
      studentId: '6601008',
      classroom: 'ม.4/1',
      nickname: 'VipCode',
      avatarId: 'binary_owl',
      gameMode: 'normal',
      startTime: formatTime(120),
      endTime: formatTime(108),
      totalDurationSeconds: 720,
      totalScore: 1550,
      maxScore: 2000,
      scorePercentage: 77.5,
      correctCount: 9,
      wrongCount: 3,
      stagesCompleted: 3,
      unlockedBadges: ['badge_novice', 'badge_problem_solver'],
      performanceGrade: 'Code Specialist',
      isPassed: true,
      answerLogs: [],
    },
    {
      id: 'REC-003',
      playerId: 'PL-103',
      fullName: 'กิตติศักดิ์ มีสุข',
      studentId: '6601015',
      classroom: 'ม.4/2',
      nickname: 'NinjaKitti',
      avatarId: 'code_ninja',
      gameMode: 'challenge',
      startTime: formatTime(180),
      endTime: formatTime(170),
      totalDurationSeconds: 600,
      totalScore: 1300,
      maxScore: 2000,
      scorePercentage: 65.0,
      correctCount: 7,
      wrongCount: 5,
      stagesCompleted: 2,
      unlockedBadges: ['badge_novice'],
      performanceGrade: 'Code Developer',
      isPassed: true,
      answerLogs: [],
    },
  ];
}
