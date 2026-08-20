package com.projects.Tasks.Controller;

import com.projects.Tasks.domain.dto.TaskListDto;
import com.projects.Tasks.domain.entities.TaskList;
import com.projects.Tasks.services.TaskListService;
import com.projects.Tasks.mappers.TaskListMapper;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping(path = "api/task-lists")
public class TaskListController {
    private final TaskListService taskListService;
    private final TaskListMapper taskListMapper;

    public TaskListController(TaskListService taskListService, TaskListMapper taskListMapper) {
        this.taskListService = taskListService;
        this.taskListMapper = taskListMapper;
    }

    @GetMapping
    public List<TaskListDto> getTaskLists() {
       return taskListService.listTaskList()
                .stream()
                .map(taskListMapper::toDto)
                .toList();


    }
    @PostMapping
    public TaskListDto addTaskList(@RequestBody TaskListDto taskListDto ,@RequestBody UUID userId) {
        TaskList created = taskListService.CreateTaskList(
                 taskListMapper.fromDto(taskListDto)
                ,userId
        );
        return taskListMapper.toDto(created);

    }
    @GetMapping(path = "/{task_list_id}")
    public Optional<TaskListDto> getTaskListById(@PathVariable("task_list_id") UUID taskListId) {
        return taskListService.getTaskListById(taskListId).map(taskListMapper::toDto);

    }
    @PutMapping(path = "/{task_list_id}")
    public TaskListDto updateTaskList(
            @PathVariable("task_list_id")UUID uuid,
            @RequestBody TaskListDto taskListDto
    ){
       TaskList updatedTaskList = taskListService.updateTaskList(
                uuid,
                taskListMapper.fromDto(taskListDto)

        );
        return taskListMapper.toDto(updatedTaskList);


    }

    @DeleteMapping(path = "/{task_lis_id}")
    public void deleteTaskList(@PathVariable("task_lis_id") UUID taskListId) {
        taskListService.deleteTaskList(taskListId);

    }
}
