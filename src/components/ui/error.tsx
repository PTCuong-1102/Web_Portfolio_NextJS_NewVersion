import React from 'react';
import { AlertTriangle, RefreshCw, Home, ArrowLeft } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';

interface ErrorDisplayProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  onGoHome?: () => void;
  onGoBack?: () => void;
  className?: string;
  showRetry?: boolean;
  showNavigation?: boolean;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  title = 'Something went wrong',
  message = 'We encountered an unexpected error. Please try again.',
  onRetry,
  onGoHome,
  onGoBack,
  className,
  showRetry = true,
  showNavigation = true
}) => {
  return (
    <div className={cn(
      'min-h-[400px] flex items-center justify-center p-8',
      className
    )}>
      <div className="text-center max-w-md mx-auto">
        <div className="mb-6">
          <AlertTriangle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-destructive mb-2">
            {title}
          </h2>
          <p className="text-muted-foreground">
            {message}
          </p>
        </div>

        <div className="space-y-3">
          {showRetry && onRetry && (
            <Button
              onClick={onRetry}
              className="w-full"
              variant="default"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          )}

          {showNavigation && (
            <div className="flex gap-2">
              {onGoBack && (
                <Button
                  onClick={onGoBack}
                  variant="outline"
                  className="flex-1"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Go Back
                </Button>
              )}
              
              {onGoHome && (
                <Button
                  onClick={onGoHome}
                  variant="outline"
                  className="flex-1"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Go Home
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface CSVErrorDisplayProps {
  errors: string[];
  warnings: string[];
  onRetry?: () => void;
  fileName?: string;
  className?: string;
}

export const CSVErrorDisplay: React.FC<CSVErrorDisplayProps> = ({
  errors,
  warnings,
  onRetry,
  fileName,
  className
}) => {
  const hasErrors = errors.length > 0;
  const hasWarnings = warnings.length > 0;

  if (!hasErrors && !hasWarnings) {
    return null;
  }

  return (
    <div className={cn('space-y-4', className)}>
      {hasErrors && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-destructive mb-2">
                CSV Parsing Errors {fileName && `in ${fileName}`}
              </h3>
              <ul className="space-y-1 text-sm text-destructive">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
              
              {onRetry && (
                <Button
                  onClick={onRetry}
                  size="sm"
                  variant="outline"
                  className="mt-3"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retry Loading
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {hasWarnings && (
        <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-600 mb-2">
                CSV Parsing Warnings {fileName && `in ${fileName}`}
              </h3>
              <ul className="space-y-1 text-sm text-yellow-600">
                {warnings.map((warning, index) => (
                  <li key={index}>• {warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface NetworkErrorProps {
  onRetry?: () => void;
  className?: string;
}

export const NetworkError: React.FC<NetworkErrorProps> = ({ 
  onRetry, 
  className 
}) => {
  return (
    <ErrorDisplay
      title="Network Error"
      message="Unable to connect to the server. Please check your internet connection and try again."
      onRetry={onRetry}
      className={className}
    />
  );
};

interface NotFoundErrorProps {
  resourceName?: string;
  onGoHome?: () => void;
  className?: string;
}

export const NotFoundError: React.FC<NotFoundErrorProps> = ({ 
  resourceName = 'resource',
  onGoHome,
  className 
}) => {
  return (
    <ErrorDisplay
      title="Not Found"
      message={`The ${resourceName} you're looking for doesn't exist or has been moved.`}
      onGoHome={onGoHome}
      showRetry={false}
      className={className}
    />
  );
};
