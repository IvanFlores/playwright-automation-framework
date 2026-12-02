import { CreateCommentPayload } from '@api/models/comment.model';
import { Env } from '@config/Env';
import { gadPastDate, uniqueSuffix } from '@data/factory.data';

/** Test data for the comments of the GAD article page (`/article.html`). */
export const commentsData = {
  /** HTTP status GAD answers to `POST /api/comments` when the comment is created. */
  createdStatus: 201,
  /** Alert shown after the "Add New Comment" panel is saved and GAD answers 201. */
  createdMessage: 'Comment was created',
} as const;

/** Comment for `articleId`, with a unique, prefixed body so the UI assertion can only match it. */
export const buildComment = (
  articleId: number,
  parallelIndex: number,
  overrides: Partial<CreateCommentPayload> = {},
): CreateCommentPayload => ({
  article_id: articleId,
  body: `${Env.testDataPrefix}comment ${uniqueSuffix(parallelIndex)}`,
  date: gadPastDate(),
  ...overrides,
});
