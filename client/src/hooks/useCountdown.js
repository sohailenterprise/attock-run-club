import { useEffect, useState } from 'react';

export const useCountdown = (targetDate) => {
  const getDiff = () => {
    const target = new Date(targetDate).getTime();
    const now = Date.now();
    const diff = Math.max(0, target - now);
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = useState(getDiff);

  useEffect(() => {
    setTimeLeft(getDiff());
    const id = setInterval(() => setTimeLeft(getDiff()), 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return timeLeft;
};
