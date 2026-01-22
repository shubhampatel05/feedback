import { ThumbsUp, ThumbsDown, Minus } from "lucide-react";

interface FeedbackItem {
  text: string;
  sentiment: "positive" | "negative" | "neutral";
  confidence: number;
}

interface RecentFeedbackProps {
  items: FeedbackItem[];
}

export function RecentFeedback({ items }: RecentFeedbackProps) {
  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return <ThumbsUp className="w-4 h-4" />;
      case "negative":
        return <ThumbsDown className="w-4 h-4" />;
      default:
        return <Minus className="w-4 h-4" />;
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "badge-positive";
      case "negative":
        return "badge-negative";
      default:
        return "badge-neutral";
    }
  };

  return (
    <div className="card-dashboard animate-slide-up">
      <h3 className="text-lg font-semibold font-display text-foreground mb-4">
        Analyzed Feedback
      </h3>
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {items.map((item, index) => (
          <div
            key={index}
            className="p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-foreground leading-relaxed flex-1">
                "{item.text}"
              </p>
              <div className={`${getSentimentBadge(item.sentiment)} shrink-0`}>
                {getSentimentIcon(item.sentiment)}
                <span className="ml-1 capitalize">{item.sentiment}</span>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    item.sentiment === "positive"
                      ? "bg-success"
                      : item.sentiment === "negative"
                      ? "bg-destructive"
                      : "bg-neutral"
                  }`}
                  style={{ width: `${item.confidence * 100}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">
                {Math.round(item.confidence * 100)}% confidence
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
