import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { AppProvider } from "../state/AppState";
import { Motion } from "../components/Motion";
import launchpad from "../../public/data/launchpad.json";
import devboard from "../../public/data/devboard.json";
import careercloud from "../../public/data/careercloud.json";

beforeEach(() => {
  window.history.replaceState(null, "", "#home");
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private callback: IntersectionObserverCallback) {}
      observe(target: Element) {
        this.callback(
          [{ isIntersecting: true, target } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    ellipse: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(globalThis, "fetch").mockImplementation(
    async (input) =>
      ({
        ok: true,
        json: async () =>
          String(input).includes("launchpad")
            ? launchpad
            : String(input).includes("devboard")
              ? devboard
              : careercloud,
      }) as Response,
  );
});

afterEach(() => vi.unstubAllGlobals());

function mount() {
  return render(
    <AppProvider>
      <Motion>
        <App />
      </Motion>
    </AppProvider>,
  );
}

function expectSingleMain() {
  const mains = screen.getAllByRole("main");
  expect(mains).toHaveLength(1);
  expect(mains[0]).toHaveAttribute("id", "main");
}

describe("landing and workspace navigation", () => {
  it("enters applicant discovery and returns to the full-width home", async () => {
    const user = userEvent.setup();
    mount();
    expect(document.querySelector(".reference-home")).toBeInTheDocument();
    expectSingleMain();

    await user.click(
      screen.getByRole("button", { name: "Find opportunities" }),
    );
    await screen.findByRole("heading", { name: "Find where you belong." });
    expect(screen.getByRole("combobox", { name: "Workspace role" })).toHaveValue(
      "applicant",
    );
    expectSingleMain();

    await user.click(screen.getByRole("button", { name: "TalentMatch home" }));
    await waitFor(() =>
      expect(document.querySelector(".reference-home")).toBeInTheDocument(),
    );
    expectSingleMain();
    expect(window.location.hash).toBe("#home");
  });

  it("switches to the recruiter workspace from the navigation menu", async () => {
    const user = userEvent.setup();
    mount();
    await user.click(
      screen.getByRole("button", { name: "Open Navigation Menu" }),
    );
    await user.click(screen.getByText("Recruiter dashboard", { exact: true }));
    await screen.findByRole("heading", {
      name: "Great teams start with a match.",
    });
    expect(screen.getByRole("combobox", { name: "Workspace role" })).toHaveValue(
      "recruiter",
    );
    expectSingleMain();
    expect(window.location.hash).toBe("#recruiter");
  });

  it("opens profile onboarding from the header action", async () => {
    const user = userEvent.setup();
    mount();
    await user.click(screen.getAllByRole("button", { name: "Get Started" })[0]);
    await screen.findByRole("heading", { name: "Your skills tell a story." });
    expect(screen.getByRole("textbox", { name: "Full name" })).toBeInTheDocument();
    expectSingleMain();
    expect(window.location.hash).toBe("#profile");
  });
});
