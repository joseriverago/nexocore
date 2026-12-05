import Image from 'next/image';
import Link from 'next/link';

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center" aria-label="NexoCore, ir al inicio">
      <Image
        src={claro ? '/marca/nexocore-claro.webp' : '/marca/nexocore.webp'}
        alt="NexoCore"
        width={640}
        height={99}
        unoptimized
        className="h-auto w-36 sm:w-40"
      />
    </Link>
  );
}
