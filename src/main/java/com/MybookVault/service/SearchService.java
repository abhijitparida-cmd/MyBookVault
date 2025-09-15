package com.MybookVault.service;

import com.MybookVault.payload.SearchDto;
import com.MybookVault.repository.booksRepository.*;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Base64;
import java.util.Comparator;
import java.util.List;

@Service
public class SearchService {

    private final BiographyRepository biographyRepo;
    private final FictionRepository fictionRepo;
    private final ScienceFictionRepository scienceFictionRepo;
    private final MysteryRepository mysteryRepo;
    private final RomanceRepository romanceRepo;
    private final FantasyRepository fantasyRepo;
    private final HistoryRepository historyRepo;
    private final SelfHelpRepository selfHelpRepo;
    private final ComicsRepository comicsRepo;
    private final NovelsRepository novelsRepo;
    private final PoetryRepository poetryRepo;
    private final StoriesRepository storiesRepo;

    public SearchService(
            BiographyRepository biographyRepo,
            FictionRepository fictionRepo,
            ScienceFictionRepository scienceFictionRepo,
            MysteryRepository mysteryRepo,
            RomanceRepository romanceRepo,
            FantasyRepository fantasyRepo,
            HistoryRepository historyRepo,
            SelfHelpRepository selfHelpRepo,
            ComicsRepository comicsRepo,
            NovelsRepository novelsRepo,
            PoetryRepository poetryRepo,
            StoriesRepository storiesRepo
    ) {
        this.biographyRepo = biographyRepo;
        this.fictionRepo = fictionRepo;
        this.scienceFictionRepo = scienceFictionRepo;
        this.mysteryRepo = mysteryRepo;
        this.romanceRepo = romanceRepo;
        this.fantasyRepo = fantasyRepo;
        this.historyRepo = historyRepo;
        this.selfHelpRepo = selfHelpRepo;
        this.comicsRepo = comicsRepo;
        this.novelsRepo = novelsRepo;
        this.poetryRepo = poetryRepo;
        this.storiesRepo = storiesRepo;
    }

    private String encodeImage(byte[] imageBytes) {
        if (imageBytes == null || imageBytes.length == 0) {
            return null; // frontend fallback will be used
        }
        return Base64.getEncoder().encodeToString(imageBytes);
    }

    public List<SearchDto> searchAll(String query) {
        List<SearchDto> results = new ArrayList<>();

        results.addAll(biographyRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Biography"))
                .toList());

        results.addAll(fictionRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Fiction"))
                .toList());

        results.addAll(scienceFictionRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Science Fiction"))
                .toList());

        results.addAll(mysteryRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Mystery"))
                .toList());

        results.addAll(romanceRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Romance"))
                .toList());

        results.addAll(fantasyRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Fantasy"))
                .toList());

        results.addAll(historyRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "History"))
                .toList());

        results.addAll(selfHelpRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Self Help"))
                .toList());

        results.addAll(comicsRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Comics"))
                .toList());

        results.addAll(novelsRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Novels"))
                .toList());

        results.addAll(poetryRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Poetry"))
                .toList());

        results.addAll(storiesRepo.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(query, query)
                .stream()
                .map(b -> new SearchDto(b.getId(), b.getTitle(), b.getAuthor(), encodeImage(b.getImage()), "Stories"))
                .toList());

        results.sort(
                Comparator.comparing(SearchDto::getCategoryName, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(SearchDto::getTitle, String.CASE_INSENSITIVE_ORDER)
        );

        return results;
    }
}
