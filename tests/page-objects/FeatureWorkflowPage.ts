import { expect, type Page } from '@playwright/test';
import { AvailabilityPage } from './AvailabilityPage';
import { featureName } from '../fixtures/content';

export class FeatureWorkflowPage {
  constructor(private readonly page: Page) {}

  async submitSuggestion(name: string, comments: string) {
    await new AvailabilityPage(this.page).checkPage('/suggest', 'Suggest a Feature');
    const form = this.page.locator('main form');
    await expect(form.locator('input[name="name"]'), '[suggestion] Name input missing.').toBeEditable();
    await form.locator('input[name="name"]').fill(name);
    const commentsInput = form.locator('[name="comments"]');
    await expect(commentsInput, '[suggestion] Comments field is missing or not editable. Check the current SuggestFeatureForm field name.').toBeEditable();
    await commentsInput.fill(comments);
    const type = form.locator('select[name="type"]');
    await expect(type, '[suggestion] Feature type selector is missing or disabled.').toBeEnabled();
    await type.selectOption('RAMP');
    await expect(form.locator('.leaflet-container'), '[suggestion] Location picker not initialized.').toBeVisible();
    const submit = form.getByRole('button', { name: 'Submit', exact: true });
    await expect(submit, '[suggestion] Submit button is missing or disabled.').toBeEnabled();
    await submit.click();
    try {
      await expect(this.page, '[suggestion] Valid submission should redirect to /listFeature after saving. Check validation and the suggestion server action.').toHaveURL(/\/listFeature\/?(?:[?#].*)?$/);
    } catch (error) {
      const feedback = await form.locator('.invalid-feedback:visible, [role="alert"]:visible').allTextContents();
      const popup = await this.page.locator('.swal-modal:visible').allTextContents();
      console.error('[suggestion] Submission diagnostics:', {
        currentPath: new URL(this.page.url()).pathname,
        validationMessages: feedback.map(message => message.trim()).filter(Boolean),
        popupMessages: popup.map(message => message.trim()).filter(Boolean),
      });
      throw error;
    }
  }

  async openSeededFeatureOnMap() {
    await new AvailabilityPage(this.page).checkPage('/map', 'Campus Map');
    await expect(this.page.locator('.leaflet-container'), '[review] Leaflet did not initialize.').toBeVisible();
    await this.page.getByRole('searchbox', { name: 'Search campus' }).fill(featureName);
    await expect(this.page.locator('.map-filter-empty'), '[review] Searching the seeded elevator should leave exactly one feature. Check fixture, map query and search filter.').toHaveText(/^1 of \d+ feature matches your filters$/);
    const marker = this.page.locator('.leaflet-marker-pane .custom-map-marker');
    await expect(marker, '[review] Expected one visible marker for the filtered seeded feature. Check seed coordinates and clustering.').toHaveCount(1);
    await marker.click();
    await expect(this.page.getByRole('heading', { name: featureName, exact: true }), '[review] Clicking the marker did not open the feature sidebar.').toBeVisible();
    await this.page.getByRole('tab', { name: 'Reviews', exact: true }).click();
    await this.page.getByRole('button', { name: 'Add Review', exact: true }).click();
    await expect(this.page.locator('.modal[role="dialog"]').getByRole('heading', { name: 'Add a Review', exact: true }), '[review] New test user should see the add-review form, not a login or existing-review prompt.').toBeVisible();
  }

  async submitReview(text: string) {
    const dialog = this.page.locator('.modal[role="dialog"]');
    await expect(dialog.getByRole('heading', { name: 'Add a Review', exact: true }), '[review] Add-review form is missing.').toBeVisible();
    await expect(dialog.getByPlaceholder('Please share your experience'), '[review] Review text field is missing or disabled.').toBeEditable();
    await dialog.getByPlaceholder('Please share your experience').fill(text);
    await dialog.getByRole('button', { name: 'Submit Review', exact: true }).click();
    await expect(this.page.locator('.swal-modal').getByText('Your item has been added', { exact: true }), '[review] Valid text-only review did not display its success message. Check server action, score calculation and review persistence.').toBeVisible();
    await expect(dialog, '[review] Add-review dialog did not close after submission.').toBeHidden();
    await expect(this.page.locator('.swal-overlay--show-modal'), '[review] Success popup did not dismiss.').toHaveCount(0);
  }

  async editReview(oldText: string, newText: string) {
    await new AvailabilityPage(this.page).checkPage('/listUserReview', 'Your Reviews');
    const card = this.page.locator('.rma-card').filter({ hasText: oldText });
    await expect(card, '[review] Submitted review missing or duplicated on Your Reviews.').toHaveCount(1);
    await card.getByRole('button', { name: 'Edit Review', exact: true }).click();
    const dialog = this.page.locator('.modal[role="dialog"]');
    await expect(dialog.getByRole('heading', { name: 'Edit Review', exact: true }), '[review] Edit form did not open.').toBeVisible();
    await expect(dialog.getByPlaceholder('Please share your experience'), '[review] Edit form did not load existing review text.').toHaveValue(oldText);
    await dialog.getByPlaceholder('Please share your experience').fill(newText);
    await dialog.getByRole('button', { name: 'Save Changes', exact: true }).click();
    await expect(this.page.locator('.swal-modal').getByText('Your review has been updated', { exact: true }), '[review] Edited review did not display success. Check validation, ownership and storage placeholder configuration.').toBeVisible();
    await expect(dialog, '[review] Edit-review dialog did not close.').toBeHidden();
    await expect(this.page.locator('.swal-overlay--show-modal'), '[review] Edit success popup did not dismiss.').toHaveCount(0);
    await expect(this.page.getByText(newText, { exact: true }), '[review] Your Reviews did not render the edited text.').toBeVisible();
    await this.page.reload();
    await expect(this.page.getByText(newText, { exact: true }), '[review] Edited review was not persisted across reload.').toBeVisible();
  }
}
