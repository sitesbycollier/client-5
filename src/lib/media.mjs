/** Resolve CMS paths under either a project Pages URL or a custom domain.
 * @param {string} path
 * @param {string} base
 */
export function mediaUrl(path, base = "/") {
  if (/^https:\/\//i.test(path)) return path;
  return `${base.replace(/\/$/, "")}/${path.replace(/^\/+/, "")}`;
}
