package com.MybookVault.compressor;

import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Base64;
import java.util.zip.DeflaterOutputStream;

public class PdfCompressor {

    public static byte[] compressPdf(MultipartFile pdfFile) throws Exception {
        try (InputStream inputStream = pdfFile.getInputStream();
             ByteArrayOutputStream baos = new ByteArrayOutputStream();
             DeflaterOutputStream dos = new DeflaterOutputStream(baos)) {

            byte[] buffer = new byte[4096];
            int len;
            while ((len = inputStream.read(buffer)) != -1) {
                dos.write(buffer, 0, len);
            }
            dos.finish();
            return baos.toByteArray();
        }
    }

    public static String compressToBase64(MultipartFile pdfFile) throws Exception {
        byte[] compressedBytes = compressPdf(pdfFile);
        return Base64.getEncoder().encodeToString(compressedBytes);
    }
}
