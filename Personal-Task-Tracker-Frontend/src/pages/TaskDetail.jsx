import { useState, useEffect } from 'react'
import axios from '../api'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { getProgress, getDisplayStatus } from '../taskUtils'

function TaskDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  const [task, setTask] = useState(null)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    fetchTask()
  }, [id])

  const fetchTask = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/v1/tasks/${id}`, { headers })
      setTask(response.data)
      setProgress(getProgress(response.data))
    } catch (err) {
      console.error('Failed to fetch task:', err)
      setError('Could not load this task.')
    }
  }

  const saveProgress = async () => {
    try {
      await axios.patch(`http://localhost:8080/api/v1/tasks/${id}/progress`, progress, {
        headers: { ...headers, 'Content-Type': 'application/json' }
      })
      fetchTask()
    } catch (err) {
      console.error('Failed to update progress:', err)
    }
  }

  const toggleStatus = async () => {
    const newStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED'
    try {
      await axios.patch(`http://localhost:8080/api/v1/tasks/${id}/status`, newStatus, {
        headers: { ...headers, 'Content-Type': 'application/json' }
      })
      fetchTask()
    } catch (err) {
      console.error('Failed to update status:', err)
    }
  }

  const deleteTask = async () => {
    try {
      await axios.delete(`http://localhost:8080/api/v1/tasks/${id}`, { headers })
      navigate('/tasks')
    } catch (err) {
      console.error('Failed to delete task:', err)
    }
  }

  if (error) {
    return (
      <div>
        <Link to="/tasks" className="back-link">← Back to tasks</Link>
        <div className="empty-state">{error}</div>
      </div>
    )
  }

  if (!task) return <div className="empty-state">Loading...</div>

  const display = getDisplayStatus(task)

  return (
    <div>
      <Link to="/tasks" className="back-link">← Back to tasks</Link>
      <div className="auth-card">
        <h2>{task.title}</h2>
        <p>{task.description || 'No description'}</p>

        <div className="detail-grid">
          <div>
            <span className="detail-label">Status</span>
            <span className={`badge badge-${display.css}`}>{display.label}</span>
          </div>
          <div>
            <span className="detail-label">Priority</span>
            <span className={`priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
          </div>
          <div>
            <span className="detail-label">Category</span>
            <span className="category-tag">{task.category || 'None'}</span>
          </div>
          <div>
            <span className="detail-label">Due date</span>
            <span>{task.dueDate || 'Not set'}</span>
          </div>
        </div>

        <div className="progress-section">
          <div className="progress-row">
            <span className="detail-label">Progress</span>
            <span className="progress-value">{progress}% completed</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="25"
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="progress-slider"
          />
          <button className="btn-small" onClick={saveProgress}>Save progress</button>
        </div>

        <div className="detail-actions">
          <button className="btn-small" onClick={toggleStatus}>
            {task.status === 'COMPLETED' ? 'Mark Pending' : 'Mark Complete'}
          </button>
          <button className="btn-small btn-delete" onClick={deleteTask}>Delete</button>
        </div>
      </div>
    </div>
  )
}

export default TaskDetail