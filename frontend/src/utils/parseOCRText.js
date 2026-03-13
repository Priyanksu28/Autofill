export const parseOCRText = (text) => {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "");

  const structured = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    /* ---------- HEADER ---------- */
    if (line === line.toUpperCase() && line.length > 5) {
      structured.push({
        type: "header",
        content: line,
      });
      continue;
    }

    /* ---------- LIST ---------- */
    if (/^(\d+\.-•)/.test(line)) {
      structured.push({
        type: "list",
        content: line,
      });
      continue;
    }

    /* ---------- TABLE ---------- */
    const tableMatch = line.match(/(.+?)\s{2,}(.+)/);

    if (tableMatch) {
      const columns = line.split(/\s{2,}/);

      if (structured.length > 0 && structured[structured.length - 1].type === "tableHeader") {
        structured.push({
          type: "tableRow",
          content: columns,
        });
      } else {
        structured.push({
          type: "tableHeader",
          content: columns,
        });
      }

      continue;
    }

    /* ---------- PARAGRAPH ---------- */
    structured.push({
      type: "paragraph",
      content: line,
    });
  }

  return structured;
};