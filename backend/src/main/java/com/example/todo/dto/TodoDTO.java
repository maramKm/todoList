package com.example.todo.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TodoDTO {
    private Long id;
    private String title;
    private String description;
    private boolean completed;
    private String category;
    private String priority;
    private String dueDate;
    private Integer pomodoroSessions;
    private Long ownerId;
    private String ownerUsername; // juste l'ID ou le username
}
