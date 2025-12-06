package com.example.todo.service;

import com.example.todo.repo.TodoRepository;
import com.example.todo.model.User;
import com.example.todo.repo.UserRepository;
import com.example.todo.dto.TodoDTO;
import com.example.todo.model.Todo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TodoService {

    @Autowired
    private TodoRepository repository;

    @Autowired
    private UserRepository userRepository;

    // Récupérer tous les todos d'un utilisateur
    public List<Todo> findAllByUser(String username) {
        return repository.findByOwnerUsername(username);
    }

    // Sauvegarder ou mettre à jour un todo
    public Todo save(Todo todo) {
        return repository.save(todo);
    }

    // Supprimer un todo par id
    public void deleteById(Long id) {
        repository.deleteById(id);
    }

    // Trouver un todo par id
    public Todo findById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // Trouver un utilisateur par username
    public User findUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    // Conversion Todo → TodoDTO
    public TodoDTO toDTO(Todo todo) {
        TodoDTO dto = new TodoDTO();
        dto.setId(todo.getId());
        dto.setTitle(todo.getTitle());
        dto.setDescription(todo.getDescription());
        dto.setCompleted(todo.isCompleted());
        dto.setCategory(todo.getCategory() != null ? todo.getCategory().name() : null);
        dto.setPriority(todo.getPriority() != null ? todo.getPriority().name() : null);
        dto.setDueDate(todo.getDueDate() != null ? todo.getDueDate().toString() : null);
        dto.setPomodoroSessions(todo.getPomodoroSessions());
        if (todo.getOwner() != null) {
            dto.setOwnerId(todo.getOwner().getId());
            dto.setOwnerUsername(todo.getOwner().getUsername());
        }
        return dto;
    }
}
