import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProvider, useApp } from "../state/AppState";
import { demoProfile } from "../data/fixtures";
import { jobSchema } from "../services/schema";
import launchpad from "../../public/data/launchpad.json";
import Profile from "../pages/Profile";
function Harness() {
  const s = useApp();
  return (
    <>
      <span data-testid="count">
        {s.applications.filter((a) => a.candidateId === "you").length}
      </span>
      <span data-testid="role">{s.prefs.role}</span>
      <span data-testid="snapshot">
        {s.applications.find((a) => a.candidateId === "you")?.score}
      </span>
      <span data-testid="status">
        {s.applications.find((a) => a.applicationId === "a2")?.status}
      </span>
      <span data-testid="profile">{s.profile?.name || "none"}</span>
      <span data-testid="notice">{s.notice}</span>
      <button onClick={() => s.saveProfile(demoProfile)}>Profile</button>
      <button onClick={() => s.apply(jobSchema.parse(launchpad[0]))}>
        Apply
      </button>
      <button
        onClick={() => s.saveProfile({ ...demoProfile, skills: ["Rust"] })}
      >
        Edit profile
      </button>
      <button onClick={() => s.changeStatus("a2", "Shortlisted")}>
        Shortlist
      </button>
      <button onClick={() => s.updatePrefs({ role: "recruiter" })}>
        Recruiter
      </button>
      <button onClick={() => s.toggleSaved("j1")}>Save</button>
      <span data-testid="saved">{s.prefs.saved.join(",")}</span>
      <span data-testid="jobs">{s.jobs.length}</span>
    </>
  );
}
beforeEach(() => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: async () => launchpad,
  } as Response);
  location.hash = "";
});
describe("applicant and recruiter workflow", () => {
  it("requires a profile, persists one application, prevents duplicates, and keeps its score snapshot", async () => {
    const user = userEvent.setup();
    const view = render(
      <AppProvider>
        <Harness />
      </AppProvider>,
    );
    await waitFor(() =>
      expect(screen.getByTestId("jobs")).not.toHaveTextContent("0"),
    );
    await user.click(screen.getByText("Apply", { selector: "button" }));
    expect(screen.getByTestId("count")).toHaveTextContent("0");
    await user.click(screen.getByText("Profile", { selector: "button" }));
    await user.click(screen.getByText("Apply", { selector: "button" }));
    expect(screen.getByTestId("count")).toHaveTextContent("1");
    const score = screen.getByTestId("snapshot").textContent;
    await user.click(screen.getByText("Apply", { selector: "button" }));
    expect(screen.getByTestId("count")).toHaveTextContent("1");
    await user.click(screen.getByText("Edit profile"));
    expect(screen.getByTestId("snapshot").textContent).toBe(score);
    await user.click(screen.getByText("Save", { selector: "button" }));
    view.unmount();
    render(
      <AppProvider>
        <Harness />
      </AppProvider>,
    );
    expect(screen.getByTestId("count")).toHaveTextContent("1");
    expect(screen.getByTestId("saved")).toHaveTextContent("j1");
    expect(screen.getByTestId("profile")).toHaveTextContent("Alex Morgan");
  });
  it("blocks status mutations in applicant mode and allows them after switching role", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <Harness />
      </AppProvider>,
    );
    await user.click(screen.getByText("Shortlist", { selector: "button" }));
    expect(screen.getByTestId("status")).toHaveTextContent("Applied");
    expect(screen.getByTestId("notice")).toHaveTextContent(
      "Switch to Recruiter",
    );
    await user.click(screen.getByText("Recruiter", { selector: "button" }));
    await user.click(screen.getByText("Shortlist", { selector: "button" }));
    expect(screen.getByTestId("status")).toHaveTextContent("Shortlisted");
    expect(
      JSON.parse(localStorage.getItem("talentmatch_applications")!).find(
        (a: { applicationId: string }) => a.applicationId === "a2",
      ).status,
    ).toBe("Shortlisted");
  });
  it("shows validation then saves the sample profile via the real form", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <Profile />
      </AppProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Save profile" }));
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    await user.click(
      screen.getByRole("button", { name: "Use sample profile" }),
    );
    await user.click(screen.getByRole("button", { name: "Save profile" }));
    expect(
      JSON.parse(localStorage.getItem("talentmatch_prefs")!).onboarded,
    ).toBe(true);
  });
});
