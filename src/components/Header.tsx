import { useState } from "react";

interface Tab {
  id: string;
  label: string;
}

const TABS: Tab[] = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "resume", label: "Resume" },
  { id: "interests", label: "My Interests" },
  { id: "contact", label: "Contact" },
];

function Header() {
  const [activeTab, setActiveTab] = useState<string>("home");

  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200 bg-[#B59DA4] backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <a
          href="#home"
          className="text-lg font-semibold tracking-tight text-[#551B14]"
        >
          Evan Inrig
        </a>

        <nav className="flex items-center gap-1">
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#6D3D14]-900 transition-all duration-600 bg-[#e4c0ca]/50 rounded-lg"
                    : "text-[#6D3D14]-500 hover:text-[#6D3D14]-700"
                }`}
              >
                {tab.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export default Header;