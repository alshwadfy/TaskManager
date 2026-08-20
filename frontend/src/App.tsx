import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import TaskLists from "./components/TaskListsScreen";
import CreateUpdateTaskListScreen from "./components/CreateUpdateTaskListScreen";
import TaskListScreen from "./components/TasksScreen";
import CreateUpdateTaskScreen from "./components/CreateUpdateTaskScreen";
import LoginScreen from "./components/LoginScreen";
import RegisterScreen from "./components/RegisterScreen";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import AppLayout from "./components/AppLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/register" element={<RegisterScreen />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<TaskLists />} />
            <Route path="/new-task-list" element={<CreateUpdateTaskListScreen />} />
            <Route
              path="/edit-task-list/:listId"
              element={<CreateUpdateTaskListScreen />}
            />
            <Route path="/task-lists/:listId" element={<TaskListScreen />} />
            <Route
              path="/task-lists/:listId/new-task"
              element={<CreateUpdateTaskScreen />}
            />
            <Route
              path="/task-lists/:listId/edit-task/:taskId"
              element={<CreateUpdateTaskScreen />}
            />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
