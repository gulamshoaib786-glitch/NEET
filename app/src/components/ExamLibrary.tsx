import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  PlayCircle,
  BookOpen,
  Clock,
  Star,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import Sidebar from './Sidebar';
import { examPapers } from '@/data/questionBank';
import type { ExamType, DifficultyFilter, YearFilter } from '@/types';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, scale: 0.95 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
};

export default function ExamLibrary() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<ExamType>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const difficultyOptions: DifficultyFilter[] = ['all', 'easy', 'moderate', 'tough'];
  // Filter papers by difficulty options that match the exam data
  const [yearFilter, setYearFilter] = useState<YearFilter>('all');
  const [showFilters, setShowFilters] = useState(false);

  const years = Array.from(new Set(examPapers.map(p => p.year))).sort((a, b) => b - a);

  const filteredPapers = examPapers.filter((paper) => {
    const matchesSearch = paper.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || paper.type === typeFilter;
    const matchesDifficulty = difficultyFilter === 'all' || paper.difficulty === difficultyFilter;
    const matchesYear = yearFilter === 'all' || paper.year === yearFilter;
    return matchesSearch && matchesType && matchesDifficulty && matchesYear;
  });

  const pyqCount = examPapers.filter(p => p.type === 'pyq').length;
  const ntaCount = examPapers.filter(p => p.type === 'nta-model').length;

  return (
    <div className="min-h-screen bg-slate-50 lg:pl-64">
      <Sidebar />

      <main className="p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">Exam Library</h1>
          <p className="text-sm text-slate-500">
            {pyqCount} Previous Year Papers • {ntaCount} NTA Mock Tests • 2880+ Questions
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col lg:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search papers by name, year, or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
              showFilters
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal size={16} />
            Filters
            {(typeFilter !== 'all' || difficultyFilter !== 'all' || yearFilter !== 'all') && (
              <span className="w-5 h-5 bg-blue-600 text-white text-[10px] rounded-full flex items-center justify-center">
                {[typeFilter, difficultyFilter, yearFilter].filter(f => f !== 'all').length}
              </span>
            )}
          </button>
        </div>

        {/* Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden mb-6"
            >
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="grid md:grid-cols-3 gap-4">
                  {/* Exam Type */}
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">
                      Exam Type
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(['all', 'pyq', 'nta-model'] as const).map((type) => (
                        <button
                          key={type}
                          onClick={() => setTypeFilter(type)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            typeFilter === type
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {type === 'pyq' ? 'Previous Year' : type === 'nta-model' ? 'NTA Mock' : 'All'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Difficulty */}
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">
                      Difficulty
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {difficultyOptions.map((diff) => (
                        <button
                          key={diff}
                          onClick={() => setDifficultyFilter(diff)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            difficultyFilter === diff
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {diff.charAt(0).toUpperCase() + diff.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Year */}
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">
                      Year
                    </label>
                    <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
                      <button
                        onClick={() => setYearFilter('all')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          yearFilter === 'all'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        All Years
                      </button>
                      {years.map((year) => (
                        <button
                          key={year}
                          onClick={() => setYearFilter(year)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            yearFilter === year
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {year}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Reset Filters */}
                {(typeFilter !== 'all' || difficultyFilter !== 'all' || yearFilter !== 'all') && (
                  <button
                    onClick={() => {
                      setTypeFilter('all');
                      setDifficultyFilter('all');
                      setYearFilter('all');
                    }}
                    className="mt-3 text-xs text-blue-600 font-medium hover:text-blue-700 flex items-center gap-1"
                  >
                    <X size={12} /> Reset all filters
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Count */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-700">{filteredPapers.length}</span> papers
          </p>
        </div>

        {/* Papers Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredPapers.map((paper) => (
              <motion.div
                key={paper.id}
                layout
                variants={item}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300 group"
              >
                {/* Top color bar */}
                <div className={`h-1 ${
                  paper.type === 'pyq'
                    ? paper.difficulty === 'easy' ? 'bg-green-500' : paper.difficulty === 'moderate' ? 'bg-blue-500' : 'bg-red-500'
                    : 'bg-purple-500'
                }`} />

                <div className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        paper.type === 'pyq'
                          ? 'bg-blue-50 text-blue-600'
                          : 'bg-purple-50 text-purple-600'
                      }`}>
                        {paper.type === 'pyq' ? 'PYQ' : 'NTA MOCK'}
                      </span>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        paper.difficulty === 'easy' ? 'bg-green-50 text-green-600' :
                        paper.difficulty === 'moderate' ? 'bg-yellow-50 text-yellow-600' :
                        'bg-red-50 text-red-600'
                      }`}>
                        {paper.difficulty}
                      </span>
                    </div>
                    <Star size={14} className="text-slate-300 group-hover:text-yellow-400 transition-colors cursor-pointer" />
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-slate-800 mb-1">{paper.title}</h3>
                  <p className="text-xs text-slate-500 mb-4 line-clamp-2">{paper.description}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-slate-50 rounded-lg p-2 text-center">
                      <BookOpen size={14} className="mx-auto text-slate-400 mb-0.5" />
                      <p className="text-xs font-bold text-slate-700">{paper.totalQuestions}</p>
                      <p className="text-[9px] text-slate-400">Questions</p>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2 text-center">
                      <Clock size={14} className="mx-auto text-slate-400 mb-0.5" />
                      <p className="text-xs font-bold text-slate-700">{paper.duration}</p>
                      <p className="text-[9px] text-slate-400">Minutes</p>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2 text-center">
                      <Star size={14} className="mx-auto text-slate-400 mb-0.5" />
                      <p className="text-xs font-bold text-slate-700">{paper.totalMarks}</p>
                      <p className="text-[9px] text-slate-400">Marks</p>
                    </div>
                  </div>

                  {/* Subject distribution */}
                  <div className="flex gap-1 mb-4">
                    <div className="flex-1 bg-blue-50 rounded-md py-1 text-center">
                      <p className="text-[10px] font-semibold text-blue-600">P: {paper.subjects.physics}</p>
                    </div>
                    <div className="flex-1 bg-green-50 rounded-md py-1 text-center">
                      <p className="text-[10px] font-semibold text-green-600">C: {paper.subjects.chemistry}</p>
                    </div>
                    <div className="flex-1 bg-purple-50 rounded-md py-1 text-center">
                      <p className="text-[10px] font-semibold text-purple-600">B: {paper.subjects.biology}</p>
                    </div>
                  </div>

                  {/* Action */}
                  <button
                    onClick={() => navigate(`/exam/${paper.id}`)}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-all active:scale-[0.98]"
                  >
                    <PlayCircle size={16} />
                    Start Exam
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredPapers.length === 0 && (
          <div className="text-center py-16">
            <Search size={40} className="mx-auto text-slate-300 mb-3" />
            <h3 className="text-lg font-semibold text-slate-600 mb-1">No papers found</h3>
            <p className="text-sm text-slate-400">Try adjusting your search or filters</p>
          </div>
        )}
      </main>
    </div>
  );
}
