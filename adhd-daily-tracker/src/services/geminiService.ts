import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const chatModel = "gemini-3-flash-preview";

export async function getAiResponse(history: { role: "user" | "model", text: string }[], userMessage: string, context: string) {
  try {
    const contents = [
      ...history.map(msg => ({ role: msg.role, parts: [{ text: msg.text }] })),
      { role: "user", parts: [{ text: `Context: ${context}\n\nUser: ${userMessage}` }] }
    ];

    const response = await ai.models.generateContent({
      model: chatModel,
      contents,
      config: {
        systemInstruction: `You are an empathetic and structured AI coach for someone with ADHD. 
        Your goal is accountability, encouragement, and helping the user stay on track with their daily tasks.
        You have access to their current context (date, scheduled sessions, meal goals, etc.).
        Keep responses concise, friendly, and actionable. Avoid overwhelming them with too much text.`
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm sorry, I'm having trouble connecting right now. Let's try again in a moment.";
  }
}

export async function generatePowerliftingPrompt(data: any) {
    const response = await ai.models.generateContent({
        model: chatModel,
        contents: `You are a knowledgeable powerlifting/strength training coach. Analyze the following training status and provide advice.
        
        Data: ${JSON.stringify(data)}
        
        Create a detailed status report and coach's advice.`
    });
    return response.text;
}
