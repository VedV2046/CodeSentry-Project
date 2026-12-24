import { useState, useEffect } from 'react';
import './App.css'

const API = import.meta.env.VITE_API_URL;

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

  return(
    <div className="app">
      <h1 className='title'>CodeSentry</h1>
      <input className='url-input' placeholder='https://github.com/owner/repo' value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)}/>
      <button className='scan-btn' onClick={startScan}>Scan</button>

      {error && <p className='error'>{error}</p>}
      {scan && <p className='scan-id'>Scan ID: {scan.id}</p>}
    </div>
  )
}

export default App
