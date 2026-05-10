package com.game.mail.controller;

import com.game.mail.dto.ApiResponse;
import com.game.mail.dto.MailResponse;
import com.game.mail.dto.SendMailRequest;
import com.game.mail.entity.Mail;
import com.game.mail.service.MailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mail")
public class MailController {

    @Autowired
    private MailService mailService;

    @PostMapping("/send")
    public ApiResponse<Mail> sendGlobalMail(@RequestBody SendMailRequest request) {
        try {
            if (request.getTitle() == null || request.getTitle().isEmpty()) {
                return ApiResponse.error(400, "Title is required");
            }
            if (request.getContent() == null || request.getContent().isEmpty()) {
                return ApiResponse.error(400, "Content is required");
            }
            if (request.getSender() == null || request.getSender().isEmpty()) {
                return ApiResponse.error(400, "Sender is required");
            }

            Mail mail = mailService.sendGlobalMail(request);
            return ApiResponse.success("Mail sent successfully", mail);
        } catch (Exception e) {
            return ApiResponse.error("Failed to send mail: " + e.getMessage());
        }
    }

    @GetMapping("/inbox")
    public ApiResponse<List<MailResponse>> getUserInbox(@RequestParam Long userId) {
        try {
            if (userId == null) {
                return ApiResponse.error(400, "User ID is required");
            }

            List<MailResponse> inbox = mailService.getUserInbox(userId);
            return ApiResponse.success(inbox);
        } catch (Exception e) {
            return ApiResponse.error("Failed to get inbox: " + e.getMessage());
        }
    }

    @PostMapping("/read")
    public ApiResponse<MailResponse> markAsRead(@RequestParam Long userId, @RequestParam Long mailId) {
        try {
            MailResponse response = mailService.markAsRead(userId, mailId);
            return ApiResponse.success("Marked as read", response);
        } catch (RuntimeException e) {
            return ApiResponse.error(404, e.getMessage());
        } catch (Exception e) {
            return ApiResponse.error("Failed to mark as read: " + e.getMessage());
        }
    }

    @PostMapping("/claim")
    public ApiResponse<MailResponse> claimAttachment(@RequestParam Long userId, @RequestParam Long mailId) {
        try {
            MailResponse response = mailService.claimAttachment(userId, mailId);
            return ApiResponse.success("Attachment claimed successfully", response);
        } catch (RuntimeException e) {
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            return ApiResponse.error("Failed to claim attachment: " + e.getMessage());
        }
    }
}
