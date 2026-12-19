import { useState, useEffect, useRef } from 'react'
import Particles from './Particles'

const HERO = 'Your first job, in weeks you can count.'.split(' ')
const MQ = ['Web development', 'Digital marketing', 'Data analytics', 'Real projects', 'Interview prep', 'Job search links']
const STEPS = [
  ['01', 'Choose your path', 'Web development, digital marketing or data analytics. Tell us how many hours you have each week.'],
  ['02', 'Follow the weeks', 'Every week has a few tasks with Learn, Watch and Practice links. Miss some? They roll forward, no guilt.'],
  ['03', 'Build proof, get hired', 'Projects go into your portfolio. Interview questions and job search links are built in.']
]

function Cursor() {
  const ref = useRef(null)
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0
    const mv = e => { tx = e.clientX; ty = e.clientY; el.style.opacity = 1; el.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button'))) }
    const loop = () => { x += (tx - x) * 0.18; y += (ty - y) * 0.18; el.style.transform = `translate(${x}px,${y}px)`; raf = requestAnimationFrame(loop) }
    window.addEventListener('pointermove', mv)
    loop()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', mv) }
  }, [])
  return <div ref={ref} className="cur" aria-hidden="true" />
}

export default function Landing({ onSignIn, err }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let seen = null
  try { seen = sessionStorage.getItem('pm-seen') } catch { /* ignore */ }
  const skip = !!seen || reduce
  const [n, setN] = useState(skip ? 100 : 0)
  const [phase, setPhase] = useState(skip ? 'done' : 'load')
  const [nodes, setNodes] = useState([])
  const pathRef = useRef(null)

  useEffect(() => {
    if (skip) return
    const t0 = performance.now()
    let raf = 0, t2 = 0
    const tick = now => {
      const p = Math.min(1, (now - t0) / 1500)
      setN(Math.round(p * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else {
        setPhase('out')
        t2 = setTimeout(() => { setPhase('done'); try { sessionStorage.setItem('pm-seen', '1') } catch { /* ignore */ } }, 900)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); clearTimeout(t2) }
  }, [skip])

  useEffect(() => {
    let pts = []
    try {
      const p = pathRef.current, L = p.getTotalLength()
      pts = Array.from({ length: 12 }, (_, i) => { const q = p.getPointAtLength((L * i) / 11); return { x: q.x, y: q.y } })
    } catch {
      pts = Array.from({ length: 12 }, (_, i) => ({ x: 30 + (940 * i) / 11, y: 120 }))
    }
    setNodes(pts)
  }, [])

  useEffect(() => {
    const els = document.querySelectorAll('.rv')
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('vis')); return }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target) } }), { threshold: 0.2 })
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [])

  const go = phase !== 'load'
  return (
    <div className={`land ${go ? 'go' : ''}`}>
      <Particles />
      <Cursor />
      {phase !== 'done' && (
        <div className={`ld ${phase === 'out' ? 'out' : ''}`}><span className="lab">PathMap®</span><b>{n}</b></div>
      )}
      <header className="wrap nav">
        <span className="lab">PathMap®</span>
        <button className="ghost" onClick={onSignIn}>Log in</button>
      </header>

      <section className="wrap heroS">
        <span className="lab">Roadmap for first jobs</span>
        <h1 className="heroT">
          {HERO.map((w, i) => <span className="w" key={i}><span style={{ '--i': i }}>{w}</span>{' '}</span>)}
        </h1>
        <p className="sub">Pick a field, get a week-by-week plan with free links, videos and projects, and track it until you are interview-ready.</p>
        <div className="row2">
          <button className="cta" onClick={onSignIn}>Start free with Google</button>
          <a className="more" href="#how">See how it works ↓</a>
        </div>
        {err && <div className="msg">{err}</div>}
      </section>

      <div className="mq" aria-hidden="true"><div>{[...MQ, ...MQ].map((t, i) => <span key={i}>{t} ✦</span>)}</div></div>

      <section className="wrap sec" id="how">
        <span className="lab rv">How it works</span>
        <div className="steps">
          {STEPS.map(([k, t, d], i) => (
            <div className="card step rv" style={{ '--d': i }} key={k}>
              <span className="big">{k}</span><h2>{t}</h2><p className="mute">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap sec">
        <span className="lab rv">The journey</span>
        <h2 className="h2 rv">12 weeks. One clear path.</h2>
        <div className="journey rv">
          <svg viewBox="0 0 1000 250" role="img" aria-label="A twelve week path ending in a job">
            <path ref={pathRef} className="jp" pathLength="1" d="M30 170 C 160 20, 260 20, 350 120 S 540 220, 650 120 S 850 20, 970 90" />
            {nodes.map((p, i) => (
              <g key={i} className={`jn ${i === 11 ? 'last' : ''}`} style={{ '--i': i }}>
                <circle cx={p.x} cy={p.y} r={i === 11 ? 13 : 8} />
                <text x={p.x} y={p.y + 32} textAnchor="middle">{i === 11 ? 'Job' : `W${i + 1}`}</text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      <section className="wrap sec fin">
        <h2 className="h2 rv">Ready when you are.</h2>
        <p className="sub rv">Sign in with Google and your plan is saved on every device.</p>
        <button className="cta rv" onClick={onSignIn}>Start free with Google</button>
      </section>
      <footer className="wrap foot"><span className="lab">PathMap® · Built for graduates who learn on their own</span></footer>
    </div>
  )
}
