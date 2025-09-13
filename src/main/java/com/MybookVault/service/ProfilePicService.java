package com.MybookVault.service;

import com.MybookVault.entity.ProfilePic;
import com.MybookVault.entity.User;
import com.MybookVault.repository.ProfilePicRepository;
import com.MybookVault.repository.UserRepository;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.geom.Ellipse2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class ProfilePicService {

    private final ProfilePicRepository profilePicRepository;
    private final UserRepository userRepository;

    public ProfilePicService(ProfilePicRepository profilePicRepository,
                             UserRepository userRepository) {
        this.profilePicRepository = profilePicRepository;
        this.userRepository = userRepository;
    }

    // ======================= GENERATE DEFAULT PROFILE IMAGE =============================

    public void createProfilePicForUser(User user) {
        try {
            String initials = getInitials(user.getFirstName(), user.getLastName());

            int size = 200; // Avatar size: 200x200 px
            BufferedImage image = new BufferedImage(size, size, BufferedImage.TYPE_INT_ARGB);
            Graphics2D g2d = image.createGraphics();

            // Enable antialiasing for smooth edges
            g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);

            // Draw circular background
            g2d.setColor(getRandomColor());
            g2d.fill(new Ellipse2D.Double(0, 0, size, size));

            // Draw initials in the center
            g2d.setColor(Color.WHITE);
            g2d.setFont(new Font("Arial", Font.BOLD, 80));

            FontMetrics fm = g2d.getFontMetrics();
            int textWidth = fm.stringWidth(initials);

            // Center horizontally
            int x = (size - textWidth) / 2;

            // Center vertically
            int y = (size - fm.getHeight()) / 2 + fm.getAscent();

            g2d.drawString(initials, x, y);
            g2d.dispose();

            // Convert image to byte[]
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "png", baos);
            byte[] imageBytes = baos.toByteArray();

            // Save profile picture
            ProfilePic profilePic = ProfilePic.builder()
                    .image(imageBytes)
                    .contentType("image/png")
                    .uploadedAt(LocalDateTime.now())
                    .user(user)
                    .isDeleted(false)
                    .build();

            profilePicRepository.save(profilePic);

        } catch (IOException e) {
            throw new RuntimeException("Failed to generate profile picture", e);
        }
    }

    // ======================= EXTRACT FIRSTNAME AND LASTNAME =============================

    private String getInitials(String firstName, String lastName) {
        String f = (firstName != null && !firstName.isEmpty()) ? firstName.substring(0, 1).toUpperCase() : "";
        String l = (lastName != null && !lastName.isEmpty()) ? lastName.substring(0, 1).toUpperCase() : "";
        return f + l;
    }

    // ========================= GENERATE RANDOM BG COLOR ================================

    private Color getRandomColor() {
        int r = (int) (Math.random() * 256);
        int g = (int) (Math.random() * 256);
        int b = (int) (Math.random() * 256);
        return new Color(r, g, b);
    }

    // ============================= GET PROFILE IMAGE ====================================

    public ResponseEntity<byte[]> getProfilePicResponse(String username) {
        try {
            // Step 1: Find user
            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found: " + username));

            // Step 2: Check profile picture
            Optional<ProfilePic> profilePicOpt = profilePicRepository.findByUser(user);

            if (profilePicOpt.isPresent()) {
                ProfilePic profilePic = profilePicOpt.get();
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_TYPE, profilePic.getContentType())
                        .body(profilePic.getImage());
            }

            // Step 3: Fallback to default profile image
            ClassPathResource defaultImage = new ClassPathResource("../assets/default-profile.jpg");
            byte[] defaultBytes = defaultImage.getInputStream().readAllBytes();

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_TYPE, MediaType.IMAGE_JPEG_VALUE)
                    .body(defaultBytes);

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(("Error reading default profile image").getBytes());
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(("Profile picture not found for username: " + username).getBytes());
        }
    }
}
