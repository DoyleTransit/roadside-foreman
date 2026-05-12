export type ExtractedOutcome = {
  extractedCause?: string;
  extractedFix?: string;
  temporaryOrPermanent?: string;
  recurrenceFlag?: boolean;
};

const recurringTerms = ["again", "keeps", "repeat", "recurring", "same issue", "came back"];
const temporaryTerms = ["temporary", "limp", "for now", "until", "zip tie", "bypass"];

export function extractOutcome(note: string): ExtractedOutcome {
  const lower = note.toLowerCase();
  const recurrenceFlag = recurringTerms.some((term) => lower.includes(term));
  const temporaryOrPermanent = temporaryTerms.some((term) => lower.includes(term))
    ? "temporary"
    : "unknown";

  let extractedCause: string | undefined;
  if (lower.includes("ground")) extractedCause = "ground / corrosion issue";
  else if (lower.includes("fuse")) extractedCause = "fuse or short issue";
  else if (lower.includes("purge valve")) extractedCause = "air dryer purge valve";
  else if (lower.includes("governor")) extractedCause = "air governor";
  else if (lower.includes("battery")) extractedCause = "battery / cable issue";
  else if (lower.includes("wheel seal")) extractedCause = "wheel seal / wheel end issue";

  return {
    extractedCause,
    extractedFix: note.slice(0, 220),
    temporaryOrPermanent,
    recurrenceFlag,
  };
}

