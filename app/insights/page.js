'use client';

import { useEffect, useState } from 'react';
import { CATEGORIES } from '@/lib/constants';

export default function InsightsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/insights')
      .then((res) => res.json())
      .then((d) => {
        if (d && !d.error) setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner" />
        <p style={{ color: 'var(--text-muted)' }}>Computing your insights…</p>
      </div>
    );
  }

  if (!data || data.totalEntries === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🧠</div>
        <div className="empty-state-title">No Insights Yet</div>
        <div className="empty-state-desc">
          Start adding entries to unlock behavioral insights about your life.
        </div>
      </div>
    );
  }

  return (
    <div className="insights-page">
      {/* Header */}
      <div className="page-header">
        <h1
          className="page-title"
          style={{
            background:
              'linear-gradient(135deg, var(--neon-cyan), var(--neon-purple))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Life Insights
        </h1>
        <p className="page-subtitle">
          Auto-generated analytics from your collection
        </p>
      </div>

      {/* Hero Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-label">Total Entries</div>
          <div className="stat-card-value neon-cyan">{data.totalEntries}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Most Active Day</div>
          <div className="stat-card-value neon-magenta">
            {data.mostActiveDay ? data.mostActiveDay.day : '—'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Longest Streak</div>
          <div className="stat-card-value neon-purple">
            {data.longestStreak}
            <span style={{ fontSize: '0.9rem', fontWeight: 400, opacity: 0.7 }}>
              {' '}days
            </span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Avg Rating</div>
          <div className="stat-card-value" style={{ color: 'var(--warning)' }}>
            {data.globalAvgRating}
            <span style={{ fontSize: '1rem', fontWeight: 400, opacity: 0.7 }}>
              {' '}★
            </span>
          </div>
        </div>
      </div>

      {/* Insight Cards */}
      <InsightCards data={data} />

      {/* Activity Heatmap */}
      <div className="section-title" style={{ marginTop: '8px' }}>
        🗓️ Activity Heatmap
      </div>
      <ActivityHeatmap heatmap={data.heatmap} />

      {/* Rating Distribution */}
      {data.ratingsByCategory && data.ratingsByCategory.length > 0 && (
        <>
          <div className="section-title" style={{ marginTop: '32px' }}>
            ⭐ Rating Distribution
          </div>
          <RatingDistribution categories={data.ratingsByCategory} />
        </>
      )}

      {/* Monthly Activity */}
      {data.monthlyActivity && data.monthlyActivity.length > 0 && (
        <>
          <div className="section-title" style={{ marginTop: '32px' }}>
            📊 Monthly Activity
          </div>
          <MonthlyChart months={data.monthlyActivity} />
        </>
      )}

      {/* Tag Cloud */}
      {data.tagCloud && data.tagCloud.length > 0 && (
        <>
          <div className="section-title" style={{ marginTop: '32px' }}>
            ☁️ Tag Cloud
          </div>
          <TagCloud tags={data.tagCloud} />
        </>
      )}
    </div>
  );
}

/* ── Insight Cards ── */
function InsightCards({ data }) {
  const insights = [];

  // Category bias
  if (data.ratingsByCategory) {
    data.ratingsByCategory.forEach((c) => {
      if (Math.abs(c.diff) >= 0.2) {
        insights.push({
          icon: c.icon,
          text: (
            <>
              You rate{' '}
              <span className="insight-highlight" style={{ color: c.color }}>
                {c.categoryName}
              </span>{' '}
              <span className="insight-highlight">
                {Math.abs(c.diff).toFixed(1)}★
              </span>{' '}
              {c.direction} than your overall average
            </>
          ),
        });
      }
    });
  }

  // Most active day
  if (data.mostActiveDay) {
    insights.push({
      icon: '📅',
      text: (
        <>
          Your most active day is{' '}
          <span className="insight-highlight">{data.mostActiveDay.day}</span>{' '}
          with{' '}
          <span className="insight-highlight">
            {data.mostActiveDay.count} entries
          </span>
        </>
      ),
    });
  }

  // Most active month
  if (data.mostActiveMonth) {
    insights.push({
      icon: '🗓️',
      text: (
        <>
          Your busiest month was{' '}
          <span className="insight-highlight">{data.mostActiveMonth.label}</span>{' '}
          with{' '}
          <span className="insight-highlight">
            {data.mostActiveMonth.count} entries
          </span>
        </>
      ),
    });
  }

  // Streak
  if (data.longestStreak > 1) {
    insights.push({
      icon: '🔥',
      text: (
        <>
          Your longest streak:{' '}
          <span className="insight-highlight">
            {data.longestStreak} consecutive days
          </span>{' '}
          of entries
        </>
      ),
    });
  }

  // Highest / lowest rated
  if (data.highestRated && data.lowestRated && data.ratingsByCategory.length > 1) {
    insights.push({
      icon: '🏆',
      text: (
        <>
          Highest rated:{' '}
          <span
            className="insight-highlight"
            style={{ color: data.highestRated.color }}
          >
            {data.highestRated.categoryName}
          </span>{' '}
          at{' '}
          <span className="insight-highlight">
            {data.highestRated.avgRating}★
          </span>{' '}
          · Lowest:{' '}
          <span
            className="insight-highlight"
            style={{ color: data.lowestRated.color }}
          >
            {data.lowestRated.categoryName}
          </span>{' '}
          at{' '}
          <span className="insight-highlight">
            {data.lowestRated.avgRating}★
          </span>
        </>
      ),
    });
  }

  // Tag correlations
  if (data.tagCorrelations && data.tagCorrelations.length > 0) {
    const top = data.tagCorrelations[0];
    insights.push({
      icon: '🔗',
      text: (
        <>
          Most common tag pair:{' '}
          <span className="insight-highlight">{top.tag1}</span> +{' '}
          <span className="insight-highlight">{top.tag2}</span> appear together{' '}
          <span className="insight-highlight">{top.count}×</span>
        </>
      ),
    });
  }

  if (insights.length === 0) return null;

  return (
    <div className="insight-cards-grid">
      {insights.map((ins, i) => (
        <div key={i} className="insight-card">
          <span className="insight-card-icon">{ins.icon}</span>
          <p className="insight-card-text">{ins.text}</p>
        </div>
      ))}
    </div>
  );
}

/* ── Activity Heatmap ── */
function ActivityHeatmap({ heatmap }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Build 52 weeks × 7 days grid going back from today
  const cells = [];
  const dayLabels = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  // Find the Sunday 52 weeks ago
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - startDate.getDay() - 52 * 7);

  // Collect all counts to find max
  const allCounts = Object.values(heatmap || {});
  const maxCount = allCounts.length > 0 ? Math.max(...allCounts) : 1;

  // Month labels
  const monthLabels = [];
  let lastMonth = -1;
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  for (let week = 0; week < 53; week++) {
    for (let day = 0; day < 7; day++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + week * 7 + day);
      const dateStr = d.toISOString().split('T')[0];
      const count = heatmap?.[dateStr] || 0;
      const isFuture = d > today;

      // Level: 0-4
      let level = 0;
      if (count > 0 && maxCount > 0) {
        const ratio = count / maxCount;
        if (ratio <= 0.25) level = 1;
        else if (ratio <= 0.5) level = 2;
        else if (ratio <= 0.75) level = 3;
        else level = 4;
      }

      cells.push({
        key: `${week}-${day}`,
        dateStr,
        count,
        level: isFuture ? -1 : level,
        isFuture,
      });

      // Track month labels
      if (day === 0) {
        const m = d.getMonth();
        if (m !== lastMonth) {
          monthLabels.push({ week, label: monthNames[m] });
          lastMonth = m;
        }
      }
    }
  }

  return (
    <div className="heatmap-wrapper card-flat">
      <div className="heatmap-months">
        <div className="heatmap-month-spacer" />
        {monthLabels.map((m, i) => (
          <div
            key={i}
            className="heatmap-month-label"
            style={{ gridColumnStart: m.week + 2 }}
          >
            {m.label}
          </div>
        ))}
      </div>
      <div className="heatmap-body">
        <div className="heatmap-day-labels">
          {dayLabels.map((l, i) => (
            <div key={i} className="heatmap-day-label">
              {l}
            </div>
          ))}
        </div>
        <div className="heatmap-grid">
          {cells.map((cell) => (
            <div
              key={cell.key}
              className={`heatmap-cell ${cell.isFuture ? 'future' : ''}`}
              data-level={cell.level}
              title={
                cell.isFuture
                  ? ''
                  : `${cell.dateStr}: ${cell.count} entr${cell.count === 1 ? 'y' : 'ies'}`
              }
            />
          ))}
        </div>
      </div>
      <div className="heatmap-legend">
        <span className="heatmap-legend-label">Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <div key={level} className="heatmap-cell" data-level={level} />
        ))}
        <span className="heatmap-legend-label">More</span>
      </div>
    </div>
  );
}

