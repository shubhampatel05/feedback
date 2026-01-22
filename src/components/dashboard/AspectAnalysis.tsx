import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface AspectData {
  name: string;
  positive: number;
  negative: number;
  neutral: number;
  keywords: string[];
}

interface AspectAnalysisProps {
  aspects: AspectData[];
}

export function AspectAnalysis({ aspects }: AspectAnalysisProps) {
  const getOverallSentiment = (aspect: AspectData) => {
    const total = aspect.positive + aspect.negative + aspect.neutral;
    const score = ((aspect.positive - aspect.negative) / total) * 100;
    return score;
  };

  const getSentimentIndicator = (score: number) => {
    if (score > 15) {
      return {
        icon: TrendingUp,
        label: "Positive",
        className: "text-success bg-success/10",
      };
    } else if (score < -15) {
      return {
        icon: TrendingDown,
        label: "Negative",
        className: "text-destructive bg-destructive/10",
      };
    }
    return {
      icon: Minus,
      label: "Mixed",
      className: "text-neutral bg-neutral/10",
    };
  };

  return (
    <div className="card-dashboard animate-slide-up">
      <h3 className="text-lg font-semibold font-display text-foreground mb-4">
        Aspect-Based Analysis
      </h3>
      <div className="space-y-4">
        {aspects.map((aspect, index) => {
          const score = getOverallSentiment(aspect);
          const indicator = getSentimentIndicator(score);
          const Icon = indicator.icon;
          const total = aspect.positive + aspect.negative + aspect.neutral;

          return (
            <div
              key={aspect.name}
              className="p-4 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-foreground">{aspect.name}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {total} mentions
                  </p>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${indicator.className}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {indicator.label}
                </div>
              </div>

              {/* Sentiment bar */}
              <div className="h-2 rounded-full bg-muted overflow-hidden flex mb-3">
                <div
                  className="h-full bg-success transition-all duration-500"
                  style={{ width: `${(aspect.positive / total) * 100}%` }}
                />
                <div
                  className="h-full bg-neutral transition-all duration-500"
                  style={{ width: `${(aspect.neutral / total) * 100}%` }}
                />
                <div
                  className="h-full bg-destructive transition-all duration-500"
                  style={{ width: `${(aspect.negative / total) * 100}%` }}
                />
              </div>

              {/* Stats */}
              <div className="flex gap-4 text-xs mb-3">
                <span className="text-success">
                  {Math.round((aspect.positive / total) * 100)}% positive
                </span>
                <span className="text-neutral">
                  {Math.round((aspect.neutral / total) * 100)}% neutral
                </span>
                <span className="text-destructive">
                  {Math.round((aspect.negative / total) * 100)}% negative
                </span>
              </div>

              {/* Keywords */}
              <div className="flex flex-wrap gap-1.5">
                {aspect.keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="px-2 py-0.5 text-xs rounded-md bg-background text-muted-foreground border border-border"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
