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

    private String categoryName;

    private UserDto userDto;

    private boolean isFavorite;
}
