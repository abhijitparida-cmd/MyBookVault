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
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import java.awt.*;
import java.awt.geom.Ellipse2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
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

    private static final int MAX_IMAGE_BYTES = 2 * 1024 * 1024;

    /** Called at sign up. */
    public void createProfilePicForUser(User user) {
        ProfilePic profilePic = ProfilePic.builder()
                .image(generateInitialsImage(user))
                .contentType("image/png")
                .uploadedAt(LocalDateTime.now())
                .user(user)
                .isDeleted(false)
                .custom(false)
                .build();

        profilePicRepository.save(profilePic);
    }

    private byte[] generateInitialsImage(User user) {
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
            return baos.toByteArray();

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
        int r = (int) (Math.random() * 160);
        int g = (int) (Math.random() * 160);
        int b = (int) (Math.random() * 160);
        return new Color(r, g, b);
    }

    // ========================== UPDATE / RESET PICTURE ==================================

    @Transactional
    public void updateProfilePic(String username, MultipartFile file) {
        byte[] bytes = validateImage(file);
        save(findUser(username), bytes, file.getContentType(), true);
    }

    /** Puts back the initials picture the user got at sign up. */
    @Transactional
    public void resetToDefault(String username) {
        User user = findUser(username);
        save(user, generateInitialsImage(user), "image/png", false);
    }

    public boolean hasCustomPicture(String username) {
        return userRepository.findByUsername(username)
                .flatMap(profilePicRepository::findByUser)
                .map(p -> Boolean.TRUE.equals(p.getCustom()) && !Boolean.TRUE.equals(p.getIsDeleted()))
                .orElse(false);
    }

    private void save(User user, byte[] bytes, String contentType, boolean custom) {
        ProfilePic pic = profilePicRepository.findByUser(user)
                .orElseGet(() -> ProfilePic.builder().user(user).build());
        pic.setImage(bytes);
        pic.setContentType(contentType);
        pic.setUploadedAt(LocalDateTime.now());
        pic.setIsDeleted(false);
        pic.setCustom(custom);
        profilePicRepository.save(pic);
    }

    private User findUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
    }

    /** Checks the real file content, not only the name or the declared type. */
    private byte[] validateImage(MultipartFile file) {
        if (file.isEmpty() || file.getSize() > MAX_IMAGE_BYTES) throw badImage("Choose an image up to 2 MB.");
        String type = file.getContentType();
        if (!List.of("image/jpeg", "image/png").contains(type == null ? "" : type)) {
            throw badImage("Only JPG and PNG images are supported.");
        }
        try {
            byte[] bytes = file.getBytes();
            try (var stream = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
                var readers = ImageIO.getImageReaders(stream);
                if (!readers.hasNext()) throw badImage("That file is not a valid image.");
                ImageReader reader = readers.next();
                try {
                    reader.setInput(stream);
                    String expected = type.equals("image/png") ? "png" : "jpeg";
                    if (!expected.equalsIgnoreCase(reader.getFormatName())) throw badImage("That file is not a valid image.");
                    if ((long) reader.getWidth(0) * reader.getHeight(0) > 16_000_000L) {
                        throw badImage("Use a smaller image, up to 16 megapixels.");
                    }
                    reader.read(0);
                } finally {
                    reader.dispose();
                }
            }
            return bytes;
        } catch (IOException e) {
            throw badImage("The image could not be read.");
        }
    }

    private ResponseStatusException badImage(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    // ============================= GET PROFILE IMAGE ====================================

    public ResponseEntity<byte[]> getProfilePicResponse(String username) {
        try {
            // Step 1: Find user
            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found: " + username));

            // Step 2: Check profile picture
            Optional<ProfilePic> profilePicOpt = profilePicRepository.findByUser(user);

            if (profilePicOpt.isPresent() && !Boolean.TRUE.equals(profilePicOpt.get().getIsDeleted())) {
                ProfilePic profilePic = profilePicOpt.get();
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_TYPE, profilePic.getContentType())
                        .header(HttpHeaders.CACHE_CONTROL, "no-store")
                        .body(profilePic.getImage());
            }

            // Step 3: Fallback to default profile image
            ClassPathResource defaultImage = new ClassPathResource("static/assets/default-profile.jpg");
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
