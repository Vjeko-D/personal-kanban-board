let counter = 0

export const generateTaskId = () => {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substring(2, 9)
  counter++
  return `task-${timestamp}-${counter}-${randomStr}`
}

export const generateSubtaskId = (taskId) => {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substring(2, 9)
  counter++
  return `sub-${taskId}-${timestamp}-${counter}-${randomStr}`
}

