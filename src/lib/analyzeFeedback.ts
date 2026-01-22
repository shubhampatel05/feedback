export interface AnalysisResult {
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  feedbackItems: {
    text: string;
    sentiment: "positive" | "negative" | "neutral";
    confidence: number;
  }[];
  aspects: {
    name: string;
    positive: number;
    negative: number;
    neutral: number;
    keywords: string[];
  }[];
  words: {
    text: string;
    value: number;
    sentiment?: "positive" | "negative" | "neutral";
  }[];
}

export async function analyzeFeedbackWithAI(feedbackText: string): Promise<AnalysisResult> {
  const lines = feedbackText.split("\n").filter(line => line.trim());

  if (lines.length === 0) {
    throw new Error("No feedback to analyze");
  }

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Backend not configured");
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/analyze-sentiment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${supabaseKey}`,
    },
    body: JSON.stringify({ feedbackItems: lines }),
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("Rate limit exceeded. Please try again in a moment.");
    }
    if (response.status === 402) {
      throw new Error("AI credits exhausted. Please add credits to continue.");
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to analyze feedback");
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error);
  }

  // Ensure the response has all required fields with defaults
  return {
    sentiment: data.sentiment || { positive: 0, negative: 0, neutral: 0 },
    feedbackItems: (data.feedbackItems || []).map((item: { text?: string; sentiment?: "neutral" | "positive" | "negative"; confidence?: number }) => ({
      text: item.text || "",
      sentiment: item.sentiment || "neutral",
      confidence: Math.min(0.99, Math.max(0.5, item.confidence || 0.7)),
    })),
    aspects: (data.aspects || []).map((aspect: { name?: string; positive?: number; negative?: number; neutral?: number; keywords?: string[] }) => ({
      name: aspect.name || "General",
      positive: aspect.positive || 0,
      negative: aspect.negative || 0,
      neutral: aspect.neutral || 0,
      keywords: aspect.keywords || [],
    })),
    words: (data.words || []).map((word: { text?: string; value?: number; sentiment?: "positive" | "negative" | "neutral" }) => ({
      text: word.text || "",
      value: word.value || 1,
      sentiment: word.sentiment,
    })),
  };
}

// Fallback rule-based analysis (used if AI fails)
const positiveWords = [
  "excellent", "great", "amazing", "wonderful", "fantastic", "helpful",
  "supportive", "knowledgeable", "love", "best", "good", "innovative",
  "engaging", "available", "professional", "outstanding", "perfect"
];

const negativeWords = [
  "terrible", "bad", "poor", "awful", "horrible", "slow", "unreliable",
  "declined", "worst", "needs", "improvement", "urgent", "lacking",
  "disappointing", "frustrating", "inadequate", "issues", "problems"
];

const aspectKeywords: Record<string, string[]> = {
  "Faculty Performance": ["faculty", "professor", "teacher", "teaching", "lecture", "instructor"],
  "Infrastructure": ["infrastructure", "building", "lab", "computer", "facilities", "equipment", "classroom"],
  "WiFi & Connectivity": ["wifi", "internet", "connectivity", "network", "connection", "online"],
  "Library & Resources": ["library", "books", "resources", "study", "learning"],
  "Administration": ["admin", "administrative", "process", "document", "registration", "office"],
  "Cafeteria": ["cafeteria", "food", "canteen", "meal", "lunch"]
};

function analyzeSentimentLocal(text: string): { sentiment: "positive" | "negative" | "neutral"; confidence: number } {
  const lowerText = text.toLowerCase();

  let positiveScore = 0;
  let negativeScore = 0;

  positiveWords.forEach(word => {
    if (lowerText.includes(word)) positiveScore++;
  });

  negativeWords.forEach(word => {
    if (lowerText.includes(word)) negativeScore++;
  });

  const totalScore = positiveScore + negativeScore;

  if (totalScore === 0) {
    return { sentiment: "neutral", confidence: 0.5 };
  }

  if (positiveScore > negativeScore) {
    return {
      sentiment: "positive",
      confidence: 0.6 + (positiveScore / totalScore) * 0.35
    };
  } else if (negativeScore > positiveScore) {
    return {
      sentiment: "negative",
      confidence: 0.6 + (negativeScore / totalScore) * 0.35
    };
  }

  return { sentiment: "neutral", confidence: 0.55 };
}

function extractKeywords(texts: string[]): { text: string; value: number; sentiment?: "positive" | "negative" | "neutral" }[] {
  const wordCount: Record<string, { count: number; sentiment?: "positive" | "negative" | "neutral" }> = {};
  const stopWords = ["the", "a", "an", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did", "will", "would", "could", "should", "may", "might", "must", "shall", "can", "need", "dare", "ought", "used", "to", "of", "in", "for", "on", "with", "at", "by", "from", "as", "into", "through", "during", "before", "after", "above", "below", "between", "under", "again", "further", "then", "once", "here", "there", "when", "where", "why", "how", "all", "each", "few", "more", "most", "other", "some", "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very", "just", "and", "but", "if", "or", "because", "until", "while", "this", "that", "these", "those", "i", "me", "my", "we", "our", "you", "your", "he", "him", "his", "she", "her", "it", "its", "they", "them", "their", "what", "which", "who", "whom", "whose"];

  texts.forEach(text => {
    const words = text.toLowerCase().replace(/[^\w\s]/g, "").split(/\s+/);

    words.forEach(word => {
      if (word.length > 3 && !stopWords.includes(word)) {
        if (!wordCount[word]) {
          wordCount[word] = { count: 0 };
        }
        wordCount[word].count++;

        if (positiveWords.includes(word)) {
          wordCount[word].sentiment = "positive";
        } else if (negativeWords.includes(word)) {
          wordCount[word].sentiment = "negative";
        }
      }
    });
  });

  return Object.entries(wordCount)
    .map(([text, data]) => ({ text, value: data.count, sentiment: data.sentiment }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 30);
}

function analyzeAspects(texts: string[]): AnalysisResult["aspects"] {
  const aspects: AnalysisResult["aspects"] = [];

  Object.entries(aspectKeywords).forEach(([aspectName, keywords]) => {
    let positive = 0;
    let negative = 0;
    let neutral = 0;
    const foundKeywords: Set<string> = new Set();

    texts.forEach(text => {
      const lowerText = text.toLowerCase();
      const isRelevant = keywords.some(keyword => lowerText.includes(keyword));

      if (isRelevant) {
        const { sentiment } = analyzeSentimentLocal(text);
        if (sentiment === "positive") positive++;
        else if (sentiment === "negative") negative++;
        else neutral++;

        keywords.forEach(keyword => {
          if (lowerText.includes(keyword)) foundKeywords.add(keyword);
        });
      }
    });

    if (positive + negative + neutral > 0) {
      aspects.push({
        name: aspectName,
        positive,
        negative,
        neutral,
        keywords: Array.from(foundKeywords).slice(0, 5)
      });
    }
  });

  return aspects.sort((a, b) =>
    (b.positive + b.negative + b.neutral) - (a.positive + a.negative + a.neutral)
  );
}

export function analyzeFeedbackLocal(feedbackText: string): AnalysisResult {
  const lines = feedbackText.split("\n").filter(line => line.trim());

  let positive = 0;
  let negative = 0;
  let neutral = 0;

  const feedbackItems = lines.map(text => {
    const result = analyzeSentimentLocal(text);

    if (result.sentiment === "positive") positive++;
    else if (result.sentiment === "negative") negative++;
    else neutral++;

    return {
      text: text.trim(),
      ...result
    };
  });

  return {
    sentiment: { positive, negative, neutral },
    feedbackItems,
    aspects: analyzeAspects(lines),
    words: extractKeywords(lines)
  };
}
