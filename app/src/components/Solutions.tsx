import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Search,
  Lightbulb,
} from 'lucide-react';
import { getExamById } from '@/data/questionBank';

type SubjectFilter = 'all' | 'physics' | 'chemistry' | 'biology';

export default function Solutions() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const exam = getExamById(examId || '');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Exam not found</h2>
          <button onClick={() => navigate('/library')} className="text-blue-600 hover:underline">
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  const filteredQuestions = exam.questions.filter((q) => {
    const matchesSubject = subjectFilter === 'all' || q.subject === subjectFilter;
    const matchesSearch = q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.topic.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const currentQuestion = filteredQuestions[currentIndex];

  const getOptionStyle = (optionIndex: number) => {
    if (optionIndex === currentQuestion.correctAnswer) {
      return 'border-green-500 bg-green-50 text-green-700';
    }
    return 'border-slate-200 bg-white text-slate-600';
  };

  const getOptionIcon = (optionIndex: number) => {
    if (optionIndex === currentQuestion.correctAnswer) {
      return <CheckCircle2 size={16} className="text-green-500 shrink-0" />;
    }
    return null;
  };

  const subjectColors = {
    physics: 'bg-blue-50 text-blue-600 border-blue-200',
    chemistry: 'bg-green-50 text-green-600 border-green-200',
    biology: 'bg-purple-50 text-purple-600 border-purple-200',
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft size={16} />
              Back
            </button>
            <h1 className="text-lg font-bold text-slate-800">{exam.title} - Solutions</h1>
            <span className="text-xs text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              {filteredQuestions.length} questions
            </span>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search questions or topics..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentIndex(0); }}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'physics', 'chemistry', 'biology'] as const).map((subj) => (
                <button
                  key={subj}
                  onClick={() => { setSubjectFilter(subj); setCurrentIndex(0); }}
                  className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                    subjectFilter === subj
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 lg:p-8">
        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          {/* Question View */}
          <div>
            {currentQuestion ? (
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden"
              >
                {/* Question Header */}
                <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      Q.{exam.questions.indexOf(currentQuestion) + 1}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${subjectColors[currentQuestion.subject]}`}>
                      {currentQuestion.subject}
                    </span>
                    <span className="text-[10px] text-slate-400 capitalize">
                      {currentQuestion.topic}
                    </span>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    currentQuestion.difficulty === 'easy' ? 'bg-green-50 text-green-600' :
                    currentQuestion.difficulty === 'medium' ? 'bg-yellow-50 text-yellow-600' :
                    'bg-red-50 text-red-600'
                  }`}>
                    {currentQuestion.difficulty}
                  </span>
                </div>

                {/* Question */}
                <div className="p-5">
                  <p className="text-base text-slate-800 font-medium mb-4 leading-relaxed">
                    {currentQuestion.question}
                  </p>

                  {/* Options */}
                  <div className="space-y-2 mb-5">
                    {currentQuestion.options.map((option, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-3 p-3 rounded-lg border-2 ${getOptionStyle(idx)}`}
                      >
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          idx === currentQuestion.correctAnswer
                            ? 'bg-green-500 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-sm flex-1">{option}</span>
                        {getOptionIcon(idx)}
                      </div>
                    ))}
                  </div>

                  {/* Solution */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb size={16} className="text-blue-600" />
                      <h4 className="text-sm font-bold text-blue-700">Solution</h4>
                    </div>
                    <p className="text-sm text-blue-800 leading-relaxed">
                      Correct Answer: <strong>({String.fromCharCode(65 + currentQuestion.correctAnswer)})</strong>
                    </p>
                    <p className="text-sm text-blue-700 leading-relaxed mt-2">
                      {currentQuestion.solution}
                    </p>
                  </div>
                </div>

                {/* Navigation */}
                <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between bg-slate-50">
                  <button
                    onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                    disabled={currentIndex === 0}
                    className="flex items-center gap-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition-colors"
                  >
                    <ChevronLeft size={14} />
                    Previous
                  </button>
                  <span className="text-xs text-slate-500">
                    {currentIndex + 1} / {filteredQuestions.length}
                  </span>
                  <button
                    onClick={() => setCurrentIndex(Math.min(filteredQuestions.length - 1, currentIndex + 1))}
                    disabled={currentIndex === filteredQuestions.length - 1}
                    className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-blue-700 transition-colors"
                  >
                    Next
                    <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
                <Search size={32} className="mx-auto text-slate-300 mb-2" />
                <p className="text-slate-500">No questions match your filters</p>
              </div>
            )}
          </div>

          {/* Question List Sidebar */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-700">All Questions</h3>
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-2">
              <div className="space-y-1">
                {filteredQuestions.map((q, idx) => {
                  const originalIndex = exam.questions.indexOf(q);
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all ${
                        idx === currentIndex
                          ? 'bg-blue-50 border border-blue-200'
                          : 'hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold shrink-0 ${
                          idx === currentIndex ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {originalIndex + 1}
                        </span>
                        <span className="truncate flex-1 text-slate-700">{q.question}</span>
                        <span className={`w-2 h-2 rounded-full shrink-0 ${
                          q.subject === 'physics' ? 'bg-blue-400' :
                          q.subject === 'chemistry' ? 'bg-green-400' :
                          'bg-purple-400'
                        }`} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
