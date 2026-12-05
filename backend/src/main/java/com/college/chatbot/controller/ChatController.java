package com.college.chatbot.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import com.college.chatbot.dto.ChatRequest;
import com.college.chatbot.model.ChatMessage;
import com.college.chatbot.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final ChatService chat;
    public ChatController(ChatService chat) { this.chat = chat; }

    @PostMapping
    public Map<String, Object> send(@Valid @RequestBody ChatRequest request, Principal principal) {
        return chat.send(principal.getName(), request.conversationId(), request.message());
    }

    @GetMapping("/conversations")
    public List<Map<String, Object>> conversations(Principal principal) {
        return chat.conversations(principal.getName());
    }

    @PostMapping("/{conversationId}/delete")
    public Map<String, Object> delete(
            @PathVariable String conversationId,
            Principal principal) {
        chat.deleteConversation(principal.getName(), conversationId);
        return Map.of("deleted", true);
    }

    @GetMapping("/{conversationId}")
    public List<ChatMessage> history(@PathVariable String conversationId, Principal principal) {
        return chat.history(principal.getName(), conversationId);
    }
}
