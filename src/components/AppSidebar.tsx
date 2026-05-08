import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  ClipboardList,
  Moon,
  Scale,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { NavLink } from '@/components/NavLink';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';

const items = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Templates', url: '/templates', icon: FileText },
  { title: 'Conversations', url: '/conversations', icon: MessageSquare },
  { title: 'Extractions', url: '/extractions', icon: ClipboardList },
];

export function AppSidebar() {
  const { theme, setTheme } = useTheme();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-5">
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/30 shrink-0">
            <Scale className="h-6 w-6 text-cyan-400" />
          </div>
          <span className="font-bold text-lg truncate group-data-[collapsible=icon]:hidden">AI Legal Form Filler</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild size="lg">
                    <NavLink
                      to={item.url}
                      end={item.url === '/dashboard'}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-cyan-500/10"
                      activeClassName="bg-cyan-500/15 text-cyan-400 font-medium border-l-2 border-cyan-400 -ml-[2px] pl-[18px]"
                    >
                      <item.icon className="h-6 w-6" />
                      <span className="text-base">{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-5">
        <div className="flex items-center justify-between group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-3">
          <div className="flex items-center gap-3">
            <Moon className="h-6 w-6 text-muted-foreground" />
            <Label htmlFor="theme-toggle" className="text-base text-muted-foreground group-data-[collapsible=icon]:hidden">Dark mode</Label>
          </div>
          <Switch
            id="theme-toggle"
            checked={theme === 'dark'}
            onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
          />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
