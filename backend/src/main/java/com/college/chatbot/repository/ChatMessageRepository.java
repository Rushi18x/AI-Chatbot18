package com.college.chatbot.repository;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
import com.college.chatbot.model.ChatMessage;

public interface ChatMessageRepository extends MongoRepository<ChatMessage, String> {
    List<ChatMessage> findByUserEmailAndConversationIdOrderByCreatedAtAsc(String userEmail, String conversationId);
    List<ChatMessage> findByUserEmailOrderByCreatedAtDesc(String userEmail);

    long deleteByUserEmailAndConversationId(
        String userEmail, String conversationId
    );
}
