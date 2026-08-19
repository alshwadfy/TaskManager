package com.projects.Tasks.Controller;

import com.projects.Tasks.domain.dto.taskDto;
import com.projects.Tasks.domain.entities.Task;
import com.projects.Tasks.mappers.TaskMapper;
import com.projects.Tasks.services.TaskService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping(path = "api/task-lists/{task_list_id}/tasks")
public class TasksController {
    private final TaskService taskService;
    private final TaskMapper taskMapper;


    public TasksController(TaskService taskService, TaskMapper taskMapper) {
        this.taskService = taskService;
        this.taskMapper = taskMapper;
    }

    @GetMapping
    public List<taskDto> getTaskList(@PathVariable("task_list_id") UUID task_list_id) {
    return taskService.listTasks(task_list_id)
            .stream()
            .map(taskMapper::toDto)
            .toList();
    }

    @PostMapping
    public taskDto Createtask(@PathVariable("task_list_id") UUID task_list_id,
                              @RequestBody taskDto taskDto) {
        Task  taskCreated= taskService.Createtask(task_list_id,
                taskMapper.fromDto(taskDto));
        return taskMapper.toDto(taskCreated);

    }
    @PutMapping(path = "{task_id}")
    public taskDto UpdateTask(@PathVariable("task_list_id") UUID taskListId,
                              @PathVariable("task_id") UUID taskId,
                              @RequestBody taskDto taskDto
                              ){
        Task updated =taskService.UpdateTask(taskListId,taskId,taskMapper.fromDto(taskDto));
        return taskMapper.toDto(updated);


    }
    @DeleteMapping(path = "{task_id}")
    public void DeleteTask(
            @PathVariable("task_list_id") UUID taskListId,
            @PathVariable("task_id") UUID taskId
    )
    {
        taskService.DeleteTaskWithListId(taskListId,taskId);
    }

    @GetMapping(path = "{task_id}")
    public Optional<taskDto> GetTask(
            @PathVariable("task_list_id")UUID taskListId
            ,@PathVariable("task_id") UUID taskId){
        return taskService.findTaskById(taskListId,taskId).map(taskMapper::toDto);
    }
}
