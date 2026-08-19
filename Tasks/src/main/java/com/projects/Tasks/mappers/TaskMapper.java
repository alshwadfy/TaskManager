package com.projects.Tasks.mappers;

import com.projects.Tasks.domain.dto.taskDto;
import com.projects.Tasks.domain.entities.Task;

public interface TaskMapper {

    Task fromDto(taskDto dto);

    taskDto toDto(Task task);
}
