import { expect, Locator, Page } from "@playwright/test";

export class LoginPage {
  private readonly page: Page;

  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Fallbacks: label -> placeholder -> input name
    this.usernameInput =
      page.getByLabel(/email|user(name)?/i).or(page.getByPlaceholder(/email|user(name)?/i)).or(page.locator('input[name="username"], input[name="email"], input[type="text"]'));

    this.passwordInput =
      page.getByLabel(/password/i).or(page.getByPlaceholder(/password/i)).or(page.locator('input[name="password"], input[type="password"]'));

    this.submitButton =
      page.getByRole("button", { name: /sign in|log in|login/i }).or(page.locator('button[type="submit"]'));
  }

  async goto(baseUrl: string) {
    await this.page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async assertLoggedIn() {
    // Generic post-login sanity check (adjust if the UI has a known heading)
    // We just ensure the login button is gone OR some app text exists.
    await expect(this.submitButton).toBeHidden({ timeout: 10_000 });
  }
}