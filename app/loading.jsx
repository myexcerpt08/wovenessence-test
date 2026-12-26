import { Spinner } from '@/components/PageLoader';

/* shown while a page is still being prepared on the server */
export default function Loading() {
  return <Spinner />;
}
