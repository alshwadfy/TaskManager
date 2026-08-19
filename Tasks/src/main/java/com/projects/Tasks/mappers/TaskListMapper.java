package com.projects.Tasks.mappers;

import com.projects.Tasks.domain.dto.taskListDto;
import com.projects.Tasks.domain.entities.TaskList;

public interface TaskListMapper {

    TaskList fromDto(taskListDto taskListDto);
    taskListDto toDto(TaskList taskList);


}
