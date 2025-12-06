const fs = require("fs");
const readline = require("readline");
const { parseLine } = require("../utils/parser");
const { createJob, getJob, completeJob } = require("../utils/jobQueue");
const { HistoricalEvent } = require("../models");

async function ingestFromFilePath(req, res) {
  const { filePath } = req.body;
  if (!filePath)
    return res.status(400).json({ error: "filePath required in JSON body" });

  //console.log('Starting 123 ingestion from ', path.resolve(filePath));

  const job = createJob();
  res
    .status(202)
    .json({
      status: "Ingestion initiated",
      jobId: job.jobId,
      message: `Check /api/events/ingestion-status/${job.jobId} for updates.`,
    });

  (async () => {
    try {
      const rl = readline.createInterface({
        input: fs.createReadStream(filePath),
        crlfDelay: Infinity,
      });
      let lineNo = 0;
      for await (const line of rl) {
        lineNo++;
        job.totalLines = Math.max(job.totalLines, lineNo);
        if (!line.trim()) continue;
        const parsed = parseLine(line);

        console.log("Parsed 123 event:", parsed);

        if (parsed.error) {
          job.errorLines++;
          job.errors.push(`Line ${lineNo}: ${parsed.error}`);
          continue;
        }
        try {
          await HistoricalEvent.upsert(parsed);
          job.processedLines++;
        } catch (e) {
          job.errorLines++;
          job.errors.push(`Line ${lineNo}: DB save error: ${e.message}`);
        }
      }
    } catch (e) {
      job.errors.push(`Fatal: ${e.message}`);
    } finally {
      completeJob(job.jobId);
    }
  })();
}

function ingestionStatus(req, res) {
  const { jobId } = req.params;
  const j = getJob(jobId);
  if (!j) return res.status(404).json({ error: "Job not found" });
  res.json(j);
}

module.exports = { ingestFromFilePath, ingestionStatus };
