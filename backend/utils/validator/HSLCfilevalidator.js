// utils/validator.js

/**
 * Validates HSLC (State Board) Data
 */
export const isHSLCDataIncomplete = (data) => {
  const hasNoName = !data.name || data.name.trim().length < 3;
  const hasNoFather = !data.fatherName || data.fatherName.trim().length < 3;
  const hasNoMother = !data.motherName || data.motherName.trim().length < 3;
  
  // HSLC Rolls look like "B23-001" or "Roll 12345"
  const hasNoRoll = !data.roll || data.roll.trim().length < 5;
  
  // HSLC usually has at least 5-6 subjects
  const hasNoSubjects = !data.subjects || data.subjects.length < 4;
  
  // HSLC marksheet specifically uses Grand Total
  const hasNoGrandTotal = !data.grandTotal || data.grandTotal.trim().length === 0;

  return hasNoName || hasNoFather || hasNoMother || hasNoRoll || hasNoSubjects || hasNoGrandTotal;
};

/**
 * Validates CBSE Data
 */
export const isCBSEDataIncomplete = (data) => {
  const hasNoName = !data.name || data.name.trim().length < 2;
  const hasNoRoll = !data.roll || data.roll.trim().length < 5;
  const hasNoSubjects = !data.subjects || data.subjects.length === 0;
  const hasNoResult = !data.result || data.result.trim().length < 4;

  return hasNoName || hasNoRoll || hasNoSubjects || hasNoResult;
};