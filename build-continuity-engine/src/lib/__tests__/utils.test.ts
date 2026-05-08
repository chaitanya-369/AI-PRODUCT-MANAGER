import { cn } from "../utils";

describe("cn utility function", () => {
  it("merges basic string classes", () => {
    expect(cn("class1", "class2")).toBe("class1 class2");
  });

  it("handles conditional classes with objects", () => {
    expect(cn("base-class", { "active-class": true, "inactive-class": false })).toBe("base-class active-class");
  });

  it("handles arrays of classes", () => {
    expect(cn(["class1", "class2"], "class3")).toBe("class1 class2 class3");
  });

  it("ignores falsey values", () => {
    expect(cn("class1", null, undefined, false, 0, "", "class2")).toBe("class1 class2");
  });

  it("resolves tailwind class conflicts correctly", () => {
    // p-4 overrides px-2 py-1
    expect(cn("px-2 py-1", "p-4")).toBe("p-4");
    // text-red-500 overrides text-white
    expect(cn("text-white bg-blue-500", "text-red-500")).toBe("bg-blue-500 text-red-500");
  });

  it("handles complex mixed inputs", () => {
    expect(cn(
      "base-class",
      ["array-class", null],
      { "conditional-true": true, "conditional-false": false },
      "conflict-base-p p-2",
      "p-4" // should override p-2
    )).toBe("base-class array-class conditional-true conflict-base-p p-4");
  });
});
