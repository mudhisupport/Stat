import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faBriefcase,
  faChartColumn,
  faCircleCheck,
  faCircleInfo,
  faFileLines,
  faFolderOpen,
  faGear,
  faHouse,
  faInbox,
  faPenToSquare,
  faPlus,
  faRotateLeft,
  faTags,
} from '@fortawesome/free-solid-svg-icons'
import ConfigManager from './components/ConfigManager'
import './App.css'

const draftStorageKey = 'mester-admin-config-draft'
const configFiles = ['services', 'forms', 'categories', 'content', 'resources', 'settings']
const apiBaseUrl = (import.meta.env.VITE_API_URL || 'https://serve-i09s.onrender.com').replace(/\/+$/, '')

const sections = [
  { id: 'services', name: 'Services', icon: faBriefcase, description: 'Manage the services shown on the customer website.' },
  { id: 'forms', name: 'Forms Builder', icon: faFileLines, description: 'Prepare forms and the fields customers will complete.' },
  { id: 'categories', name: 'Categories', icon: faTags, description: 'Group services into categories customers can browse.' },
  { id: 'content', name: 'Content Manager', icon: faPenToSquare, description: 'Update customer-facing website text and contact details.' },
  { id: 'resources', name: 'Resources', icon: faFolderOpen, description: 'Organize helpful documents, videos, and links.' },
  { id: 'settings', name: 'Settings', icon: faGear, description: 'Configure public contact channels and website options.' },
]

function isConfig(value) {
  return value
    && Array.isArray(value.services)
    && Array.isArray(value.forms)
    && Array.isArray(value.categories)
    && value.content
    && value.resources
    && Array.isArray(value.resources)
    && value.settings
}

