package com.projects.Tasks.mappers.impl;

import com.projects.Tasks.domain.dto.UserDto;
import com.projects.Tasks.domain.entities.User;
import com.projects.Tasks.mappers.UserMapper;

public class UserMapperImpl implements UserMapper {
private final TaskListImpl taskListImpl;

    public UserMapperImpl(TaskListImpl taskListImpl) {
        this.taskListImpl = taskListImpl;
    }

    @Override
    public UserDto toDto(User user) {
        return new UserDto(
                user.getUserId(),
                user.getEmail(),
                user.getTaskLists().stream().map(taskListImpl::toDto).toList()
        );
    }


}
