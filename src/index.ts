import {
  Document,
  Processor,
  Segment,
  Element,
  Root,
  SegmentRef,
  element,
  id,
  root,
  segment,
  text,
  visitParents,
} from "@segmsh/core";
import eol from "eol";

export default class TxtProcessor implements Processor {
  parse(res: string): Document {
    const children: Root["children"] = eol
      .lf(res)
      .split("\n")
      .reduce((accum: Root["children"], paragraph: string) => {
        if (paragraph.trim()) {
          accum.push(element("p", paragraph));
        } else {
          accum.push(text());
        }

        return accum;
      }, []);

    const tree: Root = root(children);
    const segments: Segment[] = [];

    const setSegment = (node: Element) => {
      const content = node.children[0];
      if (content.type !== "text") return;
      const segId = id({ text: content.value });

      segments.push({ id: segId, text: content.value });
      node.children = [segment(segId)];
    };

    visitParents(
      tree,
      "element",
      (node: Element) => {
        if (node.tagName !== "p") return;

        const textNode = node.children[0];

        if (textNode?.type === "text" && textNode.value.trim()) {
          setSegment(node);
        }
      },
    );

    return { tree, segments };
  }

  stringify(document: Document): string {
    const segmentsMap: Record<string, Segment> = {};

    document.segments.forEach((currentSegment) => {
      segmentsMap[currentSegment.id] = currentSegment;
    });

    visitParents(
      document.tree,
      (node) => node.type === "segment",
      (node, parents) => {
        const currentNode = node as SegmentRef;
        const currentParent = parents[parents.length - 1] as Element;
        const currentSegment = segmentsMap[currentNode.id];

        if (currentSegment) {
          currentParent.children = [text(currentSegment.text)];
        }
      },
    );

    return document.tree.children
      .map((child) => {
        if (child.type === "element") {
          const currentElement = child as Element;
          const content = currentElement.children[0];

          return content?.type === "text" ? content.value : "";
        }

        if (child.type === "text") {
          return child.value;
        }

        return "";
      })
      .join("\n");
  }
}
