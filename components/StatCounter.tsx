'use client';

import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';

interface StatCounterProps {
  value: number;
  label: string;
  suffix?: string;
  prefix?: string;
}

export function StatCounter({ value, label, suffix = "", prefix = "" }: StatCounterProps) {
  const spring = useSpring(0, { mass: 1, stiffness: 100, damping: 30 });
  const display = useTransform(spring, (current) => 
    `${prefix}${Math.floor(current).toLocaleString()}${suffix}`
  );

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return (
    <div className="glass rounded-xl p-8 text-center">
      <motion.div className="text-4xl font-bold gradient-text mb-2">
        {display}
      </motion.div>
      <div className="text-gray-400 text-sm font-medium uppercase tracking-wider">{label}</div>
    </div>
  );
}
