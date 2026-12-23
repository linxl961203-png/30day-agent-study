import { useEffect, useState } from 'react'
import { getHealth } from '../api/health'

type State = 'loading' | 'unreachable' | 'degraded' | 'healthy'

const statuses = {
  loading: ['检查中', '检查中'],
  unreachable: ['无法确认', '状态未知'],
  degraded: ['运行正常', '连接失败'],
  healthy: ['运行正常', '连接正常'],
} satisfies Record<State, [string, string]>

export function Home() {
  const [state, setState] = useState<State>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getHealth(controller.signal)
      .then(({ database }) => {
        if (!controller.signal.aborted) {
          setState(database === 'ok' ? 'healthy' : 'degraded')
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setState('unreachable')
      })
    return () => controller.abort()
  }, [attempt])

  const [apiStatus, databaseStatus] = statuses[state]

  return (
    <main>
      <header>
        <h1>WorkMate</h1>
        <p>企业智能工作助手</p>
      </header>
      <section aria-labelledby="status-heading">
        <div className="section-heading">
          <h2 id="status-heading">服务状态</h2>
          <button
            disabled={state === 'loading'}
            onClick={() => {
              setState('loading')
              setAttempt((value) => value + 1)
            }}
          >
            重新检查
          </button>
        </div>
        <dl aria-live="polite">
          <div>
            <dt>后端 API</dt>
            <dd data-tone={state === 'healthy' || state === 'degraded' ? 'ok' : state}>{apiStatus}</dd>
          </div>
          <div>
            <dt>PostgreSQL</dt>
            <dd data-tone={state === 'healthy' ? 'ok' : state}>{databaseStatus}</dd>
          </div>
        </dl>
      </section>
    </main>
  )
}
