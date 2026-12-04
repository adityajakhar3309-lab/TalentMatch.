import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import {
  act,
  render,
  screen,
  waitFor,
  fireEvent,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProvider } from "../state/AppState";
import { Motion } from "../components/Motion";
import Home from "../pages/Home";
import launchpad from "../../public/data/launchpad.json";
let systemReduced = false;
let mediaChange: () => void;
beforeEach(() => {
  systemReduced = false;
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: systemReduced,
      addEventListener: (_event: string, fn: () => void) => {
        mediaChange = fn;
      },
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
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: async () => launchpad,
  } as Response);
});
afterEach(() => vi.unstubAllGlobals());
const mount = () =>
  render(
    <AppProvider>
      <Motion>
        <Home />
      </Motion>
    </AppProvider>,
  );
describe("motion and interactive story", () => {
  it("updates the live score when a skill changes and supports pause/resume", async () => {
    const user = userEvent.setup();
    mount();
    await screen.findByText("50% illustrative match");
    await user.click(await screen.findByRole("button", { name: "CSS" }));
    expect(screen.getByText("65% illustrative match")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "CSS" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Pause animations" }));
    expect(document.documentElement.dataset.motion).toBe("off");
    await user.click(screen.getByRole("button", { name: "Resume animations" }));
    expect(document.documentElement.dataset.motion).toBe("on");
  });
  it("honors the system motion preference and keeps story navigation interactive", async () => {
    systemReduced = true;
    const user = userEvent.setup();
    mount();
    expect(document.documentElement.dataset.motion).toBe("off");
    expect(
      screen.getByRole("button", { name: "Reduced motion enabled" }),
    ).toBeDisabled();
    await user.click(await screen.findByRole("button", { name: "CSS" }));
    expect(screen.getByRole("button", { name: "CSS" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
  it("responds when the system preference changes during a session", async () => {
    const media = {
      matches: false,
      addEventListener: (_event: string, fn: () => void) => {
        mediaChange = fn;
      },
      removeEventListener: vi.fn(),
    };
    vi.mocked(window.matchMedia).mockReturnValue(
      media as unknown as MediaQueryList,
    );
    mount();
    expect(document.documentElement.dataset.motion).toBe("on");
    media.matches = true;
    fireEvent(window, new Event("resize"));
    mediaChange();
    await waitFor(() =>
      expect(document.documentElement.dataset.motion).toBe("off"),
    );
  });
});

it("rotates a visible role, then holds the manually selected role", async () => {
  vi.useFakeTimers();
  try {
    await act(async () => {
      mount();
    });
    const selector = screen.getByRole("combobox", { name: "Sample role" });
    expect(selector.querySelectorAll("option")).toHaveLength(5);
    const meters = screen.getAllByRole("meter");
    const before = meters.map((el) => Number(el.getAttribute("aria-valuenow")));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });
    expect(Number(meters[0].getAttribute("aria-valuenow"))).toBeGreaterThan(
      before[0],
    );
    expect(Number(meters[1].getAttribute("aria-valuenow"))).toBeLessThan(
      before[1],
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(4399);
    });
    expect(selector).toHaveValue("0");
    for (let slot = 1; slot <= 5; slot++) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(slot === 1 ? 1 : 5000);
      });
      expect(selector).toHaveValue(String(slot % 5));
      expect(screen.getAllByRole("meter")[0]).toBe(meters[0]);
    }
    fireEvent.change(selector, { target: { value: "3" } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5100);
    });
    expect(selector).toHaveValue("3");
  } finally {
    vi.useRealTimers();
  }
});
