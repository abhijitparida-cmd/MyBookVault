package com.MybookVault.controller;

import com.MybookVault.payload.LoginRequest;
import com.MybookVault.payload.LoginResponse;
import com.MybookVault.payload.UserDto;
import com.MybookVault.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/user")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // ======================= SEND OTP & VERIFY OTP FOR EMAIL ============================

    @PostMapping("/send-email-otp")
    public ResponseEntity<?> sendEmailOtp(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        if (userService.verifyUserEmail(email)) {
            userService.sendOtpToEmail(email);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "OTP sent to email."
            ));
        } else {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "success", false,
                    "message", "Email already exists."
            ));
        }
    }

    @PostMapping("/verify-email-otp")
    public ResponseEntity<?> verifyEmailOtp(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");

        if (userService.verifyOtp(email, otp)) {
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "OTP verified successfully."
            ));
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                    "success", false,
                    "message", "Invalid or expired OTP"
            ));
        }
    }

    // ================================= VERIFY MOBILE ====================================

    @PostMapping("/verify-mobileNum")
    public ResponseEntity<?> verifyMobile(@RequestBody Map<String, String> request) {
        String mobile = request.get("mobile");

        if (userService.verifyUserMobileNum(mobile)) {
            // userService.sendOtpToMobileNum(mobile);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Mobile number verified."
            ));
        } else {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "success", false,
                    "message", "Mobile number already exists."
            ));
        }
    }

    // ========================= VERIFY USERNAME AVAILABILITY =============================

    @PostMapping("/check-username")
    public ResponseEntity<?> checkUsername(@RequestBody Map<String, String> request) {
        String username = request.get("username");

        if (userService.isUsernameAvailable(username)) {
            return ResponseEntity.ok(Map.of(
                    "available", true,
                    "message", "Username is available"
            ));
        } else {
            return ResponseEntity.ok(Map.of(
                    "available", false,
                    "message", "Username already taken"
            ));
        }
    }

    // =================================== SIGN UP ========================================

    @PostMapping("/sign-up")
    public ResponseEntity<?> signUpNewUser(@RequestBody UserDto signUpRequest) {
        try {
            if (userService.createUser(signUpRequest)) {
                return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                        "success", true,
                        "message", "Account created successfully!"
                ));
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                        "success", false,
                        "message", "Account is not Created. Please try again."
                ));
            }

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "success", false,
                    "message", "Connection error. Please try again."
            ));
        }
    }

    // ================================ FIND BY EMAIL =====================================

    @PostMapping("/send-email-otp/password-reset")
    public ResponseEntity<?> sendEmailOtpForPasswordReset(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        if (userService.verifyUserEmailForPasswordReset(email)) {
            userService.sendOtpToEmail(email);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "OTP sent to email."
            ));
        } else {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "success", false,
                    "message", "Email not exists."
            ));
        }
    }

    // ============================== FIND BY USERNAME ====================================

    @PostMapping("/findUser")
    public ResponseEntity<?> findUser(@RequestBody Map<String, String> request) {
        String username = request.get("username");

        if (username == null || username.trim().isEmpty()) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", "Username must not be empty"));
        }

        List<UserDto> matchedUsers = userService.findByUsername(username.trim());

        if (matchedUsers.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "No users found with that username"));
        }

        if (matchedUsers.size() == 1) {
            return ResponseEntity.ok(Map.of("user", matchedUsers.get(0)));
        }

        return ResponseEntity.ok(Map.of("users", matchedUsers));
    }

    // ================================ RESET PASSWORD ====================================

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String password = request.get("password");

            if (!userService.resetUserPassword(email, password)) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "Passwords do not match."
                ));
            }

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Password reset successfully!"
            ));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "success", false,
                    "message", "Connection error. Please try again."
            ));
        }
    }

    // =================================== SIGN IN ========================================

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> loginByUser(@RequestBody LoginRequest loginRequest) {

        LoginResponse response = userService.loginUser(
                loginRequest.getUsername(),
                loginRequest.getPassword()
        );
        return ResponseEntity.ok(response);
    }
}
