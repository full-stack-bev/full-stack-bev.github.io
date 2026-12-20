import MarkdownIt from "markdown-it";

export default interface IRenderPage {
  page: {
    title: string;
    description: string;
    author?: string;
    address: string;

    language: string;
    /** Big disclaimer in the header */
    header?: string;
    /** Big disclaimer in the footer */
    footer?: string;
  },
  md: MarkdownIt
}