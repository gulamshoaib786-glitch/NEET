import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Dashboard from '@/components/Dashboard';
import ExamLibrary from '@/components/ExamLibrary';
import ActiveExam from '@/components/ActiveExam';
import Results from '@/components/Results';
import Solutions from '@/components/Solutions';
import Performance from '@/components/Performance';
import type { ExamResult } from '@/types';
import './App.css';

function App() {
  const [examResults, setExamResults] = useState<ExamResult[]>(() => {
    const saved = localStorage.getItem('neet_results');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('neet_results', JSON.stringify(examResults));
  }, [examResults]);

  const addResult = (result: ExamResult) => {
    setExamResults(prev => [result, ...prev]);
  };

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/library" element={<ExamLibrary />} />
        <Route path="/exam/:examId" element={<ActiveExam onSubmit={addResult} />} />
        <Route path="/results/:examId" element={<Results results={examResults} />} />
        <Route path="/solutions/:examId" element={<Solutions />} />
        <Route path="/performance" element={<Performance results={examResults} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
