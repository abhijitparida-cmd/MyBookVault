package com.MybookVault.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
public class OTPUtil {

    private final SecureRandom random = new SecureRandom();

    public String generateSixDigitOtp() {
        return String.format("%06d", random.nextInt(1_000_000));
    }
}
