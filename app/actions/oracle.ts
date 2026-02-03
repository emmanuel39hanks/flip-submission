"use server";

import { OracleService, OracleScenario } from "../lib/oracle-service";

export async function predictOutcomeAction(scenario: OracleScenario) {
    try {
        const prediction = await OracleService.predictOutcome(scenario);
        return prediction;
    } catch (error) {
        console.error("Oracle Prediction Error:", error);
        throw new Error("Failed to generate prediction");
    }
}

export async function getScenariosAction(teamId?: string) {
    return OracleService.getDemoScenarios(teamId);
}
