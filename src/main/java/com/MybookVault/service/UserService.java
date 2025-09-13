package com.MybookVault.service;

import com.MybookVault.entity.User;
import com.MybookVault.exception.InvalidCredentialsException;
import com.MybookVault.payload.JWTDto;
import com.MybookVault.payload.LoginResponse;
import com.MybookVault.payload.UserDto;
import com.MybookVault.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCrypt;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final ProfilePicService profilePicService;
    private final UserRepository userRepository;
    private final OTPService otpService;
    private final JWTService jwtService;

    public UserService(ProfilePicService profilePicService,
                       UserRepository userRepository,
                       OTPService otpService,
                       JWTService jwtService) {
        this.profilePicService = profilePicService;
        this.userRepository = userRepository;
        this.otpService = otpService;
        this.jwtService = jwtService;
    }

    // ================================== VERIFY EMAIL ====================================

    public boolean verifyUserEmail(String email) {
        return userRepository.findByEmail(email).isEmpty();
    }

    public boolean verifyUserEmailForPasswordReset(String email) {
        return userRepository.findByEmail(email).isPresent();
    }

    // ========================== SEND EMAIL OTP & VERIFY OTP =============================

    public void sendOtpToEmail(String email) {
        otpService.sendOtpForEmail(email);
    }

    public boolean verifyOtp(String email, String otp) {
        return otpService.validateOtpForEmail(email, otp.trim());
    }

    // ================================= VERIFY MOBILE ====================================

    public boolean verifyUserMobileNum(String mobile) {
        return userRepository.findByMobile(mobile).isEmpty();
    }

    // ========================= VERIFY USERNAME AVAILABILITY =============================

    public boolean isUsernameAvailable(String username) {
        return userRepository.findByUsername(username).isEmpty();
    }

    // =================================== SIGN UP ========================================

    public boolean createUser(UserDto signUpRequest) {
        try {
            User user = convertDtoToEntity(signUpRequest);
            userRepository.save(user);

            // Generate default image for user
            profilePicService.createProfilePicForUser(user);

            return true;

        } catch (Exception e) {
            System.err.println("Error creating user: " + e.getMessage());
            return false;
        }
    }

    // =============================== VERIFY USERNAME ====================================

    public boolean verifyUsername(String username) {
        return userRepository.findByUsername(username).isPresent();
    }

    // =============================== VERIFY PASSWORD ====================================

    public boolean verifyPassword(String password, String username) {
        Optional<User> opUsername = userRepository.findByUsername(username);
        if (opUsername.isPresent()) {
            User user = opUsername.get();
            return BCrypt.checkpw(password, user.getPassword());
        } else {
            return false;
        }
    }

    // =============================== FORGET PASSWORD ====================================

    public boolean resetUserPassword(String email, String newPassword) {
        Optional<User> byEmail = userRepository.findByEmail(email);
        User user = byEmail.get();
        if (!user.getPassword().isEmpty()) {
            user.setPassword(encryptPassword(newPassword));
            userRepository.save(user);
            return true;
        }
        return false;
    }

    // ============================== FIND BY USERNAME ====================================

    public List<UserDto> findByUsername(String username) {
        return userRepository.findByUsername(username)
                .map(user -> List.of(UserDto.builder()
                                .username(user.getUsername()).email(user.getEmail())
                                .build()))
                .orElse(List.of());
    }

    // =================================== SIGN IN ========================================

    public LoginResponse loginUser(String username, String password) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new InvalidCredentialsException("User not found"));

        // Check for soft deleted
        if (user.isDeleted()) {
            throw new InvalidCredentialsException("This account has been deactivated. Please contact support.");
        }

        if (!verifyUsername(username)) {
            throw new InvalidCredentialsException("Invalid username! Please try again.");
        }

        if (!verifyPassword(password, username)) {
            throw new InvalidCredentialsException("Invalid password! Please try again.");
        }

        String generatedToken = jwtService.generateToken(username, user.getRole());

        return LoginResponse.builder()
                .success(true)
                .message("Login successful")
                .token(generatedToken)
                .userDto(convertEntityToDto(user))
                .build();
    }

    // ============================= DTO TO ENTITY CONVERT ================================

    public User convertDtoToEntity(UserDto signUpRequest) {
        User user = new User();
        user.setFirstName(signUpRequest.getFirstName());
        user.setLastName(signUpRequest.getLastName());
        user.setEmail(signUpRequest.getEmail());
        user.setMobile(signUpRequest.getMobile());
        user.setUsername(signUpRequest.getUsername());
        user.setGender(signUpRequest.getGender());
        user.setPassword(encryptPassword(signUpRequest.getPassword()));
        user.setDeleted(false);
        user.setRole("USER");
        if(signUpRequest.getDateOfBirth() != null) {
            user.setDateOfBirth(signUpRequest.getDateOfBirth());
        } else {
            user.setDateOfBirth(null);
        }
        return user;
    }

    // ============================= ENTITY TO DTO CONVERT ================================

    public UserDto convertEntityToDto(User createdNewUser) {
        UserDto convertFormat = new UserDto();
        convertFormat.setFirstName(createdNewUser.getFirstName());
        convertFormat.setLastName(createdNewUser.getLastName());
        convertFormat.setEmail(createdNewUser.getEmail());
        convertFormat.setMobile(createdNewUser.getMobile());
        convertFormat.setUsername(createdNewUser.getUsername());
        convertFormat.setDateOfBirth(createdNewUser.getDateOfBirth());
        convertFormat.setRole(createdNewUser.getRole());
        convertFormat.setGender(createdNewUser.getGender());
        convertFormat.setCreatedAt(createdNewUser.getCreatedAt());
        return convertFormat;
    }

    // =============================== PASSWORD ENCRYPT ===================================

    public String encryptPassword(String signUpRequest) {
        return BCrypt.hashpw(signUpRequest, BCrypt.gensalt(7));
    }

    // ================================= JWT OBJECT =======================================

    public Object getTokenObject(String token) {
        JWTDto tokenDto = new JWTDto();
        tokenDto.setToken(token);
        tokenDto.setType("JWT");
        return tokenDto;
    }

    // =============================== GET CURRENT TIME ===================================

    public String getCurrentTimeInHHMM() {
        LocalDateTime now = LocalDateTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MM-yyyy, HH:mm");
        return now.format(formatter);
    }

    // =============================== GET USER DETAILS ===================================

    public UserDto getUserByUsername(String username) {
        return convertEntityToDto(userRepository.findByUsername(username).get());
    }
}
