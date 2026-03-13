export const parseHSLCMarksheet = (text) => {
  const data = {
    name: "",
    fatherName: "",
    motherName: "",
    roll: "",
    subjects: [],
    grandTotal: "",
  };

  // NAME DETECTION
  const nameMatches = text.match(/[A-Z]{3,}\s[A-Z]{3,}\s[A-Z]{3,}/g);

if (nameMatches) {
  const filtered = nameMatches.filter(
    (n) =>
      !/SCHOOL|BOARD|EDUCATION|SECONDARY/i.test(n)
  );

  data.name = filtered[0] || "";
  data.fatherName = filtered[1] || "";
  data.motherName = filtered[2] || "";
}

  // ROLL
  const rollMatch = text.match(/Roll\s*[A-Z0-9]+\s*-\s*\d+/i);
  if (rollMatch) data.roll = rollMatch[0];

  // SUBJECTS
 const subjectRegex =
  /(\d{3})\s+([A-Z\s\.\-]+?)\s+(\d{2,3})\s+(\d{2})\s+(\d{2,3})\s+([A-Z0-9]+)/g;

  let match;

  while ((match = subjectRegex.exec(text)) !== null) {

    data.subjects.push({
      code: match[1],
      subject: match[2].trim(),
      theory: match[3],
      internal: match[4],
      total: match[5],
      grade: match[6]
    });

  }

  // GRAND TOTAL
  const grandIndex = text.search(/GRAND\s*TOTAL/i);

  if (grandIndex !== -1) {
    const part = text.slice(grandIndex);

    const nums = part.match(/\d{2,3}/g);

    if (nums && nums.length >= 3) {
      data.grandTotal = nums[2];
    }
  }

  return data;
};