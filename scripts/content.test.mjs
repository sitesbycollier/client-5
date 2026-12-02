import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkContent, checkFields, contentEntries } from "./check-content.mjs";
import { mediaUrl } from "../src/lib/media.mjs";

test("every editable file passes the publishing checks", () => {
  assert.deepEqual(checkContent().errors, []);
});
test("image paths work at a project URL and a custom-domain root", () => {
  assert.equal(
    mediaUrl("/snapmagic/logo-light.jpg", "/client-5/"),
    "/client-5/snapmagic/logo-light.jpg",
  );
  assert.equal(
    mediaUrl("/snapmagic/new-upload.jpg", "/"),
    "/snapmagic/new-upload.jpg",
  );
  assert.equal(
    mediaUrl("https://example.com/photo.jpg", "/client-5/"),
    "https://example.com/photo.jpg",
  );
});
test("empty slideshow, deleted images and incomplete service pages block publishing", () => {
  const slideshow = contentEntries().find((item) => item.name === "slideshow");
  assert.ok(checkFields({ images: [] }, slideshow.fields, "slideshow").length);
  assert.ok(
    checkFields(
      { images: [{ src: "/snapmagic/missing.jpg", alt: "A home" }] },
      slideshow.fields,
      "slideshow",
    ).length,
  );
  const service = contentEntries().find((item) => item.name === "services");
  assert.ok(
    checkFields(
      { items: [{ title: "New service", slug: "../unsafe" }] },
      service.fields,
      "services",
    ).length,
  );
});
test("a complete new service is editable without changing React", () => {
  const entry = contentEntries().find((item) => item.name === "services");
  const data = JSON.parse(
    readFileSync(new URL("../src/content/services.json", import.meta.url)),
  );
  data.items.push({
    ...data.items[0],
    title: "Floor plans",
    slug: "floor-plans",
  });
  assert.deepEqual(checkFields(data, entry.fields, "services"), []);
});
