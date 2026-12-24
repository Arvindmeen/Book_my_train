import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';

/**
 * A list that is a real <table> from `md` up and a stack of cards on phones.
 *
 * columns: [{ key, header, cell: (row) => node, className?, align?: 'right', hideOnMobile? }]
 * The first column is the card title on phones; a column marked `aside` sits beside it (e.g. a status
 * badge); the rest become label/value pairs.
 */
export function DataList({ columns, rows, rowKey = (row) => row.id, rowHref, loading, empty, caption }) {
  if (loading) {
    return (
      <Card className="space-y-3 p-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </Card>
    );
  }
  if (!rows?.length) return empty ?? null;

  const [first, ...others] = columns;
  const aside = others.find((c) => c.aside);
  const rest = others.filter((c) => !c.aside);

  return (
    <>
      {/* Phones: cards */}
      <ul className="space-y-2 md:hidden">
        {rows.map((row) => {
          const href = rowHref?.(row);
          const body = (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 font-medium">{first.cell(row)}</div>
                <div className="flex shrink-0 items-center gap-1">
                  {aside?.cell(row)}
                  {href && <ChevronRight className="size-4 text-ink-faint" aria-hidden />}
                </div>
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                {rest
                  .filter((c) => !c.hideOnMobile)
                  .map((c) => (
                    <div key={c.key} className="min-w-0">
                      <dt className="text-xs text-ink-muted">{c.header}</dt>
                      <dd className="truncate">{c.cell(row)}</dd>
                    </div>
                  ))}
              </dl>
            </>
          );
          return (
            <li key={rowKey(row)}>
              {href ? (
                <Link to={href} className="block rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong">
                  {body}
                </Link>
              ) : (
                <div className="rounded-xl border border-line bg-surface p-4">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Tablet and up: table */}
      <Card className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-line text-left text-xs font-medium text-ink-muted">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn('whitespace-nowrap px-4 py-3 font-medium', c.align === 'right' && 'text-right', c.className)}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => {
              const href = rowHref?.(row);
              return (
                <tr key={rowKey(row)} className={cn('transition-colors', href && 'relative hover:bg-surface-subtle')}>
                  {columns.map((c, i) => (
                    <td key={c.key} className={cn('px-4 py-3 align-middle', c.align === 'right' && 'text-right', c.className)}>
                      {i === 0 && href ? (
                        // The first cell's link stretches over the whole row.
                        <Link to={href} className="font-medium after:absolute after:inset-0 hover:text-brand-700">
                          {c.cell(row)}
                        </Link>
                      ) : (
                        c.cell(row)
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}

/** Small empty state for admin lists. */
export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      {Icon && (
        <span className="grid size-12 place-items-center rounded-2xl bg-surface-muted text-ink-muted">
          <Icon className="size-5" aria-hidden />
        </span>
      )}
      <h2 className="mt-3 font-semibold">{title}</h2>
      {children && <p className="mt-1 max-w-sm text-sm text-ink-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
