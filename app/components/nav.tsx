import Link from "next/link";

const linkClass =
  "text-gray-600 hover:text-gray-900 transition-colors text-sm whitespace-nowrap";

export function Nav() {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg text-gray-900">
          AutoContent
        </Link>
        <div className="flex items-center gap-3 md:gap-6">
          <Link href="/features" className={linkClass}>
            功能
          </Link>
          <Link href="/tools" className={linkClass}>
            工具
          </Link>
          <Link href="/blog" className={linkClass}>
            博客
          </Link>
          <Link
            href="https://app.autocontent.net/try"
            className="px-3 md:px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors whitespace-nowrap"
          >
            免费体验
          </Link>
        </div>
      </div>
    </nav>
  );
}
