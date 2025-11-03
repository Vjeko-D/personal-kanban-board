import { VALID_STATUSES, VALID_PRIORITIES } from '../constants'

const STORAGE_KEY = 'kanban-data'
const JSON_FILENAME = 'kanban-data.json'

export const exportToJSON = (data) => {
  const jsonString = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonString], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = JSON_FILENAME
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const validateTask = (task, index) => {
  const errors = []
  
  if (!task.id || typeof task.id !== 'string') {
    errors.push(`Task ${index + 1}: Missing or invalid 'id' property (must be a string)`)
  }
  
  if (!task.title || typeof task.title !== 'string') {
    errors.push(`Task ${index + 1}: Missing or invalid 'title' property (must be a string)`)
  }
  
  if (!task.status || !VALID_STATUSES.includes(task.status)) {
    errors.push(`Task ${index + 1}: Missing or invalid 'status' property (must be one of: ${VALID_STATUSES.join(', ')})`)
  }
  
  if (!task.priority || !VALID_PRIORITIES.includes(task.priority)) {
    errors.push(`Task ${index + 1}: Missing or invalid 'priority' property (must be one of: ${VALID_PRIORITIES.join(', ')})`)
  }
  
  if (!Array.isArray(task.subtasks)) {
    errors.push(`Task ${index + 1}: Missing or invalid 'subtasks' property (must be an array)`)
  } else {
    task.subtasks.forEach((subtask, subIndex) => {
      if (!subtask || typeof subtask !== 'object') {
        errors.push(`Task ${index + 1}, Subtask ${subIndex + 1}: Invalid subtask (must be an object)`)
        return
      }
      if (!subtask.id || typeof subtask.id !== 'string') {
        errors.push(`Task ${index + 1}, Subtask ${subIndex + 1}: Missing or invalid 'id' property (must be a string)`)
      }
      if (!subtask.title || typeof subtask.title !== 'string') {
        errors.push(`Task ${index + 1}, Subtask ${subIndex + 1}: Missing or invalid 'title' property (must be a string)`)
      }
      if (!subtask.status || !VALID_STATUSES.includes(subtask.status)) {
        errors.push(`Task ${index + 1}, Subtask ${subIndex + 1}: Missing or invalid 'status' property (must be one of: ${VALID_STATUSES.join(', ')})`)
      }
      if (subtask.description !== undefined && typeof subtask.description !== 'string') {
        errors.push(`Task ${index + 1}, Subtask ${subIndex + 1}: 'description' property must be a string`)
      }
    })
  }
  
  return errors
}

export const getFormatExample = () => {
  return `\n\nExpected format:\n` +
    `{\n` +
    `  "tasks": [\n` +
    `    {\n` +
    `      "id": "task-1",\n` +
    `      "title": "Task Name",\n` +
    `      "status": "todo",\n` +
    `      "priority": "p2",\n` +
    `      "subtasks": [\n` +
    `        {\n` +
    `          "id": "sub-1-1",\n` +
    `          "title": "Subtask Name",\n` +
    `          "status": "todo",\n` +
    `          "description": ""\n` +
    `        }\n` +
    `      ]\n` +
    `    }\n` +
    `  ]\n` +
    `}\n\n` +
    `Legend:\n` +
    `• tasks: array (required) - List of tasks\n` +
    `  - id: string (required) - Unique task identifier\n` +
    `  - title: string (required) - Task name\n` +
    `  - status: string (required) - "todo", "inprogress", or "done"\n` +
    `  - priority: string (required) - "p0", "p1", "p2", "p3", "p4", or "p5"\n` +
    `  - subtasks: array (required) - List of subtasks\n` +
    `    • id: string (required) - Unique subtask identifier\n` +
    `    • title: string (required) - Subtask name\n` +
    `    • status: string (required) - "todo", "inprogress", or "done"\n` +
    `    • description: string (optional) - Subtask description (defaults to empty string)`
}

export const importFromJSON = () => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (!file) {
        reject(new Error('NO_FILE_SELECTED'))
        return
      }
      
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const jsonData = JSON.parse(event.target.result)
          
          if (!jsonData || typeof jsonData !== 'object') {
            reject(new Error('INVALID_FORMAT'))
            return
          }
          
          if (!jsonData.hasOwnProperty('tasks')) {
            reject(new Error('INVALID_FORMAT'))
            return
          }
          
          if (!Array.isArray(jsonData.tasks)) {
            reject(new Error('INVALID_FORMAT'))
            return
          }
          
          jsonData.tasks = jsonData.tasks.filter(task => task != null)
          
          jsonData.tasks.forEach((task) => {
            if (Array.isArray(task.subtasks)) {
              task.subtasks = task.subtasks.filter(subtask => subtask != null)
            }
          })
          
          const validationErrors = []
          jsonData.tasks.forEach((task, index) => {
            const taskErrors = validateTask(task, index)
            validationErrors.push(...taskErrors)
          })
          
          if (validationErrors.length > 0) {
            reject(new Error('VALIDATION_ERROR'))
            return
          }
          
          resolve(jsonData)
        } catch (error) {
          if (error instanceof SyntaxError) {
            reject(new Error('JSON_SYNTAX_ERROR'))
          } else {
            reject(new Error(`Failed to parse JSON file: ${error.message}`))
          }
        }
      }
      
      reader.onerror = () => {
        reject(new Error('FILE_READ_ERROR'))
      }
      
      reader.readAsText(file)
    }
    
    input.click()
  })
}


