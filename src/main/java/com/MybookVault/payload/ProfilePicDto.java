package com.MybookVault.payload;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProfilePicDto {

    private UserDto userDto;

    private String base64Image;

    private String contentType;

    private LocalDateTime uploadedAt;

    private Boolean isDeleted;
}
