import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const root = fileURLToPath(new URL("../", import.meta.url));
export const configuration = parse(
  readFileSync(resolve(root, ".pages.yml"), "utf8"),
);

export function contentEntries(entries = configuration.content) {
  return entries.flatMap((entry) =>
    entry.type === "group" ? contentEntries(entry.items) : [entry],
  );
}

export function checkFields(value, fields, location, errors = []) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push(`${location}: expected an object`);
    return errors;
  }
  for (const definition of fields) {
    const field = definition.component
      ? { ...configuration.components[definition.component], ...definition }
      : definition;
    const key = `${location}.${field.name}`;
    const data = value[field.name];
    if (data == null) {
      if (field.required) errors.push(`${key}: required field is missing`);
      continue;
    }
    if (field.list) {
      if (!Array.isArray(data)) {
        errors.push(`${key}: expected a list`);
        continue;
      }
      if (typeof field.list === "object") {
        if (field.list.min != null && data.length < field.list.min)
          errors.push(`${key}: needs at least ${field.list.min} item(s)`);
        if (field.list.max != null && data.length > field.list.max)
          errors.push(`${key}: too many items`);
      }
      data.forEach((item, index) =>
        checkField(item, field, `${key}[${index}]`, errors),
      );
    } else checkField(data, field, key, errors);
  }
  return errors;
}

function checkField(data, field, key, errors) {
  if (field.type === "object") {
    checkFields(data, field.fields, key, errors);
    return;
  }
  if (field.type === "boolean") {
    if (typeof data !== "boolean")
      errors.push(`${key}: expected true or false`);
    return;
  }
  if (field.type === "number") {
    if (typeof data !== "number" || !Number.isFinite(data))
      errors.push(`${key}: expected a number`);
    else {
      if (field.options?.min != null && data < field.options.min)
        errors.push(`${key}: below minimum`);
      if (field.options?.max != null && data > field.options.max)
        errors.push(`${key}: above maximum`);
    }
    return;
  }
  if (typeof data !== "string") {
    errors.push(`${key}: expected text`);
    return;
  }
  if (field.required && !data.trim()) errors.push(`${key}: cannot be blank`);
  if (field.pattern && !new RegExp(field.pattern.regex).test(data))
    errors.push(`${key}: ${field.pattern.message}`);
  if (field.type === "select") {
    const values = field.options.values.map((item) =>
      typeof item === "string" ? item : item.value,
    );
    if (!values.includes(data)) errors.push(`${key}: select a supported value`);
  }
  if (field.type === "image") {
    if (/^https:\/\//i.test(data)) {
      try {
        new URL(data);
      } catch {
        errors.push(`${key}: invalid image URL`);
      }
    } else {
      const asset = resolve(root, "static", data.replace(/^\//, ""));
      if (
        !data.startsWith("/snapmagic/") ||
        data.includes("..") ||
        !relative(resolve(root, "static"), asset).startsWith("snapmagic/")
      )
        errors.push(
          `${key}: image must be from the Snap Magic media library or an https:// URL`,
        );
      else if (!existsSync(asset))
        errors.push(`${key}: photo does not exist (${data})`);
    }
  }
}

export function checkContent() {
  const errors = [];
  const entries = contentEntries();
  const contents = new Map();
  const names = new Set();
  for (const entry of entries) {
    if (names.has(entry.name))
      errors.push(`Duplicate editor name: ${entry.name}`);
    names.add(entry.name);
    try {
      const value = JSON.parse(readFileSync(resolve(root, entry.path), "utf8"));
      contents.set(entry.path, value);
      checkFields(value, entry.fields, entry.path, errors);
    } catch (error) {
      errors.push(`${entry.path}: ${error.message}`);
    }
  }
  for (const file of readdirSync(resolve(root, "src/content"))) {
    if (file.endsWith(".json") && !contents.has(`src/content/${file}`))
      errors.push(`src/content/${file}: missing CMS configuration`);
  }
  const settings = contents.get("src/content/settings.json");
  if (settings) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email))
      errors.push("Business details: enter a valid contact email");
    if (settings.phone.replace(/\D/g, "").length < 7)
      errors.push("Business details: enter a complete phone number");
  }
  const slugs = new Set();
  for (const service of contents.get("src/content/services.json")?.items ??
    []) {
    if (slugs.has(service.slug))
      errors.push(`Services: duplicate page address ${service.slug}`);
    slugs.add(service.slug);
  }
  return { errors, fileCount: contents.size };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { errors, fileCount } = checkContent();
  if (errors.length) {
    console.error(
      `Content cannot be published:\n${errors.map((error) => `- ${error}`).join("\n")}`,
    );
    process.exitCode = 1;
  } else
    console.log(
      `Checked ${fileCount} editable files, required fields, service addresses, and local media.`,
    );
}
