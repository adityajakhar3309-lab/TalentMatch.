import { lazy, Suspense, useEffect } from "react";
import { Layout } from "./components/Layout";
import { useApp } from "./state/AppState";
import Home from "./pages/Home";
import Search from "./pages/Search";
const Saved = lazy(() => import("./pages/Saved"));
const Profile = lazy(() => import("./pages/Profile"));
const Applications = lazy(() => import("./pages/Applications"));
const Recruiter = lazy(() => import("./pages/Recruiter"));
const Help = lazy(() => import("./pages/Help"));
export default function App() {
  const { page } = useApp();
  useEffect(() => {
    document.title = `${{ home: "Find where you belong", search: "Discover jobs", saved: "Saved jobs", profile: "My profile", applications: "My applications", recruiter: "Recruiter dashboard", help: "How it works" }[page]} · TalentMatch`;
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [page]);
  if (page === "home") return <Home />;
  return (
    <Layout>
      <div className="page-transition" key={page}>
        <Suspense
          fallback={
            <div className="page-wrap" role="status">
              <div className="skeleton-card">Loading your workspace…</div>
            </div>
          }
        >
          {page === "search" ? (
            <Search key="search" />
          ) : page === "saved" ? (
            <Saved />
          ) : page === "profile" ? (
            <Profile />
          ) : page === "applications" ? (
            <Applications />
          ) : page === "recruiter" ? (
            <Recruiter />
          ) : (
            <Help />
          )}
        </Suspense>
      </div>
    </Layout>
  );
}
