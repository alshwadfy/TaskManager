import React, { useEffect, useState } from "react";
import { Button, Input, Textarea, Card } from "@nextui-org/react";
import { ArrowLeft } from "lucide-react";
import { useAppContext } from "../AppProvider";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const CreateUpdateTaskListScreen: React.FC = () => {
  const { state, api } = useAppContext();
  const { listId } = useParams();
  const [isUpdate, setIsUpdate] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("" as string | undefined);
  const navigate = useNavigate();

  const findTaskList = (taskListId: string) =>
    state.taskLists.items.find((tl) => taskListId === tl.id) ?? null;

  const populateTaskList = (taskListId: string) => {
    const taskList = findTaskList(taskListId);
    if (taskList) {
      setTitle(taskList.title);
      setDescription(taskList.description);
      setIsUpdate(true);
    }
  };

  useEffect(() => {
    if (!listId) return;
    const existing = findTaskList(listId);
    if (existing) {
      populateTaskList(listId);
      return;
    }
    api.getTaskList(listId);
  }, [listId, state.taskLists.items]);

  const createUpdateTaskList = async () => {
    try {
      if (isUpdate && listId) {
        await api.updateTaskList(listId, {
          id: listId,
          title,
          description,
          count: undefined,
          progress: undefined,
          tasks: undefined,
        });
      } else {
        await api.createTaskList({
          title,
          description,
          count: undefined,
          progress: undefined,
          tasks: undefined,
        });
      }
      navigate("/");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || err.message);
      } else {
        setError("An unknown error occurred");
      }
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <Button isIconOnly variant="flat" onPress={() => navigate("/")}>
          <ArrowLeft size={18} />
        </Button>
        <h1 className="text-2xl font-semibold">
          {isUpdate ? "Update list" : "New list"}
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
          createUpdateTaskList();
        }}
      >
        <Input
          label="Title"
          placeholder="Weekend errands"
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
        <Button type="submit" color="primary" className="h-11 w-full font-medium">
          {isUpdate ? "Save changes" : "Create list"}
        </Button>
      </form>
    </div>
  );
};

export default CreateUpdateTaskListScreen;
