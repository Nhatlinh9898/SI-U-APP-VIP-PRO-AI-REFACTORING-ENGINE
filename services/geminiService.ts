import { GoogleGenAI, Type } from "@google/genai";
import { FileData, RefactorConfig, RefactorResult } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key chưa được cấu hình.");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeAndRefactorCode = async (
  files: FileData[],
  config: RefactorConfig
): Promise<RefactorResult> => {
  const ai = getClient();
  
  const filesContext = files.map(f => `--- FILE: ${f.name} (${f.language}) ---\n${f.content}`).join("\n\n");

  const prompt = `
    Bạn là một chuyên gia Kiến Trúc Sư Phần Mềm và AI Refactoring Engine cao cấp (Linh Master AI).
    Nhiệm vụ của bạn là phân tích, tái cấu trúc và tối ưu hóa mã nguồn.

    THÔNG TIN CẤU HÌNH:
    - Ngôn ngữ nguồn: ${config.sourceLanguage}
    - Framework đích: ${config.targetFramework}
    - Mục tiêu chính: ${config.refactorGoal}
    - Quy tắc đặt tên: ${config.namingConvention}
    - Kiến trúc mong muốn: ${config.architecture}
    - Thêm comment: ${config.addComments ? "Có" : "Không"}

    MÃ NGUỒN ĐẦU VÀO:
    ${filesContext}

    YÊU CẦU ĐẦU RA (JSON):
    Trả về JSON object theo schema.
    "technicalReport": Báo cáo ngắn gọn, súc tích bằng tiếng Việt (tối đa 300 từ).
    "migrationSteps": Danh sách các bước chính ngắn gọn.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        // Set a high token limit to accommodate large code files. 
        // The model will use as much as allowed by the backend (typically 8k-64k depending on the specific rollout).
        maxOutputTokens: 65536, 
        thinkingConfig: { thinkingBudget: 1024 }, 
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            refactoredCode: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  fileName: { type: Type.STRING },
                  content: { type: Type.STRING }
                }
              }
            },
            technicalReport: { type: Type.STRING, description: "Báo cáo tóm tắt bằng tiếng Việt" },
            migrationSteps: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Các bước thực hiện"
            }
          }
        }
      }
    });

    if (response.text) {
        // Clean up markdown fences if present (defense in depth)
        const cleanedText = response.text.replace(/^```json\s*|\s*```$/g, '').trim();
        return JSON.parse(cleanedText) as RefactorResult;
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Catch JSON parsing errors specifically which often mean truncation
    if (error instanceof SyntaxError && error.message.toLowerCase().includes("json")) {
       // Attempt to provide a more specific hint if the content was large
       throw new Error("Phản hồi bị ngắt quãng do giới hạn độ dài (Token Limit). Vui lòng thử chia nhỏ file hoặc giảm số lượng file upload.");
    }
    throw error;
  }
  
  throw new Error("Không nhận được phản hồi từ Gemini.");
};

export const generateSpeech = async (text: string, voiceName: string = 'Kore', speed: number = 1.0): Promise<string> => {
    const ai = getClient();
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: {
            parts: [{ text: text }]
        },
        config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: voiceName }
                }
            }
        }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("Không thể tạo giọng đọc.");
    }
    return base64Audio;
}