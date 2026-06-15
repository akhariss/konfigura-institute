'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MarkCompleteButtonProps {
  userId: string;
  lessonId: string;
  moduleId: string;
  courseId: string;
  isCompleted: boolean;
}

export function MarkCompleteButton({
  userId,
  lessonId,
  moduleId,
  courseId,
  isCompleted,
}: MarkCompleteButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleMarkComplete = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          lesson_id: lessonId,
          module_id: moduleId,
          course_id: courseId,
          status: 'completed',
        }),
      });
      if (!res.ok) throw new Error('Failed to update progress');
      router.refresh();
    } catch (err) {
      console.error('Failed to mark as complete:', err);
    } finally {
      setLoading(false);
    }
  };

  if (isCompleted) {
    return (
      <div className="flex items-center gap-2 text-green-600">
        <CheckCircle2 className="h-5 w-5" />
        <span className="font-medium">Lesson completed</span>
      </div>
    );
  }

  return (
    <Button onClick={handleMarkComplete} disabled={loading} size="lg">
      <CheckCircle2 className="mr-2 h-4 w-4" />
      {loading ? 'Marking...' : 'Mark as Complete'}
    </Button>
  );
}
