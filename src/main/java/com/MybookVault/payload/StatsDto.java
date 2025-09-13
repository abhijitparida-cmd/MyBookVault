package com.MybookVault.payload;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatsDto {

    private Long booksAvailable;

    private Long activeReaders;

    private Double averageRating;
}
