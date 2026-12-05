package com.college.chatbot.service;

import java.util.*;
import java.util.stream.Collectors;
import com.college.chatbot.model.ChatMessage;
import com.college.chatbot.repository.ChatMessageRepository;
import org.springframework.stereotype.Service;

@Service
public class ChatService {
    private final ChatMessageRepository messages;
    private final AiService ai;

    public ChatService(ChatMessageRepository messages, AiService ai) {
        this.messages = messages; this.ai = ai;
    }

    public Map<String, Object> send(String email, String conversationId, String prompt) {
        String id = (conversationId == null || conversationId.isBlank())
                ? UUID.randomUUID().toString() : conversationId;
        ChatMessage user = new ChatMessage();
        user.setUserEmail(email); user.setConversationId(id);
        user.setRole("user"); user.setContent(prompt.trim());
        

        String answer = ai.reply(prompt.trim(), history(email, id));
        messages.save(user);
        ChatMessage bot = new ChatMessage();
        bot.setUserEmail(email); bot.setConversationId(id);
        bot.setRole("assistant"); bot.setContent(answer);
        messages.save(bot);

        return Map.of("conversationId", id, "userMessage", user, "assistantMessage", bot);
    }

    public void deleteConversation(String email, String conversationId) {
        messages.deleteByUserEmailAndConversationId(email, conversationId);
    }

    public List<ChatMessage> history(String email, String conversationId) {
        return messages.findByUserEmailAndConversationIdOrderByCreatedAtAsc(email, conversationId);
    }

    public List<Map<String, Object>> conversations(String email) {
        Map<String, ChatMessage> latestByConversation = new LinkedHashMap<>();
        for (ChatMessage m : messages.findByUserEmailOrderByCreatedAtDesc(email)) {
            latestByConversation.putIfAbsent(m.getConversationId(), m);
        }
        return latestByConversation.values().stream().map(m -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("conversationId", m.getConversationId());
            item.put("title", m.getContent().length() > 36 ? m.getContent().substring(0, 36) + "…" : m.getContent());
            item.put("updatedAt", m.getCreatedAt());
            return item;
        }).collect(Collectors.toList());
    }
}
