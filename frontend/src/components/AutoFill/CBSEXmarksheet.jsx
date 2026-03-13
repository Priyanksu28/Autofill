import React, { useState } from "react";
import axios from "axios";

const CBSEAutoFillForm = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const initialState = {
    name: "",
    roll: "",
    motherName: "",
    fatherName: "",
    dob: "",
    subjects: [],
    result: "",
  };

  const [formData, setFormData] = useState(initialState);

  const handleUpload = async () => {
    if (!file) return;

    setFormData(initialState);
    const form = new FormData();
    form.append("pdf", file);

    try {
      setLoading(true);
      // Ensure this URL matches your backend route
      const res = await axios.post(
        "http://localhost:5000/api/ocr/autofill",
        form,
      );

      console.log("Full Server Response:", res.data);

      // FLEXIBLE DATA CHECK
      // If your backend sends { data: { name: ... } } use res.data.data
      // If your backend sends { name: ... } directly, use res.data
      const extractedData = res.data.data || res.data;

      if (extractedData && typeof extractedData === "object") {
        setFormData(extractedData);
      } else {
        throw new Error("Data received is not a valid object");
      }
    } catch (err) {
      alert(
        "Extraction failed. Please ensure the backend is running and Gemini/OCR is working.",
      );
      console.error("Upload Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <style>
        {` @keyframes lineMove { 0% { left: -40%; width: 30%; } 50% { left: 20%; width: 80%; } 100% { left: 100%; width: 30%; } } `}
      </style>

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>
            CBSE X <span style={{ color: "#2563eb" }}>Scanner</span>
          </h1>
          <div style={styles.uploadRow}>
            <div style={styles.dropzone}>
              <input
                type="file"
                id="file-upload"
                style={styles.hiddenInput}
                onChange={(e) => setFile(e.target.files[0])}
              />
              <label htmlFor="file-upload" style={styles.fileLabel}>
                {file
                  ? `📎 ${file.name}`
                  : "Click to select CBSE Marksheet PDF"}
              </label>
            </div>
            <button
              onClick={handleUpload}
              disabled={loading || !file}
              style={loading || !file ? styles.btnDisabled : styles.btnActive}
            >
              {loading ? "Scanning..." : "AutoFill Form"}
            </button>
          </div>
        </div>

        {/* Loader Bar */}
        <div style={{ ...styles.loaderContainer, opacity: loading ? 1 : 0 }}>
          <div style={styles.loaderBar}></div>
        </div>

        {/* Main Info Section */}
        <div style={{ ...styles.contentGrid, opacity: loading ? 0.5 : 1 }}>
          <div style={styles.infoSection}>
            <h3 style={styles.sectionHeading}>Student Details</h3>
            <div style={styles.formGrid}>
              <div style={{ gridColumn: "span 2" }}>
                <Input label="Candidate's Name" value={formData?.name} />
              </div>
              <Input label="Roll Number" value={formData?.roll} />
              <Input label="Date of Birth" value={formData?.dob} />
              <Input label="Mother's Name" value={formData?.motherName} />
              <Input label="Father's Name" value={formData?.fatherName} />
            </div>
          </div>

          <div style={styles.metricSection}>
            <h3 style={styles.sectionHeading}>Result Summary</h3>
            <div style={styles.resultCard}>
              <div style={styles.resultLabel}>Final Status</div>
              <div
                style={{
                  ...styles.resultBadge,
                  backgroundColor:
                    formData?.result?.toUpperCase() === "PASS"
                      ? "#dcfce7"
                      : "#fee2e2",
                  color:
                    formData?.result?.toUpperCase() === "PASS"
                      ? "#166534"
                      : "#991b1b",
                }}
              >
                {formData?.result || "PENDING"}
              </div>
              <div style={styles.subtext}>Secondary School Examination</div>
            </div>
          </div>
        </div>

        {/* Subjects Table */}
        <div style={{ ...styles.tableSection, opacity: loading ? 0.5 : 1 }}>
          <h3 style={styles.sectionHeading}>Subject-wise Performance</h3>
          <div style={styles.tableScroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Code</th>
                  <th style={styles.th}>Subject</th>
                  <th style={styles.th}>Theory</th>
                  <th style={styles.th}>Internal</th>
                  <th style={styles.th}>Total</th>
                  <th style={styles.th}>Grade</th>
                </tr>
              </thead>
              <tbody>
                {formData?.subjects && formData.subjects.length > 0 ? (
                  formData.subjects.map((s, i) => (
                    <tr key={i} style={styles.tr}>
                      {/* Use || to check for both lowercase and Capitalized keys */}
                      <td style={styles.codeTd}>{s?.code || s?.Code}</td>
                      <td style={styles.td}>{s?.subject || s?.Subject}</td>
                      <td style={styles.td}>{s?.theory || s?.Theory}</td>
                      <td style={styles.td}>{s?.internal || s?.Internal}</td>
                      <td style={styles.td}>
                        <span style={{ fontWeight: "bold" }}>
                          {s?.total || s?.Total}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <GradeBadge grade={s?.grade || s?.Grade} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={styles.empty}>
                      {loading ? "Extracting Data..." : "No subjects found"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- Sub Components --- */
const Input = ({ label, value }) => (
  <div style={styles.inputGroup}>
    <label style={styles.label}>{label}</label>
    <input style={styles.input} value={value || ""} readOnly placeholder="--" />
  </div>
);

const GradeBadge = ({ grade }) => (
  <span
    style={{
      padding: "4px 10px",
      borderRadius: "4px",
      fontSize: "11px",
      fontWeight: "800",
      backgroundColor: "#eff6ff",
      color: "#1e40af",
      border: "1px solid rgba(0,0,0,0.05)",
    }}
  >
    {grade || "-"}
  </span>
);

/* --- STYLES OBJECT (This makes it look like your screenshot) --- */
const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f3f4f6",
    padding: "40px 20px",
    fontFamily: "'Inter', sans-serif",
  },
  container: {
    maxWidth: "1000px",
    margin: "0 auto",
    backgroundColor: "#fff",
    borderRadius: "16px",
    padding: "32px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
    position: "relative",
    overflow: "hidden",
  },
  header: { borderBottom: "1px solid #f3f4f6", paddingBottom: "24px" },
  title: {
    fontSize: "22px",
    fontWeight: "800",
    margin: "0 0 16px 0",
    color: "#111827",
  },
  uploadRow: { display: "flex", gap: "12px" },
  dropzone: {
    flex: 1,
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    padding: "0 16px",
    backgroundColor: "#f9fafb",
  },
  hiddenInput: { display: "none" },
  fileLabel: {
    fontSize: "14px",
    color: "#4b5563",
    cursor: "pointer",
    width: "100%",
    padding: "12px 0",
    fontWeight: "500",
  },
  btnActive: {
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "0 24px",
    fontWeight: "700",
    cursor: "pointer",
  },
  btnDisabled: {
    backgroundColor: "#d1d5db",
    color: "#9ca3af",
    border: "none",
    borderRadius: "8px",
    padding: "0 24px",
    cursor: "not-allowed",
  },
  loaderContainer: {
    height: "4px",
    width: "100%",
    backgroundColor: "#eff6ff",
    overflow: "hidden",
    position: "relative",
    marginBottom: "24px",
  },
  loaderBar: {
    position: "absolute",
    height: "100%",
    backgroundColor: "#2563eb",
    animation: "lineMove 1.5s infinite ease-in-out",
  },
  contentGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 300px",
    gap: "32px",
    marginBottom: "32px",
  },
  sectionHeading: {
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#9ca3af",
    marginBottom: "16px",
    fontWeight: "800",
  },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
  inputGroup: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "11px", color: "#6b7280", fontWeight: "700" },
  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
    backgroundColor: "#f9fafb",
    fontSize: "13px",
    fontWeight: "600",
  },
  metricSection: { display: "flex", flexDirection: "column" },
  resultCard: {
    border: "1px solid #f3f4f6",
    borderRadius: "12px",
    padding: "24px",
    textAlign: "center",
    backgroundColor: "#f9fafb",
  },
  resultLabel: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#6b7280",
    marginBottom: "8px",
  },
  resultBadge: {
    fontSize: "20px",
    fontWeight: "900",
    padding: "8px 20px",
    borderRadius: "8px",
    display: "inline-block",
    marginBottom: "12px",
  },
  subtext: { fontSize: "11px", color: "#9ca3af", fontWeight: "600" },
  tableSection: { marginTop: "8px" },
  tableScroll: {
    border: "1px solid #f3f4f6",
    borderRadius: "12px",
    overflow: "hidden",
  },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "13px" },
  th: {
    textAlign: "left",
    padding: "14px 20px",
    backgroundColor: "#f9fafb",
    color: "#6b7280",
    fontWeight: "700",
  },
  tr: { borderBottom: "1px solid #f9fafb" },
  td: { padding: "14px 20px", color: "#4b5563" },
  codeTd: { padding: "14px 20px", color: "#2563eb", fontWeight: "800" },
  empty: { textAlign: "center", padding: "40px", color: "#d1d5db" },
};

export default CBSEAutoFillForm;
