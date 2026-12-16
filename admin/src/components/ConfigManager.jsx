import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faFloppyDisk,
  faArrowUpRightFromSquare,
  faBriefcase,
  faLaptop,
  faPenToSquare,
  faPenRuler,
  faPrint,
  faPlus,
  faTags,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'

const fieldTypes = ['text', 'textarea', 'number', 'email', 'phone', 'date', 'dropdown', 'radio', 'checkbox', 'file']
const serviceIconMap = { document: faPrint, digital: faLaptop, stationery: faPenRuler }

const managerTitles = {
  services: 'Services Manager',
  forms: 'Forms Builder',
  categories: 'Categories Manager',
  content: 'Content Manager',
  resources: 'Resources Manager',
  settings: 'Website Settings',
}

function slugify(value) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `item-${Date.now()}`
}

function ManagerFrame({ section, children }) {
  return (
    <section className="manager-view">
      <header className="manager-heading">
        <div>
          <p className="eyebrow">CONFIGURATION</p>
          <h1>{managerTitles[section]}</h1>
          <p>Save edits as a browser draft, then use Publish to Customer when they are ready to go live.</p>
        </div>
        <span className="local-draft-badge">Local draft</span>
      </header>
      {children}
    </section>
  )
}

function RowActions({ itemName, onEdit, onDelete }) {
  return (
    <div className="row-actions">
      <button className="icon-button" type="button" onClick={onEdit} aria-label={`Edit ${itemName}`}>
        <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
      </button>
      <button className="icon-button danger" type="button" onClick={onDelete} aria-label={`Delete ${itemName}`}>
        <FontAwesomeIcon icon={faTrash} aria-hidden="true" />
      </button>
    </div>
  )
}

function ServiceEditor({ service, categories, forms, onSave, onCancel }) {
  const [values, setValues] = useState(service ?? {
    id: '',
    name: '',
    description: '',
    category: '',
    icon: 'document',
    status: 'active',
    formId: forms[0]?.id ?? '',
    contactDestination: 'both',
  })

  function update(key, value) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  function submit(event) {
    event.preventDefault()
    onSave({ ...values, id: values.id.trim() || slugify(values.name), name: values.name.trim(), description: values.description.trim() })
  }

  return (
    <form className="editor-form" onSubmit={submit}>
      <div className="editor-title">
        <h3>{service ? 'Edit service' : 'Add service'}</h3>
        <button className="icon-button" type="button" onClick={onCancel} aria-label="Close editor">
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </button>
      </div>
      <div className="form-grid">
        <label>Service name<input required value={values.name} onChange={(event) => update('name', event.target.value)} /></label>
        <label>Category
          <input list="service-categories" value={values.category} onChange={(event) => update('category', event.target.value)} />
          <datalist id="service-categories">{categories.map((category) => <option key={category.id} value={category.name} />)}</datalist>
        </label>
        <label className="full-width">Description<textarea required rows="3" value={values.description} onChange={(event) => update('description', event.target.value)} /></label>
        <label>Icon
          <select value={values.icon} onChange={(event) => update('icon', event.target.value)}>
            <option value="document">Document</option>
            <option value="digital">Digital assistance</option>
            <option value="stationery">Stationery</option>
          </select>
        </label>
        <label>Request form
          <select value={values.formId} onChange={(event) => update('formId', event.target.value)}>
            <option value="">No form selected</option>
            {forms.map((form) => <option key={form.id} value={form.id}>{form.title}</option>)}
          </select>
        </label>
        <label>Status
          <select value={values.status} onChange={(event) => update('status', event.target.value)}>
            <option value="active">Active</option>
            <option value="hidden">Hidden</option>
          </select>
        </label>
        <label>Contact destination
          <select value={values.contactDestination} onChange={(event) => update('contactDestination', event.target.value)}>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
            <option value="both">WhatsApp and email</option>
          </select>
        </label>
      </div>
      <div className="editor-actions">
        <button className="button-secondary" type="button" onClick={onCancel}>Cancel</button>
        <button className="button-primary" type="submit"><FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" /> Save service</button>
      </div>
    </form>
  )
}

