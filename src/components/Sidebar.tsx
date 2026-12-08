import {
  BarChart3,
  Building2,
  CalendarRange,
  LayoutDashboard,
  Lightbulb,
  Package,
  PenTool,
  Tag,
  Users,
  X,
} from 'lucide-react';
import {NavSectionId} from '../types';

interface SidebarProps {
  activeSection: NavSectionId;
  onSelect: (section: NavSectionId) => void;
  businessName: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavGroup {
  label: string;
  items: Array<{
    id: NavSectionId;
    label: string;
    icon: React.ComponentType<{className?: string}>;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      {id: 'overview', label: 'Overview', icon: LayoutDashboard},
      {id: 'business', label: 'Business Profile', icon: Building2},
      {id: 'products', label: 'Products', icon: Package},
    ],
  },
  {
    label: 'AI Marketing Studio',
    items: [
      {id: 'content', label: 'AI Content Generator', icon: PenTool},
      {id: 'campaigns', label: 'Campaign Planner', icon: CalendarRange},
      {id: 'segments', label: 'Customer Segments', icon: Users},
      {id: 'offers', label: 'Offer Advisor', icon: Tag},
    ],
  },
  {
    label: 'Performance & Insights',
    items: [
      {id: 'analytics', label: 'Analytics Dashboard', icon: BarChart3},
      {id: 'improvements', label: 'AI Improvements', icon: Lightbulb},
    ],
  },
];

export function Sidebar({
  activeSection,
  onSelect,
  businessName,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  function handleNavClick(id: NavSectionId) {
    onSelect(id);
    onCloseMobile();
  }

  const navContent = (
    <div className="flex h-full flex-col bg-slate-50/80 border-r border-slate-200">
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-teal-600 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white font-display font-bold text-sm shrink-0">
            M
          </span>
          <span className="font-display font-bold text-base tracking-tight text-slate-900 whitespace-nowrap">
            MarketMate AI
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-xs font-medium text-slate-400">
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap min-h-[40px] focus-visible:outline-2 focus-visible:outline-teal-600 ${
                        isActive
                          ? 'bg-teal-50 text-teal-900 font-semibold border border-teal-200/80'
                          : 'text-slate-600 font-medium hover:text-slate-900 hover:bg-white border border-transparent'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-teal-700' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200 bg-white">
        <p className="text-xs text-slate-500">Saved locally</p>
        <p className="text-sm font-medium text-slate-900 truncate mt-0.5">
          {businessName.trim() || 'No business saved'}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full bg-white">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
