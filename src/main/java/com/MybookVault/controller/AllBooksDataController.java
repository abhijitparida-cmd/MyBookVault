package com.MybookVault.controller;

import com.MybookVault.payload.AllBooksDataDto;
import com.MybookVault.service.AllBooksDataService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/books")
public class AllBooksDataController {

    private final AllBooksDataService service;

    public AllBooksDataController(AllBooksDataService service) {
        this.service = service;
    }

    @GetMapping("/count-by-bookName")
    public ResponseEntity<List<AllBooksDataDto>> getAllCategoriesWithCounts() {
        return ResponseEntity.ok(service.getAllCategoriesWithCounts());
    }
}
