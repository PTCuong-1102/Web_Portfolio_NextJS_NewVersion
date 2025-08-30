// Performance monitoring utilities

export interface PerformanceMetrics {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetrics> = new Map();

  // Start timing a performance metric
  start(name: string, metadata?: Record<string, any>): void {
    const startTime = performance.now();
    this.metrics.set(name, {
      name,
      startTime,
      metadata
    });
  }

  // End timing and calculate duration
  end(name: string): PerformanceMetrics | null {
    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`Performance metric '${name}' not found`);
      return null;
    }

    const endTime = performance.now();
    const duration = endTime - metric.startTime;

    const completedMetric: PerformanceMetrics = {
      ...metric,
      endTime,
      duration
    };

    this.metrics.set(name, completedMetric);

    // Log in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`, completedMetric.metadata);
    }

    return completedMetric;
  }

  // Get a specific metric
  get(name: string): PerformanceMetrics | undefined {
    return this.metrics.get(name);
  }

  // Get all metrics
  getAll(): PerformanceMetrics[] {
    return Array.from(this.metrics.values());
  }

  // Clear all metrics
  clear(): void {
    this.metrics.clear();
  }

  // Export metrics for analysis
  export(): string {
    const metrics = this.getAll();
    return JSON.stringify(metrics, null, 2);
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();

// React hook for component performance tracking
export function usePerformanceTracking(componentName: string, dependencies: any[] = []) {
  React.useEffect(() => {
    const metricName = `component-${componentName}-render`;
    performanceMonitor.start(metricName, { componentName });

    return () => {
      performanceMonitor.end(metricName);
    };
  }, dependencies);
}

// HOC for automatic performance tracking
export function withPerformanceTracking<P extends object>(
  Component: React.ComponentType<P>,
  componentName?: string
) {
  const WrappedComponent = React.forwardRef<any, P>((props, ref) => {
    const name = componentName || Component.displayName || Component.name;
    
    React.useEffect(() => {
      const metricName = `hoc-${name}-mount`;
      performanceMonitor.start(metricName);

      return () => {
        performanceMonitor.end(metricName);
      };
    }, []);

    return <Component {...props} ref={ref} />;
  });

  WrappedComponent.displayName = `withPerformanceTracking(${componentName || Component.displayName || Component.name})`;
  
  return WrappedComponent;
}

// CSV loading performance tracker
export async function trackCSVLoading<T>(
  name: string,
  loader: () => Promise<T>
): Promise<T> {
  const metricName = `csv-loading-${name}`;
  performanceMonitor.start(metricName, { csvFile: name });

  try {
    const result = await loader();
    performanceMonitor.end(metricName);
    return result;
  } catch (error) {
    const metric = performanceMonitor.get(metricName);
    if (metric) {
      performanceMonitor.end(metricName);
      console.error(`CSV loading failed for ${name}:`, error);
    }
    throw error;
  }
}

// Web Vitals tracking
export function initWebVitals() {
  if (typeof window === 'undefined') return;

  // Track Core Web Vitals
  import('web-vitals').then(({ onCLS, onFID, onFCP, onLCP, onTTFB, onINP }) => {
    onCLS((metric) => logWebVital('CLS', metric));
    onFID((metric) => logWebVital('FID', metric));
    onFCP((metric) => logWebVital('FCP', metric));
    onLCP((metric) => logWebVital('LCP', metric));
    onTTFB((metric) => logWebVital('TTFB', metric));
    onINP((metric) => logWebVital('INP', metric));
  }).catch(error => {
    console.warn('Failed to load web-vitals:', error);
  });
}

function logWebVital(name: string, metric: any) {
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`📊 ${name}:`, metric.value, metric);
  }

  // In production, send to analytics service
  if (process.env.NODE_ENV === 'production') {
    // Example: Send to Google Analytics, Vercel Analytics, etc.
    // gtag('event', name, {
    //   value: Math.round(metric.value),
    //   metric_id: metric.id,
    //   metric_value: metric.value,
    //   metric_delta: metric.delta,
    // });
  }
}

// Memory usage tracking
export function trackMemoryUsage(label: string): void {
  if (typeof window === 'undefined' || !('memory' in performance)) return;

  const memory = (performance as any).memory;
  console.log(`🧠 Memory usage (${label}):`, {
    used: `${Math.round(memory.usedJSHeapSize / 1024 / 1024)}MB`,
    total: `${Math.round(memory.totalJSHeapSize / 1024 / 1024)}MB`,
    limit: `${Math.round(memory.jsHeapSizeLimit / 1024 / 1024)}MB`
  });
}

// Bundle size tracking
export function logBundleSize() {
  if (typeof window === 'undefined') return;

  // Track initial bundle size
  const navigationEntries = performance.getEntriesByType('navigation');
  if (navigationEntries.length > 0) {
    const navigation = navigationEntries[0] as PerformanceNavigationTiming;
    console.log('📦 Bundle load time:', {
      domContentLoaded: Math.round(navigation.domContentLoadedEventEnd - navigation.navigationStart),
      loadComplete: Math.round(navigation.loadEventEnd - navigation.navigationStart),
      transferSize: navigation.transferSize,
      encodedBodySize: navigation.encodedBodySize,
      decodedBodySize: navigation.decodedBodySize
    });
  }
}
