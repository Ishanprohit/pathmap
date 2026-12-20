import { useState, useEffect } from 'react'
import { D, R, KW, CK, IQ, N } from './data'
import { supabase } from './supabase'
import Landing from './Landing'

const LV = ['Starter', 'Explorer', 'Builder', 'Shipper', 'Job-ready']
const FD = { wd: 'HTML, CSS, JavaScript, React', dm: 'Content, SEO, ads, analytics', da: 'Excel, SQL, dashboards, Python' }
const dk = d => d.toISOString().slice(0, 10)
const load = () => { try { return JSON.parse(localStorage.getItem('pathmap') || 'null') } catch { return null } }
const rng = (w, S) => [Math.floor((w * N) / S.weeks), Math.floor(((w + 1) * N) / S.weeks)]
const isProject = i => +i % 3 === 2
const xpOf = S =>
  Object.entries(S.done).reduce((s, [i, v]) => s + (v ? (isProject(i) ? 25 : 10) : 0), 0) +
  S.notes.length * 15 + (S.focus || 0) * 5
const streak = S => {
  const ds = S.days || []
  let n = 0
  const d = new Date()
  if (!ds.includes(dk(d))) d.setDate(d.getDate() - 1)
  while (ds.includes(dk(d))) { n++; d.setDate(d.getDate() - 1) }
  return n
}
const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
const ext = { target: '_blank', rel: 'noopener noreferrer' }
const yt = 'https://www.youtube.com/results?search_query='
const enc = encodeURIComponent
const title = (S, i) => (S.plan ? S.plan[i].t : D[S.field].t[i])

function Links({ i, S }) {
  if (S.plan) {
    const q = S.plan[i].q
    return (
      <span className="links">
        <a href={yt + enc(q)} {...ext}>Watch</a>
        <a href={yt + enc(q + ' hindi')} {...ext}>Watch in Hindi</a>
        <a href={'https://www.google.com/search?q=' + enc(q + ' tutorial free')} {...ext}>Learn</a>
      </span>
    )
  }
  const r = R[S.field] && R[S.field][i]
  if (!r) return null
  return (
    <span className="links">
      <a href={r[0]} {...ext}>Learn</a>
      <a href={yt + encodeURIComponent(r[1])} {...ext}>Watch</a>
      <a href={yt + encodeURIComponent(r[1] + ' hindi')} {...ext}>Watch in Hindi</a>
      <a href={r[2]} {...ext}>Practice</a>
    </span>
  )
}

function Row({ i, S, pop, onToggle }) {
  const m = Math.round((S.hours * 60) / (N / S.weeks))
  const d = S.done[i]
  return (
    <label className={`task ${d ? 'd' : ''} ${pop === i ? 'pop' : ''}`} style={{ fontWeight: 400, margin: 0 }}>
      <input type="checkbox" checked={!!d} onChange={e => onToggle(i, e.target.checked)} />
      <span>
        {title(S, i)}
        {isProject(i) && <b className="tag">Project</b>}
        <br /><small className="mute">about {m} min</small>
        <Links i={i} S={S} />
      </span>
    </label>
  )
}

