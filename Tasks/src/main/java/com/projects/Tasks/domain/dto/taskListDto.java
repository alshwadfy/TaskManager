package com.projects.Tasks.domain.dto;

import java.util.List;
import java.util.UUID;

public record taskListDto(
        UUID id,
        String title,
        String description,
        Integer count,
        Double progress,
        List<taskDto> tasks
) {
}
