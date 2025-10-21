"use client";

import { useCallback, useEffect, useState } from "react";
import API from "../../actions/axios";

const LogDetails = ({ examCode, onBack }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const fetchLogs = useCallback(async() => {
    setLoading(true);
    try {
      const response = await API.post(`/api/logs/allData`, {exam_code: examCode});
      setLogs(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [examCode]);
  
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const getStatusBadge = (value, type) => {
    let bgColor = "";
    let text = "";
    
    if (type === "boolean") {
      bgColor = value ? "bg-red-500" : "bg-green-500";
      text = value ? "Yes" : "No";
    } else if (type === "count") {
      if (value > 5) bgColor = "bg-red-500";
      else if (value > 2) bgColor = "bg-yellow-500";
      else bgColor = "bg-green-500";
      text = value.toString();
    }
    
    return (
      <span className={`${bgColor} text-white px-3 py-1 rounded-full text-sm font-semibold`}>
        {text}
      </span>
    );
  };

  return (
    <div
      onClick={onBack}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2000,
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.25)',
          width: '100%',
          maxWidth: '1200px',
          maxHeight: '90vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: 'linear-gradient(90deg, #6366f1, #a855f7)',
            padding: '16px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: 0 }}>Exam Logs Details</h2>
            <p style={{ color: '#e0e7ff', fontSize: '14px', margin: 0 }}>Exam Code: {examCode}</p>
          </div>
          <button
            onClick={onBack}
            style={{
              color: '#fff',
              fontSize: '24px',
              fontWeight: 700,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              lineHeight: 1,
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '256px' }}>
              <div style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                border: '4px solid #e5e7eb',
                borderTopColor: '#6366f1',
                animation: 'spin 1s linear infinite'
              }} />
            </div>
          ) : logs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <div style={{ color: '#9ca3af', fontSize: '48px', marginBottom: '16px' }}>📝</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>No logs found</h3>
              <p style={{ color: '#6b7280' }}>There are no activity logs for this exam code.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '24px' }}>
              <div style={{ background: '#f9fafb', borderRadius: '8px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '8px' }}>Summary</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px', textAlign: 'center' }}>
                  <div style={{ background: '#fff', borderRadius: '8px', padding: '12px' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#ef4444' }}>
                      {logs.filter(log => log.face_not_visible).length}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Face Issues</div>
                  </div>
                  <div style={{ background: '#fff', borderRadius: '8px', padding: '12px' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#f59e0b' }}>
                      {logs.filter(log => log.mobile_found || log.prohibited_object_found).length}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Object Violations</div>
                  </div>
                  <div style={{ background: '#fff', borderRadius: '8px', padding: '12px' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#8b5cf6' }}>
                      {logs.reduce((sum, log) => sum + log.tab_change_count + log.key_press_count, 0)}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Violations</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '24px' }}>
                {logs.map((log, index) => (
                  <div key={log.id || index} style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    <div style={{ background: 'linear-gradient(90deg, #f9fafb, #f3f4f6)', padding: '16px', borderBottom: '1px solid #e5e7eb' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h4 style={{ fontSize: '16px', fontWeight: 600, color: '#111827', margin: 0 }}>{log.student_name}</h4>
                          <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>{log.student_email}</p>
                        </div>
                      </div>
                    </div>

                    <div style={{ padding: '24px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '24px' }}>
                        <div>
                          <h5 style={{ fontWeight: 500, color: '#374151', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', marginBottom: '12px' }}>Activity Violations</h5>
                          <div style={{ display: 'grid', gap: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '13px', color: '#6b7280' }}>Tab Changes:</span>
                              {getStatusBadge(log.tab_change_count, "count")}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '13px', color: '#6b7280' }}>Key Presses:</span>
                              {getStatusBadge(log.key_press_count, "count")}
                            </div>
                          </div>
                        </div>

                        <div>
                          <h5 style={{ fontWeight: 500, color: '#374151', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', marginBottom: '12px' }}>Face Detection</h5>
                          <div style={{ display: 'grid', gap: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '13px', color: '#6b7280' }}>Face Not Visible:</span>
                              {getStatusBadge(log.face_not_visible, "boolean")}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '13px', color: '#6b7280' }}>Multiple Faces:</span>
                              {getStatusBadge(log.multiple_faces_found, "boolean")}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '13px', color: '#6b7280' }}>Identity Mismatch:</span>
                              {getStatusBadge(log.identity_mismatch, "boolean")}
                            </div>
                          </div>
                        </div>

                        <div>
                          <h5 style={{ fontWeight: 500, color: '#374151', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', marginBottom: '12px' }}>Object Detection</h5>
                          <div style={{ display: 'grid', gap: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '13px', color: '#6b7280' }}>Mobile Found:</span>
                              {getStatusBadge(log.mobile_found, "boolean")}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '13px', color: '#6b7280' }}>Prohibited Object:</span>
                              {getStatusBadge(log.prohibited_object_found, "boolean")}
                            </div>
                          </div>
                        </div>

                        <div>
                          <h5 style={{ fontWeight: 500, color: '#374151', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', marginBottom: '12px' }}>Overall Status</h5>
                          <div style={{ textAlign: 'center' }}>
                            {(() => {
                              const hasViolations = log.face_not_visible || log.multiple_faces_found || 
                                                   log.mobile_found || log.prohibited_object_found || 
                                                   log.identity_mismatch || 
                                                   log.tab_change_count > 0 || log.key_press_count > 0;
                              return (
                                <span style={{
                                  padding: '8px 16px',
                                  borderRadius: '9999px',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  background: hasViolations ? '#fee2e2' : '#dcfce7',
                                  color: hasViolations ? '#b91c1c' : '#166534',
                                }}>
                                  {hasViolations ? '⚠️ Flagged' : '✅ Clean'}
                                </span>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ borderTop: '1px solid #e5e7eb', padding: '16px 24px', background: '#f9fafb' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            <button
              onClick={onBack}
              style={{
                background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '8px',
                fontWeight: 500,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Back to Exam Codes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogDetails;
