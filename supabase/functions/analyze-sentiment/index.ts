import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { feedbackItems } = await req.json();
    
    if (!feedbackItems || !Array.isArray(feedbackItems) || feedbackItems.length === 0) {
      return new Response(
        JSON.stringify({ error: "Please provide feedback items to analyze" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an expert sentiment analysis AI for educational institutions. Analyze student feedback and return structured JSON data.

For each feedback item, determine:
1. Sentiment: "positive", "negative", or "neutral"
2. Confidence: A number between 0.5 and 0.99 representing how confident you are
3. Aspects: Which institutional aspects are mentioned (faculty, infrastructure, wifi, library, administration, cafeteria, general)

Also provide:
- Overall sentiment counts
- Aspect-based analysis with sentiment breakdown
- Key words/themes extracted from the feedback

Return ONLY valid JSON in this exact format:
{
  "feedbackItems": [
    { "text": "original text", "sentiment": "positive|negative|neutral", "confidence": 0.85, "aspects": ["faculty"] }
  ],
  "sentiment": { "positive": 5, "negative": 2, "neutral": 3 },
  "aspects": [
    { "name": "Faculty Performance", "positive": 3, "negative": 1, "neutral": 1, "keywords": ["professor", "teaching"] }
  ],
  "words": [
    { "text": "helpful", "value": 5, "sentiment": "positive" }
  ]
}`;

    const userPrompt = `Analyze the following student feedback items and provide sentiment analysis:

${feedbackItems.map((item: string, i: number) => `${i + 1}. "${item}"`).join("\n")}

Return the analysis as JSON.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Failed to analyze sentiment" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error("No content in AI response");
    }

    // Parse the JSON response from AI
    let analysisResult;
    try {
      analysisResult = JSON.parse(content);
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse AI analysis result");
    }

    return new Response(JSON.stringify(analysisResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("analyze-sentiment error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
