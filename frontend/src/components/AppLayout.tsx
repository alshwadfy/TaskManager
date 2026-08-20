import { Avatar, Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@nextui-org/react";
import { CheckSquare, LogOut } from "lucide-react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen w-full bg-app text-foreground">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070b14]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <button
            className="flex items-center gap-2"
            onClick={() => navigate("/")}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400 text-slate-950">
              <CheckSquare size={18} />
            </span>
            <span className="text-lg font-semibold tracking-tight">TaskFlow</span>
          </button>
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Button variant="light" className="min-w-0 px-2">
                <Avatar
                  name={user?.name || user?.email}
                  size="sm"
                  className="bg-cyan-400/20 text-cyan-200"
                />
                <span className="hidden sm:inline text-sm text-slate-300">
                  {user?.name}
                </span>
              </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label="Account">
              <DropdownItem key="email" isReadOnly className="opacity-70">
                {user?.email}
              </DropdownItem>
              <DropdownItem
                key="logout"
                color="danger"
                startContent={<LogOut size={16} />}
                onPress={handleLogout}
              >
                Sign out
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
