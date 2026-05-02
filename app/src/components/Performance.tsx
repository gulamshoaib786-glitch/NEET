import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Target,
  Award,
  BarChart3,
  BookOpen,
  Zap,
} from 'lucide-react';
import type { ExamResult } from '@/types';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';
import Sidebar from './Sidebar';

interface PerformanceProps {
  results: ExamResult[];
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Performance({ results }: PerformanceProps) {
  const navigate = useNavigate();

  const totalTests = results.length;
  const avgScore = totalTests > 0
    ? Math.round(results.reduce((sum, r) => sum + r.totalScore, 0) / totalTests)
    : 0;
  const avgAccuracy = totalTests > 0
    ? Math.round(results.reduce((sum, r) => sum + r.accuracy, 0) / totalTests)
    : 0;
  const bestScore = totalTests > 0
    ? Math.max(...results.map(r => r.totalScore))
    : 0;

  const scoreTrend = results.slice(0, 10).reverse().map((r, i) => ({
    test: `T${i + 1}`,
    score: r.totalScore,
    accuracy: r.accuracy,
  }));

  const subjectTotals = totalTests > 0 ? {
    physics: {
      score: Math.round(results.reduce((s, r) => s + r.subjectScores.physics.score, 0) / totalTests),
      correct: Math.round(results.reduce((s, r) => s + r.subjectScores.physics.correct, 0) / totalTests),
    },
    chemistry: {
      score: Math.round(results.reduce((s, r) => s + r.subjectScores.chemistry.score, 0) / totalTests),
      correct: Math.round(results.reduce((s, r) => s + r.subjectScores.chemistry.correct, 0) / totalTests),
    },
    biology: {
      score: Math.round(results.reduce((s, r) => s + r.subjectScores.biology.score, 0) / totalTests),
      correct: Math.round(results.reduce((s, r) => s + r.subjectScores.biology.correct, 0) / totalTests),
    },
  } : { physics: { score: 0, correct: 0 }, chemistry: { score: 0, correct: 0 }, biology: { score: 0, correct: 0 } };

  const subjectBarData = [
    { name: 'Physics', avgScore: subjectTotals.physics.score, maxScore: 180 },
    { name: 'Chemistry', avgScore: subjectTotals.chemistry.score, maxScore: 180 },
    { name: 'Biology', avgScore: subjectTotals.biology.score, maxScore: 360 },
  ];

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:pl-64">
      <Sidebar />

      <main className="p-4 lg:p-8">
        <motion.div variants={container} initial="hidden" animate="show">
          {/* Header */}
          <motion.div variants={item} className="mb-6">
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 size={20} className="text-blue-600" />
              <h1 className="text-2xl font-bold text-slate-800">Performance Analytics</h1>
            </div>
            <p className="text-sm text-slate-500">Track your progress across all practice exams</p>
          </motion.div>

          {totalTests === 0 ? (
            <motion.div variants={item} className="bg-white rounded-xl border border-slate-200 p-12 text-center">
              <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
              <h2 className="text-xl font-bold text-slate-700 mb-2">No Test Data Yet</h2>
              <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
                Start taking practice exams to see your performance analytics, score trends, and subject-wise breakdown.
              </p>
              <button
                onClick={() => navigate('/library')}
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                <Zap size={16} />
                Start Practicing
              </button>
            </motion.div>
          ) : (
            <>
              {/* Stats Cards */}
              <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen size={16} className="text-blue-500" />
                    <span className="text-xs text-slate-500 font-medium">Tests Taken</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{totalTests}</p>
                  <p className="text-[10px] text-slate-400">All time</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Target size={16} className="text-green-500" />
                    <span className="text-xs text-slate-500 font-medium">Avg Score</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{avgScore}</p>
                  <p className="text-[10px] text-slate-400">out of 720</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp size={16} className="text-purple-500" />
                    <span className="text-xs text-slate-500 font-medium">Avg Accuracy</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{avgAccuracy}%</p>
                  <p className="text-[10px] text-slate-400">correct answers</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Award size={16} className="text-yellow-500" />
                    <span className="text-xs text-slate-500 font-medium">Best Score</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{bestScore}</p>
                  <p className="text-[10px] text-slate-400">out of 720</p>
                </div>
              </motion.div>

              {/* Charts Row */}
              <motion.div variants={item} className="grid lg:grid-cols-2 gap-4 mb-6">
                {/* Score Trend */}
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="text-sm font-bold text-slate-700 mb-4">Score Trend</h3>
                  {scoreTrend.length > 1 ? (
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={scoreTrend}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="test" tick={{ fontSize: 11 }} />
                          <YAxis domain={[0, 720]} tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2} dot={{ fill: '#2563eb', r: 4 }} name="Score" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-56 flex items-center justify-center text-slate-400 text-sm">
                      Take more tests to see your trend
                    </div>
                  )}
                </div>

                {/* Subject-wise Avg */}
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="text-sm font-bold text-slate-700 mb-4">Subject-wise Average Score</h3>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={subjectBarData} barSize={40}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="avgScore" fill="#2563eb" radius={[4, 4, 0, 0]} name="Avg Score" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </motion.div>

              {/* Recent Tests Table */}
              <motion.div variants={item}>
                <h3 className="text-lg font-bold text-slate-800 mb-4">Recent Tests</h3>
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Exam</th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Score</th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Accuracy</th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Physics</th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Chemistry</th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Biology</th>
                          <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Time</th>
                          <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {results.slice(0, 15).map((result, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3">
                              <p className="text-sm font-medium text-slate-800">{result.examTitle}</p>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`text-sm font-bold ${
                                result.totalScore >= 500 ? 'text-green-600' :
                                result.totalScore >= 350 ? 'text-yellow-600' :
                                'text-red-600'
                              }`}>
                                {result.totalScore}
                              </span>
                              <span className="text-xs text-slate-400">/{result.totalMarks}</span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="text-sm font-medium text-slate-700">{result.accuracy}%</span>
                            </td>
                            <td className="px-4 py-3 text-center hidden md:table-cell">
                              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                                {result.subjectScores.physics.score}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center hidden md:table-cell">
                              <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded">
                                {result.subjectScores.chemistry.score}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center hidden md:table-cell">
                              <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                                {result.subjectScores.biology.score}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center hidden lg:table-cell">
                              <span className="text-xs text-slate-500">{formatTime(result.timeTaken)}</span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <span className="text-xs text-slate-500">{formatDate(result.date)}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
}
