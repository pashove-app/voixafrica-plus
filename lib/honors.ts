import { cache } from "react";
import { db } from "./db";
import { withDbRetry } from "./db-retry";

export interface NomineeWithVotes {
  id: string;
  nomineeName: string;
  country: string | null;
  category: string;
  justification: string;
  votes: number;
}

export const getNominees = cache(async (): Promise<NomineeWithVotes[]> => {
  const [submissions, votes] = await withDbRetry(async () =>
    Promise.all([
      db.orm.public.HonorsSubmission.where({ status: "NOMINEE" })
        .orderBy((row) => row.category.asc())
        .all(),
      db.orm.public.HonorsVote.all(),
    ]),
  );

  const counts = new Map<string, number>();
  for (const vote of votes) {
    counts.set(vote.submissionId, (counts.get(vote.submissionId) ?? 0) + 1);
  }

  return submissions.map((submission) => ({
    id: submission.id,
    nomineeName: submission.nomineeName,
    country: submission.country,
    category: submission.category,
    justification: submission.justification,
    votes: counts.get(submission.id) ?? 0,
  }));
});
