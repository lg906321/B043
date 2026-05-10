package com.game.mail.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class MailResponse {

    private Long id;
    private String title;
    private String content;
    private String sender;
    private List<Map<String, Object>> attachments;
    private LocalDateTime expireTime;
    private LocalDateTime createdAt;
    private Boolean isRead;
    private Boolean isClaimed;
    private Boolean hasAttachment;

    public MailResponse() {
    }

    public MailResponse(Long id, String title, String content, String sender,
                        List<Map<String, Object>> attachments, LocalDateTime expireTime,
                        LocalDateTime createdAt, Boolean isRead, Boolean isClaimed) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.sender = sender;
        this.attachments = attachments;
        this.expireTime = expireTime;
        this.createdAt = createdAt;
        this.isRead = isRead;
        this.isClaimed = isClaimed;
        this.hasAttachment = (attachments != null && !attachments.isEmpty());
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getSender() {
        return sender;
    }

    public void setSender(String sender) {
        this.sender = sender;
    }

    public List<Map<String, Object>> getAttachments() {
        return attachments;
    }

    public void setAttachments(List<Map<String, Object>> attachments) {
        this.attachments = attachments;
        this.hasAttachment = (attachments != null && !attachments.isEmpty());
    }

    public LocalDateTime getExpireTime() {
        return expireTime;
    }

    public void setExpireTime(LocalDateTime expireTime) {
        this.expireTime = expireTime;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Boolean getIsRead() {
        return isRead;
    }

    public void setIsRead(Boolean isRead) {
        this.isRead = isRead;
    }

    public Boolean getIsClaimed() {
        return isClaimed;
    }

    public void setIsClaimed(Boolean isClaimed) {
        this.isClaimed = isClaimed;
    }

    public Boolean getHasAttachment() {
        return hasAttachment;
    }

    public void setHasAttachment(Boolean hasAttachment) {
        this.hasAttachment = hasAttachment;
    }
}
