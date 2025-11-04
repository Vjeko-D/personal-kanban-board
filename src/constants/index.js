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
  'done': 2
}

export const PRIORITIES = {
  P0: { id: 'p0', label: 'Emergency', order: 0, color: 'red', bgColor: '#fee2e2', textColor: '#dc2626' },
  P1: { id: 'p1', label: 'Critical', order: 1, color: 'red', bgColor: '#fee2e2', textColor: '#ef4444' },
  P2: { id: 'p2', label: 'High', order: 2, color: 'orange', bgColor: '#ffedd5', textColor: '#ea580c' },
  P3: { id: 'p3', label: 'Medium', order: 3, color: 'yellow', bgColor: '#fef9c3', textColor: '#ca8a04' },
  P4: { id: 'p4', label: 'Low', order: 4, color: 'green', bgColor: '#dcfce7', textColor: '#16a34a' },
  P5: { id: 'p5', label: 'Lowest', order: 5, color: 'blue', bgColor: '#dbeafe', textColor: '#2563eb' }
}

export const PRIORITY_LIST = [
  PRIORITIES.P0,
  PRIORITIES.P1,
  PRIORITIES.P2,
  PRIORITIES.P3,
  PRIORITIES.P4,
  PRIORITIES.P5
]