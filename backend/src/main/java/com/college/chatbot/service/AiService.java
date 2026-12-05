package com.college.chatbot.service;

import java.util.*;
import com.college.chatbot.model.ChatMessage;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;

@Service
public class AiService {

    private final RestClient client = RestClient.builder()
            .baseUrl("http://127.0.0.1:11434")
            .build();

    public String reply(String prompt) {
        return reply(prompt, List.of());
    }

    public String reply(String prompt, List<ChatMessage> history) {

        List<Map<String, String>> messages = new ArrayList<>();

        messages.add(Map.of(
            "role", "system",
            "content", "You are Nova, a friendly AI assistant. Remember the conversation context. Give clear and accurate answers. Use Markdown for explanations and fenced code blocks for programs."
        ));

        int start = Math.max(0, history.size() - 10);

        for (int i = start; i < history.size(); i++) {
            ChatMessage m = history.get(i);

            if ("user".equals(m.getRole()) ||
                "assistant".equals(m.getRole())) {

                String content = m.getContent();
                if (content == null) continue;

                if (content.length() > 1800) {
                    content = content.substring(0, 1800);
                }

                messages.add(Map.of(
                    "role", m.getRole(),
                    "content", content
                ));
            }
        }

        messages.add(Map.of(
            "role", "user",
            "content", prompt
        ));

        try {
            Map<String, Object> body = Map.of(
                "model", "llama3.2:3b",
                "messages", messages,
                "stream", false,
                "options", Map.of(
                    "temperature", 0.7,
                    "num_predict", 768,
                    "num_ctx", 8192
                )
            );

            Map<?, ?> result = client.post()
                    .uri("/api/chat")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (result != null &&
                result.get("message") instanceof Map<?, ?> message &&
                message.get("content") instanceof String answer &&
                !answer.isBlank()) {
                return answer.trim();
            }

            throw new IllegalStateException("Empty AI response");

        } catch (Exception e) {
            System.err.println("Ollama error: " + e.getMessage());

            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI is unavailable. Please check Ollama."
            );
        }
    }
}
