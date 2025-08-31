package com.MybookVault.payload;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JWTDto {

    public String token;

    public String type;
}
