import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { transformSync } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { checkContent, checkFields, contentEntries } from "./check-content.mjs";
import { mediaUrl } from "../src/lib/media.mjs";

const pricing = JSON.parse(
  readFileSync(new URL("../src/content/packages.json", import.meta.url)),
);
const pricingFields = contentEntries().find(
  (entry) => entry.name === "packages",
).fields;
const temporaryDirectory = mkdtempSync(
  fileURLToPath(new URL("../node_modules/.pricing-test-", import.meta.url)),
);
after(() => rmSync(temporaryDirectory, { recursive: true, force: true }));
const componentPath = join(temporaryDirectory, "PricingSection.mjs");
writeFileSync(
  componentPath,
  transformSync(
    readFileSync(
      new URL("../src/components/PricingSection.tsx", import.meta.url),
      "utf8",
    ),
    { loader: "tsx", jsx: "automatic", format: "esm", target: "es2020" },
  ).code,
);
const { PricingSection } = await import(pathToFileURL(componentPath).href);
const renderPricing = (content) =>
  renderToStaticMarkup(
    createElement(
      StaticRouter,
      { basename: "/client-5", location: "/client-5/" },
      createElement(PricingSection, {
        content,
        orderUrl: "https://example.com/order",
        logoUrl: "/client-5/snapmagic/logo-dark.jpg",
      }),
    ),
  );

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

test("all square-footage tiers and optional-service prices render without a reveal control", () => {
  const html = renderPricing(pricing);
  for (const tier of pricing.items) {
    assert.ok(html.includes(tier.name));
    assert.ok(html.includes(tier.price));
    if (tier.photoCount) assert.ok(html.includes(tier.photoCount));
    for (const row of tier.optionalServices) {
      assert.ok(html.includes(row.name));
      assert.ok(html.includes(row.price));
    }
  }
  assert.ok(html.includes('href="https://example.com/order"'));
  assert.ok(html.includes('href="/client-5/contact"'));
  assert.ok(html.includes('class="pricing-card is-featured"'));
  assert.equal(html.includes("pricing-toggle"), false);
});

test("CMS edits add, reorder and hide tiers, change add-on prices and accept blank quote details", () => {
  const data = structuredClone(pricing);
  data.items[0].published = false;
  const added = {
    ...structuredClone(data.items[1]),
    name: "New size tier",
    price: "$555",
    optionalServices: [{ name: "New optional service", price: "$88" }],
  };
  delete added.photoCount;
  delete added.description;
  data.items.unshift(added);
  assert.deepEqual(checkFields(data, pricingFields, "pricing"), []);
  const html = renderPricing(data);
  assert.ok(html.includes("New size tier"));
  assert.ok(html.includes("$555"));
  assert.ok(html.includes("New optional service"));
  assert.ok(html.includes("$88"));
  assert.equal(html.includes("Up to 2,000"), false);
  assert.ok(html.indexOf("New size tier") < html.indexOf("2,001-2,500"));
});

test("incomplete service-price rows and invalid button destinations block publication", () => {
  const data = structuredClone(pricing);
  data.items[0].optionalServices.push({ name: "Unpriced service", price: "" });
  data.items[0].buttonAction = "html";
  const errors = checkFields(data, pricingFields, "pricing");
  assert.ok(errors.some((error) => error.includes("optionalServices")));
  assert.ok(errors.some((error) => error.includes("buttonAction")));
});
