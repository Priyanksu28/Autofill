import React, { useState } from "react";
import axios from "axios";
import { parseOCRText } from "../utils/parseOCRText";

const OCRUploader = () => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("pdf", file);

    try {
      setLoading(true);
      setText([]); // Clear previous results

      const res = await axios.post(
        "http://localhost:5000/api/ocr/extract",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const structuredText = parseOCRText(res.data.extractedText || "");
      setText(structuredText);
    } catch (error) {
      alert("Extraction failed");
      console.log(error);
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Animation for Linear Loader */}
      <style>
        {`
          @keyframes slide {
            0% { left: -30%; width: 20%; }
            50% { left: 20%; width: 60%; }
            100% { left: 100%; width: 20%; }
          }
        `}
      </style>

      <div style={styles.container}>
        {/* Header */}
        <header style={styles.header}>
          {/* <div style={styles.badge}>Powered by AI</div> */}
          <h2 style={styles.title}>Document <span style={{color: '#2563eb'}}>Extractor</span></h2>
          {/* <p style={styles.subtitle}>Upload any PDF to convert raw image data into structured text</p> */}
        </header>

        {/* Upload Section */}
        <div style={styles.uploadBox}>
          <div style={styles.dropzone}>
            <input
              type="file"
              accept="application/pdf"
              id="ocr-upload"
              onChange={handleFileChange}
              style={styles.hiddenInput}
            />
            <label htmlFor="ocr-upload" style={styles.fileLabel}>
              {file ? `📄 ${file.name}` : "Drop your PDF file here or click to browse"}
            </label>
          </div>
          <button 
            style={loading || !file ? styles.btnDisabled : styles.btnActive} 
            onClick={handleUpload}
            disabled={loading || !file}
          >
            {loading ? "Processing..." : "Run OCR"}
          </button>
        </div>

        {/* Linear Loader */}
        <div style={{...styles.loaderTrack, opacity: loading ? 1 : 0}}>
          <div style={styles.loaderBar}></div>
        </div>

        {/* Output Section */}
        <div style={{...styles.outputWrapper, opacity: loading ? 0.6 : 1}}>
          <div style={styles.outputHeader}>
            <span style={styles.outputTitle}>Extracted Content</span>
            {text.length > 0 && <span style={styles.countBadge}>{text.length} Elements</span>}
          </div>

          <div style={styles.documentArea}>
            {text.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🔍</div>
                <p>Waiting for document processing...</p>
              </div>
            ) : (
              text.map((item, index) => {
                // Header Type
                if (item.type === "header") {
                  return <h3 key={index} style={styles.docHeader}>{item.content}</h3>;
                }

                // Paragraph Type
                if (item.type === "paragraph") {
                  return <p key={index} style={styles.docPara}>{item.content}</p>;
                }

                // List Type
                if (item.type === "list") {
                  return <div key={index} style={styles.docList}>• {item.content}</div>;
                }

                // Table Header Type
                if (item.type === "tableHeader") {
                  return (
                    <div key={index} style={styles.tableHeaderRow}>
                      {item.content.map((col, i) => (
                        <div key={i} style={styles.tableHeadCell}>{col}</div>
                      ))}
                    </div>
                  );
                }

                // Table Row Type
                if (item.type === "tableRow") {
                  return (
                    <div key={index} style={styles.tableDataRow}>
                      {item.content.map((col, i) => (
                        <div key={i} style={styles.tableDataCell}>{col}</div>
                      ))}
                    </div>
                  );
                }
                return null;
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- Styles ---------- */

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f8fafc",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    padding: "20px",
  },

  container: {
    width: "100%",
    maxWidth: "850px",
    background: "#fff",
    padding: "40px",
    borderRadius: "24px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.04)",
  },

  header: {
    textAlign: "center",
    marginBottom: "32px",
  },

  badge: {
    display: "inline-block",
    background: "#eff6ff",
    color: "#2563eb",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase",
    padding: "4px 12px",
    borderRadius: "20px",
    marginBottom: "12px",
    letterSpacing: "0.5px",
  },

  title: {
    fontSize: "28px",
    fontWeight: "800",
    color: "#1e293b",
    margin: "0 0 8px 0",
    letterSpacing: "-0.5px",
  },

  subtitle: {
    color: "#64748b",
    fontSize: "15px",
    margin: 0,
    maxWidth: "450px",
    marginLeft: "auto",
    marginRight: "auto",
  },

  uploadBox: {
    display: "flex",
    gap: "12px",
    marginBottom: "8px",
  },

  dropzone: {
    flex: 1,
    border: "1px solid #e2e8f0",
    background: "#f8fafc",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    padding: "0 20px",
  },

  hiddenInput: { display: "none" },

  fileLabel: {
    fontSize: "14px",
    color: "#475569",
    cursor: "pointer",
    width: "100%",
    padding: "14px 0",
    fontWeight: "500",
  },

  btnActive: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "0 24px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "14px",
    transition: "0.2s",
  },

  btnDisabled: {
    background: "#cbd5e1",
    color: "#94a3b8",
    border: "none",
    padding: "0 24px",
    borderRadius: "12px",
    cursor: "not-allowed",
    fontWeight: "700",
  },

  /* Linear Loader */
  loaderTrack: {
    height: "4px",
    width: "100%",
    background: "#f1f5f9",
    borderRadius: "10px",
    overflow: "hidden",
    position: "relative",
    marginBottom: "32px",
  },

  loaderBar: {
    position: "absolute",
    height: "100%",
    background: "#2563eb",
    animation: "slide 1.5s infinite ease-in-out",
  },

  outputWrapper: {
    border: "1px solid #f1f5f9",
    borderRadius: "16px",
    overflow: "hidden",
    transition: "0.3s",
  },

  outputHeader: {
    background: "#f8fafc",
    padding: "16px 24px",
    borderBottom: "1px solid #f1f5f9",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  outputTitle: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#1e293b",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },

  countBadge: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    fontSize: "11px",
    fontWeight: "700",
    padding: "2px 8px",
    borderRadius: "6px",
    color: "#64748b",
  },

  documentArea: {
    padding: "30px",
    height: "450px",
    overflowY: "auto",
    background: "#fff",
    lineHeight: "1.6",
  },

  emptyState: {
    textAlign: "center",
    marginTop: "80px",
    color: "#94a3b8",
  },

  emptyIcon: { fontSize: "40px", marginBottom: "10px" },

  /* Document Typography */
  docHeader: {
    color: "#1e293b",
    fontSize: "20px",
    fontWeight: "800",
    marginTop: "24px",
    marginBottom: "12px",
    borderLeft: "4px solid #2563eb",
    paddingLeft: "12px",
  },

  docPara: {
    fontSize: "15px",
    color: "#475569",
    marginBottom: "16px",
  },

  docList: {
    fontSize: "15px",
    color: "#475569",
    paddingLeft: "10px",
    marginBottom: "8px",
    fontWeight: "500",
  },

  /* Table Styles */
  tableHeaderRow: {
    display: "flex",
    background: "#1e293b",
    borderRadius: "8px 8px 0 0",
    marginTop: "20px",
  },

  tableHeadCell: {
    flex: 1,
    padding: "12px 15px",
    color: "#fff",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
  },

  tableDataRow: {
    display: "flex",
    borderBottom: "1px solid #f1f5f9",
    background: "#fff",
  },

  tableDataCell: {
    flex: 1,
    padding: "12px 15px",
    fontSize: "14px",
    color: "#334155",
    fontWeight: "500",
  },
};

export default OCRUploader;