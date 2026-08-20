import { parseDate } from "@internationalized/date";
import {
  Button,
  Checkbox,
  DateInput,
  Progress,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import { ArrowLeft, Edit, Plus, Trash } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppContext } from "../AppProvider";
import { DEFAULT_TASK_PAGE_SIZE } from "../domain/Page";
import Task from "../domain/Task";
import { TaskStatus } from "../domain/TaskStatus";
import PageControls from "./PageControls";

const TasksScreen: React.FC = () => {
  const { state, api } = useAppContext();
  const { listId } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const navigate = useNavigate();

  const taskList = state.taskLists.items.find((tl) => listId === tl.id);
  const taskPage = listId ? state.tasks[listId] : undefined;

  useEffect(() => {
    const loadInitialData = async () => {
      if (!listId) return;

      setIsLoading(true);
      try {
        if (!taskList) {
          await api.getTaskList(listId);
        }
        try {
          await api.fetchTasks(listId, page, DEFAULT_TASK_PAGE_SIZE);
        } catch {
          // Tasks may not exist yet for a new list.
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, [listId, page]);

  const completionPercentage = React.useMemo(() => {
    const tasks = taskPage?.items || [];
    const closed = tasks.filter((task) => task.status === TaskStatus.CLOSED).length;
    return tasks.length > 0 ? (closed / tasks.length) * 100 : 0;
  }, [taskPage]);

  const toggleStatus = async (task: Task) => {
    if (!listId || !task.id) return;
    const updatedTask = {
      ...task,
      status:
        task.status === TaskStatus.CLOSED ? TaskStatus.OPEN : TaskStatus.CLOSED,
    };
    await api.updateTask(listId, task.id, updatedTask);
    await api.fetchTasks(listId, page, DEFAULT_TASK_PAGE_SIZE);
  };

  const deleteTaskList = async () => {
    if (!listId) return;
    await api.deleteTaskList(listId);
    navigate("/");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner color="primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Button isIconOnly variant="flat" onPress={() => navigate("/")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-semibold">
            {taskList ? taskList.title : "Task list"}
          </h1>
          {taskList?.description && (
            <p className="truncate text-sm text-slate-400">
              {taskList.description}
            </p>
          )}
        </div>
        <Button
          isIconOnly
          variant="flat"
          onPress={() => navigate(`/edit-task-list/${listId}`)}
        >
          <Edit className="h-4 w-4" />
        </Button>
      </div>

      <Progress
        value={completionPercentage}
        className="mb-5"
        color="primary"
        aria-label="Task completion progress"
      />

      <Button
        color="primary"
        className="mb-5 h-11 w-full font-medium sm:w-auto"
        startContent={<Plus className="h-4 w-4" />}
        onPress={() => navigate(`/task-lists/${listId}/new-task`)}
      >
        Add task
      </Button>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        <Table
          className="w-full"
          aria-label="Tasks list"
          removeWrapper
          classNames={{ th: "bg-transparent text-slate-400", td: "py-3" }}
        >
          <TableHeader>
            <TableColumn>Done</TableColumn>
            <TableColumn>Title</TableColumn>
            <TableColumn>Priority</TableColumn>
            <TableColumn>Due date</TableColumn>
            <TableColumn>Actions</TableColumn>
          </TableHeader>
          <TableBody emptyContent="No tasks on this page yet.">
            {(taskPage?.items || []).map((task) => (
              <TableRow key={task.id}>
                <TableCell>
                  <Checkbox
                    isSelected={TaskStatus.CLOSED === task.status}
                    onValueChange={() => toggleStatus(task)}
                    aria-label={`Mark task "${task.title}" as ${
                      TaskStatus.CLOSED === task.status ? "open" : "closed"
                    }`}
                  />
                </TableCell>
                <TableCell className="font-medium">{task.title}</TableCell>
                <TableCell>
                  <span className="rounded-full bg-white/10 px-2 py-1 text-xs">
                    {task.priority}
                  </span>
                </TableCell>
                <TableCell>
                  {task.dueDate && (
                    <DateInput
                      isDisabled
                      defaultValue={parseDate(
                        new Date(task.dueDate).toISOString().split("T")[0]
                      )}
                      aria-label={`Due date for task "${task.title}"`}
                    />
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      isIconOnly
                      variant="light"
                      onPress={() =>
                        navigate(`/task-lists/${listId}/edit-task/${task.id}`)
                      }
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      isIconOnly
                      variant="light"
                      color="danger"
                      onPress={() =>
                        task.id && api.deleteTask(listId!, task.id)
                      }
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <PageControls
        page={taskPage?.page ?? 0}
        totalPages={taskPage?.totalPages ?? 0}
        totalElements={taskPage?.totalElements ?? 0}
        onChange={setPage}
      />

      <div className="mt-8 flex justify-end">
        <Button color="danger" variant="flat" onPress={deleteTaskList}>
          Delete list
        </Button>
      </div>
    </div>
  );
};

export default TasksScreen;