function Onboard({ onStart }) {
  const [st, setSt] = useState(0)
  const [f, setF] = useState({ name: '', field: 'wd', hours: 8, weeks: 12, level: 'beginner', goal: '' })
  const finish = () => onStart({
    name: f.name.trim() || 'Friend', field: f.field, hours: +f.hours, weeks: +f.weeks, level: f.level, goal: f.goal.trim().slice(0, 200),
    week: 0, done: {}, notes: [], projects: [], days: [], focus: 0, chk: {}
  })
  return (
    <div className="in" key={st}>
      <div className="dots" aria-label={`Step ${st + 1} of 3`}>{[0, 1, 2].map(i => <i key={i} className={i <= st ? 'on' : ''} />)}</div>
      {st === 0 && (
        <>
          <span className="lab">Step 1 of 3</span>
          <h1>What should we call you, and what do you want to learn?</h1>
          <label htmlFor="nm">Your name</label>
          <input id="nm" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="given-name" />
          <div className="opts" role="group" aria-label="Field">
            {Object.entries(D).map(([k, v]) => (
              <button key={k} className="opt" aria-pressed={f.field === k} onClick={() => setF({ ...f, field: k })}>
                <b>{v.n}</b><span className="mute">{FD[k]}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {st === 1 && (
        <>
          <span className="lab">Step 2 of 3</span>
          <h1>Where are you now, and how much time do you have?</h1>
          <div className="opts" role="group" aria-label="Level">
            {[['beginner', 'Complete beginner', 'Starting from zero'], ['basics', 'I know the basics', 'Done some tutorials'], ['intermediate', 'Intermediate', 'Built a few things']].map(([k, t, s]) => (
              <button key={k} className="opt" aria-pressed={f.level === k} onClick={() => setF({ ...f, level: k })}>
                <b>{t}</b><span className="mute">{s}</span>
              </button>
            ))}
          </div>
          <label>Hours each week</label>
          <div className="hrs">{f.hours}<span className="mute"> hrs</span></div>
          <input type="range" min="2" max="30" value={f.hours} onChange={e => setF({ ...f, hours: +e.target.value })} aria-label="Hours per week" />
          <p className="mute">Be honest. A smaller plan you finish beats a big one you drop.</p>
        </>
      )}
      {st === 2 && (
        <>
          <span className="lab">Step 3 of 3</span>
          <h1>How fast do you want to go?</h1>
          <div className="opts" role="group" aria-label="Timeline">
            {[[6, '6 weeks', 'Intense'], [9, '9 weeks', 'Balanced'], [12, '12 weeks', 'Steady']].map(([w, t, s]) => (
              <button key={w} className="opt" aria-pressed={f.weeks === w} onClick={() => setF({ ...f, weeks: w })}>
                <b>{t}</b><span className="mute">{s}</span>
              </button>
            ))}
          </div>
          <label htmlFor="goal">Your goal (optional)</label>
          <input id="goal" value={f.goal} maxLength={200} placeholder="e.g. first job as a frontend developer" onChange={e => setF({ ...f, goal: e.target.value })} />
          <p className="mute">Claude builds your plan from this. Free accounts get 2 AI plans a month.</p>
        </>
      )}
      <div className="nav2">
        {st > 0 && <button className="ghost" onClick={() => setSt(st - 1)}>Back</button>}
        {st < 2 ? <button onClick={() => setSt(st + 1)}>Next</button> : <button onClick={finish}>Create my roadmap</button>}
      </div>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(undefined)
  const [S, setS] = useState(null)
  const [ready, setReady] = useState(false)
  const [err, setErr] = useState('')
  const [tab, setTab] = useState('home')
  const [msg, setMsg] = useState('')
  const [pop, setPop] = useState(-1)
  const [note, setNote] = useState('')
  const [timer, setTimer] = useState(null)
  const [now, setNow] = useState(Date.now())
  const [toast, setToast] = useState('')
  const [sure, setSure] = useState(false)
  const [gen, setGen] = useState(false)
  const [proj, setProj] = useState({ t: '', l: '', d: '' })

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  const uid = session?.user?.id
  useEffect(() => {
    if (!uid) { setS(null); setReady(false); return }
    let off = false
    setReady(false)
    supabase.from('pathmap_state').select('data').eq('user_id', uid).maybeSingle().then(({ data, error }) => {
      if (off) return
      if (error) { setErr(error.message); return }
      const cloud = data?.data
      setS(cloud && cloud.field ? cloud : load())
      setReady(true)
    })
    return () => { off = true }
  }, [uid])
  useEffect(() => {
    if (!ready || !uid) return
    const t = setTimeout(async () => {
      const r = S
        ? await supabase.from('pathmap_state').upsert({ user_id: uid, data: S, updated_at: new Date().toISOString() })
        : await supabase.from('pathmap_state').delete().eq('user_id', uid)
      if (r.error) setToast('Could not save: ' + r.error.message)
    }, 600)
    return () => clearTimeout(t)
  }, [S, ready, uid])
  useEffect(() => { try { const t = localStorage.getItem('pathmap-theme'); if (t) document.documentElement.dataset.theme = t } catch { /* ignore */ } }, [])
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(''), 1800); return () => clearTimeout(id) }, [toast])
  useEffect(() => {
    if (!timer) return
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [timer])
  useEffect(() => {
    if (timer && now >= timer) {
      setTimer(null)
      setS(s => ({ ...s, focus: (s.focus || 0) + 1 }))
      setToast('Focus session done: +5 XP')
    }
  }, [now, timer])

  const today = () => dk(new Date())
  const addDay = s => (s.days || []).includes(today()) ? s.days : [...(s.days || []), today()]
  const go = t => { setTab(t); setMsg('') }
  const signIn = () => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })

  const toggle = (i, on) => {
    setS(s => ({ ...s, done: { ...s.done, [i]: on }, days: on ? addDay(s) : s.days }))
    if (on) { setPop(i); setToast(`+${isProject(i) ? 25 : 10} XP`); setTimeout(() => setPop(-1), 500) }
  }
  const finish = () => {
    const [a, b] = rng(S.week, S)
    let d = 0
    for (let i = a; i < b; i++) if (S.done[i]) d++
    const p = d / (b - a)
    setS({ ...S, notes: [...S.notes, { w: S.week, t: note, p }], week: S.week + 1, days: addDay(S) })
    setNote('')
    setMsg(p >= 0.8 ? 'Strong week. Your next tasks are ready.'
      : p >= 0.5 ? 'Solid progress. Unfinished tasks moved to the top of next week.'
      : 'Slow weeks happen. Nothing is lost: unfinished tasks are carried over. If this pace is too heavy, start over with fewer hours.')
    setToast('Week finished: +15 XP')
  }
  const theme = () => {
    const r = document.documentElement
    const cur = r.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')
    const n = cur === 'dark' ? 'light' : 'dark'
    r.dataset.theme = n
    try { localStorage.setItem('pathmap-theme', n) } catch { /* ignore */ }
  }
  const share = () => {
    const t = `${S.name}’s PathMap: ${D[S.field].n}, week ${Math.min(S.week + 1, S.weeks)} of ${S.weeks}, ${Object.values(S.done).filter(Boolean).length}/${N} tasks done, ${streak(S)}-day streak, ${S.projects.length} projects.`
    ;(navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => setToast('Progress copied'), () => setToast('Copy blocked in this view'))
  }
  const start = async obj => {
    setGen(true)
    let plan = null
    const fallback = m => setToast(m?.error === 'limit' ? 'Free AI plans for this month are used. Using the standard plan.' : 'AI plan unavailable right now. Using the standard plan.')
    try {
      const { data, error } = await supabase.functions.invoke('ai-roadmap', { body: { field: obj.field, level: obj.level, hours: obj.hours, weeks: obj.weeks, goal: obj.goal } })
      if (!error && data && Array.isArray(data.tasks) && data.tasks.length === N) plan = data.tasks
      else { let m = null; try { m = await error.context.json() } catch { /* ignore */ } fallback(m) }
    } catch { fallback(null) }
    setS(plan ? { ...obj, plan } : obj)
    setGen(false)
  }
  const reset = () => { if (sure) { setS(null); setSure(false); setTab('home') } else setSure(true) }

  if (session === undefined || (session && !ready && !err)) return <main><p className="mute">Loading…</p></main>
  if (!session) return <Landing onSignIn={signIn} err={err} />
  if (gen) return <main><div className="card in"><span className="lab">Claude is building your roadmap</span><h2 style={{ marginTop: 8 }}>Personalising {D[S?.field || 'wd'].n}…</h2><p className="mute">This takes a few seconds.</p><div className="indet"><i /></div></div></main>
  if (!S) return <main><Onboard onStart={start} /></main>

  const doneN = Object.values(S.done).filter(Boolean).length
  const pct = Math.round((doneN / N) * 100)
  const row = i => <Row key={i} i={i} S={S} pop={pop} onToggle={toggle} />
  const secs = timer ? Math.max(0, Math.round((timer - now) / 1000)) : 1500

  const home = () => {
    const xp = xpOf(S), lv = Math.floor(xp / 100), C = 2 * Math.PI * 45
    const w = S.week
    const hero = (
      <div className="card hero">
        <svg className="ring" viewBox="0 0 110 110" style={{ '--c': C, '--o': C * (1 - pct / 100) }}>
          <circle className="bg" cx="55" cy="55" r="45" /><circle className="fg" cx="55" cy="55" r="45" />
          <text x="55" y="62" textAnchor="middle">{pct}%</text>
        </svg>
        <div>
          <b style={{ fontSize: '1.25rem' }}>Level {lv + 1}: {LV[Math.min(lv, 4)]}</b>
          <div className="mute">{doneN} of {N} tasks done</div>
          <div className="bar" style={{ marginTop: 8 }}><i style={{ width: `${xp % 100}%` }} /></div>
          <div className="mute">{xp} XP, {100 - (xp % 100)} to next level</div>
          <div className="chips"><span className="chip">🔥 {streak(S)}-day streak</span><span className="chip">🎯 {S.focus || 0} focus sessions</span></div>
        </div>
      </div>
    )
    const message = msg && <div className="msg">{msg}</div>
    if (w >= S.weeks) return <>{hero}{message}<div className="card"><h2 style={{ marginTop: 0 }}>Roadmap complete</h2><p>Add your projects in the Projects tab, then use the Jobs tab. Unfinished tasks are still listed under Roadmap.</p></div></>
    const [a, b] = rng(w, S)
    const carry = []
    for (let i = 0; i < a; i++) if (!S.done[i]) carry.push(i)
    const cur = []
    for (let i = a; i < b; i++) cur.push(i)
    const next = [...carry, ...cur].find(i => !S.done[i])
    return (
      <>
        {message}
        <div className="card next">
          <span className="lab">{next === undefined ? 'Week complete' : 'Up next'}</span>
          {next === undefined
            ? <h2>Everything for this week is done. Write a quick check-in below and finish the week.</h2>
            : <>
                <h2>{title(S, next)}</h2>
                <small className="mute">about {Math.round((S.hours * 60) / (N / S.weeks))} min{isProject(next) ? ' · Project' : ''}</small>
                <Links i={next} S={S} />
                <p style={{ marginTop: 14 }}><button onClick={() => toggle(next, true)}>Mark done</button></p>
              </>}
        </div>
        {hero}
        <h2>Week {w + 1} of {S.weeks}</h2>
        {carry.length > 0 && <div className="card"><b>Carried over</b>{carry.map(row)}</div>}
        <div className="card"><b>This week</b>{cur.map(row)}</div>
        <div className="card top">
          <div><b>Focus timer</b><div className="clock">{mmss(secs)}</div></div>
          <button onClick={() => timer ? setTimer(null) : (setNow(Date.now()), setTimer(Date.now() + 1500000))}>{timer ? 'Stop' : 'Start 25 min'}</button>
        </div>
        <label htmlFor="note">Weekly check-in: what went well, what got in the way?</label>
        <textarea id="note" value={note} onChange={e => setNote(e.target.value)} />
        <p style={{ marginTop: 12 }}><button onClick={finish}>Finish week {w + 1}</button></p>
      </>
    )
  }

  const road = () => <>{S.plan && <p className="lab">Personalised by Claude for your level and hours</p>}{[...Array(S.weeks)].map((_, w) => {
    const [a, b] = rng(w, S)
    const ids = []
    for (let i = a; i < b; i++) ids.push(i)
    return <div key={w} className={`card wk ${w === S.week ? 'cur' : ''}`}><b>Week {w + 1}</b>{w === S.week && <b className="tag">Now</b>}{ids.map(row)}</div>
  })}</>

  const addProj = () => {
    if (!proj.t.trim()) return
    setS({ ...S, projects: [...S.projects, { t: proj.t.trim(), l: proj.l.trim(), d: proj.d.trim() }] })
    setProj({ t: '', l: '', d: '' })
  }
  const port = () => (
    <>
      <h2 style={{ marginTop: 0 }}>Add a project</h2>
      <label htmlFor="pt">Title</label><input id="pt" value={proj.t} onChange={e => setProj({ ...proj, t: e.target.value })} />
      <label htmlFor="pl">Link (GitHub, Drive, live site)</label><input id="pl" type="url" placeholder="https://" value={proj.l} onChange={e => setProj({ ...proj, l: e.target.value })} />
      <label htmlFor="pd">What did you build or learn?</label><textarea id="pd" value={proj.d} onChange={e => setProj({ ...proj, d: e.target.value })} />
      <p style={{ marginTop: 12 }}><button onClick={addProj}>Save project</button></p>
      <h2>Your projects</h2>
      {!S.projects.length && <p className="mute">Nothing here yet. Finish a task tagged Project and add it above.</p>}
      {S.projects.map((p, i) => (
        <div className="card" key={i}>
          <b>{p.t}</b>
          {/^https?:\/\//.test(p.l) && <><br /><a href={p.l} {...ext}>{p.l}</a></>}
          <p>{p.d}</p>
          <button className="ghost" onClick={() => setS({ ...S, projects: S.projects.filter((_, j) => j !== i) })}>Delete</button>
        </div>
      ))}
    </>
  )

  const journal = () => (
    <>
      <div className="card"><b>Completion by week</b>
        <div className="wb" style={{ marginTop: 10 }}>
          {[...Array(S.weeks)].map((_, w) => {
            const [a, b] = rng(w, S)
            let d = 0
            for (let i = a; i < b; i++) if (S.done[i]) d++
            return <i key={w} title={`Week ${w + 1}`} style={{ height: `${Math.max(5, (d / (b - a)) * 100)}%`, opacity: w <= S.week ? 1 : 0.25 }} />
          })}
        </div>
      </div>
      <p><button onClick={share}>Copy my progress</button></p>
      <h2>Check-in journal</h2>
      {!S.notes.length && <p className="mute">Finish a week to see your reflections here.</p>}
      {[...S.notes].reverse().map((n, i) => (
        <div className="card" key={i}><b>Week {n.w + 1}</b> <span className="mute">{Math.round(n.p * 100)}% done</span><p>{n.t || <span className="mute">No note</span>}</p></div>
      ))}
    </>
  )

  const jobs = () => {
    const k = KW[S.field], q = encodeURIComponent(k + ' fresher')
    return (
      <>
        <div className="card"><b>Search jobs and internships</b>
          <div className="links">
            <a href={`https://www.linkedin.com/jobs/search/?keywords=${q}&location=India`} {...ext}>LinkedIn</a>
            <a href={`https://www.naukri.com/${k.replace(/ /g, '-')}-jobs`} {...ext}>Naukri</a>
            <a href={`https://www.google.com/search?q=${q}+internship+India`} {...ext}>Google</a>
            <a href="https://internshala.com/" {...ext}>Internshala</a>
          </div>
          <p className="mute">These open search pages on each site, so results stay current.</p>
        </div>
        <h2>Before you apply</h2>
        <div className="card">
          {CK.map((t, i) => (
            <label key={i} className={`task ${S.chk[i] ? 'd' : ''}`} style={{ fontWeight: 400, margin: 0 }}>
              <input type="checkbox" checked={!!S.chk[i]} onChange={e => setS({ ...S, chk: { ...S.chk, [i]: e.target.checked } })} /><span>{t}</span>
            </label>
          ))}
        </div>
        <h2>Interview questions</h2>
        {IQ[S.field].map((x, i) => <details className="card" key={i}><summary><b>{x[0]}</b></summary><p>{x[1]}</p></details>)}
      </>
    )
  }

  const views = { home, road, port, jr: journal, jb: jobs }
  return (
    <main>
      <div className="top">
        <div><span className="lab">PathMap®</span><div style={{ fontSize: '1.3rem', fontWeight: 800 }}>Hi, {S.name}</div><div className="mute">{D[S.field].n}</div></div>
        <span>
          <button className="ghost" onClick={theme} aria-label="Toggle theme">◐</button>{' '}
          <button className="ghost" onClick={() => supabase.auth.signOut()}>Log out</button>
        </span>
      </div>
      <div className="tabs" role="tablist">
        {[['home', 'Week'], ['road', 'Roadmap'], ['port', 'Projects'], ['jr', 'Journal'], ['jb', 'Jobs']].map(([k, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => go(k)}>{l}</button>
        ))}
      </div>
      <div className="in" key={tab}>{views[tab]()}</div>
      <p style={{ marginTop: 30 }}><button className="ghost" onClick={reset}>{sure ? 'Tap again to erase all data' : 'Start over'}</button></p>
      {toast && <div className="toast" key={toast}>{toast}</div>}
    </main>
  )
}
