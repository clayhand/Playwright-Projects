import { test } from "@playwright/test";
import { KanbanSteps, Scenario } from "../steps/KanbanSteps";
import config from "../data/config.json";
import scenarios from "../data/scenarios.json";

test.describe("Kanban Demo - Data Driven Suite", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    const steps = new KanbanSteps(page);

    await steps.Given_I_am_logged_in(
      config.baseUrl,
      config.credentials.username,
      config.credentials.password,
      testInfo
    );
  });

  for (const s of scenarios as Scenario[]) {
    test(`${s.id} - ${s.app} - "${s.task}" in "${s.column}"`, async ({ page }, testInfo) => {
      testInfo.annotations.push({ type: "scenario", description: JSON.stringify(s) });

      const steps = new KanbanSteps(page);
      await steps.RunScenario(s, testInfo);
    });
  }
});