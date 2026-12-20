import MarkdownIt from "markdown-it";

export default interface IRenderPage {
  page: {
    title: string;
    description: string;
    author?: string;
    header?: string;
    footer?: string;
  },
  md: MarkdownIt
}