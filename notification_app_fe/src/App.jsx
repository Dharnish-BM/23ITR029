import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const PRIORITY_WEIGHTS = {
  placement: 3,
  result: 2,
  event: 1,
}

const PRIORITY_LABELS = {
  placement: 'Placement',
  result: 'Result',
  event: 'Event',
}

const DEFAULT_TOP_N = 10
const FEED_INTERVAL_MS = 7000

const seedNotifications = [
  {
    id: 'n-101',
    category: 'placement',
    title: 'Interview shortlist released for TechSprint',
    body: 'Check the placement cell portal for the latest shortlist and reporting window.',
    sender: 'Placement Office',
    source: 'Placement Cell',
    audience: 'CSE / IT',
    timestamp: Date.now() - 6 * 60 * 1000,
  },
  {
    id: 'n-102',
    category: 'result',
    title: 'Semester IV results are live',
    body: 'Results have been published in the student portal for all departments.',
    sender: 'Examination Branch',
    source: 'Academics',
    audience: 'All students',
    timestamp: Date.now() - 13 * 60 * 1000,
  },
  {
    id: 'n-103',
    category: 'event',
    title: 'AI club workshop registration closes tonight',
    body: 'Register before 11:59 PM if you want to join the hands-on workshop tomorrow.',
    sender: 'Student Activities',
    source: 'Campus Events',
    audience: 'Open to all',
    timestamp: Date.now() - 19 * 60 * 1000,
  },
  {
    id: 'n-104',
    category: 'placement',
    title: 'Pre-placement talk moved to 4 PM',
    body: 'The employer session has been shifted by one hour. Attendance is mandatory for registered students.',
    sender: 'Training & Placement',
    source: 'Placement Cell',
    audience: 'Final year',
    timestamp: Date.now() - 27 * 60 * 1000,
  },
  {
    id: 'n-105',
    category: 'result',
    title: 'Internal assessment marks uploaded',
    body: 'Faculty have pushed the latest internal scores to the course dashboard.',
    sender: 'Department Office',
    source: 'Academics',
    audience: 'CSE / ECE',
    timestamp: Date.now() - 34 * 60 * 1000,
  },
  {
    id: 'n-106',
    category: 'event',
    title: 'Hackathon venue confirmed',
    body: 'The hackathon will be held at the seminar hall annex from 9 AM onwards.',
    sender: 'Innovation Club',
    source: 'Campus Events',
    audience: 'Registered teams',
    timestamp: Date.now() - 41 * 60 * 1000,
  },
  {
    id: 'n-107',
    category: 'placement',
    title: 'Company coding test opens tomorrow',
    body: 'Eligible students will receive the assessment link in the recruitment portal.',
    sender: 'Placement Office',
    source: 'Placement Cell',
    audience: 'Eligible batch',
    timestamp: Date.now() - 48 * 60 * 1000,
  },
  {
    id: 'n-108',
    category: 'result',
    title: 'Revaluation window starts this afternoon',
    body: 'You can submit revaluation requests within the portal until Friday.',
    sender: 'Controller of Exams',
    source: 'Academics',
    audience: 'All students',
    timestamp: Date.now() - 56 * 60 * 1000,
  },
  {
    id: 'n-109',
    category: 'event',
    title: 'Guest lecture added to calendar',
    body: 'An industry guest lecture has been added to the timetable for next Monday.',
    sender: 'Department Office',
    source: 'Campus Events',
    audience: 'Second year',
    timestamp: Date.now() - 67 * 60 * 1000,
  },
  {
    id: 'n-110',
    category: 'placement',
    title: 'Document verification desk open now',
    body: 'Bring your ID card and updated resume to clear pre-interview verification.',
    sender: 'Placement Cell',
    source: 'Placement Cell',
    audience: 'Shortlisted students',
    timestamp: Date.now() - 74 * 60 * 1000,
  },
  {
    id: 'n-111',
    category: 'result',
    title: 'Lab evaluation rubric published',
    body: 'The assessment rubric for the current lab cycle is now visible in the LMS.',
    sender: 'Faculty Desk',
    source: 'Academics',
    audience: 'Lab sections',
    timestamp: Date.now() - 82 * 60 * 1000,
  },
  {
    id: 'n-112',
    category: 'event',
    title: 'NSS volunteer orientation scheduled',
    body: 'Volunteers are asked to report 15 minutes before the orientation begins.',
    sender: 'NSS Coordination',
    source: 'Campus Events',
    audience: 'Volunteers',
    timestamp: Date.now() - 91 * 60 * 1000,
  },
]

