
import React, { useState, useEffect, useCallback } from 'react';
import { Question, UserAnswer, AnalysisResult, AppState } from './types';
import { generatePoliticalQuestions, analyzePoliticalBias } from './services/geminiService';
import CompassChart from './components/CompassChart';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startAssessment = async () => {
    try {
      setError(null);
      setAppState(AppState.LOADING_QUESTIONS);
      const fetchedQuestions = await generatePoliticalQuestions(12);
      setQuestions(fetchedQuestions);
      setAnswers([]);
      setCurrentQuestionIndex(0);
      setAppState(AppState.ASSESSMENT);
    } catch (err: any) {
      setError(err.message || "Failed to start assessment");
      setAppState(AppState.WELCOME);
    }
  };

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers];
    const questionId = questions[currentQuestionIndex].id;
    const existingIndex = newAnswers.findIndex(a => a.questionId === questionId);
    
    if (existingIndex > -1) {
      newAnswers[existingIndex] = { questionId, value };
    } else {
      newAnswers.push({ questionId, value });
    }
    
    setAnswers(newAnswers);
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const submitAssessment = async () => {
    try {
      setError(null);
      setAppState(AppState.ANALYZING);
      const analysis = await analyzePoliticalBias(questions, answers);
      setResult(analysis);
      setAppState(AppState.RESULTS);
    } catch (err: any) {
      setError(err.message || "Failed to analyze results");
      setAppState(AppState.ASSESSMENT);
    }
  };

  const reset = () => {
    setAppState(AppState.WELCOME);
    setQuestions([]);
    setAnswers([]);
    setResult(null);
  };

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-4 md:p-8">
      <header className="max-w-4xl w-full mb-8 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
          Insight<span className="text-blue-600">Political</span>
        </h1>
        <p className="text-slate-600 font-medium">Discover your position on the modern political spectrum with AI-driven analysis.</p>
      </header>

      <main className="max-w-2xl w-full">
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          </div>
        )}

        {appState === AppState.WELCOME && (
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-4">How does it work?</h2>
            <div className="text-left space-y-4 mb-8 text-slate-600">
              <p className="flex items-start">
                <span className="bg-blue-100 text-blue-700 rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold mr-3 mt-0.5 flex-shrink-0">1</span>
                AI generates a dynamic set of neutral questions covering diverse political dimensions.
              </p>
              <p className="flex items-start">
                <span className="bg-blue-100 text-blue-700 rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold mr-3 mt-0.5 flex-shrink-0">2</span>
                You rate your agreement with each statement from Strongly Disagree to Strongly Agree.
              </p>
              <p className="flex items-start">
                <span className="bg-blue-100 text-blue-700 rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold mr-3 mt-0.5 flex-shrink-0">3</span>
                The analyzer maps your ideology onto a two-dimensional "Political Compass".
              </p>
            </div>
            <button 
              onClick={startAssessment}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all transform hover:-translate-y-1"
            >
              Start Free Assessment
            </button>
          </div>
        )}

        {appState === AppState.LOADING_QUESTIONS && (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600 font-medium">Generating fresh political insights...</p>
          </div>
        )}

        {appState === AppState.ASSESSMENT && questions.length > 0 && (
          <div className="space-y-6">
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-blue-600 h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 min-h-[400px] flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full mb-4 uppercase tracking-wider">
                  {questions[currentQuestionIndex].category}
                </span>
                <h3 className="text-2xl font-semibold text-slate-900 mb-2 leading-tight">
                  {questions[currentQuestionIndex].text}
                </h3>
                <p className="text-slate-500 mb-8 italic">
                  {questions[currentQuestionIndex].description}
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                  {[1, 2, 3, 4, 5].map((val) => {
                    const isSelected = answers.find(a => a.questionId === questions[currentQuestionIndex].id)?.value === val;
                    const labels = ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"];
                    return (
                      <button
                        key={val}
                        onClick={() => handleAnswer(val)}
                        className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                          isSelected 
                          ? 'border-blue-600 bg-blue-50 text-blue-700 scale-105 z-10' 
                          : 'border-slate-100 hover:border-slate-300 text-slate-500 bg-white'
                        }`}
                      >
                        <span className="text-lg font-bold mb-1">{val}</span>
                        <span className="text-[10px] uppercase font-bold text-center leading-none">{labels[val-1]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between mt-12 pt-6 border-t border-slate-100">
                <button 
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                  className={`flex items-center text-slate-500 font-medium hover:text-slate-800 transition-colors ${currentQuestionIndex === 0 ? 'opacity-0 pointer-events-none' : ''}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L6.414 9H17a1 1 0 110 2H6.414l3.293 3.293a1 1 0 010 1.414z" clipRule="evenodd" />
                  </svg>
                  Previous
                </button>
                
                {currentQuestionIndex === questions.length - 1 ? (
                  <button 
                    onClick={submitAssessment}
                    disabled={!answers.find(a => a.questionId === questions[currentQuestionIndex].id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Finish & Analyze
                  </button>
                ) : (
                  <div className="text-slate-400 font-bold text-sm flex items-center uppercase tracking-widest">
                    Question {currentQuestionIndex + 1} of {questions.length}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {appState === AppState.ANALYZING && (
          <div className="text-center py-20">
            <div className="relative inline-block mb-6">
              <div className="animate-spin rounded-full h-24 w-24 border-t-4 border-b-4 border-blue-600"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600">
                 <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <p className="text-xl font-bold text-slate-800 mb-2">Analyzing your worldview...</p>
            <p className="text-slate-500">Processing complex ideological patterns...</p>
          </div>
        )}

        {appState === AppState.RESULTS && result && (
          <div className="space-y-8 animate-in fade-in duration-1000">
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
              <div className="text-center mb-8">
                <span className="inline-block px-4 py-1.5 bg-blue-100 text-blue-700 text-sm font-bold rounded-full mb-3 uppercase tracking-widest">
                  Result Analysis
                </span>
                <h2 className="text-4xl font-extrabold text-slate-900 mb-2">{result.leanTitle}</h2>
                <p className="text-slate-600 max-w-lg mx-auto leading-relaxed">{result.summary}</p>
              </div>

              <CompassChart economic={result.economicAxis} social={result.socialAxis} />
              
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Economic Axis</span>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-700">
                      {result.economicAxis < 0 ? 'Left' : result.economicAxis > 0 ? 'Right' : 'Center'}
                    </span>
                    <span className="text-sm font-medium text-slate-500">{Math.abs(result.economicAxis).toFixed(1)}/10</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden flex">
                    <div className="w-1/2 flex justify-end">
                      {result.economicAxis < 0 && (
                        <div className="bg-red-400 h-full rounded-l-full" style={{ width: `${(Math.abs(result.economicAxis)/10)*100}%` }} />
                      )}
                    </div>
                    <div className="w-1/2">
                       {result.economicAxis > 0 && (
                        <div className="bg-blue-400 h-full rounded-r-full" style={{ width: `${(Math.abs(result.economicAxis)/10)*100}%` }} />
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Social Axis</span>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-700">
                      {result.socialAxis < 0 ? 'Libertarian' : result.socialAxis > 0 ? 'Authoritarian' : 'Balanced'}
                    </span>
                    <span className="text-sm font-medium text-slate-500">{Math.abs(result.socialAxis).toFixed(1)}/10</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden flex">
                    <div className="w-1/2 flex justify-end">
                       {result.socialAxis < 0 && (
                        <div className="bg-green-400 h-full rounded-l-full" style={{ width: `${(Math.abs(result.socialAxis)/10)*100}%` }} />
                      )}
                    </div>
                    <div className="w-1/2">
                       {result.socialAxis > 0 && (
                        <div className="bg-yellow-400 h-full rounded-r-full" style={{ width: `${(Math.abs(result.socialAxis)/10)*100}%` }} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
                Detailed Dimensional Analysis
              </h3>
              <div className="space-y-6">
                {result.detailedAnalysis.map((item, idx) => (
                  <div key={idx} className="border-b border-slate-50 pb-6 last:border-0 last:pb-0">
                    <div className="flex items-center mb-2">
                       <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded uppercase mr-2">{item.category}</span>
                       <span className="text-blue-600 font-bold text-sm">{item.lean}</span>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={reset}
                className="flex-1 bg-white border-2 border-slate-200 text-slate-600 hover:bg-slate-50 font-bold py-4 rounded-xl transition-all"
              >
                Retake Assessment
              </button>
              <button 
                onClick={() => window.print()}
                className="flex-1 bg-slate-900 text-white hover:bg-black font-bold py-4 rounded-xl transition-all shadow-lg"
              >
                Download Report (PDF)
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-auto py-8 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} InsightPolitical Analysis. Powered by Gemini Flash 3.0.</p>
        <p className="mt-1">For informational and educational purposes only.</p>
      </footer>
    </div>
  );
};

export default App;
