import { DateTime } from "luxon";
import IRenderPage from "./abstract-page";

export interface IRenderDefaultArticle extends IRenderPage {
  article: {
    title: string;
    description: string;
    publishedAt: DateTime;
    authors: Array<{
      name: string;
      address: URL;
    }>;
    tags: string[],
    body: string;
  };
  navbar: {
    articles: Array<{
      title: string;
      address: URL;
    }>
  } 
}