function ServicesManager({ config, onSave }) {
  const [editing, setEditing] = useState(undefined)
  const [error, setError] = useState('')

  function saveService(service) {
    const duplicate = config.services.some((item) => item.id === service.id && item.id !== editing?.id)
    if (duplicate) {
      setError('A service with this ID already exists. Edit the existing service instead.')
      return
    }
    const services = editing
      ? config.services.map((item) => item.id === editing.id ? service : item)
      : [...config.services, service]
    onSave({ ...config, services })
    setEditing(undefined)
    setError('')
  }

  function deleteService(service) {
    if (!window.confirm(`Delete "${service.name}" from this local draft?`)) return
    onSave({ ...config, services: config.services.filter((item) => item.id !== service.id) })
    setEditing(undefined)
  }

  return (
    <ManagerFrame section="services">
      <div className="manager-toolbar">
        <p>{config.services.length} service{config.services.length === 1 ? '' : 's'} in this draft</p>
        <button className="button-primary" type="button" onClick={() => { setEditing(null); setError('') }}>
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" /> Add service
        </button>
      </div>
      {error && <p className="manager-error" role="alert">{error}</p>}
      {editing !== undefined && (
        <ServiceEditor
          key={editing?.id ?? 'new-service'}
          service={editing}
          categories={config.categories}
          forms={config.forms}
          onSave={saveService}
          onCancel={() => { setEditing(undefined); setError('') }}
        />
      )}
      <div className="manager-list">
        {config.services.map((service) => (
          <article className="manager-list-row" key={service.id}>
            <div className="manager-item-icon"><FontAwesomeIcon icon={serviceIconMap[service.icon] ?? faBriefcase} aria-hidden="true" /></div>
            <div className="manager-item-copy">
              <strong>{service.name}</strong>
              <small>{service.category || 'Uncategorized'} · {service.status}</small>
              <p>{service.description}</p>
            </div>
            <RowActions itemName={service.name} onEdit={() => { setEditing(service); setError('') }} onDelete={() => deleteService(service)} />
          </article>
        ))}
        {config.services.length === 0 && <p className="manager-empty">No services in this draft. Add your first service above.</p>}
      </div>
    </ManagerFrame>
  )
}

