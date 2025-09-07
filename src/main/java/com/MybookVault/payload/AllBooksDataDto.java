package com.MybookVault.payload;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AllBooksDataDto {

    private String categoryName;

    private Integer count;
}
