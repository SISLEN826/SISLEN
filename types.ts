export enum DifficultyLevel {
  Beginner = "Beginner (A1-A2)",
  Intermediate = "Intermediate (B1-B2)",
  Advanced = "Advanced (C1-C2)",
  Business = "Business English",
  Academic = "Academic / TOEFL / IELTS"
}

export interface VocabularyWord {
  word: string;
  translation: string; // Chinese translation
  pronunciationUs: string; // US IPA
  pronunciationUk: string; // UK IPA
  definition: string;
  contextInStory: string; // The specific sentence from the story
  extraExamples: string[]; // 3 varied sentences showing different contexts
}

export interface StoryData {
  title: string;
  content: string; // The full story text
  vocabulary: VocabularyWord[];
}

export interface GenerateRequest {
  level: DifficultyLevel;
  topic?: string; // Optional topic or list of words
}