export const cleanOCRText = (text) => {
  return text
    .replace(/\r/g, "") // Remove carriage returns
    .replace(/[^\x20-\x7E\n]/g, "") // Remove non-printable characters but KEEP \n
    .replace(/ +/g, " ") // Collapse multiple spaces into one
    .trim();
};

