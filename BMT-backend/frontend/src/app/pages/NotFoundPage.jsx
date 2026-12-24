import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { StatusScreen } from './StatusScreen';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <StatusScreen
      code="404"
      title="This train doesn't stop here"
      description="The page you're looking for doesn't exist or has moved."
      action={
        <Button asChild>
          <Link to="/">Back to home</Link>
        </Button>
      }
    />
  );
}
