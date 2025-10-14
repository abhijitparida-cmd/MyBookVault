package com.MybookVault.payload;

import com.MybookVault.entity.User;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartDto {

    private String categoryName;

    private int quantity;

    private BooksDto booksDto;

    private boolean isRemoved;

    private UserDto userDto;
}
