package com.projects.Tasks.Controller;

import com.projects.Tasks.domain.dto.taskListDto;
import com.projects.Tasks.domain.entities.TaskList;
import com.projects.Tasks.services.TaskListService;
import com.projects.Tasks.mappers.TaskListMapper;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;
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
    public List<taskListDto> getTaskLists() {
       return taskListService.listTaskList()
                .stream()
                .map(taskListMapper::toDto)
                .toList();


    }
    @PostMapping
    public taskListDto addTaskList(@RequestBody taskListDto taskListDto) {
        TaskList created = taskListService.CreateTaskList(
                 taskListMapper.fromDto(taskListDto)
        );
        return taskListMapper.toDto(created);

    }
    @GetMapping(path = "/{task_list_id}")
    public Optional<taskListDto> getTaskListById(@PathVariable("task_list_id") UUID taskListId) {
        return taskListService.getTaskListById(taskListId).map(taskListMapper::toDto);

    }
    @PutMapping(path = "/{task_list_id}")
    public taskListDto updateTaskList(
            @PathVariable("task_list_id")UUID uuid,
            @RequestBody taskListDto taskListDto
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
