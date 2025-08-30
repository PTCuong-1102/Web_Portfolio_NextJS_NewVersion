'use client';

import { useEffect, useState } from 'react';
import { performanceMonitor, initWebVitals, trackMemoryUsage } from '@/lib/performance';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Clock, Zap, Download } from 'lucide-react';

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  status: 'good' | 'needs-improvement' | 'poor';
  description: string;
}

export function PerformanceMonitor() {
  const [isVisible, setIsVisible] = useState(false);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [isEnabled, setIsEnabled] = useState(process.env.NODE_ENV === 'development');

  useEffect(() => {
    if (!isEnabled) return;

    // Initialize Web Vitals tracking
    initWebVitals();

    // Track initial performance
    trackMemoryUsage('component-mount');

    // Update metrics periodically
    const interval = setInterval(() => {
      updateMetrics();
    }, 5000);

    return () => clearInterval(interval);
  }, [isEnabled]);

  const updateMetrics = () => {
    const allMetrics = performanceMonitor.getAll();
    
    const formattedMetrics: PerformanceMetric[] = allMetrics
      .filter(metric => metric.duration !== undefined)
      .map(metric => ({
        name: metric.name,
        value: metric.duration!,
        unit: 'ms',
        status: getPerformanceStatus(metric.duration!),
        description: getMetricDescription(metric.name)
      }));

    setMetrics(formattedMetrics);
  };

  const getPerformanceStatus = (duration: number): 'good' | 'needs-improvement' | 'poor' => {
    if (duration < 100) return 'good';
    if (duration < 300) return 'needs-improvement';
    return 'poor';
  };

  const getMetricDescription = (name: string): string => {
    if (name.includes('csv-loading')) return 'CSV file loading time';
    if (name.includes('component')) return 'Component render time';
    if (name.includes('api')) return 'API request time';
    return 'Performance metric';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'bg-green-500/10 text-green-700 border-green-500/20';
      case 'needs-improvement': return 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20';
      case 'poor': return 'bg-red-500/10 text-red-700 border-red-500/20';
      default: return 'bg-muted';
    }
  };

  const exportMetrics = () => {
    const data = performanceMonitor.export();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-metrics-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isEnabled) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsEnabled(true)}
          className="shadow-lg"
        >
          <BarChart3 className="w-4 h-4 mr-2" />
          Enable Performance Monitor
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isVisible ? (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsVisible(true)}
          className="shadow-lg bg-background"
        >
          <BarChart3 className="w-4 h-4 mr-2" />
          Performance ({metrics.length})
        </Button>
      ) : (
        <Card className="w-80 max-h-96 overflow-hidden shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Performance Monitor
                </CardTitle>
                <CardDescription className="text-xs">
                  Real-time performance metrics
                </CardDescription>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={exportMetrics}
                  className="h-8 w-8 p-0"
                  title="Export metrics"
                >
                  <Download className="w-3 h-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsVisible(false)}
                  className="h-8 w-8 p-0"
                >
                  ×
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="pt-0 max-h-64 overflow-y-auto">
            {metrics.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm py-4">
                No metrics recorded yet
              </div>
            ) : (
              <div className="space-y-2">
                {metrics.slice(-10).map((metric, index) => (
                  <div 
                    key={`${metric.name}-${index}`}
                    className="flex items-center justify-between gap-2 p-2 rounded text-xs"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate" title={metric.name}>
                        {metric.name.split('-').pop()}
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {metric.description}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono">
                        {metric.value.toFixed(1)}{metric.unit}
                      </span>
                      <Badge 
                        variant="outline" 
                        className={`text-xs px-1 py-0 ${getStatusColor(metric.status)}`}
                      >
                        {metric.status === 'good' ? '✓' : 
                         metric.status === 'needs-improvement' ? '⚠' : '✗'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Hook để tự động track performance cho components
export function useComponentPerformance(componentName: string) {
  useEffect(() => {
    const metricName = `component-${componentName}`;
    performanceMonitor.start(metricName);

    return () => {
      performanceMonitor.end(metricName);
    };
  }, [componentName]);
}
