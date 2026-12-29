import { useEffect, useState } from 'react';

const cacheTime = 15 * 60 * 1000;
const pending = new Map<string, Promise<number>>();

function readCached(username: string): number | null {
  try {
    const saved = JSON.parse(localStorage.getItem(`github-stars:${username}`) ?? 'null');
    return saved && saved.expires > Date.now() && Number.isFinite(saved.count)
      ? saved.count : null;
  } catch {
    return null;
  }
}

async function fetchStars(username: string): Promise<number> {
  let total = 0;
  let page = 1;
  while (true) {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&per_page=100&page=${page}`,
      { headers: { Accept: 'application/vnd.github+json' } },
    );
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const repos: unknown = await response.json();
    if (!Array.isArray(repos)) throw new Error('Unexpected GitHub response');
    for (const repo of repos) {
      if (typeof repo?.stargazers_count !== 'number') throw new Error('Missing star count');
      if (!repo.fork) total += repo.stargazers_count;
    }
    if (repos.length < 100) return total;
    page += 1;
  }
}

export function useGithubStars(username: string, enabled: boolean): number | null {
  const cleanName = username.trim().toLowerCase();
  const [stars, setStars] = useState<number | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setRefresh(count => count + 1), cacheTime);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!enabled || !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/.test(cleanName)) {
      setStars(null);
      return;
    }
    const cached = readCached(cleanName);
    setStars(cached);
    if (cached !== null) return;

    let active = true;
    let task = pending.get(cleanName);
    if (!task) {
      task = fetchStars(cleanName).then(count => {
        try {
          localStorage.setItem(`github-stars:${cleanName}`, JSON.stringify({ count, expires: Date.now() + cacheTime }));
        } catch { /* Browser storage may be disabled. */ }
        return count;
      });
      pending.set(cleanName, task);
      void task.finally(() => pending.delete(cleanName)).catch(() => {});
    }
    void task.then(count => { if (active) setStars(count); }).catch(() => {
      if (active) setStars(null);
    });
    return () => { active = false; };
  }, [cleanName, enabled, refresh]);

  return stars;
}
