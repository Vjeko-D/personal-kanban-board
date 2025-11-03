# Personal Kanban Board

A simple personal kanban board application built with React and React DnD for managing tasks and subtasks.

## Features

- **Task Overview**: View tasks in three columns (To Do, In Progress, Done)
- **Priority System**: 6 priority levels (Emergency, Critical, High, Medium, Low, Lowest)
- **Subtasks Management**: Drag-and-drop subtasks between columns
- **Auto-Update**: Task status automatically updates based on subtask progress
- **Task Editing**: Edit task titles and priorities inline
- **Subtask Editing**: Edit subtask titles and descriptions by clicking on them
- **Progress Tracking**: Visual progress bars and completion percentages
- **Expandable Subtasks**: View subtask previews within task cards
- **JSON Import/Export**: Import and export your data as JSON files
- **Data Merging**: Merge imported tasks with existing data or replace entirely
- **Keyboard Shortcuts**: Press Escape to close dialogs
- **Local Storage**: Automatic saving to browser localStorage with debouncing

## Getting Started

### Installation

1. Install dependencies:
```bash
npm install
```

### Running the App

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or the port shown in your terminal).

### Building for Production

Build the app:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Usage

### Task Management

1. **View Tasks**: The top section shows all your tasks organized in three columns (To Do, In Progress, Done)
2. **Add Task**: Click the plus icon (+) button to create a new task
   - Enter a task title
   - Select a priority level (defaults to High)
3. **Edit Task**: Click the edit icon (pencil) in the top-right corner of any task card
   - Edit the task title
   - Change the priority level
   - Press Enter to save or Escape to cancel
4. **View Subtasks**: Click on any task card to view and manage its subtasks
5. **Expand Subtasks**: Click the number with arrow icon to expand/collapse subtask previews in the task card

### Subtask Management

1. **Add Subtask**: Click the plus icon (+) button in the subtasks view
   - Enter a subtask title
   - Optionally add a description
2. **Edit Subtask**: Click on any subtask to edit its title and description
   - Press Enter (or Shift+Enter in description) to save
   - Press Escape to cancel
3. **Move Subtasks**: Drag and drop subtasks between columns to change their status
4. **Close View**: Click the red X button to return to the task overview

### Data Management

1. **Export Data**: Click "Export JSON" to download your current data as a JSON file
2. **Import Data**: Click "Import JSON" to load data from a JSON file
   - Choose "Replace" to replace all existing data
   - Choose "Merge" to add imported tasks to existing ones (conflicts resolved automatically)
   - Choose "Cancel" to abort the import

## Priority Levels

The application supports 6 priority levels:

- **P0 - Emergency** (Red)
- **P1 - Critical** (Red)
- **P2 - High** (Purple) - Default
- **P3 - Medium** (Purple)
- **P4 - Low** (Green)
- **P5 - Lowest** (Green)

## How Status Updates Work

Task status automatically updates based on subtask distribution:

- If **all subtasks are "Done"**, the task becomes "Done"
- If **any subtask is "In Progress" or "Done"**, the task becomes "In Progress"
- If **all subtasks are "To Do"**, the task remains "To Do"

## Data Storage

All tasks and subtasks are automatically saved to browser localStorage with debouncing (500ms delay). Data is stored under the key `kanban-data`. Your progress persists across browser sessions.

## JSON Import/Export

### Export Format

The exported JSON follows this structure:

```json
{
  "tasks": [
    {
      "id": "task-1",
      "title": "Task Name",
      "status": "todo",
      "priority": "p2",
      "subtasks": [
        {
          "id": "sub-1-1",
          "title": "Subtask Name",
          "status": "todo",
          "description": ""
        }
      ]
    }
  ]
}
```

### Import Requirements

- Valid JSON syntax
- Must have a `tasks` array
- Each task must have: `id`, `title`, `status`, `priority`, `subtasks`
- Each subtask must have: `id`, `title`, `status`
- Valid statuses: `"todo"`, `"inprogress"`, `"done"`
- Valid priorities: `"p0"`, `"p1"`, `"p2"`, `"p3"`, `"p4"`, `"p5"`
- `description` field is optional for subtasks (defaults to empty string)

## Keyboard Shortcuts

- **Escape**: Close open dialogs (Import/Error dialogs)

## Technologies Used

- React 18
- React DnD (Drag and Drop)
- Vite (Build tool)
- Plus Jakarta Sans (Google Font)

