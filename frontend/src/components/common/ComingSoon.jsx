import { motion } from 'framer-motion';
import Card from './Card';
import Badge from './Badge';

export default function ComingSoon({ icon: Icon, title, description, bullets = [] }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Card className="p-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent/20 to-accent-2/10 ring-1 ring-accent/30">
            <Icon className="h-7 w-7 text-accent" />
          </div>
          <div className="mb-2 flex items-center justify-center gap-2">
            <h2 className="text-xl font-semibold text-white">{title}</h2>
            <Badge tone="accent">Phase 2</Badge>
          </div>
          <p className="mx-auto max-w-md text-sm text-gray-400">{description}</p>
          {bullets.length > 0 && (
            <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm text-gray-400">
              {bullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {b}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
