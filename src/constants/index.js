export const COLUMNS = [
  { id: 'todo', title: 'To Do', dotColor: 'todo' },
  { id: 'inprogress', title: 'In Progress', dotColor: 'inprogress' },
  { id: 'done', title: 'Done', dotColor: 'done' }
]

export const VALID_STATUSES = ['todo', 'inprogress', 'done']

export const VALID_PRIORITIES = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5']

export const STATUS_ORDER = {
  'todo': 0,
  'inprogress': 1,
  'in_progress': 1,
  'done': 2
}

export const PRIORITIES = {
  P0: { id: 'p0', label: 'Emergency', color: 'red', bgColor: '#fecaca', textColor: '#dc2626' },
  P1: { id: 'p1', label: 'Critical', color: 'red', bgColor: '#fee2e2', textColor: '#ef4444' },
  P2: { id: 'p2', label: 'High', color: 'purple', bgColor: '#e9d5ff', textColor: '#7c3aed' },
  P3: { id: 'p3', label: 'Medium', color: 'purple', bgColor: '#f3e8ff', textColor: '#8b5cf6' },
  P4: { id: 'p4', label: 'Low', color: 'green', bgColor: '#d1fae5', textColor: '#059669' },
  P5: { id: 'p5', label: 'Lowest', color: 'green', bgColor: '#ecfdf5', textColor: '#10b981' }
}

export const PRIORITY_LIST = [
  PRIORITIES.P0,
  PRIORITIES.P1,
  PRIORITIES.P2,
  PRIORITIES.P3,
  PRIORITIES.P4,
  PRIORITIES.P5
]