const liveFeed = [
  {
    category: 'placement',
    title: 'New recruiter list published for the core drive',
    body: 'A fresh recruiter list is now visible in the placement dashboard.',
    sender: 'Placement Office',
    source: 'Placement Cell',
    audience: 'Final year',
  },
  {
    category: 'result',
    title: 'Supplementary result sheet updated',
    body: 'Students waiting on supplementary results can now refresh the portal.',
    sender: 'Examination Branch',
    source: 'Academics',
    audience: 'Selected batches',
  },
  {
    category: 'event',
    title: 'Coding meetup room changed to Lab 3',
    body: 'The meetup location has been updated to Lab 3 because of a timetable clash.',
    sender: 'Student Council',
    source: 'Campus Events',
    audience: 'Open attendees',
  },
  {
    category: 'placement',
    title: 'Interview slot reminders sent',
    body: 'Eligible students are receiving their interview time slots now.',
    sender: 'Placement Office',
    source: 'Placement Cell',
    audience: 'Shortlisted students',
  },
  {
    category: 'result',
    title: 'Course attendance alert generated',
    body: 'Students below the threshold have received a warning from the LMS.',
    sender: 'Department Office',
    source: 'Academics',
    audience: 'At-risk students',
  },
]

function formatRelativeTime(timestamp, now) {
  const minutes = Math.max(1, Math.round((now - timestamp) / 60000))

  if (minutes < 60) {
    return `${minutes}m ago`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours < 24) {
    return remainingMinutes === 0 ? `${hours}h ago` : `${hours}h ${remainingMinutes}m ago`
  }

  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function scoreNotification(notification, now) {
  const categoryScore = PRIORITY_WEIGHTS[notification.category] * 1000
  const ageMinutes = Math.max(0, (now - notification.timestamp) / 60000)
  const recencyScore = Math.max(0, 240 - ageMinutes * 4)
  const seedScore = notification.timestamp % 37

  return categoryScore + recencyScore + seedScore
}

function rankNotifications(notifications, now) {
  return [...notifications].sort((left, right) => {
    const scoreDelta = scoreNotification(right, now) - scoreNotification(left, now)

    if (scoreDelta !== 0) {
      return scoreDelta
    }

    return right.timestamp - left.timestamp
  })
}

function createIncomingNotification(template, sequence) {
  const now = Date.now()

  return {
    id: `live-${sequence}-${now}`,
    category: template.category,
    title: template.title,
    body: template.body,
    sender: template.sender,
    source: template.source,
    audience: template.audience,
    timestamp: now,
  }
}

function App() {
  const [topN, setTopN] = useState(DEFAULT_TOP_N)
  const [now, setNow] = useState(() => Date.now())
  const [feedEnabled, setFeedEnabled] = useState(true)
  const [incomingIndex, setIncomingIndex] = useState(0)
  const [readArchive, setReadArchive] = useState([])
  const [inbox, setInbox] = useState(() => rankNotifications(seedNotifications, Date.now()))
  const feedCursorRef = useRef(0)
  const notificationSequenceRef = useRef(0)

  useEffect(() => {
    const clock = window.setInterval(() => {
      setNow(Date.now())
    }, 30000)

    return () => window.clearInterval(clock)
  }, [])

  useEffect(() => {
    if (!feedEnabled) {
      return undefined
    }

    const timer = window.setInterval(() => {
      const nextTemplate = liveFeed[feedCursorRef.current % liveFeed.length]
      feedCursorRef.current += 1
      notificationSequenceRef.current += 1

      const notification = createIncomingNotification(
        nextTemplate,
        notificationSequenceRef.current,
      )

      setInbox((currentInbox) => rankNotifications([notification, ...currentInbox], Date.now()))
      setIncomingIndex((currentIndex) => currentIndex + 1)
    }, FEED_INTERVAL_MS)

    return () => window.clearInterval(timer)
  }, [feedEnabled])

  const rankedInbox = useMemo(() => rankNotifications(inbox, now), [inbox, now])
  const visibleTopNotifications = useMemo(
    () => rankedInbox.slice(0, topN),
    [rankedInbox, topN],
  )
  const topThreshold = visibleTopNotifications.at(-1)

  const metrics = useMemo(() => {
    const counts = inbox.reduce(
      (accumulator, notification) => {
        accumulator[notification.category] += 1
        return accumulator
      },
      { placement: 0, result: 0, event: 0 },
    )

    return counts
  }, [inbox])

  const handleMarkRead = (id) => {
    const movedNotification = rankedInbox.find((notification) => notification.id === id)

    setInbox((currentInbox) => currentInbox.filter((notification) => notification.id !== id))

    if (!movedNotification) {
      return
    }

    setReadArchive((currentArchive) => {
      return [{ ...movedNotification, readAt: Date.now() }, ...currentArchive].slice(0, 8)
    })
  }

  const handleInjectNotification = () => {
    const nextTemplate = liveFeed[feedCursorRef.current % liveFeed.length]
    feedCursorRef.current += 1
    notificationSequenceRef.current += 1

    const notification = createIncomingNotification(nextTemplate, notificationSequenceRef.current)
    setInbox((currentInbox) => rankNotifications([notification, ...currentInbox], Date.now()))
    setIncomingIndex((currentIndex) => currentIndex + 1)
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="eyebrow">Stage 1</div>
          <h1>Priority Inbox for high-volume campus notifications</h1>
          <p className="hero-text">
            The inbox keeps the most important unread notifications at the top by combining
            placement-first weighting with result and event priorities, then nudging newer
            items ahead when scores are close.
          </p>

          <div className="hero-actions">
            <button type="button" className="primary-button" onClick={handleInjectNotification}>
              Inject a live notification
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setFeedEnabled((currentEnabled) => !currentEnabled)}
            >
              {feedEnabled ? 'Pause live feed' : 'Resume live feed'}
            </button>
          </div>
        </div>

        <div className="hero-stats">
          <article className="stat-card accent">
            <span className="stat-label">Unread in queue</span>
            <strong>{inbox.length}</strong>
            <small>
              {metrics.placement} placement, {metrics.result} result, {metrics.event} event
            </small>
          </article>
          <article className="stat-card">
            <span className="stat-label">Current top n</span>
            <strong>{topN}</strong>
            <small>user-adjustable display window</small>
          </article>
          <article className="stat-card">
            <span className="stat-label">Live feed</span>
            <strong>{feedEnabled ? 'On' : 'Paused'}</strong>
            <small>new items arrive every few seconds</small>
          </article>
        </div>
      </section>

      <section className="dashboard-grid">
        <aside className="control-panel">
          <div className="panel-heading">
            <p>Priority settings</p>
            <h2>Keep the top {topN} unread notifications visible</h2>
          </div>

          <label className="field-group" htmlFor="topN">
            <span>Top n window</span>
            <select id="topN" value={topN} onChange={(event) => setTopN(Number(event.target.value))}>
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
              <option value={15}>Top 15</option>
              <option value={20}>Top 20</option>
            </select>
          </label>

          <div className="weight-list">
            <div>
              <span>Placement</span>
              <strong>Highest weight</strong>
            </div>
            <div>
              <span>Result</span>
              <strong>Middle weight</strong>
            </div>
            <div>
              <span>Event</span>
              <strong>Lower weight</strong>
            </div>
          </div>

          <div className="explanation-card">
            <p>
              New notifications are inserted into a sorted unread queue instead of resorting the
              whole list on every arrival. That keeps insertions cheap while making the visible top
              n slice immediate.
            </p>
          </div>
        </aside>

        <section className="priority-panel">
          <div className="panel-heading inline">
            <div>
              <p>Priority inbox</p>
              <h2>Unread notifications ordered by score</h2>
            </div>
            <div className="badge-row">
              <span className="badge">Placement &gt; Result &gt; Event</span>
              <span className="badge ghost">Recency breaks ties</span>
            </div>
          </div>

          <div className="priority-list">
            {visibleTopNotifications.map((notification, index) => {
              const score = scoreNotification(notification, now)
              const isThreshold = topThreshold?.id === notification.id

              return (
                <article key={notification.id} className={`notification-card ${isThreshold ? 'threshold' : ''}`}>
                  <div className="card-header">
                    <div>
                      <span className={`category-pill ${notification.category}`}>{PRIORITY_LABELS[notification.category]}</span>
                      <h3>{notification.title}</h3>
                    </div>
                    <div className="rank-info">
                      <span>#{index + 1}</span>
                      <strong>{Math.round(score)}</strong>
                    </div>
                  </div>

                  <p className="card-body">{notification.body}</p>

                  <div className="card-meta">
                    <span>{notification.sender}</span>
                    <span>{notification.source}</span>
                    <span>{notification.audience}</span>
                    <span>{formatRelativeTime(notification.timestamp, now)}</span>
                  </div>

                  <div className="card-footer">
                    <small>
                      Score = {PRIORITY_WEIGHTS[notification.category]} x weight + recency bonus
                    </small>
                    <button type="button" className="text-button" onClick={() => handleMarkRead(notification.id)}>
                      Mark read
                    </button>
                  </div>
                </article>
              )
            })}

            {!visibleTopNotifications.length ? (
              <div className="empty-state">
                <h3>No unread notifications left</h3>
                <p>Inject a live notification to refill the priority queue.</p>
              </div>
            ) : null}
          </div>
        </section>
      </section>

      <section className="bottom-grid">
        <article className="feed-panel">
          <div className="panel-heading inline">
            <div>
              <p>Live intake</p>
              <h2>New notifications continue to arrive</h2>
            </div>
            <span className="status-dot">{feedEnabled ? 'Streaming' : 'Stopped'}</span>
          </div>

          <div className="feed-stream">
            {[0, 1, 2, 3].map((offset) => {
              const template = liveFeed[(incomingIndex + offset) % liveFeed.length]

              return (
                <div className="feed-row" key={`${template.title}-${offset}`}>
                  <span className={`category-pill ${template.category}`}>{PRIORITY_LABELS[template.category]}</span>
                  <div>
                    <strong>{template.title}</strong>
                    <p>{template.body}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </article>

        <article className="archive-panel">
          <div className="panel-heading inline">
            <div>
              <p>Read archive</p>
              <h2>Recently cleared notifications</h2>
            </div>
            <span className="status-dot muted">{readArchive.length} stored</span>
          </div>

          <div className="archive-list">
            {readArchive.length ? (
              readArchive.map((notification) => (
                <div className="archive-row" key={notification.id}>
                  <span className={`category-pill ${notification.category}`}>{PRIORITY_LABELS[notification.category]}</span>
                  <div>
                    <strong>{notification.title}</strong>
                    <p>{formatRelativeTime(notification.timestamp, now)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state compact">
                <h3>No read notifications yet</h3>
                <p>Click Mark read to move items into this archive.</p>
              </div>
            )}
          </div>
        </article>
      </section>
    </main>
  )
}

export default App