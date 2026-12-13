import { rm } from "node:fs/promises";
// Only generated directories within this checkout, independent of the caller's cwd.
for (const directory of ["dist", ".astro"]) {
  await rm(new URL("../" + directory, import.meta.url), {
    recursive: true,
    force: true,
  });
}
