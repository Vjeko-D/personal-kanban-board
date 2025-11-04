export const confirmDelete = (itemName, itemType = 'item', additionalInfo = '') => {
  const baseMessage = `Are you sure you want to delete the ${itemType} "${itemName}"?`
  const infoMessage = additionalInfo ? `\n\n${additionalInfo}` : ''
  const warningMessage = '\n\nThis action cannot be undone.'
  const fullMessage = `${baseMessage}${infoMessage}${warningMessage}`
  
  return window.confirm(fullMessage)
}

export const confirmDeleteTask = (taskTitle, subtaskCount = 0) => {
  const additionalInfo = subtaskCount > 0 
    ? `This will also delete all ${subtaskCount} subtask(s) associated with it.`
    : ''
  return confirmDelete(taskTitle, 'task', additionalInfo)
}

export const confirmDeleteSubtask = (subtaskTitle) => {
  return confirmDelete(subtaskTitle, 'subtask')
}