'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MemoryWallRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/gallery');
  }, [router]);
  return null;
}
