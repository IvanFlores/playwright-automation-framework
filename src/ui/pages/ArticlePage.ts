import { CommentsEndpoints } from '@api/endpoints/comments.endpoints';
import { Comment } from '@api/models/comment.model';
import { BasePage } from '@pages/BasePage';

/** Single article view of GAD, served at `/article.html?id=<id>`. */
export class ArticlePage extends BasePage {
  get title() {
    return this.page.getByTestId('article-title');
  }

  get body() {
    return this.page.getByTestId('article-body');
  }

  get author() {
    return this.page.getByTestId('user-name');
  }

  /** Alert shown after a create / update / delete (e.g. "Comment was created"). */
  get alert() {
    return this.page.getByTestId('alert-popup');
  }

  /** Signed-in only: the "Add Comment" button above the comments (rendered disabled, then enabled). */
  get addCommentButton() {
    // locator: GAD renders two "Add Comment" buttons for a signed-in user (header menu and page), with
    // no test id; scoping the role to the page's quick-menu container keeps the one above the comments.
    return this.page
      .locator('#containerCommentsQuickMenu')
      .getByRole('button', { name: 'Add Comment' });
  }

  /** Heading of the "Add New Comment" panel; hidden (not in the accessibility tree) while closed. */
  get newCommentHeading() {
    return this.page.getByRole('heading', { name: 'Add New Comment' });
  }

  /** Comment field of the "Add New Comment" panel. */
  get commentInput() {
    // locator: the "Comment:" <label> is not associated with the textarea (no accessible name, so
    // getByLabel finds nothing — markup request, ADR-005); it is the only textbox of the panel.
    return this.newCommentPanel.getByRole('textbox');
  }

  /** Save button of the "Add New Comment" panel. */
  get saveCommentButton() {
    return this.newCommentPanel.getByRole('button', { name: 'Save' });
  }

  /** Opens the "Add New Comment" panel from the button above the comments. */
  async openNewCommentPanel(): Promise<void> {
    await this.addCommentButton.click();
  }

  async typeComment(body: string): Promise<void> {
    await this.commentInput.fill(body);
  }

  /**
   * Clicks Save and resolves with GAD's answer to the `POST /api/comments` the click sends: the
   * HTTP status and the created comment (its `id` identifies the comment card and the cleanup).
   */
  async saveComment(): Promise<{ status: number; comment: Comment }> {
    const created = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        new URL(response.url()).pathname === CommentsEndpoints.base,
    );
    await this.saveCommentButton.click();
    const response = await created;
    return { status: response.status(), comment: (await response.json()) as Comment };
  }

  /** Reloads the article: GAD refreshes the comment list before the save completes (TC10 risk). */
  async reload(): Promise<void> {
    await this.page.reload();
  }

  /** Text of comment `commentId`: the value next to the "comment:" label of its card. */
  commentBody(commentId: number) {
    return this.commentField(commentId, 'comment:');
  }

  /** Author link of comment `commentId`: the link next to the "author:" label of its card. */
  commentAuthor(commentId: number) {
    return this.commentField(commentId, 'author:').getByRole('link');
  }

  /** Comment card containing the "See More..." link of comment `commentId`. */
  commentCard(commentId: number) {
    // locator: GAD comment cards have no role, label or data-testid (markup request, ADR-005);
    // `gotoComment<id>` is built from the id of the comment the test created, so it is deterministic.
    return this.page
      .locator('.comment-container')
      .filter({ has: this.page.locator(`#gotoComment${commentId}`) });
  }

  /** The "Add New Comment" panel (static section of `/article.html`). */
  private get newCommentPanel() {
    // locator: the panel is a <section> with no role, name or test id (markup request, ADR-005).
    return this.page.locator('.add-new-panel');
  }

  /** Value cell next to a `<label>` of the comment card (GAD renders `label + span` pairs). */
  private commentField(commentId: number, label: string) {
    // locator: no role or test id on the label/value pair; adjacent sibling of an exact label text.
    return this.commentCard(commentId).locator(`label:text-is("${label}") + span`);
  }
}
