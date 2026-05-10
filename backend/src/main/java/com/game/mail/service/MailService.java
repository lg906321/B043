package com.game.mail.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.game.mail.dto.MailResponse;
import com.game.mail.dto.SendMailRequest;
import com.game.mail.entity.Mail;
import com.game.mail.entity.UserMail;
import com.game.mail.repository.MailRepository;
import com.game.mail.repository.UserMailRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class MailService {

    @Autowired
    private MailRepository mailRepository;

    @Autowired
    private UserMailRepository userMailRepository;

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    private static final String GLOBAL_MAILS_KEY = "global_mails";
    private static final String USER_MAILS_PREFIX = "user_mails:";

    @Transactional
    public Mail sendGlobalMail(SendMailRequest request) throws JsonProcessingException {
        Mail mail = new Mail();
        mail.setTitle(request.getTitle());
        mail.setContent(request.getContent());
        mail.setSender(request.getSender());
        mail.setIsGlobal(true);

        if (request.getAttachments() != null && !request.getAttachments().isEmpty()) {
            mail.setAttachmentJson(objectMapper.writeValueAsString(request.getAttachments()));
        }

        if (request.getExpireTime() != null) {
            mail.setExpireTime(request.getExpireTime());
        } else if (request.getExpireDays() != null) {
            mail.setExpireTime(LocalDateTime.now().plusDays(request.getExpireDays()));
        } else {
            mail.setExpireTime(LocalDateTime.now().plusDays(7));
        }

        Mail savedMail = mailRepository.save(mail);

        refreshGlobalMailsCache();

        return savedMail;
    }

    public List<MailResponse> getUserInbox(Long userId) throws JsonProcessingException {
        String userKey = USER_MAILS_PREFIX + userId;
        List<MailResponse> cachedMails = (List<MailResponse>) redisTemplate.opsForValue().get(userKey);
        
        if (cachedMails != null && !cachedMails.isEmpty()) {
            return cachedMails;
        }

        List<UserMail> userMails = userMailRepository.findByUserIdWithMail(userId);
        List<Long> userMailIds = userMails.stream()
                .map(UserMail::getMailId)
                .collect(Collectors.toList());

        LocalDateTime now = LocalDateTime.now();
        List<Mail> globalMails = mailRepository.findByIsGlobalTrueAndExpireTimeAfterOrderByCreatedAtDesc(now);

        List<MailResponse> result = new ArrayList<>();

        for (Mail globalMail : globalMails) {
            if (!userMailIds.contains(globalMail.getId())) {
                UserMail newUserMail = new UserMail();
                newUserMail.setUserId(userId);
                newUserMail.setMailId(globalMail.getId());
                newUserMail.setIsRead(false);
                newUserMail.setIsClaimed(false);
                userMailRepository.save(newUserMail);

                result.add(buildMailResponse(globalMail, false, false));
            }
        }

        for (UserMail um : userMails) {
            if (um.getMail() != null && um.getMail().getExpireTime().isAfter(now)) {
                result.add(buildMailResponse(um.getMail(), um.getIsRead(), um.getIsClaimed()));
            }
        }

        result.sort((a, b) -> {
            if (a.getCreatedAt() == null || b.getCreatedAt() == null) {
                return 0;
            }
            return b.getCreatedAt().compareTo(a.getCreatedAt());
        });

        redisTemplate.opsForValue().set(userKey, result, 5, TimeUnit.MINUTES);

        return result;
    }

    @Transactional
    public MailResponse markAsRead(Long userId, Long mailId) {
        UserMail userMail = userMailRepository.findByUserIdAndMailId(userId, mailId)
                .orElseThrow(() -> new RuntimeException("User mail not found"));

        if (!userMail.getIsRead()) {
            userMail.setIsRead(true);
            userMail.setReadAt(LocalDateTime.now());
            userMailRepository.save(userMail);
            clearUserCache(userId);
        }

        Mail mail = mailRepository.findById(mailId)
                .orElseThrow(() -> new RuntimeException("Mail not found"));

        return buildMailResponse(mail, true, userMail.getIsClaimed());
    }

    @Transactional
    public MailResponse claimAttachment(Long userId, Long mailId) {
        UserMail userMail = userMailRepository.findByUserIdAndMailId(userId, mailId)
                .orElseThrow(() -> new RuntimeException("User mail not found"));

        if (userMail.getIsClaimed()) {
            throw new RuntimeException("Attachment already claimed");
        }

        Mail mail = mailRepository.findById(mailId)
                .orElseThrow(() -> new RuntimeException("Mail not found"));

        if (mail.getAttachmentJson() == null || mail.getAttachmentJson().isEmpty()) {
            throw new RuntimeException("No attachment to claim");
        }

        userMail.setIsClaimed(true);
        userMail.setClaimedAt(LocalDateTime.now());
        if (!userMail.getIsRead()) {
            userMail.setIsRead(true);
            userMail.setReadAt(LocalDateTime.now());
        }
        userMailRepository.save(userMail);
        clearUserCache(userId);

        return buildMailResponse(mail, true, true);
    }

    private void refreshGlobalMailsCache() throws JsonProcessingException {
        LocalDateTime now = LocalDateTime.now();
        List<Mail> globalMails = mailRepository.findByIsGlobalTrueAndExpireTimeAfterOrderByCreatedAtDesc(now);
        redisTemplate.opsForValue().set(GLOBAL_MAILS_KEY, globalMails, 1, TimeUnit.HOURS);
    }

    private void clearUserCache(Long userId) {
        String userKey = USER_MAILS_PREFIX + userId;
        redisTemplate.delete(userKey);
    }

    private MailResponse buildMailResponse(Mail mail, Boolean isRead, Boolean isClaimed) {
        MailResponse response = new MailResponse();
        response.setId(mail.getId());
        response.setTitle(mail.getTitle());
        response.setContent(mail.getContent());
        response.setSender(mail.getSender());
        response.setExpireTime(mail.getExpireTime());
        response.setCreatedAt(mail.getCreatedAt());
        response.setIsRead(isRead);
        response.setIsClaimed(isClaimed);

        if (mail.getAttachmentJson() != null && !mail.getAttachmentJson().isEmpty()) {
            try {
                List<Map<String, Object>> attachments = objectMapper.readValue(
                        mail.getAttachmentJson(),
                        new TypeReference<List<Map<String, Object>>>() {}
                );
                response.setAttachments(attachments);
                response.setHasAttachment(true);
            } catch (JsonProcessingException e) {
                response.setAttachments(new ArrayList<>());
                response.setHasAttachment(false);
            }
        } else {
            response.setAttachments(new ArrayList<>());
            response.setHasAttachment(false);
        }

        return response;
    }
}
