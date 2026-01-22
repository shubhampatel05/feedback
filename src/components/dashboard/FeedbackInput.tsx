import { useState } from "react";
import { Send, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface FeedbackInputProps {
  onAnalyze: (feedback: string) => void;
  isLoading?: boolean;
}

const sampleFeedback = `The faculty members are extremely knowledgeable and supportive.
The WiFi connectivity on campus is terrible and needs urgent improvement.
I love the new library facilities, they are excellent for studying.
The cafeteria food quality has declined significantly this semester.
Professors are always available for consultations which is great.
The infrastructure needs major upgrades, especially the computer labs.
Online learning resources provided are very helpful.
The campus WiFi is unreliable during peak hours.
Faculty teaching methods are innovative and engaging.
The administrative process for document requests is too slow.`;

export function FeedbackInput({ onAnalyze, isLoading }: FeedbackInputProps) {
  const [feedback, setFeedback] = useState("");

  const handleSubmit = () => {
    if (feedback.trim()) {
      onAnalyze(feedback);
    }
  };

  const loadSample = () => {
    setFeedback(sampleFeedback);
  };

  return (
    <div className="card-dashboard animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold font-display text-foreground">
          Feedback Input
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={loadSample}
          className="text-xs"
        >
          <FileText className="w-3.5 h-3.5 mr-1.5" />
          Load Sample Data
        </Button>
      </div>
      <Textarea
        placeholder="Paste student feedback here (one per line for best results)..."
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        className="min-h-[150px] resize-none bg-muted/30 border-border focus:border-primary"
      />
      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {feedback.split("\n").filter((line) => line.trim()).length} feedback entries
        </p>
        <Button
          onClick={handleSubmit}
          disabled={!feedback.trim() || isLoading}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Analyze Feedback
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
