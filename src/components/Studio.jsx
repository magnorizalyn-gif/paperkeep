import { useState, useRef } from 'react';
import { Camera, Mic, FileText, CheckSquare, Loader } from 'lucide-react';
import { transcribeImage, imageToDocument, textToChecklist, suggestCategory } from '../lib/ai';
import { uploadNoteImage } from '../lib/storage';

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result.split(',')[1]);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}


export default function Studio({ userId, onAddNote }) {
  const [busy, setBusy] = useState('');
  const [status, setStatus] = useState('');
  const [voiceText, setVoiceText] = useState('');
  const [listening, setListening] = useState(false);
  const [checklistPrompt, setChecklistPrompt] = useState('');
  const photoRef = useRef();
  const docRef = useRef();

  async function handlePhotoNote(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy('photo');
    setStatus('Transcribing image…');
    try {
      const [base64, url] = await Promise.all([
        fileToBase64(file),
        uploadNoteImage(userId, file),
      ]);
      const body = await transcribeImage(base64, file.type);
      const category = await suggestCategory(body);
      await onAddNote({ type: 'text', title: 'Photo note', body, category, image_url: url });
      setStatus('Photo note saved! ✨');
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
    setBusy('');
    photoRef.current.value = '';
  }

  async function handleScreenshotDoc(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy('doc');
    setStatus('Analysing screenshot…');
    try {
      const base64 = await fileToBase64(file);
      const doc = await imageToDocument(base64, file.type);
      const category = await suggestCategory(doc.title || doc.body || '');
      const note = { category, title: doc.title || 'Document', type: doc.type || 'text' };
      if (doc.type === 'table') note.table = { headers: doc.headers, rows: doc.rows };
      else if (doc.type === 'chart') note.chart = { title: doc.title, data: doc.data };
      else note.body = doc.body;
      await onAddNote(note);
      setStatus('Document created! 📄');
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
    setBusy('');
    docRef.current.value = '';
  }

  function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setStatus('Speech recognition not supported in this browser.'); return; }
    const rec = new SR();
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => setVoiceText(e.results[0][0].transcript);
    rec.start();
  }

  async function saveVoiceNote() {
    if (!voiceText.trim()) return;
    setBusy('voice');
    setStatus('Categorising…');
    try {
      const category = await suggestCategory(voiceText);
      await onAddNote({ type: 'text', title: 'Voice idea', body: voiceText, category });
      setVoiceText('');
      setStatus('Voice idea saved! 🎤');
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
    setBusy('');
  }

  async function handleChecklist() {
    if (!checklistPrompt.trim()) return;
    setBusy('checklist');
    setStatus('Building checklist…');
    try {
      const result = await textToChecklist(checklistPrompt);
      const category = await suggestCategory(checklistPrompt);
      await onAddNote({ type: 'checklist', title: result.title, items: result.items, category });
      setChecklistPrompt('');
      setStatus('Smart checklist created! ✅');
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
    setBusy('');
  }

  return (
    <div className="studio-view">
      <h2 className="studio-heading">AI Studio ✨</h2>
      <p className="studio-sub">Let AI help you capture and organise your thoughts</p>

      {status && (
        <div className={`studio-status${status.startsWith('Error') ? ' error' : ''}`}>{status}</div>
      )}

      <div className="studio-grid">
        {/* Photo → Note */}
        <div className="studio-card">
          <div className="studio-icon"><Camera size={28} /></div>
          <h3>Photo → Note</h3>
          <p>Take a photo of handwritten notes and we'll transcribe them.</p>
          <label className={`btn-primary studio-btn${busy === 'photo' ? ' loading' : ''}`}>
            {busy === 'photo' ? <Loader size={16} className="spin" /> : <Camera size={16} />}
            {busy === 'photo' ? 'Processing…' : 'Choose photo'}
            <input ref={photoRef} type="file" accept="image/*" hidden onChange={handlePhotoNote} />
          </label>
        </div>

        {/* Screenshot → Doc */}
        <div className="studio-card">
          <div className="studio-icon"><FileText size={28} /></div>
          <h3>Screenshot → Doc</h3>
          <p>Upload a screenshot of data or text to turn it into a structured note.</p>
          <label className={`btn-primary studio-btn${busy === 'doc' ? ' loading' : ''}`}>
            {busy === 'doc' ? <Loader size={16} className="spin" /> : <FileText size={16} />}
            {busy === 'doc' ? 'Processing…' : 'Choose screenshot'}
            <input ref={docRef} type="file" accept="image/*" hidden onChange={handleScreenshotDoc} />
          </label>
        </div>

        {/* Voice Idea */}
        <div className="studio-card">
          <div className="studio-icon"><Mic size={28} /></div>
          <h3>Voice Idea</h3>
          <p>Speak your idea and it'll be saved and auto-categorised.</p>
          <button
            className={`btn-secondary studio-btn${listening ? ' pulse' : ''}`}
            onClick={startVoice}
            disabled={listening}
          >
            <Mic size={16} /> {listening ? 'Listening…' : 'Start recording'}
          </button>
          {voiceText && (
            <div className="voice-preview">
              <p>{voiceText}</p>
              <button
                className={`btn-primary${busy === 'voice' ? ' loading' : ''}`}
                onClick={saveVoiceNote}
                disabled={!!busy}
              >
                {busy === 'voice' ? 'Saving…' : 'Save idea'}
              </button>
            </div>
          )}
        </div>

        {/* Smart Checklist */}
        <div className="studio-card">
          <div className="studio-icon"><CheckSquare size={28} /></div>
          <h3>Smart Checklist</h3>
          <p>Describe what you need to do and we'll build a checklist.</p>
          <textarea
            className="form-input"
            rows={3}
            value={checklistPrompt}
            onChange={(e) => setChecklistPrompt(e.target.value)}
            placeholder="Plan a dinner party for 6 people…"
          />
          <button
            className={`btn-primary studio-btn${busy === 'checklist' ? ' loading' : ''}`}
            onClick={handleChecklist}
            disabled={!!busy || !checklistPrompt.trim()}
          >
            {busy === 'checklist' ? <><Loader size={16} className="spin" /> Building…</> : 'Generate checklist'}
          </button>
        </div>
      </div>
    </div>
  );
}
