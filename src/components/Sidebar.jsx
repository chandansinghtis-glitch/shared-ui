import {
  ChevronDown,
  X
} from "lucide-react";
import { Fragment, useState, useRef, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { adminSidebarMenuItems } from "../navigation/menu";
import { MODULE_URLS } from "../config/moduleUrls";

// ================== Helper: Filter menu items by permissions ==================

// Submenus can also be limited to organiser accounts (organizerOnly), to
// roles (roles: ["SUPER_ADMIN"]) or, with both set, to either of them.
// The API checks access again.
const isForUser = ({ organizerOnly, roles }, user) =>
  (!organizerOnly && !roles) ||
  Boolean(organizerOnly && user?.activeOrganization) ||
  Boolean(roles?.includes(user?.activeRole?.key));

const filterMenuByPermissions = (menus, userPermissions = [], user = null) => {
  return menus
    .map((menu) => {
      // Parent permission is mandatory
      if (
        menu.permissions?.length > 0 &&
        !menu.permissions.some((permission) =>
          userPermissions.includes(permission)
        )
      ) {
        return null;
      }

      const filteredSubmenus = menu.submenus
        ? menu.submenus.filter((submenu) =>
            isForUser(submenu, user) &&
            submenu.permissions?.some((permission) =>
              userPermissions.includes(permission)
            )
          )
        : [];

      return {
        ...menu,
        submenus: filteredSubmenus,
      };
    })
    .filter(Boolean);
};

// ================== MenuItems ==================
// onNavigate: called after a menu item is chosen (the mobile drawer closes).
// touch: bigger tap targets for the mobile drawer.
function MenuItems({ isOpen, user, current_module, onNavigate, touch = false }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [hoveredParent, setHoveredParent] = useState(null);
  const [openSubmenu, setOpenSubmenu] = useState(null);

  const hoverTimeoutRef = useRef(null);

  const userPermissions = user?.permissions || [];

  const filteredMenus = useMemo(() =>
    filterMenuByPermissions(adminSidebarMenuItems, userPermissions, user),
    [userPermissions, user]);

  useEffect(() => {
    const activeMenu = filteredMenus.find(menu =>
      menu.submenus?.some(sub => isActive(sub.path))
    );

    if (activeMenu) {
      setOpenSubmenu(activeMenu.id);
    }
  }, [location.pathname, filteredMenus]);

  useEffect(() => {
    if (!isOpen) {
      setOpenSubmenu(null);
    }
  }, [isOpen]);

  const handleEnter = id => {
    clearTimeout(hoverTimeoutRef.current);
    setHoveredParent(id);
  };

  const handleLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => setHoveredParent(null), 120);
  };

  const toggleSubmenu = (id) => {
    setOpenSubmenu(prev => (prev === id ? null : id));
  };

  const isActive = (path) => {
    if (!path) return false;

    try {
      const url = path.startsWith("http")
        ? new URL(path)
        : new URL(path, window.location.origin);

      return location.pathname.startsWith(url.pathname);
    } catch {
      return false;
    }
  };
  

  const handleNavigation = (module, path) => {
    if (!path) return;

    onNavigate?.();

    // Internal navigation (same React app)
    if (module === current_module) {
      navigate(path);
      return;
    }

    // Cross-module navigation (loads another React app)
    window.location.href = `${MODULE_URLS[module]}${path}`;
  };

  const handleNavigationOLD = (path) => {
    if (!path) return;

    // if external domain
    if (path.startsWith("http")) {
      window.location.href = path;
    } else {
      navigate(path);
    }
  };

  return (
    <nav className="flex-col flex gap-2 relative">

      {filteredMenus.map(menuItem => {

        const hasSubmenu = menuItem.submenus && menuItem.submenus.length > 0;
        const isHovered = hoveredParent === menuItem.id;
        const isSubmenuOpen = openSubmenu === menuItem.id;

        const activeParent =
          hasSubmenu &&
          menuItem.submenus.some(sub => isActive(sub.path));

        // ✅ render icon component
        const Icon = menuItem.icon;

        return (
          <div
            key={menuItem.id}
            className="relative flex flex-col"
            onMouseEnter={() => handleEnter(menuItem.id)}
            onMouseLeave={handleLeave}
          >

            {/* Parent menu */}
            <div
              className={`relative group flex cursor-pointer items-center gap-2 rounded-md px-3 transition-all ${touch ? "min-h-[44px] py-2.5" : "py-2"}
    ${isActive(menuItem.path) || activeParent
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground hover:shadow-sm"
                }
  `}
              onClick={() => {
                if (hasSubmenu && isOpen) {
                  toggleSubmenu(menuItem.id);
                } else if (hasSubmenu && !isOpen) {
                  // Collapsed menu on a touch screen (no hover): tap opens the
                  // flyout; tapping elsewhere closes it via onMouseLeave.
                  clearTimeout(hoverTimeoutRef.current);
                  setHoveredParent(menuItem.id);
                } else if (!hasSubmenu && menuItem.path) {
                  handleNavigation(menuItem.module, menuItem.path);
                }
              }}
            >
              {/* Tooltip */}
              {!isOpen && (
                <div className="absolute left-full ml-3 z-50 px-2 py-1 text-xs bg-black text-white rounded shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {menuItem.label}
                </div>
              )}

              {/* Active Indicator */}
              {(isActive(menuItem.path) || activeParent) && (
                <div className="absolute left-0 top-1 bottom-1 w-1 bg-primary rounded-r-md" />
              )}

              <div className="flex items-center gap-2 flex-1">
                {Icon && <Icon size={18} />}

                <span
                  className={`transition-all duration-200 ${isOpen
                    ? "opacity-100 ml-2"
                    : "opacity-0 w-0 overflow-hidden"
                    }`}
                >
                  {menuItem.label}
                </span>
              </div>

              {hasSubmenu && isOpen && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSubmenu(menuItem.id);
                  }}
                  aria-label={isSubmenuOpen ? `Collapse ${menuItem.label}` : `Expand ${menuItem.label}`}
                  aria-expanded={isSubmenuOpen}
                  className={`rounded hover:bg-muted ${touch ? "p-2 -mr-2" : "p-1"}`}
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ${isSubmenuOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>
              )}
            </div>

            {/* Collapsed hover submenu */}
            {!isOpen && isHovered && hasSubmenu && (
              <div className="absolute left-full top-0 ml-2 w-48 flex flex-col bg-background/80 backdrop-blur-md border shadow-lg rounded-md py-2 z-50 animate-slideIn">

                <div className="absolute -left-2 top-3 w-3 h-3 bg-background/80 backdrop-blur-md border-t border-r rotate-45"></div>

                {menuItem.submenus.map(sub => (
                  <div
                    key={sub.id}
                    onClick={() => handleNavigation(sub.module, sub.path)}

                    className={`px-2 py-2 rounded-md text-sm cursor-pointer transition-all
  ${isActive(sub.path)
                        ? "bg-primary/10 text-primary font-medium"
                        : "hover:bg-muted"
                      }
`}
                  >
                    {sub.label}
                  </div>
                ))}

              </div>
            )}

            {/* Expanded submenu */}
            {hasSubmenu && isOpen && (
              <div
                className={`ml-6 flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${isSubmenuOpen ? "max-h-[48rem] opacity-100" : "max-h-0 opacity-0"
                  }`}
              >

                {menuItem.submenus.map(sub => (
                  <div
                    key={sub.id}
                    onClick={() => handleNavigation(sub.module, sub.path)}
                    className={`px-2 rounded-md text-sm cursor-pointer transition-all ${touch ? "py-3" : "py-2"}
                      ${isActive(sub.path)
                        ? "bg-primary/10 text-primary font-medium"
                        : "hover:bg-muted"
                      }
                    `}
                  >
                    {sub.label}
                  </div>
                ))}

              </div>
            )}

          </div>
        );
      })}

    </nav>
  );
}

