type ProductCard = {
  name: string;
  href: string;
  description: string;
  soon?: boolean;
};

const products: ProductCard[] = [
  {
    name: "AI Agent Skill Marketplace",
    href: "https://skills.openalley.store",
    description: "Discover, license, and ship reusable agent skills with onchain permissions."
  },
  {
    name: "Hosted Skill Runtime",
    href: "https://skills.openalley.store",
    description: "Run purchased hosted skills with connected accounts, confirmations, and action history."
  },
  {
    name: "AI Agent Builder",
    href: "https://agents.openalley.store",
    description: "Design and run full AI agents with visual workflows and deployment controls."
  },
  {
    name: "Automations for AI Skills",
    href: "https://skills.openalley.store",
    description: "Create scheduled and manual automations for hosted skills with safety controls."
  },
  {
    name: "Developer SDK",
    href: "#",
    description: "Common APIs, auth, billing, and telemetry for AI agent products.",
    soon: true
  }
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[96rem] flex-col px-6 py-12 sm:px-10 lg:px-16">
      <header className="rounded-2xl border border-line/80 bg-white/80 p-8 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-moss">OpenAlley</p>
        <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-[1.05] text-ink sm:text-6xl">
          The app store for AI agents.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700">
          OpenAlley is the parent platform powering a portfolio of products for finding, building, and operating AI agents.
        </p>
      </header>

      <section className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <article
            key={product.name}
            className="group rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-panel"
          >
            <div className="text-sm font-semibold text-moss">Product</div>
            <h2 className="mt-3 text-2xl font-semibold text-ink">{product.name}</h2>
            <p className="mt-3 text-base leading-7 text-slate-600">{product.description}</p>
            {product.soon ? (
              <div className="mt-6 inline-flex rounded-full bg-frost px-3 py-1 text-sm font-semibold text-slate-600">
                Coming soon
              </div>
            ) : (
              <a
                href={product.href}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-moss transition group-hover:text-ink"
              >
                Visit product
                <span aria-hidden>→</span>
              </a>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
