export const CLASSES = ["9", "10", "11", "12"] as const;
export const STREAMS = ["Science", "Commerce", "Arts"] as const;

// Class 9 & 10 — fixed, no stream
const SECONDARY_SUBJECTS = ["Maths", "Science", "SST", "English", "Hindi"];

// Class 11 & 12 — depends on stream
const STREAM_SUBJECTS: Record<string, string[]> = {
  Science: ["Physics", "Chemistry", "Maths", "Biology", "Computer Science", "English"],
  Commerce: ["Accountancy", "Business Studies", "Economics", "Maths", "English"],
  Arts: ["History", "Political Science", "Geography", "Economics", "Psychology", "Sociology", "English"],
};

export function needsStream(classLevel: string) {
  return classLevel === "11" || classLevel === "12";
}

export function getSubjects(classLevel: string, stream?: string) {
  if (!needsStream(classLevel)) return SECONDARY_SUBJECTS;
  return stream ? STREAM_SUBJECTS[stream] ?? [] : [];
}
