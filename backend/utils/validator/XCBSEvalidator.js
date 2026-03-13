// utils/validator.js

export const isDataIncomplete = (data) => {
  // Check string fields (ensure they aren't empty or just spaces)
  const hasNoName = !data.name || data.name.trim().length < 2;
  const hasNoRoll = !data.roll || data.roll.trim().length < 5;
  const hasNoMother = !data.motherName || data.motherName.trim().length < 2;
  const hasNoFather = !data.fatherName || data.fatherName.trim().length < 2;
  const hasNoDob = !data.dob || data.dob.trim().length < 6;
  const hasNoResult = !data.result || data.result.trim().length < 4;

  // Check subjects array (must have at least 1 subject)
  const hasNoSubjects = !data.subjects || !Array.isArray(data.subjects) || data.subjects.length === 0;

  // If ANY of these conditions are true, the data is incomplete
  return (
    hasNoName || 
    hasNoRoll || 
    hasNoMother || 
    hasNoFather || 
    hasNoDob || 
    hasNoSubjects || 
    hasNoResult
  );
};