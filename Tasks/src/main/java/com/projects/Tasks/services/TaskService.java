package com.projects.Tasks.services;

import com.projects.Tasks.domain.entities.Task;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TaskService{

    List<Task> listTasks(UUID listTaskId);
    Task Createtask(UUID taskListId,Task task);
    Optional<Task> findTaskById(UUID taskListId,UUID taskId);
    Task UpdateTask(UUID taskListId,UUID taskID,Task task);
    void DeleteTaskWithListId(UUID taskListId,UUID taskID);
}
