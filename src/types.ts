// This file is used to declare global variables for libraries loaded via CDN
// to make them available to TypeScript without import errors.
declare global {
  interface Window {
    jspdf: any;
    html2canvas: any;
    hljs: any;
  }
}

export enum ProgrammingLanguage {
  CPP = 'C++',
  Python = 'Python',
  Java = 'Java',
}

export interface AssignmentResult {
  code: string;
  output: string;
}

export interface HistoryItem extends AssignmentResult {
  id: string;
  task: string;
  language: ProgrammingLanguage;
  timestamp: string;
}
