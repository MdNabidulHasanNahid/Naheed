import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-dark text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <div className="font-serif text-xl font-bold mb-3">Naheed<span className="text-brand">.</span></div>
          <p className="text-sm text-gray-400 leading-relaxed">Curated fashion from Bangladesh's finest designers.</p>
          <a href="https://wa.me/8801712345678" target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-2 mt-4 text-sm text-green-400 hover:text-green-300">
            💬 WhatsApp support
          </a>
        </div>
        {[
          { title: "Shop", links: [["New Arrivals","/shop?sort=-createdAt"],["Women","/shop?category=Women"],["Men","/shop?category=Men"],["Ethnic Wear","/shop?category=Ethnic"]] },
          { title: "Help", links: [["Track Order","/account/orders"],["Returns","/returns"],["FAQ","/faq"],["Contact","/contact"]] },
          { title: "Company", links: [["About Naheed","/about"],["Blog","/blog"],["Careers","/careers"],["Privacy Policy","/privacy"]] },
        ].map(col => (
          <div key={col.title}>
            <h4 className="font-medium text-sm mb-3">{col.title}</h4>
            <ul className="space-y-2">
              {col.links.map(([label, href]) => (
                <li key={label}><Link href={href} className="text-sm text-gray-400 hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-800 py-4 px-4 md:px-8 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-gray-500">
        <span>© {new Date().getFullYear()} Naheed. All rights reserved.</span>
        <span>Made with ♥ in Bangladesh</span>
      </div>
    </footer>
  );
}
