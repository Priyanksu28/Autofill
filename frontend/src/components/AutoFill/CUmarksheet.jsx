import React, { useState } from "react";
import axios from "axios";

const AutoFillForm = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    enrolmentId: "",
    semester: "",
    programme: "",
    examYear: "",
    sgpa: "",
    subjects: [],
  });

  const handleUpload = async () => {
    if (!file) return;
    
    // Clear previous data while loading new data
    setFormData({ name: "", enrolmentId: "", semester: "", programme: "", examYear: "", sgpa: "", subjects: [] });
    
    const form = new FormData();
    form.append("pdf", file);

    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/api/ocr/autofill", form);
      setFormData(res.data.data);
    } catch (err) {
      alert("Extraction failed. Please check the file format.");
      console.log(err);
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* CSS for the Linear Loader Animation */}
      <style>
        {`
          @keyframes lineMove {
            0% { left: -40%; width: 30%; }
            50% { left: 20%; width: 80%; }
            100% { left: 100%; width: 30%; }
          }
        `}
      </style>

      <div style={styles.container}>
        
        {/* Header Section */}
        <div style={styles.header}>
          <h1 style={styles.title}>Marksheet <span style={{color: '#2563eb'}}>Scanner</span></h1>
          <div style={styles.uploadRow}>
            <div style={styles.dropzone}>
              <input 
                type="file" 
                id="file-upload" 
                style={styles.hiddenInput} 
                onChange={(e) => setFile(e.target.files[0])}
              />
              <label htmlFor="file-upload" style={styles.fileLabel}>
                {file ? `📎 ${file.name}` : "Click to select marksheet PDF"}
              </label>
            </div>
            <button 
              onClick={handleUpload} 
              disabled={loading || !file} 
              style={loading || !file ? styles.btnDisabled : styles.btnActive}
            >
              {loading ? "Extracting..." : "AutoFill Form"}
            </button>
          </div>
        </div>

        {/* --- LINEAR LOADER CONTAINER --- */}
        <div style={{...styles.loaderContainer, opacity: loading ? 1 : 0}}>
          <div style={styles.loaderBar}></div>
        </div>

        {/* Data Grid */}
        <div style={{...styles.contentGrid, opacity: loading ? 0.5 : 1, transition: '0.3s'}}>
          
          {/* Left: Basic Info */}
          <div style={styles.infoSection}>
            <h3 style={styles.sectionHeading}>Student Information</h3>
            <div style={styles.formGrid}>
              <Input label="Name" value={formData.name} />
              <Input label="Enrollment ID" value={formData.enrolmentId} />
              <div style={{gridColumn: 'span 2'}}>
                <Input label="Programme" value={formData.programme} />
              </div>
              <Input label="Semester" value={formData.semester} />
              <Input label="Exam Year" value={formData.examYear} />
            </div>
          </div>

          {/* Right: Compact SGPA Metric */}
          <div style={styles.metricSection}>
            <h3 style={styles.sectionHeading}>Academic Summary</h3>
            <div style={styles.sgpaCard}>
              <div style={{...styles.sgpaCircle, borderColor: formData.sgpa ? '#2563eb' : '#e5e7eb'}}>
                <span style={styles.sgpaValue}>{formData.sgpa || "0.0"}</span>
                <span style={styles.sgpaMax}>/ 10</span>
              </div>
              <div style={styles.sgpaInfo}>
                <div style={styles.sgpaLabel}>Semester GPA</div>
                <div style={{...styles.statusBadge, 
                  backgroundColor: formData.sgpa >= 5 ? '#dcfce7' : '#f1f5f9',
                  color: formData.sgpa >= 5 ? '#166534' : '#475569'
                }}>
                  {formData.sgpa >= 5 ? 'Status: Passed' : 'Status: No Data'}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Subjects Table */}
        <div style={{...styles.tableSection, opacity: loading ? 0.5 : 1}}>
          <h3 style={styles.sectionHeading}>Course Details</h3>
          <div style={styles.tableScroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Code</th>
                  <th style={styles.th}>Title</th>
                  <th style={styles.th}>Credits</th>
                  <th style={styles.th}>Grade</th>
                </tr>
              </thead>
              <tbody>
                {formData.subjects?.length > 0 ? (
                  formData.subjects.map((s, i) => (
                    <tr key={i} style={styles.tr}>
                      <td style={styles.codeTd}>{s.code}</td>
                      <td style={styles.td}>{s.title}</td>
                      <td style={styles.td}>{s.credit}</td>
                      <td style={styles.td}><GradeBadge grade={s.letterGrade} /></td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" style={styles.empty}>{loading ? "Scanning document..." : "Ready to extract data"}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- Helpers --- */
const Input = ({ label, value }) => (
  <div style={styles.inputGroup}>
    <label style={styles.label}>{label}</label>
    <input style={styles.input} value={value} readOnly placeholder="--" />
  </div>
);

const GradeBadge = ({ grade }) => (
  <span style={{
    padding: '4px 10px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: '800',
    backgroundColor: grade?.startsWith('A') ? '#dcfce7' : '#dbeafe',
    color: grade?.startsWith('A') ? '#166534' : '#1e40af',
    border: '1px solid rgba(0,0,0,0.05)'
  }}>
    {grade || '-'}
  </span>
);

/* --- Styles --- */
const styles = {
  page: { minHeight: "100vh", backgroundColor: "#f3f4f6", padding: "40px 20px", fontFamily: "'Inter', sans-serif" },
  container: { maxWidth: "900px", margin: "0 auto", backgroundColor: "#fff", borderRadius: "16px", padding: "32px", boxShadow: "0 10px 30px rgba(0,0,0,0.05)", position: 'relative', overflow: 'hidden' },
  
  header: { borderBottom: "1px solid #f3f4f6", paddingBottom: "24px", marginBottom: "0px" },
  title: { fontSize: "22px", fontWeight: "800", margin: "0 0 16px 0", color: "#111827", letterSpacing: '-0.5px' },
  uploadRow: { display: "flex", gap: "12px" },
  dropzone: { flex: 1, border: "1px solid #e5e7eb", borderRadius: "8px", display: "flex", alignItems: "center", padding: "0 16px", backgroundColor: "#f9fafb" },
  hiddenInput: { display: "none" },
  fileLabel: { fontSize: "14px", color: "#4b5563", cursor: "pointer", width: "100%", padding: "12px 0", fontWeight: '500' },
  
  btnActive: { backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", padding: "0 24px", fontWeight: "700", cursor: "pointer", transition: '0.2s' },
  btnDisabled: { backgroundColor: "#d1d5db", color: "#9ca3af", border: "none", borderRadius: "8px", padding: "0 24px", cursor: "not-allowed", fontWeight: "700" },

  /* --- LOADER STYLES --- */
  loaderContainer: { height: "4px", width: "100%", backgroundColor: "#eff6ff", overflow: "hidden", position: "relative", marginBottom: "24px", transition: 'opacity 0.3s' },
  loaderBar: { position: "absolute", height: "100%", backgroundColor: "#2563eb", animation: "lineMove 1.5s infinite ease-in-out" },

  contentGrid: { display: "grid", gridTemplateColumns: "1fr 280px", gap: "32px", marginBottom: "32px" },
  sectionHeading: { fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#9ca3af", marginBottom: "16px", fontWeight: "800" },
  
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
  inputGroup: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "12px", color: "#4b5563", fontWeight: "700" },
  input: { padding: "11px", borderRadius: "8px", border: "1px solid #e5e7eb", backgroundColor: "#f9fafb", fontSize: "14px", color: '#1f2937', fontWeight: '500' },

  metricSection: { display: "flex", flexDirection: "column" },
  sgpaCard: { border: "1px solid #f3f4f6", borderRadius: "12px", padding: "20px", display: "flex", alignItems: "center", gap: "16px", backgroundColor: "#f9fafb" },
  sgpaCircle: { width: "60px", height: "60px", borderRadius: "50%", border: "3px solid #e5e7eb", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0, backgroundColor: '#fff' },
  sgpaValue: { fontSize: "18px", fontWeight: "900", color: "#111827", lineHeight: 1 },
  sgpaMax: { fontSize: "9px", color: "#9ca3af", fontWeight: "800" },
  sgpaInfo: { display: "flex", flexDirection: "column", gap: "4px" },
  sgpaLabel: { fontSize: "13px", fontWeight: "800", color: "#111827" },
  statusBadge: { fontSize: "10px", fontWeight: "800", padding: "3px 10px", borderRadius: "20px" },

  tableSection: { marginTop: "8px" },
  tableScroll: { border: "1px solid #f3f4f6", borderRadius: "12px", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "13px" },
  th: { textAlign: "left", padding: "14px 20px", backgroundColor: "#f9fafb", color: "#6b7280", fontWeight: "700", borderBottom: "1px solid #f3f4f6" },
  tr: { borderBottom: "1px solid #f9fafb" },
  td: { padding: "14px 20px", color: "#4b5563", fontWeight: '500' },
  codeTd: { padding: "14px 20px", color: "#2563eb", fontWeight: "800", fontFamily: 'monospace' },
  empty: { textAlign: "center", padding: "40px", color: "#d1d5db", fontStyle: "italic", fontWeight: '500' }
};

export default AutoFillForm;