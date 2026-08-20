package com.projects.Tasks.services.impl;

import com.projects.Tasks.domain.dto.TaskListDto;
import com.projects.Tasks.domain.dto.UserDto;
import com.projects.Tasks.domain.entities.TaskList;
import com.projects.Tasks.domain.entities.User;
import com.projects.Tasks.mappers.TaskListMapper;
import com.projects.Tasks.mappers.UserMapper;
import com.projects.Tasks.repositories.TaskListRepo;
import com.projects.Tasks.repositories.UserRepo;
import com.projects.Tasks.services.TaskListService;
import com.projects.Tasks.services.TaskService;
import com.projects.Tasks.services.UserService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {
    private final UserService userService;
    private final TaskListRepo taskListRepo;
    private final UserRepo userRepo;
    private final TaskListMapper taskListMapper;

    public UserServiceImpl(UserService userService, TaskListRepo taskListRepo, UserRepo userRepo, TaskListMapper taskListMapper
            ) {
        this.userService = userService;
        this.taskListRepo = taskListRepo;
        this.userRepo = userRepo;
        this.taskListMapper = taskListMapper;

    }


    @Override
    public List<TaskListDto> getTaskListsByUser(UUID userId) {
        if(userId==null){
            throw new IllegalArgumentException("userId is null");
        }
        userRepo.findById(userId).orElseThrow(()->new IllegalArgumentException("userId "+userId+" not found"));

return taskListRepo.findByUserId(userId).stream().map(taskListMapper::toDto).toList();

    }

    @Override
    public List<TaskListDto> getTaskListsByUserId(UUID userId) {

    }

    @Override
    public User getUserById(UUID userId) {
        if(userId==null){
            throw new IllegalArgumentException("userId is null");

        }
        return userRepo.findById(userId).orElseThrow(()->new IllegalArgumentException("userId "+userId+" not found"));


    }
}
