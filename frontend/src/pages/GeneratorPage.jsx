import { useState } from "react";
import { useJobs } from "../hooks/useJobs.js";
import JobForm from "../components/JobForm.jsx";
import JobList from "../components/JobList.jsx";
import JobModal from "../components/JobModal.jsx";

export default function GeneratorPage() {
  const { jobs, loading, submitJob } = useJobs();
  const [selectedJob, setSelectedJob] = useState(null);

  return (
    <>
      <div className="main-grid">
        <JobForm onSubmit={submitJob} loading={loading} />
        <JobList jobs={jobs} onSelectJob={setSelectedJob} />
      </div>
      <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />
    </>
  );
}
