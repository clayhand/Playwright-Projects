import { expect, Page, Locator } from "@playwright/test";

export class BoardPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ---------------------------
  // Navigate to board
  // ---------------------------
  async openAppBoard(appName: string) {
    const projectCard = this.page.getByRole("button", {
      name: new RegExp(`^${this.escape(appName)}`, "i"),
    });

    await expect(projectCard.first()).toBeVisible({ timeout: 10000 });
    await projectCard.first().click();

    // Confirm we are on the correct board
    const boardHeader = this.page
      .getByRole("banner")
      .getByRole("heading", { name: new RegExp(`^${this.escape(appName)}$`, "i") });

    await expect(boardHeader).toBeVisible({ timeout: 10000 });
  }

  // ---------------------------
  // Locate column (scoped and safer)
  // ---------------------------
  column(columnName: string): Locator {
    // Column containers in this demo appear to be inside the main page content.
    // We anchor under <main> when possible to avoid accidentally matching huge wrappers.
    const root = this.page.locator("main").first();

    const col = root.locator(
      `:is(section,div,article):has(:is(h1,h2,h3,h4,[role="heading"]):has-text("${columnName}"))`
    );

    return col.first();
  }

  // ---------------------------
  // Locate card inside a column
  // ---------------------------
  card(columnName: string, cardTitle: string): Locator {
    const col = this.column(columnName);

    // Within the column, find the first element that contains the card title.
    // Using role/button is OK if cards are clickable; otherwise div/article works.
    return col.locator(`:is(article,div,li,button,[role="button"]):has-text("${cardTitle}")`).first();
  }

  // ---------------------------
  // Validate card is in the expected column
  // ---------------------------
  async assertCardInColumn(columnName: string, cardTitle: string) {
    const card = this.card(columnName, cardTitle);
    await expect(card).toBeVisible({ timeout: 10000 });

    // Extra validation: the card must actually be contained by the column container.
    // (This sounds obvious, but it catches cases where locators accidentally "float" to page-level.)
    const col = this.column(columnName);
    await expect(col).toContainText(cardTitle);
  }

  // ---------------------------
  // Validate tags are present on the card
  // (Contains expected tags)
  // ---------------------------
  async assertCardHasTags(columnName: string, cardTitle: string, tags: string[]) {
    const card = this.card(columnName, cardTitle);
    await expect(card).toBeVisible({ timeout: 10000 });

    for (const tag of tags) {
      // Most reliable for this app: tag text appears inside the card as a "pill"
      const tagLocator = card.locator(`:text-is("${tag}")`).first();

      await expect(
        tagLocator,
        `Expected tag "${tag}" on card "${cardTitle}" in column "${columnName}".`
      ).toBeVisible({ timeout: 10000 });
    }
  }

  // ---------------------------
  // Escape helper
  // ---------------------------
  private escape(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
}