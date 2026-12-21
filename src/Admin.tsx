import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ExternalLink, LockKeyhole, LogOut, Save } from 'lucide-react';
import { Portfolio } from './App';
import { CustomizerDrawer, type CustomizerTab } from './components/CustomizerDrawer';
import { usePortfolioStorage } from './hooks/usePortfolioStorage';
import { publicPortfolio } from './data/publicPortfolio';
import './admin.css';

const sessionKey = 'portfolio_admin_session';

function request(action: 'login' | 'logout' | 'session' | 'save', token = '', body?: unknown) {
  return fetch('/__portfolio/' + action, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: 'Bearer ' + token }),
    },
    body: JSON.stringify(body),
  });
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(sessionKey) ?? '');
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function lock(message: string) {
    sessionStorage.removeItem(sessionKey);
    setVerified(false);
    setToken('');
    setError(message);
  }

  useEffect(() => {
    if (!token) {
      document.documentElement.dataset.theme = publicPortfolio.theme;
      document.documentElement.style.setProperty('--accent', publicPortfolio.accentColor);
      return;
    }
    let active = true;
    let timer: number;
    const expired = () => lock('Session ended. Reload for a new sign-in code.');
    async function check() {
      try {
        const response = await request('session', token);
        if (!active) return;
        if (!response.ok) return expired();
        const { expires } = await response.json();
        if (!active) return;
        setVerified(true);
        timer = window.setTimeout(expired, expires - Date.now());
      } catch {
        if (active) lock('Cannot connect to the local server. Restart it and reload.');
      }
    }
    void check();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [token]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get('code')).trim();
    setBusy(true);
    setError('');
    try {
      const response = await request('login', '', { code });
      if (!response.ok) {
        setError('Invalid or expired code. Reload and check the terminal.');
        return;
      }
      const { session } = await response.json();
      sessionStorage.setItem(sessionKey, session);
      setToken(session);
    } catch {
      setError('Sign-in failed. Check the local server and allow browser storage.');
    } finally {
      setBusy(false);
    }
  }

  if (token && verified) {
    return <Editor token={token}
      onExpired={() => lock('Session ended. Reload for a new sign-in code.')}
      onLogout={() => {
        void request('logout', token).catch(() => {});
        lock('Signed out. Reload to get another code.');
      }} />;
  }

  return (
    <main className="admin-login">
      <form onSubmit={signIn}>
        <LockKeyhole size={24} color="var(--ink)" />
        <h1>Portfolio admin</h1>
        <p>Enter the one-time code from the terminal running this site. It expires in five minutes.</p>
        <label htmlFor="admin-code">Sign-in code</label>
        <input id="admin-code" name="code" type="password" autoComplete="one-time-code"
          required autoFocus spellCheck={false} disabled={!!token || busy} />
        {error && <p role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={!!token || busy}>
          {token || busy ? 'Signing in…' : 'Sign in'}
        </button>
        <a href="/"><ArrowLeft size={15} /> Back to public site</a>
      </form>
    </main>
  );
}

interface EditorProps {
  token: string;
  onExpired: () => void;
  onLogout: () => void;
}

function Editor({ token, onExpired, onLogout }: EditorProps) {
  const { data, setData, resetPortfolio, exportJson, importJson, storageError } = usePortfolioStorage();
  const [tab, setTab] = useState<CustomizerTab>('hero');
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => { setMessage(''); }, [data]);

  async function save() {
    setSaving(true);
    try {
      const response = await request('save', token, data);
      if (response.status === 401) return onExpired();
      if (response.ok) setMessage('Saved locally. Redeploy to update the live site.');
      else if (response.status === 413) setMessage('Over 8 MB. Reduce image sizes and try again.');
      else if (response.status === 400) setMessage('Check the portfolio data before saving.');
      else setMessage('Could not save. Check your terminal and try again.');
    } catch {
      setMessage('Connection lost. Check the server and try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Portfolio data={data}
        onToggleTheme={() => setData(prev => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))}
        onTogglePreview={() => { setPreview(!preview); setOpen(false); }}
        edit={preview ? undefined : section => { setTab(section); setOpen(true); }} />
      {!preview && <aside className="admin-tools" aria-label="Admin controls">
        <div className="admin-bar">
          <span role="status">{message || 'Admin draft'}</span>
          <a href="/" rel="noopener noreferrer" target="_blank">Public view <ExternalLink size={14} /></a>
          <button className="btn btn-primary btn-sm" disabled={saving} onClick={save}>
            <Save size={15} />{saving ? 'Saving…' : 'Save public version'}
          </button>
          <button onClick={onLogout} disabled={saving}><LogOut size={15} /> Sign out</button>
          {storageError && <span role="alert">Browser storage full or disabled. Export your draft before leaving.</span>}
        </div>
      </aside>}
      <CustomizerDrawer open={open} activeTab={tab} data={data} onChangeTab={setTab}
        onClose={() => setOpen(false)} onUpdate={setData} onExport={exportJson}
        onImport={importJson} onReset={resetPortfolio} />
    </>
  );
}
