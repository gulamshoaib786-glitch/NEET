import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Trophy,
  Target,
  Zap,
  BookOpen,
  Clock,
  TrendingUp,
  Award,
  ChevronRight,
} from 'lucide-react';
import type { ExamResult } from '@/types';
import { getExamById } from '@/data/questionBank';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';

interface ResultsProps {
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

const COLORS = ['#22c55e', '#ef4444', '#94a3b8'];

export default function Results({ results }: ResultsProps) {
  const navigate = useNavigate();
  const { examId } = useParams<{ examId: string }>();
  const location = useLocation();
  const locationResult = location.state?.result as ExamResult | undefined;

  const result = locationResult || results.find(r => r.examId === examId);
  const exam = getExamById(examId || '');

  if (!result || !exam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800 mb-2">No results found</h2>
          <button onClick={() => navigate('/library')} className="text-blue-600 hover:underline">
            Take an exam
          </button>
        </div>
      </div>
    );
  }

  const pieData = [
    { name: 'Correct', value: result.correctAnswers },
    { name: 'Incorrect', value: result.incorrectAnswers },
    { name: 'Unattempted', value: result.unattempted },
  ];

  const subjectData = [
    {
      subject: 'Physics',
      correct: result.subjectScores.physics.correct,
      incorrect: result.subjectScores.physics.incorrect,
      score: result.subjectScores.physics.score,
      total: exam.subjects.physics * 4,
      color: '#2563eb',
    },
    {
      subject: 'Chemistry',
      correct: result.subjectScores.chemistry.correct,
      incorrect: result.subjectScores.chemistry.incorrect,
      score: result.subjectScores.chemistry.score,
      total: exam.subjects.chemistry * 4,
      color: '#22c55e',
    },
    {
      subject: 'Biology',
      correct: result.subjectScores.biology.correct,
      incorrect: result.subjectScores.biology.incorrect,
      score: result.subjectScores.biology.score,
      total: exam.subjects.biology * 4,
      color: '#a855f7',
    },
  ];

  const barData = subjectData.map(s => ({
    name: s.subject,
    Score: s.score,
    'Max Marks': s.total,
  }));

  const hours = Math.floor(result.timeTaken / 3600);
  const mins = Math.floor((result.timeTaken % 3600) / 60);
  const secs = result.timeTaken % 60;
  const timeStr = hours > 0
    ? `${hours}h ${mins}m ${secs}s`
    : `${mins}m ${secs}s`;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
          <h1 className="text-lg font-bold text-slate-800">{result.examTitle} - Results</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 lg:p-8">
        <motion.div variants={container} initial="hidden" animate="show">
          {/* Top Score Cards */}
          <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6">
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <Trophy size={20} className="mx-auto text-yellow-500 mb-2" />
              <p className="text-2xl lg:text-3xl font-bold text-slate-800">{result.totalScore}</p>
              <p className="text-xs text-slate-500">out of {result.totalMarks}</p>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Total Score</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <Target size={20} className="mx-auto text-blue-500 mb-2" />
              <p className="text-2xl lg:text-3xl font-bold text-slate-800">{result.accuracy}%</p>
              <p className="text-xs text-slate-500">{result.correctAnswers} correct</p>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Accuracy</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <Award size={20} className="mx-auto text-purple-500 mb-2" />
              <p className="text-2xl lg:text-3xl font-bold text-slate-800">{result.percentile}</p>
              <p className="text-xs text-slate-500">estimated</p>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Percentile</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <Clock size={20} className="mx-auto text-green-500 mb-2" />
              <p className="text-2xl lg:text-3xl font-bold text-slate-800">{timeStr}</p>
              <p className="text-xs text-slate-500">out of {exam.duration} min</p>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Time Taken</p>
            </div>
          </motion.div>

          {/* Charts Row */}
          <motion.div variants={item} className="grid lg:grid-cols-2 gap-4 mb-6">
            {/* Pie Chart */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Attempt Analysis</h3>
              <div className="flex items-center gap-6">
                <div className="w-40 h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-sm text-slate-600">Correct: <strong className="text-slate-800">{result.correctAnswers}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-sm text-slate-600">Incorrect: <strong className="text-slate-800">{result.incorrectAnswers}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-slate-400" />
                    <span className="text-sm text-slate-600">Unattempted: <strong className="text-slate-800">{result.unattempted}</strong></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bar Chart */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Subject-wise Score</h3>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} barSize={30}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="Score" fill="#2563eb" radius={[4, 4, 0, 0]} name="Your Score" />
                    <Bar dataKey="Max Marks" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Max Marks" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          {/* Subject Details */}
          <motion.div variants={item} className="mb-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Subject-wise Breakdown</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {subjectData.map((subj) => (
                <div key={subj.subject} className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: subj.color }} />
                    <h4 className="font-bold text-slate-700">{subj.subject}</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Score</span>
                      <span className="font-bold" style={{ color: subj.color }}>{subj.score} / {subj.total}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${(subj.score / subj.total) * 100}%`,
                          backgroundColor: subj.color,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 size={10} className="text-green-500" />
                        {subj.correct} correct
                      </span>
                      <span className="flex items-center gap-1">
                        <XCircle size={10} className="text-red-500" />
                        {subj.incorrect} wrong
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div variants={item} className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate(`/solutions/${exam.id}`)}
              className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              <BookOpen size={16} />
              View Solutions
              <ChevronRight size={14} />
            </button>
            <button
              onClick={() => navigate('/library')}
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <Zap size={16} />
              Practice More
            </button>
            <button
              onClick={() => navigate('/performance')}
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <TrendingUp size={16} />
              View Progress
            </button>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
