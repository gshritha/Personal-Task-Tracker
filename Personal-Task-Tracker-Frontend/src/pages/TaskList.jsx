import { useState, useEffect, useRef } from 'react'
import axios from '../api'
import { useNavigate } from 'react-router-dom'
import { getProgress, getDisplayStatus } from '../taskUtils'

function TaskList() {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const token = localStorage.getItem('token')
  const notifiedIds = useRef(new Set())

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }

    fetchTasks()
  }, [])

  const checkReminders = (taskList) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    taskList.forEach((task) => {
      if (task.status === 'COMPLETED' || !task.dueDate) return
      if (notifiedIds.current.has(task.id)) return

      const due = new Date(task.dueDate)
      due.setHours(0, 0, 0, 0)

      if (due <= today) {
        const overdue = due < today
        new Notification('Task Reminder', {
          body: `"${task.title}" is ${overdue ? 'overdue' : 'due today'}`
        })
        notifiedIds.current.add(task.id)
      }
    })
  }

  const fetchTasks = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/v1/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setTasks(response.data)
      checkReminders(response.data)
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    }
  }

  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

  const isDueOrOverdue = (task) => {
    if (task.status === 'COMPLETED' || !task.dueDate) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const due = new Date(task.dueDate)
    due.setHours(0, 0, 0, 0)
    return due <= today
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">My Tasks</h2>
        <button className="btn-primary btn-add" onClick={() => navigate('/tasks/new')}>
          + Add task
        </button>
      </div>

      {tasks.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: '#a8acbd' }}>
              {completedCount} of {tasks.length} tasks completed
            </span>
            <span style={{ fontSize: '13px', color: '#a8acbd' }}>{progressPercent}%</span>
          </div>
          <div style={{ background: '#2a2d3a', borderRadius: '999px', height: '8px', overflow: 'hidden' }}>
            <div style={{
              background: '#5b7fff',
              height: '100%',
              borderRadius: '999px',
              width: `${progressPercent}%`,
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="empty-state">No tasks yet. Click "Add task" to create one.</div>
      ) : (
        tasks.map((task) => (
          <div
            className="task-card task-card-link"
            key={task.id}
            onClick={() => navigate(`/tasks/${task.id}`)}
            style={isDueOrOverdue(task) ? { borderColor: '#f87171' } : undefined}
          >
            <div className="task-info">
              <h3>{task.title}</h3>
              <div className="task-meta">
                <span className={`badge badge-${getDisplayStatus(task).css}`}>
                  {getDisplayStatus(task).label}
                </span>
                <span className={`priority-${task.priority.toLowerCase()}`}>
                  {task.priority} priority
                </span>
                {task.category && <span className="category-tag">{task.category}</span>}
                {task.dueDate && <span className="category-tag">Due {task.dueDate}</span>}
                            <div className="mini-track">
                <div className="mini-fill" style={{ width: `${getProgress(task)}%` }} />
              </div>
              </div>
            </div>
            <span className="task-open">View →</span>
          </div>
        ))
      )}
    </div>
  )
}

export default TaskList