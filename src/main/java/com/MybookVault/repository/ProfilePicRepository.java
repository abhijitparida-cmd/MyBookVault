package com.MybookVault.repository;

import com.MybookVault.entity.ProfilePic;
import com.MybookVault.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProfilePicRepository extends JpaRepository<ProfilePic, Long> {

    Optional<ProfilePic> findByUser(User user);
}