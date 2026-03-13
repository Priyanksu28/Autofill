export const parseCBSEMarksheet = (text) => {
  const data = {
    name: "",
    roll: "",
    motherName: "",
    fatherName: "",
    dob: "",
    subjects: [],
    result: ""
  };

  // 1. IMPROVED NAME EXTRACTION
  // CBSE formats vary: "Candidate's Name", "This is to certify that...", or just "Name"
  const nameMatch = text.match(/(?:NAME|Name|Candidate's Name)\s*[:\-]?\s*([A-Z\s]{3,30})(?=\n|$|Roll|Mother)/i) ||
                    text.match(/certify\s+that\s+([A-Z\s]{3,30})(?=\s+Roll|Son|Daughter)/i);
  data.name = nameMatch ? nameMatch[1].trim() : "";

  // 2. ROLL NUMBER
  data.roll = text.match(/(?:Roll\s*No\.?|ROLL\s*NO)\s*[:\-]?\s*(\d{7,8})/i)?.[1] || "";

  // 3. PARENTS
  data.motherName = text.match(/(?:Mother'?s\s*Name)\s*[:\-]?\s*([A-Z\s]{3,30})(?=\n|$|Father)/i)?.[1]?.trim() || "";
  data.fatherName = text.match(/(?:Father'?s|Guardian'?s)\s*Name\s*[:\-]?\s*([A-Z\s]{3,30})(?=\n|$|Date)/i)?.[1]?.trim() || "";

  // 4. DATE OF BIRTH
  // Matches 12-05-2005 or 12/05/2005 or 12.05.2005
  const dobMatch = text.match(/(?:Date\s+of\s+Birth|DOB)\s*[:\-]?\s*([\d\/\-\.]{8,10})/i);
  data.dob = dobMatch ? dobMatch[1] : "";

  // 5. SUBJECTS (The tricky part)
  // We split by lines now because we preserved \n
  const lines = text.split('\n');
  
  lines.forEach(line => {
    // Regex logic: 
    // ^(\d{3}) -> Subject Code (3 digits)
    // ([A-Z\s]+) -> Subject Name
    // (\d{2,3}|0\d{2}|ABS) -> Theory Marks
    // (\d{2,3}|0\d{2}|ABS) -> Internal/Practical
    // (\d{2,3}) -> Total
    // ([A-Z\s]+) -> Total in Words (Optional check)
    // ([A-Z][1-2]|E|NI) -> Grade
    const subjectRegex = /^(\d{3})\s+([A-Z\s]{3,20})\s+(\d{2,3}|ABS|--)\s+(\d{2,3}|ABS|--)\s+(\d{2,3})\s+([A-Z\s]{3,20})\s+([A-Z1-2]{2}|[A-Z]{1,2})/i;
    
    const m = line.trim().match(subjectRegex);
    if (m) {
      data.subjects.push({
        code: m[1],
        subject: m[2].trim(),
        theory: m[3],
        internal: m[4],
        total: m[5],
        grade: m[7]
      });
    }
  });

  // 6. RESULT
  const resultMatch = text.match(/RESULT\s*[:\-]?\s*(PASS|FAIL|COMPARTMENT|QUALIFIED)/i);
  data.result = resultMatch ? resultMatch[1] : "";

  return data;
};
