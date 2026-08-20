package com.projects.Tasks.services;

import com.projects.Tasks.domain.entities.TaskList;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TaskListService {
    List<TaskList> listTaskList();
    TaskList createTaskList(TaskList taskList,UUID userId);
    Optional<TaskList> getTaskListById(UUID id);
    TaskList updateTaskList(UUID taskListid, TaskList taskList);
    void deleteTaskList(UUID id);
   List<TaskList> findByUserId(UUID userId);
}
