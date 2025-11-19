// App.js
import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('in');
  const [formData, setFormData] = useState({
    name: '',
    fingerprintId: '',
    role: 'Manager'
  });
  const [latestAction, setLatestAction] = useState(null);

  // Feedback for input validation or success
  const [feedback, setFeedback] = useState(null); // { type: 'error' | 'success', message: string }

  // History modal states
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyFilter, setHistoryFilter] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Show temporary feedback
  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleTimeIn = () => {
    if (!formData.name || !formData.fingerprintId) {
      showFeedback('error', 'Please fill in all required fields!');
      return;
    }

    const newRecord = {
      id: Date.now(),
      name: formData.name,
      fingerprintId: formData.fingerprintId,
      role: formData.role,
      timeIn: currentTime.toLocaleTimeString('en-US', { hour12: false }),
      timeOut: null,
      status: 'in',
      date: currentTime.toLocaleDateString()
    };

    setAttendanceRecords([newRecord, ...attendanceRecords]);
    setLatestAction({ type: 'in', record: newRecord });
    showFeedback('success', `Time In recorded for ${newRecord.name}`);
    setTimeout(() => setLatestAction(null), 5000);

    setShowModal(false);
    setFormData({ name: '', fingerprintId: '', role: 'Manager' });
  };

  const handleTimeOut = () => {
    if (!formData.fingerprintId) {
      showFeedback('error', 'Please enter Fingerprint ID!');
      return;
    }

    const existingRecord = attendanceRecords.find(
      r => r.fingerprintId === formData.fingerprintId && r.status === 'in'
    );

    if (existingRecord) {
      const updatedRecords = attendanceRecords.map(record =>
        record.id === existingRecord.id
          ? { ...record, timeOut: currentTime.toLocaleTimeString('en-US', { hour12: false }), status: 'out' }
          : record
      );

      setAttendanceRecords(updatedRecords);
      setLatestAction({
        type: 'out',
        record: { ...existingRecord, timeOut: currentTime.toLocaleTimeString('en-US', { hour12: false }) }
      });
      showFeedback('success', `Time Out recorded for ${existingRecord.name}`);
      setTimeout(() => setLatestAction(null), 5000);

      setShowModal(false);
      setFormData({ name: '', fingerprintId: '', role: 'Manager' });
    } else {
      showFeedback('error', 'No active Time In found for this Fingerprint ID!');
    }
  };

  const openModal = type => {
    setModalType(type);
    setShowModal(true);
    setFeedback(null);
  };

  const openHistory = records => {
    setHistoryRecords(records);
    setHistoryFilter('');
    setShowHistoryModal(true);
  };

  const activeCount = attendanceRecords.filter(r => r.status === 'in').length;
  const todayRecords = attendanceRecords.filter(r => r.date === currentTime.toLocaleDateString());
  const outCount = attendanceRecords.filter(r => r.status === 'out').length;

  const filteredHistory = historyRecords.filter(r =>
    r.name.toLowerCase().includes(historyFilter.toLowerCase()) ||
    r.date.includes(historyFilter)
  );

  return (
    <div className="app-container">
      {/* Header */}
      <div className="header-card">
        <div className="header-content">
          <div>
            <h1 className="title">Attendance System</h1>
            <p className="subtitle">Fingerprint Authentication Enabled</p>
          </div>
          <div className="clock-section">
            <div className="clock-time">{currentTime.toLocaleTimeString('en-US', { hour12: false })}</div>
            <div className="clock-date">
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>
      </div>

      {/* Feedback message */}
      {feedback && (
        <div
          style={{
            margin: '12px 0',
            padding: '10px 14px',
            borderRadius: '10px',
            color: feedback.type === 'error' ? 'orange' : 'white',
            background: feedback.type === 'error' ? 'rgba(255,140,0,0.2)' : 'rgba(0,128,0,0.7)',
            fontWeight: 700,
            textAlign: 'center'
          }}
        >
          {feedback.message}
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-active" onClick={() => openHistory(attendanceRecords.filter(r => r.status === 'in'))} style={{ cursor: 'pointer' }}>
          <div className="stat-content">
            <p className="stat-label">Active Now</p>
            <p className="stat-value">{activeCount}</p>
          </div>
        </div>

        <div className="stat-card stat-today" onClick={() => openHistory(todayRecords)} style={{ cursor: 'pointer' }}>
          <div className="stat-content">
            <p className="stat-label">Today's Records</p>
            <p className="stat-value">{todayRecords.length}</p>
          </div>
        </div>

        <div className="stat-card stat-out" onClick={() => openHistory(attendanceRecords.filter(r => r.status === 'out'))} style={{ cursor: 'pointer' }}>
          <div className="stat-content">
            <p className="stat-label">OUT</p>
            <p className="stat-value">{outCount}</p>
          </div>
        </div>
      </div>

      {/* Latest Action Alert */}
      {latestAction && (
        <div className={`alert-card ${latestAction.type === 'in' ? 'alert-in' : 'alert-out'}`}
             onClick={() => openHistory(attendanceRecords.filter(r => r.fingerprintId === latestAction.record.fingerprintId))}
             style={{ cursor: 'pointer' }}>
          <div className="alert-content">
            <h3 className="alert-title">{latestAction.type === 'in' ? 'TIME IN RECORDED' : 'TIME OUT RECORDED'}</h3>
            <p className="alert-name">{latestAction.record.name} - {latestAction.record.role}</p>
            <p className="alert-fingerprint">Fingerprint ID: {latestAction.record.fingerprintId}</p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-buttons">
        <button onClick={() => openModal('in')} className="btn btn-time-in">TIME IN</button>
        <button onClick={() => openModal('out')} className="btn btn-time-out">TIME OUT</button>
      </div>

      {/* Attendance Records Table */}
      <div className="table-card">
        <div className="table-header">
          <h2 className="table-title">Attendance Records</h2>
        </div>

        {attendanceRecords.length === 0 ? (
          <div className="empty-state">
            <p className="empty-text">No attendance records yet</p>
            <p className="empty-subtext">Click TIME IN to start recording attendance</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Employee Info</th>
                  <th>Fingerprint ID</th>
                  <th>Role</th>
                  <th>Time In</th>
                  <th>Time Out</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceRecords.map(record => (
                  <tr key={record.id}
                      className={`record-row ${record.status === 'in' ? 'row-in' : 'row-out'}`}
                      onClick={() => openHistory(attendanceRecords.filter(r => r.fingerprintId === record.fingerprintId))}
                      style={{ cursor: 'pointer' }}>
                    <td>
                      <div className="employee-info">
                        <div className={`avatar ${record.status === 'in' ? 'avatar-in' : 'avatar-out'}`}>
                          {record.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="employee-name">{record.name}</div>
                          <div className="employee-date">{record.date}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-fingerprint">{record.fingerprintId}</span></td>
                    <td><span className="badge badge-role">{record.role}</span></td>
                    <td className="time-in">{record.timeIn}</td>
                    <td className="time-out">{record.timeOut || '-'}</td>
                    <td><span className={`badge ${record.status === 'in' ? 'badge-active' : 'badge-out'}`}>{record.status === 'in' ? 'ACTIVE' : 'OUT'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for Time In / Time Out */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">{modalType === 'in' ? 'Time In' : 'Time Out'}</h2>

            <div className="modal-form">
              {modalType === 'in' && (
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="form-input" placeholder="Enter full name"/>
                  {!formData.name && feedback?.type === 'error' && modalType === 'in' && (
                    <p style={{ color: 'orange', fontSize: '12px', marginTop: '4px' }}>Name is required!</p>
                  )}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Fingerprint ID</label>
                <input type="text" value={formData.fingerprintId} onChange={(e) => setFormData({...formData, fingerprintId: e.target.value})} className="form-input" placeholder="e.g., FP-001"/>
                {!formData.fingerprintId && feedback?.type === 'error' && (
                  <p style={{ color: 'orange', fontSize: '12px', marginTop: '4px' }}>Fingerprint ID is required!</p>
                )}
              </div>

              {modalType === 'in' && (
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="form-input">
                    <option value="Manager">Manager</option>
                    <option value="Employee">Employee</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button onClick={() => { setShowModal(false); setFormData({ name: '', fingerprintId: '', role: 'Manager' }); setFeedback(null); }} className="btn btn-cancel">Cancel</button>
              <button onClick={modalType === 'in' ? handleTimeIn : handleTimeOut} className={`btn ${modalType === 'in' ? 'btn-submit-in' : 'btn-submit-out'}`}>
                {modalType === 'in' ? 'Record Time In' : 'Record Time Out'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <div className="modal-overlay">
          <div className="modal-content history-modal">
            <h2 className="modal-title">Attendance History</h2>

            <input
              type="text"
              placeholder="Filter by name or date"
              value={historyFilter}
              onChange={e => setHistoryFilter(e.target.value)}
              className="history-filter-input"
            />

            <div className="history-table-wrapper">
              {filteredHistory.length === 0 ? (
                <p style={{ padding: '12px' }}>No records found.</p>
              ) : (
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Date</th>
                      <th>Time In</th>
                      <th>Time Out</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.map(r => (
                      <tr key={r.id}>
                        <td>{r.name}</td>
                        <td>{r.date}</td>
                        <td>{r.timeIn}</td>
                        <td>{r.timeOut || '-'}</td>
                        <td>
                          <span className={`history-badge ${r.status === 'in' ? 'history-badge-active' : 'history-badge-out'}`}>
                            {r.status === 'in' ? 'ACTIVE' : 'OUT'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="modal-actions">
              <button onClick={() => setShowHistoryModal(false)} className="btn btn-cancel">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