function FormEditor({ form, onSave, onCancel }) {
  const [title, setTitle] = useState(form?.title ?? '')
  const [id, setId] = useState(form?.id ?? '')
  const [fields, setFields] = useState(form?.fields ?? [])

  function updateField(index, key, value) {
    setFields((current) => current.map((field, fieldIndex) => fieldIndex === index ? { ...field, [key]: value } : field))
  }

  function submit(event) {
    event.preventDefault()
    const normalizedFields = fields.map((field) => ({
      ...field,
      options: typeof field.options === 'string'
        ? field.options.split(',').map((option) => option.trim()).filter(Boolean)
        : field.options,
    }))
    onSave({ id: id.trim() || slugify(title), title: title.trim(), fields: normalizedFields })
  }

  return (
    <form className="editor-form" onSubmit={submit}>
      <div className="editor-title">
        <h3>{form ? 'Edit form' : 'Create form'}</h3>
        <button className="icon-button" type="button" onClick={onCancel} aria-label="Close editor">
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </button>
      </div>
      <div className="form-grid">
        <label>Form title<input required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <label>Form ID<input value={id} onChange={(event) => setId(event.target.value)} placeholder={slugify(title || 'new-form')} /></label>
      </div>
      <div className="field-builder-heading">
        <h4>Fields</h4>
        <button className="button-secondary small" type="button" onClick={() => setFields((current) => [...current, {
          name: `field-${current.length + 1}`,
          label: '',
          type: 'text',
          required: false,
          placeholder: '',
        }])}>
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" /> Add field
        </button>
      </div>
      <div className="field-builder">
        {fields.map((field, index) => (
          <fieldset className="field-editor" key={`${field.name}-${index}`}>
            <legend>Field {index + 1}</legend>
            <button className="icon-button danger field-remove" type="button" onClick={() => setFields((current) => current.filter((_, fieldIndex) => fieldIndex !== index))} aria-label={`Remove field ${index + 1}`}>
              <FontAwesomeIcon icon={faTrash} aria-hidden="true" />
            </button>
            <div className="form-grid">
              <label>Field name<input required value={field.name} onChange={(event) => updateField(index, 'name', event.target.value)} /></label>
              <label>Label<input required value={field.label} onChange={(event) => updateField(index, 'label', event.target.value)} /></label>
              <label>Type
                <select value={field.type} onChange={(event) => updateField(index, 'type', event.target.value)}>
                  {fieldTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </label>
              <label>Placeholder<input value={field.placeholder ?? ''} onChange={(event) => updateField(index, 'placeholder', event.target.value)} /></label>
              <label className="full-width">Options (comma separated)
                <input value={Array.isArray(field.options) ? field.options.join(', ') : field.options ?? ''} onChange={(event) => updateField(index, 'options', event.target.value)} disabled={!['dropdown', 'radio', 'checkbox'].includes(field.type)} />
              </label>
              {field.type === 'file' && (
                <label className="full-width">Accepted file types<input value={field.accept ?? ''} onChange={(event) => updateField(index, 'accept', event.target.value)} placeholder=".pdf,.jpg,image/*" /></label>
              )}
              <label className="checkbox-label"><input type="checkbox" checked={Boolean(field.required)} onChange={(event) => updateField(index, 'required', event.target.checked)} /> Required</label>
            </div>
          </fieldset>
        ))}
        {fields.length === 0 && <p className="manager-empty">Add fields to let customers provide the information you need.</p>}
      </div>
      <div className="editor-actions">
        <button className="button-secondary" type="button" onClick={onCancel}>Cancel</button>
        <button className="button-primary" type="submit"><FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" /> Save form</button>
      </div>
    </form>
  )
}

function FormsManager({ config, onSave }) {
  const [editing, setEditing] = useState(undefined)
  const [error, setError] = useState('')

  function saveForm(form) {
    if (config.forms.some((item) => item.id === form.id && item.id !== editing?.id)) {
      setError('A form with this ID already exists.')
      return
    }
    const duplicateField = form.fields.find((field, index) => form.fields.some((other, otherIndex) => other.name === field.name && otherIndex !== index))
    if (duplicateField) {
      setError(`Field name "${duplicateField.name}" is repeated. Field names must be unique within a form.`)
      return
    }
    const optionlessField = form.fields.find((field) => ['dropdown', 'radio'].includes(field.type) && !field.options?.length)
    if (optionlessField) {
      setError(`Add at least one option to the "${optionlessField.label}" field.`)
      return
    }
    const forms = editing
      ? config.forms.map((item) => item.id === editing.id ? form : item)
      : [...config.forms, form]
    onSave({ ...config, forms })
    setEditing(undefined)
    setError('')
  }

  function deleteForm(form) {
    if (config.services.some((service) => service.formId === form.id)) {
      setError('This form is assigned to a service. Assign another form before deleting it.')
      return
    }
    if (!window.confirm(`Delete "${form.title}" from this local draft?`)) return
    onSave({ ...config, forms: config.forms.filter((item) => item.id !== form.id) })
    setEditing(undefined)
    setError('')
  }

  return (
    <ManagerFrame section="forms">
      <div className="manager-toolbar">
        <p>{config.forms.length} form{config.forms.length === 1 ? '' : 's'} in this draft</p>
        <button className="button-primary" type="button" onClick={() => { setEditing(null); setError('') }}>
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" /> Create form
        </button>
      </div>
      {error && <p className="manager-error" role="alert">{error}</p>}
      {editing !== undefined && (
        <FormEditor
          key={editing?.id ?? 'new-form'}
          form={editing}
          onSave={saveForm}
          onCancel={() => { setEditing(undefined); setError('') }}
        />
      )}
      <div className="manager-list">
        {config.forms.map((form) => (
          <article className="manager-list-row" key={form.id}>
            <div className="manager-item-icon"><span>{form.fields.length}</span></div>
            <div className="manager-item-copy">
              <strong>{form.title}</strong>
              <small>{form.id} · {form.fields.length} field{form.fields.length === 1 ? '' : 's'}</small>
              <p>{form.fields.map((field) => field.label).join(', ') || 'No fields configured'}</p>
            </div>
            <RowActions itemName={form.title} onEdit={() => { setEditing(form); setError('') }} onDelete={() => deleteForm(form)} />
          </article>
        ))}
        {config.forms.length === 0 && <p className="manager-empty">No forms in this draft. Create a form to collect customer information.</p>}
      </div>
    </ManagerFrame>
  )
}

function CategoriesManager({ config, onSave }) {
  const [editing, setEditing] = useState(undefined)
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function startEdit(category) {
    setEditing(category)
    setName(category.name)
    setError('')
  }

  function resetEditor() {
    setEditing(undefined)
    setName('')
    setError('')
  }

  function submit(event) {
    event.preventDefault()
    const category = { id: editing?.id ?? slugify(name), name: name.trim() }
    if (config.categories.some((item) => item.id === category.id && item.id !== editing?.id)) {
      setError('A category with this ID already exists.')
      return
    }
    const categories = editing
      ? config.categories.map((item) => item.id === editing.id ? category : item)
      : [...config.categories, category]
    const services = editing
      ? config.services.map((service) => service.category === editing.name ? { ...service, category: category.name } : service)
      : config.services
    onSave({ ...config, categories, services })
    resetEditor()
  }

  function deleteCategory(category) {
    if (config.services.some((service) => service.category === category.name)) {
      setError('This category is used by a service. Reassign those services before deleting it.')
      return
    }
    if (!window.confirm(`Delete category "${category.name}" from this local draft?`)) return
    onSave({ ...config, categories: config.categories.filter((item) => item.id !== category.id) })
  }

  return (
    <ManagerFrame section="categories">
      <form className="editor-form compact-editor" onSubmit={submit}>
        <div className="editor-title"><h3>{editing ? 'Edit category' : 'Add category'}</h3></div>
        <div className="inline-editor">
          <label>Category name<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
          <button className="button-primary" type="submit"><FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" /> {editing ? 'Save category' : 'Add category'}</button>
          {editing && <button className="button-secondary" type="button" onClick={resetEditor}>Cancel</button>}
        </div>
        {error && <p className="manager-error" role="alert">{error}</p>}
      </form>
      <div className="manager-list">
        {config.categories.map((category) => (
          <article className="manager-list-row" key={category.id}>
            <div className="manager-item-icon"><FontAwesomeIcon icon={faTags} aria-hidden="true" /></div>
            <div className="manager-item-copy"><strong>{category.name}</strong><small>{category.id}</small></div>
            <RowActions itemName={category.name} onEdit={() => startEdit(category)} onDelete={() => deleteCategory(category)} />
          </article>
        ))}
        {config.categories.length === 0 && <p className="manager-empty">No categories yet. Add one above.</p>}
      </div>
    </ManagerFrame>
  )
}

function ContentManager({ config, onSave }) {
  const [content, setContent] = useState(config.content)

  function update(group, key, value) {
    setContent((current) => ({
      ...current,
      [group]: group === 'footer' ? value : { ...current[group], [key]: value },
    }))
  }

  function submit(event) {
    event.preventDefault()
    onSave({ ...config, content })
  }

  return (
    <ManagerFrame section="content">
      <form className="editor-form" onSubmit={submit}>
        <div className="content-group">
          <h3>Homepage</h3>
          <div className="form-grid">
            <label>Title<input required value={content.homepage.title} onChange={(event) => update('homepage', 'title', event.target.value)} /></label>
            <label>Subtitle<input value={content.homepage.subtitle ?? ''} onChange={(event) => update('homepage', 'subtitle', event.target.value)} /></label>
            <label className="full-width">Description<textarea required rows="3" value={content.homepage.description} onChange={(event) => update('homepage', 'description', event.target.value)} /></label>
          </div>
        </div>
        <div className="content-group">
          <h3>About</h3>
          <div className="form-grid">
            <label>Title<input required value={content.about.title} onChange={(event) => update('about', 'title', event.target.value)} /></label>
            <label className="full-width">Description<textarea required rows="3" value={content.about.description} onChange={(event) => update('about', 'description', event.target.value)} /></label>
          </div>
        </div>
        <div className="content-group">
          <h3>Contact section</h3>
          <div className="form-grid">
            <label>Title<input required value={content.contact.title} onChange={(event) => update('contact', 'title', event.target.value)} /></label>
            <label className="full-width">Description<textarea required rows="3" value={content.contact.description} onChange={(event) => update('contact', 'description', event.target.value)} /></label>
          </div>
        </div>
        <div className="content-group">
          <h3>Footer</h3>
          <label>Footer text<input value={content.footer ?? ''} onChange={(event) => update('footer', '', event.target.value)} /></label>
        </div>
        <div className="editor-actions">
          <button className="button-primary" type="submit"><FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" /> Save content draft</button>
        </div>
      </form>
    </ManagerFrame>
  )
}

function ResourceEditor({ resource, onSave, onCancel }) {
  const [values, setValues] = useState(resource ?? { id: '', title: '', description: '', category: '', url: '' })
  function update(key, value) {
    setValues((current) => ({ ...current, [key]: value }))
  }
  function submit(event) {
    event.preventDefault()
    onSave({ ...values, id: values.id.trim() || slugify(values.title), title: values.title.trim(), url: values.url.trim() })
  }

  return (
    <form className="editor-form" onSubmit={submit}>
      <div className="editor-title">
        <h3>{resource ? 'Edit resource' : 'Add resource'}</h3>
        <button className="icon-button" type="button" onClick={onCancel} aria-label="Close editor">
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </button>
      </div>
      <div className="form-grid">
        <label>Title<input required value={values.title} onChange={(event) => update('title', event.target.value)} /></label>
        <label>Category<input value={values.category} onChange={(event) => update('category', event.target.value)} /></label>
        <label className="full-width">Description<textarea rows="2" value={values.description} onChange={(event) => update('description', event.target.value)} /></label>
        <label className="full-width">Resource URL<input type="url" required value={values.url} onChange={(event) => update('url', event.target.value)} placeholder="https://" /></label>
      </div>
      <div className="editor-actions">
        <button className="button-secondary" type="button" onClick={onCancel}>Cancel</button>
        <button className="button-primary" type="submit"><FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" /> Save resource</button>
      </div>
    </form>
  )
}

function ResourcesManager({ config, onSave }) {
  const [editing, setEditing] = useState(undefined)
  const [error, setError] = useState('')

  function saveResource(resource) {
    let parsedUrl
    try {
      parsedUrl = new URL(resource.url)
    } catch {
      setError('Enter a valid resource URL.')
      return
    }
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      setError('Resource links must use http or https.')
      return
    }
    if (config.resources.some((item) => item.id === resource.id && item.id !== editing?.id)) {
      setError('A resource with this ID already exists.')
      return
    }
    const resources = editing
      ? config.resources.map((item) => item.id === editing.id ? resource : item)
      : [...config.resources, resource]
    onSave({ ...config, resources })
    setEditing(undefined)
    setError('')
  }

  function deleteResource(resource) {
    if (!window.confirm(`Delete "${resource.title}" from this local draft?`)) return
    onSave({ ...config, resources: config.resources.filter((item) => item.id !== resource.id) })
    setEditing(undefined)
  }

  return (
    <ManagerFrame section="resources">
      <div className="manager-toolbar">
        <p>{config.resources.length} resource{config.resources.length === 1 ? '' : 's'} in this draft</p>
        <button className="button-primary" type="button" onClick={() => { setEditing(null); setError('') }}>
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" /> Add resource
        </button>
      </div>
      {error && <p className="manager-error" role="alert">{error}</p>}
      {editing !== undefined && (
        <ResourceEditor
          key={editing?.id ?? 'new-resource'}
          resource={editing}
          onSave={saveResource}
          onCancel={() => { setEditing(undefined); setError('') }}
        />
      )}
      <div className="manager-list">
        {config.resources.map((resource) => (
          <article className="manager-list-row" key={resource.id}>
            <div className="manager-item-icon"><FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" /></div>
            <div className="manager-item-copy">
              <strong>{resource.title}</strong>
              <small>{resource.category || 'Uncategorized'} · {resource.url}</small>
              <p>{resource.description}</p>
            </div>
            <RowActions itemName={resource.title} onEdit={() => { setEditing(resource); setError('') }} onDelete={() => deleteResource(resource)} />
          </article>
        ))}
        {config.resources.length === 0 && <p className="manager-empty">No resources in this draft. Add a link or document resource above.</p>}
      </div>
    </ManagerFrame>
  )
}

