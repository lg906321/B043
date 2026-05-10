package com.game.mail.repository;

import com.game.mail.entity.Mail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MailRepository extends JpaRepository<Mail, Long> {

    List<Mail> findByIsGlobalTrueAndExpireTimeAfterOrderByCreatedAtDesc(LocalDateTime now);

    List<Mail> findByIdIn(List<Long> ids);
}
