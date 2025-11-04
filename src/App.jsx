import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react'
import TaskOverview from './components/TaskOverview'
import SubtasksView from './components/SubtasksView'
import { exportToJSON, importFromJSON, getFormatExample } from './utils/dataManager'
import { generateTaskId, generateSubtaskId } from './utils/idGenerator'
import { confirmDeleteTask } from './utils/confirmations'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useKeyboardShortcut } from './hooks/useKeyboardShortcut'
import { DownloadIcon, UploadIcon, CloseIcon } from './components/icons'
import './App.css'

const STORAGE_KEY = 'kanban-data'
const SCROLL_DELAY_MS = 100
const LOCAL_STORAGE_DEBOUNCE_MS = 300

const getDefaultData = () => ({
  tasks: []
})

let hasValidatedData = false

function App() {
  const [data, setData] = useLocalStorage(STORAGE_KEY, getDefaultData(), LOCAL_STORAGE_DEBOUNCE_MS)
  
  useEffect(() => {
    if (!hasValidatedData) {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (stored) {
          const parsed = JSON.parse(stored)
          if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) {
            console.warn('Invalid data structure found, resetting to default')
            setData(getDefaultData())
          }
        }
      } catch (error) {
        console.error('Failed to validate stored data:', error)
        setData(getDefaultData())
      }
      hasValidatedData = true
    }
  }, [])
  
  const [importDialog, setImportDialog] = useState({ show: false, importedData: null, importedCount: 0 })
  const [errorDialog, setErrorDialog] = useState({ show: false, title: '', message: '', formatExample: '' })

  const handleImportCancel = useCallback(() => {
    setImportDialog({ show: false, importedData: null, importedCount: 0 })
  }, [])

  const handleErrorDialogClose = useCallback(() => {
    setErrorDialog({ show: false, title: '', message: '', formatExample: '' })
  }, [])

  const handleEscape = useCallback(() => {
    if (importDialog.show) {
      handleImportCancel()
    } else if (errorDialog.show) {
      handleErrorDialogClose()
    }
  }, [importDialog.show, errorDialog.show, handleImportCancel, handleErrorDialogClose])

  useKeyboardShortcut('Escape', handleEscape, { enabled: importDialog.show || errorDialog.show })

  const updateTaskStatus = useCallback((taskId) => {
    setData(prevData => {
      if (!prevData?.tasks) return prevData
      const taskIndex = prevData.tasks.findIndex(t => t.id === taskId)
      if (taskIndex === -1) return prevData

      const task = prevData.tasks[taskIndex]
      const subtasks = task.subtasks || []
      if (!subtasks.length) {
        return prevData
      }

      const todoCount = subtasks.filter(s => s.status === 'todo').length
      const inProgressCount = subtasks.filter(s => s.status === 'inprogress').length
      const doneCount = subtasks.filter(s => s.status === 'done').length

      let newStatus = 'todo'
      if (doneCount === subtasks.length) {
        newStatus = 'done'
      } else if (inProgressCount > 0 || doneCount > 0) {
        newStatus = 'inprogress'
      }

      const updatedTasks = [...prevData.tasks]
      updatedTasks[taskIndex] = {
        ...task,
        status: newStatus
      }

      return {
        ...prevData,
        tasks: updatedTasks
      }
    })
  }, [])

  const handleSubtaskMove = useCallback((subtaskId, newStatus, taskId) => {
    setData(prevData => {
      if (!prevData?.tasks) return prevData
      const taskIndex = prevData.tasks.findIndex(t => t.id === taskId)
      if (taskIndex === -1) return prevData

      const task = prevData.tasks[taskIndex]
      if (!task?.subtasks) return prevData
      const subtaskIndex = task.subtasks.findIndex(s => s.id === subtaskId)
      if (subtaskIndex === -1) return prevData

      const updatedTasks = [...prevData.tasks]
      const updatedSubtasks = [...task.subtasks]
      updatedSubtasks[subtaskIndex] = {
        ...updatedSubtasks[subtaskIndex],
        status: newStatus
      }
      updatedTasks[taskIndex] = {
        ...task,
        subtasks: updatedSubtasks
      }

      return {
        ...prevData,
        tasks: updatedTasks
      }
    })
    requestAnimationFrame(() => {
      updateTaskStatus(taskId)
    })
  }, [updateTaskStatus])

  const handleAddTask = useCallback((title, priority) => {
    const newTask = {
      id: generateTaskId(),
      title,
      status: 'todo',
      priority: priority || 'p2',
      subtasks: []
    }
    setData(prevData => ({
      ...prevData,
      tasks: [...(prevData?.tasks || []), newTask]
    }))
  }, [])

  const handleUpdateTask = useCallback((taskId, updates) => {
    setData(prevData => {
      if (!prevData?.tasks) return prevData
      const taskIndex = prevData.tasks.findIndex(t => t.id === taskId)
      if (taskIndex === -1) return prevData

      const updatedTasks = [...prevData.tasks]
      updatedTasks[taskIndex] = {
        ...updatedTasks[taskIndex],
        ...updates
      }

      return {
        ...prevData,
        tasks: updatedTasks
      }
    })
  }, [])

  const handleAddSubtask = useCallback((taskId, title, description = '') => {
    setData(prevData => {
      if (!prevData?.tasks) return prevData
      const taskIndex = prevData.tasks.findIndex(t => t.id === taskId)
      if (taskIndex === -1) return prevData

      const task = prevData.tasks[taskIndex]
      if (!task) return prevData

      const newSubtask = {
        id: generateSubtaskId(taskId),
        title,
        status: 'todo',
        description: description || ''
      }

      const updatedTasks = [...prevData.tasks]
      updatedTasks[taskIndex] = {
        ...task,
        subtasks: [...(task.subtasks || []), newSubtask]
      }

      return {
        ...prevData,
        tasks: updatedTasks
      }
    })
    updateTaskStatus(taskId)
  }, [updateTaskStatus])

  const handleUpdateSubtask = useCallback((taskId, subtaskId, updates) => {
    setData(prevData => {
      if (!prevData?.tasks) return prevData
      const taskIndex = prevData.tasks.findIndex(t => t.id === taskId)
      if (taskIndex === -1) return prevData

      const task = prevData.tasks[taskIndex]
      if (!task?.subtasks) return prevData
      const subtaskIndex = task.subtasks.findIndex(s => s.id === subtaskId)
      if (subtaskIndex === -1) return prevData

      const updatedTasks = [...prevData.tasks]
      const updatedSubtasks = [...task.subtasks]
      updatedSubtasks[subtaskIndex] = {
        ...updatedSubtasks[subtaskIndex],
        ...updates
      }
      updatedTasks[taskIndex] = {
        ...task,
        subtasks: updatedSubtasks
      }

      return {
        ...prevData,
        tasks: updatedTasks
      }
    })
  }, [])

  const handleDeleteSubtask = useCallback((taskId, subtaskId) => {
    setData(prevData => {
      if (!prevData?.tasks) return prevData
      const taskIndex = prevData.tasks.findIndex(t => t.id === taskId)
      if (taskIndex === -1) return prevData

      const task = prevData.tasks[taskIndex]
      if (!task?.subtasks) return prevData
      
      const updatedTasks = [...prevData.tasks]
      const updatedSubtasks = task.subtasks.filter(s => s.id !== subtaskId)
      updatedTasks[taskIndex] = {
        ...task,
        subtasks: updatedSubtasks
      }

      return {
        ...prevData,
        tasks: updatedTasks
      }
    })
    updateTaskStatus(taskId)
  }, [updateTaskStatus])

  const [selectedTaskId, setSelectedTaskId] = useState(null)

  const handleDeleteTask = useCallback((taskId) => {
    const task = data?.tasks?.find(t => t.id === taskId)
    if (!task) return
    
    if (!confirmDeleteTask(task.title, task.subtasks?.length || 0)) {
      return
    }
    
    setData(prevData => {
      if (!prevData?.tasks) return prevData
      const updatedTasks = prevData.tasks.filter(t => t.id !== taskId)
      return {
        ...prevData,
        tasks: updatedTasks
      }
    })
    if (selectedTaskId === taskId) {
      setSelectedTaskId(null)
    }
  }, [selectedTaskId, data])
  const subtasksContainerRef = useRef(null)
  const taskOverviewRef = useRef(null)

  const selectedTask = useMemo(() => {
    if (!data || !data.tasks) return null
    return data.tasks.find(t => t.id === selectedTaskId) || null
  }, [data, selectedTaskId])

  const handleSelectTask = useCallback((task) => {
    setSelectedTaskId(task.id)
    setTimeout(() => {
      if (subtasksContainerRef.current) {
        subtasksContainerRef.current.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        })
      }
    }, SCROLL_DELAY_MS)
  }, [])

  const handleCloseSubtasks = useCallback(() => {
    setSelectedTaskId(null)
    setTimeout(() => {
      if (taskOverviewRef.current) {
        taskOverviewRef.current.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        })
      }
    }, SCROLL_DELAY_MS)
  }, [])

  const handleExportToJSON = () => {
    try {
      exportToJSON(data)
    } catch (error) {
      alert('Failed to export data: ' + error.message)
    }
  }

  const handleImportFromJSON = async () => {
    try {
      const importedData = await importFromJSON()
      const importedTaskCount = importedData.tasks?.length || 0
      
      if (importedTaskCount === 0) {
        alert('The imported file contains no tasks.\n\nPlease ensure your JSON file has at least one task in the "tasks" array.')
        return
      }
      
      const hasExistingData = data?.tasks && data.tasks.length > 0
      
      if (!hasExistingData) {
        setData(importedData)
        alert(`Data imported successfully! ${importedTaskCount} task(s) loaded.`)
        return
      }
      
      setImportDialog({
        show: true,
        importedData,
        importedCount: importedTaskCount
      })
    } catch (error) {
      const errorMessage = error.message || 'Unknown error occurred'
      let title = ''
      let message = ''
      let showFormat = false
      
      if (errorMessage === 'JSON_SYNTAX_ERROR') {
        title = 'Invalid JSON Syntax'
        message = 'The file you selected is not valid JSON.'
        showFormat = true
      } else if (errorMessage === 'FILE_READ_ERROR') {
        title = 'Failed to Read File'
        message = 'Could not read the selected file. The file may be corrupted, in use, or inaccessible.'
        showFormat = false
      } else if (errorMessage === 'NO_FILE_SELECTED') {
        title = 'No File Selected'
        message = 'Please select a JSON file to import.'
        showFormat = false
      } else if (errorMessage === 'INVALID_FORMAT') {
        title = 'Invalid File Format'
        message = 'Your JSON file does not match the required structure.'
        showFormat = true
      } else if (errorMessage === 'VALIDATION_ERROR') {
        title = 'Data Validation Failed'
        message = 'Your JSON file has structural errors that need to be fixed.'
        showFormat = true
      } else {
        title = 'Import Failed'
        message = errorMessage
        showFormat = false
      }
      
      setErrorDialog({
        show: true,
        title,
        message,
        formatExample: showFormat ? getFormatExample() : ''
      })
    }
  }

  const handleImportReplace = () => {
    const { importedData, importedCount } = importDialog
    setData(importedData)
    alert(`Data imported successfully! ${importedCount} task(s) loaded.`)
    setImportDialog({ show: false, importedData: null, importedCount: 0 })
  }

  const handleImportMerge = () => {
    const { importedData, importedCount } = importDialog
    
      setData(prevData => {
        const existingTasks = prevData?.tasks || []
        const importedTasks = importedData?.tasks || []
      
      const mergedTasks = [...existingTasks]
      
      importedTasks.forEach(importedTask => {
        const existingTaskIndex = mergedTasks.findIndex(t => t.id === importedTask.id)
        if (existingTaskIndex !== -1) {
          const newTaskId = generateTaskId()
          
          importedTask.id = newTaskId
          
          importedTask.subtasks = (importedTask.subtasks || []).map((subtask) => ({
            ...subtask,
            id: generateSubtaskId(newTaskId)
          }))
        }
        mergedTasks.push(importedTask)
      })
      
      return {
        ...prevData,
        tasks: mergedTasks
      }
    })
    alert(`Successfully added ${importedCount} task(s) to your existing ${data?.tasks?.length || 0} task(s)!`)
    setImportDialog({ show: false, importedData: null, importedCount: 0 })
  }

  return (
    <div className="app">
      <div className="app-header">
        <h1>Personal Kanban Board</h1>
        <div className="data-actions">
            <button 
            className="export-btn"
            onClick={handleExportToJSON}
            title="Export current data to JSON file (download)"
            aria-label="Export current data to JSON file"
            >
              <DownloadIcon size={16} style={{ marginRight: '6px' }} />
              Export JSON
            </button>
          <button 
            className="import-btn"
            onClick={handleImportFromJSON}
            title="Import data from JSON file"
            aria-label="Import data from JSON file"
            >
              <UploadIcon size={16} style={{ marginRight: '6px' }} />
              Import JSON
            </button>
        </div>
      </div>
      
      <div ref={taskOverviewRef} className="task-overview-container">
        <TaskOverview
          tasks={data?.tasks || []}
          onSelectTask={handleSelectTask}
          onAddTask={handleAddTask}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          selectedTaskId={selectedTaskId}
        />
      </div>

      {selectedTask && (
        <div ref={subtasksContainerRef} className="subtasks-container">
          <SubtasksView
            task={selectedTask}
            onSubtaskMove={handleSubtaskMove}
            onAddSubtask={handleAddSubtask}
            onUpdateSubtask={handleUpdateSubtask}
            onDeleteSubtask={handleDeleteSubtask}
            onClose={handleCloseSubtasks}
          />
        </div>
      )}

      {!selectedTask && (
        <div className="no-selection">
          <p>Select a task from above to view and manage its subtasks</p>
        </div>
      )}

      {importDialog.show && (
        <div 
          className="import-dialog-overlay" 
          onClick={handleImportCancel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-dialog-title"
        >
          <div className="import-dialog" onClick={(e) => e.stopPropagation()}>
            <h3 id="import-dialog-title">Import Options</h3>
            <div className="import-dialog-content">
              <p>
                You are importing <strong>{importDialog.importedCount}</strong> task(s).
              </p>
              <p>
                You currently have <strong>{data?.tasks?.length || 0}</strong> task(s).
              </p>
              <p className="import-dialog-question">
                How would you like to proceed?
              </p>
            </div>
            <div className="import-dialog-buttons">
              <button 
                className="import-replace-btn"
                onClick={handleImportReplace}
              >
                Replace
              </button>
              <button 
                className="import-merge-btn"
                onClick={handleImportMerge}
              >
                Merge
              </button>
              <button 
                className="import-cancel-btn"
                onClick={handleImportCancel}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {errorDialog.show && (
        <div 
          className="error-dialog-overlay" 
          onClick={handleErrorDialogClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="error-dialog-title"
        >
          <div className="error-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="error-dialog-header">
              <h3 id="error-dialog-title">{errorDialog.title}</h3>
              <button 
                className="error-dialog-close"
                onClick={handleErrorDialogClose}
                type="button"
                title="Close (Esc)"
                aria-label="Close dialog"
              >
                <CloseIcon size={20} />
              </button>
            </div>
            <div className="error-dialog-content">
              <p className="error-message">{errorDialog.message}</p>
              {errorDialog.formatExample && (
                <div className="error-format-example">
                  <pre className="json-format">{errorDialog.formatExample}</pre>
                </div>
              )}
            </div>
            <div className="error-dialog-buttons">
              <button 
                className="error-ok-btn"
                onClick={handleErrorDialogClose}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App