
import React, { useState, useRef, useEffect } from 'react';
import { generateAssignmentSolution } from './services/geminiService';
import { generateAssignmentPdf } from './services/pdfService';
import { APP_TITLE, APP_DESCRIPTION, LANGUAGES } from './constants';
import { ProgrammingLanguage, AssignmentResult, HistoryItem } from './types';
import TaskInputForm from './components/TaskInputForm';
import ResultDisplay from './components/ResultDisplay';
import HistoryPanel from './components/HistoryPanel';

const App: React.FC = () => {
  const [task, setTask] = useState<string>('');
  const [language, setLanguage] = useState<ProgrammingLanguage>(ProgrammingLanguage.Python);
  const [result, setResult] = useState<AssignmentResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<'generate' | 'pdf' | 'screenshot' | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const resultContainerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('labmate-history');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to load history from localStorage", error);
      setError("Could not load assignment history.");
    }
  }, []);

  const handleGenerate = async () => {
    if (!task.trim()) {
      setError('Please enter a task description.');
      return;
    }
    setIsLoading(true);
    setActiveAction('generate');
    setError(null);
    setResult(null);

    try {
      const assignmentResult = await generateAssignmentSolution(task, language);
      setResult(assignmentResult);
      
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        task,
        language,
        ...assignmentResult,
      };

      setHistory(prevHistory => {
        const updatedHistory = [newHistoryItem, ...prevHistory].slice(0, 50); // Limit history to 50 items
        localStorage.setItem('labmate-history', JSON.stringify(updatedHistory));
        return updatedHistory;
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
      setActiveAction(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!result) return;
    setIsLoading(true);
    setActiveAction('pdf');
    setError(null);
    try {
      await generateAssignmentPdf(task, language, result.code, result.output);
    } catch (err) {
       setError(err instanceof Error ? `Failed to generate PDF: ${err.message}` : 'An unknown PDF generation error occurred.');
       console.error(err);
    } finally {
      setIsLoading(false);
      setActiveAction(null);
    }
  };
  
  const handleCaptureScreenshot = async () => {
    if (!resultContainerRef.current) return;
    setIsLoading(true);
    setActiveAction('screenshot');
    setError(null);
    try {
      const canvas = await window.html2canvas(resultContainerRef.current, {
        backgroundColor: '#1e293b', // Match the panel background
        useCORS: true,
        scale: 2
      });
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'labmate_capture.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      setError(err instanceof Error ? `Failed to capture screenshot: ${err.message}` : 'An unknown screenshot error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
      setActiveAction(null);
    }
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setTask(item.task);
    setLanguage(item.language);
    setResult({ code: item.code, output: item.output });
    setError(null);
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('labmate-history');
  };

  const MemoizedTaskInputForm = React.memo(TaskInputForm);
  const MemoizedResultDisplay = React.memo(ResultDisplay);
  const MemoizedHistoryPanel = React.memo(HistoryPanel);

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#111827] text-white font-sans antialiased overflow-hidden">
      {/* Left Control Panel */}
      <aside className="w-full md:w-[450px] flex flex-col border-r border-gray-800 bg-[#1f2937]">
        <div className="p-4 border-b border-gray-800">
          <MemoizedTaskInputForm
            task={task}
            setTask={setTask}
            language={language}
            setLanguage={setLanguage}
            languages={LANGUAGES}
            onSubmit={handleGenerate}
            isLoading={isLoading && activeAction === 'generate'}
          />
        </div>
        <div className="flex-grow p-4 overflow-y-auto">
           <MemoizedHistoryPanel 
            history={history}
            onSelect={handleSelectHistoryItem}
            onClear={handleClearHistory}
            isLoading={isLoading}
           />
        </div>
        <footer className="text-center p-4 text-gray-500 text-xs border-t border-gray-800">
          <p>© 2025 Ibrahim (BS-AI). All rights reserved.</p>
        </footer>
      </aside>

      {/* Right Display Panel */}
      <main className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
        {error && <div className="mb-4 p-3 bg-red-500/20 text-red-300 border border-red-500/30 rounded-lg text-sm">{error}</div>}
        
        {isLoading && activeAction === 'generate' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
                <p className="mt-4 text-gray-400">Generating your assignment... Please wait.</p>
            </div>
        )}

        {result ? (
          <>
            <div className="flex-shrink-0 flex items-center justify-end mb-4 gap-2">
                <button
                  onClick={handleDownloadPdf}
                  disabled={isLoading}
                  className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800/50 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-md transition-all duration-200 text-sm flex items-center gap-2"
                >
                  {isLoading && activeAction === 'pdf' ? 'Downloading...' : 'Download PDF'}
                </button>
                <button
                  onClick={handleCaptureScreenshot}
                  disabled={isLoading}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/50 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-md transition-all duration-200 text-sm flex items-center gap-2"
                >
                  {isLoading && activeAction === 'screenshot' ? 'Capturing...' : 'Screenshot'}
                </button>
            </div>
            <div className="flex-1 overflow-hidden" ref={resultContainerRef}>
                <MemoizedResultDisplay code={result.code} output={result.output} language={language} />
            </div>
          </>
        ) : (
          !isLoading && (
             <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-500 p-8">
                <div className="w-16 h-16 mb-4 text-gray-600">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-400">Welcome to {APP_TITLE}</h2>
                <p className="mt-2 max-w-md">{APP_DESCRIPTION} Start by entering a task in the panel on the left.</p>
             </div>
          )
        )}
      </main>
    </div>
  );
};

export default App;
