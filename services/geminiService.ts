import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DifficultyLevel, StoryData, VocabularyWord } from "../types";

const GEMINI_MODEL_ID = "gemini-2.5-flash";

export const generateStoryContent = async (
  level: DifficultyLevel,
  topic: string
): Promise<StoryData> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing in environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Define the output schema for strict JSON generation
  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "A creative and engaging title for the story.",
      },
      content: {
        type: Type.STRING,
        description: "The full text of the short story or essay. It should be engaging and appropriate for the requested English level.",
      },
      vocabulary: {
        type: Type.ARRAY,
        description: "A list of 6-10 challenging or key words used in the story.",
        items: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            translation: { type: Type.STRING, description: "The Chinese translation of the word (Simplified Chinese)." },
            pronunciationUs: { type: Type.STRING, description: "US IPA pronunciation (e.g., /wɔːtər/)." },
            pronunciationUk: { type: Type.STRING, description: "UK IPA pronunciation (e.g., /wɔːtə/)." },
            definition: { type: Type.STRING, description: "Concise English definition." },
            contextInStory: { type: Type.STRING, description: "The exact sentence from the story where this word appears." },
            extraExamples: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 distinct example sentences showing the word in completely different contexts or meanings than the story.",
            },
          },
          required: ["word", "translation", "pronunciationUs", "pronunciationUk", "definition", "contextInStory", "extraExamples"],
        },
      },
    },
    required: ["title", "content", "vocabulary"],
  };

  const prompt = `
    Create an engaging English learning material for a student at the ${level} level.
    
    Topic/Theme: ${topic || "A surprising life lesson or an interesting scientific phenomenon"}.
    
    Requirements:
    1. Write a short story, essay, or article (approx 150-250 words) centered around this topic.
    2. The tone should be sophisticated yet suitable for the ${level} level.
    3. Select 6 to 10 key vocabulary words from the text that are important for this level.
    4. For each vocabulary word, provide:
       - The Chinese translation (Simplified Chinese).
       - Both US and UK IPA pronunciations.
       - The exact sentence from the text.
       - 3 *new, different* sentences showing how the word is used in other contexts.
    
    Return the result strictly as JSON matching the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL_ID,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) {
        throw new Error("No response from Gemini.");
    }
    
    return JSON.parse(text) as StoryData;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const lookupWordDetails = async (word: string, context: string): Promise<VocabularyWord> => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key is missing");
    const ai = new GoogleGenAI({ apiKey });
  
    const responseSchema: Schema = {
        type: Type.OBJECT,
        properties: {
            word: { type: Type.STRING },
            translation: { type: Type.STRING },
            pronunciationUs: { type: Type.STRING },
            pronunciationUk: { type: Type.STRING },
            definition: { type: Type.STRING },
            contextInStory: { type: Type.STRING },
            extraExamples: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        },
        required: ["word", "translation", "pronunciationUs", "pronunciationUk", "definition", "contextInStory", "extraExamples"]
    };

    const prompt = `
      You are a helpful English tutor.
      A student wants to know the meaning of the word "${word}" as it is used in the following text:
      
      "${context.substring(0, 1000)}..."
      
      Provide the details for this word in JSON format, including:
      - The Simplified Chinese translation.
      - IPA pronunciation for both US and UK accents.
      - A concise English definition relevant to the context.
      - The specific sentence from the text where the word appears (if found, otherwise create a relevant example).
      - 3 extra example sentences.
    `;
  
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL_ID,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        },
      });
  
      const text = response.text;
      if (!text) throw new Error("No response");
      
      return JSON.parse(text) as VocabularyWord;
    } catch (error) {
      console.error("Lookup Error:", error);
      throw error;
    }
  };