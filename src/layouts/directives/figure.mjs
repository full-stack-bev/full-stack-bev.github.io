import { visit } from "unist-util-visit";
import { u } from "unist-builder";

/**
 * Turns :::figure container directives into <figure> elements, annotating the mdast for remark-rehype.
 * The label becomes the <figcaption>, the paragraph holding the image stays as is,
 * and everything else is tucked into a <details>, summarised by the summaryAs attribute.
 */
export default function figurePlugin() {
  /**
   * @param {import('mdast').Root} tree
   * @param {import('vfile').VFile} file
   */
  return function (tree, file) {
    visit(tree, "containerDirective", (figure) => {
      if (figure.name !== "figure") {
        return;
      }
      const label = figure.children[0];
      const image = figure.children.find(
        (node) => node.type === "paragraph" && node.children.some((child) => child.type === "image"),
      );
      if (!image) {
        file.fail("A figure needs an image", figure);
      }

      const content = figure.children.filter((el) => el !== label && el !== image);
      if (!label.data) {
        label.data = {};
      }
      label.data.hName = "summary";
      figure.children;
      if (!figure.data) {
        figure.data = {};
      }
      figure.data.hName = "figure";

      figure.children = [
        u("containerDirective", {
          name: "figcaption",
          data: { hName: "figcaption" },
          children: [
            u("containerDirective", {
              name: "details",
              data: { hName: "details" },
              children: [
                // The summary
                label,
                // The extended content
                u("containerDirective", {
                  name: "div",
                  data: { hName: "div" },
                  children: content,
                }),
              ],
            }),
          ],
        }),
        image,
      ];
      /*
      figure.children = [
        label,
        image,
        u("containerDirective", {
          name: "details",
          data: {
            hName: "details",
          },
          children: [
            // The summary
            u("paragraph", {
              data: {
                hName: "summary",
              },
              children: [u("text", figure.attributes?.["summaryAs"] || "Image content")],
            }),
            // The extended content
            u("containerDirective", {
              name: "div",
              data: { hName: "div" },
              children: content,
            }),
          ],
        }),
      ];
      */
    });
  };
}
