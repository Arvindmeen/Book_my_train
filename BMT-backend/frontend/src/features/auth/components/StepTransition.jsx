import { AnimatePresence, m } from 'framer-motion';

/** Slides between the steps of a multi-step form. `direction` is 1 (forward) or -1 (back). */
export function StepTransition({ step, direction = 1, children }) {
  return (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <m.div
        key={step}
        custom={direction}
        variants={{
          enter: (d) => ({ opacity: 0, x: 24 * d }),
          center: { opacity: 1, x: 0 },
          exit: (d) => ({ opacity: 0, x: -24 * d }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}
