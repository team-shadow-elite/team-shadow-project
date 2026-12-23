import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [status, setStatus] = useState('Checking backend...')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setStatus(data.message))
      .catch(() => setStatus('Backend not connected'))
  }, [])

  return (
    <div className="app">
      <h1>Team Shadow Project</h1>
      <p>Backend status: {status}</p>
    </div>
  )
}

export default App
