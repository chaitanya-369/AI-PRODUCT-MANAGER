import { cn } from "./utils";

describe("cn utility function", () => {
  it("should merge basic strings", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("should handle conditional classes", () => {
    expect(cn("a", { b: true, c: false })).toBe("a b");
  });

  it("should handle arrays of classes", () => {
    expect(cn(["a", "b"], "c")).toBe("a b c");
  });

  it("should merge tailwind classes and resolve conflicts", () => {
    // "p-4" should override "px-2" and "py-1"
    expect(cn("px-2 py-1", "p-4")).toBe("p-4");
  });

  it("should handle undefined and null inputs gracefully", () => {
    expect(cn("a", null, undefined, "b")).toBe("a b");
  });
});
