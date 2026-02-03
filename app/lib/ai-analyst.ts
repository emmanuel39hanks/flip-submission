import OpenAI from "openai";
import { ScoutingReport } from "./scout-service";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
    console.warn("OPENAI_API_KEY is not set. AI analysis will fail.");
}

const openai = new OpenAI({
    apiKey: OPENAI_API_KEY,
});

// ============ Structured Output Types ============

export interface AIAnalysisResult {
    executiveSummary: string;
    draftStrategy: {
        mapPriority: string[];
        comfortPicks: string[];
        respectBans: string[];
        weakness: string;
    };
    strengths: Array<{
        title: string;
        detail: string;
        stat: string;
    }>;
    weaknesses: Array<{
        title: string;
        detail: string;
        stat: string;
    }>;
    mvp: {
        name: string;
        role: string;
        reason: string;
    } | null;
    tacticalRecommendations: string[];
    generatedAt: string;
}

// ============ AI Analyst Service ============

export const aiAnalyst = {
    /**
     * Analyze scouting data and return STRUCTURED JSON (not markdown)
     */

    analyzeScoutingData: async (scoutingData: ScoutingReport, focusAreas: string[] = []): Promise<AIAnalysisResult> => {
        try {
            console.log("Analyzing scouting data with focus:", focusAreas);

            const completion = await openai.chat.completions.create({
                model: "gpt-4o",
                messages: [
                    {
                        role: "system",
                        content: `You are an expert League of Legends analyst. Analyze the provided team stats and create a tactical scouting report.
                        
                        ${focusAreas.length > 0 ? `IMPORTANT FOCUS AREAS: Pay special attention to ${focusAreas.join(", ")}.` : ""}

                        Return JSON matching this schema:
                        {
                            "executiveSummary": "2-3 sentences high-level overview. Mention key identity.",
                            "draftStrategy": {
                                "mapPriority": ["Top 3 priorities e.g. Side selection, First Brick, Soul"],
                                "comfortPicks": ["Key comfort picks to ban/respect"],
                                "respectBans": ["Must bans"],
                                "weakness": "Draft weakness e.g. blind pick top"
                            },
                            "strengths": [{"title": "Short title", "detail": "Description", "stat": "Supporting stat if any"}],
                            "weaknesses": [{"title": "Short title", "detail": "Description", "stat": "Supporting stat if any"}], 
                            "mvp": {"name": "Player Name", "role": "Role", "reason": "Why needed"},
                            "tacticalRecommendations": ["Specific actionable advice 1", "Advice 2", "Advice 3", "Advice 4"]
                        }
                        return ONLY valid JSON. No markdown formatting.`
                    },
                    {
                        role: "user",
                        content: JSON.stringify(scoutingData)
                    }
                ],
                response_format: { type: "json_object" }
            });

            const responseText = completion.choices[0].message.content || "{}";
            const parsed = JSON.parse(responseText) as AIAnalysisResult;

            // Ensure generatedAt is set
            if (!parsed.generatedAt) {
                parsed.generatedAt = new Date().toISOString();
            }

            return parsed;

        } catch (error) {
            console.error("AI Analysis failed:", error);

            // Return a minimal valid structure on error
            return {
                executiveSummary: "Analysis unavailable due to an error.",
                draftStrategy: {
                    mapPriority: [],
                    comfortPicks: [],
                    respectBans: [],
                    weakness: "Unable to analyze",
                },
                strengths: [],
                weaknesses: [],
                mvp: null,
                tacticalRecommendations: ["Review available data manually."],
                generatedAt: new Date().toISOString(),
            };
        }
    },

    /**
     * Legacy method for markdown output (deprecated, kept for compatibility)
     */
    analyzeTeamData: async (teamData: any): Promise<string> => {
        try {
            console.log("[AI Analyst] generating content with OpenAI...");
            const prompt = `
            You are an expert eSports Analyst and Coach. Analyze the following team data derived from the GRID Data Platform.
            
            **Team**: ${teamData.team?.name} (${teamData.team?.nameShortened})
            
            **Data Provided**:
            - Series Stats (Aggregated)
            - Draft DNA (Map Priority, Ban Tendencies, Pick Priority)
            - Game Stats (Enriched with objectives, economy, damage)
            - Active Roster (with individual player stats)

            **Draft & Map Intelligence**:
            ${JSON.stringify(teamData.draftProfile || {}, null, 2)}

            **Full Statistical Data**:
            ${JSON.stringify(teamData, null, 2)}

            **Your Task**:
            Produce a concise but high-impact report in Markdown format.
            1. **Executive Summary**: One sentence summary of their current form.
            2. **Draft Strategy & Meta**: Analyze their "Draft DNA". Which maps do they favor? Who do they respect-ban? What are their comfort picks?
            3. **Key Strengths**: Identify 2-3 defining strengths based on the stats (e.g., high vision score, strong objective control, high damage output). Cite specific numbers.
            4. **Weaknesses / Areas for Improvement**: Identify 1-2 critical weaknesses (e.g., low gold efficiency, high deaths, poor objective trades).
            5. **MVP Identification**: Identify the highest performing player from the roster based on the provided stats (KDA, damage, etc.) and explain why.
            6. **Tactical Recommendation**: Give one actionable piece of advice for their next match, specifically referencing draft adaptations if relevant.

            Keep the tone professional, analytical, and data-driven.
            `;

            const completion = await openai.chat.completions.create({
                messages: [{ role: "user", content: prompt }],
                model: "gpt-4o",
            });

            return completion.choices[0].message.content || "## Analysis Incomplete\n\nNo content generated.";

        } catch (error) {
            console.error("AI Analysis failed:", error);
            return "## Analysis Unavailable\n\nCould not generate AI insights at this time due to an error.";
        }
    }
};
