import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Todo } from './todo';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-task-sidebar',
  standalone: true,
  imports: [CommonModule],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateX(100%)' }),
        animate('300ms ease-out', style({ transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ transform: 'translateX(100%)' }))
      ])
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0 }))
      ])
    ])
  ],
  template: `
    <div class="sidebar-overlay" *ngIf="task" (click)="closePanel()" @fadeIn>
      <div class="sidebar" (click)="$event.stopPropagation()" @slideIn>
        <div class="sidebar-header">
          <h2>Task Details</h2>
          <button class="close-btn" (click)="closePanel()">×</button>
        </div>

        <div class="sidebar-content">
          <!-- Title -->
          <div class="detail-section">
            <label>Title</label>
            <div class="detail-value title">{{ task.title }}</div>
          </div>

          <!-- Description -->
          <div class="detail-section">
            <label>Description</label>
            <div class="detail-value description">
              {{ task.description || 'No description provided.' }}
            </div>
          </div>

          <!-- Category -->
          <div class="detail-section">
            <label>Category</label>
            <div class="badge category">{{ task.category }}</div>
          </div>

          <!-- Priority -->
          <div class="detail-section">
            <label>Priority</label>
            <div class="badge priority" [ngClass]="task.priority?.toLowerCase()">
              {{ task.priority }}
            </div>
          </div>

          <!-- Status -->
          <div class="detail-section">
            <label>Status</label>
            <div class="badge status" [class.completed]="task.completed">
              {{ task.completed ? 'Completed' : 'Pending' }}
            </div>
          </div>
        </div>

        <div class="sidebar-footer">
          <button class="btn-delete" (click)="onDelete()">
            🗑️ Delete Task
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sidebar-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.2);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      justify-content: flex-end;
    }

    .sidebar {
      width: 100%;
      max-width: 450px;
      background: rgba(255, 255, 255, 0.95);
      height: 100vh;
      overflow-y: auto;
      box-shadow: -10px 0 30px rgba(0, 0, 0, 0.1);
      display: flex;
      flex-direction: column;
      border-left: 1px solid rgba(255, 255, 255, 0.5);
    }

    .sidebar-header {
      padding: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    }

    h2 {
      margin: 0;
      font-size: 1.75rem;
      font-weight: 800;
      color: #1e293b;
      letter-spacing: -0.02em;
    }

    .close-btn {
      background: transparent;
      border: none;
      font-size: 2rem;
      color: #94a3b8;
      cursor: pointer;
      width: 3rem;
      height: 3rem;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: all 0.2s;

      &:hover {
        background: #f1f5f9;
        color: #1e293b;
      }
    }

    .sidebar-content {
      flex: 1;
      padding: 2rem;
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .detail-section {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    label {
      font-size: 0.875rem;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .detail-value {
      font-size: 1.125rem;
      color: #334155;
      line-height: 1.6;
    }

    .title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1e293b;
    }

    .description {
      white-space: pre-wrap;
      color: #475569;
    }

    .badge {
      display: inline-flex;
      padding: 0.5rem 1rem;
      border-radius: 12px;
      font-weight: 600;
      font-size: 0.9rem;
      width: fit-content;
    }

    .category {
      background: #e0f2f1;
      color: #00695c;
    }

    .priority {
      &.high { background: #ffebee; color: #c62828; }
      &.medium { background: #fffde7; color: #f9a825; }
      &.low { background: #e8f5e9; color: #2e7d32; }
    }

    .status {
      background: #f1f5f9;
      color: #64748b;

      &.completed {
        background: #e8eaf6;
        color: #3f51b5;
      }
    }

    .sidebar-footer {
      padding: 2rem;
      border-top: 1px solid rgba(0, 0, 0, 0.05);
      background: rgba(248, 250, 252, 0.5);
    }

    .btn-delete {
      width: 100%;
      background: #fee2e2;
      color: #dc2626;
      border: none;
      padding: 1rem;
      border-radius: 12px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;

      &:hover {
        background: #fecaca;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(220, 38, 38, 0.1);
      }
    }
  `]
})
export class TaskSidebarComponent {
  @Input() task: Todo | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() delete = new EventEmitter<number>();

  onDelete(): void {
    if (this.task?.id && confirm('Are you sure you want to delete this task?')) {
      this.delete.emit(this.task.id);
      this.closePanel();
    }
  }

  closePanel(): void {
    this.close.emit();
  }
}
