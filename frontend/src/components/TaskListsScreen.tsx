import { Button, Card, CardBody, Progress, Spinner } from "@nextui-org/react";
import { ListTodo, Plus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../AppProvider";
import { DEFAULT_PAGE_SIZE } from "../domain/Page";
import PageControls from "./PageControls";

const TaskListsScreen: React.FC = () => {
  const { state, api } = useAppContext();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        await api.fetchTaskLists(page, DEFAULT_PAGE_SIZE);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [page]);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-cyan-300/80">
            Workspace
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            My task lists
          </h1>
          <p className="mt-2 text-slate-400">
            Open a list to manage tasks, or start a new one.
          </p>
        </div>
        <Button
          onPress={() => navigate("/new-task-list")}
          color="primary"
          startContent={<Plus size={18} />}
          className="h-11 font-medium"
        >
          New list
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner color="primary" />
        </div>
      ) : state.taskLists.items.length === 0 ? (
        <Card className="border border-dashed border-white/15 bg-white/5">
          <CardBody className="flex flex-col items-center py-14 text-center">
            <ListTodo className="mb-3 text-cyan-300" size={36} />
            <h2 className="text-lg font-medium">No lists yet</h2>
            <p className="mt-1 max-w-sm text-sm text-slate-400">
              Create your first list and keep related tasks together.
            </p>
            <Button
              className="mt-5"
              color="primary"
              onPress={() => navigate("/new-task-list")}
            >
              Create a list
            </Button>
          </CardBody>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {state.taskLists.items.map((list) => (
            <Card
              key={list.id}
              isPressable
              onPress={() => navigate(`/task-lists/${list.id}`)}
              className="border border-white/10 bg-white/5 hover:border-cyan-300/40"
            >
              <CardBody className="gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold">{list.title}</h2>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                    {list.count ?? 0} tasks
                  </span>
                </div>
                {list.description && (
                  <p className="line-clamp-2 text-sm text-slate-400">
                    {list.description}
                  </p>
                )}
                <Progress
                  value={list.progress ? list.progress * 100 : 0}
                  className="mt-2"
                  color="primary"
                  aria-label={`Progress for ${list.title}`}
                />
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <PageControls
        page={state.taskLists.page}
        totalPages={state.taskLists.totalPages}
        totalElements={state.taskLists.totalElements}
        onChange={setPage}
      />
    </div>
  );
};

export default TaskListsScreen;
