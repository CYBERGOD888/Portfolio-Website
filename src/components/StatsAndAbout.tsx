import type { PortfolioData } from '../types/portfolio';
import type { CSSProperties } from 'react';
import { ProfileCard } from './ProfileCard';
import { CountUpStat } from './CountUpStat';
import { useGithubStars } from '../hooks/useGithubStars';

interface StatsAndAboutProps {
  data: PortfolioData;
}

export function StatsAndAbout({ data }: StatsAndAboutProps) {
  const githubStars = useGithubStars(data.githubStarsUsername, data.autoGithubStars && data.sections.stats);
  return (
    <>
      {data.sections.stats && data.stats.length > 0 && (
        <section className="stats-section">
          <div className="container">
            <div className="stats-grid page-grid">
              {data.stats.map((stat, idx) => {
                const value = stat.id === 'stat-3' && data.autoGithubStars && githubStars !== null
                  ? String(githubStars) : stat.value;
                return (
                  <div key={stat.id} data-scroll style={{ '--stagger': Math.min(idx * .14, .6) } as CSSProperties}>
                    <div className="stat-card scroll-in">
                      <div>
                        <div className="stat-value"><CountUpStat value={value} delay={idx * 70} /></div>
                        <div className="stat-label">{stat.label}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {data.sections.about && (
        <section id="about" className="section">
          <div className="container about-container">
            <div className="about-layout page-grid">
              <div data-scroll>
                <div className="about-story scroll-in">
                  <span className="section-eyebrow">About me</span>
                  <h2 className="section-title">{data.aboutTitle.trim().replace(/\S+$/, '')}<em>{data.aboutTitle.trim().match(/\S+$/)?.[0]}</em></h2>
                  <p className="about-bio">{data.aboutBio}</p>
                </div>
              </div>
              <div data-scroll>
                <ProfileCard data={data} />
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
