import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  PlayCircle,
  BookOpen,
  CheckCircle2,
  X,
  Pause,
  Play,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useTimer } from '@/hooks/useTimer';
import { getExamById } from '@/data/questionBank';
import type { ExamResult } from '@/types';
import './ActiveExam.css';

interface ActiveExamProps {
  onSubmit: (result: ExamResult) => void;
}

export default function ActiveExam({ onSubmit }: ActiveExamProps) {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const exam = getExamById(examId || '');

  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [showConfirmStart, setShowConfirmStart] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [visitedQuestions, setVisitedQuestions] = useState<Set<number>>(new Set([0]));
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentSubject, setCurrentSubject] = useState<string>('physics');

  const { timeLeft, formattedTime, isWarning, isCritical } = useTimer(exam?.duration || 180);

  // Load saved progress
  useEffect(() => {
    if (!examId) return;
    const saved = localStorage.getItem(`exam_progress_${examId}`);
    if (saved) {
      const data = JSON.parse(saved);
      setAnswers(data.answers || {});
      setMarkedForReview(new Set(data.marked || []));
      setCurrentQIndex(data.currentIndex || 0);
    }
  }, [examId]);

  // Save progress
  useEffect(() => {
    if (!examId || showConfirmStart) return;
    const data = {
      answers,
      marked: Array.from(markedForReview),
      currentIndex: currentQIndex,
      timestamp: Date.now(),
    };
    localStorage.setItem(`exam_progress_${examId}`, JSON.stringify(data));
  }, [answers, markedForReview, currentQIndex, examId, showConfirmStart]);

  // Auto-submit on time up
  useEffect(() => {
    if (timeLeft === 0 && !showConfirmStart) {
      handleSubmit();
    }
  }, [timeLeft]);

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Exam not found</h2>
          <button
            onClick={() => navigate('/library')}
            className="text-blue-600 hover:underline"
          >
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = exam.questions[currentQIndex];
  const physicsQuestions = exam.questions.filter(q => q.subject === 'physics');
  const chemistryQuestions = exam.questions.filter(q => q.subject === 'chemistry');
  const biologyQuestions = exam.questions.filter(q => q.subject === 'biology');

  const getSubjectStartIndex = (subject: string) => {
    if (subject === 'physics') return 0;
    if (subject === 'chemistry') return physicsQuestions.length;
    return physicsQuestions.length + chemistryQuestions.length;
  };

  const handleOptionSelect = (optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleMarkReview = () => {
    setMarkedForReview(prev => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      return next;
    });
  };

  const handleNavigate = (index: number) => {
    setCurrentQIndex(index);
    setVisitedQuestions(prev => new Set(prev).add(exam.questions[index].id));
    // Update current subject based on index
    if (index < physicsQuestions.length) setCurrentSubject('physics');
    else if (index < physicsQuestions.length + chemistryQuestions.length) setCurrentSubject('chemistry');
    else setCurrentSubject('biology');
  };

  const handleSubmit = () => {
    if (!exam) return;
    const timeTaken = exam.duration * 60 - timeLeft;
    let correct = 0, incorrect = 0, unattempted = 0;
    let phyScore = { correct: 0, incorrect: 0, score: 0 };
    let chemScore = { correct: 0, incorrect: 0, score: 0 };
    let bioScore = { correct: 0, incorrect: 0, score: 0 };

    exam.questions.forEach(q => {
      const ans = answers[q.id];
      if (ans === null || ans === undefined) {
        unattempted++;
      } else if (ans === q.correctAnswer) {
        correct++;
        if (q.subject === 'physics') { phyScore.correct++; phyScore.score += 4; }
        else if (q.subject === 'chemistry') { chemScore.correct++; chemScore.score += 4; }
        else { bioScore.correct++; bioScore.score += 4; }
      } else {
        incorrect++;
        if (q.subject === 'physics') { phyScore.incorrect++; phyScore.score -= 1; }
        else if (q.subject === 'chemistry') { chemScore.incorrect++; chemScore.score -= 1; }
        else { bioScore.incorrect++; bioScore.score -= 1; }
      }
    });

    const totalScore = phyScore.score + chemScore.score + bioScore.score;
    const accuracy = correct + incorrect > 0 ? Math.round((correct / (correct + incorrect)) * 100) : 0;

    const result: ExamResult = {
      examId: exam.id,
      examTitle: exam.title,
      totalScore,
      totalMarks: exam.totalMarks,
      correctAnswers: correct,
      incorrectAnswers: incorrect,
      unattempted,
      accuracy,
      percentile: Math.round(50 + (totalScore / exam.totalMarks) * 50),
      subjectScores: { physics: phyScore, chemistry: chemScore, biology: bioScore },
      answers,
      timeTaken,
      date: new Date().toISOString(),
    };

    onSubmit(result);
    localStorage.removeItem(`exam_progress_${examId}`);
    navigate(`/results/${exam.id}`, { state: { result } });
  };

  const handleStartExam = () => {
    setShowConfirmStart(false);
    // Request fullscreen
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch(() => {});
    }
  };

  const handleSubjectTab = (subject: string) => {
    setCurrentSubject(subject);
    const startIdx = getSubjectStartIndex(subject);
    handleNavigate(startIdx);
  };

  const isAnswered = (qId: number) => answers[qId] !== null && answers[qId] !== undefined;
  const isMarked = (qId: number) => markedForReview.has(qId);
  const isVisited = (qId: number) => visitedQuestions.has(qId);

  const getQuestionStatus = (qId: number) => {
    if (isAnswered(qId) && isMarked(qId)) return 'answered-marked';
    if (isAnswered(qId)) return 'answered';
    if (isMarked(qId)) return 'marked';
    if (isVisited(qId)) return 'visited';
    return 'not-visited';
  };

  const answeredCount = exam.questions.filter(q => isAnswered(q.id)).length;
  const markedCount = exam.questions.filter(q => isMarked(q.id)).length;
  const notAnsweredCount = exam.questions.filter(q => !isAnswered(q.id) && isVisited(q.id)).length;

  // Confirmation modal
  if (showConfirmStart) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 lg:p-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <PlayCircle className="text-blue-600" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">{exam.title}</h2>
              <p className="text-sm text-slate-500">Read the instructions carefully</p>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <div className="bg-slate-50 rounded-lg p-3">
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Exam Details</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <BookOpen size={12} className="text-slate-400" />
                  <span className="text-slate-600">{exam.totalQuestions} Questions</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={12} className="text-slate-400" />
                  <span className="text-slate-600">{exam.duration} Minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={12} className="text-slate-400" />
                  <span className="text-slate-600">+4 for correct</span>
                </div>
                <div className="flex items-center gap-2">
                  <X size={12} className="text-slate-400" />
                  <span className="text-slate-600">-1 for wrong</span>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-200">
              <h3 className="text-sm font-semibold text-yellow-700 mb-1 flex items-center gap-1">
                <AlertTriangle size={14} />
                Instructions
              </h3>
              <ul className="text-xs text-yellow-700 space-y-1">
                <li>• All questions are compulsory (180 questions)</li>
                <li>• Click on option to select your answer</li>
                <li>• Use question palette to navigate between questions</li>
                <li>• Mark questions for review if unsure</li>
                <li>• Timer will be shown at the top</li>
                <li>• Click Submit only when you are done</li>
              </ul>
            </div>

            <div className="bg-blue-50 rounded-lg p-3">
              <h3 className="text-sm font-semibold text-blue-700 mb-1">Subject Distribution</h3>
              <div className="flex gap-2">
                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded">
                  Physics: {exam.subjects.physics}
                </span>
                <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded">
                  Chemistry: {exam.subjects.chemistry}
                </span>
                <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded">
                  Biology: {exam.subjects.biology}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/library')}
              className="flex-1 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleStartExam}
              className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <PlayCircle size={16} />
              Start Exam
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top Header */}
      <header className="bg-slate-800 text-white px-4 py-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-bold tracking-tight">PrepGenius NEET CBT</h1>
          <span className="text-[10px] bg-slate-700 px-2 py-0.5 rounded text-slate-300">
            {exam.title}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Subject Tabs */}
          <div className="hidden md:flex items-center bg-slate-700 rounded-lg overflow-hidden">
            {(['physics', 'chemistry', 'biology'] as const).map((subj) => (
              <button
                key={subj}
                onClick={() => handleSubjectTab(subj)}
                className={`px-3 py-1.5 text-xs font-medium capitalize transition-all ${
                  currentSubject === subj
                    ? subj === 'physics' ? 'bg-blue-600 text-white' :
                      subj === 'chemistry' ? 'bg-green-600 text-white' :
                      'bg-purple-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-600'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          {/* Timer */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-sm font-bold ${
            isCritical ? 'bg-red-600 text-white animate-pulse' :
            isWarning ? 'bg-yellow-500 text-white' :
            'bg-slate-700 text-white'
          }`}>
            <Clock size={14} />
            {formattedTime}
          </div>

          {/* Pause button */}
          <button
            onClick={() => setShowPauseModal(true)}
            className="p-1.5 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
          >
            <Pause size={14} />
          </button>

          {/* Submit */}
          <button
            onClick={() => setShowSubmitModal(true)}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
          >
            <CheckCircle2 size={14} />
            Submit
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Question Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Question Header */}
          <div className="bg-slate-100 px-4 py-2 flex items-center justify-between border-b border-slate-200 shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-1 bg-white rounded border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                {sidebarOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
              </button>
              <span className="text-xs text-slate-500">
                Question {currentQIndex + 1} of {exam.totalQuestions}
              </span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                currentQuestion.subject === 'physics' ? 'bg-blue-100 text-blue-600' :
                currentQuestion.subject === 'chemistry' ? 'bg-green-100 text-green-600' :
                'bg-purple-100 text-purple-600'
              }`}>
                {currentQuestion.subject}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <CheckCircle2 size={12} className="text-green-500" />
                {answeredCount}
              </span>
              <span className="flex items-center gap-1">
                <Flag size={12} className="text-purple-500" />
                {markedCount}
              </span>
              <span className="flex items-center gap-1">
                <AlertTriangle size={12} className="text-red-500" />
                {notAnsweredCount}
              </span>
            </div>
          </div>

          {/* Question Content */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="max-w-3xl mx-auto"
              >
                {/* Question */}
                <div className="mb-6">
                  <div className="flex items-start gap-3">
                    <span className="shrink-0 w-8 h-8 bg-slate-800 text-white rounded-lg flex items-center justify-center text-sm font-bold">
                      {currentQIndex + 1}
                    </span>
                    <div className="flex-1">
                      <p className="text-base lg:text-lg text-slate-800 font-medium leading-relaxed">
                        {currentQuestion.question}
                      </p>
                      {currentQuestion.image && (
                        <img
                          src={currentQuestion.image}
                          alt="Question diagram"
                          className="mt-3 max-w-full rounded-lg border border-slate-200"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Options */}
                <div className="space-y-3 ml-11">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = answers[currentQuestion.id] === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleOptionSelect(idx)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-3 ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50 shadow-md'
                            : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
                        }`}
                      >
                        <span className={`shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-500 text-white'
                            : 'border-slate-300 text-slate-500'
                        }`}>
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className={`text-sm lg:text-base ${isSelected ? 'text-blue-700 font-medium' : 'text-slate-700'}`}>
                          {option}
                        </span>
                        {isSelected && (
                          <CheckCircle2 size={18} className="ml-auto text-blue-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Navigation */}
          <div className="border-t border-slate-200 px-4 py-3 bg-white shrink-0">
            <div className="max-w-3xl mx-auto flex items-center justify-between">
              <button
                onClick={handleMarkReview}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isMarked(currentQuestion.id)
                    ? 'bg-purple-100 text-purple-700 border border-purple-300'
                    : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-purple-50 hover:text-purple-600'
                }`}
              >
                <Flag size={14} />
                {isMarked(currentQuestion.id) ? 'Marked' : 'Mark for Review'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => currentQIndex > 0 && handleNavigate(currentQIndex - 1)}
                  disabled={currentQIndex === 0}
                  className="flex items-center gap-1 px-3 py-2 bg-slate-100 rounded-lg text-sm text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-200 transition-colors"
                >
                  <ChevronLeft size={16} />
                  Prev
                </button>
                <button
                  onClick={() => currentQIndex < exam.questions.length - 1 && handleNavigate(currentQIndex + 1)}
                  disabled={currentQIndex === exam.questions.length - 1}
                  className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l border-slate-200 bg-slate-50 overflow-hidden shrink-0"
            >
              <div className="w-[280px] h-full flex flex-col">
                {/* Palette Header */}
                <div className="px-3 py-2 border-b border-slate-200 bg-white">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Question Palette</h3>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-green-500" />
                      <span className="text-slate-500">Answered ({answeredCount})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-red-500" />
                      <span className="text-slate-500">Not Answered ({notAnsweredCount})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-purple-500" />
                      <span className="text-slate-500">Marked ({markedCount})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-white border border-slate-300" />
                      <span className="text-slate-500">Not Visited</span>
                    </div>
                  </div>
                </div>

                {/* Subject Sections */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {/* Physics */}
                  <div>
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1.5">Physics</p>
                    <div className="grid grid-cols-5 gap-1">
                      {physicsQuestions.map((q, i) => {
                        const globalIdx = i;
                        const status = getQuestionStatus(q.id);
                        return (
                          <button
                            key={q.id}
                            onClick={() => handleNavigate(globalIdx)}
                            className={`h-8 rounded-md text-xs font-bold transition-all ${
                              currentQIndex === globalIdx
                                ? 'ring-2 ring-slate-800 ring-offset-1 '
                                : ''
                            } ${
                              status === 'answered' ? 'bg-green-500 text-white' :
                              status === 'answered-marked' ? 'bg-purple-500 text-white relative after:content-[""] after:absolute after:bottom-0.5 after:right-0.5 after:w-1.5 after:h-1.5 after:bg-green-400 after:rounded-full' :
                              status === 'marked' ? 'bg-purple-500 text-white' :
                              status === 'visited' ? 'bg-red-500 text-white' :
                              'bg-white text-slate-600 border border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {globalIdx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chemistry */}
                  <div>
                    <p className="text-[10px] font-bold text-green-600 uppercase tracking-wider mb-1.5">Chemistry</p>
                    <div className="grid grid-cols-5 gap-1">
                      {chemistryQuestions.map((q, i) => {
                        const globalIdx = physicsQuestions.length + i;
                        const status = getQuestionStatus(q.id);
                        return (
                          <button
                            key={q.id}
                            onClick={() => handleNavigate(globalIdx)}
                            className={`h-8 rounded-md text-xs font-bold transition-all ${
                              currentQIndex === globalIdx
                                ? 'ring-2 ring-slate-800 ring-offset-1 '
                                : ''
                            } ${
                              status === 'answered' ? 'bg-green-500 text-white' :
                              status === 'answered-marked' ? 'bg-purple-500 text-white' :
                              status === 'marked' ? 'bg-purple-500 text-white' :
                              status === 'visited' ? 'bg-red-500 text-white' :
                              'bg-white text-slate-600 border border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {globalIdx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Biology */}
                  <div>
                    <p className="text-[10px] font-bold text-purple-600 uppercase tracking-wider mb-1.5">Biology</p>
                    <div className="grid grid-cols-5 gap-1">
                      {biologyQuestions.map((q, i) => {
                        const globalIdx = physicsQuestions.length + chemistryQuestions.length + i;
                        const status = getQuestionStatus(q.id);
                        return (
                          <button
                            key={q.id}
                            onClick={() => handleNavigate(globalIdx)}
                            className={`h-8 rounded-md text-xs font-bold transition-all ${
                              currentQIndex === globalIdx
                                ? 'ring-2 ring-slate-800 ring-offset-1 '
                                : ''
                            } ${
                              status === 'answered' ? 'bg-green-500 text-white' :
                              status === 'answered-marked' ? 'bg-purple-500 text-white' :
                              status === 'marked' ? 'bg-purple-500 text-white' :
                              status === 'visited' ? 'bg-red-500 text-white' :
                              'bg-white text-slate-600 border border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {globalIdx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Submit Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="text-yellow-600" size={20} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Submit Exam?</h3>
              </div>

              <div className="bg-slate-50 rounded-lg p-4 mb-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Total Questions</span>
                  <span className="font-semibold text-slate-700">{exam.totalQuestions}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Answered</span>
                  <span className="font-semibold text-green-600">{answeredCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Not Answered</span>
                  <span className="font-semibold text-red-600">{exam.totalQuestions - answeredCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Marked for Review</span>
                  <span className="font-semibold text-purple-600">{markedCount}</span>
                </div>
              </div>

              {exam.totalQuestions - answeredCount > 20 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-start gap-2">
                  <AlertTriangle size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-red-600">
                    You have {exam.totalQuestions - answeredCount} unanswered questions. Are you sure you want to submit?
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Continue Exam
                </button>
                <button
                  onClick={() => { setShowSubmitModal(false); handleSubmit(); }}
                  className="flex-1 py-2.5 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors"
                >
                  Submit Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pause Modal */}
      <AnimatePresence>
        {showPauseModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 text-center"
            >
              <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Pause className="text-slate-600" size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Exam Paused</h3>
              <p className="text-sm text-slate-500 mb-6">
                Your progress has been saved. Click Resume to continue.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => { setShowPauseModal(false); navigate('/library'); }}
                  className="flex-1 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Quit
                </button>
                <button
                  onClick={() => setShowPauseModal(false)}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Play size={16} />
                  Resume
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
