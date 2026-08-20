package com.projects.Tasks.services.impl;

import com.projects.Tasks.domain.entities.TaskList;
import com.projects.Tasks.repositories.TaskListRepo;
import com.projects.Tasks.services.TaskListService;
import com.projects.Tasks.services.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class TaskListServiceImpl implements TaskListService {

    private final TaskListRepo taskListRepo;
    private final UserService userService;

    public TaskListServiceImpl(TaskListRepo taskListRepo, UserService userService) {
        this.taskListRepo = taskListRepo;
        this.userService = userService;
    }
    @Override
    public List<TaskList> listTaskList() {
        return taskListRepo.findAll();
    }

    @Override
    public TaskList CreateTaskList(TaskList taskList,UUID userId) {
        if(null != taskList.getId()){
            throw new IllegalArgumentException("TaskList id already exists");
        }
        if(null == taskList.getTitle() || taskList.getTitle().isBlank()){

            throw new IllegalArgumentException("TaskList title MUST exist");
        }
        LocalDateTime now = LocalDateTime.now();
        return taskListRepo.save( new TaskList(
                null,
                taskList.getTitle(),
                taskList.getDescription(),
                null,
                now,
                now,
                userService.getUserById(userId)

        ));


    }



    @Override
    public TaskList updateTaskList(UUID taskListid, TaskList taskList) {
        TaskList oldTaskList =taskListRepo.findById(taskListid).orElseThrow(
                ()-> new IllegalArgumentException("TaskList id not found"));

     if(null == taskList.getTitle() || taskList.getTitle().isBlank()){
         throw new IllegalArgumentException("TaskList title MUST exist");
     }
     if(null == taskList.getDescription() || taskList.getDescription().isBlank()){
         throw new IllegalArgumentException("TaskList description MUST exist");
     }
     LocalDateTime updatedTime = LocalDateTime.now();
     oldTaskList.setTitle(taskList.getTitle());
     oldTaskList.setDescription(taskList.getDescription());
     oldTaskList.setUpdated(updatedTime);
     return taskListRepo.save(oldTaskList);

    }

    @Override
    public void deleteTaskList(UUID id) {
        taskListRepo.deleteById(id);

    }


}
