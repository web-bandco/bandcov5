/**
 * Contact form (Web3Forms with hCaptcha, src/components/site/ContactForm.astro).
 * No request leaves the test browser: the Web3Forms and hCaptcha hosts are
 * intercepted, and the submit gets a fake Web3Forms answer.
 */
import { expect, test, type Page } from '@playwright/test';

const SUBMIT = 'https://api.web3forms.com/submit';

// Block the hCaptcha script and widget, and answer the submit with `answer`
const intercept = async (page: Page, answer: { success: boolean; message?: string }) => {
  const sent: string[] = [];
  await page.route(/^https:\/\/([^/]*\.)?(web3forms|hcaptcha)\.com\//, (route) => {
    if (route.request().url() === SUBMIT) {
      sent.push(route.request().postData() ?? '');
      return route.fulfill({ json: answer });
    }
    return route.abort();
  });
  return sent;
};

const fill = async (page: Page) => {
  await page.goto('/contact');
  const form = page.locator('[data-contact-form]');
  await form.getByLabel('Your Name').fill('Ada Lovelace');
  await form.getByLabel('Email Address').fill('ada@example.com');
  await form.getByLabel('Subject', { exact: true }).fill('A test');
  await form.getByLabel('Message').fill('Hello from the Playwright suite!');
  return form;
};

// What the hCaptcha widget adds to the form when the visitor passes the check
const passCaptcha = (page: Page) =>
  page.locator('[data-contact-form]').evaluate((form) => {
    const input = Object.assign(document.createElement('input'), { type: 'hidden', name: 'h-captcha-response', value: 'test' });
    form.append(input);
  });

const submit = (page: Page) => page.locator('[data-contact-form]').evaluate((form: HTMLFormElement) => form.requestSubmit());

test.describe('contact form (Web3Forms)', () => {
  test('asks for the security check and sends nothing without it', async ({ page }) => {
    const sent = await intercept(page, { success: true });
    await fill(page);
    await submit(page);
    await expect(page.locator('[data-form-status]')).toContainText('Security check required');
    expect(sent).toHaveLength(0);
  });

  test('sends the fields and shows success', async ({ page }) => {
    const sent = await intercept(page, { success: true });
    const form = await fill(page);
    await passCaptcha(page);
    await submit(page);
    await expect(page.locator('[data-form-status]')).toContainText('Message sent');
    expect(sent).toHaveLength(1);
    for (const value of ['access_key', 'Ada Lovelace', 'ada@example.com', 'A test', 'Hello from the Playwright suite!']) {
      expect(sent[0]).toContain(value);
    }
    await expect(form.getByLabel('Your Name')).toHaveValue('');
  });

  test('shows the Web3Forms error message', async ({ page }) => {
    await intercept(page, { success: false, message: 'Invalid access key' });
    const form = await fill(page);
    await passCaptcha(page);
    await submit(page);
    await expect(page.locator('[data-form-status]')).toContainText('Invalid access key');
    await expect(form.getByLabel('Your Name')).toHaveValue('Ada Lovelace');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the form is set to post straight to Web3Forms', async ({ page }) => {
    await page.goto('/contact');
    const form = page.locator('[data-contact-form]');
    await expect(form).toHaveAttribute('action', SUBMIT);
    await expect(form).toHaveAttribute('method', 'POST');
    await expect(form.locator('input[name="access_key"]')).toHaveCount(1);
  });
});
