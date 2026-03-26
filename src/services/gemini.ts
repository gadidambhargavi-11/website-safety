import { GoogleGenAI, Modality, Type } from "@google/genai";
import { Language, VerificationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function verifyContent(
  input: string,
  type: 'text' | 'url' | 'email' | 'qr' | 'voice' | 'image',
  language: Language,
  imageData?: string,
  audioData?: string
): Promise<VerificationResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are SecureSphere, an advanced cybersecurity assistant. 
    Analyze the input (URL, Email, Message, QR content, or Image) for security threats.
    Determine if it is "Safe", "Suspicious", "Phishing", or "Danger".
    Provide a confidence score (0-100).
    Provide a clear, technical yet accessible explanation in the user's selected language (${language}).
    
    CRITICAL REQUIREMENTS:
    1. Analysis Path: Provide a step-by-step breakdown of how you determined the status (e.g., "Step 1: Domain check... Step 2: Content analysis...").
    2. Correct Reference: If the input is a fake/phishing attempt, describe what the legitimate version (e.g., the real bank URL or official email format) should look like.
    3. Trusted Sources: Provide 2-3 links to official security advisories, documentation, or tools that verify your analysis.
    
    For Images:
    - Look for suspicious UI elements (fake login forms)
    - Check for social engineering tactics in text within the image
    - Identify known scam patterns (lottery wins, fake support alerts)

    For URLs/Emails, look for:
    - Suspicious domains (look-alikes)
    - Urgency or fear-based language
    - Requests for sensitive info (OTP, passwords)
    - Hidden redirects
    Return the result in JSON format.
  `;

  const contents: any[] = [];
  
  if (type === 'text' || type === 'url' || type === 'email' || type === 'qr') {
    if (type === 'qr' && imageData) {
      contents.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: imageData
        }
      });
      contents.push({ text: "Decode the QR code in this image and analyze its content for security threats. If multiple QR codes are present, analyze the most prominent one. Return the decoded content in the 'input' field of the JSON response." });
    } else {
      contents.push({ text: input });
    }
  } else if (type === 'image' && imageData) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageData
      }
    });
    contents.push({ text: "Analyze this image for potential security threats, scams, or phishing attempts." });
  } else if (type === 'voice' && audioData) {
    contents.push({
      inlineData: {
        mimeType: "audio/wav",
        data: audioData
      }
    });
    contents.push({ text: "Analyze this voice message for social engineering or scam attempts." });
  }

  const response = await ai.models.generateContent({
    model,
    contents: contents, // contents is already an array of parts
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, enum: ["Safe", "Suspicious", "Phishing", "Danger"] },
          confidence: { type: Type.NUMBER },
          explanation: { type: Type.STRING },
          analysisPath: { type: Type.STRING, description: "Step-by-step reasoning for the status" },
          correctReference: { type: Type.STRING, description: "The legitimate version of the input if it's fake" },
          input: { type: Type.STRING, description: "The decoded content of the QR code or analyzed text" },
          links: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING }
              }
            }
          }
        },
        required: ["status", "confidence", "explanation", "analysisPath"]
      },
      tools: [{ googleSearch: {} }]
    }
  });

  const result = JSON.parse(response.text || "{}");
  
  return {
    ...result,
    timestamp: Date.now(),
    input: result.input || (type === 'voice' ? "Voice Message" : input),
    type,
    links: result.links || []
  };
}

export async function generateSpeech(text: string, language: Language): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this clearly in ${language}: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio ? `data:audio/wav;base64,${base64Audio}` : null;
  } catch (error) {
    console.error("Speech generation failed:", error);
    return null;
  }
}
