import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { Sidebar } from "../Sidebar";
import { usePathname } from "next/navigation";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

// Mock next/link to simplify testing
vi.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, className }: { children: React.ReactNode, href: string, className?: string }) => {
    return <a href={href} className={className} data-testid="nav-link">{children}</a>;
  },
}));

describe("Sidebar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders static elements and title", () => {
    vi.mocked(usePathname).mockReturnValue("/");
    render(<Sidebar />);

    expect(screen.getByText("Build Continuity")).toBeDefined();
    expect(screen.getByText("Engine")).toBeDefined();
    expect(screen.getByText("System Online")).toBeDefined();
  });

  it("renders all navigation links", () => {
    vi.mocked(usePathname).mockReturnValue("/");
    render(<Sidebar />);

    const links = screen.getAllByTestId("nav-link");
    expect(links).toHaveLength(5);

    expect(screen.getByText("War Room")).toBeDefined();
    expect(screen.getByText("Factory")).toBeDefined();
    expect(screen.getByText("Midnight")).toBeDefined();
    expect(screen.getByText("Library")).toBeDefined();
    expect(screen.getByText("Settings")).toBeDefined();
  });

  it("applies active styles to the current pathname", () => {
    // Set current path to /factory
    vi.mocked(usePathname).mockReturnValue("/factory");
    render(<Sidebar />);

    const factoryLink = screen.getByText("Factory").closest("a");
    expect(factoryLink?.className).toContain("bg-secondary text-secondary-foreground");

    const warRoomLink = screen.getByText("War Room").closest("a");
    expect(warRoomLink?.className).toContain("text-muted-foreground");
  });

  it("applies active styles to nested paths", () => {
    // Set current path to a nested route under /settings
    vi.mocked(usePathname).mockReturnValue("/settings/profile");
    render(<Sidebar />);

    const settingsLink = screen.getByText("Settings").closest("a");
    expect(settingsLink?.className).toContain("bg-secondary text-secondary-foreground");
  });
});
