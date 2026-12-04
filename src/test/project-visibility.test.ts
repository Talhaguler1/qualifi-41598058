import { describe, expect, it } from "vitest";
import { labProject, LISTED_LAB_PROJECTS, projectSitemapXml, sitemapIndexXml } from "../lib/projeler";

describe("unlisted project visibility", () => {
  it("keeps Özsanal available for direct lookup but excludes it from discovery", () => {
    expect(labProject("ozsanal-case001").slug).toBe("ozsanal-case001");
    expect(LISTED_LAB_PROJECTS.map((p) => p.slug)).not.toContain("ozsanal-case001");
    expect(LISTED_LAB_PROJECTS.map((p) => p.slug)).toContain("spotra");
  });

  it("does not advertise Özsanal in either sitemap", () => {
    expect(sitemapIndexXml("https://qualifilab.com")).not.toContain("ozsanal-case001");
    expect(projectSitemapXml("https://qualifilab.com", "ozsanal-case001")).not.toContain("<url>");
    expect(projectSitemapXml("https://qualifilab.com", "spotra")).toContain("/projeler/spotra");
  });
});