
type SidebarProps = {
  active: "home" | "transactions" | "about";
};

const menuItems = [
  {
    title: "Басты бет",
    href: "/",
    id: "home",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    title: "Транзакцияларды тексеру",
    href: "/transactions",
    id: "transactions",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5M8 10.5h5M10.5 8v5" />
      </svg>
    ),
  },
  {
    title: "Жоба туралы",
    href: "/about",
    id: "about",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </svg>
    ),
  },
];

export default function Sidebar({ active }: SidebarProps) {
  return (
    <>
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[260px] flex-col border-r border-[#e5ebe6] bg-white px-6 py-7 lg:flex">
        <a href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#174d38] text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#174d38]">
              FRAUD GUARD
            </h1>
            <p className="text-[10px] tracking-[2px] text-[#89958d]">
              ARTIFICIAL INTELLIGENCE
            </p>
          </div>
        </a>

        <div className="mt-12">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-[#9aa59e]">
            НЕГІЗГІ МӘЗІР
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const selected = active === item.id;

              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    selected
                      ? "bg-[#edf4ef] font-semibold text-[#174d38]"
                      : "text-[#64736a] hover:bg-[#f5f7f5] hover:text-[#174d38]"
                  }`}
                >
                  <span className="h-5 w-5">{item.icon}</span>
                  {item.title}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto rounded-xl bg-[#f5f7f5] p-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#26834f]" />
            <p className="text-xs font-semibold text-[#174d38]">
              Жүйе белсенді
            </p>
          </div>
          <p className="mt-2 text-[11px] text-[#849087]">
            FRAUD GUARD AI v1.0
          </p>
        </div>
      </aside>

      <div className="border-b border-[#e5ebe6] bg-white px-4 py-3 lg:hidden">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#174d38] text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <span className="font-bold text-[#174d38]">FRAUD GUARD AI</span>
        </div>

        <nav className="flex gap-2 overflow-x-auto pb-1">
          {menuItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${
                active === item.id
                  ? "bg-[#edf4ef] text-[#174d38]"
                  : "bg-[#f7f9f7] text-[#64736a]"
              }`}
            >
              {item.title}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
