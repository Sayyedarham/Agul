import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bell,
  BookOpen,
  Building,
  Building2,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  FileBarChart,
  FileText,
  FlaskConical,
  HelpCircle,
  History,
  Layers,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  User,
  UserCog,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import type { AuthUser } from '../types/enterprise.ts';
import type { NavItemConfig } from '../navigation/navigationConfig.ts';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  LayoutDashboard,
  Monitor,
  Activity,
  LineChart,
  Sparkles,
  ShieldCheck,
  Bell,
  Wrench,
  History,
  User,
  Settings,
  FlaskConical,
  Stethoscope,
  ClipboardList,
  CheckSquare,
  FileBarChart,
  Building2,
  Layers,
  ShieldAlert,
  Users,
  Building,
  UserCog,
  FileText,
  CheckCircle2,
  BookOpen,
};

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  severity: 'critical' | 'warning' | 'info';
  timestamp: string;
  unread?: boolean;
  targetPath?: string;
}

interface AppShellProps {
  user: AuthUser;
  organizationName: string;
  navItems: NavItemConfig[];
  currentPath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  breadcrumbs: BreadcrumbItem[];
  globalSearchQuery: string;
  onGlobalSearchChange: (q: string) => void;
  notifications?: AppNotification[];
  notice?: string | null;
  onDismissNotice?: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  user,
  organizationName,
  navItems,
  currentPath,
  onNavigate,
  onLogout,
  breadcrumbs,
  globalSearchQuery,
  onGlobalSearchChange,
  notifications = [],
  notice,
  onDismissNotice,
  children,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('apex_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('apex_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const groupedNav = useMemo(() => {
    const groups: { name: string; items: NavItemConfig[] }[] = [];
    for (const item of navItems) {
      let grp = groups.find((g) => g.name === item.group);
      if (!grp) {
        grp = { name: item.group, items: [] };
        groups.push(grp);
      }
      grp.items.push(item);
    }
    return groups;
  }, [navItems]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleNavClick = (path: string) => {
    onNavigate(path);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#142338] text-slate-200 select-none">
      {/* Brand Header */}
      <div
        className={`flex h-16 items-center gap-3 border-b border-white/10 ${
          collapsed ? 'justify-center px-2' : 'px-4'
        }`}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#0D9488] text-white font-bold text-base">
          A
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight text-white truncate">
              Apex
            </div>
            <div className="text-[11px] text-slate-400 truncate">{organizationName}</div>
          </div>
        )}
      </div>

      {/* Role-Aware Navigation */}
      <div className={`flex-1 overflow-y-auto py-4 space-y-5 nav-scroll ${collapsed ? 'px-1.5' : 'px-3'}`}>
        {groupedNav.map((group) => (
          <div key={group.name}>
            {!collapsed && (
              <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group.name}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;
                const active =
                  currentPath === item.path ||
                  (item.path !== '/' && currentPath.startsWith(`${item.path}/`));
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={collapsed ? item.label : undefined}
                    onClick={() => handleNavClick(item.path)}
                    className={`flex w-full items-center gap-3 rounded-[8px] py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#263B53] text-white'
                        : 'text-slate-300 hover:bg-[#20344D] hover:text-white'
                    } ${collapsed ? 'justify-center px-0' : 'px-2.5'}`}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {!collapsed && item.badge && (
                      <span className="ml-auto rounded-full bg-[#0D9488] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Support & Logout */}
      <div className="border-t border-white/10 p-3 space-y-1">
        <button
          type="button"
          title={collapsed ? 'Help & Support' : undefined}
          onClick={() => handleNavClick(navItems.find((n) => n.id === 'settings')?.path ?? currentPath)}
          className={`flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 text-[13px] font-medium text-slate-300 hover:bg-[#20344D] hover:text-white transition-colors cursor-pointer ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <HelpCircle className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Help & Support</span>}
        </button>
        <button
          type="button"
          title={collapsed ? 'Logout' : undefined}
          onClick={onLogout}
          className={`flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 text-[13px] font-medium text-slate-300 hover:bg-[#DC2626]/20 hover:text-red-200 transition-colors cursor-pointer ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-[#172033]">
      {/* Desktop Sidebar (Fixed Left) */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-40 overflow-hidden transition-all duration-200 ${
          collapsed ? 'w-[64px]' : 'w-[250px]'
        }`}
      >
        <div className="h-screen w-full overflow-hidden">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-[250px] h-full">
            {sidebarContent}
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1 text-slate-300 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[64px]' : 'lg:pl-[250px]'
        }`}
      >
        {/* Floating Topbar */}
        <header className="sticky top-3 z-30 mx-4 sm:mx-6 mt-3 flex h-14 items-center justify-between gap-4 rounded-[12px] border border-[#E5EAF0] bg-white/95 backdrop-blur-sm shadow-sm px-4 sm:px-5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-[8px] p-2 text-[#64748B] hover:bg-[#F5F7FA] hover:text-[#172033] lg:hidden cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={toggleCollapsed}
              className="hidden lg:inline-flex rounded-[8px] p-2 text-[#64748B] hover:bg-[#F5F7FA] hover:text-[#172033] cursor-pointer"
              aria-label="Toggle sidebar"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1 text-xs text-[#64748B] truncate">
              {breadcrumbs.map((bc, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${bc.label}-${idx}`}>
                    {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
                    {bc.path ? (
                      <button
                        type="button"
                        onClick={() => onNavigate(bc.path!)}
                        className={`rounded-[6px] px-2 py-1 transition-colors cursor-pointer truncate ${
                          isLast
                            ? 'font-semibold text-[#172033] hover:bg-[#F5F7FA] hover:text-[#0D9488]'
                            : 'font-medium text-[#64748B] hover:bg-[#F5F7FA] hover:text-[#0D9488]'
                        }`}
                      >
                        {bc.label}
                      </button>
                    ) : (
                      <span className="px-2 py-1 font-semibold text-[#172033] truncate">{bc.label}</span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Global Search */}
            <label className="relative hidden md:flex items-center w-64">
              <Search className="absolute left-3 h-4 w-4 text-[#64748B]" />
              <input
                type="text"
                value={globalSearchQuery}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
                placeholder="Search workstation, lab, ID..."
                className="w-full rounded-[8px] border border-[#E5EAF0] bg-[#F5F7FA] py-1.5 pl-9 pr-3 text-xs text-[#172033] placeholder:text-[#64748B] focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </label>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative rounded-[8px] border border-[#E5EAF0] bg-white p-2 text-[#64748B] hover:bg-[#F5F7FA] hover:text-[#172033] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-semibold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-[12px] border border-[#E5EAF0] bg-white shadow-lg z-40 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#E5EAF0] px-4 py-3">
                    <span className="text-xs font-semibold text-[#172033]">Notifications</span>
                    <span className="text-[11px] text-[#64748B]">{unreadCount} unread</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#E5EAF0]">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#64748B]">
                        No active notifications in your scope.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.targetPath) onNavigate(n.targetPath);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#172033]">{n.title}</span>
                            <span
                              className={`h-2 w-2 rounded-full shrink-0 ${
                                n.severity === 'critical'
                                  ? 'bg-[#DC2626]'
                                  : n.severity === 'warning'
                                    ? 'bg-[#D97706]'
                                    : 'bg-[#2563EB]'
                              }`}
                            />
                          </div>
                          <p className="mt-0.5 text-xs text-[#64748B] line-clamp-2">{n.detail}</p>
                          <span className="mt-1 block text-[10px] font-mono-tech text-[#64748B]">
                            {n.timestamp}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Menu (No Role Switcher) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-[8px] border border-[#E5EAF0] bg-white px-2.5 py-1.5 hover:bg-[#F5F7FA] cursor-pointer"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#142338] text-xs font-semibold text-white">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold text-[#172033] leading-tight">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-[#64748B] leading-tight">
                    {user.roleLabel}
                  </div>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-[12px] border border-[#E5EAF0] bg-white shadow-lg z-40 py-1.5">
                  <div className="border-b border-[#E5EAF0] px-4 py-2.5">
                    <div className="text-xs font-semibold text-[#172033]">{user.name}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{user.email}</div>
                    <div className="mt-1 text-[10px] font-medium text-[#0D9488]">
                      {user.scopeLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      const p = navItems.find((n) => n.id === 'profile')?.path;
                      if (p) onNavigate(p);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-xs text-[#172033] hover:bg-[#F5F7FA] cursor-pointer"
                  >
                    <User className="h-3.5 w-3.5 text-[#64748B]" />
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      const s = navItems.find((n) => n.id === 'settings')?.path;
                      if (s) onNavigate(s);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-xs text-[#172033] hover:bg-[#F5F7FA] cursor-pointer"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#64748B]" />
                    Account Settings
                  </button>
                  <div className="my-1 border-t border-[#E5EAF0]" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-xs text-[#DC2626] hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Toast Notice */}
        {notice && (
          <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 pt-4">
            <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#0D9488]/30 bg-[#0D9488]/10 px-4 py-2.5 text-xs font-medium text-[#0D9488]">
              <span>{notice}</span>
              {onDismissNotice && (
                <button
                  type="button"
                  onClick={onDismissNotice}
                  className="text-[#0D9488] hover:text-[#142338] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
