package com.game.mail.repository;

import com.game.mail.entity.UserMail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserMailRepository extends JpaRepository<UserMail, Long> {

    @Query("SELECT um FROM UserMail um JOIN FETCH um.mail m WHERE um.userId = :userId AND m.expireTime > CURRENT_TIMESTAMP ORDER BY m.createdAt DESC")
    List<UserMail> findByUserIdWithMail(@Param("userId") Long userId);

    Optional<UserMail> findByUserIdAndMailId(Long userId, Long mailId);

    @Query("SELECT um.mailId FROM UserMail um WHERE um.userId = :userId")
    List<Long> findMailIdsByUserId(@Param("userId") Long userId);
}
