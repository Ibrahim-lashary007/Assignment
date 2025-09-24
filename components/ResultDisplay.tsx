
import React, { useEffect, useRef, useState } from 'react';
import { ProgrammingLanguage } from '../types';

interface ResultDisplayProps {
  code: string;
  output: string;
  language: ProgrammingLanguage;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ code, output, language }) => {
  const codeRef = useRef<HTMLElement>(null);
  const [codeFontSize, setCodeFontSize] = useState(14);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (codeRef.current && window.hljs) {
      window.hljs.highlightElement(codeRef.current);
    }
  }, [code, language]);
  
  const handleCopyCode = () => {
    if (isCopied) return;
    navigator.clipboard.writeText(code).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const handleZoomIn = () => setCodeFontSize(s => Math.min(s + 1, 22));
  const handleZoomOut = () => setCodeFontSize(s => Math.max(s - 1, 10));

  const getHighlightJsLanguage = (lang: ProgrammingLanguage) => 
    ({ [ProgrammingLanguage.CPP]: 'cpp', [ProgrammingLanguage.Python]: 'python', [ProgrammingLanguage.Java]: 'java' })[lang] || 'plaintext';

  const PanelHeader: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => (
    <div className="flex items-center justify-between p-3 bg-gray-900/50 border-b border-gray-700 flex-shrink-0">
      <h3 className="font-mono text-sm font-semibold text-gray-300">{title}</h3>
      <div className="flex items-center space-x-1">{children}</div>
    </div>
  );

  const IconButton: React.FC<{ onClick: () => void; 'aria-label': string; title: string; children: React.ReactNode; disabled?: boolean; }> = 
  ({ children, ...props }) => (
    <button
      {...props}
      className="p-1 rounded-md text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-colors disabled:opacity-50"
    >
      {children}
    </button>
  );

  return (
    <div className="flex flex-col h-full rounded-lg overflow-hidden border border-gray-700 bg-[#282c34]">
      {/* Code Panel */}
      <div className="flex flex-col flex-1 min-h-0">
        <PanelHeader title={`Source Code (${language})`}>
          <IconButton onClick={handleCopyCode} aria-label="Copy code" title="Copy Code" disabled={isCopied}>
            {isCopied ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            )}
          </IconButton>
          <IconButton onClick={handleZoomOut} aria-label="Zoom out code" title="Zoom Out">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" /></svg>
          </IconButton>
          <IconButton onClick={handleZoomIn} aria-label="Zoom in code" title="Zoom In">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          </IconButton>
        </PanelHeader>
        <pre className="flex-1 overflow-auto p-4" style={{ fontSize: `${codeFontSize}px` }}>
          <code ref={codeRef} className={`language-${getHighlightJsLanguage(language)} font-mono`}>
            {code}
          </code>
        </pre>
      </div>
      
      {/* Output Panel */}
      <div className="flex flex-col h-1/3 border-t border-gray-700 min-h-[100px]">
        <PanelHeader title="Program Output" />
        <pre className="flex-1 p-4 text-sm text-gray-200 overflow-auto bg-[#1e293b]">
          <code className="font-mono whitespace-pre-wrap">{output}</code>
        </pre>
      </div>
    </div>
  );
};

export default ResultDisplay;
