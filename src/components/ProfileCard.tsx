import { useState, type PointerEvent } from 'react';
import { Code2, IdCard, MapPin } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';
import './profile.css';

function Landscape() {
  return (
    <svg className="profile-landscape" viewBox="0 0 560 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#080921" />
          <stop offset=".48" stopColor="var(--accent)" />
          <stop offset=".72" stopColor="#fff0eb" />
        </linearGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#ffffff24" />
        </linearGradient>
        <linearGradient id="valley" x2=".1" y2="1">
          <stop stopColor="#14152e" />
          <stop offset=".86" stopColor="#090a16" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#fff5ed" stopOpacity=".92" />
          <stop offset="1" stopColor="#ffd9f1" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="560" height="380" fill="url(#sky)" />
      <ellipse cx="314" cy="218" rx="275" ry="168" fill="url(#halo)" />
      <g className="profile-stars" fill="white">
        {Array.from({ length: 92 }, (_, i) => (
          <circle key={i} cx={(i*137.4)%560} cy={(i*i*53.25)%177} r={i%7 ? .65 : 1.35} opacity={.3+(i%6)/10} />
        ))}
      </g>
      <g className="profile-sun">
        <circle cx="310" cy="182" r="73" fill="url(#sun)" />
        <g stroke="white" fill="none" opacity=".38">
          <circle cx="310" cy="182" r="84" strokeDasharray="1 5" />
          <ellipse cx="310" cy="182" rx="176" ry="37" transform="rotate(-21 310 182)" />
        </g>
        <circle cx="445" cy="109" r="3" fill="#fff" />
      </g>
      <path fill="var(--accent)" opacity=".68" d="M0 172 64 184 98 175 161 206 198 195 223 203 256 192 304 222 359 202 391 207 440 183 463 190 509 168 560 180V380H0Z" />
      <path fill="#292354" opacity=".68" d="M0 140 26 151 54 150 85 173 132 194 163 200 204 223 236 225 270 240 299 246 332 234 368 224 410 218 459 191 483 187 503 173 560 145V380H0Z" />
      <path fill="#1b183e" d="M0 183 64 197 112 219 138 222 175 239 215 242 248 258 287 265 367 244 390 241 442 211 484 205 515 185 560 183V380H0Z" />
      <path fill="url(#valley)" d="M0 202 33 224 79 232 120 252 190 267 248 288 318 275 395 246 427 244 488 224 560 199V380H0Z" />
      <g fill="#0c0c20">
        {Array.from({ length: 100 }, (_, i) => {
          const x = i * 5.7;
          const edge = Math.abs(x - 280) / 280;
          const h = (8 + (i * 47) % 64) * edge ** 2;
          return <path key={i} transform={`translate(${x} ${300-edge*78}) scale(${h/60})`}
            d="M0 -62 -7 -35 -3 -36 -11 -19 -6 -21 -15 2H15L6 -21 11 -19 3 -36 7 -35Z" />;
        })}
      </g>
    </svg>
  );
}

export function ProfileCard({ data }: { data: PortfolioData }) {
  const [code, setCode] = useState(false);
  const { hero } = data;
  const fields = {
    name: hero.name, role: hero.role, location: hero.location,
    ...(data.sections.skills && data.skills.length ? { tools: data.skills.slice(0, 3).map(s => s.name) } : {}),
    status: hero.badge,
  };
  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - .5;
    const y = (e.clientY - rect.top) / rect.height - .5;
    e.currentTarget.style.setProperty('--rx', `${-y * 10}deg`);
    e.currentTarget.style.setProperty('--ry', `${x * 13}deg`);
    e.currentTarget.style.setProperty('--pan', `${x * 16}px`);
  }
  return (
    <div className="about-profile scroll-in" onPointerMove={tilt} onPointerLeave={e => e.currentTarget.removeAttribute('style')}>
      <div className="profile-tilt">
        <button className="profile-switch glass-control" type="button" onClick={() => setCode(!code)}>
          {code ? <IdCard size={16} /> : <Code2 size={16} />}
          {code ? 'View card' : 'View as code'}
        </button>
        <div className={`profile-flip ${code ? 'flipped' : ''}`}>
          <div className="profile-face" aria-hidden={code}>
            <Landscape />
            <div className="profile-caption glass-pane">
              {hero.avatarUrl && hero.avatarUrl !== './default-pfp.svg' &&
                <img key={hero.avatarUrl} src={hero.avatarUrl} alt="" onError={e => { e.currentTarget.hidden = true; }} />}
              <div>
                <strong>{hero.name}</strong>
                {hero.location && <span><MapPin size={14} />{hero.location}</span>}
              </div>
            </div>
          </div>
          <div className="profile-face profile-code" aria-hidden={!code}>
            <span>profile.ts</span>
            <pre tabIndex={code ? 0 : -1}><code><b>const</b> profile = {'{\n'}
              {Object.entries(fields).filter(([,v]) => v).map(([key,value]) => (
                <span key={key}>{'  '}{key}: <i>{JSON.stringify(value)}</i>,{'\n'}</span>
              ))}{'};'}</code></pre>
          </div>
        </div>
      </div>
    </div>
  );
}
