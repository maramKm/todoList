import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Todo } from './todo';

interface CalendarDay {
    date: Date;
    todos: Todo[];
    isCurrentMonth: boolean;
    isToday: boolean;
}

@Component({
    selector: 'app-calendar',
    standalone: true,
    imports: [CommonModule, DragDropModule],
    templateUrl: './calendar.component.html',
    styleUrls: ['./calendar.component.scss']
})
export class CalendarComponent implements OnChanges {
    @Input() todos: Todo[] = [];
    @Output() todoUpdated = new EventEmitter<Todo>();

    viewMode: 'day' | 'week' | 'month' = 'month';
    currentDate = new Date();
    calendarDays: CalendarDay[] = [];
    weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['todos']) {
            this.generateCalendar();
        }
    }

    get currentPeriodLabel(): string {
        if (this.viewMode === 'day') {
            return this.currentDate.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } else if (this.viewMode === 'week') {
            const weekStart = this.getWeekStart(this.currentDate);
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 6);
            return `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
        } else {
            return this.currentDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
        }
    }

    setViewMode(mode: 'day' | 'week' | 'month'): void {
        this.viewMode = mode;
        this.generateCalendar();
    }

    previousPeriod(): void {
        if (this.viewMode === 'day') {
            this.currentDate.setDate(this.currentDate.getDate() - 1);
        } else if (this.viewMode === 'week') {
            this.currentDate.setDate(this.currentDate.getDate() - 7);
        } else {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        }
        this.currentDate = new Date(this.currentDate);
        this.generateCalendar();
    }

    nextPeriod(): void {
        if (this.viewMode === 'day') {
            this.currentDate.setDate(this.currentDate.getDate() + 1);
        } else if (this.viewMode === 'week') {
            this.currentDate.setDate(this.currentDate.getDate() + 7);
        } else {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        }
        this.currentDate = new Date(this.currentDate);
        this.generateCalendar();
    }

    goToToday(): void {
        this.currentDate = new Date();
        this.generateCalendar();
    }

    generateCalendar(): void {
        this.calendarDays = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (this.viewMode === 'day') {
            const dayDate = new Date(this.currentDate);
            dayDate.setHours(0, 0, 0, 0);
            this.calendarDays.push({
                date: dayDate,
                todos: this.getTodosForDate(dayDate),
                isCurrentMonth: true,
                isToday: dayDate.getTime() === today.getTime()
            });
        } else if (this.viewMode === 'week') {
            const weekStart = this.getWeekStart(this.currentDate);
            for (let i = 0; i < 7; i++) {
                const dayDate = new Date(weekStart);
                dayDate.setDate(dayDate.getDate() + i);
                dayDate.setHours(0, 0, 0, 0);
                this.calendarDays.push({
                    date: dayDate,
                    todos: this.getTodosForDate(dayDate),
                    isCurrentMonth: true,
                    isToday: dayDate.getTime() === today.getTime()
                });
            }
        } else {
            const year = this.currentDate.getFullYear();
            const month = this.currentDate.getMonth();
            const firstDay = new Date(year, month, 1);
            const lastDay = new Date(year, month + 1, 0);

            const startDate = new Date(firstDay);
            startDate.setDate(startDate.getDate() - firstDay.getDay());

            const endDate = new Date(lastDay);
            endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()));

            const currentDay = new Date(startDate);
            while (currentDay <= endDate) {
                const dayDate = new Date(currentDay);
                dayDate.setHours(0, 0, 0, 0);
                this.calendarDays.push({
                    date: dayDate,
                    todos: this.getTodosForDate(dayDate),
                    isCurrentMonth: dayDate.getMonth() === month,
                    isToday: dayDate.getTime() === today.getTime()
                });
                currentDay.setDate(currentDay.getDate() + 1);
            }
        }
    }

    getTodosForDate(date: Date): Todo[] {
        return this.todos.filter(todo => {
            if (!todo.dueDate) return false;
            const todoDate = new Date(todo.dueDate);
            todoDate.setHours(0, 0, 0, 0);
            return todoDate.getTime() === date.getTime();
        });
    }

    getWeekStart(date: Date): Date {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day;
        return new Date(d.setDate(diff));
    }

    onTodoDrop(event: CdkDragDrop<Todo[]>, newDate: Date): void {
        const todo = event.item.data as Todo;

        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            transferArrayItem(
                event.previousContainer.data,
                event.container.data,
                event.previousIndex,
                event.currentIndex
            );
        }

        todo.dueDate = newDate.toISOString().split('T')[0];
        this.todoUpdated.emit(todo);
    }

    getPriorityClass(priority?: string): string {
        return `priority-${priority?.toLowerCase() || 'medium'}`;
    }
}