/* ── Rating Distribution ── */
function RatingDistribution({ categories }) {
  const maxAvg = Math.max(...categories.map((c) => c.avgRating), 5);

  return (
    <div className="rating-dist card-flat">
      {categories.map((cat) => (
        <div key={cat.category} className="rating-bar-row">
          <div className="rating-bar-label">
            <span className="rating-bar-icon">{cat.icon}</span>
            <span className="rating-bar-name">{cat.categoryName}</span>
          </div>
          <div className="rating-bar-track">
            <div
              className="rating-bar-fill"
              style={{
                width: `${(cat.avgRating / maxAvg) * 100}%`,
                background: `linear-gradient(90deg, ${cat.color}, ${cat.color}88)`,
              }}
            />
          </div>
          <div className="rating-bar-value">{cat.avgRating}★</div>
        </div>
      ))}
    </div>
  );
}

/* ── Monthly Chart ── */
function MonthlyChart({ months }) {
  const maxCount = Math.max(...months.map((m) => m.count), 1);

  return (
    <div className="monthly-chart card-flat">
      <div className="monthly-bars">
        {months.map((m, i) => (
          <div key={i} className="monthly-bar-col">
            <div className="monthly-bar-value">
              {m.count > 0 ? m.count : ''}
            </div>
            <div className="monthly-bar-track">
              <div
                className="monthly-bar"
                style={{
                  height: `${maxCount > 0 ? (m.count / maxCount) * 100 : 0}%`,
                }}
              />
            </div>
            <div className="monthly-bar-label">{m.short}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Tag Cloud ── */
function TagCloud({ tags }) {
  const maxCount = Math.max(...tags.map((t) => t.count), 1);
  const minSize = 0.75;
  const maxSize = 2.2;

  const neonColors = [
    'var(--neon-cyan)',
    'var(--neon-magenta)',
    'var(--neon-purple)',
    '#06d6a0',
    '#ff6b35',
    '#e63946',
    '#a855f7',
    '#4361ee',
    '#fbbf24',
    '#2a9d8f',
  ];

  return (
    <div className="tag-cloud card-flat">
      {tags.map((t, i) => {
        const ratio = t.count / maxCount;
        const size = minSize + ratio * (maxSize - minSize);
        const color = neonColors[i % neonColors.length];
        return (
          <span
            key={t.tag}
            className="tag-cloud-item"
            style={{
              fontSize: `${size}rem`,
              color,
              opacity: 0.5 + ratio * 0.5,
            }}
          >
            {t.tag}
          </span>
        );
      })}
    </div>
  );
}
