package com.MybookVault.payload;

import lombok.Getter;

@Getter
public class OTPDto {

    private final String otp;

    private final long expiryTime;

    public OTPDto(String otp, long expiryTime) {
        this.otp = otp;
        this.expiryTime = expiryTime;
    }

}
