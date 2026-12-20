import { motion } from 'framer-motion';

export type FaithKey = 'islam' | 'christian' | 'hindu' | 'jewish' | 'buddhist' | 'sikh' | 'none';

export const FAITHS: { key: FaithKey; label: string }[] = [
  { key: 'islam', label: 'Islam' },
  { key: 'christian', label: 'Christian' },
  { key: 'hindu', label: 'Hindu' },
  { key: 'jewish', label: 'Jewish' },
  { key: 'buddhist', label: 'Buddhist' },
  { key: 'sikh', label: 'Sikh' },
  { key: 'none', label: 'None' },
];

interface Props {
  active: FaithKey;
  onChange: (key: FaithKey) => void;
  accent?: string;
}

export default function FaithTabs({ active, onChange, accent = '#10b981' }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {FAITHS.map((f) => {
        const isActive = active === f.key;
        return (
          <motion.button
            key={f.key}
            whileTap={{ scale: 0.95 }}
            onClick={() => onChange(f.key)}
            className="relative flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border"
            style={
              isActive
                ? { backgroundColor: accent, color: '#fff', borderColor: accent, boxShadow: `0 0 16px ${accent}55` }
                : { backgroundColor: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.6)', borderColor: 'rgba(255,255,255,0.1)' }
            }
          >
            <span>{f.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
