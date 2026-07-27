import { getBadgeClass } from "../utils/jobStatus.js";
import { resolveMediaUrl } from "../utils/mediaUrl.js";

export default function JobModal({ job, onClose }) {
  if (!job) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Job #{job.id} Details</h2>
          <button className="close-btn" onClick={onClose} type="button">
            &times;
          </button>
        </div>

        <span className={getBadgeClass(job.status)}>{job.status}</span>
        <h3 style={{ marginTop: "1rem", color: "#a5b4fc" }}>{job.productName}</h3>
        <p style={{ color: "#9ca3af", marginBottom: "1rem" }}>{job.description}</p>

        {job.prompt && (
          <div>
            <h4 style={{ color: "#a5b4fc" }}>LLM Creative Prompt</h4>
            <div className="prompt-box">{job.prompt}</div>
          </div>
        )}

        {job.outputImage && (
          <div style={{ marginTop: "1rem" }}>
            <h4 style={{ color: "#a5b4fc", marginBottom: "0.5rem" }}>Generated Output Image</h4>
            <img src={resolveMediaUrl(job.outputImage)} alt="Result" style={{ width: "100%", borderRadius: "12px" }} />
          </div>
        )}
      </div>
    </div>
  );
}
