package com.MybookVault.controller;

import com.MybookVault.service.ProfilePicService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/image")
@Slf4j
public class ProfilePicController {

    private final ProfilePicService profilePicService;

    public ProfilePicController(ProfilePicService profilePicService) {
        this.profilePicService = profilePicService;
    }
}
