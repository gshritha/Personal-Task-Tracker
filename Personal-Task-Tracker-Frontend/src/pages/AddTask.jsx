import { useState, useEffect } from 'react'
import axios from '../api'
import { useNavigate, Link } from 'react-router-dom'

function getToday() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

function AddTask() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const today = getToday()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [category, setCategory] = useState('PERSONAL')
  const [dueDate, setDueDate] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    if (!token) navigate('/login')
  }, [])

  const validate = () => {
    const e = {}
    if (!title.trim()) e.title = 'Title is required'
    else if (title.trim().length > 100) e.title = 'Title must be 100 characters or less'
    if (description.length > 255) e.description = 'Description must be 255 characters or less'
    if (dueDate && dueDate < today) e.dueDate = 'Due date cannot be in the past'
    return e
  }

  const createTask = async (e) => {
    e.preventDefault()
    setServerError('')

    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    try {
      const response = await axios.post('http://localhost:8080/api/v1/tasks', {
        title: title.trim(),
        description: description,
        priority: priority,
        category: category,
        dueDate: dueDate || null
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      navigate(`/tasks/${response.data.id}`)
    } catch (error) {
      console.error('Failed to create task:', error)
      setServerError(error.response?.data?.message || 'Failed to create task.')
    }
  }

  return (
    <div>
      <Link to="/tasks" className="back-link">← Back to tasks</Link>
      <div className="auth-card">
        <h2>Add a new task</h2>

        {serverError && <div className="error-msg">{serverError}</div>}

        <form onSubmit={createTask} noValidate>
          <div className="form-group">
            <label>Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>
          <div className="form-group">
            <label>Description</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="WORK">Work</option>
              <option value="PERSONAL">Personal</option>
              <option value="HEALTH">Health</option>
              <option value="FINANCE">Finance</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
          <div className="form-group">
            <label>Due date</label>
            <input type="date" min={today} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            {errors.dueDate && <span className="field-error">{errors.dueDate}</span>}
          </div>
          <button type="submit" className="btn-primary">Add task</button>
        </form>
      </div>
    </div>
  )
}

export default AddTask