package com.projects.Tasks.mappers.impl;

import com.projects.Tasks.domain.dto.taskDto;
import com.projects.Tasks.domain.entities.Task;
import com.projects.Tasks.mappers.TaskMapper;
import org.springframework.stereotype.Component;

@Component
public class TaskMapperImpl implements TaskMapper {

    @Override
    public Task fromDto(taskDto dto) {
      return new Task(
              dto.id(),
              dto.title(),
              dto.description(),
              dto.dueDate(),
              dto.status(),
              dto.priority(),
              null,
            null,
         null
      );

    }

    @Override
    public taskDto toDto(Task task) {
return new taskDto(
        task.getId(),
        task.getTitle(),
        task.getDescription(),
        task.getDueDate(),
        task.getStatus(),
        task.getPriority()
);

    }
}
