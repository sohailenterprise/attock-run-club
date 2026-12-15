import { useState } from 'react';

export const useDragReorder = (initialItems = []) => {
  const [items, setItems] = useState(initialItems);
  const [dragIndex, setDragIndex] = useState(null);

  const onDragStart = (index) => setDragIndex(index);

  const onDrop = (dropIndex) => {
    if (dragIndex === null || dragIndex === dropIndex) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(dropIndex, 0, moved);
      return next;
    });
    setDragIndex(null);
  };

  return { items, setItems, onDragStart, onDrop };
};
