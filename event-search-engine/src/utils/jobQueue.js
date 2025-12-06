const jobs = new Map();

function createJob(){
  const id = `ingest-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
  const job = { jobId: id, status: 'PROCESSING', processedLines:0, errorLines:0, totalLines:0, errors:[], startTime: new Date().toISOString() };
  jobs.set(id, job);
  return job;
}

function getJob(id){
  return jobs.get(id) || null;
}

function completeJob(id){
  const j = jobs.get(id);
  if(j){
    j.status = 'COMPLETED';
    j.endTime = new Date().toISOString();
  }
}

module.exports = { createJob, getJob, completeJob };
