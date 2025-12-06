package com.example.todo.rest;

import com.example.todo.dto.TodoDTO;
import com.example.todo.service.TodoService;
import com.example.todo.model.User;
import com.example.todo.model.Todo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/todos")
@CrossOrigin(origins = "http://localhost:4200")
public class TodoController {

    @Autowired
    private TodoService service;

    // 1️⃣ Récupérer tous les todos de l'utilisateur connecté
    @GetMapping("/all")
    public List<TodoDTO> getAllTodos(Principal principal) {
        String username = principal.getName();
        List<Todo> todos = service.findAllByUser(username);
        todos.sort((t1, t2) -> t1.getPriority().compareTo(t2.getPriority()));
        return todos.stream().map(service::toDTO).collect(Collectors.toList());
    }

    // 2️⃣ Créer un todo et l'associer à l'utilisateur connecté
    @PostMapping("/save")
    public TodoDTO createTodo(@RequestBody Todo todo, Principal principal) {
        User user = service.findUserByUsername(principal.getName());
        todo.setOwner(user);
        Todo savedTodo = service.save(todo);
        return service.toDTO(savedTodo);
    }

    // 3️⃣ Mettre à jour un todo seulement si l'utilisateur est le propriétaire
    @PutMapping("/update/{id}")
    public TodoDTO updateTodo(@PathVariable Long id, @RequestBody Todo todo, Principal principal) {
        String username = principal.getName();
        Todo existing = service.findById(id);

        if (existing == null) {
            throw new RuntimeException("Todo non trouvé");
        }

        if (existing.getOwner() == null || !existing.getOwner().getUsername().equals(username)) {
            throw new RuntimeException("Vous n'avez pas la permission de modifier ce todo");
        }

        todo.setId(id);
        todo.setOwner(existing.getOwner()); // garder le même propriétaire
        Todo updatedTodo = service.save(todo);
        return service.toDTO(updatedTodo);
    }

    // 4️⃣ Supprimer un todo seulement si l'utilisateur est le propriétaire
    @DeleteMapping("/delete/{id}")
    public void deleteTodo(@PathVariable Long id, Principal principal) {
        String username = principal.getName();
        Todo existing = service.findById(id);

        if (existing == null) {
            throw new RuntimeException("Todo non trouvé");
        }

        if (existing.getOwner() == null || !existing.getOwner().getUsername().equals(username)) {
            throw new RuntimeException("Vous n'avez pas la permission de supprimer ce todo");
        }

        service.deleteById(id);
    }
}
