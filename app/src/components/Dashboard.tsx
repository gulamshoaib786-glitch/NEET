import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Clock,
  Target,
  TrendingUp,
  PlayCircle,
  Award,
  Users,
  Zap,
  ChevronRight,
  Star,
} from 'lucide-react';
import Sidebar from './Sidebar';
import { examPapers } from '@/data/questionBank';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const stats = [
  { label: 'Previous Year Papers', value: '11', icon: BookOpen, color: 'blue', sub: '2015 - 2025' },
  { label: 'NTA Mock Tests', value: '5', icon: Target, color: 'green', sub: 'Official Pattern' },
  { label: 'Total Questions', value: '2880+', icon: Zap, color: 'purple', sub: 'With Solutions' },
  { label: 'Exam Duration', value: '3 Hrs', icon: Clock, color: 'orange', sub: '180 Questions' },
];

const recentPapers = examPapers.slice(0, 6);

const subjectCards = [
  {
    subject: 'Physics',
    icon: '/physics-icon.jpg',
    color: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-600',
    questions: '45 Questions',
    marks: '180 Marks',
    topics: 'Mechanics, Electrodynamics, Modern Physics, Optics',
  },
  {
    subject: 'Chemistry',
    icon: '/chemistry-icon.jpg',
    color: 'from-green-500 to-green-600',
    bgColor: 'bg-green-50',
    textColor: 'text-green-600',
    questions: '45 Questions',
    marks: '180 Marks',
    topics: 'Organic, Inorganic, Physical Chemistry',
  },
  {
    subject: 'Biology',
    icon: '/biology-icon.jpg',
    color: 'from-purple-500 to-purple-600',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-600',
    questions: '90 Questions',
    marks: '360 Marks',
    topics: 'Botany, Zoology, Human Physiology, Genetics',
  },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 lg:pl-64">
      <Sidebar />

      <main className="p-4 lg:p-8">
        <motion.div variants={container} initial="hidden" animate="show">
          {/* Header */}
          <motion.div variants={item} className="mb-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 lg:p-8">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
              <div className="absolute bottom-0 left-20 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <Award size={18} className="text-blue-200" />
                  <span className="text-blue-100 text-sm font-medium">NEET 2026 Preparation</span>
                </div>
                <h1 className="text-2xl lg:text-3xl font-bold mb-2">
                  Master Your NEET Journey
                </h1>
                <p className="text-blue-100 text-sm lg:text-base max-w-xl">
                  Practice with authentic previous year papers (2015-2025) and NTA official mock tests 
                  in the exact Computer-Based Test interface.
                </p>
                <div className="flex flex-wrap gap-3 mt-5">
                  <button
                    onClick={() => navigate('/library')}
                    className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-50 transition-colors"
                  >
                    <PlayCircle size={16} />
                    Start Practicing
                  </button>
                  <button
                    onClick={() => navigate('/performance')}
                    className="flex items-center gap-2 bg-blue-500/30 text-white border border-blue-400/40 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-500/40 transition-colors"
                  >
                    <TrendingUp size={16} />
                    View Progress
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-xl p-4 border border-slate-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-1.5 rounded-lg bg-${stat.color}-50`}>
                    <stat.icon size={16} className={`text-${stat.color}-600`} />
                  </div>
                  <span className="text-xs text-slate-500 font-medium">{stat.label}</span>
                </div>
                <p className="text-xl lg:text-2xl font-bold text-slate-800">{stat.value}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{stat.sub}</p>
              </div>
            ))}
          </motion.div>

          {/* Subject Cards */}
          <motion.div variants={item} className="mb-8">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Subject Breakdown</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {subjectCards.map((card) => (
                <div
                  key={card.subject}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                >
                  <div className={`h-2 bg-gradient-to-r ${card.color}`} />
                  <div className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <img
                        src={card.icon}
                        alt={card.subject}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <h3 className="font-bold text-slate-800">{card.subject}</h3>
                        <p className="text-xs text-slate-500">{card.questions} • {card.marks}</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mb-4">{card.topics}</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-medium ${card.textColor} ${card.bgColor} px-2 py-1 rounded-md`}>
                        +4/-1 Marking
                      </span>
                      <ChevronRight size={14} className="text-slate-400" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Papers */}
          <motion.div variants={item}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-800">Popular Practice Papers</h2>
              <button
                onClick={() => navigate('/library')}
                className="text-sm text-blue-600 font-medium hover:text-blue-700 flex items-center gap-1"
              >
                View All <ChevronRight size={14} />
              </button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentPapers.map((paper) => (
                <div
                  key={paper.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-all duration-200 group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          paper.type === 'pyq'
                            ? 'bg-blue-50 text-blue-600'
                            : 'bg-green-50 text-green-600'
                        }`}>
                          {paper.type === 'pyq' ? 'Previous Year' : 'NTA Mock'}
                        </span>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                          paper.difficulty === 'easy'
                            ? 'bg-green-50 text-green-600'
                            : paper.difficulty === 'moderate'
                            ? 'bg-yellow-50 text-yellow-600'
                            : 'bg-red-50 text-red-600'
                        }`}>
                          {paper.difficulty}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-800 text-sm">{paper.title}</h3>
                    </div>
                    <Star size={14} className="text-slate-300 group-hover:text-yellow-400 transition-colors" />
                  </div>
                  <p className="text-xs text-slate-500 mb-3 line-clamp-2">{paper.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <BookOpen size={11} /> {paper.totalQuestions} Q
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {paper.duration} min
                      </span>
                    </div>
                    <button
                      onClick={() => navigate(`/exam/${paper.id}`)}
                      className="flex items-center gap-1 bg-blue-600 text-white text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <PlayCircle size={12} />
                      Start
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Exam Pattern Info */}
          <motion.div variants={item} className="mt-8 bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Users size={18} className="text-blue-600" />
              NEET 2026 Exam Pattern
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xl font-bold text-slate-800">180</p>
                <p className="text-[11px] text-slate-500">Total Questions</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xl font-bold text-slate-800">720</p>
                <p className="text-[11px] text-slate-500">Total Marks</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xl font-bold text-slate-800">+4/-1</p>
                <p className="text-[11px] text-slate-500">Marking Scheme</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xl font-bold text-slate-800">3 Hours</p>
                <p className="text-[11px] text-slate-500">Duration</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 text-center">
              <div className="bg-blue-50 rounded-lg p-2">
                <p className="text-sm font-bold text-blue-700">Physics</p>
                <p className="text-[10px] text-blue-500">45 Q • 180 M</p>
              </div>
              <div className="bg-green-50 rounded-lg p-2">
                <p className="text-sm font-bold text-green-700">Chemistry</p>
                <p className="text-[10px] text-green-500">45 Q • 180 M</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-2">
                <p className="text-sm font-bold text-purple-700">Biology</p>
                <p className="text-[10px] text-purple-500">90 Q • 360 M</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
