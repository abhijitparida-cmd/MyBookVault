package com.MybookVault.payload;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponse {

    private boolean success;

    private String message;

    private String token;

    private UserDto userDto;
}
