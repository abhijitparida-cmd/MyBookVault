package com.MybookVault.service;


import com.MybookVault.payload.OTPDto;
import com.MybookVault.util.OTPUtil;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class OTPService {

    private final OTPUtil otpUtil;
    private final EmailService emailService;

    public OTPService(OTPUtil otpUtil, EmailService emailService) {
        this.otpUtil = otpUtil;
        this.emailService = emailService;
    }

    private final Map<String, OTPDto> emailOtpStorage = new HashMap<>();

    private static final long OTP_EXPIRY_TIME = 5 * 60 * 1000; // 5 minutes

    // --------------------------  SEND OTP TO EMAIL -------------------------- //

    public void sendOtpForEmail(String email) {
        OTPDto storedOTPData = emailOtpStorage.get(email);
        String otp = otpUtil.generateSixDigitOtp();
        emailOtpStorage.put(email, new OTPDto(otp, System.currentTimeMillis() + OTP_EXPIRY_TIME));
        emailService.sendOtpEmail(email, otp);
    }

    // -------------------------- VALIDATE EMAIL OTP -------------------------- //

    public boolean validateOtpForEmail(String email, String enteredOtp) {
        OTPDto storedOTPData = emailOtpStorage.get(email);
        if (storedOTPData == null) {
            return false;
        }
        if (System.currentTimeMillis() > storedOTPData.getExpiryTime()) {
            emailOtpStorage.remove(email);
            return false;
        }
        if (storedOTPData.getOtp().equals(enteredOtp)) {
            emailOtpStorage.remove(email); // clear otp
            return true;
        }
        return false;
    }
}

