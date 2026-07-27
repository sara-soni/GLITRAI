import JobCard from "./JobCard.jsx";

export default function JobList({ jobs, onSelectJob }) {
  return (
    <div className="card">
      <div className="card-title">
        <span>Job Queue & Results</span>
        <span style={{ fontSize: "0.85rem", color: "#9ca3af" }}>{jobs.length} jobs</span>
      </div>

      <div className="jobs-list">
        {jobs.length === 0 ? (
          <div className="empty-state">No jobs submitted yet. Create one on the left!</div>
        ) : (
          jobs.map((job) => (
            <JobCard key={job.id} job={job} onSelect={onSelectJob} />
          ))
        )}
      </div>
    </div>
  );
}
