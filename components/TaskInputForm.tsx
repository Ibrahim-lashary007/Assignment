
import React from 'react';
import { ProgrammingLanguage } from '../types';
import { APP_TITLE, APP_DESCRIPTION } from '../constants';


interface TaskInputFormProps {
  task: string;
  setTask: (task: string) => void;
  language: ProgrammingLanguage;
  setLanguage: (language: ProgrammingLanguage) => void;
  languages: ProgrammingLanguage[];
  onSubmit: () => void;
  isLoading: boolean;
}

const TaskInputForm: React.FC<TaskInputFormProps> = ({
  task,
  setTask,
  language,
  setLanguage,
  languages,
  onSubmit,
  isLoading,
}) => {
  return (
    <div className="space-y-4">
       <header>
        <h1 className="text-2xl font-bold tracking-tight text-white">{APP_TITLE}</h1>
        <p className="mt-1 text-sm text-gray-400">{APP_DESCRIPTION}</p>
      </header>

      <div>
        <label htmlFor="task-description" className="block text-xs font-medium text-gray-400 mb-1">
          Task Description
        </label>
        <textarea
          id="task-description"
          rows={5}
          className="w-full bg-[#111827] border border-gray-600 rounded-md p-2 text-gray-200 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 placeholder-gray-500"
          placeholder="e.g., 'Write a C++ program to find the factorial of a number...'"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1">
          Language
        </label>
        <div className="grid grid-cols-3 gap-2">
          {languages.map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              disabled={isLoading}
              className={`w-full py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-cyan-500 ${
                language === lang
                  ? 'bg-cyan-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      <div>
        <button
          onClick={onSubmit}
          disabled={isLoading}
          className="w-full flex items-center justify-center bg-green-600 hover:bg-green-500 disabled:bg-green-800/60 disabled:cursor-not-allowed text-white font-bold py-2.5 px-4 rounded-md transition-all duration-200 text-sm"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </>
          ) : (
            'Generate Assignment'
          )}
        </button>
      </div>
    </div>
  );
};

export default TaskInputForm;
