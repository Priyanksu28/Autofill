export const parseResultPDF = (text) => {
  const data = {
    name: "",
    enrolmentId: "",
    semester: "",
    programme: "",
    examYear: "",
    sgpa: "",
    subjects: [],
  };

  // -------------------------
  // BASIC DETAILS
  // -------------------------

  data.name =
    text.match(/Name\s*:\s*([A-Z\s]+)/i)?.[1]?.trim() || "";

  data.enrolmentId =
    text.match(/Enrollment\s*ID\s*:\s*([A-Z0-9]+)/i)?.[1] || "";

  data.semester =
    text.match(/Semester\s*:\s*([A-Z]+)/i)?.[1] || "";

  data.programme =
    text.match(/Programme\s*:\s*([^:]+)/i)?.[1]?.trim() || "";

  data.examYear =
    text.match(/Examination\s*Year\s*:\s*(\d{4})/i)?.[1] || "";

  // -------------------------
  // SUBJECT TABLE
  // -------------------------

  const subjectRegex =
  /([A-Z]{3}\d+[A-Z0-9]*)\s+([A-Za-z\s]+?)\s+(\d+)\s+(\d+)\s+([A-Z\+]+)/g;

let match;

while ((match = subjectRegex.exec(text)) !== null) {
  data.subjects.push({
    code: match[1],
    title: match[2].trim(),
    credit: match[3],
    gradePoint: match[4],
    letterGrade: match[5],
  });
}

  // -------------------------
  // SGPA
  // -------------------------

  const sgpaMatch = text.match(/S\.?G\.?P\.?A.*?(\d+\.\d+)/s);

  if (sgpaMatch) {
    data.sgpa = sgpaMatch[1];
  }

  return data;
};