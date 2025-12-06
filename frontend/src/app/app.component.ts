import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TodoService } from './todo.service';
import { Todo } from './todo';
import { AutoFocusDirective } from './autofocus.directive';
import { TaskSidebarComponent } from './task-sidebar.component';
import { CalendarComponent } from './calendar.component';
import { AuthService } from './auth.service';

@Component({
    // ... component metadata
    selector: 'app-root',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        AutoFocusDirective,
        TaskSidebarComponent,
        CalendarComponent
    ],
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {

    // ... properties
    todos: Todo[] = [];
    newTodoTitle: string = '';
    newTodoDescription: string = '';
    newTodoCategory: string = 'TRAVAIL';
    newTodoPriority: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
    filter: 'all' | 'active' | 'completed' = 'all';
    editingId: number | null = null;
    editTitle: string = '';
    viewMode: 'list' | 'calendar' = 'list';
    selectedTask: Todo | null = null;
    isAddingTask = false;
    addTaskError = '';
    categories = ['SPORT', 'ÉDUCATION', 'TRAVAIL', 'LOISIRS', 'MAISON', 'SANTÉ', 'SOCIAL'];
    priorities = ['HIGH', 'MEDIUM', 'LOW'];

    constructor(
        private todoService: TodoService,
        private authService: AuthService,
        private router: Router,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.loadTodos();
    }

    ngOnDestroy(): void {
        // nothing to clean, no websocket
    }

    get currentUser(): string | null {
        return this.authService.currentUserValue;
    }

    logout(): void {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    // =============== TODOS =====================

    loadTodos(): void {
        this.todoService.getTodos().subscribe({
            next: (todos) => {
                this.todos = todos;
                this.cd.detectChanges();
            },
            error: (err) => {
                console.error('❌ Error loading todos:', err);
            }
        });
    }

    get filteredTodos(): Todo[] {
        if (this.filter === 'active') return this.todos.filter(t => !t.completed);
        if (this.filter === 'completed') return this.todos.filter(t => t.completed);
        return this.todos;
    }

    setFilter(filter: 'all' | 'active' | 'completed') {
        this.filter = filter;
    }

    addTodo(): void {
        if (!this.newTodoTitle.trim()) {
            this.addTaskError = 'Please enter a task title';
            setTimeout(() => this.addTaskError = '', 3000);
            return;
        }

        this.isAddingTask = true;

        const newTodo: Partial<Todo> = {
            title: this.newTodoTitle,
            description: this.newTodoDescription,
            completed: false,
            category: this.newTodoCategory,
            priority: this.newTodoPriority,
        };

        this.todoService.addTodo(newTodo).subscribe({
            next: (todo) => {
                this.todos = [...this.todos, todo]; // Create new array reference
                this.newTodoTitle = '';
                this.newTodoDescription = '';
                this.isAddingTask = false;
                this.cd.detectChanges(); // Force change detection
            },
            error: (err) => {
                console.error('❌ Error adding todo:', err);
                this.addTaskError = 'Failed to add task';
                this.isAddingTask = false;
                this.cd.detectChanges(); // Force change detection
            }
        });
    }


    toggleTodo(todo: Todo): void {
        todo.completed = !todo.completed;
        this.todoService.updateTodo(todo).subscribe();
    }

    deleteTodo(id: number): void {
        this.todoService.deleteTodo(id).subscribe({
            next: () => {
                this.todos = this.todos.filter(t => t.id !== id);
                this.cd.detectChanges(); // Force change detection
            },
            error: (err) => {
                console.error('❌ Error deleting todo:', err);
            }
        });
    }

    // ============ EDITING ===================

    startEdit(todo: Todo): void {
        this.editingId = todo.id;
        this.editTitle = todo.title;
    }

    cancelEdit(): void {
        this.editingId = null;
        this.editTitle = '';
    }

    saveEdit(todo: Todo): void {
        if (!this.editTitle.trim()) {
            this.cancelEdit();
            return;
        }

        if (this.editTitle !== todo.title) {
            todo.title = this.editTitle;
            this.todoService.updateTodo(todo).subscribe();
        }

        this.editingId = null;
    }

    // ============ CALENDAR ==================

    setViewMode(mode: 'list' | 'calendar') {
        this.viewMode = mode;
    }

    onCalendarTodoUpdate(todo: Todo): void {
        this.todoService.updateTodo(todo).subscribe(() => this.loadTodos());
    }



    // ============ SIDEBAR ==================

    openTaskDetails(todo: Todo): void {
        this.selectedTask = { ...todo };
    }

    closeSidebar(): void {
        this.selectedTask = null;
    }



    onSidebarDelete(id: number): void {
        this.todoService.deleteTodo(id).subscribe(() => {
            this.todos = this.todos.filter(t => t.id !== id);
            this.closeSidebar();
        });
    }
}
