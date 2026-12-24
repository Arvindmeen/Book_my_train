import { m } from 'framer-motion';

/** Centered full-page message used for 404, errors and placeholder screens. */
export function StatusScreen({ code, icon: Icon, title, description, action }) {
  return (
    <section className="container grid min-h-[60vh] place-items-center py-16">
      <m.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex max-w-md flex-col items-center text-center"
      >
        {code && <p className="text-sm font-semibold tracking-wide text-brand-700">{code}</p>}
        {Icon && (
          <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <Icon className="size-7" aria-hidden />
          </span>
        )}
        <h1 className="mt-2 text-balance text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description && <p className="mt-3 text-ink-muted">{description}</p>}
        {action && <div className="mt-8 flex gap-3">{action}</div>}
      </m.div>
    </section>
  );
}
