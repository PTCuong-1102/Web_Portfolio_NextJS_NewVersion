'use client';

import { useEffect, useState } from 'react';
import Atropos from 'atropos/react';
import Link from 'next/link';
import { ArrowRight, Download } from 'lucide-react';
import { fetchCSVData, getImagePath, fetchCSVDataLegacy } from '@/lib/csv-api';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingPage } from '@/components/ui/loading';
import { ErrorDisplay, CSVErrorDisplay } from '@/components/ui/error';

interface HomeData {
  name: string;
  title: string;
  description: string;
  avatar_image: string;
}

export default function Home() {
  const [homeData, setHomeData] = useState<HomeData | null>(null);
  const [avatarPath, setAvatarPath] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize Atropos
    if (typeof window !== 'undefined') {
      import('atropos/css');
    }

    // Load home data from CSV
    const loadData = async () => {
      try {
        const homeDataArray = await fetchCSVDataLegacy('home.csv');
        if (homeDataArray.length > 0) {
          const data = homeDataArray[0];
          setHomeData(data);
          
          // Get image path
          const path = getImagePath(data.avatar_image);
          setAvatarPath(path);
        }
      } catch (error) {
        console.error('Error loading home data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!homeData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Error Loading Data</h1>
          <p className="text-muted-foreground">Unable to load home page data. Please check the CSV file.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          {homeData.name}
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground mb-6">
          {homeData.title}
        </p>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {homeData.description}
        </p>
      </div>

      {/* Avatar with 3D Effect */}
      <div className="mb-12">
        <Atropos
          className="my-atropos w-64 h-64 md:w-80 md:h-80"
          shadow={true}
          highlight={true}
          rotateXMax={15}
          rotateYMax={15}
        >
          <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-primary/20">
            <img
              src={avatarPath}
              alt={homeData.name}
              className="w-full h-full object-cover"
              data-atropos-offset="0"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = 'https://via.placeholder.com/400x400/4a5568/ffffff?text=Avatar';
              }}
            />
            <div 
              className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent"
              data-atropos-offset="5"
            />
          </div>
        </Atropos>
      </div>

      {/* Call-to-Action Section */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Link href="/portfolio">
          <button className="group relative px-8 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all duration-200 transform hover:scale-105">
            <span className="flex items-center gap-2">
              View Portfolio
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
        </Link>
        
        <Link href="/cv">
          <button className="group relative px-8 py-3 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-all duration-200 transform hover:scale-105 border border-border">
            <span className="flex items-center gap-2">
              View CV
              <Download className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
            </span>
          </button>
        </Link>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-primary/10 rounded-full blur-xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-32 h-32 bg-primary/10 rounded-full blur-xl animate-pulse" />
    </div>
  );
}