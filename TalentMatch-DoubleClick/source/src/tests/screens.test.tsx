import { beforeEach, describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProvider } from "../state/AppState";
import Search from "../pages/Search";
import Recruiter from "../pages/Recruiter";
import Saved from "../pages/Saved";
import { defaultPrefs } from "../data/fixtures";
import launchpad from "../../public/data/launchpad.json";
import devboard from "../../public/data/devboard.json";
import careercloud from "../../public/data/careercloud.json";
beforeEach(() => {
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
describe("search screen", () => {
  it("combines jobs, filters immediately, resets an empty search, and opens details", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <Search />
      </AppProvider>,
    );
    await screen.findByText("9 opportunities");
    const search = screen.getByRole("textbox", {
      name: "Search title, company, or skill",
    });
    await user.type(search, "Frontend Engineer");
    expect(screen.getByText("1 opportunities")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Frontend Engineer" }));
    expect(
      screen.getByRole("region", { name: "Job details" }),
    ).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "no-such-job");
    expect(screen.getByText("No matches just yet.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(screen.getByText("9 opportunities")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Job type"), "Internship");
    expect(screen.getByText("1 opportunities")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Frontend Intern" }),
    ).toBeInTheDocument();
  });
  it("persists saved jobs from a job card", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <Search />
      </AppProvider>,
    );
    await screen.findByText("9 opportunities");
    await user.click(
      screen.getByRole("button", { name: "Save Frontend Engineer at Forma" }),
    );
    expect(
      JSON.parse(localStorage.getItem("talentmatch_prefs")!).saved,
    ).toContain("j1");
    expect(
      screen.getByRole("button", { name: "Unsave Frontend Engineer at Forma" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
describe("recruiter screen", () => {
  it("validates, posts, and edits a role through the real form", async () => {
    localStorage.setItem(
      "talentmatch_prefs",
      JSON.stringify({ ...defaultPrefs, role: "recruiter" }),
    );
    const user = userEvent.setup();
    render(
      <AppProvider>
        <Recruiter />
      </AppProvider>,
    );
    await waitFor(() =>
      expect(
        screen
          .getByLabelText("Review applicants for")
          .querySelectorAll("option"),
      ).toHaveLength(9),
    );
    await user.click(screen.getByRole("button", { name: "Post a role" }));
    await user.click(screen.getByRole("button", { name: "Publish demo role" }));
    expect(screen.getByRole("alert")).toHaveTextContent("requiredSkills");
    await user.type(
      screen.getByLabelText("Job title"),
      "Accessibility Engineer",
    );
    await user.type(screen.getByLabelText("Company"), "Test Studio");
    await user.type(screen.getByLabelText("Location"), "Pune");
    await user.type(screen.getByLabelText("Salary range"), "₹12–18 LPA");
    await user.type(screen.getByLabelText("Required skills"), "React, CSS");
    await user.type(
      screen.getByLabelText("Role description"),
      "Build accessible interfaces with a fictional sample team.",
    );
    await user.click(screen.getByRole("button", { name: "Publish demo role" }));
    const jobs = JSON.parse(localStorage.getItem("talentmatch_jobs")!) as {
      jobId: string;
      title: string;
    }[];
    const newJob = jobs.find((j) => j.title === "Accessibility Engineer")!;
    expect(newJob).toBeTruthy();
    await user.selectOptions(
      screen.getByLabelText("Review applicants for"),
      newJob.jobId,
    );
    await user.click(screen.getByRole("button", { name: "Edit role" }));
    const title = screen.getByLabelText("Job title");
    await user.clear(title);
    await user.type(title, "Senior Accessibility Engineer");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(
      JSON.parse(localStorage.getItem("talentmatch_jobs")!).find(
        (j: { jobId: string }) => j.jobId === newJob.jobId,
      ).title,
    ).toBe("Senior Accessibility Engineer");
  });
  it("shows candidate explanations and persists rejection", async () => {
    localStorage.setItem(
      "talentmatch_prefs",
      JSON.stringify({ ...defaultPrefs, role: "recruiter" }),
    );
    const user = userEvent.setup();
    render(
      <AppProvider>
        <Recruiter />
      </AppProvider>,
    );
    await screen.findByText("Maya Chen");
    await user.click(
      screen.getAllByRole("button", { name: "Review profile" })[0],
    );
    const article = screen.getByText("Maya Chen").closest("article")!;
    expect(within(article).getByText("Match breakdown")).toBeInTheDocument();
    await user.click(within(article).getByRole("button", { name: "Reject" }));
    expect(within(article).getByText("Rejected")).toBeInTheDocument();
  });
});

it("filters the saved collection and removes a role without losing the collection controls", async () => {
  localStorage.setItem("talentmatch_prefs", JSON.stringify({ ...defaultPrefs, saved: ["j1"] }));
  const user = userEvent.setup();
  render(<AppProvider><Saved /></AppProvider>);
  await screen.findByRole("button", { name: "Frontend Engineer" });
  await user.selectOptions(screen.getByLabelText("Application status"), "Shortlisted");
  expect(screen.getByText("No roles with this status.")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Show all saved" }));
  await user.click(screen.getByRole("button", { name: "Use list view" }));
  await user.click(screen.getByRole("button", { name: "Unsave Frontend Engineer at Forma" }));
  expect(screen.getByText("Your shortlist starts here.")).toBeInTheDocument();
  expect(screen.getByLabelText("Sort saved jobs")).toBeInTheDocument();
});
