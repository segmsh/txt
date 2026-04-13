import { assert, describe, it } from "vitest";
import eol from "eol";
import fs from "fs";
import path from "path";
import TxtProcessor from "../src";

const processor = new TxtProcessor();

function processAndCompare(filename: string) {
  const input = fs.readFileSync(path.join("test", "fixtures", filename), {
    encoding: "utf-8",
  });

  const document = processor.parse(input);
  const parsedDocumentJson = JSON.stringify(document);
  const stringifiedDocument = processor.stringify(document);
  const roundTrippedDocument = processor.parse(stringifiedDocument);
  const roundTrippedDocumentJson = JSON.stringify(roundTrippedDocument);

  assert.equal(roundTrippedDocumentJson, parsedDocumentJson);
}

function processAndCompareRoundtrip(filename: string) {
  const input = eol.lf(
    fs.readFileSync(path.join("test", "fixtures", filename), {
      encoding: "utf-8",
    }),
  );

  const document = processor.parse(input);
  const output = eol.lf(processor.stringify(document));

  assert.equal(output, input);
}

describe("TxtProcessorTest", function () {
  const fixtures = ["paragraphs.txt", "empty.txt", "multiline.txt"];

  fixtures.forEach((filename) => {
    it(`should process ${filename} correctly`, function () {
      processAndCompare(filename);
    });
  });

  fixtures.forEach((filename) => {
    it(`should roundtrip ${filename} exactly`, function () {
      processAndCompareRoundtrip(filename);
    });
  });
});
