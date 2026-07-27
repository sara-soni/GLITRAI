import { getBadgeClass } from "../utils/jobStatus.js";
import { resolveMediaUrl } from "../utils/mediaUrl.js";

export default function JobCard({ job, onSelect }) {
  return (
    <article className="job-card" onClick={() => onSelect(job)}>
      <div className="job-header">
        <span className="job-id">JOB #{job.id}</span>
        <span className={getBadgeClass(job.status)}>{job.status}</span>
      </div>
      <div className="job-title">{job.productName}</div>
      <div className="job-desc">{job.description || "No description"}</div>
      {job.prompt && (
        <div className="prompt-box">
          <strong>Prompt:</strong> {job.prompt}
        </div>
      )}
      {job.outputImage && (
        <img src={resolveMediaUrl(job.outputImage)} alt="Generated creative" className="job-result-img" />
      )}
    </article>
  );
}
