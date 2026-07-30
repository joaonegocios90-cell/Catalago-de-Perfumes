"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const menu = [
  { href: "/dashboard", label: "🏠 Dashboard" },
  { href: "/produtos", label: "📦 Produtos" },
  { href: "/categorias", label: "🏷 Categorias" },
  { href: "/promocoes", label: "💲 Promoções" },
  { href: "/destaques", label: "⭐ Destaques" },
  { href: "/banners", label: "🖼 Banners" },
  { href: "/configuracoes", label: "⚙ Configurações / WhatsApp" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-gray-200 bg-white">
      <div className="border-b border-gray-200 px-6 py-5">
        <h1 className="text-lg font-bold text-brand-900">Perfumaria</h1>
        <p className="text-xs text-gray-500">Painel Administrativo</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {menu.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 text-sm font-medium ${
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 p-3">
        <button
          onClick={handleLogout}
          className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-gray-600 hover:bg-gray-100"
        >
          ↪ Sair
        </button>
      </div>
    </aside>
  );
}
