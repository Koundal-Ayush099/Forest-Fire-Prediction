import {
    Trees,
    LayoutDashboard,
    Flame,
    BarChart3,
    Brain,
    Database,
    Activity,
    GitBranch,
} from "lucide-react";

// Sidebar navigation items

const navigation = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Prediction", icon: Flame },
    { label: "Analytics", icon: BarChart3 },
    { label: "Explainability", icon: Brain },
    { label: "Dataset", icon: Database },
    { label: "System Status", icon: Activity },
] as const;

// Navigation type

export type Page = (typeof navigation)[number]["label"];

// Component properties

interface SidebarProps {
    activePage: Page;
    onNavigate: (page: Page) => void;
}

// Sidebar component

export default function Sidebar({
    activePage,
    onNavigate,
}: SidebarProps) {
    return (
        <aside className="sidebar">

            {/* Project branding */}

            <div className="brand">
                <div className="brand-icon">
                    <Trees size={23} />
                </div>

                <div>
                    <h2>Forest Fire.</h2>
                    <span>Environmental Intelligence</span>
                </div>
            </div>

            {/* Navigation section */}

            <div className="nav-label">WORKSPACE</div>

            <nav className="navigation" aria-label="Main navigation">

                {navigation.map(({ label, icon: Icon }) => (
                    <button
                        key={label}
                        type="button"
                        className={`nav-item ${activePage === label ? "active" : ""
                            }`}
                        onClick={() => onNavigate(label)}
                        aria-current={
                            activePage === label ? "page" : undefined
                        }
                    >
                        <Icon size={18} />
                        <span>{label}</span>
                    </button>
                ))}

            </nav>

            {/* Repository and version information */}

            <div className="sidebar-bottom">
                
                <a className="nav-item" href="#home">
                    <Trees size={18} />
                    <span>Home Page</span>
                </a>

                <a
                    className="nav-item"
                    href="https://github.com/Koundal-Ayush099/Forest-Fire-Prediction"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <GitBranch size={18} />
                    <span>Repository</span>
                </a>

                <div className="version">
                    Research Prototype · v1.0
                </div>

            </div>

        </aside>
    );
}