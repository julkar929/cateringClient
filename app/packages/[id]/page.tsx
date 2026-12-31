'use client';
import { useParams } from 'next/navigation';
import { PackageDetailsPage } from '../../../src/views/PackageDetailsPage.tsx';
export default function Page() {
  return <PackageDetailsPage id={String(useParams().id)} />;
}