function SettingsManager({ config, onSave }) {
  const [settings, setSettings] = useState(config.settings)
  const [error, setError] = useState('')

  function update(key, value) {
    setSettings((current) => ({ ...current, [key]: value }))
  }

  function submit(event) {
    event.preventDefault()
    const digits = settings.whatsappNumber.replace(/\D/g, '')
    const whatsappNumber = digits.startsWith('00')
      ? digits.slice(2)
      : digits.startsWith('0')
        ? `255${digits.slice(1)}`
        : digits
    if (settings.whatsappNumber && (whatsappNumber.length < 8 || whatsappNumber.length > 15)) {
      setError('Enter a WhatsApp number with 8 to 15 digits, including its country code.')
      return
    }
    setError('')
    onSave({ ...config, settings: { ...settings, whatsappNumber } })
  }

  return (
    <ManagerFrame section="settings">
      <form className="editor-form settings-form" onSubmit={submit}>
        <p className="manager-description">These details are public on the customer site. Do not enter passwords or secret keys here.</p>
        <div className="form-grid">
          <label>Website name<input required value={settings.websiteName} onChange={(event) => update('websiteName', event.target.value)} /></label>
          <label>Currency code<input maxLength="3" value={settings.currency} onChange={(event) => update('currency', event.target.value.toUpperCase())} /></label>
          <label>WhatsApp number<input type="tel" value={settings.whatsappNumber} onChange={(event) => update('whatsappNumber', event.target.value)} placeholder="+255..." /></label>
          <label>Contact email<input type="email" value={settings.email} onChange={(event) => update('email', event.target.value)} placeholder="info@example.com" /></label>
        </div>
        {error && <p className="manager-error" role="alert">{error}</p>}
        <div className="editor-actions">
          <button className="button-primary" type="submit"><FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" /> Save settings draft</button>
        </div>
      </form>
    </ManagerFrame>
  )
}

export default function ConfigManager({ section, config, onSave }) {
  switch (section) {
    case 'services':
      return <ServicesManager config={config} onSave={onSave} />
    case 'forms':
      return <FormsManager config={config} onSave={onSave} />
    case 'categories':
      return <CategoriesManager config={config} onSave={onSave} />
    case 'content':
      return <ContentManager config={config} onSave={onSave} />
    case 'resources':
      return <ResourcesManager config={config} onSave={onSave} />
    case 'settings':
      return <SettingsManager config={config} onSave={onSave} />
    default:
      return null
  }
}
