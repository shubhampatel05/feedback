import { useMemo } from "react";

interface WordData {
  text: string;
  value: number;
  sentiment?: "positive" | "negative" | "neutral";
}

interface WordCloudProps {
  words: WordData[];
}

export function WordCloud({ words }: WordCloudProps) {
  const processedWords = useMemo(() => {
    const maxValue = Math.max(...words.map((w) => w.value));
    const minValue = Math.min(...words.map((w) => w.value));
    const range = maxValue - minValue || 1;

    return words
      .map((word) => ({
        ...word,
        size: 0.6 + ((word.value - minValue) / range) * 1.4,
        opacity: 0.5 + ((word.value - minValue) / range) * 0.5,
      }))
      .sort(() => Math.random() - 0.5);
  }, [words]);

  const getSentimentColor = (sentiment?: string) => {
    switch (sentiment) {
      case "positive":
        return "text-success";
      case "negative":
        return "text-destructive";
      default:
        return "text-primary";
    }
  };

  return (
    <div className="card-dashboard animate-slide-up">
      <h3 className="text-lg font-semibold font-display text-foreground mb-4">
        Key Themes Word Cloud
      </h3>
      <div className="flex flex-wrap items-center justify-center gap-3 min-h-[200px] p-4">
        {processedWords.map((word, index) => (
          <span
            key={`${word.text}-${index}`}
            className={`font-medium transition-all duration-300 hover:scale-110 cursor-default ${getSentimentColor(word.sentiment)}`}
            style={{
              fontSize: `${word.size}rem`,
              opacity: word.opacity,
              animationDelay: `${index * 50}ms`,
            }}
          >
            {word.text}
          </span>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-border flex justify-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-success" />
          <span className="text-xs text-muted-foreground">Positive</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-destructive" />
          <span className="text-xs text-muted-foreground">Negative</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-xs text-muted-foreground">General</span>
        </div>
      </div>
    </div>
  );
}
