package com.MybookVault.controller;

import com.MybookVault.payload.SearchDto;
import com.MybookVault.service.SearchService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/search")
public class SearchController {

    private final SearchService dashboardSearchService;

    public SearchController(SearchService dashboardSearchService) {
        this.dashboardSearchService = dashboardSearchService;
    }

    @GetMapping("/all-search")
    public List<SearchDto> searchAll(@RequestParam("query") String query) {
        return dashboardSearchService.searchAll(query);
    }
}
