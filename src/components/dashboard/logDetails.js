"use client";
 
import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../../actions/axios";
 
const pill = (text, bg, color) => (
  <span style={{
    padding: '4px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    background: bg,
    color: color,
    display: 'inline-block'
  }}>{text}</span>
);
 
const LogDetails = ({ examCode, onBack }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
 
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await API.post(`/api/logs/allData`, { exam_code: examCode });
      setLogs(response.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [examCode]);
 
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);
 
  const aggregated = useMemo(() => {
    if (!logs || logs.length === 0) {
      return {
        student_name: '',
        student_email: '',
        created_at: '',
        totalTabChanges: 0,
        totalKeyPresses: 0,
        violations: {
          faceNotVisible: false,
          multipleFaces: false,
          identityMismatch: false,
          mobileFound: false,
          prohibitedObject: false,
        },
        integrityScore: 100
      };
    }
 
    const first = logs[0] || {};
    const totalTabChanges = logs.reduce((s, l) => s + (l.tab_change_count || 0), 0);
    const totalKeyPresses = logs.reduce((s, l) => s + (l.key_press_count || 0), 0);
    const violations = {
      faceNotVisible: logs.some(l => !!l.face_not_visible),
      multipleFaces: logs.some(l => !!l.multiple_faces_found),
      identityMismatch: logs.some(l => !!l.identity_mismatch),
      mobileFound: logs.some(l => !!l.mobile_found),
      prohibitedObject: logs.some(l => !!l.prohibited_object_found)
    };
 
    let score = 100;
    const deduct = (cond, pts) => { if (cond) score -= pts; };
    deduct(violations.faceNotVisible, 12);
    deduct(violations.multipleFaces, 25);
    deduct(violations.identityMismatch, 35);
    deduct(violations.mobileFound, 20);
    deduct(violations.prohibitedObject, 25);
    score -= Math.min(totalTabChanges * 3, 15);
    score -= Math.min(totalKeyPresses * 2, 10);
    score = Math.max(0, Math.min(100, Math.round(score)));
 
    return {
      student_name: first.student_name || '',
      student_email: first.student_email || '',
      created_at: first.created_at || '',
      totalTabChanges,
      totalKeyPresses,
      violations,
      integrityScore: score
    };
  }, [logs]);
 
  const violationRow = (label, status) => (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '10px 12px', borderRadius: 10, border: '1px solid #e5e7eb',
      background: '#fff'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 16 }}>•</span>
        <span style={{ fontSize: 14, color: '#374151' }}>{label}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {status ? pill('Violated', '#fee2e2', '#b91c1c') : pill('Clear', '#dcfce7', '#166534')}
        <span style={{
          width: 8, height: 8, borderRadius: 999,
          background: status ? '#ef4444' : '#10b981'
        }} />
      </div>
    </div>
  );
 
  return (
    <div
      onClick={onBack}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        zIndex: 2000, padding: '16px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#ffffff', borderRadius: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.25)',
          width: '100%', maxWidth: '550px', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column'
        }}
      >
        {/* Header */}
        <div style={{ padding: '14px 18px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1f2937' }}>Exam Report</h2>
            {pill(examCode, '#f3f4f6', '#111827')}
          </div>
          <button
            onClick={onBack}
            style={{ color: '#6b7280', fontSize: 20, background: 'transparent', border: 'none', cursor: 'pointer', lineHeight: 1 }}
            aria-label="Close"
          >
            ×
          </button>
        </div>
 
        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 18 }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', border: '4px solid #e5e7eb', borderTopColor: '#6366f1', animation: 'spin 1s linear infinite' }} />
            </div>
          ) : logs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ color: '#9ca3af', fontSize: 40, marginBottom: 12 }}>📝</div>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 6 }}>No logs found</h3>
              <p style={{ color: '#6b7280' }}>There are no activity logs for this exam code.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 16 }}>
              {/* Top summary row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: 16 }}>
                <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 999, background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4f46e5', fontWeight: 700 }}>
                    {(aggregated.student_name || 'N')[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: '#111827', fontSize: 14 }}>{aggregated.student_name || 'Candidate'}</div>
                    <div style={{ color: '#6b7280', fontSize: 13 }}>{aggregated.student_email || 'Email unavailable'}</div>
                    <div style={{ display: 'flex', gap: 12, marginTop: 6, color: '#6b7280', fontSize: 12 }}>
                      <span>{new Date(aggregated.created_at || Date.now()).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>{new Date(aggregated.created_at || Date.now()).toLocaleTimeString()}</span>
                      <span>•</span>
                      <span>60 min</span>
                    </div>
                  </div>
                </div>
                <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 12, padding: 16, textAlign: 'center' }}>
                  <div style={{ color: '#065f46', fontSize: 12, fontWeight: 700 }}>Integrity Score</div>
                  <div style={{ color: '#065f46', fontSize: 36, fontWeight: 800, lineHeight: 1, marginTop: 6 }}>{aggregated.integrityScore}</div>
                  <div style={{ color: '#065f46', fontSize: 12 }}>out of 100</div>
                </div>
              </div>
 
              {/* Activity Metrics */}
              <div>
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#1f2937' }}>Activity Metrics</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 10 }}>
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ color: '#374151', fontSize: 14, fontWeight: 600 }}>Tab Changes</div>
                        <div style={{ color: '#6b7280', fontSize: 12 }}>Threshold: 2</div>
                      </div>
                      {pill('Within Limit', '#e0e7ff', '#3730a3')}
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: '#1f2937', marginTop: 6 }}>{aggregated.totalTabChanges}</div>
                  </div>
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ color: '#374151', fontSize: 14, fontWeight: 600 }}>Key Presses</div>
                        <div style={{ color: '#6b7280', fontSize: 12 }}>Suspicious activity</div>
                      </div>
                      {pill('None', '#dcfce7', '#166534')}
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: '#1f2937', marginTop: 6 }}>{aggregated.totalKeyPresses}</div>
                  </div>
                </div>
              </div>
 
              {/* Violation Checks */}
              <div>
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#1f2937' }}>Violation Checks</h4>
                <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
                  {violationRow('Face Not Visible', aggregated.violations.faceNotVisible)}
                  {violationRow('Multiple Faces Detected', aggregated.violations.multipleFaces)}
                  {violationRow('Identity Mismatch', aggregated.violations.identityMismatch)}
                  {violationRow('Mobile Device Found', aggregated.violations.mobileFound)}
                  {violationRow('Prohibited Object Detected', aggregated.violations.prohibitedObject)}
                </div>
              </div>
            </div>
          )}
        </div>
 
        {/* Footer */}
        <div style={{ borderTop: '1px solid #e5e7eb', padding: '12px 18px', background: '#f9fafb' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            <button
              onClick={onBack}
              style={{
                background: 'linear-gradient(90deg, #6366f1, #a855f7)', color: '#fff', padding: '8px 16px', borderRadius: 8,
                fontWeight: 600, border: 'none', cursor: 'pointer'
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
