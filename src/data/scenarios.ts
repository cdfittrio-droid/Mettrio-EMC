import raw from './scenarios.json';

export interface ScenarioChoice {
  label: string;
  correct: boolean;
  feedback: string;
}

export interface ScenarioStep {
  id: string;
  narrative: string;
  choices: ScenarioChoice[];
}

export interface Scenario {
  id: string;
  title: string;
  scope: string;
  protocolId?: string;
  presentation: string;
  steps: ScenarioStep[];
  advancedCase?: boolean;
  yearLevel?: number;
}

export const SCENARIOS = raw as unknown as Scenario[];

export function findScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
