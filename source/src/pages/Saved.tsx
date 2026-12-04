import { ResultGrid } from "../components/ResultGrid";
import { useState } from "react";
import { Bookmark, Rows3, LayoutGrid } from "lucide-react";
import { useApp } from "../state/AppState";
import { Empty, JobCard, JobDetail } from "../components/UI";
import { scoreMatch } from "../services/scoring";

export default function Saved() {
  const { jobs, prefs, applications, profile, go, loading } = useApp();
  const [status, setStatus] = useState("All saved");
  const [order, setOrder] = useState("Recently posted");
  const [list, setList] = useState(false);
  const [selected, select] = useState("");
  const collection = jobs.filter(job => prefs.saved.includes(job.jobId)).map(job => ({
    job,
    status: applications.find(a => a.candidateId === "you" && a.jobId === job.jobId)?.status || "Unapplied",
    result: profile ? scoreMatch(profile, job) : undefined
  }));
  const visible = collection.filter(item => status === "All saved" || item.status === status).sort((a,b) =>
    order === "Company" ? a.job.company.localeCompare(b.job.company) :
    order === "Best match" ? (b.result?.score || 0) - (a.result?.score || 0) : b.job.postedAt.localeCompare(a.job.postedAt));
  const current = visible.find(item => item.job.jobId === selected);
  return <div className="page-wrap saved-workspace"><header className="page-heading"><div><span className="eyebrow">SAVED OPPORTUNITIES</span><h1>Keep the good ones close.</h1><p>Your saved opportunities, ready when you are.</p></div><a className="btn-secondary-custom" href="#search">Discover jobs</a></header>
    <div className="collection-bar"><strong><Bookmark size={17}/> {prefs.saved.length} saved</strong>
      <select aria-label="Application status" value={status} onChange={e => setStatus(e.target.value)}>{["All saved","Unapplied","Applied","Shortlisted","Rejected"].map(s => <option key={s}>{s}</option>)}</select>
      <select aria-label="Sort saved jobs" value={order} onChange={e => setOrder(e.target.value)}>{["Recently posted","Company",...(profile ? ["Best match"] : [])].map(s => <option key={s}>{s}</option>)}</select>
      <button className="icon-button" aria-pressed={list} aria-label={list ? "Use grid view" : "Use list view"} onClick={() => setList(!list)}>{list ? <LayoutGrid size={17}/> : <Rows3 size={17}/>}</button></div>
    {loading ? <div className="skeleton-card" role="status">Loading collection…</div> : visible.length ? <div className={`saved-layout ${current ? "show-detail" : ""}`}><ResultGrid list={list}>{visible.map(item => <div key={item.job.jobId} data-job-id={item.job.jobId} className="collection-item"><span className={'status '+item.status.toLowerCase()}>{item.status}</span><JobCard {...item} selected={item.job.jobId === selected} onSelect={() => select(item.job.jobId)}/></div>)}</ResultGrid>{current && <JobDetail {...current} onClose={() => select("")}/>}</div> :
    <Empty title={collection.length ? "No roles with this status." : "Your shortlist starts here."} action={<button className="btn-primary-custom" onClick={() => collection.length ? setStatus("All saved") : go("search")}>{collection.length ? "Show all saved" : "Discover jobs"}</button>}>{collection.length ? "Choose another application status." : "Bookmark an opportunity to keep it here."}</Empty>}
  </div>;
}
