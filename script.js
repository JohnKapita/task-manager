// Task Manager Application
class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.editingTaskId = null;
        
        this.initializeEventListeners();
        this.renderTasks();
        this.updateStats();
    }

    // Initialize all event listeners
    initializeEventListeners() {
        // Task form submission
        const taskForm = document.getElementById('taskForm');
        if (taskForm) {
            taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addTask();
            });
        }

        // Edit task form submission
        const editTaskForm = document.getElementById('editTaskForm');
        if (editTaskForm) {
            editTaskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateTask();
            });
        }

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Search input
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value.toLowerCase();
                this.renderTasks();
            });
        }

        // Modal controls
        const closeModal = document.getElementById('closeModal');
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                this.closeModal();
            });
        }

        const cancelEdit = document.getElementById('cancelEdit');
        if (cancelEdit) {
            cancelEdit.addEventListener('click', () => {
                this.closeModal();
            });
        }

        // Close modal when clicking outside
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target.id === 'editModal') {
                    this.closeModal();
                }
            });
        }

        // Set minimum date to today for due dates
        const today = new Date().toISOString().split('T')[0];
        const dueDate = document.getElementById('dueDate');
        const editDueDate = document.getElementById('editDueDate');
        
        if (dueDate) dueDate.min = today;
        if (editDueDate) editDueDate.min = today;
    }

    // Add new task - FIXED VERSION
    addTask() {
        console.log('➕ Add task function called'); // Debug log
        
        const taskInput = document.getElementById('taskInput');
        const categorySelect = document.getElementById('categorySelect');
        const dueDate = document.getElementById('dueDate');

        // Check if elements exist
        if (!taskInput || !categorySelect) {
            console.error('❌ Form elements not found');
            return;
        }

        const taskText = taskInput.value.trim();
        
        if (!taskText) {
            this.showNotification('Please enter a task description!', 'error');
            return;
        }

        const task = {
            id: Date.now().toString(),
            text: taskText,
            category: categorySelect.value,
            dueDate: dueDate ? dueDate.value : '',
            completed: false,
            createdAt: new Date().toISOString()
        };

        console.log('📝 New task:', task); // Debug log

        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.resetForm();
        
        this.showNotification('Task added successfully! 🎉', 'success');
    }

    // Edit task
    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            this.editingTaskId = taskId;
            
            document.getElementById('editTaskInput').value = task.text;
            document.getElementById('editCategorySelect').value = task.category;
            document.getElementById('editDueDate').value = task.dueDate;
            
            this.openModal();
        }
    }

    // Update task after editing
    updateTask() {
        if (!this.editingTaskId) return;

        const taskIndex = this.tasks.findIndex(t => t.id === this.editingTaskId);
        if (taskIndex !== -1) {
            const editTaskInput = document.getElementById('editTaskInput');
            const editCategorySelect = document.getElementById('editCategorySelect');
            const editDueDate = document.getElementById('editDueDate');

            if (!editTaskInput || !editCategorySelect) return;

            this.tasks[taskIndex].text = editTaskInput.value.trim();
            this.tasks[taskIndex].category = editCategorySelect.value;
            this.tasks[taskIndex].dueDate = editDueDate ? editDueDate.value : '';

            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.closeModal();
            
            this.showNotification('Task updated successfully! ✨', 'success');
        }
    }

    // Delete task
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            
            this.showNotification('Task deleted successfully! 🗑️', 'error');
        }
    }

    // Toggle task completion
    toggleTaskCompletion(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            
            const message = task.completed ? 'Task completed! 🎉' : 'Task marked as pending';
            this.showNotification(message, 'success');
        }
    }

    // Set active filter
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.renderTasks();
    }

    // Filter and search tasks
    getFilteredTasks() {
        return this.tasks.filter(task => {
            const matchesFilter = this.currentFilter === 'all' || 
                                (this.currentFilter === 'pending' && !task.completed) ||
                                (this.currentFilter === 'completed' && task.completed);
            
            const matchesSearch = task.text.toLowerCase().includes(this.searchQuery);
            
            return matchesFilter && matchesSearch;
        });
    }

    // Render tasks to the DOM
    renderTasks() {
        const tasksContainer = document.getElementById('tasksContainer');
        if (!tasksContainer) {
            console.error('❌ Tasks container not found');
            return;
        }

        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            tasksContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <h3>No tasks found</h3>
                    <p>${this.searchQuery ? 'Try adjusting your search' : 'Add your first task to get started!'}</p>
                </div>
            `;
            return;
        }

        tasksContainer.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-checkbox" onclick="taskManager.toggleTaskCompletion('${task.id}')">
                    ${task.completed ? '<i class="fas fa-check"></i>' : ''}
                </div>
                <div class="task-content">
                    <h4>${this.escapeHtml(task.text)}</h4>
                    <div class="task-meta">
                        <span class="task-category category-${task.category}">
                            ${this.formatCategory(task.category)}
                        </span>
                        ${task.dueDate ? `
                            <span class="task-due ${this.isOverdue(task.dueDate) && !task.completed ? 'overdue' : ''}">
                                <i class="far fa-calendar"></i>
                                ${this.formatDueDate(task.dueDate)}
                            </span>
                        ` : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-btn edit-btn" onclick="taskManager.editTask('${task.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="task-btn delete-btn" onclick="taskManager.deleteTask('${task.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Update statistics
    updateStats() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        const pendingTasks = totalTasks - completedTasks;

        const totalTasksEl = document.getElementById('totalTasks');
        const completedTasksEl = document.getElementById('completedTasks');
        const pendingTasksEl = document.getElementById('pendingTasks');

        if (totalTasksEl) totalTasksEl.textContent = totalTasks;
        if (completedTasksEl) completedTasksEl.textContent = completedTasks;
        if (pendingTasksEl) pendingTasksEl.textContent = pendingTasks;
    }

    // Modal controls
    openModal() {
        const modal = document.getElementById('editModal');
        if (modal) modal.classList.add('show');
    }

    closeModal() {
        const modal = document.getElementById('editModal');
        if (modal) modal.classList.remove('show');
        this.editingTaskId = null;
        
        const editTaskForm = document.getElementById('editTaskForm');
        if (editTaskForm) editTaskForm.reset();
    }

    // Reset add task form
    resetForm() {
        const taskForm = document.getElementById('taskForm');
        if (taskForm) taskForm.reset();
    }

    // Local storage operations
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        try {
            const tasks = localStorage.getItem('tasks');
            return tasks ? JSON.parse(tasks) : [];
        } catch (error) {
            console.error('Error loading tasks from localStorage:', error);
            return [];
        }
    }

    // Utility functions
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatCategory(category) {
        const categories = {
            personal: 'Personal',
            work: 'Work',
            shopping: 'Shopping',
            health: 'Health',
            other: 'Other'
        };
        return categories[category] || category;
    }

    formatDueDate(dateString) {
        if (!dateString) return '';
        
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
            });
        }
    }

    isOverdue(dateString) {
        if (!dateString) return false;
        const dueDate = new Date(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return dueDate < today;
    }

    // Notification system
    showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create new notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add styles for notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : '#ef4444'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
            font-weight: 500;
        `;

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 3000);
    }
}

