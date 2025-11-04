import React, { useState, memo, useMemo } from 'react'
import { useDrag, useDrop } from 'react-dnd'
import { COLUMNS } from '../constants'
import { confirmDeleteSubtask } from '../utils/confirmations'
import { PlusIcon } from './icons'
import './SubtasksView.css'

function SubtaskCard({ subtask, taskId, onMove, onUpdate, onDelete }) {
  const [{ isDragging }, drag] = useDrag({
    type: 'subtask',
    item: { id: subtask.id, taskId, currentStatus: subtask.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  })

  const [isEditing, setIsEditing] = useState(false)
  const [editingTitle, setEditingTitle] = useState(subtask.title)
  const [editingDescription, setEditingDescription] = useState(subtask.description || '')

  const handleClick = (e) => {
    if (e.target.closest('.subtask-edit-input') || e.target.closest('.subtask-delete-btn')) {
      return
    }
    if (!isEditing) {
      setIsEditing(true)
    }
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    
    if (!confirmDeleteSubtask(subtask.title)) {
      return
    }
    
    onDelete(taskId, subtask.id)
  }

  const handleSave = () => {
    if (editingTitle.trim()) {
      onUpdate(taskId, subtask.id, {
        title: editingTitle.trim(),
        description: editingDescription
      })
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditingTitle(subtask.title)
    setEditingDescription(subtask.description || '')
    setIsEditing(false)
  }

  return (
    <div
      ref={drag}
      className={`subtask-card ${isDragging ? 'dragging' : ''}`}
      onClick={handleClick}
    >
      {isEditing ? (
        <div className="subtask-edit-mode">
          <input
            type="text"
            value={editingTitle}
            onChange={(e) => setEditingTitle(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSave()
              } else if (e.key === 'Escape') {
                handleCancel()
              }
            }}
            autoFocus
            className="subtask-edit-input"
            placeholder="Subtask title..."
          />
          <textarea
            value={editingDescription}
            onChange={(e) => setEditingDescription(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                handleCancel()
              }
            }}
            className="subtask-edit-input subtask-description-input"
            placeholder="Add description..."
            rows="2"
          />
          <div className="edit-actions">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleSave()
              }}
              className="save-btn"
            >
              Save
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleCancel()
              }}
              className="cancel-btn"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="subtask-card-header">
            <div className="subtask-title">{subtask.title}</div>
            <button
              type="button"
              className="subtask-delete-btn"
              onClick={handleDelete}
              title="Delete subtask"
            >
              Delete
            </button>
          </div>
          {subtask.description && (
            <div className="subtask-description">{subtask.description}</div>
          )}
          {!subtask.description && (
            <div className="subtask-description-placeholder">Click to add description...</div>
          )}
        </>
      )}
    </div>
  )
}

function SubtaskColumn({ status, subtasks, taskId, onDrop, onUpdate, onDelete }) {
  const [{ isOver }, drop] = useDrop({
    accept: 'subtask',
    drop: (item) => {
      if (item.taskId === taskId && item.currentStatus !== status) {
        onDrop(item.id, status)
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  })

  const filteredSubtasks = useMemo(() => {
    return subtasks.filter(s => s.status === status)
  }, [subtasks, status])

  const column = COLUMNS.find(c => c.id === status)

  return (
    <div
      ref={drop}
      className={`subtask-column ${isOver ? 'drop-over' : ''}`}
    >
      <div className="column-header-container">
        <div className="column-header-left">
          <div className={`column-dot ${column.dotColor}`}></div>
          <h3 className="column-header">
            {column.title} <span className="column-header-count">({filteredSubtasks.length})</span>
          </h3>
        </div>
      </div>
      
      <div className="subtask-list">
        {filteredSubtasks.map(subtask => (
          <SubtaskCard
            key={subtask.id}
            subtask={subtask}
            taskId={taskId}
            onMove={onDrop}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        ))}
        {filteredSubtasks.length === 0 && (
          <div className="empty-column">No subtasks</div>
        )}
      </div>
    </div>
  )
}

function SubtasksView({ task, onSubtaskMove, onAddSubtask, onUpdateSubtask, onDeleteSubtask, onClose }) {
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('')
  const [newSubtaskDescription, setNewSubtaskDescription] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

  const completionPercentage = useMemo(() => {
    if (task.subtasks.length === 0) return 0
    const doneCount = task.subtasks.filter(s => s.status === 'done').length
    return Math.round((doneCount / task.subtasks.length) * 100)
  }, [task.subtasks])

  const handleDrop = (subtaskId, newStatus) => {
    onSubtaskMove(subtaskId, newStatus, task.id)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (newSubtaskTitle.trim()) {
      onAddSubtask(task.id, newSubtaskTitle.trim(), newSubtaskDescription.trim())
      setNewSubtaskTitle('')
      setNewSubtaskDescription('')
      setShowAddForm(false)
    }
  }

  return (
    <div className="subtasks-view">
      <div className="subtasks-header">
        <div className="subtasks-header-left">
          <h2>Subtasks: {task.title}</h2>
          <div className="completion-label">
            {completionPercentage}% Complete
          </div>
        </div>
        <div className="header-actions">
          <button 
            className="add-subtask-btn-icon"
            onClick={() => setShowAddForm(!showAddForm)}
            type="button"
          >
            <PlusIcon size={24} />
          </button>
          <button 
            className="close-btn-icon"
            onClick={onClose}
            type="button"
          >
            <PlusIcon size={24} color="#ef4444" />
          </button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="add-subtask-form">
          <input
            type="text"
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            placeholder="Enter subtask title..."
            autoFocus
          />
          <textarea
            value={newSubtaskDescription}
            onChange={(e) => setNewSubtaskDescription(e.target.value)}
            placeholder="Enter description (optional)..."
            rows="3"
          />
          <div className="form-buttons">
            <button type="submit">Add</button>
            <button type="button" onClick={() => {
              setShowAddForm(false)
              setNewSubtaskTitle('')
              setNewSubtaskDescription('')
            }}>Cancel</button>
          </div>
        </form>
      )}

      <div className="subtasks-columns">
        {COLUMNS.map(column => (
          <SubtaskColumn
            key={column.id}
            status={column.id}
            subtasks={task.subtasks}
            taskId={task.id}
            onDrop={handleDrop}
            onUpdate={onUpdateSubtask}
            onDelete={onDeleteSubtask}
          />
        ))}
      </div>
    </div>
  )
}

export default memo(SubtasksView)