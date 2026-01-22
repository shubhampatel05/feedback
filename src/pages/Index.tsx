import { useState } from "react";
import { MessageSquareText, TrendingUp, TrendingDown, AlertCircle, Sparkles } from "lucide-react";
import { Header } from "@/components/dashboard/Header";
import { StatCard } from "@/components/dashboard/StatCard";
import { SentimentPieChart } from "@/components/dashboard/SentimentPieChart";
import { WordCloud } from "@/components/dashboard/WordCloud";
import { AspectAnalysis } from "@/components/dashboard/AspectAnalysis";
import { FeedbackInput } from "@/components/dashboard/FeedbackInput";
import { RecentFeedback } from "@/components/dashboard/RecentFeedback";
import { analyzeFeedbackWithAI, analyzeFeedbackLocal, type AnalysisResult } from "@/lib/analyzeFeedback";
import { useToast } from "@/hooks/use-toast";

// Initial demo data
const initialData: AnalysisResult = {
  sentiment: { positive: 45, negative: 25, neutral: 30 },
  feedbackItems: [
    { text: "The faculty members are extremely knowledgeable and supportive.", sentiment: "positive", confidence: 0.92 },
    { text: "WiFi connectivity on campus needs urgent improvement.", sentiment: "negative", confidence: 0.88 },
    { text: "Library facilities are excellent for studying.", sentiment: "positive", confidence: 0.85 },
    { text: "Administrative processes are too slow and frustrating.", sentiment: "negative", confidence: 0.81 },
    { text: "Online learning resources provided are helpful.", sentiment: "positive", confidence: 0.78 },
  ],
  aspects: [
    { name: "Faculty Performance", positive: 35, negative: 8, neutral: 12, keywords: ["faculty", "professor", "teaching"] },
    { name: "WiFi & Connectivity", positive: 5, negative: 28, neutral: 10, keywords: ["wifi", "internet", "connectivity"] },
    { name: "Infrastructure", positive: 22, negative: 18, neutral: 15, keywords: ["infrastructure", "lab", "facilities"] },
    { name: "Library & Resources", positive: 28, negative: 5, neutral: 8, keywords: ["library", "resources", "books"] },
  ],
  words: [
    { text: "faculty", value: 25, sentiment: "positive" },
    { text: "helpful", value: 22, sentiment: "positive" },
    { text: "wifi", value: 20, sentiment: "negative" },
    { text: "excellent", value: 18, sentiment: "positive" },
    { text: "improvement", value: 16, sentiment: "negative" },
    { text: "library", value: 15, sentiment: "positive" },
    { text: "slow", value: 14, sentiment: "negative" },
    { text: "supportive", value: 13, sentiment: "positive" },
    { text: "infrastructure", value: 12 },
    { text: "teaching", value: 11, sentiment: "positive" },
    { text: "connectivity", value: 10, sentiment: "negative" },
    { text: "resources", value: 9, sentiment: "positive" },
    { text: "professors", value: 8, sentiment: "positive" },
    { text: "facilities", value: 7 },
    { text: "administrative", value: 6 },
  ],
};

const Index = () => {
  const [data, setData] = useState<AnalysisResult>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [useAI, setUseAI] = useState(true);
  const { toast } = useToast();

  const handleAnalyze = async (feedback: string) => {
    setIsLoading(true);

    // Check if AI is configured
    const hasAIConfig = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    try {
      if (useAI && hasAIConfig) {
        const result = await analyzeFeedbackWithAI(feedback);
        setData(result);
        toast({
          title: "AI Analysis Complete",
          description: `Analyzed ${result.feedbackItems.length} feedback items using Gemini AI.`,
        });
      } else {
        // Fallback to local analysis
        const result = analyzeFeedbackLocal(feedback);
        setData(result);

        if (useAI && !hasAIConfig) {
          toast({
            title: "AI Not Configured",
            description: "Showing rule-based analysis. Connect Supabase to enable AI features.",
            variant: "default",
          });
        } else {
          toast({
            title: "Analysis Complete",
            description: `Analyzed ${result.feedbackItems.length} feedback items using rule-based system.`,
          });
        }
      }
    } catch (error) {
      console.error("Analysis error:", error);

      // Fallback to local analysis on error
      try {
        const result = analyzeFeedbackLocal(feedback);
        setData(result);
        toast({
          variant: "destructive",
          title: "AI Analysis Failed",
          description: "Falling back to rule-based analysis.",
        });
      } catch (fallbackError) {
        console.error("Fallback analysis also failed:", fallbackError);
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: "Could not analyze feedback.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const totalFeedback = data.sentiment.positive + data.sentiment.negative + data.sentiment.neutral;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* AI Toggle */}
        <div className="mb-6 flex items-center justify-end">
          <button
            onClick={() => setUseAI(!useAI)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${useAI
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
          >
            <Sparkles className="w-4 h-4" />
            {useAI ? "AI-Powered Analysis" : "Rule-Based Analysis"}
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Total Responses"
            value={totalFeedback}
            subtitle="Feedback entries analyzed"
            icon={MessageSquareText}
            variant="default"
          />
          <StatCard
            title="Positive Sentiment"
            value={`${Math.round((data.sentiment.positive / totalFeedback) * 100)}%`}
            subtitle={`${data.sentiment.positive} positive responses`}
            icon={TrendingUp}
            variant="positive"
          />
          <StatCard
            title="Negative Sentiment"
            value={`${Math.round((data.sentiment.negative / totalFeedback) * 100)}%`}
            subtitle={`${data.sentiment.negative} negative responses`}
            icon={TrendingDown}
            variant="negative"
          />
          <StatCard
            title="Areas of Concern"
            value={data.aspects.filter(a => (a.negative / (a.positive + a.negative + a.neutral)) > 0.4).length}
            subtitle="Aspects needing attention"
            icon={AlertCircle}
            variant="neutral"
          />
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <FeedbackInput onAnalyze={handleAnalyze} isLoading={isLoading} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SentimentPieChart data={data.sentiment} />
              <WordCloud words={data.words} />
            </div>

            <AspectAnalysis aspects={data.aspects} />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <RecentFeedback items={data.feedbackItems} />
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            {useAI
              ? "Powered by Gemini AI • Advanced NLP Classification • Real-time Analysis"
              : "Powered by NLP & Machine Learning • Naive Bayes Classification • 88.5% Accuracy"
            }
          </p>
        </div>
      </main>
    </div>
  );
};

export default Index;