// Add CSS animations for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }
    
    .notification-content i {
        font-size: 1.2rem;
    }
`;
document.head.appendChild(notificationStyles);

// Initialize the Task Manager when DOM is loaded
let taskManager;

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Task Manager Initializing...'); // Debug log
    
    taskManager = new TaskManager();
    
    // Add some sample tasks if empty (for demo)
    if (taskManager.tasks.length === 0) {
        console.log('📝 Adding sample tasks...'); // Debug log
        
        const sampleTasks = [
            {
                id: '1',
                text: 'Welcome to TaskFlow! Click the checkbox to complete a task',
                category: 'personal',
                dueDate: '',
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: '2', 
                text: 'Try editing this task by clicking the edit button',
                category: 'work',
                dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: '3',
                text: 'This task is already completed ✅',
                category: 'other', 
                dueDate: '',
                completed: true,
                createdAt: new Date().toISOString()
            }
        ];
        
        taskManager.tasks = sampleTasks;
        taskManager.saveTasks();
        taskManager.renderTasks();
        taskManager.updateStats();
        
        console.log('✅ Sample tasks added:', taskManager.tasks); // Debug log
    }
    
    console.log('🎉 Task Manager Ready!'); // Debug log
});

// Make taskManager globally available for onclick handlers
window.taskManager = taskManager;

// Debug helper - check if everything is working
console.log('🔧 Task Manager script loaded');