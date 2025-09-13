package com.MybookVault.controller;

import com.MybookVault.payload.StatsDto;
import com.MybookVault.service.StatsService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/stats")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    // =================================== GET STATS ======================================

    @GetMapping("/get-value")
    public ResponseEntity<?> getStats() {
        return new ResponseEntity<>(statsService.getStatsAllData(), HttpStatus.OK);
    }
}
