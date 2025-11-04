import React, { useState, memo, useMemo } from 'react'
import { PRIORITIES, PRIORITY_LIST } from '../constants'
import { COLUMNS, STATUS_ORDER } from '../constants'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { PlusIcon, EditIcon, ChevronDownIcon } from './icons'
import './TaskOverview.css'

function TaskOverview({ tasks, onSelectTask, onAddTask, onUpdateTask, onDeleteTask, selectedTaskId }) {
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState('p2')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [editingPriority, setEditingPriority] = useState('')
  const [isSelectingPriority, setIsSelectingPriority] = useState(false)
  const [expandedTasks, setExpandedTasks] = useLocalStorage('kanban-expanded-tasks', {})

  const toggleTaskExpanded = (taskId, e) => {
    e.stopPropagation()
    setExpandedTasks(prev => ({
      ...prev,
      [taskId]: !prev[taskId]
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (newTaskTitle.trim()) {
      onAddTask(newTaskTitle.trim(), newTaskPriority)
      setNewTaskTitle('')
      setNewTaskPriority('p2')
      setShowAddForm(false)
    }
  }

  const handleTaskClick = (e, task) => {
    if (e.target.closest('.task-edit-input') || 
        e.target.closest('.task-edit-btn') ||
        e.target.closest('.task-delete-btn') ||
        e.target.closest('.priority-select') ||
        e.target.closest('select') ||
        e.target.closest('.edit-actions') ||
        e.target.closest('.subtasks-toggle-btn') ||
        e.target.closest('.subtasks-list-preview')) {
      return
    }
    if (editingTaskId === task.id) {
      return
    }
    onSelectTask(task)
  }

  const handleDeleteTask = (e, taskId) => {
    e.stopPropagation()
    onDeleteTask(taskId)
  }

  const handleEditTask = (e, task) => {
    e.stopPropagation()
    setEditingTaskId(task.id)
    setEditingTitle(task.title)
    setEditingPriority(task.priority || 'p2')
  }

  const handleSaveEdit = (taskId) => {
    if (editingTitle.trim()) {
      onUpdateTask(taskId, {
        title: editingTitle.trim(),
        priority: editingPriority
      })
    }
    setEditingTaskId(null)
    setEditingTitle('')
    setEditingPriority('')
    setIsSelectingPriority(false)
  }

  const handleCancelEdit = () => {
    setEditingTaskId(null)
    setEditingTitle('')
    setEditingPriority('')
    setIsSelectingPriority(false)
  }

  const tasksByStatus = useMemo(() => {
    const getPriorityOrder = (priorityId) => {
      const priority = PRIORITY_LIST.find(p => p.id === priorityId) || PRIORITIES.P2
      return priority.order
    }
    
    return COLUMNS.reduce((acc, column) => {
      const filtered = tasks.filter(task => task.status === column.id)
      const sorted = [...filtered].sort((a, b) => {
        const priorityA = getPriorityOrder(a.priority || 'p2')
        const priorityB = getPriorityOrder(b.priority || 'p2')
        return priorityA - priorityB
      })
      acc[column.id] = sorted
      return acc
    }, {})
  }, [tasks])

  const getTasksByStatus = (status) => {
    return tasksByStatus[status] || []
  }

  const taskProgressMap = useMemo(() => {
    const progressMap = {}
    tasks.forEach(task => {
      if (task.subtasks.length === 0) {
        progressMap[task.id] = 0
      } else {
        const doneCount = task.subtasks.filter(s => s.status === 'done').length
        progressMap[task.id] = Math.round((doneCount / task.subtasks.length) * 100)
      }
    })
    return progressMap
  }, [tasks])

  const calculateProgress = (task) => {
    return taskProgressMap[task.id] ?? 0
  }

  const priorityInfoMap = useMemo(() => {
    const infoMap = {}
    tasks.forEach(task => {
      const priorityId = task.priority || 'p2'
      if (!infoMap[priorityId]) {
        infoMap[priorityId] = PRIORITY_LIST.find(p => p.id === priorityId) || PRIORITIES.P2
      }
    })
    return infoMap
  }, [tasks])

  const getPriorityInfo = (priorityId) => {
    return priorityInfoMap[priorityId] || PRIORITIES.P2
  }

  return (
    <div className="task-overview">
      <div className="task-overview-header">
        <h2>Task Overview</h2>
        <button 
          className="add-task-btn-icon"
          onClick={() => setShowAddForm(!showAddForm)}
          type="button"
          aria-label="Add new task"
          title="Add new task"
        >
          <PlusIcon size={24} />
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="add-task-form">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Enter task title..."
            autoFocus
            className="task-edit-input"
          />
          <select
            value={newTaskPriority}
            onChange={(e) => setNewTaskPriority(e.target.value)}
            className="priority-select task-edit-input"
          >
            {PRIORITY_LIST.map(priority => (
              <option key={priority.id} value={priority.id}>
                {priority.label}
              </option>
            ))}
          </select>
          <div className="form-buttons">
            <button type="submit">Add</button>
            <button type="button" onClick={() => {
              setShowAddForm(false)
              setNewTaskTitle('')
              setNewTaskPriority('p2')
            }}>Cancel</button>
          </div>
        </form>
      )}

      <div className="task-overview-columns">
        {COLUMNS.map(column => {
          const tasksInColumn = getTasksByStatus(column.id)
          
          return (
            <div key={column.id} className="task-column">
              <div className="column-header-container">
                <div className="column-header-left">
                  <div className={`column-dot ${column.dotColor}`}></div>
                  <h3 className="column-header">
                    {column.title} <span className="column-header-count">({tasksInColumn.length})</span>
                  </h3>
                </div>
              </div>
              
              <div className="task-list">
                {tasksInColumn.map(task => {
                  const taskProgress = calculateProgress(task)
                  const priorityInfo = getPriorityInfo(task.priority || 'p2')
                  const isEditing = editingTaskId === task.id
                  
                  const isSelected = selectedTaskId === task.id
                  const isExpanded = expandedTasks[task.id] || false
                  
                  return (
                    <div
                      key={task.id}
                      className={`task-card ${isSelected ? 'selected' : ''}`}
                      onClick={(e) => handleTaskClick(e, task)}
                    >
                      <div className="task-card-content">
                        {isEditing ? (
                          <>
                            <select
                              value={editingPriority}
                              onChange={(e) => setEditingPriority(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              onMouseDown={(e) => {
                                e.stopPropagation()
                                setIsSelectingPriority(true)
                              }}
                              onFocus={(e) => {
                                e.stopPropagation()
                                setIsSelectingPriority(true)
                              }}
                              onBlur={() => {
                                setTimeout(() => {
                                  setIsSelectingPriority(false)
                                }, 150)
                              }}
                              className="priority-select task-edit-input"
                            >
                              {PRIORITY_LIST.map(priority => (
                                <option key={priority.id} value={priority.id}>
                                  {priority.label}
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              onMouseDown={(e) => e.stopPropagation()}
                              onFocus={(e) => e.stopPropagation()}
                              onBlur={(e) => {
                                if (isSelectingPriority || 
                                    e.relatedTarget?.closest('.priority-select') ||
                                    e.relatedTarget?.closest('.edit-actions') ||
                                    e.relatedTarget?.closest('select')) {
                                  return
                                }
                                setTimeout(() => {
                                  if (!document.activeElement.closest('.edit-actions') &&
                                      !document.activeElement.closest('.priority-select') &&
                                      !document.activeElement.closest('select')) {
                                    handleSaveEdit(task.id)
                                  }
                                }, 200)
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleSaveEdit(task.id)
                                } else if (e.key === 'Escape') {
                                  handleCancelEdit()
                                }
                              }}
                              autoFocus
                              className="task-edit-input"
                              style={{ marginTop: '12px' }}
                            />
                            <div className="edit-actions">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleSaveEdit(task.id)
                                }}
                                className="save-btn"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleCancelEdit()
                                }}
                                className="cancel-btn"
                              >
                                Cancel
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="task-card-header">
                              <div
                                className="task-badge"
                                style={{
                                  backgroundColor: priorityInfo.bgColor,
                                  color: priorityInfo.textColor
                                }}
                              >
                                {priorityInfo.label}
                              </div>
                              <div className="task-card-actions">
                                <button
                                  className="task-delete-btn"
                                  onClick={(e) => handleDeleteTask(e, task.id)}
                                  type="button"
                                  title="Delete task"
                                >
                                  Delete
                                </button>
                                <button
                                  className="task-edit-btn"
                                  onClick={(e) => handleEditTask(e, task)}
                                  type="button"
                                  title="Edit task"
                                >
                                  <EditIcon />
                                </button>
                              </div>
                            </div>
                            
                            <h4 className="task-title">
                              {task.title}
                            </h4>
                            
                            <div className="task-progress-container">
                              <div className="task-progress-header">
                                <span className="task-progress-label">Progress</span>
                                <span className="task-progress-value">
                                  {task.status === 'done' ? 'Done' : `${taskProgress}%`}
                                </span>
                              </div>
                              <div className="progress-bar-container">
                                <div className="progress-bar-bg"></div>
                                <div 
                                  className={`progress-bar-fill ${task.status}`}
                                  style={{ width: `${taskProgress}%` }}
                                ></div>
                              </div>
                            </div>
                            
                            {task.subtasks.length > 0 && (
                              <div className="task-meta-with-subtasks">
                                <div className="task-meta-row">
                                  <div className="task-meta-left"></div>
                                  <div className="task-meta-right">
                                    <button
                                      type="button"
                                      className="task-meta-icon subtasks-toggle-btn"
                                      onClick={(e) => toggleTaskExpanded(task.id, e)}
                                    >
                                      <span>{task.subtasks.length}</span>
                                      <ChevronDownIcon 
                                        className={`subtasks-toggle-icon ${isExpanded ? 'expanded' : ''}`}
                                      />
                                    </button>
                                  </div>
                                </div>
                                {isExpanded && (
                                  <div className="subtasks-list-preview">
                                    {(() => {
                                      const sortedSubtasks = [...task.subtasks].sort((a, b) => {
                                        const getStatusOrder = (status) => STATUS_ORDER[status] ?? 3
                                        const aOrder = getStatusOrder(a.status)
                                        const bOrder = getStatusOrder(b.status)
                                        return aOrder - bOrder
                                      })
                                      
                                      return sortedSubtasks.map((subtask, index) => (
                                        <div key={subtask.id || index} className="subtask-preview-item">
                                          <div className={`subtask-preview-status ${subtask.status || 'todo'}`}></div>
                                          <span className="subtask-preview-title">{subtask.title}</span>
                                        </div>
                                      ))
                                    })()}
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
                {tasksInColumn.length === 0 && (
                  <div className="empty-column">No tasks</div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default memo(TaskOverview)