import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useMemo,
} from "react";
import axios from "axios";
import TaskList from "./domain/TaskList";
import Task from "./domain/Task";
import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_TASK_PAGE_SIZE,
  emptyPage,
  PageState,
  parsePage,
  SpringPage,
} from "./domain/Page";
import { useAuth } from "./auth/AuthProvider";

interface AppState {
  taskLists: PageState<TaskList>;
  tasks: { [taskListId: string]: PageState<Task> };
}

type Action =
    | { type: "FETCH_TASKLISTS"; payload: PageState<TaskList> }
    | { type: "GET_TASKLIST"; payload: TaskList }
    | { type: "CREATE_TASKLIST"; payload: TaskList }
    | { type: "UPDATE_TASKLIST"; payload: TaskList }
    | { type: "DELETE_TASKLIST"; payload: string }
    | {
  type: "FETCH_TASKS";
  payload: { taskListId: string; page: PageState<Task> };
}
    | { type: "CREATE_TASK"; payload: { taskListId: string; task: Task } }
    | { type: "GET_TASK"; payload: { taskListId: string; task: Task } }
    | {
  type: "UPDATE_TASK";
  payload: { taskListId: string; taskId: string; task: Task };
}
    | { type: "DELETE_TASK"; payload: { taskListId: string; taskId: string } }
    | { type: "RESET" };

const FETCH_TASKLISTS = "FETCH_TASKLISTS";
const GET_TASKLIST = "GET_TASKLIST";
const CREATE_TASKLIST = "CREATE_TASKLIST";
const UPDATE_TASKLIST = "UPDATE_TASKLIST";
const DELETE_TASKLIST = "DELETE_TASKLIST";
const FETCH_TASKS = "FETCH_TASKS";
const CREATE_TASK = "CREATE_TASK";
const GET_TASK = "GET_TASK";
const UPDATE_TASK = "UPDATE_TASK";
const DELETE_TASK = "DELETE_TASK";
const RESET = "RESET";

const reducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case FETCH_TASKLISTS:
      return { ...state, taskLists: action.payload };
    case GET_TASKLIST:
      return {
        ...state,
        taskLists: {
          ...state.taskLists,
          items: state.taskLists.items.some((wl) => wl.id === action.payload.id)
              ? state.taskLists.items.map((wl) =>
                  wl.id === action.payload.id ? action.payload : wl
              )
              : [...state.taskLists.items, action.payload],
        },
      };
    case CREATE_TASKLIST:
      return {
        ...state,
        taskLists: {
          ...state.taskLists,
          items: [action.payload, ...state.taskLists.items],
          totalElements: state.taskLists.totalElements + 1,
        },
      };
    case UPDATE_TASKLIST:
      return {
        ...state,
        taskLists: {
          ...state.taskLists,
          items: state.taskLists.items.map((wl) =>
              wl.id === action.payload.id ? action.payload : wl
          ),
        },
      };
    case DELETE_TASKLIST:
      return {
        ...state,
        taskLists: {
          ...state.taskLists,
          items: state.taskLists.items.filter((wl) => wl.id !== action.payload),
          totalElements: Math.max(0, state.taskLists.totalElements - 1),
        },
      };
    case FETCH_TASKS:
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.payload.taskListId]: action.payload.page,
        },
      };
    case CREATE_TASK:
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.payload.taskListId]: {
            ...(state.tasks[action.payload.taskListId] ||
                emptyPage<Task>(DEFAULT_TASK_PAGE_SIZE)),
            items: [
              ...(state.tasks[action.payload.taskListId]?.items || []),
              action.payload.task,
            ],
            totalElements:
                (state.tasks[action.payload.taskListId]?.totalElements || 0) + 1,
          },
        },
      };
    case GET_TASK: {
      const existing =
          state.tasks[action.payload.taskListId] ||
          emptyPage<Task>(DEFAULT_TASK_PAGE_SIZE);
      const taskExists = existing.items.some(
          (task) => task.id === action.payload.task.id
      );
      const updatedItems = taskExists
          ? existing.items.map((task) =>
              task.id === action.payload.task.id ? action.payload.task : task
          )
          : [...existing.items, action.payload.task];

      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.payload.taskListId]: { ...existing, items: updatedItems },
        },
      };
    }
    case UPDATE_TASK: {
      const existing = state.tasks[action.payload.taskListId];
      if (!existing) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.payload.taskListId]: {
            ...existing,
            items: existing.items.map((task) =>
                task.id === action.payload.taskId ? action.payload.task : task
            ),
          },
        },
      };
    }
    case DELETE_TASK: {
      const existing = state.tasks[action.payload.taskListId];
      if (!existing) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.payload.taskListId]: {
            ...existing,
            items: existing.items.filter(
                (task) => task.id !== action.payload.taskId
            ),
            totalElements: Math.max(0, existing.totalElements - 1),
          },
        },
      };
    }
    case RESET:
      return initialState;
    default:
      return state;
  }
};

