import { Page, Locator, TestInfo, test } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { BoardPage } from "../pages/BoardPage";

export type Scenario = {
  id: string;
  app: string;
  task: string;
  column: string;
  tags: string[];
};

export class KanbanSteps {
  private readonly page: Page;
  private readonly loginPage: LoginPage;
  private readonly boardPage: BoardPage;

  constructor(page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(page);
    this.boardPage = new BoardPage(page);
  }

  // ---------------------------
  // Helper: Highlight a locator with a green rectangle
  // ---------------------------
  private async highlight(locator: Locator) {
    // Make sure it's there
    await locator.scrollIntoViewIfNeeded();

    // Add outline to the first matched element
    await locator.first().evaluate((el: HTMLElement) => {
      (el as any).__pw_prev_outline = el.style.outline;
      (el as any).__pw_prev_outline_offset = (el.style as any).outlineOffset;

      el.style.outline = "4px solid #00ff00";
      (el.style as any).outlineOffset = "4px";
    });
  }

  private async unhighlight(locator: Locator) {
    await locator.first().evaluate((el: HTMLElement) => {
      const prev = (el as any).__pw_prev_outline;
      const prevOffset = (el as any).__pw_prev_outline_offset;

      el.style.outline = prev ?? "";
      (el.style as any).outlineOffset = prevOffset ?? "";
    });
  }

  private async attachScreenshot(testInfo: TestInfo, name: string) {
    const buffer = await this.page.screenshot({ fullPage: true });
    await testInfo.attach(name, { body: buffer, contentType: "image/png" });
  }

  // ---------------------------
  // GIVEN
  // ---------------------------
  async Given_I_am_logged_in(
    baseUrl: string,
    username: string,
    password: string,
    testInfo?: TestInfo
  ) {
    await test.step("GIVEN user logs in", async () => {
      await this.loginPage.goto(baseUrl);
      await this.loginPage.login(username, password);
      await this.loginPage.assertLoggedIn();

      if (testInfo) {
        await this.attachScreenshot(testInfo, "PASS - Logged in");
      }
    });
  }

  // ---------------------------
  // WHEN
  // ---------------------------
  async When_I_open_the_board(appName: string, testInfo?: TestInfo) {
    await test.step(`WHEN user opens board "${appName}"`, async () => {
      await this.boardPage.openAppBoard(appName);

      if (testInfo) {
        await this.attachScreenshot(testInfo, `PASS - Opened board - ${appName}`);
      }
    });
  }

  // ---------------------------
  // THEN
  // ---------------------------
  async Then_I_should_see_task_in_column_with_tags(
    task: string,
    column: string,
    tags: string[],
    testInfo?: TestInfo
  ) {
    await test.step(
      `THEN "${task}" is in "${column}" with tags [${tags.join(", ")}]`,
      async () => {
        // Validate column + tags using existing page object assertions
        await this.boardPage.assertCardInColumn(column, task);
        await this.boardPage.assertCardHasTags(column, task, tags);

        // Now highlight the card and attach a screenshot as proof of PASS
        if (testInfo) {
          const cardLocator = this.boardPage.card(column, task);

          await this.highlight(cardLocator);
          await this.attachScreenshot(
            testInfo,
            `PASS - ${column} - ${task} - highlighted`
          );
          await this.unhighlight(cardLocator);
        }
      }
    );
  }

  // Convenience: run a full scenario row
  async RunScenario(s: Scenario, testInfo?: TestInfo) {
    await this.When_I_open_the_board(s.app, testInfo);
    await this.Then_I_should_see_task_in_column_with_tags(
      s.task,
      s.column,
      s.tags,
      testInfo
    );
  }
}