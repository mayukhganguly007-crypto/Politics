
import { GoogleGenAI, Type } from "@google/genai";
import { Question, UserAnswer, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generatePoliticalQuestions = async (count: number = 10): Promise<Question[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate ${count} balanced, neutral political assessment questions. Each question should be a clear statement that someone can agree or disagree with on a scale of 1 to 5. Cover diverse areas like economy, social issues, environment, and foreign policy.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            text: { type: Type.STRING },
            category: { 
              type: Type.STRING,
              enum: ['Economic', 'Social', 'Environmental', 'Foreign Policy']
            },
            description: { type: Type.STRING }
          },
          required: ['id', 'text', 'category', 'description']
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to parse Gemini response for questions", error);
    throw new Error("Could not generate questions. Please try again.");
  }
};

export const analyzePoliticalBias = async (
  questions: Question[],
  answers: UserAnswer[]
): Promise<AnalysisResult> => {
  const assessmentData = questions.map(q => {
    const answer = answers.find(a => a.questionId === q.id);
    return {
      category: q.category,
      question: q.text,
      userScore: answer?.value || 3
    };
  });

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Based on the following user responses to political statements (Scale 1-5, where 1=Strongly Disagree, 3=Neutral, 5=Strongly Agree), analyze their political bias. 
    Position them on a 2D grid where:
    - Economic Axis: -10 (Far Left/Collectivist) to 10 (Far Right/Market Fundamentalist)
    - Social Axis: -10 (Libertarian/Individual Freedom) to 10 (Authoritarian/State Control)
    
    User Responses:
    ${JSON.stringify(assessmentData, null, 2)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          economicAxis: { type: Type.NUMBER },
          socialAxis: { type: Type.NUMBER },
          leanTitle: { type: Type.STRING },
          summary: { type: Type.STRING },
          detailedAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                description: { type: Type.STRING },
                lean: { type: Type.STRING }
              }
            }
          }
        },
        required: ['economicAxis', 'socialAxis', 'leanTitle', 'summary', 'detailedAnalysis']
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to parse Gemini response for analysis", error);
    throw new Error("Could not analyze results. Please try again.");
  }
};
