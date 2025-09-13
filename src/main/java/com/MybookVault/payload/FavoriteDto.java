package com.MybookVault.payload;

import com.MybookVault.entity.User;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FavoriteDto {

    private Long bookId;

    private String category;

    private UserDto userDto;
}
