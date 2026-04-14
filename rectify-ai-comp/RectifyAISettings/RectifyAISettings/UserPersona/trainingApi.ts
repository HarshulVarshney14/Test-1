import { apihandlerForPersonas } from "../../../../src/utils/ApiHandler";

export type ActiveTraining = {
  id: string;
  data: {
    personaId?: string;
    personaName?: string;
    label?: string;
    queuedAt?: string; // ISO date
    trainingDelta?: any;
  };
  state?: string; // e.g. queued, active, completed, failed
  processedOn?: string; // ISO date
  finishedOn?: number | string | null;
  failedReason?: string | null; // "TRAINING_ABORTED" for aborted, error message for failures
  // Progress: number (legacy) or object with metadata
  progress?: number | {
    percentage?: number;
    targetVersion?: string;
    aborted?: boolean;
    status?: string;
  };
};
const isDebug=false
/**
 * Fetch all active trainings for a given user.
 * Backend contract (expected):
 *   GET -> { request: 'getActiveTrainings', userId }
 *   response.data.trainings: ActiveTraining[]
 */
export async function getActiveTrainings(
  userId: string,
): Promise<ActiveTraining[]> {
  const payload = {
    request: "getActiveTrainings",
    userId,
  };

  const res = await apihandlerForPersonas("GET", payload);
  if (!res) return [];
  return res.jobs || [];
}

/**
 * Delete (remove) a queued training from the server queue.
 * Backend contract (expected):
 *   DELETE -> { request: 'deleteTraining', trainingId }
 */
export async function deleteTrainingFromQueue(
  trainingId: string,
  userId: string,
): Promise<boolean> {
  const payload = {
    request: "deleteTraining",
    jobId: trainingId,
    userId,
  };

  const res = await apihandlerForPersonas("DELETE", payload);
  if(isDebug){
    console.log("deleteTrainingFromQueue response:", res);
  }
  // depending on your API, you may want to validate res.status/res.data
  return !!(res && (res.status === "removed" || res.staus === "aborted"));
}