// ================== Sidebar ==================
export default function Sidebar({ expanded = true, user, current_module }) {

  const isOpen = expanded;

  return (
    <Fragment>

      <aside
        className="hidden lg:flex flex-col border-r bg-background/80 backdrop-blur-md pt-[50px] fixed h-full left-0 top-0 z-10 overflow-y-auto overflow-x-visible"
        style={{ width: isOpen ? 240 : 70 }}
      >
        <div className="py-6">
          <MenuItems isOpen={isOpen} user={user} current_module={current_module} />
        </div>
      </aside>

      <style>
        {`
        @keyframes slideIn {
          0% { transform: translateX(-10px); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        `}
      </style>

    </Fragment>
  );
}

// ================== Mobile drawer (below lg) ==================
// Same permission-filtered menu as the desktop sidebar, in a slide-in panel.
// Closes on: backdrop tap, Escape, choosing an item, route change.
export function MobileSidebar({ open, onClose, user, current_module, logo, onLogoClick, footer }) {
  const { pathname } = useLocation();
  const closeRef = useRef(null);

  // Close when the route changes (e.g. browser back)
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (firstPath.current !== pathname) {
      firstPath.current = pathname;
      onClose?.();
    }
  }, [pathname, onClose]);

  // Escape closes; lock page scroll while open; focus the close button
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <div
      className={`lg:hidden fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Main menu"
        className={`absolute inset-y-0 left-0 flex w-[85vw] max-w-[320px] flex-col border-r bg-background shadow-xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-[60px] shrink-0 items-center justify-between border-b px-4">
          {logo ? (
            <img
              src={logo}
              alt="logo"
              className="w-28 cursor-pointer"
              onClick={() => {
                onClose?.();
                onLogoClick?.();
              }}
            />
          ) : (
            <span />
          )}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          {open && (
            <MenuItems
              isOpen
              touch
              user={user}
              current_module={current_module}
              onNavigate={onClose}
            />
          )}
        </div>

        {footer && (
          <div className="shrink-0 border-t px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}
