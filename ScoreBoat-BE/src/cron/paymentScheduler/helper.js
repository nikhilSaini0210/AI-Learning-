const msToHours = (ms) => ms / (1_000 * 60 * 60);

const isJobActive = async (queue, jobId) => {
  try {
    const job = await queue.getJob(jobId);
    if (!job) return false;
    const state = await job.getState();
    return !["completed", "failed"].includes(state);
  } catch {
    return false;
  }
};

export { msToHours, isJobActive };
