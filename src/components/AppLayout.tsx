import { Outlet, useNavigate } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Button } from '@/components/ui/button';
import { clearAuthed } from '@/lib/auth';

export function AppLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuthed();
    navigate("/login");
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <header className="flex h-14 items-center justify-between border-b px-6">
            <SidebarTrigger />
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Log out
            </Button>
          </header>
          <main className="flex-1 overflow-auto bg-gradient-to-b from-background via-background to-muted/30 p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
