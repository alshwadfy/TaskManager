import React, { useEffect, useState } from "react";
import { Button, Input, Textarea, Card, Chip, Spinner } from "@nextui-org/react";
import { ArrowLeft } from "lucide-react";
import { useAppContext } from "../AppProvider";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { TaskPriority } from "../domain/TaskPriority";
import { DatePicker } from "@nextui-org/date-picker";
import { TaskStatus } from "../domain/TaskStatus";
import { parseDate } from "@internationalized/date";

const CreateUpdateTaskScreen: React.FC = () => {
  const { state, api } = useAppContext();
  const { listId, taskId } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(Boolean(taskId));
  const [isUpdate, setIsUpdate] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [priority, setPriority] = useState(TaskPriority.MEDIUM);
  const [status, setStatus] = useState<TaskStatus | undefined>(undefined);

  useEffect(() => {
    const loadInitialData = async () => {
      if (!listId || !taskId) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        if (!state.taskLists.items.find((tl) => tl.id === listId)) {
          await api.getTaskList(listId);
        }
        await api.getTask(listId, taskId);
        setIsUpdate(true);
      } catch (loadError) {
        if (axios.isAxiosError(loadError)) {
          setError(loadError.response?.data?.message || loadError.message);
        } else {
          setError("Could not load this task");
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, [listId, taskId]);

  useEffect(() => {
    if (!listId || !taskId) return;
    const task = state.tasks[listId]?.items.find((t) => t.id === taskId);
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description || "");
    setDueDate(task.dueDate ? new Date(task.dueDate) : undefined);
    setPriority(task.priority || TaskPriority.MEDIUM);
    setStatus(task.status);
  }, [listId, taskId, state.tasks]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const createUpdateTask = async () => {
    if (isSubmitting || !listId) return;

    setIsSubmitting(true);
    try {
      if (isUpdate && taskId) {
        await api.updateTask(listId, taskId, {
          id: taskId,
          title,
          description,
          dueDate,
          priority,
          status,
        });
      } else {
        await api.createTask(listId, {
          title,
          description,
          dueDate,
          priority,
          status: undefined,
        });
      }

      navigate(`/task-lists/${listId}`);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || err.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateForPicker = (date: Date | undefined) => {
    if (!date) return undefined;
    return date.toISOString().split("T")[0];
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner color="primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button
          isIconOnly
          variant="flat"
          onPress={() => navigate(`/task-lists/${listId}`)}
        >
          <ArrowLeft size={18} />
        </Button>
        <h1 className="text-2xl font-semibold">
          {isUpdate ? "Update task" : "New task"}
        </h1>
      </div>
      {error && (
        <Card className="mb-4 border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {error}
        </Card>
      )}
      <form
        className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          createUpdateTask();
        }}
      >
        <Input
          label="Title"
          placeholder="Call the electrician"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          isRequired
        />
        <Textarea
          label="Description"
          placeholder="Optional details"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <DatePicker
          label="Due date (optional)"
          defaultValue={
            dueDate ? parseDate(formatDateForPicker(dueDate)!) : undefined
          }
          onChange={(newDate) =>
            setDueDate(newDate ? new Date(newDate.toString()) : undefined)
          }
        />
        <div className="flex flex-wrap gap-2">
          {Object.values(TaskPriority).map((p) => (
            <Chip
              key={p}
              color={priority === p ? "primary" : "default"}
              variant={priority === p ? "solid" : "flat"}
              onClick={() => setPriority(p)}
              className="cursor-pointer"
            >
              {p}
            </Chip>
          ))}
        </div>
        <Button type="submit" color="primary" className="h-11 w-full font-medium">
          {isUpdate ? "Save changes" : "Create task"}
        </Button>
      </form>
    </div>
  );
};

export default CreateUpdateTaskScreen;
