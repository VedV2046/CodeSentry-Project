import { useState, useEffect } from 'react';
import './App.css'
import Footer from './footer.jsx';

const API = import.meta.env.VITE_API_URL;

function FindingCard({f}){
  const [open, setOpen] = useState(false);

  return (
    <div className="error-finding">
      <div className="finding-head" onClick={() => setOpen(!open)}>
        <span className={`badge ${f.severity.toLowerCase()}`}>{f.severity}</span>
        {f.file_path}:{f.line}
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

  return(
    <div className='page'>
      <div className="app">
        <h1 className='title'>CodeSentry</h1>
        <h2 className='subtitle'>Securing GitHub Repositories With AI</h2>
        <input className='url-input' placeholder='https://github.com/owner/repo' value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)}/>
        <button className='scan-btn' onClick={startScan}>Scan</button>

        {error && <p className='error'>{error}</p>}
        {scan && <p className='scan-id'>Scan #{scan.id} is {scan.status}</p>}
        {scan?.status === "failed" && <p className="error">{scan.error}</p>}
        {scan?.findings?.map((f) => <FindingCard className='findings' key={f.id} f={f} />)}
      </div>
      
      <Footer></Footer>
    </div>
  )
}

export default App
