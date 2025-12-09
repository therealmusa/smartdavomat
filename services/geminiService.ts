import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { Student } from "../types";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Identifies multiple students in a classroom/group photo.
 */
export const identifyStudents = async (
  classroomImageBase64: string,
  students: Student[]
): Promise<{ identifiedStudents: { studentId: string; confidence: number }[] }> => {
  
  if (students.length === 0) {
    return { identifiedStudents: [] };
  }

  // Clean base64 strings
  const cleanTarget = classroomImageBase64.split(',')[1] || classroomImageBase64;

  const promptText = `
    TASK: Classroom Attendance System.
    
    I will provide:
    1. A TARGET IMAGE (Classroom View) showing multiple people.
    2. A list of REFERENCE IMAGES (Registered Students), each with a specific Student ID.

    YOUR GOAL:
    Identify WHICH registered students are present in the TARGET IMAGE.
    
    INSTRUCTIONS:
    - Compare faces in the TARGET IMAGE against the REFERENCE IMAGES.
    - If a person in the TARGET IMAGE matches a REFERENCE IMAGE, include their 'studentId' in the output list.
    - Ignore people in the TARGET IMAGE who are not in the reference list.
    - Return a JSON object with a list of matches.
    
    CANDIDATE LIST:
    ${students.map((s, index) => `Candidate ${index + 1}: ID ${s.id}, Name: ${s.fullName}`).join('\n')}
  `;

  const parts: any[] = [
    { text: promptText },
    {
        inlineData: {
            mimeType: 'image/jpeg',
            data: cleanTarget
        }
    }
  ];

  // Add all student reference images
  // Note: For large classes, you would ideally use embeddings or vector search.
  // For this direct context window approach, we limit the number of candidates or batch them.
  students.forEach(student => {
      const cleanRef = student.photoUrl.split(',')[1] || student.photoUrl;
      parts.push({
          inlineData: {
              mimeType: 'image/jpeg',
              data: cleanRef
          }
      });
  });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', 
      contents: {
        parts: parts
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            identifiedStudents: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                   studentId: { type: Type.STRING },
                   confidence: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    const result = JSON.parse(resultText);
    return result;

  } catch (error) {
    console.error("Gemini identification error:", error);
    return { identifiedStudents: [] };
  }
};