const initialState: AppState = {
  taskLists: emptyPage<TaskList>(DEFAULT_PAGE_SIZE),
  tasks: {},
};

interface AppContextType {
  state: AppState;
  api: {
    fetchTaskLists: (page?: number, size?: number) => Promise<void>;
    getTaskList: (id: string) => Promise<void>;
    createTaskList: (taskList: Omit<TaskList, "id">) => Promise<void>;
    updateTaskList: (id: string, taskList: TaskList) => Promise<void>;
    deleteTaskList: (id: string) => Promise<void>;
    fetchTasks: (
        taskListId: string,
        page?: number,
        size?: number
    ) => Promise<void>;
    createTask: (
        taskListId: string,
        task: Omit<Task, "id" | "taskListId">
    ) => Promise<void>;
    getTask: (taskListId: string, taskId: string) => Promise<void>;
    updateTask: (
        taskListId: string,
        taskId: string,
        task: Task
    ) => Promise<void>;
    deleteTask: (taskListId: string, taskId: string) => Promise<void>;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const authHeaders = () => {
  const token = localStorage.getItem("taskflow.token");
  return {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
                                                                       children,
                                                                     }) => {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(reducer, initialState);

  const requireUserId = () => {
    if (!user?.id) {
      throw new Error("You need to be signed in");
    }
    return user.id;
  };

  useEffect(() => {
    if (!user) {
      dispatch({ type: RESET });
    }
  }, [user]);

  const api: AppContextType["api"] = useMemo(
      () => ({
        fetchTaskLists: async (page = 0, size = DEFAULT_PAGE_SIZE) => {
          const userId = requireUserId();
          const response = await axios.get<SpringPage<TaskList> | TaskList[]>(
              "/api/task-lists",
              { ...authHeaders(), params: { userId, page, size } }
          );
          dispatch({
            type: FETCH_TASKLISTS,
            payload: parsePage(response.data, size),
          });
        },
        getTaskList: async (id: string) => {
          const response = await axios.get<TaskList>(
              `/api/task-lists/${id}`,
              authHeaders()
          );
          dispatch({ type: GET_TASKLIST, payload: response.data });
        },
        createTaskList: async (taskList) => {
          const userId = requireUserId();
          const response = await axios.post<TaskList>(
              "/api/task-lists",
              taskList,
              { ...authHeaders(), params: { userId } }
          );
          dispatch({ type: CREATE_TASKLIST, payload: response.data });
        },
        getTask: async (taskListId: string, taskId: string) => {
          const response = await axios.get<Task>(
              `/api/task-lists/${taskListId}/tasks/${taskId}`,
              authHeaders()
          );
          dispatch({
            type: GET_TASK,
            payload: { taskListId, task: response.data },
          });
        },
        updateTaskList: async (id, taskList) => {
          const response = await axios.put<TaskList>(
              `/api/task-lists/${id}`,
              taskList,
              authHeaders()
          );
          dispatch({ type: UPDATE_TASKLIST, payload: response.data });
        },
        deleteTaskList: async (id) => {
          await axios.delete(`/api/task-lists/${id}`, authHeaders());
          dispatch({ type: DELETE_TASKLIST, payload: id });
        },
        fetchTasks: async (
            taskListId,
            page = 0,
            size = DEFAULT_TASK_PAGE_SIZE
        ) => {
          const response = await axios.get<SpringPage<Task> | Task[]>(
              `/api/task-lists/${taskListId}/tasks`,
              { ...authHeaders(), params: { page, size } }
          );
          dispatch({
            type: FETCH_TASKS,
            payload: { taskListId, page: parsePage(response.data, size) },
          });
        },
        createTask: async (taskListId, task) => {
          const response = await axios.post<Task>(
              `/api/task-lists/${taskListId}/tasks`,
              task,
              authHeaders()
          );
          dispatch({
            type: CREATE_TASK,
            payload: { taskListId, task: response.data },
          });
        },
        updateTask: async (taskListId, taskId, task) => {
          const response = await axios.put<Task>(
              `/api/task-lists/${taskListId}/tasks/${taskId}`,
              task,
              authHeaders()
          );
          dispatch({
            type: UPDATE_TASK,
            payload: { taskListId, taskId, task: response.data },
          });
        },
        deleteTask: async (taskListId, taskId) => {
          await axios.delete(
              `/api/task-lists/${taskListId}/tasks/${taskId}`,
              authHeaders()
          );
          dispatch({ type: DELETE_TASK, payload: { taskListId, taskId } });
        },
      }),
      [user]
  );

  const value = useMemo(() => ({ state, api }), [state, api]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};