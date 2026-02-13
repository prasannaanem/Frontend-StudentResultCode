import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('result'); // result | add
  const [hallTicket, setHallTicket] = useState('');
  const [studentResult, setStudentResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Add marks form
  const [formData, setFormData] = useState({
    name: '',
    hallTicket: '',
    telugu: '',
    english: '',
    ps: '',
    ns: '',
    social: '',
    hindi: ''
  });
  const [saveStatus, setSaveStatus] = useState('');

  const subjects = [
    { label: 'తెలుగు', field: 'telugu', passMark: 35 },
    { label: 'English', field: 'english', passMark: 35 },
    { label: 'PS', field: 'ps', passMark: 35 },
    { label: 'NS', field: 'ns', passMark: 35 },
    { label: 'Social', field: 'social', passMark: 35 },
    { label: 'హిందీ', field: 'hindi', passMark: 25 }
  ];

  // Check Result
  const checkResult = async () => {
    if (hallTicket.length !== 5) {
      setError('5 అక్షరాలు Hall Ticket ఎంటర్ చేయండి');
      return;
    }

    setLoading(true);
    setError('');
    setStudentResult(null);

    try {
      const response = await axios.get(`http://localhost:8080/api/students/result/${hallTicket}`);
      setStudentResult(response.data);
    } catch (err) {
      setError('Hall Ticket Number సరైనది కాదు');
    }
    setLoading(false);
  };

  // Save Marks
  const saveMarks = async () => {
    const data = {
      name: formData.name.trim(),
      hallTicket: formData.hallTicket.toUpperCase().trim(),
      telugu: parseInt(formData.telugu) || 0,
      english: parseInt(formData.english) || 0,
      ps: parseInt(formData.ps) || 0,
      ns: parseInt(formData.ns) || 0,
      social: parseInt(formData.social) || 0,
      hindi: parseInt(formData.hindi) || 0
    };

    // Validation
    if (!data.name || data.name.length < 2) {
      setSaveStatus('పేరు 2 అక్షరాలు కనిపెట్టండి');
      return;
    }
    if (data.hallTicket.length !== 5) {
      setSaveStatus('5 అక్షరాల Hall Ticket ఎంటర్ చేయండి');
      return;
    }

    setSaveStatus('సేవ్ చేస్తున్నాం...');
    try {
      const response = await axios.post('http://localhost:8080/api/students/add', data);
      setSaveStatus(response.data);

      // Reset form
      setFormData({
        name: '', hallTicket: '', telugu: '', english: '',
        ps: '', ns: '', social: '', hindi: ''
      });

      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      setSaveStatus('సేవ్ అవ్వలేదు. మళ్లీ ప్రయత్నించండి');
    }
  };

  const updateFormField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="logo">
          <h1>📜 10వ తరగతి ఫలితాలు 2026</h1>
          <p>AP/TS SSC Results</p>
        </div>
        <button
          className="page-toggle"
          onClick={() => setCurrentPage(currentPage === 'result' ? 'add' : 'result')}
        >
          {currentPage === 'result' ? '➕ మార్కులు జోడించండి' : '🏠 ఫలితాలు చూడండి'}
        </button>
      </header>

      <main className="main-content">
        {/* RESULT PAGE */}
        {currentPage === 'result' && (
          <div className="result-page">
            <div className="card">
              <h2>🎓 Hall Ticket ఎంటర్ చేయండి</h2>
              <div className="input-group">
                <input
                  type="text"
                  className="hallticket-input"
                  placeholder="STU001"
                  value={hallTicket}
                  onChange={(e) => setHallTicket(e.target.value.toUpperCase().slice(0, 5))}
                  maxLength={5}
                />
                <button
                  className="check-button"
                  onClick={checkResult}
                  disabled={loading}
                >
                  {loading ? 'చూస్తున్నాం...' : 'ఫలితాలు చూడండి'}
                </button>
              </div>

              {error && <div className="error-message">{error}</div>}

              {studentResult && (
                <div className={`result-card ${studentResult.status?.toLowerCase()}`}>
                  <div className="student-header">
                    <h3>👨‍🎓 {studentResult.name}</h3>
                    <div className="hallticket-display">Hall Ticket: {studentResult.hallTicket}</div>
                  </div>

                  <div className="marks-grid">
                    {subjects.map((subject) => (
                      <div key={subject.field} className={`mark-card ${studentResult[subject.field] >= subject.passMark ? 'pass' : 'fail'}`}>
                        <div className="subject-name">{subject.label}</div>
                        <div className="mark-value">{studentResult[subject.field]}</div>
                        <span className={`status-dot ${studentResult[subject.field] >= subject.passMark ? 'pass' : 'fail'}`}>
                          {studentResult[subject.field] >= subject.passMark ? '✓' : '✗'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="final-result">
                    <div className={`overall-status ${studentResult.status?.toLowerCase()}`}>
                      {studentResult.status} - {studentResult.result}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ADD MARKS PAGE */}
        {currentPage === 'add' && (
          <div className="add-marks-page">
            <div className="card">
              <h2>➕ విద్యార్థి మార్కులు జోడించండి</h2>

              <div className="form-group">
                <input
                  className="form-input"
                  placeholder="విద్యార్థి పేరు"
                  value={formData.name}
                  onChange={(e) => updateFormField('name', e.target.value)}
                />
                <input
                  className="form-input"
                  placeholder="Hall Ticket (STU001)"
                  value={formData.hallTicket}
                  onChange={(e) => updateFormField('hallTicket', e.target.value.toUpperCase())}
                  maxLength={5}
                />
              </div>

              <div className="marks-grid">
                {subjects.map((subject) => (
                  <div key={subject.field} className="subject-input">
                    <label>{subject.label}</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="mark-input"
                      value={formData[subject.field]}
                      onChange={(e) => updateFormField(subject.field, e.target.value)}
                      placeholder="0-100"
                    />
                  </div>
                ))}
              </div>

              <button className="save-button" onClick={saveMarks}>
                💾 మార్కులు సేవ్ చేయండి
              </button>

              {saveStatus && (
                <div className={`save-message ${saveStatus.includes('✅') ? 'success' : 'error'}`}>
                  {saveStatus}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2026 AP/TS SSC Results Portal</p>
      </footer>
    </div>
  );
}

export default App;
