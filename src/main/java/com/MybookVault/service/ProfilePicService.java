package com.MybookVault.service;

import com.MybookVault.entity.ProfilePic;
import com.MybookVault.entity.User;
import com.MybookVault.repository.ProfilePicRepository;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.geom.Ellipse2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;

@Service
public class ProfilePicService {

    private final ProfilePicRepository profilePicRepository;

    public ProfilePicService(ProfilePicRepository profilePicRepository) {
        this.profilePicRepository = profilePicRepository;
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
            int textHeight = fm.getAscent();

            int x = (size - textWidth) / 2;
            int y = (size + textHeight) / 2 - 15;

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


}
