package com.MybookVault.controller;

import com.MybookVault.service.ProfilePicService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/image")
@Slf4j
public class ProfilePicController {

    private final ProfilePicService profilePicService;

    public ProfilePicController(ProfilePicService profilePicService) {
        this.profilePicService = profilePicService;
    }

    // ================================ GET PROFILE PIC ===================================

    @PostMapping("/get-profile-pic")
    public ResponseEntity<?> getProfilePic(@RequestBody Map<String, String> body) {
        try {
            String username = body.get("username");
            if (username == null || username.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Username is required");
            }

            ResponseEntity<byte[]> response = profilePicService.getProfilePicResponse(username);
            if (response.getBody() == null) {
                return ResponseEntity.status(404).body("Profile picture not found for user: " + username);
            }

            return response;

        } catch (Exception e) {
            return ResponseEntity
                    .internalServerError()
                    .body("Failed to load profile picture: " + e.getMessage());
        }
    }

    // ============================== UPDATE PROFILE PIC ==================================


    // ============================== DELETE PROFILE PIC ==================================


}
