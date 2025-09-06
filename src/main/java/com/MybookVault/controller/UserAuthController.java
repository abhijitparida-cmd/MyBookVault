package com.MybookVault.controller;

import com.MybookVault.payload.UserDto;
import com.MybookVault.service.JWTService;
import com.MybookVault.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class UserAuthController {

    private final JWTService jwtService;
    private final UserService userService;

    public UserAuthController(JWTService jwtService, UserService userService) {
        this.jwtService = jwtService;
        this.userService = userService;
    }

    // ================================ VALIDATE TOKEN ====================================

    @PostMapping("/validate-token")
    public ResponseEntity<Map<String, Object>> validateToken(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Map<String, Object> response = new HashMap<>();

        try {
            // Invalid Authorization header
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                response.put("valid", false);
                return ResponseEntity.ok(response);
            }

            String token = authHeader.substring(7);
            boolean isValid = jwtService.validateToken(token);

            if (isValid) {
                response.put("valid", true);
                response.put("username", jwtService.extractUsername(token));
            } else {
                response.put("valid", false);
            }

        } catch (Exception ex) {
            // Don’t expose exception details → only generic response
            response.put("valid", false);
        }

        return ResponseEntity.ok(response);
    }

    // =============================== GET USER DETAILS ===================================

    @GetMapping("/get-user-details")
    public ResponseEntity<?> getUserDetails(@RequestParam("username") String username) {
        try {
            UserDto userDto = userService.getUserByUsername(username);

            if (userDto == null) {
                return ResponseEntity.status(404).body(Map.of(
                        "success", false,
                        "message", "User not found"
                ));
            }

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "user", userDto
            ));

        } catch (Exception ex) {
            return ResponseEntity.status(500).body(Map.of(
                    "success", false,
                    "message", "Error fetching user details"
            ));
        }
    }
}