function App() {
  const [config, setConfig] = useState(null)
  const [baseConfig, setBaseConfig] = useState(null)
  const [activeSection, setActiveSection] = useState('overview')
  const [isLoading, setIsLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const [hasDraft, setHasDraft] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [resetKey, setResetKey] = useState(0)
  const [apiStatus, setApiStatus] = useState('checking')

  useEffect(() => {
    let cancelled = false

    async function checkApi() {
      try {
        const response = await fetch(`${apiBaseUrl}/api/health`)
        if (!response.ok) {
          throw new Error(`API health check failed (HTTP ${response.status}).`)
        }
        const health = await response.json()
        if (health.status !== 'ok' || health.service !== 'mester-server') {
          throw new Error('The configured API returned an unexpected health response.')
        }
        if (!cancelled) setApiStatus('connected')
      } catch {
        if (!cancelled) setApiStatus('unavailable')
      }
    }

    checkApi()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadConfiguration() {
      setIsLoading(true)
      setError('')
      try {
        const defaultConfigUrl = import.meta.env.DEV
          ? 'http://localhost:5174/config/'
          : `${window.location.origin}/config/`
        const baseUrl = (import.meta.env.VITE_CUSTOMER_CONFIG_URL || defaultConfigUrl).replace(/\/?$/, '/')
        const responses = await Promise.all(
          configFiles.map((file) => fetch(`${baseUrl}${file}.json`)),
        )
        const failedResponse = responses.find((response) => !response.ok)
        if (failedResponse) {
          throw new Error(`Could not load configuration (HTTP ${failedResponse.status}).`)
        }

        const loadedConfig = Object.fromEntries(
          await Promise.all(responses.map(async (response, index) => [configFiles[index], await response.json()])),
        )
        if (!isConfig(loadedConfig)) {
          throw new Error('The customer configuration has an unexpected structure.')
        }

        let currentConfig = loadedConfig
        let draftExists = false
        const savedDraft = window.localStorage.getItem(draftStorageKey)
        if (savedDraft) {
          draftExists = true
          try {
            const parsedDraft = JSON.parse(savedDraft)
            if (!isConfig(parsedDraft)) {
              throw new Error('The saved draft has an unexpected structure.')
            }
            currentConfig = parsedDraft
          } catch (draftError) {
            if (!cancelled) {
              setError(`Could not load the saved browser draft: ${draftError.message}`)
            }
          }
        }

        if (!cancelled) {
          setBaseConfig(loadedConfig)
          setConfig(currentConfig)
          setHasDraft(draftExists)
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadConfiguration()
    return () => { cancelled = true }
  }, [reloadKey])

  function saveDraft(nextConfig) {
    try {
      window.localStorage.setItem(draftStorageKey, JSON.stringify(nextConfig))
      setConfig(nextConfig)
      setHasDraft(true)
      setError('')
      setNotice('Draft saved in this browser. It has not been published.')
    } catch (saveError) {
      setError(`Could not save the browser draft: ${saveError.message}`)
      setNotice('')
    }
  }

  function discardDraft() {
    if (!baseConfig || !window.confirm('Discard this browser draft and restore the currently published configuration?')) return
    try {
      window.localStorage.removeItem(draftStorageKey)
      setConfig(baseConfig)
      setHasDraft(false)
      setResetKey((current) => current + 1)
      setError('')
      setNotice('Local draft discarded. The published configuration is shown.')
    } catch (resetError) {
      setError(`Could not discard the browser draft: ${resetError.message}`)
    }
  }

  function navigateTo(section) {
    setActiveSection(section)
    setNotice('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const stats = [
    { label: 'Total Services', value: config?.services.length ?? '—', note: 'From customer config', icon: faBriefcase, color: 'blue' },
    { label: 'Total Forms', value: config?.forms.length ?? '—', note: 'From customer config', icon: faFileLines, color: 'green' },
    { label: 'Total Requests', value: 'N/A', note: 'No request database', icon: faInbox, color: 'purple' },
    { label: 'Server Connection', value: apiStatus === 'checking' ? 'Checking…' : apiStatus === 'connected' ? 'Connected' : 'Unavailable', note: 'Render API health', icon: faCircleCheck, color: 'gold' },
  ]

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="Mester Stationary Admin dashboard" onClick={(event) => { event.preventDefault(); navigateTo('overview') }}>
          <span className="brand-mark">M</span>
          <span>MESTER <small>ADMIN</small></span>
        </a>
        <nav className="sidebar-nav" aria-label="Admin navigation">
          <button className={`nav-link ${activeSection === 'overview' ? 'active' : ''}`} type="button" onClick={() => navigateTo('overview')}>
            <FontAwesomeIcon icon={faHouse} aria-hidden="true" /> Dashboard
          </button>
          {sections.map((section) => (
            <button className={`nav-link ${activeSection === section.id ? 'active' : ''}`} type="button" onClick={() => navigateTo(section.id)} key={section.id}>
              <FontAwesomeIcon icon={section.icon} aria-hidden="true" /> {section.name}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          {hasDraft ? 'Local draft saved in this browser. Publishing is not connected.' : 'Admin sign-in and configuration publishing are not connected in this preview.'}
        </div>
      </aside>

      <main className="admin-main">
        <header className="topbar">
          <div className="topbar-welcome">
            <span>Welcome, Admin!</span>
            <small>Mester Stationary workspace</small>
          </div>
          <div className="topbar-actions">
            <span className="environment"><span /> {hasDraft ? 'Draft changes' : 'Preview mode'}</span>
            {hasDraft && <button className="reset-draft-button" type="button" onClick={discardDraft}><FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" /> Discard draft</button>}
          </div>
        </header>

        {notice && <p className="app-notice" role="status">{notice}</p>}
        {error && <p className="app-error" role="alert">{error}</p>}

        {isLoading && <p className="loading-message">Loading customer configuration…</p>}
        {!isLoading && !config && (
          <section className="load-error">
            <FontAwesomeIcon icon={faCircleInfo} aria-hidden="true" />
            <h1>Configuration unavailable</h1>
            <p>{error || 'The customer configuration could not be loaded.'}</p>
            <p>Run the Customer app or set <code>VITE_CUSTOMER_CONFIG_URL</code> to its public config directory.</p>
            <button className="button-primary" type="button" onClick={() => setReloadKey((current) => current + 1)}>Try again</button>
          </section>
        )}

        {!isLoading && config && activeSection === 'overview' && (
          <div id="overview">
            <section className="dashboard-heading">
              <div>
                <p className="eyebrow">OVERVIEW</p>
                <h1>Admin Dashboard</h1>
                <p>Manage your services, forms and content.</p>
              </div>
              <FontAwesomeIcon className="dashboard-mark" icon={faChartColumn} aria-hidden="true" />
            </section>

            <section className="stats-grid" aria-label="Workspace summary">
              {stats.map((stat) => (
                <article className="stat-card" key={stat.label}>
                  <span className={`stat-icon ${stat.color}`}><FontAwesomeIcon icon={stat.icon} aria-hidden="true" /></span>
                  <div>
                    <p>{stat.label}</p>
                    <strong>{stat.value}</strong>
                    <small>{stat.note}</small>
                  </div>
                </article>
              ))}
            </section>

            <section className="dashboard-panels">
              <article className="panel activity-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">WORKSPACE</p>
                    <h2>Recent Activity</h2>
                  </div>
                </div>
                <div className="empty-activity">
                  <span className="activity-icon"><FontAwesomeIcon icon={faPlus} aria-hidden="true" /></span>
                  <div>
                    <strong>{hasDraft ? 'Local draft updated' : 'No activity yet'}</strong>
                    <p>{hasDraft ? 'Your latest changes are saved locally in this browser.' : 'Changes you save as drafts will be reflected here.'}</p>
                  </div>
                </div>
                <div className="connection-notice">
                  <FontAwesomeIcon icon={faCircleInfo} aria-hidden="true" />
                  <p>This dashboard saves browser drafts only. It does not sign in or publish changes.</p>
                </div>
              </article>

              <article className="panel quick-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">SHORTCUTS</p>
                    <h2>Quick Actions</h2>
                  </div>
                </div>
                <div className="quick-actions">
                  <button className="quick-action blue" type="button" onClick={() => navigateTo('services')}><FontAwesomeIcon icon={faPlus} aria-hidden="true" /> Services Manager</button>
                  <button className="quick-action green" type="button" onClick={() => navigateTo('forms')}><FontAwesomeIcon icon={faFileLines} aria-hidden="true" /> Forms Builder</button>
                  <button className="quick-action purple" type="button" onClick={() => navigateTo('content')}><FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" /> Content Manager</button>
                </div>
                <p className="quick-note">Changes are saved as drafts and are not visible to customers.</p>
              </article>
            </section>

            <section className="configuration-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">SETUP</p>
                  <h2>Configuration areas</h2>
                </div>
                <span className="preview-badge">Local draft mode</span>
              </div>
              <div className="section-grid">
                {sections.map((section) => (
                  <button className="section-card" type="button" onClick={() => navigateTo(section.id)} key={section.id}>
                    <span className="section-icon"><FontAwesomeIcon icon={section.icon} aria-hidden="true" /></span>
                    <h3>{section.name}</h3>
                    <p>{section.description}</p>
                    <span className="coming-soon">Open manager</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {!isLoading && config && activeSection !== 'overview' && (
          <div className="manager-page" key={`${activeSection}-${resetKey}`}>
            <button className="back-button" type="button" onClick={() => navigateTo('overview')}>
              <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /> Back to dashboard
            </button>
            <ConfigManager section={activeSection} config={config} onSave={saveDraft} />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
