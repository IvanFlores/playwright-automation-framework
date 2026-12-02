import { test, expect } from '@fixtures';
import { buildComment, commentsData } from '@data/comments.data';
import { fullName } from '@data/users.data';

/**
 * Specification: docs/test-cases/gad/comments-test-cases.md (TC10) — preconditions, data, cleanup.
 * Traceability: GAD-COM-ADD [DERIVED] · AC1 (steps 1–2) · AC2 (steps 3–5).
 * `cleanComments` records the comment the Save click creates and deletes it after the test,
 * before `createdArticle` deletes the article.
 */
test.describe('Comments', () => {
  test(
    'TC10: adds a comment to an article through the UI',
    { tag: ['@regression', '@mutates-data'] },
    async ({ workerUser, createdArticle, cleanComments, signedInArticlePage }, testInfo) => {
      void cleanComments; // postcondition only: deletes the comment created by the Save click
      const articlePage = signedInArticlePage;
      const commentBody = buildComment(createdArticle.id, testInfo.parallelIndex).body;
      testInfo.annotations.push(
        { type: 'userId', description: String(workerUser.id) },
        { type: 'articleId', description: String(createdArticle.id) },
      );

      await test.step('1. Open the article: "Add Comment" is enabled for the signed-in user', async () => {
        await expect(articlePage.title).toHaveText(createdArticle.title);
        await expect(articlePage.addCommentButton).toBeEnabled();
      });

      await test.step('2. Click "Add Comment": the empty "Add New Comment" panel opens', async () => {
        await articlePage.openNewCommentPanel();
        await expect(articlePage.newCommentHeading).toBeVisible();
        await expect(articlePage.commentInput).toHaveValue('');
      });

      await test.step('3. Type the comment', async () => {
        await articlePage.typeComment(commentBody);
        await expect(articlePage.commentInput).toHaveValue(commentBody);
      });

      const comment =
        await test.step('4. Save: GAD creates the comment and confirms it', async () => {
          const saved = await articlePage.saveComment();
          expect(saved.status, `POST /api/comments should create "${commentBody}"`).toBe(
            commentsData.createdStatus,
          );
          testInfo.annotations.push({ type: 'commentId', description: String(saved.comment.id) });
          expect(saved.comment.body).toBe(commentBody);
          // The page sends the id it reads from its URL, so GAD stores it as a string (run-first.txt).
          expect(saved.comment.article_id).toBe(String(createdArticle.id));
          await expect(articlePage.alert).toHaveText(commentsData.createdMessage);
          return saved.comment;
        });

      await test.step('5. Reload: the comment is listed with its text and author', async () => {
        await articlePage.reload();
        await expect(articlePage.commentBody(comment.id)).toHaveText(commentBody);
        await expect(articlePage.commentAuthor(comment.id)).toHaveText(fullName(workerUser));
      });
    },
  );
});
