export const getProgress = (task) => {
  if (task.status === 'COMPLETED') return 100
  return task.progress ?? 0
}

export const getDisplayStatus = (task) => {
  if (task.status === 'COMPLETED') return { label: 'Completed', css: 'completed' }

  if (task.dueDate) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const due = new Date(task.dueDate)
    due.setHours(0, 0, 0, 0)
    if (due < today) return { label: 'Not Completed', css: 'not-completed' }
  }

  if (task.status === 'IN_PROGRESS') return { label: 'In Progress', css: 'in-progress' }
  return { label: 'Started', css: 'started' }
}