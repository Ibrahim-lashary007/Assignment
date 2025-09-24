
import { GoogleGenAI, Type } from "@google/genai";
import { ProgrammingLanguage, AssignmentResult } from '../types';

// Fix: Use process.env.API_KEY as per the coding guidelines, which also resolves the TypeScript error.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAssignmentSolution = async (task: string, language: ProgrammingLanguage): Promise<AssignmentResult> => {
  const model = 'gemini-2.5-flash';
  
  let prompt = `
    You are an expert programmer tasked with writing simple, clean, and human-readable code.
    A student needs a solution for this lab task: "${task}".
    Provide a complete, working solution in ${language}.
    The code must NOT contain any comments.
    
    You MUST provide your response in a JSON format. The JSON object must have two keys:
    1. "code": A string containing the full source code that solves the task. The code must be ready to compile and run.
    2. "output": A string containing a plausible example of the program's output when executed.
  `;

  if (language === ProgrammingLanguage.CPP) {
    prompt += `
      For the C++ code, you MUST include 'using namespace std;' at the beginning of the file, right after the includes.
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            code: { type: Type.STRING },
            output: { type: Type.STRING },
          },
          required: ['code', 'output'],
        },
      },
    });

    const jsonString = response.text;
    const parsedResult: AssignmentResult = JSON.parse(jsonString);

    if (!parsedResult.code || !parsedResult.output) {
      throw new Error('Received an invalid response structure from the AI.');
    }

    return parsedResult;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('Failed to generate assignment solution. The AI model may be temporarily unavailable.');
  }
};