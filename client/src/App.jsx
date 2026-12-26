import { useState, useEffect } from 'react';
import './App.css'
import Footer from './footer.jsx';

const API = import.meta.env.VITE_API_URL;

function FindingCard({f}){
  const [open, setOpen] = useState(false);

  return (
    <div className="error-finding">
      <div className="finding-head" onClick={() => setOpen(!open)} >
        <div className={`badge ${f.severity.toLowerCase()}`}>{f.severity}</div>
        {f.file_path}:{f.line}
        <p><i className={`arrow ${open ? 'up' : 'down'}`}></i></p>
      </div>

      {open && (
        <div className="finding-body">
          <pre className="snippet">{f.snippet}</pre>
          <p>{f.explanation || f.message}</p>
          {f.fix && <p><b>Suggested fix:</b> {f.fix}</p>}
          {f.likely_false_positive && <p>The AI thinks this may be a false alarm.</p>}
        </div>
      )}
    </div>
  );
}


function App() {
  const [repoUrl, setRepoUrl] = useState("");
  const [scan, setScan] = useState(null);
  const [error, setError] = useState("");

  async function startScan() {
    try{
      setError("");
      const res = await fetch(`${API}/api/scans`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({repoUrl})
      });

      const data = await res.json();
      if(!res.ok) {
        setError(data.error);
        return;
      }
      setScan(data);
    }
    catch {
      setError("Cannot Reach THe Server")
    }
  }

  useEffect(() => {
    if(!scan || scan.status === 'done' || scan.status === 'failed') return;

    const timer = setInterval(async() => {
      const res = await fetch(`${API}/api/scans/${scan.id}`);
      const data = await res.json();
      setScan(data);
    }, 3000);

    return () => {
      clearInterval(timer);
    };
  }, [scan?.id, scan?.status]);

  const counts = (scan?.findings || []).reduce((acc, f) => {
    const sev = f.severity?.toUpperCase();
    if(sev === "ERROR") acc.errors ++;
    else if(sev === "WARNING") acc.warnings ++;
    else acc.info ++

    return acc;
  }, { errors: 0, warnings: 0, info: 0 });

  return(
    <div className='page'>
      <div className="app">
        <h1 className='title'>CodeSentry</h1>
        <h2 className='subtitle'>Securing GitHub Repositories With AI</h2>
        <input className='url-input' placeholder='https://github.com/owner/repo' value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)}/>
        <button
          className='scan-btn'
          onClick={startScan}
          disabled={Boolean(scan && scan.status !== 'done' && scan.status !== 'failed')}>Scan
        </button>

        {error && <p className='error'>{error}</p>}
        {scan && <p className='scan-id'>Scan #{scan.id} is {scan.status}</p>}
        {scan?.status === "failed" && <p className="error">{scan.error}</p>}
        {scan?.findings && <div className="stats">
          <span className='stat errors'>Errors: {counts.errors}</span>
          <span className='stat warning'>Warnings: {counts.warnings}</span>
          <span className='stat info'>Info: {counts.info}</span>
        </div>}
        {scan?.findings?.map((f) => <FindingCard className='findings' key={f.id} f={f} />)}
      </div>
      
      <Footer></Footer>
    </div>
  )
}

export default App
