import { ReactElement } from 'react';
import _ErrorBoundary from 'react-native-error-boundary';
import ErrorFallback from './ErrorFallback';

export interface IErrorBoundaryProps {
  children: ReactElement;
}

export default function ErrorBoundary({ children }: IErrorBoundaryProps) {
  return <_ErrorBoundary FallbackComponent={ErrorFallback}>{children}</_ErrorBoundary>;
}
