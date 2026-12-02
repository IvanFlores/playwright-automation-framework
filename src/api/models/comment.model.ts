export interface Comment {
  id: number;
  /** GAD stores what the client sent: a number from the API, a string from the article page (TC10). */
  article_id: number | string;
  user_id: number;
  body: string;
  date: string;
}

export interface CreateCommentPayload {
  article_id: number;
  body: string;
  date: string;
}
