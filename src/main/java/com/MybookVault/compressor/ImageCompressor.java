package com.MybookVault.compressor;

import org.springframework.web.multipart.MultipartFile;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;

public class ImageCompressor {

    public static byte[] compressImage(MultipartFile imageFile, float quality) throws IOException {
        String formatName = getFormatName(imageFile);

        BufferedImage originalImage = ImageIO.read(imageFile.getInputStream());
        ByteArrayOutputStream baos = new ByteArrayOutputStream();

        Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName(formatName);
        if (!writers.hasNext()) {
            // fallback: return raw image bytes
            return imageFile.getBytes();
        }

        ImageWriter writer = writers.next();
        ImageWriteParam writeParam = writer.getDefaultWriteParam();

        // Only JPEG supports adjustable compression quality
        if ("jpeg".equalsIgnoreCase(formatName)) {
            if (writeParam.canWriteCompressed()) {
                writeParam.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                writeParam.setCompressionQuality(quality); // 0.0 to 1.0
            }
        }

        try (ImageOutputStream ios = ImageIO.createImageOutputStream(baos)) {
            writer.setOutput(ios);
            writer.write(null, new IIOImage(originalImage, null, null), writeParam);
        }

        writer.dispose();
        return baos.toByteArray();
    }

    private static String getFormatName(MultipartFile imageFile) {
        String contentType = imageFile.getContentType(); // e.g. "image/jpeg"
        String formatName = "jpg"; // default

        if (contentType != null) {
            contentType = contentType.toLowerCase();
            if (contentType.contains("png")) {
                formatName = "png";
            } else if (contentType.contains("gif")) {
                formatName = "gif";
            } else if (contentType.contains("bmp")) {
                formatName = "bmp";
            } else if (contentType.contains("jpeg") || contentType.contains("jpg") || contentType.contains("pjpeg")) {
                formatName = "jpeg";
            }
        }

        return formatName;
    }
}
