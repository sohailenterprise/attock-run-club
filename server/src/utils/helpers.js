const generateBibNumber = (seedOffset = 0) => {
  const num = Math.floor(1000 + Math.random() * 8999) + seedOffset;
  return `ARC-${String(num).slice(-4)}`;
};

const generateRewardCode40Pct = () => {
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PHOTO40-${suffix}`;
};

const timeToSeconds = (timeStr = '00:00:00') => {
  const parts = String(timeStr).split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
};

const formatGap = (secondsDiff) => {
  if (secondsDiff <= 0) return '+0:00';
  const mins = Math.floor(secondsDiff / 60);
  const secs = secondsDiff % 60;
  return `+${mins}:${String(secs).padStart(2, '0')}`;
};

const generateLocalAiSummary = (title, content) => {
  const sentences = String(content || '')
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
  const lead = sentences.slice(0, 2).join(' ');
  return `AI Summary for "${title}": ${lead || content.slice(0, 180)} — Key takeaway: Stay consistent with Attock Run Club weekly sessions and hydrate well on race week.`;
};

module.exports = {
  generateBibNumber,
  generateRewardCode40Pct,
  timeToSeconds,
  formatGap,
  generateLocalAiSummary,
};
